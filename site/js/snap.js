// A picture of the world from anywhere, taken between two frames: for the picture cards in the Penny Arcade and for the photographer.
const PI = Math.PI;
/** eye, to: points of the world. fov: the lens, for the height of the picture. hour: another time of day. dof, focus: how shallow, and how far away it is sharp. Gives a canvas w by h. */
export function snapshot(app, { eye, to, fov = 45, hour, dof = 0, focus = 3 }, w, h) {
  const { cam, post, view } = app, p = cam.position.clone(), q = cam.quaternion.clone(), was = [cam.fov, cam.near, app.hour, post.sepia, post.fade, post.dof, post.focus, post.glass], off = cam.view?.enabled && { ...cam.view }, W = app.bw, H = app.bh, ch = Math.min(H, W * h / w), cw = ch * w / h, c = document.createElement('canvas'); c.width = w; c.height = h; app.view = null; if (off) cam.clearViewOffset();
  cam.fov = 2 * Math.atan(Math.tan(fov * PI / 360) * H / ch) * 180 / PI; cam.near = .1; cam.updateProjectionMatrix(); cam.position.set(...eye); cam.up.set(0, 1, 0); cam.lookAt(...to); if (hour !== undefined) app.hour = hour; post.sepia = post.fade = 0; post.dof = dof; post.focus = focus; post.glass = null;
  app.world(0, true); post.snap = 2; app.draw(true); app.draw(true); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(app.canvas, (W - cw) / 2, (H - ch) / 2, cw, ch, 0, 0, w, h);
  [cam.fov, cam.near, app.hour, post.sepia, post.fade, post.dof, post.focus, post.glass] = was; if (off) cam.setViewOffset(off.fullWidth, off.fullHeight, off.offsetX, off.offsetY, off.width, off.height); cam.updateProjectionMatrix(); cam.position.copy(p); cam.quaternion.copy(q); app.view = view; app.world(0, true); post.snap = 2; return c;
}
/** Print it: fn gets red, green and blue from 0 to 1 and gives them back. */
export function print(c, fn) { const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 0; i < d.length; i += 4) { const [r, v, b] = fn(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255, i >> 2); d[i] = r * 255; d[i + 1] = v * 255; d[i + 2] = b * 255; } g.putImageData(im, 0, 0); return c; }
