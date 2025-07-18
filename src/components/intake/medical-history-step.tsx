"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { X, Plus } from "lucide-react";

interface MedicalHistoryStepProps {
  data: {
    primaryDiagnosis: string;
    referralSource: string;
    medicalHistory: string[];
    medications: string[];
    allergies: string[];
  };
  onChange: (field: string, value: any) => void;
  onNext: () => void;
  onBack: () => void;
  errors: Record<string, string>;
}

function TagInput({
  label,
  values,
  onChange,
  placeholder,
}: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder: string;
}) {
  const [inputValue, setInputValue] = useState("");

  const handleAdd = () => {
    if (inputValue.trim() && !values.includes(inputValue.trim())) {
      onChange([...values, inputValue.trim()]);
      setInputValue("");
    }
  };

  const handleRemove = (index: number) => {
    onChange(values.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex gap-2">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={placeholder}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
        />
        <Button type="button" variant="outline" size="icon" onClick={handleAdd}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {values.map((item, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800"
            >
              {item}
              <button onClick={() => handleRemove(index)} className="hover:text-blue-600">
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function MedicalHistoryStep({ data, onChange, onNext, onBack, errors }: MedicalHistoryStepProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Medical History</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="primaryDiagnosis">Primary Diagnosis *</Label>
          <Input
            id="primaryDiagnosis"
            value={data.primaryDiagnosis || ""}
            onChange={(e) => onChange("primaryDiagnosis", e.target.value)}
            placeholder="e.g., Autism Spectrum Disorder (F84.0)"
            className={errors.primaryDiagnosis ? "border-red-500" : ""}
          />
          {errors.primaryDiagnosis && <p className="text-xs text-red-500">{errors.primaryDiagnosis}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="referralSource">Referral Source *</Label>
          <select
            id="referralSource"
            value={data.referralSource || ""}
            onChange={(e) => onChange("referralSource", e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">Select referral source</option>
            <option value="pediatrician">Pediatrician</option>
            <option value="psychologist">Psychologist</option>
            <option value="school">School</option>
            <option value="self">Self/Family</option>
            <option value="insurance">Insurance Company</option>
            <option value="other-provider">Other Healthcare Provider</option>
            <option value="other">Other</option>
          </select>
          {errors.referralSource && <p className="text-xs text-red-500">{errors.referralSource}</p>}
        </div>

        <TagInput
          label="Medical History"
          values={data.medicalHistory || []}
          onChange={(v) => onChange("medicalHistory", v)}
          placeholder="Add condition and press Enter"
        />

        <TagInput
          label="Current Medications"
          values={data.medications || []}
          onChange={(v) => onChange("medications", v)}
          placeholder="Add medication and press Enter"
        />

        <TagInput
          label="Allergies"
          values={data.allergies || []}
          onChange={(v) => onChange("allergies", v)}
          placeholder="Add allergy and press Enter"
        />

        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={onBack}>Back</Button>
          <Button onClick={onNext}>Next Step</Button>
        </div>
      </CardContent>
    </Card>
  );
}
