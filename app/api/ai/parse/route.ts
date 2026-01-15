import { NextRequest, NextResponse } from "next/server";
import { parseQuestion } from "@/lib/ai";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { question } = body;

    if (!question || typeof question !== "string") {
      return NextResponse.json(
        { success: false, error: "Question is required and must be a string" },
        { status: 400 }
      );
    }

    const sanitizedQuestion = question
      .trim()
      .slice(0, 1000)
      .replace(/[<>]/g, "");

    if (sanitizedQuestion.length < 3) {
      return NextResponse.json(
        { success: false, error: "Question is too short" },
        { status: 400 }
      );
    }

    const parseResult = await parseQuestion(sanitizedQuestion);

    if (!parseResult.success) {
      return NextResponse.json(
        { success: false, error: parseResult.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      query_plan: parseResult.query_plan,
      raw_question: sanitizedQuestion,
    });
  } catch (error) {
    console.error("AI parse route error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to process question. Please try again.",
      },
      { status: 500 }
    );
  }
}
