(() => {
  'use strict';
  const c = window.FeedbackPressConfig;
  if (!c || document.getElementById('feedbackpress-root')) return;
  const attachmentAccept = '.jpg,.jpeg,.jfif,.png,.webp,.gif,.svg,.heic,.heif,.avif,.tif,.tiff,.bmp,.dib,.pdf,.xlsx,.csv,.tsv,.ods,.xls,.docx,.pptx';
  const supportedAttachment = file => /\.(jpe?g|jfif|png|webp|gif|svg|heic|heif|avif|tiff?|bmp|dib|pdf|xlsx|csv|tsv|ods|xls|docx|pptx)$/i.test(file.name);
  const safeImageMimes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/bmp']);
  const imagePreview = file => safeImageMimes.has(file.preview_mime || file.mime);
  function attachmentError(file) {
    if (!file.size) return file.name + ' is empty.';
    if (file.size > (c.maxBytes || 15 * 1024 * 1024)) return file.name + ' exceeds 15 MiB.';
    if (!supportedAttachment(file)) return 'Attach images, PDF, XLSX, CSV, TSV, ODS, XLS, DOCX or PPTX. Macro-enabled and encrypted documents are not supported.';
    return '';
  }
  const host = document.createElement('div'); host.id = 'feedbackpress-root'; host.style.visibility = 'hidden';
  host.setAttribute('data-lenis-prevent', '');
  // Keep native scrolling inside review UI instead of handing gestures to page smooth-scroll handlers.
  for (const type of ['wheel', 'touchmove']) host.addEventListener(type, event => event.stopPropagation(), { passive: true });
  host.setAttribute('data-html2canvas-ignore', 'true'); document.body.append(host);
  const root = host.attachShadow({ mode: 'open' });
  const appearanceMedia = matchMedia('(prefers-color-scheme: dark)');
  let appearance = 'system';
  try { const saved = localStorage.getItem('feedbackpress-appearance'); if (['system','light','dark'].includes(saved)) appearance = saved; } catch (_) {}
  function applyAppearance() {
    host.dataset.appearance = appearance === 'system' ? (appearanceMedia.matches ? 'dark' : 'light') : appearance;
    if (stylesReady) updatePlacementCursor();
  }
  host.dataset.appearance = appearance === 'system' ? (appearanceMedia.matches ? 'dark' : 'light') : appearance;
  appearanceMedia.addEventListener('change', () => { if (appearance === 'system') { applyAppearance(); updateAppearanceControl(); } });
  addEventListener('storage', event => { if (event.key === 'feedbackpress-appearance') { appearance = ['light','dark'].includes(event.newValue) ? event.newValue : 'system'; applyAppearance(); updateAppearanceControl(); } });

  let stylesReady = false;
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = c.css; root.append(css);
  css.addEventListener('load', () => { stylesReady = true; updatePlacementCursor(); if (open) render(); restoreThreadScroll(); positionDraft(); host.style.visibility = ''; c.finishBoot?.(true); });
  css.addEventListener('error', () => { host.remove(); fitPage(null); c.finishBoot?.(); });
  const el = (tag, attrs = {}, ...children) => {
    const node = document.createElement(tag);
    if (tag === 'button' && attrs.type === 'submit') attrs = { 'aria-keyshortcuts': 'Meta+Enter Control+Enter', ...attrs, 'data-fp-submit': true };
    if (busy && ['button', 'input', 'textarea', 'select'].includes(tag) && !attrs.disabled) attrs = { ...attrs, disabled: true, 'data-fp-busy-disabled': true };
    for (const [k, v] of Object.entries(attrs)) {
      if (k.startsWith('on')) node.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'class') node.className = v;
      else if (k === 'title' && ['button', 'a', 'time'].includes(tag)) node.dataset.tooltip = v;
      else if (v !== false && v != null) node.setAttribute(k, v === true ? '' : v);
    }
    node.append(...children.filter(x => x != null)); return node;
  };
  const button = (text, fn, attrs = {}) => el('button', { type: 'button', onclick: fn, ...(attrs.class?.includes('fp-icon-button') && attrs['aria-label'] ? { title: attrs['aria-label'] } : {}), ...attrs }, ...(Array.isArray(text) ? text : [text]));
  function icon(kind) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const [key, value] of Object.entries({ viewBox: '0 0 24 24', width: '18', height: '18', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.7', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false' })) svg.setAttribute(key, value);
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', kind === 'text' ? 'M7 4h10M7 20h10M12 4v16M4 8v8M2 8h4M2 16h4' : kind === 'close' ? 'M6 6l12 12M18 6L6 18' : kind === 'plus' ? 'M12 5v14M5 12h14' : kind === 'search' ? 'M21 21l-5-5M18 10a8 8 0 11-16 0 8 8 0 0116 0' : kind === 'check' ? 'M5 12.5l4.5 4.5L19 7' : kind === 'todo' ? 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M10 3h4a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM9 11h6M9 15h6' : kind === 'needs_info' ? 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6ZM9 3v15M15 6v15' : kind === 'doing' ? 'M8.5 5.5v13L19 12 8.5 5.5Z' : kind === 'reply' ? 'M21 11.5a8.4 8.4 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.4 8.4 0 01-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.4 8.4 0 013.8-.9h.5a8.5 8.5 0 018 8v.5z' : kind === 'document' ? 'M14 2H5v20h14V7zM14 2v5h5M8 12h8M8 16h6' : kind === 'image' ? 'M3 3h18v18H3zM3 17l6-6 4 4 3-3 5 5M8 7h.01' : kind === 'review' ? 'M2.5 12S6 6 12 6s9.5 6 9.5 6S18 18 12 18s-9.5-6-9.5-6ZM14.75 12a2.75 2.75 0 1 1-5.5 0 2.75 2.75 0 0 1 5.5 0Z' : kind === 'previous' ? 'M15 6l-6 6 6 6' : kind === 'next' ? 'M9 6l6 6-6 6' : kind === 'chevron' ? 'M6 9l6 6 6-6' : 'M21 11.5l-8.5 8.5a6 6 0 01-8.5-8.5l9-9a4 4 0 015.7 5.7l-9 9a2 2 0 01-2.8-2.8l8.5-8.5');
    if (kind === 'pause') path.setAttribute('d','M8 5v14M16 5v14');
    if (kind === 'lock') path.setAttribute('d', 'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3');
    if (kind === 'agent') path.setAttribute('d', 'M12 3v3M10 3h4M6 7h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2ZM8 12h.01M16 12h.01M9 16h6M1 11v5M23 11v5');
    if (kind === 'globe') path.setAttribute('d', 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3a18 18 0 0 1 0 18 18 18 0 0 1 0-18Z');
    if (kind === 'share') path.setAttribute('d', 'M15 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8.6 10.5l3.8-4M8.6 13.5l6.8 4');
    if (kind === 'send') path.setAttribute('d', 'm21 3-7 18-4-7-7-4 18-7ZM10 14 21 3');
    if (kind === 'link') path.setAttribute('d', 'M10 13a5 5 0 0 0 7 .4l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7-.4l-3 3a5 5 0 0 0 7 7l1.7-1.7');
    if (kind === 'copy') path.setAttribute('d', 'M8 8h12v13H8zM16 8V3H3v13h5');
    if (kind === 'download') path.setAttribute('d', 'M12 3v12M7 10l5 5 5-5M5 17v4h14v-4');
    if (kind === 'more') { path.setAttribute('d', 'M5 12h.01M12 12h.01M19 12h.01'); svg.setAttribute('stroke-width', '3'); }
    if (kind === 'issues') path.setAttribute('d', 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01');
    if (kind === 'sort') path.setAttribute('d', 'M8 4v16M5 7l3-3 3 3M16 20V4M13 17l3 3 3-3');
    if (kind === 'marker-pin') path.setAttribute('d', 'm16 3 5 5-3 1-4 5-1 4-7-7 4-1 5-4 1-3ZM9 15l-6 6');
    if (kind === 'marker-dot') { path.setAttribute('d', 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z'); path.setAttribute('fill', 'currentColor'); }
    if (kind === 'sidebar-left') path.setAttribute('d', 'M3 4h18v16H3zM9 4v16M16 9l-3 3 3 3');
    if (kind === 'sidebar-right') path.setAttribute('d', 'M3 4h18v16H3zM15 4v16M8 9l3 3-3 3');
    if (kind === 'overlay') path.setAttribute('d', 'M3 4h14v16H3zM12 8h9v12h-9z');
    if (kind === 'dock') path.setAttribute('d', 'M3 4h18v16H3zM15 4v16M6 8h6M6 12h6');
    if (kind === 'resize') path.setAttribute('d', 'M8 20 20 8M14 20l6-6');
    if (kind === 'room') path.setAttribute('d', 'M3 4h10v16H3zM17 4h4v16h-4z');
    if (kind === 'history') path.setAttribute('d', 'M3 11a9 9 0 119 10M3 4v7h7M12 7v5l3 2');
    if (kind === 'sun') path.setAttribute('d', 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5');
    if (kind === 'moon') path.setAttribute('d', 'M20 14a8 8 0 0 1-10-10A8.5 8.5 0 1 0 20 14Z');
    if (kind === 'system-sun' || kind === 'system-moon') {
      path.setAttribute('d', 'M3 3h18v15H3zM8 21h8M12 18v3' + (kind === 'system-sun'
        ? 'M14 10.5a2 2 0 1 0-4 0 2 2 0 0 0 4 0ZM12 6v1M12 14v1M7.5 10.5h1M15.5 10.5h1M8.8 7.3l.7.7M14.5 13l.7.7M8.8 13.7l.7-.7M14.5 8l.7-.7'
        : 'M15.5 11.5a4 4 0 0 1-5-5 4 4 0 1 0 5 5Z'));
    }
    if (kind === 'logout') path.setAttribute('d', 'M10 4H4v16h6M14 8l4 4-4 4M8 12h12');
    if (['todo', 'needs_info', 'doing', 'review', 'check'].includes(kind)) { svg.classList.add('fp-status-icon'); svg.setAttribute('stroke-width', '1.9'); }
    svg.append(path); return svg;
  }
  // Pushpin by randoogle, CC0: https://openclipart.org/detail/16491/pushpin
  const pinArtworkTemplate = document.createElement('template');
  pinArtworkTemplate.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 110.65 84.3" class="pin-art" aria-hidden="true" focusable="false" preserveAspectRatio="none"><defs id="defs3255"><linearGradient id="linearGradient3228"><stop id="stop3230" style="stop-color:#ffffff" offset="0" /><stop id="stop3232" style="stop-color:#ffffff;stop-opacity:0" offset="1" /></linearGradient><filter id="filter3372" height="1.4266" width="1.3288" y="-.21328" x="-.16440"><feGaussianBlur id="feGaussianBlur3374" stdDeviation="1.2413119" /></filter><linearGradient id="linearGradient3252"><stop id="stop3254" style="stop-color:#000000;stop-opacity:.99107" offset="0" /><stop id="stop3926" style="stop-color:#000000;stop-opacity:.61607" offset=".51389" /><stop id="stop3260" style="stop-color:#8d8d8d;stop-opacity:0" offset="1" /></linearGradient><filter id="filter4036"><feGaussianBlur id="feGaussianBlur4038" stdDeviation="0.52661716" /></filter><radialGradient id="radialGradient4051" xlink:href="#linearGradient3252" gradientUnits="userSpaceOnUse" cy="12.798" cx="278.53" gradientTransform="matrix(1.6668 .25023 -.43535 1.4424 -180.07 -76.258)" r="7.3868" /><radialGradient id="radialGradient4053" gradientUnits="userSpaceOnUse" cy="4.6951" cx="305.98" r="8.9206"><stop id="stop3386" style="stop-color:var(--status-ink)" offset="0" /><stop id="stop3388" style="stop-color:color-mix(in srgb, var(--status-ink) 70%, black)" offset="1" /></radialGradient><radialGradient id="radialGradient4057" gradientUnits="userSpaceOnUse" cy="4.6951" cx="302.83" r="8.9206"><stop id="stop3214" style="stop-color:color-mix(in srgb, var(--status-ink) 50%, black)" offset="0" /><stop id="stop3828" style="stop-color:color-mix(in srgb, var(--status-ink) 52%, black);stop-opacity:.49804" offset=".66667" /><stop id="stop3210" style="stop-color:#000000;stop-opacity:0" offset="1" /></radialGradient><radialGradient id="radialGradient4059" xlink:href="#linearGradient3228" gradientUnits="userSpaceOnUse" cy="228.65" cx="537.75" gradientTransform="matrix(-.78797 .51073 -2.0452 -3.1554 1235.7 709.11)" r=".74646" /><radialGradient id="radialGradient4061" gradientUnits="userSpaceOnUse" cy="4.6951" cx="302.83" r="8.9206"><stop id="stop3218" style="stop-color:color-mix(in srgb, var(--status-ink) 96%, white)" offset="0" /><stop id="stop3242" style="stop-color:var(--status-ink)" offset=".48052" /><stop id="stop3224" style="stop-color:color-mix(in srgb, var(--status-ink) 95%, black)" offset=".73611" /><stop id="stop3236" style="stop-color:color-mix(in srgb, var(--status-ink) 78%, black)" offset="1" /></radialGradient><radialGradient id="radialGradient4063" xlink:href="#linearGradient3228" gradientUnits="userSpaceOnUse" cy="228.65" cx="537.75" gradientTransform="matrix(1.6289 -1.2473 4.9949 6.5229 -1652.8 -572.9)" r=".74646" /></defs><g id="layer1" transform="translate(-352.53 -462.42)"><g id="g3244" transform="translate(27.292 274.08)"><g id="g4040" transform="matrix(2.8354 0 0 2.8354 -582.54 -496.94)"><path id="path3250" style="opacity:.74519;filter:url(#filter4036);fill:url(#radialGradient4051)" d="m286.18 14.557a7.3868 8.4658 0 1 1 -14.78 0 7.3868 8.4658 0 1 1 14.78 0z" transform="matrix(.74572 1.2436 -1.4018 .67799 145.75 -95.966)" data-pin-part="shadow" /><g id="g3934" transform="translate(-8.0347 -1.7217)" data-pin-part="body"><path id="path3202" style="fill:url(#radialGradient4053)" d="m311.75 4.6951a8.9206 8.9206 0 1 1 -17.84 0 8.9206 8.9206 0 1 1 17.84 0z" transform="matrix(1.2137 0 0 1.2137 -14.363 252.22)" /><path id="path3474" style="opacity:.41827;filter:url(#filter3372);fill:url(#radialGradient4051)" d="m286.18 14.557a7.3868 8.4658 0 1 1 -14.78 0 7.3868 8.4658 0 1 1 14.78 0z" transform="matrix(.43828 .73087 -.82390 .39847 239.3 48.621)" data-pin-part="contact-shadow" /><path id="path3468" style="fill:url(#radialGradient4057)" d="m311.75 4.6951a8.9206 8.9206 0 1 1 -17.84 0 8.9206 8.9206 0 1 1 17.84 0z" transform="matrix(.74879 0 0 .74879 127.83 252.2)" /><path id="path3478" style="fill-rule:evenodd;fill:url(#radialGradient4059)" d="m345.62 263.57c-1.25-1-1.59-1.56-1.4-2.71 0.54 1.48 1.34 2.62 1.4 2.71z" /></g><g id="g3930" transform="translate(-8.0347 -1.7217)" data-pin-part="head"><path id="path3204" style="fill:url(#radialGradient4061)" d="m311.75 4.6951a8.9206 8.9206 0 1 1 -17.84 0 8.9206 8.9206 0 1 1 17.84 0z" transform="matrix(.94140 0 0 .94140 73.738 247.39)" /><path id="path3226" style="fill-rule:evenodd;fill:url(#radialGradient4063)" d="m362.32 245.18c2.89 1.96 3.72 3.14 3.5 5.67-1.43-3.15-3.37-5.49-3.5-5.67z" /></g></g></g></g></svg>`;
  let pinArtworkSequence = 0;
  function pinArtwork() {
    const svg = pinArtworkTemplate.content.firstElementChild.cloneNode(true);
    const prefix = 'fp-pushpin-' + (++pinArtworkSequence) + '-';
    // Each marker owns its gradients so status colors cannot bleed between pins.
    for (const node of [svg, ...svg.querySelectorAll('*')]) for (const attr of [...node.attributes]) {
      const value = attr.name === 'id' ? prefix + attr.value : attr.localName === 'href' && attr.value.startsWith('#') ? '#' + prefix + attr.value.slice(1) : attr.value.replace(/url\(#([^)]+)\)/g, (_, id) => 'url(#' + prefix + id + ')');
      if (value !== attr.value) node.setAttributeNS(attr.namespaceURI, attr.name, value);
    }
    return svg;
  }
  const labels = { todo: 'To do', needs_info: 'Information needed', doing: 'Doing', review: 'Review', done: 'Done' };
  const statusKeys = { todo: '1', needs_info: '2', doing: '3', review: '4', done: '5' };
  const submitShortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ Enter' : 'Ctrl Enter';
  let name = c.userName || '', email = '', actorId = c.authorId || '', actorRequest = null;
  try { email = decodeURIComponent(document.cookie.split('; ').find(value => value.startsWith('feedbackpress_email='))?.slice('feedbackpress_email='.length) || ''); } catch (_) {}
  if (!name) {
    try {
      const saved = document.cookie.split('; ').find(value => value.startsWith('feedbackpress_name='));
      name = saved ? decodeURIComponent(saved.slice('feedbackpress_name='.length)) : localStorage.getItem('feedbackpress-name') || '';
    } catch (_) { /* Identity can still be entered when browser storage is disabled. */ }
  }
  if (!c.userName && c.verifiedReviewer) { name = c.verifiedReviewer.name; email = c.verifiedReviewer.email; actorId = c.verifiedReviewer.id || ''; }
  const sortLabels = { created_asc: 'Created: oldest first', created_desc: 'Created: newest first', updated_desc: 'Last edited: newest first', updated_asc: 'Last edited: oldest first', completed_desc: 'Completed: newest first', completed_asc: 'Completed: oldest first' };
  const issueDayFormat = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  let reviewAccess = {paused:false,account_owner:false,can_create:true};
  let syncTimer = null, syncBusy = false, syncAttempt = 0, syncCursor = c.cursor || 0;
  let syncReady = false;
  let issues = [], pageIssues = [], selected = null, sort = 'updated_desc', scope = 'all', grouping = 'none', scopePath = null, search = '', searchTimer, filter = ['todo', 'needs_info', 'review'], filterOpen = true, open = false, picking = false, busy = false, draft = null, screenshot = null, requestNumber = 0, issueRequest = 0, openingIssue = 0, uiSession = 0, pageLeaving = false, listPage = 1, total = 0;
  const viewKey = 'feedbackpress-view:' + c.home;
  const filterDisclosureKey = 'feedbackpress-status-drawer:' + c.home;
  try { filterOpen = localStorage.getItem(filterDisclosureKey) !== 'false'; } catch (_) {}
  const collapsedPages = new Set(), sharedPagePaths = new Set(), collapsedDates = new Set(), sharedDateKeys = new Set();
  let sidebarSide = 'right', pageLayout = 'room';
  let markerStyle = 'pins';
  const markerStyleKey = 'feedbackpress-marker-style:' + c.home;
  try { if (localStorage.getItem(markerStyleKey) === 'sticky') markerStyle = 'sticky'; } catch (_) {}
  let issueWindowPosition = null, issueWindowSize = null, issueWindowDocked = false, issueWindowDrag = null, dockHoldPoint = null;
  const dockPreferenceKey = 'feedbackpress-docked:' + c.home;
  try { issueWindowDocked = localStorage.getItem(dockPreferenceKey) === 'true'; } catch (_) {}
  function saveDockPreference() { try { localStorage.setItem(dockPreferenceKey, String(issueWindowDocked)); } catch (_) {} }
  let keepListOrder = false, localWriteVersion = 0, pinDrag = null, suppressedPin = null, listLoaded = false, listLoading = true, listError = '', listScroll = 0, listAnchor = null, hasListPosition = false, listNavigationPending = false, resumeOpen = false, deferredIssueRender = false, deferredListRender = false;
  const editDrafts = new Map();
  const replyDrafts = new Map();
  let imageDropJob = null, imageDropTarget = null, imageDropTimer = null;
  const mentionDrafts = new Map();
  let mentionData = null, mentionRead = null, mentionAt = 0, mentionActive = null, mentionPicker = null, mentionList = null;
  const replyFiles = new Map();
  const replyOperations = new Map();
  const threadScrolls = new Map();
  let threadEntryTarget = null;
  const commentTargetKey = 'feedbackpress-comment-target:' + c.home;
  let statusCounts = null, projectCounts = null;
  const countedStatuses = new Map();
  let draftOperation = null;
  let shortcutIssueId = null, lastPointer = null, steppingPage = false;
  const textPreviews = new Map();
  let textHighlightsDirty = true;
  let showTextChanges = true, textPicking = false;
  try { showTextChanges=localStorage.getItem('feedbackpress-text-preview')!=='off'; } catch (_) {}
  const privateNotes = new Map(), privateEditDrafts = new Map();
  const privateReplyCounts = new Map();
  let replyCountRequest = 0;
  const deletingIssues = new Set(), noteActionsInFlight = new Set(), pendingPrivacy = new Map();
  let notesRequest = 0;
  const privateReply = new Set();
  const attachmentCache = new Map();
  const rowPreviewQueue = new Set();
  let rowPreviewObserver = null, rowPreviewActive = 0;
  let previewIssueId = null, previewFileId = null, viewerRequest = 0, returnFocus = null;
  let locating = null;
  const nativeScrollTo = Element.prototype.scrollTo;
  let viewPreferences = {};
  try { viewPreferences = JSON.parse(localStorage.getItem(viewKey) || '{}') || {}; } catch (_) {}
  try {
    const view = { ...JSON.parse(sessionStorage.getItem(viewKey) || '{}'), ...viewPreferences };
    if (Object.hasOwn(sortLabels, view.sort)) sort = view.sort;
    if (view.scope === 'current') scope = 'current';
    if (['page', 'none'].includes(view.grouping)) grouping = view.grouping;
    for (const path of (Array.isArray(view.collapsedPages) ? view.collapsedPages : []).slice(0, 200)) if (typeof path === 'string') { collapsedPages.add(path); sharedPagePaths.add(path); }
    for (const key of (Array.isArray(view.collapsedDates) ? view.collapsedDates : []).slice(0, 200)) if (typeof key === 'string' && /^(created|updated|completed)_at:(\d{4,}-\d{1,2}-\d{1,2}|unknown)$/.test(key)) { collapsedDates.add(key); sharedDateKeys.add(key); }
    scopePath = view.scopePath;
    if (typeof view.search === 'string') search = view.search;
    if (Array.isArray(view.filter)) filter = Object.keys(labels).filter(status => view.filter.includes(status));
    else if (view.filter === 'all') filter = Object.keys(labels);
    else if (Object.hasOwn(labels, view.filter)) filter = [view.filter];
    if (!view.filter && sort.startsWith('completed_')) filter = [...filter, 'done'];
    if (view.statusVersion !== 5 && Array.isArray(view.filter) && (view.filter.join(',') === 'todo,review' || view.filter.length === 4)) filter = Object.keys(labels).filter(status => status === 'needs_info' || view.filter.includes(status));
    listPage = Math.max(1, Number(view.page) || 1);
    hasListPosition = Number.isFinite(view.scrollTop) && view.scrollTop >= 0;
    listScroll = hasListPosition ? view.scrollTop : 0;
    if (hasListPosition && typeof view.scrollAnchor?.id === 'string' && Number.isFinite(view.scrollAnchor.offset)) listAnchor = view.scrollAnchor;
    resumeOpen = view.open === true;
    if (view.sidebarSide === 'left') sidebarSide = 'left';
    if (['room', 'overlay'].includes(view.pageLayout)) pageLayout = view.pageLayout;
  } catch (_) { /* Storage is optional. */ }
  function saveView() { if (listNavigationPending) return; try { sessionStorage.setItem(viewKey, JSON.stringify({ statusVersion: 5, sort, scope, grouping, scopePath, collapsedPages: [...collapsedPages].filter(path => sharedPagePaths.has(path)).slice(-200), collapsedDates: [...collapsedDates].filter(key => sharedDateKeys.has(key)).slice(-200), search, filter, page: listPage, scrollTop: hasListPosition ? listScroll : undefined, scrollAnchor: listAnchor && !privateIssueIds.has(listAnchor.id) ? listAnchor : null, open: open || Boolean(openingIssue), sidebarSide, pageLayout })); } catch (_) {} }
  const homePath = new URL(c.home).pathname.replace(/\/$/, '');
  const pagePath = (location.pathname.slice(homePath.length) || '/') + location.search;
  if (scope === 'current' && scopePath !== pagePath) { listPage = 1; listScroll = 0; listAnchor = null; hasListPosition = false; }
  scopePath = pagePath;
  if (scope === 'current') grouping = 'none';
  const issueCache = new Map(), issueReads = new Map(), privateIssueIds = new Set();
  const cacheKey = 'feedbackpress-shared-cache:' + c.home + ':' + (c.network || '') + ':' + (c.authorId || c.userName || 'guest');
  const issueNavigationKey = 'feedbackpress-issue-navigation:' + cacheKey;
  try {
    const target = JSON.parse(sessionStorage.getItem(issueNavigationKey) || 'null');
    sessionStorage.removeItem(issueNavigationKey);
    // Redirect destinations can replace the ticket fragment with their own anchor.
    // Consume only a fresh, explicit selection from this tab/project/reviewer.
    if (target && /^[a-f0-9-]{36}$/.test(target.id) && Number.isFinite(target.at) && Date.now() - target.at >= 0 && Date.now() - target.at < 60000 && !/^#feedbackpress=[a-f0-9-]{36}$/.test(location.hash)) {
      history.replaceState(history.state, '', location.pathname + location.search + '#feedbackpress=' + target.id);
    }
  } catch (_) { /* Storage is optional; ordinary ticket fragments still work. */ }
  const cacheLifetime = 30000;
  let cacheSaveTimer = null, restoringList = false, cacheDenied = false, knownIssues = null, loadedListSignature = null;
  const listSignature = () => JSON.stringify([sort, grouping, scope, scope === 'current' ? pagePath : '', search, filter, listPage]);
  const freshCache = at => Number.isFinite(at) && Date.now() - at >= 0 && Date.now() - at < cacheLifetime;
  function scheduleCacheSave() { if (!cacheDenied && cacheSaveTimer === null) cacheSaveTimer = setTimeout(persistIssueCache, 0); }
  function publicIssue(issue) {
    if (issue.visibility === 'private') return null;
    return { ...issue, activity: issue.activity.filter(event => event.payload?.visibility !== 'private'), files: issue.files.filter(file => file.visibility !== 'private') };
  }
  function persistIssueCache(carryView = false) {
    cacheSaveTimer = null;
    if (cacheDenied || listNavigationPending) return;
    const visible = issues.filter(issue => !issue.pending);
    const view = listLoaded && selected?.visibility !== 'private' && !visible.some(issue => issue.visibility === 'private' || issue.activity.some(event => event.payload?.visibility === 'private')) && loadedListSignature === listSignature() ? { at: Date.now(), signature: listSignature(), ids: visible.map(issue => issue.id), total: total - (issues.length - visible.length), selected: selected?.id, detailOpen: !issuePopup.hidden, counts: statusCounts, projectCounts: projectCounts && !projectCounts.contains_private && ![...sharedJobs.values()].some(job => job.phase === 'text') ? projectCounts : null, pointer: lastPointer, threads: [...threadScrolls].filter(([id]) => !privateIssueIds.has(id)).slice(-200) } : null;
    const priority = new Set([selected?.id, ...visible.map(issue => issue.id)]);
    const known = knownIssues ? [...knownIssues].filter(id => !privateIssueIds.has(id)) : null, at = Date.now();
    const entries = [], saved = new Set(); let size = JSON.stringify({ entries: [], view, known, at }).length;
    const ordered = [...issueCache.values()].reverse();
    ordered.sort((a, b) => Number(priority.has(b.issue.id)) - Number(priority.has(a.issue.id)));
    for (const cached of ordered) {
      const sanitized = publicIssue(cached.issue); if (!sanitized) continue;
      const entry = { ...cached, issue: sanitized };
      // Carry visible completed rows across navigation without bulk-caching completed history.
      if ((entry.issue.status === 'done' && !priority.has(entry.issue.id)) || entry.issue.pending || (!freshCache(entry.at) && !(carryView && priority.has(entry.issue.id)))) continue;
      const json = JSON.stringify(entry); if (json.length > 256 * 1024 || size + json.length + 1 > 1024 * 1024) continue;
      entries.push(entry); saved.add(entry.issue.id); size += json.length + 1;
    }
    const snapshot = { entries, view: view?.ids.every(id => saved.has(id)) ? view : null, known, at };
    if (JSON.stringify(snapshot).length > 1024 * 1024) return;
    try { sessionStorage.setItem(cacheKey, JSON.stringify(snapshot)); } catch (_) {}
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem(cacheKey) || '{}');
    if (freshCache(saved.at) && Array.isArray(saved.known)) knownIssues = new Set(saved.known.slice(0, 10000));
    const view = saved.view;
    const carried = new Set(view && freshCache(view.at) ? [...view.ids, view.selected] : []);
    for (const entry of (saved.entries || []).slice(0, 200)) if (freshCache(entry.at) || carried.has(entry.issue.id)) issueCache.set(entry.issue.id, entry);
    if (view && freshCache(view.at)) {
      if (validProjectCounts(view.projectCounts) && !view.projectCounts.contains_private) projectCounts = { ...view.projectCounts };
      if (view.signature === listSignature() && view.counts && Object.keys(labels).every(status => Number.isSafeInteger(view.counts[status]) && view.counts[status] >= 0)) statusCounts = view.counts;
      for (const { issue } of issueCache.values()) countedStatuses.set(issue.id, { status: issue.status, matches: matchesListSearch(issue) });
      if (Number.isFinite(view.pointer?.x) && Number.isFinite(view.pointer?.y)) lastPointer = view.pointer;
      for (const [id, top] of (view.threads || []).slice(-200)) if (Number.isFinite(top) && top >= 0) threadScrolls.set(id, top);
      if (view.signature === listSignature() && view.ids.every(id => issueCache.has(id))) {
        issues = view.ids.map(id => issueCache.get(id).issue); total = view.total;
        listLoaded = true; listLoading = false; restoringList = true; loadedListSignature = view.signature;
        keepListOrder = performance.getEntriesByType('navigation')[0]?.type !== 'reload';
        // Only an explicit issue URL restores a card; ordinary navigation carries the list alone.
        selected = issueCache.get(location.hash.match(/^#feedbackpress=([a-f0-9-]{36})$/)?.[1])?.issue || null;
        pageIssues = [...issueCache.values()].map(entry => entry.issue).filter(issue => issue.path === pagePath && matchesView(issue));
      }
    }
  } catch (_) { /* Missing, expired or oversized snapshots fall back to the gateway. */ }
  function cacheIssue(issue) {
    if (cacheDenied || !issue?.id || !issue.target || !Array.isArray(issue.activity) || !Array.isArray(issue.files)) return;
    const previous = issueCache.get(issue.id)?.issue;
    if (previous && Number(previous.revision) > Number(issue.revision)) return;
    if (issue.visibility === 'private') { const first = !privateIssueIds.has(issue.id); privateIssueIds.add(issue.id); if (first) persistRevisions(); } else privateIssueIds.delete(issue.id);
    issueCache.delete(issue.id); issueCache.set(issue.id, { issue, at: Date.now() });
    while (issueCache.size > 200) issueCache.delete(issueCache.keys().next().value);
    scheduleCacheSave();
  }
  function cacheResponse(data) {
    if (Array.isArray(data?.issues)) data.issues.forEach(cacheIssue);
    else cacheIssue(data);
  }
  function forgetIssue(id) {
    const listed = issues.some(issue => issue.id === id);
    removeStatusCount(id); issueCache.delete(id); issues = issues.filter(issue => issue.id !== id); pageIssues = pageIssues.filter(issue => issue.id !== id); privateNotes.delete(id);
    for (const [key,draft] of privateEditDrafts) if (draft.issue === id) privateEditDrafts.delete(key);
    for (const [key,draft] of editDrafts) if (draft.issue === id) editDrafts.delete(key);
    if (listed) total = Math.max(0, total - 1);
    if (lightbox.dataset.issue === id) clearAttachments(true);
    if (selected?.id === id) { cancelLocate(); selected = null; issuePopup.replaceChildren(); issuePopup.hidden = true; clearAttachments(true); }
    if (open) render(); drawPins(); scheduleCacheSave();
  }
  function applyIssue(updated, force = false, localReply = null) {
    if (cacheDenied) return;
    const follow = localReply && threadEntryVisible(updated.id, localReply.from);
    const previousThread = localReply && selected?.id === updated.id && !issuePopup.hidden ? issuePopup.querySelector('.issue-thread') : null;
    const followBottom = previousThread && previousThread.scrollHeight - previousThread.clientHeight - previousThread.scrollTop <= 2;
    const known = issueCache.get(updated.id)?.issue;
    if (known && Number(known.revision) > Number(updated.revision)) return;
    if (updated.visibility === 'private') privateReply.delete(updated.id);
    if (updated.visibility === 'private') for (const job of sharedJobs.values()) if (job.issueId === updated.id) makeJobPrivate(job);
    if (lightbox.dataset.issue === updated.id && !updated.files.some(file => file.id === previewFileId && file.available)) clearAttachments(true);
    cacheIssue(updated); updated = optimisticIssue(updated); updateStatusCount(updated); keepListOrder = true;
    const displayed = issues.find(issue => issue.id === updated.id) || pageIssues.find(issue => issue.id === updated.id) || (selected?.id === updated.id ? selected : null);
    if (!force && displayed && JSON.stringify(displayed) === JSON.stringify(updated)) return;
    const statusOnly = !force && displayed && displayed.revision === updated.revision && JSON.stringify({ ...displayed, status: updated.status }) === JSON.stringify(updated);
    issues = issues.map(existing => existing.id === updated.id ? updated : existing);
    pageIssues = pageIssues.map(existing => existing.id === updated.id ? updated : existing);
    if (statusOnly) {
      if (selected?.id === updated.id) selected = updated;
      for (const row of panel.querySelectorAll(`[data-issue="${updated.id}"]`)) {
        row.dataset.status = updated.status; row.feedbackpressIssue = updated;
        row.querySelector('.row-number')?.setAttribute('aria-description', labels[updated.status]);
        row.querySelector('.row-status')?.replaceWith(statusControl(updated, 'row-status'));
      }
      if (selected?.id === updated.id) {
        issuePopup.querySelector('.popup-status')?.replaceWith(statusControl(updated, 'popup-status'));
        if (updated.status !== 'done') issuePopup.querySelector('.comment-closed')?.remove();
      }
      drawPins(); return;
    }
    if (selected?.id === updated.id) {
      const changed = JSON.stringify(selected) !== JSON.stringify(updated); selected = updated;
      const menuOpen = issuePopup.querySelector('.note-actions:popover-open');
      if (changed && menuOpen) deferredIssueRender = true;
      const replyField = localReply && root.activeElement?.matches('.reply-form textarea, .reply-form [role=switch]') ? root.activeElement : null;
      if (changed && !menuOpen && !issuePopup.hidden && (replyField || !root.activeElement?.matches('input,textarea,select,[contenteditable]'))) {
        const caret = replyField && typeof replyField.selectionStart === 'number' ? [replyField.selectionStart, replyField.selectionEnd] : null;
        renderIssue();
        if (replyField) { const field = issuePopup.querySelector(replyField.matches('textarea') ? '.reply-form textarea' : '.reply-form [role=switch]'); field?.focus({ preventScroll: true }); if (caret) field?.setSelectionRange(...caret); }
      }
    }
    if (open) render(); updateNavigation(); drawPins();
    if (followBottom) { const thread = issuePopup.querySelector('.issue-thread'); if (thread) { thread.scrollTop = thread.scrollHeight; captureThreadScroll(); queueScrollCues(); } }
    else if (follow) revealThreadEntry(updated.id, localReply.to);
  }
  function readIssue(id) {
    if (!issueReads.has(id)) issueReads.set(id, api('issues/' + id).then(response => response.json()).finally(() => issueReads.delete(id)));
    return issueReads.get(id);
  }
  const panel = el('aside', { class: 'panel', 'aria-label': 'Issues', 'data-continuing': resumeOpen ? true : null, hidden: true });
  const logoUrl = file => new URL('brand/' + file, new URL(c.css, document.baseURI)).href;
  const panelBrand = el('h2', { class: 'sidebar-brand' },
    el('img', { class: 'sidebar-logo', src: logoUrl('pushpin-logo.png'), alt: 'Pushpin', width: 108, height: 36 }));
  const panelContents = el('div', { class: 'panel-contents' });
  const sidebarSettings = el('div', { class: 'sidebar-settings', role: 'group', 'aria-label': 'Sidebar settings' });
  const sidebarSideControl = button('', () => {
    captureListScroll(); sidebarSide = sidebarSide === 'left' ? 'right' : 'left';
    updateChrome(); drawPins(); positionDraft();
  }, { class: 'fp-icon-button', 'data-setting': 'side' });
  const pageLayoutControl = button('', () => {
    captureListScroll(); pageLayout = pageLayout === 'room' ? 'overlay' : 'room';
    updateChrome(); drawPins(); positionDraft();
  }, { class: 'fp-icon-button', 'data-setting': 'layout' });
  const markerStyleControl = button('', () => {
    if (pinDrag) return;
    stopIssueReturn(); stopPinPress(); markerStyle = markerStyle === 'sticky' ? 'pins' : 'sticky';
    try { localStorage.setItem(markerStyleKey, markerStyle); } catch (_) {}
    updatePresentationControls(); updatePlacementCursor(); drawPins(); positionDraft();
  }, { class: 'fp-icon-button', 'data-setting': 'markers' });
  function updatePresentationControls() {
    for (const [control, value, glyph, label, next, desktop] of [
      [sidebarSideControl, sidebarSide, 'sidebar-' + sidebarSide, 'Sidebar side: ' + sidebarSide, 'Switch sidebar to the ' + (sidebarSide === 'left' ? 'right' : 'left'), true],
      [pageLayoutControl, pageLayout, pageLayout, 'Page layout: ' + (pageLayout === 'room' ? 'make room' : 'overlay'), pageLayout === 'room' ? 'Switch to overlay' : 'Switch to make room', true],
      [markerStyleControl, markerStyle, markerStyle === 'sticky' ? 'marker-pin' : 'marker-dot', 'Markers: ' + (markerStyle === 'sticky' ? 'sticky notes' : 'numbered pins'), markerStyle === 'sticky' ? 'Switch to numbered pins' : 'Switch to sticky notes', false]
    ]) {
      if (control.dataset.value === value && control.disabled === (desktop && innerWidth < 900) && control.firstChild) continue;
      control.replaceChildren(icon(glyph)); control.dataset.value = value;
      control.setAttribute('aria-label', label); control.dataset.tooltip = label;
      control.disabled = desktop && innerWidth < 900;
      const note = control.disabled ? 'Available on desktop. The list and page use separate views on small screens.' : next;
      control.setAttribute('aria-description', note); control.dataset.tooltipNote = note;
    }
  }
  sidebarSettings.append(el('div', { class: 'sidebar-presentation' }, sidebarSideControl, pageLayoutControl, markerStyleControl));
  updatePresentationControls();
  const sidebarUtilities = el('div', { class: 'sidebar-utilities' }); sidebarSettings.append(sidebarUtilities);
  const appearanceControl = button('', () => {
    appearance = ['system','light','dark'][(['system','light','dark'].indexOf(appearance) + 1) % 3];
    try { localStorage.setItem('feedbackpress-appearance', appearance); } catch (_) {}
    applyAppearance(); updateAppearanceControl();
  }, { class: 'fp-icon-button' });
  function updateAppearanceControl() {
    appearanceControl.replaceChildren(icon(appearance === 'light' ? 'sun' : appearance === 'dark' ? 'moon' : appearanceMedia.matches ? 'system-moon' : 'system-sun'));
    const label = 'Appearance: ' + appearance + (appearance === 'system' ? ' (' + (appearanceMedia.matches ? 'dark' : 'light') + ')' : '');
    appearanceControl.setAttribute('aria-label', label); appearanceControl.dataset.tooltip = label;
  }
  updateAppearanceControl(); sidebarUtilities.append(appearanceControl);
  const pauseControl = button('', event => perform(event.currentTarget,async()=>{
    const state=await (await api('review-access',{method:'POST',body:{paused:!reviewAccess.paused}})).json();applyReviewAccess(state);
  }),{class:'fp-icon-button','aria-label':'Pause new client tickets',hidden:true});
  const pauseState=el('p',{class:'review-pause-state subtle',hidden:true});sidebarUtilities.append(pauseControl);
  function applyReviewAccess(state) {
    if(typeof state.paused!=='boolean'||typeof state.account_owner!=='boolean'||typeof state.can_create!=='boolean')return;
    if(state.paused===reviewAccess.paused&&state.account_owner===reviewAccess.account_owner&&state.can_create===reviewAccess.can_create)return;
    reviewAccess=state;pauseControl.hidden=!state.account_owner;pauseControl.replaceChildren(icon(state.paused?'doing':'pause'));
    pauseControl.setAttribute('aria-label',state.paused?'Resume new client tickets':'Pause new client tickets');pauseControl.setAttribute('aria-pressed',String(state.paused));
    if (!state.account_owner) clearEnvironments();
    else { environmentControl.hidden = !c.canShareReviewLinks; if (resumeEnvironments && !environmentControl.hidden) setEnvironments(true); }
    pauseState.hidden=!state.paused;pauseState.textContent=state.account_owner?'New client tickets are paused.':'New tickets are paused. You can still reply and attach files.';
    if(!state.can_create){cancelPick();if(draft)message('New client tickets are paused. Your draft is kept.');}
    composer.querySelectorAll('[type=submit]').forEach(button=>{button.disabled=!state.can_create;});
    if(open)render();if(selected&&!issuePopup.hidden)renderIssue();updateChrome();
  }
  async function refreshReviewAccess() {
    if(!c.reviewAccess)return;
    try{applyReviewAccess(await (await api('review-access')).json());}catch(error){message(error.message);}
  }
  const textPreviewControl = button(icon('review'), () => {
    showTextChanges = !showTextChanges; try { localStorage.setItem('feedbackpress-text-preview',showTextChanges?'on':'off'); } catch (_) {} textPreviewControl.setAttribute('aria-pressed',String(showTextChanges)); drawPins(); positionDraft();
  }, {class:'fp-icon-button','aria-label':'Show text changes','aria-pressed':String(showTextChanges)});
  sidebarUtilities.append(textPreviewControl);

  let environmentRequest = 0, resumeEnvironments = false;
  const environmentDisclosureKey = 'feedbackpress-environments-drawer:' + c.home;
  try { resumeEnvironments = sessionStorage.getItem(environmentDisclosureKey) === 'true'; } catch (_) {}
  const environmentLinks = el('nav', { class: 'environment-links', 'aria-label': 'Connected environments' });
  const environmentControl = button(icon('globe'), () => setEnvironments(environmentSwitcher.hidden), {
    class: 'fp-icon-button', 'aria-label': 'Environments', 'aria-controls': 'fp-environments', 'aria-expanded': 'false', 'aria-pressed': 'false', hidden: true
  });
  pauseControl.after(environmentControl);
  const environmentSwitcher = el('section', { id: 'fp-environments', class: 'environment-switcher', 'aria-label': 'Environments', hidden: true },
    el('div', { class: 'environment-heading' }, el('span', {}, 'Environments'), el('span', { class: 'environment-host' }, new URL(c.home).host + homePath),
      button(icon('close'), () => { setEnvironments(false); environmentControl.focus({ preventScroll: true }); }, { class: 'fp-icon-button', 'aria-label': 'Close environments' })), environmentLinks);
  sidebarSettings.append(environmentSwitcher);
  function setEnvironments(show) {
    if (show && (environmentControl.hidden || !reviewAccess.account_owner)) return;
    const changed = environmentSwitcher.hidden === show;
    environmentSwitcher.hidden = !show; resumeEnvironments = show;
    environmentControl.setAttribute('aria-expanded', String(show)); environmentControl.setAttribute('aria-pressed', String(show));
    try { sessionStorage.setItem(environmentDisclosureKey, String(show)); } catch (_) {}
    if (!changed) return;
    if (show) { setSharing(false, false); loadEnvironments(); }
    else { environmentRequest++; environmentLinks.replaceChildren(); }
  }
  function clearEnvironments() {
    setEnvironments(false); environmentControl.hidden = true;
  }
  async function loadEnvironments() {
    const request = ++environmentRequest;
    environmentLinks.replaceChildren(el('p', { class: 'subtle', role: 'status' }, 'Loading environments…'));
    try {
      const data = await (await api('admin/environments')).json();
      if (request !== environmentRequest || cacheDenied || !reviewAccess.account_owner) return;
      const seen = new Set(), sites = [];
      for (const site of data.sites) {
        const url = new URL(site.url);
        if (url.protocol !== 'https:' || url.username || url.password || url.hash || url.search || url.href.replace(/\/$/, '') === c.home.replace(/\/$/, '') || seen.has(url.href)) continue;
        const link = new URL(site.review_url);
        if (link.origin !== url.origin || link.pathname !== url.pathname.replace(/\/$/, '') + '/' || link.search || !/^#fp-review=[a-f0-9-]{36}\.[A-Za-z0-9_-]{43}$/.test(link.hash)) throw Error('Could not create a magic link for this environment. Try again.');
        seen.add(url.href); sites.push({url, link});
      }
      environmentLinks.replaceChildren(...sites.map(({url, link}) => {
        const label = url.host + url.pathname.replace(/\/$/, ''); link.searchParams.set('feedbackpress', 'open');
        return el('a', { href: link.href, target: '_blank', rel: 'noopener noreferrer', 'aria-description': 'Opens feedback in a new tab' }, el('span', {}, label), icon('next'));
      }));
      if (!sites.length) environmentLinks.append(el('p', { class: 'subtle' }, 'No other environments connected.'));
    } catch (error) {
      if (request !== environmentRequest) return;
      if (error.status === 403) { clearEnvironments(); message(error.message); }
      else environmentLinks.replaceChildren(el('p', { class: 'subtle', role: 'status' }, error.message), button('Try again', loadEnvironments, { class: 'fp-quiet' }));
    }
    queueScrollCues();
  }

  let sharingBusy = false, invitationRequest = null, reviewers = [], sharingLoaded = false, sharingLoading = false, invitationsAvailable = false;
  const shareEmail = el('input', { type: 'email', required: true, maxlength: 254, autocomplete: 'off', role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': 'fp-reviewers', placeholder: 'Invite by email…', 'aria-label': 'Reviewer email address' });
  let shareMatches = [], shareActive = -1;
  const shareSuggestions = el('div', { id: 'fp-reviewers', class: 'share-suggestions', role: 'listbox', 'aria-label': 'Site reviewers', popover: 'manual' });
  const shareRecipient = el('div', { class: 'share-recipient' }, shareEmail, shareSuggestions);
  const shareState = el('p', { class: 'share-state', role: 'status', 'aria-live': 'polite', hidden: true });
  const shareFallback = el('input', { readonly: true, 'aria-label': 'Magic review link', hidden: true });
  const shareSend = el('button', { type: 'submit', class: 'fp-icon-button', 'aria-label': 'Send invitation', title: 'Send invitation', disabled: true }, icon('send'));
  const shareCopy = button(icon('link'), copyReviewLink, { class: 'fp-icon-button', 'aria-label': 'Copy magic link' });
  const shareForm = el('form', { class: 'share-row', onsubmit: sendInvitation }, shareRecipient, shareSend, shareCopy);
  const shareBar = el('section', { id: 'fp-share-review', class: 'share-bar', 'aria-label': 'Invite reviewers', hidden: true }, shareForm, shareState, shareFallback);
  const shareControl = button(icon('share'), () => setSharing(shareBar.hidden), { class: 'fp-icon-button', 'aria-label': 'Invite reviewers', 'aria-expanded': 'false', 'aria-controls': 'fp-share-review' });
  if (c.canShareReviewLinks) sidebarUtilities.prepend(shareControl);
  function closeShareSuggestions() {
    if (shareSuggestions.matches(':popover-open')) shareSuggestions.hidePopover();
    shareEmail.setAttribute('aria-expanded', 'false'); shareEmail.removeAttribute('aria-activedescendant'); shareActive = -1;
  }
  function chooseShareRecipient(index) {
    const user = shareMatches[index]; if (!user) return;
    shareEmail.value = user.email; closeShareSuggestions(); shareEmail.focus({ preventScroll: true });
  }
  function showShareSuggestions() {
    if (sharingBusy || shareBar.hidden || root.activeElement !== shareEmail) return closeShareSuggestions();
    const query = shareEmail.value.trim().toLowerCase();
    shareMatches = reviewers.filter(user => (user.name + ' ' + user.email).toLowerCase().includes(query)).slice(0, 8); shareActive = -1;
    shareSuggestions.replaceChildren(...shareMatches.map((user, index) => el('button', { type: 'button', role: 'option', id: 'fp-reviewer-' + index, class: 'share-option', tabindex: '-1', 'aria-selected': 'false', onpointerdown: event => event.preventDefault(), onclick: () => chooseShareRecipient(index) }, el('span', { class: 'share-option-name' }, user.name), el('span', { class: 'share-option-email' }, user.email))));
    shareEmail.removeAttribute('aria-activedescendant');
    if (!shareMatches.length) return closeShareSuggestions();
    const box = shareEmail.getBoundingClientRect(), viewport = visualViewport, left = viewport?.offsetLeft || 0, top = viewport?.offsetTop || 0, width = viewport?.width || innerWidth, bottom = top + (viewport?.height || innerHeight);
    const popupWidth = Math.min(Math.max(box.width, 280), width - 16), above = box.top - top - 12, below = bottom - box.bottom - 12;
    shareSuggestions.style.width = popupWidth + 'px'; shareSuggestions.style.maxHeight = Math.max(0, Math.min(240, Math.max(above, below))) + 'px';
    shareSuggestions.style.left = Math.max(left + 8, Math.min(box.left, left + width - popupWidth - 8)) + 'px';
    shareSuggestions.showPopover(); shareEmail.setAttribute('aria-expanded', 'true');
    const height = shareSuggestions.getBoundingClientRect().height;
    shareSuggestions.style.top = (above >= below ? box.top - height - 8 : box.bottom + 8) + 'px';
  }
  shareEmail.addEventListener('focus', showShareSuggestions);
  shareEmail.addEventListener('click', showShareSuggestions);
  shareEmail.addEventListener('input', showShareSuggestions);
  shareEmail.addEventListener('blur', closeShareSuggestions);
  shareEmail.addEventListener('keydown', event => {
    if (sharingBusy || event.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!shareSuggestions.matches(':popover-open')) showShareSuggestions();
      if (!shareMatches.length) return;
      event.preventDefault();
      shareActive = shareActive < 0 ? (event.key === 'ArrowDown' ? 0 : shareMatches.length - 1) : (shareActive + (event.key === 'ArrowDown' ? 1 : -1) + shareMatches.length) % shareMatches.length;
      [...shareSuggestions.children].forEach((option, index) => option.setAttribute('aria-selected', String(index === shareActive)));
      shareEmail.setAttribute('aria-activedescendant', 'fp-reviewer-' + shareActive); shareSuggestions.children[shareActive].scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter' && !event.metaKey && !event.ctrlKey && shareSuggestions.matches(':popover-open') && shareActive >= 0) { event.preventDefault(); chooseShareRecipient(shareActive); }
  });
  addEventListener('pointerdown', event => { if (!event.composedPath().includes(shareRecipient)) closeShareSuggestions(); }, true);
  addEventListener('resize', closeShareSuggestions);
  window.visualViewport?.addEventListener('resize', closeShareSuggestions);
  window.visualViewport?.addEventListener('scroll', closeShareSuggestions);
  function sharingMessage(text, error = false) {
    shareState.textContent = text; shareState.hidden = !text; shareState.dataset.error = String(error);
  }
  function syncSharingControls() {
    if (sharingBusy) closeShareSuggestions();
    shareEmail.readOnly = sharingBusy; shareSend.disabled = sharingBusy || !invitationsAvailable;
    shareCopy.disabled = sharingBusy; shareForm.setAttribute('aria-busy', String(sharingBusy));
  }
  function setSharing(show, focus = true) {
    shareBar.hidden = !show; shareControl.setAttribute('aria-expanded', String(show)); shareControl.setAttribute('aria-pressed', String(show));
    if (show) { setEnvironments(false); if (!sharingLoaded && !sharingLoading) loadSharing(); if (focus) shareEmail.focus({ preventScroll: true }); }
    else { closeShareSuggestions(); shareFallback.value = ''; shareFallback.hidden = true; if (focus) shareControl.focus({ preventScroll: true }); }
    queueScrollCues();
  }
  function clearSharing() {
    setSharing(false, false); reviewers = []; shareSuggestions.replaceChildren(); shareEmail.value = ''; invitationRequest = null; invitationsAvailable = false; sharingLoaded = false; shareControl.hidden = true;
  }
  async function loadSharing() {
    sharingLoading = true; sharingMessage('Loading invitation options…');
    try {
      const [people, capabilities] = await Promise.all([api('admin/reviewers').then(response => response.json()), api('admin/capabilities').then(response => response.json())]);
      if (cacheDenied) return;
      reviewers = people.users;
      invitationsAvailable = capabilities.invitations === true; sharingLoaded = true;
      sharingMessage(invitationsAvailable ? '' : 'Email invites are unavailable. You can still copy a magic link.');
      showShareSuggestions();
    } catch (error) { sharingMessage(error.message + ' Close and reopen to retry.', true); }
    finally { sharingLoading = false; syncSharingControls(); }
  }
  async function sendInvitation(event) {
    event.preventDefault(); if (sharingBusy || !invitationsAvailable || !shareForm.reportValidity()) return;
    const address = shareEmail.value.trim(), user = reviewers.find(user => user.email.toLowerCase() === address.toLowerCase());
    const signature = JSON.stringify([c.network, address.toLowerCase(), user?.id || 0]);
    if (!invitationRequest || invitationRequest.signature !== signature) invitationRequest = { signature, id: crypto.randomUUID(), issued_at: Math.floor(Date.now() / 1000) };
    sharingBusy = true; syncSharingControls(); sharingMessage('Sending invitation…');
    try {
      const result = await (await api('admin/invite', { method: 'POST', requestId: invitationRequest.id, body: { project: c.network, user_id: user?.id || 0, email: user ? '' : address, issued_at: invitationRequest.issued_at } })).json();
      invitationRequest = null; shareEmail.value = ''; sharingMessage(result.captured ? 'Test invitation prepared. No email sent.' : 'Invitation sent to ' + address + '.');
    } catch (error) { sharingMessage(error.message, true); }
    finally { sharingBusy = false; syncSharingControls(); }
  }
  function publicSharingLink(link) {
    return link.protocol === 'https:' && !link.username && !link.password && !/(^|\.)(localhost|local|test|invalid|lan|internal|home|localdomain)$/.test(link.hostname) && !link.hostname.endsWith('.home.arpa') && /^#fp-review=[a-f0-9-]{36}\.[A-Za-z0-9_-]{43}$/.test(link.hash);
  }
  async function copyReviewLink() {
    if (sharingBusy) return;
    sharingBusy = true; syncSharingControls(); shareFallback.hidden = true; shareFallback.value = ''; sharingMessage('Creating magic link…');
    try {
      const result = await (await api('admin/review-link')).json(), link = new URL(result.url);
      if (!publicSharingLink(link)) throw Error('Could not create a review link for this site.');
      link.searchParams.set('feedbackpress', 'open');
      try { await navigator.clipboard.writeText(link.href); sharingMessage('Magic link copied. Anyone with it can view shared feedback.'); }
      catch (_) {
        sharingMessage('Select and copy the magic link.');
        if (!shareBar.hidden && !cacheDenied) { shareFallback.value = link.href; shareFallback.hidden = false; shareFallback.focus(); shareFallback.select(); }
      }
    } catch (error) { sharingMessage(error.message, true); }
    finally { sharingBusy = false; syncSharingControls(); }
  }

  if (c.reviewSession) sidebarUtilities.append(button(icon('logout'), event => perform(event.currentTarget, async () => { await api('review-session', { method: 'DELETE' }); dismissInterface(); issueCache.clear(); try { sessionStorage.removeItem(cacheKey); } catch (_) {} location.reload(); }), { class: 'fp-icon-button', 'aria-label': 'End review session' }));
  panel.append(panelContents,pauseState,...(c.canShareReviewLinks ? [shareBar] : []),sidebarSettings);
  const placementCursorStyle = document.createElement('style');
  placementCursorStyle.dataset.feedbackpressCursor = '';
  document.head.append(placementCursorStyle);
  let placementCursorSvg = null, placementPress = null;
  const pageLayoutStyle = document.querySelector('style[data-feedbackpress-layout]') || document.createElement('style');
  pageLayoutStyle.dataset.feedbackpressLayout = '';
  document.head.append(pageLayoutStyle);
  let pageFit = null, pageFitDirty = false, fixedSequence = 0;
  function viewportPositioned(node) {
    const position = getComputedStyle(node).position;
    if (node === host || !['fixed', 'absolute'].includes(position)) return false;
    for (let parent = node.parentElement; parent; parent = parent.parentElement) {
      const style = getComputedStyle(parent);
      if (position === 'absolute' && style.position !== 'static' || style.transform !== 'none' || style.perspective !== 'none' || style.filter !== 'none' || /layout|paint|strict|content/.test(style.contain) || /transform|filter|perspective/.test(style.willChange) || style.contentVisibility === 'auto') return false;
    }
    return true;
  }
  function fitPage(side) {
    const sidebarWidth = 400; // The desktop drawer has a fixed CSS width; avoid forcing layout on every redraw.
    const key = side ? `${side}:${innerWidth}:${innerHeight}:${sidebarWidth}` : null;
    if (key === pageFit?.key && !pageFitDirty || !key && !pageFit) return;
    const previous = pageFit, previousScale = previous?.scale || 1, x = scrollX, y = scrollY;
    pageLayoutStyle.disabled = true;
    for (const [node, state] of pageFit?.fixed || []) {
      if (state.original === null) node.removeAttribute('data-feedbackpress-fixed'); else node.setAttribute('data-feedbackpress-fixed', state.original);
    }
    pageFit = null; pageFitDirty = false;
    if (side) {
      const width = document.documentElement.clientWidth, scale = (width - sidebarWidth) / width;
      const zoom = (parseFloat(getComputedStyle(document.documentElement).zoom) || 1) * scale;
      const offset = side === 'left' ? sidebarWidth / zoom : 0, fixed = new Map(), rules = [];
      // Zoom keeps line wrapping and viewport units; viewport-positioned boxes need their original geometry.
      const boxes = [document.body, ...document.body.querySelectorAll('*')].filter(viewportPositioned).map(node => {
        const style = getComputedStyle(node);
        return { node, left: style.left, top: style.top, width: style.width, height: style.height, marginLeft: style.marginLeft, marginRight: style.marginRight, position: style.position };
      });
      for (const { node, ...style } of boxes) {
        const id = previous?.fixed.get(node)?.id || String(++fixedSequence);
        fixed.set(node, { original: node.getAttribute('data-feedbackpress-fixed'), id });
        rules.push(`[data-feedbackpress-fixed="${id}"]{left:calc(${style.left} + ${offset}px)!important;right:auto!important;width:${style.width}!important;height:${style.height}!important;margin-left:${style.marginLeft}!important;margin-right:${style.marginRight}!important;${style.position === 'absolute' ? `top:${style.top}!important;bottom:auto!important` : ''}}`);
        node.setAttribute('data-feedbackpress-fixed', id);
      }
      const text = `html[data-feedbackpress-room]{zoom:${zoom}!important;box-sizing:border-box!important;width:${width * scale / zoom}px!important;min-width:0!important;max-width:none!important;margin-left:${offset}px!important;margin-right:0!important}html[data-feedbackpress-room] #feedbackpress-root{zoom:${1 / zoom}!important}` + rules.join('');
      if (text !== pageLayoutStyle.textContent) { pageLayoutStyle.textContent = text; targetEpoch++; }
      pageFit = { key, scale, zoom, fixed };
      document.documentElement.setAttribute('data-feedbackpress-room', side);
    } else {
      pageLayoutStyle.textContent = '';
      document.documentElement.removeAttribute('data-feedbackpress-room');
    }
    pageLayoutStyle.disabled = false;
    const scale = pageFit?.scale || 1;
    const left = x * scale / previousScale, top = y * scale / previousScale;
    if (Math.abs(scrollX - left) > 1 || Math.abs(scrollY - top) > 1) nativeScrollTo.call(document.scrollingElement, { left, top, behavior: 'instant' });
    if (previous?.key !== key) targetEpoch++;
    requestAnimationFrame(() => { drawPins(); positionDraft(); });
  }
  const composer = el('section', { class: 'composer', 'aria-label': 'New feedback', hidden: true });
  const issuePopup = el('section', { class: 'composer issue-popup', 'aria-label': 'Issue details', hidden: true });
  if (issueWindowDocked) { issuePopup.setAttribute('data-dock-held', ''); dockHoldPoint = { x: -1, y: -1, entered: false }; }
  const lightbox = el('dialog', { class: 'attachment-lightbox', 'aria-label': 'Attachment preview' });
  const identity = el('section', { class: 'identity', 'aria-label': 'Introduce yourself', hidden: true });
  const draftPin = el('span', { class: 'pin draft-pin todo', 'aria-label': 'New feedback pin', hidden: true }, pinArtwork());
  const tether = el('div', { class: 'tether', hidden: true, 'aria-hidden': 'true' });
  const pins = el('div', { class: 'pins' });
  const pageNotePins = el('div', { class: 'page-note-pins', role: 'group', 'aria-label': 'Page notes' });
  const createPageNote = () => { if (picking && !textPicking && !busy) withIdentity(() => newDraft(pageNoteTarget())); };
  const pageNoteDrop = el('div', { class: 'page-note-drop', hidden: true, role: 'button', tabindex: 0, 'aria-label': 'Add page note', onclick: createPageNote, onpointerenter: () => { highlight.hidden = true; }, onkeydown: event => { if (['Enter', ' '].includes(event.key)) { event.preventDefault(); createPageNote(); } } }, el('span', { class: 'page-note-plus', 'aria-hidden': 'true' }, '+'), el('span', { class: 'page-note-label' }, 'Add page note'));
  const pageNotes = el('div', { class: 'page-notes', hidden: true }, pageNotePins);
  const highlight = el('div', { class: 'highlight', hidden: true });
  const notice = el('div', { class: 'notice', role: 'status', 'aria-live': 'polite', hidden: true });
  const launcher = button([icon('plus'), el('span', {}, 'Leave feedback')], () => withIdentity(startPick), { title: 'Leave feedback', 'data-tooltip-shortcut': 'C', 'aria-keyshortcuts': 'C' });
  const viewButton = button([icon('issues'), el('span', {}, 'View issues')], () => withReadAccess(() => { if (selected && innerWidth < 900 && panel.hidden) { returnIssueToSticky(); prepareListReveal(); open = true; viewButton.setAttribute('aria-expanded', 'true'); issuePopup.hidden = true; tether.hidden = true; panel.hidden = false; render(); drawPins(); } else toggle(!open); }), { 'aria-expanded': 'false', title: 'Toggle issues panel', 'data-tooltip-shortcut': 'V', 'aria-keyshortcuts': 'V' });
  const textLauncher = button([icon('text'),el('span',{},'Change text')],()=>withIdentity(()=>startPick(true)),{title:'Change text','data-tooltip-shortcut':'T','aria-keyshortcuts':'T'});
  const launchers = el('div', { class: 'launcher' }, launcher, textLauncher, viewButton);
  const toolbar = el('div', { class: 'feedback-toolbar' }, notice, launchers);
  function updateChrome() {
    if (panel.hidden) closeShareSuggestions();
    if (launchers.hidden !== open) launchers.hidden = open;
    for (const control of [launcher, textLauncher]) if (control.hidden === reviewAccess.can_create) control.hidden = !reviewAccess.can_create;
    const launcherRect=launchers.getBoundingClientRect();
    const clearance=(open?0:launcherRect.height)+26;
    const identityClearance=open?'26px':`calc(${innerHeight-launcherRect.top}px + var(--fp-launcher-gap))`;
    if(host.style.getPropertyValue('--fp-identity-clearance')!==identityClearance)host.style.setProperty('--fp-identity-clearance',identityClearance);
    if(host.style.getPropertyValue('--fp-launcher-clearance')!==clearance+'px')host.style.setProperty('--fp-launcher-clearance',clearance+'px');
    updatePresentationControls();
    if (host.dataset.sidebarSide !== sidebarSide) host.dataset.sidebarSide = sidebarSide;
    const visible = host.isConnected && !panel.hidden && innerWidth >= 900;
    host.toggleAttribute('data-sidebar-visible', visible);
    toolbar.style.insetInlineStart = visible && sidebarSide === 'left' ? '420px' : '';
    toolbar.style.insetInlineEnd = visible && sidebarSide === 'right' ? '420px' : '';
    const room = visible && pageLayout === 'room' && !cacheDenied ? sidebarSide : null;
    fitPage(room);
    if (syncReady && !reviewOpen()) { clearTimeout(syncTimer); syncTimer = null; }
    saveView();
  }
  function captureListScroll() {
    if (listNavigationPending) return;
    const list = panel.querySelector('.issue-list');
    if (stylesReady && !panel.hidden && list?.feedbackpressPositioned && list.querySelector('.issue-row')) {
      listScroll = list.scrollTop; hasListPosition = true;
      const bounds = list.getBoundingClientRect();
      const row = [...list.querySelectorAll('.issue-row')].find(row => { const rect = row.getBoundingClientRect(); return row.dataset.visibility !== 'private' && !row.closest('[inert]') && rect.bottom > bounds.top && rect.top < bounds.bottom; });
      listAnchor = row ? { id: row.dataset.issue, offset: row.getBoundingClientRect().top - bounds.top } : null;
    }
  }
  function restoreListScroll(list = panel.querySelector('.issue-list')) {
    if (!stylesReady || panel.hidden || !list || listNavigationPending) return;
    list.scrollTop = listScroll;
    const row = listAnchor && [...list.querySelectorAll('.issue-row')].find(row => row.dataset.issue === listAnchor.id);
    if (row) list.scrollTop += row.getBoundingClientRect().top - list.getBoundingClientRect().top - listAnchor.offset;
    list.feedbackpressPositioned = Boolean(list.querySelector('.issue-row'));
    if (!listLoading && list.feedbackpressPositioned) { listScroll = list.scrollTop; hasListPosition = true; saveView(); }
  }
  function preserveListNavigation() {
    captureListScroll(); captureThreadScroll(); saveView();
    if (cacheSaveTimer !== null) { clearTimeout(cacheSaveTimer); cacheSaveTimer = null; }
    persistIssueCache(true);
    // Keep unload/layout callbacks from replacing the view captured at the navigation click.
    listNavigationPending = true;
  }
  function prepareListReveal() {
    const list = panel.querySelector('.issue-list');
    if (panel.hidden && list) list.feedbackpressPositioned = false;
  }
  function captureThreadScroll() {
    const thread = issuePopup.querySelector('.issue-thread');
    if (stylesReady && selected && thread && !issuePopup.hidden) threadScrolls.set(selected.id, thread.scrollTop);
    while (threadScrolls.size > 200) threadScrolls.delete(threadScrolls.keys().next().value);
  }
  function restoreThreadScroll() {
    const thread = issuePopup.querySelector('.issue-thread');
    if (stylesReady && selected && thread) thread.scrollTop = threadScrolls.get(selected.id) || 0;
    if (stylesReady && selected && selected.id === threadEntryTarget?.issueId && thread?.querySelector(`[data-comment="${threadEntryTarget.commentId}"]`)) {
      revealThreadEntry(selected.id, threadEntryTarget.commentId, true);
      threadEntryTarget = null;
    }
  }
  function threadEntryVisible(issueId, entryId) {
    if (selected?.id !== issueId || issuePopup.hidden || !stylesReady) return false;
    const thread = issuePopup.querySelector('.issue-thread'), entry = thread?.querySelector(`[data-comment="${entryId}"]`);
    if (!entry) return false;
    const viewport = thread.getBoundingClientRect(), row = entry.getBoundingClientRect();
    return row.top >= viewport.top - 1 && (row.bottom <= viewport.bottom + 1 || row.height > thread.clientHeight && row.top <= viewport.top + 1);
  }
  function revealThreadEntry(issueId, entryId, alignStart = false) {
    if (selected?.id !== issueId || issuePopup.hidden || !stylesReady) return;
    const thread = issuePopup.querySelector('.issue-thread');
    const entry = thread?.querySelector(`[data-comment="${entryId}"], [data-note="${entryId}"]`);
    if (!entry) return;
    const viewport = thread.getBoundingClientRect(), row = entry.getBoundingClientRect();
    if (alignStart || row.height > thread.clientHeight || row.top < viewport.top) thread.scrollTop += row.top - viewport.top;
    else if (row.bottom > viewport.bottom) thread.scrollTop += row.bottom - viewport.bottom;
    captureThreadScroll(); queueScrollCues();
  }
  let scrollCueFrame = 0;
  const scrollCueNodes = new Set();
  const scrollCueResize = new ResizeObserver(() => queueScrollCues());
  function queueScrollCues() {
    if (scrollCueFrame) return;
    scrollCueFrame = requestAnimationFrame(() => {
      scrollCueFrame = 0;
      const nodes = [panel.querySelector('.issue-list'), issuePopup.querySelector('.issue-thread')].filter(Boolean);
      for (const old of scrollCueNodes) if (!nodes.includes(old)) { scrollCueResize.unobserve(old); scrollCueNodes.delete(old); }
      for (const node of nodes) if (!scrollCueNodes.has(node)) { scrollCueResize.observe(node); scrollCueNodes.add(node); }
      const below = nodes.map(node => node.clientHeight > 0 && node.scrollHeight - node.clientHeight - node.scrollTop > 2);
      nodes.forEach((node, index) => node.toggleAttribute('data-more-below', below[index]));
    });
  }
  function resetListScroll() {
    restoringList = false; keepListOrder = false;
    listScroll = 0; listAnchor = null; hasListPosition = true;
    const list = panel.querySelector('.issue-list'); if (list) { list.feedbackpressPositioned = false; list.scrollTop = 0; }
  }
  root.append(pins, pageNotes, pageNoteDrop, highlight, toolbar, panel, tether, draftPin, composer, issuePopup, lightbox, identity);
  const interruptLocate = event => {
    if (!pageLeaving) listNavigationPending = false;
    // Reading the thread/list stops correction without re-enabling the page's scroll snap.
    if (event.composedPath().includes(host)) stopLocate();
    else cancelLocate();
  };
  for (const type of ['wheel', 'touchstart', 'pointerdown']) addEventListener(type, interruptLocate, { capture: true, passive: true });
  addEventListener('keydown', event => { if (!pageLeaving) listNavigationPending = false; if (event.key === 'Escape') cancelLocate(); else if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Tab'].includes(event.key)) interruptLocate(event); }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelLocate(); });
  root.addEventListener('scroll', event => { if (event.target.matches?.('.issue-list') && !panel.hidden) { captureListScroll(); saveView(); } }, { capture: true, passive: true });
  root.addEventListener('scroll', event => { if (event.target === issuePopup.querySelector('.issue-thread')) captureThreadScroll(); }, { capture: true, passive: true });
  root.addEventListener('scroll', queueScrollCues, { capture: true, passive: true });
  root.addEventListener('load', queueScrollCues, true);
  const tooltip = el('div', { id: 'fp-tooltip', class: 'fp-tooltip', role: 'tooltip', popover: 'manual', hidden: true });
  root.append(tooltip);
  const tooltipTargets = '[data-tooltip], [data-tooltip-shortcut], button[aria-keyshortcuts]:not(.popup-move, .popup-resize), button[type=submit]';
  let tooltipTarget = null, tooltipHideTimer;
  function hideTooltip() {
    clearTimeout(tooltipHideTimer);
    if (tooltipTarget) {
      const descriptions = (tooltipTarget.getAttribute('aria-describedby') || '').split(' ').filter(id => id && id !== tooltip.id);
      if (descriptions.length) tooltipTarget.setAttribute('aria-describedby', descriptions.join(' '));
      else tooltipTarget.removeAttribute('aria-describedby');
    }
    tooltipTarget = null;
    if (tooltip.hidePopover && tooltip.matches(':popover-open')) tooltip.hidePopover();
    tooltip.hidden = true;
  }
  function showTooltip(target, note) {
    clearTimeout(tooltipHideTimer);
    if (!target || target.disabled) return;
    if (target.classList.contains('sticky-note') && !target.classList.contains('is-expanded') && target.dataset.approximate !== 'true' && !note) { hideTooltip(); return; }
    const label = target.dataset.tooltip || target.getAttribute('aria-label') || target.textContent.trim();
    if (!label) return;
    const shortcut = target.dataset.tooltipShortcut || (target.type === 'submit' ? submitShortcut : (target.getAttribute('aria-keyshortcuts') || '').split(/\s+/).filter(Boolean).map(binding => binding.split('+').map(key => ({ Meta: '⌘', Control: 'Ctrl', Escape: 'Esc', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' }[key] || key)).join(' ')).join(' / '));
    hideTooltip(); tooltipTarget = target;
    (target.closest('dialog') || root).append(tooltip);
    const row = el('div', { class: 'tooltip-line' }, el('span', {}, label));
    if (shortcut) row.append(el('kbd', {}, shortcut));
    tooltip.replaceChildren(row);
    const detail = note ?? target.dataset.tooltipNote;
    if (detail) tooltip.append(el('small', {}, detail));
    target.setAttribute('aria-describedby', [target.getAttribute('aria-describedby'), tooltip.id].filter(Boolean).join(' '));
    tooltip.hidden = false;
    // The top layer avoids clipping inside scrolling panels and attachment dialogs.
    tooltip.showPopover?.();
    const rect = (target.matches('.sticky-note.is-expanded') ? target.querySelector('.pin-number') : target).getBoundingClientRect();
    const viewport = window.visualViewport;
    const left = (viewport?.offsetLeft || 0) + 8, top = (viewport?.offsetTop || 0) + 8;
    const right = left + (viewport?.width || innerWidth) - 16, bottom = top + (viewport?.height || innerHeight) - 16;
    const launcherGroup = target.closest('.launcher'), tools = target.closest('.panel-tools'), drawer = tools?.closest('.panel').getBoundingClientRect();
    const edge = drawer || rect, beside = (launcherGroup || tools) && edge.left - left - 9 >= 80, besideRight = tools && !beside && right - edge.right - 9 >= 80;
    tooltip.style.maxWidth = beside ? Math.min(280, edge.left - left - 9) + 'px' : besideRight ? Math.min(280, right - edge.right - 9) + 'px' : '';
    const width = tooltip.offsetWidth, height = tooltip.offsetHeight;
    if (beside || besideRight) {
      const y = Math.max(top, Math.min(rect.top + rect.height / 2 - height / 2, bottom - height));
      tooltip.dataset.side = beside ? 'left' : 'right';
      Object.assign(tooltip.style, { left: (beside ? edge.left - width - 9 : edge.right + 9) + 'px', top: y + 'px' });
      tooltip.style.setProperty('--tooltip-arrow', Math.max(12, Math.min(height - 12, rect.top + rect.height / 2 - y)) + 'px');
      return;
    }
    const anchor = launcherGroup?.getBoundingClientRect() || tools?.getBoundingClientRect() || rect;
    const above = anchor.top - height - 9 >= top;
    const x = Math.max(left, Math.min(rect.left + rect.width / 2 - width / 2, right - width));
    const y = Math.max(top, Math.min(above ? anchor.top - height - 9 : anchor.bottom + 9, bottom - height));
    tooltip.dataset.side = above ? 'above' : 'below';
    Object.assign(tooltip.style, { left: x + 'px', top: y + 'px' });
    tooltip.style.setProperty('--tooltip-arrow', Math.max(12, Math.min(width - 12, rect.left + rect.width / 2 - x)) + 'px');
  }
  root.addEventListener('pointerover', event => {
    if (event.pointerType === 'touch') return;
    const target = event.target.closest?.(tooltipTargets);
    if (target && !target.contains(event.relatedTarget)) showTooltip(target);
  });
  root.addEventListener('pointerout', event => {
    if (!tooltipTarget || !tooltipTarget.contains(event.target) || tooltipTarget.contains(event.relatedTarget)) return;
    const target = tooltipTarget;
    clearTimeout(tooltipHideTimer);
    tooltipHideTimer = setTimeout(() => { if (tooltipTarget === target && !target.matches(':hover')) hideTooltip(); }, 100);
  });
  function targetIssueShortcuts(id) {
    if (shortcutIssueId === id) return;
    shortcutIssueId = id;
    root.querySelectorAll('[data-status-action][aria-keyshortcuts]').forEach(control => control.removeAttribute('aria-keyshortcuts'));
    const active = id || selected?.id;
    if (!active) return;
    const controls = [...panel.querySelectorAll(`[data-issue="${active}"] [data-status-action]`), ...(selected?.id === active ? issuePopup.querySelectorAll('[data-status-action]') : [])];
    controls.forEach(control => control.setAttribute('aria-keyshortcuts', statusKeys[control.dataset.statusAction]));
  }
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    // Redraws and scrolling beneath a stationary mouse must not take control from the keyboard.
    if (lastPointer?.x === event.clientX && lastPointer?.y === event.clientY) return;
    lastPointer = { x: event.clientX, y: event.clientY };
    const node = event.composedPath().find(value => value instanceof Element);
    const issue = node?.getRootNode() === root && node.closest('[data-issue], [data-pin-issue], .issue-popup');
    targetIssueShortcuts(issue ? issue.dataset.issue || issue.dataset.pinIssue || selected?.id : null);
  }, { capture: true, passive: true });
  root.addEventListener('focusin', event => { const target = event.target.closest?.(tooltipTargets); if (target) showTooltip(target); else hideTooltip(); });
  root.addEventListener('focusout', hideTooltip);
  root.addEventListener('click', hideTooltip, true);
  root.addEventListener('scroll', hideTooltip, true);
  addEventListener('scroll', hideTooltip, { passive: true });
  addEventListener('resize', () => { hideTooltip(); root.querySelectorAll('.note-actions:popover-open').forEach(menu => menu.hidePopover()); });
  window.visualViewport?.addEventListener('resize', hideTooltip);
  window.visualViewport?.addEventListener('scroll', hideTooltip);
  new MutationObserver(() => { if (tooltipTarget && (!tooltipTarget.isConnected || tooltipTarget.disabled || tooltipTarget.closest('[hidden]'))) hideTooltip(); queueScrollCues(); }).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'disabled'] });
  const pendingRequests = new Map(), fileIds = new WeakMap();
  let syncRetryAt = 0;
  // WordPress is one transport; standalone hosts provide the same request contract.
  function wordpressTransport() {
    let nonceRefresh = null;
    return { async request(url, options) {
      const headers = { 'X-WP-Nonce': c.nonce, ...(c.authorId ? { 'X-FeedbackPress-Expected-Actor': c.authorId } : {}), ...(c.network ? { 'X-FeedbackPress-Network': c.network } : {}), ...options.headers };
      const send = () => fetch(url, { credentials: 'same-origin', ...options, headers });
      let response = await send();
      if (response.status === 403 && !c.userName && (await response.clone().json().catch(() => ({}))).code === 'rest_cookie_invalid_nonce') {
        if (headers['X-WP-Nonce'] === c.nonce) {
          if (!nonceRefresh) nonceRefresh = fetch(c.api + 'review-session', { credentials: 'same-origin', cache: 'no-store' })
            .then(async result => { const data = await result.json(); if (result.ok && data.config?.nonce && !data.config.userName && data.config.network === c.network) c.nonce = data.config.nonce; })
            .catch(() => {}).finally(() => { nonceRefresh = null; });
          await nonceRefresh;
        }
        if (headers['X-WP-Nonce'] !== c.nonce) { headers['X-WP-Nonce'] = c.nonce; response = await send(); }
      }
      return response;
    } };
  }
  const transport = c.transport || wordpressTransport();
  let writeTail = Promise.resolve(), uploadTail = Promise.resolve(), dispatchTail = Promise.resolve(), nextWriteAt = 0;
  async function api(path, options = {}) {
    if (c.needsProfile && path !== 'identity/profile') { withIdentity(() => location.reload()); throw new Error('Enter your name and email to continue.'); }
    const headers = { ...options.headers };
    const writes = options.method && options.method !== 'GET';
    if(writes&&!reviewAccess.can_create&&path==='issues')throw Error('New client tickets are paused. You can still reply to existing tickets.');
    const paced = writes && !path.startsWith('sync/');
    const mediaWrite = options.body instanceof FormData;
    let signature;
    if (writes) {
      const body = options.body;
      const identity = body instanceof FormData ? [...body.entries()].map(([key, value]) => {
        if (value instanceof File) { if (!fileIds.has(value)) fileIds.set(value, crypto.randomUUID()); return [key, fileIds.get(value)]; }
        return [key, value];
      }) : body;
      signature = path + '\n' + JSON.stringify(identity);
      if (!pendingRequests.has(signature)) pendingRequests.set(signature, crypto.randomUUID());
      headers['Idempotency-Key'] = options.requestId || pendingRequests.get(signature);
    }
    if (options.body && !(options.body instanceof FormData)) { headers['Content-Type'] = 'application/json'; options.body = JSON.stringify(options.body); }
    const [route, query] = path.split('?');
    const requestUrl = new URL(c.api + route);
    for (const [key, value] of new URLSearchParams(query || '')) requestUrl.searchParams.set(key, value);
    const send = async () => {
      if (paced) {
        const dispatch = dispatchTail.catch(() => {}).then(async () => {
          while (nextWriteAt > performance.now()) await new Promise(resolve => setTimeout(resolve, nextWriteAt - performance.now()));
          nextWriteAt = performance.now() + (c.userName ? 120 : 550);
        });
        dispatchTail = dispatch; await dispatch;
      }
      let response;
      try { response = await transport.request(requestUrl, { ...options, headers }); }
      catch (error) { error.feedbackpressTransport = true; throw error; }
      if (response.status === 429) {
        const retry = response.headers.get('Retry-After'), seconds = Number(retry);
        const delay = retry && Number.isFinite(seconds) ? seconds * 1000 : retry ? Date.parse(retry) - Date.now() : 60000;
        nextWriteAt = Math.max(nextWriteAt, performance.now() + (Number.isFinite(delay) ? Math.max(0, delay) : 60000));
        syncRetryAt = Math.max(syncRetryAt, Date.now() + (Number.isFinite(delay) ? Math.max(0, delay) : 60000));
      }
      return response;
    };
    const pending = paced ? (mediaWrite ? uploadTail : writeTail).catch(() => {}).then(send) : send();
    if (paced) { if (mediaWrite) uploadTail = pending.catch(() => {}); else writeTail = pending.catch(() => {}); }
    let response = await pending;
    const currentActor = response.headers.get('X-FeedbackPress-Actor-Id');
    if (c.privateNotes && currentActor !== null && currentActor !== (c.authorId || '')) {
      c.privateNotes = false; ownRevisions.clear(); privateIssueIds.clear(); pendingRequests.clear(); try { sessionStorage.removeItem(revisionsKey); } catch (_) {} for (const [id,job] of sharedJobs) if (job.private) sharedJobs.delete(id); renderJobs(); privateNotes.clear(); pendingPrivacy.clear(); privateReplyCounts.clear(); replyCountRequest++; privateEditDrafts.clear(); editDrafts.clear(); replyDrafts.clear(); replyFiles.clear();
      projectCounts = null; statusCounts = null; countedStatuses.clear(); issueCache.clear(); issues = []; pageIssues = []; selected = null; collapsedPages.clear(); sharedPagePaths.clear(); collapsedDates.clear(); sharedDateKeys.clear(); cacheDenied = true; notesRequest++;
      clearAttachments(true); clearEnvironments(); clearSharing(); dismissInterface(); issuePopup.replaceChildren();
      try { sessionStorage.removeItem(cacheKey); } catch (_) {}
      const error = new Error('Your ' + (c.identityLabel || 'WordPress') + ' identity changed. Reload this page to continue.'); error.status = 403; message(error.message); throw error;
    }
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      if (response.status === 404 && !writes) { const gone = route.match(/^issues\/([a-f0-9-]{36})(?:\/notes)?$/)?.[1]; if (gone) forgetIssue(gone); }
      if (signature && response.status >= 400 && response.status < 500 && ![408, 429].includes(response.status)) pendingRequests.delete(signature);
      const verificationRequired = data.code === 'email_verification_required';
      if (verificationRequired) { c.verifiedReviewer = null; actorId = ''; actorRequest = null; }
      const creationPaused=data.code==='feedback_paused', ownerDenied=route==='review-access'&&data.code==='account_owner_required';
      if(creationPaused||ownerDenied)applyReviewAccess({paused:creationPaused||reviewAccess.paused,account_owner:false,can_create:!creationPaused&&!reviewAccess.paused});
      if ([401, 403].includes(response.status) && !route.includes('/notes') && route !== 'reply-counts' && !verificationRequired && route !== 'identity/verification' && !creationPaused && !ownerDenied && !(route.startsWith('admin/') && response.status === 403)) {
        cancelLocate(); issueCache.clear(); collapsedPages.clear(); sharedPagePaths.clear(); collapsedDates.clear(); sharedDateKeys.clear(); clearAttachments(true); cacheDenied = true;
        if (cacheSaveTimer !== null) clearTimeout(cacheSaveTimer); cacheSaveTimer = null;
        try { sessionStorage.removeItem(cacheKey); } catch (_) {}
        issues = []; pageIssues = []; selected = null; statusCounts = null; projectCounts = null; countedStatuses.clear(); knownIssues = null; notesRequest++; privateNotes.clear(); pendingPrivacy.clear(); privateReplyCounts.clear(); replyCountRequest++; privateEditDrafts.clear(); editDrafts.clear(); threadScrolls.clear(); issuePopup.replaceChildren();
        listLoading = false; listError = data.message || 'Feedback access changed. Refresh this page.';
        mentionData = null; closeMentionMenu();
        clearEnvironments(); clearSharing();
        restoringList = false; listLoaded = false; total = 0; issuePopup.hidden = true; tether.hidden = true;
        if (open) render(); drawPins();
      }
      const error = new Error(data.message || `Request failed (${response.status}). Try again.`); error.status = response.status; throw error;
    }
    if (!writes) {
      if (route.startsWith('issues') && !route.includes('/notes')) cacheResponse(await response.clone().json().catch(() => null));
      return response;
    }
    // Keep the key until the complete JSON acknowledgment arrives, including uploads.
    const data = await response.json(); pendingRequests.delete(signature);
    if (!route.includes('/notes')) cacheResponse(data);
    if (!path.startsWith('identity') && !path.startsWith('sync/')) { localWriteVersion++; activity(); }
    return { json: async () => data };
  }
  function message(text) { notice.replaceChildren(el('span', {}, text), button('Dismiss', () => { notice.hidden = true; positionDraft(); }, { class: 'notice-close' })); notice.hidden = false; positionDraft(); }
  function remember(value, address = email) {
    if (!c.userName && address.trim() !== email) { actorId = ''; actorRequest = null; }
    email = address.trim();
    name = value.trim();
    if (!c.userName && email) document.cookie = 'feedbackpress_email=' + encodeURIComponent(email) + '; Max-Age=31536000; Path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    if (!c.userName) document.cookie = 'feedbackpress_name=' + encodeURIComponent(name) + '; Max-Age=31536000; Path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
  }
  function ensureActor() {
    if (actorId || c.userName) return Promise.resolve(actorId);
    if (!actorRequest) actorRequest = api('identity', { method: 'POST', body: { author: name, author_email: email } }).then(response => response.json()).then(person => { actorId = person.author_id; return actorId; }).catch(error => { actorRequest = null; throw error; });
    return actorRequest;
  }
  let verificationSequence = 0, verificationTimer = null;
  function stopVerification() {
    verificationSequence++;
    if (verificationTimer !== null) clearTimeout(verificationTimer);
    verificationTimer = null;
  }
  function identified() { return !c.needsProfile && name && (c.userName || (c.verifiedReviewer && c.verifiedReviewer.email === email.toLowerCase())); }
  function withReadAccess(action) { return c.needsProfile ? withIdentity(action) : action(); }
  function withIdentity(action) {
    if (busy) return;
    if (identified()) {
      if (!c.userName && !actorId) ensureActor().then(() => { if (selected && !busy && !root.activeElement?.matches('input,textarea,select')) renderIssue(); else if (selected) deferredIssueRender = true; }).catch(() => {});
      return action();
    }
    stopVerification();
    identity.replaceChildren(el('header', {}, el('h2', {}, c.needsProfile ? 'Who are you?' : 'Choose how to continue'), button(icon('close'), () => { stopVerification(); identity.hidden = true; launcher.focus(); }, { class: 'fp-icon-button', 'aria-label': 'Dismiss name prompt', 'aria-keyshortcuts': 'Escape' })));
    const input = el('input', { name: 'author', 'aria-label': 'Your name', required: true, maxlength: 120, autocomplete: 'name', placeholder: 'Your name' }); input.value = name;
    const mail = el('input', { name: 'email', type: 'email', required: true, maxlength: 254, autocomplete: 'email', placeholder: 'Email address', 'aria-label': 'Email address' }); mail.value = email;
    let login = null;
    if (c.needsProfile) identity.append(el('p', { class: 'subtle' }, 'Your WordPress profile needs a name and valid email address. Save them to continue with feedback.'));
    if (c.loginUrl && !c.needsProfile) {
      const url = new URL(c.loginUrl); url.searchParams.set('redirect_to', location.href);
      login = el('a', { class: 'identity-login fp-primary', href: url.href }, 'Log in to this site');
      identity.append(login, el('p', { class: 'identity-guest-label subtle' }, 'Or verify your email to continue'));
    }
    const status = el('p', { class: 'subtle verification-status', role: 'status', hidden: true });
    const submit = el('button', { type: 'submit', class: login ? 'fp-quiet' : 'fp-primary' }, c.needsProfile ? 'Save and continue' : 'Send verification email');
    let request = null, sending = false;
    const check = async sequence => {
      if (sequence !== verificationSequence || identity.hidden || !request) return;
      if (request.expires < Date.now()) { stopVerification(); status.textContent = 'Verification expired. Send another email.'; return; }
      if (!document.hidden) {
        try {
          const data = await (await api('identity/verification')).json();
          if (sequence !== verificationSequence || identity.hidden) return;
          if (data.verified && data.reviewer?.email === request.email) {
            c.verifiedReviewer = data.reviewer; remember(data.reviewer.name, data.reviewer.email); actorId = data.reviewer.id || ''; actorRequest = null;
            stopVerification(); identity.hidden = true; withIdentity(action); return;
          }
        } catch (error) { if (cacheDenied || [401,403].includes(error.status)) { stopVerification(); status.textContent = error.message; return; } }
      }
      verificationTimer = setTimeout(() => check(sequence), 2500);
    };
    const form = el('form', { onsubmit: async event => {
      event.preventDefault(); if (sending || !input.value.trim() || !form.reportValidity()) return;
      const address = mail.value.trim().toLowerCase();
      if (c.needsProfile) {
        sending = true; submit.disabled = true; input.disabled = true; mail.disabled = true; status.hidden = false; status.textContent = 'Saving your WordPress profile…';
        try {
          await api('identity/profile', { method: 'POST', body: { author: input.value.trim(), author_email: address } });
          location.reload();
        } catch (error) { status.textContent = error.message; }
        finally { sending = false; submit.disabled = false; input.disabled = false; mail.disabled = false; }
        return;
      }
      if (!request || request.email !== address || request.name !== input.value.trim() || request.sent) request = { id: crypto.randomUUID(), email: address, name: input.value.trim(), expires: Date.now() + 15 * 60000 };
      const attempt = verificationSequence;
      sending = true; submit.disabled = true; input.disabled = true; mail.disabled = true; status.hidden = false; status.textContent = 'Sending verification email…';
      try {
        await api('identity/verification', { method: 'POST', requestId: request.id, body: { author: request.name, author_email: request.email, path: location.pathname + location.search, return: /^#feedbackpress=[a-f0-9-]{36}$/.test(location.hash) ? location.hash.slice(1) : '' } });
        if (attempt !== verificationSequence || identity.hidden) return;
        remember(request.name, request.email); request.sent = true; status.textContent = 'Check your email, then return here. Your draft is kept.'; submit.textContent = 'Send again';
        stopVerification(); const sequence = verificationSequence; check(sequence);
      } catch (error) { status.textContent = error.message; }
      finally { sending = false; submit.disabled = false; input.disabled = false; mail.disabled = false; }
    } }, el('label', {}, 'Name', input), el('label', {}, 'Email', mail), submit, status);
    form.addEventListener('input', () => { if (request && request.email === mail.value.trim().toLowerCase() && request.name === input.value.trim()) return; stopVerification(); request = null; status.hidden = true; submit.textContent = c.needsProfile ? 'Save and continue' : 'Send verification email'; });
    identity.append(form); identity.hidden = false; (login || input).focus();
  }
  function toggle(value) {
    if (busy) return;
    if (!value) { imageDropJob = null; setEnvironments(false); setSharing(false, false); } clearImageDrop();
    captureListScroll();
    issueRequest++; openingIssue = 0; closeDraft(); cancelPick(); identity.hidden = true; notice.hidden = true; open = value;
    if (value) prepareListReveal(); panel.hidden = !value; viewButton.setAttribute('aria-expanded', String(value));
    updateChrome(); drawPins(); positionDraft();
    if (value) { render(); load(null, true); if (syncReady) syncActivity(true); } else { panel.removeAttribute('data-continuing'); viewButton.focus(); }
  }
  function clearImageDrop() {
    clearTimeout(imageDropTimer);
    imageDropTarget?.classList.remove('image-drop-active', 'image-drop-blocked');
    imageDropTarget?.querySelector(':scope > .image-drop-hint')?.remove(); imageDropTarget = null;
  }
  function imageDropInfo(event) {
    if (![...(event.dataTransfer?.types || [])].includes('Files') || lightbox.open || !identity.hidden) return null;
    const surface = event.composedPath().find(node => node instanceof Element && (node === composer || node.matches('.issue-row, .issue-popup')));
    if (!surface || surface.hidden) return null;
    if (surface === composer) return draft ? { surface, draft: true, blocked: busy ? 'Finish the current action before attaching files.' : '' } : null;
    const id = surface === issuePopup ? selected?.id : surface.dataset.issue;
    const issue = issueCache.get(id)?.issue || issues.find(item => item.id === id) || (selected?.id === id ? selected : null);
    if (!issue) return null;
    const blocked = privateReply.has(id) ? 'Switch off Private note to attach shared files.' : issue.pending ? 'Wait for this issue to finish saving.' : busy ? 'Finish the current action before attaching files.' : '';
    return { surface, issue, blocked };
  }
  root.addEventListener('dragover', event => {
    const info = imageDropInfo(event);
    if (!info) { clearImageDrop(); return; }
    event.preventDefault(); event.stopPropagation(); event.dataTransfer.dropEffect = info.blocked ? 'none' : 'copy';
    if (imageDropTarget !== info.surface || imageDropTarget.classList.contains('image-drop-blocked') !== Boolean(info.blocked)) {
      clearImageDrop(); imageDropTarget = info.surface;
      imageDropTarget.classList.add('image-drop-active'); imageDropTarget.classList.toggle('image-drop-blocked', Boolean(info.blocked));
      imageDropTarget.append(el('div', { class: 'image-drop-hint', role: 'status' }, icon('image'), el('strong', {}, info.blocked || (info.draft ? 'Drop files to attach to this ticket' : imageDropJob?.issueId === info.issue.id ? 'Add files to this reply' : 'Drop files to reply to #' + info.issue.number)), el('small', {}, info.blocked ? 'No files will be attached.' : info.draft ? 'Uploads when you submit · 15 MiB per file' : 'Shared attachment reply · 15 MiB per file')));
    }
    clearTimeout(imageDropTimer); imageDropTimer = setTimeout(clearImageDrop, 1200);
  });
  root.addEventListener('dragleave', event => { if (!(event.relatedTarget instanceof Node) || !imageDropTarget?.contains(event.relatedTarget)) clearImageDrop(); });
  root.addEventListener('drop', event => {
    const info = imageDropInfo(event); clearImageDrop(); if (!info) return;
    event.preventDefault(); event.stopPropagation();
    if (info.blocked) return message(info.blocked);
    const files = [...event.dataTransfer.files];
    if (!files.length) return;
    if (info.draft) { composer.querySelector('form')?.feedbackpressAddFiles(files); return; }
    const invalid = files.map(attachmentError).find(Boolean);
    if (invalid) return message(invalid);
    const id = info.issue.id;
    withIdentity(() => {
      if (cacheDenied || privateReply.has(id)) return;
      const current = issueCache.get(id)?.issue || info.issue;
      if (imageDropJob?.issueId === id) {
        const job = imageDropJob;
        job.files.push(...files.map(file => ({ file, key: crypto.randomUUID(), screenshot: false })));
        if (job.phase === 'done') job.phase = 'files'; delete job.error;
        sharedJobs.set(job.id, job); renderJobs();
        storeJob(job).catch(error => { job.error = error.message; renderJobs(); }); executeJob(job);
      } else imageDropJob = enqueueShared('reply', `issues/${id}/replies`, { author: name, author_email: email, body: '', mentions: [], attachment_only: true, revision: current.revision }, files);
    });
  });
  addEventListener('dragend', clearImageDrop); addEventListener('blur', clearImageDrop);
  let pagePinsRead = null, pagePinsKey = '', pagePinsAt = 0;
  function loadPagePins(statusFilter) {
    const key = JSON.stringify([statusFilter, search.trim(), localWriteVersion]);
    if (pagePinsRead && key === pagePinsKey && Date.now() - pagePinsAt < 60000) return pagePinsRead;
    pagePinsKey = key; pagePinsAt = Date.now();
    const pending = readPagePins(statusFilter).catch(error => { if (pagePinsRead === pending) pagePinsRead = null; throw error; });
    pagePinsRead = pending; return pending;
  }
  async function readPagePins(statusFilter) {
    const result = [];
    const params = new URLSearchParams({ path: pagePath, order: 'created_asc' });
    if (search.trim()) params.set('search', search.trim());
    params.set('status', statusFilter.join(',') || 'none');
    for (let page = 1; ; page++) {
      params.set('page', String(page));
      const data = await (await api('issues?' + params)).json();
      result.push(...data.issues);
      if (result.length >= data.total || !data.issues.length) return result;
    }
  }
  async function load(focus = null, preserveOrder = false) {
    clearTimeout(searchTimer);
    const ticket = ++requestNumber;
    const params = new URLSearchParams({ page: String(listPage), order: sort, group: grouping });
    if (scope === 'current') params.set('path', pagePath);
    if (search.trim()) params.set('search', search.trim());
    if (typeof focus === 'string') params.set('focus', focus);
    params.set('status', filter.join(',') || 'none');
    try {
      // A sync response cannot stand in for the first filtered, paginated list read.
      const restoring = restoringList, restoreOrder = keepListOrder, retained = preserveOrder && keepListOrder && listLoaded && !restoring;
      listLoading = !retained && !restoring; listError = '';
      panel.querySelector('.issue-list')?.setAttribute('aria-busy', String(listLoading || Boolean(openingIssue) || !stylesReady));
      if (open && !draft && !issues.length) render();
      const pinRead = loadPagePins(filter).then(currentPins => {
        if (ticket !== requestNumber || cacheDenied) return;
        pageIssues = currentPins.map(optimisticIssue); for (const job of sharedJobs.values()) showPendingCreate(job); drawPins(); positionDraft();
      });
      const [data] = await Promise.all([retained ? null : (async () => (await api('issues?' + params)).json())(), pinRead]); if (ticket !== requestNumber || cacheDenied) return;
      listLoading = false;
      if (data) {
        if (restoring && restoreOrder && data.page === listPage) {
          const current = new Map(data.issues.map(issue => [issue.id, issue]));
          issues = issues.filter(issue => current.has(issue.id) || issue.pending).map(issue => optimisticIssue(current.get(issue.id) || issue));
        } else { issues = data.issues.map(optimisticIssue); total = data.total; listPage = data.page; keepListOrder = false; }
        if (validProjectCounts(data.project_counts)) projectCounts = { ...data.project_counts };
        if (data.status_counts || validProjectCounts(data.project_counts)) {
          if (data.status_counts) statusCounts = { ...data.status_counts }; countedStatuses.clear();
          for (const { issue } of issueCache.values()) countedStatuses.set(issue.id, { status: issue.status, matches: matchesListSearch(issue) });
          for (const { issue } of issueCache.values()) updateStatusCount(optimisticIssue(issue));
        }
        listLoaded = true; restoringList = false; loadedListSignature = listSignature();
      }
      for (const job of sharedJobs.values()) showPendingCreate(job);
      saveView();
      if (open && !draft) render(); updateNavigation(); drawPins(); positionDraft();
    } catch (error) { if (ticket === requestNumber) { listLoading = false; listError = error.message; if (open) render(); if (!open || issues.length) message(error.message); } }
  }
  function statusControl(issue, place, change = null) {
    const actions = Object.entries(labels).map(([status, label]) => {
      const current = status === issue.status;
      const action = button(icon(status === 'done' ? 'check' : status), () => { if (!change) targetIssueShortcuts(issue.id); if (!current) { if (change) change(status); else setStatus(issue, status, action); } }, {
        class: 'fp-icon-button status-action status-' + status + (current ? ' is-current' : ''),
        'aria-pressed': String(current), disabled: Boolean(issue.pending),
        'data-status-action': status,
        'data-tooltip-shortcut': change ? null : statusKeys[status],
        'aria-label': change ? `New issue status: ${label}` : `Set issue ${issue.number} to ${label}`,
        'aria-keyshortcuts': !change && (shortcutIssueId || selected?.id) === issue.id ? statusKeys[status] : null,
        title: label
      });
      return action;
    });
    return el('div', { class: 'status-controls ' + place, 'data-status': issue.status },
      el('div', { class: 'status-actions', role: 'group', 'aria-label': change ? 'New issue status' : `Change status for issue ${issue.number}` }, ...actions));
  }
  function matchesSearch(issue) {
    const text = [issue.title || '', issue.body || '', issue.target?.text_change?.original || '', issue.target?.text_change?.proposed || '', ...(issue.activity || []).map(event => event.payload?.body || '')].join(' ').toLocaleLowerCase();
    return search.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean).every(term => text.includes(term));
  }
  function matchesScope(issue) { return scope === 'all' || issue.path === pagePath; }
  function matchesListSearch(issue) { return matchesScope(issue) && matchesSearch(issue); }
  function updateStatusCount(issue) {
    const before = countedStatuses.get(issue.id), matches = matchesListSearch(issue);
    if (projectCounts) {
      if (issue.visibility === 'private') projectCounts.contains_private = true;
      if (before && before.status !== issue.status) {
        const previous = before.status === 'done' ? 'closed' : 'open', next = issue.status === 'done' ? 'closed' : 'open';
        if (previous !== next) { projectCounts[previous] = Math.max(0, projectCounts[previous] - 1); projectCounts[next]++; }
      }
      if (!before && [...sharedJobs.values()].some(job => job.kind === 'create' && job.issueId === issue.id)) projectCounts[issue.status === 'done' ? 'closed' : 'open']++;
    }
    if (statusCounts && before && (before.status !== issue.status || before.matches !== matches)) {
      if (before.matches) statusCounts[before.status] = Math.max(0, statusCounts[before.status] - 1);
      if (matches) statusCounts[issue.status]++;
    }
    if (statusCounts && !before && matches && [...sharedJobs.values()].some(job => job.kind === 'create' && job.issueId === issue.id)) statusCounts[issue.status]++;
    countedStatuses.set(issue.id, { status: issue.status, matches });
    paintStatusCounts();
  }
  function validProjectCounts(counts) { return counts && ['open', 'closed'].every(key => Number.isSafeInteger(counts[key]) && counts[key] >= 0) && typeof counts.contains_private === 'boolean'; }
  function projectCountLabel(kind) {
    if (!projectCounts) return kind === 'open' ? listError ? 'Counts unavailable' : 'Loading…' : '';
    const count = projectCounts[kind]; return `${count.toLocaleString()} ${kind} ${count === 1 ? 'issue' : 'issues'}`;
  }
  function paintProjectCounts() {
    const openCount = panel.querySelector('.open-issue-count'), closedCount = panel.querySelector('.closed-issue-count');
    if (openCount) openCount.textContent = projectCountLabel('open');
    if (closedCount) { closedCount.textContent = projectCountLabel('closed'); closedCount.hidden = !projectCounts; }
    scheduleCacheSave();
  }
  function removeStatusCount(id) {
    const before = countedStatuses.get(id); if (!before) return;
    if (statusCounts && before.matches) statusCounts[before.status] = Math.max(0, statusCounts[before.status] - 1);
    if (projectCounts) { const key = before.status === 'done' ? 'closed' : 'open'; projectCounts[key] = Math.max(0, projectCounts[key] - 1); }
    countedStatuses.delete(id); paintStatusCounts();
  }
  function paintStatusCounts() {
    paintProjectCounts();
    if (!statusCounts) return;
    panel.querySelectorAll('[data-count-status]').forEach(node => { node.textContent = statusCounts[node.dataset.countStatus]; });
    panel.querySelectorAll('[data-filter-status]').forEach(node => node.setAttribute('aria-description', `${statusCounts[node.dataset.filterStatus]} matching issues`));
  }
  function filterSummary() {
    return filter.length === Object.keys(labels).length ? 'All statuses' : `${filter.length} status${filter.length === 1 ? '' : 'es'}`;
  }
  function closeStatusFilter(restoreFocus = false) {
    filterOpen = false;
    try { localStorage.setItem(filterDisclosureKey, 'false'); } catch (_) {}
    const trigger = panel.querySelector('.status-filter-trigger');
    const options = panel.querySelector('.status-filter-options');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
    if (options) options.hidden = true;
    if (restoreFocus) trigger?.focus();
  }
  function paintStatusFilter() {
    const trigger = panel.querySelector('.status-filter-trigger'), summary = filterSummary();
    trigger.querySelector('.filter-summary').textContent = summary;
    trigger.dataset.tooltip = summary;
    trigger.dataset.selectedCount = filter.length + '/' + Object.keys(labels).length;
    for (const input of panel.querySelectorAll('[data-filter-status]')) input.checked = filter.includes(input.dataset.filterStatus);
  }
  function statusFilterControl() {
    const options = el('fieldset', { id: 'fp-status-options', class: 'status-filter-options', hidden: !filterOpen }, el('legend', { class: 'visually-hidden' }, 'Visible statuses'));
    for (const [status, label] of Object.entries(labels)) {
      const input = el('input', { type: 'checkbox', checked: filter.includes(status), 'data-filter-status': status, 'aria-description': statusCounts ? `${statusCounts[status]} matching issues` : 'Count loading', onchange: event => {
        filter = Object.keys(labels).filter(value => value === status ? event.target.checked : filter.includes(value));
        listPage = 1; resetListScroll(); saveView();
        paintStatusFilter();
        load();
      } });
      input.setAttribute('aria-label', label);
      options.append(el('label', { class: 'filter-option', 'data-status': status, 'data-tooltip': label }, input, icon(status === 'done' ? 'check' : status), el('span', { class: 'status-count', 'data-count-status': status, 'aria-hidden': 'true' }, statusCounts ? String(statusCounts[status]) : '…')));
    }
    const trigger = button(el('span', { class: 'filter-summary' }, filterSummary()), () => {
      filterOpen = !filterOpen; options.hidden = !filterOpen; trigger.setAttribute('aria-expanded', String(filterOpen));
      try { localStorage.setItem(filterDisclosureKey, String(filterOpen)); } catch (_) {}
    }, { class: 'status-filter-trigger', 'aria-label': 'Filter statuses', 'aria-expanded': String(filterOpen), 'aria-controls': 'fp-status-options', 'data-selected-count': `${filter.length}/${Object.keys(labels).length}`, title: filterSummary() });
    trigger.append(icon('chevron'));
    return { trigger: el('div', { class: 'status-filter' }, trigger), options };
  }
  function render() {
    if (listNavigationPending) return;
    if (!cacheDenied && panel.querySelector('.note-actions:popover-open')) { deferredListRender = true; return; }
    deferredListRender = false;
    captureListScroll();
    rowPreviewObserver?.disconnect(); rowPreviewQueue.clear();
    updateChrome();
    const searchInput = panel.querySelector('.issue-search');
    const searchSelection = root.activeElement === searchInput && searchInput ? [searchInput.selectionStart, searchInput.selectionEnd, searchInput.selectionDirection] : null;
    const focusedStatus = root.activeElement?.dataset.filterStatus;
    const focusedTrigger = root.activeElement?.classList.contains('status-filter-trigger');
    const focusedView = root.activeElement?.getAttribute('aria-label');
    const changeView = () => {
      try { localStorage.setItem(viewKey, JSON.stringify({ sort, scope, grouping })); } catch (_) {}
      listPage = 1; resetListScroll(); saveView(); load();
    };
    const order = el('select', { 'aria-label': 'Order issues', 'data-tooltip': 'Order issues: ' + sortLabels[sort], onchange: event => {
      sort = event.target.value; scope = 'all'; grouping = 'none'; pages.value = 'list';
      if (sort.startsWith('completed_') && !filter.includes('done')) { filter = [...filter, 'done']; paintStatusFilter(); }
      changeView();
    } }, ...Object.entries(sortLabels).map(([value, label]) => el('option', { value }, label))); order.value = sort;
    const orderControl = el('span', { class: 'order-control' }, icon('sort'), order);
    const heading = el('header', { class: 'panel-header' }, panelBrand,
      el('div', { class: 'panel-heading', 'aria-live': 'polite', 'aria-atomic': 'true' }, el('span', { class: 'issue-count open-issue-count' }, projectCountLabel('open')), el('span', { class: 'issue-count closed-issue-count', hidden: !projectCounts }, projectCountLabel('closed'))),
      el('div', { class: 'panel-actions' }, button(icon('plus'), () => withIdentity(startPick), { class: 'fp-icon-button', 'aria-label': 'Leave feedback', title: 'Leave feedback', disabled:!reviewAccess.can_create, 'data-tooltip-shortcut': 'C', 'aria-keyshortcuts': 'C' }), button(icon('text'),()=>withIdentity(()=>startPick(true)),{class:'fp-icon-button','aria-label':'Change text',title:'Change text',disabled:!reviewAccess.can_create,'data-tooltip-shortcut':'T','aria-keyshortcuts':'T'}), button(icon('close'), () => toggle(false), { class: 'fp-icon-button', 'aria-label': 'Dismiss issues', 'data-tooltip-shortcut': 'V', 'aria-keyshortcuts': 'V' })));
    const searchField = el('input', { type: 'search', class: 'issue-search', 'aria-label': 'Search issues and replies', placeholder: 'Search…', value: search, oninput: event => {
      search = event.target.value; listPage = 1; resetListScroll(); saveView(); requestNumber++;
      clearTimeout(searchTimer); searchTimer = setTimeout(() => load(), 200);
    } });
    const pages = el('select', { 'aria-label': 'Issue page view', onchange: event => { scope = event.target.value === 'current' ? 'current' : 'all'; grouping = event.target.value === 'paged' ? 'page' : 'none'; changeView(); } }, el('option', { value: 'list' }, 'Issues by date'), el('option', { value: 'paged' }, 'Issues by page'), el('option', { value: 'current' }, 'Current page')); pages.value = scope === 'current' ? 'current' : grouping === 'page' ? 'paged' : 'list';
    const list = el('div', { class: 'issue-list', 'data-grouping': grouping, 'aria-busy': String(listLoading || Boolean(openingIssue) || !stylesReady) });
    const statuses = statusFilterControl();
    panelContents.replaceChildren(el('div', { class: 'panel-tools' }, heading, el('div', { class: 'list-controls' }, el('div', { class: 'search-field' }, icon('search'), searchField), el('div', { class: 'filters' }, pages, statuses.trigger), orderControl), statuses.options), list);
    if (!issues.length) {
      if (listLoading) list.append(el('div', { class: 'list-placeholder', role: 'status', 'aria-label': 'Loading issues', style: hasListPosition ? `padding-top:${listScroll}px;min-height:${listScroll + innerHeight}px` : null }, ...Array.from({ length: 3 }, () => el('div', {}, el('span'), el('span'), el('span')))));
      else if (listError) list.append(el('div', { class: 'empty', role: 'status' }, el('p', { class: 'subtle' }, listError), button('Try again', () => load(), { class: 'fp-quiet' })));
      else list.append(el('p', { class: 'empty subtle' }, search.trim() ? 'No issues match this search and status filter.' : 'No issues match this filter.'));
    }
    let path = null, day = null, rows = list, groupIndex = 0;
    for (const issue of issues) {
      if (issue.visibility !== 'private') sharedPagePaths.add(issue.path);
      if (grouping === 'page' && path !== issue.path) {
        path = issue.path;
        const groupPath = path, name = issue.page_title || 'Page', id = 'fp-page-rows-' + ++groupIndex;
        rows = el('div', { class: 'page-rows-content' });
        const collapsed = collapsedPages.has(path);
        const fold = el('div', { id, class: 'page-rows', inert: collapsed, 'aria-hidden': String(collapsed), ontransitionend: event => { if (event.target === event.currentTarget) { captureListScroll(); saveView(); queueScrollCues(); } } }, rows);
        const toggle = button(icon('chevron'), () => setGroupCollapsed('page', groupPath, !collapsedPages.has(groupPath)), { class: 'page-toggle', 'aria-expanded': String(!collapsed), 'aria-controls': id, 'aria-label': 'Toggle issues for ' + name });
        list.append(el('section', { class: 'page-group', 'data-page-path': path }, el('div', { class: 'page-heading' }, toggle, el('div', { class: 'page-heading-copy' }, el('h3', { class: 'page-title' }, name), el('a', { class: 'page-url', href: c.home + path, onclick: event => { if (groupPath !== pagePath && !event.defaultPrevented && !event.button && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) preserveListNavigation(); } }, pageLabel(path)))), fold));
      } else if (grouping !== 'page') {
        const { key, label } = issueDateGroup(issue);
        if (issue.visibility !== 'private') sharedDateKeys.add(key);
        if (day !== key) {
          day = key; rows = el('div', { class: 'date-rows-content' });
          const id = 'fp-date-rows-' + ++groupIndex, collapsed = collapsedDates.has(key);
          const fold = el('div', { id, class: 'date-rows', inert: collapsed, 'aria-hidden': String(collapsed), ontransitionend: event => { if (event.target === event.currentTarget) { captureListScroll(); saveView(); queueScrollCues(); } } }, rows);
          const toggle = button(icon('chevron'), () => setGroupCollapsed('date', key, !collapsedDates.has(key)), { class: 'date-toggle', 'aria-expanded': String(!collapsed), 'aria-controls': id, 'aria-label': 'Toggle issues: ' + label });
          list.append(el('section', { class: 'date-group', 'data-date-key': key }, el('div', { class: 'date-heading' }, toggle, el('h3', { class: 'date-title' }, label)), fold));
        }
      }
      rows.append(issueRow(issue));
    }
    if (selected && matchesScope(selected) && !listLoading && !issues.some(issue => issue.id === selected.id)) list.append(el('small', { class: 'outside-filter' }, 'Selected issue outside this list'), issueRow(selected));
    if (total > 50) panelContents.append(el('nav', { class: 'actions pagination', 'aria-label': 'Issue pages' }, button(icon('previous'), () => { listPage--; resetListScroll(); load(); }, { class: 'fp-icon-button', 'aria-label': 'Previous list page', disabled: listPage <= 1 }), el('small', {}, `${listPage} / ${Math.ceil(total / 50)}`), button(icon('next'), () => { listPage++; resetListScroll(); load(); }, { class: 'fp-icon-button', 'aria-label': 'Next list page', disabled: listPage * 50 >= total })));
    // Keep the saved range through loading, then restore the same reading row after layout changes.
    if (issues.length || listLoading) restoreListScroll(list);
    if (filterOpen && focusedStatus) panel.querySelector(`[data-filter-status="${focusedStatus}"]`)?.focus();
    else if (focusedTrigger) panel.querySelector('.status-filter-trigger')?.focus();
    else if (['Issue page view', 'Order issues'].includes(focusedView)) panel.querySelector(`[aria-label="${focusedView}"]`)?.focus({ preventScroll: true });
    else if (searchSelection) { searchField.focus({ preventScroll: true }); searchField.setSelectionRange(...searchSelection); }
  }
  function issueDateGroup(issue) {
    const field = sort.split('_')[0] + '_at', date = new Date(issue[field] ?? ''), valid = !Number.isNaN(date.valueOf());
    return { key: field + ':' + (valid ? `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}` : 'unknown'), label: valid ? { created_at: 'Created', updated_at: 'Last edited', completed_at: 'Completed' }[field] + ' on ' + issueDayFormat.format(date) : 'Date unavailable' };
  }
  function issueGroupCollapsed(issue) { return grouping === 'page' ? collapsedPages.has(issue.path) : collapsedDates.has(issueDateGroup(issue).key); }
  function setGroupCollapsed(kind, key, collapsed) {
    const folds = kind === 'page' ? collapsedPages : collapsedDates;
    if (collapsed) folds.add(key); else folds.delete(key);
    for (const group of panel.querySelectorAll('.' + kind + '-group')) if (group.dataset[kind === 'page' ? 'pagePath' : 'dateKey'] === key) {
      const rows = group.querySelector('.' + kind + '-rows');
      rows.inert = collapsed; rows.setAttribute('aria-hidden', String(collapsed));
      group.querySelector('.' + kind + '-toggle').setAttribute('aria-expanded', String(!collapsed));
    }
    captureListScroll(); saveView(); queueScrollCues();
  }
  function pageLabel(path) { return path === '/' ? c.home.replace(/^https?:\/\//i, '').replace(/\/$/, '') : path; }
  function renderSelection() {
    for (const pin of [...pins.children, ...pageNotePins.children]) pin.classList.toggle('is-selected', pin.dataset.pinIssue === selected?.id);
    if (!panelContents.hasChildNodes() || panelContents.querySelector('.outside-filter') || selected && matchesScope(selected) && !issues.some(issue => issue.id === selected.id)) return render();
    updateChrome();
    for (const row of panelContents.querySelectorAll('.issue-row')) {
      const issue = issues.find(issue => issue.id === row.dataset.issue);
      if (issue && row.feedbackpressIssue !== issue && JSON.stringify(row.feedbackpressIssue) !== JSON.stringify(issue)) {
        for (const tile of row.querySelectorAll('.row-attachment')) { rowPreviewObserver?.unobserve(tile); rowPreviewQueue.delete(tile); }
        row.replaceWith(issueRow(issue)); continue;
      }
      if (issue) row.feedbackpressIssue = issue;
      const active = row.dataset.issue === selected?.id;
      row.classList.toggle('is-selected', active);
      if (active) row.querySelector('.issue-open').setAttribute('aria-current', 'true'); else row.querySelector('.issue-open').removeAttribute('aria-current');
    }
  }
  function replyCount(issue) {
    return issue.activity.filter(event => event.kind === 'reply').length + (c.privateNotes ? privateReplyCounts.get(issue.id) || 0 : 0);
  }
  function paintStickyMeta(pin, issue) {
    const replies = replyCount(issue), summary = pin.querySelector('.sticky-replies');
    const creator = pin.querySelector('.sticky-author'), latest = latestReply(issue), author = latest?.payload;
    const creatorKey = JSON.stringify([issue.author_id, issue.author]);
    if (creator.dataset.author !== creatorKey) { creator.replaceChildren(authorAvatar(issue.author_id, issue.author)); creator.dataset.author = creatorKey; }
    creator.dataset.tooltip = 'Created by ' + (issue.author || 'Unknown author');
    const commenterKey = JSON.stringify([author?.author_id, author?.author]);
    if (summary.dataset.author !== commenterKey) { summary.firstChild.replaceWith(replyBadge(author)); summary.dataset.author = commenterKey; }
    if (author) summary.dataset.tooltip = 'Open latest comment by ' + (author.author || 'Unknown author'); else delete summary.dataset.tooltip;
    if (latest) pin.setAttribute('aria-keyshortcuts', 'End'); else pin.removeAttribute('aria-keyshortcuts');
    const isPrivate = (pendingPrivacy.get(issue.id) || issue.visibility) === 'private';
    pin.dataset.visibility = isPrivate ? 'private' : 'shared';
    pin.querySelector('.sticky-privacy').hidden = !isPrivate;
    summary.hidden = !replies;
    if (summary.lastChild.textContent !== String(replies)) summary.lastChild.textContent = String(replies);
    const description = [isPrivate ? 'Private issue. Only you can read this issue.' : '', 'Created by ' + (issue.author || 'Unknown author') + '.', replies ? `${replies} ${replies === 1 ? 'reply' : 'replies'}.` : '', author ? 'Latest comment by ' + (author.author || 'Unknown author') + '. Press End to open it.' : ''].filter(Boolean).join(' ');
    if (description) pin.setAttribute('aria-description', description);
    else pin.removeAttribute('aria-description');
  }
  function toggleSidebarIssue(id) {
    if (selected?.id !== id) return showIssue(id);
    closeIssue();
    panel.querySelector(`[data-issue="${id}"] .issue-open`)?.focus({ preventScroll: true });
  }
  function latestReply(issue) {
    return issue.activity.filter(event => event.kind === 'reply').reduce((last, event) => !last || (Date.parse(event.created_at) || 0) >= (Date.parse(last.created_at) || 0) ? event : last, null);
  }
  function replyBadge(author) {
    return el('span', { class: 'row-commenter' + (author ? ' has-avatar' : ''), 'aria-hidden': 'true' }, author ? authorAvatar(author.author_id, author.author) : null, icon('reply'));
  }
  function replyCountControl(issue) {
    const replies = replyCount(issue);
    if (!replies) return null;
    const latest = latestReply(issue);
    const author = latest?.payload;
    const description = author ? 'Open latest comment by ' + (author.author || 'Unknown author') : '';
    const badge = replyBadge(author);
    return button([badge, String(replies)], () => showIssue(issue.id, true, latest?.id), { class: 'row-replies', 'aria-label': `${replies} ${replies === 1 ? 'reply' : 'replies'}`, 'aria-description': description || null, title: description || null });
  }
  function paintReplyCounts() {
    for (const issue of issues) {
      const rail = panel.querySelector(`[data-issue="${issue.id}"] .row-rail`); if (!rail) continue;
      const current = rail.querySelector('.row-replies'), replies = replyCount(issue);
      if (current && replies) { current.lastChild.textContent = String(replies); current.setAttribute('aria-label', `${replies} ${replies === 1 ? 'reply' : 'replies'}`); continue; }
      current?.remove();
      const control = replyCountControl(issue); if (control) rail.append(control);
    }
    for (const pin of [...pins.children, ...pageNotePins.children]) paintStickyMeta(pin, pin.feedbackpressIssue);
  }
  async function loadReplyCounts() {
    if (!c.privateNotes) return;
    const request = ++replyCountRequest, version = localWriteVersion;
    try {
      const data = await (await api('reply-counts')).json();
      if (request !== replyCountRequest || !c.privateNotes || version !== localWriteVersion) return;
      privateReplyCounts.clear();
      for (const item of data.counts) if (Number.isSafeInteger(item.count) && item.count > 0) privateReplyCounts.set(item.issue_id, item.count);
    } catch (error) {
      if (request !== replyCountRequest) return;
      privateReplyCounts.clear();
      if (error.status === 403) { c.privateNotes = false; privateNotes.clear(); issuePopup.querySelectorAll('.private-note').forEach(node => node.remove()); }
    }
    paintReplyCounts();
  }
  function issueRow(issue) {
    const visibility = pendingPrivacy.get(issue.id) || issue.visibility;
    const active = selected?.id === issue.id;
    const rail = el('div', { class: 'row-rail' },
      button(String(issue.number), () => toggleSidebarIssue(issue.id), { class: 'row-number', 'aria-label': 'Open issue ' + issue.number, 'aria-description': labels[issue.status] }),
      replyCountControl(issue));
    const row = el('div', { class: 'issue-row' + (active ? ' is-selected' : ''), 'data-issue': issue.id, 'data-status': issue.status, 'data-visibility': visibility === 'private' ? 'private' : 'shared', 'data-self': isCurrentAuthor(issue.author_id), 'aria-description': isCurrentAuthor(issue.author_id) ? 'Written by current reviewer' : null, onclick: event => { if (!event.target.closest('button, a, form, input, textarea, select, label')) toggleSidebarIssue(issue.id); } }, rail,
      el('div', { class: 'row-content' },
        el('button', { type: 'button', class: 'issue-open', 'aria-current': active ? 'true' : null, 'aria-description': visibility === 'private' ? 'Private issue. Only you can read this issue.' : null, onclick: () => toggleSidebarIssue(issue.id) }, el('span', { class: 'issue-body' }, issue.title || issue.body), grouping !== 'page' ? el('small', { class: 'page-reference' }, pageLabel(issue.path)) : null),
        el('div', { class: 'row-footer' }, el('div', { class: 'row-meta' }, el('span', { class: 'row-author' }, authorAvatar(issue.author_id, issue.author), issue.author), issue.target?.text_change ? el('span',{class:'subtle'},'Text change') : null, visibility === 'private' ? el('span', { class: 'private-label' }, 'Private · Only you') : null)), issueSummary(issue), statusControl(issue, 'row-status')));
    if (hasIssueActions(issue) && !editDrafts.has(issue.id)) { const actions = noteActions('issue', issue, issue.id, true); actions.classList.add('row-issue-actions'); row.querySelector('.row-content').append(actions); row.classList.add('has-issue-actions'); }
    const editor = editDrafts.get(issue.id);
    const management = el('div', { class: 'row-management' }, editor?.sidebar ? commentEditor(issue, editor) : null);
    if (management.hasChildNodes()) row.querySelector('.row-content').append(management);
    row.feedbackpressIssue = issue; return row;
  }
  function issueSummary(issue) {
    const files = issue.files.filter(file => !file.screenshot);
    if (!files.length) return null;
    return el('span', { class: 'row-summary' }, el('span', { class: 'row-attachments', role: 'group', 'aria-label': `${files.length} ${files.length === 1 ? 'attachment' : 'attachments'}` }, ...files.slice(0, 3).map(file => rowAttachment(file, issue)), files.length > 3 ? button('+' + (files.length - 3), () => showIssue(issue.id), { class: 'row-attachment-more', 'aria-label': `Show all ${files.length} attachments` }) : null));
  }
  function rowAttachment(file, issue) {
    const tile = button(icon(file.mime.startsWith('image/') ? 'image' : 'document'), () => openAttachment(file, tile, issue), { class: 'row-attachment', 'data-file': file.id, 'aria-label': 'Preview ' + file.name, disabled: !file.available, title: (file.expired ? 'Expired: ' : !file.available ? 'Not yet available: ' : '') + file.name });
    if (file.available && imagePreview(file)) {
      tile.feedbackpressFile = file; tile.dataset.previewState='queued';tile.setAttribute('aria-busy','true');
      rowPreviewObserver ||= new IntersectionObserver(entries => {
        for (const entry of entries) { if (entry.isIntersecting) rowPreviewQueue.add(entry.target); else rowPreviewQueue.delete(entry.target); }
        loadRowPreviews();
      });
      rowPreviewObserver.observe(tile);
    }
    return tile;
  }
  function loadRowPreviews() {
    // Original images can be 15 MiB: only visible tiles, two transfers at a time.
    while (rowPreviewActive < 2 && rowPreviewQueue.size) {
      const tile = rowPreviewQueue.values().next().value; rowPreviewQueue.delete(tile); rowPreviewObserver.unobserve(tile);
      if (!tile.isConnected || cacheDenied) continue;
      rowPreviewActive++;tile.dataset.previewState='loading';
      const file = tile.feedbackpressFile;
      attachmentData(file, true).then(data => displayThumbnail(tile,el('img',{alt:'',decoding:'async'}),data))
        .catch(() => { if (tile.isConnected) { tile.dataset.previewState='error';tile.setAttribute('aria-busy','false');tile.querySelector('img[hidden]')?.remove();tile.dataset.tooltip = 'Preview unavailable: ' + file.name; } })
        .finally(() => { rowPreviewActive--; loadRowPreviews(); });
    }
  }
  function compareIssues(a, b) {
    if (grouping === 'page' && a.path !== b.path) return a.path.localeCompare(b.path, 'en', { numeric: true });
    const [field, direction] = sort.split('_'), left = a[field + '_at'] || '', right = b[field + '_at'] || '', sign = direction === 'desc' ? -1 : 1;
    if (!left || !right) return Number(!left) - Number(!right) || Number(a.number) - Number(b.number);
    return left.localeCompare(right) * sign || (Number(a.number) - Number(b.number)) * (field === 'created' ? sign : 1);
  }
  function navigationIssues() {
    if (!selected || !matchesScope(selected) || issues.some(issue => issue.id === selected.id)) return issues;
    return [...issues, selected].sort(compareIssues);
  }
  function updateNavigation() {
    if (!selected || issuePopup.hidden) return;
    const items = navigationIssues();
    const index = items.findIndex(issue => issue.id === selected.id);
    const previous = issuePopup.querySelector('[aria-label="Previous issue"]');
    const next = issuePopup.querySelector('[aria-label="Next issue"]');
    for (const [control, disabled] of [[previous, index <= 0 && listPage <= 1], [next, index >= items.length - 1 && listPage * 50 >= total]]) {
      if (!control) continue;
      control.disabled = disabled || busy;
      if (disabled) control.removeAttribute('data-fp-busy-disabled');
      else if (busy) control.setAttribute('data-fp-busy-disabled', '');
    }
  }
  let issueReturn = null;
  function stopIssueReturn() {
    const job = issueReturn; if (!job) return;
    issueReturn = null; cancelAnimationFrame(job.frame); job.animation?.cancel();
    job.pin.removeAttribute('data-returning');
    issuePopup.removeAttribute('data-returning'); issuePopup.removeAttribute('aria-hidden'); issuePopup.inert = false;
  }
  function returnIssueToSticky() {
    stopIssueReturn();
    if (!selected || issuePopup.hidden || cacheDenied || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const pin = root.querySelector(`[data-pin-issue="${selected.id}"]`);
    if (!pin?.classList.contains('sticky-note')) return;
    const style = getComputedStyle(issuePopup);
    const from = { transform: style.transform, opacity: style.opacity };
    const box = { left: issuePopup.offsetLeft, top: issuePopup.offsetTop, width: issuePopup.offsetWidth, height: issuePopup.offsetHeight };
    issuePopup.getAnimations().forEach(animation => animation.cancel());
    const job = issueReturn = { pin, frame: null, animation: null };
    pin.setAttribute('data-returning', '');
    issuePopup.setAttribute('data-returning', ''); issuePopup.inert = true; issuePopup.setAttribute('aria-hidden', 'true');
    job.frame = requestAnimationFrame(() => {
      if (issueReturn !== job) return;
      if (!issuePopup.hidden || !pin.isConnected || !box.width || !box.height) { stopIssueReturn(); return; }
      const destination = pin.getBoundingClientRect();
      job.animation = issuePopup.animate([
        { transformOrigin: 'top left', ...from },
        { transformOrigin: 'top left', transform: `translate(${destination.left - box.left}px, ${destination.top - box.top}px) scale(${destination.width / box.width}, ${destination.height / box.height})`, opacity: 0 }
      ], { duration: 220, easing: 'cubic-bezier(.4, 0, .2, 1)' });
      job.animation.finished.then(() => { if (issueReturn === job) stopIssueReturn(); }).catch(() => {});
    });
  }
  function closeIssue() {
    if (selected && location.hash === '#feedbackpress=' + selected.id) history.replaceState(history.state, '', location.pathname + location.search);
    issueRequest++; openingIssue = 0; finishIssueWindowDrag(); returnIssueToSticky(); stopTextSession(); cancelLocate(); imageDropJob = null; clearImageDrop(); captureThreadScroll(); clearAttachments(); selected = null; targetIssueShortcuts(null); issuePopup.hidden = true; tether.hidden = true; if (open) { prepareListReveal(); panel.hidden = false; } render(); drawPins();
  }
  async function stepIssue(direction) {
    if (busy || steppingPage) return;
    const items = navigationIssues();
    const index = items.findIndex(issue => issue.id === selected?.id);
    const next = index < 0 ? (direction > 0 ? 0 : items.length - 1) : index + direction;
    if ((next < 0 && listPage > 1) || (next >= items.length && listPage * 50 < total)) {
      const backward = next < 0; steppingPage = true; listPage += backward ? -1 : 1;
      try { await load(); } finally { steppingPage = false; }
      if (issues.length) await showIssue((backward ? issues.at(-1) : issues[0]).id);
    }
    else if (items[next]) await showIssue(items[next].id);
  }
  const issuePageChecks = new Map();
  function canOpenIssuePage(path) {
    const cached = issuePageChecks.get(path);
    if (cached && Date.now() - cached.at < 60000) return cached.promise;
    const promise = (async () => {
      try {
        const url = new URL(c.home + path);
        if (url.origin !== location.origin) return false;
        const response = await fetch(url, { method: 'HEAD', credentials: 'same-origin', mode: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(2500) });
        const type = response.headers.get('content-type');
        return response.ok && (!type || /html/i.test(type));
      } catch (_) { return false; }
    })();
    issuePageChecks.delete(path);
    issuePageChecks.set(path, { at: Date.now(), promise });
    if (issuePageChecks.size > 64) issuePageChecks.delete(issuePageChecks.keys().next().value);
    return promise;
  }
  async function showIssue(id, scroll = true, commentId = null) {
    if (!commentId) try {
      const target = JSON.parse(sessionStorage.getItem(commentTargetKey) || 'null');
      if (target?.issueId === id && Date.now() - target.at < 60000) commentId = target.commentId;
      sessionStorage.removeItem(commentTargetKey);
    } catch (_) {}
    threadEntryTarget = commentId ? { issueId: id, commentId } : null;
    stopLocate();
    if (imageDropJob?.issueId !== id) imageDropJob = null;
    clearImageDrop();
    if (scroll) targetIssueShortcuts(id);
    captureListScroll(); captureThreadScroll(); const keepPosition = hasListPosition;
    const ticket = ++issueRequest; openingIssue = ticket;
    const cached = issueCache.get(id)?.issue || issues.find(issue => issue.id === id) || pageIssues.find(issue => issue.id === id);
    const display = async issue => {
      if (ticket !== issueRequest || cacheDenied) return false;
      // Direct links also arrive here after the original page redirects.
      if (issue.path !== pagePath && location.hash !== '#feedbackpress=' + issue.id) {
        const available = await canOpenIssuePage(issue.path);
        if (ticket !== issueRequest || cacheDenied) return false;
        if (available) {
          if (commentId) try { sessionStorage.setItem(commentTargetKey, JSON.stringify({ issueId: id, commentId, at: Date.now() })); } catch (_) {}
          try { sessionStorage.setItem(issueNavigationKey, JSON.stringify({ id: issue.id, at: Date.now() })); } catch (_) {}
          preserveListNavigation(); location.assign(c.home + issue.path + '#feedbackpress=' + issue.id); return false;
        }
      }
      if (scroll && issue.path === pagePath && issue.target.selector) {
        const scroller = document.scrollingElement, left = scroller.scrollLeft, top = scroller.scrollTop;
        locating ||= { styles: new Map(), timer: null, frame: null };
        ownScroll(locating, document.documentElement); ownScroll(locating, document.body); ownScroll(locating, scroller);
        nativeScrollTo.call(scroller, { left, top, behavior: 'instant' });
      }
      if (!countedStatuses.has(issue.id)) countedStatuses.set(issue.id, { status: issue.status, matches: matchesListSearch(issue) });
      if (scroll && issueGroupCollapsed(issue)) setGroupCollapsed(grouping === 'page' ? 'page' : 'date', grouping === 'page' ? issue.path : issueDateGroup(issue).key, false);
      if (selected?.id !== issue.id) { finishIssueWindowDrag(true); issueWindowPosition = null; issueWindowSize = null; }
      closeDraft(); cancelPick(); privateNotes.delete(issue.id); selected = issue;
      if (/^[a-f0-9-]{36}$/i.test(issue.id) && location.hash !== '#feedbackpress='+issue.id) history.replaceState(history.state, '', location.pathname+location.search+'#feedbackpress='+issue.id);
      issues = issues.map(existing => existing.id === issue.id ? issue : existing);
      if (scroll) open = true;
      if (panel.hidden !== (!open || innerWidth < 900)) panel.hidden = !open || innerWidth < 900;
      viewButton.setAttribute('aria-expanded', String(open)); renderSelection(); renderIssue(); loadNotes(issue.id); activity();
      if (scroll && issue.path === pagePath && issue.target.selector) locate(issue);
      if (issueWindowDocked) { dockHoldPoint = { x: -1, y: -1, entered: issuePopup.matches(':hover') }; issuePopup.setAttribute('data-dock-held', ''); }
      if (scroll && !keepPosition && !panel.hidden) { panel.querySelector(`[data-issue="${issue.id}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'instant' }); captureListScroll(); saveView(); }
      return true;
    };
    if (cached && !await display(optimisticIssue(cached))) { if (openingIssue === ticket) openingIssue = 0; return; }
    try {
      if (cached?.pending) return;
      const issue = await readIssue(id);
      if (ticket !== issueRequest) return;
      if (!cached) await display(issue);
      else {
        const known = issueCache.get(id)?.issue;
        if (!known || !(Number(known.revision) > Number(issue.revision))) applyIssue(issue);
      }
    } catch (error) { if (ticket === issueRequest) message(error.message); }
    finally { if (openingIssue === ticket) { openingIssue = 0; panel.querySelector('.issue-list')?.setAttribute('aria-busy', String(listLoading || !stylesReady)); } }
  }
  function closeLightbox() {
    const fileId = previewFileId;
    viewerRequest++; previewFileId = null; delete lightbox.dataset.issue;
    if (lightbox.open) lightbox.close();
    lightbox.replaceChildren();
    const trigger = returnFocus?.isConnected ? returnFocus : fileId && root.querySelector(`[data-file="${fileId}"]`);
    trigger?.focus({ preventScroll: true });
    returnFocus = null;
  }
  function releaseAttachment(entry, immediate = false) {
    if (!entry.url) return;
    const pending = immediate ? [] : [...root.querySelectorAll('img')].filter(image => image.src === entry.url && !image.complete);
    if (!pending.length) { URL.revokeObjectURL(entry.url); return; }
    let remaining = pending.length;
    for (const image of pending) {
      const loaded = () => { image.removeEventListener('load', loaded); image.removeEventListener('error', loaded); if (!--remaining) URL.revokeObjectURL(entry.url); };
      image.addEventListener('load', loaded, { once: true }); image.addEventListener('error', loaded, { once: true });
    }
  }
  function pruneAttachments(protectedId = null, all = false) {
    let bytes = [...attachmentCache.values()].reduce((total, entry) => total + (entry.ready ? entry.size : 0), 0);
    let count = [...attachmentCache.values()].filter(entry => entry.ready).length;
    for (const [id, entry] of attachmentCache) {
      if (!all && (!entry.ready || id === protectedId || entry.fileId === previewFileId)) continue;
      if (!all && Date.now() - entry.at < cacheLifetime && bytes <= 20 * 1024 * 1024 && count <= 8) continue;
      releaseAttachment(entry, all); attachmentCache.delete(id);
      if (entry.ready) { bytes -= entry.size; count--; }
    }
  }
  function clearAttachments(all = false) {
    closeLightbox(); previewIssueId = null; pruneAttachments(null, all);
  }
  function attachmentData(file, preview = false) {
    const converted = preview && Boolean(file.preview_mime), id = file.id + (converted ? '/preview' : '');
    const cached = attachmentCache.get(id);
    if (cached && (Date.now() - cached.at < cacheLifetime || file.id === previewFileId)) return cached.promise;
    if (cached?.url) URL.revokeObjectURL(cached.url);
    attachmentCache.delete(id);
    const entry = { fileId: file.id, url: null, ready: false, promise: null, at: Date.now(), size: (converted ? file.preview_size : file.size) || 0 };
    entry.promise = (async () => {
      const blob = await (await api('files/' + id)).blob();
      if (attachmentCache.get(id) !== entry) throw new Error('Preview cancelled.');
      const mime = converted ? file.preview_mime : file.mime;
      if (preview && blob.type.split(';')[0] !== mime) throw new Error('The preview type changed. Reopen the issue and try again.');
      const document = converted && mime === 'application/json' ? JSON.parse(await blob.text()) : null;
      if (attachmentCache.get(id) !== entry) throw new Error('Preview cancelled.');
      if (!document) entry.url = URL.createObjectURL(blob);
      entry.size = blob.size; entry.ready = true; pruneAttachments(id);
      return { url: entry.url, blob, document };
    })().catch(error => { if (attachmentCache.get(id) === entry) attachmentCache.delete(id); throw error; });
    attachmentCache.set(id, entry);
    return entry.promise;
  }
  function downloadAttachment(file, url) {
    const link = el('a', { href: url, download: file.name }); root.append(link); link.click(); link.remove();
  }
  function attachmentDownload(file) {
    const caption = file.screenshot ? 'Screenshot' : file.name;
    const control = button(icon('download'), async () => {
      control.disabled = true; control.setAttribute('aria-busy', 'true');
      try { const data = await attachmentData(file); downloadAttachment(file, data.url); }
      catch (error) { message(error.message); }
      finally { control.disabled = !file.available; control.removeAttribute('aria-busy'); }
    }, { class: 'attachment-download', 'aria-label': 'Download ' + caption, disabled: !file.available });
    return control;
  }
  function documentPreview(data) {
    const content = el('div', { class: 'document-preview' });
    let truncated = Boolean(data?.truncated);
    const paragraphs = (parent, values) => {
      if (!Array.isArray(values)) throw new Error('This document preview is unavailable. Use Download.');
      if (values.length > 500) truncated = true;
      for (const value of values.slice(0, 500)) {
        if (typeof value !== 'string') throw new Error('This document preview is unavailable. Use Download.');
        if (value.length > 10000) truncated = true;
        parent.append(el('p', {}, value.slice(0, 10000)));
      }
    };
    if (data?.kind === 'spreadsheet' && Array.isArray(data.sheets) && data.sheets.length) {
      const sheets = data.sheets.slice(0, 20);
      if (data.sheets.length > sheets.length) truncated = true;
      const area = el('div', { class: 'spreadsheet-scroll', tabindex: 0, role: 'region', 'aria-label': 'Sheet contents' });
      const notice = el('p', { class: 'preview-truncated', hidden: true }, 'Preview shortened. Download for the complete file.');
      const showSheet = index => {
        const sheet = sheets[index];
        if (!sheet || typeof sheet.name !== 'string' || !Array.isArray(sheet.rows)) throw new Error('This spreadsheet preview is unavailable. Use Download.');
        const table = el('table', { class: 'spreadsheet-table' }, el('caption', {}, sheet.name)), body = el('tbody');
        for (const row of sheet.rows.slice(0, 200)) {
          if (!Array.isArray(row) || row.some(cell => typeof cell !== 'string')) throw new Error('This spreadsheet preview is unavailable. Use Download.');
          body.append(el('tr', {}, ...row.slice(0, 40).map(cell => el('td', {}, cell.slice(0, 2000)))));
        }
        table.append(body); area.replaceChildren(sheet.rows.length ? table : el('p', {}, 'This sheet is empty.'));
        notice.hidden = !(truncated || sheet.truncated || sheet.rows.length > 200 || sheet.rows.some(row => row.length > 40 || row.some(cell => cell.length > 2000)));
      };
      const chooser = el('select', { 'aria-label': 'Sheet', onchange: event => { try { showSheet(Number(event.target.value)); } catch (error) { area.replaceChildren(el('p', { role: 'alert' }, error.message)); } } }, ...sheets.map((sheet, index) => el('option', { value: index }, typeof sheet.name === 'string' ? sheet.name : 'Sheet ' + (index + 1))));
      content.append(el('label', { class: 'spreadsheet-chooser' }, 'Sheet', chooser), area, notice); showSheet(0);
      return content;
    }
    if (data?.kind === 'document') paragraphs(content, data.paragraphs);
    else if (data?.kind === 'presentation' && Array.isArray(data.slides)) {
      if (data.slides.length > 100) truncated = true;
      data.slides.slice(0, 100).forEach((slide, index) => {
        const section = el('section', { class: 'presentation-slide' }, el('h2', {}, typeof slide.title === 'string' && slide.title ? slide.title : 'Slide ' + (index + 1)));
        paragraphs(section, slide.paragraphs); content.append(section);
        if (slide.truncated) truncated = true;
      });
    } else throw new Error('This document preview is unavailable. Use Download.');
    if (!content.childElementCount) content.append(el('p', {}, 'This file has no previewable text.'));
    if (truncated) content.append(el('p', { class: 'preview-truncated' }, 'Preview shortened. Download for the complete file.'));
    return content;
  }
  async function openAttachment(file, trigger, issue = selected) {
    closeMentionMenu();
    const ticket = ++viewerRequest; returnFocus = trigger; previewFileId = file.id; lightbox.dataset.issue = issue?.id || '';
    lightbox.style.setProperty('--preview-width', file.mime === 'application/pdf' || file.preview_mime === 'application/json' ? '1600px' : '640px');
    const body = el('div', { class: 'lightbox-body', role: 'status' }, 'Loading preview…');
    const toolbar = el('div', { class: 'lightbox-tools' }, button(icon('close'), closeLightbox, { class: 'fp-icon-button', 'aria-label': 'Dismiss attachment', 'aria-keyshortcuts': 'Escape', title: 'Dismiss', 'data-tooltip-shortcut': 'Esc' }));
    const download = button([icon('download'), el('span', { class: 'lightbox-download-label' }, 'Download')], async () => {
      download.disabled = true;
      try { const data = await attachmentData(file); downloadAttachment(file, data.url); }
      catch (error) { message(error.message); }
      finally { download.disabled = false; }
    }, { class: 'fp-quiet lightbox-download', 'aria-label': 'Download' });
    toolbar.prepend(download);
    const comment = issue?.activity.find(event => event.kind === 'reply' && event.id === file.comment_id);
    const author = !file.comment_id || file.comment_id === issue?.id ? issue?.author : comment?.payload.author;
    const heading = el('div', { class: 'lightbox-heading' }, el('strong', {}, file.screenshot ? 'Screenshot' : file.name), el('small', { class: 'lightbox-author' }, author ? 'By ' + author : 'Author unavailable'));
    lightbox.replaceChildren(el('header', { class: 'lightbox-header' }, heading, toolbar), body);
    if (!lightbox.open) lightbox.showModal();
    try {
      if (!imagePreview(file) && file.mime !== 'application/pdf' && file.preview_mime !== 'application/json') {
        body.replaceChildren(el('p', {}, 'Preview unavailable. Use Download to open this file.')); return;
      }
      const data = await attachmentData(file, true);
      if (!lightbox.open || ticket !== viewerRequest) return;
      body.removeAttribute('role');
      if (imagePreview(file)) body.replaceChildren(el('img', { src: data.url, alt: file.name, class: 'lightbox-image', onload: event => {
        const image = event.currentTarget;
        if (ticket === viewerRequest && lightbox.open && image.naturalHeight) {
          hideTooltip();
          lightbox.style.setProperty('--preview-width', `max(360px, min(${image.naturalWidth + 24}px, calc((100dvh - 120px) * ${image.naturalWidth / image.naturalHeight} + 24px)))`);
        }
      } }));
      else if (file.mime === 'application/pdf') {
        toolbar.prepend(el('a', { href: data.url, target: '_blank', rel: 'noopener', class: 'pdf-open' }, 'Open PDF'));
        body.replaceChildren(el('iframe', { src: data.url, title: 'PDF preview: ' + file.name, class: 'lightbox-pdf' }), el('small', { class: 'pdf-fallback' }, 'If the preview is unavailable, use Open PDF or Download.'));
      } else if (data.document) body.replaceChildren(documentPreview(data.document));
      else body.replaceChildren(el('p', {}, 'Preview unavailable. Use Download to open this file.'));
    } catch (error) {
      if (lightbox.open && ticket === viewerRequest) body.replaceChildren(el('p', { role: 'alert' }, error.message), button('Retry', () => openAttachment(file, trigger, issue)));
    }
  }
  async function displayThumbnail(tile,image,data) {
    if(!tile.isConnected || cacheDenied)return;
    // Keep decoding images in the tree so cache eviction waits for their load/error.
    image.hidden=true;tile.append(image);image.src=data.url;await image.decode();
    if(!tile.isConnected || cacheDenied)return;
    image.hidden=false;tile.replaceChildren(image);tile.dataset.previewState='ready';tile.setAttribute('aria-busy','false');
  }
  function attachmentThumbnail(file) {
    const caption = file.screenshot ? 'Screenshot' : file.name;
    const thumbnail = button('', () => openAttachment(file, thumbnail), { class: 'attachment-thumbnail', 'aria-label': 'Preview ' + caption, disabled: !file.available });
    if (!file.available) thumbnail.append(el('span', { class: 'file-placeholder' }, icon('document')), el('small', { class: 'file-state' }, file.expired ? 'Expired' : 'Waiting for sync'));
    else if (imagePreview(file)) {
      const image = el('img', { alt: caption, class: 'attachment-image', decoding: 'async' });
      const placeholder = el('span', { class: 'file-placeholder' }, icon('image'));
      thumbnail.append(placeholder);thumbnail.dataset.previewState='loading';thumbnail.setAttribute('aria-busy','true');
      attachmentData(file, true).then(data => displayThumbnail(thumbnail,image,data)).catch(() => { if (thumbnail.isConnected) { thumbnail.dataset.previewState='error';thumbnail.setAttribute('aria-busy','false');image.remove();thumbnail.setAttribute('aria-description', 'Preview unavailable. Click to retry.'); } });
    } else thumbnail.append(el('span', { class: 'file-placeholder' }, icon('document'), el('span', {}, file.mime === 'application/pdf' ? 'PDF' : 'File')));
    return el('div', { class: 'attachment-item' + (!file.available ? ' is-unavailable' : '') }, thumbnail,
      el('div', { class: 'attachment-caption' }, el('span', { class: 'attachment-label', 'aria-hidden': 'true' }, caption), attachmentDownload(file)));
  }
  lightbox.addEventListener('cancel', event => { event.preventDefault(); closeLightbox(); });
  lightbox.addEventListener('click', event => { if (event.target === lightbox) { const rect = lightbox.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeLightbox(); } });
  addEventListener('pageshow', () => { pageLeaving = false; listNavigationPending = false; });
  addEventListener('pagehide', () => { pageLeaving = true; stopTextSession(); for(const [node,preview] of textPreviews) restoreTextPreview(node,preview);updateTextHighlights();
    // WebKit can reject a navigation-cancelled fetch just before pagehide; keep its resumable descriptor.
    for (const job of sharedJobs.values()) if (job.error && !job.dismissed && performance.now() - (transportFailures.get(job) ?? -Infinity) < 1000) { delete job.error; storeJob(job).catch(() => {}); }
    cancelLocate(); captureListScroll(); captureThreadScroll(); saveView(); if (cacheSaveTimer !== null) clearTimeout(cacheSaveTimer); persistIssueCache(true); clearAttachments(true); });
  async function editAuthor(trigger, issue, comment = issue) {
    try {
      const people = await (await api('authors')).json();
      if (selected?.id !== issue.id || !trigger.isConnected) return;
      const group = el('div', { class: 'author-picker' });
      const choose = el('select', { 'aria-label': comment.id === issue.id ? 'Issue author' : 'Comment author' }, ...people.map(person => el('option', { value: person.id }, person.name + (person.email_identified === false ? ' (name only)' : ''))), el('option', { value: '__new' }, 'Add person…'));
      choose.value = comment.author_id || people.find(person => person.name === comment.author)?.id || '';
      const cancel = button(icon('close'), () => renderIssue(), { class: 'fp-icon-button', 'aria-label': 'Cancel author change' });
      const assign = async id => {
        const path = `issues/${issue.id}/` + (comment.id === issue.id ? 'author' : `comments/${comment.id}/author`);
        const updated = await (await api(path, { method: 'POST', body: { author_id: id, revision: issue.revision } })).json();
        if (selected?.id !== issue.id) return;
        selected = updated; keepListOrder = true;
        issues = issues.map(item => item.id === updated.id ? updated : item); pageIssues = pageIssues.map(item => item.id === updated.id ? updated : item);
        if (open) render(); renderIssue();
      };
      choose.addEventListener('change', () => {
        if (choose.value !== '__new') { perform(group, () => assign(choose.value)); return; }
        const personName = el('input', { required: true, maxlength: 120, placeholder: 'Name', 'aria-label': 'New author name' });
        const personEmail = el('input', { required: true, type: 'email', maxlength: 254, placeholder: 'Email address', 'aria-label': 'New author email' });
        const form = el('form', { class: 'author-add', onsubmit: event => { event.preventDefault(); perform(form, async () => { const person = await (await api('authors', { method: 'POST', body: { name: personName.value, email: personEmail.value } })).json(); await assign(person.id); }); } }, personName, personEmail, el('button', { type: 'submit', class: 'fp-primary' }, 'Set author'));
        group.querySelector('.author-add')?.remove(); group.append(form); personName.focus();
      });
      group.append(choose, cancel); trigger.replaceWith(group); choose.focus();
    } catch (error) { message(error.message); }
  }
  function editComment(comment, issueId = selected?.id, sidebar = false, field = null) {
    if (!identified()) return withIdentity(() => editComment(comment, issueId, sidebar, field));
    if (!issueId || actorId !== (comment.owner_id || comment.author_id)) return;
    mentionDrafts.delete('edit:' + comment.id);
    editDrafts.set(comment.id, { issue: issueId, sidebar, field, proposed: field ? undefined : comment.target?.text_change?.proposed, body: comment.body, mentions: comment.mentions || [], title: comment.title || '', revision: comment.edit_revision });
    renderNoteSurfaces(issueId, sidebar);
    (sidebar ? panel : issuePopup).querySelector(`[data-edit-comment="${comment.id}"] ${field === 'title' ? '[aria-label="Edit issue title"]' : 'textarea'}`)?.focus({ preventScroll: true });
  }
  function doubleClickComment(event, comment, field) {
    if (!ownsComment(comment) || editDrafts.has(comment.id) || event.target.closest('a,button,input,textarea,select,[contenteditable]')) return;
    event.preventDefault(); event.stopPropagation(); editComment(comment, selected.id, false, field);
  }
  function editPrivateNote(note, issueId, inline = false) {
    if (!c.privateNotes || privateEditDrafts.has(note.id)) return;
    privateEditDrafts.set(note.id, { issue: issueId, body: note.body, revision: note.revision, inline });
    renderIssue(); issuePopup.querySelector(`[data-private-edit="${note.id}"] textarea`)?.focus({ preventScroll: true });
  }
  function cancelInlineEdit(form) {
    if (!selected || issuePopup.hidden) return;
    const id = form.dataset.editComment || form.dataset.privateEdit;
    if (privateEditDrafts.get(id)?.saving) return;
    editDrafts.delete(id); privateEditDrafts.delete(id); mentionDrafts.delete('edit:' + id);
    closeMentionMenu(); renderIssue();
  }
  async function loadMentionPeople() {
    if (mentionData && Date.now() - mentionAt < cacheLifetime) return mentionData;
    if (!mentionRead) mentionRead = api('mentions').then(r => r.json()).then(data => {
      if (cacheDenied) throw Error('Mention names unavailable.');
      data.people.sort((a, b) => a.name.localeCompare(b.name)); mentionData = data; mentionAt = Date.now(); return data;
    }).finally(() => { mentionRead = null; });
    return mentionRead;
  }
  function closeMentionMenu() {
    if (mentionActive) { mentionActive.field.removeAttribute('aria-activedescendant'); mentionActive.field.removeAttribute('aria-controls'); }
    mentionActive = null;
    if (mentionPicker) { if (mentionPicker.hidePopover && mentionPicker.matches(':popover-open')) mentionPicker.hidePopover(); mentionPicker.hidden = true; }
  }
  function positionMentionMenu() {
    if (!mentionActive || !mentionPicker || mentionPicker.hidden) return;
    const box = mentionActive.field.getBoundingClientRect(), viewport = visualViewport, top = viewport?.offsetTop || 0, bottom = top + (viewport?.height || innerHeight), width = Math.min(box.width, 320, innerWidth - 24);
    const height = Math.min(220, Math.max(bottom - box.bottom - 12, box.top - top - 12));
    Object.assign(mentionPicker.style, { width: width + 'px', maxHeight: height + 'px', left: Math.max(8, Math.min(box.left, innerWidth - width - 8)) + 'px', top: (bottom - box.bottom >= Math.min(180, height) ? box.bottom + 4 : Math.max(top + 8, box.top - mentionPicker.offsetHeight - 4)) + 'px' });
  }
  function chooseMention(person) {
    const active = mentionActive; if (!active) return;
    const { field, state, start, end } = active, label = '@' + person.name;
    field.setRangeText(label + ' ', start, end, 'end'); field.dispatchEvent(new InputEvent('input', { bubbles: true }));
    state.ranges.push({ id: person.id, start, end: start + label.length }); state.ranges.sort((a, b) => a.start - b.start);
    mentionDrafts.set(state.key, { text: field.value, ranges: state.ranges }); closeMentionMenu(); field.focus();
  }
  function paintMentionMenu() {
    const active = mentionActive; if (!active || !active.field.isConnected || !active.enabled()) return closeMentionMenu();
    if (!mentionPicker) {
      mentionList = el('div', { id: 'fp-mention-options', role: 'listbox', 'aria-label': 'Mention someone' });
      mentionPicker = el('div', { class: 'mention-picker', popover: 'manual', hidden: true }, mentionList); root.append(mentionPicker);
      mentionPicker.addEventListener('pointerdown', event => event.preventDefault());
    }
    active.options = (mentionData?.people || []).filter(p => p.id !== actorId && p.name.toLocaleLowerCase().includes(active.query.toLocaleLowerCase())).slice(0, 8);
    if (active.index >= active.options.length) active.index = 0;
    mentionList.replaceChildren(...active.options.map((person, index) => el('div', { id: 'fp-mention-' + person.id, role: 'option', 'aria-selected': String(index === active.index), class: index === active.index ? 'is-active' : '', onpointermove: () => { if (active.index !== index) { active.index = index; paintMentionMenu(); } }, onclick: () => chooseMention(person) }, person.name)));
    const status = active.error ? 'Names unavailable. Try @ again.' : !mentionData ? 'Loading people…' : !active.options.length ? 'No matching people. You can also type @email@example.com.' : !mentionData.review_site ? 'Mentions stay in the thread; email needs a public project site.' : mentionData.delivery === 'capture' ? 'Email preview only; live delivery is off.' : mentionData.delivery === 'disabled' ? 'Mention emails are off for this project.' : 'Type @email@example.com to notify someone else. Email respects their preferences.';
    mentionPicker.querySelector('.mention-help')?.remove(); mentionPicker.append(el('p', { class: 'mention-help', role: 'status' }, status));
    active.field.setAttribute('aria-controls', mentionList.id);
    if (active.options[active.index]) active.field.setAttribute('aria-activedescendant', 'fp-mention-' + active.options[active.index].id);
    else active.field.removeAttribute('aria-activedescendant');
    mentionPicker.hidden = false; if (mentionPicker.showPopover && !mentionPicker.matches(':popover-open')) mentionPicker.showPopover(); positionMentionMenu();
  }
  function mentionField(field, key, ranges = [], enabled = () => true) {
    const saved = mentionDrafts.get(key), state = { key, text: field.value, ranges: saved?.text === field.value ? saved.ranges.map(m => ({ ...m })) : ranges.map(m => ({ ...m })) };
    field.feedbackpressMentionState = state;
    field.feedbackpressMentionEnabled = () => { for (const [name, value] of [['aria-autocomplete', 'list'], ['aria-haspopup', 'listbox'], ['aria-description', 'Type @ to choose a project participant or site user, or type @email@example.com.']]) { if (enabled()) field.setAttribute(name, value); else field.removeAttribute(name); } };
    field.feedbackpressMentionEnabled();
    const update = event => {
      const next = field.value, old = state.text; let prefix = 0, suffix = 0;
      while (prefix < old.length && prefix < next.length && old[prefix] === next[prefix]) prefix++;
      while (suffix < old.length - prefix && suffix < next.length - prefix && old[old.length - 1 - suffix] === next[next.length - 1 - suffix]) suffix++;
      const end = old.length - suffix, delta = next.length - old.length;
      state.ranges = state.ranges.flatMap(m => m.end <= prefix ? [m] : m.start >= end ? [{ ...m, start: m.start + delta, end: m.end + delta }] : []).filter(m => !/[\p{L}\p{N}_]/u.test(next[m.end] || ''));
      state.text = next; mentionDrafts.set(key, { text: next, ranges: state.ranges });
      if (!enabled() || event?.isComposing || field.selectionStart !== field.selectionEnd) return closeMentionMenu();
      const before = next.slice(0, field.selectionStart), match = before.match(/(?:^|[\s(])@([^@\n]{0,60})$/);
      if (!match || state.ranges.length >= 20) return closeMentionMenu();
      if (state.ranges.some(m => m.start === before.length - match[1].length - 1)) return closeMentionMenu();
      if (mentionActive?.field !== field) closeMentionMenu();
      mentionActive = { field, state, enabled, start: before.length - match[1].length - 1, end: before.length, query: match[1], index: 0, options: [] };
      paintMentionMenu(); const active = mentionActive;
      loadMentionPeople().then(() => { if (mentionActive === active) paintMentionMenu(); }).catch(() => { if (mentionActive === active) { active.error = true; paintMentionMenu(); } });
    };
    field.addEventListener('input', update); field.addEventListener('click', update); field.addEventListener('compositionend', update);
    field.addEventListener('keyup', event => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) update(event); });
    field.addEventListener('select', () => { if (field.selectionStart !== field.selectionEnd) closeMentionMenu(); });
    field.addEventListener('focus', () => { field.feedbackpressMentionEnabled(); if (enabled()) loadMentionPeople().catch(() => {}); });
    field.addEventListener('blur', () => { setTimeout(() => { if (mentionActive?.field === field && root.activeElement !== field) closeMentionMenu(); }, 0); });
    return field;
  }
  function readMentionField(field) {
    const raw = field.value, start = raw.length - raw.trimStart().length, body = raw.trim();
    return { body, mentions: (field.feedbackpressMentionState?.ranges || []).filter(m => m.start >= start && m.end <= start + body.length).map(m => ({ id: m.id, start: m.start - start, end: m.end - start })) };
  }
  function noteTitleContent(value, content, split = true) {
    let title = value.trim(), body = content.body;
    if (split && !body.trim() && typeof Intl.Segmenter === 'function') {
      for (const sentence of new Intl.Segmenter(undefined, { granularity: 'sentence' }).segment(title)) {
        const end = sentence.index + sentence.segment.length;
        // Keep common honorifics/initials with the sentence; punctuation inside URLs and decimals is not a boundary.
        if (!/[.!?。！？…][”’"'»)}\]]*\s*$/u.test(sentence.segment) || /(?:\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|etc)|\b[A-Z])\.\s*$/u.test(sentence.segment)) continue;
        if (title.slice(end).trim()) { body = title.slice(end).trim(); title = title.slice(0, end).trim(); }
        break;
      }
    }
    if (!title) { message('Enter an issue title. Your draft is kept.'); return null; }
    if (title.length > 20000 || body.length > 20000) { message('Titles and descriptions can each contain up to 20,000 characters. Your draft is kept.'); return null; }
    return { ...content, title, body, ...(body !== content.body ? { mentions: [] } : {}) };
  }
  function restoreMentionField(field, body, ranges) {
    field.value = body; const state = field.feedbackpressMentionState;
    if (state) { state.text = body; state.ranges = (ranges || []).map(m => ({ ...m })); mentionDrafts.set(state.key, { text: body, ranges: state.ranges }); }
  }
  function mentionKey(event) {
    const active = mentionActive;
    if (!active || !event.composedPath().includes(active.field) || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return false;
    if (event.key === 'Escape') closeMentionMenu();
    else if (['ArrowDown', 'ArrowUp'].includes(event.key) && active.options.length) { active.index = (active.index + (event.key === 'ArrowDown' ? 1 : -1) + active.options.length) % active.options.length; paintMentionMenu(); mentionList.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' }); }
    else if (['Enter', 'Tab'].includes(event.key) && active.options[active.index]) chooseMention(active.options[active.index]);
    else return false;
    event.preventDefault(); event.stopImmediatePropagation(); return true;
  }
  function linkedText(text) {
    const nodes = []; let at = 0;
    for (const match of text.matchAll(/\b(?:https?:\/\/|www\.)[^\s<>"']+/giu)) {
      const value = match[0], excess = {};
      for (const [open, close] of [['(', ')'], ['[', ']'], ['{', '}']]) excess[close] = value.split(close).length - value.split(open).length;
      let end = value.length;
      while (end && (/[.,!?;:]/.test(value[end - 1]) || excess[value[end - 1]] > 0)) {
        if (excess[value[end - 1]] > 0) excess[value[end - 1]]--;
        end--;
      }
      const label = value.slice(0, end);
      nodes.push(text.slice(at, match.index));
      try {
        const url = new URL(/^www\./i.test(label) ? 'https://' + label : label);
        nodes.push(['http:', 'https:'].includes(url.protocol) && url.hostname ? el('a', { href: url.href, target: '_blank', rel: 'noopener noreferrer' }, label) : label);
      } catch (_) { nodes.push(label); }
      nodes.push(value.slice(end)); at = match.index + value.length;
    }
    nodes.push(text.slice(at)); return nodes;
  }
  function mentionText(comment) {
    const nodes = []; let at = 0;
    for (const m of comment.mentions || []) { if (m.start < at || m.end > comment.body.length) continue; nodes.push(...linkedText(comment.body.slice(at, m.start)), el('span', { class: 'comment-mention' }, comment.body.slice(m.start, m.end))); at = m.end; }
    nodes.push(...linkedText(comment.body.slice(at))); return nodes;
  }
  document.addEventListener('pointerdown', event => { if (mentionActive && !event.composedPath().includes(mentionActive.field) && !event.composedPath().includes(mentionPicker)) closeMentionMenu(); }, true);
  root.addEventListener('scroll', event => { if (!mentionPicker?.contains(event.target)) closeMentionMenu(); }, true);
  addEventListener('resize', () => requestAnimationFrame(positionMentionMenu));
  addEventListener('scroll', closeMentionMenu, { passive: true });
  window.visualViewport?.addEventListener('resize', () => requestAnimationFrame(positionMentionMenu));
  function commentEditor(comment, draft) {
    if (draft.field === 'url') return issueUrlEditor(comment, draft);
    const form = el('form', { class: 'comment-editor', 'data-edit-comment': comment.id, 'data-edit-field': draft.field, 'data-inline-editor': !!draft.field, onsubmit: event => {
      event.preventDefault();
      if (draft.stale) return;
      let content = draft.field === 'title' ? { body: draft.body, mentions: draft.mentions } : readMentionField(form.querySelector('textarea[aria-label="Edit comment"]'));
      if (draft.field && (draft.field === 'title' ? draft.title === comment.title : content.body === comment.body && JSON.stringify(content.mentions) === JSON.stringify(comment.mentions || []))) { editDrafts.delete(comment.id); mentionDrafts.delete('edit:' + comment.id); renderIssue(); return; }
      if (comment.id === draft.issue) {
        const note = noteTitleContent(draft.title, content, draft.field !== 'body' && !comment.target?.text_change);
        if (!note) return;
        content = note;
      }
      editDrafts.delete(comment.id); mentionDrafts.delete('edit:' + comment.id);
      if (draft.proposed !== undefined) stopTextSession();
      enqueueShared('edit', `issues/${draft.issue}/comments/${comment.id}` + (c.privateNotes ? '/manage' : ''), { ...(c.privateNotes ? { action: 'edit' } : {}), author: name, author_email: email, ...content, ...(draft.proposed !== undefined ? {proposed_text:draft.proposed} : {}), revision: draft.revision }, [], null, draft.requestId || crypto.randomUUID());
      if (selected?.id === draft.issue) renderIssue();
    } });
    if (draft.stale) form.append(el('p', { class: 'warning' }, 'A newer edit exists. Your draft is kept below.'), button('Discard draft and reload', () => perform(form, async () => { const current = await (await api('issues/' + draft.issue)).json(); if (!draft.sidebar && selected?.id !== draft.issue) return; if (draft.sidebar) applyIssue(current); else selected = current; notice.hidden = true; const latest = comment.id === current.id ? current : current.activity.find(event => event.id === comment.id)?.payload; if (latest && (latest.owner_id || latest.author_id) === actorId) editComment({ ...latest, id: comment.id }, draft.issue, draft.sidebar); else { editDrafts.delete(comment.id); if (draft.sidebar) render(); else renderIssue(); } }), { class: 'fp-quiet' }));
    if (comment.id === draft.issue && draft.field !== 'body') form.append(el(draft.field === 'title' ? 'textarea' : 'input', { ...(draft.field === 'title' ? { rows: 1, onkeydown: event => { if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); form.requestSubmit(); } } } : { value: draft.title }), required: true, 'aria-label': 'Edit issue title', oninput: event => { draft.title = event.target.value; } }, ...(draft.field === 'title' ? [draft.title] : [])));
    if (draft.proposed !== undefined) form.append(el('label',{},'Suggested wording',el('textarea',{name:'proposed_text',required:true,maxlength:10000,'aria-label':'Edit suggested wording',oninput:event=>{draft.proposed=event.target.value;}},draft.proposed)));
    if (draft.field !== 'title') form.append(mentionField(el('textarea', { rows: draft.field ? 1 : 3, required: comment.id !== draft.issue && comment.body !== '' && !selected.files.some(file => file.comment_id === comment.id && !file.screenshot), maxlength: comment.id === draft.issue ? 20000 : 10000, 'aria-label': 'Edit comment', 'aria-keyshortcuts': 'Meta+Enter Control+Enter', oninput: event => { draft.body = event.target.value; } }, draft.body), 'edit:' + comment.id, draft.mentions, () => comment.visibility !== 'private' && (draft.sidebar || selected?.visibility !== 'private')));
    if (!draft.field) form.append(el('div', { class: 'actions' }, el('button', { type: 'submit', class: 'fp-primary', disabled: !!draft.stale, title: 'Save comment', 'data-tooltip-shortcut': submitShortcut }, 'Save'), button('Cancel', () => { editDrafts.delete(comment.id); mentionDrafts.delete('edit:' + comment.id); notice.hidden = true; renderNoteSurfaces(draft.issue, draft.sidebar); if (draft.sidebar) panel.querySelector(`[data-issue="${draft.issue}"] .note-actions-trigger`)?.focus({ preventScroll: true }); }, { class: 'fp-quiet', 'aria-keyshortcuts': 'Escape', 'data-cancel-edit': true })));
    return form;
  }
  const relativeTime = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
  const datedTime = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const timestampTime = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  function friendlyTime(date) {
    if (date.toDateString() !== new Date().toDateString()) return datedTime.format(date);
    const seconds = Math.max(0, Math.floor((Date.now() - date.valueOf()) / 1000));
    const [unit, divisor] = seconds < 60 ? ['second', 1] : seconds < 3600 ? ['minute', 60] : ['hour', 3600];
    return relativeTime.format(-Math.floor(seconds / divisor), unit);
  }
  function commentTime(value) {
    const date = new Date(value);
    return Number.isNaN(date.valueOf()) ? null : el('time', { class: 'comment-date', datetime: value, title: timestampTime.format(date) }, friendlyTime(date));
  }
  function refreshCommentTimes() {
    if (document.hidden || issuePopup.hidden) return;
    for (const time of issuePopup.querySelectorAll('time.comment-date')) time.textContent = friendlyTime(new Date(time.dateTime));
  }
  setInterval(refreshCommentTimes, 30000);
  document.addEventListener('visibilitychange', refreshCommentTimes);
  function ownsComment(comment) { return !comment.pending && !comment.pending_edit && actorId && actorId === (comment.owner_id || comment.author_id); }
  function authorAvatar(id, author) {
    const key = id || author || 'Unknown author';
    let seed = 2166136261;
    for (const char of key) seed = Math.imul(seed ^ char.codePointAt(0), 16777619);
    seed >>>= 0;
    // Keep a stable local identicon visible while loading, offline, or when third-party images are blocked.
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 7 7');
    svg.style.color = `hsl(${seed % 360} 42% 42%)`;
    for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) {
      if (!(seed & (1 << (y * 3 + x)))) continue;
      for (const column of x === 2 ? [x] : [x, 4 - x]) {
        const cell = document.createElementNS(svg.namespaceURI, 'rect');
        for (const [attr, value] of Object.entries({ x: column + 1, y: y + 1, width: 1, height: 1, fill: 'currentColor' })) cell.setAttribute(attr, value);
        svg.append(cell);
      }
    }
    const avatar = el('span', { class: 'author-avatar', 'aria-hidden': 'true' }, svg);
    if (/^[a-f0-9]{64}$/.test(id || '')) avatar.append(el('img', { src: `https://www.gravatar.com/avatar/${id}?s=40&d=identicon&r=g`, alt: '', width: 20, height: 20, loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer', onerror: event => event.currentTarget.remove() }));
    return avatar;
  }
  function isCurrentAuthor(id) { return Boolean(actorId && id === actorId); }
  function agentAvatar(agent) {
    const brand = /\bcodex\b/i.test(agent || '') ? 'codex' : /\b(?:claude|clawed)\b/i.test(agent || '') ? 'claude' : '';
    const avatar = el('span', { class: 'author-avatar agent-avatar', 'data-agent': brand || 'agent', 'aria-hidden': 'true' }, icon('agent'));
    if (brand) {
      const url = new URL(`agents/${brand}.svg`, c.css); url.search = new URL(c.css).search;
      avatar.append(el('img', { src: url.href, alt: '', width: 20, height: 20, loading: 'lazy', onerror: event => event.currentTarget.remove() }));
    }
    return avatar;
  }
  function commentView(comment, files) {
    const issueId = selected?.id;
    const visibility = comment.id === issueId ? pendingPrivacy.get(issueId) || comment.visibility : comment.visibility;
    const issueVisibility = pendingPrivacy.get(issueId) || selected?.visibility;
    const author = !comment.pending && !comment.pending_edit ? button(comment.author || 'Unknown author', () => withIdentity(() => ensureActor().then(() => { if (selected?.id === issueId) editAuthor(author, selected, comment); }).catch(error => message(error.message))), { class: 'comment-author author-edit', 'aria-label': 'Change author: ' + comment.author, title: 'Change author' }) : el('strong', { class: 'comment-author' }, comment.author || 'Unknown author');
    const byline = el('div', { class: 'comment-byline' }, authorAvatar(comment.author_id, comment.author), author);
    const time = commentTime(comment.created_at); if (time) byline.append(time);
    if (comment.pending || comment.pending_edit) byline.append(el('span', { class: 'comment-date' }, 'Saving…'));
    const own = comment.id !== selected?.id && ownsComment(comment);
    if (visibility === 'private') byline.append(el('span', { class: 'private-label' }, 'Private'));
    if (own && !editDrafts.has(comment.id)) byline.append(noteActions('reply', comment, selected.id));
    if (comment.id === issueId && comment.status === 'done' && comment.completed_at) {
      const closed = commentTime(comment.completed_at);
      if (closed) byline.append(el('span', { class: 'comment-closed comment-date' }, 'Closed ', closed));
    }
    const uploads = files.filter(file => !file.screenshot);
    const screenshots = files.filter(file => file.screenshot);
    const draft = editDrafts.get(comment.id)?.sidebar ? null : editDrafts.get(comment.id);
    const title = comment.id === issueId && comment.title && !comment.title_generated && !comment.target?.text_change ? el('h3', { class: 'issue-title', 'data-inline-editable': Boolean(ownsComment(comment)), ondblclick: event => doubleClickComment(event, comment, 'title') }, comment.title) : null;
    const body = el('p', { class: 'comment', 'data-inline-editable': Boolean(ownsComment(comment)), ondblclick: event => doubleClickComment(event, comment, 'body') }, ...mentionText(comment));
    const content = !draft ? [title, body] : draft.field === 'title' ? [commentEditor(comment, draft), body] : draft.field === 'body' ? [title, commentEditor(comment, draft)] : [commentEditor(comment, draft)];
    const copy = el('div', { class: 'comment-copy' }, ...content, byline);
    return el('div', { class: 'thread-comment', 'data-comment': comment.id, 'data-self': isCurrentAuthor(comment.author_id), 'aria-description': isCurrentAuthor(comment.author_id) ? 'Written by current reviewer' : null, 'data-visibility': visibility === 'private' || issueVisibility === 'private' ? 'private' : 'shared' }, copy,
      files.length ? el('div', { class: 'comment-media' },
        screenshots.length ? el('div', { class: 'attachment-strip comment-screenshots', role: 'group', 'aria-label': 'Automatic screenshots' }, ...screenshots.map(attachmentThumbnail)) : null,
        uploads.length ? el('div', { class: 'attachment-strip comment-uploads', role: 'group', 'aria-label': 'Comment attachments' }, ...uploads.map(attachmentThumbnail)) : null) : null);

  }
  function threadEntries(issue) {
    const entries = [...issue.activity.filter(event => event.kind === 'reply'), ...(c.privateNotes ? privateNotes.get(issue.id) || [] : []).map(note => ({ kind: 'private', id: note.id, created_at: note.created_at, note }))];
    return entries.sort((a, b) => (Date.parse(a.created_at) || 0) - (Date.parse(b.created_at) || 0) || a.id.localeCompare(b.id));
  }
  async function loadNotes(id) {
    if (!c.privateNotes) return;
    const request = ++notesRequest;
    try {
      const data = await (await api(`issues/${id}/notes`)).json();
      if (request !== notesRequest || !c.privateNotes) return;
      privateNotes.set(id, data.notes);
      privateReplyCounts.set(id, data.notes.length); paintReplyCounts();
      const allowed = new Map(data.notes.map(note => [note.id, note]));
      for (const [key, draft] of privateEditDrafts) if (draft.issue === id) { if (!allowed.has(key)) privateEditDrafts.delete(key); else if (draft.revision !== allowed.get(key).revision) draft.stale = true; }
      // Refresh private content even while typing, without replacing the reply form.
      if (selected?.id === id && !issuePopup.hidden) {
        const focused = root.activeElement?.closest('[data-private-edit]');
        const position = focused ? [focused.dataset.privateEdit, root.activeElement.selectionStart, root.activeElement.selectionEnd] : null;
        const thread = issuePopup.querySelector('.issue-thread'); if (!thread) return;
        const scroll = thread.scrollTop;
        thread.querySelectorAll('.private-note').forEach(node => node.remove());
        let before = thread.querySelector(':scope > .attachment-strip');
        for (const entry of threadEntries(selected).reverse()) {
          if (entry.kind === 'private') { const node = privateNoteView(entry.note); thread.insertBefore(node, before); before = node; }
          else before = thread.querySelector(`[data-comment="${entry.id}"]`) || before;
        }
        thread.scrollTop = scroll;
        if (position) { const field = issuePopup.querySelector(`[data-private-edit="${position[0]}"] textarea`); field?.focus({ preventScroll: true }); field?.setSelectionRange(position[1], position[2]); }
      }
    } catch (error) {
      if (request !== notesRequest) return;
      privateNotes.delete(id); for (const [key,draft] of privateEditDrafts) if (draft.issue === id) privateEditDrafts.delete(key);
      privateReplyCounts.delete(id);
      if (error.status === 403) { c.privateNotes = false; privateNotes.clear(); pendingPrivacy.clear(); privateReplyCounts.clear(); }
      paintReplyCounts();
      // Keep private drafts private after access loss; never turn them into shared replies.
      if (selected?.id === id) issuePopup.querySelectorAll('.private-note').forEach(node => node.remove());
    }
  }
  function renderNoteSurfaces(issueId, sidebar = false) {
    if (sidebar || panel.querySelector(`[data-issue="${issueId}"] .row-management`)) render();
    if (selected?.id === issueId && !issuePopup.hidden) renderIssue();
  }
  function canShareIssue(issue) { return c.canShareReviewLinks && !issue.pending && issue.visibility !== 'private'; }
  function canEditIssueUrl(issue) { return c.privateNotes && !issue.pending && !issue.pending_edit && (issue.visibility !== 'private' || ownsComment(issue)); }
  function hasIssueActions(issue) { return !issue.pending && (ownsComment(issue) || canEditIssueUrl(issue) || canShareIssue(issue) || issue.target.selector && !issue.target.text_change); }
  async function copyIssueReviewLink(issue, trigger) {
    await perform(trigger, async () => {
      const data = await (await api('admin/review-link')).json();
      const link = new URL(data.url);
      if (!publicSharingLink(link)) throw new Error('Could not create a review link for this site.');
      const hash = new URLSearchParams(link.hash.slice(1)); hash.set('fp-return', 'feedbackpress=' + issue.id); link.hash = hash.toString();
      try { await navigator.clipboard.writeText(link.href); message('Magic link copied.'); }
      catch (_) {
        message('Select and copy the magic link.');
        const field = el('input', { readonly: true, value: link.href, 'aria-label': 'Magic link for issue ' + issue.number });
        notice.append(field); field.focus(); field.select();
      }
    });
  }
  function noteActions(kind, item, issueId, sidebar = false) {
    const privateNote = kind === 'private note', isPrivate = privateNote || item.visibility === 'private';
    const popupId = 'fp-note-actions-' + item.id + (sidebar ? '-sidebar' : '');
    const trigger = button(icon('more'), () => {}, { class: 'fp-icon-button note-actions-trigger', 'aria-label': 'Actions for ' + kind, popovertarget: popupId, disabled: noteActionsInFlight.has(item.id) });
    const menu = el('div', { class: 'note-actions', id: popupId, popover: 'auto', role: 'group', 'aria-label': 'Actions for ' + kind });
    const action = (label, run, destructive = false, attrs = {}) => button(label, () => { menu.hidePopover(); run(); }, { class: 'note-action' + (destructive ? ' is-destructive' : ''), ...attrs });
    const editable = kind !== 'issue' || ownsComment(item);
    if (editable) menu.append(action('Edit', () => {
      if (privateNote) editPrivateNote(item, issueId);
      else editComment(item, issueId, sidebar);
    }));
    if (kind === 'issue' && canEditIssueUrl(item)) menu.append(action('Edit URL', () => editIssueUrl(item, sidebar)));
    if (kind === 'issue' && canShareIssue(item)) menu.append(action('Copy magic link', () => copyIssueReviewLink(item, trigger)));
    if (kind === 'issue' && item.target.selector && !item.target.text_change) menu.append(action('Make page note', () => withIdentity(() => saveIssueTarget(item, pageNoteTarget()))));
    if (editable && c.privateNotes) {
      if (selected?.visibility === 'private' && kind !== 'issue') menu.append(el('small', { class: 'note-action-hint' }, 'Make the issue public first to share a note.'));
      else menu.append(action(isPrivate ? 'Make public' : 'Make private', () => runNoteAction({ kind, item, issueId, sidebar, action: isPrivate ? 'public' : 'private' }, trigger), false, kind === 'issue' ? { 'data-tooltip-shortcut': 'P', 'aria-keyshortcuts': 'P' } : {}));
    }
    if (editable && (c.canDelete ?? c.privateNotes)) menu.append(action('Delete', () => runNoteAction({ kind, item, issueId, sidebar, action: 'delete' }, trigger), true, kind === 'issue' ? { 'data-tooltip': 'Delete issue', 'data-tooltip-shortcut': /Mac|iPhone|iPad/.test(navigator.platform) ? '⌫ / ⌘⌫' : 'Backspace / Ctrl Backspace', 'aria-keyshortcuts': 'Backspace Meta+Backspace Control+Backspace' } : {}));
    menu.addEventListener('beforetoggle', event => { if (event.newState === 'open') menu.style.visibility = 'hidden'; });
    menu.addEventListener('toggle', event => {
      if (event.newState !== 'open') {
        if (root.querySelector('.note-actions:popover-open')) return;
        const restoreFocus = root.activeElement === trigger;
        if (deferredListRender && open) render();
        if (deferredIssueRender && selected && !issuePopup.hidden && !root.activeElement?.matches('input, textarea, select, [contenteditable]')) renderIssue();
        if (restoreFocus) root.querySelector(`[popovertarget="${popupId}"]`)?.focus({ preventScroll: true });
        return;
      }
      const r = trigger.getBoundingClientRect(), box = menu.getBoundingClientRect();
      menu.style.left = Math.max(8, Math.min(innerWidth - box.width - 8, r.right - box.width)) + 'px';
      menu.style.top = (r.bottom + box.height + 8 < innerHeight ? r.bottom + 4 : Math.max(8, r.top - box.height - 4)) + 'px';
      menu.style.visibility = 'visible';
    });
    return el('span', { class: 'note-action-container' }, trigger, menu);
  }
  function editIssueUrl(issue, sidebar = false) {
    if (!canEditIssueUrl(issue)) return;
    editDrafts.set(issue.id, { issue: issue.id, field: 'url', sidebar, url: c.home + issue.path, revision: issue.revision });
    renderNoteSurfaces(issue.id, sidebar);
    (sidebar ? panel : issuePopup).querySelector(`[data-edit-comment="${issue.id}"] input`)?.focus({ preventScroll: true });
  }
  function noteUrlPath(value) {
    let path = value.trim();
    if (/^https?:\/\//i.test(path)) {
      const url = new URL(path), home = new URL(c.home);
      if (url.origin !== home.origin || url.username || url.password || url.hash || homePath && url.pathname !== homePath && !url.pathname.startsWith(homePath + '/')) throw new Error('Enter a page URL on this site, without a fragment or credentials.');
      path = (url.pathname.slice(homePath.length) || '/') + url.search;
    }
    let decoded;
    try { decoded = decodeURIComponent(path); } catch (_) { throw new Error('Enter a valid page URL or a path starting with /.'); }
    if (!path.startsWith('/') || path.startsWith('//') || path.length > 2000 || /[\\\s#]/.test(path) || /[\\\r\n\u0000]/.test(decoded) || decoded.startsWith('//')) throw new Error('Enter a valid page URL or a path starting with /.');
    return path;
  }
  function issueUrlEditor(issue, draft) {
    const cancel = () => { if (draft.saving) return; editDrafts.delete(issue.id); renderNoteSurfaces(issue.id, draft.sidebar); };
    const form = el('form', { class: 'comment-editor', 'data-edit-comment': issue.id, onsubmit: event => {
      event.preventDefault();
      if (draft.saving || draft.stale) return;
      let path;
      try { path = noteUrlPath(draft.url); } catch (error) { message(error.message); return; }
      if (path === issue.path) return cancel();
      draft.saving = true;
      perform(form, async () => {
        const updated = await (await api(`issues/${issue.id}/manage`, { method: 'POST', body: { action: 'url', path, revision: draft.revision } })).json();
        editDrafts.delete(issue.id); cancelLocate();
        applyIssue(updated); renderNoteSurfaces(issue.id, draft.sidebar); message('Note URL updated.');
      }).finally(() => { draft.saving = false; });
    } }, el('label', {}, 'Note URL', el('input', { type: 'text', inputmode: 'url', required: true, maxlength: 4096, value: draft.url, 'aria-label': 'Note URL', oninput: event => { draft.url = event.target.value; } })),
    el('small', { class: 'subtle' }, 'Use a URL on this site or a path such as /about/. The note and its replies stay together.'),
    draft.stale ? el('p', { class: 'warning' }, 'This note changed elsewhere. Your URL draft is kept. Cancel and reopen Edit URL to use the latest version.') : null,
    el('div', { class: 'actions' }, el('button', { type: 'submit', class: 'fp-primary', disabled: !!draft.stale }, 'Save URL'), button('Cancel', cancel, { class: 'fp-quiet', 'data-cancel-edit': true, 'aria-keyshortcuts': 'Escape' })));
    return form;
  }
  function deleteIssueShortcut(issue) {
    if (!c.privateNotes || !ownsComment(issue) || deletingIssues.has(issue.id) || editDrafts.has(issue.id)) return;
    const sidebar = open && !panel.hidden && [...panel.querySelectorAll('.issue-row')].some(row => row.dataset.issue === issue.id && row.getClientRects().length);
    if (!sidebar && (issuePopup.hidden || selected?.id !== issue.id)) return;
    const trigger = sidebar ? panel.querySelector(`[data-issue="${issue.id}"] .issue-open`) : issuePopup.querySelector('.popup-move');
    if (trigger) runNoteAction({ kind: 'issue', item: issue, issueId: issue.id, sidebar, action: 'delete', keyboard: true, session: uiSession }, trigger);
  }
  function paintIssuePrivacy(id, visibility) {
    const pin = pins.querySelector(`[data-pin-issue="${id}"]`) || pageNotePins.querySelector(`[data-pin-issue="${id}"]`);
    if (pin) paintStickyMeta(pin, pin.feedbackpressIssue);
    const row = panel.querySelector(`[data-issue="${id}"]`);
    if (row) {
      row.dataset.visibility = visibility;
      row.querySelector('.issue-open')?.setAttribute('aria-description', visibility === 'private' ? 'Private issue. Only you can read this issue.' : '');
      row.querySelector('.private-label')?.remove();
      if (visibility === 'private') row.querySelector('.row-meta')?.append(el('span', { class: 'private-label' }, 'Private · Only you'));
    }
    if (selected?.id !== id || issuePopup.hidden) return;
    issuePopup.dataset.visibility = visibility;
    for (const comment of issuePopup.querySelectorAll('[data-comment]')) {
      const ownVisibility = comment.dataset.comment === id ? visibility : selected.activity.find(event => event.id === comment.dataset.comment)?.payload.visibility;
      comment.dataset.visibility = visibility === 'private' || ownVisibility === 'private' ? 'private' : 'shared';
    }
    const byline = issuePopup.querySelector(`[data-comment="${id}"] .comment-byline`);
    byline?.querySelector('.private-label')?.remove();
    if (visibility === 'private') byline?.append(el('span', { class: 'private-label' }, 'Private'));
  }
  function runNoteAction(pending, trigger) {
    const { kind, item, issueId, action, sidebar = false } = pending, id = item.id;
    const deletingIssue = kind === 'issue' && action === 'delete';
    if (noteActionsInFlight.has(id)) return;
    noteActionsInFlight.add(id);
    const visibilityChange = kind === 'issue' && ['private', 'public'].includes(action);
    if (visibilityChange) { pendingPrivacy.set(id, action === 'private' ? 'private' : 'shared'); paintIssuePrivacy(id, pendingPrivacy.get(id)); }
    if (deletingIssue) deletingIssues.add(issueId);
    const adjacent = navigationIssues().filter(issue => !issueGroupCollapsed(issue));
    const index = adjacent.findIndex(issue => issue.id === issueId), nextTarget = adjacent[index + 1] || adjacent[index - 1];
    return perform(trigger, async () => {
      let result;
      if (kind === 'private note') {
        result = await (await api(`issues/${issueId}/notes/${id}` + (action === 'public' ? '/convert' : ''), { method: action === 'delete' ? 'DELETE' : 'POST', body: { revision: item.revision, ...(action === 'public' ? { publish: true } : {}) } })).json();
        const remaining = (privateNotes.get(issueId) || []).filter(note => note.id !== id);
        privateNotes.set(issueId, remaining); privateReplyCounts.set(issueId, remaining.length); paintReplyCounts();
        if (result.issue) applyIssue(result.issue); privateEditDrafts.delete(id); await loadNotes(issueId);
      } else {
        const path = `issues/${issueId}` + (kind === 'issue' ? '' : `/comments/${id}`) + '/manage';
        result = await (await api(path, { method: 'POST', body: { action, revision: selected?.id === issueId ? selected.revision : kind === 'issue' ? item.revision : item.edit_revision } })).json();
        clearAttachments(true);
        if (result.deleted) {
          for (const job of sharedJobs.values()) if (job.issueId === issueId) makeJobPrivate(job);
          removeStatusCount(issueId); issueCache.delete(issueId); issues = issues.filter(issue => issue.id !== issueId); pageIssues = pageIssues.filter(issue => issue.id !== issueId); privateNotes.delete(issueId); total = Math.max(0, total - 1);
          if (selected?.id === issueId) { cancelLocate(); selected = null; issuePopup.replaceChildren(); issuePopup.hidden = true; tether.hidden = true; panel.hidden = !open; }
          render(); drawPins(); scheduleCacheSave();
        } else applyIssue(result);
      }
      editDrafts.delete(id);
      if (sidebar) render();
      if (selected?.id === issueId && !issuePopup.hidden) renderIssue();
      message(action === 'public' ? 'Now public to project reviewers.' : action === 'private' ? 'Now private to your WordPress email.' : 'Deleted from review.');
      if (result?.deleted && pending.keyboard && pending.session === uiSession && shortcutIssueId === issueId && !root.activeElement?.matches('input, textarea, [contenteditable]')) {
        if (!issues.length && total > 0) await load();
        const next = issues.find(issue => issue.id === nextTarget?.id) || issues.find(issue => !issueGroupCollapsed(issue));
        targetIssueShortcuts(next?.id || null);
        const focus = next ? panel.querySelector(`[data-issue="${next.id}"] .issue-open`) : panel.querySelector('[aria-label="Dismiss issues"]');
        focus?.focus({ preventScroll: true }); focus?.scrollIntoView({ block: 'nearest' });
      }
    }).then(saved => { pendingPrivacy.delete(id); if (!saved && visibilityChange) paintIssuePrivacy(id, item.visibility === 'private' ? 'private' : 'shared'); return saved; }).finally(() => {
      noteActionsInFlight.delete(id); if (deletingIssue) deletingIssues.delete(issueId);
      root.querySelectorAll(`[popovertarget^="fp-note-actions-${id}"]`).forEach(control => { control.disabled = busy; if (busy) control.setAttribute('data-fp-busy-disabled', ''); });
    });
  }
  function privateNoteView(note) {
    const issueId = note.issue_id || selected.id;
    const agent = note.author_kind === 'agent', self = !agent && Boolean(actorId);
    const byline = el('div', { class: 'comment-byline' }, agent ? agentAvatar(note.agent) : authorAvatar(actorId, note.author_name), el('strong', { class: 'comment-author' }, agent ? note.agent + ' for ' + note.author_name : note.author_name), el('span', { class: 'private-label' }, 'Private'));
    const time = commentTime(note.created_at); if (time) byline.append(time);
    if (!privateEditDrafts.has(note.id)) byline.append(noteActions('private note', note, issueId));
    const draft = privateEditDrafts.get(note.id);
    const editor = draft ? el('form', { class: 'comment-editor', 'data-private-edit': note.id, 'data-inline-editor': draft.inline, onsubmit: async event => {
      event.preventDefault();
      if (draft.stale || draft.saving) return;
      if (draft.inline && draft.body === note.body) { privateEditDrafts.delete(note.id); renderIssue(); return; }
      draft.saving = true;
      const form = event.currentTarget; form.querySelector('textarea').disabled = true;
      await perform(form, async () => {
        await api(`issues/${issueId}/notes/${note.id}`, { method: 'POST', body: { body: draft.body, revision: draft.revision } });
        privateEditDrafts.delete(note.id); await loadNotes(issueId);
      });
      draft.saving = false;
      const field = issuePopup.querySelector(`[data-private-edit="${note.id}"] textarea`);
      if (field && privateEditDrafts.get(note.id) === draft) field.disabled = false;
    } }, draft.stale ? el('p', { class: 'warning' }, 'This note changed elsewhere. Your draft is kept. Cancel and reopen Edit to use the latest version.') : null, el('textarea', { rows: draft.inline ? 1 : 3, maxlength: 20000, required: true, disabled: !!draft.saving, 'aria-label': 'Edit private note', 'aria-keyshortcuts': 'Meta+Enter Control+Enter', oninput: event => draft.body = event.target.value }, draft.body), draft.inline ? null : el('div', { class: 'actions' }, el('button', { type: 'submit', class: 'fp-primary', disabled: !!draft.stale }, 'Save'), button('Cancel', () => { privateEditDrafts.delete(note.id); renderIssue(); }, { class: 'fp-quiet', 'data-cancel-edit': true, 'aria-keyshortcuts': 'Escape' }))) : el('p', { class: 'comment', 'data-inline-editable': c.privateNotes, ondblclick: event => { if (event.target.closest('a,button,input,textarea,select,[contenteditable]')) return; event.preventDefault(); event.stopPropagation(); editPrivateNote(note, issueId, true); } }, ...linkedText(note.body));
    return el('div', { class: 'thread-comment private-note', 'data-note': note.id, 'data-self': self, 'aria-description': self ? 'Written by current reviewer' : null, 'data-visibility': 'private' }, el('div', { class: 'comment-copy' }, editor, byline));
  }
  function renderIssue() {
    stopIssueReturn();
    deferredIssueRender = false;
    closeMentionMenu();
    const issue = selected; const threadScroll = stylesReady && previewIssueId === issue.id ? issuePopup.querySelector('.issue-thread')?.scrollTop || 0 : threadScrolls.get(issue.id) || 0; issuePopup.dataset.status = issue.status; issuePopup.dataset.visibility = pendingPrivacy.get(issue.id) || issue.visibility || 'shared';
    threadScrolls.set(issue.id, threadScroll);
    if (previewIssueId !== issue.id) { clearAttachments(); previewIssueId = issue.id; }
    const items = navigationIssues();
    const index = items.findIndex(item => item.id === issue.id);
    const issueActions = hasIssueActions(issue) && !editDrafts.has(issue.id) ? noteActions('issue', issue, issue.id) : null;
    issuePopup.replaceChildren(el('header', { class: 'popup-header' }, statusControl(issue, 'popup-status'), button('Issue ' + issue.number, () => { if (issuePopup.hasAttribute('data-peeking')) locate(selected); }, { class: 'issue-reference popup-move', 'aria-label': 'Move issue window', 'aria-keyshortcuts': 'ArrowUp ArrowDown ArrowLeft ArrowRight Home', onblur: event => event.currentTarget.removeAttribute('data-pointer-focus') }), el('div', { class: 'popup-navigation' },
      button(icon('previous'), () => stepIssue(-1), { class: 'fp-icon-button', 'aria-label': 'Previous issue', title: 'Previous issue', 'data-tooltip-shortcut': '← / ↑', 'aria-keyshortcuts': 'ArrowLeft ArrowUp', disabled: index <= 0 && listPage <= 1 }),
      button(icon('next'), () => stepIssue(1), { class: 'fp-icon-button', 'aria-label': 'Next issue', title: 'Next issue', 'data-tooltip-shortcut': '→ / ↓', 'aria-keyshortcuts': 'ArrowRight ArrowDown', disabled: index >= items.length - 1 && listPage * 50 >= total }),
      button(icon('dock'), toggleIssueWindowDock, { class: 'fp-icon-button popup-dock', 'aria-label': issueWindowDocked ? 'Undock issue window' : 'Dock issue window', 'aria-pressed': String(issueWindowDocked), disabled: innerWidth < 900 }),
      issueActions, button(icon('close'), () => { if (!busy) { closeIssue(); (panel.hidden ? viewButton : panel.querySelector('[aria-label="Dismiss issues"]')).focus(); } }, { class: 'fp-icon-button popup-close', 'aria-label': 'Dismiss issue', 'aria-keyshortcuts': 'Escape' }))));
    const replies = issue.activity.filter(event => event.kind === 'reply');
    const filesFor = id => issue.files.filter(file => (file.comment_id || issue.id) === id);
    const thread = el('div', { class: 'issue-thread', 'aria-label': 'Conversation' }, textChangeView(issue), commentView(issue, filesFor(issue.id)));
    for (const entry of threadEntries(issue)) thread.append(entry.kind === 'private' ? privateNoteView(entry.note) : commentView({ ...entry.payload, id: entry.id, created_at: entry.created_at }, filesFor(entry.id)));
    const known = new Set([issue.id, ...replies.map(event => event.id)]);
    const unmatched = issue.files.filter(file => !known.has(file.comment_id || issue.id));
    if (unmatched.length) thread.append(el('div', { class: 'attachment-strip', role: 'group', 'aria-label': 'Uploads awaiting comment sync' }, ...unmatched.map(attachmentThumbnail)));
    if (issue.path !== pagePath) issuePopup.append(el('p', { class: 'issue-page-context subtle', role: 'note' }, 'Viewing this ticket away from its original page: ', el('a', { href: c.home + issue.path }, pageLabel(issue.path))));
    issuePopup.append(thread);
    const reply = el('textarea', { name: 'body', rows: 2, maxlength: 10000, required: true, placeholder: 'Reply or attach files…', 'aria-label': 'Reply', 'aria-keyshortcuts': 'Meta+Enter Control+Enter', oninput: event => replyDrafts.set(issue.id, event.target.value) }); reply.value = replyDrafts.get(issue.id) || '';
    const files = replyFiles.get(issue.id) || []; replyFiles.set(issue.id, files);
    const queued = el('div', { class: 'attached-files reply-queued', 'aria-live': 'polite' });
    function renderQueued() {
      reply.required = privateReply.has(issue.id) || !files.length;
      queued.replaceChildren(...files.map((file, index) => el('div', { class: 'attached-file' }, el('small', {}, file.name), button(icon('close'), () => {
        files.splice(index, 1);
        renderQueued();
      }, { class: 'fp-icon-button', 'aria-label': 'Remove ' + file.name })))); if (queued.isConnected) positionDraft();
    }
    const input = el('input', { type: 'file', name: 'files', multiple: true, class: 'visually-hidden', accept: attachmentAccept, 'aria-label': 'Issue attachments' });
    input.addEventListener('change', () => {
      for (const file of input.files) {
        const error = attachmentError(file); if (error) { message(error); continue; }
        if (!files.some(existing => existing.name === file.name && existing.size === file.size && existing.lastModified === file.lastModified)) files.push(file);
      }
      input.value = ''; renderQueued();
    });
    renderQueued();
    const attach = button(icon('attach'), () => input.click(), { class: 'fp-icon-button attachment-button', 'aria-label': 'Attach files to reply', title: 'Attach files to this reply (15 MiB each)', disabled: privateReply.has(issue.id) });
    const privateToggle = c.privateNotes && issue.visibility !== 'private' ? el('label', { class: 'private-reply-toggle' }, el('input', { type: 'checkbox', role: 'switch', checked: privateReply.has(issue.id), onchange: event => { closeMentionMenu(); if (event.target.checked) privateReply.add(issue.id); else privateReply.delete(issue.id); input.disabled = attach.disabled = event.target.checked; reply.required = event.target.checked || !files.length; reply.feedbackpressMentionEnabled?.(); reply.placeholder = event.target.checked ? 'Private note, visible only to your WordPress email…' : 'Reply or attach files…'; } }), el('span', { class: 'private-switch-track', 'aria-hidden': 'true' }), el('span', { class: 'private-switch-label' }, 'Private note')) : null;
    input.disabled = privateReply.has(issue.id); reply.placeholder = privateReply.has(issue.id) ? 'Private note, visible only to your WordPress email…' : reply.placeholder;
    issuePopup.append(el('form', { class: 'reply-form', onsubmit: event => {
      if (!privateReply.has(issue.id)) { event.preventDefault(); return submitReply(event.target, issue.id); }
      event.preventDefault(); if (files.length) { message('Remove queued attachments before leaving a private note.'); return; }
      const body = reply.value, key = crypto.randomUUID(); imageDropJob = null;
      replyDrafts.delete(issue.id); mentionDrafts.delete('reply:' + issue.id); reply.value = '';
      privateWork('private note', async () => {
        const note = await (await api(`issues/${issue.id}/notes`, { method: 'POST', requestId: key, body: { body, kind: 'human' } })).json();
        await loadNotes(issue.id); revealThreadEntry(issue.id, note.id);
      });
    } }, issue.visibility === 'private' ? el('small', { class: 'subtle' }, 'Replies in this private issue are visible only to you.') : null, el('div', { class: 'composer-field reply-field' }, mentionField(reply, 'reply:' + issue.id, [], () => issue.visibility !== 'private' && !privateReply.has(issue.id)), queued, el('div', { class: 'reply-toolbar' }, attach, privateToggle, el('button', { type: 'submit', class: 'fp-primary', title: 'Send reply', 'data-tooltip-shortcut': submitShortcut }, 'Reply'))), input));
    issuePopup.append(button(icon('resize'), () => {}, { class: 'popup-resize', 'aria-label': 'Resize issue window', 'aria-description': 'Drag to resize. Arrow keys change size; Shift changes it faster. Home resets size.', 'aria-keyshortcuts': 'ArrowUp ArrowDown ArrowLeft ArrowRight Home' }));
    issuePopup.hidden = false; drawPins(); positionDraft(); restoreThreadScroll();
  }
  const pendingForms = new WeakSet();
  async function perform(form, work) {
    if (pendingForms.has(form)) return false;
    const session = uiSession; pendingForms.add(form); form.setAttribute('aria-busy', 'true');
    const controls = form.matches('button') ? [form] : [...form.querySelectorAll('[type=submit]')];
    controls.forEach(control => { control.disabled = true; });
    try { await work(); return true; } catch (error) { if (session === uiSession) message(error.message); return false; }
    finally { pendingForms.delete(form); form.removeAttribute('aria-busy'); controls.forEach(control => { control.disabled = false; }); }
  }
  function setStatus(issue, status) {
    if (!identified()) return withIdentity(() => setStatus(issue, status));
    if (selected?.id === issue.id) issue = selected;
    if (issue.pending) return;
    const tail = [...sharedJobs.values()].at(-1);
    if (tail?.phase === 'text' && !tail.error && tail.kind === 'status' && tail.issueId === issue.id && !tail.sentBody) {
      tail.body.status = status; storeJob(tail).catch(error => { tail.error = error.message; renderJobs(); });
      applyIssue(issueCache.get(issue.id)?.issue || issue); renderJobs(); return;
    }
    enqueueShared('status', `issues/${issue.id}/status`, { author: name, status, revision: issue.revision });
  }
  function submitReply(form, id) {
    const current = issueCache.get(id)?.issue || selected;
    if (!current || current.pending) return;
    const content = readMentionField(form.elements.body), files = [...(replyFiles.get(id) || [])];
    if (!content.body && !files.length) return;
    if (!identified()) return withIdentity(() => submitReply(form, id));
    imageDropJob = null;
    replyDrafts.delete(id); mentionDrafts.delete('reply:' + id); replyFiles.delete(id); form.elements.body.value = '';
    const key = replyOperations.get(id)?.key || crypto.randomUUID(); replyOperations.delete(id);
    enqueueShared('reply', `issues/${id}/replies`, { author: name, author_email: email, ...content, attachment_only: !content.body && files.length > 0, revision: current.revision }, files, null, key);
  }
  async function upload(id, file, capture = false, comment = null, requestId = null) {
    const error = attachmentError(file); if (error) throw new Error(error);
    const data = new FormData(); data.append('file', file); data.append('screenshot', capture ? '1' : '0');
    if (comment) data.append('comment_id', comment);
    await api(`issues/${id}/files`, { method: 'POST', body: data, ...(requestId ? { requestId } : {}) });
  }
  let textSession = null;
  function stopTextSession() {
    const session = textSession; textSession = null; if (!session) return;
    const { node } = session;
    if (node.textContent === session.last) node.replaceChildren(...session.originalNodes);
    if (session.editing && node.getAttribute('contenteditable') === 'plaintext-only') {
      if (session.editable === null) node.removeAttribute('contenteditable'); else node.setAttribute('contenteditable', session.editable);
    }
    for (const [element, key, value, priority, applied] of session.styles) if (element.style.getPropertyValue(key) === applied) { if (value) element.style.setProperty(key, value, priority); else element.style.removeProperty(key); }
    for (const [element, type, listener, capture] of session.listeners) element.removeEventListener(type, listener, capture);
  }
  function editableTextNode(target) {
    const node = resolveTarget({ target, path: pagePath })?.node;
    if (!isPlainTextNode(node)) return null;
    return node;
  }
  function isPlainTextNode(node) {
    if (!node || [...node.children].some(child => child.tagName !== 'BR') || !node.matches('h1,h2,h3,h4,h5,h6,p,a,button,label,span,li,strong,em') || node.closest('form,#wpadminbar,[data-feedbackpress-private]') || node.isContentEditable || !node.textContent.trim() || node.textContent.length > 10000) return false;
    return true;
  }
  function pickTextNode(target) {
    const control = target.closest('a,button,[role="button"]');
    if (control && !isPlainTextNode(control)) {
      const labels = [...control.querySelectorAll('span,strong,em')].filter(node => isPlainTextNode(node) && !node.closest('svg,[aria-hidden=true],[hidden]') && node.getClientRects().length);
      if (labels.length === 1) return labels[0];
    }
    return isPlainTextNode(target) ? target : null;
  }
  function textSelectionAtPoint(node, x, y) {
    const text = document.createRange(); text.selectNodeContents(node);
    if (![...text.getClientRects()].some(rect => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom)) return { start: 0, end: node.textContent.length };
    const caret = document.caretPositionFromPoint?.(x, y), range = !caret && document.caretRangeFromPoint?.(x, y);
    const container = caret?.offsetNode || range?.startContainer;
    let offset = node.textContent.length;
    if (container && node.contains(container)) { text.setEnd(container, caret?.offset ?? range.startOffset); offset = text.toString().length; }
    return { start: offset, end: offset };
  }
  function applyTextSelection(node, selection) {
    node.focus({ preventScroll: true });
    const range = document.createRange(); range.selectNodeContents(node);
    if (node.firstChild) { range.setStart(node.firstChild, selection.start); range.setEnd(node.firstChild, selection.end); }
    const current = window.getSelection(); current.removeAllRanges(); current.addRange(range);
  }
  function startTextSession(node, value, editing, changed = () => {}) {
    stopTextSession();
    const session = { node, original: node.textContent, originalNodes: [...node.childNodes], last: value, editable: node.getAttribute('contenteditable'), editing, styles: [], listeners: [] };
    textSession = session; node.textContent = value;
    const listen = (type, callback, capture = false, element = node) => { element.addEventListener(type, callback, capture); session.listeners.push([element, type, callback, capture]); };
    const style = (element, key, value) => { const previous = [element, key, element.style.getPropertyValue(key), element.style.getPropertyPriority(key)]; element.style.setProperty(key, value, 'important'); session.styles.push([...previous, element.style.getPropertyValue(key)]); };
    for (const [key,value] of [['outline','1px solid ' + getComputedStyle(host).getPropertyValue('--fp-todo-ink').trim()],['outline-offset','3px']]) style(node,key,value);
    const control = node.closest('a,button,[role="button"]') || node;
    let pointer = null;
    listen('pointerdown', event => { if (control.contains(event.target)) pointer = { x: event.clientX, y: event.clientY }; }, true, window);
    listen('click', event => {
      if (!control.contains(event.target)) return;
      event.preventDefault(); event.stopImmediatePropagation();
      if (editing && event.detail === 1 && (!pointer || Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) < 4)) applyTextSelection(node, textSelectionAtPoint(node, event.clientX, event.clientY));
    }, true, window);
    if (editing) {
      style(node, 'user-select', 'text'); style(node, '-webkit-user-select', 'text'); style(control, 'cursor', 'text');
      node.setAttribute('contenteditable','plaintext-only');
      listen('input', () => { session.last = node.textContent; changed(session.last); positionDraft(); });
      listen('beforeinput', event => { if (event.inputType.startsWith('format')) event.preventDefault(); });
      listen('keydown', event => { if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') { event.preventDefault(); composer.querySelector('form')?.requestSubmit(); } });
    }
    return session;
  }
  function textDiff(original, proposed) {
    const a=original.match(/\s+|[^\s]+/g)||[], b=proposed.match(/\s+|[^\s]+/g)||[];
    const old=[], next=[], combined=[];
    const append=(out,tag,value)=>{if(value)out.push(tag?el(tag,{},value):document.createTextNode(value));};
    if(a.length*b.length>262144){
      let start=0,end=0;while(start<a.length&&start<b.length&&a[start]===b[start])start++;
      while(end<a.length-start&&end<b.length-start&&a[a.length-1-end]===b[b.length-1-end])end++;
      const prefix=a.slice(0,start).join(''),suffix=end?a.slice(-end).join(''):'';
      append(old,null,prefix);append(next,null,prefix);append(old,'del',a.slice(start,a.length-end).join(''));append(next,'ins',b.slice(start,b.length-end).join(''));append(old,null,suffix);append(next,null,suffix);
      append(combined,null,prefix);append(combined,'del',a.slice(start,a.length-end).join(''));append(combined,'ins',b.slice(start,b.length-end).join(''));append(combined,null,suffix);
      return {old,next,combined};
    }
    const width=b.length+1, table=new Uint16Array((a.length+1)*width);
    for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)table[i*width+j]=a[i]===b[j]?1+table[(i+1)*width+j+1]:Math.max(table[(i+1)*width+j],table[i*width+j+1]);
    let i=0,j=0,removed='',added='';
    const flush=()=>{append(old,'del',removed);append(next,'ins',added);append(combined,'del',removed);append(combined,'ins',added);removed=added='';};
    while(i<a.length||j<b.length){
      if(i<a.length&&j<b.length&&a[i]===b[j]){flush();append(old,null,a[i]);append(next,null,b[j]);append(combined,null,a[i]);i++;j++;}
      else if(i<a.length&&(j===b.length||table[(i+1)*width+j]>=table[i*width+j+1]))removed+=a[i++];else added+=b[j++];
    }
    flush();return {old,next,combined};
  }
  function textChangeView(issue) {
    const change = issue.target?.text_change; if (!change) return null;
    const diff = textDiff(change.original,change.proposed);
    const copy = button(icon('copy'), () => navigator.clipboard.writeText(change.proposed).then(()=>message('Replacement copied.')).catch(()=>message('Select and copy the replacement text.')), {class:'fp-icon-button text-change-copy', 'aria-label':'Copy replacement'});
    const short = Math.max(...[change.original,change.proposed].map(text=>text.trim().split(/\s+/).length))<=10;
    return el('div', {class:'text-change-view','data-layout':short?'stacked':'inline'},
      short ? el('div',{class:'text-change-original','aria-label':'Original text'},...diff.old) : null,
      el('div',{class:'text-change-replacement'},short ? el('div',{class:'text-change-proposed','aria-label':'Replacement text'},...diff.next) : el('div',{class:'text-change-unified', 'aria-label':'Text changes'},...diff.combined),copy));
  }
  function restoreTextPreview(node, preview) {
    if (node.textContent === preview.proposed && !node.childElementCount) node.replaceChildren(...preview.originalNodes);
    for (const [key,value,priority,applied] of preview.styles) if (node.style.getPropertyValue(key)===applied) { if(value)node.style.setProperty(key,value,priority);else node.style.removeProperty(key); }
    textPreviews.delete(node);textHighlightsDirty=true;
  }
  const wordHighlights = typeof Highlight==='function' && CSS.highlights ? new Highlight() : null;
  const wordHighlightStyle = document.createElement('style');wordHighlightStyle.dataset.html2canvasIgnore='true';
  wordHighlightStyle.textContent='::highlight(feedbackpress-replacements){background-color:#b9e2c7;color:#164f2a;text-decoration:underline}';
  document.head.append(wordHighlightStyle);
  function updateTextHighlights() {
    if(!wordHighlights || !textHighlightsDirty)return;
    textHighlightsDirty=false;wordHighlights.clear();
    for(const [node,preview] of textPreviews)if(node.textContent===preview.proposed && node.firstChild?.nodeType===Node.TEXT_NODE && node.firstChild.length===preview.proposed.length)for(const [start,end] of preview.ranges){
      const range=document.createRange();range.setStart(node.firstChild,start);range.setEnd(node.firstChild,end);wordHighlights.add(range);
    }
    if(wordHighlights.size)CSS.highlights.set('feedbackpress-replacements',wordHighlights);else CSS.highlights.delete('feedbackpress-replacements');
  }
  function syncTextPreviews(visible) {
    const wanted = new Map(), conflicts = new Set();
    if (showTextChanges && !draft && !picking && !pageLeaving && !cacheDenied) {
      for (const issue of visible) {
        const change=issue.target?.text_change;
        if (!change || issue.path!==pagePath) continue;
        const node=resolveTarget(issue)?.node;
        if (!isPlainTextNode(node) || conflicts.has(node)) continue;
        if (wanted.has(node)) { if(wanted.get(node).proposed!==change.proposed){wanted.delete(node);conflicts.add(node);} continue; }
        const current=textPreviews.get(node);
        if ((current?.original ?? node.textContent)!==change.original || (current && node.textContent!==current.proposed)) continue;
        wanted.set(node,{...change,id:issue.id});
      }
    }
    for (const [node,preview] of textPreviews) if (!wanted.has(node) || wanted.get(node).proposed!==preview.proposed) restoreTextPreview(node,preview);
    for (const [node,change] of wanted) if (!textPreviews.has(node) && node.textContent===change.original) {
      const styles=[];
      for(const [key,value] of (wordHighlights ? [] : [['text-decoration-line','underline'],['text-decoration-style','dotted']])) {
        const previous=[key,node.style.getPropertyValue(key),node.style.getPropertyPriority(key)];node.style.setProperty(key,value,'important');styles.push([...previous,node.style.getPropertyValue(key)]);
      }
      let offset=0;const ranges=[];
      for(const part of textDiff(change.original,change.proposed).next){const end=offset+part.textContent.length;if(part.nodeName==='INS' && end>offset)ranges.push([offset,end]);offset=end;}
      textPreviews.set(node,{...change,originalNodes:[...node.childNodes],styles,ranges});textHighlightsDirty=true;node.textContent=change.proposed;
    }
    updateTextHighlights();
  }
  addEventListener('pageshow',event=>{if(event.persisted){pageLeaving=false;drawPins();}});
  function selectedPageText() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount !== 1 || !selection.toString().trim()) return null;
    const range = selection.getRangeAt(0), container = range.commonAncestorContainer;
    const node = container.nodeType === Node.TEXT_NODE ? container.parentElement : container;
    if (!(node instanceof Element) || node.getRootNode() !== document || node === host || textPreviews.has(node) || !isPlainTextNode(node)) return null;
    const before = range.cloneRange(); before.selectNodeContents(node); before.setEnd(range.startContainer,range.startOffset);
    return {node,original:node.textContent,start:before.toString().length,end:before.toString().length+range.toString().length};
  }
  function suggestSelection(selection) {
    if (!selection?.node.isConnected || selection.node.textContent !== selection.original) return false;
    const rect = selection.node.getBoundingClientRect(), anchor = makeTarget(selection.node,rect.left+rect.width/2,rect.top+rect.height/2);
    if (!anchor) return false;
    newDraft(anchor,selection); return true;
  }

  function renderDraft(selection = null) {
    const files = [];
    const visibility = el('input', { type: 'checkbox', name: 'private', role: 'switch', 'aria-description': 'Visible only to your logged-in WordPress email.', onchange: () => { closeMentionMenu(); form.elements.body.feedbackpressMentionEnabled?.(); } });
    const privacy = c.privateNotes ? el('label', { class: 'private-reply-toggle' }, visibility, el('span', { class: 'private-switch-track', 'aria-hidden': 'true' }), el('span', { class: 'private-switch-label' }, 'Private note')) : null;
    const input = el('input', { type: 'file', name: 'files', 'aria-label': 'Attachments', class: 'visually-hidden', tabindex: '-1', accept: attachmentAccept, multiple: true });
    const attached = el('div', { class: 'attached-files', 'aria-live': 'polite' });
    function renderFiles() {
      attached.replaceChildren(...files.map((file, index) => el('div', { class: 'attached-file' }, el('small', {}, file.name), button(icon('close'), () => { files.splice(index, 1); renderFiles(); }, { class: 'fp-icon-button', 'aria-label': 'Remove ' + file.name, title: 'Remove ' + file.name }))));
      positionDraft();
    }
    function addFiles(incoming) {
      for (const file of incoming) {
        const error = attachmentError(file); if (error) { message(error); continue; }
        if (!files.some(existing => existing.name === file.name && existing.size === file.size && existing.lastModified === file.lastModified)) files.push(file);
      }
      renderFiles();
    }
    input.addEventListener('change', () => { addFiles(input.files); input.value = ''; });
    const initialStatus = el('input', { type: 'hidden', name: 'status', value: 'todo' });
    const statusPicker = el('div', { class: 'composer-status' });
    const setInitialStatus = status => {
      initialStatus.value = status;
      statusPicker.replaceChildren(statusControl({ status }, 'draft-status', next => { setInitialStatus(next); statusPicker.querySelector(`[data-status-action="${next}"]`).focus(); }));
    };
    setInitialStatus('todo');
    const form = el('form', { onsubmit: submitDraft }, initialStatus,
      el('input', { name: 'title', type: 'text', class: 'composer-title', required: true, placeholder: 'Issue title', 'aria-label': 'Issue title' }),
      el('label', { class: 'visually-hidden', for: 'fp-comment' }, 'What needs to change?'),
      el('div', { class: 'composer-field' },
        mentionField(el('textarea', { id: 'fp-comment', name: 'body', rows: 3, maxlength: 20000, placeholder: 'Description (optional)…', 'aria-keyshortcuts': 'Meta+Enter Control+Enter' }), 'draft:' + draftOperation, [], () => !visibility.checked),
        button(icon('attach'), () => input.click(), { class: 'fp-icon-button attachment-button', 'aria-label': 'Attach files', title: 'Attach files (15 MiB each)' })),
      input, attached,
      el('div', { class: 'composer-footer' }, privacy, el('button', { type: 'submit', class: 'fp-primary', title: 'Submit feedback', 'data-tooltip-shortcut': submitShortcut, 'aria-keyshortcuts': 'Meta+Enter Control+Enter' }, 'Submit feedback')));
    let mode = 'note', proposed = '', original = '';
    const textNode = editableTextNode(draft);
    if (textNode) { original = textNode.textContent; proposed = original; }
    const summary = el('p', {class:'text-change-hint', hidden:true}, 'Edit here or directly on the page.');
    const originalCopy = el('div', {class:'text-change-draft', hidden:true},el('small',{},'Original wording'),el('p',{},original));
    const replacement = el('textarea', {class:'text-change-input',rows:3,maxlength:10000,'aria-label':'Change text to',placeholder:'New wording…',oninput:()=>{
      proposed=replacement.value; form.feedbackpressTextChange={original,proposed};
      if (textSession?.editing && textSession.node === textNode && textNode.textContent === textSession.last) { textNode.textContent=proposed; textSession.last=proposed; }
      positionDraft();
    }});
    const replacementField = el('label',{class:'text-change-editor',hidden:true},el('span',{},'Change text to'),replacement);
    const modes = el('div', {class:'feedback-types',role:'group','aria-label':'Feedback type'});
    const submit = form.querySelector('[type=submit]');
    for (const [value,label] of [['note','Note'],['text','Text change']]) modes.append(button(label, () => {
      if (mode === 'text') proposed = textSession?.last ?? proposed;
      stopTextSession(); mode = value;
      modes.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.kind===mode)));
      originalCopy.hidden = summary.hidden = replacementField.hidden = mode !== 'text';
      form.querySelector('.composer-field').hidden = mode === 'text';
      form.querySelector('label[for=fp-comment]').hidden = mode === 'text';
      replacement.value = proposed; replacement.required = mode === 'text';
      form.elements.title.hidden = mode === 'text'; form.elements.title.required = mode !== 'text';
      submit.textContent = mode === 'text' ? 'Save suggestion' : 'Submit feedback';
      form.feedbackpressTextChange = mode === 'text' ? {original,proposed} : null;
      if (mode === 'text') {
        if (!textNode.isConnected || textNode.textContent !== original) { message('The selected text changed. Place a new pin to review it.'); return; }
        startTextSession(textNode,proposed,true,value=>{ proposed=value; replacement.value=value; form.feedbackpressTextChange={original,proposed}; });
        textNode.focus({preventScroll:true});
      }
      positionDraft();
    }, {class:'fp-quiet', 'data-kind':value,'aria-pressed':String(value==='note'), disabled:value==='text'&&!textNode, title:value==='text'&&!textNode?'Select a heading, paragraph or plain-text label':label}));
    form.prepend(originalCopy,replacementField); form.append(summary);
    form.feedbackpressModes = modes;
    form.feedbackpressFiles = files;
    form.feedbackpressAddFiles = addFiles;
    composer.replaceChildren(modes, el('div', { class: 'composer-top' }, statusPicker, button(icon('close'), () => { if (!busy) startPick(); }, { class: 'fp-icon-button', 'aria-label': 'Close feedback', 'aria-keyshortcuts': 'Escape', title: 'Discard this pin' })), form);
    composer.hidden = false; draftPin.hidden = !draft.selector; positionDraft();
    if (selection && selection.node === textNode) {
      modes.querySelector('[data-kind=text]').click();
      applyTextSelection(textNode, selection);
    } else form.elements.title.focus();
  }
  function closeDraft() { stopPinPress(); stopTextSession(); closeMentionMenu(); mentionDrafts.delete(composer.querySelector('[name=body]')?.feedbackpressMentionState?.key); draft = null; screenshot = null; composer.hidden = true; draftPin.hidden = true; tether.hidden = true; }
  function newDraft(target, selection = null) {
    if(!reviewAccess.can_create){message('New client tickets are paused. You can still reply to existing tickets.');return;}
    cancelLocate();
    if (busy) return;
    returnIssueToSticky();
    imageDropJob = null; clearImageDrop();
    cancelPick(); clearAttachments(); selected = null; issuePopup.hidden = true; draft = target; draftOperation = crypto.randomUUID(); panel.hidden = !open || innerWidth < 900; updateChrome(); viewButton.setAttribute('aria-expanded', String(open));
    notice.hidden = true; drawPins(); screenshot = capture(target); renderDraft(selection);
  }
  function sizeInlineFields() {
    if (issuePopup.hidden || CSS.supports('field-sizing', 'content')) return;
    for (const field of issuePopup.querySelectorAll('[data-inline-editor] textarea')) {
      field.style.height = 'auto';
      field.style.height = field.scrollHeight + 'px';
    }
  }
  issuePopup.addEventListener('input', sizeInlineFields, true);
  issuePopup.addEventListener('focusin', sizeInlineFields);
  function avoidPageNotes(surface, position, bounds, compact = true) {
    if (surface === issuePopup) return position;
    const rail = pageNotes.getBoundingClientRect();
    const obstacles = pageNotes.hidden ? [] : [...pageNotePins.children].map(note => {
      const rect = (note.classList.contains('is-expanded') ? note.querySelector('.pin-number') : note).getBoundingClientRect();
      return { left: Math.max(rect.left, rail.left), right: Math.min(rect.right, rail.right), top: Math.max(rect.top, rail.top), bottom: Math.min(rect.bottom, rail.bottom) };
    }).filter(rect => rect.right > rect.left && rect.bottom > rect.top);
    if (!pageNoteDrop.hidden) obstacles.push(pageNoteDrop.getBoundingClientRect());
    if (!obstacles.length) return position;
    const { width, height } = surface.getBoundingClientRect(), gap = 12;
    const clear = (point, size = height) => point.x >= bounds.left && point.x + width <= bounds.right && point.y >= bounds.top && point.y + size <= bounds.bottom && obstacles.every(rect => point.x + width + gap <= rect.left || point.x >= rect.right + gap || point.y + size + gap <= rect.top || point.y >= rect.bottom + gap);
    if (clear(position)) return position;
    const xs = [position.x, bounds.left, bounds.right - width, ...obstacles.flatMap(rect => [rect.right + gap, rect.left - gap - width])];
    const ys = [position.y, bounds.top, bounds.bottom - height, ...obstacles.flatMap(rect => [rect.bottom + gap, rect.top - gap - height])];
    const candidates = xs.flatMap(x => ys.map(y => ({ x, y }))).filter(point => clear(point));
    candidates.sort((a, b) => Math.hypot(a.x - position.x, a.y - position.y) - Math.hypot(b.x - position.x, b.y - position.y));
    if (candidates.length) return candidates[0];
    if (compact) {
      const above = Math.min(...obstacles.map(rect => rect.top)) - gap - bounds.top;
      const below = bounds.bottom - Math.max(...obstacles.map(rect => rect.bottom)) - gap;
      const available = Math.max(above, below);
      if (available >= 200) {
        surface.style.maxHeight = Math.min(height, available) + 'px';
        const fittedHeight = surface.getBoundingClientRect().height;
        const point = { x: Math.max(bounds.left, Math.min(position.x, bounds.right - width)), y: above >= below ? bounds.top : bounds.bottom - fittedHeight };
        if (clear(point, fittedHeight)) return point;
      }
    }
    // On cramped viewports controls remain above the card so pins can still be dragged.
    return position;
  }
  function positionDraft() {
    sizeInlineFields();
    draftPin.classList.toggle('classic-pin', markerStyle !== 'sticky');
    const surface = draft ? composer : selected && !issuePopup.hidden ? issuePopup : null;
    const anchor = draft || selected?.target;
    if (!surface || !anchor || surface.hidden) return;
    const viewport = window.visualViewport;
    const alongside = !panel.hidden && innerWidth >= 900;
    const docked = surface === issuePopup && issueWindowDocked && alongside;
    const viewportLeft = (viewport?.offsetLeft || 0) + 12, top = (viewport?.offsetTop || 0) + (docked ? 0 : 12);
    const panelRect = panel.getBoundingClientRect();
    const left = alongside && sidebarSide === 'left' ? Math.max(viewportLeft, panelRect.right + 12) : viewportLeft;
    const viewportRight = viewportLeft + (viewport?.width || innerWidth) - 24;
    const right = alongside && sidebarSide === 'right' ? Math.min(viewportRight, panelRect.left - 12) : viewportRight;
    const bottom = docked ? top + (viewport?.height || innerHeight) : Math.min(top + (viewport?.height || innerHeight) - 24, (!notice.hidden || !launchers.hidden) ? toolbar.getBoundingClientRect().top - 12 : Infinity);
    issuePopup.toggleAttribute('data-docked', docked);
    const dockButton = issuePopup.querySelector('.popup-dock');
    if (dockButton) { dockButton.disabled = innerWidth < 900 || busy; dockButton.setAttribute('aria-pressed', String(docked)); dockButton.setAttribute('aria-label', docked ? 'Undock issue window' : 'Dock issue window'); dockButton.dataset.tooltip = dockButton.getAttribute('aria-label'); dockButton.dataset.tooltipNote = innerWidth < 900 ? 'Available beside the sidebar on larger screens.' : ''; }
    const customSize = surface === issuePopup && !docked && issueWindowSize;
    const availableWidth = Math.max(0, right - left), availableHeight = Math.max(120, bottom - top);
    const point = targetPoint(draft ? { target: anchor, path: pagePath } : selected);
    const viewportTop = viewport?.offsetTop || 0, viewportBottom = viewportTop + (viewport?.height || innerHeight);
    const peeking = surface === issuePopup && !docked && !issueWindowDrag && point && (point.y < viewportTop - 32 || point.y > viewportBottom + 32 || point.x < viewportLeft - 44 || point.x > viewportRight + 44);
    if (surface === issuePopup) {
      surface.toggleAttribute('data-peeking', Boolean(peeking));
      const reference = surface.querySelector('.issue-reference');
      reference?.setAttribute('aria-label', peeking ? 'Return to issue ' + selected.number + ' location' : 'Move issue window');
      reference?.setAttribute('aria-keyshortcuts', peeking ? 'Enter Space' : 'ArrowUp ArrowDown ArrowLeft ArrowRight Home');
      surface.toggleAttribute('data-resized', Boolean(customSize));
      surface.toggleAttribute('data-positioned', Boolean(issueWindowPosition));
      surface.style.width = customSize ? Math.max(Math.min(320, availableWidth), Math.min(issueWindowSize.width, availableWidth)) + 'px' : '';
    }
    surface.style.height = docked ? availableHeight + 'px' : customSize ? Math.max(Math.min(240, availableHeight), Math.min(issueWindowSize.height, availableHeight)) + 'px' : '';
    surface.style.maxHeight = Math.min(surface === issuePopup && !docked && !customSize ? 620 : Infinity, availableHeight) + 'px';
    const clamp = (value, min, max) => Math.max(min, Math.min(value, Math.max(min, max)));
    if (peeking) {
      const { width } = surface.getBoundingClientRect(), height = surface.querySelector('.popup-header').getBoundingClientRect().height;
      Object.assign(surface.style, { left: clamp(point.x - width / 2, left, right - width) + 'px', top: viewportBottom - height + 'px' });
      tether.hidden = true; closeMentionMenu(); return;
    }
    if (surface === issuePopup && (docked || issueWindowPosition || customSize)) {
      const { width, height, left: currentX, top: currentY } = surface.getBoundingClientRect();
      const minX = docked && sidebarSide === 'left' ? panelRect.right : left, maxX = docked && sidebarSide === 'right' ? panelRect.left : right;
      const position = docked ? { x: sidebarSide === 'right' ? maxX - width : minX, y: top } : issueWindowPosition || { x: currentX, y: currentY };
      const x = clamp(position.x, minX, maxX - width), y = clamp(position.y, top, bottom - height);
      if (!docked) issueWindowPosition = { x, y };
      Object.assign(surface.style, { left: x + 'px', top: y + 'px' });
      tether.hidden = true; positionMentionMenu(); return;
    }
    const x = clamp(point ? point.x : (left + right) / 2, left, right);
    const y = clamp(point ? point.y : top + 70, top, bottom);
    const { width, height } = surface.getBoundingClientRect();
    let boxX, boxY, horizontal = true;
    if (x + 22 + width <= right) { boxX = x + 22; boxY = clamp(y - 24, top, bottom - height); }
    else if (x - 22 - width >= left) { boxX = x - 22 - width; boxY = clamp(y - 24, top, bottom - height); }
    else {
      horizontal = false;
      const below = bottom - y - 22, above = y - top - 22;
      const available = Math.max(below, above);
      if (surface === issuePopup && available >= 200 && height > available) surface.style.maxHeight = available + 'px';
      const fittedHeight = surface.getBoundingClientRect().height;
      boxX = clamp(x - width / 2, left, right - width);
      boxY = below >= fittedHeight ? y + 22 : clamp(y - 22 - fittedHeight, top, bottom - fittedHeight);
    }
    const isTextChange = draft ? composer.querySelector('form')?.feedbackpressTextChange : anchor.text_change;
    const textRect = isTextChange && (draft && textSession?.node || resolveTarget({target:anchor,path:pagePath})?.node)?.getBoundingClientRect();
    if (textRect && textRect.bottom > viewportTop && textRect.top < viewportBottom) {
      // Protect the whole text element, not only the pin's point inside it.
      const options = [
        {x:textRect.right+12,y:clamp(y-24,top,bottom-height),horizontal:true},
        {x:textRect.left-12-width,y:clamp(y-24,top,bottom-height),horizontal:true},
        {x:clamp(x-width/2,left,right-width),y:textRect.bottom+12,horizontal:false},
        {x:clamp(x-width/2,left,right-width),y:textRect.top-12-height,horizontal:false}
      ];
      const fits = option => option.x>=left && option.x+width<=right && option.y>=top && option.y+height<=bottom;
      let placement = options.find(fits);
      if (!placement) {
        const below = bottom-textRect.bottom-12, above = textRect.top-top-12;
        const available = Math.max(below,above);
        if (available >= 200) {
          surface.style.maxHeight = Math.min(height,available)+'px';
          const compactHeight = surface.getBoundingClientRect().height;
          placement = {x:clamp(x-width/2,left,right-width),y:below>=above?textRect.bottom+12:textRect.top-12-compactHeight,horizontal:false};
        }
      }
      if (placement) { boxX=placement.x; boxY=placement.y; horizontal=placement.horizontal; }
    }
    const safe = avoidPageNotes(surface, { x: boxX, y: boxY }, { left, right, top, bottom });
    boxX = safe.x; boxY = safe.y;
    Object.assign(surface.style, { left: boxX + 'px', top: boxY + 'px' });
    Object.assign(draftPin.style, { left: x + 'px', top: y + 'px' });
    tether.hidden = true;
    if (horizontal) Object.assign(tether.style, { left: Math.min(x, boxX > x ? boxX : boxX + width) + 'px', top: y + 'px', width: '22px', height: '2px' });
    else {
      const edge = boxY > y ? boxY : boxY + height;
      Object.assign(tether.style, { left: x + 'px', top: Math.min(y, edge) + 'px', width: '2px', height: Math.abs(edge - y) + 'px' });
    }
    positionMentionMenu();
  }
  function submitDraft(e) {
    if(!reviewAccess.can_create){e.preventDefault();message('New client tickets are paused. Your draft is kept.');return;}
    e.preventDefault(); const form = e.target, data = new FormData(form), files = [...form.feedbackpressFiles];
    const invalidAttachment = files.map(attachmentError).find(Boolean); if (invalidAttachment) return message(invalidAttachment);
    const change = form.feedbackpressTextChange;
    if (change && (!change.proposed.trim() || change.proposed.length > 10000 || change.original === change.proposed || !textSession?.node.isConnected || textSession.node.textContent !== textSession.last)) return message('Change the replacement wording before saving the suggestion.');
    const content = change ? { title: 'Text change: ' + change.original.trim().slice(0,105), body: '' } : noteTitleContent(data.get('title'), readMentionField(form.elements.body));
    if (!content) return;
    const target = change ? {...draft, text_change:change} : draft, capturePromise = screenshot;
    const privateNote = form.elements.private?.checked;
    if (privateNote && !c.privateNotes) return message('Reload and log in to save a private note. Your draft is kept.');
    enqueueShared('create', 'issues', { author: name, author_email: email, ...content, ...(privateNote ? { visibility: 'private', mentions: [] } : {}), status: data.get('status'), path: pagePath, target }, files, capturePromise, draftOperation);
    closeDraft(); picking = !change; updatePlacementCursor(); drawPins();
    if (change) notice.hidden=true; else message('Click to drop another pin. Press C or Escape to exit.');
  }
  let captureScript = null;
  function loadCapture() {
    if (window.html2canvas || !c.capture) return Promise.resolve();
    if (!captureScript) captureScript = new Promise((resolve, reject) => {
      const script = document.createElement('script'); script.src = c.capture;
      const failed = () => { clearTimeout(timeout); script.remove(); captureScript = null; reject(new Error('Screenshot renderer could not load.')); };
      const timeout = setTimeout(failed, 12000);
      script.onload = () => { clearTimeout(timeout); resolve(); }; script.onerror = failed;
      document.head.append(script);
    });
    return captureScript;
  }
  async function capture(target) {
    let timeout;
    try {
      const width = innerWidth, height = innerHeight;
      const scale = pageFit?.scale || 1, offset = pageFit && sidebarSide === 'left' ? 400 : 0;
      const clicked = target.selector ? targetPoint({ target, path: pagePath }) : null;
      // Keep the clicked content at its current height when the capture returns to full size.
      const x = scrollX / scale, y = (scrollY + (clicked?.y || 0)) / scale - (clicked?.y || 0);
      const point = clicked && { x: (clicked.x - offset) / scale, y: clicked.y };
      // The renderer replaces videos with unstyled canvases; retain their layout in the clone.
      const videos = [...document.querySelectorAll('video')].map(video => {
        const styles = getComputedStyle(video);
        return { parent: selector(video.parentElement), index: [...video.parentElement.children].filter(node => ['VIDEO', 'CANVAS'].includes(node.tagName)).indexOf(video), styles: [...styles].map(property => [property, styles.getPropertyValue(property)]) };
      });
      await loadCapture();
      const canvas = await Promise.race([(window.html2canvas.default || window.html2canvas)(document.body, { useCORS: true, logging: false, backgroundColor: '#ffffff', scale: Math.min(devicePixelRatio, 1.5), x, y, scrollX: x, scrollY: y, width, height, onclone: doc => {
        // Capture the normal page without changing the live sidebar, scroll or layout.
        doc.querySelector('[data-feedbackpress-layout]')?.remove();
        doc.documentElement.removeAttribute('data-feedbackpress-room');
        doc.querySelectorAll('input,textarea,select,[data-feedbackpress-private]').forEach(n => { n.style.visibility = 'hidden'; });
        for (const video of videos) {
          const parent = doc.querySelector(video.parent);
          const clone = parent && [...parent.children].filter(node => ['VIDEO', 'CANVAS'].includes(node.tagName))[video.index];
          if (clone) for (const [property, value] of video.styles) clone.style.setProperty(property, value);
        }
        if (scale !== 1) doc.defaultView.scrollTo({ left: x, top: y, behavior: 'instant' });
      } }), new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error('Capture timed out')), 12000); })]);
      if (point) {
        // Stamp the original click, independent of later layout changes and UI pin clamping.
        const context = canvas.getContext('2d');
        context.save(); context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
        context.shadowColor = '#0000004d'; context.shadowBlur = 6; context.shadowOffsetY = 2;
        context.beginPath(); context.arc(point.x, point.y, 12, 0, Math.PI * 2);
        context.fillStyle = '#98711f'; context.fill(); context.strokeStyle = '#ffffff'; context.lineWidth = 2; context.stroke();
        context.shadowColor = 'transparent'; context.beginPath(); context.arc(point.x, point.y, 3, 0, Math.PI * 2); context.fillStyle = '#ffffff'; context.fill();
        context.restore();
      }
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .88));
      return blob?.type === 'image/jpeg' && blob.size <= c.maxBytes ? new File([blob], 'screenshot.jpg', { type: blob.type }) : null;
    } catch (_) { return null; }
    finally { clearTimeout(timeout); }
  }
  function selector(node, useIds = true) {
    const parts = [];
    while (node && node !== document.body && parts.length < 12) {
      if (useIds && node.id) { parts.unshift('#' + CSS.escape(node.id)); break; }
      if (node.matches('main,header,footer') && document.querySelectorAll(node.tagName).length === 1) { parts.unshift(node.tagName.toLowerCase()); break; }
      if (node.classList.contains('wp-site-blocks') && document.querySelectorAll('.wp-site-blocks').length === 1) { parts.unshift('.wp-site-blocks'); break; }
      const siblings = [...node.parentElement.children].filter(n => n.tagName === node.tagName);
      parts.unshift(node.tagName.toLowerCase() + (siblings.length > 1 ? `:nth-of-type(${siblings.indexOf(node) + 1})` : '')); node = node.parentElement;
    }
    return parts.join(' > ') || 'body';
  }
  function startPick(textOnly = false) { if (!reviewAccess.can_create) {message('New client tickets are paused. You can still reply to existing tickets.');return;} if (busy) return; returnIssueToSticky(); textPicking = textOnly === true; for(const [node,preview] of textPreviews) restoreTextPreview(node,preview); cancelLocate(); captureListScroll(); issueRequest++; openingIssue = 0; clearAttachments(); selected = null; issuePopup.hidden = true; closeDraft(); identity.hidden = true; picking = true; updatePlacementCursor(); panel.hidden = !open || innerWidth < 900; updateChrome(); drawPins(); message(textPicking?'Select a text block to edit. T exits; Escape closes review.':'Click an element, or press P for page feedback. C exits placement; Escape closes review.'); }
  function stopPlacement() {
    uiSession++; issueRequest++; openingIssue = 0; cancelPick(); closeDraft(); identity.hidden = true; notice.hidden = true;
    prepareListReveal(); panel.hidden = !open; updateChrome(); if (open) render(); drawPins();
  }
  function placementPinArtwork(ink) {
    const svg = pinArtwork(), ns = 'http://www.w3.org/2000/svg';
    svg.setAttribute('class', 'placement-art');
    for (const [key, value] of Object.entries({ width: 110, height: 124, viewBox: '-20 -92 200 225.455' })) svg.setAttribute(key, value);
    svg.style.setProperty('--status-ink', ink);
    const shape = (tag, attrs) => { const node = document.createElementNS(ns, tag); for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value); return node; };
    const body = svg.querySelector('[data-pin-part=body]'), head = svg.querySelector('[data-pin-part=head]'), shadow = svg.querySelector('[data-pin-part=shadow]');
    const assembly = shape('g', { 'data-placement-part': 'pin' });
    body.before(assembly); assembly.append(body, head);
    // Coordinates are in the sourced artwork's local space (2.8354× the viewBox).
    assembly.style.transform = 'translate(11.9913px, -22.5718px)';
    const cast = shape('g', { 'data-placement-part': 'shadow', style: 'transform-box:fill-box;transform-origin:center;transform:scale(1.16);opacity:.45' });
    shadow.before(cast); cast.append(shadow);
    const steelId = svg.querySelector('[id]').id + '-steel';
    const steel = shape('linearGradient', { id: steelId, gradientUnits: 'userSpaceOnUse', x1: 84.5, y1: 9.3, x2: 88.9, y2: 11.7 });
    for (const [offset, color] of [[0, '#49535e'], [.22, '#c0c9d1'], [.48, '#ffffff'], [.68, '#a4afb9'], [1, '#56616c']]) steel.append(shape('stop', { offset, 'stop-color': color }));
    svg.querySelector('defs').append(steel);
    const needle = shape('path', { 'data-placement-part': 'needle', d: 'M87.8 1.8L92.2 4.2L77.1 30.1L71 37L73.5 28.1Z', fill: 'url(#' + steelId + ')', stroke: '#47525d', 'stroke-width': .65, 'stroke-linejoin': 'round' });
    svg.querySelector('defs').after(needle);
    return svg;
  }
  function stopPinPress() {
    const job = placementPress; if (!job) return;
    placementPress = null; job.animations.forEach(animation => animation.cancel()); job.node.remove(); draftPin.style.visibility = '';
  }
  function pressPlacementPin(event) {
    if (markerStyle !== 'sticky' || textPicking || !placementCursorSvg || !draft?.selector || !event.detail || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    stopPinPress();
    const svg = placementCursorSvg.cloneNode(true);
    const node = el('span', { class: 'placement-press', 'aria-hidden': 'true', style: `left:${event.clientX - 50}px;top:${event.clientY - 71}px` }, svg);
    root.append(node); draftPin.style.visibility = 'hidden';
    const options = { duration: 320, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'forwards' };
    const animations = [
      svg.querySelector('[data-placement-part=pin]').animate([{ transform: 'translate(11.9913px, -22.5718px)' }, { transform: 'translate(0, 0)' }], options),
      svg.querySelector('[data-placement-part=shadow]').animate([{ transform: 'scale(1.16)', opacity: .45 }, { transform: 'scale(1)', opacity: 1 }], options),
      svg.querySelector('[data-placement-part=needle]').animate([{ opacity: 1 }, { opacity: 1, offset: .6 }, { opacity: 0 }], options)
    ];
    const job = placementPress = { node, animations };
    Promise.all(animations.map(animation => animation.finished)).then(() => { if (placementPress === job) stopPinPress(); }).catch(() => {});
  }
  function updatePlacementCursor() {
    if (!picking) { placementCursorStyle.textContent = ''; return; }
    if (textPicking) { placementCursorStyle.textContent='html,body,body *:not(#feedbackpress-root){cursor:text!important}#feedbackpress-root{cursor:auto!important}';return; }
    const ink = getComputedStyle(host).getPropertyValue('--fp-todo-ink').trim();
    placementCursorSvg = markerStyle === 'sticky' && ink ? placementPinArtwork(ink) : null;
    const cursor = placementCursorSvg ? `url("data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(placementCursorSvg))}") 50 71, crosshair` : 'crosshair';
    placementCursorStyle.textContent = `html, body, body *:not(#feedbackpress-root){cursor:${cursor}!important}#feedbackpress-root{cursor:auto!important}`;
  }
  function cancelPick() { picking = false; updatePlacementCursor(); highlight.hidden = true; }
  document.addEventListener('pointermove', event => {
    if (!picking || event.composedPath().includes(host)) return;
    const node = textPicking ? pickTextNode(event.target) : event.target;
    if (!node) { highlight.hidden = true; return; }
    const rect = node.getBoundingClientRect(); highlight.hidden = false; Object.assign(highlight.style, { left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px' });
  }, true);
  window.addEventListener('click', event => {
    if (!picking || event.composedPath().includes(host)) return;
    event.preventDefault(); event.stopImmediatePropagation(); const target = event.target; notice.hidden = true;
    if (textPicking) {
      const node = pickTextNode(target);
      if (!node) { message('Choose a plain-text paragraph, heading or label.');return; }
      const selection = textSelectionAtPoint(node, event.clientX, event.clientY), rect = node.getBoundingClientRect();
      const anchor = makeTarget(node, Math.max(rect.left, Math.min(rect.right, event.clientX)), Math.max(rect.top, Math.min(rect.bottom, event.clientY)));
      if (anchor) newDraft(anchor, { node, original: node.textContent, ...selection });
      return;
    }
    const selection = selectedPageText();
    if (selection?.node === target && suggestSelection(selection)) return;
    const anchor = makeTarget(target, event.clientX, event.clientY); if (anchor) { newDraft(anchor); pressPlacementPin(event); }
  }, true);
  function dismissInterface() {
    returnIssueToSticky();
    deferredIssueRender = deferredListRender = false;
    setEnvironments(false); setSharing(false, false);
    finishIssueWindowDrag();
    root.querySelectorAll('.note-actions:popover-open').forEach(menu => menu.hidePopover());
    cancelLocate();
    captureThreadScroll(); uiSession++; issueRequest++; openingIssue = 0;
    selected = null; targetIssueShortcuts(null); open = false; cancelPick(); closeDraft(); clearAttachments();
    identity.hidden = true; panel.hidden = true; issuePopup.hidden = true; notice.hidden = true;
    panel.removeAttribute('data-continuing'); viewButton.setAttribute('aria-expanded', 'false'); updateChrome(); drawPins(); launcher.focus(); hideTooltip();
  }
  window.addEventListener('keydown', event => {
    if (event.isComposing) return;
    root.activeElement?.closest('.popup-move, .popup-resize')?.removeAttribute('data-pointer-focus');
    if ((event.key === 'Escape' || event.key === 'Esc') && root.querySelector('.note-actions:popover-open')) { event.preventDefault(); event.stopPropagation(); const menu = root.querySelector('.note-actions:popover-open'); menu.hidePopover(); root.querySelector(`[popovertarget="${menu.id}"]`)?.focus(); return; }
    const actionsMenu = root.querySelector('.note-actions:popover-open');
    const privacyMenuKey = event.key.toLowerCase() === 'p' && actionsMenu?.getAttribute('aria-label') === 'Actions for issue';
    const sidebarPrivacyKey = privacyMenuKey && actionsMenu.closest('.issue-row');
    if (actionsMenu && !privacyMenuKey && !(event.key === 'Backspace' && actionsMenu.getAttribute('aria-label') === 'Actions for issue')) return;
    if ((event.key === 'Escape' || event.key === 'Esc') && !lightbox.open && !issueWindowDrag) {
      const inline = selected && !issuePopup.hidden ? issuePopup.querySelector('[data-inline-editor]') : null;
      if (inline) { event.preventDefault(); event.stopPropagation(); cancelInlineEdit(inline); return; }
    }
    if (mentionKey(event)) return;
    const consume = () => { event.preventDefault(); event.stopPropagation(); };
    if (event.key === 'Escape' || event.key === 'Esc') {
      hideTooltip();
      if (issueWindowDrag) { consume(); finishIssueWindowDrag(true); return; }
      const editForm = event.composedPath().find(node => node instanceof Element)?.closest('[data-edit-comment], [data-private-edit]');
      if (editForm) { consume(); editForm.querySelector('[data-cancel-edit]')?.click(); return; }
      if (pinDrag && !pinDrag.ending) { consume(); cancelPinDrag(); return; }
      if (lightbox.open) { consume(); closeLightbox(); }
      else if (shareSuggestions.matches(':popover-open')) { consume(); closeShareSuggestions(); }
      else if (!environmentSwitcher.hidden) { consume(); setEnvironments(false); environmentControl.focus({ preventScroll: true }); }
      else if (!shareBar.hidden) { consume(); setSharing(false); }
      else if (filterOpen && root.activeElement?.closest('.status-filter, .status-filter-options')) { consume(); closeStatusFilter(true); }
      else if (openingIssue || selected) { consume(); closeIssue(); (panel.hidden ? viewButton : panel.querySelector('[aria-label="Dismiss issues"]')).focus(); }
      else if (picking || draft || open || !identity.hidden || !notice.hidden) { consume(); dismissInterface(); }
      return;
    }
    if (busy || lightbox.open || event.repeat) return;
    const target = event.composedPath().find(node => node instanceof Element);
    if (target?.closest('.popup-resize') && !event.metaKey && !event.ctrlKey && !event.altKey && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(event.key)) {
      consume();
      if (event.key === 'Home') { issueWindowSize = null; positionDraft(); }
      else { const rect = issuePopup.getBoundingClientRect(), step = event.shiftKey ? 40 : 10; resizeIssueWindow(rect.width + (event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0), rect.height + (event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0)); }
      return;
    }
    if (target?.closest('.popup-move') && !issuePopup.hasAttribute('data-peeking') && !event.metaKey && !event.ctrlKey && !event.altKey && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(event.key)) {
      consume();
      if (event.key === 'Home') { issueWindowPosition = null; issueWindowSize = null; issueWindowDocked = false; saveDockPreference(); positionDraft(); }
      else { const rect = issuePopup.getBoundingClientRect(), step = event.shiftKey ? 40 : 10; moveIssueWindow(rect.left + (event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0), rect.top + (event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0)); }
      return;
    }
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      const form = target?.closest('form');
      if (form?.getRootNode() === root && (form.matches('[data-inline-editor]') || form.querySelector('[type=submit]'))) { consume(); form.requestSubmit(); }
      return;
    }
    if (document.designMode === 'on' || event.composedPath().some(node => node instanceof Element && (node.isContentEditable || node.matches('input, textarea, select, [role="textbox"], [role="searchbox"], [role="combobox"], [role="spinbutton"], [role="slider"], [role="listbox"], [role="grid"], [role="tree"]')))) return;
    if (event.key === 'Backspace' && !event.altKey && !event.shiftKey) {
      if (draft || picking || pinDrag || !identity.hidden || openingIssue) return;
      const id = shortcutIssueId || selected?.id;
      const issue = selected?.id === id ? selected : issues.find(item => item.id === id);
      if (!issue || !(c.canDelete ?? c.privateNotes) || !ownsComment(issue)) return;
      consume(); actionsMenu?.hidePopover(); deleteIssueShortcut(issue); return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const key = event.key.toLowerCase();
    if (key === 'c') { consume(); if ((picking && !textPicking) || draft || !identity.hidden) stopPlacement(); else { const selection = selectedPageText(); withIdentity(() => { startPick(); if (selection) suggestSelection(selection); }); } return; }
    if (key === 't') { consume(); if ((picking && textPicking) || draft) stopPlacement(); else withIdentity(()=>startPick(true)); return; }
    if (key === 'v') { consume(); viewButton.click(); return; }
    if (picking && !textPicking && event.key.toLowerCase() === 'p') { consume(); newDraft(pageNoteTarget()); return; }
    if (draft || picking || pinDrag || !identity.hidden) return;
    if (key === 'p') {
      const row = !panel.hidden && (panel.querySelector('.issue-row:hover') || sidebarPrivacyKey);
      const issue = row ? row.feedbackpressIssue : !issuePopup.hidden ? selected : null;
      if (!issue || issue.pending || !c.privateNotes || !ownsComment(issue) || editDrafts.has(issue.id) || noteActionsInFlight.has(issue.id)) return;
      const trigger = row ? row.querySelector('.note-actions-trigger') : issuePopup.querySelector('.popup-header .note-actions-trigger');
      if (!trigger) return;
      consume(); actionsMenu?.hidePopover(); runNoteAction({ kind: 'issue', item: issue, issueId: issue.id, sidebar: Boolean(row), action: issue.visibility === 'private' ? 'public' : 'private' }, trigger); return;
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
      if (!open && issuePopup.hidden) return;
      consume(); targetIssueShortcuts(selected?.id || null); stepIssue(['ArrowDown', 'ArrowRight'].includes(event.key) ? 1 : -1); return;
    }
    const status = Object.keys(statusKeys).find(value => statusKeys[value] === event.key);
    if (!status) return;
    const id = shortcutIssueId || selected?.id;
    const issue = selected?.id === id ? selected : issues.find(item => item.id === id) || pageIssues.find(item => item.id === id);
    if (!issue || issue.pending || issue.status === status) return;
    const row = !panel.hidden && panel.querySelector(`[data-issue="${id}"]`);
    const pin = root.querySelector(`[data-pin-issue="${id}"]`);
    if (!row && !pin && (issuePopup.hidden || selected?.id !== id)) return;
    consume(); withIdentity(() => setStatus(issue, status));
  }, true);
  const normalizeTargetText = value => (value || '').trim().replace(/\s+/g, ' ').slice(0, 240);
  const targetText = node => normalizeTargetText(textPreviews.get(node)?.original ?? (node.textContent || node.getAttribute('alt') || node.tagName));
  function resourcePath(value) {
    if (!value) return '';
    try { const url = new URL(value, document.baseURI); return /^https?:$/.test(url.protocol) ? url.pathname : ''; } catch (_) { return ''; }
  }
  function stableTargetId(node) {
    const id = node.id;
    return id && id.length <= 200 && !/^(wpadminbar|wp-block-|react-|:r)|(?:^|[-_])[a-f0-9]{6,}$/i.test(id) ? id : '';
  }
  function targetClasses(node) {
    return [...node.classList].filter(value => /^[a-zA-Z_][\w-]{0,79}$/.test(value) && !/^(is-|has-|active$)|\d{3,}|(?:^|[-_])[a-f0-9]{6,}$/i.test(value)).slice(0, 6);
  }
  function pageDimensions() {
    const room = document.documentElement.hasAttribute('data-feedbackpress-room'), rect = document.documentElement.getBoundingClientRect();
    return { width: room ? rect.width : Math.max(document.documentElement.scrollWidth, innerWidth), left: room ? rect.left + scrollX : 0,
      height: pageFit ? Math.max(rect.height, document.body.scrollHeight * pageFit.zoom, innerHeight * pageFit.scale) : Math.max(document.documentElement.scrollHeight, innerHeight) };
  }
  function makeTarget(node, clientX, clientY) {
    if (!node || node === host || host.contains(node) || node.closest('#wpadminbar,[data-feedbackpress-private]')) return null;
    const rect = node.getBoundingClientRect(), id = stableTargetId(node), classes = targetClasses(node);
    const landmark = node.closest('main,header,footer,nav,article,[role="main"]');
    const fingerprint = { version: 1, tag: node.tagName.toLowerCase(), id, classes,
      selectors: [...new Set([selector(node), selector(node, false), ...(id ? ['#' + CSS.escape(id)] : []), ...(classes.length ? [node.tagName.toLowerCase() + classes.slice(0, 2).map(value => '.' + CSS.escape(value)).join('')] : [])])].filter(value => value.length <= 2000).slice(0, 5),
      href: resourcePath(node.getAttribute('href')), src: resourcePath(node.getAttribute('src')) };
    if (landmark) fingerprint.landmark = { tag: landmark.tagName.toLowerCase(), selector: selector(landmark), id: stableTargetId(landmark) };
    const dimensions = pageDimensions();
    return { selector: selector(node), text: targetText(node),
      x: rect.width ? Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)) : .5,
      y: rect.height ? Math.max(0, Math.min(1, (clientY - rect.top) / rect.height)) : .5,
      fingerprint, page: { x: Math.max(0, Math.min(dimensions.width, scrollX + clientX - dimensions.left)), y: Math.max(0, Math.min(dimensions.height, scrollY + clientY)), width: dimensions.width, height: dimensions.height } };
  }
  const targetResolutions = new WeakMap();
  let targetEpoch = 0;
  let queryEpoch = -1;
  const targetQueries = new Map(), targetTexts = new WeakMap();
  function resolveTarget(issue) {
    if (issue.path !== pagePath) return null;
    const saved = issue.target, cached = targetResolutions.get(saved);
    if (cached?.epoch === targetEpoch && (!cached.value?.node || cached.value.node.isConnected)) return cached.value;
    const value = resolveTargetUncached(issue); targetResolutions.set(saved, { epoch: targetEpoch, value }); return value;
  }
  function resolveTargetUncached(issue) {
    const saved = issue.target;
    if (!saved.selector) return null;
    if (queryEpoch !== targetEpoch) { targetQueries.clear(); queryEpoch = targetEpoch; }
    const find = value => {
      if (!targetQueries.has(value)) {
        if (targetQueries.size >= 2048) targetQueries.clear();
        try { targetQueries.set(value, [...document.querySelectorAll(value)].filter(node => node !== host && !host.contains(node) && !node.closest('#wpadminbar,[data-feedbackpress-private]'))); } catch (_) { targetQueries.set(value, []); }
      }
      return targetQueries.get(value);
    };
    const textOf = node => {
      let cached = targetTexts.get(node);
      if (cached?.epoch !== targetEpoch) { cached = { epoch: targetEpoch, text: targetText(node) }; targetTexts.set(node, cached); }
      return cached.text;
    };
    const f = saved.fingerprint;
    if (f?.version === 1) {
      const bySelector = new Set((f.selectors || []).flatMap(find));
      const candidates = new Set([...bySelector, ...find(f.tag)]);
      let landmarks = f.landmark ? find(f.landmark.selector) : [];
      if (!landmarks.length && f.landmark) landmarks = find(f.landmark.id ? '#' + CSS.escape(f.landmark.id) : f.landmark.tag);
      const text = normalizeTargetText(saved.text);
      const meaningfulText = text.toLowerCase() !== f.tag;
      let ranked = [], matchingResources = 0;
      for (const node of candidates) {
        if (node.tagName.toLowerCase() !== f.tag) continue;
        const inLandmark = landmarks.some(parent => parent === node || parent.contains(node));
        const sameId = f.id && node.id === f.id;
        const currentText = textOf(node);
        const sameText = meaningfulText && text && text === currentText;
        const relatedText = meaningfulText && text.length >= 20 && currentText.length >= 20 && (text.includes(currentText) || currentText.includes(text));
        const sameResource = (f.href && resourcePath(node.getAttribute('href')) === f.href) || (f.src && resourcePath(node.getAttribute('src')) === f.src);
        if (sameText && sameResource) matchingResources++;
        const displaced = f.landmark && !inLandmark && !sameId;
        if (displaced && !(sameText && sameResource && node.closest('main,header,footer,nav,article,[role="main"]')?.tagName.toLowerCase() === f.landmark.tag)) continue;
        const classScore = Math.min(15, (f.classes || []).filter(value => node.classList.contains(value)).length * 5);
        const score = 10 + (sameId ? 100 : 0) + (sameText ? 45 : relatedText ? 20 : 0) + (sameResource ? 45 : 0) + classScore + (bySelector.has(node) ? 10 : 0) + (inLandmark ? 25 : f.landmark && !displaced ? -55 : 0);
        if (sameId || sameText || relatedText || sameResource) ranked.push({ node, score, displaced });
      }
      // Recover a changed landmark selector only for a unique identity within the same landmark kind.
      if (matchingResources !== 1) ranked = ranked.filter(candidate => !candidate.displaced);
      ranked.sort((a, b) => b.score - a.score);
      // A selector alone is not identity; duplicate or weak candidates use the saved page point.
      if (ranked[0]?.score >= 55 && (!ranked[1] || ranked[0].score - ranked[1].score >= 15)) return { node: ranked[0].node, approximate: false };
      return { node: null, approximate: true };
    }
    // Existing notes retain their original data; recover their selector without rewriting it.
    const exact = find(saved.selector)[0];
    if (exact) return { node: exact, approximate: false };
    const parts = saved.selector.split(' > '), text = normalizeTargetText(saved.text);
    const landmark = parts.findIndex(part => /^(main|header|footer)(?:[.#:]|$)/.test(part));
    for (let start = 1; start <= (landmark < 0 ? parts.length - 1 : landmark); start++) {
      const candidates = find(parts.slice(start).join(' > ')).filter(node => !text || textOf(node) === text);
      if (candidates.length === 1) return { node: candidates[0], approximate: false };
    }
    if (saved.page) return { node: null, approximate: true };
    for (let end = parts.length - 1; end > 0; end--) for (let start = 0; start < end; start++) {
      const candidates = find(parts.slice(start, end).join(' > '));
      if (candidates.length === 1) return { node: candidates[0], approximate: true };
    }
    return { node: document.body, approximate: true };
  }
  function targetPoint(issue, resolved = resolveTarget(issue)) {
    if (issue.path !== pagePath) return null;
    if (!issue.target.selector) {
      const pin = pageNotePins.querySelector(`[data-pin-issue="${issue.id}"]`), rect = pin ? pin.querySelector('.pin-number').getBoundingClientRect() : { left: parseFloat(pageNoteDrop.style.left) || 12, top: parseFloat(pageNoteDrop.style.top) || innerHeight / 2, width: 0, height: 0 };
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }
    if (!resolved) return null;
    if (resolved.node) {
      const rect = resolved.node.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      return { x: rect.left + rect.width * issue.target.x, y: rect.top + rect.height * issue.target.y };
    }
    const saved = issue.target.page;
    if (!saved) return null;
    const dimensions = pageDimensions();
    return { x: dimensions.left + Math.max(15, Math.min(dimensions.width - 15, saved.x / saved.width * dimensions.width)) - scrollX,
      y: Math.max(15, Math.min(dimensions.height - 15, saved.y / saved.height * dimensions.height)) - scrollY };
  }
  function stopLocate() { if (locating) { clearTimeout(locating.timer); cancelAnimationFrame(locating.frame); locating.timer = locating.frame = null; } }
  function cancelLocate() {
    const job = locating; stopLocate(); locating = null;
    if (!job) return;
    clearTimeout(job.timer);
    cancelAnimationFrame(job.frame);
    for (const [node, state] of job.styles) {
      if (node.getAttribute('style') === state.owned) {
        if (state.original === null) node.removeAttribute('style'); else node.setAttribute('style', state.original);
      } else for (const [property, value, priority, applied] of state.properties) {
        if (node.style.getPropertyValue(property) !== applied || node.style.getPropertyPriority(property) !== 'important') continue;
        if (value) node.style.setProperty(property, value, priority); else node.style.removeProperty(property);
      }
    }
  }
  function ownScroll(job, node) {
    if (job.styles.has(node)) return;
    const properties = [['scroll-behavior', 'auto'], ['scroll-snap-type', 'none'], ['overflow-anchor', 'none']];
    const state = { original: node.getAttribute('style'), properties: properties.map(([property, value]) => [property, node.style.getPropertyValue(property), node.style.getPropertyPriority(property), value]) };
    for (const [property, value] of properties) node.style.setProperty(property, value, 'important');
    state.owned = node.getAttribute('style'); job.styles.set(node, state);
  }
  function locateViewport(target, x) {
    const viewport = window.visualViewport;
    const topEdge = viewport?.offsetTop || 0, bottomEdge = topEdge + (viewport?.height || innerHeight);
    let top = topEdge + 12, bottom = bottomEdge - 12;
    x = Math.max(12, Math.min(innerWidth - 12, x));
    // Only edge-covering fixed/sticky chrome counts; page wrappers and the review UI do not.
    for (const edge of ['top', 'bottom']) for (let pass = 0; pass < 3; pass++) {
      const y = edge === 'top' ? top - 11 : bottom + 11;
      let next = edge === 'top' ? top : bottom;
      for (const hit of document.elementsFromPoint(x, y)) for (let node = hit; node && node !== document.body; node = node.parentElement) {
        if (node === host || host.contains(node) || node.contains(target)) continue;
        if (!['fixed', 'sticky'].includes(getComputedStyle(node).position)) continue;
        const rect = node.getBoundingClientRect();
        if (rect.height >= (bottomEdge - topEdge) / 2 || rect.left > x || rect.right < x) continue;
        if (edge === 'top' && rect.top <= y && rect.bottom > y) next = Math.max(next, rect.bottom + 12);
        if (edge === 'bottom' && rect.top < y && rect.bottom >= y) next = Math.min(next, rect.top - 12);
      }
      if (next === (edge === 'top' ? top : bottom)) break;
      if (edge === 'top') top = Math.min(next, bottom - 48); else bottom = Math.max(next, top + 48);
    }
    return { top, bottom };
  }
  function locate(issue) {
    stopLocate();
    const initial = resolveTarget(issue); if (!initial) { cancelLocate(); return; }
    if (initial.approximate) message('Showing an approximate pin location. Use the screenshot for context, or drag the pin to refine it.');
    const job = { id: issue.id, styles: locating?.styles || new Map(), positions: new Map(), warning: initial.approximate ? notice.firstElementChild : null, timer: null, frame: null, until: performance.now() + (document.readyState === 'complete' ? 2500 : 5000) }; locating = job;
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 280;
    let animating = false, initialFrames = 2, topClearance = 12, bottomClearance = 12;
    const rootScroller = document.scrollingElement || document.documentElement;
    ownScroll(job, document.documentElement); ownScroll(job, document.body); ownScroll(job, rootScroller);
    const move = (node, left, top) => {
      const horizontal = Math.max(0, node.scrollWidth - node.clientWidth), rtl = getComputedStyle(node).direction === 'rtl';
      left = Math.max(rtl ? -horizontal : 0, Math.min(rtl ? 0 : horizontal, left));
      top = Math.max(0, Math.min(node.scrollHeight - node.clientHeight, top));
      if (Math.abs(node.scrollTop - top) <= 1 && Math.abs(node.scrollLeft - left) <= 1) return;
      const now = performance.now();
      let start = job.positions.get(node);
      if (!start || start.finished || Math.abs(node.scrollLeft - start.lastLeft) > 2 || Math.abs(node.scrollTop - start.lastTop) > 2) { start = { at: now, left: node.scrollLeft, top: node.scrollTop }; job.positions.set(node, start); }
      const progress = !duration || now >= job.until ? 1 : Math.min(1, (now - start.at) / duration);
      const fraction = 1 - (1 - progress) ** 3;
      animating ||= progress < 1;
      nativeScrollTo.call(node, { left: start.left + (left - start.left) * fraction, top: start.top + (top - start.top) * fraction, behavior: 'instant' });
      start.lastLeft = node.scrollLeft; start.lastTop = node.scrollTop; start.finished = progress >= 1;
    };
    const settle = () => {
      if (locating !== job) return;
      if (selected?.id !== job.id || issuePopup.hidden || document.hidden) { cancelLocate(); return; }
      animating = false;
      // Settle late layout/theme resets briefly; retain CSS ownership until manual page input or dismissal.
      const current = selected, resolved = resolveTarget(current), target = resolved?.node;
      if (!resolved) return;
      let fixed = false, stuck = false;
      if (target) for (let node = target; node; node = node.parentElement) {
        const style = getComputedStyle(node), rect = node.getBoundingClientRect();
        if (style.position === 'fixed') fixed = true;
        if (style.position === 'sticky' && Number.isFinite(parseFloat(style.top)) && rect.top <= (window.visualViewport?.offsetTop || 0) + parseFloat(style.top) + 1) stuck = true;
        if (node === target || node === document.body || node === document.documentElement) continue;
        const vertical = /^(auto|scroll|overlay)$/.test(style.overflowY) && node.scrollHeight > node.clientHeight;
        const horizontal = /^(auto|scroll|overlay)$/.test(style.overflowX) && node.scrollWidth > node.clientWidth;
        if (!vertical && !horizontal) continue;
        ownScroll(job, node);
        const point = targetPoint(current, resolved); if (!point) continue;
        const scaleX = rect.width / node.offsetWidth || 1, scaleY = rect.height / node.offsetHeight || 1;
        const left = rect.left + node.clientLeft * scaleX, top = rect.top + node.clientTop * scaleY;
        move(node, horizontal ? node.scrollLeft + (point.x - left - node.clientWidth * scaleX / 2) / scaleX : node.scrollLeft,
          vertical ? node.scrollTop + (point.y - top - node.clientHeight * scaleY / 2) / scaleY : node.scrollTop);
      }
      const point = targetPoint(current, resolved);
      if (point && !resolved.approximate && job.warning && job.warning === notice.firstElementChild) { notice.hidden = true; job.warning = null; positionDraft(); }
      if (!point || fixed) return;
      const viewport = locateViewport(target, point.x), visual = window.visualViewport;
      const viewportTop = visual?.offsetTop || 0, viewportBottom = viewportTop + (visual?.height || innerHeight);
      // Retain observed chrome clearance so scroll-triggered headers cannot alternate the destination.
      topClearance = Math.max(topClearance, viewport.top - viewportTop);
      bottomClearance = Math.max(bottomClearance, viewportBottom - viewport.bottom);
      viewport.top = viewportTop + topClearance;
      viewport.bottom = viewportBottom - bottomClearance;
      if (stuck && point.y >= viewport.top && point.y <= viewport.bottom) return;
      const left = (window.visualViewport?.offsetLeft || 0) + 12, right = left + (window.visualViewport?.width || innerWidth) - 24;
      const dx = point.x < left ? point.x - left : point.x > right ? point.x - right : 0;
      move(rootScroller, rootScroller.scrollLeft + dx, rootScroller.scrollTop + point.y - (viewport.top + viewport.bottom) / 2);
    };
    const step = () => {
      if (locating !== job) return;
      settle();
      if (locating !== job || performance.now() >= job.until) return;
      if (animating || initialFrames-- > 0) job.frame = requestAnimationFrame(step); else job.timer = setTimeout(step, 80);
    };
    step();
  }
  let cardRevealRequest = null;
  function moveIssueWindow(x, y) {
    issueWindowDocked = false; if (!issueWindowDrag) saveDockPreference(); issueWindowPosition = { x, y }; positionDraft();
  }
  function resizeIssueWindow(width, height) {
    const rect = issuePopup.getBoundingClientRect();
    issueWindowPosition ||= { x: rect.left, y: rect.top };
    issueWindowSize = { width, height }; positionDraft();
  }
  function toggleIssueWindowDock(event) {
    finishIssueWindowDrag(); issueWindowDocked = !issuePopup.hasAttribute('data-docked'); saveDockPreference(); issueWindowPosition = null;
    if (issueWindowDocked && panel.hidden && innerWidth >= 900) toggle(true);
    dockHoldPoint = issueWindowDocked ? { x: event?.clientX ?? -1, y: event?.clientY ?? -1, entered: false } : null;
    issuePopup.toggleAttribute('data-dock-held', issueWindowDocked); hideTooltip(); positionDraft();
    if (dockHoldPoint && event?.detail > 0) { const box = issuePopup.getBoundingClientRect(); dockHoldPoint.entered = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom; }
  }
  function finishIssueWindowDrag(cancel = false) {
    const drag = issueWindowDrag; if (!drag) return;
    issueWindowDrag = null; issuePopup.removeAttribute('data-dragging'); issuePopup.removeAttribute('data-resizing');
    if (cancel) { issueWindowPosition = drag.position; issueWindowSize = drag.size; issueWindowDocked = drag.docked; }
    else if (drag.moved && drag.docked) saveDockPreference();
    if (issuePopup.hasPointerCapture(drag.pointer)) issuePopup.releasePointerCapture(drag.pointer);
    positionDraft();
  }
  window.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || !selected || issuePopup.hidden || busy || lightbox.open || picking || draft || pinDrag || issueWindowDrag || event.composedPath().includes(host)) return;
    closeIssue();
  }, true);
  issuePopup.addEventListener('pointerdown', event => {
    const resize = Boolean(event.target.closest('.popup-resize'));
    if (event.button !== 0 || busy || lightbox.open || issuePopup.hasAttribute('data-peeking')) return;
    if (resize ? issuePopup.hasAttribute('data-docked') : !event.target.closest('.popup-header') || event.target.closest('button:not(.popup-move), a, input, select, textarea')) return;
    event.preventDefault();
    const handle = issuePopup.querySelector(resize ? '.popup-resize' : '.popup-move');
    handle?.setAttribute('data-pointer-focus', ''); handle?.focus({ preventScroll: true });
    const rect = issuePopup.getBoundingClientRect();
    issueWindowDrag = { pointer: event.pointerId, x: event.clientX, y: event.clientY, left: rect.left, top: rect.top, width: rect.width, height: rect.height, position: issueWindowPosition, size: issueWindowSize, resize, docked: issueWindowDocked, moved: false };
    issuePopup.setPointerCapture(event.pointerId); cancelLocate(); hideTooltip();
  });
  window.addEventListener('pointermove', event => {
    if (issueWindowDocked && dockHoldPoint && !issueWindowDrag && event.pointerType !== 'touch') {
      if (event.composedPath().includes(issuePopup)) dockHoldPoint.entered = true;
      else if (dockHoldPoint.entered && (event.clientX !== dockHoldPoint.x || event.clientY !== dockHoldPoint.y)) { issuePopup.removeAttribute('data-dock-held'); dockHoldPoint = null; }
    }
    const drag = issueWindowDrag; if (!drag || drag.pointer !== event.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
    event.preventDefault(); drag.moved = true; issuePopup.setAttribute(drag.resize ? 'data-resizing' : 'data-dragging', '');
    cardRevealRequest = null; hideTooltip();
    if (drag.resize) resizeIssueWindow(drag.width + event.clientX - drag.x, drag.height + event.clientY - drag.y);
    else moveIssueWindow(drag.left + event.clientX - drag.x, drag.top + event.clientY - drag.y);
  }, { passive: false });
  window.addEventListener('pointerup', event => { if (issueWindowDrag?.pointer === event.pointerId) finishIssueWindowDrag(); });
  window.addEventListener('pointercancel', event => { if (issueWindowDrag?.pointer === event.pointerId) finishIssueWindowDrag(true); });
  issuePopup.addEventListener('lostpointercapture', () => finishIssueWindowDrag(true));
  window.addEventListener('blur', () => finishIssueWindowDrag(true));
  function cardRevealContent(event) {
    return !event.defaultPrevented && event.button === 0 && event.detail <= 1 && selected && !issuePopup.hidden && !lightbox.open && !pinDrag && !picking && !draft && selected.path === pagePath && selected.target.selector && !event.target.closest('.popup-header, button, a, input, textarea, select, label, summary, iframe, video, audio, [role="button"], [role="link"], [contenteditable], [data-inline-editable], form');
  }
  function markerOutsideView() {
    const resolved = resolveTarget(selected), point = resolved && targetPoint(selected, resolved);
    if (!point) return false;
    const viewport = locateViewport(resolved.node, point.x), visual = window.visualViewport;
    const left = (visual?.offsetLeft || 0) + 12, right = left + (visual?.width || innerWidth) - 24;
    let clipped = point.x < left || point.x > right || point.y < viewport.top || point.y > viewport.bottom;
    for (let node = resolved.node?.parentElement; !clipped && node && node !== document.body; node = node.parentElement) {
      const style = getComputedStyle(node), rect = node.getBoundingClientRect();
      clipped = /^(auto|scroll|overlay)$/.test(style.overflowY) && (point.y < rect.top || point.y > rect.bottom) || /^(auto|scroll|overlay)$/.test(style.overflowX) && (point.x < rect.left || point.x > rect.right);
    }
    return clipped;
  }
  issuePopup.addEventListener('click', event => {
    if (!selected || issuePopup.hidden) return;
    const form = issuePopup.querySelector('[data-inline-editor]');
    if (!form || event.defaultPrevented || event.button !== 0 || event.composedPath().includes(form) || event.composedPath().includes(mentionPicker)) return;
    const editing = editDrafts.get(form.dataset.editComment) || privateEditDrafts.get(form.dataset.privateEdit);
    if (editing?.stale) { event.preventDefault(); event.stopImmediatePropagation(); form.querySelector('input,textarea')?.focus({ preventScroll: true }); return; }
    if (!form.reportValidity()) { event.preventDefault(); event.stopImmediatePropagation(); return; }
    if (!event.target.closest('a')) { event.preventDefault(); event.stopImmediatePropagation(); }
    form.requestSubmit();
  }, true);
  issuePopup.addEventListener('pointerdown', event => {
    // Native focus/scroll-snap can move the page before click; retain the original reveal intent.
    cardRevealRequest = cardRevealContent(event) ? { id: selected.id, hidden: markerOutsideView() } : null;
  });
  issuePopup.addEventListener('click', event => {
    const request = cardRevealRequest; cardRevealRequest = null;
    if (!cardRevealContent(event) || (root.getSelection?.() || document.getSelection())?.toString()) return;
    if ((request?.id === selected.id && request.hidden) || markerOutsideView()) locate(selected);
  });
  function pageNoteTarget() {
    return { selector: '', text: 'Page feedback', x: .5, y: .5 };
  }
  const contrastImages = new Map();
  const contrastCanvas = document.createElement('canvas'); contrastCanvas.width = contrastCanvas.height = 1;
  const contrastContext = contrastCanvas.getContext('2d', { willReadFrequently: true });
  let contrastRequest = 0;
  async function pageNoteBackground(node, x, y) {
    const style = getComputedStyle(node), rect = node.getBoundingClientRect();
    const imageURL = style.backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
    let image = node instanceof HTMLImageElement && node.complete && node.naturalWidth ? node : null;
    if (!image && imageURL) {
      if (!contrastImages.has(imageURL)) {
        if (contrastImages.size >= 2) contrastImages.delete(contrastImages.keys().next().value);
        contrastImages.set(imageURL, new Promise(resolve => { const img = new Image(); img.crossOrigin = 'anonymous'; img.onload = () => resolve(img); img.onerror = () => resolve(null); img.src = imageURL; }));
      }
      image = await contrastImages.get(imageURL);
    }
    if (image && rect.width && rect.height && contrastContext) {
      const mode = image === node ? style.objectFit : style.backgroundSize;
      const scale = mode === 'contain' ? Math.min(rect.width / image.naturalWidth, rect.height / image.naturalHeight) : mode === 'cover' ? Math.max(rect.width / image.naturalWidth, rect.height / image.naturalHeight) : null;
      const width = scale ? image.naturalWidth * scale : rect.width, height = scale ? image.naturalHeight * scale : rect.height;
      const position = (image === node ? style.objectPosition : style.backgroundPosition).split(' ');
      const offset = (value, space) => value?.endsWith('%') ? parseFloat(value) / 100 * space : parseFloat(value) || 0;
      const sx = (x - rect.left - offset(position[0], rect.width - width)) / width * image.naturalWidth;
      const sy = (y - rect.top - offset(position[1], rect.height - height)) / height * image.naturalHeight;
      if (sx >= 0 && sy >= 0 && sx < image.naturalWidth && sy < image.naturalHeight) {
        try {
          contrastContext.clearRect(0, 0, 1, 1); contrastContext.drawImage(image, sx, sy, 1, 1, 0, 0, 1, 1);
          const pixel = [...contrastContext.getImageData(0, 0, 1, 1).data];
          if (pixel[3] > 200) return pixel;
        } catch (_) { contrastCanvas.width = 1; } // Cross-origin images may prohibit pixel reads.
      }
    }
    const colors = style.backgroundImage !== 'none' && !imageURL ? style.backgroundImage.match(/rgba?\([^)]*\)/g) : null;
    const parse = value => value.match(/[\d.]+/g)?.map(Number);
    if (colors?.length) {
      const values = colors.map(parse);
      return [0, 1, 2].map(channel => values.reduce((sum, color) => sum + color[channel], 0) / values.length);
    }
    const color = parse(style.backgroundColor);
    if (color && (color.length === 3 || color[3] >= .9)) return color;
    if (imageURL || node instanceof HTMLImageElement) return [100, 100, 100];
    return null;
  }
  async function updatePageNoteContrast() {
    if (pageNoteDrop.hidden) return;
    const request = ++contrastRequest, rect = pageNoteDrop.getBoundingClientRect();
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    const layers = document.elementsFromPoint(x, y).filter(node => node !== host && !host.contains(node));
    let color;
    for (const node of layers) { color = await pageNoteBackground(node, x, y); if (color) break; }
    if (request !== contrastRequest || pageNoteDrop.hidden) return;
    const [r, g, b] = color || [255, 255, 255];
    pageNoteDrop.dataset.contrast = .2126 * r + .7152 * g + .0722 * b < 180 ? 'light' : 'dark';
  }
  function positionPageNotes() {
    const viewport = window.visualViewport, panelRect = panel.getBoundingClientRect();
    const left = !panel.hidden && innerWidth >= 900 && sidebarSide === 'left' ? panelRect.right : viewport?.offsetLeft || 0;
    const height = viewport?.height || innerHeight, top = viewport?.offsetTop || 0;
    const right = !panel.hidden && innerWidth >= 900 && sidebarSide === 'right' ? panelRect.left : (viewport?.offsetLeft || 0) + (viewport?.width || innerWidth);
    const dropLeft = left + 12, dropWidth = Math.min(220, Math.max(80, right - dropLeft - 12));
    pageNoteDrop.style.width = dropWidth + 'px';
    const dropHeight = pageNoteDrop.hidden ? 0 : pageNoteDrop.getBoundingClientRect().height;
    const gap = !pageNotes.hidden && dropHeight ? 12 : 0;
    const blockers = dropHeight ? [notice, launchers].filter(node => !node.hidden).map(node => node.getBoundingClientRect()).filter(rect => rect.width && rect.right > dropLeft && rect.left < dropLeft + dropWidth) : [];
    const bottom = Math.min(top + height - 12, ...blockers.map(rect => rect.top - 12));
    const available = dropHeight ? bottom - top - 12 : height - 120;
    // Reserve space below the scrollable stack, clear of placement instructions and launchers.
    const stackLimit = Math.max(36, available - dropHeight - gap);
    Object.assign(pageNotes.style, { left: dropLeft + 'px', maxHeight: stackLimit + 'px' });
    pageNotePins.toggleAttribute('data-scrollable', pageNotePins.scrollHeight > stackLimit + 1);
    const stackHeight = pageNotes.hidden ? 0 : pageNotes.getBoundingClientRect().height;
    const groupTop = dropHeight ? top + 12 + Math.max(0, (available - stackHeight - gap - dropHeight) / 2) : top + (height - stackHeight) / 2;
    pageNotes.style.top = groupTop + 'px';
    Object.assign(pageNoteDrop.style, { left: dropLeft + 'px', top: groupTop + stackHeight + gap + dropHeight / 2 + 'px' });
    updatePageNoteContrast();
  }
  function pageNoteDropAt(x, y) {
    const rect = pageNoteDrop.getBoundingClientRect();
    return !pageNoteDrop.hidden && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  }
  function saveIssueTarget(issue, target) {
    enqueueShared('target', `issues/${issue.id}/target`, { author: name, target, revision: issue.target_revision });
  }
  function dropTarget(x, y) {
    if (pageNoteDropAt(x, y)) return { target: pageNoteTarget() };
    const node = document.elementFromPoint(x, y);
    if (!node || node === host || node === document.documentElement || node === document.body || host.contains(node)) return null;
    const rect = node.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const target = makeTarget(node, x, y); return target ? { node, rect, target } : null;
  }
  function beginPinDrag(event, pin, issue) {
    if (busy || lightbox.open || event.button !== 0 || !event.isPrimary) return;
    // Pointer capture retargets clicks to the note, so retain the intended footer action.
    pin.feedbackpressReplyClick = Boolean(event.target.closest('.sticky-replies'));
    event.preventDefault(); pin.setAttribute('data-pointer-focus', ''); hideTooltip(); pin.focus({ preventScroll: true });
    const badge = pin.querySelector('.pin-number').getBoundingClientRect();
    pinDrag = { pin, issue, pointer: event.pointerId, x: event.clientX, y: event.clientY,
      offsetX: event.clientX - badge.left - badge.width / 2, offsetY: event.clientY - badge.top - badge.height / 2,
      pinShift: parseFloat(pin.style.getPropertyValue('--pin-offset')) || 0,
      point: { x: event.clientX, y: event.clientY }, lastX: event.clientX, lastY: event.clientY,
      time: performance.now(), angle: 0, frame: null, painted: false, reducedMotion: !pin.classList.contains('sticky-note') || matchMedia('(prefers-reduced-motion: reduce)').matches,
      moved: false, ending: false };
    pin.removeAttribute('data-drag-settling');
    pin.setPointerCapture(event.pointerId);
  }
  function stopPinDragMotion(drag) {
    cancelAnimationFrame(drag.frame); drag.frame = null;
    drag.pin.setAttribute('data-drag-settling', ''); drag.pin.style.removeProperty('--drag-sway');
  }
  function paintPinDrag(drag, time) {
    if (pinDrag !== drag) return;
    drag.frame = null;
    const { x, y } = drag.point, elapsed = Math.max(8, Math.min(32, time - drag.time));
    const sway = drag.reducedMotion ? 0 : Math.max(-5, Math.min(5, (x - drag.lastX) / elapsed * 6));
    drag.angle += (sway - drag.angle) * (1 - Math.exp(-elapsed / 70));
    if (Math.abs(drag.angle) < .02) drag.angle = 0;
    drag.pin.style.setProperty('--drag-sway', drag.angle.toFixed(3) + 'deg');
    if (!drag.painted || x !== drag.lastX || y !== drag.lastY) {
      pageNoteDrop.toggleAttribute('data-over', pageNoteDropAt(x, y));
      const drop = dropTarget(x - drag.offsetX, y - drag.offsetY); highlight.hidden = !drop?.rect;
      drag.pin.style.left = x - drag.offsetX - drag.pinShift + 'px'; drag.pin.style.top = y - drag.offsetY + 'px';
      if (drop?.rect) Object.assign(highlight.style, { left: drop.rect.left + 'px', top: drop.rect.top + 'px', width: drop.rect.width + 'px', height: drop.rect.height + 'px' });
    }
    drag.painted = true; drag.lastX = x; drag.lastY = y; drag.time = time;
    if (!drag.ending && drag.angle) drag.frame = requestAnimationFrame(next => paintPinDrag(drag, next));
  }
  function cancelPinDrag() {
    const drag = pinDrag; if (!drag) return;
    drag.pin.feedbackpressReplyClick = false;
    stopPinDragMotion(drag);
    pinDrag = null; highlight.hidden = true;
    delete pageNoteDrop.dataset.dragging; delete pageNoteDrop.dataset.over;
    if (drag.pin.hasPointerCapture(drag.pointer)) drag.pin.releasePointerCapture(drag.pointer);
    if (drag.moved) { suppressedPin = drag.pin; setTimeout(() => { if (suppressedPin === drag.pin) suppressedPin = null; }, 500); }
    drawPins(); positionDraft();
  }
  window.addEventListener('pointermove', event => {
    const drag = pinDrag;
    if (!drag || drag.ending || event.pointerId !== drag.pointer) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
    if (drag.issue.target.text_change) {
      event.preventDefault(); event.stopPropagation();
      if (!drag.moved) { drag.moved = true; showTooltip(drag.pin, 'Direct text edits cannot be moved'); }
      return;
    }
    if (!identified()) { drag.moved = true; cancelPinDrag(); withIdentity(() => message('Drag the pin to its new location.')); return; }
    notice.hidden = true; event.preventDefault(); event.stopPropagation(); hideTooltip();
    if (!drag.moved) {
      drag.moved = true; drag.pin.classList.add('is-dragging'); drag.pin.style.pointerEvents = 'none';
      const showingDrop = pageNoteDrop.hidden;
      pageNoteDrop.hidden = false; pageNoteDrop.dataset.dragging = ''; positionPageNotes();
      pageNoteDrop.querySelector('.page-note-label').textContent = 'Drop for page note';
      if (showingDrop) positionDraft();
    }
    drag.point = { x: event.clientX, y: event.clientY };
    if (!drag.frame) drag.frame = requestAnimationFrame(time => paintPinDrag(drag, time));
  }, { capture: true, passive: false });
  window.addEventListener('pointerup', event => {
    const drag = pinDrag;
    if (!drag || drag.ending || event.pointerId !== drag.pointer) return;
    if (!drag.moved) { pinDrag = null; return; }
    if (drag.issue.target.text_change) { event.preventDefault(); event.stopPropagation(); cancelPinDrag(); return; }
    drag.ending = true; event.preventDefault(); event.stopPropagation();
    drag.pin.feedbackpressReplyClick = false;
    cancelAnimationFrame(drag.frame);
    drag.point = { x: event.clientX, y: event.clientY }; paintPinDrag(drag, performance.now()); stopPinDragMotion(drag);
    suppressedPin = drag.pin; setTimeout(() => { if (suppressedPin === drag.pin) suppressedPin = null; }, 500);
    if (drag.pin.hasPointerCapture(drag.pointer)) drag.pin.releasePointerCapture(drag.pointer);
    const drop = pageNoteDropAt(event.clientX, event.clientY) ? { target: pageNoteTarget() } : dropTarget(event.clientX - drag.offsetX, event.clientY - drag.offsetY); highlight.hidden = true;
    if (!drop) { cancelPinDrag(); return; }
    try {
      saveIssueTarget(drag.issue, { ...drop.target, ...(drag.issue.target.text_change ? {text_change:drag.issue.target.text_change} : {}) });
    } finally { pinDrag = null; delete pageNoteDrop.dataset.dragging; delete pageNoteDrop.dataset.over; drawPins(); positionDraft(); }
  }, true);
  window.addEventListener('dragstart', event => { if (pinDrag) event.preventDefault(); }, true);
  window.addEventListener('pointercancel', event => { if (pinDrag && !pinDrag.ending && event.pointerId === pinDrag.pointer) cancelPinDrag(); }, true);
  window.addEventListener('click', event => { if (suppressedPin && event.composedPath().includes(suppressedPin)) { event.preventDefault(); event.stopImmediatePropagation(); suppressedPin = null; } }, true);
  function drawPins() {
    if (cacheDenied) stopIssueReturn();
    if (pinDrag) return;
    const existing = new Map([...pins.children, ...pageNotePins.children].map(pin => [pin.dataset.pinIssue, pin])), retained = new Set();
    const visible = pageIssues.map(issue => {
      const cached = issueCache.get(issue.id)?.issue;
      return cached && Number(cached.revision) > Number(issue.revision) ? optimisticIssue(cached) : issue;
    }).filter(issue => filter.includes(issue.status));
    if (selected && !visible.some(issue => issue.id === selected.id)) visible.push(selected);
    syncTextPreviews(visible);
    const current = visible.filter(issue => issue.path === pagePath);
    pageNoteDrop.querySelector('.page-note-label').textContent = 'Add page note';
    pageNotes.hidden = cacheDenied || !current.some(issue => !issue.target.selector);
    pageNoteDrop.hidden = cacheDenied || !picking || textPicking;
    pageNoteDrop.setAttribute('aria-disabled', String(busy || !picking || !reviewAccess.can_create));
    const pageOrder = current.filter(issue => !issue.target.selector).sort((a, b) => (a.created_at || '').localeCompare(b.created_at || '') || Number(a.number) - Number(b.number));
    const positions = current.filter(issue => issue.target.selector).map(issue => {
      const resolved = resolveTarget(issue), point = resolved && targetPoint(issue, resolved);
      return { issue, resolved, point };
    });
    positions.push(...pageOrder.map(issue => ({ issue, resolved: { approximate: false }, point: { x: 0, y: 0 } })));
    positions.forEach(({ issue, resolved, point }) => {
      if (!point) return;
      if (issue.target.selector && selected?.id !== issue.id && (point.x < -180 || point.x > innerWidth + 180 || point.y < -180 || point.y > innerHeight + 180)) return;
      let pin = existing.get(issue.id);
      if (!pin) {
        pin = button('', event => {
          const commentId = event.target.closest('.sticky-replies') || pin.feedbackpressReplyClick ? latestReply(pin.feedbackpressIssue)?.id : null;
          pin.feedbackpressReplyClick = false;
          return withReadAccess(() => {
          const origin = pin.getBoundingClientRect();
          targetIssueShortcuts(issue.id); showIssue(issue.id, false, commentId);
          requestAnimationFrame(() => {
            if (!pin.classList.contains('sticky-note') || selected?.id !== issue.id || issuePopup.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            const destination = issuePopup.getBoundingClientRect();
            issuePopup.getAnimations().forEach(animation => animation.cancel());
            issuePopup.animate([
              { transformOrigin: 'top left', transform: `translate(${origin.left - destination.left}px, ${origin.top - destination.top}px) scale(${origin.width / destination.width}, ${origin.height / destination.height})`, opacity: .4 },
              { transformOrigin: 'top left', transform: 'none', opacity: 1 }
            ], { duration: 220, easing: 'cubic-bezier(.16, 1, .3, 1)' });
          });
          });
        });
        pin.style.setProperty('--note-angle', ((Math.random() - .5) * 3).toFixed(2) + 'deg');
        pin.append(el('span', { class: 'sticky-sheet', 'aria-hidden': 'true' }, el('span', { class: 'sticky-paper' })), el('span', { class: 'sticky-content', 'aria-hidden': 'true' }, el('span', { class: 'sticky-title' }), el('span', { class: 'sticky-meta' }, el('span', { class: 'sticky-privacy', hidden: true }, icon('lock'), 'Private'), el('span', { class: 'sticky-replies', hidden: true }, icon('reply'), el('span', { class: 'sticky-reply-count' })))), el('span', { class: 'pin-number', 'aria-hidden': 'true' }, pinArtwork(), el('span', { class: 'pin-cap' })));
        pin.querySelector('.sticky-meta').prepend(el('span', { class: 'sticky-author' }));
        pin.addEventListener('blur', () => pin.removeAttribute('data-pointer-focus'));
        pin.addEventListener('keydown', event => {
          const latest = latestReply(pin.feedbackpressIssue);
          if (event.key !== 'End' || !latest) return;
          event.preventDefault(); event.stopPropagation();
          withReadAccess(() => { targetIssueShortcuts(pin.feedbackpressIssue.id); showIssue(pin.feedbackpressIssue.id, false, latest.id); });
        });
        pin.addEventListener('keydown', () => pin.removeAttribute('data-pointer-focus'));
        pin.dataset.pinIssue = issue.id; pin.addEventListener('pointerdown', event => beginPinDrag(event, pin, pin.feedbackpressIssue)); pins.append(pin);
      }
      const pageNote = !issue.target.selector, container = pageNote ? pageNotePins : pins;
      if (pin.parentElement !== container) container.append(pin);
      retained.add(issue.id); pin.feedbackpressIssue = issue; pin.style.pointerEvents = '';
      pin.removeAttribute('data-drag-settling');
      const sticky = markerStyle === 'sticky';
      const className = 'pin ' + (sticky ? 'sticky-note ' : 'classic-pin ') + (pageNote ? 'page-note-pin ' : '') + (String(issue.number).length > 4 ? 'is-wide ' : '') + issue.status + (selected?.id === issue.id ? ' is-selected' : '') + (sticky && selected?.id === issue.id && !issuePopup.hidden ? ' is-expanded' : '');
      const restoringPaper = pin.classList.contains('is-expanded') && !className.includes('is-expanded');
      if (pin.className !== className) pin.className = className;
      if (restoringPaper || pin.classList.contains('is-expanded')) {
        pin.feedbackpressReturn?.forEach(animation => animation.cancel()); pin.feedbackpressReturn = null;
        if (sticky && restoringPaper && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const animations = pin.feedbackpressReturn = [...pin.querySelectorAll('.sticky-sheet, .sticky-content')].map(node => node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, delay: 80, easing: 'ease-out', fill: 'backwards' }));
          Promise.allSettled(animations.map(animation => animation.finished)).then(() => { if (pin.feedbackpressReturn === animations) pin.feedbackpressReturn = null; });
        }
      }
      const number = pin.querySelector('.pin-cap'), title = pin.querySelector('.sticky-title');
      if (number.textContent !== String(issue.number)) number.textContent = String(issue.number);
      number.parentElement.style.setProperty('--pin-width', (36 + Math.max(0, String(issue.number).length - 3) * 10) + 'px');
      const heading = issue.title || issue.body || 'Untitled feedback';
      if (title.textContent !== heading) title.textContent = heading;
      paintStickyMeta(pin, issue);
      pin.setAttribute('aria-label', `Issue ${issue.number}, ${labels[issue.status]}: ${(issue.title || issue.body).slice(0, 90)}`);
      pin.dataset.tooltip = (issue.title || issue.body || 'Issue ' + issue.number).slice(0, 120);
      if (pageNote) { pin.setAttribute('aria-label', 'Page note ' + issue.number + ', ' + labels[issue.status] + ': ' + (issue.title || issue.body).slice(0, 90)); pin.dataset.tooltipNote = 'Page note'; }
      else if (resolved.approximate) pin.dataset.tooltipNote = 'Approximate location';
      else delete pin.dataset.tooltipNote;
      pin.toggleAttribute('data-text-change', Boolean(issue.target.text_change));
      const viewport = window.visualViewport, viewportLeft = viewport?.offsetLeft || 0, viewportRight = viewportLeft + (viewport?.width || innerWidth);
      // Keep the paper readable at the edge without moving its saved numbered anchor.
      const noteX = sticky && !pageNote && point.x >= viewportLeft && point.x <= viewportRight
        ? Math.max(viewportLeft + 88, Math.min(point.x, viewportRight - 88)) : point.x;
      pin.style.setProperty('--pin-offset', pageNote ? '0px' : `${point.x - noteX}px`);
      pin.dataset.approximate = String(resolved.approximate); pin.style.left = pageNote ? '' : `${noteX}px`; pin.style.top = pageNote ? '' : `${point.y}px`;
    });
    for (const [id, pin] of existing) if (!retained.has(id)) pin.remove();
    pageOrder.forEach((issue, index) => { const pin = pageNotePins.querySelector(`[data-pin-issue="${issue.id}"]`); if (pin && pageNotePins.children[index] !== pin) pageNotePins.insertBefore(pin, pageNotePins.children[index] || null); });
    positionPageNotes();
  }
  let frame = null;
  const redraw = () => { if (frame) return; frame = requestAnimationFrame(() => { frame = null; if (open) panel.hidden = innerWidth < 900 && (picking || Boolean(draft) || selected && !issuePopup.hidden); updateChrome(); if (pinDrag?.moved) positionPageNotes(); drawPins(); positionDraft(); }); };
  const refreshPageFit = () => { if (pageFit) pageFitDirty = true; redraw(); };
  new ResizeObserver(() => positionDraft()).observe(issuePopup);
  new ResizeObserver(() => positionDraft()).observe(composer);
  new ResizeObserver(() => { updateChrome(); if (!pageNoteDrop.hidden) positionPageNotes(); positionDraft(); }).observe(toolbar);
  addEventListener('scroll', redraw, { passive: true }); addEventListener('resize', redraw);
  addEventListener('load', refreshPageFit);
  function scrollStyleOnly(record) {
    if (record.attributeName !== 'style') return false;
    const before = document.createElement('span').style, after = document.createElement('span').style;
    before.cssText = record.oldValue || ''; after.cssText = record.target.getAttribute('style') || '';
    for (const property of ['scroll-behavior', 'scroll-snap-type', 'overflow-anchor']) { before.removeProperty(property); after.removeProperty(property); }
    return before.cssText === after.cssText;
  }
  // Page builders can reveal the saved element after the initial page/API load.
  new MutationObserver(records => { const changed = records.filter(record => record.target !== host && !host.contains(record.target) && (record.type !== 'attributes' || record.oldValue !== record.target.getAttribute(record.attributeName)) && !scrollStyleOnly(record)); if (changed.length) { if (changed.some(record => record.attributeName !== 'style')) targetEpoch++; if (pageFit && changed.some(record => record.type === 'childList' || record.target instanceof Element && (['fixed', 'absolute'].includes(getComputedStyle(record.target).position) || [...pageFit.fixed.keys()].some(node => record.target.contains(node))))) pageFitDirty = true; redraw(); } }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'style', 'hidden', 'id', 'href', 'src', 'alt', 'role'], characterData: true });
  let bodySize = '';
  new ResizeObserver(() => { const rect = document.body.getBoundingClientRect(), size = `${rect.width}:${rect.height}`; if (size !== bodySize) { bodySize = size; redraw(); } }).observe(document.body);
  document.addEventListener('load', event => { if (!host.contains(event.target)) refreshPageFit(); }, true);
  document.addEventListener('toggle', event => { if (!host.contains(event.target)) refreshPageFit(); }, true);
  if (window.FontFace && document.fonts) {
    try {
      const font = new FontFace('FeedbackPress Inter', `url("${new URL('fonts/InterVariable.woff2', new URL(c.css, document.baseURI)).href}")`, { weight: '100 900', display: 'swap' });
      document.fonts.add(font); font.load().then(() => { restoreListScroll(); redraw(); }).catch(() => {});
      const noteFont = new FontFace('Pushpin Nunito', `url("${new URL('fonts/NunitoVariable.woff2', new URL(c.css, document.baseURI)).href}")`, { weight: '400 800', display: 'swap' });
      document.fonts.add(noteFont); noteFont.loaded.then(redraw).catch(() => {});
    } catch (_) { /* System sans remains available when a browser cannot load the bundled font. */ }
  }
  document.fonts?.ready.then(() => { refreshPageFit(); queueScrollCues(); });
  window.visualViewport?.addEventListener('resize', redraw);
  window.visualViewport?.addEventListener('scroll', redraw);
  const sharedJobs = new Map(), ownRevisions = new Map(), transportFailures = new WeakMap();
  const revisionsKey = cacheKey + ':revisions';
  function persistRevisions() { try { sessionStorage.setItem(revisionsKey, JSON.stringify([...ownRevisions].filter(([id]) => !privateIssueIds.has(id.replace(/^target:/, ''))).map(([id, values]) => [id, [...values]]))); } catch (_) {} }
  try { for (const [id, revisions] of JSON.parse(sessionStorage.getItem(revisionsKey) || '[]')) ownRevisions.set(id, new Map(revisions)); } catch (_) {}
  let textTail = Promise.resolve();
  const journalKey = cacheKey + ':work', journal = new Map();
  try { for (const job of JSON.parse(sessionStorage.getItem(journalKey) || '[]')) journal.set(job.id, job); } catch (_) {}
  const workPanel = el('aside', { class: 'work-panel', 'aria-label': 'Background activity', hidden: true }); root.append(workPanel);
  const dismissedWorkCount = el('span', { class: 'sidebar-badge', 'aria-hidden': 'true' });
  const showDismissedWork = button([icon('history'), dismissedWorkCount], () => {
    for (const job of sharedJobs.values()) if (job.dismissed) { delete job.dismissed; storeJob(job).catch(error => message(error.message)); }
    renderJobs(); workPanel.querySelector('button')?.focus();
  }, { class: 'fp-icon-button', 'aria-label': 'Show dismissed notifications', hidden: true });
  sidebarUtilities.prepend(showDismissedWork);
  const workDatabase = new Promise(resolve => {
    if (!window.indexedDB) return resolve(null);
    const request = indexedDB.open('feedbackpress-work', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('jobs', { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result); request.onerror = () => resolve(null);
  });
  const storedFileBytes = new WeakMap(), jobStorageWrites = new Map();
  function storeJob(job, remove = false) {
    if (job.private) return Promise.resolve();
    job.updatedAt = Math.max(Date.now(), (job.updatedAt || 0) + 1);
    const snapshot = { ...job, files: job.files.map(item => ({ ...item })) };
    if (remove) journal.delete(job.id); else journal.set(job.id, { ...snapshot, files: [], missingFiles: snapshot.files.length || snapshot.missingFiles || 0 });
    try { sessionStorage.setItem(journalKey, JSON.stringify([...journal.values()])); } catch (_) {}
    // Keep an older file snapshot from overwriting a newer save or resurrecting removed work.
    const write = (jobStorageWrites.get(job.id) || Promise.resolve()).catch(() => {}).then(async () => {
      const db = await workDatabase;
      if (!db || job.private) return;
      const persisted = remove ? null : { ...snapshot, files: await Promise.all(snapshot.files.map(async item => {
        if (!storedFileBytes.has(item.file)) storedFileBytes.set(item.file, item.file.arrayBuffer());
        return { ...item, file: { bytes: await storedFileBytes.get(item.file), name: item.file.name, type: item.file.type, size: item.file.size, lastModified: item.file.lastModified } };
      })) };
      if (job.private) return;
      await new Promise((resolve, reject) => {
        const transaction = db.transaction('jobs', 'readwrite');
        if (remove) transaction.objectStore('jobs').delete(job.id); else transaction.objectStore('jobs').put(persisted);
        transaction.oncomplete = resolve;
        transaction.onabort = transaction.onerror = event => reject(new Error(event.target.error?.name === 'QuotaExceededError' ? 'Browser storage is full. Keep this page open to retry.' : 'Browser storage is unavailable. Keep this page open to retry.'));
      });
    });
    jobStorageWrites.set(job.id, write);
    const clear = () => { if (jobStorageWrites.get(job.id) === write) jobStorageWrites.delete(job.id); };
    write.then(clear, clear);
    return write;
  }
  function makeJobPrivate(job) {
    job.private = true; journal.delete(job.id);
    try { sessionStorage.setItem(journalKey, JSON.stringify([...journal.values()])); } catch (_) {}
    workDatabase.then(db => { if (db) { const transaction = db.transaction('jobs', 'readwrite'); transaction.objectStore('jobs').delete(job.id); } });
  }
  function optimisticIssue(issue) {
    let result = issue;
    for (const job of sharedJobs.values()) {
      if (job.issueId !== issue.id || job.phase !== 'text' || job.error) continue;
      if (job.kind === 'edit') {
        const comment = job.path.split('/')[3];
        result = comment === issue.id ? { ...result, body: job.body.body, mentions: job.body.mentions || [], ...(job.body.title !== undefined ? { title: job.body.title } : {}), ...(job.body.proposed_text !== undefined ? {target:{...result.target,text_change:{...result.target.text_change,proposed:job.body.proposed_text}}} : {}), pending_edit: true } : { ...result, activity: result.activity.map(event => event.id === comment ? { ...event, payload: { ...event.payload, body: job.body.body, mentions: job.body.mentions || [], pending_edit: true } } : event) };
      }
      if (job.kind === 'status') result = { ...result, status: job.body.status };
      if (job.kind === 'target') result = { ...result, target: job.body.target };
      if (job.kind === 'reply' && !result.activity.some(event => event.id === job.id)) result = { ...result, activity: [...result.activity, { id: job.id, kind: 'reply', created_at: job.createdAt, payload: { body: job.body.body, mentions: job.body.mentions || [], author: job.body.author || c.userName, author_id: actorId, pending: true } }] };
    }
    return result;
  }
  function renderJobs() {
    const visible = [...sharedJobs.values()].filter(job => !job.dismissed);
    const dismissed = sharedJobs.size - visible.length;
    showDismissedWork.hidden = !dismissed;
    const dismissedLabel = `Show ${dismissed} dismissed notification${dismissed === 1 ? '' : 's'}`;
    showDismissedWork.setAttribute('aria-label', dismissedLabel); showDismissedWork.dataset.tooltip = dismissedLabel;
    dismissedWorkCount.textContent = String(dismissed);
    workPanel.hidden = !visible.length;
    workPanel.replaceChildren(...visible.map(job => {
      const label = job.error ? job.error : job.phase === 'done' ? 'Saved' : job.phase === 'files' ? 'Uploading ' + (job.files[0]?.file.name || 'screenshot') + (job.files.length > 1 ? ' (' + job.files.length + ' remaining)' : '') + '…' : 'Saving ' + (job.kind === 'create' ? 'feedback' : job.kind) + '…';
      const indicator = job.error ? button(icon('close'), () => {
        job.dismissed = true; storeJob(job).catch(error => message(error.message)); hideTooltip(); renderJobs();
        (!panel.hidden ? sidebarSettings.querySelector('input:checked:not(:disabled),button:not([hidden]):not(:disabled)') : !issuePopup.hidden ? issuePopup.querySelector('[aria-label="Dismiss issue"]') : viewButton)?.focus();
      }, { class: 'fp-icon-button work-dismiss', 'aria-label': 'Dismiss notification' }) : el('span', { class: 'work-indicator', 'aria-hidden': 'true' }, job.phase === 'done' ? icon('check') : null);
      return el('div', { class: 'work-item', 'data-state': job.error ? 'error' : job.phase, role: 'status' }, indicator, el('span', {}, label),
        job.error ? button('Retry', () => withIdentity(() => { if (job.retry) { delete job.error; job.retry(); } else executeJob(job); })) : null,
        job.error && job.missingFiles ? el('input', { type: 'file', multiple: true, 'aria-label': 'Reattach interrupted files', onchange: event => { job.files = [...event.target.files].map(file => ({ file, key: crypto.randomUUID(), screenshot: false })); job.missingFiles = 0; delete job.error; executeJob(job); } }) : null,
        job.error && !job.private && job.phase === 'text' && ['create', 'edit', 'reply'].includes(job.kind) ? button('Restore draft', () => restoreJob(job).catch(error => message(error.message))) : null,
        job.phase === 'done' ? button('Dismiss', () => { sharedJobs.delete(job.id); renderJobs(); }, { class: 'fp-quiet' }) : null);
    }));
  }
  function matchesView(issue) {
    return filter.includes(issue.status) && matchesListSearch(issue);
  }
  function showPendingCreate(job) {
    if (job.phase !== 'text' || job.kind !== 'create') return;
    const item = { ...job.body, id: job.id, number: '…', author: c.userName || job.body.author, pending: true, revision: 0, target_revision: 0, activity: [], files: [], created_at: job.createdAt };
    if (!matchesView(item)) return;
    if (!issues.some(issue => issue.id === job.id)) { issues.push(item); total++; }
    if (item.path === pagePath && !pageIssues.some(issue => issue.id === job.id)) pageIssues.push(item);
    if (open) render(); drawPins();
  }
  function enqueueShared(kind, path, body, files = [], capturePromise = null, key = crypto.randomUUID()) {
    const issueId = kind === 'create' ? null : path.split('/')[1];
    const current = issueCache.get(issueId)?.issue || (selected?.id === issueId ? selected : null) || issues.find(issue => issue.id === issueId) || pageIssues.find(issue => issue.id === issueId);
    const job = { id: key, scope: cacheKey, kind, path, body, files: files.map(file => ({ file, key: crypto.randomUUID(), screenshot: false })), phase: 'text', issueId, issuePath: kind === 'create' ? body.path : current?.path || pagePath, createdAt: new Date().toISOString(), capturePending: Boolean(capturePromise) };
    job.private = body.visibility === 'private' || current?.visibility === 'private' || (kind === 'edit' && current?.activity.some(event => event.id === path.split('/')[3] && event.payload.visibility === 'private'));
    if (job.private && kind === 'create') privateIssueIds.add(job.id);
    sharedJobs.set(job.id, job); showPendingCreate(job); renderJobs();
    if (current) applyIssue(current, false, kind === 'reply' ? { from: job.id, to: job.id } : null);
    if (kind === 'reply') revealThreadEntry(job.issueId, job.id);
    executeJob(job, capturePromise); return job;
  }
  async function executeJob(job, capturePromise = null) {
    // running is kept outside the persisted descriptor so navigation can resume interrupted work.
    const running = executingJobs.has(job.id); if (running) return; executingJobs.add(job.id); delete job.dismissed; renderJobs();
    if (job.error) {
      delete job.error;
      const current = issueCache.get(job.issueId)?.issue;
      if (current && job.phase === 'text') applyIssue(current);
      renderJobs();
    }
    let refreshIssue = job.phase !== 'text';
    try {
      await storeJob(job);
      if (job.phase === 'text') {
        const send = textTail.catch(() => {}).then(async () => {
          if (job.kind === 'status') { await new Promise(resolve => setTimeout(resolve, 120)); if (pageLeaving) return; }
          if (!job.sentBody) {
            job.sentBody = { ...job.body };
            if (job.kind === 'target') job.baseRevision = issueCache.get(job.issueId)?.issue.revision;
            if (job.sentBody.revision) {
              const revisions = ownRevisions.get(job.kind === 'target' ? 'target:' + job.issueId : job.issueId);
              for (let depth = 0; depth < 200 && revisions?.has(String(job.sentBody.revision)); depth++) {
                const next = revisions.get(String(job.sentBody.revision)); if (String(next) === String(job.sentBody.revision)) break; job.sentBody.revision = next;
              }
            }
            await storeJob(job);
          }
          const saved = await (await api(job.path, { method: 'POST', body: job.sentBody, requestId: job.id })).json();
          if (job.sentBody.revision) {
            const revisionKey = job.kind === 'target' ? 'target:' + job.issueId : job.issueId;
            if (!ownRevisions.has(revisionKey)) ownRevisions.set(revisionKey, new Map());
            const revisions = ownRevisions.get(revisionKey); revisions.set(String(job.sentBody.revision), job.kind === 'target' ? saved.target_revision : saved.revision);
            if (job.kind === 'target' && Number(saved.revision) === Number(job.baseRevision) + 1) {
              if (!ownRevisions.has(job.issueId)) ownRevisions.set(job.issueId, new Map());
              ownRevisions.get(job.issueId).set(String(job.baseRevision), saved.revision);
            }
            while (revisions.size > 20) revisions.delete(revisions.keys().next().value);
            while (ownRevisions.size > 200) ownRevisions.delete(ownRevisions.keys().next().value);
            if (!job.private) persistRevisions();
          }
          const temporary = job.id; job.issueId = saved.id; job.commentId = saved.reply_id || saved.id; job.phase = 'files';
          if (job.kind === 'create') {
            issues = issues.filter(issue => issue.id !== temporary); pageIssues = pageIssues.filter(issue => issue.id !== temporary);
            if (matchesView(saved)) { issues.push(saved); if (saved.path === pagePath) pageIssues.push(saved); }
            if (selected?.id === temporary) selected = saved;
          }
          applyIssue(saved, job.kind === 'create', job.kind === 'reply' ? { from: job.id, to: job.commentId } : null); await storeJob(job);
        });
        textTail = send; await send; if (pageLeaving) return;
      }
      if (job.capturePending) {
        const image = capturePromise ? await capturePromise : null;
        job.capturePending = false;
        if (image) job.files.unshift({ file: image, key: crypto.randomUUID(), screenshot: true });
        else message('Feedback saved; automatic screenshot was unavailable. You can attach one manually.');
        await storeJob(job);
      }
      if (job.missingFiles) throw new Error('Feedback is saved. Reattach files interrupted before browser storage completed.');
      for (;;) {
        while (job.files.length) {
          renderJobs(); const item = job.files[0];
          refreshIssue = true;
          await upload(job.issueId, item.file, item.screenshot, job.commentId, item.key);
          job.files.shift(); await storeJob(job);
        }
        await storeJob(job, true);
        if (!job.files.length) break;
      }
      job.phase = 'done'; renderJobs();
      if (refreshIssue && job.kind !== 'status') api('issues/' + job.issueId).then(response => response.json()).then(updated => applyIssue(updated, false, job.kind === 'reply' ? { from: job.commentId, to: job.commentId } : null)).catch(() => {});
      setTimeout(() => { if (job.phase === 'done') { sharedJobs.delete(job.id); renderJobs(); } }, 6000);
    } catch (error) {
      if (pageLeaving) return;
      if (error.feedbackpressTransport) transportFailures.set(job, performance.now()); else transportFailures.delete(job);
      job.error = error.message; await storeJob(job).catch(() => {}); renderJobs();
      if (['status', 'edit', 'target'].includes(job.kind)) { const current = issueCache.get(job.issueId)?.issue; if (current) applyIssue(current); }
    } finally { executingJobs.delete(job.id); }
  }
  function privateWork(label, work) {
    const job = { id: crypto.randomUUID(), kind: label, phase: 'text', private: true, files: [] };
    job.retry = async () => {
      delete job.dismissed; renderJobs();
      try { await work(); job.phase = 'done'; renderJobs(); setTimeout(() => { sharedJobs.delete(job.id); renderJobs(); }, 6000); }
      catch (error) { job.error = error.message; renderJobs(); }
    };
    sharedJobs.set(job.id, job); job.retry();
  }
  const executingJobs = new Set();
  async function restoreJob(job) {
    if(job.kind==='create'&&!reviewAccess.can_create){message('New client tickets are paused. Your queued draft is kept.');return;}
    if (job.issuePath && job.issuePath !== pagePath) {
      job.restoreRequested = true; await storeJob(job);
      preserveListNavigation(); location.assign(c.home + job.issuePath + (job.issueId ? '#feedbackpress=' + job.issueId : '')); return;
    }
    if (job.kind === 'create') {
      newDraft(job.body.target); draftOperation = job.id;
      composer.querySelector('[name=title]').value = job.body.title; restoreMentionField(composer.querySelector('[name=body]'), job.body.body, job.body.mentions);
      composer.querySelector('form').feedbackpressFiles.push(...job.files.map(item => item.file));
      issues = issues.filter(issue => issue.id !== job.id); pageIssues = pageIssues.filter(issue => issue.id !== job.id);
    } else if (job.kind === 'edit') {
      await showIssue(job.issueId); const id = job.path.split('/')[3];
      editDrafts.set(id, { issue: job.issueId, body: job.body.body, mentions: job.body.mentions || [], title: job.body.title || '', revision: selected.revision, requestId: job.id }); renderIssue();
    } else {
      await showIssue(job.issueId); replyOperations.set(job.issueId, { key: job.id }); replyDrafts.set(job.issueId, job.body.body); mentionDrafts.set('reply:' + job.issueId, { text: job.body.body, ranges: job.body.mentions || [] }); replyFiles.set(job.issueId, job.files.map(item => item.file)); renderIssue();
    }
    sharedJobs.delete(job.id); await storeJob(job, true); renderJobs(); drawPins();
  }
  async function resumeJobs() {
    const db = await workDatabase;
    const saved = db ? await new Promise(resolve => { const request = db.transaction('jobs').objectStore('jobs').getAll(); request.onsuccess = () => resolve(request.result); request.onerror = () => resolve([]); }) : [];
    for (const job of saved) for (const item of job.files || []) if (item.file?.bytes instanceof ArrayBuffer) item.file = new File([item.file.bytes], item.file.name, { type: item.file.type, lastModified: item.file.lastModified });
    const recovered = new Map([...journal.values()].map(job => [job.id, job]));
    for (const job of saved) {
      const newer = recovered.get(job.id);
      if (newer && newer.updatedAt > (job.updatedAt || 0)) {
        const count = newer.missingFiles || 0;
        recovered.set(job.id, { ...newer, files: count ? job.files.slice(-count) : [], missingFiles: Math.max(0, count - job.files.length) });
      } else recovered.set(job.id, job);
    }
    for (const job of [...recovered.values()].filter(job => job.scope === cacheKey).sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
      sharedJobs.set(job.id, job); showPendingCreate(job); if (job.restoreRequested) await restoreJob(job); else if (!job.error) executeJob(job);
    }
    renderJobs();
  }
  addEventListener('hashchange', () => { const linked = location.hash.match(/^#feedbackpress=([a-f0-9-]{36})$/)?.[1]; if (linked) withReadAccess(() => showIssue(linked)); });
  const id = location.hash.match(/^#feedbackpress=([a-f0-9-]{36})$/)?.[1];
  if (id) withReadAccess(() => showIssue(id));
  else if (resumeOpen || new URLSearchParams(location.search).get('feedbackpress') === 'open') withReadAccess(() => toggle(true));
  if (name && !c.userName) remember(name);

  function reviewOpen() { return !panel.hidden || !issuePopup.hidden; }
  function activity() {
    if (!syncReady || !c.activitySync || !reviewOpen()) return;
    if (!syncTimer && !syncBusy) syncActivity();
  }
  async function syncActivity(refresh = false) {
    if (refresh && Date.now() - syncAttempt < 5000) refresh = false;
    clearTimeout(syncTimer); syncTimer = null;
    if (syncBusy || document.hidden || pageLeaving || !c.activitySync || (!refresh && !reviewOpen())) return;
    const wait = Math.max(refresh ? 0 : 60000 - (Date.now() - syncAttempt), syncRetryAt - Date.now());
    if (wait > 0) { syncTimer = setTimeout(syncActivity, wait + 50); return; }
    syncBusy = true; syncAttempt = Date.now(); const writeVersion = localWriteVersion;
    try {
      await refreshReviewAccess();
      if (syncRetryAt > Date.now()) return;
      loadReplyCounts();
      if (selected && c.privateNotes) loadNotes(selected.id);
      const data = await (await api('sync/activity', { method: 'POST', body: { since: syncCursor } })).json();
      if (c.network && data.network !== c.network) { message('The feedback network changed. Reload this page to continue.'); return; }
      if (!cacheDenied && Array.isArray(data.issues) && writeVersion === localWriteVersion) {
        const byId = new Map(data.issues.map(issue => [issue.id, issue]));
        if (lightbox.dataset.issue && !byId.get(lightbox.dataset.issue)?.files.some(file => file.id === previewFileId && file.available)) clearAttachments(true);
        for (const id of issueCache.keys()) if (!byId.has(id)) issueCache.delete(id);
        if (selected && !byId.has(selected.id) && !selected.pending) { cancelLocate(); privateNotes.delete(selected.id); privateEditDrafts.clear(); selected = null; issuePopup.replaceChildren(); issuePopup.hidden = true; clearAttachments(true); }
        const matches = matchesView;
        const visible = new Set(issues.map(issue => issue.id));
        // Keep each visible row in place, including status changes received from another site.
        issues = issues.filter(issue => byId.has(issue.id) || issue.pending).map(issue => byId.has(issue.id) ? optimisticIssue(byId.get(issue.id)) : issue);
        // Wait for the first full list before adding new snapshot rows to its saved scroll range.
        for (const id of data.new_issues || []) { const issue = byId.get(id); if (listLoaded && knownIssues && !knownIssues.has(id) && issue && !visible.has(id) && matches(issue)) { issues.push(issue); total++; } }
        knownIssues = new Set(byId.keys());
        projectCounts = { open: 0, closed: 0, contains_private: false };
        statusCounts = Object.fromEntries(Object.keys(labels).map(status => [status, 0])); countedStatuses.clear();
        for (const item of data.issues) { const current = optimisticIssue(item), matches = matchesListSearch(current); countedStatuses.set(item.id, { status: current.status, matches }); if (matches) statusCounts[current.status]++; projectCounts[current.status === 'done' ? 'closed' : 'open']++; if (current.visibility === 'private') projectCounts.contains_private = true; }
        paintStatusCounts();
        keepListOrder = listLoaded;
        pagePinsRead = null;
        pageIssues = data.issues.filter(issue => issue.path === pagePath && matches(issue)).map(optimisticIssue);
        for (const job of sharedJobs.values()) showPendingCreate(job);
        const actionMenu = root.querySelector('.note-actions:popover-open');
        const editing = root.activeElement?.matches('input, textarea, select, [contenteditable]') || actionMenu || draft || busy;
        if (actionMenu && open) deferredListRender = true;
        if (selected && byId.has(selected.id)) { selected = optimisticIssue(byId.get(selected.id)); deferredIssueRender = Boolean(editing); if (!editing && !issuePopup.hidden) renderIssue(); }
        if (!editing) {
          if (open) render();
          updateNavigation();
        } else if (open && root.activeElement?.matches('.issue-search')) render();
        drawPins(); syncCursor = data.cursor;
      }
    } catch (_) { /* Background connection details remain in the bounded server-side sync log. */ }
    finally {
      syncBusy = false;
      if (!document.hidden && !pageLeaving && c.activitySync && reviewOpen()) syncTimer = setTimeout(syncActivity, Math.max(60050, syncRetryAt - Date.now() + 50));
    }
  }
  root.addEventListener('focusout', () => { setTimeout(() => {
    if (deferredIssueRender && !busy && !draft && !root.querySelector('.note-actions:popover-open') && !root.activeElement?.matches('input, textarea, select, [contenteditable]')) { deferredIssueRender = false; if (selected && !issuePopup.hidden) renderIssue(); if (open) render(); }
  }, 0); });
  root.addEventListener('pointerdown', activity, { passive: true });
  root.addEventListener('keydown', activity);
  window.addEventListener('keydown', event => { if (['c', 'v', 't'].includes(event.key.toLowerCase()) && !event.composedPath().some(node => node instanceof Element && (node.matches('input, textarea, select') || node.isContentEditable))) activity(); });
  document.addEventListener('visibilitychange', () => { clearTimeout(syncTimer); syncTimer = null; if (!document.hidden) activity(); });
  if (c.needsProfile) withIdentity(() => location.reload());
  else {
    resumeJobs().catch(() => message('Queued browser work could not be restored. Keep this page open and retry.'));
    syncReady = true;
    if (c.activitySync) syncActivity(true); else { refreshReviewAccess(); loadReplyCounts(); }
    if (!requestNumber) load();
  }
})();
