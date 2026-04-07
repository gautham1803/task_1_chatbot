export default function ModelBadge({ model }) {
  const name = model === "gemini" ? "Gemini" : "Groq";

  return (
    <span className={`model-badge ${model}`} id="model-badge">
      <span className="model-badge-dot"></span>
      {name}
    </span>
  );
}
