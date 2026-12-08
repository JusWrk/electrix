document.querySelectorAll('.site-footer a[href="index.html#cable-supply"],.site-footer a[href="index.html#security-fire"],.site-footer a[href="index.html#fused-spurs"]').forEach(link=>link.addEventListener('click',event=>{
 const id=link.hash==='#cable-supply'?'cable':link.hash==='#fused-spurs'?'spurs':'security';
 const service=document.querySelector(`#services [data-service="${id}"]`);
 if(service){event.preventDefault();service.click();document.getElementById('services').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
}));