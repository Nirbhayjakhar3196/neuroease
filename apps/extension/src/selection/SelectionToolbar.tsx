
import type { PageSelection } from './selectionManager';

type SelectionToolbarProps = {
  selection: PageSelection;
  onAction: (action: string, selectedText: string) => void;
};

const actions = [
  'Explain',
  'Simplify',
  'Vocabulary',
  'ActionMap',
] as const;

export default function SelectionToolbar({
  selection,
  onAction,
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
          onClick={() => onAction(action, selection.text)}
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
