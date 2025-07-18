"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, CheckCircle } from "lucide-react";
import { StepIndicator } from "@/components/intake/step-indicator";
import { PatientInfoStep } from "@/components/intake/patient-info-step";
import { GuardianInfoStep } from "@/components/intake/guardian-info-step";
import { InsuranceInfoStep } from "@/components/intake/insurance-info-step";
import { MedicalHistoryStep } from "@/components/intake/medical-history-step";
import { ConsentStep } from "@/components/intake/consent-step";

const STEPS = [
  { id: 1, title: "Patient Info" },
  { id: 2, title: "Guardian" },
  { id: 3, title: "Insurance" },
  { id: 4, title: "Medical" },
  { id: 5, title: "Consent" },
];

export default function IntakePage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [patientData, setPatientData] = useState<Record<string, string>>({});
  const [guardianData, setGuardianData] = useState<Record<string, string>>({});
  const [insuranceData, setInsuranceData] = useState<Record<string, string>>({});
  const [medicalData, setMedicalData] = useState<Record<string, any>>({
    medicalHistory: [],
    medications: [],
    allergies: [],
  });
  const [consentData, setConsentData] = useState<Record<string, boolean>>({});

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!patientData.firstName) newErrors.firstName = "Required";
      if (!patientData.lastName) newErrors.lastName = "Required";
      if (!patientData.dateOfBirth) newErrors.dateOfBirth = "Required";
      if (!patientData.gender) newErrors.gender = "Required";
      if (!patientData.phone) newErrors.phone = "Required";
      if (!patientData.email) newErrors.email = "Required";
      if (!patientData.address) newErrors.address = "Required";
      if (!patientData.city) newErrors.city = "Required";
      if (!patientData.state) newErrors.state = "Required";
      if (!patientData.zipCode) newErrors.zipCode = "Required";
    } else if (step === 2) {
      if (!guardianData.name) newErrors.name = "Required";
      if (!guardianData.phone) newErrors.phone = "Required";
      if (!guardianData.email) newErrors.email = "Required";
      if (!guardianData.relation) newErrors.relation = "Required";
    } else if (step === 3) {
      if (!insuranceData.provider) newErrors.provider = "Required";
      if (!insuranceData.policyNumber) newErrors.policyNumber = "Required";
      if (!insuranceData.subscriberName) newErrors.subscriberName = "Required";
      if (!insuranceData.subscriberDob) newErrors.subscriberDob = "Required";
    } else if (step === 4) {
      if (!medicalData.primaryDiagnosis) newErrors.primaryDiagnosis = "Required";
      if (!medicalData.referralSource) newErrors.referralSource = "Required";
    } else if (step === 5) {
      if (!consentData.consentSigned) newErrors.consentSigned = "Required";
      if (!consentData.hipaaAcknowledged) newErrors.hipaaAcknowledged = "Required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setErrors({});
    setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(5)) return;

    setLoading(true);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient: patientData,
          guardian: guardianData,
          insurance: insuranceData,
          medical: medicalData,
          consent: consentData,
        }),
      });

      if (res.ok) {
        setSubmitted(true);
      }
    } catch {
      setErrors({ submit: "Failed to submit. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center max-w-md">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Intake Form Submitted</h1>
          <p className="mt-3 text-muted-foreground">
            Thank you for completing the intake form. Our team will review your
            submission and reach out within 1-2 business days.
          </p>
          <button
            onClick={() => router.push("/")}
            className="mt-6 text-primary hover:underline text-sm"
          >
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto flex items-center gap-2 px-6 py-4">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <FileText className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold">IntakeFlow AI</span>
        </div>
      </header>

      <main className="container mx-auto max-w-2xl px-4 py-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold">Patient Intake Form</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Please complete all sections below. Fields marked with * are required.
          </p>
        </div>

        <StepIndicator steps={STEPS} currentStep={currentStep} />

        {errors.submit && (
          <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600">
            {errors.submit}
          </div>
        )}

        {currentStep === 1 && (
          <PatientInfoStep
            data={patientData}
            onChange={(f, v) => setPatientData((p) => ({ ...p, [f]: v }))}
            onNext={handleNext}
            errors={errors}
          />
        )}
        {currentStep === 2 && (
          <GuardianInfoStep
            data={guardianData}
            onChange={(f, v) => setGuardianData((p) => ({ ...p, [f]: v }))}
            onNext={handleNext}
            onBack={handleBack}
            errors={errors}
          />
        )}
        {currentStep === 3 && (
          <InsuranceInfoStep
            data={insuranceData}
            onChange={(f, v) => setInsuranceData((p) => ({ ...p, [f]: v }))}
            onNext={handleNext}
            onBack={handleBack}
            errors={errors}
          />
        )}
        {currentStep === 4 && (
          <MedicalHistoryStep
            data={medicalData}
            onChange={(f, v) => setMedicalData((p) => ({ ...p, [f]: v }))}
            onNext={handleNext}
            onBack={handleBack}
            errors={errors}
          />
        )}
        {currentStep === 5 && (
          <ConsentStep
            data={consentData as any}
            onChange={(f, v) => setConsentData((p) => ({ ...p, [f]: v }))}
            onSubmit={handleSubmit}
            onBack={handleBack}
            errors={errors}
            loading={loading}
          />
        )}
      </main>
    </div>
  );
}
