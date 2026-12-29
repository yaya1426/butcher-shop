import { app } from './app.ts'
import { db } from './data/db.ts'
import { prepareDemo } from './services/demo.service.ts'

await prepareDemo()

const port = Number(process.env.PORT ?? 3000)

const server = app.listen(port, (error) => {
  if (error) throw error
  console.log(`Server listening on http://localhost:${port}`)
})

// Docker sends SIGTERM on every deploy: finish the running requests, then disconnect.
function shutdown() {
  server.close(() => void db.close())
}
process.once('SIGTERM', shutdown)
process.once('SIGINT', shutdown)
