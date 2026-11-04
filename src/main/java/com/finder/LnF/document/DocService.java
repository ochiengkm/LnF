package com.finder.LnF.document;

import com.finder.LnF.contact.ContactRepository;
import com.finder.LnF.location.LocationDetails;
import com.finder.LnF.location.LocationRepository;
import com.finder.LnF.mailService.EmailService;
import com.finder.LnF.utils.ResponseEntity;
import jakarta.mail.MessagingException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.nio.file.AccessDeniedException;
import java.time.LocalDate;
import java.util.NoSuchElementException;
import java.util.Objects;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class DocService {
    private final DocRepository docRepository;
    private final LocationRepository locationRepository;
    private final EmailService emailService;
    private final ContactRepository contactRepository;

    public ResponseEntity<Doc> captureDoc(DocDTO docRequest, DocType docType) {

        String username;
        try {
            username = getPrincipal();
        } catch (AccessDeniedException e) {
            throw new RuntimeException(e);
        }

        ResponseEntity<Doc> response = new ResponseEntity<>();
        try {
            if (docRepository.findByDocumentNo(docRequest.getDocumentNo()).isEmpty()) {
                Doc doc =  Doc.builder()
                        .documentType(docType)
                        .documentNo(docRequest.getDocumentNo())
                        .dob(docRequest.getDob())
                        .officialDocumentNames(docRequest.getOfficialDocumentNames())
                        .description(docRequest.getDescription())
                        .uploadedBy(username)
                        .build();

                response.setEntity(docRepository.save(doc));
                response.setStatusCode(201);
                response.setMessage("Successfully captured document " + doc.getDocumentNo());

                // Notify seeker if they registered for this document
                contactRepository.findSeekerByDocumentNo(docRequest.getDocumentNo()).ifPresent(seeker -> {
                    try {
                        emailService.sendFoundEmail(seeker.getEmail());
                        log.info("Notified seeker: {}", seeker.getEmail());
                    } catch (MessagingException e) {
                        log.warn("Failed to notify seeker", e);
                    }
                });
            } else{
                log.warn("Document already exists");
                response.setMessage("Document already exists!");
                response.setStatusCode(400);
                response.setEntity(null);
            }
        } catch (Exception e) {
            log.error("Error capturing Doc", e);
            response.setStatusCode(500);
        }
        return response;
    }




    public ResponseEntity<Doc> findDocument(DocType docType, String documentNo) {
        ResponseEntity<Doc> response = new ResponseEntity<>();
        Optional<Doc> doc = docRepository.findByDocumentTypeAndDocumentNo(docType, documentNo);
        try {
            if (doc.isPresent()) {
                String document = docType.toString().replace("_", " ");
                response.setMessage(document + " Number: " + doc.get().getDocumentNo() + " found");
                response.setStatusCode(200);
                response.setEntity(doc.get());
            }
            else {
                response.setMessage("Document Number: " + documentNo + " not found");
                response.setStatusCode(404);
                response.setEntity(null);
            }
        } catch (Exception e) {
            response.setMessage(e.getMessage());
        }
        return response;
    }

    public ResponseEntity<Doc> deleteDocument(String documentNo) {
        ResponseEntity<Doc> response = new ResponseEntity<>();
        Optional<Doc> doc = docRepository.findByDocumentNo(documentNo);
        try {
            if (doc.isPresent()) {
                LocationDetails location = doc.get().getLocationDetails();

                if (location != null) {
                    locationRepository.delete(location);
                }
                docRepository.delete(doc.get());
                response.setMessage("Document deleted");
                response.setStatusCode(200);
            } else {
                response.setMessage("Document not found");
                response.setStatusCode(404);
            }
        } catch (Exception e) {
            response.setMessage(e.getMessage());
        }
        return response;
    }

    public ResponseEntity<Doc> updateDocument(DocDTO docDTO, String documentNo) {
        ResponseEntity<Doc> response = new ResponseEntity<>();
        Optional<Doc> doc = docRepository.findByDocumentNo(documentNo);

        try {
            if (doc.isPresent()) {
                var updatedDoc = doc.get();
                updatedDoc.setDocumentNo(docDTO.getDocumentNo());
                updatedDoc.setDob(docDTO.getDob());
                updatedDoc.setOfficialDocumentNames(docDTO.getOfficialDocumentNames());
                updatedDoc.setDescription(docDTO.getDescription());

                docRepository.save(updatedDoc);
                response.setMessage("Document details updated successfully");
                response.setStatusCode(200);
            } else {
                response.setMessage("Document does not exist");
                response.setStatusCode(400);
            }
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
        return response;
    }

    @Transactional
    public ResponseEntity<?> requestDocument(String documentNo, LocalDate dob) throws MessagingException {

        String userId;
        try {
            userId = getPrincipal();
        } catch (AccessDeniedException e) {
            throw new RuntimeException(e);
        }

        var contactDetails = contactRepository.findByUsername(userId).orElse(null);
        String email = Objects.requireNonNull(contactDetails).getEmail();

        var doc = docRepository.findByDocumentNoAndDob(documentNo, dob).orElse(null);
        if (doc != null) {
            log.info("Document found for documentNo: {}", documentNo);
            try {
                String uploadedBy = doc.getUploadedBy();
                var uploader = contactRepository.findByUsername(uploadedBy).orElse(null);
                if (uploader != null) {
                    emailService.sendEmailAlert(uploader.getUsername());
                    log.info("Notified finder: {}", uploadedBy);
                }
            } catch (MessagingException e) {
                log.warn("Error notifying finder", e);
            }
            return emailService.sendFoundEmail(email);
        } else {
            return ResponseEntity.builder()
                    .statusCode(HttpStatus.NOT_FOUND.value())
                    .message("Incorrect PIN or document not found.")
                    .build();
        }
    }

    @Transactional
    public ResponseEntity<?> confirmPickup(String documentNo) {
        ResponseEntity<?> response = new ResponseEntity<>();
        var doc = docRepository.findByDocumentNo(documentNo)
                .orElseThrow(() -> new NoSuchElementException("Document not found"));
        doc.setCollected(true);
        docRepository.save(doc);
        response.setMessage("Document pickup confirmed");
        response.setStatusCode(200);
        return response;
    }

    @Transactional
    public ResponseEntity<?> confirmDelivery(String documentNo) {
        ResponseEntity<?> response = new ResponseEntity<>();
        var doc = docRepository.findByDocumentNo(documentNo)
                .orElseThrow(() -> new NoSuchElementException("Document not found"));
        doc.setDelivered(true);
        docRepository.save(doc);
        response.setMessage("Document delivery confirmed");
        response.setStatusCode(200);
        return response;
    }

    private String getPrincipal() throws AccessDeniedException {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (Objects.isNull(authentication) || !authentication.isAuthenticated()) {
            throw new AccessDeniedException("Kindly login first");
        }
        return authentication.getName();
    }
}
