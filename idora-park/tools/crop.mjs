// node crop.mjs in.bmp out.png x y w h scale   (bilinear zoom of a region, for reading by eye)
import { readBMP, writePNG } from './img.mjs';
const [,, inp, out, ...n] = process.argv; const [x0,y0,w,h,s=2] = n.map(Number);
const im = readBMP(inp), W = Math.round(w*s), H = Math.round(h*s), rgb = Buffer.alloc(W*H*3);
for (let y=0;y<H;y++) for (let x=0;x<W;x++) {
  const fx=x0+(x+.5)/s-.5, fy=y0+(y+.5)/s-.5, ix=Math.floor(fx), iy=Math.floor(fy), ax=fx-ix, ay=fy-iy;
  for (let c=0;c<3;c++) { let v=0;
    for (let j=0;j<2;j++) for (let i=0;i<2;i++) { const px=Math.max(0,Math.min(im.w-1,ix+i)), py=Math.max(0,Math.min(im.h-1,iy+j)); v+=im.rgb[(py*im.w+px)*3+c]*(i?ax:1-ax)*(j?ay:1-ay); }
    rgb[(y*W+x)*3+c]=v; } }
writePNG(out,{w:W,h:H,rgb});
