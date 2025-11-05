"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ClipboardList, Plus, User, Phone, Calendar } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Referral {
  id: string;
  referringProvider: string;
  referringNpi: string | null;
  referringPhone: string | null;
  patientFirstName: string;
  patientLastName: string;
  patientDob: string;
  recommendedServices: string | null;
  urgency: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
}

const statusConfig: Record<string, { label: string; variant: any }> = {
  RECEIVED: { label: "Received", variant: "default" },
  PENDING_INTAKE: { label: "Pending Intake", variant: "warning" },
  CONVERTED: { label: "Converted", variant: "success" },
  DECLINED: { label: "Declined", variant: "destructive" },
  EXPIRED: { label: "Expired", variant: "secondary" },
};

export default function ReferralsPage() {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [formData, setFormData] = useState({
    referringProvider: "",
    referringNpi: "",
    referringPhone: "",
    referringEmail: "",
    patientFirstName: "",
    patientLastName: "",
    patientDob: "",
    recommendedServices: "",
    urgency: "routine",
    notes: "",
  });

  useEffect(() => {
    fetchReferrals();
  }, [statusFilter]);

  const fetchReferrals = async () => {
    const params = new URLSearchParams();
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    const res = await fetch(`/api/referrals?${params}`);
    if (res.ok) setReferrals(await res.json());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/referrals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    if (res.ok) {
      setShowForm(false);
      setFormData({
        referringProvider: "", referringNpi: "", referringPhone: "",
        referringEmail: "", patientFirstName: "", patientLastName: "",
        patientDob: "", recommendedServices: "", urgency: "routine", notes: "",
      });
      fetchReferrals();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Referrals</h1>
          <p className="text-sm text-muted-foreground">
            Manage incoming referrals and convert to intakes
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-2 h-4 w-4" />
          New Referral
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add New Referral</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <Label>Referring Provider *</Label>
                  <Input value={formData.referringProvider} onChange={(e) => setFormData({ ...formData, referringProvider: e.target.value })} required />
                </div>
                <div>
                  <Label>NPI</Label>
                  <Input value={formData.referringNpi} onChange={(e) => setFormData({ ...formData, referringNpi: e.target.value })} />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input value={formData.referringPhone} onChange={(e) => setFormData({ ...formData, referringPhone: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <Label>Patient First Name *</Label>
                  <Input value={formData.patientFirstName} onChange={(e) => setFormData({ ...formData, patientFirstName: e.target.value })} required />
                </div>
                <div>
                  <Label>Patient Last Name *</Label>
                  <Input value={formData.patientLastName} onChange={(e) => setFormData({ ...formData, patientLastName: e.target.value })} required />
                </div>
                <div>
                  <Label>Patient DOB *</Label>
                  <Input type="date" value={formData.patientDob} onChange={(e) => setFormData({ ...formData, patientDob: e.target.value })} required />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label>Recommended Services</Label>
                  <Input value={formData.recommendedServices} onChange={(e) => setFormData({ ...formData, recommendedServices: e.target.value })} placeholder="e.g., ABA therapy, behavioral assessment" />
                </div>
                <div>
                  <Label>Urgency</Label>
                  <select value={formData.urgency} onChange={(e) => setFormData({ ...formData, urgency: e.target.value })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="routine">Routine</option>
                    <option value="urgent">Urgent</option>
                    <option value="emergent">Emergent</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit">Submit Referral</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-2">
        {["ALL", "RECEIVED", "PENDING_INTAKE", "CONVERTED", "DECLINED"].map((s) => (
          <Button key={s} variant={statusFilter === s ? "default" : "outline"} size="sm" onClick={() => setStatusFilter(s)}>
            {s === "ALL" ? "All" : s.replace("_", " ")}
          </Button>
        ))}
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="space-y-2">
            {referrals.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No referrals found.</p>
            ) : (
              referrals.map((ref) => {
                const config = statusConfig[ref.status] || statusConfig.RECEIVED;
                return (
                  <div key={ref.id} className="flex items-center justify-between rounded-lg border p-4">
                    <div className="flex items-center gap-4">
                      <ClipboardList className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-sm">
                          {ref.patientFirstName} {ref.patientLastName}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            Dr. {ref.referringProvider}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(ref.createdAt)}
                          </span>
                          {ref.recommendedServices && (
                            <span>{ref.recommendedServices}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {ref.urgency === "urgent" && (
                        <Badge variant="destructive">Urgent</Badge>
                      )}
                      <Badge variant={config.variant}>{config.label}</Badge>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
