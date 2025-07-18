"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface GuardianInfoStepProps {
  data: Record<string, string>;
  onChange: (field: string, value: string) => void;
  onNext: () => void;
  onBack: () => void;
  errors: Record<string, string>;
}

export function GuardianInfoStep({ data, onChange, onNext, onBack, errors }: GuardianInfoStepProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Guardian / Caregiver Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="guardianName">Full Name *</Label>
            <Input
              id="guardianName"
              value={data.name || ""}
              onChange={(e) => onChange("name", e.target.value)}
              className={errors.name ? "border-red-500" : ""}
            />
            {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="guardianRelation">Relationship to Patient *</Label>
            <select
              id="guardianRelation"
              value={data.relation || ""}
              onChange={(e) => onChange("relation", e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Select relationship</option>
              <option value="parent">Parent</option>
              <option value="legal-guardian">Legal Guardian</option>
              <option value="foster-parent">Foster Parent</option>
              <option value="grandparent">Grandparent</option>
              <option value="other">Other</option>
            </select>
            {errors.relation && <p className="text-xs text-red-500">{errors.relation}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="guardianPhone">Phone Number *</Label>
            <Input
              id="guardianPhone"
              type="tel"
              value={data.phone || ""}
              onChange={(e) => onChange("phone", e.target.value)}
              placeholder="(555) 123-4567"
              className={errors.phone ? "border-red-500" : ""}
            />
            {errors.phone && <p className="text-xs text-red-500">{errors.phone}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="guardianEmail">Email *</Label>
            <Input
              id="guardianEmail"
              type="email"
              value={data.email || ""}
              onChange={(e) => onChange("email", e.target.value)}
              className={errors.email ? "border-red-500" : ""}
            />
            {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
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
