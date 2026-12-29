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
 const freeOn={
  zh:'同时在同一轮 save_review 中附上万花筒自由复盘（freeReview：基于本次选定脱敏材料的 tasteProfile、cards 与可选 selfPortrait / memo，不把私密自我观察或敏感信息写入），不要额外追问风格。',
  en:'In the same save_review call, also include kaleidoscope freeReview (tasteProfile, cards, and optional selfPortrait / memo from the selected redacted material; keep private self-observations out, and do not ask follow-up style questions).',
  ja:'同じ save_review 呼び出しに万華鏡 freeReview（選んだ匿名化資料に基づく tasteProfile、cards、任意の selfPortrait / memo。私的な自己観察は入れず、スタイル確認の追加質問はしない）も含めてください。',
  ko:'같은 save_review 호출에 만화경 freeReview(선택한 익명화 자료 기반의 tasteProfile, cards 및 선택적 selfPortrait / memo; 사적 자기 관찰 제외, 스타일 추가 질문 금지)도 함께 담아 주세요.',
  fr:'Dans le même appel save_review, ajoute aussi un freeReview kaléidoscope (tasteProfile, cards et selfPortrait / memo facultatifs à partir de ma sélection anonymisée, sans observations privées I et sans question supplémentaire de style).',
  de:'Füge im selben save_review-Aufruf auch ein Kaleidoskop-freeReview hinzu (tasteProfile, cards sowie optionale selfPortrait / memo aus meiner anonymisierten Auswahl, ohne private I-Beobachtungen und ohne Stil-Rückfragen).',
  es:'En la misma llamada a save_review incluye también freeReview caleidoscopio (tasteProfile, cards y selfPortrait / memo opcionales a partir de mi selección anonimizada, sin observaciones privadas I ni preguntas extra de estilo).',
  pt:'Na mesma chamada de save_review inclua também freeReview caleidoscópio (tasteProfile, cards e selfPortrait / memo opcionais com base na minha seleção anonimizada, sem observações privadas I nem perguntas extras de estilo).',
  ru:'В том же вызове save_review добавь freeReview-калейдоскоп (tasteProfile, cards и необязательные selfPortrait / memo на основе выбранного обезличенного материала, без личных наблюдений I и дополнительных вопросов о стиле).'
 }
 const freeOff={
  zh:'本次已关闭自由复盘，请省略 freeReview。',
  en:'Free reflection is turned off for this run; omit freeReview.',
  ja:'今回は自由振り返りがオフのため、freeReview は省略してください。',
  ko:'이번 실행에서는 자유 회고가 꺼져 있으므로 freeReview를 생략해 주세요.',
  fr:'La réflexion libre est désactivée pour cette fois ; omets freeReview.',
  de:'Der freie Rückblick ist diesmal deaktiviert; lasse freeReview weg.',
  es:'La reflexión libre está desactivada esta vez; omite freeReview.',
  pt:'A reflexão livre está desativada desta vez; omita freeReview.',
  ru:'Свободный разбор отключён для этого запуска; пропусти freeReview.'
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
 const ready=request('ui/initialize',{appInfo:{name:'melete',version:'0.2.0'},appCapabilities:{},protocolVersion:'2026-01-26'}).then(res=>{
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
   async export(r,format,lang,labels,opts){
     const includeFullFree=opts?.includeSelf!==false
     const includeSelf=format==='html'&&includeFullFree
     const publicCards=(r?.cards||[]).filter(c=>c.domain!=='I').map(c=>({...c,label:labels[c.domain]}))
     const exportCards=includeSelf?(r?.cards||[]).map(c=>({...c,label:labels[c.domain]||c.domain})):publicCards
     const fullFree=window.meleteFree?.normalizeFreeReview(r?.freeReview)
     const publicFree=window.meleteFree?.normalizeFreeReview(r?.publicFreeReview)
     let free=includeFullFree?(fullFree||publicFree||null):(publicFree||null)
     if(format==='png'&&!free&&fullFree&&publicCards.length){
         const fl=window.meleteFree.freeReviewLabels(lang)
         const blocks=publicCards.slice(0,8).map((c,i)=>({type:'prose',priority:i<3?1:2,text:[c.title,String(c.body||'').split(/\n[ \t]*\n/).slice(1).join(' ').trim()||c.eventTitle].filter(Boolean).join('：')})).filter(b=>b.text)
         free=window.meleteFree.normalizeFreeReview({title:fl.tab,blocks})
     }
     if(!exportCards.length&&!free)throw Error('empty')
     const images=format==='png'?pages(publicCards,lang,{freeReview:free,report:r}):[]
     const response=await tool('review_export',{id:r.id,format,lang,labels,images,includeSelf})
     const files=response?.structuredContent?.files
     if(!Array.isArray(files)||!files.length)throw Error('host')
     return files
   },
   async clear(ids){if(ids.length)await tool('review_clear',{confirmed:true,ids})},
   async startIndependent(params){
     const res=await tool('review_start',params||{})
     return res?.structuredContent||null
   },
   async status(jobId){
     const res=await tool('review_status',{jobId})
     return res?.structuredContent||null
   },
   async cancel(jobId){
     const res=await tool('review_cancel',{jobId})
     return res?.structuredContent||null
   },
   async start(intent,lang,opts){
    const followUp={
      zh:'如果当前宿主官方内置历史检索或记忆工具可用且获准，请一并只读参考；否则只用我选的内容。脱敏后调用一次 save_review，每张卡附出处，最后给一个可检验的小实验。',
      en:'If official built-in history or memory tools are available in this host, include them read-only; otherwise use only my selection. Call save_review once with a redacted report, a source for each card, and a testable experiment.',
      ja:'範囲が不明なら抜粋を求めてください。選択部分のみを匿名化し、各カードに出典を付け、検証できる実験を一つ添えて save_review を一度実行してください。',
      ko:'범위가 모호하면 먼저 발췌문을 요청하세요. 선택한 내용만 익명화하고 카드별 출처와 검증할 실험 하나를 담아 save_review를 한 번 호출하세요.',
      fr:'En cas de doute, demande un extrait. Anonymise seulement ma sélection et appelle save_review une fois avec une source par carte et une expérience vérifiable.',
      de:'Bei Unklarheit bitte nach einem Auszug fragen. Nur meine Auswahl anonymisiert mit einer Quelle pro Karte und einem überprüfbaren Experiment einmal über save_review speichern.',
      es:'Si hay dudas, pide un fragmento. Usa solo mi selección anonimizada y llama a save_review una vez con una fuente por tarjeta y un experimento verificable.',
      pt:'Em caso de dúvida, peça um trecho. Use apenas minha seleção anonimizada e chame save_review uma vez com uma fonte por cartão e um experimento verificável.',
      ru:'Если нужно, запроси фрагмент. Обезличь только выбранное, укажи источник для каждой карточки, добавь проверяемый эксперимент и вызови save_review один раз.'
    }
    const wantFree=!opts||opts.enableFreeReview!==false
    const freeLine=(wantFree?freeOn:freeOff)[lang]||(wantFree?freeOn.en:freeOff.en)
    const text=['Melete · '+(prompts[lang]||prompts.en),followUp[lang]||followUp.en,freeLine,String(intent||'').slice(0,500)].join('\n').trim()
    if(await ready)return request('ui/message',{role:'user',content:[{type:'text',text}]})
    if(window.openai?.sendFollowUpMessage)return openai.sendFollowUpMessage({prompt:text})
    throw Error('host')
   }
 }
})()
