import type {
  ActionMap,
  ActionMapExtractionResult,
  ActionMapWithRequirements,
  ReviewActionMapData,
  ReviewActionMapRequest,
} from '@neuroease/contracts';
import type { ExtensionResult } from '../messaging/contracts';
import {
  createRequestId,
  getSafePageContext,
  sendExtensionMessage,
} from '../messaging/extensionClient';

const MIN_ACTIONMAP_CHARS = 10;
const MAX_ACTIONMAP_CHARS = 20_000;

export function validateActionMapInput(text: string): string | null {
  const trimmed = text.trim();
  if (trimmed.length < MIN_ACTIONMAP_CHARS) {
    return `Please select at least ${MIN_ACTIONMAP_CHARS} characters of assignment instructions.`;
  }
  if (trimmed.length > MAX_ACTIONMAP_CHARS) {
    return `Selection exceeds the ${MAX_ACTIONMAP_CHARS.toLocaleString()}-character limit.`;
  }
  return null;
}

export async function extractActionMap(options: {
  selectedText: string;
  selectionId: string;
  requestId?: string;
}): Promise<ExtensionResult<ActionMapExtractionResult>> {
  const requestId = options.requestId ?? createRequestId('am_ext');
  const validationError = validateActionMapInput(options.selectedText);

  if (validationError) {
    return {
      success: false,
      requestId,
      error: { code: 'VALIDATION_ERROR', message: validationError },
    };
  }

  const context = getSafePageContext();
  const source =
    context.sourceTitle || context.sourceUrl
      ? {
          ...(context.sourceTitle ? { title: context.sourceTitle } : {}),
          ...(context.sourceUrl ? { url: context.sourceUrl } : {}),
        }
      : undefined;

  return sendExtensionMessage<ActionMapExtractionResult>({
    type: 'EXTRACT_ACTIONMAP',
    request: {
      selectedText: options.selectedText.trim(),
      ...(source ? { source } : {}),
    },
    requestId,
    selectionId: options.selectionId,
  });
}

export async function saveActionMap(options: {
  selectedText: string;
  title?: string;
}): Promise<ExtensionResult<ActionMapWithRequirements>> {
  const requestId = createRequestId('am_save');
  const validationError = validateActionMapInput(options.selectedText);

  if (validationError) {
    return {
      success: false,
      requestId,
      error: { code: 'VALIDATION_ERROR', message: validationError },
    };
  }

  const context = getSafePageContext();

  return sendExtensionMessage<ActionMapWithRequirements>({
    type: 'CREATE_ACTIONMAP',
    request: {
      selectedText: options.selectedText.trim(),
      ...(options.title?.trim() ? { title: options.title.trim().slice(0, 200) } : {}),
      source: {
        ...(context.sourceTitle ? { title: context.sourceTitle } : {}),
        ...(context.sourceUrl ? { url: context.sourceUrl } : {}),
      },
    },
    requestId,
  });
}

export async function reviewActionMap(
  actionmapId: string,
  request: ReviewActionMapRequest,
): Promise<ExtensionResult<ReviewActionMapData>> {
  return sendExtensionMessage<ReviewActionMapData>({
    type: 'REVIEW_ACTIONMAP',
    actionmapId,
    request,
    requestId: createRequestId('am_rev'),
  });
}

export async function listActionMaps(): Promise<ExtensionResult<ActionMap[]>> {
  return sendExtensionMessage<ActionMap[]>({
    type: 'LIST_ACTIONMAPS',
    requestId: createRequestId('am_list'),
  });
}

export async function getActionMap(
  actionmapId: string,
): Promise<ExtensionResult<ActionMapWithRequirements>> {
  return sendExtensionMessage<ActionMapWithRequirements>({
    type: 'GET_ACTIONMAP',
    actionmapId,
    requestId: createRequestId('am_get'),
  });
}
