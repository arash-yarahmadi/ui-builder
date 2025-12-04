import { useState } from "react";

export default function CssFileInput() {
  const [error, setError] = useState<string | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) {
      setError("No file selected");
      return;
    }
    if (!file.name.endsWith(".css")) {
      setError("Please select a valid .css file");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const cssContent = reader.result as string;
      if (!cssContent) {
        setError("Failed to read CSS file");
        return;
      }
      const existing = document.getElementById("dynamic-css");
      if (existing) existing.remove();
      const style = document.createElement("style");
      style.id = "dynamic-css";
      style.textContent = cssContent;
      document.head.appendChild(style);
      setError(null);
    };
    reader.onerror = () => setError("Error reading CSS file");
    reader.readAsText(file);
  }

  return (
    <div className="css-file-input">
      <input
        className="input"
        type="file"
        accept=".css"
        onChange={handleFileChange}
      />
      {error && <div className="css-error">{error}</div>}
    </div>
  );
}
