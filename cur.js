// Surface currents and sea height: Meteo-France SMOC (tides, waves and general flow, about 5 miles a cell, 3-hourly), through Open-Meteo.
// Current directions are where the water is going. Loaded once, then kept on the phone for 3 hours, or longer with no signal.
// Sea height is the model's water level with the air pressure effect taken off and the tide averaged out over three days, one map a day.
{
const NY=11,NX=19,LA0=(470.5)/12,LO0=(-855.5)/12,D=.25,KEY='ghostcur2',PAST=2,site=/\.github\.io$/.test(location.hostname);
const b64=a=>{let s='';const B=new Uint8Array(a.buffer);for(let i=0;i<B.length;i+=8192)s+=String.fromCharCode(...B.subarray(i,i+8192));return btoa(s)},un=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
/* daily height in millimeters: a three-day bell average of 3-hourly levels, centered on noon, which cancels the tides */
const heights=(r,N)=>{const n=r[0].hourly.time.length,days=[];for(let d=0;d<7;d++){const c=PAST*8+d*8+4;if(c-12>=0&&c+12<n)days.push(c)}const o=new Int16Array(days.length*N).fill(-32768);
 r.forEach((p,i)=>{const s=p.hourly.sea_level_height_msl,b=p.hourly.invert_barometer_height;if(!s)return;days.forEach((c,d)=>{let t=0,w=0;for(let q=-12;q<=12;q++){const v=s[c+q];if(typeof v!=='number')return;const z=1+Math.cos(Math.PI*q/12.5);t+=(v-(b?.[c+q]||0))*z;w+=z}o[d*N+i]=Math.round(t/w*1000)})});return o};
/* a saved copy is only worth showing while its forecast still covers today */
const SN=()=>{const k=window.CURSNAP;return k&&Date.now()-k.at<6*864e5?k:null};
const CUR=window.CUR={ready:false,live:false,start:'',n:0,at0:0,u:null,v:null,h:null,NX,NY,LA0,LO0,D,
 set(k){const b=un(k.d,Int8Array),h=b.length/2;this.u=b.subarray(0,h);this.v=b.subarray(h);this.n=h/(NX*NY);this.h=k.h?un(k.h,Int16Array):null;this.start=k.start;this.at0=k.at;this.ready=true},
 /* knots east and north at a place, h hours after midnight on the first day; null outside the grid or the forecast */
 at(la,lo,h){if(!this.ready)return null;const t=h/3,x=(lo-LO0)/D,y=(la-LA0)/D;if(t<0||t>this.n-1||x<0||y<0||x>NX-1||y>NY-1)return null;const i=Math.min(NX-2,x|0),j=Math.min(NY-2,y|0),k=Math.min(this.n-2,t|0),fx=x-i,fy=y-j,ft=t-k;let u=0,v=0,w=0;
  for(let c=0;c<8;c++){const a=c&1,b=c>>1&1,d=c>>2,q=((k+d)*NY+j+b)*NX+i+a,z=(a?fx:1-fx)*(b?fy:1-fy)*(d?ft:1-ft);if(this.u[q]===127)continue;u+=this.u[q]*z;v+=this.v[q]*z;w+=z}return w>.35?[u/w/20,v/w/20]:null},
 async get(){let k=null;try{k=JSON.parse(localStorage[KEY]||'null');delete localStorage.ghostcur}catch(e){}if(k&&Date.now()-k.at<108e5){this.live=true;this.set(k);return this}
  if(!site){const z=SN();if(z)this.set(z);return this}
  const la=[],lo=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){la.push((LA0+j*D).toFixed(3));lo.push((LO0+i*D).toFixed(3))}
  try{const c=new AbortController(),t=setTimeout(()=>c.abort(),20000),r=await fetch('https://marine-api.open-meteo.com/v1/marine?latitude='+la+'&longitude='+lo+'&hourly=ocean_current_velocity,ocean_current_direction,sea_level_height_msl,invert_barometer_height&wind_speed_unit=kn&temporal_resolution=hourly_3&past_days='+PAST+'&forecast_days=7&timezone=America%2FNew_York',{signal:c.signal}).then(r=>{if(!r.ok)throw 0;return r.json()});clearTimeout(t);
   const n=r[0].hourly.time.length-PAST*8,N=NX*NY,b=new Int8Array(N*n*2).fill(127);let ok=0;r.forEach((p,i)=>{const s=p.hourly.ocean_current_velocity,d=p.hourly.ocean_current_direction;for(let q=0;q<n;q++){const S=s[q+PAST*8],A=d[q+PAST*8];if(typeof S!=='number'||typeof A!=='number')continue;const a=A*Math.PI/180,cl=z=>Math.max(-126,Math.min(126,Math.round(z*20)));b[q*N+i]=cl(S*Math.sin(a));b[N*n+q*N+i]=cl(S*Math.cos(a));ok++}});if(ok<N*n*.5)throw 0;
   k={at:Date.now(),start:r[0].hourly.time[PAST*8].slice(0,10),d:b64(b),h:b64(heights(r,N))};this.live=true;this.set(k);try{localStorage[KEY]=JSON.stringify(k)}catch(e){}
  }catch(e){if(k){this.live=true;this.set(k)}else{const z=SN();if(z)this.set(z)}}return this}};
CUR.heights=heights;
}
