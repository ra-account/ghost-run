// Satellite water temperature, temperature breaks and suggested spots.
// Source: NASA MODIS Aqua sea surface temperature, 1 km, two passes a day, from NASA GIBS.
// Clouds are filled from NASA JPL's MUR analysis, a gap-free daily map. Real readings always win.
// Pictures are read back into temperatures with NASA's own color key (0.15 C a step).
{
const LUT=new Map("43,0,26 45,0,28 48,0,31 51,0,34 53,0,36 56,0,39 59,0,43 63,1,46 66,1,50 69,1,53 72,1,57 75,2,61 78,2,65 81,2,69 85,2,73 88,2,77 91,3,81 95,3,85 98,3,89 101,3,93 105,4,97 108,4,102 112,5,106 115,5,110 118,6,113 120,6,115 121,6,117 122,6,119 121,6,119 120,7,119 117,7,117 114,7,116 111,7,114 107,8,112 103,8,110 98,8,108 94,8,105 90,9,103 86,9,101 81,9,99 77,9,97 73,10,94 69,10,92 65,10,90 61,10,88 57,10,86 53,11,84 48,11,81 44,11,79 40,11,77 37,12,76 34,13,75 32,14,75 30,16,77 30,18,78 30,20,81 30,22,84 30,24,87 30,26,90 31,28,93 30,30,96 30,33,99 31,35,102 31,37,105 31,39,108 31,42,112 31,44,115 31,46,118 31,48,121 31,50,124 31,53,127 31,55,130 32,57,133 32,59,136 32,61,139 32,64,142 32,66,145 32,68,148 32,70,151 33,73,155 33,75,158 33,78,161 33,81,164 34,84,167 34,87,170 35,90,173 35,93,176 36,96,179 36,100,182 37,103,185 37,106,187 38,110,190 38,113,194 39,117,197 40,120,200 40,123,203 41,127,206 41,130,209 42,133,212 42,136,215 42,139,218 43,142,221 43,146,224 44,149,227 44,152,230 45,156,233 46,159,236 46,163,239 47,166,242 48,170,245 48,172,244 47,173,240 46,174,232 45,174,222 43,173,208 41,171,191 39,168,171 37,166,152 35,164,133 32,163,113 30,163,93 27,165,72 25,167,53 26,170,37 28,175,23 32,179,13 38,183,6 45,187,1 55,190,0 66,194,0 76,197,0 87,201,0 98,204,0 109,207,0 120,211,0 131,215,0 142,218,0 153,222,0 165,225,0 176,229,0 187,232,0 197,236,0 208,239,0 219,243,0 229,246,0 237,247,0 243,247,0 248,245,0 252,243,0 254,239,0 255,234,0 255,228,0 255,223,0 255,217,0 255,212,0 255,206,0 255,201,0 255,196,0 255,191,0 255,185,0 255,180,0 255,175,0 255,170,0 255,164,0 255,159,0 255,153,0 255,148,0 255,142,0 255,137,0 255,131,0 254,126,0 253,122,0 252,117,0 251,113,0 250,109,0 248,106,0 246,102,0 244,98,0 242,95,0 240,91,0 238,87,0 236,83,0 234,80,0 232,76,0 230,73,0 228,69,0 226,66,0 224,62,0 222,59,0 220,55,0 218,51,0 216,48,0 213,45,0 210,42,0 206,39,0 202,37,0 197,34,0 192,32,0 187,31,0 181,29,0 176,27,0 171,25,0 166,23,0 161,21,0 156,20,0 151,18,0 145,16,0 140,14,0 135,12,0 130,10,0 124,8,0 120,7,0 115,5,0 110,3,0 107,2,0".split(' ').map((c,i)=>{const [r,g,b]=c.split(',').map(Number);return [r<<16|g<<8|b,i<1?31.5:(i-1)*.27+32.135]}));
const W=404,H=320,X0=60,Y0=62,N=W*H,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const BOX='-7947004.96,4736649.77,-7452916.01,5128007.35';
const load=(src,cors)=>new Promise((ok,no)=>{const i=new Image();if(cors)i.crossOrigin='anonymous';const t=setTimeout(no,15000);i.onload=()=>{clearTimeout(t);ok(i)};i.onerror=()=>{clearTimeout(t);no()};i.src=src});
/* one picture to degrees F, 0 where cloud hid the water */
function read(img){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);const d=g.getImageData(0,0,W,H).data,v=new Float32Array(N);for(let i=0;i<N;i++)if(d[i*4+3]>250)v[i]=LUT.get(d[i*4]<<16|d[i*4+1]<<8|d[i*4+2])||0;return clean(v)}
/* cloud edges read cold, so drop cells beside a gap, then take a 3 by 3 median */
function clean(v){const a=new Float32Array(N),o=new Float32Array(N);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!v[i])continue;let n=0;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++)if(v[i+q*W+p])n++;if(n>=7)a[i]=v[i]}
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!a[i])continue;const s=[];for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const z=a[i+q*W+p];if(z)s.push(z)}if(s.length>3){s.sort((m,n)=>m-n);o[i]=s[s.length>>1]}}return o}
/* a break: degrees F of change across 6 cells, about 3 nautical miles, inside one pass only */
function fronts(v,thr=2){const g=new Float32Array(N),dir=new Float32Array(N),f=new Uint8Array(N),R=3,m=(x,y,h)=>{let s=0,n=0;for(let k=-1;k<2;k++){const z=h?v[(y+k)*W+x]:v[y*W+x+k];if(z){s+=z;n++}}return n>1?s/n:0};
 for(let y=R+1;y<H-R-1;y++)for(let x=R+1;x<W-R-1;x++){const i=y*W+x;if(!v[i])continue;const a=m(x-R,y,1),b=m(x+R,y,1),c=m(x,y-R,0),d=m(x,y+R,0);if(!a||!b||!c||!d)continue;const gx=b-a,gy=d-c;g[i]=Math.hypot(gx,gy);dir[i]=Math.atan2(gy,gx)}
 for(let y=R+2;y<H-R-2;y++)for(let x=R+2;x<W-R-2;x++){const i=y*W+x;if(g[i]<thr)continue;const dx=Math.round(Math.cos(dir[i])),dy=Math.round(Math.sin(dir[i]));if(g[i]>=g[i+dy*W+dx]&&g[i]>=g[i-dy*W-dx])f[i]=1}
 /* drop specks shorter than 6 cells */
 const seen=new Uint8Array(N);for(let i=0;i<N;i++){if(!f[i]||seen[i])continue;const q=[i];seen[i]=1;for(let k=0;k<q.length;k++)for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const j=q[k]+b*W+a;if(j>=0&&j<N&&f[j]&&!seen[j]){seen[j]=1;q.push(j)}}if(q.length<6)for(const j of q)f[j]=0}
 return {g,dir,f}}
/* ---- smoothing helpers ---- */
const kern=s=>{const r=Math.ceil(s*2.6),k=[];let t=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/2/s/s);k.push(v);t+=v}return k.map(v=>v/t)};
function gauss(a,s){const k=kern(s),r=k.length>>1,t=new Float32Array(N),o=new Float32Array(N);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=0;for(let i=-r;i<=r;i++){const q=x+i;if(q>=0&&q<W)v+=a[y*W+q]*k[i+r]}t[y*W+x]=v}
 for(let y=0;y<H;y++)for(let i=-r;i<=r;i++){const q=y+i;if(q<0||q>=H)continue;const w=k[i+r],A=y*W,B=q*W;for(let x=0;x<W;x++)o[A+x]+=t[B+x]*w}return o}
/* wide blur: three running averages */
function wide(a,r){let p=a;for(let n=0;n<3;n++){const t=new Float32Array(N),o=new Float32Array(N),w=2*r+1;for(let y=0;y<H;y++){let s=0;const A=y*W;for(let x=-r;x<W;x++){if(x+r<W)s+=p[A+x+r];if(x-r-1>=0)s-=p[A+x-r-1];if(x>=0)t[A+x]=s/w}}
 for(let x=0;x<W;x++){let s=0;for(let y=-r;y<H;y++){if(y+r<H)s+=t[(y+r)*W+x];if(y-r-1>=0)s-=t[(y-r-1)*W+x];if(y>=0)o[y*W+x]=s/w}}p=o}return p}
/* spread readings into gaps: fine detail where there is data, broader averages away from it */
function spreadOut(v,m){const L=[[gauss(v,1.35),gauss(m,1.35),1],[gauss(v,3.4),gauss(m,3.4),.05],[wide(v,9),wide(m,9),.0006]],o=new Float32Array(N),c=new Float32Array(N);for(let i=0;i<N;i++){let a=0,b=0;for(const [p,q,w] of L){a+=p[i]*w;b+=q[i]*w}o[i]=b>1e-7?a/b:0;c[i]=b}return [o,c]}
/* the gap-free map: same color key, land filled from its neighbors */
function readMur(img){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);const d=g.getImageData(0,0,W,H).data,v=new Float32Array(N),m=new Float32Array(N);let n=0;for(let i=0;i<N;i++){const t=d[i*4+3]>250&&LUT.get(d[i*4]<<16|d[i*4+1]<<8|d[i*4+2]);if(t){v[i]=t;m[i]=1;n++}}if(n<N*.5)return null;
 const [o]=spreadOut(v,m),s=gauss(v,1.6),t=gauss(m,1.6);for(let i=0;i<N;i++)o[i]=t[i]>.6?s[i]/t[i]:o[i];return o}
const STOPS=[[9,20,78],[26,62,186],[40,120,236],[38,196,232],[30,232,170],[112,232,28],[222,240,20],[250,200,52],[246,138,38],[236,80,20],[180,40,12],[94,20,8]];
const url=(lay,t)=>'https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS='+lay+'&CRS=EPSG:3857&BBOX='+BOX+'&WIDTH='+W+'&HEIGHT='+H+'&FORMAT=image/png&TIME='+t;
const SST=window.SST={W,H,X0,Y0,ready:false,live:false,passes:[],mur:[],F:{},
 async get(site){let P=[],M=[],live=false;
  if(site){const now=Date.now(),L=[],D=[];for(let d=0;d<7;d++){const t=new Date(now-d*864e5).toISOString().slice(0,10);D.push(t);for(const n of ['Day','Night'])L.push([t,n==='Day'?'d':'n',url('MODIS_Aqua_L2_Sea_Surface_Temp_'+n,t)])}
   const [r,q]=await Promise.all([Promise.all(L.map(([t,n,u])=>load(u,true).then(i=>({t,n,v:read(i)})).catch(()=>null))),Promise.all(D.map(t=>load(url('GHRSST_L4_MUR_Sea_Surface_Temperature',t),true).then(i=>({t,v:readMur(i)})).catch(()=>null)))]);P=r.filter(Boolean);M=q.filter(m=>m&&m.v);live=P.length>=6}
  if(!live){const S=window.SSTSNAP||[];P=(await Promise.all(S.filter(s=>s[1]!=='m').map(([t,n,u])=>load(u).then(i=>({t,n,v:read(i)})).catch(()=>null)))).filter(Boolean);if(!M.length)M=(await Promise.all(S.filter(s=>s[1]==='m').map(([t,n,u])=>load(u).then(i=>({t,v:readMur(i)})).catch(()=>null)))).filter(m=>m&&m.v)}
  this.mur=M.sort((a,b)=>b.t.localeCompare(a.t));
  /* thin cloud reads far too cold: drop readings well under the gap-free map */
  P.forEach(p=>{const m=this.base(p.t);if(m)for(let i=0;i<N;i++)if(p.v[i]&&(p.v[i]<m[i]-9||p.v[i]>m[i]+13))p.v[i]=0;let c=0,n=0;for(let y=130;y<H;y++)for(let x=20;x<W;x++){n++;if(p.v[y*W+x])c++}p.cov=c/n});P=P.filter(p=>p.cov>.03).sort((a,b)=>b.t.localeCompare(a.t)||(a.n==='d'?-1:1));
  P.forEach(p=>Object.assign(p,fronts(p.v)));this.passes=P;this.live=live;this.F={};this.all=this.mix(0);this.ready=true;return this},
 base(t){const m=this.mur.find(m=>m.t<=t)||this.mur[this.mur.length-1];return m?.v},
 when(p){return p.n==='d'?p.t+'T14:00':p.t+'T02:00'},
 /* newest clear look at each cell, as things stood at pass k */
 mix(k){const P=this.passes,v=new Float32Array(N),src=new Int8Array(N).fill(-1),f=new Uint8Array(N),g=new Float32Array(N);for(let i=0;i<N;i++)for(let j=k;j<P.length;j++)if(P[j].v[i]){v[i]=P[j].v[i];src[i]=j;f[i]=P[j].f[i];g[i]=P[j].g[i];break}return {v,src,f,g,cov:P.length?v.reduce((a,z,i)=>a+(i>130*W&&z?1:0),0)/((H-130)*W):0}},
 /* smooth temperature field at pass k: with clouds filled, or that pass alone */
 field(k,fill){const id=k+(fill?'f':'r');if(this.F[id])return this.F[id];const p=this.passes[k],q=fill?(k?this.mix(k):this.all):{v:p.v,src:p.v.map(z=>z?k:-1),f:p.f,g:p.g},b=this.base(p.t),r=new Float32Array(N),m=new Float32Array(N);
  for(let i=0;i<N;i++)if(q.v[i]){r[i]=b?q.v[i]-b[i]:q.v[i];m[i]=1}const [o,c]=spreadOut(r,m),t=new Float32Array(N),a=new Float32Array(N),wd=fill&&!b?wide(m,7):null;
  for(let i=0;i<N;i++){const near=cl(c[i]/.03,0,1);t[i]=b?b[i]+o[i]*(fill?near:1):o[i];const z=cl((c[i]-.42)/.22,0,1);a[i]=fill&&b?1:fill?Math.min(cl(c[i]/.0002,0,1),cl((wd[i]-.07)/.14,0,1)):z*z*(3-2*z)}
  return this.F[id]={t,a,src:q.src,f:q.f,g:q.g}},
 /* reading at a chart position; est is true where cloud hid the water and the value is filled */
 at(px,py,k=0,fill=true){if(!this.passes.length)return null;if(k<0)k=0;const x=(px-X0)/2-.5,y=(py-Y0)/2-.5;if(x<0||y<0||x>=W-1||y>=H-1)return null;const q=this.field(k,fill),i=(y|0)*W+(x|0),f=x-(x|0),g=y-(y|0),j=Math.round(y)*W+Math.round(x);if(q.a[j]<.35)return null;const v=q.t,t=(v[i]*(1-f)+v[i+1]*f)*(1-g)+(v[i+W]*(1-f)+v[i+W+1]*f)*g,s=q.src[j];return {t,p:this.passes[s<0?k:s],est:s<0}},
 pos(i){return [X0+(i%W+.5)*2,Y0+((i/W|0)+.5)*2]},
 range(k=0,fill=true){if(k<0)k=0;const q=this.field(k,fill),s=[];for(let y=110;y<H;y+=2)for(let x=0;x<W;x+=3){const i=y*W+x;if(q.a[i]>.5)s.push(q.t[i])}s.sort((a,b)=>a-b);return s.length>50?[Math.floor(s[s.length*.01|0]),Math.ceil(s[s.length*.99|0])]:[45,75]},
 color(f){const x=cl(f,0,1)*(STOPS.length-1),i=Math.min(STOPS.length-2,x|0),t=x-i;return STOPS[i].map((c,k)=>Math.round(c+(STOPS[i+1][k]-c)*t))},
 /* full picture: smooth color over the shaded seafloor, four pixels to a reading */
 async paint(k,fill,[lo,hi]){const q=this.field(k,fill),w=W*4,h=H*4,U=[.125,.375,.625,.875].map((d,n)=>{const f=(n+.5)/4-.5,b=f<0?-1:0,t=f-b;return [b,[(-t+2*t*t-t*t*t)/2,(2-5*t*t+3*t*t*t)/2,(t+4*t*t-3*t*t*t)/2,(t*t*t-t*t)/2]]});
  if(this.rel===undefined)this.rel=await load('relief.jpg').then(i=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#bbb';g.fillRect(0,0,w,h);g.drawImage(i,0,0,w,1276);const d=g.getImageData(0,0,w,h).data,o=new Uint8Array(w*h);for(let n=0;n<o.length;n++)o[n]=d[n*4];return o}).catch(()=>null);
  const lut=new Uint8Array(1025*3);for(let i=0;i<=1024;i++)lut.set(this.color(i/1024),i*3);
  const up=(src,ln)=>{const row=new Float32Array(w);for(let x=0;x<W;x++)for(let n=0;n<4;n++){const [b,c]=U[n];let s=0;for(let i=0;i<4;i++)s+=c[i]*src[ln*W+cl(x+b-1+i,0,W-1)];row[x*4+n]=s}return row};
  const T=[],A=[];for(let y=0;y<H;y++){T.push(up(q.t,y));A.push(up(q.a,y))}
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data,sc=1024/(hi-lo||1);
  for(let y=0;y<h;y++){const n=y&3,Y=y>>2,[b,cf]=U[n],r=[0,1,2,3].map(i=>cl(Y+b-1+i,0,H-1)),[a0,a1,a2,a3]=r.map(i=>T[i]),[b0,b1,b2,b3]=r.map(i=>A[i]),[c0,c1,c2,c3]=cf;
   for(let x=0;x<w;x++){const o=(y*w+x)*4,al=b0[x]*c0+b1[x]*c1+b2[x]*c2+b3[x]*c3;if(al<.02)continue;const v=a0[x]*c0+a1[x]*c1+a2[x]*c2+a3[x]*c3,l=cl((v-lo)*sc|0,0,1024)*3,s=this.rel?.12+.88*Math.min(1.13,this.rel[y*w+x]/216):1;d[o]=lut[l]*s;d[o+1]=lut[l+1]*s;d[o+2]=lut[l+2]*s;d[o+3]=al>=1?255:al*255}
   if(y%320===319)await new Promise(r=>setTimeout(r))}
  g.putImageData(im,0,0);return new Promise((ok,no)=>c.toBlob(b=>b?ok(URL.createObjectURL(b)):no(),fill&&this.base(this.passes[k].t)?'image/jpeg':'image/png',.9))},
 /* breaks as smooth lines: [2 to 4 degrees, over 4 degrees] */
 lines(k,fill){const q=this.field(k,fill);if(q.ln)return q.ln;const f=new Uint8Array(q.f),X=new Float32Array(N),Y=new Float32Array(N),o=['',''],L=[],seen=new Uint8Array(N);
  /* keep breaks long enough to fish: 12 readings or more */
  for(let i=0;i<N;i++){if(!f[i]||seen[i])continue;const c=[i];seen[i]=1;for(let n=0;n<c.length;n++)for(let v=-2;v<3;v++)for(let u=-2;u<3;u++){const j=c[n]+v*W+u;if(j>=0&&j<N&&f[j]&&!seen[j]){seen[j]=1;c.push(j)}}if(c.length<12)for(const j of c)f[j]=0;else L.push(c)}
  q.f2=f;
  for(const c of L){for(const i of c){X[i]=i%W;Y[i]=i/W|0}
   for(let n=0;n<4;n++){const P=c.map(i=>{let a=0,b=0,t=0;for(let v=-3;v<4;v++)for(let u=-3;u<4;u++){const j=i+v*W+u;if(f[j]){const z=Math.exp(-(u*u+v*v)/5);a+=X[j]*z;b+=Y[j]*z;t+=z}}return [a/t,b/t]});c.forEach((i,m)=>{X[i]=P[m][0];Y[i]=P[m][1]})}
   /* thin the band to a string of beads, then join each bead to its nearest neighbors once */
   const B=[];for(const i of c)if(B.every(j=>Math.hypot(X[i]-X[j],Y[i]-Y[j])>1.5))B.push(i);
   const par=new Map(B.map(i=>[i,i])),root=i=>{while(par.get(i)!==i)i=par.get(i);return i},E=[];for(let a=0;a<B.length;a++)for(let b=a+1;b<B.length;b++){const d=Math.hypot(X[B[a]]-X[B[b]],Y[B[a]]-Y[B[b]]);if(d<4.2)E.push([d,B[a],B[b]])}E.sort((a,b)=>a[0]-b[0]);
   const nb=new Map(B.map(i=>[i,[]]));for(const [,a,b] of E)if(root(a)!==root(b)){par.set(root(a),root(b));nb.get(a).push(b);nb.get(b).push(a)}
   /* walk each branch and round its corners */
   const used=new Set(),ek=(a,b)=>a<b?a+'_'+b:b+'_'+a,pt=i=>[X0+(X[i]+.5)*2,Y0+(Y[i]+.5)*2],walk=s0=>{for(const n0 of nb.get(s0)){if(used.has(ek(s0,n0)))continue;const p=[s0];let a=s0,b=n0;for(;;){used.add(ek(a,b));p.push(b);const nx=nb.get(b);if(nx.length!==2)break;const c2=nx[0]===a?nx[1]:nx[0];if(used.has(ek(b,c2)))break;a=b;b=c2}
     if(p.length<4&&(nb.get(p[0]).length>2||nb.get(p[p.length-1]).length>2))continue;const Q=p.map(pt);let d='M'+Q[0].map(v=>v.toFixed(1)).join(' ');for(let n=1;n<Q.length-1;n++)d+='Q'+Q[n].map(v=>v.toFixed(1)).join(' ')+' '+Q[n].map((v,m)=>((v+Q[n+1][m])/2).toFixed(1)).join(' ');d+='L'+Q[Q.length-1].map(v=>v.toFixed(1)).join(' ');const g=p.reduce((t,i)=>t+q.g[i],0)/p.length;o[g>(this.hv||4)?1:0]+=d}};
   for(const i of B)if(nb.get(i).length!==2)walk(i);for(const i of B)walk(i)}
  return q.ln=o},
 /* rank the breaks over canyon depths */
 spots(o){const P=this.passes,L=[],now=Date.now(),{depth,ll,nm,tips,warm}=o;
  P.forEach((p,k)=>{const age=Math.max(0,(now-new Date(this.when(p)))/864e5);if(age>8)return;for(let i=0;i<N;i++){if(!p.f[i])continue;if(this.all.src[i]!==k)continue;const [px,py]=this.pos(i),z=ll(px,py),d=depth(...z);if(d<450||d>9000)continue;
   let n=0,ot=0;const x=i%W,y=i/W|0;for(let b=-7;b<8;b++)for(let a=-7;a<8;a++){const j=(y+b)*W+x+a;if(j>=0&&j<N&&p.f[j])n++}if(n<6)continue;
   for(let m=0;m<P.length&&!ot;m++)if(m!==k&&P[m].t!==p.t)for(let b=-6;b<7&&!ot;b++)for(let a=-6;a<7;a++){const j=(y+b)*W+x+a;if(j>=0&&j<N&&P[m].f[j]){ot=1;break}}
   const dx=Math.cos(p.dir[i])*4,dy=Math.sin(p.dir[i])*4,side=s=>{let a=0,c=0;for(let q=-1;q<2;q++)for(let r=-1;r<2;r++){const j=Math.round(y+s*dy+q)*W+Math.round(x+s*dx+r);if(p.v[j]){a+=p.v[j];c++}}return c?a/c:0},hot=side(1),cold=side(-1);if(!hot||!cold||hot-cold<2)continue;
   const T=tips.map(c=>({c,d:nm(c.ll,z)})).sort((a,b)=>a.d-b.d)[0];
   const sc=Math.min(6,hot-cold)/6*3.4+(d>=600&&d<=3200?1.8:d<=6000?.9:.2)+Math.max(0,1-T.d/18)*1.8+cl(1.5-age*.3,0,1.5)+(ot?.7:0)+Math.min(1,n/14)*.8;
   const w=cl(1-Math.max(0,warm[0]-hot,hot-warm[1])/12,0,1);
   L.push({s:sc*(.55+.45*w),hot,cold,d,la:z[0],lo:z[1],tip:T.c,td:T.d,p,k,age,ot,b:(Math.atan2(Math.cos(p.dir[i]),-Math.sin(p.dir[i]))*180/Math.PI+360)%360})}});
  L.sort((a,b)=>b.s-a.s);const out=[];for(const c of L){if(out.length>=12)break;if(out.every(q=>nm([q.la,q.lo],[c.la,c.lo])>8))out.push(c)}return out}};
/* ---- chlorophyll: NASA PACE OCI, 1 km, one pass a day. Kept as 50 + 20 log10(mg per cubic meter) ---- */
const CK=new Map();{const K=[[147,0,108]];for(let i=0;i<47;i++)K.push([144-3*i,0,111+3*i]);K.push([0,0,252],[0,0,255]);for(let n=1;n<49;n++)K.push([0,Math.min(255,16*n/3|0),255]);for(let n=1;n<31;n++)K.push([0,255,255-8*n]);K.push([0,255,0]);for(let n=1;n<32;n++)K.push([8*n,255,0]);K.push([255,255,0]);for(let n=1;n<64;n++)K.push([255,255-4*n,0]);K.push([255,0,0]);for(let n=1;n<31;n++)K.push([255-5*n,0,0]);
 K.forEach((c,i)=>CK.set(c[0]<<16|c[1]<<8|c[2],50+20*(-2+Math.log10(2000)*(Math.max(0,i-1)+.5)/253)))}
function readC(img){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);const d=g.getImageData(0,0,W,H).data,v=new Float32Array(N);for(let i=0;i<N;i++)if(d[i*4+3]>250)v[i]=CK.get(d[i*4]<<16|d[i*4+1]<<8|d[i*4+2])||0;return clean(clean(v))}
const CST=[[20,16,84],[24,44,150],[26,88,200],[28,140,206],[30,176,170],[40,176,104],[104,196,60],[182,208,54],[226,190,60],[206,136,48],[150,84,34],[92,48,24]];
window.CHL=Object.assign(Object.create(SST),{passes:[],mur:[],F:{},ready:false,live:false,all:null,hv:7,
 mg:u=>10**((u-50)/20),un:m=>50+20*Math.log10(m),
 base(){return undefined},
 color(f){const x=cl(f,0,1)*(CST.length-1),i=Math.min(CST.length-2,x|0),t=x-i;return CST[i].map((c,k)=>Math.round(c+(CST[i+1][k]-c)*t))},
 range(k=0,fill=true){const q=this.field(Math.max(0,k),fill),s=[];for(let y=90;y<H;y+=2)for(let x=0;x<W;x+=3){const i=y*W+x;if(q.a[i]>.5)s.push(q.t[i])}s.sort((a,b)=>a-b);const r=u=>{const m=this.mg(u),p=10**Math.floor(Math.log10(m));return this.un(Math.round(m/p*2)/2*p)};return s.length>50?[r(s[s.length*.01|0]),r(s[s.length*.985|0])]:[30,60]},
 async get(site){let P=[];if(site){const now=Date.now(),D=[...Array(9)].map((_,d)=>new Date(now-d*864e5).toISOString().slice(0,10));P=(await Promise.all(D.map(t=>load(url('OCI_PACE_Chlorophyll_a',t),true).then(i=>({t,n:'d',v:readC(i)})).catch(()=>null)))).filter(Boolean);this.live=P.length>=4}
  if(!this.live)P=(await Promise.all((window.CHLSNAP||[]).map(([t,n,u])=>load(u).then(i=>({t,n,v:readC(i)})).catch(()=>null)))).filter(Boolean);
  P.forEach(p=>{let c=0,n=0;for(let y=130;y<H;y++)for(let x=20;x<W;x++){n++;if(p.v[y*W+x])c++}p.cov=c/n;Object.assign(p,fronts(p.v,4))});this.passes=P.filter(p=>p.cov>.03).sort((a,b)=>b.t.localeCompare(a.t));this.F={};if(this.passes.length)this.all=this.mix(0);this.ready=true;return this}});
/* ---- sea height, from the same model as the currents: inches above or below this area's offshore average, one map a day ---- */
const HST=[[14,24,92],[26,62,186],[44,124,222],[120,184,232],[226,232,230],[250,206,120],[242,146,52],[214,78,28],[128,26,18]];
window.SSH=Object.assign(Object.create(SST),{passes:[],mur:[],F:{},ready:false,live:false,all:null,
 base(){return undefined},
 color(f){const x=cl(f,0,1)*(HST.length-1),i=Math.min(HST.length-2,x|0),t=x-i;return HST[i].map((c,k)=>Math.round(c+(HST[i+1][k]-c)*t))},
 build(C,ll,depth){this.passes=[];this.F={};this.ready=true;this.live=C.live;if(!C.h)return this;const NX=C.NX,NY=C.NY,n=C.h.length/NX/NY,one=new Float32Array(N).fill(1),g1=gauss(one,3),deep=this.deep=new Uint8Array(N);let D=[];
  const lat=new Float32Array(H),lon=new Float32Array(W);for(let y=0;y<H;y++)lat[y]=ll(...this.pos(y*W))[0];for(let x=0;x<W;x++)lon[x]=ll(...this.pos(x))[1];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)deep[y*W+x]=depth(lat[y],lon[x])>=600?1:0;
  for(let d=0;d<n;d++){const G=[];let m=0,c=0;for(let i=0;i<NX*NY;i++){const v=C.h[d*NX*NY+i];G.push(v);if(v>-32768){m+=v;c++}}if(c<NX*NY*.6)continue;m/=c;const at=(i,j)=>{const v=G[cl(j,0,NY-1)*NX+cl(i,0,NX-1)];return v>-32768?v:m},cr=t=>[(-t+2*t*t-t*t*t)/2,(2-5*t*t+3*t*t*t)/2,(t+4*t*t-3*t*t*t)/2,(t*t*t-t*t)/2];
   const v=new Float32Array(N);for(let y=0;y<H;y++){const b=cl((lat[y]-C.LA0)/C.D,0,NY-1),j=Math.min(NY-2,b|0),cy=cr(b-j);for(let x=0;x<W;x++){const a=cl((lon[x]-C.LO0)/C.D,0,NX-1),i=Math.min(NX-2,a|0),cx=cr(a-i);let s=0;for(let q=0;q<4;q++)for(let p=0;p<4;p++)s+=at(i-1+p,j-1+q)*cx[p]*cy[q];v[y*W+x]=s/25.4}}
   const o=gauss(v,3);let a=0,k=0;for(let i=0;i<N;i++){o[i]/=g1[i];if(deep[i]){a+=o[i];k++}}a/=k||1;for(let i=0;i<N;i++)o[i]-=a;const t=new Date(C.start+'T12:00');t.setDate(t.getDate()+d);D.push({t:t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'),n:'h',v:o})}
  const nw=new Date(),td=nw.getFullYear()+'-'+String(nw.getMonth()+1).padStart(2,'0')+'-'+String(nw.getDate()).padStart(2,'0'),A=D.filter(p=>p.t>=td);this.old=!A.length;this.passes=A.length?A:D.slice(-1);this.passes.forEach((p,k)=>{p.eddy=this.eddies(p.v)});return this},
 field(k){const p=this.passes[k];return this.F[k]||(this.F[k]={t:p.v,a:new Float32Array(N).fill(1),src:new Int8Array(N).fill(k)})},
 /* same scale both sides of average, so pale is always average water */
 range(){const v=this.passes[0].v,s=[];for(let i=0;i<N;i+=7)if(this.deep[i])s.push(Math.abs(v[i]));s.sort((a,b)=>a-b);const m=cl(Math.ceil(s[s.length*.8|0]||6),4,14);return [-m,m]},
 /* centers of lows and highs in water over 600 ft: the lowest or highest point within about 28 miles that stands out from the water around it */
 eddies(v){const R=52,out=[];for(let y=3;y<H-1;y+=3)for(let x=3;x<W-1;x+=3){const i=y*W+x;if(!this.deep[i])continue;for(const sg of [-1,1]){let best=true;const z=v[i]*sg;for(let b=-R;b<=R&&best;b+=4)for(let a=-R;a<=R;a+=4){if(a*a+b*b>R*R)continue;const Y=y+b,X=x+a;if(X<0||Y<0||X>=W||Y>=H)continue;const j=Y*W+X;if(((this.deep[j]||a*a+b*b<=576)&&v[j]*sg>z)||(v[j]*sg===z&&j<i)){best=false;break}}if(!best)continue;
   let s=0,c=0;for(let q=0;q<24;q++){const X=Math.round(x+R*Math.cos(q*Math.PI/12)),Y=Math.round(y+R*Math.sin(q*Math.PI/12));if(X<0||Y<0||X>=W||Y>=H||!this.deep[Y*W+X])continue;s+=v[Y*W+X];c++}if(c<5||(v[i]-s/c)*sg<1.2)continue;const [px,py]=this.pos(i);out.push({low:sg<0,v:v[i],x:px,y:py,i,edge:x<9||y<9||x>W-10||y>H-10})}}return out},
 /* inches of change across about 10 miles: a steep slope is an edge */
 slope(px,py,k=0){const p=this.passes[k];if(!p)return 0;const x=cl(Math.round((px-X0)/2),10,W-11),y=cl(Math.round((py-Y0)/2),10,H-11),v=p.v;return Math.hypot(v[y*W+x+9]-v[y*W+x-9],v[(y+9)*W+x]-v[(y-9)*W+x])},
 /* height lines every 2 inches, heavier every 6 */
 lines(k){const q=this.field(k);if(q.ln)return q.ln;const v=q.t,o=['',''],S=3;let lo=1e9,hi=-1e9;for(let i=0;i<N;i++){if(v[i]<lo)lo=v[i];if(v[i]>hi)hi=v[i]}
  for(let L=Math.ceil(lo/2)*2;L<=hi;L+=2){const nx=new Map(),segs=[],key=(e)=>e[2],P=(x1,y1,x2,y2)=>{const a=v[y1*W+x1],b=v[y2*W+x2],t=(L-a)/(b-a);return [X0+(x1+(x2-x1)*t+.5)*2,Y0+(y1+(y2-y1)*t+.5)*2,x1+'_'+y1+'_'+x2+'_'+y2]};
   for(let y=0;y+S<H;y+=S)for(let x=0;x+S<W;x+=S){const c=[[x,y],[x+S,y],[x+S,y+S],[x,y+S]].map(([a,b])=>v[b*W+a]>=L);const n=c[0]*8+c[1]*4+c[2]*2+c[3];if(!n||n===15)continue;const T=()=>P(x,y,x+S,y),Rr=()=>P(x+S,y,x+S,y+S),Bb=()=>P(x,y+S,x+S,y+S),Ll=()=>P(x,y,x,y+S),e={1:[Ll,Bb],14:[Ll,Bb],2:[Bb,Rr],13:[Bb,Rr],3:[Ll,Rr],12:[Ll,Rr],4:[T,Rr],11:[T,Rr],6:[T,Bb],9:[T,Bb],7:[Ll,T],8:[Ll,T],5:[Ll,T,Bb,Rr],10:[Ll,Bb,T,Rr]}[n];for(let i=0;i<e.length;i+=2)segs.push([e[i](),e[i+1]()])}
   segs.forEach((g,i)=>g.forEach(e=>{const l=nx.get(key(e));l?l.push(i):nx.set(key(e),[i])}));const used=new Uint8Array(segs.length);
   const run=(i,e)=>{const p=[];let c=i,at=e;for(;;){const nxs=(nx.get(at[2])||[]).find(j=>!used[j]);if(nxs===undefined)break;used[nxs]=1;const g=segs[nxs];at=g[0][2]===at[2]?g[1]:g[0];p.push(at)}return p};
   for(let i=0;i<segs.length;i++){if(used[i])continue;used[i]=1;const a=run(i,segs[i][1]),b=run(i,segs[i][0]),p=[...b.reverse(),segs[i][0],segs[i][1],...a];if(p.length<8)continue;let d='M'+p[0][0].toFixed(1)+' '+p[0][1].toFixed(1);for(let n=1;n<p.length-1;n++)d+='Q'+p[n][0].toFixed(1)+' '+p[n][1].toFixed(1)+' '+((p[n][0]+p[n+1][0])/2).toFixed(1)+' '+((p[n][1]+p[n+1][1])/2).toFixed(1);const z=p[p.length-1];d+='L'+z[0].toFixed(1)+' '+z[1].toFixed(1);o[L%6===0?1:0]+=d}}
  return q.ln=o}});
}
