// Use the existing service controls so introductory shortcuts share the same behaviour.
const services=document.getElementById('services');
const reducedMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function focusBuilder(){
 services.scrollIntoView({behavior:reducedMotion()?'auto':'smooth',block:'start'});
 services.querySelector('button[aria-pressed="true"],button')?.focus({preventScroll:true});
}
document.querySelector('.project-start')?.addEventListener('click',event=>{event.preventDefault();focusBuilder();});
document.querySelectorAll('[data-start-service]').forEach(button=>button.addEventListener('click',()=>{
 const service=services.querySelector(`[data-service="${button.dataset.startService}"]`);
 if(service){service.click();focusBuilder();}
}));

const levelSlider=document.getElementById('project-level');
const levelDescriptions=[
 ['Keep it simple','Everyday jobs at home: start with a front change, light swap, cooker job or alarm system.'],
 ['Manage properties','For property services and estates teams: more categories for maintenance, fuseboards and work across premises.'],
 ['Plan a project','For landlords, construction teams and engineering managers: all categories, including rewires, automation and cable supply.']
];
function setProjectLevel(value){
 const level=Math.max(0,Math.min(2,Number(value)||0));
 levelSlider.value=String(level);
 levelSlider.setAttribute('aria-valuetext',levelDescriptions[level][0]);
 document.getElementById('project-level-description').textContent=levelDescriptions[level][1];
 document.querySelectorAll('[data-project-level]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.projectLevel)===level)));
 document.querySelectorAll('[data-start-service]').forEach(button=>{
  const visible=Number(button.dataset.minLevel)<=level;
  const entering=button.hidden&&visible;
  button.hidden=!visible;
  if(entering&&!reducedMotion())button.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'});
 });
}
levelSlider.addEventListener('input',()=>setProjectLevel(levelSlider.value));
document.querySelectorAll('[data-project-level]').forEach(button=>button.addEventListener('click',()=>setProjectLevel(button.dataset.projectLevel)));
setProjectLevel(0);
