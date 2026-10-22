import { StorageAdapter } from "./adapter";
import { FileStorageAdapter } from "./fileAdapter";

let instance: StorageAdapter;

export function getStorage(): StorageAdapter {
  if (!instance) {
    instance = new FileStorageAdapter();
  }
  return instance;
}

export function setStorage(custom: StorageAdapter): void {
  instance = custom;
}
