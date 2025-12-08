import {
  IntegrationAdapter,
  IntegrationConfig,
  PatientPayload,
  SyncResult,
} from "./base";

export class FHIRAdapter extends IntegrationAdapter {
  constructor(config: IntegrationConfig) {
    super(config);
  }

  async pushPatient(patient: PatientPayload): Promise<SyncResult> {
    try {
      const fhirPatient = this.toFHIRResource(patient);

      const response = await fetch(`${this.config.baseUrl}/Patient`, {
        method: "POST",
        headers: {
          "Content-Type": "application/fhir+json",
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify(fhirPatient),
      });

      if (!response.ok) {
        throw new Error(`FHIR API error: ${response.status}`);
      }

      const result = await response.json();
      return {
        success: true,
        externalId: result.id,
        timestamp: new Date().toISOString(),
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString(),
      };
    }
  }

  async pullPatient(externalId: string): Promise<PatientPayload | null> {
    try {
      const response = await fetch(
        `${this.config.baseUrl}/Patient/${externalId}`,
        {
          headers: {
            Accept: "application/fhir+json",
            Authorization: `Bearer ${this.config.apiKey}`,
          },
        }
      );

      if (!response.ok) return null;

      const fhirPatient = await response.json();
      return this.fromFHIRResource(fhirPatient);
    } catch {
      return null;
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.baseUrl}/metadata`, {
        headers: {
          Accept: "application/fhir+json",
          Authorization: `Bearer ${this.config.apiKey}`,
        },
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  private toFHIRResource(patient: PatientPayload) {
    return {
      resourceType: "Patient",
      name: [
        {
          use: "official",
          family: patient.lastName,
          given: [patient.firstName],
        },
      ],
      birthDate: patient.dateOfBirth,
      gender: patient.gender?.toLowerCase(),
      telecom: [
        patient.phone
          ? { system: "phone", value: patient.phone, use: "home" }
          : null,
        patient.email
          ? { system: "email", value: patient.email }
          : null,
      ].filter(Boolean),
      address: patient.address
        ? [{ use: "home", text: patient.address }]
        : [],
    };
  }

  private fromFHIRResource(resource: any): PatientPayload {
    const name = resource.name?.[0] || {};
    return {
      externalId: resource.id,
      firstName: name.given?.[0] || "",
      lastName: name.family || "",
      dateOfBirth: resource.birthDate || "",
      gender: resource.gender,
      phone: resource.telecom?.find((t: any) => t.system === "phone")?.value,
      email: resource.telecom?.find((t: any) => t.system === "email")?.value,
    };
  }
}
