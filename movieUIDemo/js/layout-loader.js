// js/layout-loader.js
// Tải header/footer từ "pages/" sao cho chạy đúng cả VSCode và IntelliJ.

(function () {
  // Xác định "gốc dự án" (project root) theo môi trường chạy.
  function getProjectRoot() {
    const { origin, pathname, port } = window.location;
    const parts = pathname.split('/').filter(Boolean);

    // IntelliJ built-in server thường là http://localhost:63342/<project-name>/...
    if (port === '63342' && parts.length > 0) {
      return `${origin}/${parts[0]}/`; // => http://localhost:63342/<project-name>/
    }
    // Live Server / http-server: gốc là /
    return `${origin}/`;               // => http://127.0.0.1:5500/
  }

  const ROOT = getProjectRoot();

  // Chuẩn hoá các đường dẫn tương đối bên trong snippet (href/src không bắt đầu bằng http(s), /, #, mailto, tel)
  function rewriteRelativeUrls(html, base) {
    return html.replace(
      /(href|src)=["'](?!https?:|mailto:|tel:|#|\/)([^"']+)["']/g,
      (_, attr, rel) => `${attr}="${new URL(rel, base).href}"`
    );
  }

  // Thêm <script> bên trong snippet sao cho được thực thi (innerHTML mặc định không chạy script).
  function executeScriptsFrom(htmlString, container, base) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, 'text/html');

    // Viết lại URL tương đối cho a/img/link/script trong snippet
    doc.querySelectorAll('a,img,link,script').forEach(el => {
      const attr = el.tagName === 'A' ? 'href' :
                   el.tagName === 'LINK' ? 'href' :
                   el.tagName === 'SCRIPT' ? 'src' : 'src';
      if (!attr) return;
      const val = el.getAttribute(attr);
      if (!val) return;
      // Bỏ qua http(s), mailto, tel, #, và / (đã là tuyệt đối theo origin)
      if (/^(https?:|mailto:|tel:|#|\/)/i.test(val)) return;
      el.setAttribute(attr, new URL(val, base).href);
    });

    // Lấy các script và xoá khỏi fragment trước khi gắn vào DOM
    const scripts = Array.from(doc.querySelectorAll('script'));
    scripts.forEach(s => s.parentNode && s.parentNode.removeChild(s));

    // Gắn phần còn lại (HTML + link/img/…) vào container
    container.innerHTML = doc.body.innerHTML;

    // Tái chèn script để trình duyệt thực thi
    scripts.forEach(old => {
      const s = document.createElement('script');
      // Giữ lại các thuộc tính phổ biến
      if (old.src) s.src = old.src.startsWith('http')
        ? old.src
        : new URL(old.getAttribute('src'), base).href;
      if (old.type) s.type = old.type;
      if (old.defer) s.defer = true;
      if (old.async) s.async = true;
      if (!old.src) s.textContent = old.textContent || '';
      // Chèn vào cùng container (hoặc document.head nếu bạn muốn)
      container.appendChild(s);
    });
  }

  async function injectFragment(el, relativePathFromRoot) {
    try {
      const url = new URL(relativePathFromRoot, ROOT).href;
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);

      // Đảm bảo các URL tương đối bên trong snippet trỏ đúng về project root
      const raw = await res.text();
      const normalized = rewriteRelativeUrls(raw, ROOT);
      executeScriptsFrom(normalized, el, ROOT);
    } catch (err) {
      console.error(`[layout-loader] Failed to load ${relativePathFromRoot}:`, err);
      el.innerHTML = ''; // hoặc hiển thị fallback nếu muốn
    }
  }

  // Hàm public: gọi ở mỗi trang sau khi DOM sẵn sàng
  window.loadLayout = function () {
    const headerPH = document.getElementById('headerPlaceholder');
    const footerPH = document.getElementById('footerPlaceholder');

    if (headerPH) injectFragment(headerPH, 'pages/header.html');
    if (footerPH) injectFragment(footerPH, 'pages/footer.html');
  };
})();
