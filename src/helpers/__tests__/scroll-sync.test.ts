import {
  buildScrollAnchors,
  getLineNumberAtOffset,
  interpolateScroll,
} from '../scroll-sync';

describe('getLineNumberAtOffset', () => {
  it('counts 1-based line numbers up to the offset', () => {
    const text = 'first\nsecond\nthird';

    expect(getLineNumberAtOffset(text, 0)).toBe(1);
    expect(getLineNumberAtOffset(text, 5)).toBe(1);
    expect(getLineNumberAtOffset(text, 6)).toBe(2);
    expect(getLineNumberAtOffset(text, 13)).toBe(3);
  });
});

describe('buildScrollAnchors', () => {
  it('pins start and end and filters out non-monotonic or out-of-range anchors', () => {
    const anchors = buildScrollAnchors(
      [
        {editorY: 0, previewY: 20},
        {editorY: 200, previewY: 450},
        {editorY: 180, previewY: 500}, // out of order in editorY
        {editorY: 500, previewY: 400}, // out of order in previewY
        {editorY: 600, previewY: 1100},
        {editorY: 900, previewY: 1600}, // beyond editorMaxScroll
      ],
      800,
      1400
    );

    expect(anchors).toEqual([
      {editorY: 0, previewY: 0},
      {editorY: 200, previewY: 450},
      {editorY: 600, previewY: 1100},
      {editorY: 800, previewY: 1400},
    ]);
  });

  it('returns only origin when either pane cannot scroll', () => {
    expect(buildScrollAnchors([{editorY: 50, previewY: 100}], 0, 500)).toEqual([
      {editorY: 0, previewY: 0},
    ]);
  });
});

describe('interpolateScroll', () => {
  const anchors = [
    {editorY: 0, previewY: 0},
    {editorY: 200, previewY: 600},
    {editorY: 600, previewY: 1000},
  ];

  it('interpolates editor scroll positions to preview positions', () => {
    expect(interpolateScroll(0, anchors, 'editor-to-preview')).toBe(0);
    expect(interpolateScroll(100, anchors, 'editor-to-preview')).toBe(300);
    expect(interpolateScroll(200, anchors, 'editor-to-preview')).toBe(600);
    expect(interpolateScroll(400, anchors, 'editor-to-preview')).toBe(800);
    expect(interpolateScroll(600, anchors, 'editor-to-preview')).toBe(1000);
  });

  it('interpolates preview scroll positions back to editor positions', () => {
    expect(interpolateScroll(300, anchors, 'preview-to-editor')).toBe(100);
    expect(interpolateScroll(800, anchors, 'preview-to-editor')).toBe(400);
  });

  it('clamps values outside the anchor range', () => {
    expect(interpolateScroll(-50, anchors, 'editor-to-preview')).toBe(0);
    expect(interpolateScroll(999, anchors, 'editor-to-preview')).toBe(1000);
  });
});
