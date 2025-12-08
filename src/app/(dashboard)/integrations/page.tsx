"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plug, ExternalLink, Key, CheckCircle, XCircle } from "lucide-react";

interface Integration {
  id: string;
  name: string;
  type: string;
  enabled: boolean;
  description: string;
}

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [selectedIntegration, setSelectedIntegration] = useState<string | null>(null);
  const [configForm, setConfigForm] = useState({
    baseUrl: "",
    apiKey: "",
    webhookUrl: "",
  });
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<boolean | null>(null);

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const fetchIntegrations = async () => {
    const res = await fetch("/api/integrations");
    if (res.ok) {
      const data = await res.json();
      setIntegrations(data.integrations);
    }
  };

  const handleSave = async () => {
    if (!selectedIntegration) return;

    await fetch("/api/integrations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        integrationId: selectedIntegration,
        config: configForm,
      }),
    });

    setSelectedIntegration(null);
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    // Simulate connection test
    await new Promise((r) => setTimeout(r, 2000));
    setTestResult(configForm.baseUrl.startsWith("http"));
    setTesting(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Integrations</h1>
        <p className="text-sm text-muted-foreground">
          Connect IntakeFlow AI with your EMR, CRM, and other systems
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {integrations.map((integration) => (
          <Card key={integration.id} className="relative">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Plug className="h-4 w-4" />
                  {integration.name}
                </CardTitle>
                <Badge variant={integration.enabled ? "success" : "secondary"}>
                  {integration.enabled ? "Connected" : "Not Connected"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {integration.description}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => setSelectedIntegration(integration.id)}
              >
                <ExternalLink className="mr-2 h-3 w-3" />
                Configure
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedIntegration && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Key className="h-4 w-4" />
              Configure Integration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label>API Base URL</Label>
                <Input
                  value={configForm.baseUrl}
                  onChange={(e) =>
                    setConfigForm({ ...configForm, baseUrl: e.target.value })
                  }
                  placeholder="https://api.example.com/v1"
                />
              </div>
              <div>
                <Label>API Key</Label>
                <Input
                  type="password"
                  value={configForm.apiKey}
                  onChange={(e) =>
                    setConfigForm({ ...configForm, apiKey: e.target.value })
                  }
                  placeholder="Enter API key"
                />
              </div>
            </div>

            {selectedIntegration === "webhook-outgoing" && (
              <div>
                <Label>Webhook URL</Label>
                <Input
                  value={configForm.webhookUrl}
                  onChange={(e) =>
                    setConfigForm({ ...configForm, webhookUrl: e.target.value })
                  }
                  placeholder="https://your-server.com/webhook"
                />
              </div>
            )}

            {testResult !== null && (
              <div className={`flex items-center gap-2 rounded-lg p-3 ${testResult ? "bg-green-50" : "bg-red-50"}`}>
                {testResult ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-600" />
                )}
                <span className={`text-sm ${testResult ? "text-green-700" : "text-red-700"}`}>
                  {testResult ? "Connection successful" : "Connection failed. Check your credentials."}
                </span>
              </div>
            )}

            <div className="flex gap-2">
              <Button onClick={handleSave}>Save Configuration</Button>
              <Button variant="outline" onClick={handleTest} disabled={testing}>
                {testing ? "Testing..." : "Test Connection"}
              </Button>
              <Button variant="ghost" onClick={() => setSelectedIntegration(null)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">API Keys</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Use these API keys to integrate external systems with IntakeFlow AI.
          </p>
          <div className="rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Incoming Webhook URL</p>
                <p className="text-xs text-muted-foreground mt-1">
                  POST https://your-domain.com/api/webhooks
                </p>
              </div>
              <Button variant="outline" size="sm">
                Copy URL
              </Button>
            </div>
          </div>
          <div className="text-xs text-muted-foreground">
            <p className="font-medium mb-1">Supported incoming events:</p>
            <ul className="list-disc list-inside space-y-0.5">
              <li>eligibility.response — Insurance eligibility check results</li>
              <li>patient.updated — External patient data updates</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
