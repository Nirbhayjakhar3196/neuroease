import type { CreateLibraryItemRequest, LibraryItem } from '@neuroease/contracts';
import type { ExtensionResult } from '../messaging/contracts';
import {
  createRequestId,
  getSafePageContext,
  sendExtensionMessage,
} from '../messaging/extensionClient';

export async function saveToLibrary(
  input: Omit<CreateLibraryItemRequest, 'sourceUrl'>,
): Promise<ExtensionResult<LibraryItem>> {
  const { sourceUrl } = getSafePageContext();

  return sendExtensionMessage<LibraryItem>({
    type: 'SAVE_LIBRARY_ITEM',
    itemType: input.itemType,
    title: input.title.trim().slice(0, 200) || 'Saved study note',
    originalContent: input.originalContent.trim().slice(0, 10_000),
    ...(input.processedContent
      ? { processedContent: input.processedContent.trim().slice(0, 10_000) }
      : {}),
    ...(sourceUrl ? { sourceUrl } : {}),
    requestId: createRequestId('lib_save'),
  });
}

export async function listLibraryItems(): Promise<ExtensionResult<LibraryItem[]>> {
  return sendExtensionMessage<LibraryItem[]>({
    type: 'LIST_LIBRARY_ITEMS',
    requestId: createRequestId('lib_list'),
  });
}

export async function deleteLibraryItem(
  id: string,
): Promise<ExtensionResult<{ deletedId: string }>> {
  return sendExtensionMessage<{ deletedId: string }>({
    type: 'DELETE_LIBRARY_ITEM',
    id,
    requestId: createRequestId('lib_del'),
  });
}
