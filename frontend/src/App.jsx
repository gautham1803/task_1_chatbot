import { useState, useEffect } from "react";
import { useChat } from "./hooks/useChat";
import { useUpload } from "./hooks/useUpload";
import { getModel, switchModel as apiSwitchModel } from "./api/client";
import Sidebar from "./components/Sidebar";
import FileUpload from "./components/FileUpload";
import ProcessingStatus from "./components/ProcessingStatus";
import ChatWindow from "./components/ChatWindow";
import ChatInput from "./components/ChatInput";
import ModelSwitcher from "./components/ModelSwitcher";

function App() {
  const { messages, isLoading, quotaExceeded, sendQuestion, clearMessages } = useChat();
  const { uploadState, documentInfo, error, uploadFile, resetUpload } = useUpload();

  const [activeModel, setActiveModel] = useState("groq");
  const [availableModels, setAvailableModels] = useState([]);
  const [showModelSwitcher, setShowModelSwitcher] = useState(false);
  const [showUpload, setShowUpload] = useState(true);

  // Fetch model info on mount
  useEffect(() => {
    async function fetchModel() {
      try {
        const info = await getModel();
        setActiveModel(info.active_model);
        setAvailableModels(info.available_models);
      } catch (err) {
        console.error("Failed to fetch model info:", err);
      }
    }
    fetchModel();
  }, []);

  // Show model switcher when quota is exceeded
  useEffect(() => {
    if (quotaExceeded) {
      setShowModelSwitcher(true);
    }
  }, [quotaExceeded]);

  // Hide upload when document is ready
  useEffect(() => {
    if (uploadState === "ready") {
      setTimeout(() => setShowUpload(false), 1500);
    }
  }, [uploadState]);

  const handleSwitchModel = async (modelKey) => {
    try {
      const info = await apiSwitchModel(modelKey);
      setActiveModel(info.active_model);
      setAvailableModels(info.available_models);
    } catch (err) {
      console.error("Failed to switch model:", err);
    }
  };

  const handleNewUpload = () => {
    resetUpload();
    setShowUpload(true);
  };

  const isDocReady = uploadState === "ready";

  return (
    <div className="app-container" id="app">
      <Sidebar
        activeModel={activeModel}
        documentInfo={documentInfo}
        uploadState={uploadState}
        onSwitchModel={() => setShowModelSwitcher(true)}
        onNewUpload={handleNewUpload}
        onClearChat={clearMessages}
      />

      <main className="main-content">
        <div className="main-header">
          <h2>
            {isDocReady
              ? `Chat with ${documentInfo?.filename || "your document"}`
              : "Upload a Document"}
          </h2>
          {isDocReady && (
            <span className="status-pill ready">
              <span className="status-dot"></span>
              Ready
            </span>
          )}
        </div>

        {showUpload && (
          <div className="upload-section">
            <FileUpload
              onUpload={uploadFile}
              uploadState={uploadState}
              error={error}
            />
            <ProcessingStatus
              uploadState={uploadState}
              documentInfo={documentInfo}
            />
          </div>
        )}

        <div className="chat-section">
          <ChatWindow messages={messages} isLoading={isLoading} />
          <ChatInput
            onSend={sendQuestion}
            isLoading={isLoading}
            disabled={!isDocReady}
          />
        </div>
      </main>

      {showModelSwitcher && (
        <ModelSwitcher
          currentModel={activeModel}
          availableModels={availableModels}
          onSwitch={handleSwitchModel}
          onClose={() => setShowModelSwitcher(false)}
        />
      )}
    </div>
  );
}

export default App;
