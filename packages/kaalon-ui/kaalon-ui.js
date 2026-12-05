/* @kaalon/ui v0.8.0 — Progressive Browser Helpers */
(function (globalScope) {
  const KaalonUI = {
    version: '0.8.0',
    toast(message, durationMs = 2600) {
      const el = document.createElement('div');
      el.textContent = String(message);
      Object.assign(el.style, {
        position: 'fixed',
        bottom: '16px',
        right: '16px',
        padding: '10px 14px',
        background: '#0b0c10',
        color: '#f3f4f6',
        border: '1px solid #323642',
        borderRadius: '6px',
        fontSize: '13px',
        zIndex: '9999',
      });
      document.body.appendChild(el);
      window.setTimeout(() => el.remove(), durationMs);
    },
    async request(endpoint, options = {}) {
      const res = await fetch(endpoint, {
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
        ...options,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  };
  globalScope.KaalonUI = KaalonUI;
})(typeof window !== 'undefined' ? window : globalThis);
