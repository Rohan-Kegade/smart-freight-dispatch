import { chromium } from "playwright-core"

const browser = await chromium.launch({ args: ["--no-sandbox"] })
const page = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage()
page.on("console", (msg) => { if (msg.type() === "error") console.log("CONSOLE ERROR:", msg.text()) })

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

const heading = page.locator('div', { hasText: /^Add User$/ }).last()
const modal = heading.locator('xpath=ancestor::div[contains(@class,"rounded-2xl")]')

await modal.locator('input').nth(0).fill("Test QA User")
await modal.locator('input').nth(1).fill("testqa@example.com")

const select = modal.locator('select')
await select.selectOption({ label: "Ops Manager" })
console.log("selected value after picking Ops Manager:", await select.inputValue())
await page.screenshot({ path: "add-user-role-selected.png" })

await modal.locator('button:has-text("Create Invite")').click()
await page.waitForTimeout(1500)
await page.screenshot({ path: "add-user-created.png" })

await browser.close()
console.log("DONE")
