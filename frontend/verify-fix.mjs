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
await page.screenshot({ path: "add-user-fixed.png" })

// Fill and actually create a user with a specific role to confirm end-to-end
await page.fill('input >> nth=0', "Test QA User")
await page.fill('input >> nth=1', "testqa@example.com")
const select = page.locator('select')
await select.selectOption({ label: "Ops Manager" })
await page.screenshot({ path: "add-user-role-selected.png" })
await page.click('button:has-text("Create Invite")')
await page.waitForTimeout(1200)
await page.screenshot({ path: "add-user-created.png" })
await page.click('button:has-text("Done")')
await page.waitForTimeout(800)
await page.screenshot({ path: "users-list-after.png" })

await browser.close()
