export type WebPreviewDisplayMode = 'controls' | 'content-only';

export const WEB_PREVIEW_DISPLAY_MODE_EVENT = 'ai-canvas:web-preview-display-mode';

export const setWebPreviewDisplayMode = (mode: WebPreviewDisplayMode) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(WEB_PREVIEW_DISPLAY_MODE_EVENT, {
    detail: { mode },
  }));
};
