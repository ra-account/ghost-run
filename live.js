// Loads the planner. On the public website it first swaps the saved forecast for live data.
// The last good load is kept on the phone for weak or no signal.
// Model wind, seas and water: Open-Meteo (CC BY 4.0), asked for each time the page opens.
// Buoys and National Weather Service text: desk.json on the ghost-data branch, refreshed by a GitHub Action (see desk.py).
{
const boot=()=>{const s=document.createElement('script');s.src='app.js?v=0426af84';document.body.append(s)};
const site=/\.github\.io$/.test(location.hostname);
if(!site)boot();else(async()=>{
 const F=window.FC,ok=v=>Array.isArray(v)&&v.length>20&&v.every(n=>typeof n==='number'&&isFinite(n));
 const get=async u=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);try{const r=await fetch(u,{signal:c.signal,cache:'no-store'});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(t)}};
 const at='latitude=40.0,40.75&longitude=-69.6,-69.95&timezone=America%2FNew_York&forecast_days=7&temporal_resolution=hourly_3',ids=['alvin','atl','eatl','veatch','hydro','welker','ocean','gilbert','lyd'];
 document.getElementById('tap').textContent='Getting live weather...';
 let at0=Date.now(),kept=null,fresh=true;try{kept=JSON.parse(localStorage.ghostfeed||'null')}catch(e){}
 const all=Promise.all([
  get('https://api.open-meteo.com/v1/forecast?'+at+'&hourly=wind_speed_10m,wind_direction_10m,wind_gusts_10m&wind_speed_unit=kn'),
  get('https://marine-api.open-meteo.com/v1/marine?'+at+'&hourly=wave_height,wave_direction,wave_period&length_unit=imperial'),
  get('https://marine-api.open-meteo.com/v1/marine?latitude=39.95,39.95,39.93,39.98,40.05,40.12,40.3,40.35,40.4&longitude=-70.5,-70.23,-69.93,-69.58,-69.03,-68.5,-68.13,-67.85,-67.68&current=sea_surface_temperature&temperature_unit=fahrenheit&length_unit=imperial'),
  get('https://api.open-meteo.com/v1/forecast?latitude=40.0&longitude=-69.6&daily=wind_speed_10m_max&wind_speed_unit=kn&forecast_days=7&timezone=America%2FNew_York&models=gfs_seamless,ecmwf_ifs025,icon_seamless,gem_seamless'),
  get('https://raw.githubusercontent.com/ra-account/ghost-run/ghost-data/desk.json?'+Math.floor(Date.now()/6e5))].map(p=>p.catch(()=>null))).then(d=>{if(d[0]&&d[1])try{localStorage.ghostfeed=JSON.stringify({at:at0,d})}catch(e){}return d});
 // Weak signal: after 3 seconds use the last forecast this phone loaded, if it's under 6 hours old. No signal: use it at any age. Either way it is labeled with its own time.
 let d=await Promise.race([all,new Promise(r=>setTimeout(()=>r(null),kept&&Date.now()-kept.at<216e5?3000:9000))])||[];
 if(!(d[0]&&d[1])&&kept?.d){d=kept.d;at0=kept.at;fresh=false}
 const [air,sea,sst,mod,desk]=d;
 try{const n={};['edge','mid'].forEach((k,i)=>{const a=air[i].hourly,s=sea[i].hourly;n[k]={wind:a.wind_speed_10m,dir:a.wind_direction_10m,gust:a.wind_gusts_10m.map((g,q)=>Math.max(g??0,a.wind_speed_10m[q])),wave:s.wave_height,wdir:s.wave_direction,per:s.wave_period};if(!Object.values(n[k]).every(ok))throw 0});
  const now=new Date(at0+air[0].utc_offset_seconds*1000).toISOString();Object.assign(F,n,{start:air[0].hourly.time[0].slice(0,10),step:3,pulled:now.slice(0,16),live:fresh})}catch(e){}
 try{sst.forEach((s,i)=>{const v=s.current.sea_surface_temperature;if(v>30&&v<95)F.sst[ids[i]]=v})}catch(e){}
 try{const d=mod.daily,g=k=>{const v=d['wind_speed_10m_max_'+k];if(!v.every(x=>typeof x==='number'))throw 0;return v};const m={days:d.time.map(t=>new Date(t+'T12:00').toLocaleDateString('en-US',{weekday:'short'})),GFS:g('gfs_seamless'),ECMWF:g('ecmwf_ifs025'),ICON:g('icon_seamless'),GEM:g('gem_seamless')};F.models=m}catch(e){}
 if(desk){const s=v=>String(v??'').replace(/[&<>"']/g,'');if(Array.isArray(desk.buoys))F.buoys=F.buoys.map(b=>{const x=desk.buoys.find(q=>q.id===b.id);if(!x)return b;const o={...b,wave:null,per:null,wind:null,gust:null,water:null,dir:'',at:s(x.at)};for(const k of ['wave','per','wind','gust','water','deg'])if(typeof x[k]==='number')o[k]=x[k];o.dir=s(x.dir);return o});
  if(desk.nws?.rows?.length)F.nws={alert:s(desk.nws.alert),issued:s(desk.nws.issued),rows:desk.nws.rows.map(r=>r.map(s))};}
 boot();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})})();
}
