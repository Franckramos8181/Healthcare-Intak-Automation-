"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield } from "lucide-react";

interface ConsentStepProps {
  data: { consentSigned: boolean; hipaaAcknowledged: boolean };
  onChange: (field: string, value: boolean) => void;
  onSubmit: () => void;
  onBack: () => void;
  errors: Record<string, string>;
  loading: boolean;
}

export function ConsentStep({ data, onChange, onSubmit, onBack, errors, loading }: ConsentStepProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-green-600" />
          Consent & Authorization
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="rounded-lg border bg-gray-50 p-4 text-sm text-muted-foreground space-y-2">
          <p>
            By submitting this intake form, I consent to the collection and processing of the
            provided information for the purpose of initiating ABA therapy services. I understand
            that my information will be handled in accordance with HIPAA regulations and the
            organization&apos;s privacy policy.
          </p>
          <p>
            I authorize the release of medical information necessary for treatment planning,
            insurance verification, and coordination of care with referring providers.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="consentSigned"
              checked={data.consentSigned || false}
              onChange={(e) => onChange("consentSigned", e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-gray-300"
            />
            <Label htmlFor="consentSigned" className="text-sm leading-relaxed">
              I have read and agree to the consent for treatment and authorization for
              release of information. *
            </Label>
          </div>
          {errors.consentSigned && <p className="text-xs text-red-500 ml-7">{errors.consentSigned}</p>}

          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="hipaaAcknowledged"
              checked={data.hipaaAcknowledged || false}
              onChange={(e) => onChange("hipaaAcknowledged", e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-gray-300"
            />
            <Label htmlFor="hipaaAcknowledged" className="text-sm leading-relaxed">
              I acknowledge that I have received and understand the Notice of Privacy
              Practices (HIPAA). *
            </Label>
          </div>
          {errors.hipaaAcknowledged && <p className="text-xs text-red-500 ml-7">{errors.hipaaAcknowledged}</p>}
        </div>

        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={onBack}>Back</Button>
          <Button onClick={onSubmit} disabled={loading}>
            {loading ? "Submitting..." : "Submit Intake Form"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
