import {useCallback, useEffect, useRef} from 'react';
import {
  buildScrollAnchors,
  getLineNumberAtOffset,
  interpolateScroll,
  measureEditorLineOffsets,
  type ScrollAnchor,
} from '../../helpers/scroll-sync';

type Options = {
  enabled: boolean;
  value: string;
};

/**
 * Syncs scroll positions between the markdown textarea and rendered preview
 * using source-line anchors (#1) plus active-line cursor follow (#3).
 */
export const useSplitScrollSync = ({enabled, value}: Options) => {
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const anchorsRef = useRef<ScrollAnchor[]>([{editorY: 0, previewY: 0}]);
  const syncingFromRef = useRef<'editor' | 'preview' | null>(null);
  const syncRafRef = useRef<number | null>(null);

  const scheduleClearSync = useCallback(() => {
    if (syncRafRef.current !== null) {
      window.cancelAnimationFrame(syncRafRef.current);
    }

    syncRafRef.current = window.requestAnimationFrame(() => {
      syncingFromRef.current = null;
      syncRafRef.current = null;
    });
  }, []);

  const refreshAnchors = useCallback(() => {
    const editor = editorRef.current;
    const preview = previewRef.current;
    if (!enabled || !editor || !preview) {
      return;
    }

    const blocks = preview.querySelectorAll<HTMLElement>('[data-source-line]');
    const lines: number[] = [];

    for (const block of blocks) {
      const line = Number(block.dataset.sourceLine);
      if (Number.isFinite(line) && line > 0) {
        lines.push(line);
      }
    }

    const editorOffsets = measureEditorLineOffsets(editor, lines);
    const previewTop = preview.getBoundingClientRect().top;
    const rawAnchors: ScrollAnchor[] = [];

    for (const block of blocks) {
      const line = Number(block.dataset.sourceLine);
      const editorY = editorOffsets.get(line);
      if (editorY === undefined) {
        continue;
      }

      const previewY =
        block.getBoundingClientRect().top - previewTop + preview.scrollTop;
      rawAnchors.push({editorY, previewY});
    }

    anchorsRef.current = buildScrollAnchors(
      rawAnchors,
      editor.scrollHeight - editor.clientHeight,
      preview.scrollHeight - preview.clientHeight
    );
  }, [enabled]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    refreshAnchors();

    const editor = editorRef.current;
    const preview = previewRef.current;
    if (typeof ResizeObserver === 'undefined' || !editor || !preview) {
      return;
    }

    const observer = new ResizeObserver(refreshAnchors);
    observer.observe(editor);
    observer.observe(preview);

    return () => observer.disconnect();
  }, [enabled, refreshAnchors, value]);

  useEffect(() => {
    return () => {
      if (syncRafRef.current !== null) {
        window.cancelAnimationFrame(syncRafRef.current);
      }
    };
  }, []);

  const onEditorScroll = useCallback(() => {
    const editor = editorRef.current;
    const preview = previewRef.current;
    if (
      !enabled ||
      !editor ||
      !preview ||
      syncingFromRef.current === 'preview'
    ) {
      return;
    }

    syncingFromRef.current = 'editor';
    preview.scrollTop = interpolateScroll(
      editor.scrollTop,
      anchorsRef.current,
      'editor-to-preview'
    );
    scheduleClearSync();
  }, [enabled, scheduleClearSync]);

  const onPreviewScroll = useCallback(() => {
    const editor = editorRef.current;
    const preview = previewRef.current;
    if (
      !enabled ||
      !editor ||
      !preview ||
      syncingFromRef.current === 'editor'
    ) {
      return;
    }

    syncingFromRef.current = 'preview';
    editor.scrollTop = interpolateScroll(
      preview.scrollTop,
      anchorsRef.current,
      'preview-to-editor'
    );
    scheduleClearSync();
  }, [enabled, scheduleClearSync]);

  const onCursorChange = useCallback(() => {
    const editor = editorRef.current;
    const preview = previewRef.current;
    if (!enabled || !editor || !preview) {
      return;
    }

    const caretLine = getLineNumberAtOffset(
      editor.value,
      editor.selectionStart ?? 0
    );
    const blocks = preview.querySelectorAll<HTMLElement>('[data-source-line]');
    let targetBlock: HTMLElement | null = null;
    let bestLine = 0;

    for (const block of blocks) {
      const line = Number(block.dataset.sourceLine);
      if (Number.isFinite(line) && line <= caretLine && line >= bestLine) {
        bestLine = line;
        targetBlock = block;
      }
    }

    if (!targetBlock) {
      return;
    }

    const previewTop = preview.getBoundingClientRect().top;
    const blockRect = targetBlock.getBoundingClientRect();
    const blockTop = blockRect.top - previewTop + preview.scrollTop;
    const blockBottom = blockTop + blockRect.height;
    const viewTop = preview.scrollTop;
    const viewBottom = viewTop + preview.clientHeight;

    if (blockTop < viewTop || blockBottom > viewBottom) {
      syncingFromRef.current = 'editor';
      preview.scrollTop = Math.max(0, blockTop - preview.clientHeight / 3);
      scheduleClearSync();
    }
  }, [enabled, scheduleClearSync]);

  return {
    editorRef,
    onCursorChange,
    onEditorScroll,
    onPreviewScroll,
    previewRef,
  };
};
