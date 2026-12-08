import {propertyTypes} from './property-types.js?v=20261208-github';
import {validSpurItem,spurDetails,spurQuoteLines} from './fused-spurs.js?v=20261208-github';
import {validCircuitPlan,circuitCosts,circuitDescription} from './circuit-cable.js?v=20261208-github';
import {validCableItem,cableDetails,cableDeliveryDetails,cableById,isCableSupplyOnly,cableCosts,cableRouteDescription} from './cable-supply.js?v=20261208-github';
import {lightingSwitchLines} from './switch-pricing.js?v=20261208-github';
import {outdoorRouteStatus} from './outdoor-routes.js?v=20261208-github';
import {fireWorkAreas,validCustomWorkArea,hasFireWork,rewireWorkArea} from './work-areas.js?v=20261208-github';
import {kitchenPictures} from './kitchen-fire.js?v=20261208-github';
import {validGate,gateArea,gateTypes} from './gates.js?v=20261208-github';
import {validRoom,roomSummary,roomPrice,roomPriceBasis,rewireTotalLabel,rewireCircuitSummary,rewireCircuits,roomWorkArea} from './rewire.js?v=20261208-github';
import {socketIds,isLightingItem} from './project-options.js?v=20261208-github';
import {smokeDetectorIds} from './domestic-smoke.js?v=20261208-github';
import { data } from './data.js?v=20261208-github';
export const money = value => value===null?'Quote required':new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 2 }).format(value);
export const example = () => ({ version: 1, cart: [], rooms: [], routes: [], location: 0, area: 'Living room', additionalDescription: '', rewireNotes: '', projectType: '', jobReference: '', houseNumber: '', postcode: '', materials: 'included', cableRate: 0, allowance: 0, extras: 0, testing: 0, vat: 0 });
const finite = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
export function validState(s) {
  return s?.version === 1 && (s.propertyType===undefined||propertyTypes.includes(s.propertyType)) && (s.cableDelivery===undefined||['local','uk'].includes(s.cableDelivery)) && (s.outdoorSupplyDistance===undefined||finite(s.outdoorSupplyDistance,0,10000)) && (s.customWorkArea===undefined||typeof s.customWorkArea==='boolean') && (s.rooms===undefined||(Array.isArray(s.rooms)&&s.rooms.length<=40&&s.rooms.every(validRoom))) && ['additionalDescription','rewireNotes'].every(k=>s[k]===undefined||(typeof s[k]==='string'&&s[k].length<=1000)) && (s.projectType===undefined||['','rewire'].includes(s.projectType)) && ['jobReference','houseNumber','postcode'].every(k=>s[k]===undefined||(typeof s[k]==='string'&&s[k].length<=(k==='postcode'?12:100))) && Array.isArray(s.cart) && s.cart.length <= 50 && s.cart.every(i => validOptions(i) && Number.isInteger(i.qty) && finite(i.qty, 1, 100) && (i.type === 'cable' ? validCableItem(i) : i.type === 'board' ? data.boards.some(b => b.ways === i.ways && b.ways <= 21) : i.type === 'fitting' && data.fixed.some(f => f.id === i.id && (!f.customerOnly || i.supply === 'customer') && (!f.supplyOnly || i.supply === 'supply')) && ['supply','customer'].includes(i.supply) && ['new','replace'].includes(i.mode))) && Array.isArray(s.routes) && s.routes.length <= 30 && s.routes.every(r => data.routes.some(d => d.id === r.id) && finite(r.metres, 0, 10000) && Number.isInteger(r.cables) && finite(r.cables,1,100)) && Number.isInteger(s.location) && data.travel[s.location] && (data.areas.includes(s.area)||(s.projectType==='rewire'&&s.area===rewireWorkArea)||fireWorkAreas.includes(s.area)||validCustomWorkArea(s)||(!!selectedRoomWorkArea(s)&&s.area===selectedRoomWorkArea(s))) && ['included','extra'].includes(s.materials) && ['cableRate','allowance','extras','testing','vat'].every(k => finite(s[k],0,k==='vat'?100:100000));
}
function validOptions(i){return (data.fixed.find(f=>f.id===i.id)?.category!=='fused-spur'||validSpurItem(i))&&(i.circuit===undefined||typeof i.circuit==='string'||(i.type==='fitting'&&validCircuitPlan(i.circuit)))&&(i.id!=='49'||validGate(i))&&(i.id!=='48'||(Number.isInteger(i.storageTB)&&finite(i.storageTB,1,100)&&i.qty===1))&&(i.roomName===undefined||(typeof i.roomName==='string'&&i.roomName.trim().length>0&&i.roomName.length<=80))&&(i.routeKey===undefined||(typeof i.routeKey==='string'&&i.routeKey.length>0&&i.routeKey.length<=100))&&(i.groupName===undefined||(typeof i.groupName==='string'&&i.groupName.length<=80))&&(!smokeDetectorIds.includes(i.id)||(typeof i.groupName==='string'&&i.groupName.trim().length>0&&['wired','wireless'].includes(i.interlink)&&['new','existing','confirm'].includes(i.circuit)&&['supply','previous'].includes(i.connection)))&&(i.switchesRequired===undefined||typeof i.switchesRequired==='boolean')&&(!i.switchesRequired||(isLightingItem(i.id)&&Number.isInteger(i.switchLocations)&&finite(i.switchLocations,1,10)&&['Standard','Dimmer','Smart'].includes(i.switchType)));}
export function baseItemDetails(item,routes=[]) {
  if(data.fixed.find(f=>f.id===item.id)?.category==='fused-spur')return spurDetails(item);
  if (item.type === 'cable') return cableDetails(item);
  if (item.type === 'board') {
    const board = data.boards.find(b => b.ways === item.ways);
    return { name: `${board.ways}-way RCBO fuseboard`, basis: 'Supply, installation, testing & certification included', rate: board.price, total: board.price * item.qty };
  }
  const fitting = data.fixed.find(f => f.id === item.id);
  if(fitting.category==='outdoor')return {name:fitting.name,basis:fitting.specification+' Supply and fitting included. Cable routes priced separately.',rate:fitting.supply,total:Math.round(fitting.supply*item.qty*100)/100};
  if(fitting.category==='kitchen-fire')return {name:fitting.name,basis:fitting.specification,rate:fitting.supply,total:fitting.supply===null?null:fitting.supply*item.qty,kitchenPending:fitting.supply===null};
  if(fitting.category==='gate-package'){const area=gateArea(item),total=Math.round(area*fitting.supply*100)/100;return {name:`Gate fabrication & automation · ${gateTypes[item.gateType]}`,basis:`${item.width} m total width × ${item.height} m height = ${area} m². From ${money(fitting.supply)}/m²; gate starting estimate from ${money(total)}. Total width covers both leaves on double gates. Cable routing is additional. Final specification and price confirmed before agreement.`,rate:total,total,startingPrice:true};}
  if(fitting.category==='cctv-camera')return {name:fitting.name,basis:'Camera installation. Cable runs are added separately.',rate:fitting.supply,total:fitting.supply*item.qty};
  if(fitting.category==='cctv-storage')return {name:`CCTV recording package (${item.storageTB} TB)`,basis:`${item.storageTB} TB total storage. One NVR included in this recording package. Cable runs are added separately.`,rate:fitting.supply*item.storageTB,total:fitting.supply*item.storageTB};
  if(fitting.category==='domestic-detector'){
    const rate=item.interlink==='wired'?fitting.supply:fitting.wirelessSupply;
    const specification=item.interlink==='wireless'?(fitting.wirelessSpecification||fitting.specification):fitting.specification;
    const run=routes.find(route=>item.routeKey&&route.smokeRouteKey===item.routeKey);
    const room=item.roomName?`Room: ${item.roomName}. `:'';
    const runScope=run?`Included cable run: ${run.metres} m, ${data.routes.find(method=>method.id===run.id).name}. `:'';
    const connection=item.connection==='previous'?'Connect to the previous detector':'First detector connects to the supply; subsequent detectors connect to the previous one';
    return {name:fitting.name,basis:`${item.interlink==='wired'?'Wired':'Wireless'} interlink. ${room}${runScope}${specification?specification+'. ':''} System: ${item.groupName}. ${item.interlink==='wired'?connection+'. 3-core and earth cable route priced separately.':'Power supply and any cable routing confirmed separately.'} ${rate===null?'Detector supply and fitting price required.':'Supply and fitting included.'} ${item.interlink==='wireless'&&fitting.wirelessBattery?'Battery powered. No mains circuit required for this detector.':item.circuit==='existing'?'Use an existing suitable supply, subject to assessment.':item.circuit==='new'?'New dedicated circuit requested. Confirm the circuit scope.':'Supply circuit to be confirmed.'}`,rate,total:rate===null?null:rate*item.qty,pending:rate===null};
  }
  if(fitting.category==='domestic-smoke-circuit')return {name:fitting.name,basis:`System: ${item.groupName}. One new dedicated circuit including RCBO installation and testing. Cable routing is additional.`,rate:fitting.supply,total:fitting.supply===null?null:fitting.supply*item.qty,pending:fitting.supply===null};
  if(fitting.components)return {name:fitting.name,basis:`Supply and installation included. Includes: ${fitting.components.join(', ')}.`,rate:fitting.supply,total:fitting.supply*item.qty};
  const supply=fitting.customerOnly?'customer':item.supply;
  const group=item.groupName?` · Group: ${item.groupName}`:'';
  const switches=item.switchesRequired?` · ${item.switchLocations} switch location${item.switchLocations===1?'':'s'} (${item.switchType}); switch installation and its 2 m chase are priced once per group in the project total`:'';
  if(item.id==='33')return {name:fitting.name,basis:`£40 per group or cluster${group}`,rate:fitting[supply],total:fitting[supply]*item.qty};
  return { name: fitting.name, basis: `${supply === 'supply' ? 'Juswrk supplied' : 'Customer supplied'}${socketIds.includes(item.id) ? ` · ${item.mode === 'new' ? 'New socket outlet location/s' : 'Front replacement'}` : ''}${group}${switches}`, rate: fitting[supply], total: fitting[supply] * item.qty };
}
export function itemDetails(item,routes=[]){
 const base=baseItemDetails(item,routes);
 if(!item.circuit||typeof item.circuit!=='object')return base;
 const cost=circuitCosts(item.circuit,item);
 return {...base,basis:base.basis+' · '+circuitDescription(item.circuit),total:base.total===null?null:Math.round((base.total+cost.total)*100)/100,circuit:cost};
}
export const socketRoutingExtras=Object.freeze({wallChasePerMetre:20,floorboardPerRun:15});
export function calculate(s) {
  const items = s.cart.map(item=>itemDetails(item,s.routes));
  const hasSocketWork=s.cart.some(item=>item.type==='fitting'&&socketIds.includes(item.id));
  const routeLines=s.routes.map(route=>{
    const definition=data.routes.find(method=>method.id===route.id);
    const extra=hasSocketWork&&route.metres>0?(route.id==='6'?route.metres*socketRoutingExtras.wallChasePerMetre:route.id==='9'?socketRoutingExtras.floorboardPerRun:0):0;
    return {...route,...definition,total:definition.rate*route.metres+extra};
  });
  const fittings = items.reduce((sum,i) => sum + (i.total??0),0);
  const routing = routeLines.reduce((sum,r) => sum + r.total,0);
  const metres = routeLines.reduce((sum,r) => sum + r.metres,0);
  const cableMetres = routeLines.reduce((sum,r) => sum + r.metres*r.cables,0) + s.allowance;
  const cable = s.materials === 'extra' ? s.cableRate : 0;
  const active = (s.rooms?.length||0)>0 || s.cart.length > 0 || metres > 0 || s.extras > 0 || s.testing > 0;
  const hasInstallation=(s.rooms?.length||0)>0||s.cart.some(i=>i.type!=='cable'||i.cableService==='install')||metres>0||s.extras>0||s.testing>0;
  const travel = hasInstallation ? data.travel[s.location].price : 0;
  const delivery=cableDeliveryDetails(s).price;
  const roomLines=(s.rooms||[]).map(room=>({...room,pricing:roomPrice(room)}));
  const roomInstallation=roomLines.reduce((sum,room)=>sum+room.pricing.total,0);
  const switchLines=lightingSwitchLines(s.cart),switching=switchLines.reduce((sum,line)=>sum+line.total,0);
  const subtotal = roomInstallation + fittings + switching + routing + cable + travel + s.extras + s.testing + delivery;
  const vat = 0;
  return { delivery,switching,switchLines,outdoorPending:items.some(item=>item.outdoorPending), kitchenPending:items.some(item=>item.kitchenPending), gateStartingPrice:items.some(item=>item.startingPrice), items, routeLines, fittings, routing, metres, cableMetres, cable, travel, subtotal, vat, total: subtotal+vat, active, roomLines, roomInstallation, rewirePending:roomLines.some(room=>room.pricing.pending.length>0), switchingPending:false,detectorPending:items.some(item=>item.pending) };
}

export function routeMix(routes) {
  const grouped = new Map();
  for (const route of routes) {
    if (route.metres <= 0) continue;
    const entry = grouped.get(route.id) ?? { id: route.id, name: route.name, metres: 0 };
    entry.metres += route.metres;
    grouped.set(route.id, entry);
  }
  const entries = [...grouped.values()];
  const total = entries.reduce((sum, entry) => sum + entry.metres, 0);
  if (!total) return [];
  const shares = entries.map(entry => {
    const exact = entry.metres / total * 1000;
    return { ...entry, tenths: Math.floor(exact), remainder: exact % 1 };
  });
  const unallocated = 1000 - shares.reduce((sum, share) => sum + share.tenths, 0);
  const ranked = [...shares].sort((a, b) => b.remainder - a.remainder);
  for (let index = 0; index < unallocated; index++) ranked[index].tenths += 1;
  return shares.map(share => ({ id: share.id, name: share.name, percentage: share.tenths / 10 }));
}

export function jobDetails(s) {
  return [`Type of property needing assistance: ${s.propertyType||'Occupied home'}`,`Job reference: ${s.jobReference?.trim()||'Not provided'}`,`Job address: ${[s.houseNumber?.trim(),s.postcode?.trim().toUpperCase()].filter(Boolean).join(', ')||'Not provided'}`];
}

export function quoteItems(cart) {
  const rows=[], grouped=new Map();
  for(const item of cart){
    if(item.circuit||item.type!=='fitting'||!socketIds.includes(item.id)){rows.push({...item});continue;}
    const key=JSON.stringify([item.id,item.supply,item.mode]);
    if(grouped.has(key))grouped.get(key).qty+=item.qty;
    else {const row={...item};grouped.set(key,row);rows.push(row);}
  }
  return rows;
}
export function selectedRoomWorkArea(s){if(s.projectType==='rewire')return roomWorkArea(s.rooms||[]);if(hasFireWork(s)&&(fireWorkAreas.includes(s.area)||s.customWorkArea===true))return '';return roomWorkArea([...(s.rooms||[]),...s.cart.filter(item=>smokeDetectorIds.includes(item.id)&&item.roomName).map(item=>({name:item.roomName}))]);}
export function normaliseProject(s) {
  return {...s,area:selectedRoomWorkArea(s)||(s.projectType==='rewire'&&!validCustomWorkArea(s)?(data.areas.includes(s.area)&&!fireWorkAreas.includes(s.area)?s.area:rewireWorkArea):(data.areas.includes(s.area)||fireWorkAreas.includes(s.area)||validCustomWorkArea(s)?s.area:'Living room')),rooms:(s.rooms||[]).map(room=>({...room,spotlights:room.spotlights??0})),extras:s.extras+s.testing,testing:0,vat:0,additionalDescription:s.additionalDescription|| (s.testing?'Previously agreed additional work':''),rewireNotes:s.rewireNotes||'',projectType:s.projectType||''};
}

export function quotationBlocks(s, date=new Date().toLocaleDateString('en-GB')) {
  const result=calculate(s), blocks=[{text:isCableSupplyOnly(s)?`Cable supply · ${cableDeliveryDetails(s).name} · ${date}`:`${data.travel[s.location].name} · ${date}`},...jobDetails(s).map(text=>({text}))];
  if(s.projectType==='rewire')blocks.push({text:'House rewire scope · subject to survey and complete design confirmation'});
  if(s.rewireNotes)blocks.push({text:`House rewire notes: ${s.rewireNotes}`});
  if(s.rooms?.length){
    blocks.push({kind:'heading',text:'Room-by-room rewire installation'});
    for(const room of s.rooms){const price=roomPrice(room),basis=`${roomSummary(room)} · ${roomPriceBasis(room)}`,name=room.name;blocks.push({kind:'item',name,basis,price:price.total,text:`${name}\n${basis}\n${money(price.total)}`});}
    if(result.rewirePending)blocks.push({text:'Room extras listed as quoted separately are excluded from the total. Their price must be agreed before work.'});
    blocks.push({kind:'heading',text:'Fuseboard recommendation'},{text:rewireCircuitSummary(s.rooms)});
    const recommended=rewireCircuits(s.rooms),selectedBoards=s.cart.filter(item=>item.type==='board');
    if(selectedBoards.some(board=>board.ways<recommended.requiredWays))blocks.push({text:'Selected fuseboard is smaller than the preliminary circuit allowance, including the three spare circuits. Review the board selection before agreeing the project.'});
    blocks.push({text:'Rewire installation packages include the stated chasing allowances. Fuseboard, circuit design, testing/certification and any further work must be confirmed in the agreed project scope.'});
  }
  blocks.push({kind:'heading',text:result.outdoorPending?'Selected items · some prices to be agreed':'Selected priced items'});
  if(!s.cart.length)blocks.push({text:s.rooms?.length?'No separate fittings or fuseboard packages added.':'No fittings or fuseboard packages added. Choose a product and press Add to project to include it.'});
  for(const item of quoteItems(s.cart)){
    const d=itemDetails(item,s.routes);
    if(data.fixed.find(f=>f.id===item.id)?.category==='fused-spur'){for(const line of spurQuoteLines(item))blocks.push({kind:'item',...line,text:`${line.name}\n${line.basis}\n${money(line.price)}`});continue;}
    if(item.circuit&&typeof item.circuit==='object'){
      const plan=item.circuit,c=cableById(plan.cableId),cost=circuitCosts(plan,item),base=baseItemDetails(item,s.routes);
      const procurement=data.fixed.find(f=>f.id===item.id);
      const lines=[{name:`${item.qty} × ${base.name} · fittings & installation`,basis:base.basis+(procurement?.supplierUrl?` Purchasing reference: ${procurement.manufacturer} ${procurement.mpn}; ${procurement.supplierUrl}`:''),price:base.total,item},
       {name:`Circuit cable supply · ${c.name}`,basis:`${cost.metres} m supplied. ${plan.purchase==='roll'?`${plan.rolls} × 100 m rolls`:`${plan.runs} × ${plan.metres} m cut lengths`}. Purchasing specification: ${c.sku}. ${c.sourceUrl}`,price:cost.supply},
       {name:'Circuit routing · labour & tools',basis:circuitDescription(plan),price:cost.routing}];
      for(const line of lines)blocks.push({kind:'item',...line,text:`${line.name}\n${line.basis}\n${money(line.price)}`});
      continue;
    }
    const procurement=data.fixed.find(f=>f.id===item.id);if(procurement?.category==='outdoor')d.basis+=` Purchasing reference: ${procurement.manufacturer} · ${procurement.mpn} · Rexel ${procurement.supplierCode} · ${procurement.supplierUrl}`;
    if(item.type==='cable'){const c=cableById(item.cableId);d.basis+=` Purchasing specification: ${c.sku}. ${c.priceSource==='owner'?'Owner-set selling price. Original catalogue reference:':'Benchmark source:'} ${c.sourceUrl}.${c.imageExact?` Matching Rexel specification reference: ${c.imageCode}; confirm the current product specification when purchasing.`:''}`;}
    if(item.type==='cable'&&item.cableService==='install'){
      const cost=cableCosts(item),c=cableById(item.cableId);
      const lines=[{name:`${item.qty} × ${c.name} · ${item.metres} m cut length · cable supply`,basis:`${item.qty*item.metres} m total at ${money(c.price)}/m. Purchasing specification: ${c.sku}. ${c.priceSource==='owner'?'Owner-set selling price. Original catalogue reference:':'Benchmark source:'} ${c.sourceUrl}.`+(c.imageExact?` Matching Rexel specification reference: ${c.imageCode}.`:''),price:cost.supply,item},{name:`Cable installation routes · ${c.name}`,basis:`${item.qty} run(s), each: ${cableRouteDescription(item)}. These routes are included once here, separately from any other project routes.`,price:cost.routing},{name:`Cable termination · ${cost.terminationName}`,basis:`${item.qty} termination package(s), one per cable length. Final connections and device specification confirmed before work.`,price:cost.termination}];
      for(const line of lines)blocks.push({kind:'item',...line,text:`${line.name}\n${line.basis}\n${money(line.price)}`});
      continue;
    }
    const name=`${item.qty} × ${d.name}`;
    blocks.push({kind:'item',name,basis:d.basis,price:d.total,item,text:`${name}\n${d.basis}\n${money(d.total)}`,pictures:kitchenPictures(item),socketId:item.type==='fitting'&&socketIds.includes(item.id)?item.id:undefined,qty:item.qty});
  }
  if(s.cart.some(i=>i.type==='cable')){const d=cableDeliveryDetails(s);blocks.push({kind:'item',name:d.name,basis:d.basis,price:d.price,text:`${d.name}\n${d.basis}\n${money(d.price)}`});}
  for(const line of result.switchLines)blocks.push({kind:'item',name:line.name,basis:line.basis,price:line.total,text:`${line.name}\n${line.basis}\n${money(line.total)}`});
  const outdoorRoute=outdoorRouteStatus(s);
  if(outdoorRoute.required)blocks.push({kind:'heading',text:'Outdoor power supply & routes'},{text:`Powered from ${outdoorRoute.distance} metres away via the routes below. ${outdoorRoute.message}`});
  const routes=routeMix(result.routeLines);
  if(routes.length){
    const descriptions={'2':'using existing cabling','3':'clipped on the surface','4':'in conduit or trunking','5':'SWA cleated','6':'chased into walls, including making good','7':'through framed plasterboard','8':'through dot-and-dab plasterboard','9':'under floorboards','10':'through soft ground with SWA','11':'through the loft','12':'through saw-cut ground, including backfill'};
    blocks.push({kind:'heading',text:'Included routing · estimated mix'});
    for(const r of routes)blocks.push({text:`${r.percentage}% ${descriptions[r.id]||r.name}`});
    const name='Multiple routes & methods of installation',basis=`${result.metres} m of combined routes. Included once in the project total; route mix confirmed at survey.`;
    blocks.push({kind:'item',name,basis,price:result.routing,text:`${name}\n${basis}\n${money(result.routing)}`});
  }
  for(const [name,basis,price] of [['Cable materials allowance','',result.cable],['Travel','',result.travel],['Agreed additional works',s.additionalDescription||'Description to be confirmed',s.extras]]){
    if(price||(name==='Agreed additional works'&&s.additionalDescription))blocks.push({kind:'item',name,basis,price,text:`${name}\n${basis}\n${money(price)}`});
  }
  blocks.push({kind:'total',name:rewireTotalLabel(result),price:result.total,text:`${rewireTotalLabel(result)}\n${money(result.total)}`});
  return blocks;
}
