// Pull building footprints off a survey sheet.
//   node extract.mjs <sheetsDir> <georef.json> <out.json> [overlayDir] [first|second|sheet,sheet,…]
// The first eighteen sheets are read inside hand-set rectangles, the later ones inside their own block outlines (outlines.json).
// Several sheets at once run in processes of their own.
// Colour -> material, connected component -> building, then the footprint is turned to its own
// axes and broken into rectangles (main body, wings, bays, porches). Dashed outlines are porches.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { readBMP, writePNG } from './img.mjs';
const [,, dir, geoFile, outFile, ovDir, which = 'first'] = process.argv;
const { T } = JSON.parse(fs.readFileSync(geoFile)), LINES = JSON.parse(fs.readFileSync(new URL('./outlines.json', import.meta.url)));
// region of each sheet to read, in sheet px: [x0,y0,x1,y1] plus polygons to leave out
const ROI = {
  256:[40,190,1600,1760], 257:[60,190,1500,1520], 258:[190,190,1610,1740], 274:[60,150,1500,1830],
  '275S':[60,1000,1590,1870], '275N':[60,150,1600,676], 276:[90,120,1610,1800], 277:[60,130,1580,1900],
  291:[60,60,1420,1840], 292:[60,120,1360,1840], 293:[60,1400,1300,1880], 294:[62,120,1600,1920],
  295:[190,60,1530,1905], 302:[30,240,1540,1660], 303:[60,100,1560,1420], 304:[70,40,1500,1700],
  305:[180,100,1580,1920], '305I':[790,900,1580,1905], 306:[30,60,1530,1770], 311:[130,230,1590,1760] };
const SKIP = { // drawn by hand elsewhere: ball park stands, the park itself, sheet ink that is not a building
  291:[[395,95,940,650]], 293:[[0,0,1700,1392]], 305:[[1000,1130,1090,1920]], 277:[[940,165,1185,320]] };
// the inset on sheet 305: left out of the main drawing, read by itself under its own key
const INSET = [[1286,930],[1609,930],[1609,1949],[780,1949]], OUT = { 305:INSET }, ONLY = { '305I':INSET };
const inPoly = (p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c;}return c;};
const out = [], sheets = which==='first' ? Object.keys(ROI) : which==='second' ? Object.keys(LINES) : which.split(',');
const inBox = (b,x,y)=>x>=b[0]&&y>=b[1]&&x<b[2]&&y<b[3];
if (sheets.length>1) { const todo=sheets.slice(), parts=[]; await Promise.all(Array.from({length:4},async()=>{ let s; while((s=todo.shift())){ const f=`${outFile}.${s}`; parts.push([s,f]); console.log(await new Promise((ok,no)=>execFile(process.execPath,[process.argv[1],dir,geoFile,f,ovDir||'',s],(e,o,er)=>e?no(new Error(er)):ok(o.trim())))); } }));
  let all=[]; for(const [s,f] of parts.sort((a,b)=>sheets.indexOf(a[0])-sheets.indexOf(b[0]))){ all=all.concat(JSON.parse(fs.readFileSync(f))); fs.rmSync(f); } finish(all); process.exit(0); }
/** The usable part of a page (strips of the neighbouring page show along the fold), what to leave out, and where a block's outline stops short of the last house drawn. */
const PAGE = {271:[0,0,1560,1900],272:[28,0,1620,1940],281:[0,0,1590,1940],289:[0,60,1590,1940],290:[28,60,1620,1900],296:[30,0,1600,1900],301:[0,0,1558,1940],307:[0,0,1600,1900],309:[60,0,1600,1900],310:[30,0,1600,1922],312:[32,0,1600,1940],313:[0,0,1580,1940],332:[32,0,1600,1940],335:[0,0,1592,1940]};
const DROP = {296:[[45,95,104,250]]}, WIDE = {253:[1474,1536],254:[77,22]};
/** Ink outside the blocks (street names, margins, other sheets' keys) is never a building. Porches may reach a yard over the line. */
const PAD=8, blockMask=(sheet,w,h)=>{ const m=new Uint8Array(w*h), b=[1e9,1e9,-1e9,-1e9]; for(const k in LINES[sheet]){ const W=WIDE[sheet], p=LINES[sheet][k].map(v=>W&&Math.abs(v.p[0]-W[0])<1?[W[1],v.p[1]]:v.p), xs=p.map(q=>q[0]), ys=p.map(q=>q[1]), x0=Math.max(2,Math.floor(Math.min(...xs))-PAD), x1=Math.min(w-3,Math.ceil(Math.max(...xs))+PAD), y0=Math.max(2,Math.floor(Math.min(...ys))-PAD), y1=Math.min(h-3,Math.ceil(Math.max(...ys))+PAD); b[0]=Math.min(b[0],x0);b[1]=Math.min(b[1],y0);b[2]=Math.max(b[2],x1);b[3]=Math.max(b[3],y1);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){ if(m[y*w+x])continue; let ok=inPoly(p,x,y); for(let i=0;i<p.length&&!ok;i++){const a=p[i],c=p[(i+1)%p.length],dx=c[0]-a[0],dy=c[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1))); ok=Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t)<PAD;} if(ok)m[y*w+x]=1; } } const g=PAGE[sheet]; if(g){b[0]=Math.max(b[0],g[0]);b[1]=Math.max(b[1],g[1]);b[2]=Math.min(b[2],g[2]);b[3]=Math.min(b[3],g[3]);} return {m,b}; };
for (const sheet of sheets) {
  const im = readBMP(`${dir}/${sheet.replace(/[NSIL]$/,'')}.bmp`), {w,h,rgb} = im, own = ROI[sheet] ? null : blockMask(sheet,w,h), roi = own ? own.b : ROI[sheet], N=w*h;
  const mat = new Uint8Array(N), lum = new Uint8Array(N);
  for (let i=0;i<N;i++){ const r=rgb[i*3],g=rgb[i*3+1],b=rgb[i*3+2]; lum[i]=(r*3+g*5+b)/9; const x=i%w,y=(i/w)|0;
    if(!inBox(roi,x,y)||(own&&!own.m[i])||(SKIP[sheet]||DROP[sheet]||[]).some(s=>inBox(s,x,y))||(OUT[sheet]&&inPoly(OUT[sheet],x,y))||(ONLY[sheet]&&!inPoly(ONLY[sheet],x,y))) continue;
    if (r>78 && r-g>20 && b>g*0.82) mat[i]=2;            // brick, pink
    else if (r>78 && r-g>18 && b<r*0.62) mat[i]=3;       // fireproof, brown
    else if (r>70 && b<r*0.62 && g>r*0.8) mat[i]=1; }    // frame, yellow
  // close text strokes and inner lines, keep gaps between neighbours open
  let m = new Uint8Array(N); for(let i=0;i<N;i++) m[i]=mat[i]?1:0;
  const morph=(src,r,v)=>{ let a=src; for(let k=0;k<r;k++){ const o=a.slice(); for(let y=roi[1];y<roi[3];y++)for(let x=roi[0];x<roi[2];x++){const i=y*w+x; if(a[i]!==v&&(a[i-1]===v||a[i+1]===v||a[i-w]===v||a[i+w]===v))o[i]=v;} a=o;} return a; };
  // only ink may be absorbed: paper between two buildings must stay paper
  const grown = morph(m,2,1); let cl = morph(grown,2,0); for(let i=0;i<N;i++) if(m[i]) cl[i]=1; else if(cl[i] && lum[i]>150) cl[i]=0;
  // fill enclosed holes (letters, circles)
  const seen=new Uint8Array(N), st=[]; for(let y=roi[1];y<roi[3];y++)for(let x=roi[0];x<roi[2];x++){const i0=y*w+x; if(cl[i0]||seen[i0])continue; const comp=[]; let edge=false; st.push(i0); seen[i0]=1; while(st.length){const i=st.pop(); if(comp.length<=700)comp.push(i); else edge=true; const X=i%w,Y=(i/w)|0; if(X<=roi[0]||Y<=roi[1]||X>=roi[2]-1||Y>=roi[3]-1){edge=true;continue;} for(const j of [i-1,i+1,i-w,i+w]) if(!cl[j]&&!seen[j]){seen[j]=1;st.push(j);}} if(!edge) for(const i of comp) cl[i]=1; }
  const lab=new Int32Array(N); let nl=0; const comps=[];
  for(let y=roi[1];y<roi[3];y++)for(let x=roi[0];x<roi[2];x++){const i0=y*w+x; if(!cl[i0]||lab[i0])continue; nl++; const px=[]; lab[i0]=nl; st.push(i0); while(st.length){const i=st.pop();px.push(i); for(const j of [i-1,i+1,i-w,i+w]) if(cl[j]&&!lab[j]){lab[j]=nl;st.push(j);}} comps.push(px);}
  let kept=0;
  for (const px of comps) {
    if (px.length<70) continue;
    const cnt=[0,0,0,0]; let sx=0,sy=0; for(const i of px){cnt[mat[i]]++; sx+=i%w; sy+=(i/w)|0;}
    const colored=cnt[1]+cnt[2]+cnt[3]; if(colored<px.length*0.45) continue;
    const material = cnt[2]>colored*0.5?'brick':cnt[3]>colored*0.5?'fireproof':'frame';
    const cx=sx/px.length, cy=sy/px.length;
    // direction of the walls: mean of boundary gradients folded to 90 degrees
    let c4=0,s4=0; const set=new Set(px);
    for(const i of px){ if(set.has(i-1)&&set.has(i+1)&&set.has(i-w)&&set.has(i+w)) continue;
      const gx=(rgbB(i+1)-rgbB(i-1))*2+rgbB(i+1-w)-rgbB(i-1-w)+rgbB(i+1+w)-rgbB(i-1+w), gy=(rgbB(i+w)-rgbB(i-w))*2+rgbB(i+w-1)-rgbB(i-w-1)+rgbB(i+w+1)-rgbB(i-w+1);
      const mg=gx*gx+gy*gy; if(mg<900) continue; const a=Math.atan2(gy,gx)*4, k=Math.sqrt(mg); c4+=k*Math.cos(a); s4+=k*Math.sin(a); }
    let ang=Math.atan2(s4,c4)/4;
    // refine: the angle whose projections have the sharpest edges
    const bp=px.map(i=>[i%w-cx,((i/w)|0)-cy]); const sharp=(t)=>{const c=Math.cos(t),s=Math.sin(t),U=new Map(),V=new Map(); for(const [x,y] of bp){const u=Math.round((x*c+y*s)),v=Math.round((-x*s+y*c)); U.set(u,(U.get(u)||0)+1); V.set(v,(V.get(v)||0)+1);} let e=0; for(const M of [U,V]) for(const [k,n] of M){const d=n-(M.get(k-1)||0); e+=d*d; if(!M.has(k+1)) e+=n*n;} return e;};
    let best=ang,be=-1; for(let d=-3;d<=3;d+=0.5){const t=ang+d*Math.PI/180,e=sharp(t); if(e>be){be=e;best=t;}} ang=best;
    out.push({sheet,material,cx,cy,ang,px:bp.length,_px:px}); kept++;
  }
  function rgbB(i){return rgb[i*3+2];}
  // neighbours on a street share its direction: take the local median angle
  const mine=out.filter(b=>b.sheet===sheet);
  for(const b of mine){ const near=mine.filter(o=>o.px>250&&Math.hypot(o.cx-b.cx,o.cy-b.cy)<230).map(o=>{let d=o.ang-b.ang; d-=Math.round(d/(Math.PI/2))*Math.PI/2; return d;}).filter(d=>Math.abs(d)<(b.px<500?0.12:0.06)).sort((p,q)=>p-q); b.ang2=b.ang+(near.length>2?near[near.length>>1]:0); }
  for(const b of mine){
    const a=b.ang2,c=Math.cos(a),s=Math.sin(a), pts=b._px.map(i=>[i%w-b.cx,((i/w)|0)-b.cy]).map(([x,y])=>[x*c+y*s,-x*s+y*c]);
    let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9; for(const[p,q] of pts){u0=Math.min(u0,p);u1=Math.max(u1,p);v0=Math.min(v0,q);v1=Math.max(v1,q);}
    u0=Math.floor(u0)-2;v0=Math.floor(v0)-2; const W=Math.ceil(u1-u0)+4,H=Math.ceil(v1-v0)+4, g=new Uint8Array(W*H), owner=new Set(b._px);
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=i+u0,v=j+v0,x=Math.round(u*c-v*s+b.cx),y=Math.round(u*s+v*c+b.cy); if(owner.has(y*w+x)) g[j*W+i]=1;}
    const rects=[]; const work=g.slice(); const total=b._px.length;
    for(let n=0;n<8;n++){ let bestA=0,R=null; const hh=new Int32Array(W);
      for(let j=0;j<H;j++){ for(let i=0;i<W;i++) hh[i]=work[j*W+i]?hh[i]+1:0; const stk=[]; for(let i=0;i<=W;i++){const cur=i<W?hh[i]:0; let start=i; while(stk.length&&stk[stk.length-1][1]>=cur){const[p,q]=stk.pop(); const A=q*(i-p); if(A>bestA&&Math.min(q,i-p)>=3){bestA=A;R=[p,j-q+1,i,j+1];} start=p;} stk.push([start,cur]);} }
      if(!R||bestA<Math.max(16,total*0.012)) break; rects.push(R); for(let j=R[1];j<R[3];j++)for(let i=R[0];i<R[2];i++) work[j*W+i]=0; }
    if(!rects.length) continue;
    // snap edges that nearly agree
    for(const k of [0,1]) { const e=[]; for(const r of rects) e.push([r,k],[r,k+2]); for(let i=0;i<e.length;i++)for(let j=0;j<i;j++){const va=e[i][0][e[i][1]],vb=e[j][0][e[j][1]]; if(va!==vb&&Math.abs(va-vb)<=2){ const r=e[i][0],o=e[i][1],old=r[o]; r[o]=vb; if(r[2]-r[0]<2||r[3]-r[1]<2) r[o]=old; }} }
    // outline ink along each side: gaps mean a dashed line, i.e. an open porch
    const L=(u,v)=>{const x=Math.round(u*c-v*s+b.cx),y=Math.round(u*s+v*c+b.cy);return x<0||y<0||x>=w||y>=h?255:lum[y*w+x];};
    const side=(r,k)=>{ const horiz=k%2===1, len=horiz?r[2]-r[0]:r[3]-r[1], pos=r[k]+(horiz?v0:u0)-(k>=2?1:0), dirOut=k<2?-1:1, prof=[];
      for(let t=0;t<len;t++){ const along=(horiz?r[0]+u0:r[1]+v0)+t; let mn=255; for(let d=-1;d<=3;d++){const q=pos+dirOut*d; mn=Math.min(mn,horiz?L(along,q):L(q,along));} prof.push(mn);} return prof; };
    b.rects=rects.map(r=>[r[0]+u0,r[1]+v0,r[2]+u0,r[3]+v0]);
    b.dash=rects.map(r=>[0,1,2,3].map(k=>{ const p=side(r,k); let gaps=0,first=-1,last=-1,inG=false; for(let t=1;t<p.length-1;t++){const g=p[t]>104; if(g&&!inG){gaps++; if(first<0)first=t;} if(g) last=t; inG=g;} return gaps>=2?[gaps,first,last,p.length]:gaps===1&&p.length<14?[1,first,last,p.length]:0; }));
  }
  console.log(sheet.padEnd(5),'buildings',kept);
  if (ovDir) { const o=Buffer.from(rgb); for(let i=0;i<N*3;i++) o[i]=Math.min(255,o[i]*1.25+20); const put=(x,y,c)=>{x=Math.round(x);y=Math.round(y); if(x>=0&&y>=0&&x<w&&y<h){const k=(y*w+x)*3;o[k]=c[0];o[k+1]=c[1];o[k+2]=c[2];}};
    for(const b of mine){ if(!b.rects) continue; const c=Math.cos(b.ang2),s=Math.sin(b.ang2); b.rects.forEach((r,ri)=>{ const col=ri===0?[220,0,0]:[0,60,230]; const P=(u,v)=>put(u*c-v*s+b.cx,u*s+v*c+b.cy,col); for(let u=r[0];u<=r[2];u+=.5){P(u,r[1]);P(u,r[3]);} for(let v=r[1];v<=r[3];v+=.5){P(r[0],v);P(r[2],v);}
      b.dash[ri].forEach((d,k)=>{ if(!d) return; for(let t=d[1];t<=d[2];t+=.5){ const q=k%2===1?[r[0]+t,r[k]]:[r[k],r[1]+t]; for(const e of [-1,0,1]) put((q[0]+(k%2?0:e))*c-(q[1]+(k%2?e:0))*s+b.cx,(q[0]+(k%2?0:e))*s+(q[1]+(k%2?e:0))*c+b.cy,[0,190,0]); } }); }); }
    writePNG(`${ovDir}/o${sheet}.png`,{w,h,rgb:o}); }
}
// to world metres; drop a building seen on two sheets
const world=out.filter(b=>b.rects).map(b=>{ const t=T[b.sheet],S=Math.hypot(t.a,t.b),rot=Math.atan2(t.b,t.a);
  return {sheet:b.sheet,sx:+b.cx.toFixed(1),sy:+b.cy.toFixed(1),m:b.material,x:+(t.a*b.cx-t.b*b.cy+t.tx).toFixed(2),z:+(t.b*b.cx+t.a*b.cy+t.ty).toFixed(2),a:+(b.ang2+rot).toFixed(4),
    r:b.rects.map(r=>r.map(v=>+(v*S).toFixed(2))),d:b.dash.map(q=>q.map(e=>e?[e[0],+(e[1]*S).toFixed(1),+(e[2]*S).toFixed(1)]:0)),area:+(b.px*S*S).toFixed(1)}; });
fs.writeFileSync(outFile,JSON.stringify(world));
function finish(world){ const keep=[]; world.sort((p,q)=>q.area-p.area); for(const b of world){ const o=keep.find(o=>o.sheet!==b.sheet&&Math.hypot(o.x-b.x,o.z-b.z)<Math.max(3,Math.sqrt(o.area)*0.45)); if(o){ if(which!=='first'&&b.area>o.area*.35) o.twin=[b.sheet,b.sx,b.sy]; continue; } keep.push(b); }
  console.log('total',world.length,'unique',keep.length,'over 45 m2:',keep.filter(b=>b.area>45).length); fs.writeFileSync(outFile,JSON.stringify(keep)); }
