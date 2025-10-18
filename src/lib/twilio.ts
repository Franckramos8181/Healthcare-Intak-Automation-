import twilio from "twilio";

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

const fromNumber = process.env.TWILIO_PHONE_NUMBER || "";

export async function sendSMS(to: string, body: string) {
  if (!process.env.TWILIO_ACCOUNT_SID) {
    console.log(`[SMS Mock] To: ${to} — ${body}`);
    return { sid: "mock", status: "sent" };
  }

  const message = await client.messages.create({
    body,
    from: fromNumber,
    to,
  });

  return { sid: message.sid, status: message.status };
}

export function formatMissingDocsMessage(
  patientName: string,
  missingDocs: string[]
): string {
  const docs = missingDocs.slice(0, 3).join(", ");
  return `IntakeFlow AI: We need additional documents for ${patientName}'s intake: ${docs}. Please check your email for details and upload link.`;
}

export function formatStatusUpdateMessage(
  patientName: string,
  status: string
): string {
  const statusMessages: Record<string, string> = {
    APPROVED: `Great news! ${patientName}'s intake has been approved. Check your email for next steps.`,
    IN_REVIEW: `${patientName}'s intake is now being reviewed by our team.`,
    INCOMPLETE: `${patientName}'s intake needs additional information. Check your email for details.`,
  };
  return statusMessages[status] || `${patientName}'s intake status updated to: ${status}`;
}

export function formatAppointmentReminder(
  patientName: string,
  date: string,
  time: string
): string {
  return `IntakeFlow AI Reminder: ${patientName} has an appointment on ${date} at ${time}. Reply CONFIRM to confirm or call us to reschedule.`;
}
