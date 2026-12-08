const intervalMs=60_000,visitMs=6_000;
const sayings=[
 'Hot crowd, hot crowd!',
 'Overload of Xmas!',
 'It’s all too much…',
 'The goose is cooked, the turkey is done… damn!',
 'Get to the snippers…',
 'We’re fixing Xmas!'
];
let nextSaying=0;
let dismissed=false,leaving,cycle;
try{dismissed=sessionStorage.getItem('juswrk-grinch-dismissed')==='yes';}catch{}
const visitor=document.createElement('aside');visitor.className='festive-visitor';visitor.hidden=true;visitor.setAttribute('aria-label','Festive visitor');
visitor.innerHTML=`<div class="grinch-bubble"><p role="status" aria-live="polite"></p><button type="button" aria-label="Dismiss Grinch for this visit" title="Dismiss for this visit">×</button></div>
<div class="festive-scene" aria-hidden="true"><div class="product-tree"><div class="product-tree-row"><img src="assets/item-04-white-pendant.jpg" alt="" width="40" height="40" loading="lazy"></div><div class="product-tree-row"><img src="assets/item-64.jpg" alt="" width="40" height="40" loading="lazy"><img src="assets/fire-heat-smoke.jpg" alt="" width="40" height="40" loading="lazy"></div><div class="product-tree-row"><img src="assets/item-02.jpg" alt="" width="40" height="40" loading="lazy"><img src="assets/cctv.jpg" alt="" width="40" height="40" loading="lazy"><img src="assets/fire-callpoint.jpg" alt="" width="40" height="40" loading="lazy"></div><div class="product-tree-row"><img src="assets/item-65.jpg" alt="" width="40" height="40" loading="lazy"><img src="assets/fire-combined.jpg" alt="" width="40" height="40" loading="lazy"><img src="assets/item-03.jpg" alt="" width="40" height="40" loading="lazy"><img src="assets/fire-panel-photo.jpg" alt="" width="40" height="40" loading="lazy"></div><span class="product-tree-trunk"></span></div><svg class="tree-bulb" viewBox="0 0 52 70"><path d="M17 44c0-10-13-11-13-25a22 22 0 0 1 44 0c0 14-13 15-13 25Z" fill="#fff1a5" stroke="#dbab38" stroke-width="3"/><path d="m20 25 6 17 6-17" fill="none" stroke="#dba43d" stroke-width="2"/><path d="M17 44h18v15H17Z" fill="#a1aeb1" stroke="#60777b" stroke-width="2"/><path d="m18 48 16 3m-16 2 16 3m-12 5h8" stroke="#53696d" stroke-width="2"/></svg><svg class="tree-helping-hand" viewBox="0 0 125 180"><path d="M120 175Q90 18 25 22l-8 6 16 6Q80 37 91 178" fill="#8dc537" stroke="#4c7a24" stroke-width="3"/><path d="m27 24-19-7m18 12L5 29m24 4-14 12" fill="none" stroke="#8dc537" stroke-width="8" stroke-linecap="round"/></svg><svg class="grinch-character" viewBox="0 0 180 220" aria-hidden="true" focusable="false">
<defs><linearGradient id="grinch-fur" x2=".6" y2="1"><stop stop-color="#b7df43"/><stop offset="1" stop-color="#68a529"/></linearGradient><linearGradient id="grinch-coat" x2="1" y2="1"><stop stop-color="#e73c40"/><stop offset="1" stop-color="#a7172b"/></linearGradient></defs>
<path d="M29 218q-1-58 31-66h61q28 14 34 66" fill="url(#grinch-coat)" stroke="#822236" stroke-width="3"/>
<path d="m44 166 17-14 29 20 30-20 17 16-27 22-20-12-21 11Z" fill="#fff9eb"/>
<path d="m46 87-18-8 8 20-17-1 19 18q3 29 28 39l24 10 25-10q29-13 30-41l18-17-18 1 8-21-20 10q-39-30-87 0Z" fill="url(#grinch-fur)" stroke="#4c7a24" stroke-width="2.5"/>
<path d="M49 82Q53 18 99 14q46-2 51 34l-20 4q-7-18-26-9l-9 28Z" fill="url(#grinch-coat)" stroke="#822236" stroke-width="2"/>
<path d="M45 77q41-19 89-2l1 15q-49-14-90 3Z" fill="#fff9eb" stroke="#e0dfce" stroke-width="2"/>
<circle cx="144" cy="48" r="15" fill="#fff9eb"/>
<path d="M49 107q15-11 29 1-8 22-25 10Z" fill="#f4df66"/><path d="M102 108q15-12 29-1l-4 11q-17 12-25-10Z" fill="#f4df66"/>
<ellipse cx="67" cy="113" rx="3.5" ry="7" fill="#2e3a1c"/><ellipse cx="114" cy="113" rx="3.5" ry="7" fill="#2e3a1c"/>
<path d="M49 99q15-14 28-1m26 0q14-13 27-1" fill="none" stroke="#4c6225" stroke-width="4" stroke-linecap="round"/>
<path d="M82 124q9-9 18 0-8 13-18 0Z" fill="#548229"/>
<path d="M47 127q39 37 85-3-7 29-34 29-29 2-51-26Z" fill="#f5f6dd"/>
<path d="M43 125q7-9 15-1m67 0q8-10 15-1M52 136q39 30 78-9" fill="none" stroke="#426322" stroke-width="3" stroke-linecap="round"/><ellipse cx="49" cy="123" rx="7" ry="4" fill="#b4db53"/><ellipse cx="133" cy="122" rx="7" ry="4" fill="#b4db53"/>
<path d="M30 209q-20-30-19-44l10 1q6 14 17 19m111 22q21-24 19-41l-9-1q-4 15-17 19" fill="url(#grinch-fur)" stroke="#4c7a24" stroke-width="2"/>
<path d="M87 188v32" stroke="#7c1b2a" stroke-width="3"/><circle cx="98" cy="199" r="3" fill="#f6dd92"/><circle cx="98" cy="214" r="3" fill="#f6dd92"/>
</svg></div>`;
document.body.append(visitor);
function hide(){visitor.classList.remove('is-visiting');visitor.querySelector('[role=status]').textContent='';setTimeout(()=>{if(!visitor.classList.contains('is-visiting'))visitor.hidden=true;},650);}
function visit(){
 if(dismissed||document.hidden||document.querySelector('dialog[open]'))return;
 clearTimeout(leaving);visitor.hidden=false;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{visitor.classList.add('is-visiting');visitor.querySelector('[role=status]').textContent=sayings[nextSaying];nextSaying=(nextSaying+1)%sayings.length;}));
 leaving=setTimeout(hide,visitMs);
}
visitor.querySelector('button').addEventListener('click',()=>{dismissed=true;clearInterval(cycle);clearTimeout(leaving);hide();try{sessionStorage.setItem('juswrk-grinch-dismissed','yes');}catch{}});
if(!dismissed)cycle=setInterval(visit,intervalMs);
document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();});
document.addEventListener('beforematch',hide);
