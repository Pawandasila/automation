// Query plan types for AI-generated structured queries

export type QueryIntent = "list" | "count" | "compare" | "aggregate";

export interface QueryFilters {
  year?: number;
  company_contains?: string;
  role_contains?: string;
  event_name?: string;
  attended_year?: number;
  not_attended_year?: number;
  is_founder?: boolean; // Derived from tags? Or people logic
  role_changed?: boolean;
  repeat_attendee?: boolean;
}

export interface QueryPlan {
  intent: QueryIntent;
  filters: QueryFilters;
  select: string[];
  join_events?: boolean;
  join_role_history?: boolean;
  join_latest_status?: boolean;
  aggregation?: "count" | "count_distinct";
  group_by?: string;
  order_by?: string;
  limit?: number;
}

export interface QueryResult {
  success: boolean;
  data?: Record<string, unknown>[];
  count?: number;
  error?: string;
  query_type?: string;
}

export interface AIParseResponse {
  success: boolean;
  query_plan?: QueryPlan;
  error?: string;
  raw_question?: string;
}

// Whitelist of allowed columns for safety
export const ALLOWED_COLUMNS = [
  "full_name",
  "linkedin_url",
  "tags",
  "company_at_event",
  "role_at_event",
  "event_name",
  "year",
  "event_date",
  "current_company",
  "role_title",
  "last_checked_date",
  "source_date",
] as const;

export type AllowedColumn = (typeof ALLOWED_COLUMNS)[number];

// Validate if a column is allowed
export function isAllowedColumn(column: string): column is AllowedColumn {
  return ALLOWED_COLUMNS.includes(column as AllowedColumn);
}
