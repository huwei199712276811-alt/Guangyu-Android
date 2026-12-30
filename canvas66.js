const aiCanvas66=(()=>{
                                                                

const WEB_PREVIEW_DISPLAY_MODE_EVENT = 'ai-canvas:web-preview-display-mode';

const setWebPreviewDisplayMode = (mode                       ) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(WEB_PREVIEW_DISPLAY_MODE_EVENT, {
    detail: { mode },
  }));
};

                                                                        

                                        
                           
                  
               
                                                                          
                      
                
                
                
                    
                     
                   
                        
                     
                    
                                                                                                 
 

                                                                                          
                 
              
 

const WEB_CONTENT_DRAG_MIME = 'application/x-ai-canvas-content';
const LEGACY_WEB_IMAGE_DRAG_MIME = 'application/x-ai-canvas-image';

const GLOBAL_KEY = '__aiCanvasPendingWebContentDrag';
const LEGACY_GLOBAL_KEY = '__aiCanvasPendingWebImageDrag';
const MAX_TEXT_LENGTH = 256 * 1024;
const MAX_URL_LENGTH = 16 * 1024;
const MAX_DATA_IMAGE_LENGTH = 8 * 1024 * 1024;
let clearTimer                = null;
const handledDragIds = new Map                ();

const cleanText = (value         , maxLength = MAX_TEXT_LENGTH) =>
  String(value || '').replace(/\u0000/g, '').trim().slice(0, maxLength);

const normalizeUrl = (value         ) => {
  const url = String(value || '').replace(/\u0000/g, '').trim();
  if (!url) return '';
  if (/^data:image\//i.test(url)) return url.length <= MAX_DATA_IMAGE_LENGTH ? url : '';
  if (url.length > MAX_URL_LENGTH || /\s/.test(url)) return '';
  if (/^\/api\//i.test(url)) return url;
  if (/^(?:https?:|blob:)/i.test(url)) {
    try {
      const parsed = new URL(url);
      return /^(?:https?:|blob:)$/i.test(parsed.protocol) ? parsed.href : '';
    } catch {
      return '';
    }
  }
  return '';
};

const likelyImageUrl = (url        ) => {
  const lower = url.toLowerCase();
  return /^data:image\//.test(lower)
    || /^blob:/.test(lower)
    || /\.(avif|bmp|gif|heic|heif|ico|jpe?g|png|svg|tiff?|webp)(?:[?#]|$)/i.test(url)
    || /^https?:\/\/(?:i\.)?pinimg\.com\//i.test(lower);
};

const DOCUMENT_EXTENSIONS = [
  '.pdf', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx',
  '.odt', '.ods', '.odp', '.rtf', '.epub', '.pages', '.numbers', '.key',
];

const likelyDocumentUrl = (url        ) => {
  const path = url.split(/[?#]/, 1)[0].toLowerCase();
  return DOCUMENT_EXTENSIONS.some((extension) => path.endsWith(extension));
};

const likelyDocumentMime = (mimeType        ) =>
  /(?:pdf|msword|officedocument|opendocument|rtf|epub|apple\.pages|apple\.numbers|apple\.keynote)/i.test(mimeType);

const likelyImageMime = (mimeType        ) => /^image\//i.test(mimeType);

const nameFromUrl = (url        , fallback        ) => {
  if (/^(?:data:|blob:|\/api\/)/i.test(url)) return fallback;
  try {
    const parsed = new URL(url);
    const pathName = decodeURIComponent(parsed.pathname.split('/').filter(Boolean).pop() || '');
    return cleanText(pathName || parsed.hostname || fallback, 240) || fallback;
  } catch {
    return fallback;
  }
};

const classifyUrl = (url        , mimeType = '')                     => {
  if (likelyDocumentMime(mimeType) || likelyDocumentUrl(url)) return 'document';
  if (likelyImageMime(mimeType) || likelyImageUrl(url)) return 'image';
  return 'link';
};

const normalizePayload = (value     , fallbackKind                     )                               => {
  if (!value || typeof value !== 'object') return null;
  const rawUrl = normalizeUrl(value.url || value.imageUrl || value.href);
  const previewUrl = normalizeUrl(value.previewUrl || value.thumbnailUrl || value.currentSrc);
  const rawText = cleanText(value.text || value.selectionText || value.content);
  const declaredType = cleanText(value.mimeType || value.contentType || value.fileType || value.type, 240);
  const mimeType = /^[\w.+-]+\/[\w.+-]+(?:\s*;.*)?$/i.test(declaredType) ? declaredType : '';
  const requestedKind = cleanText(value.kind, 24)                      ;
  const kind = (['image', 'text', 'link', 'document']         ).includes(requestedKind)
    ? requestedKind
    : fallbackKind || (rawUrl ? classifyUrl(rawUrl, mimeType) : 'text');

  if (kind === 'image' && !rawUrl) return null;
  if (kind === 'text' && !rawText) return null;
  if ((kind === 'link' || kind === 'document') && !rawUrl && !rawText) return null;

  const fallbackName = kind === 'image'
    ? '网页图片'
    : kind === 'document'
      ? '网页文档'
      : kind === 'link'
        ? '网页链接'
        : '网页文字';
  return {
    kind,
    dragId: cleanText(value.dragId, 160) || undefined,
    url: rawUrl || undefined,
    previewUrl: previewUrl || undefined,
    text: rawText || undefined,
    html: cleanText(value.html) || undefined,
    name: cleanText(value.name || value.title, 240) || (rawUrl ? nameFromUrl(rawUrl, fallbackName) : fallbackName),
    mimeType: mimeType || undefined,
    sourceUrl: normalizeUrl(value.sourceUrl || value.pageUrl) || undefined,
    referer: normalizeUrl(value.referer || value.pageUrl || value.sourceUrl) || undefined,
    sourceNodeId: cleanText(value.sourceNodeId || value.nodeId, 240) || undefined,
    startedAt: Number(value.startedAt) || undefined,
    endingAt: Number(value.endingAt) || undefined,
    transferSource: value.transferSource,
  };
};

function normalizeWebContentDragPayload(value         , fallbackKind                     ) {
  return normalizePayload(value, fallbackKind);
}

const safeTransferText = (transfer              , type        ) => {
  try { return transfer.getData(type) || ''; }
  catch { return ''; }
};

const bestSrcsetCandidate = (srcset        ) => {
  const candidates = srcset.split(',').map((part) => {
    const [url, descriptor = '0'] = part.trim().split(/\s+/);
    return { url, score: Number.parseFloat(descriptor) || 0 };
  }).filter((item) => item.url);
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.url || '';
};

const payloadFromHtml = (html        )                               => {
  try {
    const document = new DOMParser().parseFromString(html, 'text/html');
    const image = document.querySelector('img');
    if (image) {
      const url = normalizeUrl(
        image.getAttribute('data-pin-media')
        || image.getAttribute('data-original')
        || image.getAttribute('data-full-src')
        || image.getAttribute('data-image-url')
        || image.getAttribute('data-iurl')
        || bestSrcsetCandidate(image.getAttribute('srcset') || '')
        || image.getAttribute('data-src')
        || image.getAttribute('src')
        || '',
      );
      if (url) return normalizePayload({
        kind: 'image',
        url,
        name: image.getAttribute('alt') || image.getAttribute('title') || '网页图片',
        html,
      });
    }

    const anchor = document.querySelector('a[href]');
    const anchorUrl = normalizeUrl(anchor?.getAttribute('href') || '');
    if (anchorUrl) return normalizePayload({
      kind: anchor?.hasAttribute('download') || likelyDocumentMime(anchor?.getAttribute('type') || '')
        ? 'document'
        : classifyUrl(anchorUrl),
      url: anchorUrl,
      name: anchor?.textContent || anchor?.getAttribute('title'),
      mimeType: anchor?.getAttribute('type'),
      html,
    });

    const text = cleanText(document.body?.innerText || document.body?.textContent || '');
    return text ? normalizePayload({ kind: 'text', text, html }) : null;
  } catch {
    return null;
  }
};

const payloadFromDownloadUrl = (value        )                               => {
  const match = value.match(/^([^:]+):([^:]*):([\s\S]+)$/);
  if (!match) return null;
  const [, mimeType, name, rawUrl] = match;
  const url = normalizeUrl(rawUrl);
  if (!url) return null;
  return normalizePayload({ kind: classifyUrl(url, mimeType), url, mimeType, name });
};

function setPendingWebContentDrag(payload                       ) {
  if (typeof window === 'undefined') return false;
  const normalized = normalizePayload(payload);
  if (!normalized) return false;
  if (clearTimer !== null) window.clearTimeout(clearTimer);
  clearTimer = null;
  const pending = { ...normalized, startedAt: Date.now(), endingAt: undefined, transferSource: 'pending' }                                ;
  (window       )[GLOBAL_KEY] = pending;
  // Keep the old global populated for older preview frames that only understand images.
  if (pending.kind === 'image') (window       )[LEGACY_GLOBAL_KEY] = pending;
  else delete (window       )[LEGACY_GLOBAL_KEY];
  return true;
}

function schedulePendingWebContentDragClear(delayMs = 2500) {
  if (typeof window === 'undefined') return;
  if (clearTimer !== null) window.clearTimeout(clearTimer);
  const pending = (window       )[GLOBAL_KEY]                                     ;
  if (pending) pending.endingAt = Date.now();
  const legacyPending = (window       )[LEGACY_GLOBAL_KEY]                                     ;
  if (legacyPending) legacyPending.endingAt = pending?.endingAt || Date.now();
  clearTimer = window.setTimeout(() => {
    delete (window       )[GLOBAL_KEY];
    delete (window       )[LEGACY_GLOBAL_KEY];
    clearTimer = null;
  }, delayMs);
}

function clearPendingWebContentDrag() {
  if (typeof window === 'undefined') return;
  if (clearTimer !== null) window.clearTimeout(clearTimer);
  clearTimer = null;
  delete (window       )[GLOBAL_KEY];
  delete (window       )[LEGACY_GLOBAL_KEY];
}

function getPendingWebContentDrag() {
  if (typeof window === 'undefined') return null;
  const pending = ((window       )[GLOBAL_KEY] || (window       )[LEGACY_GLOBAL_KEY])                                     ;
  if (!pending || Date.now() - Number(pending.startedAt || 0) > 12_000) return null;
  const normalized = normalizePayload(pending, pending.kind || 'image');
  return normalized ? { ...normalized, transferSource: 'pending'          } : null;
}

function readWebContentDrop(transfer              )                               {
  // Explicit drop data must win over a possibly stale cross-WebView pending payload.
  const custom = safeTransferText(transfer, WEB_CONTENT_DRAG_MIME);
  if (custom) {
    try {
      const payload = normalizePayload(JSON.parse(custom));
      if (payload) return { ...payload, transferSource: 'custom' };
    } catch { /* Ignore malformed external drag metadata. */ }
  }

  const legacyImage = safeTransferText(transfer, LEGACY_WEB_IMAGE_DRAG_MIME);
  if (legacyImage) {
    try {
      const payload = normalizePayload(JSON.parse(legacyImage), 'image');
      if (payload) return { ...payload, transferSource: 'legacy-image' };
    } catch { /* Ignore malformed legacy metadata. */ }
  }

  const plainTransferText = cleanText(safeTransferText(transfer, 'text/plain') || safeTransferText(transfer, 'url'));
  const html = safeTransferText(transfer, 'text/html');
  if (html) {
    // A selected range can legitimately contain inline images. Chromium also
    // supplies its plain text, which is the user's intended dragged content.
    if (plainTransferText && !normalizeUrl(plainTransferText)) {
      const selected = normalizePayload({ kind: 'text', text: plainTransferText, html });
      if (selected) return { ...selected, transferSource: 'html' };
    }
    const payload = payloadFromHtml(html);
    if (payload) return { ...payload, transferSource: 'html' };
  }

  const download = payloadFromDownloadUrl(safeTransferText(transfer, 'DownloadURL'));
  if (download) return { ...download, transferSource: 'download' };

  const uriCandidates = safeTransferText(transfer, 'text/uri-list')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
  for (const candidate of uriCandidates) {
    const url = normalizeUrl(candidate);
    if (url) {
      const payload = normalizePayload({ kind: classifyUrl(url), url });
      if (payload) return { ...payload, transferSource: 'uri' };
    }
  }

  const plainText = plainTransferText;
  if (plainText) {
    const url = normalizeUrl(plainText);
    if (url) {
      const payload = normalizePayload({ kind: classifyUrl(url), url });
      return payload ? { ...payload, transferSource: 'plain' } : null;
    }
    const payload = normalizePayload({ kind: 'text', text: plainText });
    return payload ? { ...payload, transferSource: 'plain' } : null;
  }

  return getPendingWebContentDrag();
}

function claimWebContentDrop(payload                                       ) {
  const dragId = cleanText(payload.dragId, 160);
  if (!dragId) return true;
  const now = Date.now();
  for (const [id, handledAt] of handledDragIds) {
    if (now - handledAt > 30_000) handledDragIds.delete(id);
  }
  if (handledDragIds.has(dragId)) return false;
  handledDragIds.set(dragId, now);
  return true;
}

function shouldPreferWebContentDrop(
  payload                                                                                                    ,
  fileCount        ,
) {
  if (!payload) return false;
  if (fileCount <= 0) return true;
  // A blob URL belongs to the source renderer's object-URL registry and is
  // normally unreadable after crossing from an embedded WebView into the
  // canvas WebView. Chromium's accompanying File is the durable fallback.
  if (/^blob:/i.test(payload.url || '')) return false;
  if (payload.transferSource === 'pending') {
    const age = Date.now() - Number(payload.startedAt || 0);
    return !payload.endingAt && age >= 0 && age <= 6_000;
  }
  return Boolean(payload.dragId || payload.url);
}

function canUseWebImageFileFallback(
  payload                                                                                                  ,
  fileCount        ,
) {
  if (!payload || payload.kind !== 'image' || fileCount <= 0 || !/^blob:/i.test(payload.url || '')) {
    return false;
  }
  if (payload.transferSource !== 'pending') return true;
  const age = Date.now() - Number(payload.startedAt || 0);
  return !payload.endingAt && age >= 0 && age <= 6_000;
}

// Backward-compatible image-only API used by SourceImageNode and older preview frames.
function setPendingWebImageDrag(payload                     ) {
  return setPendingWebContentDrag({ ...payload, kind: 'image' });
}

const schedulePendingWebImageDragClear = schedulePendingWebContentDragClear;
const clearPendingWebImageDrag = clearPendingWebContentDrag;

function getPendingWebImageDrag()                             {
  const payload = getPendingWebContentDrag();
  return payload?.kind === 'image' && payload.url ? { ...payload, kind: 'image', url: payload.url } : null;
}

function readWebImageDrop(transfer              )                             {
  const payload = readWebContentDrop(transfer);
  return payload?.kind === 'image' && payload.url ? { ...payload, kind: 'image', url: payload.url } : null;
}

function canvasWebImageUrl(payload                     ) {
  const url = normalizeUrl(payload.url);
  if (!/^https?:\/\//i.test(url)) return url;
  const params = new URLSearchParams({ url });
  const referer = normalizeUrl(payload.referer || payload.sourceUrl || '');
  if (/^https?:\/\//i.test(referer)) params.set('referer', referer);
  return `/api/inspiration/proxy-image?${params.toString()}`;
}

return {normalizeWebContentDragPayload,claimWebContentDrop,setWebPreviewDisplayMode};})();
