export function validateLicense(data) {
  const today = new Date();

  const status = (data.status || "").trim().toUpperCase();
  const name = data.name || "Unknown";
  const expiryRaw = data.expiry || "N/A";

  const isPermanent = expiryRaw === "N/A" || expiryRaw === "None";

  let isExpired = false;
  let daysUntilExpiry = null;

  if (!isPermanent) {
    const expiryDate = new Date(expiryRaw);
    if (!isNaN(expiryDate.getTime())) {
      isExpired = expiryDate < today;
      daysUntilExpiry = Math.floor(
        (expiryDate - today) / (1000 * 60 * 60 * 24),
      );
    }
  }

  const checks = {
    isActive: status === "ACTIVE",
    isNotExpired: isPermanent ? true : !isExpired,
    isExpiryValid: isPermanent || !isNaN(new Date(expiryRaw).getTime()),
    hasName: name !== "Unknown" && name.length > 0,
  };

  const result = checks.isActive && checks.isNotExpired ? "PASS" : "FAIL";

  let riskScore = 0;
  if (!checks.isActive) riskScore += 50;
  if (isExpired) riskScore += 100;
  if (!checks.hasName) riskScore += 20;

  return {
    result,
    riskScore,
    riskLevel: riskScore >= 50 ? "HIGH" : riskScore > 0 ? "MEDIUM" : "LOW",
    warnings: isPermanent
      ? ["Permanent license - no expiry date provided"]
      : [],
    checks,
    meta: {
      verifiedAt: today.toISOString(),
      daysUntilExpiry: isPermanent ? "N/A" : daysUntilExpiry,
    },
  };
}
