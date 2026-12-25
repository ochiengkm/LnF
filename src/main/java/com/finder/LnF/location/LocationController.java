package com.finder.LnF.location;

import com.finder.LnF.document.DocType;
import com.finder.LnF.utils.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/document")
@RequiredArgsConstructor
@Tag(name = "Locations", description = "Set and retrieve document drop-off locations")
public class LocationController {
    private final LocationService locationService;

    @Operation(summary = "Set a drop-off location for a document")
    @PostMapping("/set-location")
    public ResponseEntity<ApiResponse<?>> setDocumentLocation(
            @RequestParam String documentNo,
            @Valid @RequestBody LocationDTO location) {
        return locationService.setDocumentLocation(documentNo, location);
    }

    @Operation(summary = "Replace the drop-off location for a document")
    @PatchMapping("/update-location")
    public ResponseEntity<ApiResponse<?>> updateDocumentLocation(
            @RequestParam String documentNo,
            @Valid @RequestBody LocationDTO location) {
        return locationService.setDocumentLocation(documentNo, location);
    }

    @Operation(summary = "Get the drop-off location for a document")
    @GetMapping("/find-location")
    public ResponseEntity<ApiResponse<LocationDetails>> getDocumentLocation(
            @RequestParam DocType docType,
            @RequestParam String documentNo) {
        return locationService.findDocumentLocation(docType, documentNo);
    }
}
