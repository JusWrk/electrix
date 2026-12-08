import {data} from './data.js?v=20261208-github';
import {cableCatalogue} from './cable-catalogue.js?v=20261208-github';
export {cableCatalogue};
export const cableRanges=[
 {id:'twin',name:'Twin & Earth',description:'Flat PVC cable for fixed wiring, with an uninsulated circuit protective conductor. Choose twin & earth or 3-core & earth.',guidance:[['Best suited to','General fixed wiring for lighting and power inside buildings, commonly concealed within walls, floors and ceilings.'],['Typical installation','Clipped directly inside the building, or run in suitable conduit or trunking where protection is needed.'],['Outdoor preference','For a protected outdoor section, we check that the supplied cable is suitable for the conditions and use appropriate weather-resistant conduit. Standard grey Twin & Earth is not our choice for exposed garden runs or direct burial; conduit alone does not establish suitability for a wet or buried route.']],use:'Fixed wiring · indoor circuits',image:'assets/cable-category-twin.jpg'},
 {id:'h07',name:'H07RN-F',description:'Flexible rubber-sheathed power cable for portable equipment and demanding environments. Choose 2, 3, 4 or 5 cores.',guidance:[['Best suited to','Appliance hook-ups, equipment connections and flexible supplies. Suitable grades can also be used for fixed garden lighting, including clipped-direct routes where the manufacturer permits and damage is unlikely.'],['Outdoor properties','UV, moisture and oil resistance make appropriately specified H07RN-F useful indoors and outdoors. Chemical resistance depends on the substance and exposure; we check the supplied cable’s data rather than assume resistance to every chemical.'],['Our garden preference','Black, UV-stable conduit along a secure garden or fence-line route gives a tidier finish and extra protection against knocks and snagging. Support it properly and allow for fence movement. Conduit does not remove the need to check cable ratings and installation conditions.']],use:'Flexible rubber · equipment supplies',image:'assets/cable-category-h07.jpg'},
 {id:'swa',name:'SWA',description:'Steel wire armoured power cable with XLPE insulation and a black PVC sheath. Choose the conductor size, cores and core identification required.',guidance:[['Best suited to','Submains and sub-distribution, outbuilding supplies and larger-load equipment. Also used for external lighting and power where a robust fixed supply is needed.'],['Typical installation','Cleated securely along external walls or supported routes, with suitable glands and the armour’s earthing arrangement confirmed as part of the installation design.'],['Buried routes','Suitable SWA can be laid directly in free-draining soil. We agree the trench route, burial depth, bedding, identification and any additional protection for the site before installation. Choose SWA where the route calls for armour and a designed underground feed.']],use:'Armoured cable · outdoor feeds',image:'assets/cable-category-swa.jpg'}
];
export const cableById=id=>cableCatalogue.find(c=>c.id===id);
export const cableTerminations=Object.freeze([
 {id:'jb-jb',name:'JB to JB',price:35},
 {id:'jb-rcbo',name:'JB to RCBO',price:55},
 {id:'supply-isolator',name:'Supply to isolator',price:260},
 {id:'supply-fused-isolator',name:'Supply to fused isolator',price:310}
]);
export const cableInstallationMethods=cableId=>data.routes.filter(r=>r.id!=='2'&&(cableById(cableId)?.range==='swa'||!['5','10','12'].includes(r.id)));
export const validCableItem=i=>{
 const c=cableById(i.cableId);
 if(!c||c.price===null||!Number.isInteger(i.metres)||i.metres<1||i.metres>500)return false;
 if(i.cableService===undefined||i.cableService==='supply')return i.termination===undefined&&(i.installationRoutes===undefined||(Array.isArray(i.installationRoutes)&&i.installationRoutes.length===0));
 if(i.cableService!=='install'||!cableTerminations.some(t=>t.id===i.termination)||!Array.isArray(i.installationRoutes)||!i.installationRoutes.length||i.installationRoutes.length>30)return false;
 const methods=cableInstallationMethods(i.cableId);
 return i.installationRoutes.every(r=>methods.some(m=>m.id===r.id)&&Number.isFinite(r.metres)&&r.metres>0&&r.metres<=500);
};
const round=value=>Math.round(value*100)/100;
export function cableCosts(i){
 const c=cableById(i.cableId),install=i.cableService==='install';
 const supply=round(c.price*i.metres*i.qty),routing=install?round(i.installationRoutes.reduce((sum,r)=>sum+data.routes.find(m=>m.id===r.id).rate*r.metres,0)*i.qty):0,termination=install?cableTerminations.find(t=>t.id===i.termination):null;
 return {supply,routing,termination:termination?round(termination.price*i.qty):0,terminationName:termination?.name,total:round(supply+routing+(termination?termination.price*i.qty:0))};
}
export function cableDetails(i){const c=cableById(i.cableId),cost=cableCosts(i),installed=i.cableService==='install';return {name:`${c.name} · ${i.metres} m cut length${installed?' · supply & install':''}`,basis:`${i.qty} length${i.qty===1?'':'s'} × ${i.metres} m = ${i.qty*i.metres} m of cable at £${c.price.toFixed(2)}/m. ${c.usageRestriction?c.usageRestriction+'. ':''}${installed?`Cable £${cost.supply.toFixed(2)} + routing £${cost.routing.toFixed(2)} + ${cost.terminationName} £${cost.termination.toFixed(2)}. Routes per length: ${cableRouteDescription(i)}. One termination package per length; each length repeats these installation methods. These routes are priced here and must not be added again in the general route builder. Final connections, device specification and installation suitability confirmed before work.`:'Supply only. Installation and termination accessories are separate.'}`,rate:round(cost.total/i.qty),total:cost.total};}
export const cableRouteDescription=i=>(i.installationRoutes||[]).map(r=>`${r.metres} m ${data.routes.find(m=>m.id===r.id).name}`).join('; ');
export const cableDeliveryDetails=s=>({name:s.cableDelivery==='uk'?'UK cable delivery':'Local cable drop-off',basis:s.cableDelivery==='uk'?'£5 once per cable order. Estimated 1–2 working days, subject to stock and delivery confirmation.':'Free drop-off in the Ellesmere Port area, arranged when the order is confirmed.',price:s.cart.some(i=>i.type==='cable')&&s.cableDelivery==='uk'?5:0});
export function addCableCut(cart,cableId,metres,qty,installation={}){const item={type:'cable',cableId,metres,qty,...(installation.cableService==='install'?{cableService:'install',termination:installation.termination,installationRoutes:installation.installationRoutes?.map(r=>({id:r.id,metres:r.metres}))}:{cableService:'supply'})};if(!validCableItem(item)||!Number.isInteger(qty)||qty<1||qty>100)throw new Error('Choose a priced cable, 1–500 whole metres per length and 1–100 lengths. For installation, choose a termination and add positive route sections.');if(cart.length>=50)throw new Error('Your project has reached 50 item lines.');return [...cart,item];}

export const isCableSupplyOnly=s=>s.cart.length>0&&s.cart.every(i=>i.type==='cable'&&i.cableService!=='install')&&!(s.rooms?.length)&&!s.routes.some(r=>r.metres>0)&&!s.extras&&!s.testing&&s.materials!=='extra';
