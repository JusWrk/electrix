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
  const symbols=await pdf.embedPng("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");let page, y;
  function newPage() {
    page = pdf.addPage([595.28, 841.89]);

    const doc=pdf,lib=PDFLib,sheet=page,face=bold,accent=teal,mark=logo;
const site="https://juswrk.github.io/electrix/";
function link(url,x,y,w,h){
const a=doc.context.obj({Type:"Annot",Subtype:"Link",Rect:[x,y,x+w,y+h],Border:[0,0,0],A:{Type:"Action",S:"URI",URI:lib.PDFString.of(url)}});
sheet.node.addAnnot(doc.context.register(a))}
sheet.drawImage(symbols,{x:32,y:790,width:99,height:21});
["https://juswrk.github.io/devalec/gallery.html","https://juswrk.github.io/tuuunz/","https://www.facebook.com/Electricians.EllesmerePort.Electrics/","https://wa.me/447799123067"].forEach((url,i)=>link(url,31+i*26,788,24,25));
sheet.drawText("07799 123 067",{x:38,y:769,size:13,font:face,color:accent});link("tel:+447799123067",32,764,103,20);
if(mark)sheet.drawImage(mark,{x:148,y:763,width:168,height:168*mark.height/mark.width});
else sheet.drawText("JusWrk",{x:155,y:787,size:20,font:face,color:accent});
link(site,148,760,168,62);
sheet.drawText("Electrical services, made simple.",{x:329,y:801,size:11,font:face,color:accent});
sheet.drawText("Services",{x:329,y:773,size:11,font:face,color:accent});link(site,325,768,55,20);
sheet.drawRectangle({x:392,y:765,width:161,height:26,color:lib.rgb(.74,.1,.2)});
sheet.drawText("Arrange a call-out",{x:422,y:774,size:11,font:face,color:lib.rgb(1,1,1)});
link("https://wa.me/447799123067?text=I%20would%20like%20to%20arrange%20a%20call-out",392,765,161,26);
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
