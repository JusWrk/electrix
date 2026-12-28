export async function buildQuotePdf(PDFLib, quote, logoBytes) {
  const { PDFDocument, StandardFonts, rgb } = PDFLib;
  const pdf = await PDFDocument.create();
  pdf.setTitle(quote.reference ? `Juswrk quotation ${quote.reference}` : 'Juswrk electrical quotation');
  pdf.setAuthor('Juswrk');
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const teal = rgb(0.03, 0.5, 0.5), ink = rgb(0.1, 0.24, 0.25);
  const logo = logoBytes ? await pdf.embedPng(logoBytes) : null;
  const clean = text => String(text || '').replace(/[\u2010-\u2015]/g, '-').replace(/\u202f/g, ' ').replace(/[^\x20-\x7e\xa0-\xff\n]/g, ' ');
  let page, y;
  function newPage() {
    page = pdf.addPage([595.28, 841.89]);

    const home='https://juswrk.github.io/electrix/';
    function link(url,x,y,w,h){
      const annotation=pdf.context.obj({Type:'Annot',Subtype:'Link',Rect:[x,y,x+w,y+h],Border:[0,0,0],A:{Type:'Action',S:'URI',URI:PDFLib.PDFString.of(url)}});
      page.node.addAnnot(pdf.context.register(annotation));
    }
    if(logo) page.drawImage(logo,{x:40,y:761,width:180,height:180*logo.height/logo.width});
    else page.drawText('JusWrk',{x:44,y:790,size:17,font:bold,color:teal});
    link(home,40,761,180,60);
    page.drawText('Electrical services, made simple.',{x:242,y:804,size:13,font:bold,color:ink});
    function action(label,url,x,y,size=10,color=teal){
      page.drawText(label,{x,y,size,font:bold,color});
      link(url,x,y-3,bold.widthOfTextAtSize(label,size),size+6);
    }
    action('07799 123 067','tel:+447799123067',242,782,13);
    action('WhatsApp','https://wa.me/447799123067',350,782);
    action('Arrange a call-out','https://wa.me/447799123067?text=I%20would%20like%20to%20arrange%20a%20call-out',428,782,11,rgb(.72,.1,.14));
    action('Services',home,242,761);
    action('Project gallery','https://juswrk.github.io/devalec/gallery.html',310,761);
    action('YouTube','https://juswrk.github.io/tuuunz/',404,761);
    action('Facebook','https://www.facebook.com/Electricians.EllesmerePort.Electrics/',475,761);
    page.drawLine({start:{x:44,y:746},end:{x:551,y:746},thickness:1,color:teal});
    y=720;
  }
  function paragraph(text, {size=11,font=regular,gap=9,color=ink}={}) {
    const maxWidth=507;
    for(const segment of clean(text).split('\n')) {
      let line='';
      for(const word of segment.split(/\s+/).filter(Boolean)) {
        const next=line?`${line} ${word}`:word;
        if(line && font.widthOfTextAtSize(next,size)>maxWidth){draw(line);line='';}
        if(font.widthOfTextAtSize(word,size)>maxWidth){
          for(const character of word){if(font.widthOfTextAtSize(line+character,size)>maxWidth){draw(line);line='';}line+=character;}
        } else line=line?`${line} ${word}`:word;
      }
      if(line)draw(line);
    }
    y-=gap;
    function draw(text){if(y<85)newPage();page.drawText(text,{x:44,y,size,font,color});y-=size*1.45;}
  }
  newPage();
  paragraph('PROJECT ESTIMATE',{font:bold,size:17,color:teal,gap:16});
  if(quote.customer)paragraph(`Customer: ${quote.customer}`,{font:bold});
  if(quote.phone)paragraph(`Phone: ${quote.phone}`);
  if(quote.contact)paragraph(`Contact: ${quote.contact}`);
  if(quote.reference&&!quote.blocks.some(block=>(typeof block==='string'?block:block.text).startsWith('Job reference:')))paragraph(`Reference: ${quote.reference}`);
  for(const line of quote.attendance||[])paragraph(line,{size:10,gap:6});
  const socketImages={};
  for(const [id,bytes] of Object.entries(quote.socketImages||{}))socketImages[id]=await pdf.embedJpg(bytes);
  const fireImages={};for(const [key,bytes] of Object.entries(quote.fireImages||{}))fireImages[key]=await pdf.embedJpg(bytes);
  const cableImages={};for(const [key,bytes] of Object.entries(quote.cableImages||{}))cableImages[key]=await pdf.embedJpg(bytes);
  for(const block of quote.blocks){
    const text=typeof block==='string'?block:block.text;
    paragraph(text,{font:text.startsWith('Estimated total')?bold:regular,size:text.startsWith('Estimated total')?15:11,gap:13});
    for(const group of block.pictures||[]){paragraph(`${group.qty} x ${group.name}`,{size:9,gap:3});const image=fireImages[group.key];if(image&&['kit','mounting-montage'].includes(group.key)){if(y<265)newPage();page.drawImage(image,{x:44,y:y-160,width:160,height:160});y-=174;}else if(image){const count=Math.min(group.qty,40);for(let start=0;start<count;start+=10){if(y<135)newPage();for(let n=start;n<Math.min(start+10,count);n++)page.drawImage(image,{x:44+(n-start)*46,y:y-40+(40-image.height*Math.min(40/image.width,40/image.height))/2,width:image.width*Math.min(40/image.width,40/image.height),height:image.height*Math.min(40/image.width,40/image.height)});y-=48;}if(group.qty>40)paragraph(`+ ${group.qty-40} more`,{size:9});}}
    const cablePicture=cableImages[block.item?.cableId];if(cablePicture){if(y<170)newPage();const scale=Math.min(100/cablePicture.width,70/cablePicture.height);page.drawImage(cablePicture,{x:44,y:y-70,width:cablePicture.width*scale,height:cablePicture.height*scale});y-=80;}
    const picture=socketImages[block.socketId];
    if(picture){
      const count=Math.min(block.qty,40);
      for(let start=0;start<count;start+=12){if(y<120)newPage();for(let n=start;n<Math.min(start+12,count);n++)page.drawImage(picture,{x:44+(n-start)*40,y:y-34,width:34,height:34});y-=42;}
      if(block.qty>40)paragraph(`+ ${block.qty-40} more sockets`,{size:9});
    }
  }
  paragraph(quote.scope,{size:10,gap:12});
  const pages=pdf.getPages();
  pages.forEach((p,i)=>{
    p.drawLine({start:{x:44,y:62},end:{x:551,y:62},thickness:0.5,color:teal});
    p.drawRectangle({x:44,y:31,width:20,height:20,color:teal});
    p.drawText('W',{x:48,y:36,size:12,font:bold,color:rgb(1,1,1)});
    p.drawText('Powered by WebNest Studios',{x:72,y:43,size:9,font:regular,color:ink});
    p.drawText('juswrk.github.io/WebNestStudios/',{x:72,y:30,size:8,font:regular,color:ink});
    p.drawText(`${i+1} / ${pages.length}`,{x:520,y:36,size:9,font:regular,color:ink});
  });
  return pdf.save();
}
