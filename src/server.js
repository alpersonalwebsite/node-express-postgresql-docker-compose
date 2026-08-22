import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'

import userRouter from './resources/users/router'
import { readPort } from './utils/helpers'

// A NUMBER, not the raw string. app.listen() treats a string as a unix socket path, so PORT=abc
// used to start a server that nothing could reach: see the note in utils/helpers.js.
const PORT = readPort('PORT', process.env.PORT, 3000)

const app = express()

app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(morgan('dev'))

app.use('/api/users', userRouter)

app.get('/', (req, res) => {
  res.json({
    message: 'Node.js, Express and PostgreSQL with Docker Compose!'
  })
})

app.get('*', (req, res) => {
  res.status(404).json({ message: 'Not found' })
})

// The pg pool connects lazily on the first query, so we start listening right
// away; requests that hit the database before it is ready simply return a 500.
export const start = () => {
  app.listen(PORT, () => {
    console.log(`REST API on http://localhost:${PORT}`)
  })
}
