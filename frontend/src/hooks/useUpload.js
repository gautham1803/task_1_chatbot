import { useState, useCallback } from "react";
import { uploadDocument as apiUpload } from "../api/client";

export function useUpload() {
  const [uploadState, setUploadState] = useState("idle"); // idle | uploading | processing | ready | error
  const [documentInfo, setDocumentInfo] = useState(null);
  const [error, setError] = useState(null);

  const uploadFile = useCallback(async (file) => {
    if (!file) return;

    setUploadState("uploading");
    setError(null);

    try {
      setUploadState("processing");
      const response = await apiUpload(file);

      setDocumentInfo({
        filename: response.filename,
        pages: response.pages,
        chunks: response.chunks,
        status: response.status,
      });
      setUploadState("ready");
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail || err.message || "Upload failed";
      setError(errorMsg);
      setUploadState("error");
    }
  }, []);

  const resetUpload = useCallback(() => {
    setUploadState("idle");
    setDocumentInfo(null);
    setError(null);
  }, []);

  return {
    uploadState,
    documentInfo,
    error,
    uploadFile,
    resetUpload,
  };
}
