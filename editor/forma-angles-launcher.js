const studio = new URL('https://dom-render-nanobanana.onrender.com/forma-photo-studio-r4.html?v=a462e9e');

export function mountAngles({icon, close}) {
  const dialog = document.createElement('dialog');
  dialog.id = 'formaStudioWorkspace';
  dialog.className = 'fa-studio-workspace';
  dialog.dataset.tool = 'angles';
  dialog.setAttribute('aria-labelledby', 'studioWorkspaceTitle');
  dialog.innerHTML = `<header class="fa-studio-work-head">
    <div class="fa-studio-work-brand">${icon}<h1 id="studioWorkspaceTitle">Новый ракурс</h1></div>
    <div class="fa-angles-actions">
      <button type="button" data-angle-source hidden>Кадр проекта</button>
      <button type="button" data-angle-install hidden>На главный экран</button>
      <a data-angle-standalone target="_blank" rel="noopener noreferrer">Открыть отдельно</a>
      <button type="button" data-angle-exit aria-label="Вернуться в студию">×</button>
    </div>
  </header>`;
  const frame = document.createElement('iframe');
  const embedded = new URL(studio);
  embedded.searchParams.set('embedded', '1');
  embedded.searchParams.set('from', 'forma-pages');
  frame.className = 'fa-studio-angle-frame';
  frame.title = 'Новый ракурс · FORMA PHOTO STUDIO';
  frame.allowFullscreen = true;
  frame.src = embedded.href;

  const project = dialog.querySelector('[data-angle-source]');
  const install = dialog.querySelector('[data-angle-install]');
  const signature = document.querySelector('.forma-signature-install');
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  install.hidden = !signature || standalone;
  install.onclick = () => signature?.click();
  dialog.querySelector('[data-angle-standalone]').href = studio.href;
  dialog.querySelector('[data-angle-exit]').onclick = close;
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });

  const controller = new AbortController();
  const snapshot = () => window.FORMA_ART_BRIDGE?.snapshot?.();
  const available = snap => !!(snap?.image && snap.hasSource && !snap.demo);
  document.addEventListener('forma:workspace-close', () => controller.abort(), {once: true, signal: controller.signal});
  window.addEventListener('message', event => {
    if (event.origin !== studio.origin || event.source !== frame.contentWindow || event.data?.type !== 'forma-angles-ready') return;
    project.hidden = !available(snapshot());
  }, {signal: controller.signal});

  project.onclick = async () => {
    const snap = snapshot();
    if (!available(snap)) return;
    project.disabled = true;
    try {
      const address = new URL(snap.image, location.href);
      if (!['data:', 'blob:'].includes(address.protocol) && address.origin !== location.origin) throw Error();
      const response = await fetch(address, {signal: controller.signal});
      if (!response.ok) throw Error();
      const file = await response.blob();
      if (!controller.signal.aborted) frame.contentWindow?.postMessage({
        type: 'forma-angles-project-frame',
        key: [snap.projectId, snap.sourceKey, snap.renderId || 'source'].join(':'),
        name: snap.projectName || 'Проект FORMA',
        file
      }, studio.origin);
    } catch {
      if (!controller.signal.aborted) window.FORMA_ART_BRIDGE?.notify?.('Не удалось открыть кадр проекта. Загрузите фото в «Новом ракурсе».');
    } finally {
      project.disabled = false;
    }
  };

  dialog.append(frame);
  document.body.append(dialog);
  dialog.showModal();
  document.body.classList.add('fa-studio-tool-open');
  return dialog;
}
