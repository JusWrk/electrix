import {data} from './data.js?v=20261208-github';
import {cableCatalogue,cableById,cableInstallationMethods} from './cable-supply.js?v=20261208-github';
export const circuitTypes={ring:'Socket ring · 2.5 / 4 mm² · two cable runs',radial:'Socket radial · 2.5 / 4 mm²',lighting:'Lighting · 1 / 1.5 mm²',cooker:'Cooker circuit',shower:'Shower circuit',garage:'Garage supply',immersion:'Immersion heater',subboard:'Sub-board supply',sauna:'Sauna',hottub:'Hot tub',custom:'Other circuit · choose cable specification'};
export function circuitCableOptions(kind,outdoor=false){return cableCatalogue.filter(c=>Number.isFinite(c.price)&&(c.range!=='twin'?(kind==='custom'||outdoor)&&(!['ring','radial'].includes(kind)||[2.5,4].includes(c.size)):c.cores===2&&(['ring','radial'].includes(kind)?[2.5,4].includes(c.size):kind==='lighting'?[1,1.5].includes(c.size):[2.5,4,6,10,16].includes(c.size))));}
const round=n=>Math.round(n*100)/100;
export function recommendedCable(kind){return cableCatalogue.find(c=>c.range==='twin'&&c.cores===2&&c.size===({ring:2.5,radial:4,lighting:1.5}[kind]||2.5)&&Number.isFinite(c.price));}
export function validCircuitPlan(p){
 if(!p||!Object.hasOwn(circuitTypes,p.kind)||!['cut','roll'].includes(p.purchase))return false;
 const c=cableById(p.cableId),runs=p.kind==='ring'?2:1;
 if(!c||!Number.isFinite(c.price)||p.runs!==runs||!Number.isInteger(p.metres)||p.metres<1||p.metres>500||!Number.isInteger(p.rolls)||p.rolls<1||p.rolls>100||(p.purchase==='roll'&&p.metres!==100))return false;
 if(!circuitCableOptions(p.kind,p.outdoor===true).some(option=>option.id===c.id))return false;
 if(!Array.isArray(p.routes)||p.routes.length<1||p.routes.length>30)return false;
 const methods=cableInstallationMethods(c.id);
 return p.routes.every(r=>methods.some(m=>m.id===r.id)&&Number.isFinite(r.metres)&&r.metres>0&&r.metres<=10000);
}
export function circuitCosts(p,item={}){
 const c=cableById(p.cableId),metres=p.metres*(p.purchase==='roll'?p.rolls:p.runs);
 const supply=round(metres*c.price);
 const routing=round(p.routes.reduce((sum,r)=>sum+(data.routes.find(m=>m.id===r.id).rate+(item.type==='fitting'&&['2','3','35','36',...Array.from({length:16},(_,i)=>String(64+i))].includes(item.id)&&r.id==='6'?20:0))*r.metres+(item.type==='fitting'&&['2','3','35','36',...Array.from({length:16},(_,i)=>String(64+i))].includes(item.id)&&r.id==='9'?15:0),0));
 return {supply,routing,metres,routeMetres:round(p.routes.reduce((sum,r)=>sum+r.metres,0)),total:round(supply+routing)};
}
export function circuitDescription(p){const c=cableById(p.cableId);return `${circuitTypes[p.kind]}. ${c.name}; ${p.purchase==='roll'?`${p.rolls} × 100 m rolls`:`${p.runs} × ${p.metres} m cut length(s)`}. Routes: ${p.routes.map(r=>`${r.metres} m ${data.routes.find(m=>m.id===r.id).name}`).join('; ')}. Route labour and tools priced once for this circuit, regardless of fitting quantity${p.kind==='ring'?' or the two ring cable runs':''}. Final cable sizing, protection, connections and circuit suitability confirmed before installation.`;}
