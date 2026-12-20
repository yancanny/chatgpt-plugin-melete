import {writeFileSync, mkdirSync, lstatSync} from 'node:fs'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {
  buildCoverMeta,
  freeReviewLabels,
  normalizeFreeReview,
  promoFooterHtml,
  renderFreeReviewSectionHtml,
} from './free-review.mjs'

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

function buildPublicFreeReviewFromCards(publicCards,lang){
 if(!Array.isArray(publicCards)||!publicCards.length)return null
 const fl=freeReviewLabels(lang)
 const blocks=publicCards.slice(0,8).map((c,i)=>{
  const {ev,rest}=splitCardBody(c)
  const summary=rest[0]||ev||''
  const text=[c.title,summary].filter(Boolean).join('：')
  return text?{type:'prose',priority:i<3?1:2,text}:null
 }).filter(Boolean)
 if(!blocks.length)return null
 return normalizeFreeReview({title:fl.tab,blocks})
}

export function exportReport(dir,r,format,lang,labels,images,opts={}){
 if(!r||!Array.isArray(r.cards))throw Error()
 const includeSelf=format==='html'?(opts?.includeSelf!==false):false
 const publicCards=r.cards.filter(c=>c.domain!=='I')
 const cards=includeSelf?r.cards:publicCards
 // Single-version Prisma Pro policy (Option A): keep public-quotes / public-isolated freeReview
 // (strictly excluding I domain) and note transparently that short public quotes may appear.
 const fullFree=normalizeFreeReview(r.freeReview)
 const publicFree=normalizeFreeReview(r.publicFreeReview)
 const free=includeSelf
  ?(fullFree||publicFree)
  :(publicFree||((r.freeReviewSource==='public-quotes'||r.freeReviewSource==='public-isolated')?fullFree:(fullFree?buildPublicFreeReviewFromCards(publicCards,lang):null)))
 if((!cards.length&&!free)||!/^(zh|en|ko|ja|es|fr|de|pt|ru)$/.test(lang))throw Error()
 const cover=buildCoverMeta({
  date:r.date,
  range:r.range,
  rangeKind:r.rangeKind,
  year:r.year,
  month:r.month,
  days:r.days,
  meta:{
   createdAt:r.date,
   timezone:r.timezone,
   createdDateLocal:r.createdDateLocal,
   createdYearLocal:r.createdYearLocal,
   coverDate:r.coverDate,
   rangeKind:r.rangeKind,
   year:r.year,
   month:r.month,
   days:r.days,
   range:r.range,
  }
 },lang)
 const base='Melete-'+randomUUID()
 const outputs=[]
 if(format==='html'){
   if(Array.isArray(images)&&images.length)throw Error()
   const freeHtml=free?'<section id="domain-F" class="free-section">'+renderFreeReviewSectionHtml(free,lang)+'</section>':''
   const items=cards.map(c=>{
    const {ev,rest}=splitCardBody(c)
    const evHtml=ev?'<p class="ev">'+esc(ev)+'</p>':''
    const bodyHtml=rest.map(p=>'<p>'+esc(p)+'</p>').join('')
    return '<article><strong>'+esc(labels[c.domain]||c.domain)+'</strong><h2>'+esc(c.title)+'</h2>'+evHtml+bodyHtml+'</article>'
   }).join('')
   const subtitle=cover.subtitleDate?'<p class="cover-date">'+esc(cover.subtitleDate)+'</p>':''
   const footer='<footer class="promo">'+promoFooterHtml(lang,cover.footerYear)+'</footer>'
   outputs.push([base+'.html',`<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>${esc(cover.title)} · Melete</title><style>:root{--bg:#faf6ef;--card:#fffdf7;--ink:#222e38;--sub:#4a5a68;--hd:#274963;--ac:#94512a;--ln:#d6ccbc;--evbg:rgba(50,91,126,.06)}@media(prefers-color-scheme:dark){:root{--bg:#151412;--card:#1e1c19;--ink:#ece7de;--sub:#bfb8aa;--hd:#9dbde0;--ac:#e2a27c;--ln:rgba(255,255,255,.14);--evbg:rgba(157,189,224,.09)}}body{background:var(--bg);color:var(--ink);margin:4vh auto;max-width:760px;padding:0 5vw 6vh;font:16.5px/1.78 system-ui,-apple-system,sans-serif;overflow-wrap:anywhere}header.cover{margin-bottom:1.5rem}header.cover .brand{font-size:.82rem;letter-spacing:.14em;text-transform:uppercase;color:var(--ac);font-weight:600;margin:0 0 .3rem}h1{font-family:Georgia,serif;color:var(--hd);margin:0 0 .35rem;font-size:1.95rem;line-height:1.25}p.cover-date{margin:0;color:var(--sub);font-size:.9rem;font-variant-numeric:tabular-nums}h2{font-family:Georgia,serif;color:var(--hd);line-height:1.35;margin:.35rem 0 .7rem;font-size:1.32rem}strong{color:var(--ac);font-size:.86rem;letter-spacing:.04em}p{white-space:pre-wrap;margin:.65rem 0}p.ev{color:var(--sub);background:var(--evbg);border-inline-start:3px solid var(--hd);padding:.5rem .8rem;border-radius:4px;margin:.6rem 0 .9rem}article{border-top:1px solid var(--ln);padding:1.45em 0;break-inside:avoid}.free-section{border-top:1px solid var(--ln);padding:1.4em 0}.fr-title{font-family:Georgia,serif;color:var(--hd);font-size:1.4rem;margin:0 0 .45rem}.fr-sub{color:var(--sub);font-size:.95rem;margin:0 0 1rem}.fr-h{font-family:Georgia,serif;color:var(--hd);font-size:1.15rem;margin:1.15rem 0 .45rem}.fr-p{margin:.7rem 0}.fr-quote{margin:1rem 0;padding:.7rem 1rem;border-inline-start:3px solid var(--ac);background:var(--evbg);border-radius:0 8px 8px 0}.fr-quote p{margin:0;font-style:italic}.fr-quote cite{display:block;margin-top:.35rem;font-size:.86rem;color:var(--sub);font-style:normal}.fr-callout{margin:1rem 0;padding:.85rem 1rem;border:1px solid var(--ln);border-radius:10px;background:var(--card)}.fr-callout-k,.fr-pair-k{font-size:.8rem;color:var(--ac);font-weight:600;margin-bottom:.25rem}.fr-list,.fr-tl{margin:.85rem 0}.fr-list-k{font-weight:600;color:var(--hd);margin-bottom:.35rem}.fr-list ul{margin:.25rem 0 0;padding-inline-start:1.25rem}.fr-list li{margin:.3rem 0}.fr-pair{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:1rem 0}@media(max-width:560px){.fr-pair{grid-template-columns:1fr}}.fr-pair-col{padding:.75rem .9rem;border:1px solid var(--ln);border-radius:10px;background:var(--card)}.fr-tl ol{list-style:none;margin:.3rem 0 0;padding:0;border-inline-start:2px solid var(--ln);padding-inline-start:1rem}.fr-tl li{margin:.55rem 0}.fr-tl-w{display:inline-block;font-size:.82rem;color:var(--ac);font-weight:600;margin-inline-end:.5rem}.fr-div{border:0;border-top:1px dashed var(--ln);margin:1.25rem 0}.fr-profile{margin:1.35rem 0 .4rem;padding:1rem 1.15rem;border:1px solid var(--ln);border-radius:12px;background:var(--card)}.fr-profile-k{font-family:Georgia,serif;font-size:1.08rem;color:var(--hd);font-weight:600;margin:0 0 .6rem}.fr-profile-grid{display:grid;gap:.55rem}.fr-profile-item{display:flex;flex-wrap:wrap;gap:.35rem .6rem;font-size:.95rem}.fr-profile-item b{color:var(--ac);font-weight:600}.fr-attr{margin-top:.9rem;font-size:.82rem;color:var(--sub)}.kp-wrap{display:flex;flex-direction:column;gap:16px}.kp-taste,.kp-card{padding:18px 20px;border-radius:16px;border:1px solid var(--ln);background:var(--card);display:flex;flex-direction:column;gap:8px}.kp-taste{border-color:color-mix(in srgb,var(--ac) 45%,var(--ln))}.kp-taste-h,.kp-h{margin:0;font-size:1.12rem;color:var(--hd);font-family:Georgia,serif}.kp-kicker{font-size:.76rem;font-weight:700;letter-spacing:.07em;color:var(--ac)}.kp-p{margin:0;font-size:.94rem;line-height:1.65;color:var(--ink)}.kp-p-sm{margin:4px 0 0;font-size:.84rem;color:var(--sub)}.kp-quote{margin:4px 0;font-family:Georgia,serif;font-size:1.18rem;line-height:1.48;color:var(--ink)}.kp-stamp{border-style:dashed;border-width:1.5px}.kp-date{align-self:flex-start;padding:2px 8px;border-radius:6px;font-size:.78rem;background:var(--evbg);color:var(--sub)}.kp-taste-grid,.kp-mm-list,.kp-spec-grid,.kp-cols2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.kp-taste-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.kp-taste-cell,.kp-mm-item,.kp-spec-item,.kp-col{padding:10px 12px;border-radius:10px;border:1px solid var(--ln);background:var(--evbg);font-size:.86rem}.kp-taste-cell b,.kp-mm-item b,.kp-spec-item b,.kp-col-h{display:block;font-size:.78rem;color:var(--ac);margin-bottom:3px}.kp-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px}.kp-grid>.kp-card{grid-column:span 6}.kp-grid>.kp-card[data-card-type="mindmap"],.kp-grid>.kp-card[data-card-type="spectrum"],.kp-grid>.kp-card[data-card-type="customDiagram"]{grid-column:span 12}.kp-layout-masonry{display:block;columns:2;column-gap:12px}.kp-layout-masonry>.kp-card{break-inside:avoid;margin-bottom:12px}.kp-mm-svg,.kp-custom-svg svg{display:block;width:100%;height:auto}.kp-mm-line{fill:none;stroke:var(--ac);stroke-width:2}.kp-mm-node rect{fill:var(--card);stroke:var(--ac);stroke-width:1.2}.kp-mm-node text,.kp-mm-hub text{fill:var(--ink);font-size:12px}.kp-mm-bg{fill:var(--card);stroke:none}.kp-mm-hub circle:last-of-type{fill:var(--evbg);stroke:var(--ac);stroke-width:1.5}.kp-meter-t{display:flex;justify-content:space-between;font-size:.8rem;margin-bottom:3px}.kp-meter-bar{height:6px;border-radius:99px;background:var(--ln);overflow:hidden;margin-bottom:6px}.kp-meter-bar i{display:block;height:100%;background:var(--ac)}.kp-frames{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center}.kp-mini-cap{font-size:.78rem;color:var(--sub);text-align:center;margin-bottom:4px}.kp-mini-page{position:relative;height:86px;border-radius:9px;border:1px solid var(--ln);background:var(--card);padding:10px;display:flex;flex-direction:column;justify-content:center;gap:5px}.kp-mini-l{height:5px;border-radius:3px;background:var(--ln)}.kp-mini-l.w50{width:46%}.kp-mini-l.w65{width:64%}.kp-mini-l.w75{width:76%}.kp-mini-qr{position:absolute;top:8px;right:8px;width:20px;height:20px;border:1.5px solid var(--ac);border-radius:4px}.kp-mini-link{margin-top:auto;font-size:.76rem;color:var(--ac)}.kp-flip-pair{display:flex;flex-direction:column;gap:6px}.kp-flip-a,.kp-flip-b{padding:9px 11px;border-radius:9px;border:1px solid var(--ln);background:var(--evbg);font-size:.88rem}.kp-flip-arrow{text-align:center;color:var(--sub);font-size:.8rem}.kp-spec-ends{display:flex;justify-content:space-between;font-size:.78rem;color:var(--sub)}.kp-spec-bar{position:relative;height:6px;border-radius:99px;margin:12px 8px 24px;background:var(--ac)}.kp-spec-dot{position:absolute;top:50%;transform:translate(-50%,-50%);width:12px;height:12px;border-radius:99px;background:var(--hd)}.kp-spec-dot em{position:absolute;top:15px;left:50%;transform:translateX(-50%);white-space:nowrap;font-style:normal;font-size:.74rem;color:var(--ink)}.kp-dm-grid{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:5px}.kp-dm{display:block;aspect-ratio:1;border-radius:3px;background:var(--ln)}.kp-dm.is-hot{background:var(--ac)}.kp-split-bar{display:flex;height:28px;border-radius:8px;overflow:hidden;border:1px solid var(--ln)}.kp-split-bar span{display:flex;align-items:center;justify-content:center;font-size:.8rem;font-weight:600;background:var(--evbg);color:var(--ink)}.kp-chips{display:flex;flex-wrap:wrap;gap:5px}.kp-chips span{padding:2px 8px;border-radius:99px;border:1px solid var(--ln);font-size:.78rem}.kp-pills{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px}.kp-pills li{padding:7px 10px;border-radius:8px;background:var(--evbg);font-size:.88rem}.kp-tl{margin:0;padding:0 0 0 12px;border-inline-start:2px solid var(--ac);list-style:none;display:flex;flex-direction:column;gap:7px;font-size:.86rem}.kp-tl b{color:var(--hd);margin-inline-end:5px}@media(max-width:600px){.kp-taste-grid,.kp-cols2,.kp-mm-list,.kp-spec-grid,.kp-frames{grid-template-columns:1fr}.kp-grid>.kp-card{grid-column:span 12}.kp-layout-masonry{columns:1}}footer.promo{margin-top:2rem;padding-top:1.1rem;border-top:1px dashed var(--ln);font-size:.86rem;color:var(--sub);line-height:1.65}footer.promo a{color:var(--ac);text-decoration:underline;text-underline-offset:2px}</style><main><header class="cover"><p class="brand">Melete</p><h1>${esc(cover.title)}</h1>${subtitle}</header>${freeHtml}${items}${footer}</main></html>`])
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
