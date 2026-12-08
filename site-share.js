// Header sharing publishes only this page's URL; project details stay in Copy project link.
const button=document.querySelector('[data-share-site]');
const status=document.querySelector('[data-share-status]');
export function publicShareUrl(href){const url=new URL(href);url.hash='';url.search='';return url.href;}
async function sharePage(){
 const url=publicShareUrl(location.href);
 status.textContent='';
 if(navigator.share){
  try{await navigator.share({title:document.title,text:'Ellesmere Port Electrical Services · Juswrk',url});return;}
  catch(error){if(error.name==='AbortError')return;}
 }
 try{await navigator.clipboard.writeText(url);status.textContent='Page link copied — ready to share.';}
 catch{
  let dialog=document.querySelector('#site-share-dialog');
  if(!dialog){
   dialog=document.createElement('dialog');dialog.id='site-share-dialog';dialog.setAttribute('aria-labelledby','site-share-title');
   const heading=document.createElement('h2');heading.id='site-share-title';heading.textContent='Share this page';
   const label=document.createElement('label');label.textContent='Copy this link';
   const input=document.createElement('input');input.type='url';input.readOnly=true;input.value=url;label.append(input);
   const close=document.createElement('button');close.type='button';close.textContent='Close';close.addEventListener('click',()=>dialog.close());
   dialog.append(heading,label,close);document.body.append(dialog);
  }
  dialog.querySelector('input').value=url;dialog.showModal();dialog.querySelector('input').select();
 }
}
button?.addEventListener('click',sharePage);
