export type PdfSupportKind =
  | 'not-pdf'
  | 'dom-text-layer'
  | 'chrome-native-pdf'
  | 'embedded-pdf'
  | 'viewer-no-text';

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

function isPdfUrl(value: string | null): boolean {
  if (!value) return false;
  try {
    return new URL(value, 'https://neuroease.invalid')
      .pathname.toLowerCase().endsWith('.pdf');
  } catch {
    return false;
  }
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
      kind: 'viewer-no-text',
      hasSelectableText: false,
      extractedCharCount: 0,
      message:
        'This PDF viewer has not exposed selectable text. It may still be loading or contain image-based pages. Open a local copy in NeuroEase PDF Reader; OCR is not available.',
    };
  }

  const pathname = loc?.pathname ?? '';
  const href = loc?.href ?? '';
  const contentType =
    typeof doc.contentType === 'string' ? doc.contentType.toLowerCase() : '';
  const isNativePdf =
    contentType === 'application/pdf' ||
    (!contentType && isPdfUrl(pathname || href));
  if (isNativePdf) {
    return {
      kind: 'chrome-native-pdf',
      hasSelectableText: false,
      extractedCharCount: 0,
      message:
        "Chrome's built-in PDF viewer does not expose its document text to NeuroEase. Download the file and open it in NeuroEase PDF Reader to select text locally.",
    };
  }

  const hasPdfViewerShell =
    typeof doc.querySelector === 'function' &&
    Boolean(doc.querySelector('#viewer.pdfViewer, .pdfViewer canvas'));
  if (hasPdfViewerShell) {
    return {
      kind: 'viewer-no-text',
      hasSelectableText: false,
      extractedCharCount: 0,
      message:
        'This PDF viewer has not exposed selectable text. It may still be loading or contain image-based pages. Open a local copy in NeuroEase PDF Reader; OCR is not available.',
    };
  }

  const isPdfFrame =
    typeof doc.querySelectorAll === 'function' &&
    Array.from(doc.querySelectorAll('iframe[src]')).some((frame) =>
      isPdfUrl(frame.getAttribute('src')),
    );
  const isPdfEmbed =
    typeof doc.querySelector === 'function' &&
    Boolean(
      doc.querySelector(
        'embed[type="application/pdf"], object[type="application/pdf"]',
      ),
    );

  if (isPdfFrame || isPdfEmbed) {
    return {
      kind: 'embedded-pdf',
      hasSelectableText: false,
      extractedCharCount: 0,
      message:
        'A PDF is embedded in this page, but its text is not available here. Open a local copy in NeuroEase PDF Reader to select text.',
    };
  }

  return {
    kind: 'not-pdf',
    hasSelectableText: false,
    extractedCharCount: 0,
    message: '',
  };
}
