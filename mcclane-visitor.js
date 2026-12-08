const lines=['I’m a Xmas movie, ya know!','Welcome to the party, pal!','Yippee-ki-yay!','Come out to the coast.','Think, think.'];
let nextLine=0,currentLine='',soundEnabled=false;
const canSpeak='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
function speakLine(){
 if(!soundEnabled||!canSpeak||!currentLine||document.hidden)return;
 speechSynthesis.cancel();
 const speech=new SpeechSynthesisUtterance(currentLine);speech.lang='en-GB';speech.rate=.95;speech.pitch=.9;speech.volume=.8;
 speechSynthesis.speak(speech);
}
let dismissed=false,cycle,leaving;
try{dismissed=sessionStorage.getItem('juswrk-mcclane-dismissed')==='yes';}catch{}
const visitor=document.createElement('aside');visitor.className='festive-visitor mcclane-visitor';visitor.hidden=true;visitor.setAttribute('aria-label','John McClane Christmas movie cameo');
visitor.innerHTML=`<div class="grinch-bubble"><p role="status" aria-live="polite"></p><button type="button" class="mcclane-sound" aria-label="Enable spoken movie lines" aria-pressed="false">Sound off</button><button data-dismiss-mcclane type="button" aria-label="Dismiss John McClane for this visit" title="Dismiss for this visit">×</button></div>
<svg class="mcclane-character" viewBox="0 0 180 250" aria-hidden="true" focusable="false">
<defs><linearGradient id="mcclane-skin" x2="1" y2="1"><stop stop-color="#edbd95"/><stop offset="1" stop-color="#b77e5e"/></linearGradient><linearGradient id="mcclane-vest" x2="1" y2="1"><stop stop-color="#fffef8"/><stop offset="1" stop-color="#c9c8bb"/></linearGradient></defs>
<path d="M25 250 20 183q1-28 36-35l13-15h42l13 15q35 10 36 35l-6 67" fill="url(#mcclane-skin)" stroke="#895d48" stroke-width="2"/>
<path d="m55 150 12-10q-2 41 23 43 24-2 23-43l12 10 13 100H41Z" fill="url(#mcclane-vest)" stroke="#b7b7a8" stroke-width="2"/>
<path d="M70 127v26q20 24 39 0v-26" fill="url(#mcclane-skin)" stroke="#a16e53" stroke-width="2"/>
<ellipse cx="44" cy="81" rx="9" ry="16" fill="#c88d6b"/><ellipse cx="137" cy="81" rx="9" ry="16" fill="#c88d6b"/>
<path d="M44 59Q43 13 91 13q48 1 47 46l-7 48q-5 31-40 39-34-7-41-37Z" fill="url(#mcclane-skin)" stroke="#895d48" stroke-width="2.5"/>
<path d="M44 73Q27 27 61 14l8 8q-19 21-15 46m75 3q9-39-17-49l10-8q31 18 16 60" fill="#55473b"/>
<path d="M63 29q27-13 51 0M64 45q27-8 51 0" fill="none" stroke="#b68263" stroke-width="2" opacity=".6"/>
<path d="m56 65 23-4m22 0 23 5" stroke="#624c3c" stroke-width="5" stroke-linecap="round"/>
<path d="M57 76q12-7 22 0m22 0q11-7 22 0" fill="#f3eee4" stroke="#895d48" stroke-width="2"/>
<circle cx="69" cy="75" r="3" fill="#48666b"/><circle cx="111" cy="75" r="3" fill="#48666b"/>
<path d="m91 78-6 19 12 1" fill="none" stroke="#9d6a50" stroke-width="2.5" stroke-linecap="round"/>
<path d="M68 111q23 13 45-5-5 20-23 20-14-1-22-15Z" fill="#694b40"/><path d="M72 112q21 7 36-3l-5 9-24 1Z" fill="#fff9e8"/>
<path d="m58 100 4 2m-1 8 4 2m-2 8 4 2m3 7 3 2m8 4 3 1m13-1 3-1m9-6 3-2m7-8 3-2m0-10 3-2" stroke="#6f594d" stroke-width="2" opacity=".65"/>
<path d="M71 152q19 53 37 0" fill="none" stroke="#7c817c" stroke-width="2"/><rect x="86" y="186" width="12" height="18" rx="3" fill="#a2aba7" stroke="#68746e" transform="rotate(8 92 195)"/>
<path d="M50 213 62 206m44 19 13-4m-62 15 9 3" stroke="#b3ad99" stroke-width="5" opacity=".55" stroke-linecap="round"/>
<path d="M22 227q-6-24-8-50l7-8q12 23 16 49m118 10q14-25 14-48l-9-10q-9 24-19 44" fill="url(#mcclane-skin)" stroke="#895d48" stroke-width="2"/>
</svg>`;
document.body.append(visitor);
const soundButton=visitor.querySelector('.mcclane-sound');soundButton.hidden=!canSpeak;
soundButton.addEventListener('click',()=>{
 soundEnabled=!soundEnabled;soundButton.setAttribute('aria-pressed',String(soundEnabled));soundButton.setAttribute('aria-label',soundEnabled?'Mute spoken movie lines':'Enable spoken movie lines');soundButton.textContent=soundEnabled?'Sound on':'Sound off';
 if(soundEnabled)speakLine();else if(canSpeak)speechSynthesis.cancel();
});
function hide(){if(soundEnabled&&canSpeak)speechSynthesis.cancel();visitor.classList.remove('is-visiting');setTimeout(()=>{if(!visitor.classList.contains('is-visiting')){visitor.hidden=true;visitor.querySelector('[role=status]').textContent='';}},650);}
function visit(){
 if(dismissed||document.hidden||document.querySelector('dialog[open]'))return;
 clearTimeout(leaving);currentLine=lines[nextLine];nextLine=(nextLine+1)%lines.length;visitor.hidden=false;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{visitor.classList.add('is-visiting');visitor.querySelector('[role=status]').textContent=currentLine;speakLine();}));
 leaving=setTimeout(hide,6000);
}
visitor.querySelector('[data-dismiss-mcclane]').addEventListener('click',()=>{dismissed=true;clearTimeout(firstVisit);clearTimeout(leaving);clearInterval(cycle);hide();try{sessionStorage.setItem('juswrk-mcclane-dismissed','yes');}catch{}});
// Half a minute between cameos; each character returns every full minute.
const firstVisit=dismissed?null:setTimeout(()=>{visit();cycle=setInterval(visit,60000);},30000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();});
