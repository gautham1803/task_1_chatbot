import { useRef, useState } from "react";

export default function FileUpload({ onUpload, uploadState, error }) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type === "application/pdf") {
      setSelectedFile(file);
      onUpload(file);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      onUpload(file);
    }
  };

  const isProcessing =
    uploadState === "uploading" || uploadState === "processing";

  return (
    <div
      className={`file-upload ${isDragging ? "dragging" : ""} ${isProcessing ? "processing" : ""}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !isProcessing && fileInputRef.current?.click()}
      id="file-upload-zone"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf"
        onChange={handleFileSelect}
        style={{ display: "none" }}
        id="file-input"
      />

      {isProcessing ? (
        <div className="upload-processing">
          <div className="processing-spinner"></div>
          <p className="upload-status-text">
            {uploadState === "uploading"
              ? "Uploading document..."
              : "Processing — chunking & creating embeddings..."}
          </p>
          <p className="upload-sub-text">This may take a moment for large documents</p>
        </div>
      ) : (
        <div className="upload-idle">
          <div className="upload-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <p className="upload-text">
            Drag & drop your PDF here
          </p>
          <p className="upload-sub-text">or click to browse</p>
          <span className="upload-badge">PDF • Max 50MB</span>
        </div>
      )}

      {error && (
        <div className="upload-error">
          <span>⚠️ {error}</span>
        </div>
      )}
    </div>
  );
}
