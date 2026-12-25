package com.finder.LnF.document;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;
@Repository
public interface DocRepository extends JpaRepository<Doc, Long> {
    @Query(value = "SELECT d FROM Doc d WHERE d.documentNo = :documentNo")
    Optional<Doc>findByDocumentNo(@Param("documentNo") String documentNo);

    Optional<Doc>findByDocumentTypeAndDocumentNo(DocType documentType, String documentNo);

    @Query(value = "SELECT d FROM Doc d WHERE d.documentNo = :documentNo AND d.dob = :dob")
    Optional<Doc> findByDocumentNoAndDob(@Param("documentNo") String documentNo, @Param("dob") LocalDate dob);

    @Query(value = "SELECT d FROM Doc d WHERE d.documentNo = :documentNo AND d.uploadedBy IS NOT NULL")
    Optional<Doc> findPendingSeekerDoc(@Param("documentNo") String documentNo);

    Page<Doc> findAll(Pageable pageable);

    Page<Doc> findByDocumentType(DocType documentType, Pageable pageable);

    Page<Doc> findByStatus(DocStatus status, Pageable pageable);

    Page<Doc> findByDocumentTypeAndStatus(DocType documentType, DocStatus status, Pageable pageable);
}
