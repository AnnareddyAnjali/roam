# Roam & Rest — Next.js + Neon PostgreSQL + Cloudinary

## Tech Stack
- **Frontend & Backend**: Next.js 15 (App Router, Server Components, Route Handlers)
- **Database**: Neon PostgreSQL (`@neondatabase/serverless`)
- **Media Storage**: Cloudinary (auto WebP/AVIF optimization + lazy loading)
- **CI**: GitHub Actions (`.github/workflows/ci.yml`)
- **CD**: AWS Amplify (`amplify.yml`)

## Quick Start
1. Copy `.env.example` to `.env.local` and fill in `DATABASE_URL`, `JWT_SECRET`, and `CLOUDINARY_*`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Initialize and seed Neon PostgreSQL:
   ```bash
   npm run db:seed
   ```
4. Run locally:
   ```bash
   npm run dev
   ```
5. Sign in to the SEO & Admin Portal at `/admin/login`:
   - Admin: `admin@roamrest.com` / `admin123`
   - SEO Editor: `seo@roamrest.com` / `seo123`
"# roam-and-rest-nextjs" 
"# roam" 
