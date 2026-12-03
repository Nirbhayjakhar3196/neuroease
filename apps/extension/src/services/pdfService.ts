export type PdfSupportKind =
  | 'not-pdf'
  | 'dom-text-layer'
  | 'chrome-native-pdf'
  | 'scanned-or-empty-pdf';

export type PdfDocumentInfo = {
  kind: PdfSupportKind;
  hasSelectableText: boolean;
  extractedCharCount: number;
  message: string;
};

export function extractTextFromPdfLayers(doc: Document): string {
  if (!doc || typeof doc.querySelectorAll !== 'function') return '';
  const layers = Array.from(doc.querySelectorAll('.textLayer, .pdfViewer .textLayer'));
  if (layers.length === 0) return '';

  const parts: string[] = [];
  for (const layer of layers) {
    const raw = (layer.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (raw) {
      parts.push(raw);
    }
  }

  return parts.join('\n\n').trim();
}

export function detectPdfDocument(
  doc: Document,
  loc?: { pathname?: string; href?: string },
): PdfDocumentInfo {
  const hasTextLayer =
    typeof doc.querySelectorAll === 'function' &&
    doc.querySelectorAll('.textLayer, .pdfViewer .textLayer').length > 0;

  if (hasTextLayer) {
    const text = extractTextFromPdfLayers(doc);
    if (text.length > 0) {
      return {
        kind: 'dom-text-layer',
        hasSelectableText: true,
        extractedCharCount: text.length,
        message:
          'PDF text layer detected. Select text on the PDF to use Read Aloud, Explain, or Vocabulary, or load visible PDF text below.',
      };
    }

    return {
      kind: 'scanned-or-empty-pdf',
      hasSelectableText: false,
      extractedCharCount: 0,
      message:
        'A PDF viewer was detected, but no selectable text layer was found (this may be a scanned or image-only PDF; OCR is not included).',
    };
  }

  const hasPdfViewerShell =
    typeof doc.querySelector === 'function' &&
    Boolean(doc.querySelector('#viewer.pdfViewer, .pdfViewer canvas'));

  if (hasPdfViewerShell) {
    return {
      kind: 'scanned-or-empty-pdf',
      hasSelectableText: false,
      extractedCharCount: 0,
      message:
        'This PDF viewer has no accessible text layer (scanned/image-only or still loading; OCR is not included).',
    };
  }

  const isNativePdfEmbed =
    doc.contentType === 'application/pdf' ||
    (typeof doc.querySelector === 'function' &&
      Boolean(
        doc.querySelector(
          'embed[type="application/pdf"], object[type="application/pdf"]',
        ),
      ));

  const pathname = loc?.pathname?.toLowerCase() ?? '';
  const looksLikePdfUrl = pathname.endsWith('.pdf') && isNativePdfEmbed;

  if (isNativePdfEmbed || looksLikePdfUrl) {
    return {
      kind: 'chrome-native-pdf',
      hasSelectableText: false,
      extractedCharCount: 0,
      message:
        "Chrome's built-in PDF viewer isolates PDF text from extensions. Copy text from the PDF (Ctrl+C) and paste it into Read Aloud, Explain, Vocabulary, or ActionMap. The Reading Ruler still works over the PDF.",
    };
  }

  return {
    kind: 'not-pdf',
    hasSelectableText: false,
    extractedCharCount: 0,
    message: '',
  };
}
