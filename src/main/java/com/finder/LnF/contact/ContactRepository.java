package com.finder.LnF.contact;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ContactRepository extends JpaRepository<Contact, Long> {

    @Query("SELECT c FROM Contact c WHERE c.doc.documentNo = :documentNo AND c.contactFlag = :flag")
    Optional<Contact> findByDocumentNoAndFlag(@Param("documentNo") String documentNo, @Param("flag") ContactFlag flag);

    @Query("SELECT c FROM Contact c WHERE c.doc.documentNo = :documentNo AND c.contactFlag = 'SEEKER'")
    Optional<Contact> findSeekerByDocumentNo(@Param("documentNo") String documentNo);

    @Query("SELECT c FROM Contact c WHERE c.doc.documentNo = :documentNo AND c.contactFlag = 'FINDER'")
    Optional<Contact> findFinderByDocumentNo(@Param("documentNo") String documentNo);
}
