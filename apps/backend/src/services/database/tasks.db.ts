import type { CreateTaskRequest, Task, TaskStatus, UpdateTaskRequest } from "@neuroease/contracts";
import { getSupabaseAdmin } from "../../config/database";
import { AppError, forbiddenError, notFoundError } from "../../utils/errors";

interface TaskRow {
  id: string;
  user_id: string;
  course_id: string | null;
  actionmap_id: string | null;
  requirement_id: string | null;
  title: string;
  description: string | null;
  due_date: string | null;
  status: TaskStatus;
  created_at: string;
  updated_at: string;
}

export function mapTaskRow(row: TaskRow): Task {
  return {
    id: row.id,
    userId: row.user_id,
    courseId: row.course_id,
    actionmapId: row.actionmap_id,
    requirementId: row.requirement_id,
    title: row.title,
    description: row.description,
    dueDate: row.due_date,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listTasksByUser(userId: string): Promise<Task[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .returns<TaskRow[]>();

  if (error) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to list tasks: ${error.message}`);
  }

  return (data ?? []).map(mapTaskRow);
}

export async function createTaskForUser(userId: string, input: CreateTaskRequest): Promise<Task> {
  const supabase = getSupabaseAdmin();

  if (input.courseId) {
    const { data: course } = await supabase
      .from("courses")
      .select("id")
      .eq("id", input.courseId)
      .eq("user_id", userId)
      .maybeSingle();
    if (!course) {
      throw forbiddenError("Referenced course does not belong to your account");
    }
  }

  if (input.actionmapId) {
    const { data: actionmap } = await supabase
      .from("actionmaps")
      .select("id")
      .eq("id", input.actionmapId)
      .eq("user_id", userId)
      .maybeSingle();
    if (!actionmap) {
      throw forbiddenError("Referenced ActionMap does not belong to your account");
    }
  }
  const { data, error } = await supabase
    .from("tasks")
    .insert({
      user_id: userId,
      title: input.title,
      description: input.description ?? null,
      course_id: input.courseId ?? null,
      actionmap_id: input.actionmapId ?? null,
      requirement_id: input.requirementId ?? null,
      due_date: input.dueDate ?? null,
      status: input.status ?? "pending",
    })
    .select("*")
    .single<TaskRow>();

  if (error || !data) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to create task: ${error?.message}`);
  }

  return mapTaskRow(data);
}

export async function updateTaskForUser(
  userId: string,
  taskId: string,
  input: UpdateTaskRequest,
): Promise<Task> {
  const payload: Record<string, unknown> = {};
  if (input.title !== undefined) payload.title = input.title;
  if (input.description !== undefined) payload.description = input.description;
  if (input.courseId !== undefined) payload.course_id = input.courseId;
  if (input.dueDate !== undefined) payload.due_date = input.dueDate;
  if (input.status !== undefined) payload.status = input.status;

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("tasks")
    .update(payload)
    .eq("id", taskId)
    .eq("user_id", userId)
    .select("*")
    .maybeSingle<TaskRow>();

  if (error) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to update task: ${error.message}`);
  }

  if (!data) {
    throw notFoundError("Task not found");
  }

  return mapTaskRow(data);
}
