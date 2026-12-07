const blobIds = new WeakMap();
let connection;
function database() {
  connection ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('forma-photo-studio-r4', 2);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('projects')) db.createObjectStore('projects', {keyPath: 'id'});
      if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings');
      db.createObjectStore('files');
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => { db.close(); connection = undefined; };
      resolve(db);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new DOMException('Закройте старую вкладку FORMA PHOTO STUDIO и обновите страницу.', 'InvalidStateError'));
  }).catch(error => { connection = undefined; throw error; });
  return connection;
}
function runTransaction(db, stores, mode, create) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, mode);
    const result = create(tx);
    let cause;
    tx.onerror = event => { cause = event.target.error || cause; };
    tx.oncomplete = () => {
      try { resolve(result()); } catch (error) { reject(error); }
    };
    tx.onabort = () => reject(cause || tx.error || Error('Запись проекта прервана.'));
  });
}
function mapFiles(value, transform) {
  const file = transform(value);
  if (file !== value) return file;
  if (Array.isArray(value)) return value.map(item => mapFiles(item, transform));
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, mapFiles(item, transform)]));
  }
  return value;
}
function pack(project) {
  const files = new Map();
  const payload = mapFiles(project, value => {
    if (!(value instanceof Blob)) return value;
    let id = blobIds.get(value);
    if (!id) { id = crypto.randomUUID(); blobIds.set(value, id); }
    files.set(id, value);
    return {$formaBlob: id};
  });
  return {files, record: {id: project.id, schema: 2, payload, ids: [...files.keys()]}};
}
function unpack(project, blobs) {
  if (project.schema !== 2) return project;
  return mapFiles(project.payload, value => {
    if (!value?.$formaBlob) return value;
    const blob = blobs.get(value.$formaBlob);
    if (!(blob instanceof Blob)) throw Error('В проекте отсутствует сохранённый файл.');
    blobIds.set(blob, value.$formaBlob);
    return blob;
  });
}
export async function listProjects() {
  const db = await database();
  return runTransaction(db, ['projects', 'files'], 'readonly', tx => {
    const projects = tx.objectStore('projects').getAll(), files = tx.objectStore('files');
    const keys = files.getAllKeys(), values = files.getAll();
    return () => {
      const mapped = new Map(keys.result.map(([, id], i) => [id, values.result[i]]));
      return projects.result.map(project => unpack(project, mapped));
    };
  });
}
export async function writeProject(project) {
  const {files, record} = pack(project);
  const db = await database();
  return runTransaction(db, ['projects', 'files'], 'readwrite', tx => {
    const projects = tx.objectStore('projects'), store = tx.objectStore('files');
    const previous = projects.get(record.id);
    previous.onsuccess = () => {
      const before = new Set(previous.result?.ids || []);
      for (const [id, blob] of files) if (!before.has(id)) store.put(blob, [record.id, id]);
      for (const id of before) if (!files.has(id)) store.delete([record.id, id]);
      projects.put(record);
    };
    return () => undefined;
  });
}
async function setting(mode, run) {
  const db = await database();
  return runTransaction(db, 'settings', mode, tx => {
    const request = run(tx.objectStore('settings'));
    return () => request.result;
  });
}
export const activeProject = () => setting('readonly', store => store.get('active'));
export const setActiveProject = id => setting('readwrite', store => store.put(id, 'active'));

export function storageMessage(error) {
  if (error?.name === 'QuotaExceededError') return 'Достигнут лимит хранилища. Откройте «Память», чтобы освободить место.';
  if (error?.name === 'InvalidStateError' || error?.name === 'SecurityError') return error.message || 'Хранилище в этой вкладке недоступно.';
  return 'Браузер не сохранил проект. Повторите сохранение через «Память».';
}
