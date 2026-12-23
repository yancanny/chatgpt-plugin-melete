import {test,after} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,writeFileSync,rmSync,readdirSync,statSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {spawnSync} from 'node:child_process'
import {Script} from 'node:vm'

const home=mkdtempSync(join(tmpdir(),'melete-test-'))
after(()=>rmSync(home,{recursive:true,force:true}))
const dir=join(home,'.melete','chatgpt','reviews')
const exportDir=join(home,'.melete','chatgpt','exports')
const manifestVersion=JSON.parse(readFileSync('plugins/melete/.codex-plugin/plugin.json','utf8')).version
const uri=`ui://melete/review-${manifestVersion}.html`
const card={domain:'A',title:'Premature agreement',eventTitle:'The draft was approved before checking.',body:'The agent did not compare totals.',source:'Turn 2, paraphrase: looks good.'}
const report={title:'Invoice draft',summary:'One missing check',cards:[card],experiment:'Compare the next total with the source.'}
const call=(name,args={})=>['tools/call',{name,arguments:args}]
function rpc(...messages){
 const input=messages.map(([method,params],id)=>JSON.stringify({jsonrpc:'2.0',id,method,params})).join('\n')+'\n'
 const r=spawnSync(process.execPath,['server.mjs'],{cwd:resolve('plugins/melete'),input,encoding:'utf8',env:{...process.env,HOME:home,USERPROFILE:home},maxBuffer:2e6})
 assert.equal(r.status,0,r.stderr)
 return r.stdout.trim().split('\n').map(line=>JSON.parse(line).result)
}
function fakePngHeader(width,height){
 const buf=Buffer.alloc(32)
 Buffer.from('89504e470d0a1a0a','hex').copy(buf,0)
 buf.writeUInt32BE(width,16)
 buf.writeUInt32BE(height,20)
 return buf.toString('base64')
}
test('discovery, two entrypoints and executable local page',()=>{
 const [init,{tools},open,res]=rpc(['initialize',{protocolVersion:'2025-11-25'}],['tools/list'],call('open_melete'),['resources/read',{uri}])
 assert.equal(init.serverInfo.version,manifestVersion)
 assert.equal(open.structuredContent.version,init.serverInfo.version)
 assert.equal(tools[0].title,'Melete Review')
 assert.deepEqual(tools[0]._meta.ui.entrypoints.map(x=>x.type),['global','thread'])
 assert.equal(tools[0]._meta.ui.resourceUri,uri)
 assert.deepEqual(tools[2]._meta.ui.visibility,['app'])
 const html=res.contents[0].text
 assert.match(html,/ui\/initialize/)
 assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]+href="https?:/)
 assert.doesNotMatch(html,/Yan Canny/i)
 const scripts=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)]
 assert.equal(scripts.length,2)
 for(const [,s] of scripts)new Script(s)
})
test('nine complete method sets',()=>{
 const methods=JSON.parse(readFileSync('plugins/melete/methods.json'))
 assert.ok(methods.length>=28)
 for(const lang of 'zh en de fr es pt ru ko ja'.split(' '))for(const m of methods)assert.ok(m.text[lang]?.title&&m.text[lang]?.what&&m.text[lang]?.try)
})
test('validated reports persist, long cards reload, no history in tool text, scoped delete requires confirmation',()=>{
 for(const update of [{domain:'X'},{title:card.eventTitle},{source:' '},{body:card.eventTitle},{source:'x'.repeat(501)}]){
  assert.equal(rpc(call('save_review',{...report,cards:[{...card,...update}]}))[0].isError,true)
 }
 const longCard={
  domain:'H',
  title:'Sustained specification detail',
  eventTitle:'E'.repeat(320),
  body:'B'.repeat(1950)+' TAIL_MARKER',
  source:'Turn 9: redacted excerpt'
 }
 const [saved1,saved2]=rpc(call('save_review',report),call('save_review',{...report,cards:[longCard]}))
 assert.ok(saved1.structuredContent.id)
 assert.ok(saved2.structuredContent.id)
 writeFileSync(join(dir,'keep.json'),'{}')
 const [bad,list]=rpc(call('review_clear',{confirmed:false,ids:[saved1.structuredContent.id]}),call('review_list'))
 assert.equal(bad.isError,true)
 assert.ok(!JSON.stringify(list.content).includes(report.title))
 assert.equal(list._meta.reports.length,2)
 const reloadedLong=list._meta.reports.find(r=>r.id===saved2.structuredContent.id)
 assert.ok(reloadedLong,'long card report must reload after save')
 assert.ok(reloadedLong.cards[0].body.endsWith('TAIL_MARKER'))
 const reloadedFirst=list._meta.reports.find(r=>r.id===saved1.structuredContent.id)
 assert.equal(reloadedFirst.cards[0].body,card.eventTitle+'\n\n'+card.body)
 const ids=list._meta.reports.map(r=>r.id)
 const [late,unsafe,cleared,after]=rpc(call('save_review',report),call('review_clear',{confirmed:true}),call('review_clear',{confirmed:true,ids}),call('review_list'))
 assert.ok(unsafe.isError)
 assert.ok(!cleared.isError)
 assert.deepEqual(after._meta.reports.map(r=>r.id),[late.structuredContent.id])
 rpc(call('review_clear',{confirmed:true,ids:[late.structuredContent.id]}))
 assert.deepEqual(readdirSync(dir),['keep.json'])
})
test('export html/png boundary, escaping, sentinels, and validation',()=>{
 const labels={H:'You -> AI',A:'AI -> You',S:'You & world'}
 const sentinelReport={
  title:'SUMMARY_TITLE_PRIVATE',
  summary:'SUMMARY_BODY_PRIVATE',
  experiment:'EXPERIMENT_PRIVATE',
  cards:[
   {domain:'H',title:'H_JUDGMENT <script>alert(1)</script>',eventTitle:'H_EVENT_ONCE',body:'H_BODY_END & "quotes"',source:'H_SOURCE_PRIVATE'},
   {domain:'A',title:'A_JUDGMENT',eventTitle:'A_EVENT_ONCE',body:'A_BODY_END',source:'A_SOURCE_PRIVATE'},
   {domain:'S',title:'S_JUDGMENT',eventTitle:'S_EVENT_ONCE',body:'S_BODY_END',source:'S_SOURCE_PRIVATE'},
   {domain:'I',title:'I_JUDGMENT_PRIVATE',eventTitle:'I_EVENT_PRIVATE',body:'I_BODY_PRIVATE',source:'I_SOURCE_PRIVATE'}
  ]
 }
 const onlyIReport={
  title:'Only private',summary:'Private sum',experiment:'Private exp',
  cards:[{domain:'I',title:'Self note',eventTitle:'Reflected quietly.',body:'Private reflection.',source:'Turn 1'}]
 }
 const [r1,r2]=rpc(call('save_review',sentinelReport),call('save_review',onlyIReport))
 const id=r1.structuredContent.id
 const onlyIId=r2.structuredContent.id

 const [htmlRes]=rpc(call('review_export',{id,format:'html',lang:'en',labels,images:[],includeSelf:false}))
 assert.ok(!htmlRes.isError)
 const [htmlFile]=htmlRes.structuredContent.files
 const htmlText=readFileSync(join(exportDir,htmlFile),'utf8')
 assert.equal(statSync(join(exportDir,htmlFile)).mode&0o777,0o600)
 for(const keep of ['H_JUDGMENT','H_EVENT_ONCE','H_BODY_END','A_JUDGMENT','A_EVENT_ONCE','A_BODY_END','S_JUDGMENT','S_EVENT_ONCE','S_BODY_END']){
  assert.ok(htmlText.includes(keep),'missing '+keep)
 }
 assert.equal(htmlText.split('H_EVENT_ONCE').length-1,1,'eventTitle must appear exactly once')
 for(const leak of ['I_JUDGMENT_PRIVATE','I_EVENT_PRIVATE','I_BODY_PRIVATE','I_SOURCE_PRIVATE','H_SOURCE_PRIVATE','A_SOURCE_PRIVATE','S_SOURCE_PRIVATE','SUMMARY_TITLE_PRIVATE','SUMMARY_BODY_PRIVATE','EXPERIMENT_PRIVATE','<script>']){
  assert.ok(!htmlText.includes(leak),'unexpected leak: '+leak)
 }
 assert.ok(htmlText.includes('&lt;script&gt;alert(1)&lt;/script&gt;'))
 assert.match(htmlText,/default-src 'none'/)
 const urls=htmlText.match(/https?:\/\/[^"'\s<>]+/g)||[]
 assert.deepEqual(urls,['https://github.com/yancanny/melete-skill'])

 // Validation rejections (explicit public mode on I-only report must reject)
 const [badOnlyI,badLang,badImgOnHtml,badPngEmpty,badPngWidth,badPngHeight,badPngZero]=rpc(
  call('review_export',{id:onlyIId,format:'html',lang:'en',labels,images:[],includeSelf:false}),
  call('review_export',{id,format:'html',lang:'xx',labels,images:[]}),
  call('review_export',{id,format:'html',lang:'en',labels,images:[fakePngHeader(1080,600)]}),
  call('review_export',{id,format:'png',lang:'en',labels,images:[]}),
  call('review_export',{id,format:'png',lang:'en',labels,images:[fakePngHeader(900,600)]}),
  call('review_export',{id,format:'png',lang:'en',labels,images:[fakePngHeader(1080,4097)]}),
  call('review_export',{id,format:'png',lang:'en',labels,images:[fakePngHeader(1080,0)]})
 )
 for(const res of [badOnlyI,badLang,badImgOnHtml,badPngEmpty,badPngWidth,badPngHeight,badPngZero]){
  assert.equal(res.isError,true)
 }

 // Valid PNG export
 const [pngRes]=rpc(call('review_export',{id,format:'png',lang:'en',labels,images:[fakePngHeader(1080,800),fakePngHeader(1080,640)]}))
 assert.ok(!pngRes.isError)
 assert.equal(pngRes.structuredContent.files.length,2)
 assert.match(pngRes.structuredContent.files[0],/^Melete-.*-01\.png$/)
 assert.match(pngRes.structuredContent.files[1],/^Melete-.*-02\.png$/)
})

test('freeReview persistence, unknown layout fallback, card-only resilience, cover/timezone/re-export stability, and 9-lang HTML footer',()=>{
 const labels={H:'你用 AI',A:'AI 对你',S:'社会'}
 const rich={
  ...report,
  rangeKind:'year',
  year:2025,
  timezone:'America/Los_Angeles',
  freeReview:{
   title:'这一段的纹理',
   subtitle:'基于本次选定对话的自由复盘',
   blocks:[
    {type:'prose',text:'你在这段对话里先摆出事实，再决定要不要改动。'},
    {type:'future-experimental-layout',caption:'未知版式里的正文也会安全回退，不会丢失。'},
    {type:'callout',label:'留意到的瞬间',text:'核对完数字之前没有急着同意。'}
   ],
   profileCard:{heading:'几点印象',items:[{label:'习惯',text:'先核对再拍板。'}]}
  }
 }
 const cardOnly={
  ...report,
  freeReview:{profileCard:{items:[{label:'品味',text:'只有卡片不算交付'}]}}
 }
 const [savedRich,savedCardOnly]=rpc(call('save_review',rich),call('save_review',cardOnly))
 assert.ok(!savedRich.isError)
 assert.ok(!savedCardOnly.isError)
 const [list]=rpc(call('review_list'))
 const recRich=list._meta.reports.find(r=>r.id===savedRich.structuredContent.id)
 const recCardOnly=list._meta.reports.find(r=>r.id===savedCardOnly.structuredContent.id)
 assert.ok(recRich.freeReview)
 assert.equal(recRich.freeReview.blocks[1].type,'prose')
 assert.match(recRich.freeReview.blocks[1].text,/未知版式里的正文也会安全回退/)
 assert.equal(recCardOnly.freeReview,undefined,'card-only freeReview must be dropped without blocking standard report')

 // Simulate an old stored report with fixed coverDate & createdYearLocal -> re-export preserves original date & year
 const oldId='11111111-2222-4333-8444-555555555555'
 writeFileSync(join(dir,'melete-'+oldId+'.json'),JSON.stringify({
  id:oldId,
  date:'2025-11-12T08:00:00.000Z',
  timezone:'Asia/Shanghai',
  createdDateLocal:'2025-11-12',
  createdYearLocal:2025,
  coverDate:'2025.11.12',
  rangeKind:'days',
  days:30,
  title:'Old report',
  summary:'Old summary',
  cards:[{...card,body:card.eventTitle+'\n\n'+card.body}],
  experiment:'Old exp'
 }))

 const [oldHtmlRes]=rpc(call('review_export',{id:oldId,format:'html',lang:'zh',labels,images:[]}))
 assert.ok(!oldHtmlRes.isError)
 const oldHtml=readFileSync(join(exportDir,oldHtmlRes.structuredContent.files[0]),'utf8')
 assert.match(oldHtml,/我和 AI 的这 30 天/)
 assert.match(oldHtml,/2025\.11\.12/)
 assert.match(oldHtml,/复盘我的2025/)

 // Export rich report across all 9 languages: Free Review precedes standard cards, single melete-skill link
 for(const lang of ['zh','en','ja','ko','es','fr','de','ru','pt']){
  const [res]=rpc(call('review_export',{id:recRich.id,format:'html',lang,labels,images:[]}))
  assert.ok(!res.isError,'export failed for '+lang)
  const text=readFileSync(join(exportDir,res.structuredContent.files[0]),'utf8')
  const freeIdx=text.indexOf('id="domain-F"')
  const cardIdx=text.indexOf('<article>')
  assert.ok(freeIdx>0&&cardIdx>freeIdx,lang+': Free Review must precede standard cards')
  const urls=text.match(/https?:\/\/[^"'\s<>]+/g)||[]
  assert.deepEqual(urls,['https://github.com/yancanny/melete-skill'],lang+': exactly one melete-skill link')
  assert.ok(text.includes('2025'),lang+': annual review footer must use review year 2025')
 }
})

test('export.js canvas pagination: Free Review starts at page 1 (<=9 pages), standard cards follow, single footer on last page',()=>{
 const code=readFileSync('plugins/melete/export.js','utf8')
 const drawnPages=[]
 const ctxStub={
  font:'',
  fillStyle:'',
  strokeStyle:'',
  lineWidth:1,
  textBaseline:'top',
  textAlign:'left',
  measureText(s){return {width:String(s||'').length*18}},
  fillRect(){},
  strokeRect(){},
  save(){},
  restore(){},
  setLineDash(){},
  beginPath(){},
  moveTo(){},
  lineTo(){},
  stroke(){},
  fillText(text,x,y){currentTexts.push({text,x,y})}
 }
 let currentTexts=[]
 const documentStub={
  createElement(tag){
   assert.equal(tag,'canvas')
   return {
    width:1080,
    height:0,
    getContext(){return ctxStub},
    toDataURL(){
     drawnPages.push({height:this.height,texts:[...currentTexts]})
     currentTexts=[]
     return 'data:image/png;base64,'+fakePngHeader(1080,this.height)
    }
   }
  }
 }
 const sandbox={window:{},document:documentStub,Intl}
 sandbox.globalThis=sandbox
 new Script(code).runInNewContext(sandbox)

 const longBlocks=Array.from({length:16},(_,i)=>({
  type:i===1?'unsupported-custom-card':'prose',
  text:`第 ${i+1} 段自由复盘正文，用于验证分页在四页上限内自然收束，不会截断字词或缩小字体。`.repeat(3)
 }))
 const freeObj=sandbox.window.meleteFree.normalizeFreeReview({
  title:'长文自由复盘',
  blocks:longBlocks,
  profileCard:{heading:'印象',items:[{label:'习惯',text:'先看真实产物再结论。'}]}
 })
 const freePages=sandbox.window.meleteFree.paginateFreeReview(freeObj,{maxPages:9,pageBudget:740})
 assert.ok(freePages.length>=1&&freePages.length<=9,'free pages must respect 9-page cap')

 const cards=[{domain:'H',label:'你用 AI',title:'H_PUBLIC_CARD',eventTitle:'H_EVENT',body:'H_EVENT\n\nH_PUBLIC_BODY'}]
 const out=sandbox.window.pages(cards,'zh',{
  freeReview:freeObj,
  report:{date:'2026-12-20T08:00:00Z',rangeKind:'year',year:2026,timezone:'Asia/Shanghai',coverDate:'2026.12.20',createdYearLocal:2026}
 })
 assert.equal(out.length,freePages.length+1,'free pages followed by standard card page')
 assert.ok(drawnPages[0].texts.some(t=>t.text.includes('我和 AI 的 2026')),'page 1 must show localized cover headline')
 assert.ok(drawnPages[0].texts.some(t=>t.text.includes('2026.12.20')),'page 1 must show fixed cover date')
 assert.ok(drawnPages[0].texts.some(t=>t.text.includes('自由复盘')),'page 1 starts with Free Review')
 assert.ok(!drawnPages[0].texts.some(t=>t.text.includes('H_PUBLIC_CARD')),'standard cards must come after Free Review')
 assert.ok(drawnPages.at(-1).texts.some(t=>t.text.includes('H_PUBLIC_CARD')),'standard card appears after Free Review')
 const footerPages=drawnPages.filter(p=>p.texts.some(t=>t.text.includes('melete-skill')))
 assert.equal(footerPages.length,1,'promo footer must appear on exactly one page')
 assert.equal(footerPages[0],drawnPages.at(-1),'promo footer must appear on the very last page only')
})

test('regression: save_review stays resilient when optional freeReview is null, invalid type, heading-only, card-only, or oversized',()=>{
 const badCases=[
  null,
  'not-an-object',
  12345,
  ['array'],
  {blocks:[{type:'heading',text:'只有标题没有正文内容用于验证不能冒充正文'}]},
  {blocks:[{type:'profileCard',items:[{label:'a',text:'卡片不能冒充正文'}]}]},
  {blocks:[{type:'prose',text:'X'.repeat(45000)}]},
 ]
 const saves=badCases.map(fr=>call('save_review',{...report,freeReview:fr}))
 const results=rpc(...saves)
 for(const [i,res] of results.entries()){
  assert.equal(res.isError,undefined,`case ${i} must still save regular report`)
  assert.ok(res.structuredContent?.id,`case ${i} must return saved id`)
 }
 const [list]=rpc(call('review_list'))
 for(const res of results){
  const rec=list._meta.reports.find(r=>r.id===res.structuredContent.id)
  assert.ok(rec,'regular report must persist')
  assert.equal(rec.freeReview,undefined,'invalid optional freeReview must be omitted with no blank free page')
 }
})

test('audit regression: ChatGPT HTML defaults to includeSelf=true (authorized I, no raw source), public mode derives public free section without shared-context freeReview',()=>{
 const labels={H:'You -> AI',A:'AI -> You',S:'You & world',I:'Self'}
 const mixed={
  title:'MIXED_SUMMARY_PRIVATE',
  summary:'MIXED_SUMMARY_BODY',
  experiment:'MIXED_EXPERIMENT_PRIVATE',
  cards:[
   {domain:'H',title:'H_PUBLIC_JUDGMENT',eventTitle:'H_PUBLIC_EVENT',body:'H_PUBLIC_ANALYSIS',source:'H_RAW_SOURCE_PRIVATE'},
   {domain:'I',title:'I_PRIVATE_JUDGMENT',eventTitle:'I_PRIVATE_EVENT',body:'I_PRIVATE_ANALYSIS',source:'I_RAW_SOURCE_PRIVATE'},
  ],
  freeReview:{
   title:'共享上下文自由复盘',
   blocks:[{type:'prose',text:'SHARED_CONTEXT_PRIVATE_FREE_SENTINEL 含私密信息，不可进入公开模式。'}],
  },
 }
 const [saved]=rpc(call('save_review',mixed))
 const id=saved.structuredContent.id

 // 1. Default HTML (includeSelf omitted -> true): includes authorized I + freeReview, still excludes raw source/summary/experiment
 const [defRes]=rpc(call('review_export',{id,format:'html',lang:'en',labels,images:[]}))
 assert.equal(defRes.structuredContent.includeSelf,true)
 const defHtml=readFileSync(join(exportDir,defRes.structuredContent.files[0]),'utf8')
 assert.ok(defHtml.includes('I_PRIVATE_JUDGMENT'))
 assert.ok(defHtml.includes('SHARED_CONTEXT_PRIVATE_FREE_SENTINEL'))
 for(const leak of ['H_RAW_SOURCE_PRIVATE','I_RAW_SOURCE_PRIVATE','MIXED_SUMMARY_PRIVATE','MIXED_EXPERIMENT_PRIVATE']){
  assert.ok(!defHtml.includes(leak),'default HTML must never leak '+leak)
 }

 // 2. Public HTML (includeSelf=false): excludes I and shared-context freeReview, keeps derived public free section
 const [pubRes]=rpc(call('review_export',{id,format:'html',lang:'en',labels,images:[],includeSelf:false}))
 assert.equal(pubRes.structuredContent.includeSelf,false)
 const pubHtml=readFileSync(join(exportDir,pubRes.structuredContent.files[0]),'utf8')
 assert.ok(pubHtml.includes('id="domain-F"'),'public HTML must include eligible public free section')
 assert.ok(pubHtml.includes('H_PUBLIC_JUDGMENT'))
 for(const leak of ['I_PRIVATE_JUDGMENT','SHARED_CONTEXT_PRIVATE_FREE_SENTINEL','H_RAW_SOURCE_PRIVATE','I_RAW_SOURCE_PRIVATE']){
  assert.ok(!pubHtml.includes(leak),'public HTML must exclude '+leak)
 }

 const {freeReview: omitted, ...withoutFree}=mixed
 const [savedWithoutFree]=rpc(call('save_review',withoutFree))
 const [pubWithoutFree]=rpc(call('review_export',{
  id:savedWithoutFree.structuredContent.id,format:'html',lang:'en',labels,images:[],includeSelf:false
 }))
 const plainHtml=readFileSync(join(exportDir,pubWithoutFree.structuredContent.files[0]),'utf8')
 assert.ok(plainHtml.includes('H_PUBLIC_JUDGMENT'))
 assert.ok(!plainHtml.includes('id="domain-F"'),'an omitted Free reflection stays omitted in public mode')
})

test('mneme pro: optional memory, aiLetter, and portraitTraits obey includeSelf privacy gating and health cue notice',()=>{
 const labels={H:'You -> AI',A:'AI -> You',S:'You & world',I:'Self'}
 const mneme={
  title:'MNEME_REPORT',
  summary:'MNEME_SUMMARY',
  experiment:'MNEME_EXP',
  cards:[
   {domain:'H',title:'H_KEEP',eventTitle:'H_EVENT',body:'H_BODY',source:'H_SRC'},
   {domain:'I',title:'I_SECRET',eventTitle:'I_EVENT',body:'I_BODY',source:'I_SRC'},
  ],
  memory:{
   headline:'MEM_HEADLINE',
   threads:[{id:'t1',title:'MEM_THREAD_PUBLIC',span:'Jan–Dec',summary:'MEM_THREAD_SUM'}],
   scraps:[
    {id:'s-mood',kind:'mood',title:'MOOD_PRIVATE_SCRAP',note:'Felt tired late at night.'},
    {id:'local-sc-1',kind:'spark',title:'SELF_PRIVATE_SCRAP',note:'Only for self-view.'},
   ],
  },
  memoryEdits:{
   notes:{t1:'PERSONAL_NOTE_PRIVATE'},
  },
  aiLetter:{
   title:'LETTER_TITLE',
   salutation:'Partner,',
   scope:'full',
   blocks:[{kind:'p',text:'LETTER_FULL_PRIVATE_BODY'}],
   signoff:'AI',
  },
  portraitTraits:[
   {slot:'aura',badge:'Signal',title:'PLACARD_TITLE',blurb:'Mentions recurring insomnia late at night.',evidence:[{quote:'insomnia quote'}]},
  ],
 }
 const [saved]=rpc(call('save_review',mneme))
 const id=saved.structuredContent.id
 const [fullRes]=rpc(call('review_export',{id,format:'html',lang:'en',labels,images:[]}))
 const fullHtml=readFileSync(join(exportDir,fullRes.structuredContent.files[0]),'utf8')
 assert.ok(fullHtml.includes('id="domain-M"'))
 assert.ok(fullHtml.includes('MEM_THREAD_PUBLIC'))
 assert.ok(fullHtml.includes('MOOD_PRIVATE_SCRAP'))
 assert.ok(fullHtml.includes('SELF_PRIVATE_SCRAP'))
 assert.ok(fullHtml.includes('PERSONAL_NOTE_PRIVATE'))
 assert.ok(fullHtml.includes('id="domain-L"'))
 assert.ok(fullHtml.includes('LETTER_FULL_PRIVATE_BODY'))
 assert.ok(fullHtml.includes('id="domain-I-placards"'))
 assert.ok(fullHtml.includes('PLACARD_TITLE'))
 assert.ok(fullHtml.includes('not a medical diagnosis'))

 const [pubRes]=rpc(call('review_export',{id,format:'html',lang:'en',labels,images:[],includeSelf:false}))
 const pubHtml=readFileSync(join(exportDir,pubRes.structuredContent.files[0]),'utf8')
 assert.ok(pubHtml.includes('MEM_HEADLINE'))
 for(const leak of ['MOOD_PRIVATE_SCRAP','SELF_PRIVATE_SCRAP','PERSONAL_NOTE_PRIVATE','LETTER_FULL_PRIVATE_BODY','PLACARD_TITLE','I_SECRET']){
  assert.ok(!pubHtml.includes(leak),'public HTML must exclude '+leak)
 }
})
