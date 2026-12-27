// Every surface in the park is painted by this shader at load time into one texture array:
//   A = colour (rgb) + paint mask (a: 1 takes the tint, 0 keeps its own colour)
//   B = normal xy, roughness, metalness
import * as THREE from './three.js';
/** layer name -> [index, tile size in metres] */
const def = [['PAINT', 2], ['CLAP', .915], ['SHINGLE', 1.2], ['ROOF', 1.28], ['TILE', 1], ['CAST', 1], ['STUCCO', 2.4], ['BRICK', .86], ['PLANK', 1.2], ['TIMBER', 1.2],
  ['CONC', 3], ['CORR', .8], ['STEEL', 1], ['CANVAS', 1], ['GOLD', 1], ['BARK', 1], ['ROCK', 5], ['VGROOVE', .6], ['WINDOW', 1], ['RATTAN', .3], ['SCALE', .9], ['TARROOF', 2], ['BULB', 1], ['CLOTH', .4], ['LATTICE', .9],
  ['DIRT', 3], ['MACADAM', 3], ['WALK', 2.4], ['LAWN', 1.6], ['DRY', 2], ['PARKWALK', 3], ['BASALT', 1.2], ['GRAVEL', 1.6], ['SOIL', 1.6], ['LEAFLIT', 2], ['ENAMEL', 1], ['HIDE', .4], ['SHAKE', 2.54], ['CEDAR', .6], ['CRAG', 19]];
export const L = {}, SIZE = []; def.forEach(([n, s], i) => { L[n] = i; SIZE[i] = s; });
export const LAYERS = def.length;

export const NOISE = /* glsl */`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p,vec2 per){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 #define W(a) h21(mod(i+a,per)+.5)
 return mix(mix(W(vec2(0)),W(vec2(1,0)),f.x),mix(W(vec2(0,1)),W(vec2(1,1)),f.x),f.y);}
float fbm(vec2 p,vec2 per){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p,per);p*=2.;per*=2.;p+=per*.137;a*=.5;}return s/.97;}
vec3 wor(vec2 p,vec2 per){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,per),o=h22(c+7.3);vec2 r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h21(c+3.7);}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),id);}
`;
const FRAG = /* glsl */`precision highp float;precision highp int;varying vec2 vUv;uniform int K;uniform int PASS;uniform float RES;uniform sampler2D FACE;
${NOISE}
// short fibres lying at random: returns (coverage, brightness id)
vec2 fib(vec2 u,float n,float sd,float w){vec2 p=u*n,i=floor(p),f=fract(p),o=vec2(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,vec2(n))+sd*17.;vec2 r=h22(c),q=f-g-r;float a=h21(c+5.1)*6.2832;vec2 d=vec2(cos(a),sin(a));float t=clamp(dot(q,d),-.75,.75);float k=length(q-d*t-vec2(-d.y,d.x)*.12*(t*t*2.-.5)*(h21(c+2.2)-.5)*2.);float m=smoothstep(w,w*.35,k*(1.+.5*abs(t)));if(m>o.x)o=vec2(m,h21(c+9.4));}return o;}
struct M{vec3 c;float h;float r;float m;float p;};
// a row of shingles: returns (distance to side gap, id, butt offset)
vec3 shing(float x,float row,float n){float X=x*n,i=floor(X),f=fract(X);
 #define J(k) (.42*(h21(vec2(mod(k,n),row)+1.7)-.5))
 float a=J(i),b=J(i+1.);float id=i;float l=f-a,r=1.+b-f;if(l<0.){id=i-1.;r=-l;l=f+1.-J(i-1.);}else if(r<0.){id=i+1.;l=-r;r=2.+J(i+2.)-f;}
 id=mod(id,n);return vec3(min(l,r)/n,h21(vec2(id,row+9.)),h21(vec2(id,row+31.)));}
M mat(vec2 u){M o;o.c=vec3(.85);o.h=0.;o.r=.7;o.m=0.;o.p=1.;vec2 P1=vec2(1);
 float g=fbm(u*8.,vec2(8)),fine=fbm(u*64.,vec2(64));
 if(K==0){ float br=vn(vec2(u.x*90.,u.y*6.),vec2(90,6));o.h=br*.012+fine*.02;o.c=vec3(.93)*(.96+.05*g+.02*br);float ch=smoothstep(.90,.95,fbm(u*22.+3.,vec2(22)))*.6;o.p=1.-ch;o.c=mix(o.c,vec3(.42,.35,.28)*(.7+.5*br),ch);o.h-=ch*.03;o.r=mix(.52,.9,ch)+.08*g;}
 else if(K==1){ float y=u.y*8.,r=floor(y),f=fract(y);float gr=vn(vec2(u.x*14.,y*22.),vec2(14,176));float j=h11(r+2.),dx=abs(fract(u.x-j+.5)-.5);float seam=1.-smoothstep(.0008,.0026,dx);
   o.h=(1.-f*.92)*.26+gr*.012-seam*.09;float sh=smoothstep(.86,1.,f);float bd=h11(r+17.);
   float wear=smoothstep(.70,.92,fbm(vec2(u.x*10.,u.y*26.),vec2(10,26))+.09*smoothstep(.2,0.,f)+.05*seam)*.7;
   o.c=vec3(.93)*(.955+.045*bd)*(.97+.05*g);o.c=mix(o.c,vec3(.50,.44,.37)*(.7+.6*gr),wear);o.p=1.-wear;o.c*=1.-.52*sh;o.c*=1.-.55*seam;o.r=mix(.55,.92,wear)+.08*g;}
 else if(K==2||K==3||K==20){ float n=K==3?10.:8.;float y=u.y*n,r=floor(y),f=fract(y);vec3 s=shing(u.x+h11(r)*0.,r,K==3?10.:9.);float butt=(s.z-.5)*(K==3?.16:.07);float f2=f+butt;if(f2<0.){r=mod(r-1.,n);f2+=1.;s=shing(u.x,r,K==3?10.:9.);}f2=min(f2,.999);
   if(K==20){float sc=8.;float X=u.x*sc+mod(r,2.)*.5,id=floor(X),fx=fract(X)-.5;float edge=.5-sqrt(max(0.,.25-fx*fx));float ff=f-edge*.9;if(ff<0.){r=mod(r-1.,n);X=u.x*sc+mod(r,2.)*.5;id=floor(X);fx=fract(X)-.5;ff+=1.;}s=vec3(.1,h21(vec2(mod(id,sc),r)),0.);f2=clamp(ff,0.,.999);}
   float gap=K==20?0.:1.-smoothstep(.0012,.0045,s.x);float gr=vn(vec2(u.x*150.,u.y*9.+s.y*20.),vec2(150,1000.));
   o.h=(1.-f2*.95)*(K==3?.34:.26)+(s.y-.5)*.05+gr*.03-gap*.18;float sh=smoothstep(.84,1.,f2);
   if(K==3){vec3 w=mix(vec3(.36,.31,.27),vec3(.52,.49,.45),s.y);w=mix(w,vec3(.44,.30,.21),step(.86,s.z)*.6);o.c=w*(.72+.42*gr)*(.85+.3*g);o.c=mix(o.c,vec3(.27,.30,.16),smoothstep(.62,.82,g)*.45*smoothstep(.5,0.,f2));o.p=.55;o.r=.93;}
   else {float wear=smoothstep(.72,.92,fbm(u*vec2(12.,20.),vec2(12,20)));o.c=vec3(.9)*(.86+.18*s.y)*(.93+.1*gr);o.c=mix(o.c,vec3(.45,.38,.31),wear*.7);o.p=1.-wear*.6;o.r=.8;}
   o.c*=1.-.6*sh;o.c*=1.-.6*gap;}
 else if(K==4){ float X=u.x*4.,cx=fract(X),r=floor(u.y*3.+(floor(X)*.0));float y=u.y*3.,f=fract(y);r=mod(floor(y),3.);float id=h21(vec2(mod(floor(X),4.),r)+4.);float cov=cx<.58?1.:0.;float t=cov>.5?(cx/.58)*2.-1.:((cx-.58)/.42)*2.-1.;
   float pr=cov>.5?.30+.62*sqrt(max(0.,1.-t*t)):.26*t*t;float f2=f+(cov>.5?0.:.12);float id2=h21(vec2(mod(floor(X),4.)+(cov>.5?0.:9.),mod(floor(y+(cov>.5?0.:.12)),3.)));f2=fract(f2);o.h=pr*.62+(1.-f2)*.10;
   vec3 a=mix(vec3(.66,.27,.15),vec3(.78,.42,.25),id2);a=mix(a,vec3(.50,.20,.13),step(.8,id));o.c=a*(.78+.35*g)*(.92+.12*fine);o.c*=1.-.5*smoothstep(.93,1.,f2);o.c*=cov>.5?1.:mix(.42,.8,abs(t)*0.+.4);o.c=mix(o.c,vec3(.32,.31,.22),smoothstep(.6,.85,g)*.3);o.p=.25;o.r=.82;}
 else if(K==5){ vec3 w=wor(u*46.,vec2(46)),w2=wor(u*92.+3.,vec2(92));o.h=(1.-w.x)*.10+(1.-w2.x)*.035+g*.05;o.c=vec3(.90)*(.80+.18*(1.-w.x)+.06*g);o.c*=.95+.1*w.z;o.r=.95;}
 else if(K==6){ float t=fbm(u*22.,vec2(22));o.h=t*.045+fine*.012;o.c=vec3(.93)*(.93+.07*t);float st=smoothstep(.62,.95,vn(vec2(u.x*9.,u.y*2.),vec2(9,2)))*.045;o.c*=1.-st;vec2 cq=u+.075*(vec2(fbm(u*5.+3.,vec2(5)),fbm(u*5.+8.,vec2(5)))-.5)+.012*(vec2(vn(u*40.,vec2(40)),vn(u*40.+5.,vec2(40)))-.5);vec3 cw=wor(cq*3.,vec2(3));float ck=smoothstep(.60,.86,vn(u*4.+1.,vec2(4)));float cr=(1.-smoothstep(.003,.006+.012*ck,cw.y-cw.x))*ck;o.c*=1.-.17*cr;o.h-=cr*.010;o.r=.88;}
 else if(K==7){ vec2 q=vec2(u.x*4.,u.y*12.);float r=floor(q.y);q.x+=mod(r,2.)*.5;vec2 i=vec2(mod(floor(q.x),4.),r),f=fract(q);float id=h21(i+2.);vec2 e=min(f,1.-f)*vec2(.215,.0717);float mo=1.-smoothstep(.0035,.0065,min(e.x,e.y)+.0016*(vn(u*60.,vec2(60))-.5));
   vec3 a=mix(vec3(.50,.27,.21),vec3(.61,.37,.29),id);a=mix(a,vec3(.39,.23,.20),step(.84,h21(i+8.)));o.c=a*(.8+.35*fine);o.c=mix(o.c,vec3(.68,.64,.57)*(.8+.3*fine),mo);o.p=.18*(1.-mo);o.h=(1.-mo)*.05+fine*.025*(1.-mo)+id*.012;o.r=.9;}
 else if(K==8){ float y=u.y*8.,r=floor(y),f=fract(y);float gr=vn(vec2(u.x*7.+h11(r)*5.,y*13.),vec2(7,1000.))*.6+vn(vec2(u.x*22.,y*30.),vec2(22,240))*.4;float gp=1.-smoothstep(.015,.045,min(f,1.-f));float j=h11(r+5.),dx=abs(fract(u.x-j+.5)-.5);float se=1.-smoothstep(.001,.003,dx);float nl=1.-smoothstep(.0022,.0034,length(vec2(abs(dx-.016),(abs(f-.5)-.27)*.125)));
   vec3 w=mix(vec3(.62,.54,.45),vec3(.80,.73,.63),h11(r+3.));o.c=w*(.74+.42*gr)*(.9+.18*g);o.c*=1.-.8*max(gp,se);o.c=mix(o.c,vec3(.16,.13,.11),nl);o.h=.08+gr*.03-max(gp,se)*.09+h11(r+8.)*.012;o.p=.72;o.r=.86;}
 else if(K==9){ float gr=vn(vec2(u.x*5.,u.y*46.),vec2(5,46))*.55+vn(vec2(u.x*16.,u.y*130.),vec2(16,130))*.45;float ck=smoothstep(.84,.92,vn(vec2(u.x*3.,u.y*30.)+4.,vec2(3,30)))*.7;float pe=.8*smoothstep(.78,.96,fbm(vec2(u.x*7.,u.y*22.),vec2(7,22)));o.c=mix(vec3(.90)*(.92+.08*gr),vec3(.47,.41,.35)*(.62+.6*gr),pe);o.p=1.-.6*pe;o.c*=1.-.45*ck;o.h=gr*.045-ck*.05-pe*.008;o.r=.86;}
 else if(K==10){ float a=fbm(u*5.,vec2(5)),b=fbm(u*28.,vec2(28));o.c=vec3(.70,.685,.65)*(.80+.24*a)*(.94+.1*b);vec3 w=wor(u*5.,vec2(5));float cr=(1.-smoothstep(.002,.008,w.y-w.x+.02*(b-.5)))*smoothstep(.62,.80,vn(u*3.+2.,vec2(3)));o.c*=1.-.22*cr;o.h=b*.02+fine*.015-cr*.008;o.p=.6;o.r=.92;}
 else if(K==11){ float s=sin(u.x*62.83185);float ru=0.;o.h=s*.075+.08;o.c=mix(vec3(.60,.62,.63)*(.86+.2*g),vec3(.40,.21,.11)*(.7+.6*fine),ru);o.p=(1.-ru)*.8;o.r=mix(.46,.92,ru);o.m=.75*(1.-ru);}
 else if(K==12){ o.h=fbm(u*36.,vec2(36))*.012;float ru=smoothstep(.78,.88,fbm(u*13.,vec2(13)))*.7;o.c=mix(vec3(.93)*(.96+.05*g),vec3(.36,.19,.11),ru);o.p=1.-ru;o.r=mix(.42,.9,ru)+.1*g;o.m=0.;}
 else if(K==13){ float we=.5+.25*sin(u.x*1256.)+.25*sin(u.y*1256.);float fo=fbm(u*vec2(4.,3.),vec2(4,3));o.h=fo*.10+we*.004;o.c=vec3(.93)*(.86+.14*fo)*(.97+.03*we);float st=smoothstep(.62,.80,fbm(u*vec2(7.,5.)+2.,vec2(7,5)));o.c=mix(o.c,o.c*vec3(.82,.76,.64),st*.5);o.r=.93;}
 else if(K==14){ o.h=fbm(u*20.,vec2(20))*.02;o.c=vec3(.98)*(.90+.1*g);o.r=.28+.18*g;o.m=1.;}
 else if(K==15){ vec2 q=vec2(u.x*7.,u.y*2.5);float wv=fbm(u*vec2(6.,4.),vec2(6,4));q.x+=(wv-.5)*1.6;float a=vn(q*vec2(2.,1.),vec2(14,2.5*2.)),b=abs(fbm(vec2(u.x*16.+(wv-.5)*2.,u.y*5.),vec2(16,5))-.5)*2.;float fur=smoothstep(.02,.34,b);float fi=vn(vec2(u.x*70.,u.y*12.),vec2(70,12));o.h=fur*.34+fi*.05+a*.08;o.c=mix(vec3(.30,.24,.19),vec3(.62,.55,.47),fur*.75+fi*.25)*(.8+.35*a);o.r=.95;o.p=.7;}
 else if(K==16){ float a=1.-abs(fbm(u*4.,vec2(4))*2.-1.),b=1.-abs(fbm(u*9.+5.,vec2(9))*2.-1.);vec3 w=wor(u*6.,vec2(6));o.h=a*.55+b*.22+w.x*.25+fine*.03;o.c=mix(vec3(.40,.36,.32),vec3(.72,.66,.57),clamp(a*.7+b*.3,0.,1.))*(.72+.45*w.x)*(.9+.2*fine);o.c=mix(o.c,vec3(.42,.44,.30),smoothstep(.60,.8,fbm(u*5.+8.,vec2(5)))*.4);o.p=.7;o.r=.95;}
 else if(K==17){ float X=u.x*8.,f=fract(X);float gv=1.-smoothstep(0.,.055,min(f,1.-f));float bd=1.-smoothstep(.0,.03,abs(f-.5)-.012);float gr=vn(vec2(u.x*70.,u.y*5.),vec2(70,5));o.h=.05-gv*.05-bd*.014+gr*.006;o.c=vec3(.93)*(.95+.05*h11(floor(X)))*(.97+.04*gr);o.c*=1.-.5*gv-.16*bd;o.r=.5;}
 else if(K==19){ vec2 q=u*12.;vec2 i=floor(q),f=fract(q);float od=mod(i.x+i.y,2.);float s=od>.5?f.x:f.y,t=od>.5?f.y:f.x;float strand=abs(sin(t*3.14159*3.));o.h=(sin(s*3.14159))*.05+strand*.02;o.c=mix(vec3(.48,.33,.17),vec3(.80,.63,.38),strand)*(.65+.4*sin(s*3.14159));o.p=.5;o.r=.6;}
 else if(K==21){ vec3 w=wor(u*52.,vec2(52));o.h=(1.-w.x)*.06;o.c=mix(vec3(.20,.19,.18),vec3(.44,.42,.39),w.z)*(.7+.4*g);o.p=.6;o.r=.97;}
 else if(K==22){ o.c=vec3(1.);o.r=.3;}
 else if(K==23){ vec2 q=u*60.;float we=mod(floor(q.x)+floor(q.y),2.);o.h=we*.010+fbm(u*3.,vec2(3))*.05;o.c=vec3(.93)*(.93+.07*we)*(.95+.08*g);o.r=.92;}
 else if(K==24){ vec2 q=vec2(u.x+u.y,u.x-u.y)*6.;vec2 f=abs(fract(q)-.5);float a=step(f.x,.17),b=step(f.y,.17);o.p=max(a,b);o.h=a*.03+b*.018;o.c=vec3(.9)*(.93+.07*g)*(a>.5?1.:.86);o.r=.7;}
 else if(K==25||K==26){ float a=fbm(u*6.,vec2(6)),b=fbm(u*30.+2.,vec2(30));vec3 w=wor(u*44.,vec2(44)),w2=wor(u*22.+5.,vec2(22));float pb=smoothstep(.34,.22,w.x)*step(.62,w.z),pc=smoothstep(.36,.24,w2.x)*step(.86,w2.z);
   if(K==25){o.c=mix(vec3(.46,.37,.27),vec3(.64,.54,.41),a)*(.84+.24*b);o.c=mix(o.c,vec3(.62,.57,.50)*(.7+.5*w.z),max(pb*.7,pc));float du=step(.985,h21(floor(u*70.)))*0.;o.c*=1.-.4*du;o.h=a*.10+b*.04+pb*.035+pc*.07;}
   else {o.c=mix(vec3(.42,.38,.325),vec3(.555,.51,.44),a)*(.86+.24*b);o.c=mix(o.c,mix(vec3(.38,.36,.33),vec3(.60,.56,.50),w.z),smoothstep(.40,.25,w.x)*.40);o.h=a*.05+(1.-w.x)*.05+pc*.03;}
   o.p=.3;o.r=.97;}
 else if(K==27||K==30){ float a=fbm(u*4.,vec2(4)),b=fbm(u*40.,vec2(40));if(K==27){o.c=vec3(.69,.665,.62)*(.84+.2*a)*(.93+.12*b);vec3 w=wor(u*3.,vec2(3));float cr=(1.-smoothstep(.003,.010,w.y-w.x))*step(.55,vn(u*2.+1.,vec2(2)));o.c*=1.-.5*cr;o.h=b*.018+fine*.012-cr*.04;}
   else {vec3 w=wor(u*70.,vec2(70));o.c=mix(vec3(.60,.565,.51),vec3(.73,.695,.63),a)*(.86+.2*w.z)*(.94+.1*b);o.h=(1.-w.x)*.018+a*.03;}o.p=.3;o.r=.93;}
 else if(K==28){ float a=fbm(u*5.,vec2(5));o.c=vec3(.105,.135,.055)*(.7+.6*a);o.h=0.;for(int i=0;i<7;i++){float k=float(i);vec2 q=fib(u,18.+4.*k,k,.13);vec3 bl=mix(vec3(.185,.25,.095),vec3(.37,.43,.215),q.y)*(.62+.10*k);bl=mix(bl,vec3(.60,.55,.30),step(.93,q.y)*.7);o.c=mix(o.c,bl,q.x);o.h=max(o.h,q.x*(.05+.022*k));}o.c*=.80+.34*a;o.p=.2;o.r=.95;}
 else if(K==29){ float a=fbm(u*4.,vec2(4));float bare=smoothstep(.54,.68,fbm(u*6.+3.,vec2(6)));o.c=mix(vec3(.34,.27,.17),vec3(.47,.38,.27),fine)*(.8+.4*a);o.h=0.;for(int i=0;i<7;i++){float k=float(i);vec2 q=fib(u,13.+4.*k,k+20.,.10);float on=q.x*(1.-bare*step(k*.12,h11(k+q.y*7.)));vec3 bl=mix(vec3(.56,.46,.27),vec3(.86,.77,.53),q.y)*(.68+.07*k);bl=mix(bl,vec3(.40,.44,.20),step(.88,q.y)*.75);o.c=mix(o.c,bl,on);o.h=max(o.h,on*(.05+.022*k));}o.c*=.84+.28*a;o.p=.2;o.r=.96;}
 else if(K==31){ vec2 q=vec2(u.x*6.,u.y*10.);float r=floor(q.y);q.x+=mod(r,2.)*.5;vec2 i=vec2(mod(floor(q.x),6.),r),f=fract(q);vec2 e=min(f,1.-f)*vec2(.2,.12);float d=min(e.x,e.y)+.006*(vn(u*30.,vec2(30))-.5);float s=smoothstep(.004,.022,d);float id=h21(i+6.);o.c=mix(vec3(.40,.35,.28)*(.8+.3*fine),mix(vec3(.27,.27,.28),vec3(.43,.42,.41),id)*(.78+.4*g),smoothstep(.002,.012,d));o.h=s*.14+id*.03;o.p=.2;o.r=mix(.95,.62,s);}
 else if(K==32){ vec3 w=wor(u*40.,vec2(40)),w2=wor(u*18.+3.,vec2(18));o.c=mix(vec3(.50,.44,.35),vec3(.76,.70,.60),w.z)*(.62+.5*smoothstep(.6,.1,w.x));o.c=mix(o.c,vec3(.55,.52,.47)*(.8+.3*w2.z),step(.75,w2.z)*smoothstep(.42,.3,w2.x));o.h=(1.-w.x)*.10+step(.75,w2.z)*smoothstep(.45,.2,w2.x)*.10;o.p=.3;o.r=.95;}
 else if(K==33||K==34){ float a=fbm(u*7.,vec2(7)),b=fbm(u*26.,vec2(26));o.c=mix(vec3(.17,.12,.08),vec3(.34,.25,.17),b)*(.75+.4*a);o.h=b*.16+a*.1;if(K==34){vec3 w=wor(u*20.,vec2(20)),w2=wor(u*27.+4.,vec2(27));float lf=smoothstep(.42,.30,w.x)*step(.35,w.z),l2=smoothstep(.42,.30,w2.x)*step(.45,w2.z);o.c=mix(o.c,mix(vec3(.38,.25,.12),vec3(.62,.50,.27),w.z),lf*.9);o.c=mix(o.c,mix(vec3(.34,.30,.14),vec3(.55,.40,.22),w2.z),l2*.9);o.h+=max(lf,l2)*.08;}o.p=.2;o.r=.96;}
 else if(K==35){ o.c=vec3(.95)*(.985+.03*g);o.h=fbm(u*5.,vec2(5))*.010+fine*.0015;o.r=.46+.10*g;}
 else if(K==36){ float s=vn(vec2(u.x*150.,u.y*11.+fbm(u*4.,vec2(4))*3.),vec2(150,11)),t=vn(vec2(u.x*64.,u.y*7.),vec2(64,7)),b=fbm(u*3.,vec2(3));o.h=s*.007+t*.006;o.c=vec3(.97)*(.89+.07*s+.06*t)*(.93+.12*b);o.r=.66+.10*(1.-s);}
 // wall shingles laid 4.7 inches to the weather, of random widths and very mixed tone, as on the bungalow photographed at 5965 Shattuck
 else if(K==37){ float y=u.y*20.,r=floor(y),f=fract(y);vec3 s=shing(u.x,r,14.);float f2=f+(s.z-.5)*.05;if(f2<0.){r=mod(r-1.,20.);f2+=1.;s=shing(u.x,r,14.);}f2=min(f2,.999);
   float gap=1.-smoothstep(.0007,.0024,s.x),gr=vn(vec2(u.x*300.,u.y*16.+s.y*20.),vec2(300,1000.)),t=h21(vec2(s.y*61.,r+3.));
   o.h=(1.-f2*.95)*.30+(s.y-.5)*.06+gr*.03-gap*.20;o.c=vec3(.90)*mix(.86,1.10,t*t*(3.-2.*t))*(.88+.18*gr)*(.93+.12*g)*mix(vec3(1.02,1.,.97),vec3(.98,1.,1.02),s.z);o.p=1.;o.r=.88;
   o.c*=1.-.62*smoothstep(.85,1.,f2);o.c*=1.-.62*gap;}
 else if(K==38){ float a=vn(vec2(u.x*3.,u.y*58.),vec2(3,58)),b=vn(vec2(u.x*7.,u.y*170.),vec2(7,170)),d=vn(vec2(u.x*2.,u.y*9.),vec2(2,9));o.h=a*.030+b*.018;o.c=vec3(.90)*(.88+.06*a+.08*b)*(.96+.07*d);o.r=.90;}
 // the front of the Mountain Slide, out of a picture: relief on its left half (white is 8 cm out), paint on its right half
 else if(K==39){ vec2 q=vec2(clamp(u.x,.002,.998)*.5,u.y);o.h=(texture2D(FACE,q).r-.5)*.105;o.c=vec3(.88)*(.5+texture2D(FACE,q+vec2(.5,0.)).r);o.r=.88;}
 return o;}
void main(){vec2 u=vUv;M a=mat(u);if(PASS==0){gl_FragColor=vec4(clamp(a.c,0.,1.),a.p);return;}
 float e=1./RES;M x=mat(fract(u+vec2(e,0))),y=mat(fract(u+vec2(0,e))),x0=mat(fract(u-vec2(e,0))),y0=mat(fract(u-vec2(0,e)));float k=RES*.08;vec2 n=-vec2(x.h-x0.h,y.h-y0.h)*.5*k;n/=sqrt(1.+dot(n,n));gl_FragColor=vec4(n*.5+.5,clamp(a.r,.04,1.),a.m);}`;

/** Paint the arrays. Returns {albedo, normal} textures. */
export function makeTextures(renderer, face, res = 512) {
  const pic = face ? new THREE.Texture(face) : new THREE.DataTexture(Uint8Array.of(128, 128, 128, 255), 1, 1); pic.colorSpace = THREE.NoColorSpace; pic.needsUpdate = true;
  const mk = () => { const rt = new THREE.WebGLArrayRenderTarget(res, res, LAYERS, { depthBuffer: false }); const t = rt.texture; t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.generateMipmaps = false; return rt; };
  const A = mk(), B = mk();
  const m = new THREE.ShaderMaterial({ uniforms: { K: { value: 0 }, PASS: { value: 0 }, RES: { value: res }, FACE: { value: pic } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FRAG, depthTest: false, depthWrite: false });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), s = new THREE.Scene(), c = new THREE.Camera(); q.frustumCulled = false; s.add(q);
  for (const [i, rt] of [[0, A], [1, B]]) for (let k = 0; k < LAYERS; k++) { m.uniforms.K.value = k; m.uniforms.PASS.value = i; if (k === LAYERS - 1) rt.texture.generateMipmaps = true; renderer.setRenderTarget(rt, k); renderer.render(s, c); }
  renderer.setRenderTarget(null); m.dispose(); pic.dispose(); q.geometry.dispose();
  return { albedo: A.texture, normal: B.texture };
}
