import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { config } from "../config.js";
import type { StorageAdapter, StoredFile } from "./types.js";

const EXT_BY_TYPE: Record<string, string> = {
  "application/pdf": ".pdf",
  "application/zip": ".zip",
  "application/x-zip-compressed": ".zip",
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "text/plain": ".txt",
};

export class LocalStorageAdapter implements StorageAdapter {
  constructor(private readonly baseDir = config.uploadDir) {}

  async save(input: {
    buffer: Buffer;
    contentType: string;
    originalName: string;
  }): Promise<StoredFile> {
    await mkdir(this.baseDir, { recursive: true });
    const ext =
      EXT_BY_TYPE[input.contentType] ??
      path.extname(input.originalName).toLowerCase() ??
      "";
    const key = `${randomUUID()}${ext}`;
    const full = path.join(this.baseDir, key);
    await writeFile(full, input.buffer);
    return {
      key,
      url: `/uploads/${key}`,
      contentType: input.contentType,
      size: input.buffer.length,
    };
  }
}