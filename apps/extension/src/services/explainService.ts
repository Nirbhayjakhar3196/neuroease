import type { ExplainData, VocabularyData } from '@neuroease/contracts';
import type { ExtensionResult, UnderstandResultPayload } from '../messaging/contracts';
import {
  createRequestId,
  getSafePageContext,
  sendExtensionMessage,
} from '../messaging/extensionClient';

const MAX_UNDERSTAND_CHARS = 8000;

export async function requestUnderstandAction(options: {
  action: 'explain' | 'vocabulary';
  selectedText: string;
  selectionId: string;
  requestId?: string;
}): Promise<ExtensionResult<ExplainData | VocabularyData>> {
  const requestId = options.requestId ?? createRequestId('und');
  const trimmed = options.selectedText.trim();

  if (!trimmed) {
    return {
      success: false,
      requestId,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Please select some text first.',
      },
    };
  }

  if (trimmed.length > MAX_UNDERSTAND_CHARS) {
    return {
      success: false,
      requestId,
      error: {
        code: 'VALIDATION_ERROR',
        message: `Selected text is ${trimmed.length.toLocaleString()} characters. Please select ${MAX_UNDERSTAND_CHARS.toLocaleString()} characters or fewer.`,
      },
    };
  }

  const context = getSafePageContext();

  const res = await sendExtensionMessage<UnderstandResultPayload>({
    type: 'UNDERSTAND_TEXT',
    action: options.action,
    request: {
      selectedText: trimmed,
      ...(context.sourceTitle || context.sourceUrl ? { context } : {}),
    },
    requestId,
    selectionId: options.selectionId,
  });

  if (!res.success) {
    return res;
  }

  return {
    success: true,
    requestId: res.requestId,
    data: res.data.data,
  };
}
