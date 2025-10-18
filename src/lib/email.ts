import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  const from = process.env.EMAIL_FROM || "noreply@intakeflow.ai";

  await transporter.sendMail({ from, to, subject, html });
}

export function welcomeEmailTemplate(patientName: string, organizationName: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #2563eb; padding: 24px; text-align: center;">
        <h1 style="color: white; margin: 0;">IntakeFlow AI</h1>
      </div>
      <div style="padding: 24px; background: #f9fafb;">
        <h2>Welcome, ${patientName}!</h2>
        <p>Thank you for submitting your intake form with <strong>${organizationName}</strong>.</p>
        <p>Our team will review your submission and reach out within 1-2 business days with next steps.</p>
        <p>If you have any questions, please don't hesitate to contact us.</p>
      </div>
      <div style="padding: 16px; text-align: center; color: #6b7280; font-size: 12px;">
        <p>This is an automated message from IntakeFlow AI. Please do not reply directly.</p>
      </div>
    </div>
  `;
}

export function documentRequestTemplate(
  guardianName: string,
  missingDocs: string[],
  portalLink: string
): string {
  const docList = missingDocs.map((d) => `<li>${d}</li>`).join("");
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #2563eb; padding: 24px; text-align: center;">
        <h1 style="color: white; margin: 0;">IntakeFlow AI</h1>
      </div>
      <div style="padding: 24px; background: #f9fafb;">
        <h2>Additional Documents Needed</h2>
        <p>Dear ${guardianName},</p>
        <p>To complete the intake process, we need the following documents:</p>
        <ul style="background: white; padding: 16px 16px 16px 32px; border-radius: 8px; border: 1px solid #e5e7eb;">
          ${docList}
        </ul>
        <p>Please upload them through our secure portal:</p>
        <a href="${portalLink}" style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">
          Upload Documents
        </a>
      </div>
      <div style="padding: 16px; text-align: center; color: #6b7280; font-size: 12px;">
        <p>This is an automated message from IntakeFlow AI.</p>
      </div>
    </div>
  `;
}

export function statusUpdateTemplate(
  guardianName: string,
  patientName: string,
  status: string,
  message: string
): string {
  const statusColors: Record<string, string> = {
    APPROVED: "#16a34a",
    REJECTED: "#dc2626",
    IN_REVIEW: "#2563eb",
    INCOMPLETE: "#f59e0b",
  };
  const color = statusColors[status] || "#6b7280";

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #2563eb; padding: 24px; text-align: center;">
        <h1 style="color: white; margin: 0;">IntakeFlow AI</h1>
      </div>
      <div style="padding: 24px; background: #f9fafb;">
        <h2>Intake Status Update</h2>
        <p>Dear ${guardianName},</p>
        <p>The intake status for <strong>${patientName}</strong> has been updated:</p>
        <div style="background: white; padding: 16px; border-radius: 8px; border-left: 4px solid ${color}; margin: 16px 0;">
          <p style="margin: 0; font-weight: bold; color: ${color};">${status}</p>
          <p style="margin: 8px 0 0; color: #374151;">${message}</p>
        </div>
      </div>
      <div style="padding: 16px; text-align: center; color: #6b7280; font-size: 12px;">
        <p>This is an automated message from IntakeFlow AI.</p>
      </div>
    </div>
  `;
}

export function appointmentReminderTemplate(
  patientName: string,
  date: string,
  time: string,
  provider: string,
  location: string
): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #2563eb; padding: 24px; text-align: center;">
        <h1 style="color: white; margin: 0;">IntakeFlow AI</h1>
      </div>
      <div style="padding: 24px; background: #f9fafb;">
        <h2>Appointment Reminder</h2>
        <p>This is a reminder about an upcoming appointment for <strong>${patientName}</strong>:</p>
        <div style="background: white; padding: 16px; border-radius: 8px; border: 1px solid #e5e7eb;">
          <p><strong>Date:</strong> ${date}</p>
          <p><strong>Time:</strong> ${time}</p>
          <p><strong>Provider:</strong> ${provider}</p>
          <p><strong>Location:</strong> ${location}</p>
        </div>
      </div>
    </div>
  `;
}
