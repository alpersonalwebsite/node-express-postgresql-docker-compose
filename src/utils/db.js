import dotenv from 'dotenv'
import { Pool } from 'pg'

// Loads a local .env when running outside Docker; inside Docker Compose the
// variables are supplied through the service's `environment` block instead.
dotenv.config()

const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  port: parseInt(process.env.POSTGRES_PORT, 10) || 5432,
  database: process.env.POSTGRES_DB,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD
})

export default pool
