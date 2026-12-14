import { apply, newCampaign, SimulationError, type Campaign } from "./simulation";

const storeName = "campaigns";

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("vodja-gradbisca-demo", 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function transaction<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore, result: (value: T) => void) => void,
) {
  const database = await openDatabase();
  try {
    return await new Promise<T>((resolve, reject) => {
      const current = database.transaction(storeName, mode);
      let value: T;
      current.oncomplete = () => resolve(value);
      current.onabort = () => reject(current.error ?? new Error("Shranjevanje je bilo prekinjeno."));
      run(current.objectStore(storeName), (result) => { value = result; });
    });
  } finally {
    database.close();
  }
}

export function loadBrowserCampaign(projectId: string) {
  return transaction<Campaign>("readonly", (store, result) => {
    const request = store.get(projectId);
    request.onsuccess = () => result(request.result ?? newCampaign(0, projectId));
  });
}

export function saveBrowserCampaign(projectId: string, action: Parameters<typeof apply>[1]) {
  return transaction<{state: Campaign; error?: string}>("readwrite", (store, result) => {
    const request = store.get(projectId);
    request.onsuccess = () => {
      const previous = request.result ?? newCampaign(0, projectId);
      try {
        const state = apply(previous, action);
        if (state !== previous) store.put(state, projectId);
        result({state});
      } catch (error) {
        if (error instanceof SimulationError) result({state:previous,error:error.message});
        else store.transaction.abort();
      }
    };
  });
}

export function clearBrowserCampaigns() {
  return transaction<void>("readwrite", (store, result) => {
    store.clear();
    result();
  });
}

export async function exportBrowserCampaigns() {
  const campaigns = await transaction<Campaign[]>("readonly", (store, result) => {
    const request = store.getAll();
    request.onsuccess = () => result(request.result);
  });
  const url = URL.createObjectURL(new Blob([JSON.stringify({campaigns})],{type:"application/json"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "G-27-napredek.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
