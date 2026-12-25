package com.finder.LnF.document;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class PinVerificationRequest {
    @NotBlank(message = "Document number is required")
    private String documentNo;

    @NotNull(message = "Date of birth is required")
    private LocalDate dob;
}
