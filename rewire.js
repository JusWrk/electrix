import {switchInstall,switchChaseMetres,switchChaseCost,switchScope} from './switch-pricing.js?v=20261208-github';
export const roomPoints = [['doubleSockets','Double sockets'],['singleSockets','Single sockets'],['pendants','Pendant points'],['wallPoints','Wall light points'],['spotlights','Spotlights'],['switches','Switch locations'],['tv','TV points'],['phone','Phone points'],['network','Network points']];
export const emptyRoom = () => ({name:'',method:'chased',...Object.fromEntries(roomPoints.map(([key])=>[key,0])),heating:false,heatingWatts:150,length:0,width:0});
export function validRoom(room){return !!room&&typeof room.name==='string'&&room.name.trim().length>0&&room.name.length<=80&&['chased','surface'].includes(room.method)&&roomPoints.every(([key])=>((key==='spotlights'&&room[key]===undefined)||(Number.isInteger(room[key])&&room[key]>=0&&room[key]<=100)))&&typeof room.heating==='boolean'&&(room.heatingWatts===undefined||[150,200].includes(room.heatingWatts))&&['length','width'].every(key=>Number.isFinite(room[key])&&room[key]>=0&&room[key]<=100)&&(!room.heating||(room.length>0&&room.width>0));}
export const pointLabel=(label,qty)=>qty===1?label.toLowerCase().replace(/s$/,''):label.toLowerCase();
export function roomSummary(room){return roomPoints.filter(([key])=>room[key]>0).map(([key,label])=>`${room[key]} × ${pointLabel(label,room[key])}`).concat(room.heating?[heatingSummary(room)]:[]).join(' · ')||'No points selected';}
export const roomMethod = room => room.method==='surface'?'Council spec · surface trunking':'Chased installation';

// Rewire package rates: update here as the pricing matrix develops.
export const rewireRates = Object.freeze({socket:70,light:60,spotlight:65,switch:switchInstall,tv:80,tvChase:3,socketChase:3,switchChase:switchChaseMetres,surfaceDiscount:0.30,heatingFirst:240,heatingFurther:55,heatingLimit:4000,heatingChase:3});
const roundMoney=value=>Math.round((value+Number.EPSILON)*100)/100;
export function heatingPrice(room){
  const wattsPerMetre=room.heatingWatts??150;
  const area=room.heating?Math.round(room.length*room.width*100)/100:0;
  if(!Number.isFinite(area)||area<=0)return {area:0,wattsPerMetre,watts:0,systems:0,chasing:0,total:0};
  const watts=Math.round(area*wattsPerMetre*100)/100;
  const systems=Math.ceil(watts/rewireRates.heatingLimit);
  // Fill each system to its power limit; every further system has its own first-m² charge.
  const capacity=rewireRates.heatingLimit/wattsPerMetre;
  const fullSystems=systems-1,remaining=Math.max(0,area-fullSystems*capacity);
  const systemCost=squareMetres=>rewireRates.heatingFirst+Math.max(0,squareMetres-1)*rewireRates.heatingFurther;
  const total=roundMoney(fullSystems*systemCost(capacity)+systemCost(remaining));
  return {area,wattsPerMetre,watts,systems,chasing:systems*rewireRates.heatingChase,total};
}
export function heatingSummary(room){const h=heatingPrice(room);return `Electric underfloor heating: ${room.length} m × ${room.width} m = ${h.area} m² at ${h.wattsPerMetre} W/m² · ${h.watts} W total · ${h.systems} system${h.systems===1?'':'s'} (maximum 4,000 W each)`;}
export function roomPrice(room){
  const sockets=room.doubleSockets+room.singleSockets,lights=room.pendants+room.wallPoints;
  const base=roundMoney(sockets*rewireRates.socket+lights*rewireRates.light+(room.spotlights??0)*rewireRates.spotlight+room.switches*(rewireRates.switch+(room.method==='surface'?0:switchChaseCost()))+room.tv*rewireRates.tv);
  const discount=room.method==='surface'?roundMoney(base*rewireRates.surfaceDiscount):0;
  const pending=[...(room.phone?['Phone points']:[]),...(room.network?['Network points']:[]),];
  const heating=heatingPrice(room);
  return {base,discount,heating,total:roundMoney(base-discount+heating.total),pending,chasing:heating.chasing+(room.method==='surface'?0:Math.round((sockets*rewireRates.socketChase+room.switches*rewireRates.switchChase+room.tv*rewireRates.tvChase)*10)/10)};
}
export function roomConnections(room){return [room.tv?'TV points return to an amplifier':'',room.network?'Network points return to a network hub or router':'',room.phone?'Phone points run from the master point':''].filter(Boolean);}
export function roomPriceBasis(room){const price=roomPrice(room);return [roomMethod(room),room.method==='surface'?'30% reduction applied to socket, lighting, switch and TV point installation':'Socket and TV point installation includes up to 3 m chasing per outlet; switch installation includes a 2 m chase, cable containment and making good per location. Any unused drop allowance goes towards chiselling the back box. Add only further routing separately',...roomConnections(room),...(room.heating?[`${price.heating.systems} heating circuit${price.heating.systems===1?'':'s'}: each includes a 20 A supply to the skirting board, probe and thermostat installation, and one 3 m chase to the thermostat and mat. Heating package excluded from the surface-trunking reduction`]:[]),...(price.pending.length?[`Quoted separately, excluded from total: ${price.pending.join(', ')}`]:[])].join(' · ');}

export function rewireTotalLabel(result){const exclusions=[...(result.outdoorPending?['outdoor equipment and fitting']:[]),...(result.kitchenPending?['unpriced commercial fire extras']:[]),...(result.rewirePending?['room extras']:[]),...(result.switchingPending?['switching']:[]),...(result.detectorPending?['unpriced detectors / circuit work']:[])];return (exclusions.length?`Estimated total (excludes ${exclusions.join(' and ')})`:'Estimated total')+(result.gateStartingPrice?' · from (includes gate starting price)':'');}

export const circuitAllowances=Object.freeze({socketsPerCircuit:10,roomsPerLightingCircuit:3,spotlightsPerCircuit:20,reserve:3,minBoard:4,maxBoard:21});
export function rewireCircuits(rooms=[]){
  const rules=circuitAllowances;
  const sockets=rooms.reduce((sum,room)=>sum+room.doubleSockets+room.singleSockets,0);
  const spotlights=rooms.reduce((sum,room)=>sum+(room.spotlights??0),0);
  const lightingRooms=rooms.filter(room=>room.pendants+room.wallPoints+(room.spotlights??0)>0).length;
  const socketCircuits=Math.ceil(sockets/rules.socketsPerCircuit);
  const lightingCircuits=Math.max(Math.ceil(lightingRooms/rules.roomsPerLightingCircuit),Math.ceil(spotlights/rules.spotlightsPerCircuit));
  const heatingCircuits=rooms.reduce((sum,room)=>sum+heatingPrice(room).systems,0);
  const activeCircuits=socketCircuits+lightingCircuits+heatingCircuits;
  const requiredWays=activeCircuits+rules.reserve;
  return {sockets,spotlights,lightingRooms,socketCircuits,lightingCircuits,heatingCircuits,activeCircuits,reserve:rules.reserve,requiredWays,boardWays:requiredWays<=rules.maxBoard?Math.max(rules.minBoard,requiredWays):null};
}
export function rewireCircuitSummary(rooms=[]){const c=rewireCircuits(rooms);return `${c.socketCircuits} socket circuit${c.socketCircuits===1?'':'s'} · ${c.lightingCircuits} lighting circuit${c.lightingCircuits===1?'':'s'} · ${c.heatingCircuits} heating circuit${c.heatingCircuits===1?'':'s'} · ${c.reserve} spare circuits for EV, solar or future additions. ${c.boardWays?`Suggested ${c.boardWays}-way fuseboard package`:`At least ${c.requiredWays} ways needed; larger or additional board to be quoted`}. Preliminary allowance: up to 10 single/double socket outlets per circuit; up to 3 lit rooms or 20 spotlights per lighting circuit, whichever requires more circuits. Other dedicated appliances, circuit layout and final board capacity are confirmed at survey.`;}

export function roomWorkArea(rooms=[]){const seen=new Set();return rooms.map(room=>room.name.trim()).filter(name=>{const key=name.toLocaleLowerCase('en-GB');if(!name||seen.has(key))return false;seen.add(key);return true;}).join(', ');}
