// Stitch the sheets: one similarity transform per sheet, solved together by least squares.
//   X = a*x - b*y + tx,  Y = b*x + a*y + ty   (sheet pixels to world metres, y grows south)
import fs from 'node:fs';
import { SHEETS, LINES, PX } from './sheets.mjs';
const REF = '293';
const ids = Object.keys(SHEETS), idx = Object.fromEntries(ids.map((s,i)=>[s,i]));
const corners = {}; for (const s of ids) for (const k in SHEETS[s].pts) (corners[k] ??= []).push(s);
const shared = Object.keys(corners).filter(k => corners[k].length > 1), cidx = Object.fromEntries(shared.map((k,i)=>[k,i]));
const N = ids.length*4 + shared.length*2;
const rot0 = {293:0,292:2.5,'275S':3,'275N':1.5,303:85,305:14,294:14,274:2.5,276:0,256:2.5,257:1,258:0,277:0,295:41,306:41,311:39,291:2.5,304:88,302:0};
const theta = Object.fromEntries(ids.map(s=>[s,rot0[s]*Math.PI/180]));
const weights = {}; // sheet|corner -> weight, updated for outliers
function solve() {
  const A = Array.from({length:N},()=>new Float64Array(N+1));
  const add = (terms, rhs, w) => { for (const [i,ci] of terms) { for (const [j,cj] of terms) A[i][j]+=w*ci*cj; A[i][N]+=w*ci*rhs; } };
  const O = 700, P = 1000; // condition the unknowns
  for (const s of ids) for (const k in SHEETS[s].pts) {
    if (!(k in cidx)) continue;
    const [x0,y0]=SHEETS[s].pts[k], x=(x0-O)/P, y=(y0-P)/P, q=idx[s]*4, c=ids.length*4+cidx[k]*2, w=weights[s+'|'+k]??1;
    add([[q,x],[q+1,-y],[q+2,1],[c,-1]],0,w); add([[q+1,x],[q,y],[q+3,1],[c+1,-1]],0,w);
  }
  // reference sheet is held fixed; every sheet leans gently on the printed scale
  const S=PX*P; add([[idx[REF]*4,1]],S,1e6); add([[idx[REF]*4+1,1]],0,1e6); add([[idx[REF]*4+2,1]],0,1e6); add([[idx[REF]*4+3,1]],0,1e6);
  for (const s of ids) if (s!==REF) add([[idx[s]*4,Math.cos(theta[s])],[idx[s]*4+1,Math.sin(theta[s])]],S,60);
  for (let c=0;c<N;c++){ let p=c; for(let r=c+1;r<N;r++) if(Math.abs(A[r][c])>Math.abs(A[p][c])) p=r; [A[c],A[p]]=[A[p],A[c]];
    if(Math.abs(A[c][c])<1e-12) throw new Error('singular at '+c);
    for(let r=0;r<N;r++){ if(r===c) continue; const f=A[r][c]/A[c][c]; if(f) for(let k=c;k<=N;k++) A[r][k]-=f*A[c][k]; } }
  const v=A.map((r,i)=>r[N]/r[i]);
  const T={}; for (const s of ids){ const q=idx[s]*4; T[s]={a:v[q]/P,b:v[q+1]/P,tx:v[q+2]-(v[q]*O-v[q+1]*P)/P,ty:v[q+3]-(v[q+1]*O+v[q]*P)/P}; }
  const C={}; for (const k of shared){ const c=ids.length*4+cidx[k]*2; C[k]=[v[c],v[c+1]]; }
  return {T,C};
}
export const apply=(t,[x,y])=>[t.a*x-t.b*y+t.tx,t.b*x+t.a*y+t.ty];
let R; for (let it=0;it<25;it++){ R=solve(); for (const s of ids) theta[s]=Math.atan2(R.T[s].b,R.T[s].a);
  for (const s of ids) for (const k in SHEETS[s].pts) if (k in cidx){ const p=apply(R.T[s],SHEETS[s].pts[k]),c=R.C[k]; const e=Math.hypot(p[0]-c[0],p[1]-c[1]); weights[s+'|'+k]=it<4?1:1/Math.max(0.5,e); } }
console.log('sheet  scale%   rot°    corners  rms(m)  worst');
for (const s of ids){ const t=R.T[s]; let sum=0,n=0,w=['',0]; for (const k in SHEETS[s].pts) if(k in cidx){ const p=apply(t,SHEETS[s].pts[k]),c=R.C[k],e=Math.hypot(p[0]-c[0],p[1]-c[1]); sum+=e*e;n++; if(e>w[1])w=[k,e]; }
  console.log(s.padEnd(6),(Math.hypot(t.a,t.b)/PX*100).toFixed(2).padStart(6),(Math.atan2(t.b,t.a)*180/Math.PI).toFixed(2).padStart(8),String(n).padStart(6),Math.sqrt(sum/n).toFixed(2).padStart(9),'  '+w[0]+' '+w[1].toFixed(2)); }
for (const L of LINES){ const p=apply(R.T[L.a.sheet],SHEETS[L.a.sheet].pts[L.a.p]); const [q,r]=L.on.p.map(z=>apply(R.T[L.on.sheet],z)); const d=[r[0]-q[0],r[1]-q[1]],l=Math.hypot(...d); console.log('line',L.a.p,'off by',(((p[0]-q[0])*d[1]-(p[1]-q[1])*d[0])/l).toFixed(2),'m'); }
// The lower right corner of sheet 305, inside the heavy line, is an inset: the rest of block 5254 at the same scale and
// direction, slid by (947, -587) px. Found by laying the one house that both drawings show over itself.
{ const t=R.T['305']; R.T['305I']={a:t.a,b:t.b,tx:t.tx-t.a*947-t.b*587,ty:t.ty-t.b*947+t.a*587}; }
fs.writeFileSync(process.argv[2]||'/dev/stdout',JSON.stringify(R));
