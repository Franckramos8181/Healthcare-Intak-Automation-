import json
from openai import OpenAI

client = OpenAI()

EXTRACTION_PROMPT = """You are a healthcare document data extraction specialist.
Analyze the following document text and extract structured data.

Determine the document type from these categories:
- INSURANCE_CARD: Insurance card or benefits information
- REFERRAL_LETTER: Referral from a healthcare provider
- MEDICAL_RECORDS: Medical history, assessments, or clinical notes
- CONSENT_FORM: Consent or authorization documents
- IDENTIFICATION: Government-issued ID
- ASSESSMENT: Psychological or behavioral assessment
- OTHER: Any other document type

Extract all relevant fields based on the document type. For insurance cards, extract:
member name, member ID, group number, plan name, copay amounts, effective dates.

For referral letters, extract: referring provider, provider NPI, diagnosis codes,
recommended services, patient name, referral date.

For medical records, extract: patient name, diagnoses, medications, allergies,
treatment history, provider notes.

Return a JSON object with:
{
  "documentType": "<type>",
  "confidence": <0.0-1.0>,
  "data": { <extracted fields> },
  "summary": "<brief one-paragraph summary>"
}

Document text:
"""


def extract_document_data(text: str) -> dict:
    if not text or len(text.strip()) < 10:
        return {
            "documentType": "OTHER",
            "confidence": 0.0,
            "data": {},
            "summary": "Unable to extract text from document.",
        }

    try:
        response = client.chat.completions.create(
            model="gpt-4",
            messages=[
                {
                    "role": "system",
                    "content": "You are a healthcare document analysis AI. Always respond with valid JSON.",
                },
                {"role": "user", "content": EXTRACTION_PROMPT + text[:4000]},
            ],
            temperature=0.1,
            max_tokens=2000,
            response_format={"type": "json_object"},
        )

        result = json.loads(response.choices[0].message.content)
        return result
    except Exception as e:
        return {
            "documentType": "OTHER",
            "confidence": 0.0,
            "data": {},
            "summary": f"Extraction failed: {str(e)}",
        }
