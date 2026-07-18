const GROQ_TIMEOUT_MS = 10_000;

export async function callGroq(
  systemPrompt: string,
  userPrompt: string,
  jsonMode: boolean = false
): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GROQ_TIMEOUT_MS);

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        response_format: jsonMode ? { type: "json_object" } : undefined,
        temperature: 0.1
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      console.error(`Groq API request failed with status ${response.status}.`);
      return null;
    }

    const data = await response.json() as { choices?: Array<{ message?: { content?: unknown } }> };
    const resultText = data.choices?.[0]?.message?.content;
    return typeof resultText === "string" ? resultText : null;
  } catch (error) {
    const message = error instanceof Error ? error.name : "UnknownError";
    console.error(`Groq API request failed: ${message}.`);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}