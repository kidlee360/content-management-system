import { Pool } from 'pg';

// One shared connection pool to the Supabase Postgres database (server only).
// Next.js loads DATABASE_URL from .env.local in development and from Vercel in production.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

pool.on('error', (err) => {
  console.error('Postgres pool error:', err);
});

export default pool;
