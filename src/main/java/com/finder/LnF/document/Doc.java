package com.finder.LnF.document;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.finder.LnF.contact.Contact;
import com.finder.LnF.location.LocationDetails;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "doc")
public class Doc {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DocType documentType;

    @Column(name = "document_no", nullable = false, unique = true)
    private String documentNo;

    @JsonIgnore
    @Column(name = "dob", nullable = false)
    private LocalDate dob;

    @Column(name = "official_document_names", nullable = false)
    private String officialDocumentNames;

    @Column(name = "description")
    private String description;

    @Column(name = "uploaded_by")
    private String uploadedBy;

    @JsonIgnore
    @ToString.Exclude
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "location_id")
    private LocationDetails locationDetails;

    @ToString.Exclude
    @OneToOne(mappedBy = "doc", cascade = CascadeType.ALL, orphanRemoval = true)
    private Contact contact;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private DocStatus status = DocStatus.CAPTURED;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
