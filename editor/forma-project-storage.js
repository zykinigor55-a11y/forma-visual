const PROJECT = 'forma-landscape-masterplan-v1-';
const EXTRA = 'forma-landscape-3d-extra-v1-';
const UNDERLAY = 'forma-landscape-3d-underlay-v1-';
const SOLAR = 'forma-landscape-3d-sun-v1-';
const ATMOSPHERE = 'forma-landscape-3d-atmosphere-v1-';
const TRASH = 'forma-project-trash-v2';
const VIEW = ':saved-view-r36';
const BACKUP = ':backup-before-import-r6';
const isUserProject = id => /^project-[a-z0-9-]+$/i.test(id);
let connection;

function openDatabase() {
 if (!connection) connection = new Promise((resolve, reject) => {
  const request = indexedDB.open('FORMA_PROJECT_RECORDS_V1', 1);
  request.onupgradeneeded = () => {
   request.result.createObjectStore('records');
   request.result.createObjectStore('trash');
  };
  request.onsuccess = () => {
   const db = request.result;
   db.onversionchange = () => { db.close(); connection = null; };
   resolve(db);
  };
  request.onerror = () => reject(request.error);
  request.onblocked = () => reject(Error('Хранилище проектов занято другой вкладкой'));
 }).catch(error => { connection = null; throw error; });
 return connection;
}

async function transaction(storeName, mode, operation) {
 const db = await openDatabase();
 return new Promise((resolve, reject) => {
  const tx = db.transaction(storeName, mode);
  const result = operation(tx.objectStore(storeName));
  tx.oncomplete = () => resolve(result?.result);
  tx.onabort = tx.onerror = () => reject(tx.error || Error('Ошибка IndexedDB проекта'));
 });
}

function readRecord(key) {
 return transaction('records', 'readonly', store => store.get(key));
}

function writeRecords(entries) {
 return transaction('records', 'readwrite', store => {
  for (const [key, value] of entries) {
   if (value === null) store.delete(key);
   else store.put(value, key);
  }
 });
}

async function migrateRecord(key) {
 const legacy = localStorage.getItem(key);
 if (legacy === null) return readRecord(key);
 let stored;
 await transaction('records', 'readwrite', store => {
  const read = store.get(key);
  read.onsuccess = () => {
   stored = read.result;
   if (stored === undefined) { store.add(legacy, key); stored = legacy; }
  };
 });
 // Remove only the exact value confirmed to exist in IndexedDB.
 if (stored === legacy && localStorage.getItem(key) === legacy) localStorage.removeItem(key);
 return stored;
}

function projectKeys(id) {
 const key = PROJECT + id;
 const keys = [UNDERLAY + id, key + VIEW, key + BACKUP];
 keys.push(key, EXTRA + id, SOLAR + id, ATMOSPHERE + id);
 return keys;
}

// Existing synchronous editor reads use the initialized cache. Durable actions await flush().
export async function prepareProjectStorage(id, onError) {
 const keys = new Set(projectKeys(id));
 const alwaysDurable = new Set(projectKeys(id).slice(0, isUserProject(id) ? keys.size : 3));
 const cache = new Map();
 const dirty = new Map();
 let active;
 try {
  await Promise.all([...keys].map(async key => {
   const value = await (alwaysDurable.has(key) ? migrateRecord(key) : readRecord(key));
   if (value !== undefined) cache.set(key, value);
  }));
 } catch (error) {
  if (isUserProject(id) && localStorage.getItem(PROJECT + id) === null && !cache.has(PROJECT + id)) throw error;
  alwaysDurable.clear();
  console.warn('Project storage fallback', error);
 }
 function flush() {
  if (!active && dirty.size) {
   const batch = [...dirty];
   dirty.clear();
   active = writeRecords(batch).catch(error => {
    for (const [key, value] of batch) if (!dirty.has(key)) dirty.set(key, value);
    throw error;
   }).finally(() => { active = null; });
  }
  return active ? active.then(() => flush()) : Promise.resolve();
 }
 function stage(key, value) {
  cache.set(key, value);
  dirty.set(key, value);
  queueMicrotask(() => { if (!active && dirty.size) flush().catch(onError); });
 }
 return {
  getItem(key) { return cache.has(key) ? cache.get(key) : localStorage.getItem(key); },
  setItem(key, value) {
   if (alwaysDurable.has(key) || cache.has(key)) { stage(key, value); return; }
   try { localStorage.setItem(key, value); }
   catch (error) {
    if (!keys.has(key) || error.name !== 'QuotaExceededError') throw error;
    stage(key, value);
   }
  },
  async removeItem(key) {
   // An archived legacy value must not be displayed after deleting the database record.
   await flush();
   if (keys.has(key)) await writeRecords([[key, null]]);
   cache.delete(key);
   localStorage.removeItem(key);
  },
  flush
 };
}

export async function readProjectRecord(id) {
 const key = PROJECT + id;
 return (await readRecord(key)) ?? localStorage.getItem(key);
}

export async function writeProjectRecord(id, project) {
 const key = PROJECT + id, value = JSON.stringify(project);
 if (!isUserProject(id) && await readRecord(key) === undefined) {
  try { localStorage.setItem(key, value); return; }
  catch (error) { if (error.name !== 'QuotaExceededError') throw error; }
 }
 await migrateRecord(key);
 await writeRecords([[key, value]]);
}

export async function databaseProjectIds() {
 const range = IDBKeyRange.bound(PROJECT, PROJECT + '\uffff');
 const keys = await transaction('records', 'readonly', store => store.getAllKeys(range));
 return keys.map(key => key.slice(PROJECT.length));
}

async function trashState() {
 let legacy;
 try { legacy = JSON.parse(localStorage.getItem(TRASH) || '{}'); } catch { legacy = {}; }
 const state = new Map(Object.entries(legacy || {}).filter(([, value]) => value));
 await transaction('trash', 'readonly', store => {
  const cursor = store.openCursor();
  cursor.onsuccess = () => {
   const item = cursor.result;
   if (!item) return;
   if (item.value) state.set(item.key, item.value);
   else state.delete(item.key);
   item.continue();
  };
 });
 return state;
}

export async function readProjectTrash() {
 try { return await trashState(); }
 catch {
  try { return new Map(Object.entries(JSON.parse(localStorage.getItem(TRASH) || '{}'))); }
  catch { return new Map(); }
 }
}

export function setProjectTrash(id, value) {
 // A null entry also masks an older localStorage trash marker.
 return transaction('trash', 'readwrite', store => store.put(value, id));
}

export async function storedProjectPackageRecords(id) {
 const results = await Promise.all(projectKeys(id).filter(key => !key.endsWith(BACKUP)).map(async key => [key, await readRecord(key)]));
 return Object.fromEntries(results.filter(([, value]) => typeof value === 'string'));
}

export function projectPackageRecordKeys(id, existing) {
 const keys = projectKeys(id);
 return keys.filter((key, i) => !key.endsWith(BACKUP) && (isUserProject(id) || i < 3 || key in existing));
}

export function replaceProjectPackageRecords(keys, records) {
 return writeRecords([...keys].map(key => [key, records[key] ?? null]));
}
