import { DownloadExtensionButton } from "./DownloadExtensionButton";

export function ExtensionInstallGuide() {
  return (
    <section
      id="extension-install"
      className="paper-section alt-cream torn-top"
      aria-labelledby="extension-install-heading"
    >
      <div className="section-inner">
        <div className="section-head">
          <div className="kicker">CHROME DESKTOP · MVP SETUP</div>
          <h1 className="install-guide-title" id="extension-install-heading">
            Install NeuroEase in a few simple steps.
          </h1>
          <p>
            NeuroEase is not in the Chrome Web Store yet. Download the ZIP and load it locally
            in Chrome. You do not need a Chrome Web Store developer account.
          </p>
          <DownloadExtensionButton />
        </div>

        <div className="two-grid install-guide-grid">
          <article className="panel">
            <div className="eyebrow">QUICK START · ABOUT 2 MINUTES</div>
            <h3>Get it running</h3>
            <ol className="install-quick-steps">
              <li>
                <strong>Download</strong> the extension ZIP using the button above.
              </li>
              <li>
                <strong>Extract</strong> the ZIP to a folder you can keep on your computer.
              </li>
              <li>
                <strong>Open</strong> <code>chrome://extensions</code> and switch on{" "}
                <strong>Developer mode</strong>.
              </li>
              <li>
                Choose <strong>Load unpacked</strong> and select the extracted folder containing{" "}
                <code>manifest.json</code>.
              </li>
              <li>
                <strong>Pin NeuroEase</strong> from Chrome&apos;s extensions menu, then open a
                study page to try it.
              </li>
            </ol>
          </article>

          <aside className="panel install-note">
            <div className="eyebrow">ABOUT THIS MVP</div>
            <h3>Developer mode is not a developer account.</h3>
            <p>
              Developer mode is a local Chrome setting for loading an extension from your own
              computer. No Web Store publishing access or payment is needed.
            </p>
            <p>
              If this is a school- or work-managed browser and Developer mode is disabled, ask
              your administrator to allow it. A managed-device policy cannot be bypassed with
              this ZIP.
            </p>
            <p className="install-platform-note">
              This MVP install guide is for desktop Chrome. Keep the extracted folder in place
              while the extension is installed.
            </p>
          </aside>
        </div>

        <details className="panel install-details">
          <summary>Open the detailed, step-by-step walkthrough</summary>
          <div className="install-details-content">
            <ol className="install-detail-steps">
              <li>
                <strong>Download the ZIP.</strong> Select the download button above and save
                <code> neuroease-extension.zip</code> to your computer.
              </li>
              <li>
                <strong>Extract the ZIP.</strong> On Windows, right-click the file and choose{" "}
                <strong>Extract All</strong>. On macOS, double-click it. Keep the extracted
                folder somewhere you will not move or delete it.
              </li>
              <li>
                <strong>Open Chrome&apos;s extension manager.</strong> Enter{" "}
                <code>chrome://extensions</code> in Chrome&apos;s address bar and press Enter.
              </li>
              <li>
                <strong>Turn on Developer mode.</strong> Use the toggle near the top-right of
                the extensions page. This allows Chrome to load the unpacked MVP.
              </li>
              <li>
                <strong>Load NeuroEase.</strong> Select <strong>Load unpacked</strong>, then
                choose the extracted folder that has <code>manifest.json</code> directly inside
                it. Do not select the ZIP file itself.
              </li>
              <li>
                <strong>Pin and use it.</strong> Open Chrome&apos;s puzzle-piece extensions menu
                and pin NeuroEase. Visit a page with text, select a passage, and open the
                NeuroEase extension to try its reading tools.
              </li>
              <li>
                <strong>Update it later.</strong> Download and extract the newer ZIP into the
                same folder, replacing the old files, then select <strong>Reload</strong> on
                the NeuroEase card at <code>chrome://extensions</code>.
              </li>
            </ol>
            <p className="install-warning">
              If your organisation has disabled Developer mode, stop here and contact its IT
              administrator. This MVP can only be installed where local unpacked extensions
              are permitted.
            </p>
          </div>
        </details>
      </div>
    </section>
  );
}
