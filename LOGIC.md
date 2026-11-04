# LnF (Lost & Found) — Application Logic Documentation

## Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Data Models](#data-models)
4. [Security & Authentication](#security--authentication)
5. [User Management](#user-management)
6. [Document Management](#document-management)
7. [Contact Management](#contact-management)
8. [Location Management](#location-management)
9. [Email Notifications](#email-notifications)
10. [End-to-End Flows](#end-to-end-flows)
11. [API Reference](#api-reference)

---

## Overview

LnF is a Spring Boot REST API that connects people who have **lost documents** (seekers) with people who have **found documents** (finders). The system supports Kenyan government-issued documents such as National IDs, Passports, Birth Certificates, Education Certificates, and Health Cards.

The core PIN verification mechanism uses the document owner's **Date of Birth (DOB)** as a PIN. A seeker must supply both the document number and their DOB to prove ownership before the finder's contact details are revealed.

---

## Architecture

```
com.finder.LnF
├── auth/           → Login, registration endpoints and JWT issuance
├── config/         → Spring Security filter chain configuration
├── contact/        → Contact details attached to a captured document
├── document/       → Core document capture, search, request, and lifecycle
├── location/       → Pickup/drop-off location details for a document
├── mailService/    → HTML email notifications via JavaMail (Gmail SMTP)
├── mpesa/          → M-Pesa integration placeholder (not yet implemented)
├── token/          → JWT generation, validation, and per-request filter
├── user/           → User entity, registration, and deletion
└── utils/          → Generic ResponseEntity wrapper
```

**Stack:** Java 17, Spring Boot 3.4.5, Spring Security, Spring Data JPA, MySQL, JavaMail, JWT (jjwt 0.12.3), Lombok, SpringDoc OpenAPI.

**Database:** MySQL (`lnf` schema). Hibernate DDL is set to `update`, so tables are created/altered automatically on startup.

**Environment variables required (loaded via `.env`):**
- `DB_USERNAME`, `DB_PASSWORD` — MySQL credentials
- `JWT_SECRET_KEY` — HMAC-SHA256 signing key
- `MAIL_USERNAME`, `MAIL_PASSWORD` — Gmail SMTP credentials

---

## Data Models

### User (`user` table)
| Column      | Type    | Notes                                      |
|-------------|---------|--------------------------------------------|
| id          | Long    | Auto-generated primary key                 |
| user_name   | VARCHAR(10) | Unique login username                  |
| dob         | VARCHAR | Stores the BCrypt-encoded password         |
| user_type   | VARCHAR | `USER`, `SEEKER`, or `ADMIN`               |

Implements Spring Security's `UserDetails`. Authorities list is empty (no role-based access control enforced at endpoint level currently).

---

### Doc (`doc` table)
| Column                  | Type        | Notes                                              |
|-------------------------|-------------|----------------------------------------------------|
| id                      | Long        | Auto-generated primary key                         |
| document_type           | VARCHAR     | Enum: `NATIONAL_ID`, `PASSPORT`, `BIRTH_CERTIFICATE`, `EDUCATION_CERTIFICATE`, `HEALTH_CARD`, `OTHER` |
| document_no             | VARCHAR     | The document's unique identifier (e.g. ID number)  |
| dob                     | DATE        | Owner's date of birth — used as the PIN            |
| official_document_names | VARCHAR     | Full name as it appears on the document            |
| description             | VARCHAR     | Optional free-text description                     |
| uploaded_by             | VARCHAR     | Username of the finder who captured the document   |
| location_id             | FK → location | Optional drop-off location                      |
| is_delivered            | BOOLEAN     | True when finder confirms delivery to drop point   |
| is_collected            | BOOLEAN     | True when seeker confirms they collected the doc   |

Relationships:
- `ManyToOne` → `LocationDetails` (a location can hold many docs)
- `OneToOne` → `Contact` (one contact record per document, owned by Contact side)

---

### Contact (`contact` table)
| Column        | Type    | Notes                                              |
|---------------|---------|----------------------------------------------------|
| id            | Long    | Auto-generated primary key                         |
| name          | VARCHAR | Full name of the contact person                    |
| user_name     | VARCHAR | Username of the logged-in user who set the contact |
| phone         | VARCHAR | Phone number (required)                            |
| email         | VARCHAR | Email address                                      |
| contact_flag  | VARCHAR | Enum: `FINDER` or `SEEKER`                         |
| doc_id        | FK → doc | The document this contact is associated with      |

A contact record is created by either the finder (after capturing a document) or the seeker (after verifying ownership). The `contactFlag` distinguishes which role the contact belongs to.

---

### LocationDetails (`location` table)
| Column                | Type    | Notes                                    |
|-----------------------|---------|------------------------------------------|
| id                    | Long    | Auto-generated primary key               |
| county                | VARCHAR | Required                                 |
| sub_county            | VARCHAR | Required                                 |
| location              | VARCHAR | Required                                 |
| village               | VARCHAR | Optional                                 |
| nearest_huduma_centre | VARCHAR | Required — nearest Huduma Centre         |
| nearest_gok_facility  | VARCHAR | Optional — nearest GoK office/facility   |

One `LocationDetails` record can be linked to many `Doc` records (a single drop point can hold multiple documents).

---

## Security & Authentication

### JWT Filter (`JwtRequestFilter`)
Every incoming HTTP request passes through `JwtRequestFilter` before reaching any controller. The filter:
1. Reads the `Authorization` header.
2. If it starts with `Bearer `, extracts the JWT token.
3. Extracts the username from the token's subject claim via `JwtUtil.extractUsername()`.
4. Loads the `UserDetails` from the database using `UserService.loadUserByUsername()`.
5. Validates the token (username match + not expired) via `JwtUtil.validateToken()`.
6. If valid, sets a `UsernamePasswordAuthenticationToken` on the `SecurityContextHolder`, making the user authenticated for the duration of the request.

### JWT Utility (`JwtUtil`)
- Tokens are signed with HMAC-SHA256 using the `jwt.secret-key` from environment.
- Expiry is controlled by `jwt.expiration-time` (default: `3600000` ms = 1 hour).
- The username is stored in both the `sub` claim and a custom `username` claim.

### Security Filter Chain (`SecurityConfiguration`)
CSRF is disabled (stateless REST API). Session management is `STATELESS` — no server-side sessions.

**Publicly accessible endpoints (no JWT required):**
- `POST /authentication/login`
- `POST /authentication/user/signup`
- `POST /authentication/seeker/signup`
- `POST /authentication/admin/register`
- All Swagger UI paths (`/swagger-ui/**`, `/v3/api-docs/**`, etc.)

**All other endpoints require a valid JWT** in the `Authorization: Bearer <token>` header.

Passwords are encoded with `BCryptPasswordEncoder`.

---

## User Management

### User Types
| Type    | Created by                        | Purpose                                      |
|---------|-----------------------------------|----------------------------------------------|
| `USER`  | `POST /authentication/user/signup` | General finder account                      |
| `SEEKER`| `POST /authentication/seeker/signup` | Person whose document is lost             |
| `ADMIN` | `POST /authentication/admin/register` | Administrative account                   |

### Registration Logic
All three registration flows follow the same pattern:
1. Check if the username already exists in `UserRepository`.
2. If not, create a new `User`, BCrypt-encode the password, set the `userType`, and save.
3. Return `201 Created` with the user object, or `400 Bad Request` if the username is taken.

For **seekers specifically**: the username is the **document number** and the password is the **DOB in `YYYY-MM-DD` format**. This mirrors the PIN concept — the seeker uses the same credentials to log in and verify ownership.

### Deletion Logic
- `DELETE /authentication/user/self-delete` — A `USER` can only delete their own account. The principal from `SecurityContextHolder` must match the requested username.
- `DELETE /authentication/admin/delete-user` — An admin can delete any non-admin account. The logic prevents deletion of other admins and prevents an admin from deleting themselves.

---

## Document Management

### Capture a Document (`POST /document/capture`)
**Who calls this:** A finder (logged-in `USER`) at a capture centre.

**Logic:**
1. Extract the authenticated username from `SecurityContextHolder` — this becomes `uploadedBy`.
2. Check if a document with the same `documentNo` already exists in the database.
3. If it does not exist: build and save a new `Doc` entity with `documentType`, `documentNo`, `dob`, `officialDocumentNames`, `description`, and `uploadedBy`. Return `201`.
4. If it already exists: return `400` with message "Document already exists!".
5. After saving, check `ContactRepository.findSeekerByDocumentNo()` — if a seeker previously registered for this document number, send them a "document found" email notification automatically.

---

### Find a Document (`GET /document/find`)
**Who calls this:** A seeker searching for their document.

**Logic:**
1. Query `DocRepository.findByDocumentTypeAndDocumentNo(docType, documentNo)`.
2. If found: return `200` with the full `Doc` entity (including `officialDocumentNames` but **not** the DOB — DOB is stored but not exposed in the response due to the `@JsonIgnore` not being on it; the frontend should not display it).
3. If not found: return `404`.

This is the first step for a seeker — they confirm the document exists in the system before entering their PIN.

---

### Request a Document / PIN Verification (`GET /document/request`)
**Who calls this:** A seeker who has confirmed their document exists and now enters their DOB as a PIN.

**Parameters:** `documentNo` (String), `dob` (LocalDate, format `YYYY-MM-DD`)

**Logic:**
1. Extract the authenticated user's username from `SecurityContextHolder`.
2. Look up the seeker's `Contact` record via `ContactRepository.findByUsername()` to get their email address.
3. Query `DocRepository.findByDocumentNoAndDob(documentNo, dob)` — this is the PIN check. Both the document number AND the DOB must match.
4. If the document is found (PIN correct):
   - Look up the finder's contact via `ContactRepository.findByUsername(doc.getUploadedBy())`.
   - If the finder has a contact record, send them an alert email via `EmailService.sendEmailAlert()` notifying them that the owner has been found.
   - Send a "document found" confirmation email to the seeker via `EmailService.sendFoundEmail()`.
   - Return `200`.
5. If not found (wrong PIN or document doesn't exist): return `404` with "Incorrect PIN or document not found."

---

### Update Document Details (`PATCH /document/update-details`)
**Who calls this:** A finder or admin correcting document information.

**Logic:**
1. Find the document by `documentNo`.
2. If found: update `documentNo`, `dob`, `officialDocumentNames`, and `description` using setters on the existing entity (preserving `id`, `uploadedBy`, `locationDetails`, `contact`, `isDelivered`, `isCollected`).
3. Save and return `200`.
4. If not found: return `400`.

---

### Delete a Document (`DELETE /document/delete`)
**Who calls this:** An admin or the finder who captured the document.

**Logic:**
1. Find the document by `documentNo`.
2. If found: check if it has an associated `LocationDetails`. If yes, delete the location first to avoid orphan records, then delete the document.
3. Return `200` on success, `404` if not found.

---

### Confirm Delivery (`PATCH /document/confirm-delivery`)
**Who calls this:** The finder, after physically delivering the document to the agreed drop-off location.

**Logic:**
1. Find the document by `documentNo`.
2. Set `isDelivered = true` and save.
3. Return `200` with "Document delivery confirmed".

---

### Confirm Pickup (`PATCH /document/confirm-pickup`)
**Who calls this:** The seeker, after physically collecting the document from the drop-off location.

**Logic:**
1. Find the document by `documentNo`.
2. Set `isCollected = true` and save.
3. Return `200` with "Document pickup confirmed".

---

## Contact Management

### Set / Update Contact (`POST /document/set-contact`)
**Who calls this:** Either a finder (after capturing a document) or a seeker (after PIN verification), to attach their contact details to the document.

**Parameters:** `documentNo` (query param), `ContactDTO` body (`fullName`, `phoneNumber`, `email`, `contactFlag`)

**Logic:**
1. Extract the authenticated username from `SecurityContextHolder`.
2. Find the document by `documentNo`. Throw `NoSuchElementException` if not found.
3. Check if the document already has a `Contact` record:
   - If **no contact exists**: create a new `Contact` with the provided details, set `username` to the authenticated user, link it to the document, and save via `docRepository.save(document)` (cascades to contact).
   - If **contact already exists**: update the existing contact's fields in place and save.
4. Return `200` with "Contact added successfully" or "Contact updated successfully".

The `contactFlag` field (`FINDER` or `SEEKER`) distinguishes whose contact details are stored. A document can only hold one contact record at a time — calling this endpoint again overwrites the previous contact.

---

## Location Management

### Set Drop-off Location (`POST /document/set-location`)
**Who calls this:** The finder, to specify where the document can be collected.

**Logic:**
1. Find the document by `documentNo`. Throw `NoSuchElementException` if not found.
2. If the document already has a `LocationDetails` record:
   - Detach the old location from the document and save (nullifies the FK).
   - Delete the old `LocationDetails` record from the database.
3. Build a new `LocationDetails` from the request body (`county`, `subCounty`, `location`, `village`, `nearestHudumaCentre`, `nearestGokFacility`).
4. Save the new location, link it to the document, and save the document.
5. Return `200` with "Successfully updated".

### Update Drop-off Location (`PATCH /document/update-location`)
Calls the same `setDocumentLocation()` service method as the POST above — the old location is replaced entirely.

### Get Document Location (`GET /document/find-location`)
**Parameters:** `docType`, `documentNo`

**Logic:**
1. Find the document by type and number.
2. If `locationDetails` is not null: return `200` with the `LocationDetails` entity.
3. If null: return `404` with "Location Details Not Found".

---

## Email Notifications

All emails are sent as HTML via Gmail SMTP (port 587, STARTTLS). The subject line is always `"LOST AND FOUND!"`.

### `sendFoundEmail(emailAddress)`
Sent to the **seeker** when:
- They successfully verify ownership via PIN (`requestDocument`), OR
- A finder captures a document that the seeker had previously registered for (`captureDoc` seeker notification).

The email body addresses the seeker by their username and instructs them to log in to view their document details.

**Guard:** The method checks that the authenticated user has a `Contact` record before sending. If no contact is found, it returns `401` with "Please set Contact Details First".

### `sendEmailAlert(username)`
Sent to the **finder** when a seeker successfully verifies ownership of the document the finder uploaded.

The method looks up the finder's contact by username to retrieve their email address. If no contact record exists for the finder, it returns `401`.

---

## End-to-End Flows

### Flow 1: Finder Captures a Document
```
1. Finder registers → POST /authentication/user/signup
2. Finder logs in   → POST /authentication/login  (receives JWT)
3. Finder captures document → POST /document/capture?docType=NATIONAL_ID
4. Finder sets their contact details → POST /document/set-contact?documentNo=...
   (contactFlag: FINDER)
5. Finder sets drop-off location → POST /document/set-location?documentNo=...
6. Finder confirms delivery → PATCH /document/confirm-delivery?documentNo=...
```

### Flow 2: Seeker Finds Their Document (Document Already in System)
```
1. Seeker searches → GET /document/find?docType=NATIONAL_ID&documentNo=...
   → 200: document exists
2. Seeker enters PIN → GET /document/request?documentNo=...&dob=YYYY-MM-DD
   → 200: emails sent to both seeker and finder
3. Seeker sets their contact details → POST /document/set-contact?documentNo=...
   (contactFlag: SEEKER)
4. Seeker views drop-off location → GET /document/find-location?docType=...&documentNo=...
5. Seeker collects document → PATCH /document/confirm-pickup?documentNo=...
```

### Flow 3: Seeker Registers When Document is NOT Yet in System
```
1. Seeker searches → GET /document/find?docType=NATIONAL_ID&documentNo=...
   → 404: document not found
2. Seeker registers → POST /authentication/seeker/signup
   { "username": "<documentNo>", "password": "<YYYY-MM-DD dob>" }
3. Seeker logs in → POST /authentication/login
4. Seeker sets their contact details → POST /document/set-contact?documentNo=...
   (contactFlag: SEEKER)
   [At this point the seeker is waiting]
5. Later: Finder captures the document → POST /document/capture
   → System automatically emails the seeker that their document has been found
6. Seeker continues from Flow 2, step 2
```

---

## API Reference

### Authentication — `/authentication`
| Method | Path                  | Auth Required | Description                        |
|--------|-----------------------|---------------|------------------------------------|
| POST   | `/login`              | No            | Login, returns JWT token           |
| POST   | `/user/signup`        | No            | Register a finder/general user     |
| POST   | `/seeker/signup`      | No            | Register a seeker (doc no. as username, DOB as password) |
| POST   | `/admin/register`     | No            | Register an admin account          |
| DELETE | `/user/self-delete`   | Yes           | User deletes their own account     |
| DELETE | `/admin/delete-user`  | Yes           | Admin deletes a non-admin user     |

### Documents — `/document`
| Method | Path                | Auth Required | Description                                          |
|--------|---------------------|---------------|------------------------------------------------------|
| GET    | `/find`             | Yes           | Search for a document by type and number             |
| POST   | `/capture`          | Yes           | Finder captures a found document into the system     |
| GET    | `/request`          | Yes           | Seeker verifies ownership via DOB PIN                |
| PATCH  | `/update-details`   | Yes           | Update document fields                               |
| DELETE | `/delete`           | Yes           | Delete a document and its location                   |
| PATCH  | `/confirm-delivery` | Yes           | Finder confirms document delivered to drop point     |
| PATCH  | `/confirm-pickup`   | Yes           | Seeker confirms document collected from drop point   |
| POST   | `/set-contact`      | Yes           | Attach or update contact details for a document      |
| POST   | `/set-location`     | Yes           | Set drop-off location for a document                 |
| PATCH  | `/update-location`  | Yes           | Replace drop-off location for a document             |
| GET    | `/find-location`    | Yes           | Retrieve drop-off location for a document            |

### Supported Document Types (`DocType`)
- `NATIONAL_ID`
- `PASSPORT`
- `BIRTH_CERTIFICATE`
- `EDUCATION_CERTIFICATE`
- `HEALTH_CARD`
- `OTHER`
