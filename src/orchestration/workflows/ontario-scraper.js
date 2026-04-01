import { mkdirSync } from "fs";

mkdirSync("./screenshots", { recursive: true });

export async function verifyLicense(licenseNumber, browserbaseClient) {
  return browserbaseClient.runWorkflow(async (page) => {
    await page.goto(
      `https://register.cpso.on.ca/physician-info/?cpsonum=${licenseNumber}`,
      { waitUntil: "networkidle" },
    );

    await page.waitForSelector("#registration-status", { timeout: 15000 });

    const physicianData = await page.evaluate(() => {
      const findValueByLabel = (label) => {
        const elements = Array.from(
          document.querySelectorAll("dt, dd, td, th, span, p, div"),
        ).filter((el) => {
          const tag = el.tagName.toLowerCase();
          if (tag === "script" || tag === "style") return false;
          const text = el.textContent?.trim();
          if (!text || text.length > 100) return false;
          return true;
        });

        const labelEl = elements.find((el) => el.textContent.trim() === label);
        if (!labelEl) return "N/A";

        const next = labelEl.nextElementSibling;
        if (
          next &&
          next.tagName.toLowerCase() !== "script" &&
          next.textContent?.trim()
        ) {
          return next.textContent.trim();
        }
        return "N/A";
      };

      return {
        name:
          document
            .querySelector("h1")
            ?.textContent?.trim()
            .replace(/\s+/g, " ") || "Unknown",
        status:
          findValueByLabel("Member Status:")?.split("\n")[0]?.trim() || "N/A",
        expiry:
          findValueByLabel("Expiry Date:")?.split("\n")[0]?.trim() || "N/A",
      };
    });

    const screenshotPath = `./screenshots/${licenseNumber}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });

    return { ...physicianData, screenshotPath };
  });
}
