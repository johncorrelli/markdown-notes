export type ScrollAnchor = {
  editorY: number;
  previewY: number;
};

/** 1-based line number for a character offset in a string. */
export const getLineNumberAtOffset = (text: string, offset: number): number => {
  let line = 1;
  const limit = Math.min(offset, text.length);

  for (let i = 0; i < limit; i++) {
    if (text.charCodeAt(i) === 10) {
      line++;
    }
  }

  return line;
};

/**
 * Builds a strictly increasing list of (editorY, previewY) anchors from
 * [0, 0] to [editorMaxScroll, previewMaxScroll].
 */
export const buildScrollAnchors = (
  rawAnchors: ScrollAnchor[],
  editorMaxScroll: number,
  previewMaxScroll: number
): ScrollAnchor[] => {
  if (editorMaxScroll <= 0 || previewMaxScroll <= 0) {
    return [{editorY: 0, previewY: 0}];
  }

  const anchors: ScrollAnchor[] = [{editorY: 0, previewY: 0}];
  let prev = anchors[0];

  for (const anchor of rawAnchors) {
    if (
      anchor.editorY > prev.editorY &&
      anchor.previewY > prev.previewY &&
      anchor.editorY < editorMaxScroll &&
      anchor.previewY < previewMaxScroll
    ) {
      anchors.push(anchor);
      prev = anchor;
    }
  }

  anchors.push({editorY: editorMaxScroll, previewY: previewMaxScroll});
  return anchors;
};

/**
 * Piecewise-linearly maps a scrollTop from one pane to the other using the
 * anchor table.
 */
export const interpolateScroll = (
  scrollTop: number,
  anchors: ScrollAnchor[],
  direction: 'editor-to-preview' | 'preview-to-editor'
): number => {
  if (anchors.length <= 1) {
    return 0;
  }

  const fromKey = direction === 'editor-to-preview' ? 'editorY' : 'previewY';
  const toKey = direction === 'editor-to-preview' ? 'previewY' : 'editorY';

  if (scrollTop <= anchors[0][fromKey]) {
    return anchors[0][toKey];
  }

  const last = anchors[anchors.length - 1];
  if (scrollTop >= last[fromKey]) {
    return last[toKey];
  }

  for (let i = 0; i < anchors.length - 1; i++) {
    const start = anchors[i];
    const end = anchors[i + 1];

    if (scrollTop >= start[fromKey] && scrollTop <= end[fromKey]) {
      const span = end[fromKey] - start[fromKey];
      if (span <= 0) {
        return start[toKey];
      }

      const ratio = (scrollTop - start[fromKey]) / span;
      return start[toKey] + ratio * (end[toKey] - start[toKey]);
    }
  }

  return last[toKey];
};

const MIRROR_STYLE_PROPS = [
  'boxSizing',
  'fontFamily',
  'fontSize',
  'fontStyle',
  'fontWeight',
  'letterSpacing',
  'lineHeight',
  'paddingBottom',
  'paddingLeft',
  'paddingRight',
  'paddingTop',
  'tabSize',
] as const;

/**
 * Measures the vertical offset (in px from the top of the textarea's content)
 * for each requested 1-based source line, accounting for soft line wrapping.
 */
export const measureEditorLineOffsets = (
  textarea: HTMLTextAreaElement,
  targetLines: number[]
): Map<number, number> => {
  const offsets = new Map<number, number>();
  if (targetLines.length === 0) {
    return offsets;
  }

  const uniqueSorted = [...new Set(targetLines)].sort((a, b) => a - b);
  const style = window.getComputedStyle(textarea);
  const lineHeight =
    parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.4 || 20;

  if (textarea.clientWidth <= 0) {
    for (const line of uniqueSorted) {
      offsets.set(line, Math.max(0, (line - 1) * lineHeight));
    }
    return offsets;
  }

  const mirror = document.createElement('div');
  for (const prop of MIRROR_STYLE_PROPS) {
    mirror.style[prop] = style[prop];
  }
  mirror.style.border = 'none';
  mirror.style.left = '-9999px';
  mirror.style.position = 'absolute';
  mirror.style.top = '0';
  mirror.style.visibility = 'hidden';
  mirror.style.whiteSpace = 'pre-wrap';
  mirror.style.width = `${textarea.clientWidth}px`;
  mirror.style.wordWrap = 'break-word';

  const lines = textarea.value.split('\n');
  let cursor = 0;

  for (const targetLine of uniqueSorted) {
    const lineIndex = Math.min(Math.max(targetLine - 1, 0), lines.length);
    if (lineIndex > cursor) {
      mirror.appendChild(
        document.createTextNode(
          `${lines.slice(cursor, lineIndex).join('\n')}\n`
        )
      );
      cursor = lineIndex;
    }

    const marker = document.createElement('span');
    marker.dataset.line = String(targetLine);
    marker.textContent = '\u200b';
    mirror.appendChild(marker);
  }

  document.body.appendChild(mirror);
  const mirrorTop = mirror.getBoundingClientRect().top;

  for (const marker of mirror.querySelectorAll<HTMLElement>(
    'span[data-line]'
  )) {
    const line = Number(marker.dataset.line);
    offsets.set(
      line,
      Math.max(0, marker.getBoundingClientRect().top - mirrorTop)
    );
  }

  mirror.remove();
  return offsets;
};
