export const cctvCameraId='47',cctvStorageId='48';
export function cctvSelectionItems(cameraQty,storageTB){
  if(!Number.isInteger(cameraQty)||cameraQty<1||cameraQty>100)throw new RangeError('Choose 1 to 100 cameras.');
  if(!Number.isInteger(storageTB)||storageTB<1||storageTB>100)throw new RangeError('Choose 1 to 100 TB of recording storage.');
  return [{type:'fitting',id:cctvCameraId,qty:cameraQty,supply:'supply',mode:'new'},{type:'fitting',id:cctvStorageId,qty:1,storageTB,supply:'supply',mode:'new'}];
}
export function replaceCctvItems(cart,cameraQty,storageTB){const result=[...cart.filter(item=>![cctvCameraId,cctvStorageId].includes(item.id)),...cctvSelectionItems(cameraQty,storageTB)];if(result.length>50)throw new RangeError('Your project has reached 50 item lines.');return result;}
