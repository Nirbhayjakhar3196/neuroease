import { Download } from "lucide-react";

export function DownloadExtensionButton() {
  return (
    <a
      className="btn secondary"
      href="/downloads/neuroease-extension.zip"
      download="neuroease-extension.zip"
    >
      <Download size={16} aria-hidden="true" />
      Download Chrome extension (.zip)
    </a>
  );
}
