import dotenv from 'dotenv'
import { Pool } from 'pg'

import { readPort } from './helpers'

// Loads a local .env when running outside Docker; inside Docker Compose the
// variables are supplied through the service's `environment` block instead.
dotenv.config()

const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  // Validated, not parseInt-ed. parseInt truncates a malformed value instead of rejecting it, so
  // POSTGRES_PORT=5432abc used to become 5432 with nothing said: see the note in helpers.js.
  port: readPort('POSTGRES_PORT', process.env.POSTGRES_PORT, 5432),
  database: process.env.POSTGRES_DB,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD
})

export default pool
