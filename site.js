// Next stop in Gold Coast time (UTC+10, no daylight saving). Christmas Day and New Year's Day are skipped.
const STOPS=[[3,1050,1170],[4,690,810],[4,1080,1200],[5,720,810]],OFF=['12-25','01-01'];
(()=>{const g=new Date(Date.now()+36e6),now=g.getUTCHours()*60+g.getUTCMinutes();let hit=null;
for(let k=0;k<15&&!hit;k++){const d=new Date(g.getTime()+k*864e5);if(OFF.includes(d.toISOString().slice(5,10)))continue;STOPS.forEach((s,i)=>{if(!hit&&s[0]===d.getUTCDay()&&(k||now<s[2]))hit={i,open:!k&&now>=s[1]}})}
const e=hit&&document.querySelector(`[data-stop="${hit.i}"]`);if(e){e.classList.add('next');e.querySelector('em').textContent=hit.open?'Serving now':'Next stop'}})();

const mb=document.querySelector('.mb'),mm=document.getElementById('mm'),nav=o=>{mm.classList.toggle('open',o);mm.inert=!o;mb.setAttribute('aria-expanded',o)};nav(false);
mb.onclick=()=>nav(!mm.classList.contains('open'));mm.onclick=e=>{if(e.target.closest('a'))nav(false)};addEventListener('keydown',e=>{if(e.key==='Escape'&&mm.classList.contains('open')){nav(false);mb.focus()}});

const f=document.getElementById('quote'),$=s=>f.querySelector(s),aud=n=>'$'+Math.round(n).toLocaleString('en-AU'),calm=matchMedia('(prefers-reduced-motion: reduce)');let shown=0,raf;
function quote(){const p=$('[name=pkg]:checked'),n=+f.guests.value,total=p.value*n,name=p.dataset.name;
$('[data-guests]').textContent=n;$('[data-pick]').textContent=name;$('[data-inc]').textContent=aud(total*1.1);f.guests.style.setProperty('--p',(n-f.guests.min)/(f.guests.max-f.guests.min));
$('[data-mail]').href='mailto:enquiries@barraca.com.au?subject='+encodeURIComponent(`Catering quote: ${name} for ${n}`)+'&body='+encodeURIComponent(`Hi Barraca,\n\nI would like a quote for the ${name} package for about ${n} guests.\n\nDate:\nSuburb:\nStart time:\nMy phone number:\n`);
cancelAnimationFrame(raf);const from=shown,t0=performance.now(),out=$('[data-total]');if(calm.matches||!from){shown=total;out.textContent=aud(total);return}
(function step(t){const k=Math.min(1,Math.max(0,(t-t0)/420)),e=1-(1-k)**3;shown=from+(total-from)*e;out.textContent=aud(shown);if(k<1)raf=requestAnimationFrame(step);else shown=total})(t0)}
f.addEventListener('input',quote);f.addEventListener('submit',e=>e.preventDefault());quote();
