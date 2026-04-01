import { generateText, tool, stepCountIs } from "ai";
import "dotenv/config";
import { google } from "@ai-sdk/google";
import { verifyLicense as verifyOntario } from "../workflows/ontario-scraper.js";
import { verifyLicense as verifyManitoba } from "../workflows/manitoba-scraper.js";
import {
  verifyLicenseSchema,
  flagForHumanReviewSchema,
  markCompleteSchema,
} from "../schema.js";
import { VERIFY_SYSTEM_PROMPT } from "../prompt.js";
import { BrowserbaseClient } from "../browserbase/browserbase-client.js";

const jurisdictionMap = {
  ontario: verifyOntario,
  manitoba: verifyManitoba,
};

export async function runOrchestrator(licenseNumber, jurisdiction) {
  const { text, steps } = await generateText({
    model: google("gemini-2.5-flash"),
    stopWhen: stepCountIs(10),
    system: VERIFY_SYSTEM_PROMPT,
    prompt: `Verify license number ${licenseNumber} for jurisdiction: ${jurisdiction}`,
    tools: {
      verifyLicense: tool({
        description: "Navigate licensing portal and extract credential data",
        parameters: verifyLicenseSchema,
        execute: async ({ licenseNumber, jurisdiction }) => {
          const workflow = jurisdictionMap[jurisdiction.toLowerCase()];
          if (!workflow) {
            throw new Error(`Unsupported jurisdiction: ${jurisdiction}`);
          }
          const browserbase = new BrowserbaseClient();
          return await workflow(licenseNumber, browserbase);
        },
      }),
      flagForHumanReview: tool({
        description: "Escalate to human reviewer with a reason",
        parameters: flagForHumanReviewSchema,
        execute: async ({ reason }) => {
          console.warn(`Flagged for human review: ${reason}`);
          return { flagged: true, reason };
        },
      }),
      markComplete: tool({
        description: "Finalize verification and pass to validation engine",
        parameters: markCompleteSchema,
        execute: async ({ data }) => {
          return { complete: true, data };
        },
      }),
    },
  });

  return { text, steps };
}
