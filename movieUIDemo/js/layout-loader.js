// js/layout-loader.js
// Tải header/footer từ "pages/" sao cho chạy đúng cả VSCode và IntelliJ.

(function () {
  // Xác định "gốc dự án" (project root) theo môi trường chạy.
  function getProjectRoot() {
    const { origin, pathname, port } = window.location;
    const parts = pathname.split('/').filter(Boolean);
    if (port === '63342' && parts.length > 0) {
      return `${origin}/${parts[0]}/`;
    }
    return `${origin}/`;
  }

  const ROOT = getProjectRoot();
  function rewriteRelativeUrls(html, base) {
    return html.replace(
      /(href|src)=["'](?!https?:|mailto:|tel:|#|\/)([^"']+)["']/g,
      (_, attr, rel) => `${attr}="${new URL(rel, base).href}"`
    );
  }

  function executeScriptsFrom(htmlString, container, base) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, 'text/html');

    doc.querySelectorAll('a,img,link,script').forEach(el => {
      const attr = el.tagName === 'A' ? 'href' :
                   el.tagName === 'LINK' ? 'href' :
                   el.tagName === 'SCRIPT' ? 'src' : 'src';
      if (!attr) return;
      const val = el.getAttribute(attr);
      if (!val) return;
      if (/^(https?:|mailto:|tel:|#|\/)/i.test(val)) return;
      el.setAttribute(attr, new URL(val, base).href);
    });

    const scripts = Array.from(doc.querySelectorAll('script'));
    scripts.forEach(s => s.parentNode && s.parentNode.removeChild(s));
    container.innerHTML = doc.body.innerHTML;
    scripts.forEach(old => {
      const s = document.createElement('script');
      if (old.src) s.src = old.src.startsWith('http')
        ? old.src
        : new URL(old.getAttribute('src'), base).href;
      if (old.type) s.type = old.type;
      if (old.defer) s.defer = true;
      if (old.async) s.async = true;
      if (!old.src) s.textContent = old.textContent || '';
      container.appendChild(s);
    });
  }

  async function injectFragment(el, relativePathFromRoot) {
    try {
      const url = new URL(relativePathFromRoot, ROOT).href;
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      const raw = await res.text();
      const normalized = rewriteRelativeUrls(raw, ROOT);
      executeScriptsFrom(normalized, el, ROOT);
    } catch (err) {
      console.error(`[layout-loader] Failed to load ${relativePathFromRoot}:`, err);
      el.innerHTML = '';
    }
  }

  window.loadLayout = function () {
    const headerPH = document.getElementById('headerPlaceholder');
    const footerPH = document.getElementById('footerPlaceholder');

    if (headerPH) injectFragment(headerPH, 'pages/header.html');
    if (footerPH) injectFragment(footerPH, 'pages/footer.html');
  };
})();
