import {data} from './data.js?v=20261208-github';
export const switchInstall=65,switchChaseMetres=2;
export const switchChaseCost=()=>switchChaseMetres*data.routes.find(route=>route.id==='6').rate;
export const switchUnitPrice=()=>switchInstall+switchChaseCost();
export const switchScope='Switch work plus a 2 m cable chase, cable containment and making good. Any unused drop allowance goes towards chiselling the back box. This 2 m allowance is included once; add only further routing separately.';
export function lightingSwitchLines(cart){
 const groups=new Map();
 cart.forEach((item,index)=>{
  if(!item.switchesRequired)return;
  const key=item.groupName?.trim().toLowerCase()||`line-${index}`;
  const previous=groups.get(key);
  if(previous){previous.locations=Math.max(previous.locations,item.switchLocations);previous.types.add(item.switchType);}
  else groups.set(key,{groupName:item.groupName||'Lighting',locations:item.switchLocations,types:new Set([item.switchType])});
 });
 return [...groups.values()].map(group=>({name:`Switch installation · ${group.groupName}`,basis:`${group.locations} switch location${group.locations===1?'':'s'} (${[...group.types].join(', ')}). ${switchScope}`,total:group.locations*switchUnitPrice(),locations:group.locations}));
}
