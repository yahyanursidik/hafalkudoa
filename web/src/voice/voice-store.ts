/**
 * Recordings of the companion's own voice.
 *
 * They live in this browser's own database and nowhere else: there is no
 * upload, no account, and no code here that could send them anywhere.
 */
export type Recording = {
  readonly duaId: string;
  readonly audio: ArrayBuffer;
  readonly mimeType: string;
  /** Seconds at which each part of the doa begins. */
  readonly marks: readonly number[];
  readonly duration: number;
  /** Calendar day, for "direkam 3 Januari". */
  readonly recordedOn: string;
};

const databaseName = "hafalku-suara";
const storeName = "rekaman";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("Perangkat ini tidak bisa menyimpan rekaman."));
      return;
    }
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName, { keyPath: "duaId" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Rekaman tidak bisa dibuka."));
    request.onblocked = () => reject(new Error("Rekaman sedang dipakai di jendela lain."));
  });
}

async function withStore<Result>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<Result>,
): Promise<Result> {
  const database = await openDatabase();
  try {
    return await new Promise<Result>((resolve, reject) => {
      const transaction = database.transaction(storeName, mode);
      const request = run(transaction.objectStore(storeName));
      // Waiting for the transaction, not the request, means "saved" is really saved.
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error ?? new Error("Rekaman tidak tersimpan."));
      transaction.onerror = () => reject(transaction.error ?? new Error("Rekaman tidak tersimpan."));
    });
  } finally {
    database.close();
  }
}

/** Lets every open screen know that a recording came or went. */
const changes = new EventTarget();

export function onRecordingsChange(listener: () => void): () => void {
  changes.addEventListener("change", listener);
  return () => changes.removeEventListener("change", listener);
}

const announce = (): void => void changes.dispatchEvent(new Event("change"));

export async function loadRecording(duaId: string): Promise<Recording | undefined> {
  return withStore<Recording | undefined>("readonly", (store) => store.get(duaId) as IDBRequest<Recording | undefined>);
}

/** Without the audio, so a list of 225 doa stays light. */
export async function listRecordedDua(): Promise<ReadonlySet<string>> {
  const keys = await withStore("readonly", (store) => store.getAllKeys());
  return new Set(keys.map(String));
}

export async function saveRecording(recording: Recording): Promise<void> {
  await withStore("readwrite", (store) => store.put(recording));
  announce();
  // Asks the browser not to clear a family's recordings when space runs low.
  void navigator.storage?.persist?.().catch(() => undefined);
}

export async function deleteRecording(duaId: string): Promise<void> {
  await withStore("readwrite", (store) => store.delete(duaId));
  announce();
}

export async function clearRecordings(): Promise<void> {
  await withStore("readwrite", (store) => store.clear());
  announce();
}
