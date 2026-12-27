# AcadVault — Frontend Prototype

**AcadVault** is a responsive web-based **Student Result and Academic Records Management System** with Role-Based Access Control (`student`, `lecturer`, `admin`) for a university department.

This build is a **frontend-only interactive prototype** powered by React, Vite, TypeScript, Tailwind CSS, React Router, TanStack Query, and an in-browser seeded data store (`localStorage`) that mirrors the planned PostgreSQL/Supabase schema, role permissions, automatic grading, and append-only audit log.

## Quick Start

```bash
pnpm install
pnpm dev
```

Run tests and production build:

```bash
pnpm test
pnpm build
```

## Demo Login Credentials

All seeded prototype accounts use the password **`password123`**:

| Role | Name | Email | ID / Matric |
| --- | --- | --- | --- |
| **Admin** | Dr. Fatima Bello | `admin@acadvault.edu` | `STF/CSC/000` |
| **Lecturer 1** | Dr. Chinedu Okafor | `chinedu.okafor@acadvault.edu` | `STF/CSC/001` |
| **Lecturer 2** | Prof. Amina Yusuf | `amina.yusuf@acadvault.edu` | `STF/CSC/002` |
| **Lecturer 3** | Mr. Tunde Adeyemi | `tunde.adeyemi@acadvault.edu` | `STF/CSC/003` |
| **Students (1–20)** | Adebayo Samuel, ... | `student1@acadvault.edu` – `student20@acadvault.edu` | `CSC/2023/001` – `CSC/2023/020` |

## Implemented Features

- **Authentication & Session Security**: Clean AcadVault login page, Forgot Password flow, role-based routing, and a 15-minute idle session timeout with warning modal.
- **Student Portal**: Dashboard with CGPA card & current-session courses, My Courses, My Results (published results only, grouped by session & semester with semester GPA and overall CGPA), and **Download Result Statement (PDF)**.
- **Lecturer Portal**: Assigned courses dashboard and editable course score table (CA `0–30`, Exam `0–70`, live Total & Grade preview, inline validation, Save & Submit, read-only once locked).
- **Admin Portal**: Dashboard counts, Students (with **Bulk CSV Import**), Lecturers, Courses, Academic Sessions, Assign Courses, Student Registrations, Results Control (publish/unpublish & lock/unlock per course/session, read-only score inspection — admins cannot edit scores), Append-Only Audit Log (filterable by user, table, and date), and Grade Scale configuration.
- **Reset Prototype Data**: Available in the sidebar to restore the initial seed state at any time.
