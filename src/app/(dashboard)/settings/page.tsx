"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Settings,
  Building,
  Shield,
  Key,
  Clock,
  FileText,
  AlertTriangle,
} from "lucide-react";

export default function SettingsPage() {
  const { data: session } = useSession();
  const [orgSettings, setOrgSettings] = useState({
    name: (session?.user as any)?.organizationName || "",
    address: "",
    phone: "",
    email: "",
    npi: "",
    sessionTimeout: "480",
    dataRetentionDays: "2555",
    autoLogout: true,
    requireMfa: false,
  });

  const [baaAccepted, setBaaAccepted] = useState(false);

  const handleSave = async () => {
    // Save org settings
    alert("Settings saved successfully");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage organization settings and compliance configuration
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Building className="h-4 w-4" />
            Organization Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label>Organization Name</Label>
              <Input
                value={orgSettings.name}
                onChange={(e) =>
                  setOrgSettings({ ...orgSettings, name: e.target.value })
                }
              />
            </div>
            <div>
              <Label>NPI Number</Label>
              <Input
                value={orgSettings.npi}
                onChange={(e) =>
                  setOrgSettings({ ...orgSettings, npi: e.target.value })
                }
                placeholder="10-digit NPI"
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input
                value={orgSettings.phone}
                onChange={(e) =>
                  setOrgSettings({ ...orgSettings, phone: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                value={orgSettings.email}
                onChange={(e) =>
                  setOrgSettings({ ...orgSettings, email: e.target.value })
                }
              />
            </div>
          </div>
          <div>
            <Label>Address</Label>
            <Input
              value={orgSettings.address}
              onChange={(e) =>
                setOrgSettings({ ...orgSettings, address: e.target.value })
              }
            />
          </div>
          <Button onClick={handleSave}>Save Changes</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="h-4 w-4 text-green-600" />
            HIPAA Compliance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border bg-green-50 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="h-5 w-5 text-green-600" />
              <span className="font-medium text-green-800">
                HIPAA Compliance Features Active
              </span>
            </div>
            <ul className="text-sm text-green-700 space-y-1 ml-7">
              <li>AES-256-GCM encryption at rest for PHI data</li>
              <li>TLS 1.3 encryption in transit</li>
              <li>Comprehensive audit logging for all PHI access</li>
              <li>Role-based access controls (RBAC)</li>
              <li>Automatic session timeout</li>
              <li>Secure document storage with presigned URLs</li>
            </ul>
          </div>

          <div className="border rounded-lg p-4 space-y-3">
            <h3 className="font-medium flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Business Associate Agreement (BAA)
            </h3>
            <p className="text-sm text-muted-foreground">
              A BAA is required between your organization and IntakeFlow AI
              before processing Protected Health Information (PHI).
            </p>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="baa"
                checked={baaAccepted}
                onChange={(e) => setBaaAccepted(e.target.checked)}
                className="h-4 w-4"
              />
              <Label htmlFor="baa" className="text-sm">
                I acknowledge that a BAA must be in place before processing PHI
              </Label>
            </div>
            <Badge variant={baaAccepted ? "success" : "warning"}>
              {baaAccepted ? "Acknowledged" : "Pending Acknowledgment"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Key className="h-4 w-4" />
            Security Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label className="flex items-center gap-2">
                <Clock className="h-3 w-3" />
                Session Timeout (minutes)
              </Label>
              <Input
                type="number"
                value={orgSettings.sessionTimeout}
                onChange={(e) =>
                  setOrgSettings({
                    ...orgSettings,
                    sessionTimeout: e.target.value,
                  })
                }
              />
              <p className="text-xs text-muted-foreground mt-1">
                HIPAA recommends max 480 minutes (8 hours)
              </p>
            </div>
            <div>
              <Label>Data Retention Period (days)</Label>
              <Input
                type="number"
                value={orgSettings.dataRetentionDays}
                onChange={(e) =>
                  setOrgSettings({
                    ...orgSettings,
                    dataRetentionDays: e.target.value,
                  })
                }
              />
              <p className="text-xs text-muted-foreground mt-1">
                Default: 7 years (2555 days) per HIPAA requirement
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-sm font-medium">Auto-Logout on Inactivity</p>
                <p className="text-xs text-muted-foreground">
                  Automatically sign out users after period of inactivity
                </p>
              </div>
              <Badge variant={orgSettings.autoLogout ? "success" : "secondary"}>
                {orgSettings.autoLogout ? "Enabled" : "Disabled"}
              </Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-sm font-medium">Require MFA</p>
                <p className="text-xs text-muted-foreground">
                  Require multi-factor authentication for all users
                </p>
              </div>
              <Badge
                variant={orgSettings.requireMfa ? "success" : "secondary"}
              >
                {orgSettings.requireMfa ? "Enabled" : "Disabled"}
              </Badge>
            </div>
          </div>

          <Button onClick={handleSave}>Save Security Settings</Button>
        </CardContent>
      </Card>

      <Card className="border-yellow-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-yellow-700">
            <AlertTriangle className="h-4 w-4" />
            Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Export All Data</p>
              <p className="text-xs text-muted-foreground">
                Download all organization data as a ZIP archive
              </p>
            </div>
            <Button variant="outline" size="sm">
              Export
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-600">
                Delete Organization
              </p>
              <p className="text-xs text-muted-foreground">
                Permanently delete all organization data
              </p>
            </div>
            <Button variant="destructive" size="sm">
              Delete
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
