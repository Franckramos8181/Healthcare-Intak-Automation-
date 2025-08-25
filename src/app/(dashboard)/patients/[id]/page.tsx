import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  User,
  Phone,
  Mail,
  MapPin,
  FileText,
  Calendar,
  Shield,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

async function getPatient(id: string) {
  const patient = await prisma.patient.findUnique({
    where: { id },
    include: {
      intakeForms: { orderBy: { createdAt: "desc" }, take: 1 },
      documents: { orderBy: { createdAt: "desc" } },
    },
  });
  return patient;
}

export default async function PatientDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const patient = await getPatient(params.id);

  if (!patient) {
    notFound();
  }

  const intake = patient.intakeForms[0];

  const statusConfig: Record<string, { label: string; variant: any }> = {
    PENDING: { label: "Pending Review", variant: "warning" },
    IN_REVIEW: { label: "In Review", variant: "default" },
    APPROVED: { label: "Approved", variant: "success" },
    INCOMPLETE: { label: "Incomplete", variant: "destructive" },
    REJECTED: { label: "Rejected", variant: "destructive" },
  };

  const status = intake
    ? statusConfig[intake.status] || statusConfig.PENDING
    : statusConfig.PENDING;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {patient.firstName} {patient.lastName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Patient ID: {patient.id}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={status.variant} className="text-sm px-3 py-1">
            {status.label}
          </Badge>
          {intake?.status === "PENDING" && (
            <div className="flex gap-2">
              <form action={`/api/patients/${patient.id}/review`} method="POST">
                <input type="hidden" name="action" value="approve" />
                <Button size="sm" type="submit">
                  Approve
                </Button>
              </form>
              <form action={`/api/patients/${patient.id}/review`} method="POST">
                <input type="hidden" name="action" value="request-info" />
                <Button size="sm" variant="outline" type="submit">
                  Request Info
                </Button>
              </form>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="h-4 w-4" />
              Patient Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>DOB: {formatDate(patient.dateOfBirth)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span>{patient.phone || "N/A"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span>{patient.email || "N/A"}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span>
                {[patient.address, patient.city, patient.state, patient.zipCode]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </div>
          </CardContent>
        </Card>

        {intake && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="h-4 w-4" />
                Insurance & Guardian
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground">Insurance Provider</p>
                <p className="font-medium">{intake.insuranceProvider || "N/A"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Policy Number</p>
                <p className="font-medium">{intake.insurancePolicyNumber || "N/A"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Guardian</p>
                <p className="font-medium">
                  {intake.guardianName || "N/A"}{" "}
                  {intake.guardianRelation && `(${intake.guardianRelation})`}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Guardian Contact</p>
                <p className="font-medium">{intake.guardianPhone || "N/A"}</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-4 w-4" />
            Documents ({patient.documents.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {patient.documents.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No documents uploaded yet.
            </p>
          ) : (
            <div className="space-y-2">
              {patient.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{doc.fileName}</p>
                      <p className="text-xs text-muted-foreground">
                        {doc.type} — {formatDate(doc.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        doc.status === "EXTRACTED"
                          ? "success"
                          : doc.status === "PROCESSING"
                          ? "warning"
                          : "secondary"
                      }
                    >
                      {doc.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {intake && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Medical Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-muted-foreground">Primary Diagnosis</p>
              <p className="font-medium">{intake.primaryDiagnosis || "N/A"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Referral Source</p>
              <p className="font-medium">{intake.referralSource || "N/A"}</p>
            </div>
            {intake.medicalHistory && (
              <div>
                <p className="text-muted-foreground">Medical History</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {(intake.medicalHistory as string[]).map((item, i) => (
                    <Badge key={i} variant="outline">{item}</Badge>
                  ))}
                </div>
              </div>
            )}
            {intake.medications && (
              <div>
                <p className="text-muted-foreground">Medications</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {(intake.medications as string[]).map((item, i) => (
                    <Badge key={i} variant="outline">{item}</Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
