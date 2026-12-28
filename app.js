import { quoteNotificationsEnabled, queueQuoteEvent } from './quote-notifications.js?v=20261213-mail';
import {propertyTypes} from './property-types.js?v=20261208-github';
import {spurCosts} from './fused-spurs.js?v=20261208-github';
import {mountSpurPlanner} from './fused-spur-ui.js?v=20261208-github';
import {circuitCosts} from './circuit-cable.js?v=20261208-github';
import {mountCircuitSelector} from './circuit-selector.js?v=20261208-github';
import {mountCableSelector} from './cable-selector.js?v=20261208-github';
import {cableById,cableDeliveryDetails,isCableSupplyOnly} from './cable-supply.js?v=20261208-github';
import {outdoorRouteStatus} from './outdoor-routes.js?v=20261208-github';
import {scopeInfoHref} from './scope-info.js?v=20261208-github';
import {fireWorkAreas,validCustomWorkArea,hasFireWork,workAreaChoices,workAreaMode,rewireWorkArea} from './work-areas.js?v=20261208-github';
import {kitchenIds,kitchenBases,kitchenItems,replaceKitchenItems,kitchenPictures} from './kitchen-fire.js?v=20261208-github';
import {gateId,gateArea,replaceGateItem} from './gates.js?v=20261208-github';
import {replaceCctvItems,cctvCameraId,cctvStorageId} from './cctv.js?v=20261208-github';
import {securityServices} from './security.js?v=20261208-github';
import {smokeDetectorIds,replaceSmokePlan,removeSmokeRoom} from './domestic-smoke.js?v=20261208-github';
import {roomPoints,pointLabel,emptyRoom,validRoom,roomSummary,roomPrice,roomPriceBasis,heatingPrice,rewireTotalLabel,rewireCircuits,rewireCircuitSummary,roomWorkArea} from './rewire.js?v=20261208-github';
import {projectProgress} from './progress.js?v=20261208-github';
import {attendanceRequest,attendanceError} from './acceptance.js?v=20261208-github';
import {indoorSocketIds,outdoorIds,socketIds,isLightingItem,securityLightIds,addProjectSelection,removeProjectSelection} from './project-options.js?v=20261208-github';
import { lightingGroups, fanItems, lightingItemIds } from './lighting.js?v=20261208-github';
import { buildQuotePdf } from './quote-pdf.js?v=20261228-header';
import { data } from './data.js?v=20261208-github';
import { example, validState, itemDetails, calculate, routeMix, money, jobDetails, quoteItems, normaliseProject, quotationBlocks, selectedRoomWorkArea } from './model.js?v=20261208-github';
const $ = id => document.getElementById(id);
const defaultRouteIntro=$('route-intro').textContent;
const servicePhotos = {
  white: {src:'assets/item-02.jpg',label:'White socket installation'},
  metal: {src:'assets/item-03.jpg',label:'Metal-finish socket installation'},
  lights: {src:'assets/item-04-white-pendant.jpg',label:'Lighting and ventilation'},
  showers: {src:'assets/item-05.jpg',label:'Electric shower installation'},
  cookers: {src:'assets/item-22.jpg',label:'Electric cooker connection'},
  cable: {src:'assets/cable-supply.jpg',label:'Electrical cable supply'},
  cctv: {src:'assets/cctv.jpg',label:'CCTV installation'},
};
const categories = [ ['sockets','Sockets'], ['spurs','Fused Spurs'], ['rewire','House rewire'], ['boards','Fuseboards'], ['lights','Lighting'], ['automation','Automation'], ['fans','Fans'], ['showers','Showers'], ['cookers','Cookers'], ['cable','Cable supply'], ['security','Security & Fire'] ];
let state = example();
let quoteReference = crypto.randomUUID();
let sentQuote = false;
let quoteChangeTimer;
let lastQuoteText = '';
const pendingQuoteEvents = new Set();
if (quoteNotificationsEnabled()) $('quote-alert-disclosure').hidden = false;

function reportQuoteEvent(event) {
  if (!quoteNotificationsEnabled()) return;
  const result = calculate(state);
  if (!result.active || !outdoorRouteStatus(state).valid || (state.customWorkArea && !validCustomWorkArea(state))) return;
  const progress = projectProgress(state, {viewed: viewedQuoteKey === JSON.stringify(state), prepared: !!preparedAgreementKey && preparedAgreementKey === agreementKey()}).value;
  const quote_text = [
    ...quotationBlocks(state).map(block => block.text),
    isCableSupplyOnly(state) ? 'Cable supply only. Subject to confirmation.' : installationScope,
  ].join('\n');
  if (event === 'changed' && (!sentQuote || quote_text === lastQuoteText)) return;
  if (event === 'viewed' && progress >= 90 && !sentQuote) event = 'quote_ready';
  const reference = quoteReference;
  const payload = {event, reference, progress, total: result.total, quote_text};
  const pendingKey = JSON.stringify(payload);
  if (pendingQuoteEvents.has(pendingKey)) return;
  pendingQuoteEvents.add(pendingKey);
  queueQuoteEvent(payload, () => $('quotation').open ? $('quote-status').parentElement : $('feedback').parentElement)
    .then(accepted => {
      if (!accepted || quoteReference !== reference) return;
      sentQuote = true;
      lastQuoteText = quote_text;
      scheduleQuoteChange();
    })
    .catch(() => {
      if (quoteReference !== reference) return;
      const status = $('quotation').open ? $('quote-status') : $('feedback');
      status.textContent += ' The automatic quote notification could not be queued.';
    })
    .finally(() => pendingQuoteEvents.delete(pendingKey));
}

function scheduleQuoteChange() {
  if (!sentQuote) return;
  clearTimeout(quoteChangeTimer);
  quoteChangeTimer = setTimeout(() => reportQuoteEvent('changed'), 1800);
}
let service = 'boards', selected = '2', mode = 'replace', boardSize = 12;
let outdoorRange = false;
let isExample = false;
let viewedQuoteKey='', preparedAgreementKey='';
function agreementKey(){return JSON.stringify([state,requestedAttendance(),...['customer-name','customer-phone','customer-contact'].map(id=>$(id).value)]);}
function renderProgress(){
  for(const link of document.querySelectorAll('a[href^="what-are-we-buying.html"]')){link.href=scopeInfoHref(state);link.target='_blank';link.rel='noopener';}
  const progress=projectProgress(state,{viewed:viewedQuoteKey===JSON.stringify(state),prepared:!!preparedAgreementKey&&preparedAgreementKey===agreementKey()});
  for(const dial of document.querySelectorAll('[data-progress-dial]')){dial.style.setProperty('--progress',progress.value+'%');dial.setAttribute('aria-valuenow',progress.value);dial.querySelector('.progress-number').textContent=progress.value+'%';const panel=dial.closest('.project-progress');panel.querySelector('.progress-label').textContent=progress.label;panel.querySelector('.progress-detail').textContent=progress.detail;}
}

let securityChoice = 'alarms';
let lightingGroup = 'ceiling';
let supplyPreference = 'supply';
function element(tag, text, className) { const el = document.createElement(tag); if(text !== undefined) el.textContent=text; if(className) el.className=className; return el; }
function option(value,text) { const el=element('option',text); el.value=value; return el; }
function notice(text) { $('feedback').textContent=text; }
function readLink() {
  if (!location.hash.startsWith('#project=')) {
    const legacy = location.hash.slice(1).split('/');
    if (legacy[0] === 'fuseboards' && Number(legacy[1]) >= 4 && Number(legacy[1]) <= 21) {
      boardSize = Number(legacy[1]); service = 'boards';
      state = {...example(), cart: [{type:'board', ways:boardSize, qty:1}], routes:[], location:0};
      isExample = false;
    } else if(legacy[0]==='fused-spurs')service='spurs';
    else if (legacy[0] === 'cable-supply') service = 'cable';
    else if (legacy[0] === 'cctv') {service = 'security';securityChoice='cctv';}
    else if (legacy[0] === 'security-fire') {service='security';if(securityServices.some(x=>x.id===legacy[1]))securityChoice=legacy[1];}
    return;
  }
  try {
    const parsed=JSON.parse(decodeURIComponent(location.hash.slice(9)));
    if(!validState(parsed)) throw new Error('Invalid project');
    state=normaliseProject(parsed);isExample=false;
    if (typeof parsed.quoteReference === 'string' && /^[A-Za-z0-9_-]{1,60}$/.test(parsed.quoteReference)) quoteReference = parsed.quoteReference;
    const board = state.cart.find(item => item.type === 'board');
    if(state.projectType==='rewire'){service='rewire';}
    else if(board) { service='boards'; boardSize=board.ways; }
    else {
      if(state.cart.some(item=>item.type==='cable'))service='cable';
      const fitting=state.cart.find(item=>item.type==='fitting');
      if(fitting&&data.fixed.find(f=>f.id===fitting.id)?.category==='fused-spur'){service='spurs';}
      else if(fitting&&socketIds.includes(fitting.id)){service='sockets';outdoorRange=outdoorIds.includes(fitting.id);selected=fitting.id;mode=fitting.mode;supplyPreference=fitting.supply;}
      else if(fitting&&['cctv-camera','cctv-storage'].includes(data.fixed.find(f=>f.id===fitting.id)?.category)){service='security';securityChoice='cctv';}
      else if(fitting&&['domestic-detector','domestic-smoke-circuit'].includes(data.fixed.find(f=>f.id===fitting.id)?.category)){service='security';securityChoice='fire';}
      else if(fitting&&kitchenIds.includes(fitting.id)){service='security';securityChoice='kitchen';}
      else if(fitting&&fitting.id===gateId){service='security';securityChoice='access';}
      else if(fitting&&data.fixed.find(f=>f.id===fitting.id)?.category==='alarm-kit'){service='security';securityChoice='alarms';}
      else if(fitting&&fanItems.includes(fitting.id)){service='fans';selected=fitting.id;}
      else if(fitting&&fitting.id==='33'){service='automation';selected='33';}
      else if(fitting&&outdoorIds.includes(fitting.id)){service='sockets';outdoorRange=true;selected=fitting.id;}
      else if(fitting){const group=lightingGroups.find(group=>group.items.includes(fitting.id));if(group||fitting.id==='33'){service='lights';lightingGroup=group?.id||'ceiling';selected=fitting.id;}}
    }
  } catch { notice('This project link could not be read. An empty project is shown.'); }
}
readLink();
for(const type of propertyTypes)$('property-type').append(option(type,type));
$('property-type').addEventListener('change',()=>{state.propertyType=$('property-type').value;renderEstimate();});
const cableSelector=mountCableSelector({getState:()=>state,changed:()=>{isExample=false;renderEstimate();},notify:notice});
const circuitSelector=mountCircuitSelector({changed:()=>{renderSelection();renderEstimate();}});
const spurPlanner=mountSpurPlanner({getState:()=>state,changed:()=>{isExample=false;renderEstimate();},notify:notice});
const rangeControl=$('range-switch');
function chooseSocketRange(value){
 outdoorRange=value;$('socket-range').dataset.range=value?'outdoors':'indoors';rangeControl.setAttribute('aria-checked',String(value));
 $('choose-indoors').setAttribute('aria-pressed',String(!value));$('choose-outdoors').setAttribute('aria-pressed',String(value));
 $('range-status').textContent=value?'Outdoor equipment selected':'Internal sockets selected';$('outdoor-note').hidden=!value;
 selected=(value?outdoorIds:indoorSocketIds)[0];renderSelection();
}
$('choose-indoors').addEventListener('click',()=>chooseSocketRange(false));$('choose-outdoors').addEventListener('click',()=>chooseSocketRange(true));
let rangeStart=0,rangeDragged=false;
rangeControl.addEventListener('click',event=>{if(rangeDragged){rangeDragged=false;event.preventDefault();return;}chooseSocketRange(!outdoorRange);});
rangeControl.addEventListener('keydown',event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();chooseSocketRange(['ArrowRight','End'].includes(event.key));}});
rangeControl.addEventListener('pointerdown',event=>{rangeStart=event.clientX;rangeDragged=false;rangeControl.setPointerCapture(event.pointerId);});
rangeControl.addEventListener('pointerup',event=>{const delta=event.clientX-rangeStart;if(Math.abs(delta)>22){rangeDragged=true;chooseSocketRange(delta>0);}});
rangeControl.addEventListener('pointercancel',()=>{rangeDragged=false;});
for(const [id,name] of categories) {
  const button=element('button',name);button.type='button';button.dataset.service=id;
  button.addEventListener('click',()=>{if(id==='automation'&&service!==id)$('quantity').value='1';service=id;if(id==='rewire'){state.projectType='rewire';if(!state.rooms?.length){state.area=rewireWorkArea;state.customWorkArea=false;}}selected=id==='showers'?'5':id==='lights'?(lightingItemIds(lightingGroup)[0]||'4'):id==='fans'?'14':id==='automation'?'33':id==='cookers'?'21':'2';renderSelection();});
  $('services').append(button);
}
for(const group of securityServices) {
  const button=element('button',group.name);button.type='button';button.dataset.security=group.id;
  button.addEventListener('click',()=>{securityChoice=group.id;renderSelection();});
  $('security-categories').append(button);
}
for(const group of lightingGroups) {
  const button=element('button',group.name);button.type='button';button.dataset.lighting=group.id;
  button.addEventListener('click',()=>{lightingGroup=group.id;selected=lightingItemIds(group.id)[0]||'4';renderSelection();});
  $('lighting-categories').append(button);
}
for(const [i,t] of data.travel.entries()) $('location').append(option(i,t.name));
for(const area of data.areas) $('area').append(option(area,area));
for(let n=4;n<=21;n++) {
  const button=element('button',`${n}-way`);button.type='button';button.dataset.ways=n;
  button.addEventListener('click',()=>{boardSize=n;renderSelection();});$('board-sizes').append(button);
}
function fittingList() {
  if(service==='lights')return lightingItemIds(lightingGroup).map(id=>data.fixed.find(item=>item.id===id)).filter(Boolean);
  return data.fixed.filter(f=>service==='sockets'?(outdoorRange?outdoorIds:indoorSocketIds).includes(f.id):service==='showers'?Number(f.id)>=5&&Number(f.id)<=13:service==='cookers'?['21','22'].includes(f.id):service==='lights'?lightingItemIds(lightingGroup).includes(f.id):service==='fans'?fanItems.includes(f.id):service==='automation'?f.id==='33':false);
}
function renderAlarmKits(){
  const container=$('alarm-kits');container.replaceChildren();
  for(const kit of data.fixed.filter(item=>item.category==='alarm-kit')){
    const card=element('article',undefined,'alarm-kit');
    card.append(element('h3',kit.name),element('p',`${money(kit.supply)} fitted`,'alarm-kit-price'));
    const contents=element('ul');for(const component of kit.components)contents.append(element('li',component));card.append(contents);
    const add=element('button',`Add ${kit.name} to project`,'primary');add.type='button';
    add.addEventListener('click',()=>{if(state.cart.length>=50){notice('Your project has reached 50 item lines.');return;}state.cart.push({type:'fitting',id:kit.id,supply:'supply',qty:1,mode:'new'});isExample=false;renderEstimate();notice(`${kit.name} added to your project.`);});
    card.append(add);container.append(card);
  }
}
let kitchenDraftReady=false;
const kitchenFields=['sensors','callPoints','cableRolls','batteryPairs','mountingKits','combined','strobe','sounders'];
function kitchenOptions(){return {base:$('kitchen-base').value==='kit'?({'2':'kit2','4':'kit','8':'kit8'})[$('kitchen-kit-zone').value]:$('kitchen-base').value,...Object.fromEntries(kitchenFields.map(key=>[key,Number($('kitchen-'+key).value)]))};}
function appendKitchenPictures(parent,item){for(const picture of kitchenPictures(item)){const group=element('div',undefined,['kit','mounting-montage'].includes(picture.key)?'fire-picture-group fire-kit-photo':'fire-picture-group');group.append(element('small',`${picture.qty} × ${picture.name}`));const pics=element('div',undefined,'socket-thumbnails');for(let n=0;n<Math.min(picture.qty,40);n++){const img=element('img');img.src=`assets/fire-${picture.key}.jpg?v=20261208-github`;img.alt=n===0?picture.name:'';img.width=60;img.height=60;pics.append(img);}if(picture.qty>40)pics.append(element('small',`+ ${picture.qty-40} more`));group.append(pics);parent.append(group);}}
function renderKitchenPrice(){try{const base=kitchenOptions().base,isKit=base.startsWith('kit'),zones=({'kit':4,'kit2':2,'kit8':8})[base],definition=data.fixed.find(item=>item.id===kitchenBases[base]);$('kitchen-title').textContent=isKit?`Commercial kitchen kit · ${zones}-zone`:'Build your commercial fire system';$('kitchen-kit-zone-field').hidden=!isKit;if(isKit)$('kitchen-kit-panel').textContent=`1 × ${zones}-zone fire alarm panel`;$('kitchen-base-price').textContent=money(definition.supply)+(isKit?' supplied and commissioned':' · panel only');$('kitchen-kit-contents').hidden=!isKit;$('kitchen-listing-image').src=isKit?'assets/fire-kit.jpg?v=20261208-github':'assets/fire-panel-photo.jpg?v=20261208-github';$('kitchen-listing-image').alt=isKit?'Commercial kitchen fire alarm kit':definition.name;const selectedItems=kitchenItems(kitchenOptions());$('kitchen-pictures').replaceChildren();for(const item of selectedItems)appendKitchenPictures($('kitchen-pictures'),item);const items=selectedItems.map(item=>itemDetails(item)),pending=items.some(item=>item.kitchenPending);$('kitchen-price').textContent=`${pending?'Priced items subtotal':'Selected equipment and included services'}: ${money(items.reduce((sum,item)=>sum+(item.total??0),0))}. Wiring routes and travel are added separately.${pending?' Selected extras awaiting prices are excluded.':''}`;}catch(error){$('kitchen-price').textContent=error.message;}}
function renderKitchenPlanner(){if(!kitchenDraftReady){const restoredBase=Object.entries(kitchenBases).find(([key,id])=>state.cart.some(item=>item.id===id))?.[0]||'kit';$('kitchen-base').value=restoredBase.startsWith('kit')?'kit':restoredBase;$('kitchen-kit-zone').value=({'kit':4,'kit2':2,'kit8':8})[restoredBase]||4;kitchenFields.forEach((key,i)=>{$('kitchen-'+key).value=state.cart.find(item=>item.id===kitchenIds[i+1])?.qty??(key==='batteryPairs'?1:0);});kitchenDraftReady=true;}renderKitchenPrice();}
for(const key of kitchenFields)$('kitchen-'+key).addEventListener('input',renderKitchenPrice);$('kitchen-base').addEventListener('change',renderKitchenPrice);$('kitchen-kit-zone').addEventListener('change',renderKitchenPrice);
$('add-kitchen').addEventListener('click',()=>{try{state.cart=replaceKitchenItems(state.cart,kitchenOptions());isExample=false;renderEstimate();$('kitchen-status').textContent='Selected fire package and extras added. Build the wiring routes below, splitting the run between installation methods and floors.';notice('Commercial fire system added to your quotation.');}catch(error){$('kitchen-status').textContent=error.message;}});
let gateDraftReady=false;
function gateSelection(){return replaceGateItem([], $('gate-type').value,Number($('gate-width').value),Number($('gate-height').value))[0];}
function renderGatePrice(){try{const item=gateSelection(),rate=data.fixed.find(x=>x.id===gateId).supply;$('gate-price').textContent=`${gateArea(item)} m² · From ${money(Math.round(gateArea(item)*rate*100)/100)} before cable routing and travel.`;}catch(error){$('gate-price').textContent=error.message;}}
function renderGatePlanner(){if(!gateDraftReady){const item=state.cart.find(x=>x.id===gateId);$('gate-type').value=item?.gateType||'single';$('gate-width').value=item?.width||3;$('gate-height').value=item?.height||1.8;gateDraftReady=true;}renderGatePrice();}
for(const id of ['gate-type','gate-width','gate-height'])$(id).addEventListener('input',renderGatePrice);
$('add-gate').addEventListener('click',()=>{try{const item=gateSelection();state.cart=replaceGateItem(state.cart,item.gateType,item.width,item.height);isExample=false;renderEstimate();$('gate-status').textContent='Gate starting estimate added. Add its cable routing below.';notice('Gate starting estimate added to your quotation.');}catch(error){$('gate-status').textContent=error.message;}});
let cctvDraftReady=false;
function renderCctvPrice(){const cameras=bounded($('cctv-cameras'),1,100,true),tb=bounded($('cctv-storage'),1,100,true),cameraRate=data.fixed.find(x=>x.id===cctvCameraId).supply,storageRate=data.fixed.find(x=>x.id===cctvStorageId).supply;$('cctv-price').textContent=`${cameras} camera${cameras===1?'':'s'}: ${money(cameras*cameraRate)}. ${tb} TB recording package including one NVR: ${money(tb*storageRate)}. Total before cable runs and travel: ${money(cameras*cameraRate+tb*storageRate)}.`;}
function renderCctvPlanner(){if(!cctvDraftReady){$('cctv-cameras').value=state.cart.find(x=>x.id===cctvCameraId)?.qty||1;$('cctv-storage').value=state.cart.find(x=>x.id===cctvStorageId)?.storageTB||1;cctvDraftReady=true;}renderCctvPrice();}
for(const id of ['cctv-cameras','cctv-storage'])$(id).addEventListener('input',renderCctvPrice);
$('add-cctv').addEventListener('click',()=>{try{state.cart=replaceCctvItems(state.cart,bounded($('cctv-cameras'),1,100,true),bounded($('cctv-storage'),1,100,true));isExample=false;renderEstimate();$('cctv-status').textContent='CCTV system added to the quotation. Add or adjust its cable runs below.';notice('CCTV system added to your quotation.');}catch(error){$('cctv-status').textContent=error.message;}});
let smokeDrafts=null,smokeDraftDirty=false;
const newSmokeDraft=()=>({runId:crypto.randomUUID(),roomName:'',id:'41',qty:1,interlink:'wired',cableMetres:0,routeMethod:'11'});
function ensureSmokeDrafts(){
  if(smokeDrafts!==null)return;
  const existing=state.cart.filter(item=>smokeDetectorIds.includes(item.id));
  smokeDrafts=existing.map(item=>{const run=state.routes.find(r=>item.routeKey&&r.smokeRouteKey===item.routeKey);return {runId:item.routeKey||crypto.randomUUID(),roomName:item.roomName||'',id:item.id,qty:item.qty,interlink:item.interlink,cableMetres:run?.metres||0,routeMethod:run?.id||'11'};});
  $('smoke-circuit').value=existing.some(item=>item.circuit==='new')?'new':existing.some(item=>item.circuit==='existing')?'existing':'confirm';
  smokeDraftDirty=false;
}
function updateSmokeDraftSummary(){
  if(smokeDrafts===null)return;
  const count=smokeDrafts.reduce((sum,room)=>sum+room.qty,0),quoted=state.cart.filter(item=>smokeDetectorIds.includes(item.id)).reduce((sum,item)=>sum+item.qty,0);
  $('smoke-room-summary').textContent=`${smokeDrafts.length} room entr${smokeDrafts.length===1?'y':'ies'} · ${count} detector${count===1?'':'s'} planned · ${quoted} currently on the quotation`;
  $('smoke-transfer-status').textContent=smokeDraftDirty?'Changes are in your plan. Transfer the whole system below to update the quotation.':quoted?'This system is on your quotation. Edit the rooms and transfer again to update it.':'Add rooms below, then transfer the whole system to your quotation.';
  $('transfer-smoke').disabled=!smokeDrafts.length&&!quoted;
  $('transfer-smoke').textContent=quoted?'Update whole system on quotation':'Transfer whole system to quotation';
  if(!smokeDrafts.length){$('smoke-plan-price').textContent='No rooms planned yet.';return;}
  try{const draftProject=replaceSmokePlan({...example(),location:state.location},smokeDrafts.map((room,i)=>({...room,roomName:room.roomName.trim()||`Room ${i+1}`})),$('smoke-circuit').value);const priced=calculate(draftProject);$('smoke-plan-price').textContent=`${priced.detectorPending?'Priced part of system':'System estimate'}: ${money(priced.total)}${priced.detectorPending?' — unpriced detectors excluded':''}. Includes entered cable runs${draftProject.cart.some(item=>item.id==='45')?' and one £85 circuit with RCBO installation and testing':''}${priced.travel?' and travel':''}.`;}catch(error){$('smoke-plan-price').textContent=error.message;}
}
function renderSmokePlanner(){
  ensureSmokeDrafts();const list=$('smoke-room-list');list.replaceChildren();
  smokeDrafts.forEach((room,index)=>{
    const card=element('section',undefined,'saved-room smoke-draft-room'),title=element('h4',room.roomName||`Room ${index+1}`);card.append(title);
    const fields=element('div',undefined,'extra-fields');
    const nameLabel=element('label','Room / location'),name=element('input');name.value=room.roomName;name.maxLength=80;name.placeholder='Choose or name a room';name.setAttribute('list','smoke-room-options');name.setAttribute('aria-label',`Room ${index+1} name`);name.addEventListener('input',()=>{room.roomName=name.value;title.textContent=room.roomName||`Room ${index+1}`;changed();});nameLabel.append(name);fields.append(nameLabel);
    const linkGroup=element('fieldset',undefined,'smoke-link-options');linkGroup.append(element('legend','Wiring / interlink'));
    const cableFields=element('div',undefined,'extra-fields smoke-cable-fields');cableFields.hidden=room.interlink==='wireless';
    const checks={};
    for(const [value,label]of [['wired','Wired'],['wireless','Wireless']]){const wrap=element('label',undefined,'smoke-check'),check=element('input');check.type='checkbox';check.checked=room.interlink===value;check.setAttribute('aria-label',`${label} for room ${index+1}`);checks[value]=check;check.addEventListener('change',()=>{const chosen=check.checked?value:(value==='wired'?'wireless':'wired');room.interlink=chosen;checks.wired.checked=chosen==='wired';checks.wireless.checked=chosen==='wireless';cableFields.hidden=chosen==='wireless';changed();});wrap.append(check,element('span',label));linkGroup.append(wrap);}fields.append(linkGroup);
    const typeLabel=element('label','Detector type'),type=element('select');type.setAttribute('aria-label',`Detector type for room ${index+1}`);for(const id of smokeDetectorIds){const detector=data.fixed.find(x=>x.id===id);type.append(option(id,detector.name));}type.value=room.id;type.addEventListener('change',()=>{room.id=type.value;changed();});typeLabel.append(type);fields.append(typeLabel);
    const qtyLabel=element('label','Number of detectors'),qty=element('input');qty.type='number';qty.min='1';qty.max='100';qty.step='1';qty.value=room.qty;qty.setAttribute('aria-label',`Detector quantity for room ${index+1}`);qty.addEventListener('input',()=>{room.qty=bounded(qty,1,100,true);changed();});qtyLabel.append(qty);fields.append(qtyLabel);card.append(fields);
    const metresLabel=element('label','Cable run (m)'),metres=element('input');metres.type='number';metres.min='0';metres.max='10000';metres.step='1';metres.value=room.cableMetres;metres.setAttribute('aria-label',`Cable metres for room ${index+1}`);metres.addEventListener('input',()=>{room.cableMetres=bounded(metres,0,10000);changed();});metresLabel.append(metres);cableFields.append(metresLabel);
    const methodLabel=element('label','Installation method'),method=element('select');method.setAttribute('aria-label',`Cable method for room ${index+1}`);for(const route of data.routes)method.append(option(route.id,route.name));method.value=room.routeMethod;method.addEventListener('change',()=>{room.routeMethod=method.value;changed();});methodLabel.append(method);cableFields.append(methodLabel);card.append(cableFields);
    const note=element('p',undefined,'small muted'),price=element('p',undefined,'room-price-note');card.append(note,price);
    const remove=element('button','Remove room','outline');remove.type='button';remove.setAttribute('aria-label',`Remove planned room ${index+1}`);remove.addEventListener('click',()=>{smokeDrafts.splice(index,1);smokeDraftDirty=true;renderSmokePlanner();});card.append(remove);list.append(card);
    function updateRoom(){const detector=data.fixed.find(x=>x.id===room.id),rate=room.interlink==='wired'?detector.supply:detector.wirelessSupply,runPrice=room.interlink==='wired'?room.cableMetres*data.routes.find(x=>x.id===room.routeMethod).rate:0;note.textContent=room.interlink==='wireless'?(detector.wirelessBattery?'Battery-powered wireless CO detector. No cable run or mains circuit required.':'Wireless selected: no cable run added for this room. Power requirements are confirmed before installation.'):`${!smokeDrafts.slice(0,index).some(row=>row.interlink==='wired')?'First wired detector from the supply':'This run from the previous wired detector'}. 3-core and earth. Enter this room’s cable once, including cable between any detectors in this room.`;price.textContent=rate===null?`Detector price required${runPrice?`. Priced cable work: ${money(runPrice)}`:''}.`:`${room.qty} × ${money(rate)} supplied and fitted. Room estimate with entered cable: ${money(room.qty*rate+runPrice)}.`;}
    function changed(){smokeDraftDirty=true;$('smoke-error').textContent='';updateRoom();updateSmokeDraftSummary();}
    updateRoom();
  });updateSmokeDraftSummary();
}
for(const area of data.areas)$('smoke-room-options').append(option(area,area));
$('add-smoke-room').addEventListener('click',()=>{ensureSmokeDrafts();if(smokeDrafts.length>=40){$('smoke-error').textContent='Your plan has reached 40 room entries.';return;}smokeDrafts.push(newSmokeDraft());smokeDraftDirty=true;renderSmokePlanner();$('smoke-room-list').lastElementChild.querySelector('input').focus();});
$('smoke-circuit').addEventListener('change',()=>{smokeDraftDirty=true;updateSmokeDraftSummary();});
$('transfer-smoke').addEventListener('click',()=>{try{state=replaceSmokePlan(state,smokeDrafts||[],$('smoke-circuit').value);isExample=false;smokeDraftDirty=false;$('smoke-error').textContent='';renderRoutes();renderEstimate();updateSmokeDraftSummary();notice('Whole smoke detection system transferred to your quotation.');}catch(error){$('smoke-error').textContent=error.message;}});
function resetSmokeDraft(){smokeDrafts=null;smokeDraftDirty=false;$('smoke-room-list').replaceChildren();$('smoke-error').textContent='';}
function removeSmokeDetector(index){state=removeSmokeRoom(state,index);resetSmokeDraft();renderRoutes();renderEstimate();if(service==='security'&&securityChoice==='fire')renderSmokePlanner();}
function renderSmokeRooms(){if(smokeDrafts!==null)updateSmokeDraftSummary();}

function renderSelection() {
  $('route-selection-summary').hidden=true;
  syncWorkArea();
  const inlineFire=service==='security'&&securityChoice==='kitchen';
  const inlineOutdoor=service==='sockets'&&outdoorRange;
  if(inlineFire)$('fire-route-slot').append($('route-panel'));else if(inlineOutdoor)$('outdoor-route-slot').append($('route-panel'));else $('route-home').after($('route-panel'));
  $('outdoor-supply-field').hidden=!inlineOutdoor;$('route-panel').classList.toggle('outdoor-inline-route',inlineOutdoor);
  $('route-panel').classList.toggle('fire-inline-route',inlineFire);
  $('route-title').textContent=inlineFire?'Cable routes for this fire system':'Build your cable route';
  $('route-intro').textContent=inlineFire?'Split the cable run between the methods needed on each floor. Add a route section for each method or part of the building. All sections combine into the wiring installation price; cable rolls above are supplied separately.':inlineOutdoor?'Choose the supply distance, then add each route section and installation method underneath.':defaultRouteIntro;
  const board=service==='boards', wallQuote=service==='lights'&&lightingGroup==='wall'&&!lightingItemIds('wall').length, quoteOnly=['spurs','cable','security','rewire'].includes(service)||wallQuote;
  $('spur-planner').hidden=service!=='spurs';if(service==='spurs')spurPlanner.render();if(quoteOnly)circuitSelector.update({eligible:false});
  $('cable-supply').hidden=service!=='cable';if(service==='cable')cableSelector.render();
  $('route-panel').hidden=((service==='sockets'&&!outdoorRange||service==='lights')&&mode==='replace')||service==='spurs'||board||service==='cable'||service==='rewire'||(service==='security'&&!['cctv','access','kitchen'].includes(securityChoice));
  $('kitchen-planner').hidden=service!=='security'||securityChoice!=='kitchen';
  if(service==='security'&&securityChoice==='kitchen')renderKitchenPlanner();
  $('gate-planner').hidden=service!=='security'||securityChoice!=='access';
  if(service==='security'&&securityChoice==='access')renderGatePlanner();
  $('cctv-planner').hidden=service!=='security'||securityChoice!=='cctv';
  if(service==='security'&&securityChoice==='cctv')renderCctvPlanner();
  $('domestic-smoke').hidden=service!=='security'||securityChoice!=='fire';
  if(service==='security'&&securityChoice==='fire')renderSmokePlanner();
  $('security-categories').hidden=service!=='security';
  for(const button of $('security-categories').children)button.setAttribute('aria-pressed',String(button.dataset.security===securityChoice));
  $('security-fire-estimate').hidden=service!=='security'||securityChoice!=='fire';
  $('security-enquire').hidden=service!=='security';
  $('alarm-kits').hidden=service!=='security'||securityChoice!=='alarms';
  if(service==='security'&&securityChoice==='alarms')renderAlarmKits();
  const lighting=service==='lights', dropdown=lighting||service==='showers';
  $('rewire-planner').hidden=service!=='rewire';$('power-selector').hidden=!dropdown;
  $('lighting-group-config').hidden=!(lighting||service==='automation');
  $('automation-choice').hidden=!lighting;
  $('switch-choice').hidden=!lighting;
  $('switch-fields').hidden=!lighting||!$('light-switches').checked;
  $('quantity-label').textContent=service==='automation'?'Groups or clusters':'Quantity';
  $('supply').closest('label').hidden=service==='automation';
  $('lighting-categories').hidden=!lighting;
  $('lighting-note').hidden=!lighting;
  $('lighting-note').textContent=lighting?lightingGroups.find(group=>group.id===lightingGroup).note:'';
  for(const button of $('lighting-categories').children)button.setAttribute('aria-pressed',String(button.dataset.lighting===lightingGroup));
  if(!board&&!quoteOnly&&!fittingList().some(item=>item.id===selected))selected=fittingList()[0].id;
  const customerOnly=data.fixed.find(item=>item.id===selected)?.customerOnly&&!board&&!quoteOnly;
  const supplyOnly=data.fixed.find(item=>item.id===selected)?.supplyOnly&&!board&&!quoteOnly;
  $('supply').disabled=!!customerOnly||!!supplyOnly;
  $('supply').options[0].disabled=!!customerOnly;
  $('supply').value=customerOnly?'customer':supplyOnly?'supply':supplyPreference;
  const customerSupplied=!board&&!quoteOnly&&service!=='automation'&&$('supply').value==='customer';
  $('customer-supply-note').hidden=!customerSupplied;
  if(customerSupplied){
    const fitting=data.fixed.find(item=>item.id===selected),samePrice=!fitting.customerOnly&&fitting.supply===fitting.customer;
    $('customer-supply-heading').textContent=samePrice?'Why is the price the same if I supply the fitting?':'Supplying your own fitting?';
    $('customer-supply-explanation').textContent="People love to shop, and you’re welcome to choose your own fittings. We have our standard kit ready to go, but your chosen fitting still needs the same care: we’ll inspect its build quality, condition and suitability before proceeding, then install and test it to the same standard as our own kit. "+(samePrice?'That checking, installation and testing work is why the price stays the same for this selection.':'The customer-supplied price shown covers the installation work and checks; choosing your own fitting doesn’t remove that work.');
    $('customer-lighting-recommendation').hidden=service!=='lights';
  }

  $('service-photo').hidden=!quoteOnly||service==='cable'||service==='spurs';
  const photo=quoteOnly?servicePhotos[service]:null;
  if(photo) {
    $('service-photo-image').src=photo.src;
    $('service-photo-image').alt=photo.label;
  }
  for(const button of $('services').children)button.setAttribute('aria-pressed',String(button.dataset.service===service));
  $('socket-range').dataset.range=outdoorRange?'outdoors':'indoors';rangeControl.setAttribute('aria-checked',String(outdoorRange));$('choose-indoors').setAttribute('aria-pressed',String(!outdoorRange));$('choose-outdoors').setAttribute('aria-pressed',String(outdoorRange));$('range-status').textContent=outdoorRange?'Outdoor equipment selected':'Internal sockets selected';$('outdoor-note').hidden=!outdoorRange;
  $('socket-range').hidden=service!=='sockets';$('socket-mode').hidden=!(service==='sockets'&&!outdoorRange||service==='lights'&&!quoteOnly);
  const lightLocation=service==='lights';
  $('socket-mode').querySelector('[data-mode=replace]').textContent=lightLocation?'Replace existing light fitting':'Replace existing';
  $('socket-mode').querySelector('[data-mode=new]').textContent=lightLocation?'New light location/s':'New socket outlet location/s';
  $('replace-description').textContent=lightLocation?'Replace the fitting at its current position using the existing suitable wiring.':'Replace the socket front in its current location—ideal for a cracked front or upgrading to a switched outlet.';
  $('new-outlet-description').textContent=lightLocation?'Install lighting at a new position. Select the cable and installation route below.':'A new power outlet in a position of your choice. Select the cable and route to a suitable supply below.';$('product-grid').hidden=board||quoteOnly||dropdown;
  $('board-config').hidden=!board;$('fitting-config').hidden=board||quoteOnly;$('add-item').hidden=quoteOnly;$('add-item-help').hidden=quoteOnly;$('selection-price').hidden=quoteOnly;$('quote-only').hidden=!quoteOnly||service==='rewire'||service==='cable'||service==='spurs';
  $('service-kicker').textContent=categories.find(c=>c[0]===service)[1].toUpperCase();
  $('select-title').textContent=service==='spurs'?'Choose your fused spur':service==='cable'?'Pick your cable requirements':service==='rewire'?'Plan your house rewire':board?'Choose your fuseboard':wallQuote?'Wall lighting':service==='security'?'Choose your security or fire service':quoteOnly?'Tell us what you need':service==='automation'?'Lighting automation':service==='fans'?'Choose your fan':lighting?`Choose your ${lightingGroups.find(group=>group.id===lightingGroup).name.toLowerCase()} lighting`:'Pick your requirement';
  document.querySelector('.section-heading .pill').hidden=quoteOnly;
  document.querySelector('.section-heading .pill').textContent=service==='automation'?'£40 per group or cluster':customerOnly?'Installation only · customer supplied':'Supply & installation';
  for(const b of $('socket-mode').querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  if(service==='rewire'){renderRooms();return;}
  if(quoteOnly) {
    if(service==='spurs')return;
    if(service==='security'){
      const choice=securityServices.find(x=>x.id===securityChoice);
      $('quote-service').textContent=choice.name;$('quote-service-copy').textContent=choice.copy;
      $('security-enquire').href='mailto:4siteonline@gmail.com?subject='+encodeURIComponent('Juswrk enquiry: '+choice.name)+'&body='+encodeURIComponent('Service: '+choice.name+'\nName:\nPhone:\nJob address and postcode:\nExisting equipment:\nWhat I need:\n');return;
    }
    $('quote-service').textContent=wallQuote?'Wall light installation':service==='cable'?'Cable supply':'CCTV installation';
    $('quote-service-copy').textContent=wallQuote?'You supply the decorative wall lights. Installation is £15 per fitting, with cable routing added separately.':service==='cable'?'Tell us the cable type, size and length you need. Call for a supply quote.':'Tell us the areas you want covered and whether you already have a system. Call for a tailored quote.';
    return;
  }
  if(board) {
    for(const b of $('board-sizes').children)b.setAttribute('aria-pressed',String(Number(b.dataset.ways)===boardSize));
    $('prev-board').disabled=boardSize===4;$('next-board').disabled=boardSize===21;
    $('board-poster').src=`assets/${boardSize}-way.jpg`;$('poster-link').href=`assets/${boardSize}-way.jpg`;
    $('board-poster').alt=`Juswrk ${boardSize}-way fuseboard replacement advert`;$('board-name').textContent=`${boardSize} protected circuits`;
  } else if(dropdown){
    $('power-choice').replaceChildren();
    for(const f of fittingList()){
      const watts=f.name.match(/(\d+(?:\.\d+)?)\s*(kw|w)\b/i);
      const amps=f.name.match(/(\d+)\s*amp/i);
      const label=watts?`${watts[1]} ${watts[2].toLowerCase()==='kw'?'kW':'W'}`:amps?`${amps[1]} A pullcord switch`:f.name;
      $('power-choice').append(option(f.id,label));
    }
    $('power-label').textContent=service==='showers'?'Shower power / pullcord rating':fittingList().some(f=>/\d+W/i.test(f.name))?'Choose wattage':'Choose fitting';
    $('power-choice').value=selected;
    const f=data.fixed.find(item=>item.id===selected);
    $('selected-product-image').src=productImage(f.id);$('selected-product-image').alt=f.name;$('selected-product-name').textContent=f.name;
    $('selected-automation').hidden=!securityLightIds.includes(f.id);$('selected-customer-note').hidden=!f.customerOnly;
  } else {
    $('product-grid').replaceChildren();
    for(const f of fittingList()) {
      if(lighting&&f.id==='33')$('product-grid').append(element('h3','Lighting controls','lighting-control-heading'));
      const button=element('button',undefined,'product');button.type='button';button.setAttribute('aria-pressed',String(f.id===selected));
      const image=element('img',undefined,'product-photo');image.src=productImage(f.id);image.alt='';image.loading='lazy';image.width=512;image.height=512;
      button.append(image,element('span',f.name),element('span',money(f[f.customerOnly?'customer':$('supply').value]),'product-price'));
      if(f.category==='outdoor')button.append(element('small',f.specification,'product-description'));
      if(securityLightIds.includes(f.id))button.append(element('span','Automation add-on available for this product','automation-badge'));
      if(f.customerOnly)button.append(element('small','Illustrative fitting · you supply the light','muted'));
      button.addEventListener('click',()=>{selected=f.id;renderSelection();});$('product-grid').append(button);
    }
  }
  const item=selectionItem(),detail=itemDetails(item);
  const auto=lighting&&$('light-automation').checked;
  const namedGroup=$('light-group-name').value.trim().toLowerCase();
  const existing=!!namedGroup&&state.cart.some(line=>line.id==='33'&&line.groupName?.trim().toLowerCase()===namedGroup);
  const alreadyAutomated=service==='automation'&&existing;
  $('add-item').disabled=alreadyAutomated;
  const addedAutomation=auto&&!existing?40:0;
  const switchAddition=lighting&&$('light-switches').checked?calculate({...state,cart:addProjectSelection(state.cart,item,groupOptions())}).switching-calculate(state).switching:0;
  const label=detail.total===null?'Equipment and fitting price to be agreed; routing additional':alreadyAutomated?'Automation is already included for this group':board?'Package price':service==='automation'?`${item.qty} group${item.qty===1?'':'s'} · £40 each`:`${item.qty} ${item.qty===1?'fitting':'fittings'} · ${money(detail.rate)} each${auto?(existing?' · automation already in this group':' + £40 automation for this group'):''}`;
  $('selection-price').replaceChildren(element('span',label+(switchAddition?' + switch installation with 2 m chase':'')),element('strong',money(detail.total===null?null:alreadyAutomated?0:detail.total+addedAutomation+switchAddition)));
  circuitSelector.update({eligible:!board&&!quoteOnly&&service!=='automation'&&(!['sockets','lights'].includes(service)||mode==='new'||service==='sockets'&&outdoorRange),service,mode,outdoor:outdoorRange&&service==='sockets',item,basePrice:detail.total+addedAutomation+switchAddition});
  if(circuitSelector.active()){
    $('route-panel').hidden=true;$('selection-price').hidden=true;
    $('add-item').disabled=!!circuitSelector.error();$('add-item').textContent='Add fittings, cable & route to project';
  }else{renderOutdoorRouting();renderRouteSelectionSummary();}

}
function productImage(id){return id==='37'?'assets/ceiling-spotlight.svg':id==='4'?'assets/item-04-white-pendant.jpg':`assets/item-${id.padStart(2,'0')}.jpg`;}
$('power-choice').addEventListener('change',()=>{selected=$('power-choice').value;renderSelection();});
for(const button of $('rewire-planner').querySelectorAll('[data-rewire-service]'))button.addEventListener('click',()=>{service=button.dataset.rewireService;state.projectType='rewire';if(service==='sockets')mode='new';renderSelection();});
function selectionItem(){return service==='boards'?{type:'board',ways:boardSize,qty:1}:{type:'fitting',id:selected,supply:$('supply').value,qty:bounded($('quantity'),1,100,true),mode};}
function groupOptions(){return {groupName:$('light-group-name').value.trim(),automation:$('light-automation').checked,switchesRequired:$('light-switches').checked,switchLocations:bounded($('switch-locations'),1,10,true),switchType:$('switch-type').value};}
function renderRouteSelectionSummary(){
 if(circuitSelector.active()){$('route-selection-summary').hidden=true;$('add-item').textContent='Add fittings, cable & route to project';$('add-item').disabled=!!circuitSelector.error();return;}
 const box=$('route-selection-summary');box.hidden=$('add-item').hidden||$('route-panel').hidden;
 if(box.hidden){$('add-item').textContent='Add to project';return;}
 const routes=state.routes.filter(route=>route.metres>0);
 box.replaceChildren();
 $('add-item').textContent=routes.length?'Add fitting & cable routes to project':'Add to project';
 if(!routes.length){box.append(element('p','No cable routes selected yet.','small muted'));return;}
 const cart=service==='lights'||service==='automation'?addProjectSelection(state.cart,selectionItem(),groupOptions()):[...state.cart,selectionItem()];
 const draft=calculate({...state,cart}),current=calculate(state);
 const fittingCost=Math.round((draft.fittings-current.fittings+draft.switching-current.switching)*100)/100;
 box.append(element('strong',`Cable routes selected · ${draft.metres} m across ${routes.length} section${routes.length===1?'':'s'}`));
 costLine(box,'Selected fittings',fittingCost);
 costLine(box,'Shared project cable routes',draft.routing);
 costLine(box,'Fittings + cable routes',Math.round((fittingCost+draft.routing)*100)/100);
 box.append(element('p','These cable routes are included once in your project. The route mix and routing cost transfer to your quotation.','small muted'));
}
function renderOutdoorRouting(){
 const inline=service==='sockets'&&outdoorRange;
 const check=outdoorRouteStatus(state,inline||state.cart.some(item=>outdoorIds.includes(item.id)));
 $('outdoor-route-status').textContent=check.message;$('outdoor-route-status').className=check.valid?'route-complete':'route-incomplete';
 $('outdoor-supply-distance').setAttribute('aria-invalid',String(check.required&&!check.valid&&check.distance<=0));
 if(inline&&!circuitSelector.active())$('add-item').disabled=!check.valid;
}
$('outdoor-supply-distance').addEventListener('input',()=>{state.outdoorSupplyDistance=bounded($('outdoor-supply-distance'),0,10000);renderEstimate();});
function renderRoutes() {
  $('routes').replaceChildren();
  state.routes.forEach((route,index)=>{
    const row=element('div',undefined,'route-row'), fields=element('div',undefined,'route-fields');
    const methodLabel=element('label','Installation method'),select=element('select');select.setAttribute('aria-label',`Route ${index+1} method`);
    for(const r of data.routes)select.append(option(r.id,r.name));select.value=route.id;
    select.addEventListener('change',()=>{route.id=select.value;renderEstimate();renderRoutes();});methodLabel.append(select);
    const lengthLabel=element('label','Length (m)'),length=element('input');length.type='number';length.min='0';length.max='10000';length.step='1';length.value=route.metres;length.setAttribute('aria-label',`Route ${index+1} length`);
    length.addEventListener('input',()=>{route.metres=bounded(length,0,10000);renderEstimate();});lengthLabel.append(length);
    const countLabel=element('label','Cables'),count=element('input');count.type='number';count.min='1';count.max='100';count.value=route.cables;count.setAttribute('aria-label',`Route ${index+1} cable count`);
    count.addEventListener('input',()=>{route.cables=bounded(count,1,100,true);renderEstimate();});countLabel.append(count);
    fields.append(methodLabel,lengthLabel,countLabel);
    if(route.smokeRoom)row.append(element('h4',`Detector cable run: ${route.smokeRoom}`));
    const bottom=element('div',undefined,'route-bottom'),rate=data.routes.find(r=>r.id===route.id).rate;
    bottom.append(element('span','Included in the combined installation price'));
    const remove=element('button','Remove section','remove');remove.type='button';remove.addEventListener('click',()=>{state.routes.splice(index,1);renderRoutes();renderEstimate();});bottom.append(remove);row.append(fields,bottom);$('routes').append(row);
  });
}
function bounded(input,min,max,integer=false) { const value=Number(input.value);return Math.min(max,Math.max(min,Number.isFinite(value)?integer?Math.round(value):value:min)); }
function costLine(parent,label,cost) { const row=element('div',undefined,'cost-line');row.append(element('span',label),element('strong',money(cost)));parent.append(row); }
function renderEstimate() {
  syncWorkArea();renderSmokeRooms();
  renderProgress();
  const result=calculate(state);isExample=isExample&&state.cart.length>0;
  $('example-note').hidden=!isExample;$('cart').replaceChildren();
  state.cart.forEach((item,index)=>{
    const detail=itemDetails(item,state.routes),row=element('div',undefined,'cart-item'),top=element('div',undefined,'cart-item-top');
    top.append(element('span',`${item.qty} × ${detail.name}`),element('strong',money(detail.total)));row.append(top,element('p',detail.basis));
    const remove=element('button','Remove','remove');remove.type='button';remove.setAttribute('aria-label',`Remove ${detail.name}`);remove.addEventListener('click',()=>{if(smokeDetectorIds.includes(item.id)){removeSmokeDetector(index);}else{state.cart=removeProjectSelection(state.cart,index);}isExample=false;renderEstimate();renderSelection();});row.append(remove);$('cart').append(row);
  });
  for(const room of state.rooms||[]){const row=element('div',undefined,'cart-item');row.append(element('strong',room.name),element('p',roomSummary(room)),element('p',roomPriceBasis(room)),element('strong',money(roomPrice(room).total)));$('cart').append(row);}
  const cableOnly=isCableSupplyOnly(state);document.querySelector('.estimate .scope').textContent=cableOnly?'Cable supply only. Cut lengths, availability and delivery are confirmed before the order is agreed.':estimateScope;
  const spurTotals=state.cart.filter(i=>i.spur).map(i=>spurCosts(i));
  const circuitTotals=state.cart.filter(i=>typeof i.circuit==='object').map(i=>circuitCosts(i.circuit,i));
  $('breakdown').replaceChildren();if(spurTotals.length){costLine($('breakdown'),'Spur cable supply (included above)',spurTotals.reduce((n,c)=>n+c.cable,0));costLine($('breakdown'),'Spur route labour & tools (included above)',spurTotals.reduce((n,c)=>n+c.routing,0));}if(circuitTotals.length){costLine($('breakdown'),'Circuit cable supply (included above)',circuitTotals.reduce((n,c)=>n+c.supply,0));costLine($('breakdown'),'Circuit route labour & tools (included above)',circuitTotals.reduce((n,c)=>n+c.routing,0));}if(result.switching)costLine($('breakdown'),'Switch installation & included 2 m chases',result.switching);if(!cableOnly&&(result.routing||(!circuitTotals.length&&!spurTotals.length&&!state.cart.some(i=>i.type==='cable'&&i.cableService==='install'))))costLine($('breakdown'),'Multiple routes & methods of installation',result.routing);
  if(state.materials==='extra')costLine($('breakdown'),'Cable materials allowance',result.cable);
  if(state.cart.some(i=>i.type==='cable'))costLine($('breakdown'),cableDeliveryDetails(state).name,result.delivery);
  if(result.travel||state.cart.some(i=>i.type!=='cable'||i.cableService==='install')||state.routes.length)costLine($('breakdown'),'Travel',result.travel);
  if(state.extras)costLine($('breakdown'),'Agreed additional works',state.extras);

  $('grand-total').textContent=money(result.total);$('grand-total').previousElementSibling.textContent=rewireTotalLabel(result);$('switching-pending').hidden=!result.switchingPending;$('route-total').textContent=`${result.metres} m route · ${result.cableMetres} m cable`;
  $('empty-note').textContent=!result.active?'Add fittings or route sections to build your estimate.':'';
  renderOutdoorRouting();renderRouteSelectionSummary();const outdoorCheck=outdoorRouteStatus(state);
  const missingArea=state.customWorkArea&&!validCustomWorkArea(state);$('view-quote').disabled=!result.active||missingArea||!outdoorCheck.valid;$('share').disabled=!result.active||missingArea;if(missingArea)$('empty-note').textContent='Name your work area to include it on the quotation.';
  if(!outdoorCheck.valid)$('empty-note').textContent='Outdoor routes incomplete. '+outdoorCheck.message;
  $('rate-label').hidden=state.materials!=='extra';scheduleQuoteChange();
}
function syncInputs() {
  renderRooms();$('outdoor-supply-distance').value=state.outdoorSupplyDistance||'';
  for(const [id,key] of [['reference','jobReference'],['house-number','houseNumber'],['postcode','postcode'],['additional-description','additionalDescription'],['rewire-notes','rewireNotes']])$(id).value=state[key]||'';
  $('location').value=state.location;$('property-type').value=state.propertyType||'Occupied home';syncWorkArea();$('material-mode').value=state.materials;
  for(const [id,key] of [['cable-rate','cableRate'],['allowance','allowance'],['extras','extras']])$(id).value=state[key];
}
$('socket-mode').addEventListener('click',event=>{const button=event.target.closest('[data-mode]');if(button){mode=button.dataset.mode;renderSelection();}});
for(const id of ['light-automation','light-switches','switch-type','switch-locations','light-group-name'])$(id).addEventListener(id==='light-group-name'?'input':'change',renderSelection);
$('supply').addEventListener('change',()=>{supplyPreference=$('supply').value;renderSelection();});$('quantity').addEventListener('change',()=>{$('quantity').value=bounded($('quantity'),1,100,true);renderSelection();});
for(const [id,step] of [['less',-1],['more',1]])$(id).addEventListener('click',()=>{$('quantity').value=Math.min(100,Math.max(1,Number($('quantity').value)+step));renderSelection();});
$('prev-board').addEventListener('click',()=>{boardSize=Math.max(4,boardSize-1);renderSelection();});$('next-board').addEventListener('click',()=>{boardSize=Math.min(21,boardSize+1);renderSelection();});
$('add-item').addEventListener('click',()=>{
  if(!circuitSelector.active()&&service==='sockets'&&outdoorRange&&!outdoorRouteStatus(state,true).valid){notice(outdoorRouteStatus(state,true).message);return;}
  if(circuitSelector.active()&&circuitSelector.error()){notice(circuitSelector.error());return;}
  const item={...selectionItem(),...(circuitSelector.active()?{circuit:circuitSelector.plan()}:{})},next=service==='lights'||service==='automation'?addProjectSelection(state.cart,item,groupOptions()):[...state.cart,item];
  if(next===state.cart){notice('Automation is already included for this group.');return;}
  if(next.length>50){notice('Your project has reached 50 item lines.');return;}
  state.cart=next;if(item.circuit)circuitSelector.clearRoutes();isExample=false;renderEstimate();renderSelection();notice(item.circuit?'Fittings, cable supply and route labour added together. Each circuit route is included once.':state.routes.some(route=>route.metres>0)?'Fitting added. Selected cable routes are included once in your project and quotation.':'Added to your project.');
});
$('add-route').addEventListener('click',()=>{if(state.routes.length>=30){notice('Your project has reached 30 route sections.');return;}state.routes.push({id:'3',metres:0,cables:1});isExample=false;renderRoutes();renderEstimate();});
$('location').addEventListener('change',()=>{state.location=Number($('location').value);renderEstimate();});$('area').addEventListener('change',()=>{state.customWorkArea=$('area').value==='__custom__';state.area=state.customWorkArea?'':$('area').value;syncWorkArea();renderEstimate();if(state.customWorkArea)$('custom-work-area').focus();});
$('custom-work-area').addEventListener('input',()=>{state.area=$('custom-work-area').value.trim();renderEstimate();});
for(const [id,key] of [['reference','jobReference'],['house-number','houseNumber'],['postcode','postcode'],['additional-description','additionalDescription'],['rewire-notes','rewireNotes']])$(id).addEventListener('input',()=>{state[key]=$(id).value;scheduleQuoteChange();});
$('postcode').addEventListener('change',()=>{state.postcode=$('postcode').value.trim().toUpperCase();$('postcode').value=state.postcode;scheduleQuoteChange();});
$('material-mode').addEventListener('change',()=>{state.materials=$('material-mode').value;renderEstimate();});
for(const [id,key,max] of [['cable-rate','cableRate',100000],['allowance','allowance',100000],['extras','extras',100000]])$(id).addEventListener('input',()=>{state[key]=bounded($(id),0,max);renderEstimate();});
$('reset').addEventListener('click',()=>{clearTimeout(quoteChangeTimer);quoteReference=crypto.randomUUID();sentQuote=false;lastQuoteText='';spurPlanner.reset();circuitSelector.reset();closeRoomEditor();viewedQuoteKey='';preparedAgreementKey='';service='boards';boardSize=12;cctvDraftReady=false;gateDraftReady=false;kitchenDraftReady=false;$('kitchen-status').textContent='';$('cable-added').textContent='';$('gate-status').textContent='';$('cctv-status').textContent='';state={...example(),cart:[],routes:[],location:0,materials:'included',cableRate:0,allowance:0,extras:0,testing:0,vat:0};isExample=false;for(const id of ['customer-name','customer-phone','customer-contact','requested-date','access-start','access-end','access-notes'])$(id).value='';$('light-automation').checked=false;$('light-switches').checked=false;$('light-group-name').value='';$('switch-locations').value='1';$('quantity').value='1';history.replaceState(null,'',location.pathname+location.search);renderSelection();resetSmokeDraft();syncInputs();renderRoutes();renderEstimate();notice('Ready for a new project.');});
$('share').addEventListener('click',async()=>{
  const url=new URL(location.href);url.hash='project='+encodeURIComponent(JSON.stringify({...state,quoteReference}));
  try { await navigator.clipboard.writeText(url.href);history.replaceState(null,'',url.href);notice('Project link copied. You can paste it into Facebook or a message.');reportQuoteEvent('shared'); }
  catch { const input=element('input');input.value=url.href;input.readOnly=true;input.setAttribute('aria-label','Project link to copy');$('feedback').replaceChildren(element('span','Copy this project link'),input);input.focus();input.select(); }
});
function quoteLine(name,basis,price,item) { const row=element('div',undefined,'quote-item'),description=element('div',name);if(basis)description.append(element('small',basis));if(item?.type==='fitting'&&socketIds.includes(item.id)){
    row.dataset.socketId=item.id;row.dataset.socketQty=item.qty;
    const pics=element('div',undefined,'socket-thumbnails');pics.setAttribute('aria-label',`${item.qty} matching socket${item.qty===1?'':'s'}`);
    for(let n=0;n<Math.min(item.qty,40);n++){const img=element('img');img.src=productImage(item.id);img.alt='';img.width=38;img.height=38;pics.append(img);}
    if(item.qty>40)pics.append(element('small',`+ ${item.qty-40} more`));description.append(pics);
  }
  if(item?.type==='cable'){const img=element('img');img.src=cableById(item.cableId).image;img.alt='Cable illustration';img.width=90;img.height=70;img.style.objectFit='contain';description.append(img);}
  appendKitchenPictures(description,item);row.append(description,element('strong',money(price)));$('quote-content').append(row); }
const estimateScope=document.querySelector('.estimate .scope').textContent;
const installationAgreement=$('quotation').querySelector('.scope-agreement p').textContent;
const installationScope=$('quotation').querySelector('.scope').textContent;
function renderQuotation(){
  const cableOnly=isCableSupplyOnly(state);$('accept-quote').textContent=cableOnly?'Request cable supply order':'Agree scope & request attendance';$('quotation').querySelector('.scope-agreement p').textContent=cableOnly?'We confirm your cable specification, cut lengths, availability, delivery details and total price before accepting the order. This request does not take payment or book installation work.':installationAgreement;$('acceptance-schedule-title').parentElement.hidden=cableOnly;

  $('quotation').querySelector('.scope').textContent=isCableSupplyOnly(state)?'Cable supply order only. The specified cable, cut lengths, price and delivery are confirmed before the order is agreed. The load calculator is a guide and does not verify cable suitability. No installation or termination work is included.':installationScope;
  $('quote-content').replaceChildren();
  for(const block of quotationBlocks(state)){
    if(block.kind==='item')quoteLine(block.name,block.basis,block.price,block.item);
    else if(block.kind==='total'){const row=element('div',undefined,'grand-total');row.append(element('span',block.name),element('strong',money(block.price)));$('quote-content').append(row);}
    else $('quote-content').append(element(block.kind==='heading'?'h3':'p',block.text));
  }
}
$('view-quote').addEventListener('click',()=>{if(!outdoorRouteStatus(state).valid){notice(outdoorRouteStatus(state).message);return;}const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());$('requested-date').min=['year','month','day'].map(type=>parts.find(part=>part.type===type).value).join('-');$('quote-status').textContent='';renderQuotation();$('quotation').showModal();viewedQuoteKey=JSON.stringify(state);preparedAgreementKey='';renderProgress();reportQuoteEvent('viewed');});
$('close-quote').addEventListener('click',()=>$('quotation').close());$('print-quote').addEventListener('click',()=>{renderQuotation();window.print();});
function requestedAttendance(){return {date:$('requested-date').value,start:$('access-start').value,end:$('access-end').value,notes:$('access-notes').value.trim()};}
$('accept-quote').addEventListener('click',()=>{
  if(!outdoorRouteStatus(state).valid){$('quote-status').textContent=outdoorRouteStatus(state).message;return;}
  const name=$('customer-name').value.trim(),phone=$('customer-phone').value.trim(),contact=$('customer-contact').value.trim();
  if(!name||!phone||!contact){$('quote-status').textContent='Add your name, phone number and email address to agree the scope and request attendance.';(!name?$('customer-name'):!phone?$('customer-phone'):$('customer-contact')).focus();return;}
  if(phone.replace(/[^0-9]/g,'').length<7){$('quote-status').textContent='Enter a phone number so we can contact you about the job.';$('customer-phone').focus();return;}
  if(!state.houseNumber?.trim()||!state.postcode?.trim()){$('quotation').close();$('quote-status').textContent='';notice('Add the house number or name and postcode, then reopen your quotation to accept.');(!state.houseNumber?.trim()?$('house-number'):$('postcode')).focus();return;}
  if(!$('customer-contact').checkValidity()){$('customer-contact').reportValidity();return;}
  const schedule=isCableSupplyOnly(state)?{}:requestedAttendance(),scheduleError=isCableSupplyOnly(state)?'':attendanceError(schedule);
  if(scheduleError){$('quote-status').textContent=scheduleError;(!schedule.start?$('access-start'):$('access-end')).focus();return;}
  for(const id of ['requested-date','access-start','access-end'])if(!$(id).checkValidity()){$(id).reportValidity();return;}
  const reference=$('reference').value.trim();
  const body=[
    isCableSupplyOnly(state)?'CABLE SUPPLY ORDER REQUEST':'SCOPE AGREEMENT AND ATTENDANCE REQUEST',
    isCableSupplyOnly(state)?'Please confirm the cable specification, cut lengths, availability, delivery details and total price before accepting this order. No installation requested.':'This is the intended outcome and the estimate includes the work and materials we currently expect to need. We will review the job together on commencement and agree any quotation adjustment, up or down, before the affected work proceeds.',
    '',`Customer: ${name}`,`Phone: ${phone}`,`Customer email (copied): ${contact}`,`Reference: ${reference||'Not provided'}`,
    `Date: ${new Date().toLocaleString('en-GB')}`,'',...(isCableSupplyOnly(state)?[]:attendanceRequest(schedule)),'',
    ...quotationBlocks(state).map(block=>block.text),
    '',$('quotation').querySelector('.scope').textContent,
    '',`Project link: ${location.href.split('#')[0]}#project=${encodeURIComponent(JSON.stringify(state))}`,
  ].join('\n');
  $('quote-status').textContent='Your scope agreement email is ready. Tap Send in Gmail or your email app. The message is addressed to Juswrk with your email in CC so you both receive a copy. Attach your saved PDF if needed. It has not been sent yet.';
  preparedAgreementKey=agreementKey();renderProgress();
  window.location.href=`mailto:4siteonline@gmail.com?cc=${encodeURIComponent(contact)}&subject=${encodeURIComponent((isCableSupplyOnly(state)?'Juswrk cable supply order request':'Juswrk scope agreement and attendance request')+(reference?' - '+reference:''))}&body=${encodeURIComponent(body)}`;
});
async function quotationFile() {
  if(!outdoorRouteStatus(state).valid)throw new Error(outdoorRouteStatus(state).message);
  const quote={
    customer:$('customer-name').value.trim(),phone:$('customer-phone').value.trim(),contact:$('customer-contact').value.trim(),reference:$('reference').value.trim(),
    attendance:isCableSupplyOnly(state)?[]:attendanceRequest(requestedAttendance()),
    blocks:quotationBlocks(state),
    scope:$('quotation').querySelector('.scope').textContent,
  };
  const response=await fetch('assets/juswrk-logo.png');
  if(!response.ok)throw new Error('Logo could not be loaded');
  quote.socketImages={};
  for(const id of new Set(quote.blocks.map(block=>block.socketId).filter(Boolean))){const image=await fetch(productImage(id));if(!image.ok)throw new Error('Socket image unavailable');quote.socketImages[id]=await image.arrayBuffer();}
  quote.fireImages={};for(const key of new Set(quote.blocks.flatMap(block=>(block.pictures||[]).map(picture=>picture.key)))){const image=await fetch(`assets/fire-${key}.jpg?v=20261208-github`);if(!image.ok)throw new Error('Fire equipment illustration unavailable');quote.fireImages[key]=await image.arrayBuffer();}
  quote.cableImages={};for(const id of new Set(state.cart.filter(i=>i.type==='cable').map(i=>i.cableId))){const image=await fetch(cableById(id).image);if(!image.ok)throw new Error('Cable image unavailable');quote.cableImages[id]=await image.arrayBuffer();}
  const bytes=await buildQuotePdf(globalThis.PDFLib,quote,await response.arrayBuffer());
  const reference=quote.reference.replace(/[^a-z0-9_-]/gi,'-').slice(0,60);
  return new File([bytes],`Juswrk-quotation-${reference||new Date().toISOString().slice(0,10)}.pdf`,{type:'application/pdf'});
}
function downloadQuotation(file) {
  const url=URL.createObjectURL(file),link=document.createElement('a');
  link.href=url;link.download=file.name;document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
$('save-quote').addEventListener('click',async()=>{
  const button=$('save-quote');button.disabled=true;
  try{downloadQuotation(await quotationFile());$('quote-status').textContent='PDF download started.';reportQuoteEvent('saved');}
  catch{$('quote-status').textContent='The PDF could not be created. Please try again or use Print and choose Save as PDF.';}
  finally{button.disabled=false;}
});
$('email-quote').addEventListener('click',async()=>{
  const button=$('email-quote');button.disabled=true;
  try{
    const file=await quotationFile();
    if(navigator.canShare?.({files:[file]})){
      await navigator.share({files:[file],title:'Juswrk quotation',text:'Please send a copy of this quotation to 4siteonline@gmail.com.'});
      $('quote-status').textContent='PDF shared. Send the message in Gmail to email your copy.';reportQuoteEvent('shared');
    } else {
      downloadQuotation(file);
      $('quote-status').textContent='PDF download started. Attach this file to the prepared email before sending. Nothing has been sent automatically.';
      const subject=encodeURIComponent('Juswrk quotation'+($('reference').value.trim()?' - '+$('reference').value.trim():''));
      const body=encodeURIComponent('Please find the Juswrk quotation attached.\n\nAttach the saved PDF before sending.');
      window.location.href=`mailto:4siteonline@gmail.com?subject=${subject}&body=${body}`;
    }
  }catch(error){if(error.name!=='AbortError')$('quote-status').textContent='Sharing is not available here. Use Save PDF, then attach it in Gmail and send it to 4siteonline@gmail.com.';}
  finally{button.disabled=false;}
});
let editingRoom=-1, roomInstallation='chased';
for(const name of data.areas)$('room-names').append(option(name,name));
for(const [key,label] of roomPoints){
  const row=element('div',undefined,'room-point'),checkLabel=element('label',undefined,'room-check'),check=element('input'),qtyLabel=element('label',`Quantity · ${label.toLowerCase()}`),qty=element('input');
  check.type='checkbox';check.id=`room-${key}-enabled`;checkLabel.append(check,document.createTextNode(label));qty.id=`room-${key}`;qty.type='number';qty.min='1';qty.max='100';qty.step='1';qty.value='1';qty.disabled=true;qtyLabel.append(qty);row.append(checkLabel,qtyLabel);const note={spotlights:'£65 each fitted',switches:'£135 per chased switch location: £65 switch work plus a 2 m chase and making good. Unused drop allowance covers back-box chiselling.',tv:'Back to an amplifier · includes up to 3 m chasing',network:'Back to a network hub or router · quoted separately',phone:'From the master point · quoted separately'}[key];if(note)row.append(element('p',note,'small muted'));$('room-point-inputs').append(row);
  check.addEventListener('change',()=>{qty.disabled=!check.checked;});
}
function heatingFields(){const enabled=$('room-heating').checked;$('room-heating-dimensions').hidden=!enabled;for(const key of ['length','width']){$(`room-${key}`).disabled=!enabled;$(`room-${key}`).required=enabled;}$('room-heating-watts').disabled=!enabled;const h=heatingPrice({heating:enabled,length:Number($('room-length').value),width:Number($('room-width').value),heatingWatts:Number($('room-heating-watts').value)});$('room-heating-area').textContent=`Heated area: ${h.area} m² · ${h.watts} W · ${h.systems} system${h.systems===1?'':'s'} · ${h.chasing} m total heating chase allowance · ${money(h.total)}`;}

function setRoomMethod(method){roomInstallation=method;$('room-surface').checked=method==='surface';renderRoomDraftPrice();}
function renderRoomDraftPrice(){const room={...emptyRoom(),method:roomInstallation,heating:$('room-heating').checked,heatingWatts:Number($('room-heating-watts').value),length:Number($('room-length').value),width:Number($('room-width').value)};for(const [key] of roomPoints){const value=Number($(`room-${key}`).value);room[key]=$(`room-${key}-enabled`).checked&&Number.isFinite(value)?Math.min(100,Math.max(0,Math.floor(value))):0;}const price=roomPrice(room);$('room-draft-price').textContent=`Room installation: ${money(price.total)}${price.discount?` · surface trunking saves ${money(price.discount)} (30%)`:''}${price.pending.length?` · ${price.pending.join(', ')} quoted separately`:''}`;}
function closeRoomEditor(){$('room-editor').hidden=true;editingRoom=-1;$('room-error').textContent='';}
function openRoomEditor(index=-1){if(index<0&&(state.rooms||[]).length>=40){notice('Your plan has reached 40 rooms.');return;}editingRoom=index;const room=index<0?emptyRoom():state.rooms[index];$('room-editor-title').textContent=index<0?'Add a room':'Edit room';$('room-name').value=room.name;for(const [key] of roomPoints){$(`room-${key}-enabled`).checked=room[key]>0;$(`room-${key}`).value=room[key]||1;$(`room-${key}`).disabled=!room[key];}$('room-heating').checked=room.heating;$('room-heating-watts').value=room.heatingWatts??150;$('room-length').value=room.length;$('room-width').value=room.width;heatingFields();setRoomMethod(room.method);$('room-error').textContent='';$('room-editor').hidden=false;$('room-name').focus();}
function syncWorkArea(){
  const areaMode=workAreaMode(state,service,securityChoice),fire=areaMode==='commercial',rewire=areaMode==='rewire',area=fire?'':selectedRoomWorkArea(state),select=$('area'),custom=state.customWorkArea===true,choices=workAreaChoices(fire,data.areas,rewire);
  select.replaceChildren();
  for(const name of choices)select.append(option(name,name));
  if(area){if(![...select.options].some(entry=>entry.value===area))select.append(option(area,area));state.area=area;state.customWorkArea=false;}
  else if(!custom&&!choices.includes(state.area))state.area=fire?(service==='security'&&securityChoice==='kitchen'?'Commercial kitchen':fireWorkAreas[0]):rewire?rewireWorkArea:'Living room';
  if(fire||custom)select.append(option('__custom__','Add your own…'));
  select.value=state.customWorkArea?'__custom__':state.area;select.disabled=!!area&&!fire;select.title=area||'Choose the work area';
  $('custom-work-area-field').hidden=!state.customWorkArea;
  if(document.activeElement!==$('custom-work-area'))$('custom-work-area').value=state.customWorkArea?state.area:'';
  $('work-area-summary').hidden=!area;$('work-area-summary').textContent=area?`Quoted locations: ${area}. Updated from your saved rooms and detector locations.`:'';
}

function renderRooms(){
  syncWorkArea();
  $('saved-rooms').replaceChildren();const rooms=state.rooms||[];
  rooms.forEach((room,index)=>{const card=element('section',undefined,'saved-room');card.append(element('h3',room.name),element('p',roomSummary(room)),element('p',roomPriceBasis(room)),element('strong',money(roomPrice(room).total)));const actions=element('div',undefined,'rewire-actions'),edit=element('button','Edit room'),remove=element('button','Remove room');edit.type=remove.type='button';edit.setAttribute('aria-label',`Edit ${room.name}`);remove.setAttribute('aria-label',`Remove room ${room.name}`);edit.addEventListener('click',()=>openRoomEditor(index));remove.addEventListener('click',()=>{rooms.splice(index,1);closeRoomEditor();renderRooms();renderEstimate();});actions.append(edit,remove);card.append(actions);$('saved-rooms').append(card);});
  const totals=roomPoints.map(([key,label])=>{const qty=rooms.reduce((sum,room)=>sum+(room[key]??0),0);return qty?`${qty} ${pointLabel(label,qty)}`:'';}).filter(Boolean);
  const recommendation=rewireCircuits(rooms);$('rewire-board-recommendation').hidden=!rooms.length;$('rewire-board-summary').textContent=rewireCircuitSummary(rooms);$('choose-rewire-board').hidden=!recommendation.boardWays;
  $('rewire-totals').textContent=rooms.length?`${rooms.length} room${rooms.length===1?'':'s'} saved · ${totals.join(' · ')||'No points selected'}`:'No rooms added yet.';
}
$('choose-rewire-board').addEventListener('click',()=>{const recommendation=rewireCircuits(state.rooms||[]);if(!recommendation.boardWays)return;service='boards';boardSize=recommendation.boardWays;state.projectType='rewire';renderSelection();});
$('add-room').addEventListener('click',()=>openRoomEditor());$('cancel-room').addEventListener('click',closeRoomEditor);$('room-surface').addEventListener('change',()=>setRoomMethod($('room-surface').checked?'surface':'chased'));$('room-heating').addEventListener('change',heatingFields);$('room-heating-watts').addEventListener('change',heatingFields);for(const key of ['length','width'])$(`room-${key}`).addEventListener('input',heatingFields);
$('room-editor').addEventListener('submit',event=>{event.preventDefault();const room={...emptyRoom(),name:$('room-name').value.trim(),method:roomInstallation,heating:$('room-heating').checked};for(const [key] of roomPoints)room[key]=$(`room-${key}-enabled`).checked?Number($(`room-${key}`).value):0;if(room.heating){room.heatingWatts=Number($('room-heating-watts').value);room.length=Number($('room-length').value);room.width=Number($('room-width').value);}if(!validRoom(room)){$('room-error').textContent='Add a room name, whole-number quantities from 1 to 100 and valid heating dimensions.';return;}state.rooms??=[];if(editingRoom<0)state.rooms.push(room);else state.rooms[editingRoom]=room;state.projectType='rewire';closeRoomEditor();renderRooms();renderEstimate();notice('Room saved to your project. Add another room when ready.');});
$('room-editor').addEventListener('input',renderRoomDraftPrice);$('room-editor').addEventListener('change',renderRoomDraftPrice);
heatingFields();
window.addEventListener('hashchange',()=>{readLink();cctvDraftReady=false;gateDraftReady=false;kitchenDraftReady=false;$('kitchen-status').textContent='';resetSmokeDraft();renderSelection();syncInputs();renderRoutes();renderEstimate();});
renderSelection();syncInputs();renderRoutes();renderEstimate();

let attendanceType='';
const attendanceLabels={emergency:'Emergency call-out',fault:'Non-emergency fault',scheduled:'Scheduled attendance',flexible:'Let us know when you can'};
$('open-callout').addEventListener('click',()=>{$('callout-dialog').showModal();});
$('close-callout').addEventListener('click',()=>{$('callout-dialog').close();});
for(const button of document.querySelectorAll('[data-callout]'))button.addEventListener('click',()=>{
  attendanceType=button.dataset.callout;
  for(const option of document.querySelectorAll('[data-callout]'))option.setAttribute('aria-pressed',String(option===button));
  $('callout-next').hidden=false;$('callout-emergency').hidden=attendanceType!=='emergency';$('callout-form').hidden=attendanceType==='emergency';
  $('callout-form-title').textContent=attendanceLabels[attendanceType];
  $('callout-form-copy').textContent=attendanceType==='fault'?'Tell us about the fault and we’ll arrange a suitable visit.':attendanceType==='scheduled'?'Suggest a date and time and we’ll confirm whether we can attend.':'Leave your details and we’ll contact you when we can attend.';
  $('callout-time-field').hidden=attendanceType!=='scheduled';$('callout-time').required=attendanceType==='scheduled';
  $('callout-availability-field').hidden=attendanceType!=='flexible';$('callout-status').textContent='';
});
$('callout-form').addEventListener('submit',event=>{
  event.preventDefault();if(!['fault','scheduled','flexible'].includes(attendanceType))return;
  if(!$('callout-form').reportValidity())return;
  const phone=$('callout-phone').value.trim();if(phone.replace(/[^0-9]/g,'').length<7){$('callout-status').textContent='Please enter a phone number we can reach you on.';$('callout-phone').focus();return;}
  const requested=$('callout-time').value;
  if(attendanceType==='scheduled'&&new Date(requested).getTime()<Date.now()){$('callout-status').textContent='Please choose a future date and time.';$('callout-time').focus();return;}
  const email=$('callout-email').value.trim();
  const body=['JUSWRK ATTENDANCE REQUEST',`Attendance: ${attendanceLabels[attendanceType]}`,`Name: ${$('callout-name').value.trim()}`,`Phone: ${phone}`,`Email: ${email||'Not provided'}`,`Job address: ${$('callout-address').value.trim()}, ${$('callout-postcode').value.trim().toUpperCase()}`,attendanceType==='scheduled'?`Preferred date/time: ${new Date(requested).toLocaleString('en-GB')}`:attendanceType==='flexible'?`Availability: ${$('callout-availability').value.trim()||'Flexible—please contact me'}`:'','',`Fault / work details: ${$('callout-description').value.trim()}`,'','Please contact me to confirm availability and the charge. This is an enquiry, not a confirmed booking.'].filter(line=>line!==null).join('\n');
  $('callout-status').textContent='Your request is ready in your email app. Tap Send to submit it. Attendance and charges still need confirmation.';
  window.location.href=`mailto:4siteonline@gmail.com?${email?'cc='+encodeURIComponent(email)+'&':''}subject=${encodeURIComponent('Juswrk attendance request · '+attendanceLabels[attendanceType])}&body=${encodeURIComponent(body)}`;
});

document.addEventListener('input',renderProgress);
document.addEventListener('change',renderProgress);
renderProgress();
