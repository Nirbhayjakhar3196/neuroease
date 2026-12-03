import type { Course, CreateCourseRequest } from "@neuroease/contracts";
import { getSupabaseAdmin } from "../../config/database";
import { AppError } from "../../utils/errors";

interface CourseRow {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

function mapCourseRow(row: CourseRow): Course {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listCoursesByUser(userId: string): Promise<Course[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .returns<CourseRow[]>();

  if (error) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to list courses: ${error.message}`);
  }

  return (data ?? []).map(mapCourseRow);
}

export async function createCourseForUser(
  userId: string,
  input: CreateCourseRequest,
): Promise<Course> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("courses")
    .insert({
      user_id: userId,
      title: input.title,
      description: input.description ?? null,
    })
    .select("*")
    .single<CourseRow>();

  if (error || !data) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to create course: ${error?.message}`);
  }

  return mapCourseRow(data);
}
