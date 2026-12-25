package com.finder.LnF.document;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DocDTO {
    @NotBlank(message = "Document number is required")
    private String documentNo;

    @NotNull(message = "Date of birth is required")
    private LocalDate dob;

    @NotBlank(message = "Official document names are required")
    private String officialDocumentNames;

    private String description;
}
