export const gateId='49';
export const gateTypes={single:'Single-leaf swing',double:'Double swing',sliding:'Sliding'};
export function validGate(item){return Object.hasOwn(gateTypes,item.gateType)&&Number.isFinite(item.width)&&item.width>0&&item.width<=30&&Number.isFinite(item.height)&&item.height>0&&item.height<=10&&item.qty===1;}
export function gateArea(item){return Math.round(item.width*item.height*10000)/10000;}
export function replaceGateItem(cart,gateType,width,height){const item={type:'fitting',id:gateId,qty:1,supply:'supply',mode:'new',gateType,width,height};if(!validGate(item))throw new RangeError('Choose a gate type, total width above 0 and up to 30 m, and height above 0 and up to 10 m.');const result=[...cart.filter(row=>row.id!==gateId),item];if(result.length>50)throw new RangeError('Your project has reached 50 item lines.');return result;}
