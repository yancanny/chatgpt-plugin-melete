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
import {filterMemoryForExport} from './memory-space.js'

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
   const freeHtml=free?'<section id="domain-F" class="free-section">'+renderFreeReviewSectionHtml(free,lang,{showVerifiedSources:opts?.showVerifiedSources!==false})+'</section>':''
   const mem=filterMemoryForExport(r,{includeSelf})
   const memHtml=mem?'<section id="domain-M" class="free-section"><h2>'+esc(lang==='zh'?'01 记忆空间':'01 Memory Space')+'</h2>'+(mem.headline?'<p><strong>'+esc(mem.headline)+'</strong></p>':'')+(mem.threads||[]).map(th=>'<article><strong>'+esc(th.title)+'</strong>'+(th.span?' <span style="opacity:.7">'+esc(th.span)+'</span>':'')+(th.summary?'<p>'+esc(th.summary)+'</p>':'')+(th.userNote?'<p><small>'+esc(th.userNote)+'</small></p>':'')+'</article>').join('')+(mem.drawers||[]).map(dr=>'<article><strong>'+esc(dr.title)+'</strong>'+(dr.summary?'<p>'+esc(dr.summary)+'</p>':'')+(dr.userNote?'<p><small>'+esc(dr.userNote)+'</small></p>':'')+'</article>').join('')+(mem.scraps||[]).map(sc=>'<article><strong>'+esc(sc.title)+'</strong>'+(sc.note?'<p>'+esc(sc.note)+'</p>':'')+(sc.userNote?'<p><small>'+esc(sc.userNote)+'</small></p>':'')+'</article>').join('')+(mem.openEnds||[]).map(oe=>'<article><strong>'+esc(oe.title)+'</strong>'+(oe.note?'<p>'+esc(oe.note)+'</p>':'')+(oe.userNote?'<p><small>'+esc(oe.userNote)+'</small></p>':'')+'</article>').join('')+'</section>':''
   const letterObj=r.aiLetter&&typeof r.aiLetter==='object'&&(includeSelf||r.aiLetter.scope==='public')?r.aiLetter:null
   const letterHtml=letterObj?'<section id="domain-L" class="free-section"><h2>'+esc(letterObj.title||(lang==='zh'?'03 AI 的信':'03 Letter from AI'))+'</h2>'+(letterObj.salutation?'<p>'+esc(letterObj.salutation)+'</p>':'')+(Array.isArray(letterObj.blocks)?letterObj.blocks.map(b=>b?.kind==='h'?'<h3>'+esc(b.text||'')+'</h3>':b?.text?'<p>'+esc(b.text)+'</p>':'').join(''):'')+(letterObj.signoff?'<p style="text-align:right"><strong>— '+esc(letterObj.signoff)+'</strong></p>':'')+'</section>':''
   const placardsHtml=includeSelf&&Array.isArray(r.portraitTraits)&&r.portraitTraits.length?'<section id="domain-I-placards" class="free-section"><h2>'+esc(lang==='zh'?'04 自画像 · 展签':'04 Self-portrait · Placards')+'</h2>'+r.portraitTraits.slice(0,8).map(p=>'<article><strong>'+esc([p.slot,p.badge].filter(Boolean).join(' · '))+'</strong><h3>'+esc(p.title||'')+'</h3>'+(p.blurb?'<p>'+esc(p.blurb)+'</p>':'')+(p.hasHealthCue?'<p><small>'+esc(lang==='zh'?'AI 判断并不准确，请以医生诊断为准。':'AI observations are not a medical diagnosis; consult a clinician.')+'</small></p>':'')+'</article>').join('')+'</section>':''
   const items=cards.map(c=>{
    const {ev,rest}=splitCardBody(c)
    const evHtml=ev?'<p class="ev">'+esc(ev)+'</p>':''
    const bodyHtml=rest.map(p=>'<p>'+esc(p)+'</p>').join('')
    return '<article><strong>'+esc(labels[c.domain]||c.domain)+'</strong><h2>'+esc(c.title)+'</h2>'+evHtml+bodyHtml+'</article>'
   }).join('')
   const subtitle=cover.subtitleDate?'<p class="cover-date">'+esc(cover.subtitleDate)+'</p>':''
   const footer='<footer class="promo">'+promoFooterHtml(lang,cover.footerYear)+'</footer>'
   outputs.push([base+'.html',`<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>${esc(cover.title)} · Melete</title><style>:root{--bg:#faf6ef;--card:#fffdf7;--ink:#222e38;--sub:#4a5a68;--hd:#274963;--ac:#94512a;--ep-spot:#a1412a;--ln:#d6ccbc;--evbg:rgba(50,91,126,.06)}@media(prefers-color-scheme:dark){:root{--bg:#151412;--card:#1e1c19;--ink:#ece7de;--sub:#bfb8aa;--hd:#9dbde0;--ac:#e2a27c;--ep-spot:#ff9d72;--ln:rgba(255,255,255,.14);--evbg:rgba(157,189,224,.09)}}body{background:var(--bg);color:var(--ink);margin:4vh auto;max-width:760px;padding:0 5vw 6vh;font:16.5px/1.78 system-ui,-apple-system,sans-serif;overflow-wrap:anywhere}header.cover{margin-bottom:1.5rem}header.cover .brand{font-size:.82rem;letter-spacing:.14em;text-transform:uppercase;color:var(--ac);font-weight:600;margin:0 0 .3rem}h1{font-family:Georgia,serif;color:var(--hd);margin:0 0 .35rem;font-size:1.95rem;line-height:1.25}p.cover-date{margin:0;color:var(--sub);font-size:.9rem;font-variant-numeric:tabular-nums}h2{font-family:Georgia,serif;color:var(--hd);line-height:1.35;margin:.35rem 0 .7rem;font-size:1.32rem}strong{color:var(--ac);font-size:.86rem;letter-spacing:.04em}p{white-space:pre-wrap;margin:.65rem 0}p.ev{color:var(--sub);background:var(--evbg);border-inline-start:3px solid var(--hd);padding:.5rem .8rem;border-radius:4px;margin:.6rem 0 .9rem}article{border-top:1px solid var(--ln);padding:1.45em 0;break-inside:avoid}.free-section{border-top:1px solid var(--ln);padding:1.4em 0}.fr-title{font-family:Georgia,serif;color:var(--hd);font-size:1.4rem;margin:0 0 .45rem}.fr-sub{color:var(--sub);font-size:.95rem;margin:0 0 1rem}.fr-h{font-family:Georgia,serif;color:var(--hd);font-size:1.15rem;margin:1.15rem 0 .45rem}.fr-p{margin:.7rem 0}.fr-quote{margin:1rem 0;padding:.7rem 1rem;border-inline-start:3px solid var(--ac);background:var(--evbg);border-radius:0 8px 8px 0}.fr-quote p{margin:0;font-style:italic}.fr-quote cite{display:block;margin-top:.35rem;font-size:.86rem;color:var(--sub);font-style:normal}.fr-callout{margin:1rem 0;padding:.85rem 1rem;border:1px solid var(--ln);border-radius:10px;background:var(--card)}.fr-callout-k,.fr-pair-k{font-size:.8rem;color:var(--ac);font-weight:600;margin-bottom:.25rem}.fr-list,.fr-tl{margin:.85rem 0}.fr-list-k{font-weight:600;color:var(--hd);margin-bottom:.35rem}.fr-list ul{margin:.25rem 0 0;padding-inline-start:1.25rem}.fr-list li{margin:.3rem 0}.fr-pair{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:1rem 0}@media(max-width:560px){.fr-pair{grid-template-columns:1fr}}.fr-pair-col{padding:.75rem .9rem;border:1px solid var(--ln);border-radius:10px;background:var(--card)}.fr-tl ol{list-style:none;margin:.3rem 0 0;padding:0;border-inline-start:2px solid var(--ln);padding-inline-start:1rem}.fr-tl li{margin:.55rem 0}.fr-tl-w{display:inline-block;font-size:.82rem;color:var(--ac);font-weight:600;margin-inline-end:.5rem}.fr-div{border:0;border-top:1px dashed var(--ln);margin:1.25rem 0}.fr-profile{margin:1.35rem 0 .4rem;padding:1rem 1.15rem;border:1px solid var(--ln);border-radius:12px;background:var(--card)}.fr-profile-k{font-family:Georgia,serif;font-size:1.08rem;color:var(--hd);font-weight:600;margin:0 0 .6rem}.fr-profile-grid{display:grid;gap:.55rem}.fr-profile-item{display:flex;flex-wrap:wrap;gap:.35rem .6rem;font-size:.95rem}.fr-profile-item b{color:var(--ac);font-weight:600}.fr-attr{margin-top:.9rem;font-size:.82rem;color:var(--sub)}.kp-wrap{display:flex;flex-direction:column;gap:16px}.kp-taste,.kp-card{padding:18px 20px;border-radius:16px;border:1px solid var(--ln);background:var(--card);display:flex;flex-direction:column;gap:8px}.kp-taste{border-color:color-mix(in srgb,var(--ac) 45%,var(--ln))}.kp-taste-h,.kp-h{margin:0;font-size:1.12rem;color:var(--hd);font-family:Georgia,serif}.kp-kicker{font-size:.76rem;font-weight:700;letter-spacing:.07em;color:var(--ac)}.kp-p{margin:0;font-size:.94rem;line-height:1.65;color:var(--ink)}.kp-p-sm{margin:4px 0 0;font-size:.84rem;color:var(--sub)}.kp-quote{margin:4px 0;font-family:Georgia,serif;font-size:1.18rem;line-height:1.48;color:var(--ink)}.kp-stamp{border-style:dashed;border-width:1.5px}.kp-date{align-self:flex-start;padding:2px 8px;border-radius:6px;font-size:.78rem;background:var(--evbg);color:var(--sub)}.kp-taste-grid,.kp-mm-list,.kp-spec-grid,.kp-cols2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.kp-taste-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.kp-taste-cell,.kp-mm-item,.kp-spec-item,.kp-col{padding:10px 12px;border-radius:10px;border:1px solid var(--ln);background:var(--evbg);font-size:.86rem}.kp-taste-cell b,.kp-mm-item b,.kp-spec-item b,.kp-col-h{display:block;font-size:.78rem;color:var(--ac);margin-bottom:3px}.kp-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px}.kp-grid>.kp-card{grid-column:span 6}.kp-grid>.kp-card[data-card-type="mindmap"],.kp-grid>.kp-card[data-card-type="spectrum"],.kp-grid>.kp-card[data-card-type="customDiagram"]{grid-column:span 12}.kp-layout-masonry{display:block;columns:2;column-gap:12px}.kp-layout-masonry>.kp-card{break-inside:avoid;margin-bottom:12px}.kp-mm-svg,.kp-custom-svg svg{display:block;width:100%;height:auto}.kp-mm-line{fill:none;stroke:var(--ac);stroke-width:2}.kp-mm-node rect{fill:var(--card);stroke:var(--ac);stroke-width:1.2}.kp-mm-node text,.kp-mm-hub text{fill:var(--ink);font-size:12px}.kp-mm-bg{fill:var(--card);stroke:none}.kp-mm-hub circle:last-of-type{fill:var(--evbg);stroke:var(--ac);stroke-width:1.5}.kp-meter-t{display:flex;justify-content:space-between;font-size:.8rem;margin-bottom:3px}.kp-meter-bar{height:6px;border-radius:99px;background:var(--ln);overflow:hidden;margin-bottom:6px}.kp-meter-bar i{display:block;height:100%;background:var(--ac)}.kp-frames{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center}.kp-mini-cap{font-size:.78rem;color:var(--sub);text-align:center;margin-bottom:4px}.kp-mini-page{position:relative;height:86px;border-radius:9px;border:1px solid var(--ln);background:var(--card);padding:10px;display:flex;flex-direction:column;justify-content:center;gap:5px}.kp-mini-l{height:5px;border-radius:3px;background:var(--ln)}.kp-mini-l.w50{width:46%}.kp-mini-l.w65{width:64%}.kp-mini-l.w75{width:76%}.kp-mini-qr{position:absolute;top:8px;right:8px;width:20px;height:20px;border:1.5px solid var(--ac);border-radius:4px}.kp-mini-link{margin-top:auto;font-size:.76rem;color:var(--ac)}.kp-flip-pair{display:flex;flex-direction:column;gap:6px}.kp-flip-a,.kp-flip-b{padding:9px 11px;border-radius:9px;border:1px solid var(--ln);background:var(--evbg);font-size:.88rem}.kp-flip-arrow{text-align:center;color:var(--sub);font-size:.8rem}.kp-spec-ends{display:flex;justify-content:space-between;font-size:.78rem;color:var(--sub)}.kp-spec-bar{position:relative;height:6px;border-radius:99px;margin:12px 8px 24px;background:var(--ac)}.kp-spec-dot{position:absolute;top:50%;transform:translate(-50%,-50%);width:12px;height:12px;border-radius:99px;background:var(--hd)}.kp-spec-dot em{position:absolute;top:15px;left:50%;transform:translateX(-50%);white-space:nowrap;font-style:normal;font-size:.74rem;color:var(--ink)}.kp-dm-grid{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:5px}.kp-dm{display:block;aspect-ratio:1;border-radius:3px;background:var(--ln)}.kp-dm.is-hot{background:var(--ac)}.kp-split-bar{display:flex;height:28px;border-radius:8px;overflow:hidden;border:1px solid var(--ln)}.kp-split-bar span{display:flex;align-items:center;justify-content:center;font-size:.8rem;font-weight:600;background:var(--evbg);color:var(--ink)}.kp-chips{display:flex;flex-wrap:wrap;gap:5px}.kp-chips span{padding:2px 8px;border-radius:99px;border:1px solid var(--ln);font-size:.78rem}.kp-pills{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px}.kp-pills li{padding:7px 10px;border-radius:8px;background:var(--evbg);font-size:.88rem}.kp-tl{margin:0;padding:0 0 0 12px;border-inline-start:2px solid var(--ac);list-style:none;display:flex;flex-direction:column;gap:7px;font-size:.86rem}.kp-tl b{color:var(--hd);margin-inline-end:5px}.kp-portrait{position:relative;margin:16px 0;padding:24px 26px;border-radius:14px;background:#fcf9f2;color:#2a241e;border:1px solid rgba(112,57,25,.20);box-shadow:1px 1px 2px rgba(114,92,68,.12),4px 5px #f5efe3,6px 8px 14px rgba(93,71,39,.09)}.kp-portrait-top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px}.kp-portrait-kicker{font-size:11.5px;font-weight:700;letter-spacing:.1em;color:var(--ep-spot);display:flex;align-items:center;flex-wrap:wrap;gap:8px}.kp-portrait-tag{padding:2px 8px;border-radius:999px;border:1px solid color-mix(in srgb,var(--ep-spot) 38%,transparent);background:color-mix(in srgb,var(--ep-spot) 9%,transparent);font-weight:600}.kp-portrait-inspired{font-size:11px;color:#786450}.kp-portrait-body{display:grid;grid-template-columns:1fr;gap:18px;align-items:start}.kp-portrait-body.has-svg{grid-template-columns:minmax(140px,196px) minmax(0,1fr)}.kp-portrait-svg{margin:0;padding:12px;border-radius:10px;border:1px dashed rgba(112,57,25,.26);background:rgba(255,252,243,.85);color:#2a241e;display:flex;align-items:center;justify-content:center;aspect-ratio:1/1}.kp-portrait-svg svg{display:block;width:100%;height:auto;max-height:172px}.kp-portrait-h{margin:0 0 10px;font-family:Georgia,serif;font-size:21px;line-height:1.35;color:#2a241e}.kp-portrait-text{font-family:Georgia,serif;font-size:15.5px;line-height:1.9;color:#2a241e}.kp-portrait-text p{margin:0 0 10px}.kp-portrait-ev{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.kp-portrait-ev span{font-size:12px;color:#6c5c4c;background:rgba(161,65,42,.06);border-left:2px solid var(--ep-spot);padding:2px 8px;border-radius:0 4px 4px 0}.kp-portrait-sign{margin-top:14px;text-align:right;font-family:Georgia,serif;font-size:14.5px;font-weight:600;color:var(--ep-spot)}.kp-portrait-msg{margin-top:16px;padding:13px 15px;border-radius:10px;border:1px dashed color-mix(in srgb,var(--ep-spot) 40%,transparent);background:rgba(246,240,229,.72)}.kp-portrait-msg-k{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px;margin-bottom:6px;font-size:11.5px;color:#786450}.kp-portrait-msg-k b{color:var(--ep-spot)}.kp-portrait-msg p{margin:0;font-family:Georgia,serif;font-size:14.5px;line-height:1.75;color:#2a241e;white-space:pre-line}.kp-colophon{text-align:left;margin-top:16px;padding-top:13px;border-top:1px dashed rgba(112,57,25,.24);font-size:12px;color:#6c5c4c}.kp-colo-head{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px;font-weight:650;color:#4a3d31}.kp-colo-head small{font-weight:400;color:#786450}.kp-colo-grid{margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:6px 14px}.kp-colo-grid dt{font-size:10.5px;color:#827262}.kp-colo-grid dd{margin:0;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11.8px;color:#2a241e;overflow-wrap:anywhere}.kp-colo-part{margin-top:10px;padding-top:8px;border-top:1px solid rgba(112,57,25,.12);display:flex;flex-wrap:wrap;align-items:center;gap:6px}.kp-colo-tags{display:flex;flex-wrap:wrap;gap:5px}.kp-colo-tags em{font-style:normal;font-size:11px;padding:1px 8px;border-radius:999px;border:1px solid rgba(112,57,25,.2);background:rgba(255,252,243,.9);color:#3a2f26}.kp-memo{position:relative;max-width:720px;margin:18px auto 6px;padding:22px 24px 20px 26px;border-radius:6px 14px 14px 6px;background:#fdf6e7;color:#33261d;border:1px solid rgba(146,101,44,.22);border-left:3.5px solid var(--ep-spot);box-shadow:0 8px 22px rgba(70,48,20,.08)}.kp-memo-clip{position:absolute;top:-11px;right:20px;width:18px;height:34px;color:#8c6a4a;opacity:.75;pointer-events:none}.kp-memo-kicker{font-size:11px;font-weight:700;letter-spacing:.1em;color:var(--ep-spot);margin-bottom:6px}.kp-memo-h{margin:0 0 8px;font-family:Georgia,serif;font-size:17.5px;color:#2a2018}.kp-memo-text{font-family:Georgia,serif;font-size:15.5px;line-height:1.88;color:#33261d}.kp-memo-text p{margin:0 0 8px}.kp-memo-moment{margin-top:12px;padding:10px 12px;border-radius:6px;background:rgba(161,65,42,.06);border-top:1px dashed rgba(146,101,44,.28)}.kp-memo-mk{display:block;font-size:11px;color:var(--ep-spot);font-weight:600;margin-bottom:3px}.kp-memo-moment blockquote{margin:0;font-family:Georgia,serif;font-size:14px;line-height:1.6;color:#2a2018}.kp-memo-moment small{display:block;margin-top:3px;font-size:11px;color:#786450}.kp-memo-sign{margin-top:12px;text-align:right;font-family:Georgia,serif;font-size:14px;color:#786450}@media(prefers-color-scheme:dark){.kp-portrait{background:#191d24;color:#efeae0;border-color:rgba(242,237,220,.16);box-shadow:1px 1px 2px rgba(0,0,0,.35),4px 5px #13171d,6px 10px 24px rgba(0,0,0,.3)}.kp-portrait-inspired,.kp-colophon,.kp-colo-head small,.kp-colo-grid dt,.kp-colo-part>span,.kp-portrait-msg-k{color:#aeb5be}.kp-portrait-svg{background:rgba(15,19,26,.65);border-color:rgba(242,237,220,.22);color:#efeae0}.kp-portrait-h,.kp-portrait-text,.kp-portrait-msg p,.kp-colo-grid dd{color:#efeae0}.kp-portrait-ev span{color:#d3c8b8;background:rgba(255,157,114,.1)}.kp-portrait-msg{background:rgba(255,255,255,.04);border-color:rgba(255,157,114,.35)}.kp-colophon{border-top-color:rgba(242,237,220,.18)}.kp-colo-head{color:#dce0e6}.kp-colo-part{border-top-color:rgba(242,237,220,.1)}.kp-colo-tags em{background:rgba(255,255,255,.06);border-color:rgba(242,237,220,.18);color:#e6e1d7}.kp-memo{background:#211f1b;color:#f1ebe0;border-color:rgba(242,237,220,.16);border-left-color:var(--ep-spot);box-shadow:0 10px 26px rgba(0,0,0,.32)}.kp-memo-clip{color:#c9b498}.kp-memo-h,.kp-memo-text,.kp-memo-moment blockquote{color:#f1ebe0}.kp-memo-moment{background:rgba(255,157,114,.08);border-top-color:rgba(242,237,220,.16)}.kp-memo-moment small,.kp-memo-sign{color:#b7afa2}}@media(max-width:600px){.kp-taste-grid,.kp-cols2,.kp-mm-list,.kp-spec-grid,.kp-frames,.kp-portrait-body.has-svg{grid-template-columns:1fr}.kp-portrait-svg{max-width:210px;width:100%;margin:0 auto}.kp-grid>.kp-card{grid-column:span 12}.kp-layout-masonry{columns:1}}footer.promo{margin-top:2rem;padding-top:1.1rem;border-top:1px dashed var(--ln);font-size:.86rem;color:var(--sub);line-height:1.65}footer.promo a{color:var(--ac);text-decoration:underline;text-underline-offset:2px}</style><main><header class="cover"><p class="brand">Melete</p><h1>${esc(cover.title)}</h1>${subtitle}</header>${memHtml}${letterHtml}${placardsHtml}${freeHtml}${items}${footer}</main></html>`])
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
