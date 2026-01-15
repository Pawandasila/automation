import { QueryPlan, isAllowedColumn, ALLOWED_COLUMNS } from "./types/query";

// Column mapping from friendly names to actual database columns matching provided schema
const COLUMN_MAPPING: Record<string, { table: string; column: string }> = {
  full_name: { table: "p", column: "full_name" },
  linkedin_url: { table: "p", column: "linkedin_url" },
  tags: { table: "p", column: "tags" },
  company_at_event: { table: "ea", column: "company_at_event" },
  role_at_event: { table: "ea", column: "role_at_event" },
  source_date: { table: "ea", column: "source_date" },
  event_name: { table: "e", column: "event_name" },
  year: { table: "e", column: "year" },
  event_date: { table: "e", column: "event_date" },
  current_company: { table: "lps", column: "current_company" },
  role_title: { table: "lps", column: "role_title" },
  last_checked_date: { table: "lps", column: "last_checked_date" },
};

interface BuildResult {
  sql: string;
  params: unknown[];
  error?: string;
}

/**
 * Validates that no SQL injection patterns exist in string values
 */
function sanitizeStringValue(value: string): string {
  let sanitized = value
    .replace(/--/g, "")
    .replace(/\/\*/g, "")
    .replace(/\*\//g, "");
  sanitized = sanitized.replace(/;/g, "");
  return sanitized;
}

/**
 * Build a safe, parameterized SQL query from a QueryPlan
 * @param plan - The structured query plan from AI
 * @returns SQL string and parameters, or error
 */
export function buildQuery(plan: QueryPlan): BuildResult {
  const params: unknown[] = [];
  let paramIndex = 1;

  // Validate select columns
  const selectColumns: string[] = [];
  for (const col of plan.select) {
    if (!isAllowedColumn(col)) {
      // Small mapping fix for AI hallucinations
      if (col === "current_role") {
        selectColumns.push(`lps.role_title AS role_title`);
        continue;
      }
      if (col === "event_year") {
        selectColumns.push(`e.year AS year`);
        continue;
      }
      return {
        sql: "",
        params: [],
        error: `Invalid column requested: ${col}. Allowed columns: ${ALLOWED_COLUMNS.join(
          ", "
        )}`,
      };
    }
    const mapping = COLUMN_MAPPING[col];
    if (mapping) {
      selectColumns.push(`${mapping.table}.${mapping.column} AS ${col}`);
    }
  }

  if (selectColumns.length === 0) {
    selectColumns.push("p.full_name AS full_name");
  }

  let selectClause: string;
  if (plan.intent === "count") {
    selectClause = "SELECT COUNT(DISTINCT p.id) AS count";
  } else if (plan.intent === "aggregate" && plan.aggregation === "count") {
    const groupCol =
      plan.group_by && isAllowedColumn(plan.group_by)
        ? COLUMN_MAPPING[plan.group_by]
        : null;
    if (groupCol) {
      selectClause = `SELECT ${groupCol.table}.${groupCol.column} AS label, COUNT(*) AS count`;
    } else {
      selectClause = "SELECT COUNT(*) AS count";
    }
  } else {
    selectClause = `SELECT DISTINCT ${selectColumns.join(", ")}`;
  }

  let fromClause = "FROM people p";

  // Check if we need to join event tables (ea/e)
  const eventRelatedCols = [
    "company_at_event",
    "role_at_event",
    "source_date",
    "event_name",
    "year",
    "event_date",
    "event_year",
  ];
  const needsEventJoin =
    plan.join_events ||
    plan.filters.year !== undefined ||
    plan.filters.attended_year !== undefined ||
    plan.filters.not_attended_year !== undefined ||
    plan.filters.event_name ||
    plan.filters.company_contains ||
    plan.filters.role_contains ||
    plan.select.some((c) => eventRelatedCols.includes(c)) ||
    (plan.group_by && eventRelatedCols.includes(plan.group_by)) ||
    (plan.order_by && eventRelatedCols.includes(plan.order_by));

  if (needsEventJoin) {
    fromClause += `
      INNER JOIN event_attendance ea ON p.id = ea.person_id
      INNER JOIN events e ON ea.event_id = e.id`;
  }

  // Check if we need to join latest status table (lps)
  const lpsRelatedCols = [
    "current_company",
    "role_title",
    "last_checked_date",
    "current_role",
  ];
  const needsLpsJoin =
    plan.join_latest_status ||
    plan.filters.company_contains ||
    plan.filters.role_contains ||
    plan.select.some((c) => lpsRelatedCols.includes(c)) ||
    (plan.group_by && lpsRelatedCols.includes(plan.group_by)) ||
    (plan.order_by && lpsRelatedCols.includes(plan.order_by));

  if (needsLpsJoin) {
    fromClause += `
      LEFT JOIN latest_public_status lps ON p.id = lps.person_id`;
  }

  if (plan.join_role_history || plan.filters.role_changed) {
    fromClause += `
      LEFT JOIN role_history rh ON p.id = rh.person_id`;
  }

  const whereClauses: string[] = [];

  if (plan.filters.year !== undefined) {
    whereClauses.push(`e.year = $${paramIndex++}`);
    params.push(plan.filters.year);
  }

  if (plan.filters.attended_year !== undefined) {
    whereClauses.push(`e.year = $${paramIndex++}`);
    params.push(plan.filters.attended_year);
  }

  if (plan.filters.company_contains) {
    const sanitized = sanitizeStringValue(plan.filters.company_contains);
    whereClauses.push(`(
      ea.company_at_event ILIKE $${paramIndex++} OR 
      lps.current_company ILIKE $${paramIndex++}
    )`);
    params.push(`%${sanitized}%`, `%${sanitized}%`);
  }

  if (plan.filters.role_contains) {
    const sanitized = sanitizeStringValue(plan.filters.role_contains);
    whereClauses.push(`(
      ea.role_at_event ILIKE $${paramIndex++} OR 
      lps.role_title ILIKE $${paramIndex++}
    )`);
    params.push(`%${sanitized}%`, `%${sanitized}%`);
  }

  if (plan.filters.event_name) {
    const sanitized = sanitizeStringValue(plan.filters.event_name);
    whereClauses.push(`e.event_name ILIKE $${paramIndex++}`);
    params.push(`%${sanitized}%`);
  }

  if (plan.filters.is_founder === true) {
    whereClauses.push(`'founder' = ANY(p.tags)`);
  }

  if (
    plan.filters.not_attended_year !== undefined &&
    plan.filters.attended_year !== undefined
  ) {
    whereClauses.push(`p.id NOT IN (
      SELECT ea2.person_id 
      FROM event_attendance ea2 
      INNER JOIN events e2 ON ea2.event_id = e2.id 
      WHERE e2.year = $${paramIndex++}
    )`);
    params.push(plan.filters.not_attended_year);
  }

  if (plan.filters.repeat_attendee === true) {
    whereClauses.push(`p.id IN (
      SELECT ea3.person_id 
      FROM event_attendance ea3 
      GROUP BY ea3.person_id 
      HAVING COUNT(DISTINCT ea3.event_id) > 1
    )`);
  }

  if (plan.filters.role_changed === true) {
    whereClauses.push(`p.id IN (
      SELECT rh2.person_id 
      FROM role_history rh2 
      GROUP BY rh2.person_id 
      HAVING COUNT(*) > 1
    )`);
  }

  const whereClause =
    whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

  let groupByClause = "";
  if (
    plan.intent === "aggregate" &&
    plan.group_by &&
    isAllowedColumn(plan.group_by)
  ) {
    const groupCol = COLUMN_MAPPING[plan.group_by];
    if (groupCol) {
      groupByClause = `GROUP BY ${groupCol.table}.${groupCol.column}`;
    }
  }

  let orderByClause = "";
  if (plan.order_by && isAllowedColumn(plan.order_by)) {
    const orderCol = COLUMN_MAPPING[plan.order_by];
    if (orderCol) {
      orderByClause = `ORDER BY ${orderCol.table}.${orderCol.column}`;
    }
  } else if (plan.intent === "list") {
    orderByClause = "ORDER BY p.full_name";
  } else if (plan.intent === "aggregate") {
    orderByClause = "ORDER BY count DESC";
  }

  const limitClause = plan.limit
    ? `LIMIT ${Math.min(plan.limit, 500)}`
    : "LIMIT 100";

  const sql = [
    selectClause,
    fromClause,
    whereClause,
    groupByClause,
    orderByClause,
    limitClause,
  ]
    .filter(Boolean)
    .join("\n");

  return { sql, params };
}

export function validateQueryPlan(plan: unknown): plan is QueryPlan {
  if (!plan || typeof plan !== "object") return false;
  const p = plan as Record<string, unknown>;
  return (
    ["list", "count", "compare", "aggregate"].includes(p.intent as string) &&
    !!p.filters &&
    typeof p.filters === "object" &&
    Array.isArray(p.select)
  );
}
