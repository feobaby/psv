import crypto from "crypto";
import { validateLicense } from "../risk-classification/index.validation.js";

function extractData(orchestratorResult) {
  let extractedData = {};

  for (const step of orchestratorResult.steps) {
    if (step.content && Array.isArray(step.content)) {
      for (const item of step.content) {
        const data = item.result || item.output;
        if (data && (data.status || data.name)) {
          extractedData = data;
          break;
        }
      }
    }
    if (Object.keys(extractedData).length > 0) break;
  }

  return extractedData;
}

export function buildReport({
  orchestratorResult,
  licenseNumber,
  jurisdiction,
}) {
  const extractedData = extractData(orchestratorResult);
  const validation = validateLicense(extractedData, jurisdiction);

  return {
    reportId: crypto.randomUUID(),
    generatedAt: new Date().toISOString(),
    provider: { licenseNumber, jurisdiction },
    summary: orchestratorResult.text,
    rawData: extractedData,
    validation,
    result: validation.result,
    riskLevel: validation.riskLevel,
    requiresHumanReview:
      validation.result === "FAIL" || validation.riskLevel === "HIGH",
  };
}
