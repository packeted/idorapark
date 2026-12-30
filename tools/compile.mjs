// Turn the stitched survey into the data file the world loads.
//   node compile.mjs <georef.json> <bld_raw.json> <order.json> <outDir>
import fs from 'node:fs';
import { SHEETS, PX } from './sheets.mjs';
const [,, geoF, rawF, orderF, outDir] = process.argv;
const { T, C } = JSON.parse(fs.readFileSync(geoF));
const raw = JSON.parse(fs.readFileSync(rawF)), order = JSON.parse(fs.readFileSync(orderF));
const O = [790*PX, 730*PX];                       // the sheets are already centred on (700,1000), so the world origin lands on sheet 293 pixel (1490,1730), near Telegraph and 56th
const at = (sheet,[x,y]) => { const t=T[sheet]; return [t.a*x-t.b*y+t.tx-O[0], t.b*x+t.a*y+t.ty-O[1]]; };
const corner = {}; for (const s in SHEETS) for (const k in SHEETS[s].pts) corner[k] = C[k] ? [C[k][0]-O[0],C[k][1]-O[1]] : at(s,SHEETS[s].pts[k]);
const P = (q) => typeof q==='string' ? (corner[q] ?? (()=>{throw new Error('no corner '+q)})()) : at(q[0],[q[1],q[2]]);

// ---- blocks, as property lines -------------------------------------------------------------
const B = { park: ['Sh58.SE','Te58.SWx','Te56.NW','Sh56E.NE'],
  5109:['DoAl.SE','ShAl.SW','Sh63W.NW','Do63.NE'], 5108:['Do63.SE','Sh63W.SW','Sh62W.NW','Do62.NE'],
  5107:['Do62.SE','Sh62W.SW','ShPo.NW','DoPo.NE'], 5106:['DoPo.SE','ShPo.SW','Sh61W.NW','Do61.NE'],
  5105:['Do61.SE','Sh61W.SW','Sh60W.NW','Do60.NE'], 5104:['Do60.SE','Mc60.SW','Mc59.NW','Do59.NE'],
  5103:['Mc60.SE','Br60.SW','Br59.NW','Mc59.NE'], 5102:['Br60.SE','Sh60W.SW','Sh59W.NW','Br59.NE'],
  5101:['Do59.SE','Mc59.SW','Mc58.NW','Do58.NE'], 5100:['Mc59.SE','Sh59W.SW','Sh58.NW','Mc58.NE'],
  5099:['Do58.SE','Mc58.SW','Mc57.NW','Do57.NE'], 5098:['Mc58.SE','Sh58.SW','Sh57.NW','Mc57.NE'],
  5097:['Do57.SE','Sh57.SW','ShAi.NW','DoAi.NE'], 5096:['DoAi.SE','ShAi.SW','Sh56W.NW','Do56.NE'],
  5095:['Do56.SE','Sh56W.SW','Sh55.NW','Do55.NE'],
  5094:['Do55.SE','Sh55.SW','Sh54.NW','Do54.NE'], 5093:['Do54.SE','Sh54.SW','Sh53.NW','Do53.NE'], 5092:['Do53.SE','Sh53.SW','Sh52.NW','Do52.NE'],
  5067:[[291,401,85],[291,1351,107],'DoAi.NW','GrAi.NE'], 5066:['GrAi.SE','DoAi.SW','Do56.NW','Gr56.NE'], 5065:['Gr56.SE','Do56.SW','Do55.NW','Gr55.NE'],
  5064:['Gr55.SE','Do55.SW','Do54.NW','Gr54.NE'], 5063:['Gr54.SE','Do54.SW','Do53.NW','Gr53.NE'], 5062:['Gr53.SE','Do53.SW','Do52.NW','Gr52.NE'], 5059:['Tri.N','Tri.E','Tri.W'],
  5040:['Ge55.SE','Gr55.SW','Gr54.NW','Ge54.NE'], 5039:['Ge54.SE','Gr54.SW','Gr53.NW','Ge53.NE'], 5038:['Ge53.SE','Gr53.SW','We.N','We52.NW','Ge52.NE'],
  5030:[[302,30,259],'Ge55.SW','Ge54.NW',[302,30,648]], 5029:[[302,30,739],'Ge54.SW','Ge53.NW',[302,30,1144]], 5028:[[302,30,1238],'Ge53.SW','Ge52.NW',[302,30,1647]],
  5150:['ShAl.SE','RaAl.SW','Ra63.NW','Sh63E.NE'], 5149:['Sh63E.SE','Ra63.SW','Ra62.NW','Sh62E.NE'], 5148:['Sh62E.SE','Ra62.SW','Ra61.NW','Sh61E.NE'],
  bushrod:['Sh61E.SE','Ra61.SW','BuS.E','BuS.W'], 5147:['BuS.W','BuS.E','Ra59.NW','Sh59E.NE'], 5146:['Sh59E.SE','Ra59.SW','Ra58.NW','Sh58.NE'],
  5193:['RaEAl.SE','TeAl.SW','TeNo.NW','RaENo.NE'], 5192:['RaENo.SE','TeNo.SW','Te63.NW','RaE63.NE'], 5191:['RaE63.SE','Te63.SW','Te62.NW','RaE62.NE'],
  5190:['RaE62.SE','Te62.SW','Te61.NW','RaE61.NE'], 5189:['RaE61.SE','Te61.SW','Te60.NW','RaE60.NE'], 5188:['Tr60.W','Tr60.E','Tr60.S'],
  5278:['TeAl.SE',[258,1600,220],[258,1600,526],'TeNo.NE'], 5277:['TeNo.SE',[258,1600,611],[258,1600,918],'Te63.NE'],
  5263:['Te63.SE','Ca63.SW','Ca62.NW','Te62.NE'], 5262:['Te62.SE','Ca62.SW','Ca61.NW','Te61.NE'], 5261:['Te61.SE','Ca61.SW','Ca60.NW','Te60.NE'],
  5260:['Te60.SE','Ca60.SW','CaRo.NW','TeRo.NE'], 5259:['TeRo.SE','CaRo.SW','Ca59.NW','Te59.NE'], 5258:['Te59.SE','Ca59.SW','Ca58.NW','Te58.NE'],
  5276:['Ca63.SE',[258,1600,1008],[258,1600,1315],'Ca62.NE'], 5275:['Ca62.SE',[258,1600,1408],[258,1600,1711],'Ca61.NE'],
  5274:['Ca61.SE',[277,896,215],[277,896,293],[277,915,335],[277,955,362],[277,1010,366],[277,1150,366],[277,1195,350],[277,1225,310],[277,1230,227],[277,1510,223],'Co60E.NW','Ho60E.NE','Ho60W.NE','Ca60.NE'],
  5273:['Ca60.SE','Ho60W.SW','HoRo.NW','CaRo.NE'], 5272:['CaRo.SE','HoRo.SW','Ho59.NW','Ca59.NE'], 5271:['Ca59.SE','Ho59.SW','Ho58.W',[277,709,1666],[277,611,1699],'Ca58.NE'],
  5288:['Ho60E.SE','Co60E.SW','CoRo.NW','HoRo.NE'], 5287:['HoRo.SE','AyRo.SW','AyBend.W','AyHo.NW','Ho5287.SW'],
  5309:['AyRo.SE','CoRo.SW','CoFo.tip','AyFo.NE',[277,1147,1495],[277,1149,1380]],
  5270:['He58.SE',[277,611,1699],[277,709,1666],'AyHo.SW',[294,1151,1016]],
  5267:['AyFo.SE','ClFo.SW','ClMa.NW','AyMa.NE'], 5266:['AyMa.SE','ClMa.SW','ClMi.NW','AyMi.NE'],
  5265:['AyMi.SE','ClMi.SW','Cl56.NW','Vi56.NE',[305,762,722]], 5264:['Vi56.SE','Cl56.SW',[305,767,1641]],
  5268:['ViMi.SE',[294,700,1432],[294,800,1456],[294,905,1500],[305,790,460],[305,772,476],[305,760,462]],
  5257:['Te58.SE','He58.SW',[294,1058,1200],[294,947,1418],[294,830,1372],[294,700,1338],'ViMi.NE','Vi58.SE','Vi58.SW','Vi56.NW','Te56.NE'],
  5255:['Te56.SE','Vi56.SW','Vi55.NW','Te55.NE'], 5254:['Te55.SE','Vi55.SW',[305,676,1778],'TeCl.tip'],
  5253:['Sh55.SE','Te55.SW','Te52.NW','Sh52.NE','Sh53.SE',[303,1240,607],[303,1150,647],'Sh53.NE','Sh54.SE',[303,837,762],[303,747,793],'Sh54.NE'],
  5251:['Sh56E.SE','Te56.SW','Te55.NW','Sh55.NE'],
  5568:['ClFo.SE','MiFo.SW','MiHu.NW','ClHu.NE'], 5567:['ClHu.SE','MiHu.SW','MiHa.NW','ClHa.NE'], 5566:['ClHa.SE','MiHa.SW','MlCf.NW','ClCf.NE'],
  5553:['ClCf.SE','MlCf.SW','MlCv.NW','ClCv.NE'], 5565:[[306,837,40],[306,1140,40],'LoCf.NW','MlCf.NE'], 5554:['MlCf.SE','LoCf.SW','LoCv.NW','MlCv.NE'],
  5564:[[306,1204,40],[306,1511,40],'SfCf.NW','LoCf.NE'], 5555:['LoCf.SE','SfCf.SW','SfCv.NW','LoCv.NE'],
  5552:['ClCv.SE','MlCv.SW',[311,1053,1130],[311,1040,1230],[311,960,1330],[311,825,1427],[311,800,1340],[311,745,1235],[311,690,1185],[311,390,1045],[311,350,1030],'ClMp.NE'],
  5551:['ClMp.SE',[311,310,1095],[311,500,1165],[311,570,1205],[311,660,1262],[311,712,1330],[311,755,1470],'Te51.NE','TeLib',[311,154,1404]],
  5549:['MlCv.SE',[311,1590,262],[311,1590,632],[311,1143,629]], 5550:[[311,1143,720],[311,1590,722],[311,1590,1105],[311,1100,1301],[311,1130,1230],[311,1143,1170]],
};
const blocks = {}; for (const k in B) blocks[k] = B[k].map(P);
// west of Dover, north of 58th (sheets 255, 272 and 273 were not read): carry the rows across to Grove
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const gTop=at(291,[401,85]), dTop=at(291,[1351,107]), dir=[corner['DoAl.SE'][0]-corner['Do58.NE'][0],corner['DoAl.SE'][1]-corner['Do58.NE'][1]];
const L=Math.hypot(...dir), un=[dir[0]/L,dir[1]/L], rows=[['Do59.SE','Do58.NE'],['Do60.SE','Do59.NE'],['Do61.SE','Do60.NE'],['DoPo.SE','Do61.NE'],['Do62.SE','DoPo.NE'],['Do63.SE','Do62.NE'],['DoAl.SE','Do63.NE']];
const conj = {}; const w=[gTop[0]-dTop[0],gTop[1]-dTop[1]];
rows.forEach((r,i)=>{ const off=65*0.3048, u=[w[0]/Math.hypot(...w),w[1]/Math.hypot(...w)], W=Math.hypot(...w); const a=corner[r[0]],b=corner[r[1]];
  const a1=[a[0]+u[0]*off,a[1]+u[1]*off],b1=[b[0]+u[0]*off,b[1]+u[1]*off]; if(i===0){b1[1]=Math.min(b1[1],dTop[1]-4);} conj['w'+i]=[[a1[0]+u[0]*W,a1[1]+u[1]*W],a1,b1,[b1[0]+u[0]*W,b1[1]+u[1]*W]]; });
// ---- ground levels, feet above datum, printed in circles at the corners ----------------------
const EL = [['Sh55.NE','Sh55.SW',105],['Sh56E.NE','Sh56W.SW',105],['ShAi.NW','ShAi.SW',105],['Sh57.NW','Sh57.SW',105],['Sh58.SE','Sh58.NW',108],['Sh59E.NE','Sh59W.SW',112],['Sh60W.NW','Sh60W.SW',115],['Sh61E.SE','Sh61W.NW',119],['ShPo.NW','ShPo.SW',119],['Sh62E.NE','Sh62W.SW',122.5],['Sh63E.NE','Sh63W.SW',124],['ShAl.SE','ShAl.SW',123],['Sh53.NE','Sh53.SW',106],
 ['Do55.NE','Do55.SW',94],['Do56.NE','Do56.SW',93],['DoAi.NE','DoAi.SW',92],['Do57.NE','Do57.SE',95],['Do58.SE','Do58.NE',95],['Do59.NE','Do59.SE',96],['Do60.NE','Do60.SE',103],['Do61.NE','Do61.SE',104],['Do62.NE','Do62.SE',107],['Do63.NE','Do63.SE',107],['DoAl.SE','DoAl.SE',104],['Do54.NE','Do54.SW',95],['Do53.NE','Do53.SW',95],['Do52.NE','Do52.NW',96],
 ['Mc57.NE','Mc57.NW',97],['Mc58.NE','Mc58.SW',98],['Mc59.NE','Mc59.SW',101],['Mc60.SE','Mc60.SW',103],['Br59.NE','Br59.NW',107],['Br60.SE','Br60.SW',108],
 ['Gr55.NE','Gr55.SW',85],['Gr56.NE','Gr56.SE',84],['GrAi.NE','GrAi.SE',86],['Gr54.NE','Gr54.SW',86],['Gr53.NE','Gr53.SW',87],['Gr52.NE','Tri.N',89],['Ge55.NE','Ge55.SW',75],['Ge54.NE','Ge54.SW',77],['Ge53.NE','Ge53.SW',77],['Ge52.NE','Ge52.NW',77],
 ['RaAl.SW','RaEAl.SE',143],['Ra63.NW','Ra63.SW',140],['Ra62.NW','Ra62.SW',138],['Ra61.NW','RaE61.SE',136],['RaE60.NE','Tr60.W',134],['Ra59.NW','Ra59.SW',130],
 ['TeAl.SW','TeAl.SE',158],['TeNo.NW','TeNo.SE',154],['Te63.NW','Te63.SE',152],['Te62.NW','Te62.SE',148],['Te61.NW','Te61.SE',143],['Te60.NW','Te60.SE',140],['Te58.NE','Te58.SE',129.5],['Te56.NW','Te56.SE',121],['Te55.NW','Te55.SE',119],['TeCl.tip','TeCl.tip',114],['Te51.NE','Te51.NE',113],
 ['Ca63.SW','Ca63.SE',155],['Ca62.NW','Ca62.SE',152],['Ca61.NW','Ca61.SE',149],['Ca60.NW','Ca60.SE',146],['CaRo.NW','CaRo.SE',142],['Ca59.NW','Ca59.SE',140],['Ca58.NW','Ca58.NE',139],
 ['Ho60W.NE','Ho60W.SW',148],['HoRo.NW','HoRo.SE',147],['Ho59.NW','Ho59.SW',147],['AyHo.NW','AyHo.SW',150],['Co60E.NW','Co60E.SW',160],['CoRo.NW','CoRo.SW',158],['CoFo.tip','ClFo.SW',153],['AyFo.NE','AyFo.SE',152],['AyRo.SW','AyRo.SE',151],
 ['He58.SW','He58.SE',140],['AyMa.NE','AyMa.SE',145],['AyMi.NE','AyMi.SE',135],['ViMi.NE','ViMi.SE',131],['Vi56.NW','Vi56.SE',125],['Vi55.NW','Vi55.SW',123],['ClMa.NW','ClMa.SW',148],['ClHu.NE','ClHu.SE',144],['ClHa.NE','ClHa.SE',141],['ClMi.NW','ClMi.SW',139],['ClCf.NE','ClCf.SE',134],['Cl56.NW','Cl56.SW',131],['ClCv.NE','ClCv.SE',124],
 ['MiFo.SW','MiFo.SW',159],['MiHu.NW','MiHu.SW',147],['MlCf.NW','MlCf.SE',136],['MlCv.NW','MlCv.SE',127],['LoCf.NW','LoCf.SE',136],['LoCv.NW','LoCv.NE',127]];
const pts = EL.map(([a,b,ft])=>[(corner[a][0]+corner[b][0])/2,(corner[a][1]+corner[b][1])/2,ft*0.3048]);
// cubic least-squares surface, gently damped
const basis=(x,z)=>{x/=500;z/=500;return [1,x,z,x*x,x*z,z*z,x*x*x,x*x*z,x*z*z,z*z*z];};
const n=10,A=Array.from({length:n},()=>new Float64Array(n+1)); for(const[x,z,h] of pts){const b=basis(x,z);for(let i=0;i<n;i++){for(let j=0;j<n;j++)A[i][j]+=b[i]*b[j];A[i][n]+=b[i]*h;}} for(let i=3;i<n;i++)A[i][i]+=i>=6?1.2:0.15;
for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];for(let r=0;r<n;r++){if(r===c)continue;const f=A[r][c]/A[c][c];for(let k=c;k<=n;k++)A[r][k]-=f*A[c][k];}}
const coef=A.map((r,i)=>r[n]/r[i]); const H=(x,z)=>basis(x,z).reduce((s,b,i)=>s+b*coef[i],0); const h0=H(0,0); coef[0]-=h0;
const res=pts.map(([x,z,h])=>Math.abs(H(x,z)-(h-h0))); console.log('terrain fit: rms',Math.sqrt(res.reduce((s,r)=>s+r*r,0)/res.length).toFixed(2),'m, worst',Math.max(...res).toFixed(2),'m; park centre is',(h0/0.3048).toFixed(1),'ft');
// ---- buildings --------------------------------------------------------------------------------
const pages={}; let cur; for(const l of fs.readFileSync(new URL('./storeys.txt',import.meta.url),'utf8').split('\n')){ if(l.startsWith('#')||!l.trim())continue; if(l[0]==='@'){cur=+l.slice(1);pages[cur]='';continue;} pages[cur]+=l.replace(/ /g,''); }
const codes=Object.keys(pages).sort((a,b)=>a-b).map(k=>pages[k]).join(''); const codeOf={}; order.forEach((i,k)=>codeOf[i]=codes[k]);
const inside=(p,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[a,b]=poly[i],[d,e]=poly[j];if((b>p[1])!==(e>p[1])&&p[0]<(d-a)*(p[1]-b)/(e-b)+a)c=!c;}return c;};
const segd=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz)));return [Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t),dx,dz];};
const out=[]; let lost=0;
raw.forEach((b,i)=>{ const code=codeOf[i]??'-'; if(code==='P'||code==='?') return; const p=[b.x-O[0],b.z-O[1]];
  let blk=null; for(const k in blocks) if(inside(p,blocks[k])){blk=k;break;} if(!blk){lost++;return;} if(blk==='park') return;
  // which street does it face? nearest block edge
  const poly=blocks[blk]; let best=[1e9]; for(let e=0;e<poly.length;e++){const d=segd(p,poly[e],poly[(e+1)%poly.length]); if(d[0]<best[0])best=[...d,e];}
  const a=poly[best[3]],dx=best[1],dz=best[2],l=Math.hypot(dx,dz); let nx=dz/l,nz=-dx/l; if((p[0]-a[0])*nx+(p[1]-a[1])*nz>0){nx=-nx;nz=-nz;} // points from house to street
  const c=Math.cos(b.a),s=Math.sin(b.a), u=nx*c+nz*s, v=-nx*s+nz*c, side=Math.abs(u)>Math.abs(v)?(u>0?2:0):(v>0?3:1);
  out.push({b:blk,k:code,m:b.m,x:p[0],z:p[1],a:b.a,f:side,set:best[0],r:b.r,d:b.d,area:b.area}); });
// Water tanks, drawn as circles: sheet, pixel, feet up to the tank, half the width of its base and the tank's radius in metres (measured on the sheet), turn on the sheet in degrees,
// what it stands on (0 an open frame, dashed on the survey; 1, 2, 3 walled storeys; -1 legs that rise out of a building), and 1 for "W.M." = with a windmill
const TANKS = [
  [256,1234.1,1594,30,2.1,1.1,0,-1,1], [257,1168,494,30,1.68,1.4,0,1,1], [258,845,669,30,2,1.6,0,0,1], [258,393.5,1500,30,1.72,1.5,0,1,1], [294,297.4,849,25,2.1,1.1,-15,1,1],
  [294,395,896,25,1.95,1.1,-26,0,1], [294,756,1052,25,1.9,1.1,0,1,1], [294,710.5,1193.6,25,1.45,1.1,0,-1,1], [294,271,1400,35,2.15,1.28,0,0,1], [294,1384.6,266,22,1.95,1.05,26,0,1],
  [294,1241.9,1742.9,27,2.05,1.1,22,3,0], [295,466.4,859,25,2,1.38,0,0,1], [295,488.5,985.5,25,2.05,1.4,0,0,1], [295,506.3,1585.5,20,1.85,1.2,0,1,1], [295,1163,753,25,1.6,1.4,0,-1,1],
  [295,1414,1759.5,20,1.95,1.35,0,0,1], [302,985,457,25,1.85,1.48,0,0,0], [302,506.4,928,28,2.4,1.97,0,0,0], [302,1064.5,930.5,28,2.5,2,0,0,0], [302,172.8,918.5,26,1.3,1.48,0,-1,0],
  [302,1349,1092.8,25,1.85,1.6,0,1,0], [305,368.5,441,28,1.95,1.05,0,0,1], [305,1178.5,276.5,30,1.95,1.05,22,0,1], [305,1054.4,562.6,27,1.95,1.05,22,3,0], [306,577.5,459,35,2.7,1.2,0,2,1],
  [306,634,855,28,1.9,1.18,0,0,1], [306,630,1094,28,1.85,1.23,0,1,1], [306,632,1480,30,1.9,1.18,0,0,1], [306,266,1568,30,1.5,1.2,0,-1,1], [306,997,1001.1,20,1.88,1,0,2,1],
  [311,895.3,355,25,1.95,1.08,0,0,1], [311,1316,400,25,1.8,1.05,0,1,1], [311,1244,447.2,25,1.85,1.08,0,0,1], [311,1428,427,25,1.85,1.05,0,0,1], [311,1476,530,20,1.75,1,0,0,1],
  [311,455.5,589.5,30,1.7,1.05,10,3,1], [311,945.5,920,20,1.65,1,0,0,0], [311,692.4,993.3,25,1.78,1.05,25,0,1], [311,703,1053,28,1.4,1,22,1,1], [311,753.2,1077.2,28,1.45,1,24,0,1],
  [311,930,1179,25,1.5,1,30,0,1], [311,871.1,1272,30,1.82,1.05,45,0,1], [311,351.7,1442.4,30,1.8,1,-20,1,1]];
const tanks = TANKS.map(([s,x,y,ft,w,R,turn,base,mill]) => [...at(s,[x,y]), ft*0.3048, Math.atan2(T[s].b,T[s].a)+turn*Math.PI/180, w, R, base, mill]);
// the tracing took the yellow square under a tank for a shed; it belongs to the tower
for (const [x,z,,,w,,base] of tanks) if (base>=0) for (const o of out) {
  if (Math.hypot(o.x-x,o.z-z)>25) continue; const c=Math.cos(o.a), s=Math.sin(o.a), u=(x-o.x)*c+(z-o.z)*s, v=-(x-o.x)*s+(z-o.z)*c, keep=[]; let hit=false;
  o.r.forEach((q,i)=>{ const lx=q[2]-q[0], lz=q[3]-q[1], iu=Math.min(q[2],u+w)-Math.max(q[0],u-w), iv=Math.min(q[3],v+w)-Math.max(q[1],v-w), u0=Math.max(q[0],u-w), u1=Math.min(q[2],u+w);
    if (Math.abs((q[0]+q[2])/2-u)<w+.2 && Math.abs((q[1]+q[3])/2-v)<w+.2 && lx<2*w+1.2 && lz<2*w+1.2) { hit=true; return; }
    const rest=[[q[0],q[1],u-w,q[3]],[u+w,q[1],q[2],q[3]],[u0,q[1],u1,v-w],[u0,v+w,u1,q[3]]].filter(p=>p[2]-p[0]>1 && p[3]-p[1]>1); // an open frame beside a shed, or a tank house at the end of a wing
    if (iu>.3 && iv>.3 && (base===0 || rest.length===1)) { hit=true; for (const p of rest) keep.push([p,o.d[i]]); return; }
    keep.push([q,o.d[i]]); });
  if (!hit) continue; const main=keep.length && keep[0][0]===o.r[0], size=([q])=>(q[2]-q[0])*(q[3]-q[1]); if (!main) keep.sort((a,b)=>size(b)-size(a));
  o.gone=!keep.some(([q])=>Math.min(q[2]-q[0],q[3]-q[1])>=1); o.r=keep.map(k=>k[0]); o.d=keep.map(k=>k[1]);
}
for (let i=out.length-1;i>=0;i--) if (out[i].gone) out.splice(i,1);
// ---- lines ------------------------------------------------------------------------------------
const line=(s,arr)=>arr.map(p=>at(s,p));
const keyRoute=[...line(302,[[30,195],[600,196],[1100,198],[1545,202]]),...line(291,[[420,1878],[900,1882],[1400,1890]]).map(p=>p),...line(292,[[200,1893]]),...line(303,[[110,1230],[112,1100],[128,1000],[180,840],[262,580],[350,330],[402,150]]),...line(305,[[230,1299],[330,1302],[450,1301],[560,1291],[660,1268],[760,1236],[860,1195],[950,1148],[1030,1095],[1095,1040],[1150,975],[1200,890],[1290,700],[1400,470]]),...line(295,[[719,1560],[722,1200],[724,700],[724,60]])];
const creek=[...line(295,[[1480,10],[1545,60],[1578,130],[1560,195],[1500,265],[1410,308],[1330,330],[1215,340],[1170,370],[1130,450],[1050,505],[985,540],[945,590],[912,660],[880,720],[815,778]])];
const creek2=[...line(295,[[890,1175],[960,1190],[975,1260],[985,1330],[1030,1390],[1090,1435],[1112,1490],[1080,1545],[1020,1590],[1015,1640],[1060,1690],[1095,1745],[1070,1810],[1045,1860]]),...line(306,[[300,175],[330,240],[390,300],[425,370],[430,470],[395,555],[385,690],[410,790],[415,1040],[470,1150],[500,1250],[508,1330],[470,1390],[395,1430],[360,1500],[340,1620],[338,1740]]),...line(311,[[640,250],[600,330],[582,450],[588,570],[570,690],[520,800],[455,900],[430,970],[375,1035],[325,1110],[290,1160],[235,1200],[175,1222]])];
const r2=v=>Math.round(v*100)/100, rp=a=>a.map(p=>p.map(r2));
fs.mkdirSync(outDir,{recursive:true});
const rec=[]; rec.push(JSON.stringify({kind:'terrain',coef:coef.map(c=>+c.toFixed(5)),scale:500,north:8}));
for(const k in blocks) rec.push(JSON.stringify({kind:'block',id:k,p:rp(blocks[k])})); for(const k in conj) rec.push(JSON.stringify({kind:'block',id:k,guess:1,p:rp(conj[k])}));
rec.push(JSON.stringify({kind:'line',id:'keyroute',p:rp(keyRoute)})); rec.push(JSON.stringify({kind:'line',id:'creek1',p:rp(creek)})); rec.push(JSON.stringify({kind:'line',id:'creek2',p:rp(creek2)}));
rec.push(JSON.stringify({kind:'tanks',p:rp(tanks)}));
for(const o of out) rec.push(JSON.stringify({kind:'b',b:o.b,k:o.k,...(o.m!=='frame'?{m:o.m}:{}),x:r2(o.x),z:r2(o.z),a:+o.a.toFixed(3),f:o.f,s:+o.set.toFixed(1),r:o.r.map(q=>q.map(v=>+v.toFixed(1))),...(o.d.some(q=>q.some(Boolean))?{d:o.d.map(q=>q.map(e=>e?1:0).join(''))}:{})}));
fs.writeFileSync(`${outDir}/town.json`,'[\n'+rec.join(',\n')+'\n]\n');
fs.writeFileSync(new URL('./corners.json',import.meta.url),JSON.stringify(corner));
console.log('blocks',Object.keys(blocks).length,'+',Object.keys(conj).length,'conjectural; buildings',out.length,'outside blocks',lost,'; file KB',(fs.statSync(`${outDir}/town.json`).size/1024).toFixed(0));
const area=(p)=>Math.abs(p.reduce((s,[x,y],i)=>{const[a,b]=p[(i+1)%p.length];return s+x*b-a*y;},0)/2); console.log('park area',(area(blocks.park)/4046.86).toFixed(2),'acres');
const cnt={}; out.forEach(o=>cnt[o.k]=(cnt[o.k]||0)+1); console.log(cnt);
// check map
const all=[...Object.values(blocks),...Object.values(conj)].flat(); const x0=Math.min(...all.map(p=>p[0]))-20,x1=Math.max(...all.map(p=>p[0]))+20,z0=Math.min(...all.map(p=>p[1]))-20,z1=Math.max(...all.map(p=>p[1]))+20;
let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${z0} ${x1-x0} ${z1-z0}" width="1560" height="${Math.round(1560*(z1-z0)/(x1-x0))}"><rect x="${x0}" y="${z0}" width="${x1-x0}" height="${z1-z0}" fill="#cbb994"/>`;
for(const[k,p] of [...Object.entries(blocks),...Object.entries(conj)]) svg+=`<polygon points="${p.map(q=>q.join(',')).join(' ')}" fill="${k==='park'?'#9cc98a':k==='bushrod'?'#b5d19c':k[0]==='w'?'#ddd':'#f3ecd8'}" stroke="#333" stroke-width=".6"/>`;
for(const o of out){const c=Math.cos(o.a)*57.2958; svg+=`<g transform="translate(${o.x} ${o.z}) rotate(${o.a*57.2958})">`+o.r.map((r,i)=>`<rect x="${r[0]}" y="${r[1]}" width="${r[2]-r[0]}" height="${r[3]-r[1]}" fill="${'STZIY'.includes(o.k)?'#d2691e':'F4'.includes(o.k)?'#7a4fb0':'2C3DU'.includes(o.k)?'#c33':'X-AN'.includes(o.k)?'#888':'#e0a800'}" opacity="${i?.7:1}"/>`).join('')+`<circle r="1" cx="${o.f===0?o.r[0][0]:o.f===2?o.r[0][2]:0}" cy="${o.f===1?o.r[0][1]:o.f===3?o.r[0][3]:0}" fill="#000"/></g>`;}
svg+=`<polyline points="${keyRoute.map(q=>q.join(',')).join(' ')}" fill="none" stroke="#b00" stroke-width="3"/>`; for(const c of [creek,creek2]) svg+=`<polyline points="${c.map(q=>q.join(',')).join(' ')}" fill="none" stroke="#28a" stroke-width="5"/>`;
for(const t of tanks) svg+=`<circle cx="${t[0]}" cy="${t[1]}" r="3" fill="#06c"/>`; for(const p of pts) svg+=`<circle cx="${p[0]}" cy="${p[1]}" r="2" fill="#0a0"/>`; svg+='</svg>'; if(process.argv[6]) fs.writeFileSync(process.argv[6],svg);
