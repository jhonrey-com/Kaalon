/* Kaalon Visual Logic: Generated DOM, State & List Handlers */
document.addEventListener('DOMContentLoaded', () => {
  const state = Object.create(null);
  const lists = Object.create(null);
  const fns = Object.create(null);
  // [Group: General | Show Web Edition Details]
  document.querySelector("[data-kaalon-id=\"kaalon-tab-web\"]")?.addEventListener('click', () => {
    // Update visible text on the target element
    const el = document.querySelector("[data-kaalon-id=\"kaalon-edition-summary\"]");
    if (el) el.textContent = "Web Edition runs directly in desktop browsers (ideal for GitHub Pages hosting). Drag sections and elements, create vector logos, inspect clean code with Code Guides, and export .zip, standalone .html, or encrypted .kaalon archives.";
    // Apply an inline CSS property value
    document.querySelector("[data-kaalon-id=\"kaalon-tab-web\"]")?.style.setProperty("border-color", "#3b82f6");
    // Apply an inline CSS property value
    document.querySelector("[data-kaalon-id=\"kaalon-tab-desk\"]")?.style.setProperty("border-color", "#323642");
  });
  // [Group: General | Show Desktop Edition Details]
  document.querySelector("[data-kaalon-id=\"kaalon-tab-desk\"]")?.addEventListener('click', () => {
    // Update visible text on the target element
    const el = document.querySelector("[data-kaalon-id=\"kaalon-edition-summary\"]");
    if (el) el.textContent = "Desktop App runs natively on Windows, macOS, and Linux with a custom integrated titlebar, direct local folder read/write, full Visual Logic Blocks compilation, and a built-in HTTP server for localhost or custom-domain self-hosting.";
    // Apply an inline CSS property value
    document.querySelector("[data-kaalon-id=\"kaalon-tab-desk\"]")?.style.setProperty("border-color", "#3b82f6");
    // Apply an inline CSS property value
    document.querySelector("[data-kaalon-id=\"kaalon-tab-web\"]")?.style.setProperty("border-color", "#323642");
  });
});
