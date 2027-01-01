import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";

export async function GET() {
  try {
    await connectDB();
    return NextResponse.json({
      ok: true,
      dbConnected: mongoose.connection.readyState === 1
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Database connection error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
