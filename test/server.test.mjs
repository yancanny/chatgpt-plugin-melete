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
const uri='ui://melete/review-0.1.0.html'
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
 assert.equal(init.serverInfo.version,'0.1.0')
 assert.equal(open.structuredContent.version,init.serverInfo.version)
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

 const [htmlRes]=rpc(call('review_export',{id,format:'html',lang:'en',labels,images:[]}))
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
 assert.doesNotMatch(htmlText,/https?:\/\//)

 // Validation rejections
 const [badOnlyI,badLang,badImgOnHtml,badPngEmpty,badPngWidth,badPngHeight,badPngZero]=rpc(
  call('review_export',{id:onlyIId,format:'html',lang:'en',labels,images:[]}),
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
