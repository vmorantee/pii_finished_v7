# SDCE Project 1: Internship Management Platform
> **Student Digital Career Ecosystem (SDCE)** – Internship and Placement Management Module.

This project serves as a comprehensive demonstration platform for managing internship placements within the SDCE ecosystem. The solution focuses on integrating internship matching workflows, ensuring interoperability with external SDCE modules, and applying industry-standard software engineering practices.

---

## 🚀 Architecture & Technology Stack

The application is architected with a clear separation of concerns between the client-side (Frontend) and the server-side (API).

*   **Frontend:** React.js + Next.js
*   **Backend:** Node.js + Express.js + TypeScript
*   **Database & ORM:** PostgreSQL + Prisma ORM
*   **Security:** JWT (JSON Web Tokens) with Role-Based Access Control (RBAC)

---

## ✨ Core Features

*   **Role-Based Views:** Specialized interfaces for Applicants, Companies, and Administrators.
*   **Advanced Dashboard:** Responsive dark-mode interface with project metrics.
*   **Full CRUD Operations:** Management of internship postings.
*   **Intelligent Matching Algorithm:** Filtering offers based on compatibility scores.
*   **Interoperability Layer:** Modular structure designed for external service integration.

---

## 🔀 API Documentation

*   **API Client:** `src/services/sdceApi.js`
*   **API Gateway:** `server/index.js`

| Endpoint | Description |
| --- | --- |
| `/api/v1/auth` | JWT-based authentication |
| `/api/v1/companies` | Company profile management |
| `/api/v1/offers` | Internship posting lifecycle |
| `/api/v1/applications` | Application and status tracking |
| `/api/v1/matches` | Compatibility score calculation |
---

## ✅ Validation

### Functional Requirements
| Requirement | Status |
| --- | --- |
| Internship Offer View | **Implemented** |
| Application Tracking | **Implemented** |
| Job Fair Data Import | **Seeded** |
| Portfolio Matching | **Implemented** |
| Auth & Security | **Implemented** |

### Non-Functional Requirements
* **Responsive UI:** Implemented
* **Dark Mode:** Implemented
* **REST Standards:** Implemented

---

## 🛠️ Setup & Build

1. **Install:** `npm install`
2. **Database:** `npx prisma migrate dev`
3. **Dev Mode:** `npm run dev`
4. **Production Build:** `npm run build`

---