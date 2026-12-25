package com.finder.LnF.document;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class DocResponse {
    private String documentNo;
    private DocType documentType;
    private String officialDocumentNames;
    private String description;
    private DocStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static DocResponse from(Doc doc) {
        return DocResponse.builder()
                .documentNo(doc.getDocumentNo())
                .documentType(doc.getDocumentType())
                .officialDocumentNames(doc.getOfficialDocumentNames())
                .description(doc.getDescription())
                .status(doc.getStatus())
                .createdAt(doc.getCreatedAt())
                .updatedAt(doc.getUpdatedAt())
                .build();
    }
}
