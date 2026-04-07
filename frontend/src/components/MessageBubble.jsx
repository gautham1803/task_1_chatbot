import ReactMarkdown from "react-markdown";

export default function MessageBubble({ message }) {
  const isUser = message.role === "user";
  const isSystem = message.role === "system";
  const isAssistant = message.role === "assistant";

  return (
    <div
      className={`message-bubble ${isUser ? "user" : ""} ${isAssistant ? "assistant" : ""} ${isSystem ? "system" : ""} ${message.isWarning ? "warning" : ""} ${message.isError ? "error" : ""}`}
      id={`message-${message.id}`}
    >
      <div className="message-avatar">
        {isUser ? (
          <div className="avatar user-avatar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
        ) : isSystem ? (
          <div className="avatar system-avatar">
            {message.isWarning ? "⚠️" : "❗"}
          </div>
        ) : (
          <div className="avatar bot-avatar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 8V4H8" />
              <rect width="16" height="12" x="4" y="8" rx="2" />
              <path d="m2 14 6-6 6 6 6-6" />
            </svg>
          </div>
        )}
      </div>

      <div className="message-content">
        <div className="message-header">
          <span className="message-sender">
            {isUser ? "You" : isSystem ? "System" : "Assistant"}
          </span>
          {message.modelUsed && (
            <span className={`message-model-tag ${message.modelUsed}`}>
              {message.modelUsed === "gemini" ? "Gemini" : "Groq"}
            </span>
          )}
          <span className="message-time">{message.timestamp}</span>
        </div>

        <div className="message-text">
          {isAssistant ? (
            <ReactMarkdown>{message.content}</ReactMarkdown>
          ) : (
            <p>{message.content}</p>
          )}
        </div>

        {message.sources && message.sources.length > 0 && (
          <div className="message-sources">
            <span className="sources-label">📄 Sources:</span>
            <div className="sources-list">
              {message.sources.map((source, index) => (
                <span key={index} className="source-chip">
                  Page {source.page}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
