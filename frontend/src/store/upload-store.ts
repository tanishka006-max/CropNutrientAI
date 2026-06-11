import { create } from "zustand";
import type { UploadFile } from "@/types/upload.types";

interface UploadStore {
  files: UploadFile[];
  currentUpload: UploadFile | null;
  isUploading: boolean;
  offlineQueue: UploadFile[];
  setCurrentUpload: (file: UploadFile | null) => void;
  updateFile: (id: string, partial: Partial<UploadFile>) => void;
  addFile: (file: UploadFile) => void;
  removeFile: (id: string) => void;
  setUploading: (uploading: boolean) => void;
  addToOfflineQueue: (file: UploadFile) => void;
  processOfflineQueue: () => UploadFile[];
  clearFiles: () => void;
}

export const useUploadStore = create<UploadStore>((set, get) => ({
  files: [],
  currentUpload: null,
  isUploading: false,
  offlineQueue: [],

  setCurrentUpload: (currentUpload) => set({ currentUpload }),

  updateFile: (id, partial) =>
    set((state) => ({
      files: state.files.map((f) => (f.id === id ? { ...f, ...partial } : f)),
      currentUpload:
        state.currentUpload?.id === id
          ? { ...state.currentUpload, ...partial }
          : state.currentUpload,
    })),

  addFile: (file) => set((state) => ({ files: [...state.files, file] })),

  removeFile: (id) =>
    set((state) => ({
      files: state.files.filter((f) => f.id !== id),
      currentUpload: state.currentUpload?.id === id ? null : state.currentUpload,
    })),

  setUploading: (isUploading) => set({ isUploading }),

  addToOfflineQueue: (file) =>
    set((state) => ({ offlineQueue: [...state.offlineQueue, file] })),

  processOfflineQueue: () => {
    const queue = get().offlineQueue;
    set({ offlineQueue: [] });
    return queue;
  },

  clearFiles: () => set({ files: [], currentUpload: null }),
}));
