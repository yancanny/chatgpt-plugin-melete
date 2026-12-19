import {writeFileSync, mkdirSync, lstatSync} from 'node:fs'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
function splitCardBody(c){
 const paras=String(c.body||'').replace(/\r\n?/g,'\n').split(/\n[ \t]*\n/).map(s=>s.trim()).filter(Boolean)
 const ev=String(c.eventTitle||'').trim()
 if(ev&&paras.length){
  if(paras[0]===ev)return {ev,rest:paras.slice(1)}
  if(paras[0].startsWith(ev)){
   const tail=paras[0].slice(ev.length).trim()
   return {ev,rest:tail?[tail,...paras.slice(1)]:paras.slice(1)}
  }
 }
 return {ev,rest:paras}
}
export function exportReport(dir,r,format,lang,labels,images){
 if(!r||!Array.isArray(r.cards))throw Error()
 const cards=r.cards.filter(c=>c.domain!=='I')
 if(!cards.length||!/^(zh|en|ko|ja|es|fr|de|pt|ru)$/.test(lang))throw Error()
 const base='Melete-'+randomUUID()
 const outputs=[]
 if(format==='html'){
   if(Array.isArray(images)&&images.length)throw Error()
   const items=cards.map(c=>{
    const {ev,rest}=splitCardBody(c)
    const evHtml=ev?'<p class="ev">'+esc(ev)+'</p>':''
    const bodyHtml=rest.map(p=>'<p>'+esc(p)+'</p>').join('')
    return '<article><strong>'+esc(labels[c.domain]||c.domain)+'</strong><h2>'+esc(c.title)+'</h2>'+evHtml+bodyHtml+'</article>'
   }).join('')
   outputs.push([base+'.html',`<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>Melete</title><style>:root{--bg:#faf6ef;--ink:#222e38;--sub:#4a5a68;--hd:#274963;--ac:#94512a;--ln:#d6ccbc;--evbg:rgba(50,91,126,.06)}@media(prefers-color-scheme:dark){:root{--bg:#151412;--ink:#ece7de;--sub:#bfb8aa;--hd:#9dbde0;--ac:#e2a27c;--ln:rgba(255,255,255,.14);--evbg:rgba(157,189,224,.09)}}body{background:var(--bg);color:var(--ink);margin:4vh auto;max-width:760px;padding:0 5vw 6vh;font:16.5px/1.78 system-ui,-apple-system,sans-serif;overflow-wrap:anywhere}h1{font-family:Georgia,serif;color:var(--hd);margin:0 0 1rem;font-size:1.9rem}h2{font-family:Georgia,serif;color:var(--hd);line-height:1.35;margin:.35rem 0 .7rem;font-size:1.32rem}strong{color:var(--ac);font-size:.86rem;letter-spacing:.04em}p{white-space:pre-wrap;margin:.65rem 0}p.ev{color:var(--sub);background:var(--evbg);border-inline-start:3px solid var(--hd);padding:.5rem .8rem;border-radius:4px;margin:.6rem 0 .9rem}article{border-top:1px solid var(--ln);padding:1.45em 0;break-inside:avoid}</style><main><h1>Melete</h1>${items}</main></html>`])
 }else{
   if(!Array.isArray(images)||!images.length)throw Error()
   for(const [i,data] of images.entries()){
    const png=Buffer.from(data,'base64')
    if(png.length<24||png.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error()
    const w=png.readUInt32BE(16),h=png.readUInt32BE(20)
    if(w!==1080||h<1||h>4096)throw Error()
    outputs.push([base+'-'+String(i+1).padStart(2,'0')+'.png',png])
   }
 }
 mkdirSync(dir,{recursive:true,mode:0o700})
 if(!lstatSync(dir).isDirectory())throw Error()
 for(const [file,data] of outputs)writeFileSync(join(dir,file),data,{mode:0o600,flag:'wx'})
 return outputs.map(([file])=>file)
}
