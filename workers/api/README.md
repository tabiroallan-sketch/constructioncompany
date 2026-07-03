# Abstract Construction API — Cloudflare Workers

## Prerequisites

- Node.js 18+
- Cloudflare account
- `wrangler` CLI installed (`npm install -g wrangler` or use via npx)
- A Resend API key for email notifications

## Setup

```bash
# 1. Install dependencies
cd workers/api
npm install

# 2. Create D1 database
npx wrangler d1 create abstract-contact

# 3. Copy the database ID output and paste it into wrangler.toml
#    under [[d1_databases]] -> database_id

# 4. Create R2 bucket
npx wrangler r2 bucket create abstract-assets

# 5. Apply schema locally
npm run db:preview

# 6. Apply schema to production
npm run db:migrate

# 7. Set secrets
npx wrangler secret put RESEND_API_KEY
# Enter your Resend API key when prompted

# 8. Copy env vars
cp .env.example .env
# Edit .env with your values
```

## Development

```bash
npm run dev
```

This starts a local dev server at `http://localhost:8787`.

## Deploy

```bash
npm run deploy
```

## Endpoints

| Method | Path            | Description       |
|--------|-----------------|-------------------|
| GET    | `/api/health`   | Health check      |
| POST   | `/api/contact`  | Contact form      |

## D1 Schema

See `schema.sql` for the full database schema. Run migrations with:

```bash
npx wrangler d1 execute abstract-contact --remote --file=./schema.sql
```

## Environment Variables

See `.env.example` for all configurable variables.
