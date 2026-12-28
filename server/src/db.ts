import { Pool } from 'pg'

// Connection settings come from the PGHOST, PGPORT, PGDATABASE, PGUSER
// and PGPASSWORD environment variables.
export const pool = new Pool({ connectionTimeoutMillis: 3000 })

// Without this handler, losing an idle connection would crash the server.
pool.on('error', (error) => {
  console.error('Database connection lost:', error.message)
})
