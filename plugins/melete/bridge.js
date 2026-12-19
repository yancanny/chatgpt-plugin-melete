(() => {
 const catalog=/*METHODS*/null
 const prompts={
 zh:'请用简体中文复盘本次对话中我明确选定的材料，并保存到本机。',
 en:'Review the material I explicitly selected in this chat in English and save the report locally.',
 fr:'Analyse en français les échanges que j’ai sélectionnés dans cette conversation et enregistre le bilan localement.',
 es:'Revisa en español el material que seleccioné expresamente en este chat y guarda el informe en mi dispositivo.',
 de:'Werte das von mir in diesem Chat ausgewählte Material auf Deutsch aus und speichere den Rückblick lokal.',
 ko:'이 대화에서 제가 직접 선택한 자료를 한국어로 회고하고 결과를 기기에 저장해 주세요.',
 ja:'この会話で私が明示的に選んだ内容を日本語で振り返り、結果をローカルに保存してください。',
 pt:'Analise em português o material que selecionei nesta conversa e salve a revisão localmente.',
 ru:'Разбери на русском языке выбранные мной материалы этой беседы и сохрани отчёт на устройстве.'
 }
 const normalize=x=>String(x||'').toLowerCase().split(/[-_]/)[0]
 let locale,serial=0
 const pending=new Map()
 const post=data=>parent.postMessage({jsonrpc:'2.0',...data},'*')
 const request=(method,params)=>new Promise((resolve,reject)=>{
   const id=++serial
   const timer=setTimeout(()=>{pending.delete(id);reject(Error('timeout'))},20000)
   pending.set(id,r=>{
     clearTimeout(timer)
     if(r.error||r.result?.isError)reject(Error('host'))
     else resolve(r.result)
   })
   post({method,params,id})
 })
 function context(ctx){
   if(ctx?.locale){
     locale=ctx.locale
     window.dispatchEvent(new Event('melete-locale'))
   }
   if(['dark','light'].includes(ctx?.theme))document.documentElement.dataset.theme=ctx.theme
 }
 window.addEventListener('message',event=>{
   const m=event.data
   if(event.source!==parent||!m||m.jsonrpc!=='2.0')return
   if(m.method==='ui/notifications/host-context-changed')context(m.params)
   else if(m.method==='ui/resource-teardown')post({id:m.id,result:{}})
   else if(!m.method && pending.has(m.id)){
    pending.get(m.id)(m)
    pending.delete(m.id)
   }
 })
 const ready=request('ui/initialize',{appInfo:{name:'melete',version:'0.1.0'},appCapabilities:{},protocolVersion:'2026-01-26'}).then(res=>{
   post({method:'ui/notifications/initialized',params:{}})
   context(res.hostContext)
   return true
 }).catch(()=>false)
 async function tool(name,args={}){
   if(await ready)return request('tools/call',{name,arguments:args})
   if(window.openai?.callTool)return openai.callTool(name,args)
   throw Error('host')
 }
 window.melete={
   locale(){
    const lang=normalize(locale||window.openai?.locale||navigator.language)
    return Object.hasOwn(prompts,lang)?lang:'en'
   },
   async methods(lang){
    return catalog.map(({text})=>{
     const m=text[lang]||text.en
     return {title:m.title,body:m.what+'\n\n'+m.try}
    })
   },
   async list(){
    const result=await tool('review_list')
    const rows=result._meta?.reports
    if(!Array.isArray(rows))throw Error('host')
    return rows
   },
   async export(r,format,lang,labels){
     const cards=(r?.cards||[]).filter(c=>c.domain!=='I').map(c=>({...c,label:labels[c.domain]}))
     if(!cards.length)throw Error('empty')
     const images=format==='png'?pages(cards,lang):[]
     const response=await tool('review_export',{id:r.id,format,lang,labels,images})
     const files=response?.structuredContent?.files
     if(!Array.isArray(files)||!files.length)throw Error('host')
     return files
   },
   async clear(ids){if(ids.length)await tool('review_clear',{confirmed:true,ids})},
   async start(intent,lang){
    const followUp={
      zh:'如果范围不清楚，请先问我要片段。只用我选的内容，脱敏后调用一次 save_review，每张卡附出处，最后给一个可检验的小实验。',
      en:'If unclear, ask me for an excerpt first. Use only my selection. Call save_review once with a redacted report, a source for each card and a testable experiment.',
      ja:'範囲が不明なら抜粋を求めてください。選択部分のみを匿名化し、各カードに出典を付け、検証できる実験を一つ添えて save_review を一度実行してください。',
      ko:'범위가 모호하면 먼저 발췌문을 요청하세요. 선택한 내용만 익명화하고 카드별 출처와 검증할 실험 하나를 담아 save_review를 한 번 호출하세요.',
      fr:'En cas de doute, demande un extrait. Anonymise seulement ma sélection et appelle save_review une fois avec une source par carte et une expérience vérifiable.',
      de:'Bei Unklarheit bitte nach einem Auszug fragen. Nur meine Auswahl anonymisiert mit einer Quelle pro Karte und einem überprüfbaren Experiment einmal über save_review speichern.',
      es:'Si hay dudas, pide un fragmento. Usa solo mi selección anonimizada y llama a save_review una vez con una fuente por tarjeta y un experimento verificable.',
      pt:'Em caso de dúvida, peça um trecho. Use apenas minha seleção anonimizada e chame save_review uma vez com uma fonte por cartão e um experimento verificável.',
      ru:'Если нужно, запроси фрагмент. Обезличь только выбранное, укажи источник для каждой карточки, добавь проверяемый эксперимент и вызови save_review один раз.'
    }
    const text=['Melete · '+(prompts[lang]||prompts.en),followUp[lang]||followUp.en,String(intent||'').slice(0,500)].join('\n').trim()
    if(await ready)return request('ui/message',{role:'user',content:[{type:'text',text}]})
    if(window.openai?.sendFollowUpMessage)return openai.sendFollowUpMessage({prompt:text})
    throw Error('host')
   }
 }
})()
