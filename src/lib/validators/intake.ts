import { z } from "zod";

export const patientInfoSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  gender: z.string().min(1, "Gender is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  email: z.string().email("Valid email is required"),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zipCode: z.string().min(5, "Valid ZIP code is required"),
});

export const guardianInfoSchema = z.object({
  name: z.string().min(1, "Guardian name is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  email: z.string().email("Valid email is required"),
  relation: z.string().min(1, "Relationship is required"),
});

export const insuranceInfoSchema = z.object({
  provider: z.string().min(1, "Insurance provider is required"),
  policyNumber: z.string().min(1, "Policy number is required"),
  groupNumber: z.string().optional(),
  subscriberName: z.string().min(1, "Subscriber name is required"),
  subscriberDob: z.string().min(1, "Subscriber date of birth is required"),
});

export const medicalInfoSchema = z.object({
  primaryDiagnosis: z.string().min(1, "Primary diagnosis is required"),
  referralSource: z.string().min(1, "Referral source is required"),
  medicalHistory: z.array(z.string()).default([]),
  medications: z.array(z.string()).default([]),
  allergies: z.array(z.string()).default([]),
});

export const consentSchema = z.object({
  consentSigned: z.literal(true, {
    errorMap: () => ({ message: "You must agree to the terms to continue" }),
  }),
  hipaaAcknowledged: z.literal(true, {
    errorMap: () => ({ message: "HIPAA acknowledgment is required" }),
  }),
});

export const fullIntakeSchema = z.object({
  patient: patientInfoSchema,
  guardian: guardianInfoSchema,
  insurance: insuranceInfoSchema,
  medical: medicalInfoSchema,
  consent: consentSchema,
});

export type PatientInfoData = z.infer<typeof patientInfoSchema>;
export type GuardianInfoData = z.infer<typeof guardianInfoSchema>;
export type InsuranceInfoData = z.infer<typeof insuranceInfoSchema>;
export type MedicalInfoData = z.infer<typeof medicalInfoSchema>;
export type ConsentData = z.infer<typeof consentSchema>;
export type FullIntakeData = z.infer<typeof fullIntakeSchema>;
