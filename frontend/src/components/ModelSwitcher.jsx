import { useState } from "react";

export default function ModelSwitcher({ currentModel, availableModels, onSwitch, onClose }) {
  const [switching, setSwitching] = useState(false);

  const handleSwitch = async (modelKey) => {
    if (modelKey === currentModel) return;
    setSwitching(true);
    await onSwitch(modelKey);
    setSwitching(false);
    onClose();
  };

  return (
    <div className="model-switcher-overlay" onClick={onClose} id="model-switcher">
      <div className="model-switcher-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Switch LLM Model</h3>
          <button className="modal-close" onClick={onClose} id="close-model-switcher">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="model-list">
          {availableModels.map((model) => (
            <div
              key={model.key}
              className={`model-card ${model.key === currentModel ? "active" : ""} ${switching ? "disabled" : ""}`}
              onClick={() => !switching && handleSwitch(model.key)}
              id={`model-card-${model.key}`}
            >
              <div className="model-card-header">
                <span className={`model-indicator ${model.key}`}></span>
                <span className="model-name">{model.name}</span>
                {model.key === currentModel && (
                  <span className="active-label">Active</span>
                )}
              </div>
              <p className="model-description">{model.description}</p>
              <span className="model-id">{model.model_name}</span>
            </div>
          ))}
        </div>

        {switching && (
          <div className="switching-status">
            <div className="processing-spinner small"></div>
            <span>Switching model...</span>
          </div>
        )}
      </div>
    </div>
  );
}
