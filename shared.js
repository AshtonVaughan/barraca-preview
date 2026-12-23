// Live "next stop" in Gold Coast time (UTC+10, no daylight saving) and the package estimator.
const STOPS=[{d:3,day:'Wednesday',meal:'dinner',s:'17:30',e:'19:30',place:'49 Cypress Drive',sub:'Broadbeach Waters',map:'https://maps.app.goo.gl/xCqCckY8BgjsnamR9'},
{d:4,day:'Thursday',meal:'lunch',s:'11:30',e:'13:30',place:'Hellenic Function Centre',sub:'Bundall',map:'https://maps.app.goo.gl/kviJpaHN6PkFHXvt7'},
{d:4,day:'Thursday',meal:'dinner',s:'18:00',e:'20:00',place:'Star Liquor',sub:'Chevron Island',map:'https://maps.app.goo.gl/VLNcLATUz6Ppv4Hs9'},
{d:5,day:'Friday',meal:'lunch',s:'12:00',e:'13:30',place:'Cnr Scarborough & Lawson St',sub:'Southport',map:'https://maps.app.goo.gl/FkiMeK3ggZowVzccA'}];
const mins=t=>{const[h,m]=t.split(':');return h*60+ +m};
const t12=t=>{let[h,m]=t.split(':').map(Number);const p=h>=12?'pm':'am';h=h%12||12;return h+(m?':'+String(m).padStart(2,'0'):'')+p};
const span=s=>{const a=t12(s.s),b=t12(s.e);return (a.slice(-2)===b.slice(-2)?a.slice(0,-2):a)+' to '+b};
function nextStop(now=new Date()){const g=new Date(now.getTime()+10*36e5);const cur=g.getUTCDay()*1440+g.getUTCHours()*60+g.getUTCMinutes();
 let best=null;STOPS.forEach((s,i)=>{const a=s.d*1440+mins(s.s),b=s.d*1440+mins(s.e);const open=cur>=a&&cur<b;let w=open?0:(a-cur+10080)%10080;if(!best||w<best.w)best={i,w,open,...s}});
 const h=Math.floor(best.w/60),m=best.w%60;best.when=best.open?'Serving right now':h>=24?`In ${Math.floor(h/24)} day${h>=48?'s':''}`:h?`In ${h} hr ${m} min`:`In ${m} min`;return best}
document.addEventListener('DOMContentLoaded',()=>{const n=nextStop();
 document.querySelectorAll('[data-next]').forEach(e=>{const k=e.dataset.next;e.textContent=k==='when'?n.when:k==='title'?`${n.day} ${n.meal}`:k==='place'?n.place:k==='sub'?n.sub:k==='time'?span(n):''});
 document.querySelectorAll('[data-stop]').forEach(e=>{if(+e.dataset.stop===n.i){e.classList.add('is-next');e.querySelectorAll('[data-flag]').forEach(f=>f.textContent=n.open?'Serving now':'Next stop')}});
 document.querySelectorAll('[data-est]').forEach(f=>{const g=f.querySelector('[name=guests]');const run=()=>{const r=+f.querySelector('[name=pkg]:checked').value,q=+g.value,t=r*q;f.querySelector('[data-guests]').textContent=q;f.querySelector('[data-total]').textContent='$'+t.toLocaleString('en-AU');f.querySelector('[data-inc]').textContent='$'+Math.round(t*1.1).toLocaleString('en-AU');g.style.setProperty('--p',(q-g.min)/(g.max-g.min)*100+'%')};f.addEventListener('input',run);run()})});
