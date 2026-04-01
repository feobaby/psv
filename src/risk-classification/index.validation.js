import { validateLicense as validateOntario } from "./ontario-validation.js";
import { validateLicense as validateManitoba } from "./manitoba-validation.js";

const validatorMap = {
  ontario: validateOntario,
  manitoba: validateManitoba,
};

export function validateLicense(data, jurisdiction) {
  const validator = validatorMap[jurisdiction?.toLowerCase()];
  if (!validator) {
    throw new Error(`No validator found for jurisdiction: ${jurisdiction}`);
  }
  return validator(data);
}
