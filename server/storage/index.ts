import { StorageAdapter } from "./adapter";
import { BlobsStorageAdapter } from "./blobsAdapter";
import { FileStorageAdapter } from "./fileAdapter";

let instance: StorageAdapter;

function defaultAdapter(): StorageAdapter {
  const driver = process.env.STORAGE_DRIVER;
  if (driver === "blobs") return new BlobsStorageAdapter();
  if (driver === "file") return new FileStorageAdapter();
  // Auto-detect: inside AWS Lambda (Netlify Functions) → blobs;
  // otherwise local dev / tests → file-backed adapter.
  if (process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY) {
    return new BlobsStorageAdapter();
  }
  return new FileStorageAdapter();
}

export function getStorage(): StorageAdapter {
  if (!instance) {
    instance = defaultAdapter();
  }
  return instance;
}

export function setStorage(custom: StorageAdapter): void {
  instance = custom;
}
