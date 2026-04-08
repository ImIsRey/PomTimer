
const DB_NAME = 'PomodoriHabitDB';
const DB_VERSION = 1;
const PDF_STORE_NAME = 'pdfs';

let db: IDBDatabase;

export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (db) {
      return resolve(db);
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error("IndexedDB error:", request.error);
      reject("IndexedDB error");
    };

    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(PDF_STORE_NAME)) {
        // The object store will hold objects like { id: 1, file: File }
        db.createObjectStore(PDF_STORE_NAME, { keyPath: 'id', autoIncrement: true });
      }
    };
  });
};

export const addPdf = (file: File): Promise<number> => {
  return new Promise((resolve, reject) => {
    initDB().then(db => {
      const transaction = db.transaction(PDF_STORE_NAME, 'readwrite');
      const store = transaction.objectStore(PDF_STORE_NAME);
      // We store an object containing the file, IndexedDB can handle File objects directly.
      const request = store.add({ file: file });

      request.onsuccess = () => {
        resolve(request.result as number);
      };

      request.onerror = () => {
        console.error("Error adding PDF to IndexedDB:", request.error);
        reject("Error adding PDF");
      };
    });
  });
};

export const getPdf = (id: number): Promise<File> => {
  return new Promise((resolve, reject) => {
    initDB().then(db => {
      const transaction = db.transaction(PDF_STORE_NAME, 'readonly');
      const store = transaction.objectStore(PDF_STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => {
        if (request.result) {
          resolve(request.result.file);
        } else {
          reject("PDF not found in IndexedDB");
        }
      };

      request.onerror = () => {
        console.error("Error getting PDF from IndexedDB:", request.error);
        reject("Error getting PDF");
      };
    });
  });
};

export const deletePdf = (id: number): Promise<void> => {
  return new Promise((resolve, reject) => {
    initDB().then(db => {
      const transaction = db.transaction(PDF_STORE_NAME, 'readwrite');
      const store = transaction.objectStore(PDF_STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        console.error("Error deleting PDF from IndexedDB:", request.error);
        reject("Error deleting PDF");
      };
    });
  });
};
