import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathRichTextProps {
  text: string;
  className?: string;
  dark?: boolean;
  inlineOnly?: boolean;
}

type MathSegment =
  | { type: 'text'; content: string }
  | { type: 'inline-math'; content: string }
  | { type: 'display-math'; content: string };

const MATH_TOKEN_REGEX = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$(?:\\\$|[^$\n])+?\$)/g;

function splitMathSegments(input: string): MathSegment[] {
  const segments: MathSegment[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(MATH_TOKEN_REGEX)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      segments.push({ type: 'text', content: input.slice(lastIndex, idx) });
    }
    const raw = match[0];
    if (raw.startsWith('$$') && raw.endsWith('$$')) {
      segments.push({ type: 'display-math', content: raw.slice(2, -2).trim() });
    } else if (raw.startsWith('\\[') && raw.endsWith('\\]')) {
      segments.push({ type: 'display-math', content: raw.slice(2, -2).trim() });
    } else if (raw.startsWith('\\(') && raw.endsWith('\\)')) {
      segments.push({ type: 'inline-math', content: raw.slice(2, -2).trim() });
    } else if (raw.startsWith('$') && raw.endsWith('$')) {
      segments.push({ type: 'inline-math', content: raw.slice(1, -1).trim() });
    }
    lastIndex = idx + raw.length;
  }

  if (lastIndex < input.length) {
    segments.push({ type: 'text', content: input.slice(lastIndex) });
  }
  return segments;
}

function renderKatexHtml(latex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
      output: 'html',
    });
  } catch {
    return '';
  }
}

function cleanStrayMarkdownNoise(raw: string): string {
  // Strip accidental orphan #### tokens if they appear inline outside math mode
  return raw.replace(/(?:^|\s)#{2,6}(?=\s|$)/g, ' ');
}

function renderInlineFormatting(text: string, keyPrefix: string): React.ReactNode[] {
  const cleaned = cleanStrayMarkdownNoise(text);
  const tokens = cleaned.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((tok, idx) => {
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-bold">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
      return (
        <code
          key={`${keyPrefix}-c-${idx}`}
          className="px-1.5 py-0.5 rounded bg-[#EEF6EA] text-[#063D35] font-mono text-[0.9em]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{tok}</React.Fragment>;
  });
}

function renderLineWithMath(line: string, lineKey: string): React.ReactNode {
  const segments = splitMathSegments(line);
  return segments.map((seg, i) => {
    if (seg.type === 'display-math') {
      const html = renderKatexHtml(seg.content, true);
      if (!html) return <code key={`${lineKey}-dm-${i}`}>{seg.content}</code>;
      return (
        <span
          key={`${lineKey}-dm-${i}`}
          className="block my-1"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }
    if (seg.type === 'inline-math') {
      const html = renderKatexHtml(seg.content, false);
      if (!html) return <code key={`${lineKey}-im-${i}`}>{seg.content}</code>;
      return (
        <span
          key={`${lineKey}-im-${i}`}
          className="inline-block align-middle mx-0.5"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }
    return (
      <React.Fragment key={`${lineKey}-tx-${i}`}>
        {renderInlineFormatting(seg.content, `${lineKey}-${i}`)}
      </React.Fragment>
    );
  });
}

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim();
  return /^\|?(\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?$/.test(trimmed);
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

export const MathRichText: React.FC<MathRichTextProps> = ({
  text,
  className = '',
  dark = false,
  inlineOnly = false,
}) => {
  if (!text) return null;

  const wrapperClass = `yachay-math ${dark ? 'yachay-math-dark' : ''} ${className}`.trim();

  if (inlineOnly) {
    return (
      <span className={wrapperClass}>
        {renderLineWithMath(text.replace(/^\s*#{1,6}\s*/, ''), 'inline')}
      </span>
    );
  }

  // Preserve multi-line $$...$$ blocks intact before splitting paragraphs/lists
  const blocks: { kind: 'display-math' | 'prose'; content: string }[] = [];
  const blockMathRegex = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\])/g;
  let last = 0;
  for (const m of text.matchAll(blockMathRegex)) {
    const idx = m.index ?? 0;
    if (idx > last) {
      blocks.push({ kind: 'prose', content: text.slice(last, idx) });
    }
    const raw = m[0];
    const latex = raw.slice(2, -2).trim();
    blocks.push({ kind: 'display-math', content: latex });
    last = idx + raw.length;
  }
  if (last < text.length) {
    blocks.push({ kind: 'prose', content: text.slice(last) });
  }

  const renderProseLines = (prose: string, blockIdx: number) => {
    const lines = prose.split('\n');
    const nodes: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i].trimEnd();
      const trimmed = line.trim();

      if (!trimmed) {
        i += 1;
        continue;
      }

      // Markdown table block
      if (
        trimmed.includes('|') &&
        i + 1 < lines.length &&
        isTableSeparatorLine(lines[i + 1])
      ) {
        const headers = parseTableRow(trimmed);
        const rows: string[][] = [];
        let j = i + 2;
        while (j < lines.length && lines[j].trim().includes('|')) {
          rows.push(parseTableRow(lines[j]));
          j += 1;
        }
        nodes.push(
          <div key={`b-${blockIdx}-tbl-${i}`} className="overflow-x-auto my-2 rounded-xl border border-[#DCE8D8]">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#EEF6EA] text-[#063D35]">
                <tr>
                  {headers.map((h, hIdx) => (
                    <th key={hIdx} className="px-3 py-2 font-bold border-b border-[#DCE8D8]">
                      {renderLineWithMath(h, `th-${blockIdx}-${i}-${hIdx}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white">
                {rows.map((row, rIdx) => (
                  <tr key={rIdx} className="border-t border-[#EEF6EA]">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3 py-2 align-top">
                        {renderLineWithMath(cell, `td-${blockIdx}-${i}-${rIdx}-${cIdx}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        i = j;
        continue;
      }

      // Horizontal dividers (---, ***, ___)
      if (/^[-*_]{3,}$/.test(trimmed)) {
        nodes.push(<hr key={`b-${blockIdx}-hr-${i}`} className="my-2 border-[#DCE8D8]" />);
        i += 1;
        continue;
      }

      // Any heading level (# through ######, with or without space)
      const headingMatch = trimmed.match(/^#{1,6}\s*(.+?)\s*#*$/);
      if (headingMatch && headingMatch[1]) {
        const headingLevel = (trimmed.match(/^(#{1,6})/)?.[1].length ?? 3);
        const headingText = headingMatch[1].replace(/^\*\*(.+)\*\*$/, '$1');
        const sizeCls =
          headingLevel <= 2
            ? 'text-base font-extrabold'
            : 'text-sm font-extrabold';
        nodes.push(
          <h4
            key={`b-${blockIdx}-h-${i}`}
            className={`${sizeCls} ${dark ? 'text-[#8FE16B]' : 'text-[#063D35]'} pt-1.5`}
          >
            {renderLineWithMath(headingText, `h-${blockIdx}-${i}`)}
          </h4>
        );
        i += 1;
        continue;
      }

      // Blockquote (> ...) rendered cleanly without thick left bar
      if (trimmed.startsWith('>')) {
        const quoteText = trimmed.replace(/^>\s*/, '');
        nodes.push(
          <div
            key={`b-${blockIdx}-q-${i}`}
            className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm ${
              dark
                ? 'bg-white/10 text-white'
                : 'bg-[#EEF6EA]/80 border border-[#DCE8D8] text-[#063D35]'
            }`}
          >
            {renderLineWithMath(quoteText, `q-${blockIdx}-${i}`)}
          </div>
        );
        i += 1;
        continue;
      }

      // Bulleted list (-, *, •)
      if (/^[-*•]\s+/.test(trimmed)) {
        const bulletText = trimmed.replace(/^[-*•]\s+/, '');
        nodes.push(
          <div key={`b-${blockIdx}-li-${i}`} className="flex items-start gap-2 pl-1">
            <span
              className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${
                dark ? 'bg-[#8FE16B]' : 'bg-[#063D35]'
              }`}
            />
            <div className="flex-1 min-w-0">
              {renderLineWithMath(bulletText, `li-${blockIdx}-${i}`)}
            </div>
          </div>
        );
        i += 1;
        continue;
      }

      // Numbered list (1. or 1))
      const numMatch = trimmed.match(/^(\d+[.)])\s+(.*)$/);
      if (numMatch) {
        nodes.push(
          <div key={`b-${blockIdx}-ol-${i}`} className="flex items-start gap-2 pl-1">
            <span
              className={`font-bold tabular-nums shrink-0 ${
                dark ? 'text-[#8FE16B]' : 'text-[#063D35]'
              }`}
            >
              {numMatch[1]}
            </span>
            <div className="flex-1 min-w-0">
              {renderLineWithMath(numMatch[2], `ol-${blockIdx}-${i}`)}
            </div>
          </div>
        );
        i += 1;
        continue;
      }

      nodes.push(
        <p key={`b-${blockIdx}-p-${i}`}>
          {renderLineWithMath(line, `p-${blockIdx}-${i}`)}
        </p>
      );
      i += 1;
    }

    return nodes;
  };

  return (
    <div className={`${wrapperClass} space-y-2 leading-relaxed`}>
      {blocks.map((block, bIdx) => {
        if (block.kind === 'display-math') {
          const html = renderKatexHtml(block.content, true);
          return html ? (
            <div key={`b-${bIdx}`} dangerouslySetInnerHTML={{ __html: html }} />
          ) : (
            <pre key={`b-${bIdx}`} className="text-xs font-mono p-2 rounded bg-[#EEF6EA]">
              {block.content}
            </pre>
          );
        }

        return <React.Fragment key={`b-${bIdx}`}>{renderProseLines(block.content, bIdx)}</React.Fragment>;
      })}
    </div>
  );
};
