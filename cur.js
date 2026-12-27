// Surface currents: Meteo-France SMOC (tides, waves and general flow, about 5 miles a cell, 3-hourly, 7 days), through Open-Meteo.
// Directions are where the water is going. Loaded once, then kept on the phone for 3 hours, or longer with no signal.
{
const NY=11,NX=19,LA0=(470.5)/12,LO0=(-855.5)/12,D=.25,KEY='ghostcur',site=/\.github\.io$/.test(location.hostname);
const CUR=window.CUR={ready:false,start:'',n:0,at0:0,u:null,v:null,
 set(k){const b=Int8Array.from(atob(k.d),c=>c.charCodeAt(0)),h=b.length/2;this.u=b.subarray(0,h);this.v=b.subarray(h);this.n=h/(NX*NY);this.start=k.start;this.at0=k.at;this.ready=true},
 /* knots east and north at a place, h hours after midnight on the first day; null outside the grid or the forecast */
 at(la,lo,h){if(!this.ready)return null;const t=h/3,x=(lo-LO0)/D,y=(la-LA0)/D;if(t<0||t>this.n-1||x<0||y<0||x>NX-1||y>NY-1)return null;const i=Math.min(NX-2,x|0),j=Math.min(NY-2,y|0),k=Math.min(this.n-2,t|0),fx=x-i,fy=y-j,ft=t-k;let u=0,v=0,w=0;
  for(let c=0;c<8;c++){const a=c&1,b=c>>1&1,d=c>>2,q=((k+d)*NY+j+b)*NX+i+a,z=(a?fx:1-fx)*(b?fy:1-fy)*(d?ft:1-ft);if(this.u[q]===127)continue;u+=this.u[q]*z;v+=this.v[q]*z;w+=z}return w>.35?[u/w/20,v/w/20]:null},
 async get(){let k=null;try{k=JSON.parse(localStorage[KEY]||'null')}catch(e){}if(k&&Date.now()-k.at<108e5){this.set(k);return this}
  if(!site){if(k)this.set(k);return this}
  const la=[],lo=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){la.push((LA0+j*D).toFixed(3));lo.push((LO0+i*D).toFixed(3))}
  try{const c=new AbortController(),t=setTimeout(()=>c.abort(),20000),r=await fetch('https://marine-api.open-meteo.com/v1/marine?latitude='+la+'&longitude='+lo+'&hourly=ocean_current_velocity,ocean_current_direction&wind_speed_unit=kn&temporal_resolution=hourly_3&forecast_days=7&timezone=America%2FNew_York',{signal:c.signal}).then(r=>{if(!r.ok)throw 0;return r.json()});clearTimeout(t);
   const n=r[0].hourly.time.length,N=NX*NY,b=new Int8Array(N*n*2).fill(127);let ok=0;r.forEach((p,i)=>{const s=p.hourly.ocean_current_velocity,d=p.hourly.ocean_current_direction;for(let q=0;q<n;q++){if(typeof s[q]!=='number'||typeof d[q]!=='number')continue;const a=d[q]*Math.PI/180,cl=z=>Math.max(-126,Math.min(126,Math.round(z*20)));b[q*N+i]=cl(s[q]*Math.sin(a));b[N*n+q*N+i]=cl(s[q]*Math.cos(a));ok++}});if(ok<N*n*.5)throw 0;
   let s='';const B=new Uint8Array(b.buffer);for(let i=0;i<B.length;i+=8192)s+=String.fromCharCode(...B.subarray(i,i+8192));k={at:Date.now(),start:r[0].hourly.time[0].slice(0,10),d:btoa(s)};this.set(k);try{localStorage[KEY]=JSON.stringify(k)}catch(e){}
  }catch(e){if(k)this.set(k)}return this}};
}
