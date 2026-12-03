import type { CreateLibraryItemRequest, LibraryItem, LibraryItemType } from "@neuroease/contracts";
import { getSupabaseAdmin } from "../../config/database";
import { AppError, notFoundError } from "../../utils/errors";

interface LibraryItemRow {
  id: string;
  user_id: string;
  item_type: LibraryItemType;
  title: string;
  original_content: string;
  processed_content: string | null;
  source_url: string | null;
  created_at: string;
}

function mapLibraryItemRow(row: LibraryItemRow): LibraryItem {
  return {
    id: row.id,
    userId: row.user_id,
    itemType: row.item_type,
    title: row.title,
    originalContent: row.original_content,
    processedContent: row.processed_content,
    sourceUrl: row.source_url,
    createdAt: row.created_at,
  };
}

export async function listLibraryItemsByUser(userId: string): Promise<LibraryItem[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("library_items")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .returns<LibraryItemRow[]>();

  if (error) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to list library items: ${error.message}`);
  }

  return (data ?? []).map(mapLibraryItemRow);
}

export async function getLibraryItemByIdForUser(
  userId: string,
  itemId: string,
): Promise<LibraryItem> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("library_items")
    .select("*")
    .eq("id", itemId)
    .eq("user_id", userId)
    .maybeSingle<LibraryItemRow>();

  if (error) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to fetch library item: ${error.message}`);
  }
  if (!data) {
    throw notFoundError("Library item not found");
  }

  return mapLibraryItemRow(data);
}

export async function createLibraryItemForUser(
  userId: string,
  input: CreateLibraryItemRequest,
): Promise<LibraryItem> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("library_items")
    .insert({
      user_id: userId,
      item_type: input.itemType,
      title: input.title,
      original_content: input.originalContent,
      processed_content: input.processedContent ?? null,
      source_url: input.sourceUrl ?? null,
    })
    .select("*")
    .single<LibraryItemRow>();

  if (error || !data) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to save library item: ${error?.message}`);
  }

  return mapLibraryItemRow(data);
}

export async function deleteLibraryItemForUser(userId: string, itemId: string): Promise<string> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("library_items")
    .delete()
    .eq("id", itemId)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle<{ id: string }>();

  if (error) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to delete library item: ${error.message}`);
  }

  if (!data) {
    throw notFoundError("Library item not found");
  }

  return data.id;
}
