(function(){
  const CFG_KEY='fitness-ai-config';
  const CARD_KEY='fitness-ai-card';
  const MEM_KEY='fitness-ai-memory';
  const HIST_PREFIX='fitness-ai-history-';

  function getCfg(){ try{return JSON.parse(localStorage.getItem(CFG_KEY)||'{}')}catch(e){return {}} }
  function setCfg(c){ localStorage.setItem(CFG_KEY,JSON.stringify(c)); }
  function getCard(){ try{return JSON.parse(localStorage.getItem(CARD_KEY)||'null')}catch(e){return null} }
  function setCard(c){ localStorage.setItem(CARD_KEY,JSON.stringify(c)); }
  function getMem(){ return localStorage.getItem(MEM_KEY)||''; }
  function setMem(v){ localStorage.setItem(MEM_KEY,v); }
  function histKey(){ return HIST_PREFIX + (typeof sel!=='undefined'?sel:'default'); }
  function getHist(){ try{return JSON.parse(localStorage.getItem(histKey())||'[]')}catch(e){return []} }
  function setHist(h){ localStorage.setItem(histKey(),JSON.stringify(h)); }

  const style=document.createElement('style');
  style.textContent=`
#aiSettingMask{z-index:430}
#aiChatMask{z-index:450;padding:0;align-items:flex-end;justify-content:center}
.ai-chat-box{width:100%;max-width:560px;height:74vh;background:var(--card);border-radius:18px 18px 0 0;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -8px 30px rgba(0,0,0,.18)}
.ai-chat-head{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid var(--surface);flex:none;gap:8px}
.ai-chat-head span{font-weight:700;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ai-chat-head .ai-head-btns{display:flex;gap:8px;flex:none}
.ai-chat-msgs{flex:1;overflow-y:auto;padding:12px 14px;display:flex;flex-direction:column;gap:10px;-webkit-overflow-scrolling:touch}
.ai-msg{max-width:84%;padding:9px 12px;border-radius:14px;font-size:13px;line-height:1.65;white-space:pre-wrap;word-break:break-word}
.ai-msg.user{align-self:flex-end;background:var(--accent);color:var(--on-accent);border-bottom-right-radius:4px}
.ai-msg.assistant{align-self:flex-start;background:var(--bg);border:1px solid var(--surface);border-bottom-left-radius:4px;position:relative}
.ai-read{display:inline-block;margin-left:6px;font-size:12px;opacity:.7;background:none;padding:0}
.ai-chat-input{display:flex;gap:8px;padding:10px 12px 14px;border-top:1px solid var(--surface);flex:none;align-items:flex-end}
.ai-chat-input textarea{flex:1;min-height:44px;max-height:110px;resize:none;padding:10px 12px;line-height:1.5}
.ai-chat-input .btn{flex:none;padding:10px 16px}
.ai-chat-hint{font-size:11px;color:var(--muted);padding:0 14px 8px}
.ai-set-hint{font-size:12px;color:var(--muted);line-height:1.6;margin-bottom:10px}
`;
  document.head.appendChild(style);

  const topRight=document.querySelector('.top-right')||document.querySelector('.top');
  if(topRight && !document.getElementById('aiSettingBtn')){
    const b=document.createElement('button');
    b.className='btn ghost';
    b.id='aiSettingBtn';
    b.textContent='AI';
    topRight.appendChild(b);
  }

  const settings=document.createElement('div');
  settings.className='mask hide';
  settings.id='aiSettingMask';
  settings.innerHTML=`
    <div class="modal small">
      <div class="bar">
        <span>AI 设置</span>
        <button class="btn ghost" id="aiCfgClose">关闭</button>
      </div>
      <div class="modal-body">
        <div class="ai-set-hint">API Key 只存在这台设备的浏览器里。你的自建 API 需要允许当前 GitHub Pages 域名跨域（CORS）。</div>
        <div class="field"><label>API Base URL（OpenAI 兼容，例如 https://你的域名/v1）</label><input id="aiBase" placeholder="https://api.example.com/v1"></div>
        <div class="field"><label>API Key</label><input id="aiKey" type="password" placeholder="sk-..."></div>
        <div class="field"><label>模型名</label><input id="aiModel" placeholder="gpt-4o-mini 或你的模型名"></div>
        <div class="field">
          <label>角色卡（SillyTavern 导出 JSON）</label>
          <div class="file-row">
            <button class="btn ghost" id="aiCardPick">选择 JSON</button>
            <span class="file-hint" id="aiCardName">未导入</span>
            <input type="file" id="aiCardFile" accept="application/json,.json" hidden>
          </div>
        </div>
        <div class="field">
          <label>长期记忆（把酒馆插件生成的记忆总结粘贴到这里）</label>
          <textarea id="aiMemory" placeholder="例如：用户目标是减脂，膝盖曾不舒服，偏好短句鼓励……"></textarea>
        </div>
        <div class="row-btns">
          <button class="btn" id="aiCfgSave">保存设置</button>
          <button class="btn ghost" id="aiClearHist">清空当天对话</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(settings);

  const chatMask=document.createElement('div');
  chatMask.className='mask hide';
  chatMask.id='aiChatMask';
  chatMask.innerHTML=`
    <div class="ai-chat-box">
      <div class="ai-chat-head">
        <span id="aiChatTitle">训练搭子</span>
        <div class="ai-head-btns">
          <button class="btn ghost" id="aiChatClear">清空</button>
          <button class="btn ghost" id="aiChatClose">关闭</button>
        </div>
      </div>
      <div class="ai-chat-msgs" id="aiChatMsgs"></div>
      <div class="ai-chat-hint">回车发送，Shift+回车换行 · 聊天会自动带上今天的训练内容</div>
      <div class="ai-chat-input">
        <textarea id="aiChatInput" placeholder="说点什么…"></textarea>
        <button class="btn" id="aiChatSend">发送</button>
      </div>
    </div>`;
  document.body.appendChild(chatMask);

  const trainHeader=document.getElementById('trainHeader');
  if(trainHeader && !document.getElementById('aiTrainBtn')){
    const btn=document.createElement('button');
    btn.id='aiTrainBtn';
    btn.className='t-close';
    btn.textContent='💬 AI';
    btn.style.marginLeft='auto';
    btn.onclick=(e)=>{
      e.stopPropagation();
      if(typeof train!=='undefined' && (train.phase==='counting'||train.phase==='rest')){
        try{ pauseTraining(); }catch(err){}
      }
      openChat();
    };
    const closeBtn=document.getElementById('trainCloseBtn');
    if(closeBtn) trainHeader.insertBefore(btn, closeBtn);
    else trainHeader.appendChild(btn);
  }

  const saveLogBtn=document.getElementById('saveLogBtn');
  if(saveLogBtn && !document.getElementById('aiAfterBtn')){
    const row=saveLogBtn.closest('.row-btns');
    if(row && row.parentNode){
      const wrap=document.createElement('div');
      wrap.className='row-btns';
      wrap.innerHTML='<button class="btn ghost" id="aiAfterBtn">和 TA 聊聊</button>';
      row.parentNode.insertBefore(wrap, row);
    }
  }

  function loadSettingsUI(){
    const cfg=getCfg();
    document.getElementById('aiBase').value=cfg.baseURL||'';
    document.getElementById('aiKey').value=cfg.key||'';
    document.getElementById('aiModel').value=cfg.model||'';
    document.getElementById('aiMemory').value=getMem();
    const card=getCard();
    document.getElementById('aiCardName').textContent=card?('已导入：'+(card.name||'未命名')):'未导入';
  }

  document.getElementById('aiSettingBtn').onclick=()=>{
    loadSettingsUI();
    settings.classList.remove('hide');
  };
  document.getElementById('aiCfgClose').onclick=()=>settings.classList.add('hide');
  settings.addEventListener('click',e=>{ if(e.target===settings) settings.classList.add('hide'); });

  document.getElementById('aiCfgSave').onclick=()=>{
    const cfg={
      baseURL:document.getElementById('aiBase').value.trim(),
      key:document.getElementById('aiKey').value.trim(),
      model:document.getElementById('aiModel').value.trim()
    };
    setCfg(cfg);
    setMem(document.getElementById('aiMemory').value);
    toast('AI 设置已保存');
  };

  document.getElementById('aiCardPick').onclick=()=>document.getElementById('aiCardFile').click();
  document.getElementById('aiCardFile').onchange=e=>{
    const f=e.target.files[0];
    if(!f) return;
    const r=new FileReader();
    r.onload=()=>{
      try{
        const obj=JSON.parse(r.result);
        const d=obj.data||obj;
        const card={
          name:d.name||d.char_name||'训练搭子',
          description:d.description||d.char_persona||'',
          personality:d.personality||'',
          scenario:d.scenario||d.world_scenario||'',
          first_mes:d.first_mes||d.char_greeting||'',
          mes_example:d.mes_example||d.example_dialogue||'',
          system_prompt:d.system_prompt||''
        };
        setCard(card);
        document.getElementById('aiCardName').textContent='已导入：'+card.name;
        toast('角色卡已导入');
      }catch(err){
        alert('角色卡 JSON 解析失败：'+err.message+'\n如果是 PNG 角色卡，请先在酒馆里导出 JSON。');
      }
    };
    r.readAsText(f);
    e.target.value='';
  };

  document.getElementById('aiClearHist').onclick=()=>{
    if(!confirm('清空当天的 AI 对话记录？')) return;
    setHist([]);
    toast('已清空当天对话');
  };

  function openChat(){
    const card=getCard();
    document.getElementById('aiChatTitle').textContent=card?(card.name||'训练搭子'):'训练搭子';
    renderMsgs();
    chatMask.classList.remove('hide');
    setTimeout(()=>{ const inp=document.getElementById('aiChatInput'); if(inp) inp.focus(); },80);
  }
  function closeChat(){ chatMask.classList.add('hide'); }

  document.getElementById('aiChatClose').onclick=closeChat;
  chatMask.addEventListener('click',e=>{ if(e.target===chatMask) closeChat(); });
  document.getElementById('aiChatClear').onclick=()=>{
    if(!confirm('清空当天的 AI 对话记录？')) return;
    setHist([]);
    renderMsgs();
  };

  function renderMsgs(){
    const el=document.getElementById('aiChatMsgs');
    const hist=getHist();
    const card=getCard();
    if(!hist.length){
      const hello=(card&&card.first_mes)?card.first_mes:'准备好了，今天练什么？';
      el.innerHTML=`<div class="ai-msg assistant">${esc(hello)}</div>`;
      return;
    }
    el.innerHTML=hist.map((m,i)=>{
      const read=m.role==='assistant'?`<button class="ai-read" data-read="${i}">🔊</button>`:'';
      return `<div class="ai-msg ${m.role}">${esc(m.content)}${read}</div>`;
    }).join('');
    el.scrollTop=el.scrollHeight;
  }

  document.getElementById('aiChatMsgs').addEventListener('click',e=>{
    const b=e.target.closest('[data-read]');
    if(!b) return;
    const hist=getHist();
    const m=hist[+b.dataset.read];
    if(m&&m.role==='assistant'&&typeof speak==='function') speak(m.content);
  });

  function todaySummary(){
    const lines=[];
    if(typeof db==='undefined'||!db.plans||!db.plans[sel]) return '今天还没有安排训练。';
    const plan=db.plans[sel];
    const secNames={warmup:'热身',main:'正式训练',cooldown:'冷身'};
    Object.keys(secNames).forEach(sec=>{
      (plan[sec]||[]).forEach(it=>{
        const ex=db.ex&&db.ex[it.id];
        if(!ex) return;
        const unit=sec==='main'?'次':'秒';
        const ps=(it.perSet&&it.perSet[0])||{target:it.target||0,weight:it.weight||0};
        lines.push(`${secNames[sec]}：${ex.name} ${it.sets||0}组 × ${ps.target||0}${unit}${ps.weight?' '+ps.weight+'kg':''}`);
      });
    });
    const log=db.logs&&db.logs[sel];
    if(log&&log.mood){
      const moodMap={dead:'虚脱了',tired:'好累',ok:'还行',good:'得劲',great:'舒嫩'};
      lines.push('今日心情：'+(moodMap[log.mood]||log.mood));
    }
    if(log&&log.text) lines.push('今日日记：'+log.text);
    return lines.length?lines.join('\n'):'今天还没有安排训练。';
  }

  function buildSystem(){
    const card=getCard()||{name:'训练搭子'};
    const parts=[];
    parts.push(`你是${card.name||'训练搭子'}。你要陪用户训练，语气和设定如下。`);
    if(card.system_prompt) parts.push('【角色系统提示】\n'+card.system_prompt);
    if(card.description) parts.push('【角色描述】\n'+card.description);
    if(card.personality) parts.push('【性格】\n'+card.personality);
    if(card.scenario) parts.push('【场景】\n'+card.scenario);
    if(card.mes_example) parts.push('【对话示例】\n'+card.mes_example);
    const mem=getMem();
    if(mem.trim()) parts.push('【长期记忆】\n'+mem.trim());
    parts.push('【今天训练】\n'+todaySummary());
    parts.push('【要求】回复简短、口语化，像训练搭子。训练中不要长篇大论。不要编造用户没做过的训练。');
    return parts.join('\n\n');
  }

  async function callAI(hist){
    const cfg=getCfg();
    if(!cfg.baseURL||!cfg.key||!cfg.model) throw new Error('请先在 AI 设置里填写 Base URL、Key、模型名');
    let url=cfg.baseURL.trim().replace(/\/+$/,'');
    if(!/\/chat\/completions$/.test(url)){
      if(/\/v1$/.test(url)) url+='/chat/completions';
      else url+='/v1/chat/completions';
    }
    const messages=[{role:'system',content:buildSystem()}];
    hist.slice(-12).forEach(m=>messages.push({role:m.role,content:m.content}));
    const res=await fetch(url,{
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+cfg.key},
      body:JSON.stringify({model:cfg.model,messages,temperature:0.8,max_tokens:500})
    });
    if(!res.ok){
      const t=await res.text().catch(()=> '');
      throw new Error('HTTP '+res.status+' '+t.slice(0,200));
    }
    const data=await res.json();
    const content=data&&data.choices&&data.choices[0]&&data.choices[0].message&&data.choices[0].message.content;
    if(!content) throw new Error('返回格式里没有 choices[0].message.content');
    return content.trim();
  }

  async function sendMsg(){
    const inp=document.getElementById('aiChatInput');
    const text=inp.value.trim();
    if(!text) return;
    const hist=getHist();
    hist.push({role:'user',content:text,ts:Date.now()});
    setHist(hist);
    inp.value='';
    renderMsgs();
    const btn=document.getElementById('aiChatSend');
    btn.disabled=true; btn.textContent='…';
    try{
      const reply=await callAI(hist);
      hist.push({role:'assistant',content:reply,ts:Date.now()});
      setHist(hist);
      renderMsgs();
    }catch(err){
      alert('AI 调用失败：'+err.message);
    }finally{
      btn.disabled=false; btn.textContent='发送';
    }
  }

  document.getElementById('aiChatSend').onclick=sendMsg;
  document.getElementById('aiChatInput').addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); sendMsg(); }
  });

  const afterBtn=document.getElementById('aiAfterBtn');
  if(afterBtn) afterBtn.onclick=()=>openChat();

  window.__fitnessAI={openChat,closeChat,getCfg,getCard};
})();