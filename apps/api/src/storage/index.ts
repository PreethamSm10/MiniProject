import { LocalStorageAdapter } from "./local-storage.js";
import type { StorageAdapter } from "./types.js";

let adapter: StorageAdapter | null = null;

export function getStorage(): StorageAdapter {
  if (!adapter) adapter = new LocalStorageAdapter();
  return adapter;
}

export function setStorage(next: StorageAdapter): void {
  adapter = next;
}

export * from "./types.js";
export { LocalStorageAdapter } from "./local-storage.js";