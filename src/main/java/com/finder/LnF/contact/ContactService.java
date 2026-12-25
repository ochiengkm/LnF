package com.finder.LnF.contact;

import com.finder.LnF.document.DocRepository;
import com.finder.LnF.utils.ApiResponse;
import com.finder.LnF.utils.SecurityUtils;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
@Slf4j
public class ContactService {
    private final DocRepository docRepository;
    private final ContactRepository contactRepository;

    @Transactional
    public ResponseEntity<ApiResponse<?>> setContact(String documentNo, ContactDTO contactDTO) {
        String username = SecurityUtils.getPrincipal();

        var document = docRepository.findByDocumentNo(documentNo)
                .orElseThrow(() -> new NoSuchElementException("Document not found"));

        ContactFlag flag = contactDTO.getContactFlag();
        var existing = contactRepository.findByDocumentNoAndFlag(documentNo, flag);

        if (existing.isPresent()) {
            Contact contact = existing.get();
            // Flag is immutable — only the original owner can update their contact slot
            if (!contact.getUsername().equals(username)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.builder().statusCode(403)
                                .message("This contact slot is already owned by another user").build());
            }
            contact.setFullName(contactDTO.getFullName());
            contact.setPhoneNumber(contactDTO.getPhoneNumber());
            contact.setEmail(contactDTO.getEmail());
            contactRepository.save(contact);
            return ResponseEntity.ok(ApiResponse.builder().statusCode(200).message("Contact updated successfully").build());
        }

        Contact contact = Contact.builder()
                .fullName(contactDTO.getFullName())
                .phoneNumber(contactDTO.getPhoneNumber())
                .email(contactDTO.getEmail())
                .contactFlag(flag)
                .username(username)
                .doc(document)
                .build();
        contactRepository.save(contact);
        return ResponseEntity.ok(ApiResponse.builder().statusCode(200).message("Contact added successfully").build());
    }
}
