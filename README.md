# IntakeFlow AI — Healthcare Intake Automation

AI-powered intake automation platform for ABA therapy and behavioral healthcare providers.

## Features

- Secure patient intake portal with multi-step forms
- AI-powered document extraction and summarization
- Insurance verification workflow
- Automated follow-up notifications (email/SMS)
- Intake coordinator dashboard
- Referral processing and scheduling
- EMR/CRM integration layer
- HIPAA-compliant architecture

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes, Python FastAPI
- **Database**: PostgreSQL with Prisma ORM
- **AI/ML**: OpenAI GPT-4, Tesseract OCR
- **Infrastructure**: Docker, AWS S3

## Getting Started

### Prerequisites

- Node.js 20+
- Python 3.11+
- PostgreSQL 16+
- Docker & Docker Compose (optional)

### Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   cd python-api && pip install -r requirements.txt
   ```
3. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
4. Set up the database:
   ```bash
   npx prisma migrate dev
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

### Docker

```bash
docker-compose up -d
```

## Project Structure

```
├── src/
│   ├── app/          # Next.js App Router pages and API routes
│   ├── components/   # React components (ui, shared, feature-specific)
│   ├── lib/          # Utility functions and service clients
│   ├── hooks/        # Custom React hooks
│   └── types/        # TypeScript type definitions
├── prisma/           # Database schema and migrations
├── python-api/       # FastAPI microservice for AI/OCR processing
└── docker-compose.yml
```

## License

Private — All rights reserved.
