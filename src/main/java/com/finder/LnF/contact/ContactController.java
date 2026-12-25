package com.finder.LnF.contact;

import com.finder.LnF.utils.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/document")
@Tag(name = "Contacts", description = "Attach contact details to a document")
public class ContactController {
    private final ContactService contactService;

    @Operation(summary = "Set or update contact details for a document")
    @PostMapping("/set-contact")
    public ResponseEntity<ApiResponse<?>> setContact(
            @RequestParam String documentNo,
            @Valid @RequestBody ContactDTO contact) {
        return contactService.setContact(documentNo, contact);
    }
}
