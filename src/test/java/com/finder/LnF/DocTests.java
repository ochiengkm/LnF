package com.finder.LnF;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.finder.LnF.document.*;
import com.finder.LnF.mailService.EmailService;
import com.finder.LnF.utils.ApiResponse;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.time.LocalDate;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class DocTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private DocService docService;

    @MockitoBean
    private EmailService emailService;

    @Test
    @WithMockUser(username = "testfinder")
    void testCreateDoc() throws Exception {
        DocDTO dto = DocDTO.builder()
                .documentNo("12345678")
                .dob(LocalDate.of(1990, 1, 1))
                .officialDocumentNames("John Doe")
                .description("Found near bus stop")
                .build();

        when(docService.captureDoc(any(DocDTO.class), eq(DocType.NATIONAL_ID)))
                .thenReturn(ResponseEntity.status(201)
                        .body(ApiResponse.<DocResponse>builder()
                                .statusCode(201)
                                .message("Successfully captured document 12345678")
                                .build()));

        mockMvc.perform(MockMvcRequestBuilders.post("/document/capture")
                        .param("docType", "NATIONAL_ID")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated());
    }
}
