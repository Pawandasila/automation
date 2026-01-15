import { NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/db";
import { buildQuery, validateQueryPlan } from "@/lib/queryBuilder";
import { QueryPlan } from "@/lib/types/query";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query_plan } = body as { query_plan: QueryPlan };

    // Validate query plan structure
    if (!validateQueryPlan(query_plan)) {
      return NextResponse.json(
        { success: false, error: "Invalid query plan structure" },
        { status: 400 }
      );
    }

    // Build the SQL query from the plan
    const { sql, params, error } = buildQuery(query_plan);

    if (error) {
      return NextResponse.json({ success: false, error }, { status: 400 });
    }

    // Execute the query (read-only enforcement is in db.ts)
    const result = await executeQuery(sql, params);

    // Format response based on intent
    if (query_plan.intent === "count") {
      const countRow = result.rows[0] as { count: string | number } | undefined;
      const count = countRow ? Number(countRow.count) : 0;
      return NextResponse.json({
        success: true,
        query_type: "count",
        count,
        message: `Found ${count} matching result${count !== 1 ? "s" : ""}.`,
      });
    }

    if (query_plan.intent === "aggregate") {
      return NextResponse.json({
        success: true,
        query_type: "aggregate",
        data: result.rows,
        total: result.rowCount,
      });
    }

    // List and compare intents
    return NextResponse.json({
      success: true,
      query_type: "list",
      data: result.rows,
      total: result.rowCount,
    });
  } catch (error) {
    console.error("Query execution error:", error);

    // Check for security-related errors
    if (error instanceof Error && error.message.includes("SECURITY")) {
      return NextResponse.json(
        { success: false, error: "Query blocked for security reasons." },
        { status: 403 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: "Failed to execute query. Please try again.",
      },
      { status: 500 }
    );
  }
}
