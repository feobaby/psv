import PDFDocument from "pdfkit";
import fs from "fs";

export async function generatePDFReport(reportData) {
  const { reportId, generatedAt, provider, rawData, validation } = reportData;
  const outputPath = `./reports/${reportId}.pdf`;

  fs.mkdirSync("./reports", { recursive: true });

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(outputPath);
    doc.pipe(stream);

    const leftX = 50;
    const pageWidth = doc.page.width - 100;

    // ── OUTER BORDER ──
    const drawBorder = (y, height) => {
      doc.rect(leftX, y, pageWidth, height).stroke("#2d3748");
    };

    const drawDivider = (y) => {
      doc
        .moveTo(leftX, y)
        .lineTo(leftX + pageWidth, y)
        .stroke("#2d3748");
    };

    const sectionHeader = (text, y) => {
      doc.rect(leftX, y, pageWidth, 24).fill("#2d3748");
      doc
        .fillColor("white")
        .fontSize(11)
        .font("Helvetica-Bold")
        .text(text, leftX + 10, y + 7);
      return y + 24;
    };

    const infoRow = (label, value, y) => {
      doc
        .fontSize(11)
        .font("Helvetica-Bold")
        .fillColor("#2d3748")
        .text(`${label}`, leftX + 10, y, { continued: true, width: 150 });
      doc
        .font("Helvetica")
        .fillColor("#4a5568")
        .text(value || "N/A");
      return doc.y;
    };

    const checkRow = (label, passed, y) => {
      const icon = passed ? "✓" : "✗";
      const color = passed ? "#38a169" : "#e53e3e";
      doc
        .fontSize(11)
        .font("Helvetica")
        .fillColor(color)
        .text(`${icon}  ${label}`, leftX + 10, y);
      return doc.y;
    };

    let y = 50;

    // ── HEADER ──
    doc.rect(leftX, y, pageWidth, 60).fill("#1a365d");
    doc
      .fillColor("white")
      .fontSize(16)
      .font("Helvetica-Bold")
      .text("PRIMARY SOURCE VERIFICATION", leftX, y + 10, {
        width: pageWidth,
        align: "center",
      });
    doc
      .fontSize(14)
      .text("REPORT", leftX, y + 30, { width: pageWidth, align: "center" });
    y += 60;

    drawDivider(y);

    // ── REPORT META ──
    y = sectionHeader("", y); // invisible — just divider
    y += 4;
    y = infoRow("Report ID:", reportId, y) + 4;
    y = infoRow("Verified At:", new Date(generatedAt).toUTCString(), y) + 4;
    y = infoRow("Verified By:", "PSV-AI Agent v1.0", y) + 8;

    drawDivider(y);

    // ── PROVIDER DETAILS ──
    y = sectionHeader("PROVIDER DETAILS", y);
    y += 4;
    y = infoRow("Name:", rawData.name || "Unknown", y) + 4;
    y = infoRow("License Number:", provider.licenseNumber, y) + 4;
    y =
      infoRow(
        "Jurisdiction:",
        provider.jurisdiction.charAt(0).toUpperCase() +
          provider.jurisdiction.slice(1) +
          ", Canada",
        y,
      ) + 4;
    y = infoRow("Primary Source:", "CPSO Register", y) + 8;

    drawDivider(y);

    // ── VERIFICATION RESULT ──
    y = sectionHeader("VERIFICATION RESULT", y);
    y += 4;
    y =
      infoRow(
        "Status:",
        `${rawData.status || "N/A"} ${validation.checks.isActive ? "✓" : "✗"}`,
        y,
      ) + 4;
    y = infoRow("Expiry:", rawData.expiry || "N/A", y) + 4;
    y =
      infoRow(
        "Sanctions:",
        validation.checks.hasSanctions ? "Found ✗" : "None Found ✓",
        y,
      ) + 4;
    y = infoRow("Overall:", validation.result, y) + 4;
    y = infoRow("Risk Level:", validation.riskLevel, y) + 8;

    drawDivider(y);

    // ── COMPLIANCE CHECKS ──
    y = sectionHeader("COMPLIANCE CHECKS", y);
    y += 4;
    y = checkRow("License Active", validation.checks.isActive, y) + 4;
    y = checkRow("Not Expired", validation.checks.isNotExpired, y) + 4;
    y = checkRow("Provider Name Confirmed", validation.checks.hasName, y) + 4;
    y = checkRow("No Sanctions", !validation.checks.hasSanctions, y) + 8;

    drawDivider(y);

    // ── EVIDENCE ──
    y = sectionHeader("EVIDENCE", y);
    y += 4;

    if (rawData.screenshotPath && fs.existsSync(rawData.screenshotPath)) {
      doc.image(rawData.screenshotPath, leftX + 10, y, {
        fit: [pageWidth - 20, 280],
        align: "center",
      });
      y += 290;
    } else {
      doc
        .fontSize(11)
        .font("Helvetica")
        .fillColor("#718096")
        .text("[Screenshot not available]", leftX + 10, y);
      y += 20;
    }

    y += 8;
    drawDivider(y);

    // ── REVIEWER SIGN-OFF ──
    y = sectionHeader("REVIEWER SIGN-OFF", y);
    y += 12;
    infoRow("Reviewed By:", "___________________________________", y);
    y += 24;
    infoRow("Date:", "___________________________________", y);
    y += 24;
    infoRow("Signature:", "___________________________________", y);
    y += 24;

    // ── OUTER BORDER ──
    drawBorder(50, y - 50 + 20);

    // ── FOOTER ──
    doc
      .fontSize(9)
      .fillColor("#718096")
      .text(
        `PSV-AI Automated Credentialing System — Report ID: ${reportId}`,
        leftX,
        doc.page.height - 40,
        { width: pageWidth, align: "center" },
      );

    doc.end();
    stream.on("finish", () => resolve(outputPath));
    stream.on("error", reject);
  });
}
