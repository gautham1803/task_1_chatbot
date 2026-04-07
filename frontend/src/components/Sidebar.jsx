import ModelBadge from "./ModelBadge";

export default function Sidebar({
  activeModel,
  documentInfo,
  uploadState,
  onSwitchModel,
  onNewUpload,
  onClearChat,
}) {
  return (
    <aside className="sidebar" id="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <div className="logo-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
              <polyline points="14 2 14 8 20 8" />
              <path d="M8 13h2" />
              <path d="M8 17h2" />
              <path d="M14 13h2" />
              <path d="M14 17h2" />
            </svg>
          </div>
          <div>
            <h1 className="logo-title">DocChat AI</h1>
            <p className="logo-sub">RAG Document Assistant</p>
          </div>
        </div>
      </div>

      <div className="sidebar-section">
        <h4 className="section-title">Active Model</h4>
        <div className="model-display">
          <ModelBadge model={activeModel} />
          <button
            className="btn-switch"
            onClick={onSwitchModel}
            id="open-model-switcher"
          >
            Switch
          </button>
        </div>
      </div>

      {documentInfo && (
        <div className="sidebar-section">
          <h4 className="section-title">Document</h4>
          <div className="doc-info">
            <div className="doc-icon">📄</div>
            <div className="doc-details">
              <span className="doc-name" title={documentInfo.filename}>
                {documentInfo.filename}
              </span>
              <span className="doc-meta">
                {documentInfo.pages} pages • {documentInfo.chunks} chunks
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="sidebar-actions">
        <button
          className="btn-outline"
          onClick={onNewUpload}
          id="new-upload-btn"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          New Document
        </button>
        <button
          className="btn-outline danger"
          onClick={onClearChat}
          id="clear-chat-btn"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
          Clear Chat
        </button>
      </div>

      <div className="sidebar-footer">
        <p>Powered by LangChain + FAISS</p>
      </div>
    </aside>
  );
}
