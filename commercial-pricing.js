export const commercialRates=Object.freeze({firstCircuit:150,furtherCircuit:20,packageRounding:50,annualRounding:5,constructionAnnualMultiplier:3});
export function commercialPrice(circuits,plan='3year'){
  if(!Number.isInteger(circuits)||circuits<1||circuits>500)throw new RangeError('Enter a whole number of circuits from 1 to 500.');
  if(!['initial','construction','3year','5year'].includes(plan))throw new RangeError('Choose an inspection plan.');
  const r=commercialRates,raw=r.firstCircuit+(circuits-1)*r.furtherCircuit,initial=Math.ceil(raw/r.packageRounding)*r.packageRounding;
  const years=plan==='3year'?3:plan==='5year'?5:null;
  const annual=plan==='initial'?null:plan==='construction'?initial*r.constructionAnnualMultiplier:Math.ceil(initial/years/r.annualRounding)*r.annualRounding;
  return {circuits,initial,annual,years,quarter:Math.ceil(circuits/4),plan};
}
export const commercialPlans={initial:'Initial inspection & EICR',construction:'Construction · three-monthly attendance','3year':'Three-year inspection plan','5year':'Five-year inspection plan'};
export function commercialSummary(result){return [commercialPlans[result.plan],`${result.circuits} circuits`, `Initial inspection package: £${result.initial}`,result.annual===null?'One-off inspection':`Annual subscription estimate: £${result.annual} per annum`,result.plan==='construction'?'Inspection and testing attendance every three months; scope and site-office arrangements agreed separately.':result.years?`Proposed ${result.years}-year full inspection interval, subject to assessment. Annual visits test an agreed quarter of the installation (approximately ${result.quarter} circuits), with results added to ongoing records. Visit dates and test coverage agreed before enrolment.`:'Initial inspection scope and report limitations agreed before attendance.','Initial check, subscription start, payment terms and any remedial work confirmed in the written offer.'].join('\n');}
