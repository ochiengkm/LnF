package com.finder.LnF.contact;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

@Repository
public interface ContactRepository extends JpaRepository<Contact, Long> {
    Optional<Contact> findByUsername(String username);

    @Query("SELECT c FROM Contact c WHERE c.doc.documentNo = :documentNo AND c.contactFlag = 'SEEKER'")
    Optional<Contact> findSeekerByDocumentNo(@Param("documentNo") String documentNo);
}
