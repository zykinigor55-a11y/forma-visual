let connection;
function database() {
  connection ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('forma-photo-studio-r4', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('projects', {keyPath: 'id'});
      request.result.createObjectStore('settings');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return connection;
}
async function transaction(store, mode, run) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const request = run(tx.objectStore(store));
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error || Error('Запись в IndexedDB прервана.'));
  });
}
export const listProjects = () => transaction('projects', 'readonly', store => store.getAll());
export const writeProject = item => transaction('projects', 'readwrite', store => store.put(item));
export const activeProject = () => transaction('settings', 'readonly', store => store.get('active'));
export const setActiveProject = id => transaction('settings', 'readwrite', store => store.put(id, 'active'));
