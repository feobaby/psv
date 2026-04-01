import Browserbase from "@browserbasehq/sdk";
import { chromium } from "playwright-core";

export class BrowserbaseClient {
  async runWorkflow(callback) {
    const bb = new Browserbase({ apiKey: process.env.BROWSERBASE_API_KEY });

    const session = await bb.sessions.create({
      projectId: process.env.BROWSERBASE_PROJECT_ID,
    });

    const browser = await chromium.connectOverCDP(session.connectUrl);

    try {
      const context = await browser.newContext();
      const page = await context.newPage();
      return await callback(page);
    } finally {
      await browser.close();
    }
  }
}
