const lines=["Go ahead, make my day.","Do I feel lucky?","A man's got to know his limitations.","Get off my lawn."];
let nextLine=0,currentLine='',soundEnabled=false;
const canSpeak='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
function speakLine(){
 if(!soundEnabled||!canSpeak||!currentLine||document.hidden)return;
 speechSynthesis.cancel();
 const speech=new SpeechSynthesisUtterance(currentLine);speech.lang='en-GB';speech.rate=.95;speech.pitch=.9;speech.volume=.8;
 speechSynthesis.speak(speech);
}
let dismissed=false,cycle,leaving;
try{dismissed=sessionStorage.getItem('juswrk-eastwood-dismissed')==='yes';}catch{}
const visitor=document.createElement('aside');visitor.className='festive-visitor mcclane-visitor eastwood-visitor';visitor.hidden=true;visitor.setAttribute('aria-label','Clint Eastwood movie cameo');
visitor.innerHTML=`<div class="grinch-bubble"><p role="status" aria-live="polite"></p><button type="button" class="eastwood-sound" aria-label="Enable spoken movie lines" aria-pressed="false">Sound off</button><button data-dismiss-eastwood type="button" aria-label="Dismiss Clint Eastwood for this visit" title="Dismiss for this visit">×</button></div>
<svg class="mcclane-character eastwood-character" viewBox="0 0 180 250" aria-hidden="true" focusable="false">
<defs><linearGradient id="eastwood-skin" x2="1" y2="1"><stop stop-color="#e7b990"/><stop offset="1" stop-color="#ad7858"/></linearGradient></defs>
<path d="M21 250 27 182q4-27 39-35h48q35 8 39 35l10 68" fill="#514d37" stroke="#34362d" stroke-width="3"/>
<path d="m63 143 27 25 27-25 41 41-15 58-53-31-48 32-20-61Z" fill="#7c8060" stroke="#505840" stroke-width="3"/>
<path d="m30 200 59 25 60-25m-113 22 53 24 53-24" fill="none" stroke="#d5c7a0" stroke-width="7"/><path d="m38 239 50 11 53-11" fill="none" stroke="#493f2f" stroke-width="4"/>
<path d="M73 124v26l17 18 17-18v-26" fill="url(#eastwood-skin)" stroke="#95684f" stroke-width="2"/>
<ellipse cx="45" cy="86" rx="8" ry="14" fill="#bd8969"/><ellipse cx="134" cy="86" rx="8" ry="14" fill="#bd8969"/>
<path d="M45 54q6-33 45-34 40 1 45 34l-6 53q-7 25-39 36-32-11-39-36Z" fill="url(#eastwood-skin)" stroke="#8a614b" stroke-width="2"/>
<path d="m46 73-4-29 19-19 7 10-13 41m67-1-9-41 12-8 14 19-4 29" fill="#837768"/>
<path d="M51 64q14-10 28-1m22 0q13-10 27 2" fill="none" stroke="#62513e" stroke-width="5" stroke-linecap="round"/>
<path d="M52 77h27m22 0h25m-72 5 21 1m29 0 20-1" stroke="#5b4c3e" stroke-width="2.5" stroke-linecap="round"/>
<path d="m88 77-5 21 13 1" fill="none" stroke="#96694d" stroke-width="2.5"/>
<path d="M68 115q25 4 44-6" fill="none" stroke="#6b4938" stroke-width="3" stroke-linecap="round"/>
<path d="m59 102 4 2m0 9 4 2m3 9 4 2m6 5 4 1m13 0 4-1m8-7 4-2m3-10 4-2m0-9 4-2" stroke="#6b6156" stroke-width="2" opacity=".65"/>
<path d="m55 54 10-41q25-15 49 0l14 41Z" fill="#8b7453" stroke="#53462f" stroke-width="3"/>
<path d="m59 38 65-1 4 17H55Z" fill="#594a35"/>
<path d="M15 54q34-14 74-5 44-9 76 5-4 17-75 13-71 4-75-13Z" fill="#9c855f" stroke="#53462f" stroke-width="3"/>
<path d="m32 58 29 2m59 0 26-2" fill="none" stroke="#c0a77d" stroke-width="2"/>
</svg>`;
document.body.append(visitor);
const soundButton=visitor.querySelector('.eastwood-sound');soundButton.hidden=!canSpeak;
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
visitor.querySelector('[data-dismiss-eastwood]').addEventListener('click',()=>{dismissed=true;clearTimeout(firstVisit);clearTimeout(leaving);clearInterval(cycle);hide();try{sessionStorage.setItem('juswrk-eastwood-dismissed','yes');}catch{}});
// Eastwood arrives between the McClane and Grinch visits, then every minute.
const firstVisit=dismissed?null:setTimeout(()=>{visit();cycle=setInterval(visit,60000);},45000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();});
