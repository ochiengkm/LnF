package com.finder.LnF.document;

import com.finder.LnF.contact.ContactRepository;
import com.finder.LnF.location.LocationRepository;
import com.finder.LnF.mailService.EmailService;
import com.finder.LnF.utils.ApiResponse;
import com.finder.LnF.utils.SecurityUtils;
import jakarta.mail.MessagingException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.NoSuchElementException;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class DocService {
    private final DocRepository docRepository;
    private final LocationRepository locationRepository;
    private final EmailService emailService;
    private final ContactRepository contactRepository;
    private final PinAttemptService pinAttemptService;
    private final PasswordEncoder passwordEncoder;

    public ResponseEntity<ApiResponse<DocResponse>> captureDoc(DocDTO docRequest, DocType docType) {
        String username = SecurityUtils.getPrincipal();

        if (docRepository.findByDocumentNo(docRequest.getDocumentNo()).isPresent()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.<DocResponse>builder().statusCode(400).message("Document already exists!").build());
        }

        Doc doc = Doc.builder()
                .documentType(docType)
                .documentNo(docRequest.getDocumentNo())
                .dob(passwordEncoder.encode(docRequest.getDob().toString()))
                .officialDocumentNames(docRequest.getOfficialDocumentNames())
                .description(docRequest.getDescription())
                .uploadedBy(username)
                .build();

        docRepository.save(doc);
        log.info("Document captured: {}", doc.getDocumentNo());

        contactRepository.findSeekerByDocumentNo(docRequest.getDocumentNo()).ifPresent(seeker -> {
            try {
                emailService.sendFoundEmail(seeker.getEmail(), seeker.getFullName());
                log.info("Notified waiting seeker: {}", seeker.getEmail());
            } catch (MessagingException e) {
                log.warn("Failed to notify seeker", e);
            }
        });

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<DocResponse>builder()
                        .statusCode(201)
                        .message("Successfully captured document " + doc.getDocumentNo())
                        .entity(DocResponse.from(doc))
                        .build());
    }

    public ResponseEntity<ApiResponse<DocResponse>> findDocument(DocType docType, String documentNo) {
        Optional<Doc> doc = docRepository.findByDocumentTypeAndDocumentNo(docType, documentNo);
        if (doc.isPresent()) {
            String label = docType.toString().replace("_", " ");
            return ResponseEntity.ok(ApiResponse.<DocResponse>builder()
                    .statusCode(200)
                    .message(label + " Number: " + documentNo + " found")
                    .entity(DocResponse.from(doc.get()))
                    .build());
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.<DocResponse>builder()
                        .statusCode(404)
                        .message("Document Number: " + documentNo + " not found")
                        .build());
    }

    public ResponseEntity<ApiResponse<?>> deleteDocument(String documentNo) {
        String username = SecurityUtils.getPrincipal();
        Optional<Doc> doc = docRepository.findByDocumentNo(documentNo);
        if (doc.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.builder().statusCode(404).message("Document not found").build());
        }
        Doc found = doc.get();
        boolean isAdmin = SecurityUtils.hasRole("ADMIN");
        if (!isAdmin && !found.getUploadedBy().equals(username)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.builder().statusCode(403).message("Only the finder or an admin can delete this document").build());
        }
        var location = found.getLocationDetails();
        if (location != null) {
            found.setLocationDetails(null);
            docRepository.save(found);
        }
        docRepository.delete(found);
        if (location != null) {
            locationRepository.delete(location);
        }
        return ResponseEntity.ok(ApiResponse.builder().statusCode(200).message("Document deleted").build());
    }

    public ResponseEntity<ApiResponse<DocResponse>> updateDocument(DocDTO docDTO, String documentNo) {
        String username = SecurityUtils.getPrincipal();
        Optional<Doc> existing = docRepository.findByDocumentNo(documentNo);
        if (existing.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.<DocResponse>builder().statusCode(400).message("Document does not exist").build());
        }
        Doc doc = existing.get();
        boolean isAdmin = SecurityUtils.hasRole("ADMIN");
        if (!isAdmin && !doc.getUploadedBy().equals(username)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.<DocResponse>builder().statusCode(403).message("Only the finder or an admin can update this document").build());
        }
        // documentNo and dob are intentionally NOT updated — they are immutable after capture
        doc.setOfficialDocumentNames(docDTO.getOfficialDocumentNames());
        doc.setDescription(docDTO.getDescription());
        docRepository.save(doc);
        return ResponseEntity.ok(ApiResponse.<DocResponse>builder()
                .statusCode(200).message("Document details updated successfully").entity(DocResponse.from(doc)).build());
    }

    @Transactional
    public ResponseEntity<ApiResponse<?>> requestDocument(PinVerificationRequest request) {
        String userId = SecurityUtils.getPrincipal();
        String docNo = request.getDocumentNo();

        if (pinAttemptService.isLocked(docNo)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(ApiResponse.builder().statusCode(429)
                            .message("Too many failed attempts. This document is temporarily locked.").build());
        }

        var doc = docRepository.findByDocumentNo(docNo)
                .filter(d -> passwordEncoder.matches(request.getDob().toString(), d.getDob()))
                .orElse(null);
        if (doc == null) {
            pinAttemptService.recordFailure(docNo);
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.builder().statusCode(404).message("Incorrect PIN or document not found.").build());
        }
        pinAttemptService.resetAttempts(docNo);

        log.info("PIN verified for document: {}", request.getDocumentNo());

        // Notify the finder
        contactRepository.findFinderByDocumentNo(docNo).ifPresent(finderContact -> {
            try {
                emailService.sendFinderAlert(finderContact.getEmail(), finderContact.getFullName());
                log.info("Notified finder: {}", finderContact.getEmail());
            } catch (MessagingException e) {
                log.warn("Error notifying finder", e);
            }
        });

        // Notify the seeker — scoped to this specific document
        var seekerContact = contactRepository.findSeekerByDocumentNo(docNo).orElse(null);
        if (seekerContact == null) {
            return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                    .body(ApiResponse.builder().statusCode(422).message("Please set your contact details for this document first.").build());
        }

        try {
            emailService.sendFoundEmail(seekerContact.getEmail(), seekerContact.getFullName());
        } catch (MessagingException e) {
            log.warn("Failed to send confirmation email to seeker", e);
        }

        return ResponseEntity.ok(ApiResponse.builder()
                .statusCode(200).message("Document found. Confirmation email sent.").build());
    }

    @Transactional
    public ResponseEntity<ApiResponse<?>> confirmPickup(String documentNo) {
        String username = SecurityUtils.getPrincipal();
        var doc = docRepository.findByDocumentNo(documentNo)
                .orElseThrow(() -> new NoSuchElementException("Document not found"));

        var seekerContact = contactRepository.findSeekerByDocumentNo(documentNo).orElse(null);
        if (seekerContact == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.builder().statusCode(403)
                            .message("No seeker contact registered for this document").build());
        }
        if (!seekerContact.getUsername().equals(username)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.builder().statusCode(403)
                            .message("Not authorised to confirm pickup for this document").build());
        }

        doc.setStatus(DocStatus.COLLECTED);
        docRepository.save(doc);
        return ResponseEntity.ok(ApiResponse.builder().statusCode(200).message("Document pickup confirmed").build());
    }

    @Transactional
    public ResponseEntity<ApiResponse<?>> confirmDelivery(String documentNo) {
        String username = SecurityUtils.getPrincipal();
        var doc = docRepository.findByDocumentNo(documentNo)
                .orElseThrow(() -> new NoSuchElementException("Document not found"));

        if (!doc.getUploadedBy().equals(username)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.builder().statusCode(403)
                            .message("Only the finder who captured this document can confirm delivery").build());
        }

        doc.setStatus(DocStatus.DELIVERED);
        docRepository.save(doc);
        return ResponseEntity.ok(ApiResponse.builder().statusCode(200).message("Document delivery confirmed").build());
    }

    @PreAuthorize("hasAnyAuthority('ADMIN', 'USER')")
    public ResponseEntity<ApiResponse<Page<DocResponse>>> listDocuments(
            DocType docType, DocStatus status, Pageable pageable) {
        Page<Doc> page;
        if (docType != null && status != null) {
            page = docRepository.findByDocumentTypeAndStatus(docType, status, pageable);
        } else if (docType != null) {
            page = docRepository.findByDocumentType(docType, pageable);
        } else if (status != null) {
            page = docRepository.findByStatus(status, pageable);
        } else {
            page = docRepository.findAll(pageable);
        }
        return ResponseEntity.ok(ApiResponse.<Page<DocResponse>>builder()
                .statusCode(200).message("Documents retrieved").entity(page.map(DocResponse::from)).build());
    }

    public ResponseEntity<ApiResponse<?>> getDocumentStatus(String documentNo) {
        var found = docRepository.findByDocumentNo(documentNo);
        if (found.isPresent()) {
            Doc doc = found.get();
            return ResponseEntity.ok(ApiResponse.<DocStatusResponse>builder()
                    .statusCode(200)
                    .message("Document exists")
                    .entity(new DocStatusResponse(doc.getDocumentNo(), doc.getDocumentType(), doc.getStatus()))
                    .build());
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.<DocStatusResponse>builder().statusCode(404).message("Document not found").build());
    }

    public record DocStatusResponse(String documentNo, DocType documentType, DocStatus status) {}
}
