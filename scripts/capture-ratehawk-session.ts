/**
 * Helper CLI script to log into RateHawk once interactively (including 2FA)
 * and export the authenticated Playwright storageState for server-side scraping.
 *
 * Usage:
 *   npm run ratehawk:login
 */
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { chromium } from "playwright";

async function main() {
  const sessionPath = path.join(process.cwd(), "ratehawk-session.json");
  console.log("\n=== RateHawk B2B Session Capture ===");
  console.log("Launching Chromium in headed mode at https://www.ratehawk.com ...\n");

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto("https://www.ratehawk.com/", { waitUntil: "domcontentloaded" });

  // Pre-fill email from environment if available
  const presetEmail = process.env.RATEHAWK_PORTAL_EMAIL?.trim();
  if (presetEmail) {
    const emailInput = page.locator('input[type="email"], input[name="login"]').first();
    if ((await emailInput.count()) > 0) {
      await emailInput.fill(presetEmail).catch(() => {});
    }
  }

  console.log("1. Complete your RateHawk login and any 2FA prompt in the browser window.");
  console.log("2. Wait until your agent dashboard is fully loaded.");

  const rl = readline.createInterface({ input, output });
  await rl.question("\nPress [ENTER] here once logged in to export your session... ");
  rl.close();

  await context.storageState({ path: sessionPath });
  await browser.close();

  const rawJson = fs.readFileSync(sessionPath, "utf8");
  const base64Session = Buffer.from(rawJson, "utf8").toString("base64");

  console.log(`\nSaved Playwright storageState to: ${sessionPath}`);
  console.log("\nAdd this line to your .env.local or deployment environment:\n");
  console.log(`RATEHAWK_MOCK_MODE=false`);
  console.log(`RATEHAWK_SESSION_JSON_BASE64=${base64Session}\n`);
}

main().catch((err) => {
  console.error("Failed to capture RateHawk session:", err);
  process.exit(1);
});
