import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Task from "@/models/Task";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const authUser = getAuthUser(request);
  if (!authUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const body = await request.json();
    const allowedStatuses = ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];

    if (!allowedStatuses.includes(body?.status)) {
      return NextResponse.json({ error: "Invalid task status" }, { status: 400 });
    }

    const updated = await Task.findOneAndUpdate(
      { _id: params.id, ownerId: authUser.userId },
      { status: body.status },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update task";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const authUser = getAuthUser(request);
  if (!authUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const deleted = await Task.findOneAndDelete({
      _id: params.id,
      ownerId: authUser.userId
    });

    if (!deleted) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Task deleted" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete task";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
