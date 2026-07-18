import { callGroq } from "./groq";

export async function callOpenAI(
  systemPrompt: string,
  userPrompt: string,
  jsonMode: boolean = false
): Promise<string | null> {
  return callGroq(systemPrompt, userPrompt, jsonMode);
}