package com.finder.LnF.contact;

import com.finder.LnF.document.DocRepository;
import com.finder.LnF.utils.ApiResponse;
import com.finder.LnF.utils.SecurityUtils;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
@Slf4j
public class ContactService {
    private final DocRepository docRepository;

    @Transactional
    public ResponseEntity<ApiResponse<?>> setContact(String documentNo, ContactDTO contactDTO) {
        String username = SecurityUtils.getPrincipal();

        var document = docRepository.findByDocumentNo(documentNo)
                .orElseThrow(() -> new NoSuchElementException("Document not found"));

        var contact = document.getContact();
        if (contact == null) {
            contact = Contact.builder()
                    .fullName(contactDTO.getFullName())
                    .phoneNumber(contactDTO.getPhoneNumber())
                    .email(contactDTO.getEmail())
                    .contactFlag(contactDTO.getContactFlag())
                    .username(username)
                    .doc(document)
                    .build();
            document.setContact(contact);
            docRepository.save(document);
            return ResponseEntity.ok(ApiResponse.builder().statusCode(200).message("Contact added successfully").build());
        }

        contact.setFullName(contactDTO.getFullName());
        contact.setPhoneNumber(contactDTO.getPhoneNumber());
        contact.setEmail(contactDTO.getEmail());
        contact.setContactFlag(contactDTO.getContactFlag());
        docRepository.save(document);
        return ResponseEntity.ok(ApiResponse.builder().statusCode(200).message("Contact updated successfully").build());
    }
}
