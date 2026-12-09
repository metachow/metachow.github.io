// Inline a post's theme-aware SVGs so they pick up the page's --il-* / --pl-* colour variables and
// follow the light/dark theme: flat illustrations (drawn with `il-*` classes) and data plots marked
// data-themed. Any other SVG stays an <img>, and so does one whose fetch fails.

async function inline(img: HTMLImageElement) {
  try {
    const res = await fetch(img.src);
    if (!res.ok) return;
    const text = await res.text();
    const kind = text.includes('class="il-') ? 'il-inline' : text.includes('data-themed="1"') ? 'pl-inline' : '';
    if (!kind) return;
    const svg = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
    if (svg.nodeName !== 'svg') return;
    svg.setAttribute('class', kind);
    svg.setAttribute('role', 'img');
    if (img.alt) svg.setAttribute('aria-label', img.alt);
    img.replaceWith(document.importNode(svg, true));
  } catch {
    /* leave the <img> */
  }
}

for (const img of document.querySelectorAll<HTMLImageElement>('.post-detail figure.fig img[src$=".svg"]')) {
  void inline(img);
}
