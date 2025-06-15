export type UserRole = "ADMIN" | "COORDINATOR" | "PROVIDER" | "GUARDIAN";

export type IntakeStatus =
  | "PENDING"
  | "IN_REVIEW"
  | "APPROVED"
  | "INCOMPLETE"
  | "REJECTED";

export type DocumentType =
  | "INSURANCE_CARD"
  | "REFERRAL_LETTER"
  | "MEDICAL_RECORDS"
  | "CONSENT_FORM"
  | "IDENTIFICATION"
  | "ASSESSMENT"
  | "OTHER";

export type DocumentStatus =
  | "UPLOADED"
  | "PROCESSING"
  | "EXTRACTED"
  | "REVIEWED"
  | "REJECTED";

export interface PatientInfo {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface GuardianInfo {
  name: string;
  phone: string;
  email: string;
  relation: string;
}

export interface InsuranceInfo {
  provider: string;
  policyNumber: string;
  groupNumber: string;
  subscriberName: string;
  subscriberDob: string;
}

export interface IntakeFormData {
  patient: PatientInfo;
  guardian: GuardianInfo;
  insurance: InsuranceInfo;
  primaryDiagnosis: string;
  referralSource: string;
  medicalHistory: string[];
  medications: string[];
  allergies: string[];
  consentSigned: boolean;
}
