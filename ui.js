// Light and dark mode, the phone's bottom bar and More sheet, and Add to Home Screen.
{
const $=i=>document.getElementById(i),root=document.documentElement,mq=matchMedia('(prefers-color-scheme:light)'),site=/\.github\.io$/.test(location.hostname),URL0='https://ra-account.github.io/ghost-run/';
const read=k=>{try{return localStorage[k]}catch(e){}},write=(k,v)=>{try{localStorage[k]=v}catch(e){}};

/* light and dark: dark is standard; Auto follows the device */
let pick=read('ghosttheme');if(!/^(light|dark|auto)$/.test(pick))pick='dark';
function theme(){const host=root.dataset.theme,t=pick!=='auto'?pick:/^(light|dark)$/.test(host)?host:mq.matches?'light':'dark';if(root.dataset.gt!==t)root.dataset.gt=t;
 for(const b of document.querySelectorAll('[data-th]')){const v=b.dataset.th,head=b.closest('header')&&innerWidth<=700;b.setAttribute('aria-pressed',v===(head?t:pick))}
 let m=document.querySelector('meta[name=theme-color]');if(!m){m=document.createElement('meta');m.name='theme-color';document.head.append(m)}m.content=t==='light'?'#f4f3ee':'#0b0d11'}
document.addEventListener('click',e=>{const b=e.target.closest('[data-th]');if(b){pick=b.dataset.th;write('ghosttheme',pick);theme()}});
mq.addEventListener?.('change',theme);addEventListener('resize',theme);new MutationObserver(theme).observe(root,{attributes:true,attributeFilter:['data-theme']});theme();

/* sheets */
const open=d=>{if(!d.open)d.showModal()};
for(const d of [$('more'),$('how')])d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]')||e.target.closest('a[data-tab]'))d.close()});
$('moreB').addEventListener('click',()=>open($('more')));

/* jump from the chart to the boat or trip controls, and keep the verdict in view while editing */
$('quick').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)$(b.dataset.go==='boat'?'hBoat':'hTrip').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})});
new IntersectionObserver(q=>document.body.classList.toggle('ed',q[0].isIntersecting),{rootMargin:'-45% 0px 0px 0px'}).observe($('ctl'));

/* Add to Home Screen */
const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),and=/Android/.test(ua),app=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;let ask=null;
const share='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.500M8 7l4-4 4 4M7 10.500H5.500V21h13V10.500H17"/></svg>',dots='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.1M12 12h.1M19 12h.1" stroke-width="3.400"/></svg>',plus='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
function steps(){const chrome=/CriOS|FxiOS|EdgiOS/.test(ua),at=site?'':`<li><span>On your phone, open <a href="${URL0}">ra-account.github.io/ghost-run</a>.</span></li>`;
 const iph=`<ol>${at}<li><span>${chrome?`Tap Share ${share} in the address bar.`:`Tap Share ${share}. If you don't see it, tap ${dots} beside the address bar first, then Share.`}</span></li><li><span>Scroll down and tap <b>Add to Home Screen</b> ${plus}.</span></li><li><span>Leave <b>Open as Web App</b> on if it shows, then tap <b>Add</b>.</span></li></ol>`;
 const dr=`<ol>${at}<li><span>Open the browser menu.</span></li><li><span>Tap <b>Add to Home screen</b> or <b>Install app</b>.</span></li></ol>`;
 $('howB').innerHTML=`<div class="ic">${site?'<img src="icon-180.png" alt="">':''}<p>Ghost Run gets its own icon, opens full screen, and still opens with no signal using the last forecast it loaded.</p></div>`+(and?dr:iph)+(ios||and?'':'<p class="sm">These steps are for iPhone. On Android, use Add to Home screen in the browser menu.</p>')}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;banner()});
document.addEventListener('click',async e=>{if(!e.target.closest('[data-a2h]'))return;if(ask){const a=ask;ask=null;$('more').open&&$('more').close();a.prompt();const r=await a.userChoice.catch(()=>null);if(r?.outcome==='accepted')hide();return}steps();$('more').open&&$('more').close();open($('how'))});
const hide=()=>{$('a2h').hidden=true;write('ghosta2h','1')};$('a2h').querySelector('.cx').addEventListener('click',hide);
function banner(){if(site&&!app&&(ios||and)&&!read('ghosta2h'))$('a2h').hidden=false}
if(app)for(const b of document.querySelectorAll('[data-a2h]'))b.hidden=true;else banner();addEventListener('appinstalled',hide);

/* an app left open in the background gets fresh weather when it comes back */
let left=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)left=Date.now();else if(site&&left&&Date.now()-left>18e5&&navigator.onLine&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName))location.reload()});
}
