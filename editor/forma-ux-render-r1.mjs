// Reorganize existing controls; their render and billing handlers stay intact.
export function compactRenderPanel(card, close, reason) {
  const doc = card.ownerDocument;
  const previous = doc.activeElement;
  const get = s => card.querySelector(s);
  const el = (tag, style) => {
    const node = doc.createElement(tag);
    if (style) node.style.cssText = style;
    return node;
  };
  const ai = get('[data-ai]');
  const preview = get('[data-preview-frame]');
  const info = get('[data-info]');
  if (!ai || !info) return;
  const body = el('div', 'display:grid;gap:10px;overflow:auto;min-height:0;padding:16px;align-content:start;overscroll-behavior:contain');
  const footer = el('footer', 'display:grid;gap:6px;padding:10px 16px 14px;border-top:1px solid #625b50;background:#24282a');
  const actions = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));gap:8px');
  const diagnostics = el('details', 'display:block;border:1px solid #625b50;border-radius:8px;padding:9px');
  const summary = el('summary','cursor:pointer;min-height:28px');
  summary.textContent = 'Диагностика';
  diagnostics.append(summary);
  const cost = get('[data-render-cost]');
  const history = get('[data-render-history]');
  for (const child of [...card.children]) {
    if ([ai, preview, cost, info].includes(child)) continue;
    if (child.tagName === 'BUTTON' && child !== history) {
      child.style.cssText += ';display:block;width:100%;margin-top:7px;white-space:normal';
      diagnostics.append(child);
    } else {
      body.append(child);
    }
  }
  if (preview) {
    preview.textContent = 'Бесплатный предпросмотр';
    actions.append(preview);
  }
  if (diagnostics.children.length > 1) body.append(diagnostics);
  if (history) body.append(history);
  actions.append(ai);
  if (cost) footer.append(cost);
  info.setAttribute('role','status');
  info.style.cssText += ';display:block;max-height:4.2em;overflow:auto;overflow-wrap:anywhere';
  if (ai.disabled && preview?.disabled && typeof reason === 'string' && reason) info.textContent = reason;
  footer.append(actions,info);
  card.style.cssText += ';width:min(498px,100%);max-height:calc(100dvh - 26px);padding:0;gap:0;overflow:hidden;grid-template-rows:minmax(0,1fr) auto';
  card.append(body,footer);
  const closeButton = get('[data-close]');
  card.addEventListener('keydown', event => {
    if (event.key === 'Escape') {event.preventDefault();event.stopPropagation();close();return;}
    if (event.key !== 'Tab') return;
    const items = [...card.querySelectorAll('button:not(:disabled), select:not(:disabled), input:not(:disabled), summary, a[href]')].filter(n => n.getClientRects().length);
    const first = items[0], last = items.at(-1);
    if (event.shiftKey && doc.activeElement === first && last) {event.preventDefault();last.focus();}
    if (!event.shiftKey && doc.activeElement === last && first) {event.preventDefault();first.focus();}
  });
  const overlay = card.parentElement;
  if (overlay) {
    const observer = new MutationObserver(() => {
      if (!overlay.isConnected) {observer.disconnect();if (doc.activeElement === doc.body && previous?.isConnected) previous.focus({preventScroll:true});}
    });
    observer.observe(doc.body,{childList:true});
  }
  queueMicrotask(() => { if (card.isConnected) closeButton?.focus({preventScroll:true}); });
}
