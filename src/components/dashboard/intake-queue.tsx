"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Eye, Clock, ChevronRight } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

interface IntakeItem {
  id: string;
  patientName: string;
  status: string;
  submittedAt: string;
  guardianName: string;
  insuranceProvider: string;
  documentsCount: number;
  missingDocs: number;
}

interface IntakeQueueProps {
  intakes: IntakeItem[];
}

const statusConfig: Record<string, { label: string; variant: any }> = {
  PENDING: { label: "Pending", variant: "warning" },
  IN_REVIEW: { label: "In Review", variant: "default" },
  APPROVED: { label: "Approved", variant: "success" },
  INCOMPLETE: { label: "Incomplete", variant: "destructive" },
  REJECTED: { label: "Rejected", variant: "destructive" },
};

export function IntakeQueue({ intakes }: IntakeQueueProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filtered = intakes.filter((item) => {
    const matchesSearch = item.patientName
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "ALL" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Intake Queue</CardTitle>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search patients..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 w-64"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-md border px-3 text-sm"
            >
              <option value="ALL">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="IN_REVIEW">In Review</option>
              <option value="APPROVED">Approved</option>
              <option value="INCOMPLETE">Incomplete</option>
            </select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No intake forms found.
            </div>
          ) : (
            filtered.map((item) => {
              const config = statusConfig[item.status] || statusConfig.PENDING;
              return (
                <Link
                  key={item.id}
                  href={`/dashboard/patients/${item.id}`}
                  className="flex items-center justify-between rounded-lg border p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="font-medium">{item.patientName}</p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDateTime(item.submittedAt)}
                        </span>
                        <span>Guardian: {item.guardianName}</span>
                        <span>Insurance: {item.insuranceProvider}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right text-xs text-muted-foreground">
                      <p>{item.documentsCount} docs</p>
                      {item.missingDocs > 0 && (
                        <p className="text-red-500">{item.missingDocs} missing</p>
                      )}
                    </div>
                    <Badge variant={config.variant}>{config.label}</Badge>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
