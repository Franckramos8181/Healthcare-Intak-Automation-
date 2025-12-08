import crypto from "crypto";

export interface WebhookEvent {
  id: string;
  type: string;
  data: Record<string, any>;
  timestamp: string;
}

export interface WebhookEndpoint {
  id: string;
  url: string;
  secret: string;
  events: string[];
  enabled: boolean;
}

export function generateWebhookSecret(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function signPayload(payload: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
}

export function verifySignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const expected = signPayload(payload, secret);
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expected)
  );
}

export async function deliverWebhook(
  endpoint: WebhookEndpoint,
  event: WebhookEvent,
  maxRetries: number = 3
): Promise<{ success: boolean; statusCode?: number; error?: string }> {
  const payload = JSON.stringify(event);
  const signature = signPayload(payload, endpoint.secret);

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(endpoint.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Webhook-Signature": signature,
          "X-Webhook-Event": event.type,
          "X-Webhook-ID": event.id,
          "X-Webhook-Timestamp": event.timestamp,
        },
        body: payload,
        signal: AbortSignal.timeout(10000),
      });

      if (response.ok) {
        return { success: true, statusCode: response.status };
      }

      if (response.status < 500 && response.status !== 429) {
        return {
          success: false,
          statusCode: response.status,
          error: `HTTP ${response.status}`,
        };
      }
    } catch (error: any) {
      if (attempt === maxRetries) {
        return { success: false, error: error.message };
      }
    }

    await new Promise((r) => setTimeout(r, Math.pow(2, attempt) * 1000));
  }

  return { success: false, error: "Max retries exceeded" };
}

export const WEBHOOK_EVENTS = [
  "intake.created",
  "intake.updated",
  "intake.approved",
  "intake.rejected",
  "document.uploaded",
  "document.processed",
  "insurance.verified",
  "insurance.denied",
  "referral.received",
  "referral.converted",
  "appointment.scheduled",
  "appointment.cancelled",
] as const;
