import {exportReport} from './export.mjs'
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
const object = properties => ({type:'object',properties,required:Object.keys(properties),additionalProperties:false})
const card = object({domain:{type:'string',enum:['H','A','S','I']},title:string(180),eventTitle:string(350),body:string(2000),source:string(500)})
const storedCard = object({domain:{type:'string',enum:['H','A','S','I']},title:string(180),eventTitle:string(350),body:string(2352),source:string(500)})
const report = object({title:string(180),summary:string(1200),cards:{type:'array',minItems:1,maxItems:16,items:card},experiment:string(600)})
const storedReport = object({title:string(180),summary:string(1200),cards:{type:'array',minItems:1,maxItems:16,items:storedCard},experiment:string(600)})
const annotations = readOnlyHint => ({readOnlyHint,destructiveHint:false,openWorldHint:false})
const tools = [
 {name:'open_melete',title:'Melete',description:'Open the Melete review page. No access to chat history.',inputSchema:object({}),annotations:annotations(true),_meta:panel},
 {name:'save_review',description:'Save one de-identified review locally only on explicit request. Use only user-selected evidence. H = human collaboration, A = AI performance, S = social impact, I = self-observation. Each title is a judgment. eventTitle describes the event. body explains it. source identifies a turn and a short redacted excerpt. Omit unsupported domains. Include one testable experiment.',inputSchema:report,annotations:annotations(false)},
 {name:'review_list',description:'Show local reports in the Melete page.',inputSchema:object({}),annotations:annotations(true),_meta:{ui:{visibility:['app']}}},
 {name:'review_export',description:'Save public observations to local files from the app.',inputSchema:object({id:string(36),format:{type:'string',enum:['png','html']},lang:string(2),labels:object({H:string(120),A:string(120),S:string(120)}),images:{type:'array',minItems:0,maxItems:32,items:string(5000000)}}),annotations:annotations(false),_meta:{ui:{visibility:['app']}}},
 {name:'review_clear',description:'Delete local Melete desktop reports only after confirmation in Settings.',inputSchema:object({confirmed:{type:'boolean',enum:[true]},ids:{type:'array',minItems:1,maxItems:100000,items:string(36)}}),annotations:{...annotations(false),destructiveHint:true},_meta:{ui:{visibility:['app']}}}
]

function validate(schema,x){
 if(schema.enum && !schema.enum.includes(x)) throw Error()
 if(schema.type==='object'){
   if(!x || typeof x!=='object' || Array.isArray(x) || Object.keys(x).length!==schema.required.length) throw Error()
   for(const k of schema.required)validate(schema.properties[k],x[k])
 } else if(schema.type==='array'){
   if(!Array.isArray(x)||x.length<schema.minItems||x.length>schema.maxItems)throw Error()
   x.forEach(v=>validate(schema.items,v))
 } else if(schema.type==='string' && (typeof x!=='string'||!x.trim()||x.length>schema.maxLength))throw Error()
}
function files(){
 mkdirSync(folder,{recursive:true,mode:0o700})
 if(!lstatSync(folder).isDirectory())throw Error()
 return readdirSync(folder).filter(s=>/^melete-[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.json$/.test(s)).map(s=>join(folder,s)).filter(f=>lstatSync(f).isFile())
}
function save(data){
 validate(report,data)
 for(const c of data.cards){
   c.eventTitle=c.eventTitle.trim()
   if(c.title.trim()===c.eventTitle||/[\r\n]/.test(c.eventTitle)) throw Error()
   const analysis=c.body.trim()
   const rest=analysis.startsWith(c.eventTitle)?analysis.slice(c.eventTitle.length).trim():analysis
   if(!rest)throw Error()
   c.body=c.eventTitle+'\n\n'+rest
 }
 files()
 const id=randomUUID()
 const target=join(folder,'melete-'+id+'.json')
 writeFileSync(target+'.tmp',JSON.stringify({...data,id,date:new Date().toISOString()}),{mode:0o600,flag:'wx'})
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
     rows.push({...r,id,date})
   }catch{/* An unreadable file must not block the other reports. */}
 }
 return rows.sort((a,b)=>b.date.localeCompare(a.date))
}
const result=(text,extra={})=>({content:[{type:'text',text}],...extra})
function call({name,args}){
 try{
  const tool=tools.find(t=>t.name===name)
  if(!tool)throw Error()
  validate(tool.inputSchema,args)
  switch(name){
   case 'open_melete':return result('Melete',{structuredContent:{version}})
   case 'save_review':return result('Saved locally.',{structuredContent:{id:save(args)}})
   case 'review_list':return result('Melete',{_meta:{reports:reports()}})
   case 'review_export':{
     const r=reports().find(row=>row.id===args.id)
     const out=exportReport(join(folder,'..','exports'),r,args.format,args.lang,args.labels,args.images)
     return result('Melete',{structuredContent:{files:out}})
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
