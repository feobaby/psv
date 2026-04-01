export async function verifyLicense(licenseNumber, browserbaseClient) {
  return browserbaseClient.runWorkflow(async (page) => {
    await page.goto(
      "https://member.cpsm.mb.ca/reports/public/physiciandirectoryreport",
      { waitUntil: "networkidle" },
    );

    await page.waitForSelector("button", { timeout: 15000 });

    // Click Filter button
    await page.getByText("Filter: Off").click();
    await page.waitForTimeout(1000);

    // Fill search box
    await page.waitForSelector("input", { timeout: 10000 });
    await page.fill("input", licenseNumber);
    await page.waitForTimeout(2000);

    // Take screenshot
    const screenshotPath = `./screenshots/${licenseNumber.replace("/", "-")}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });

    // Extract using a safer approach — get all text content and search
    const results = await page.evaluate((licNum) => {
      try {
        const allEls = Array.from(document.querySelectorAll("*"));
        const match = allEls.find((el) => {
          const text = el.textContent || "";
          return text.includes(licNum) && el.children.length === 0;
        });

        if (!match) return null;

        const text = (match.textContent || "").trim().replace(/\s+/g, " ");
        const dashIndex = text.lastIndexOf(" - ");
        if (dashIndex === -1) return { name: text, registrationNumber: licNum };

        const name = text.substring(0, dashIndex).trim();
        return { name, registrationNumber: licNum };
      } catch (e) {
        return { error: e.message };
      }
    }, licenseNumber);

    if (!results || results.error || !results.name) {
      return {
        name: "Unknown",
        status: "Inactive",
        expiry: "N/A",
        screenshotPath,
      };
    }

    return {
      name: results.name,
      status: "Active",
      expiry: "N/A",
      screenshotPath,
    };
  });
}
