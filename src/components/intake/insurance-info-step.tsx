"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface InsuranceInfoStepProps {
  data: Record<string, string>;
  onChange: (field: string, value: string) => void;
  onNext: () => void;
  onBack: () => void;
  errors: Record<string, string>;
}

export function InsuranceInfoStep({ data, onChange, onNext, onBack, errors }: InsuranceInfoStepProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Insurance Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="insuranceProvider">Insurance Provider *</Label>
          <select
            id="insuranceProvider"
            value={data.provider || ""}
            onChange={(e) => onChange("provider", e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">Select insurance provider</option>
            <option value="blue-cross">Blue Cross Blue Shield</option>
            <option value="united">UnitedHealthcare</option>
            <option value="aetna">Aetna</option>
            <option value="cigna">Cigna</option>
            <option value="humana">Humana</option>
            <option value="kaiser">Kaiser Permanente</option>
            <option value="medicaid">Medicaid</option>
            <option value="medicare">Medicare</option>
            <option value="tricare">TRICARE</option>
            <option value="other">Other</option>
          </select>
          {errors.provider && <p className="text-xs text-red-500">{errors.provider}</p>}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="policyNumber">Policy / Member ID *</Label>
            <Input
              id="policyNumber"
              value={data.policyNumber || ""}
              onChange={(e) => onChange("policyNumber", e.target.value)}
              className={errors.policyNumber ? "border-red-500" : ""}
            />
            {errors.policyNumber && <p className="text-xs text-red-500">{errors.policyNumber}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="groupNumber">Group Number</Label>
            <Input
              id="groupNumber"
              value={data.groupNumber || ""}
              onChange={(e) => onChange("groupNumber", e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="subscriberName">Subscriber Name *</Label>
            <Input
              id="subscriberName"
              value={data.subscriberName || ""}
              onChange={(e) => onChange("subscriberName", e.target.value)}
              className={errors.subscriberName ? "border-red-500" : ""}
            />
            {errors.subscriberName && <p className="text-xs text-red-500">{errors.subscriberName}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="subscriberDob">Subscriber Date of Birth *</Label>
            <Input
              id="subscriberDob"
              type="date"
              value={data.subscriberDob || ""}
              onChange={(e) => onChange("subscriberDob", e.target.value)}
              className={errors.subscriberDob ? "border-red-500" : ""}
            />
            {errors.subscriberDob && <p className="text-xs text-red-500">{errors.subscriberDob}</p>}
          </div>
        </div>

        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={onBack}>Back</Button>
          <Button onClick={onNext}>Next Step</Button>
        </div>
      </CardContent>
    </Card>
  );
}
