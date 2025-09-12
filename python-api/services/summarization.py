from openai import OpenAI

client = OpenAI()


def summarize_text(text: str, max_length: int = 500) -> str:
    if not text or len(text.strip()) < 20:
        return "Insufficient text for summarization."

    try:
        response = client.chat.completions.create(
            model="gpt-4",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a healthcare document summarization specialist. "
                        "Provide concise, clinically relevant summaries. "
                        "Focus on diagnoses, treatment recommendations, and key findings."
                    ),
                },
                {
                    "role": "user",
                    "content": f"Summarize this healthcare document:\n\n{text[:6000]}",
                },
            ],
            temperature=0.3,
            max_tokens=max_length,
        )
        return response.choices[0].message.content or "Summary unavailable."
    except Exception as e:
        return f"Summarization failed: {str(e)}"


def batch_summarize(documents: list[dict]) -> list[dict]:
    results = []
    for doc in documents:
        summary = summarize_text(doc.get("text", ""))
        results.append({"id": doc["id"], "summary": summary})
    return results
