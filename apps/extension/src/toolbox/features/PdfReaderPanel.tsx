import { useEffect, useRef, useState } from 'react';
import {
  getDocument,
  GlobalWorkerOptions,
  TextLayer,
  type PDFDocumentLoadingTask,
  type PDFDocumentProxy,
  type PDFPageProxy,
  type RenderTask,
  type OnProgressParameters,
} from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { createRequestId } from '../../messaging/extensionClient';
import { isPdfFileCandidate } from '../../services/pdfReaderService';
import type { PageSelection } from '../../selection/selectionManager';

GlobalWorkerOptions.workerSrc = workerUrl;

type PdfReaderPanelProps = {
  onSelectionChange: (selection: PageSelection | null) => void;
};

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown PDF error.';
}

export default function PdfReaderPanel({ onSelectionChange }: PdfReaderPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pageContainerRef = useRef<HTMLDivElement | null>(null);
  const selectionIdRef = useRef('');
  const selectionTextRef = useRef('');
  const selectionPageRef = useRef<number | null>(null);
  const selectionRectRef = useRef<DOMRect | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pdfDocument, setPdfDocument] = useState<PDFDocumentProxy | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadProgress, setLoadProgress] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [pageTextStatus, setPageTextStatus] = useState<
    'loading' | 'available' | 'none' | null
  >(null);
  const [pageContainerWidth, setPageContainerWidth] = useState(0);
  const [fitScale, setFitScale] = useState(1);

  useEffect(() => {
    const container = pageContainerRef.current;
    if (!container) return;

    const updateWidth = () => setPageContainerWidth(container.clientWidth);
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(container);
    return () => observer.disconnect();
  }, [pdfDocument]);

  useEffect(() => {
    const selectedFile = file;
    if (!selectedFile) return;

    let active = true;
    let loadingTask: PDFDocumentLoadingTask | null = null;
    setLoading(true);
    setLoadError(null);
    setPageError(null);
    setLoadProgress(null);
    setPageNumber(1);
    setPdfDocument(null);

    async function loadPdf(fileToLoad: File): Promise<void> {
      try {
        const data = new Uint8Array(await fileToLoad.arrayBuffer());
        if (!active) return;

        loadingTask = getDocument({ data });
        loadingTask.onProgress = ({ loaded, total }: OnProgressParameters) => {
          if (active && total > 0) {
            setLoadProgress(Math.min(100, Math.round((loaded / total) * 100)));
          }
        };

        const loadedDocument = await loadingTask.promise;
        if (!active) {
          await loadedDocument.destroy();
          return;
        }

        setPdfDocument(loadedDocument);
      } catch (error) {
        if (active) {
          setLoadError(`Could not open this PDF: ${getErrorMessage(error)}`);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadPdf(selectedFile);

    return () => {
      active = false;
      if (loadingTask) {
        void loadingTask.destroy().catch((error: unknown) => {
          console.error('Unable to release the PDF loading task.', error);
        });
      }
    };
  }, [file]);

  useEffect(() => {
    const pageContainer = pageContainerRef.current;
    const currentDocument = pdfDocument;
    if (!pageContainer || !currentDocument || pageContainerWidth <= 0) {
      pageContainer?.replaceChildren();
      setPageTextStatus(null);
      return;
    }

    let active = true;
    let page: PDFPageProxy | null = null;
    let renderTask: RenderTask | null = null;
    let textLayer: TextLayer | null = null;
    pageContainer.replaceChildren();
    setPageError(null);
    setPageTextStatus('loading');

    async function renderPage(
      documentToRender: PDFDocumentProxy,
      container: HTMLDivElement,
    ): Promise<void> {
      try {
        const currentPage = await documentToRender.getPage(pageNumber);
        page = currentPage;
        if (!active) return;

        const baseViewport = currentPage.getViewport({ scale: 1 });
        const pageFitScale = Math.min(1.35, (pageContainerWidth - 32) / baseViewport.width);
        setFitScale(pageFitScale);
        const viewport = currentPage.getViewport({
          scale: Math.max(0.1, pageFitScale * zoom),
        });
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        const pageWrapper = document.createElement('div');
        pageWrapper.className = 'ne-pdf-page';
        pageWrapper.style.width = `${viewport.width}px`;
        pageWrapper.style.height = `${viewport.height}px`;

        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Canvas rendering is unavailable.');

        canvas.width = Math.ceil(viewport.width * pixelRatio);
        canvas.height = Math.ceil(viewport.height * pixelRatio);
        canvas.style.width = `${viewport.width}px`;
        canvas.style.height = `${viewport.height}px`;
        canvas.setAttribute('aria-hidden', 'true');
        pageWrapper.appendChild(canvas);

        const textContainer = document.createElement('div');
        textContainer.className = 'ne-pdf-text-layer';
        textContainer.style.width = `${viewport.width}px`;
        textContainer.style.height = `${viewport.height}px`;
        pageWrapper.appendChild(textContainer);
        container.replaceChildren(pageWrapper);

        renderTask = currentPage.render({
          canvas,
          canvasContext: context,
          viewport,
          transform:
            pixelRatio === 1 ? undefined : [pixelRatio, 0, 0, pixelRatio, 0, 0],
        });
        await renderTask.promise;
        if (!active) return;

        const textContent = await currentPage.getTextContent();
        if (!active) return;

        const hasText = textContent.items.some(
          (item) => 'str' in item && item.str.trim().length > 0,
        );
        if (!hasText) {
          setPageTextStatus('none');
          return;
        }

        textLayer = new TextLayer({
          textContentSource: textContent,
          container: textContainer,
          viewport,
        });
        await textLayer.render();
        if (active) setPageTextStatus('available');
      } catch (error) {
        if (active) {
          setPageTextStatus(null);
          setPageError(`Could not render page ${pageNumber}: ${getErrorMessage(error)}`);
        }
      }
    }

    void renderPage(currentDocument, pageContainer);
    return () => {
      active = false;
      renderTask?.cancel();
      textLayer?.cancel();
      page?.cleanup();
    };
  }, [pageContainerWidth, pageNumber, pdfDocument, zoom]);

  function updateSelection(): void {
    const container = pageContainerRef.current;
    const selection = window.getSelection();
    const anchor = selection?.anchorNode;

    if (
      !container ||
      !selection ||
      selection.isCollapsed ||
      selection.rangeCount === 0 ||
      !anchor ||
      !container.contains(anchor)
    ) {
      selectionTextRef.current = '';
      selectionPageRef.current = null;
      selectionRectRef.current = null;
      onSelectionChange(null);
      return;
    }

    const text = selection.toString().trim();
    if (!text) {
      selectionTextRef.current = '';
      selectionPageRef.current = null;
      selectionRectRef.current = null;
      onSelectionChange(null);
      return;
    }

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      selectionTextRef.current = '';
      selectionPageRef.current = null;
      selectionRectRef.current = null;
      onSelectionChange(null);
      return;
    }

    const previousRect = selectionRectRef.current;
    if (
      selectionTextRef.current !== text ||
      selectionPageRef.current !== pageNumber ||
      !previousRect ||
      previousRect.x !== rect.x ||
      previousRect.y !== rect.y ||
      previousRect.width !== rect.width ||
      previousRect.height !== rect.height
    ) {
      selectionTextRef.current = text;
      selectionPageRef.current = pageNumber;
      selectionRectRef.current = rect;
      selectionIdRef.current = createRequestId('pdf_sel');
    }

    onSelectionChange({
      id: selectionIdRef.current,
      text,
      rect,
    });
  }

  useEffect(() => {
    document.addEventListener('selectionchange', updateSelection);
    return () => document.removeEventListener('selectionchange', updateSelection);
  }, [onSelectionChange, pageNumber]);

  useEffect(
    () => () => {
      onSelectionChange(null);
    },
    [onSelectionChange],
  );

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>): void {
    const selected = event.currentTarget.files?.[0] ?? null;
    event.currentTarget.value = '';
    if (!selected) return;

    setPdfDocument(null);
    setPageError(null);
    setLoadError(null);
    if (!isPdfFileCandidate(selected)) {
      setFile(null);
      setLoading(false);
      setLoadProgress(null);
      setLoadError('Choose a PDF file to open in NeuroEase.');
      return;
    }

    setFile(selected);
  }

  function changePage(nextPage: number): void {
    if (!pdfDocument || nextPage < 1 || nextPage > pdfDocument.numPages) return;
    window.getSelection()?.removeAllRanges();
    setPageNumber(nextPage);
  }

  return (
    <div className="ne-panel-stack ne-pdf-reader">
      <div>
        <h2 className="ne-panel-title">PDF Reader</h2>
        <p className="ne-panel-subtitle">
          Open a local PDF to read and select its available text. The file stays on this device.
        </p>
      </div>

      <div className="ne-pdf-reader-actions">
        <input
          ref={fileInputRef}
          className="ne-sr-only"
          type="file"
          accept="application/pdf,.pdf"
          aria-label="Choose a PDF file"
          onChange={handleFileChange}
        />
        <button
          type="button"
          className="ne-btn ne-btn-primary"
          onClick={() => fileInputRef.current?.click()}
        >
          Choose PDF
        </button>
        {file && <span className="ne-pdf-file-name">{file.name}</span>}
      </div>

      <p className="ne-muted-text">
        Only text you explicitly select is sent when you use Explain, Vocabulary, or ActionMap.
        OCR is not available.
      </p>

      {loadError && (
        <div className="ne-error-box" role="alert">
          <p className="ne-error-msg">{loadError}</p>
        </div>
      )}

      {loading && (
        <div className="ne-hint-box" role="status" aria-live="polite">
          {loadProgress === null
            ? 'Opening PDF locally...'
            : `Opening PDF locally... ${loadProgress}%`}
        </div>
      )}

      {pdfDocument && (
        <>
          <div className="ne-pdf-page-controls" aria-label="PDF page controls">
            <button
              type="button"
              className="ne-btn ne-btn-secondary"
              aria-label="Previous PDF page"
              disabled={pageNumber <= 1}
              onClick={() => changePage(pageNumber - 1)}
            >
              Previous
            </button>
            <span aria-live="polite">
              Page {pageNumber} of {pdfDocument.numPages}
            </span>
            <button
              type="button"
              className="ne-btn ne-btn-secondary"
              aria-label="Next PDF page"
              disabled={pageNumber >= pdfDocument.numPages}
              onClick={() => changePage(pageNumber + 1)}
            >
              Next
            </button>
          </div>

          <div className="ne-pdf-page-controls" aria-label="PDF zoom controls">
            <button
              type="button"
              className="ne-btn ne-btn-secondary"
              aria-label="Zoom out"
              disabled={zoom <= 0.6}
              onClick={() => setZoom((current) => Math.max(0.6, current - 0.2))}
            >
              -
            </button>
            <span>{Math.round(fitScale * zoom * 100)}%</span>
            <button
              type="button"
              className="ne-btn ne-btn-secondary"
              aria-label="Zoom in"
              disabled={zoom >= 2}
              onClick={() => setZoom((current) => Math.min(2, current + 0.2))}
            >
              +
            </button>
          </div>

          {pageTextStatus === 'none' && (
            <div className="ne-warn-box" role="status">
              This page has no selectable text. It may be scanned or image-based. NeuroEase
              currently supports selectable PDF text; OCR is not available yet.
            </div>
          )}

          {pageError && (
            <div className="ne-error-box" role="alert">
              <p className="ne-error-msg">{pageError}</p>
            </div>
          )}

          <div
            ref={pageContainerRef}
            className="ne-pdf-page-container"
            aria-label={`PDF page ${pageNumber}`}
            role="region"
            tabIndex={0}
            onMouseUp={updateSelection}
            onKeyUp={updateSelection}
          />

          <p className="ne-muted-text">
            Zoom changes the whole page. Original font, spacing, and colours remain unchanged.
          </p>

          {pageTextStatus === 'available' && (
            <p className="ne-muted-text">
              Select text on this page to use Read Aloud, Explain, Vocabulary, or ActionMap.
              Selection is limited to one page at a time.
            </p>
          )}
        </>
      )}
    </div>
  );
}
