"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, CheckCircle, XCircle, Clock, AlertTriangle } from "lucide-react";

interface Verification {
  id: string;
  patientId: string;
  insuranceProvider: string;
  policyNumber: string;
  subscriberName: string;
  status: string;
  verifiedAt: string | null;
  copay: string | null;
  createdAt: string;
  patient: { firstName: string; lastName: string };
}

const statusConfig: Record<string, { icon: any; color: string; variant: any }> = {
  PENDING: { icon: Clock, color: "text-yellow-600", variant: "warning" },
  VERIFIED: { icon: CheckCircle, color: "text-green-600", variant: "success" },
  DENIED: { icon: XCircle, color: "text-red-600", variant: "destructive" },
  NEEDS_REVIEW: { icon: AlertTriangle, color: "text-orange-600", variant: "warning" },
};

export default function InsurancePage() {
  const [verifications, setVerifications] = useState<Verification[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedVerification, setSelectedVerification] = useState<Verification | null>(null);
  const [verifyForm, setVerifyForm] = useState({
    copay: "",
    deductible: "",
    coinsurance: "",
    eligibilityStart: "",
    eligibilityEnd: "",
    priorAuthRequired: false,
    priorAuthNumber: "",
    notes: "",
  });

  useEffect(() => {
    fetchVerifications();
  }, [statusFilter]);

  const fetchVerifications = async () => {
    const params = new URLSearchParams();
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    const res = await fetch(`/api/insurance?${params}`);
    if (res.ok) {
      const data = await res.json();
      setVerifications(data);
    }
  };

  const handleVerify = async (action: string) => {
    if (!selectedVerification) return;

    await fetch("/api/insurance/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        verificationId: selectedVerification.id,
        action,
        coverageDetails: verifyForm,
        notes: verifyForm.notes,
      }),
    });

    setSelectedVerification(null);
    fetchVerifications();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Insurance Verification</h1>
        <p className="text-sm text-muted-foreground">
          Manage insurance eligibility verification for patients
        </p>
      </div>

      <div className="flex gap-2">
        {["ALL", "PENDING", "VERIFIED", "DENIED", "NEEDS_REVIEW"].map((s) => (
          <Button
            key={s}
            variant={statusFilter === s ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(s)}
          >
            {s === "ALL" ? "All" : s.replace("_", " ")}
          </Button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Verification Queue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {verifications.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  No verifications found.
                </p>
              ) : (
                verifications.map((v) => {
                  const config = statusConfig[v.status] || statusConfig.PENDING;
                  const Icon = config.icon;
                  return (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVerification(v)}
                      className={`w-full flex items-center justify-between rounded-lg border p-3 text-left hover:bg-gray-50 transition-colors ${
                        selectedVerification?.id === v.id ? "border-primary bg-primary/5" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`h-5 w-5 ${config.color}`} />
                        <div>
                          <p className="text-sm font-medium">
                            {v.patient.firstName} {v.patient.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {v.insuranceProvider} — {v.policyNumber}
                          </p>
                        </div>
                      </div>
                      <Badge variant={config.variant}>{v.status}</Badge>
                    </button>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {selectedVerification && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="h-4 w-4" />
                Verification Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Patient</p>
                  <p className="font-medium">
                    {selectedVerification.patient.firstName}{" "}
                    {selectedVerification.patient.lastName}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Provider</p>
                  <p className="font-medium">
                    {selectedVerification.insuranceProvider}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Policy Number</p>
                  <p className="font-medium">
                    {selectedVerification.policyNumber}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Subscriber</p>
                  <p className="font-medium">
                    {selectedVerification.subscriberName}
                  </p>
                </div>
              </div>

              {selectedVerification.status === "PENDING" && (
                <>
                  <div className="border-t pt-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">Copay</Label>
                        <Input
                          value={verifyForm.copay}
                          onChange={(e) => setVerifyForm({ ...verifyForm, copay: e.target.value })}
                          placeholder="$25"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Deductible</Label>
                        <Input
                          value={verifyForm.deductible}
                          onChange={(e) => setVerifyForm({ ...verifyForm, deductible: e.target.value })}
                          placeholder="$500"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">Eligibility Start</Label>
                        <Input
                          type="date"
                          value={verifyForm.eligibilityStart}
                          onChange={(e) => setVerifyForm({ ...verifyForm, eligibilityStart: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Eligibility End</Label>
                        <Input
                          type="date"
                          value={verifyForm.eligibilityEnd}
                          onChange={(e) => setVerifyForm({ ...verifyForm, eligibilityEnd: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs">Notes</Label>
                      <Input
                        value={verifyForm.notes}
                        onChange={(e) => setVerifyForm({ ...verifyForm, notes: e.target.value })}
                        placeholder="Additional notes..."
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button onClick={() => handleVerify("verify")} className="flex-1">
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Verify
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleVerify("review")}
                    >
                      Needs Review
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleVerify("deny")}
                    >
                      Deny
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
