# AI Design

GenAI is represented through server-side routes for chat, recommendation, incident summary, and operational brief generation.

The current implementation includes grounded fallback templates so the app remains demoable without an API key. Prompts are built with trusted stadium data and safety constraints:

- Use only provided stadium data.
- Do not invent gates, routes, amenities, or locations.
- Escalate when data is missing.
- Avoid medical diagnosis and unsafe security instructions.
- Keep emergency instructions calm and short.

When a provider is connected, the API route boundary is already in place for replacing fallback generation with live model calls.
