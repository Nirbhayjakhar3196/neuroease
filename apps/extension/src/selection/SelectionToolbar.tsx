import { useLayoutEffect, useRef, useState } from 'react';
import type { PageSelection } from './selectionManager';
import { ActionMapIcon, ExplainIcon, SpeechIcon, VocabIcon } from '../toolbox/components/Icons';

export type SelectionAiAction = 'explain' | 'vocabulary' | 'actionmap';

type SelectionToolbarProps = {
  selection: PageSelection;
  onAction: (action: SelectionAiAction, selection: PageSelection) => void;
  onReadAloud: (selectedText: string) => void;
  onDismiss: () => void;
};

export default function SelectionToolbar({
  selection,
  onAction,
  onReadAloud,
  onDismiss,
}: SelectionToolbarProps) {
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState({ left: 16, top: 16 });

  useLayoutEffect(() => {
    const el = toolbarRef.current;
    const width = el?.offsetWidth ?? 320;
    const height = el?.offsetHeight ?? 44;
    const margin = 10;

    // Reserve space from the right viewport edge so the selection bar never collides with the docked rail.
    const maxLeft = Math.max(margin, window.innerWidth - width - 64);
    const desiredLeft = selection.rect.left + selection.rect.width / 2 - width / 2;
    const left = Math.max(margin, Math.min(desiredLeft, maxLeft));

    const fitsAbove = selection.rect.top >= height + margin + 6;
    const rawTop = fitsAbove
      ? selection.rect.top - height - 8
      : selection.rect.bottom + 8;

    const top = Math.max(
      margin,
      Math.min(rawTop, window.innerHeight - height - margin),
    );

    setCoords({ left, top });
  }, [selection]);

  return (
    <div
      ref={toolbarRef}
      role="toolbar"
      aria-label="Selected text actions"
      className="ne-selection-toolbar"
      style={{ left: coords.left, top: coords.top }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          onDismiss();
        }
      }}
    >
      <button
        type="button"
        className="ne-selection-btn"
        onPointerDown={(event) => event.preventDefault()}
        onClick={() => onAction('explain', selection)}
        title="Explain selected text in plain language"
      >
        <ExplainIcon />
        <span>Explain</span>
      </button>

      <button
        type="button"
        className="ne-selection-btn"
        onPointerDown={(event) => event.preventDefault()}
        onClick={() => onAction('vocabulary', selection)}
        title="Define unfamiliar terms in context"
      >
        <VocabIcon />
        <span>Vocabulary</span>
      </button>

      <button
        type="button"
        className="ne-selection-btn"
        onPointerDown={(event) => event.preventDefault()}
        onClick={() => onAction('actionmap', selection)}
        title="Extract requirements and tasks from instructions"
      >
        <ActionMapIcon />
        <span>ActionMap</span>
      </button>

      <button
        type="button"
        className="ne-selection-btn"
        onPointerDown={(event) => event.preventDefault()}
        onClick={() => onReadAloud(selection.text)}
        title="Read selected text aloud"
      >
        <SpeechIcon />
        <span>Read Aloud</span>
      </button>
    </div>
  );
}
