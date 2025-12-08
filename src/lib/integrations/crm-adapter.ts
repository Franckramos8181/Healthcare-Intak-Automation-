import {
  IntegrationAdapter,
  IntegrationConfig,
  PatientPayload,
  SyncResult,
} from "./base";

export class CRMAdapter extends IntegrationAdapter {
  constructor(config: IntegrationConfig) {
    super(config);
  }

  async pushPatient(patient: PatientPayload): Promise<SyncResult> {
    try {
      const crmContact = {
        first_name: patient.firstName,
        last_name: patient.lastName,
        date_of_birth: patient.dateOfBirth,
        phone: patient.phone,
        email: patient.email,
        address: patient.address,
        custom_fields: {
          insurance_provider: patient.insuranceProvider,
          policy_number: patient.insurancePolicyNumber,
          primary_diagnosis: patient.diagnosis,
          source: "IntakeFlow AI",
        },
      };

      const response = await fetch(`${this.config.baseUrl}/contacts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify(crmContact),
      });

      if (!response.ok) {
        throw new Error(`CRM API error: ${response.status}`);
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
        `${this.config.baseUrl}/contacts/${externalId}`,
        {
          headers: {
            Authorization: `Bearer ${this.config.apiKey}`,
          },
        }
      );

      if (!response.ok) return null;

      const contact = await response.json();
      return {
        externalId: contact.id,
        firstName: contact.first_name,
        lastName: contact.last_name,
        dateOfBirth: contact.date_of_birth,
        phone: contact.phone,
        email: contact.email,
        address: contact.address,
      };
    } catch {
      return null;
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.baseUrl}/me`, {
        headers: {
          Authorization: `Bearer ${this.config.apiKey}`,
        },
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}
