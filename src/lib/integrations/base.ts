export interface IntegrationConfig {
  id: string;
  name: string;
  type: "emr" | "crm" | "webhook" | "custom";
  baseUrl: string;
  apiKey?: string;
  enabled: boolean;
  settings: Record<string, any>;
}

export interface PatientPayload {
  externalId?: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender?: string;
  phone?: string;
  email?: string;
  address?: string;
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
  diagnosis?: string;
}

export interface SyncResult {
  success: boolean;
  externalId?: string;
  error?: string;
  timestamp: string;
}

export abstract class IntegrationAdapter {
  protected config: IntegrationConfig;

  constructor(config: IntegrationConfig) {
    this.config = config;
  }

  abstract pushPatient(patient: PatientPayload): Promise<SyncResult>;
  abstract pullPatient(externalId: string): Promise<PatientPayload | null>;
  abstract testConnection(): Promise<boolean>;
}
