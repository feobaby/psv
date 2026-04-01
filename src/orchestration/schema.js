import { z } from "zod";

export const verifyLicenseSchema = z.object({
  licenseNumber: z.string().describe("The license number to verify"),
  jurisdiction: z.string().describe("The jurisdiction e.g. ontario"),
});

export const flagForHumanReviewSchema = z.object({
  reason: z.string().describe("The reason for flagging"),
});

export const markCompleteSchema = z.object({
  data: z.record(z.string(), z.unknown()).describe("The verified data"),
});
