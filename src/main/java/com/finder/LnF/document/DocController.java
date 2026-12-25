package com.finder.LnF.document;

import com.finder.LnF.utils.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/document")
@RequiredArgsConstructor
@Tag(name = "Documents", description = "Document capture, search, and lifecycle management")
public class DocController {
    private final DocService docService;

    @Operation(summary = "Search for a document by type and number")
    @GetMapping("/find")
    public ResponseEntity<ApiResponse<DocResponse>> findDoc(
            @Parameter(description = "Document type") @RequestParam DocType docType,
            @Parameter(description = "Document number") @RequestParam String documentNo) {
        return docService.findDocument(docType, documentNo);
    }

    @Operation(summary = "Public status check — returns existence and status without personal details")
    @GetMapping("/status/{documentNo}")
    public ResponseEntity<ApiResponse<?>> getStatus(
            @Parameter(description = "Document number") @PathVariable String documentNo) {
        return docService.getDocumentStatus(documentNo);
    }

    @Operation(summary = "Finder captures a found document")
    @PostMapping("/capture")
    public ResponseEntity<ApiResponse<DocResponse>> captureDoc(
            @Valid @RequestBody DocDTO doc,
            @Parameter(description = "Document type") @RequestParam DocType docType) {
        return docService.captureDoc(doc, docType);
    }

    @Operation(summary = "Delete a document (finder or admin only)")
    @DeleteMapping("/delete")
    public ResponseEntity<ApiResponse<?>> deleteDoc(@RequestParam String documentNo) {
        return docService.deleteDocument(documentNo);
    }

    @Operation(summary = "Seeker verifies ownership via DOB PIN")
    @PostMapping("/request")
    public ResponseEntity<ApiResponse<?>> requestDoc(@Valid @RequestBody PinVerificationRequest request) {
        return docService.requestDocument(request);
    }

    @Operation(summary = "Seeker confirms collection of their document")
    @PatchMapping("/confirm-pickup")
    public ResponseEntity<ApiResponse<?>> confirmPickup(@RequestParam String documentNo) {
        return docService.confirmPickup(documentNo);
    }

    @Operation(summary = "Finder confirms delivery to drop-off point")
    @PatchMapping("/confirm-delivery")
    public ResponseEntity<ApiResponse<?>> confirmDelivery(@RequestParam String documentNo) {
        return docService.confirmDelivery(documentNo);
    }

    @Operation(summary = "Update document details (finder or admin only)")
    @PatchMapping("/update-details")
    public ResponseEntity<ApiResponse<DocResponse>> updateDoc(
            @Valid @RequestBody DocDTO doc,
            @RequestParam String documentNo) {
        return docService.updateDocument(doc, documentNo);
    }

    @Operation(summary = "List documents with pagination (finder/admin only)")
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<Page<DocResponse>>> listDocs(
            @Parameter(description = "Filter by document type (optional)") @RequestParam(required = false) DocType docType,
            @Parameter(description = "Filter by status (optional)") @RequestParam(required = false) DocStatus status,
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {
        return docService.listDocuments(docType, status, pageable);
    }
}
