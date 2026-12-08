export function projectProgress(state,{viewed=false,prepared=false}={}) {
  if(prepared)return {value:100,label:'Scope agreed · request ready',detail:'Tap Send in your email app to send your request.'};
  if(viewed)return {value:90,label:'Quotation reviewed',detail:'Add your contact details and requested access to agree the scope.'};
  const runs=[...state.routes,...state.cart.flatMap(i=>typeof i.circuit==='object'?i.circuit.routes:(i.spur?.routes||[])),...state.cart.filter(i=>i.type==='cable'&&i.cableService==='install').flatMap(i=>i.installationRoutes||[])].filter(route=>Number.isFinite(route.metres)&&route.metres>0).length;
  const value=Math.min(80,(state.cart.length||state.rooms?.length?20:10)+Math.min(3,runs)*20);
  return {value,label:state.cart.length||state.rooms?.length?'Building your project':'Choose your work',detail:runs?`${runs} cable route section${runs===1?'':'s'} included`:'Add the work you need, then cable routes where needed.'};
}
