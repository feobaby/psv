export function validateLicense(data) {
  const checks = {
    isActive: data.status === "Active",
    hasName: !!data.name && data.name !== "Unknown",
  };

  const warnings = [
    "Manitoba verification is presence-only — full license details unavailable from public directory",
  ];

  let riskScore = 0;
  if (!checks.isActive) riskScore += 100;
  if (!checks.hasName) riskScore += 10;

  const riskLevel = riskScore === 0 ? "LOW" : "HIGH";
  const result = checks.isActive && checks.hasName ? "PASS" : "FAIL";

  return {
    result,
    riskScore,
    riskLevel,
    warnings,
    checks,
    verificationLevel: "PRESENCE_ONLY",
    meta: {
      verifiedAt: new Date().toISOString(),
      licenseStatus: data.status,
      providerName: data.name,
    },
  };
}
