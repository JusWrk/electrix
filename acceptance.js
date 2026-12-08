export function attendanceRequest({date='',start='',end='',notes=''}={}) {
  const dateText=date?date.split('-').reverse().join('/'):'Flexible / to be agreed';
  const overnight=!!start&&!!end&&end<start;
  return [`Requested work date: ${dateText}`,`Requested shift / access times: ${start&&end?`${start} to ${end}${overnight?' (ends the following day)':''}`:'To be agreed'}`,...(notes.trim()?[`Access notes: ${notes.trim()}`]:[]),'Requested date and access times are subject to confirmation by Juswrk.'];
}
export function attendanceError({start='',end=''}={}) {
  if(!!start!==!!end)return 'Please enter both access start and end times, or leave both blank if flexible.';
  if(start&&start===end)return 'Please choose different access start and end times.';
  return '';
}
