import { QueryPlan } from "./types/query";
import { validateQueryPlan } from "./queryBuilder";
import { OpenRouter } from "@openrouter/sdk";

// OpenRouter SDK configuration
const openrouter = new OpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY || "",
});

// System prompt updated with ACTUAL DATABASE SCHEMA provided by the user
const SYSTEM_PROMPT = `You are a query parser for an event attendance database. Your ONLY job is to convert natural language questions into structured JSON query plans.

DATABASE SCHEMA:
- people: id (uuid), full_name (text), linkedin_url (text), tags (text[])
- events: id (uuid), event_name (text), year (integer), event_date (date)
- event_attendance: id (uuid), person_id (uuid), event_id (uuid), company_at_event (text), role_at_event (text), source_date (date)
- latest_public_status: id (uuid), person_id (uuid), current_company (text), role_title (text), last_checked_date (date)
- role_history: id (uuid), person_id (uuid), company (text), role (text), start_date (date), end_date (date)

RULES:
1. Output ONLY valid JSON - no explanations, no markdown, no text
2. Never generate SQL directly
3. Never make up or assume data
4. If the question is unclear, set intent to "list" with minimal filters
5. "Founders" are identified by 'founder' in the people.tags array. Set filters.is_founder to true.

OUTPUT FORMAT (JSON only):
{
  "intent": "list" | "count" | "compare" | "aggregate",
  "filters": {
    "year": number | null,
    "company_contains": string | null,
    "role_contains": string | null,
    "event_name": string | null,
    "attended_year": number | null,
    "not_attended_year": number | null,
    "is_founder": boolean | null,
    "role_changed": boolean | null,
    "repeat_attendee": boolean | null
  },
  "select": ["full_name", "company_at_event", "role_at_event", "year", "current_company", "role_title"],
  "join_events": boolean,
  "join_latest_status": boolean,
  "join_role_history": boolean,
  "aggregation": "count" | "count_distinct" | null,
  "group_by": string | null,
  "order_by": string | null,
  "limit": number | null
}

EXAMPLES:

Question: "Who attended in 2023 but not 2024?"
{
  "intent": "list",
  "filters": {
    "attended_year": 2023,
    "not_attended_year": 2024
  },
  "select": ["full_name", "company_at_event"],
  "join_events": true
}

Question: "How many repeat attendees are there?"
{
  "intent": "count",
  "filters": {
    "repeat_attendee": true
  },
  "select": ["full_name"],
  "join_events": true
}

Question: "Who attended from Microsoft?"
{
  "intent": "list",
  "filters": {
    "company_contains": "Microsoft"
  },
  "select": ["full_name", "company_at_event", "year"],
  "join_events": true
}

Question: "Which founders attended Together 2024?"
{
  "intent": "list",
  "filters": {
    "is_founder": true,
    "year": 2024,
    "event_name": "Together"
  },
  "select": ["full_name", "company_at_event", "role_at_event"],
  "join_events": true
}

Remember: Output ONLY the JSON object, nothing else.`;

interface ParseResult {
  success: boolean;
  query_plan?: QueryPlan;
  error?: string;
}

export async function parseQuestion(
  question: string,
  retryCount = 0
): Promise<ParseResult> {
  if (!process.env.OPENROUTER_API_KEY) {
    return { success: false, error: "OpenRouter API key is not configured" };
  }

  const MAX_RETRIES = 2;

  try {
    // Use the SDK's streaming API for more reliable connections
    const stream = await openrouter.chat.send({
      model: "openai/gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Question: "${question}"\n\nOutput the JSON query plan:`,
        },
      ],
      stream: true,
      streamOptions: {
        includeUsage: true,
      },
    });

    let responseText = "";
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        responseText += content;
      }
    }

    if (!responseText) {
      return { success: false, error: "No response from AI model" };
    }

    // Clean up the response
    let jsonText = responseText.trim();
    if (jsonText.startsWith("```json")) jsonText = jsonText.slice(7);
    else if (jsonText.startsWith("```")) jsonText = jsonText.slice(3);
    if (jsonText.endsWith("```")) jsonText = jsonText.slice(0, -3);
    jsonText = jsonText.trim();

    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      return { success: false, error: "AI response was not valid JSON." };
    }

    if (!validateQueryPlan(parsed)) {
      return {
        success: false,
        error: "AI response did not match expected query plan structure.",
      };
    }

    return { success: true, query_plan: parsed as QueryPlan };
  } catch (error) {
    // Retry on connection errors
    if (retryCount < MAX_RETRIES) {
      // Small delay before retry
      await new Promise((r) => setTimeout(r, 1000));
      return parseQuestion(question, retryCount + 1);
    }

    console.error("OpenRouter SDK error:", error);
    return {
      success: false,
      error: `AI processing error: ${
        error instanceof Error ? error.message : "Unknown error"
      }`,
    };
  }
}
