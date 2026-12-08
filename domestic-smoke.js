import {data} from './data.js?v=20261208-github';
export const smokeDetectorIds=['41','42','43','46','44'];
export const smokeCircuitId='45';
const systemKey=name=>(name||'').trim().toLowerCase();
export function reconcileSmokeCircuits(cart){
  const needed=new Map(cart.filter(x=>smokeDetectorIds.includes(x.id)&&x.circuit==='new').map(x=>[systemKey(x.groupName),x.groupName]));
  const kept=new Set();const result=cart.filter(x=>{if(x.id!==smokeCircuitId)return true;const key=systemKey(x.groupName);if(!needed.has(key)||kept.has(key))return false;kept.add(key);return true;});
  for(const [key,groupName]of needed)if(!kept.has(key))result.push({type:'fitting',id:smokeCircuitId,supply:'supply',mode:'new',qty:1,groupName});
  return result;
}
export function saveSmokeRoom(project,options){
  const {roomName,cableMetres,routeMethod,runId,editingIndex=-1}=options;
  if(typeof roomName!=='string'||!roomName.trim()||roomName.trim().length>80)throw new RangeError('Choose or name the room for this detector.');
  if(!Number.isFinite(cableMetres)||cableMetres<0||cableMetres>10000||typeof runId!=='string'||!runId||runId.length>100)throw new RangeError('Enter valid cable metres for this room.');
  if(!['2','3','4','5','6','7','8','9','10','11','12'].includes(routeMethod))throw new RangeError('Choose a cable installation method.');
  if(editingIndex!==-1&&(!Number.isInteger(editingIndex)||!smokeDetectorIds.includes(project.cart[editingIndex]?.id)))throw new RangeError('Choose a detector row to edit.');
  const old=project.cart[editingIndex];const routeKey=old?.routeKey||runId;
  const cart=project.cart.filter((_,i)=>i!==editingIndex),routes=project.routes.filter(r=>!old?.routeKey||r.smokeRouteKey!==old.routeKey);
  if(cart.some(item=>item.routeKey===routeKey))throw new RangeError('This detector run already exists. Choose Edit to change it.');
  const line={...smokeSelectionItems(cart,options)[0],roomName:roomName.trim(),routeKey};
  cart.splice(editingIndex<0?cart.length:editingIndex,0,line);
  if(cableMetres>0)routes.push({id:routeMethod,metres:cableMetres,cables:1,smokeRouteKey:routeKey,smokeRoom:roomName.trim()});
  const reconciled=reconcileSmokeCircuits(cart);
  if(reconciled.length>50||routes.length>30)throw new RangeError('Your project has reached its item or cable-route limit.');
  return {...project,cart:reconciled,routes};
}
export function removeSmokeRoom(project,index){const removed=project.cart[index];if(!smokeDetectorIds.includes(removed?.id))throw new RangeError('Choose a detector row to remove.');return {...project,cart:reconcileSmokeCircuits(project.cart.filter((_,i)=>i!==index)),routes:project.routes.filter(r=>!removed.routeKey||r.smokeRouteKey!==removed.routeKey)};}
export function replaceSmokePlan(project,rooms,circuit='confirm'){
  if(!Array.isArray(rooms)||rooms.length>40)throw new RangeError('Add up to 40 detector room entries.');
  const oldKeys=new Set(project.cart.filter(x=>smokeDetectorIds.includes(x.id)&&x.routeKey).map(x=>x.routeKey));
  let next={...project,cart:project.cart.filter(x=>!smokeDetectorIds.includes(x.id)&&x.id!==smokeCircuitId),routes:project.routes.filter(r=>!oldKeys.has(r.smokeRouteKey))};
  let wiredCount=0;
  for(const room of rooms){const batteryOnly=room.interlink==='wireless'&&data.fixed.find(x=>x.id===room.id)?.wirelessBattery;next=saveSmokeRoom(next,{...room,systemName:'Smoke detection system',circuit:batteryOnly?'existing':circuit,connection:room.interlink==='wired'&&wiredCount++===0?'supply':'previous',cableMetres:room.interlink==='wireless'?0:room.cableMetres});}
  return next;
}
export function smokeSelectionItems(cart,{id,qty,interlink,systemName,circuit,connection}){
  if(!smokeDetectorIds.includes(id)||!Number.isInteger(qty)||qty<1||qty>100||!['wired','wireless'].includes(interlink)||!['existing','new','confirm'].includes(circuit)||!['supply','previous'].includes(connection))throw new RangeError('Choose valid detector and supply options.');
  const groupName=systemName.trim()||'Home smoke system';if(groupName.length>80)throw new RangeError('Keep the system name within 80 characters.');
  const lines=[{type:'fitting',id,supply:'supply',mode:'new',qty,interlink,groupName,circuit,connection}];
  if(circuit==='new'&&!cart.some(x=>x.id===smokeCircuitId&&x.groupName?.trim().toLowerCase()===groupName.toLowerCase()))lines.push({type:'fitting',id:smokeCircuitId,supply:'supply',mode:'new',qty:1,groupName});
  return lines;
}
