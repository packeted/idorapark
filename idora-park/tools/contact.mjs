// Contact sheets of extracted buildings, for reading storey counts and uses off the survey by eye.
import fs from 'node:fs'; import { readBMP, writePNG } from './img.mjs';
const [,, dir, rawFile, outDir] = process.argv;
const all = JSON.parse(fs.readFileSync(rawFile)); all.forEach((b,i)=>b.i=i);
const list = all.filter(b=>b.area>45).sort((a,b)=>a.sheet<b.sheet?-1:a.sheet>b.sheet?1:(Math.round(a.sy/60)-Math.round(b.sy/60))||a.sx-b.sx);
const C=11,R=11,CELL=142,WIN=96;
const GL={0:[7,5,5,5,7],1:[2,6,2,2,7],2:[7,1,7,4,7],3:[7,1,3,1,7],4:[5,5,7,1,1],5:[7,4,7,1,7],6:[7,4,7,5,7],7:[7,1,2,2,2],8:[7,5,7,5,7],9:[7,5,7,1,7]};
const cache={}, sheetOf=s=>cache[s]??=readBMP(`${dir}/${s.replace(/[NSI]$/,'')}.bmp`);
const order=[]; for(let p=0;p*C*R<list.length;p++){ const W=C*CELL,H=R*CELL,rgb=Buffer.alloc(W*H*3,40);
  for(let k=0;k<C*R;k++){ const b=list[p*C*R+k]; if(!b) break; order.push(b.i); const im=sheetOf(b.sheet),X=(k%C)*CELL,Y=((k/C)|0)*CELL,s=(CELL-2)/WIN;
    for(let y=0;y<CELL-2;y++)for(let x=0;x<CELL-2;x++){ const fx=b.sx-WIN/2+x/s,fy=b.sy-WIN/2+y/s,ix=Math.floor(fx),iy=Math.floor(fy),ax=fx-ix,ay=fy-iy; for(let c=0;c<3;c++){let v=0; for(let j=0;j<2;j++)for(let i=0;i<2;i++){const px=ix+i,py=iy+j; const q=px<0||py<0||px>=im.w||py>=im.h?0:im.rgb[(py*im.w+px)*3+c]; v+=q*(i?ax:1-ax)*(j?ay:1-ay);} rgb[((Y+y)*W+X+x)*3+c]=Math.min(255,v*1.35);} }
    if(k%C===0||true){ const t=String(k%C===0?((k/C)|0)+1:''); let ox=X+2; for(const ch of t){GL[ch].forEach((row,j)=>{for(let i=0;i<3;i++)if(row>>(2-i)&1)for(let q=0;q<4;q++)for(let z=0;z<4;z++){const o=((Y+2+j*4+q)*W+ox+i*4+z)*3;rgb[o]=230;rgb[o+1]=0;rgb[o+2]=0;}});ox+=16;} } }
  writePNG(`${outDir}/k${p}.png`,{w:W,h:H,rgb}); }
fs.writeFileSync(`${outDir}/order.json`,JSON.stringify(order)); console.log(list.length,'cells',Math.ceil(list.length/C/R),'sheets');
