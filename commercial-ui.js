import {commercialPrice,commercialSummary} from './commercial-pricing.js?v=20261208-github';
const circuits=document.getElementById('commercial-circuits'),plan=document.getElementById('commercial-plan'),output=document.getElementById('commercial-result'),enquire=document.getElementById('commercial-enquire');
const money=value=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:0}).format(value);
function render(){
  try{
    const result=commercialPrice(Number(circuits.value),plan.value);
    output.replaceChildren();
    const price=document.createElement('strong');price.className='commercial-price';price.textContent=money(result.annual??result.initial)+(result.annual===null?' one-off':' per annum');
    const detail=document.createElement('p');detail.textContent=result.annual===null?'Initial inspection and EICR for the agreed installation.':result.plan==='construction'?'Construction plan with inspection and testing attendance every three months.':`Proposed ${result.years}-year full inspection interval, with annual interim testing and ongoing records.`;
    const scope=document.createElement('p');scope.className='small muted';scope.textContent=result.years?`Annual visits cover an agreed quarter of the installation — approximately ${result.quarter} of ${result.circuits} circuits per visit. We agree the schedule and rotate coverage to maintain records.`:result.plan==='construction'?'Distribution-system scope, site offices, shutdowns and access are agreed for the site.':'New-client baseline check, with findings and a prioritised remedial scope where needed.';
    output.append(price,detail,scope);
    if(result.annual!==null){const baseline=document.createElement('p');baseline.className='small';baseline.textContent=`Initial inspection package: ${money(result.initial)}. We confirm how the initial check and annual plan fit together in your written offer.`;output.append(baseline);}
    enquire.href='mailto:4siteonline@gmail.com?subject='+encodeURIComponent('Juswrk commercial inspection plan enquiry')+'&body='+encodeURIComponent(commercialSummary(result)+'\n\nBusiness / site name:\nAddress and postcode:\nYour name and phone:\nExisting EICR date and findings:\nAccess / shutdown arrangements:\n');
    enquire.hidden=false;
  }catch(error){output.textContent=error.message;enquire.hidden=true;}
}
circuits.addEventListener('input',render);plan.addEventListener('change',render);render();
