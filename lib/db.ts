import { Pool } from "pg";

// Create connection pool with read-only intent
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

const WRITE_KEYWORDS = [
  "INSERT",
  "UPDATE",
  "DELETE",
  "DROP",
  "CREATE",
  "ALTER",
  "TRUNCATE",
  "GRANT",
  "REVOKE",
  "EXECUTE",
  "CALL",
];

/**
 * Validates that a SQL query is read-only (SELECT only)
 * @param sql - The SQL query to validate
 * @returns true if the query is safe (SELECT only), false otherwise
 */
export function isReadOnlyQuery(sql: string): boolean {
  const normalizedSql = sql.trim().toUpperCase();

  // Must start with SELECT
  if (!normalizedSql.startsWith("SELECT")) {
    return false;
  }

  // Check for write keywords anywhere in the query
  for (const keyword of WRITE_KEYWORDS) {
    // Use word boundary check to avoid false positives
    const regex = new RegExp(`\\b${keyword}\\b`, "i");
    if (regex.test(sql)) {
      return false;
    }
  }

  // Block subqueries that might contain write operations
  // Allow only simple subqueries in WHERE/FROM clauses
  const hasMultiStatement =
    sql.includes(";") && sql.indexOf(";") < sql.length - 1;
  if (hasMultiStatement) {
    return false;
  }

  return true;
}

/**
 * Execute a read-only SQL query with parameters
 * @param sql - The SQL query (must be SELECT only)
 * @param params - Query parameters for parameterized queries
 * @returns Query results or throws error
 */
export async function executeQuery(
  sql: string,
  params: unknown[] = []
): Promise<{ rows: Record<string, unknown>[]; rowCount: number }> {
  // Validate read-only
  if (!isReadOnlyQuery(sql)) {
    throw new Error(
      "SECURITY: Only SELECT queries are allowed. Write operations are blocked."
    );
  }

  const client = await pool.connect();

  try {
    const result = await client.query(sql, params);
    return {
      rows: result.rows,
      rowCount: result.rowCount ?? 0,
    };
  } catch (error) {
    console.error("Database query error:", error);
    throw new Error(
      `Database error: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  } finally {
    client.release();
  }
}

/**
 * Test database connection
 * @returns true if connection successful
 */
export async function testConnection(): Promise<boolean> {
  try {
    const result = await executeQuery("SELECT 1 as test");
    return result.rows.length > 0;
  } catch (error) {
    console.error("Database connection test failed:", error);
    return false;
  }
}

/**
 * Gracefully close the connection pool
 */
export async function closePool(): Promise<void> {
  await pool.end();
}
