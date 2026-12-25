package com.finder.LnF.admin;

import com.finder.LnF.document.*;
import com.finder.LnF.utils.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('ADMIN')")
@Tag(name = "Admin", description = "Admin-only operations")
public class AdminController {
    private final DocService docService;

    @Operation(summary = "List all documents with optional filtering by type and status")
    @GetMapping("/documents")
    public ResponseEntity<ApiResponse<Page<DocResponse>>> listDocuments(
            @RequestParam(required = false) DocType docType,
            @RequestParam(required = false) DocStatus status,
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {
        return docService.listDocuments(docType, status, pageable);
    }
}
