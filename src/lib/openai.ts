import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function summarizeDocument(text: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-4",
    messages: [
      {
        role: "system",
        content:
          "You are a healthcare document summarization specialist. Provide concise, clinically relevant summaries of healthcare documents. Focus on key findings, diagnoses, recommendations, and action items.",
      },
      {
        role: "user",
        content: `Summarize the following healthcare document in 2-3 paragraphs:\n\n${text.slice(0, 6000)}`,
      },
    ],
    temperature: 0.3,
    max_tokens: 500,
  });

  return response.choices[0].message.content || "Summary unavailable.";
}

export async function extractFieldsWithAI(
  text: string,
  documentType: string
): Promise<{ fields: Record<string, string>; confidence: number }> {
  const fieldPrompts: Record<string, string> = {
    INSURANCE_CARD:
      "Extract: member_name, member_id, group_number, plan_name, copay, effective_date, payer_id",
    REFERRAL_LETTER:
      "Extract: referring_provider, provider_npi, patient_name, diagnosis_codes, recommended_services, referral_date, urgency",
    MEDICAL_RECORDS:
      "Extract: patient_name, diagnoses, medications, allergies, treatment_notes, provider_name, visit_date",
    ASSESSMENT:
      "Extract: patient_name, assessment_type, findings, recommendations, assessor_name, assessment_date, scores",
  };

  const fieldInstruction =
    fieldPrompts[documentType] || "Extract all relevant fields.";

  const response = await openai.chat.completions.create({
    model: "gpt-4",
    messages: [
      {
        role: "system",
        content: `You are a healthcare data extraction AI. ${fieldInstruction}\nReturn a JSON object with "fields" (key-value pairs) and "confidence" (0.0-1.0).`,
      },
      {
        role: "user",
        content: text.slice(0, 4000),
      },
    ],
    temperature: 0.1,
    max_tokens: 1000,
    response_format: { type: "json_object" },
  });

  try {
    const result = JSON.parse(response.choices[0].message.content || "{}");
    return {
      fields: result.fields || {},
      confidence: result.confidence || 0.5,
    };
  } catch {
    return { fields: {}, confidence: 0 };
  }
}

export { openai };
