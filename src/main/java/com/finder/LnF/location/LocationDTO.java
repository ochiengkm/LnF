package com.finder.LnF.location;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LocationDTO {
    @NotBlank(message = "County is required")
    private String county;

    @NotBlank(message = "Sub-county is required")
    private String subCounty;

    @NotBlank(message = "Location is required")
    private String location;

    private String village;

    @NotBlank(message = "Nearest Huduma Centre is required")
    private String nearestHudumaCentre;

    private String nearestGokFacility;
}
