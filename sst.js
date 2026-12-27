// Satellite water temperature, temperature breaks and suggested spots.
// Source: NASA MODIS Aqua sea surface temperature, 1 km, two passes a day, from NASA GIBS.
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
function fronts(v){const g=new Float32Array(N),dir=new Float32Array(N),f=new Uint8Array(N),R=3,m=(x,y,h)=>{let s=0,n=0;for(let k=-1;k<2;k++){const z=h?v[(y+k)*W+x]:v[y*W+x+k];if(z){s+=z;n++}}return n>1?s/n:0};
 for(let y=R+1;y<H-R-1;y++)for(let x=R+1;x<W-R-1;x++){const i=y*W+x;if(!v[i])continue;const a=m(x-R,y,1),b=m(x+R,y,1),c=m(x,y-R,0),d=m(x,y+R,0);if(!a||!b||!c||!d)continue;const gx=b-a,gy=d-c;g[i]=Math.hypot(gx,gy);dir[i]=Math.atan2(gy,gx)}
 for(let y=R+2;y<H-R-2;y++)for(let x=R+2;x<W-R-2;x++){const i=y*W+x;if(g[i]<2)continue;const dx=Math.round(Math.cos(dir[i])),dy=Math.round(Math.sin(dir[i]));if(g[i]>=g[i+dy*W+dx]&&g[i]>=g[i-dy*W-dx])f[i]=1}
 /* drop specks shorter than 6 cells */
 const seen=new Uint8Array(N);for(let i=0;i<N;i++){if(!f[i]||seen[i])continue;const q=[i];seen[i]=1;for(let k=0;k<q.length;k++)for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const j=q[k]+b*W+a;if(j>=0&&j<N&&f[j]&&!seen[j]){seen[j]=1;q.push(j)}}if(q.length<6)for(const j of q)f[j]=0}
 return {g,dir,f}}
const SST=window.SST={W,H,X0,Y0,ready:false,live:false,passes:[],
 async get(site){let P=[],live=false;
  if(site){const now=Date.now(),L=[];for(let d=0;d<7;d++){const t=new Date(now-d*864e5).toISOString().slice(0,10);for(const n of ['Day','Night'])L.push([t,n==='Day'?'d':'n','https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=MODIS_Aqua_L2_Sea_Surface_Temp_'+n+'&CRS=EPSG:3857&BBOX='+BOX+'&WIDTH='+W+'&HEIGHT='+H+'&FORMAT=image/png&TIME='+t])}
   const r=await Promise.all(L.map(([t,n,u])=>load(u,true).then(i=>({t,n,v:read(i)})).catch(()=>null)));P=r.filter(Boolean);live=P.length>=6}
  if(!live)P=(await Promise.all((window.SSTSNAP||[]).map(([t,n,u])=>load(u).then(i=>({t,n,v:read(i)})).catch(()=>null)))).filter(Boolean);
  P.forEach(p=>{let c=0,m=0;for(let y=130;y<H;y++)for(let x=20;x<W;x++){m++;if(p.v[y*W+x])c++}p.cov=c/m});P=P.filter(p=>p.cov>.03).sort((a,b)=>b.t.localeCompare(a.t)||(a.n==='d'?-1:1));
  P.forEach(p=>Object.assign(p,fronts(p.v)));this.passes=P;this.live=live;this.mix();this.ready=true;return this},
 when(p){return p.n==='d'?p.t+'T14:00':p.t+'T02:00'},
 /* newest clear look at each cell */
 mix(){const P=this.passes,v=new Float32Array(N),src=new Int8Array(N).fill(-1),f=new Uint8Array(N);for(let i=0;i<N;i++)for(let k=0;k<P.length;k++)if(P[k].v[i]){v[i]=P[k].v[i];src[i]=k;f[i]=P[k].f[i];break}this.all={v,src,f,cov:P.length?v.reduce((a,z,i)=>a+(i>130*W&&z?1:0),0)/((H-130)*W):0}},
 at(px,py,k){const x=Math.round((px-X0)/2-.5),y=Math.round((py-Y0)/2-.5);if(x<0||y<0||x>=W||y>=H)return null;const i=y*W+x,q=k===undefined||k<0?this.all:this.passes[k];return q&&q.v[i]?{t:q.v[i],p:this.passes[q.src?q.src[i]:k]}:null},
 pos(i){return [X0+(i%W+.5)*2,Y0+((i/W|0)+.5)*2]},
 range(k){const q=(k<0?this.all:this.passes[k]).v,s=[];for(let i=100*W;i<N;i+=5)if(q[i])s.push(q[i]);s.sort((a,b)=>a-b);return s.length?[Math.floor(s[s.length*.02|0]),Math.ceil(s[s.length*.985|0])]:[45,75]},
 color(f){const C=[[24,22,84],[26,74,176],[36,150,226],[92,214,214],[236,238,170],[250,190,60],[240,104,34],[176,22,28]],x=cl(f,0,1)*(C.length-1),i=Math.min(C.length-2,x|0),t=x-i;return C[i].map((c,k)=>Math.round(c+(C[i+1][k]-c)*t))},
 /* picture of one pass, or of the mix when k is -1 */
 draw(k){const q=k<0?this.all:this.passes[k],[a,b]=this.range(k),c=document.createElement('canvas');c.width=W*2;c.height=H*2;const s=document.createElement('canvas');s.width=W;s.height=H;const g=s.getContext('2d'),d=g.createImageData(W,H);for(let i=0;i<N;i++)if(q.v[i]){const r=this.color((q.v[i]-a)/(b-a||1));d.data.set([r[0],r[1],r[2],255],i*4)}g.putImageData(d,0,0);const h=c.getContext('2d');h.imageSmoothingEnabled=false;h.drawImage(s,0,0,W*2,H*2);
  h.fillStyle='#0b0d11';for(let i=0;i<N;i++)if(q.f[i])h.fillRect((i%W)*2-.4,(i/W|0)*2-.4,2.8,2.8);return c.toDataURL()},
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
}
