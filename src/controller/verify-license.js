import { runOrchestrator } from "../orchestration/vercel-ai-sdk/orchestrator-vercel.js";
import { generatePDFReport } from "../utils/report-pdf.js";
import { buildReport } from "../services/report.js";

export async function verifyLicense(req, res) {
  const { licenseNumber, jurisdiction } = req.body;

  if (!licenseNumber || !jurisdiction) {
    return res
      .status(400)
      .json({ error: "licenseNumber and jurisdiction are required" });
  }

  try {
    const orchestratorResult = await runOrchestrator(
      licenseNumber,
      jurisdiction,
    );

    const report = buildReport({
      orchestratorResult,
      licenseNumber,
      jurisdiction,
    });

    let pdfPath = null;
    let r2Url = null;

    if (
      report.validation.result === "PASS" &&
      report.validation.riskLevel === "LOW"
    ) {
      pdfPath = await generatePDFReport(report);
    } else {
      return res.status(400).json({
        error: `Case ${report.reportId} requires human review — no PDF generated`,
      });
    }

    res.json({ ...report, pdfReport: pdfPath, pdfUrl: r2Url });
  } catch (error) {
    console.error("Orchestrator Error:", error);
    res.status(500).json({ error: error.message });
  }
}
