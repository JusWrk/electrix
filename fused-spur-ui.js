import {spurProducts,spurProduct,spurBoxes,spurSupplies,spurCables,validSpurItem,spurCosts} from './fused-spurs.js?v=20261208-github';
import {data} from './data.js?v=20261208-github';
export function mountSpurPlanner({getState,changed,notify}){
 const $=id=>document.getElementById(id),money=n=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'}).format(n),el=(t,s)=>{const n=document.createElement(t);if(s)n.textContent=s;return n;};
 let mode='replace',selected=spurProducts[0].id,routes=[{id:'3',metres:0}],routeEdited=false,page=0;
 for(const b of spurBoxes)$('spur-box').append(new Option(`${b.name} · ${money(b.price)}`,b.id));
 for(const s of spurSupplies)$('spur-supply').append(new Option(`${s.name} · ${money(s.price)}`,s.id));
 for(const c of spurCables)$('spur-cable').append(new Option(`${c.name} · ${money(c.price)}/m`,c.id));
 $('spur-cable').value=spurCables.find(c=>c.size===2.5).id;
 function item(){return {type:'fitting',id:selected,supply:'supply',qty:Number($('spur-qty').value),mode,...(mode==='new'?{spur:{box:$('spur-box').value,supplyPoint:$('spur-supply').value,distance:Number($('spur-distance').value),cableId:$('spur-cable').value,routes:routes.filter(r=>r.metres>0).map(r=>({...r}))}}:{})};}
 function drawRoutes(){const box=$('spur-routes');box.replaceChildren();routes.forEach((r,index)=>{const row=el('div');row.className='circuit-route';const label=el('label','Route method'),select=el('select');select.setAttribute('aria-label',`Spur route ${index+1} method`);for(const m of data.routes.filter(m=>!['2','5','10','12'].includes(m.id)))select.append(new Option(m.name,m.id));select.value=r.id;select.addEventListener('change',()=>{r.id=select.value;render();});label.append(select);const lengthLabel=el('label','Metres per spur'),length=el('input');length.type='number';length.min='1';length.max='10000';length.step='1';length.value=r.metres||'';length.setAttribute('aria-label',`Spur route ${index+1} metres`);length.addEventListener('input',()=>{r.metres=Number(length.value);routeEdited=true;render();});lengthLabel.append(length);const remove=el('button','Remove section');remove.type='button';remove.className='remove';remove.setAttribute('aria-label',`Remove spur route ${index+1}`);remove.addEventListener('click',()=>{routes.splice(index,1);routeEdited=true;drawRoutes();render();});row.append(label,lengthLabel,remove);box.append(row);});}
 function renderProducts(){
 const grid=$('spur-products');grid.replaceChildren();const filter=$('spur-filter').value.trim().toLowerCase(),matches=spurProducts.filter(p=>p.name.toLowerCase().includes(filter));
 page=Math.max(0,Math.min(page,Math.ceil(matches.length/6)-1));const first=page*6,visible=matches.slice(first,first+6);
 $('spur-prev').disabled=page===0;$('spur-next').disabled=first+6>=matches.length;
 $('spur-page-status').textContent=matches.length?`Items ${first+1}–${Math.min(first+6,matches.length)} of ${matches.length}`:'No matching items';
 if(!matches.length){grid.append(el('p','No fittings match your search. Try a different finish or feature.'));return;}
 for(const p of visible){const b=el('button');b.type='button';b.className='spur-product';b.setAttribute('aria-pressed',String(selected===p.id));const img=el('img');img.src=p.image;img.alt=p.name;img.width=220;img.height=170;img.loading='lazy';b.append(img,el('strong',p.name),el('span',mode==='replace'?money(p.unitPrice+25)+' supplied & replaced':money(p.unitPrice)+' fitting + installation options'));b.addEventListener('click',()=>{selected=p.id;renderProducts();render();});grid.append(b);}
 }
 $('spur-prev').addEventListener('click',()=>{page--;renderProducts();});
 $('spur-next').addEventListener('click',()=>{page++;renderProducts();});
 function render(){const qty=Number($('spur-qty').value);$('spur-qty-minus').disabled=qty<=1;$('spur-qty-plus').disabled=qty>=100;for(const b of $('spur-modes').children)b.setAttribute('aria-pressed',String(b.dataset.spurMode===mode));$('spur-new').hidden=mode!=='new';const i=item(),valid=validSpurItem(i)&&!routes.some(r=>r.metres<0||!Number.isFinite(r.metres));$('add-spur').disabled=!valid;$('spur-selected').textContent=spurProduct(selected).name;$('spur-price').replaceChildren();
 if(!valid){$('spur-status').textContent=mode==='replace'?'Choose a whole-number quantity from 1 to 100.':'Choose your backbox, positive supply distance and measured route lengths to price the new location.';return;}
 const c=spurCosts(i),lines=mode==='replace'?[['FCU supply',c.supply],['Front replacement labour',c.replacement]]:[['FCU supply',c.supply],['Backbox & fitting',c.box],['Supply connection',c.connection],['Cable supply',c.cable],['Route labour & tools',c.routing]];
 lines.push(['Supply & installation total',c.total]);for(const [name,value] of lines){const row=el('div');row.append(el('span',name),el('strong',money(value)));$('spur-price').append(row);}
 $('spur-status').textContent=mode==='replace'?`${i.qty} × (FCU supply + £25 replacement).`:`${c.routeMetres} m measured route + 0.5 m connections = ${(c.routeMetres+.5).toFixed(1)} m cable per spur; ${c.cableMetres} m supplied for ${i.qty} location(s). ${Math.abs(c.routeMetres-i.spur.distance)>.1?'Your measured route differs from the initial supply-distance estimate; check the measurements. ':''}Cable size, supply point and circuit suitability are confirmed before installation.`;
 }
 $('spur-modes').addEventListener('click',e=>{const b=e.target.closest('[data-spur-mode]');if(!b)return;mode=b.dataset.spurMode;renderProducts();render();});
 $('spur-filter').addEventListener('input',()=>{page=0;renderProducts();});for(const id of ['spur-box','spur-supply','spur-cable','spur-qty'])$(id).addEventListener('input',render);
 function formatQuantity(){const input=$('spur-qty'),n=Number(input.value);if(Number.isInteger(n)&&n>=1&&n<=100)input.value=String(n).padStart(2,'0');}
 for(const [id,delta] of [['spur-qty-minus',-1],['spur-qty-plus',1]])$(id).addEventListener('click',()=>{const n=Number($('spur-qty').value);$('spur-qty').value=String(Math.max(1,Math.min(100,(Number.isFinite(n)?Math.trunc(n):1)+delta))).padStart(2,'0');render();});
 $('spur-qty').addEventListener('blur',formatQuantity);
 $('spur-distance').addEventListener('input',()=>{if(!routeEdited&&routes.length===1){routes[0].metres=Number($('spur-distance').value);drawRoutes();}render();});
 $('spur-add-route').addEventListener('click',()=>{if(routes.length>=30)return;routes.push({id:'3',metres:0});drawRoutes();render();});
 $('add-spur').addEventListener('click',()=>{const i=item();if(!validSpurItem(i))return;if(getState().cart.length>=50){notify('Your project has reached 50 item lines.');return;}getState().cart.push(i);changed();notify('Fused spur selection added with its own supply, cable and route breakdown.');$('spur-added').textContent=`Added ${i.qty} × ${spurProduct(i.id).name}.`;});
 drawRoutes();renderProducts();render();return {render,reset(){page=0;$('spur-filter').value='';mode='replace';routes=[{id:'3',metres:0}];routeEdited=false;$('spur-distance').value='';$('spur-qty').value='01';$('spur-added').textContent='';drawRoutes();renderProducts();render();}};
}
