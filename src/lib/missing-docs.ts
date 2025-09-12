import { DocumentType } from "@prisma/client";

interface RequiredDocument {
  type: DocumentType;
  label: string;
  required: boolean;
}

const BASE_REQUIREMENTS: RequiredDocument[] = [
  { type: "INSURANCE_CARD", label: "Insurance Card (front & back)", required: true },
  { type: "REFERRAL_LETTER", label: "Referral Letter", required: true },
  { type: "IDENTIFICATION", label: "Patient/Guardian Photo ID", required: true },
  { type: "CONSENT_FORM", label: "Signed Consent Form", required: true },
];

const INSURANCE_REQUIREMENTS: Record<string, RequiredDocument[]> = {
  medicaid: [
    ...BASE_REQUIREMENTS,
    { type: "ASSESSMENT", label: "Psychological Evaluation", required: true },
    { type: "MEDICAL_RECORDS", label: "Pediatrician Records", required: true },
  ],
  "blue-cross": [
    ...BASE_REQUIREMENTS,
    { type: "ASSESSMENT", label: "Behavioral Assessment", required: true },
  ],
  united: [
    ...BASE_REQUIREMENTS,
    { type: "ASSESSMENT", label: "Diagnostic Assessment", required: true },
    { type: "MEDICAL_RECORDS", label: "Prior Authorization", required: false },
  ],
  default: [
    ...BASE_REQUIREMENTS,
    { type: "ASSESSMENT", label: "Clinical Assessment", required: false },
  ],
};

export function getRequiredDocuments(insuranceProvider: string): RequiredDocument[] {
  const key = insuranceProvider?.toLowerCase() || "default";
  return INSURANCE_REQUIREMENTS[key] || INSURANCE_REQUIREMENTS.default;
}

export function detectMissingDocuments(
  insuranceProvider: string,
  uploadedDocTypes: DocumentType[]
): { missing: RequiredDocument[]; optional: RequiredDocument[]; complete: boolean } {
  const required = getRequiredDocuments(insuranceProvider);

  const missing = required.filter(
    (req) => req.required && !uploadedDocTypes.includes(req.type)
  );

  const optional = required.filter(
    (req) => !req.required && !uploadedDocTypes.includes(req.type)
  );

  return {
    missing,
    optional,
    complete: missing.length === 0,
  };
}
