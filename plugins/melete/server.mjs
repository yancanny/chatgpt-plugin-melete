import {exportReport} from './export.mjs'
import {runIndependentReview} from './codex-runner.mjs'
import {buildCoverMeta, formatDateInTimeZone, normalizeFreeReview, yearInTimeZone} from './free-review.mjs'
import {normalizeAiLetter} from './ai-letter.js'
import {normalizeMemorySpace, sanitizeMemoryEdits} from './memory-space.js'
import {normalizePortraitTraits} from './portrait-traits.js'
import {createInterface} from 'node:readline'
import {readFileSync, mkdirSync, readdirSync, lstatSync, writeFileSync, renameSync, unlinkSync} from 'node:fs'
import {join,basename} from 'node:path'
import {homedir} from 'node:os'
import {randomUUID} from 'node:crypto'

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const {name,version} = JSON.parse(read('.codex-plugin/plugin.json'))
const uri = 'ui://melete/review-' + version + '.html'
const resource = {uri,name:'Melete',mimeType:'text/html;profile=mcp-app'}
const entrypoints = [{type:'global'},{type:'thread'}]
const panel = {ui:{resourceUri:uri,entrypoints},'openai/ui':{entrypoints},'openai/outputTemplate':uri}
const folder = join(homedir(),'.melete','chatgpt','reviews')
const string = maxLength => ({type:'string',minLength:1,maxLength})
const integer = (minimum,maximum) => ({type:'integer',minimum,maximum})
const object = (properties,optional={}) => ({
  type:'object',
  properties:{...properties,...optional},
  required:Object.keys(properties),
  additionalProperties:false
})
const freeReviewSchema = {
  description:'Optional Mneme Pro Free Review (single version) written in a candid partner voice from public H/A/S events and curated redacted short quotes (never include private I items, secrets, or identifiers). Contains optional coverKind, layout (editorial/bento/masonry), voice, tasteProfile ({heading, items:[{label,text,evidence}]}), independent selfPortrait ({form, formLabel, inspiredBy, nickname, title, body, svg, evidence, messageForNext:{audience,text}, signoff}), cards (usually 6-9 items, fewer with limited evidence, from mindmap/modeMeter/miniMock/flipCard/spectrum/dotMatrix/splitBar/pills/timeline/stamp/note/customDiagram with priority 1-3 and tone rose/indigo/amber/jade/plum/sky), and optional independent memo ({title, body, moment:{when,quote,source}, sign, tone, priority}). Do not fabricate modelIdentity. Legacy blocks format is also accepted. Omit if the user opted out.',
  anyOf:[{type:'object',additionalProperties:true},{type:'null'}]
}
const rangeMetaOptional = {
  rangeKind:{type:'string',enum:['year','month','days','custom','all']},
  year:integer(2000,2100),
  month:integer(1,12),
  days:integer(1,3660),
  range:string(120),
  timezone:string(80)
}
const storedMetaOptional = {
  ...rangeMetaOptional,
  createdDateLocal:string(20),
  createdYearLocal:integer(2000,2100),
  coverDate:string(80),
  coverKind:string(24),
  freeReviewSource:string(32),
  coverage:{anyOf:[{type:'object',additionalProperties:true},{type:'null'}]},
  freeReview:freeReviewSchema,
  memory:{anyOf:[{type:'object',additionalProperties:true},{type:'null'}]},
  memoryEdits:{anyOf:[{type:'object',additionalProperties:true},{type:'null'}]},
  aiLetter:{anyOf:[{type:'object',additionalProperties:true},{type:'null'}]},
  portraitTraits:{anyOf:[{type:'array',items:{type:'object',additionalProperties:true}},{type:'null'}]}
}
const card = object({domain:{type:'string',enum:['H','A','S','I']},title:string(180),eventTitle:string(350),body:string(2000),source:string(500)})
const storedCard = object({domain:{type:'string',enum:['H','A','S','I']},title:string(180),eventTitle:string(350),body:string(2352),source:string(500)})
const report = object(
  {title:string(180),summary:string(1200),cards:{type:'array',minItems:1,maxItems:16,items:card},experiment:string(600)},
  {...rangeMetaOptional,coverKind:string(24),freeReview:freeReviewSchema,memory:{anyOf:[{type:'object',additionalProperties:true},{type:'null'}]},memoryEdits:{anyOf:[{type:'object',additionalProperties:true},{type:'null'}]},aiLetter:{anyOf:[{type:'object',additionalProperties:true},{type:'null'}]},portraitTraits:{anyOf:[{type:'array',items:{type:'object',additionalProperties:true}},{type:'null'}]}}
)
const storedReport = object(
  {title:string(180),summary:string(1200),cards:{type:'array',minItems:1,maxItems:16,items:storedCard},experiment:string(600)},
  storedMetaOptional
)
const annotations = readOnlyHint => ({readOnlyHint,destructiveHint:false,openWorldHint:false})
const tools = [
 {name:'open_melete',title:'Melete Review',description:'Open the Melete Review page. Local Codex history is read only when you start a review.',inputSchema:object({}),annotations:annotations(true),_meta:panel},
 {name:'save_review',description:'Save one de-identified review locally only on explicit request. Use only user-selected evidence. H = human collaboration, A = AI performance, S = social impact, I = self-observation. Each title is a judgment (or single-focus cover title paired with coverKind). eventTitle describes the event. body explains it. source identifies a turn and a short redacted excerpt. Omit unsupported domains. Include one testable experiment. Unless the user opted out, also include Prisma Max freeReview (tasteProfile + independent selfPortrait + usually 6-9 evidence-backed kaleidoscope cards + optional independent memo in a candid partner voice using public H/A/S events and curated redacted short quotes, strictly without private I items) in the same single call.',inputSchema:report,annotations:annotations(false)},
 {name:'review_list',description:'Show local reports in the Melete Review page.',inputSchema:object({}),annotations:annotations(true),_meta:{ui:{visibility:['app']}}},
 {name:'review_start',description:'Start an independent read-only local Codex review without posting to the current chat thread.',inputSchema:object({},{days:{type:'integer',minimum:1,maximum:3660},since:{type:'number'},until:{type:'number'},rangeLabel:string(120),rangeKind:string(24),year:integer(2000,2100),month:integer(1,12),lang:string(2),intention:{type:'string',maxLength:500},enableFreeReview:{type:'boolean'}}),annotations:annotations(false),_meta:{ui:{visibility:['app']}}},
 {name:'review_status',description:'Poll progress of an active independent Codex review job.',inputSchema:object({jobId:string(64)}),annotations:annotations(true),_meta:{ui:{visibility:['app']}}},
 {name:'review_cancel',description:'Cancel an active independent Codex review job.',inputSchema:object({jobId:string(64)}),annotations:annotations(false),_meta:{ui:{visibility:['app']}}},
 {name:'review_export',description:'Save observations to local files from the app. HTML defaults to includeSelf=true (includes authorized I observations without raw sources); includeSelf=false writes public HTML. PNG files are rendered in the app without I cards, with Free reflection selected using the app’s privacy option.',inputSchema:object({id:string(36),format:{type:'string',enum:['png','html']},lang:string(2),labels:object({H:string(120),A:string(120),S:string(120)},{I:string(120)}),images:{type:'array',minItems:0,maxItems:32,items:string(5000000)}},{includeSelf:{type:'boolean'}}),annotations:annotations(false),_meta:{ui:{visibility:['app']}}},
 {name:'review_clear',description:'Delete local Melete desktop reports only after confirmation in Settings.',inputSchema:object({confirmed:{type:'boolean',enum:[true]},ids:{type:'array',minItems:1,maxItems:100000,items:string(36)}}),annotations:{...annotations(false),destructiveHint:true},_meta:{ui:{visibility:['app']}}}
]

function validate(schema,x){
 if(schema.anyOf) return
 if(schema.enum && !schema.enum.includes(x)) throw Error()
 if(schema.type==='object'){
   if(!x || typeof x!=='object' || Array.isArray(x)) throw Error()
   if(schema.additionalProperties===false){
     const keys=Object.keys(x)
     for(const k of keys){
       if(!Object.hasOwn(schema.properties,k)) throw Error()
     }
     for(const k of (schema.required||[])){
       if(!Object.hasOwn(x,k)) throw Error()
     }
     for(const k of keys) validate(schema.properties[k],x[k])
   }
 } else if(schema.type==='array'){
   if(!Array.isArray(x)||x.length<schema.minItems||x.length>schema.maxItems)throw Error()
   x.forEach(v=>validate(schema.items,v))
 } else if(schema.type==='string' && (typeof x!=='string'||!x.trim()||x.length>schema.maxLength))throw Error()
 else if(schema.type==='integer' && (!Number.isInteger(x)||x<schema.minimum||x>schema.maximum))throw Error()
 else if(schema.type==='number' && (typeof x!=='number'||!Number.isFinite(x)))throw Error()
 else if(schema.type==='boolean' && typeof x!=='boolean')throw Error()
}
function files(){
 mkdirSync(folder,{recursive:true,mode:0o700})
 if(!lstatSync(folder).isDirectory())throw Error()
 return readdirSync(folder).filter(s=>/^melete-[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.json$/.test(s)).map(s=>join(folder,s)).filter(f=>lstatSync(f).isFile())
}
function save(data, {trustedIdentity=false}={}){
 validate(report,data)
 const next={...data,cards:data.cards.map(c=>({...c}))}
 for(const c of next.cards){
   c.eventTitle=c.eventTitle.trim()
   if(c.title.trim()===c.eventTitle||/[\r\n]/.test(c.eventTitle)) throw Error()
   const analysis=c.body.trim()
   const rest=analysis.startsWith(c.eventTitle)?analysis.slice(c.eventTitle.length).trim():analysis
   if(!rest)throw Error()
   c.body=c.eventTitle+'\n\n'+rest
 }
 if(Object.hasOwn(next,'freeReview')){
   let normalized=null
   try{
     const rawSize=JSON.stringify(next.freeReview??null).length
     if(rawSize<=40000) normalized=normalizeFreeReview(next.freeReview)
   }catch{
     normalized=null
   }
   if(normalized){
     if(normalized.mode==='kaleidoscope' && !normalized.layout){
       normalized.layout='editorial'
     }
     if(!trustedIdentity && normalized.selfPortrait?.modelIdentity){
       const mid=normalized.selfPortrait.modelIdentity
       if(mid.basis==='response' || mid.basis==='host-selected'){
         mid.basis='platform-only'
         if(!mid.host) mid.host='ChatGPT / Codex'
       }
     }
     next.freeReview=normalized
   }
   else delete next.freeReview
 }
 if(Object.hasOwn(next,'memory')){
   try{
     const rawSize=JSON.stringify(next.memory??null).length
     const norm=rawSize<=40000?normalizeMemorySpace(next.memory,{plain:s=>String(s??'').trim()}):null
     if(norm) next.memory=norm; else delete next.memory
   }catch{ delete next.memory }
 }
 if(Object.hasOwn(next,'memoryEdits')){
   try{ next.memoryEdits=sanitizeMemoryEdits(next.memoryEdits) }catch{ delete next.memoryEdits }
 }
 if(Object.hasOwn(next,'aiLetter')){
   try{
     const rawSize=JSON.stringify(next.aiLetter??null).length
     const norm=rawSize<=40000?normalizeAiLetter(next.aiLetter,{plain:s=>String(s??'').trim(),scope:next.aiLetter?.scope==='public'?'public':'full'}):null
     if(norm) next.aiLetter=norm; else delete next.aiLetter
   }catch{ delete next.aiLetter }
 }
 if(Object.hasOwn(next,'portraitTraits')){
   try{
     const rawSize=JSON.stringify(next.portraitTraits??null).length
     const norm=rawSize<=24000?normalizePortraitTraits(next.portraitTraits,ev=>(Array.isArray(ev)?ev:[]),s=>String(s??'').trim()):[]
     if(norm.length) next.portraitTraits=norm; else delete next.portraitTraits
   }catch{ delete next.portraitTraits }
 }
 files()
 const id=randomUUID()
 const now=new Date()
 const date=now.toISOString()
 let timezone=typeof next.timezone==='string'&&next.timezone.trim()?next.timezone.trim():''
 if(!timezone){
   try{timezone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'}catch{timezone='UTC'}
 }
 const createdDateLocal=formatDateInTimeZone(now,timezone)
 const createdYearLocal=yearInTimeZone(now,timezone)||now.getFullYear()
 const cover=buildCoverMeta({
   date,
   range:next.range,
   rangeKind:next.rangeKind,
   year:next.year,
   month:next.month,
   days:next.days,
   meta:{createdAt:date,timezone,createdDateLocal,createdYearLocal,rangeKind:next.rangeKind,year:next.year,month:next.month,days:next.days,range:next.range}
 },'en')
 const record={
   ...next,
   id,
   date,
   timezone,
   ...(createdDateLocal?{createdDateLocal}:{}),
   ...(Number.isInteger(createdYearLocal)?{createdYearLocal}:{}),
   ...(cover.subtitleDate?{coverDate:cover.subtitleDate}:{})
 }
 const target=join(folder,'melete-'+id+'.json')
 writeFileSync(target+'.tmp',JSON.stringify(record),{mode:0o600,flag:'wx'})
 renameSync(target+'.tmp',target)
 return id
}
function reports(){
 const rows=[]
 for(const f of files()){
   try{
     if(lstatSync(f).size>400000)continue
     const {id,date,...r}=JSON.parse(readFileSync(f,'utf8'))
     if(typeof date!=='string'||typeof id!=='string'||!f.endsWith('melete-'+id+'.json'))continue
     validate(storedReport,r)
     const out={...r,id,date}
     if(Object.hasOwn(out,'freeReview')){
       let normalized=null
       try{ normalized=normalizeFreeReview(out.freeReview) }catch{ normalized=null }
       if(normalized) out.freeReview=normalized
       else delete out.freeReview
     }
     rows.push(out)
   }catch{/* An unreadable file must not block the other reports. */}
 }
 return rows.sort((a,b)=>b.date.localeCompare(a.date))
}
const result=(text,extra={})=>({content:[{type:'text',text}],...extra})
const jobs = new Map()
function startJob(args={}){
 const jobId=randomUUID()
 const controller=new AbortController()
 const days=Number.isInteger(args.days)?args.days:30
 const until=Number.isFinite(args.until)?args.until:Date.now()
 const since=Number.isFinite(args.since)?args.since:(until-days*86400000)
 const rangeLabel=typeof args.rangeLabel==='string'&&args.rangeLabel.trim()?args.rangeLabel.trim():(args.lang==='zh'?`最近 ${days} 天`:`Last ${days} days`)
 const job={jobId,status:'running',phase:'scanning',done:0,total:0,error:'',reportId:'',coverage:null,controller}
 jobs.set(jobId,job)
 runIndependentReview({
   rangeLabel,
   rangeKind:args.rangeKind||'days',
   year:args.year||null,
   month:args.month||null,
   days,
   since,
   until,
   lang:args.lang||'zh',
   intention:typeof args.intention==='string'?args.intention:'',
   enableFreeReview:args.enableFreeReview!==false,
   signal:controller.signal,
   onProgress:p=>{if(job.status==='running'){job.phase=p.phase||job.phase;job.done=p.done??job.done;job.total=p.total??job.total}},
 }).then(generated=>{
   if(controller.signal.aborted){job.status='cancelled';return}
   const {coverage,freeReviewSource,...reportPayload}=generated
   const id=save(reportPayload,{trustedIdentity:true})
   // Persist honest coverage metadata alongside the saved report
   try{
     const fp=join(folder,'melete-'+id+'.json')
     const savedObj=JSON.parse(readFileSync(fp,'utf8'))
     savedObj.coverage=coverage
     if(freeReviewSource) savedObj.freeReviewSource=freeReviewSource
     const tmp=fp+'.tmp'
     writeFileSync(tmp,JSON.stringify(savedObj),{mode:0o600})
     renameSync(tmp,fp)
   }catch{/* Non-fatal */}
   job.status='done'
   job.phase='done'
   job.reportId=id
   job.coverage=coverage
 }).catch(err=>{
   if(controller.signal.aborted||err?.name==='AbortError'){job.status='cancelled';return}
   job.status='error'
   job.code=err?.code||err?.message||'review-failed'
   job.error=err?.message||'review-failed'
   job.coverage=err?.coverage||null
 })
 return {jobId,status:job.status,phase:job.phase}
}
function call({name,args}){
 try{
  const tool=tools.find(t=>t.name===name)
  if(!tool)throw Error()
  validate(tool.inputSchema,args)
  switch(name){
   case 'open_melete':return result('Melete Review',{structuredContent:{version}})
   case 'save_review':return result('Saved locally.',{structuredContent:{id:save(args)}})
   case 'review_list':return result('Melete Review',{_meta:{reports:reports()}})
   case 'review_start':return result('Started.',{structuredContent:startJob(args)})
   case 'review_status':{
     const job=jobs.get(args.jobId)
     if(!job)return result('Job not found.',{structuredContent:{status:'error',error:'not-found'},isError:true})
     return result('Status.',{structuredContent:{jobId:job.jobId,status:job.status,phase:job.phase,done:job.done,total:job.total,error:job.error,code:job.code||'',reportId:job.reportId,coverage:job.coverage}})
   }
   case 'review_cancel':{
     const job=jobs.get(args.jobId)
     if(job&&job.status==='running'){job.controller.abort();job.status='cancelled'}
     return result('Cancelled.',{structuredContent:{ok:true,status:job?.status||'missing'}})
   }
   case 'review_export':{
     const r=reports().find(row=>row.id===args.id)
     const includeSelf=args.format==='html'?(args.includeSelf!==false):false
     const out=exportReport(join(folder,'..','exports'),r,args.format,args.lang,args.labels,args.images,{includeSelf})
     return result('Melete',{structuredContent:{files:out,includeSelf}})
   }
   case 'review_clear':{
     // Only remove the records displayed when the user confirmed. Another
     // open window may have saved a new report in the meantime.
     const snapshot=new Set(args.ids)
     for(const f of files()){
       const id=basename(f,'.json').slice('melete-'.length)
       if(snapshot.has(id))unlinkSync(f)
     }
     return result('Cleared.')
   }
  }
 }catch{return result('Check the report fields and local storage permissions.',{isError:true})}
}
function page(){
 const script=read('export.js')+'\n;'+read('bridge.js').replace('/*METHODS*/null',()=>read('methods.json').replaceAll('<','\\u003c'))
 return read('ui.html').replace(/<head[^>]*>/i,h=>h+'<script>'+script+'</script>')
}
function handle(method,p){
 switch(method){
 case 'initialize':return {protocolVersion:['2024-11-05','2025-03-26','2025-06-18','2025-11-25'].includes(p.protocolVersion)?p.protocolVersion:'2025-11-25',serverInfo:{name,version},capabilities:{tools:{},resources:{}}}
 case 'ping':return {}
 case 'tools/list':return {tools}
 case 'tools/call':return call({name:p.name,args:p.arguments??{}})
 case 'resources/list':return {resources:[resource]}
 case 'resources/templates/list':return {resourceTemplates:[]}
 case 'resources/read':if(p.uri!==uri)throw -32602
 return {contents:[{...resource,text:page(),_meta:{ui:{csp:{connectDomains:[],resourceDomains:[]}}}}]}
 default:throw -32601
 }
}
for await (const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
 let id=null
 try{
  const msg=JSON.parse(line)
  if(!Object.hasOwn(msg,'id'))continue
  id=msg.id
  console.log(JSON.stringify({jsonrpc:'2.0',id,result:handle(msg.method,msg.params??{})}))
 }catch(e){
  const code=typeof e==='number'?e:e instanceof SyntaxError?-32700:-32603
  console.log(JSON.stringify({jsonrpc:'2.0',id,error:{code,message:'MCP request failed'}}))
 }
}
