"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar, Clock, Plus, User, MapPin } from "lucide-react";

interface Appointment {
  id: string;
  patientId: string;
  providerId: string | null;
  type: string;
  status: string;
  startTime: string;
  endTime: string;
  location: string | null;
  notes: string | null;
  patient: { firstName: string; lastName: string };
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HOURS = Array.from({ length: 11 }, (_, i) => i + 7); // 7am to 5pm

const typeLabels: Record<string, string> = {
  INITIAL_ASSESSMENT: "Initial Assessment",
  FOLLOW_UP: "Follow-Up",
  ABA_SESSION: "ABA Session",
  PARENT_TRAINING: "Parent Training",
  TEAM_MEETING: "Team Meeting",
};

const statusColors: Record<string, string> = {
  SCHEDULED: "warning",
  CONFIRMED: "default",
  COMPLETED: "success",
  CANCELLED: "secondary",
  NO_SHOW: "destructive",
};

export default function SchedulingPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(today.setDate(diff));
  });
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    patientId: "",
    providerId: "",
    type: "INITIAL_ASSESSMENT",
    startTime: "",
    endTime: "",
    location: "",
    notes: "",
  });

  useEffect(() => {
    fetchAppointments();
  }, [currentWeekStart]);

  const fetchAppointments = async () => {
    const start = currentWeekStart.toISOString();
    const end = new Date(currentWeekStart.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const res = await fetch(`/api/scheduling?start=${start}&end=${end}`);
    if (res.ok) setAppointments(await res.json());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/scheduling", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    if (res.ok) {
      setShowForm(false);
      fetchAppointments();
    } else {
      const err = await res.json();
      alert(err.error);
    }
  };

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(currentWeekStart);
    date.setDate(date.getDate() + i);
    return date;
  });

  const navigateWeek = (direction: number) => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() + direction * 7);
    setCurrentWeekStart(newStart);
  };

  const formatWeekHeader = () => {
    const endDate = new Date(currentWeekStart);
    endDate.setDate(endDate.getDate() + 6);
    return `${currentWeekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })} — ${endDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Scheduling</h1>
          <p className="text-sm text-muted-foreground">
            Manage appointments and provider availability
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-2 h-4 w-4" />
          New Appointment
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Schedule Appointment</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <Label>Patient ID *</Label>
                  <Input value={formData.patientId} onChange={(e) => setFormData({ ...formData, patientId: e.target.value })} required />
                </div>
                <div>
                  <Label>Provider ID</Label>
                  <Input value={formData.providerId} onChange={(e) => setFormData({ ...formData, providerId: e.target.value })} />
                </div>
                <div>
                  <Label>Type *</Label>
                  <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    {Object.entries(typeLabels).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <Label>Start Time *</Label>
                  <Input type="datetime-local" value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} required />
                </div>
                <div>
                  <Label>End Time *</Label>
                  <Input type="datetime-local" value={formData.endTime} onChange={(e) => setFormData({ ...formData, endTime: e.target.value })} required />
                </div>
                <div>
                  <Label>Location</Label>
                  <Input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="Office, Telehealth, etc." />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit">Schedule</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Calendar className="h-4 w-4" />
              {formatWeekHeader()}
            </CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => navigateWeek(-1)}>Previous</Button>
              <Button variant="outline" size="sm" onClick={() => setCurrentWeekStart(new Date())}>Today</Button>
              <Button variant="outline" size="sm" onClick={() => navigateWeek(1)}>Next</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2">
            {weekDates.map((date, i) => (
              <div key={i} className="text-center">
                <p className="text-xs font-medium text-muted-foreground">{DAYS[date.getDay()]}</p>
                <p className="text-sm font-bold">{date.getDate()}</p>
                <div className="mt-2 space-y-1">
                  {appointments
                    .filter((apt) => {
                      const aptDate = new Date(apt.startTime);
                      return aptDate.toDateString() === date.toDateString();
                    })
                    .map((apt) => (
                      <div
                        key={apt.id}
                        className="rounded bg-blue-50 p-1.5 text-left text-xs border border-blue-200"
                      >
                        <p className="font-medium truncate">
                          {apt.patient.firstName} {apt.patient.lastName[0]}.
                        </p>
                        <p className="text-muted-foreground">
                          {new Date(apt.startTime).toLocaleTimeString("en-US", {
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Upcoming Appointments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {appointments.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">No appointments this week.</p>
            ) : (
              appointments.map((apt) => (
                <div key={apt.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">
                        {apt.patient.firstName} {apt.patient.lastName}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>
                          {new Date(apt.startTime).toLocaleDateString()} at{" "}
                          {new Date(apt.startTime).toLocaleTimeString("en-US", {
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </span>
                        {apt.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {apt.location}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{typeLabels[apt.type] || apt.type}</Badge>
                    <Badge variant={statusColors[apt.status] as any}>{apt.status}</Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
