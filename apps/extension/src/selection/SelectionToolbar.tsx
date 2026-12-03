
import type { PageSelection } from './selectionManager';
import type { TextAction } from './TextActionResult';

type SelectionToolbarProps = {
  selection: PageSelection;
  onAction: (action: TextAction, selectedText: string) => void;
  onReadAloud: (selectedText: string) => void;
};

const actions = [
  'Read aloud',
  'Explain',
  'Simplify',
  'Vocabulary',
  'ActionMap',
] as const;

export default function SelectionToolbar({
  selection,
  onAction,
  onReadAloud,
}: SelectionToolbarProps) {
  const toolbarWidth = 280;
  const toolbarHeight = 48;
  const margin = 8;

  const left = Math.max(
    margin,
    Math.min(
      selection.rect.left +
        selection.rect.width / 2 -
        toolbarWidth / 2,
      window.innerWidth - toolbarWidth - margin,
    ),
  );

  const top =
    selection.rect.top >= toolbarHeight + margin
      ? selection.rect.top - toolbarHeight - margin
      : selection.rect.bottom + margin;

  return (
    <div
      role="toolbar"
      aria-label="Selected text actions"
      style={{
        position: 'fixed',
        left,
        top,
        zIndex: 2147483647,
        display: 'flex',
        gap: 4,
        padding: 6,
        background: '#302b72',
        borderRadius: 10,
        boxShadow: '0 4px 18px #0004',
        whiteSpace: 'nowrap',
      }}
    >
      {actions.map((action) => (
        <button
          key={action}
          type="button"
          onPointerDown={(event) => event.preventDefault()}
          onClick={() => {
            if (action === 'Read aloud') {
              onReadAloud(selection.text);
            } else if (action === 'Explain' || action === 'Simplify') {
              onAction(action, selection.text);
            } else {
              console.log(`NeuroEase action selected: ${action}`);
            }
          }}
          style={{
            border: 0,
            borderRadius: 6,
            padding: '8px 9px',
            background: 'transparent',
            color: 'white',
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          {action}
        </button>
      ))}
    </div>
  );
}
