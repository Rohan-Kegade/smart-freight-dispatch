import "dotenv/config"
import { createApp } from "./app.js"

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is not set — add it to backend/.env")
}

const port = Number(process.env.PORT) || 4000
const app = createApp()

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`)
})
