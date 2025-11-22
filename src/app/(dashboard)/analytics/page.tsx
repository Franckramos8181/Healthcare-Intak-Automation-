"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  BarChart3,
  TrendingUp,
  Users,
  FileText,
  Shield,
  Download,
  ClipboardList,
  Calendar,
} from "lucide-react";

interface AnalyticsData {
  overview: {
    totalIntakes: number;
    totalDocuments: number;
    totalVerifications: number;
    totalReferrals: number;
    totalAppointments: number;
    conversionRate: string;
    verificationRate: string;
  };
  intakesByStatus: { status: string; count: number }[];
  documentsByStatus: { status: string; count: number }[];
  verificationsByStatus: { status: string; count: number }[];
  referralsByStatus: { status: string; count: number }[];
  monthlyIntakes: { month: string; count: number }[];
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [startDate, setStartDate] = useState(
    new Date(new Date().setMonth(new Date().getMonth() - 3))
      .toISOString()
      .slice(0, 10)
  );
  const [endDate, setEndDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  useEffect(() => {
    fetchAnalytics();
  }, [startDate, endDate]);

  const fetchAnalytics = async () => {
    const res = await fetch(
      `/api/analytics?start=${startDate}&end=${endDate}`
    );
    if (res.ok) setData(await res.json());
  };

  const handleExport = (type: string) => {
    window.open(`/api/analytics/export?type=${type}`, "_blank");
  };

  if (!data) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Track intake metrics, conversion rates, and operational performance
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-40"
          />
          <span className="text-muted-foreground">to</span>
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-40"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Intakes</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.overview.totalIntakes}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Conversion: {data.overview.conversionRate}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Documents</CardTitle>
            <FileText className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.overview.totalDocuments}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Verifications</CardTitle>
            <Shield className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.overview.totalVerifications}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Success: {data.overview.verificationRate}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.overview.totalAppointments}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4" />
              Monthly Intake Volume
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.monthlyIntakes.map((item) => (
                <div key={item.month} className="flex items-center gap-3">
                  <span className="w-20 text-sm text-muted-foreground">
                    {item.month}
                  </span>
                  <div className="flex-1">
                    <div
                      className="h-6 rounded bg-primary/20"
                      style={{
                        width: `${Math.max(
                          (item.count /
                            Math.max(...data.monthlyIntakes.map((m) => m.count))) *
                            100,
                          5
                        )}%`,
                      }}
                    >
                      <div
                        className="h-full rounded bg-primary flex items-center justify-end pr-2"
                        style={{ width: "100%" }}
                      >
                        <span className="text-xs font-medium text-white">
                          {item.count}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {data.monthlyIntakes.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No data for selected period.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-4 w-4" />
              Intake Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.intakesByStatus.map((item) => (
                <div
                  key={item.status}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{item.status}</Badge>
                  </div>
                  <span className="text-sm font-bold">{item.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Insurance Verification Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.verificationsByStatus.map((item) => (
                <div
                  key={item.status}
                  className="flex items-center justify-between"
                >
                  <Badge variant="outline">{item.status}</Badge>
                  <span className="text-sm font-bold">{item.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Referral Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.referralsByStatus.map((item) => (
                <div
                  key={item.status}
                  className="flex items-center justify-between"
                >
                  <Badge variant="outline">{item.status}</Badge>
                  <span className="text-sm font-bold">{item.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Export Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => handleExport("intakes")}>
              <Download className="mr-2 h-4 w-4" />
              Intakes Report (CSV)
            </Button>
            <Button variant="outline" onClick={() => handleExport("verifications")}>
              <Download className="mr-2 h-4 w-4" />
              Verifications Report (CSV)
            </Button>
            <Button variant="outline" onClick={() => handleExport("audit")}>
              <Download className="mr-2 h-4 w-4" />
              Audit Log (CSV)
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
