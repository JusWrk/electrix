import {spurCatalogue} from './spur-catalogue.js?v=20261208-github';
import {data} from './data.js?v=20261208-github';
import {cableCatalogue} from './cable-catalogue.js?v=20261208-github';
export const spurProducts=spurCatalogue.filter(p=>p.eligible);
export const spurBoxes=[{id:'surface',name:'Surface backbox',price:25},{id:'cavity',name:'Plasterboard cavity box',price:15},{id:'chased',name:'Metal wall-chased backbox',price:35}];
export const spurSupplies=[{id:'ring',name:'Existing socket / nearest ring via a JB',price:40},{id:'board',name:'New circuit at the fuseboard',price:45}];
export const spurCables=cableCatalogue.filter(c=>c.range==='twin'&&c.cores===2&&[2.5,4].includes(c.size));
const round=n=>Math.round(n*100)/100;
export const spurProduct=id=>spurProducts.find(p=>p.id===id);
export function validSpurItem(i){
 if(!spurProduct(i.id)||!Number.isInteger(i.qty)||i.qty<1||i.qty>100||!['new','replace'].includes(i.mode)||i.supply!=='supply')return false;
 if(i.mode==='replace')return i.spur===undefined;
 const p=i.spur;
 return !!p&&spurBoxes.some(b=>b.id===p.box)&&spurSupplies.some(s=>s.id===p.supplyPoint)&&spurCables.some(c=>c.id===p.cableId)&&Number.isFinite(p.distance)&&p.distance>0&&p.distance<=10000&&Array.isArray(p.routes)&&p.routes.length>0&&p.routes.length<=30&&p.routes.every(r=>data.routes.some(m=>m.id===r.id&&!['2','5','10','12'].includes(m.id))&&Number.isFinite(r.metres)&&r.metres>0&&r.metres<=10000);
}
export function spurCosts(i){
 const p=spurProduct(i.id),supply=round(p.unitPrice*i.qty);
 if(i.mode==='replace')return {supply,replacement:25*i.qty,box:0,connection:0,cable:0,routing:0,routeMetres:0,cableMetres:0,total:round(supply+25*i.qty)};
 const s=i.spur,routeMetres=round(s.routes.reduce((n,r)=>n+r.metres,0)),cableMetres=round((routeMetres+.5)*i.qty);
 const box=spurBoxes.find(b=>b.id===s.box).price*i.qty,connection=spurSupplies.find(p=>p.id===s.supplyPoint).price*i.qty;
 const cable=round(cableMetres*spurCables.find(c=>c.id===s.cableId).price),routing=round(s.routes.reduce((n,r)=>n+data.routes.find(m=>m.id===r.id).rate*r.metres,0)*i.qty);
 return {supply,replacement:0,box,connection,cable,routing,routeMetres,cableMetres,total:round(supply+box+connection+cable+routing)};
}
export function spurDetails(i){const p=spurProduct(i.id),cost=spurCosts(i),newWork=i.mode==='new';return {name:p.name,basis:newWork?`${i.qty} new spur location(s). Per location: ${spurBoxes.find(b=>b.id===i.spur.box).name}; ${spurSupplies.find(s=>s.id===i.spur.supplyPoint).name}; estimated supply distance ${i.spur.distance} m. ${cost.routeMetres} m measured route + 0.5 m connections per spur; ${cost.cableMetres} m cable supplied in total. ${spurCables.find(c=>c.id===i.spur.cableId).name}. Route methods per spur: ${i.spur.routes.map(r=>`${r.metres} m ${data.routes.find(m=>m.id===r.id).name}`).join('; ')}. Backbox, supply connection, cable and route labour included once for each location. We confirm circuit suitability and protection before installation.`:`Direct FCU front replacement at the existing location: fitting supply + £25 replacement labour per unit. Existing wiring and backbox retained, subject to suitability.`,rate:round(cost.total/i.qty),total:cost.total};}
export function spurQuoteLines(i){const p=spurProduct(i.id),c=spurCosts(i),procurement=`Purchasing reference: ${p.manufacturer} · ${p.mpn} · Rexel ${p.supplierCode} · ${p.supplierUrl}`;
 const lines=[{name:`${i.qty} × ${p.name} · FCU supply`,basis:procurement,price:c.supply}];
 if(i.mode==='replace')lines.push({name:'Replace FCU front/s',basis:`${i.qty} × £25 replacement labour. Existing location, cable and suitable backbox.`,price:c.replacement});
 else {const s=i.spur;lines.push({name:spurBoxes.find(b=>b.id===s.box).name+' & fitting',basis:`${i.qty} location(s). Backbox fitting charge; routing is separate below.`,price:c.box},{name:spurSupplies.find(p=>p.id===s.supplyPoint).name,basis:`${i.qty} supply connection(s). Confirm circuit suitability and protection before work.`,price:c.connection},{name:'Spur cable supply',basis:`${spurCables.find(c=>c.id===s.cableId).name}. ${i.qty} × (${c.routeMetres} m measured route + 0.5 m connections) = ${c.cableMetres} m.`,price:c.cable},{name:'Spur route labour & tools',basis:spurDetails(i).basis,price:c.routing});}
 return lines;
}
