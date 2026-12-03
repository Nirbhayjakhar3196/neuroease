import { Fragment } from 'react';
import { analyzeWordSyllables } from '../../services/syllableService';

type SyllableBreakdownProps = {
  word: string;
  enabled: boolean;
  onPronounce?: (word: string) => void;
};

export default function SyllableBreakdown({
  word,
  enabled,
  onPronounce,
}: SyllableBreakdownProps) {
  if (!enabled) return null;

  const result = analyzeWordSyllables(word);
  if (result.status === 'multi-word') {
    return null;
  }

  if (result.status !== 'available') {
    if (!result.originalWord) return null;
    return (
      <div className="ne-syllable-box" aria-label={`Word assistance for ${result.originalWord}`}>
        <div className="ne-syllable-head">
          <span>Syllable breakdown</span>
          {onPronounce && /[A-Za-z]/.test(result.originalWord) && (
            <button
              type="button"
              className="ne-link-btn"
              onClick={() => onPronounce(result.originalWord)}
              aria-label={`Pronounce ${result.originalWord} using browser speech`}
            >
              Pronounce
            </button>
          )}
        </div>
        <div className="ne-syllable-word">{result.originalWord}</div>
        <p className="ne-syllable-note">{result.reason}</p>
      </div>
    );
  }

  return (
    <div className="ne-syllable-box">
      <div className="ne-syllable-head">
        <span>
          Syllables
          {result.confidence === 'approximate' ? ' (approx.)' : ''}
        </span>
        {onPronounce && (
          <button
            type="button"
            className="ne-link-btn"
            onClick={() => onPronounce(result.cleanedWord)}
            aria-label={`Pronounce ${result.cleanedWord} using browser speech`}
          >
            Pronounce
          </button>
        )}
      </div>

      <div
        className="ne-syllable-row"
        role="group"
        aria-label={`${result.cleanedWord}, broken into syllables: ${result.display}`}
      >
        {result.parts.map((group, groupIdx) => (
          <Fragment key={`grp-${groupIdx}`}>
            {groupIdx > 0 && (
              <span className="ne-syllable-dot" aria-hidden="true">
                -
              </span>
            )}
            {group.map((syl, sylIdx) => (
              <Fragment key={`syl-${groupIdx}-${sylIdx}`}>
                {sylIdx > 0 && (
                  <span className="ne-syllable-dot" aria-hidden="true">
                    ·
                  </span>
                )}
                <span className="ne-syllable-chip">{syl}</span>
              </Fragment>
            ))}
          </Fragment>
        ))}
      </div>

      <span className="ne-syllable-word">Word: {result.cleanedWord}</span>
    </div>
  );
}
