package com.finder.LnF.location;

import com.finder.LnF.document.DocRepository;
import com.finder.LnF.document.DocType;
import com.finder.LnF.utils.ApiResponse;
import com.finder.LnF.utils.SecurityUtils;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.NoSuchElementException;

@Slf4j
@Service
@RequiredArgsConstructor
public class LocationService {
    private final LocationRepository locationRepository;
    private final DocRepository docRepository;
    private final EntityManager entityManager;

    @Transactional
    public ResponseEntity<ApiResponse<?>> setDocumentLocation(String documentNo, LocationDTO locationReq) {
        String username = SecurityUtils.getPrincipal();
        var document = docRepository.findByDocumentNo(documentNo)
                .orElseThrow(() -> new NoSuchElementException("Please capture the document details first!"));

        boolean isAdmin = SecurityUtils.hasRole("ADMIN");
        if (!isAdmin && !document.getUploadedBy().equals(username)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.builder().statusCode(403)
                            .message("Only the finder who captured this document can set its location").build());
        }

        LocationDetails old = document.getLocationDetails();
        if (old != null) {
            document.setLocationDetails(null);
            docRepository.save(document);
            entityManager.flush();
            locationRepository.delete(old);
        }

        LocationDetails details = LocationDetails.builder()
                .county(locationReq.getCounty())
                .subCounty(locationReq.getSubCounty())
                .location(locationReq.getLocation())
                .village(locationReq.getVillage())
                .nearestHudumaCentre(locationReq.getNearestHudumaCentre())
                .nearestGokFacility(locationReq.getNearestGokFacility())
                .build();

        locationRepository.save(details);
        document.setLocationDetails(details);
        docRepository.save(document);

        return ResponseEntity.ok(ApiResponse.builder().statusCode(200).message("Location saved successfully").build());
    }

    public ResponseEntity<ApiResponse<LocationDetails>> findDocumentLocation(DocType docType, String documentNo) {
        var document = docRepository.findByDocumentTypeAndDocumentNo(docType, documentNo)
                .orElseThrow(() -> new NoSuchElementException("Document not found!"));

        if (document.getLocationDetails() != null) {
            return ResponseEntity.ok(ApiResponse.<LocationDetails>builder()
                    .statusCode(200)
                    .message("Location retrieved successfully")
                    .entity(document.getLocationDetails())
                    .build());
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.<LocationDetails>builder().statusCode(404).message("Location details not found").build());
    }
}
