// Fetch three.js r170 from whichever of two public CDNs answers, then start the world (or the page named in data-main).
const CDN = ['https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.170.0/three.module.min.js'], PATIENCE = 6000;
// The lettering comes from elsewhere too. It is asked for as if for printing, so that the page doesn't wait for it, and put to use when it is there.
const fonts = document.getElementById('fonts'); globalThis.lettering = fonts && new Promise((ok) => { const on = () => { fonts.media = 'all'; ok(); }; fonts.sheet ? on() : fonts.addEventListener('load', on); });
const text = document.getElementById('loadText'), say = (m) => { if (text) text.textContent = m; };
const stop = (m, e) => { console.error(e); say(m); if (text) text.style.whiteSpace = 'normal'; const b = document.querySelector('.bar'); if (b) b.hidden = true; window.__failed = m; };
let other = null, got = false; const second = () => other ||= import(CDN[1]);
const late = new Promise((ok, no) => setTimeout(() => { if (got) return; say('Still waiting for the 3D library'); second().then(ok, no); }, PATIENCE));
Promise.any([import(CDN[0]).catch(second), late]).then((lib) => {
  got = true; globalThis.three170 = lib;
  import(new URL(document.body.dataset.main || './main.js', import.meta.url)).catch((e) => stop('Part of the park did not arrive. Reload the page to try again.', e));
}, (e) => stop('The 3D library did not arrive, so the park can’t open. Check the connection, then reload the page.', e));
