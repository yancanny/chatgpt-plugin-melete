// Render public observations only. Exclude the overview, private domain, sources
// and experiment because each of them can contain private context.
function pages(cards,lang){
 if(!Array.isArray(cards)||!cards.length)return []
 const canvas=document.createElement('canvas')
 canvas.width=1080
 const ctx=canvas.getContext('2d')
 const leaves=[[]]
 const segmenter=typeof Intl!=='undefined'&&Intl.Segmenter?new Intl.Segmenter(lang||'en',{granularity:'grapheme'}):null
 const MAX_W=900
 const MAX_Y=3940
 const TOP_Y=195
 const FONT_LABEL='bold 25px system-ui, -apple-system, "PingFang SC", "Hiragino Sans", "Apple SD Gothic Neo", sans-serif'
 const FONT_TITLE='bold 44px Georgia, "Songti SC", "Hiragino Mincho ProN", "AppleMyungjo", serif'
 const FONT_EVENT='500 33px system-ui, -apple-system, "PingFang SC", "Hiragino Sans", "Apple SD Gothic Neo", "Apple Color Emoji", sans-serif'
 const FONT_BODY='33px system-ui, -apple-system, "PingFang SC", "Hiragino Sans", "Apple SD Gothic Neo", "Apple Color Emoji", sans-serif'
 let y=TOP_Y
 function graphemes(s){
  return segmenter?[...segmenter.segment(s)].map(x=>x.segment):Array.from(s)
 }
 function ensureNewPage(){
  if(leaves.at(-1).length){leaves.push([]);y=TOP_Y}
 }
 function paragraph(text,font,size,step,color){
  ctx.font=font
  function emit(lineText){
   if(y+size>MAX_Y){ensureNewPage()}
   leaves.at(-1).push({text:lineText,y,font,size,color})
   y+=step
  }
  const rawLines=String(text||'').replace(/\r\n?/g,'\n').split('\n')
  for(const para of rawLines){
   if(!para.trim()){
    if(y>TOP_Y)y+=Math.round(step*0.45)
    continue
   }
   const tokens=para.match(/\s+|\S+/g)||[para]
   let line=''
   for(const tok of tokens){
    const candidate=line?line+tok:tok.replace(/^\s+/,'')
    if(!candidate)continue
    if(ctx.measureText(candidate).width<=MAX_W){
     line=candidate
     continue
    }
    if(line.trim()){emit(line.trimEnd());line=''}
    const cleanTok=tok.replace(/^\s+/,'')
    if(!cleanTok)continue
    if(ctx.measureText(cleanTok).width<=MAX_W){
     line=cleanTok
     continue
    }
    for(const seg of graphemes(cleanTok)){
     if(line&&ctx.measureText(line+seg).width>MAX_W){emit(line);line=''}
     line+=seg
    }
   }
   if(line.trim())emit(line.trimEnd())
  }
 }
 function splitBody(c){
  const paras=String(c.body||'').replace(/\r\n?/g,'\n').split(/\n[ \t]*\n/).map(s=>s.trim()).filter(Boolean)
  const ev=String(c.eventTitle||'').trim()
  if(ev&&paras.length){
   if(paras[0]===ev)return {ev,rest:paras.slice(1).join('\n\n')}
   if(paras[0].startsWith(ev)){
    const tail=paras[0].slice(ev.length).trim()
    const next=tail?[tail,...paras.slice(1)]:paras.slice(1)
    return {ev,rest:next.join('\n\n')}
   }
  }
  return {ev,rest:paras.join('\n\n')}
 }
 for(let ci=0;ci<cards.length;ci++){
  const c=cards[ci]
  if(y>3500)ensureNewPage()
  if(leaves.at(-1).length){
   leaves.at(-1).push({rule:true,y:y-12})
   y+=20
  }
  paragraph(c.label||c.domain,FONT_LABEL,25,48,'#94512a')
  paragraph(c.title,FONT_TITLE,44,66,'#1a3047')
  const {ev,rest}=splitBody(c)
  if(ev){
   y+=4
   paragraph(ev,FONT_EVENT,33,52,'#3f4f5c')
   if(rest)y+=14
  }
  if(rest)paragraph(rest,FONT_BODY,33,54,'#2d3741')
  y+=36
 }
 const nonEmpty=leaves.filter(l=>l.some(it=>!it.rule))
 return nonEmpty.map((lines,i)=>{
  const last=lines.at(-1)
  const bottom=last.rule?last.y+80:last.y+last.size+96
  canvas.height=Math.min(4096,Math.max(360,bottom))
  ctx.fillStyle='#faf6ef';ctx.fillRect(0,0,1080,canvas.height)
  ctx.fillStyle='#325b7e'
  ctx.textBaseline='alphabetic'
  ctx.textAlign='left'
  ctx.font='bold 48px Georgia, serif';ctx.fillText('Melete',88,95)
  ctx.textAlign='right'
  ctx.font='26px system-ui, -apple-system, sans-serif';ctx.fillText((i+1)+' / '+nonEmpty.length,992,95)
  ctx.textAlign='left'
  ctx.fillRect(88,126,904,2)
  ctx.textBaseline='top'
  for(const l of lines){
   if(l.rule){ctx.fillStyle='#dcd2c2';ctx.fillRect(88,l.y,904,1);continue}
   ctx.fillStyle=l.color;ctx.font=l.font;ctx.fillText(l.text,88,l.y,904)
  }
  return canvas.toDataURL('image/png').split(',')[1]
 })
}
