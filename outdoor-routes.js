export function outdoorRouteStatus(project,required=project.cart.some(item=>Number(item.id)>=64&&Number(item.id)<=79&&!item.circuit)){
 const distance=project.outdoorSupplyDistance??0;
 const metres=project.routes.reduce((sum,route)=>sum+route.metres,0);
 const validDistance=Number.isFinite(distance)&&distance>0&&distance<=10000;
 const valid=!required||validDistance;
 const message=!validDistance?'Enter how many metres away the power supply is.':`${metres} m of routes from a supply ${distance} m away. Consider ordering an extra metre of cable for terminations and wall passes.`;
 return {required,distance,metres,valid,message};
}
