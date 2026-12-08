import {circuitTypes,circuitCableOptions,recommendedCable,validCircuitPlan,circuitCosts} from './circuit-cable.js?v=20261208-github';
import {cableCatalogue,cableById,cableInstallationMethods} from './cable-supply.js?v=20261208-github';
export function mountCircuitSelector({changed}){
 const $=id=>document.getElementById(id),money=n=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'}).format(n);
 let context={},key='',routes=[{id:'3',metres:0}];
 const root=$('circuit-selector');
 const node=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 for(const [id,label] of Object.entries(circuitTypes))$('circuit-kind').append(new Option(label,id));
 function populateSpecifications(kind,previous=''){
 const options=context.outdoor?cableCatalogue.filter(c=>Number.isFinite(c.price)&&['h07','swa'].includes(c.range)&&[2.5,4].includes(c.size)):circuitCableOptions(kind);$('circuit-spec').replaceChildren(new Option('Select cable type and size',''));
 for(const c of options)$('circuit-spec').append(new Option(`${c.name} · ${money(c.price)}/m`,c.id));
 $('circuit-spec').value=options.some(c=>c.id===previous)?previous:!context.outdoor&&['ring','radial','lighting'].includes(kind)?recommendedCable(kind).id:'';
 $('circuit-spec').disabled=false;
 }
 function active(){return !root.hidden&&$('circuit-connection').value==='new';}
 function read(){return {kind:$('circuit-kind').value,cableId:$('circuit-spec').value,purchase:$('circuit-purchase').value,outdoor:context.outdoor===true,metres:$('circuit-purchase').value==='roll'?100:Number($('circuit-metres').value),runs:$('circuit-kind').value==='ring'?2:1,rolls:Number($('circuit-rolls').value),routes:routes.filter(r=>r.metres>0).map(r=>({...r}))};}
 function drawRoutes(){const methods=cableInstallationMethods($('circuit-spec').value);$('circuit-routes').replaceChildren();routes.forEach((r,index)=>{
 if(!methods.some(m=>m.id===r.id))r.id=methods[0].id;
 const row=node('div');row.className='circuit-route';const ml=node('label','Installation method'),m=node('select');m.setAttribute('aria-label',`Circuit route ${index+1} method`);methods.forEach(d=>m.append(new Option(d.name,d.id)));m.value=r.id;m.addEventListener('change',()=>{r.id=m.value;render();changed();});ml.append(m);
 const ll=node('label','Route section (m)'),l=node('input');l.type='number';l.min='1';l.max='10000';l.step='1';l.value=r.metres||'';l.setAttribute('aria-label',`Circuit route ${index+1} metres`);l.addEventListener('input',()=>{r.metres=Number(l.value);render();changed();});ll.append(l);
 const remove=node('button','Remove');remove.type='button';remove.className='remove';remove.setAttribute('aria-label',`Remove circuit route ${index+1}`);remove.addEventListener('click',()=>{routes.splice(index,1);drawRoutes();render();changed();});row.append(ml,ll,remove);$('circuit-routes').append(row);
 });}
 function selectKind(){populateSpecifications($('circuit-kind').value);drawRoutes();render();changed();}
 function error(){if(!active())return '';if(routes.some(r=>!Number.isFinite(r.metres)||r.metres<0))return 'Enter positive route lengths.';return validCircuitPlan(read())?'':'Choose a priced cable, a positive cut length or roll quantity, and at least one positive route section.';}
 function render(){
 const enabled=active(),p=read(),roll=p.purchase==='roll';$('circuit-new-fields').hidden=!enabled;$('circuit-cut-field').hidden=roll;$('circuit-roll-field').hidden=!roll;
 $('circuit-length-label').textContent=p.kind==='ring'?'Length of EACH ring cable run (m)':'Cable cut length (m)';
 if(!enabled)return;
 const box=$('circuit-price-summary');box.replaceChildren();const err=error();$('circuit-error').textContent=err;
 if(!err){const cost=circuitCosts(p,context.item),base=context.basePrice||0;
 for(const [label,value] of [['Cable supply',money(cost.supply)],['Fittings & installation',money(base)],['Route labour & tools',money(cost.routing)],['Supply & installation total',money(base+cost.total)]]){const line=node('div');line.append(node('span',label),node('strong',value));box.append(line);}
 $('circuit-material-note').textContent=`${cost.metres} m cable supplied; ${cost.routeMetres} m physical route. ${p.kind==='ring'?'Two cable runs; route labour charged once. ':''}Roll prices use the listed per-metre rate × 100; no drum discount is assumed. Spare cable is supplied to you. Allow for terminations and wall passes. This is a preliminary selection, not a cable-sizing calculation.`;
 }else{$('circuit-material-note').textContent='Routing is labour and tools only. Cable is charged separately. Choose your circuit, cable quantity and route to see both totals.';}
 }
 $('circuit-kind').addEventListener('change',selectKind);
 $('circuit-spec').addEventListener('change',()=>{drawRoutes();render();changed();});
 for(const id of ['circuit-connection','circuit-purchase','circuit-metres','circuit-rolls'])$(id).addEventListener('input',()=>{render();changed();});
 $('circuit-add-route').addEventListener('click',()=>{if(routes.length>=30)return;routes.push({id:'3',metres:0});drawRoutes();render();changed();});
 function update(next){context=next;root.hidden=!next.eligible;if(!next.eligible)return;
 const nextKey=`${next.service}:${next.mode}:${next.item.id}:${next.outdoor}`;
 if(key!==nextKey){key=nextKey;$('circuit-connection').value=['sockets','lights'].includes(next.service)&&next.mode==='new'?'new':'existing';
 const kinds=next.service==='sockets'?['ring','radial']:next.service==='lights'?['lighting']:next.service==='showers'?['shower']:next.service==='cookers'?['cooker']:Object.keys(circuitTypes).filter(k=>!['ring','radial','lighting'].includes(k));
 $('circuit-kind').replaceChildren(...kinds.map(k=>new Option(circuitTypes[k],k)));
 $('circuit-kind').value=next.service==='sockets'?'ring':next.service==='lights'?'lighting':next.service==='showers'?'shower':next.service==='cookers'?'cooker':'custom';
 populateSpecifications($('circuit-kind').value);drawRoutes();}
 $('circuit-connection').disabled=['sockets','lights'].includes(next.service)&&next.mode==='new';
 render();
 }
 return {update,active,plan:()=>structuredClone(read()),error,reset(){key='';routes=[{id:'3',metres:0}];$('circuit-metres').value='';$('circuit-rolls').value='1';},clearRoutes(){routes=[{id:'3',metres:0}];drawRoutes();render();}};
}
