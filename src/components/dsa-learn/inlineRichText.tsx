import React from 'react';

const RICH_TOKEN_RE = /(`[^`]+`|\*\*[^*]+\*\*)/g;

/**
 * Safely renders lightweight inline formatting (`code` and **bold**) into
 * pure React elements without HTML injection.
 */
export function renderInlineRichText(
  text: string,
  codeClassName?: string
): React.ReactNode {
  if (!text) return text;
  const parts = text.split(RICH_TOKEN_RE);
  if (parts.length === 1) return text;
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code key={i} className={codeClassName}>
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}
