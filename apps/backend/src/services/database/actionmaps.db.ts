import type {
  ActionMap,
  ActionMapExtractionResult,
  ActionMapRequirement,
  ActionMapStatus,
  ActionMapWithRequirements,
  AmbiguityInfo,
  RequirementReviewStatus,
  RequirementType,
  ReviewedRequirementInput,
  Task,
  UpdateActionMapRequest,
} from "@neuroease/contracts";
import { getSupabaseAdmin } from "../../config/database";
import { AppError, forbiddenError, notFoundError } from "../../utils/errors";
import { mapTaskRow } from "./tasks.db";

interface ActionMapRow {
  id: string;
  user_id: string;
  course_id: string | null;
  title: string;
  original_text: string;
  source_url: string | null;
  status: ActionMapStatus;
  created_at: string;
  updated_at: string;
}

interface ActionMapRequirementRow {
  id: string;
  actionmap_id: string;
  description: string;
  source_quote: string;
  requirement_type: RequirementType;
  deadline: string | null;
  quantity: number | string | null;
  unit: string | null;
  condition: string | null;
  ambiguity: AmbiguityInfo | null;
  review_status: RequirementReviewStatus;
  created_at: string;
  updated_at: string;
}

function mapActionMapRow(row: ActionMapRow): ActionMap {
  return {
    id: row.id,
    userId: row.user_id,
    courseId: row.course_id,
    title: row.title,
    originalText: row.original_text,
    sourceUrl: row.source_url,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapRequirementRow(row: ActionMapRequirementRow): ActionMapRequirement {
  return {
    id: row.id,
    actionmapId: row.actionmap_id,
    description: row.description,
    sourceQuote: row.source_quote,
    type: row.requirement_type,
    mandatory: true,
    quantity: row.quantity !== null ? Number(row.quantity) : null,
    unit: row.unit,
    deadline: row.deadline ? { raw: row.deadline, normalized: null } : null,
    condition: row.condition,
    dependencies: [],
    ambiguity: row.ambiguity,
    confidence: 1,
    reviewStatus: row.review_status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function createActionMapWithRequirements(
  userId: string,
  params: {
    title: string;
    originalText: string;
    sourceUrl: string | null;
    courseId: string | null;
    extraction: ActionMapExtractionResult;
  },
): Promise<ActionMapWithRequirements> {
  const supabase = getSupabaseAdmin();

  if (params.courseId) {
    const { data: course } = await supabase
      .from("courses")
      .select("id")
      .eq("id", params.courseId)
      .eq("user_id", userId)
      .maybeSingle();
    if (!course) {
      throw forbiddenError("Referenced course does not belong to your account");
    }
  }

  const { data: actionmapRow, error: amError } = await supabase
    .from("actionmaps")
    .insert({
      user_id: userId,
      course_id: params.courseId,
      title: params.title,
      original_text: params.originalText,
      source_url: params.sourceUrl,
      status: "in_review",
    })
    .select("*")
    .single<ActionMapRow>();

  if (amError || !actionmapRow) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to save ActionMap: ${amError?.message}`);
  }

  const reqInserts = params.extraction.requirements.map((req) => ({
    actionmap_id: actionmapRow.id,
    description: req.description,
    source_quote: req.sourceQuote,
    requirement_type: req.type,
    deadline: req.deadline?.raw ?? null,
    quantity: req.quantity,
    unit: req.unit,
    condition: req.condition,
    ambiguity: req.ambiguity,
    review_status: req.ambiguity?.isAmbiguous ? "flagged" : "pending_review",
  }));

  const { data: reqRows, error: reqError } = await supabase
    .from("actionmap_requirements")
    .insert(reqInserts)
    .select("*")
    .returns<ActionMapRequirementRow[]>();

  if (reqError || !reqRows) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to save ActionMap requirements: ${reqError?.message}`);
  }

  return {
    ...mapActionMapRow(actionmapRow),
    requirements: reqRows.map(mapRequirementRow),
  };
}

export async function listActionMapsByUser(userId: string): Promise<ActionMap[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("actionmaps")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .returns<ActionMapRow[]>();

  if (error) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to list ActionMaps: ${error.message}`);
  }

  return (data ?? []).map(mapActionMapRow);
}

export async function getActionMapByIdForUser(
  userId: string,
  actionmapId: string,
): Promise<ActionMapWithRequirements> {
  const supabase = getSupabaseAdmin();

  const { data: actionmapRow, error: amError } = await supabase
    .from("actionmaps")
    .select("*")
    .eq("id", actionmapId)
    .eq("user_id", userId)
    .maybeSingle<ActionMapRow>();

  if (amError) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to fetch ActionMap: ${amError.message}`);
  }
  if (!actionmapRow) {
    throw notFoundError("ActionMap not found");
  }

  const { data: reqRows, error: reqError } = await supabase
    .from("actionmap_requirements")
    .select("*")
    .eq("actionmap_id", actionmapId)
    .order("created_at", { ascending: true })
    .returns<ActionMapRequirementRow[]>();

  if (reqError) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to fetch ActionMap requirements: ${reqError.message}`);
  }

  return {
    ...mapActionMapRow(actionmapRow),
    requirements: (reqRows ?? []).map(mapRequirementRow),
  };
}

export async function updateActionMapForUser(
  userId: string,
  actionmapId: string,
  input: UpdateActionMapRequest,
): Promise<ActionMapWithRequirements> {
  const payload: Record<string, unknown> = {};
  if (input.title !== undefined) payload.title = input.title;
  if (input.status !== undefined) payload.status = input.status;
  if (input.courseId !== undefined) payload.course_id = input.courseId;

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("actionmaps")
    .update(payload)
    .eq("id", actionmapId)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle<{ id: string }>();

  if (error) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to update ActionMap: ${error.message}`);
  }
  if (!data) {
    throw notFoundError("ActionMap not found");
  }

  return getActionMapByIdForUser(userId, actionmapId);
}

export async function reviewActionMapForUser(
  userId: string,
  actionmapId: string,
  reviewedRequirements: ReviewedRequirementInput[],
  generateTasks: boolean,
): Promise<{ actionmap: ActionMapWithRequirements; createdTasks: Task[] }> {
  const existing = await getActionMapByIdForUser(userId, actionmapId);
  const supabase = getSupabaseAdmin();

  for (const item of reviewedRequirements) {
    const updatePayload: Record<string, unknown> = {
      review_status: item.reviewStatus,
    };
    if (item.description !== undefined) updatePayload.description = item.description;
    if (item.deadline !== undefined) updatePayload.deadline = item.deadline;
    if (item.quantity !== undefined) updatePayload.quantity = item.quantity;
    if (item.unit !== undefined) updatePayload.unit = item.unit;
    if (item.condition !== undefined) updatePayload.condition = item.condition;

    const { error } = await supabase
      .from("actionmap_requirements")
      .update(updatePayload)
      .eq("id", item.id)
      .eq("actionmap_id", actionmapId);

    if (error) {
      throw new AppError(500, "INTERNAL_ERROR", `Failed to update requirement ${item.id}: ${error.message}`);
    }
  }

  await supabase
    .from("actionmaps")
    .update({ status: "confirmed" })
    .eq("id", actionmapId)
    .eq("user_id", userId);

  const updatedActionMap = await getActionMapByIdForUser(userId, actionmapId);
  const createdTasks: Task[] = [];

  if (generateTasks) {
    const acceptedReqs = updatedActionMap.requirements.filter(
      (r) => r.reviewStatus === "accepted" || r.reviewStatus === "edited",
    );

    if (acceptedReqs.length > 0) {
      // Idempotency guard: skip requirements that already have a generated task
      const { data: existingTasks } = await supabase
        .from("tasks")
        .select("requirement_id")
        .eq("actionmap_id", actionmapId)
        .eq("user_id", userId)
        .not("requirement_id", "is", null);

      const existingReqIds = new Set(
        (existingTasks ?? []).map((t) => t.requirement_id as string),
      );
      const newReqs = acceptedReqs.filter((r) => !existingReqIds.has(r.id));

      if (newReqs.length > 0) {
        const taskInserts = newReqs.map((r) => ({
          user_id: userId,
          course_id: existing.courseId,
          actionmap_id: actionmapId,
          requirement_id: r.id,
          title: r.description.slice(0, 300),
          description: `Source: "${r.sourceQuote}"`,
          status: "pending" as const,
        }));

        const { data: taskRows, error: taskError } = await supabase
          .from("tasks")
          .insert(taskInserts)
          .select("*");

        if (taskError) {
          throw new AppError(500, "INTERNAL_ERROR", `Failed to generate tasks: ${taskError.message}`);
        }

        for (const row of taskRows ?? []) {
          createdTasks.push(mapTaskRow(row));
        }
      }
    }
  }

  return { actionmap: updatedActionMap, createdTasks };
}
