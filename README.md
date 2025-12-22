# IntakeFlow AI — Healthcare Intake Automation

AI-powered intake automation platform for ABA therapy and behavioral healthcare providers. Streamline document collection, insurance verification, referral processing, and scheduling coordination.

## Features

- **Secure Patient Intake Portal** — Multi-step wizard with validation for patient info, guardian details, insurance, medical history, and consent
- **AI Document Processing** — OCR + GPT-4 powered extraction from insurance cards, referrals, and medical records
- **Document Summarization** — Automatic AI-generated summaries of uploaded documents
- **Missing Document Detection** — Insurance-specific required document tracking with automated follow-ups
- **Insurance Verification** — Full verification workflow with eligibility tracking and coverage details
- **Coordinator Dashboard** — Intake queue management, patient details, and workflow actions
- **Referral Processing** — Incoming referral management with intake conversion workflow
- **Scheduling Coordination** — Appointment scheduling with conflict detection and calendar view
- **Email/SMS Notifications** — Automated reminders via Nodemailer and Twilio (intake status, missing docs, appointments)
- **Analytics & Reporting** — Intake volume, conversion rates, verification success, CSV export
- **EMR/CRM Integration** — FHIR R4 adapter, CRM sync, and webhook system (incoming + outgoing)
- **HIPAA Compliance** — AES-256-GCM encryption, audit logging, session management, security headers
- **Role-Based Access** — Admin, Coordinator, Provider, and Guardian roles

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui |
| Backend API | Next.js API Routes |
| AI/OCR Service | Python FastAPI, OpenAI GPT-4, Tesseract OCR |
| Database | PostgreSQL with Prisma ORM |
| Auth | NextAuth.js with JWT + RBAC |
| Storage | AWS S3 (presigned URLs) |
| Notifications | Nodemailer (email), Twilio (SMS) |
| Infrastructure | Docker, docker-compose |

## Getting Started

### Prerequisites

- Node.js 20+
- Python 3.11+
- PostgreSQL 16+
- Docker & Docker Compose (optional)

### Local Development

```bash
# 1. Install dependencies
npm install
cd python-api && pip install -r requirements.txt && cd ..

# 2. Copy environment variables
cp .env.example .env
# Edit .env with your credentials

# 3. Set up the database
npx prisma migrate dev
npx prisma db seed

# 4. Start the development server
npm run dev

# 5. Start the Python API (separate terminal)
cd python-api && uvicorn main:app --reload
```

### Docker Deployment

```bash
docker-compose up -d
```

### Demo Credentials

After seeding the database:
- **Admin**: admin@brighthorizonsaba.com / admin123456
- **Coordinator**: coordinator@brighthorizonsaba.com / admin123456
- **Provider**: provider@brighthorizonsaba.com / admin123456

## Project Structure

```
├── src/
│   ├── app/
│   │   ├── (auth)/            # Login, Register pages
│   │   ├── (portal)/          # Public intake form
│   │   ├── (dashboard)/       # Protected coordinator dashboard
│   │   │   ├── dashboard/     # Main dashboard with stats
│   │   │   ├── patients/      # Patient details
│   │   │   ├── documents/     # Document management
│   │   │   ├── referrals/     # Referral processing
│   │   │   ├── scheduling/    # Appointment calendar
│   │   │   ├── insurance/     # Insurance verification
│   │   │   ├── analytics/     # Reporting dashboard
│   │   │   ├── integrations/  # EMR/CRM settings
│   │   │   └── settings/      # Org & security settings
│   │   └── api/               # API routes
│   ├── components/            # React components
│   ├── lib/                   # Utilities, services, integrations
│   └── types/                 # TypeScript definitions
├── prisma/                    # Database schema & seed
├── python-api/                # AI/OCR microservice
│   └── services/              # OCR, extraction, summarization
└── docker-compose.yml         # Container orchestration
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/intake` | Submit intake form |
| GET | `/api/patients` | List patients |
| POST | `/api/documents/upload-url` | Get S3 presigned URL |
| POST | `/api/documents/process` | Process uploaded document |
| POST | `/api/documents/summarize` | AI summarize document |
| GET | `/api/documents/missing` | Check missing docs |
| GET/POST | `/api/insurance` | Insurance verifications |
| POST | `/api/insurance/verify` | Verify/deny insurance |
| GET/POST | `/api/referrals` | Referral management |
| GET/POST | `/api/scheduling` | Appointment scheduling |
| POST | `/api/notifications` | Send email/SMS |
| GET | `/api/analytics` | Dashboard analytics |
| GET | `/api/analytics/export` | Export CSV reports |
| GET/POST | `/api/integrations` | Manage integrations |
| POST | `/api/webhooks` | Incoming webhooks |

## Security & HIPAA

- **Encryption**: AES-256-GCM for PHI at rest, TLS in transit
- **Access Control**: Role-based (Admin, Coordinator, Provider, Guardian)
- **Audit Trail**: All PHI access and state changes logged
- **Session Management**: Configurable timeout, auto-logout
- **Security Headers**: CSP, HSTS, X-Frame-Options, etc.
- **Data Retention**: Configurable retention policies (default 7 years)
- **Document Storage**: S3 with server-side encryption, presigned URLs

## License

Private — All rights reserved.
