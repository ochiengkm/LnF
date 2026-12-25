# LnF — Lost & Found API

A Spring Boot REST API that connects people who have **lost documents** with people who have **found them**. Built for the Kenyan context, supporting National IDs, Passports, Birth Certificates, Education Certificates, and Health Cards.

---

## Quick Start

### Prerequisites
- Java 17+
- Maven 3.8+
- MySQL 8+

### 1. Create the database
```sql
CREATE DATABASE lnf;
```

### 2. Configure environment variables
Copy `.env.example` to `.env` and fill in your values:
```
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password
JWT_SECRET_KEY=a-strong-secret-key-at-least-32-chars
MAIL_USERNAME=your_gmail_address
MAIL_PASSWORD=your_gmail_app_password
```

> **Gmail App Password:** Go to Google Account → Security → 2-Step Verification → App Passwords.

### 3. Run
```bash
./mvnw spring-boot:run
```

The API starts on `http://localhost:8080`.  
Swagger UI: `http://localhost:8080/swagger-ui/index.html`

---

## Environment Variables

| Variable        | Description                                      |
|-----------------|--------------------------------------------------|
| `DB_USERNAME`   | MySQL username                                   |
| `DB_PASSWORD`   | MySQL password                                   |
| `JWT_SECRET_KEY`| HMAC-SHA256 signing key (min 32 characters)      |
| `MAIL_USERNAME` | Gmail address used to send notifications         |
| `MAIL_PASSWORD` | Gmail App Password (not your account password)   |

---

## Authentication

All endpoints except login and signup require a JWT in the `Authorization` header:
```
Authorization: Bearer <token>
```

Obtain a token via `POST /authentication/login`.

---

## API Overview

### Auth — `/authentication`
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/login` | No | Login, returns JWT |
| POST | `/user/signup` | No | Register a finder |
| POST | `/seeker/signup` | No | Register a seeker (doc number as username, DOB as password) |
| POST | `/admin/register` | ADMIN | Register an admin |
| DELETE | `/user/self-delete` | Yes | Delete own account |
| DELETE | `/admin/delete-user` | ADMIN | Delete any non-admin user |

### Documents — `/document`
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/find` | Yes | Search by type and number |
| POST | `/capture` | Yes | Finder captures a document |
| POST | `/request` | Yes | Seeker verifies ownership via DOB PIN |
| PATCH | `/update-details` | Yes | Update document fields |
| DELETE | `/delete` | Yes | Delete a document |
| PATCH | `/confirm-delivery` | Yes (finder only) | Finder confirms delivery to drop point |
| PATCH | `/confirm-pickup` | Yes (seeker only) | Seeker confirms collection |
| POST | `/set-contact` | Yes | Attach contact details to a document |
| POST | `/set-location` | Yes | Set drop-off location |
| PATCH | `/update-location` | Yes | Replace drop-off location |
| GET | `/find-location` | Yes | Get drop-off location |

---

## Core Flows

**Finder captures a document:**
1. Register → `POST /authentication/user/signup`
2. Login → `POST /authentication/login`
3. Capture → `POST /document/capture?docType=NATIONAL_ID`
4. Set contact → `POST /document/set-contact?documentNo=...`
5. Set location → `POST /document/set-location?documentNo=...`
6. Confirm delivery → `PATCH /document/confirm-delivery?documentNo=...`

**Seeker claims their document:**
1. Search → `GET /document/find?docType=NATIONAL_ID&documentNo=...`
2. Verify PIN → `POST /document/request` `{ "documentNo": "...", "dob": "YYYY-MM-DD" }`
3. Set contact → `POST /document/set-contact?documentNo=...`
4. View location → `GET /document/find-location?docType=...&documentNo=...`
5. Confirm pickup → `PATCH /document/confirm-pickup?documentNo=...`

---

## Supported Document Types
`NATIONAL_ID` · `PASSPORT` · `BIRTH_CERTIFICATE` · `EDUCATION_CERTIFICATE` · `HEALTH_CARD` · `OTHER`

---

## Tech Stack
Java 17 · Spring Boot 3.4.5 · Spring Security · Spring Data JPA · MySQL · JavaMail · JWT (jjwt 0.12.3) · Lombok · SpringDoc OpenAPI
