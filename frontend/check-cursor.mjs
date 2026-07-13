import { chromium } from "playwright-core"

const browser = await chromium.launch({ args: ["--no-sandbox"] })
const page = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage()

await page.goto("http://localhost:5173/login")
await page.waitForSelector('input[type="email"]', { timeout: 15000 })
await page.fill('input[type="email"]', "priya.deshmukh@fleetline.in")
await page.fill('input[type="password"]', "fleetline123")
await page.click('button[type="submit"]')
await page.waitForTimeout(2000)
await page.goto("http://localhost:5173/settings")
await page.waitForTimeout(1500)
await page.click('text=Users & Roles')
await page.waitForTimeout(1000)
await page.click('button:has-text("Add User")')
await page.waitForTimeout(800)

const select = page.locator('select')
const cursor = await select.evaluate(el => getComputedStyle(el).cursor)
const bg = await select.evaluate(el => getComputedStyle(el).backgroundImage)
console.log("cursor:", cursor, "| backgroundImage:", bg)

// Try selecting a different option, like a real user would
await select.selectOption({ label: "Viewer" })
console.log("value after selecting Viewer:", await select.inputValue())

await browser.close()
