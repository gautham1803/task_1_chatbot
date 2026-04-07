export default function ProcessingStatus({ uploadState, documentInfo }) {
  const steps = [
    { key: "uploading", label: "Uploading", icon: "📤" },
    { key: "processing", label: "Chunking & Embedding", icon: "⚙️" },
    { key: "ready", label: "Ready", icon: "✅" },
  ];

  const getCurrentStep = () => {
    if (uploadState === "uploading") return 0;
    if (uploadState === "processing") return 1;
    if (uploadState === "ready") return 2;
    return -1;
  };

  const currentStep = getCurrentStep();

  if (uploadState === "idle" || uploadState === "error") return null;

  return (
    <div className="processing-status" id="processing-status">
      <div className="status-steps">
        {steps.map((step, index) => (
          <div
            key={step.key}
            className={`status-step ${index < currentStep ? "completed" : ""} ${index === currentStep ? "active" : ""}`}
          >
            <div className="step-icon">
              {index < currentStep ? "✅" : step.icon}
            </div>
            <span className="step-label">{step.label}</span>
            {index < steps.length - 1 && (
              <div className={`step-connector ${index < currentStep ? "completed" : ""}`} />
            )}
          </div>
        ))}
      </div>

      {documentInfo && uploadState === "ready" && (
        <div className="document-stats">
          <div className="stat">
            <span className="stat-value">{documentInfo.pages}</span>
            <span className="stat-label">Pages</span>
          </div>
          <div className="stat">
            <span className="stat-value">{documentInfo.chunks}</span>
            <span className="stat-label">Chunks</span>
          </div>
        </div>
      )}
    </div>
  );
}
