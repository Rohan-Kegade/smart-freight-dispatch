import { chromium } from "playwright-core"

const browser = await chromium.launch({ args: ["--no-sandbox"] })
const page = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage()

page.on("console", (msg) => {
  if (msg.type() === "error") console.log("CONSOLE ERROR:", msg.text())
})
page.on("pageerror", (err) => console.log("PAGE ERROR:", err.message))
page.on("response", (res) => {
  if (res.url().includes("/api/") && !res.ok()) console.log("HTTP ERROR:", res.status(), res.url())
})

await page.goto("http://localhost:5173/login")
await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 15000 })
await page.fill('input[type="email"], input[name="email"]', "priya.deshmukh@fleetline.in")
await page.fill('input[type="password"], input[name="password"]', "fleetline123")
await page.click('button[type="submit"]')
await page.waitForTimeout(2000)

await page.goto("http://localhost:5173/settings")
await page.waitForTimeout(1500)
await page.click('text=Users & Roles')
await page.waitForTimeout(1500)
await page.screenshot({ path: "settings-users.png" })

// Click Add User
const addBtn = page.locator('button', { hasText: /Add User/i })
await addBtn.first().click()
await page.waitForTimeout(1000)
await page.screenshot({ path: "add-user-modal.png" })

const select = page.locator('select')
const optCount = await select.locator('option').count()
console.log("role select option count:", optCount)
const opts = await select.locator('option').allTextContents()
console.log("options:", JSON.stringify(opts))
const isDisabled = await select.isDisabled()
console.log("select disabled:", isDisabled)
const currentValue = await select.inputValue()
console.log("current value:", currentValue)

await browser.close()
