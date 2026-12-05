export type StoredFile = {
  key: string;
  url: string;
  contentType: string;
  size: number;
};

export interface StorageAdapter {
  save(input: {
    buffer: Buffer;
    contentType: string;
    originalName: string;
  }): Promise<StoredFile>;
}