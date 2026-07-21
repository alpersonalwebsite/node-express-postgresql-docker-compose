import pool from '../../utils/db'

export const getAll = async (limit, offset) => {
  const conn = await pool.connect()
  try {
    const sql = 'SELECT id, name, email FROM users ORDER BY id LIMIT $1 OFFSET $2'
    const result = await conn.query(sql, [limit, offset])

    return result.rows
  } finally {
    conn.release()
  }
}
