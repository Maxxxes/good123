(function(){
  const CFG_KEY='fitness-ai-config';
  const CARD_KEY='fitness-ai-card';
  const MEM_KEY='fitness-ai-memory';
  const HIST_PREFIX='fitness-ai-history-';
  const LIANYU_HIST_KEY='fitness-ai-lianyu-history';
  const NICK_KEY='fitness-lianyu-nick';
  const AVATAR_DOG_KEY='fitness-lianyu-avatar-dog';
  const AVATAR_USER_KEY='fitness-lianyu-avatar-user';
  const WALLPAPER_KEY='fitness-lianyu-wallpaper';

  function getCfg(){ try{return JSON.parse(localStorage.getItem(CFG_KEY)||'{}')}catch(e){return {}} }
  function setCfg(c){ localStorage.setItem(CFG_KEY,JSON.stringify(c)); }
  function getCard(){ try{return JSON.parse(localStorage.getItem(CARD_KEY)||'null')}catch(e){return null} }
  function setCard(c){ localStorage.setItem(CARD_KEY,JSON.stringify(c)); }
  function getMem(){ return localStorage.getItem(MEM_KEY)||''; }
  function setMem(v){ localStorage.setItem(MEM_KEY,v); }
  function histKey(){ return HIST_PREFIX + (typeof sel!=='undefined'?sel:'default'); }
  function getHist(key){ try{return JSON.parse(localStorage.getItem(key)||'[]')}catch(e){return []} }
  function setHist(key,h){ localStorage.setItem(key,JSON.stringify(h)); }
  function getNick(){ return localStorage.getItem(NICK_KEY)||'小狗'; }
  function setNick(v){ localStorage.setItem(NICK_KEY,String(v||'小狗').trim()||'小狗'); }
  function getAvatarDog(){ return localStorage.getItem(AVATAR_DOG_KEY)||''; }
  function getAvatarUser(){ return localStorage.getItem(AVATAR_USER_KEY)||''; }
  function getWallpaper(){ return localStorage.getItem(WALLPAPER_KEY)||''; }
  function safeSet(k,v){
    try{ localStorage.setItem(k,v); return true; }
    catch(e){ alert('图片太大，本地存储装不下了，换张小一点的图吧'); return false; }
  }
  function notify(msg){
    try{ if(typeof toast==='function'){ toast(msg); return; } }catch(e){}
    alert(msg);
  }
  function escHtml(s){
    try{ if(typeof esc==='function') return esc(s); }catch(e){}
    return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  function fileToDataURL(file,max=400,q=0.72){
    return new Promise((res,rej)=>{
      const url=URL.createObjectURL(file);
      const img=new Image();
      img.onload=()=>{
        try{
          let w=img.width,h=img.height;
          const s=Math.min(1,max/Math.max(w,h));
          w=Math.max(1,Math.round(w*s)); h=Math.max(1,Math.round(h*s));
          const c=document.createElement('canvas');
          c.width=w; c.height=h;
          c.getContext('2d').drawImage(img,0,0,w,h);
          const data=c.toDataURL('image/jpeg',q);
          URL.revokeObjectURL(url); res(data);
        }catch(err){ URL.revokeObjectURL(url); rej(err); }
      };
      img.onerror=()=>{ URL.revokeObjectURL(url); rej(new Error('图片读取失败')); };
      img.src=url;
    });
  }

  const style=document.createElement('style');
  style.textContent=`
#confirmMask{z-index:650 !important}
#aiSettingMask{z-index:430}
#aiChatMask{z-index:450;padding:0;align-items:flex-end;justify-content:center}
#lianyuMask{z-index:460;padding:0;align-items:stretch;justify-content:center;background:rgba(20,20,20,.45)}
#lianyuSetMask{z-index:470}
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
.ai-model-row{display:flex;gap:8px;align-items:center}
.ai-model-row input{flex:1;min-width:0}
.ai-model-row .btn{flex:none;padding:9px 12px}
.ai-model-status{font-size:11px;color:var(--muted);margin-top:6px;min-height:16px;line-height:1.5}
.ai-model-pick{display:flex;flex-wrap:wrap;gap:6px;max-height:150px;overflow-y:auto;margin-top:8px;padding:8px;background:var(--bg);border:1px solid var(--surface);border-radius:10px;-webkit-overflow-scrolling:touch}
.ai-model-pick.hide{display:none}
.ai-model-chip{background:var(--card);border:1px solid var(--surface);border-radius:999px;padding:4px 10px;font-size:12px;color:var(--text);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ai-model-chip.on{border-color:var(--accent);background:var(--accent);color:var(--on-accent)}
.ai-h1-trigger{cursor:pointer;display:inline-flex;align-items:center;gap:4px;user-select:none}
.ai-h1-arrow{font-size:11px;color:var(--muted);font-weight:400}
.ai-h1-menu{position:fixed;z-index:480;background:var(--card);border:1px solid var(--surface);border-radius:12px;padding:6px;box-shadow:0 8px 24px rgba(0,0,0,.14);min-width:190px}
.ai-h1-menu.hide{display:none}
.ai-h1-menu button{display:flex;align-items:center;gap:8px;width:100%;padding:9px 10px;border-radius:8px;text-align:left;font-size:13px;color:var(--text)}
.ai-h1-menu button:active{background:var(--surface)}
.ai-h1-menu .m-sub{font-size:11px;color:var(--muted);margin-left:auto;display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border-radius:6px;background:var(--bg)}

/* 微信风 + 毛玻璃 */
.lianyu-box{width:100%;max-width:680px;height:100%;display:flex;flex-direction:column;overflow:hidden;margin:0 auto;position:relative;background-color:#dcd6cc;background-size:cover;background-position:center}
.lianyu-box::before{content:"";position:absolute;inset:0;background:rgba(255,255,255,.08);pointer-events:none;z-index:0}
.lianyu-head{display:flex;justify-content:space-between;align-items:center;padding:11px 12px;flex:none;gap:8px;position:relative;z-index:2;background:rgba(255,255,255,.42);backdrop-filter:blur(16px) saturate(130%);-webkit-backdrop-filter:blur(16px) saturate(130%);border-bottom:1px solid rgba(255,255,255,.35)}
.lianyu-head-left{display:flex;align-items:center;gap:8px;min-width:0}
.lianyu-back{width:32px;height:32px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:20px;color:#222;background:rgba(255,255,255,.35)}
.lianyu-title{font-weight:700;font-size:16px;color:#1f1f1f;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lianyu-head-btns{display:flex;gap:6px;flex:none}
.lianyu-head-btns .btn{padding:5px 10px;font-size:12px;background:rgba(255,255,255,.45);color:#1f1f1f;border:1px solid rgba(255,255,255,.4);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.lianyu-msgs{flex:1;overflow-y:auto;padding:14px 12px 20px;display:flex;flex-direction:column;gap:12px;-webkit-overflow-scrolling:touch;position:relative;z-index:1}
.wx-row{display:flex;align-items:flex-start;gap:8px;max-width:100%}
.wx-row.left{justify-content:flex-start}
.wx-row.right{justify-content:flex-end}
.wx-avatar{width:38px;height:38px;border-radius:7px;flex:none;display:flex;align-items:center;justify-content:center;overflow:hidden;font-size:16px;font-weight:700;color:#333;background:rgba(255,255,255,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.45);cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.08)}
.wx-avatar img{width:100%;height:100%;object-fit:cover;display:block}
.wx-bubbles{display:flex;flex-direction:column;gap:6px;max-width:76%;min-width:0}
.wx-row.right .wx-bubbles{align-items:flex-end}
.wx-bubble{padding:9px 12px;font-size:14px;line-height:1.65;white-space:pre-wrap;word-break:break-word;position:relative;border:1px solid rgba(255,255,255,.45);box-shadow:0 2px 10px rgba(0,0,0,.07);backdrop-filter:blur(14px) saturate(130%);-webkit-backdrop-filter:blur(14px) saturate(130%)}
.wx-bubble.left{background:rgba(255,255,255,.6);color:#1f1f1f;border-radius:4px 14px 14px 14px}
.wx-bubble.right{background:rgba(149,236,105,.62);color:#12240b;border-radius:14px 4px 14px 14px}
.wx-bubble.left::before,.wx-bubble.right::before{content:"";position:absolute;top:12px;width:8px;height:8px;transform:rotate(45deg);background:inherit;border:inherit;border-left:none;border-bottom:none}
.wx-bubble.left::before{left:-5px;border-right:none;border-top:none;border-left:inherit;border-bottom:inherit;transform:rotate(-45deg)}
.wx-bubble.right::before{right:-5px;border-right:none;border-bottom:none;transform:rotate(45deg)}
.wx-bubble .ai-read{display:inline-block;margin-left:6px;font-size:11px;opacity:.65;background:none;padding:0}
.lianyu-quick{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;flex:none;-webkit-overflow-scrolling:touch;position:relative;z-index:2;background:rgba(255,255,255,.28);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
.lianyu-quick button{flex:none;font-size:12px;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.55);color:#222;border:1px solid rgba(255,255,255,.45);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.lianyu-input-row{display:flex;gap:8px;padding:9px 10px 14px;flex:none;align-items:flex-end;position:relative;z-index:2;background:rgba(255,255,255,.42);backdrop-filter:blur(16px) saturate(130%);-webkit-backdrop-filter:blur(16px) saturate(130%);border-top:1px solid rgba(255,255,255,.35)}
.lianyu-input-row textarea{flex:1;min-height:42px;max-height:110px;resize:none;padding:9px 12px;line-height:1.5;background:rgba(255,255,255,.68);border:1px solid rgba(255,255,255,.55);border-radius:10px;color:#1f1f1f}
.lianyu-input-row .btn{flex:none;padding:10px 16px;border-radius:10px;background:rgba(149,236,105,.78);color:#10240a;font-weight:700;border:1px solid rgba(255,255,255,.45)}

/* 小狗备注/壁纸设置弹窗 */
.lianyu-set-row{display:flex;align-items:center;gap:10px;margin-bottom:10px;padding:10px;border-radius:12px;background:var(--bg);border:1px solid var(--surface)}
.lianyu-set-row .set-avatar{width:46px;height:46px;border-radius:8px;overflow:hidden;display:flex;align-items:center;justify-content:center;background:var(--surface);flex:none;font-size:18px}
.lianyu-set-row .set-avatar img{width:100%;height:100%;object-fit:cover}
.lianyu-set-row .set-main{flex:1;min-width:0}
.lianyu-set-row .set-name{font-size:13px;font-weight:600}
.lianyu-set-row .set-desc{font-size:11px;color:var(--muted);margin-top:2px}
.lianyu-set-row .btn{flex:none;padding:7px 12px;font-size:12px}
`;
  document.head.appendChild(style);

  /* 顶部菜单入口：训练计划 ▾ */
  const h1=document.querySelector('.top-left h1')||document.querySelector('h1');
  let menu=null;
  if(h1 && !h1.dataset.aiMenuInit){
    h1.dataset.aiMenuInit='1';
    h1.classList.add('ai-h1-trigger');
    h1.innerHTML='训练计划 <span class="ai-h1-arrow">▾</span>';
    menu=document.createElement('div');
    menu.className='ai-h1-menu hide';
    menu.id='aiH1Menu';
    menu.innerHTML=`
      <button type="button" data-menu="lianyu"><span>💬 恋与肌肉</span><span class="m-sub" id="menuDogNick">小狗 ✎</span></button>
      <button type="button" data-menu="settings"><span>⚙️ AI 设置</span></button>`;
    document.body.appendChild(menu);
    h1.addEventListener('click',e=>{
      e.stopPropagation();
      if(!menu.classList.contains('hide')){ menu.classList.add('hide'); return; }
      const nickEl=document.getElementById('menuDogNick');
      if(nickEl) nickEl.textContent=getNick()+' ✎';
      const r=h1.getBoundingClientRect();
      menu.style.left=Math.max(8,Math.min(r.left,window.innerWidth-210))+'px';
      menu.style.top=(r.bottom+8)+'px';
      menu.classList.remove('hide');
    });
    menu.addEventListener('click',e=>{
      const sub=e.target.closest('#menuDogNick');
      if(sub){
        e.stopPropagation();
        editDogNick();
        return;
      }
      const b=e.target.closest('[data-menu]');
      if(!b) return;
      menu.classList.add('hide');
      if(b.dataset.menu==='lianyu') openLianyu();
      if(b.dataset.menu==='settings') openSettings();
    });
    document.addEventListener('click',e=>{
      if(menu.classList.contains('hide')) return;
      if(menu.contains(e.target)||h1.contains(e.target)) return;
      menu.classList.add('hide');
    });
  }

  function editDogNick(){
    const cur=getNick();
    const v=prompt('给小狗的备注：',cur);
    if(v===null) return;
    setNick(v);
    const nickEl=document.getElementById('menuDogNick');
    if(nickEl) nickEl.textContent=getNick()+' ✎';
    const title=document.getElementById('lianyuTitle');
    if(title) title.textContent=getNick();
    notify('备注已更新');
  }

  /* AI 设置弹窗 */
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
        <div class="field">
          <label>模型名</label>
          <div class="ai-model-row">
            <input id="aiModel" placeholder="gpt-4o-mini 或你的模型名" list="aiModelList">
            <button class="btn ghost" id="aiFetchModels" type="button">拉取模型</button>
          </div>
          <datalist id="aiModelList"></datalist>
          <div class="ai-model-status" id="aiModelStatus"></div>
          <div class="ai-model-pick hide" id="aiModelPick"></div>
        </div>
        <div class="field">
          <label>角色卡（SillyTavern 导出 JSON，可选，糯叽机可跳过）</label>
          <div class="file-row">
            <button class="btn ghost" id="aiCardPick">选择 JSON</button>
            <span class="file-hint" id="aiCardName">未导入</span>
            <input type="file" id="aiCardFile" accept="application/json,.json" hidden>
          </div>
        </div>
        <div class="field">
          <label>长期记忆 / 人设（把健身版角色设定粘贴到这里）</label>
          <textarea id="aiMemory" placeholder="例如：你的名字是杓……"></textarea>
        </div>
        <div class="row-btns">
          <button class="btn" id="aiCfgSave">保存设置</button>
          <button class="btn ghost" id="aiClearHist">清空当天快聊</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(settings);

  /* 训练中快速聊天 */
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

  /* 恋与肌肉 微信风全屏聊天 */
  const lianyuMask=document.createElement('div');
  lianyuMask.className='mask hide';
  lianyuMask.id='lianyuMask';
  lianyuMask.innerHTML=`
    <div class="lianyu-box" id="lianyuBox">
      <div class="lianyu-head">
        <div class="lianyu-head-left">
          <button class="lianyu-back" id="lianyuClose" type="button">‹</button>
          <div class="lianyu-title" id="lianyuTitle">小狗</div>
        </div>
        <div class="lianyu-head-btns">
          <button class="btn ghost" id="lianyuSettingBtn" type="button">···</button>
        </div>
      </div>
      <div class="lianyu-msgs" id="lianyuMsgs"></div>
      <div class="lianyu-quick" id="lianyuQuick">
        <button data-quick="不想练，哄哄我。">哄哄我</button>
        <button data-quick="陪我制定一下训练计划，先问我的目标、可用器械和时间。">制定训练计划</button>
        <button data-quick="帮我制定训练日的饮食建议，先问我忌口和目标。">饮食建议</button>
        <button data-quick="看看我今天的训练计划，给我点建议。">看今日计划</button>
        <button data-quick="夸夸我。">夸夸我</button>
      </div>
      <div class="lianyu-input-row">
        <textarea id="lianyuInput" placeholder="跟他说点什么…"></textarea>
        <button class="btn" id="lianyuSend" type="button">发送</button>
      </div>
    </div>`;
  document.body.appendChild(lianyuMask);

  /* 恋与肌肉设置弹窗 */
  const lianyuSet=document.createElement('div');
  lianyuSet.className='mask hide';
  lianyuSet.id='lianyuSetMask';
  lianyuSet.innerHTML=`
    <div class="modal small">
      <div class="bar">
        <span>小狗与聊天页</span>
        <button class="btn ghost" id="lianyuSetClose">关闭</button>
      </div>
      <div class="modal-body">
        <div class="field">
          <label>小狗备注（顶部和菜单显示）</label>
          <div class="ai-model-row">
            <input id="lianyuNickInput" placeholder="小狗">
            <button class="btn ghost" id="lianyuNickSave" type="button">保存</button>
          </div>
        </div>
        <div class="lianyu-set-row">
          <div class="set-avatar" id="setAvatarDogPreview">🐶</div>
          <div class="set-main">
            <div class="set-name">小狗头像</div>
            <div class="set-desc">点击更换，也可以直接点聊天里的头像</div>
          </div>
          <button class="btn ghost" id="setAvatarDogBtn" type="button">换</button>
        </div>
        <div class="lianyu-set-row">
          <div class="set-avatar" id="setAvatarUserPreview">安</div>
          <div class="set-main">
            <div class="set-name">我的头像</div>
            <div class="set-desc">右侧气泡头像</div>
          </div>
          <button class="btn ghost" id="setAvatarUserBtn" type="button">换</button>
        </div>
        <div class="lianyu-set-row">
          <div class="set-avatar" id="setWallpaperPreview">🖼</div>
          <div class="set-main">
            <div class="set-name">聊天壁纸</div>
            <div class="set-desc">壁纸上方为毛玻璃质感</div>
          </div>
          <button class="btn ghost" id="setWallpaperBtn" type="button">换</button>
        </div>
        <div class="row-btns">
          <button class="btn ghost" id="setWallpaperClear" type="button">清除壁纸</button>
          <button class="btn ghost" id="lianyuSetClearHist" type="button">清空聊天</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(lianyuSet);

  const hiddenAvatarFile=document.createElement('input');
  hiddenAvatarFile.type='file'; hiddenAvatarFile.accept='image/*'; hiddenAvatarFile.style.display='none';
  document.body.appendChild(hiddenAvatarFile);
  const hiddenWallpaperFile=document.createElement('input');
  hiddenWallpaperFile.type='file'; hiddenWallpaperFile.accept='image/*'; hiddenWallpaperFile.style.display='none';
  document.body.appendChild(hiddenWallpaperFile);
  let avatarTarget='dog';

  /* 训练中 AI 按钮 */
  const trainHeader=document.querySelector('.train-header');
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
      openQuickChat();
    };
    const closeBtn=document.getElementById('trainCloseBtn');
    if(closeBtn) trainHeader.insertBefore(btn, closeBtn);
    else trainHeader.appendChild(btn);
  }

  /* 今日总结“和 TA 聊聊”按钮 */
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
    document.getElementById('aiModelStatus').textContent='';
    document.getElementById('aiModelPick').classList.add('hide');
    document.getElementById('aiModelPick').innerHTML='';
    document.getElementById('aiModelList').innerHTML='';
  }
  function openSettings(){ loadSettingsUI(); settings.classList.remove('hide'); }
  function closeSettings(){ settings.classList.add('hide'); }

  document.getElementById('aiCfgClose').onclick=closeSettings;
  settings.addEventListener('click',e=>{ if(e.target===settings) closeSettings(); });

  document.getElementById('aiCfgSave').onclick=()=>{
    const cfg={
      baseURL:document.getElementById('aiBase').value.trim(),
      key:document.getElementById('aiKey').value.trim(),
      model:document.getElementById('aiModel').value.trim()
    };
    setCfg(cfg);
    setMem(document.getElementById('aiMemory').value);
    notify('AI 设置已保存');
  };

  function modelEndpointCandidates(base){
    base=String(base||'').trim().replace(/\/+$/,'');
    const list=[];
    if(/\/chat\/completions$/i.test(base)) list.push(base.replace(/\/chat\/completions$/i,'')+'/models');
    else if(/\/models$/i.test(base)) list.push(base);
    else if(/\/v1$/i.test(base)) list.push(base+'/models');
    else { list.push(base+'/v1/models'); list.push(base+'/models'); }
    return [...new Set(list)];
  }
  function extractModelIds(data){
    let arr=null;
    if(Array.isArray(data)) arr=data;
    else if(data&&Array.isArray(data.data)) arr=data.data;
    else if(data&&Array.isArray(data.models)) arr=data.models;
    else if(data&&data.data&&Array.isArray(data.data.models)) arr=data.data.models;
    if(!arr) return [];
    const ids=[]; const seen=new Set();
    arr.forEach(item=>{
      let id='';
      if(typeof item==='string') id=item;
      else if(item&&typeof item==='object') id=item.id||item.name||item.model||'';
      id=String(id||'').trim();
      if(id&&!seen.has(id)){ seen.add(id); ids.push(id); }
    });
    return ids;
  }
  function renderModelChips(models){
    const dl=document.getElementById('aiModelList');
    const pick=document.getElementById('aiModelPick');
    const current=document.getElementById('aiModel').value.trim();
    dl.innerHTML=models.map(m=>`<option value="${escHtml(m)}"></option>`).join('');
    pick.innerHTML=models.map(m=>`<button type="button" class="ai-model-chip ${m===current?'on':''}" data-model="${escHtml(m)}">${escHtml(m)}</button>`).join('');
    pick.classList.remove('hide');
  }
  document.getElementById('aiModelPick').addEventListener('click',e=>{
    const b=e.target.closest('[data-model]'); if(!b) return;
    document.getElementById('aiModel').value=b.dataset.model;
    document.querySelectorAll('#aiModelPick .ai-model-chip').forEach(x=>x.classList.toggle('on',x===b));
    document.getElementById('aiModelStatus').textContent='已选择：'+b.dataset.model;
  });
  document.getElementById('aiModel').addEventListener('input',()=>{
    const v=document.getElementById('aiModel').value.trim();
    document.querySelectorAll('#aiModelPick .ai-model-chip').forEach(x=>x.classList.toggle('on',x.dataset.model===v));
  });
  document.getElementById('aiFetchModels').onclick=async ()=>{
    const base=document.getElementById('aiBase').value.trim();
    const key=document.getElementById('aiKey').value.trim();
    const statusEl=document.getElementById('aiModelStatus');
    const pick=document.getElementById('aiModelPick');
    const btn=document.getElementById('aiFetchModels');
    if(!base){ statusEl.textContent='请先填写 Base URL'; notify('请先填写 Base URL'); return; }
    const candidates=modelEndpointCandidates(base);
    const oldText=btn.textContent;
    btn.disabled=true; btn.textContent='拉取中…';
    statusEl.textContent='正在请求模型列表…';
    let lastErr=''; let models=null;
    for(const url of candidates){
      const ctrl=(typeof AbortController!=='undefined')?new AbortController():null;
      const timer=ctrl?setTimeout(()=>ctrl.abort(),15000):null;
      try{
        const headers={'Accept':'application/json'};
        if(key) headers['Authorization']='Bearer '+key;
        const opts={method:'GET',headers};
        if(ctrl) opts.signal=ctrl.signal;
        const res=await fetch(url,opts);
        if(timer) clearTimeout(timer);
        if(!res.ok){
          const txt=await res.text().catch(()=> '');
          lastErr='HTTP '+res.status+' '+txt.slice(0,120);
          continue;
        }
        const data=await res.json();
        const ids=extractModelIds(data);
        if(ids.length){ models=ids; break; }
        lastErr='返回里没有模型列表';
      }catch(err){
        if(timer) clearTimeout(timer);
        lastErr=(err&&err.name==='AbortError')?'请求超时':((err&&err.message)||'网络错误');
      }
    }
    btn.disabled=false; btn.textContent=oldText;
    if(!models||!models.length){
      pick.classList.add('hide'); pick.innerHTML='';
      statusEl.textContent='拉取失败：'+lastErr+'。可手动填模型名；并确认 API 支持 /models 且允许跨域。';
      return;
    }
    renderModelChips(models);
    statusEl.textContent='已拉取 '+models.length+' 个模型，点下方选择';
  };

  document.getElementById('aiCardPick').onclick=()=>document.getElementById('aiCardFile').click();
  document.getElementById('aiCardFile').onchange=e=>{
    const f=e.target.files[0]; if(!f) return;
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
        notify('角色卡已导入');
      }catch(err){
        alert('角色卡 JSON 解析失败：'+err.message+'\n如果是 PNG 角色卡，请先在酒馆里导出 JSON。');
      }
    };
    r.readAsText(f); e.target.value='';
  };

  document.getElementById('aiClearHist').onclick=()=>{
    if(!confirm('清空当天的 AI 快聊记录？')) return;
    setHist(histKey(),[]);
    notify('已清空当天快聊');
  };

  /* 拆成一句话一个气泡 */
  function splitBubbles(text){
    const s=String(text||'').replace(/\r/g,'').trim();
    if(!s) return [];
    const out=[];
    s.split(/\n+/).forEach(line=>{
      const t=line.trim(); if(!t) return;
      let buf='';
      for(let i=0;i<t.length;i++){
        const ch=t[i];
        buf+=ch;
        if('。！？!?'.includes(ch)){
          if(buf.trim()) out.push(buf.trim());
          buf='';
        }
      }
      if(buf.trim()) out.push(buf.trim());
    });
    return out.length?out:[s];
  }

  function avatarInner(kind){
    if(kind==='dog'){
      const img=getAvatarDog();
      return img?`<img src="${img}" alt="">`:'🐶';
    } else {
      const img=getAvatarUser();
      return img?`<img src="${img}" alt="">`:'安';
    }
  }

  function renderQuickMsgs(el, hist){
    if(!hist.length){
      const card=getCard();
      const hello=(card&&card.first_mes)?card.first_mes:'准备好了，今天练什么？';
      el.innerHTML=`<div class="ai-msg assistant">${escHtml(hello)}</div>`;
      return;
    }
    let html='';
    hist.forEach((m,idx)=>{
      if(m.role==='user'){
        html+=`<div class="ai-msg user">${escHtml(m.content)}</div>`;
      } else {
        splitBubbles(m.content).forEach((b,bi)=>{
          html+=`<div class="ai-msg assistant">${escHtml(b)}<button class="ai-read" data-msg="${idx}" data-bubble="${bi}">🔊</button></div>`;
        });
      }
    });
    el.innerHTML=html;
    el.scrollTop=el.scrollHeight;
  }

  function renderLianyuMsgs(){
    const el=document.getElementById('lianyuMsgs');
    const hist=getHist(LIANYU_HIST_KEY);
    if(!hist.length){
      el.innerHTML=`
        <div class="wx-row left">
          <div class="wx-avatar" data-upload-avatar="dog">${avatarInner('dog')}</div>
          <div class="wx-bubbles">
            <div class="wx-bubble left">今天不想练也没关系，过来跟我说说。</div>
          </div>
        </div>`;
      return;
    }
    let html='';
    let i=0;
    while(i<hist.length){
      const m=hist[i];
      if(m.role==='user'){
        html+=`<div class="wx-row right">
          <div class="wx-bubbles"><div class="wx-bubble right">${escHtml(m.content)}</div></div>
          <div class="wx-avatar" data-upload-avatar="user">${avatarInner('user')}</div>
        </div>`;
        i++;
      } else {
        const bubbles=splitBubbles(m.content);
        let inner='';
        bubbles.forEach((b,bi)=>{
          inner+=`<div class="wx-bubble left">${escHtml(b)}<button class="ai-read" data-msg="${i}" data-bubble="${bi}">🔊</button></div>`;
        });
        html+=`<div class="wx-row left">
          <div class="wx-avatar" data-upload-avatar="dog">${avatarInner('dog')}</div>
          <div class="wx-bubbles">${inner}</div>
        </div>`;
        i++;
      }
    }
    el.innerHTML=html;
    el.scrollTop=el.scrollHeight;
  }

  function handleReadClick(e, hist){
    const b=e.target.closest('.ai-read'); if(!b) return;
    const m=hist[+b.dataset.msg]; if(!m) return;
    const bubbles=splitBubbles(m.content);
    const text=bubbles[+b.dataset.bubble]||m.content;
    if(typeof speak==='function') speak(text);
  }

  /* 快速聊天 */
  function openQuickChat(){
    const card=getCard();
    document.getElementById('aiChatTitle').textContent=card?(card.name||'训练搭子'):'训练搭子';
    const hist=getHist(histKey());
    renderQuickMsgs(document.getElementById('aiChatMsgs'), hist);
    chatMask.classList.remove('hide');
    setTimeout(()=>{ const inp=document.getElementById('aiChatInput'); if(inp) inp.focus(); },80);
  }
  function closeQuickChat(){ chatMask.classList.add('hide'); }
  document.getElementById('aiChatClose').onclick=closeQuickChat;
  chatMask.addEventListener('click',e=>{ if(e.target===chatMask) closeQuickChat(); });
  document.getElementById('aiChatClear').onclick=()=>{
    if(!confirm('清空当天的 AI 快聊记录？')) return;
    setHist(histKey(),[]);
    renderQuickMsgs(document.getElementById('aiChatMsgs'), []);
  };
  document.getElementById('aiChatMsgs').addEventListener('click',e=>{
    handleReadClick(e, getHist(histKey()));
  });

  /* 恋与肌肉 */
  function applyLianyuVisuals(){
    const box=document.getElementById('lianyuBox');
    const wp=getWallpaper();
    if(wp){
      box.style.backgroundImage=`url("${wp}")`;
    } else {
      box.style.backgroundImage='linear-gradient(135deg,#f1efe9,#e5e1d8 55%,#d6cfc3)';
    }
    document.getElementById('lianyuTitle').textContent=getNick();
  }
  function openLianyu(){
    applyLianyuVisuals();
    renderLianyuMsgs();
    lianyuMask.classList.remove('hide');
  }
  function closeLianyu(){ lianyuMask.classList.add('hide'); }

  document.getElementById('lianyuClose').onclick=closeLianyu;
  document.getElementById('lianyuSettingBtn').onclick=openLianyuSet;
  document.getElementById('lianyuMsgs').addEventListener('click',e=>{
    const av=e.target.closest('[data-upload-avatar]');
    if(av){
      avatarTarget=av.dataset.uploadAvatar==='user'?'user':'dog';
      hiddenAvatarFile.click();
      return;
    }
    handleReadClick(e, getHist(LIANYU_HIST_KEY));
  });
  document.getElementById('lianyuQuick').addEventListener('click',e=>{
    const b=e.target.closest('[data-quick]'); if(!b) return;
    const inp=document.getElementById('lianyuInput');
    inp.value=b.dataset.quick;
    inp.focus();
    inp.setSelectionRange(inp.value.length,inp.value.length);
  });

  /* 恋与肌肉设置 */
  function renderSetPreviews(){
    document.getElementById('lianyuNickInput').value=getNick();
    const dog=getAvatarDog();
    document.getElementById('setAvatarDogPreview').innerHTML=dog?`<img src="${dog}" alt="">`:'🐶';
    const user=getAvatarUser();
    document.getElementById('setAvatarUserPreview').innerHTML=user?`<img src="${user}" alt="">`:'安';
    const wp=getWallpaper();
    document.getElementById('setWallpaperPreview').innerHTML=wp?`<img src="${wp}" alt="">`:'🖼';
  }
  function openLianyuSet(){
    renderSetPreviews();
    lianyuSet.classList.remove('hide');
  }
  function closeLianyuSet(){ lianyuSet.classList.add('hide'); }
  document.getElementById('lianyuSetClose').onclick=closeLianyuSet;
  lianyuSet.addEventListener('click',e=>{ if(e.target===lianyuSet) closeLianyuSet(); });

  document.getElementById('lianyuNickSave').onclick=()=>{
    setNick(document.getElementById('lianyuNickInput').value);
    applyLianyuVisuals();
    const nickEl=document.getElementById('menuDogNick');
    if(nickEl) nickEl.textContent=getNick()+' ✎';
    notify('小狗备注已保存');
  };
  document.getElementById('setAvatarDogBtn').onclick=()=>{ avatarTarget='dog'; hiddenAvatarFile.click(); };
  document.getElementById('setAvatarUserBtn').onclick=()=>{ avatarTarget='user'; hiddenAvatarFile.click(); };
  document.getElementById('setWallpaperBtn').onclick=()=>hiddenWallpaperFile.click();
  document.getElementById('setWallpaperClear').onclick=()=>{
    localStorage.removeItem(WALLPAPER_KEY);
    applyLianyuVisuals();
    renderSetPreviews();
    notify('壁纸已清除');
  };
  document.getElementById('lianyuSetClearHist').onclick=()=>{
    if(!confirm('清空恋与肌肉的聊天记录？')) return;
    setHist(LIANYU_HIST_KEY,[]);
    renderLianyuMsgs();
    notify('聊天记录已清空');
  };

  hiddenAvatarFile.onchange=async e=>{
    const f=e.target.files[0]; if(!f) return;
    try{
      const data=await fileToDataURL(f,180,0.82);
      const key=avatarTarget==='user'?AVATAR_USER_KEY:AVATAR_DOG_KEY;
      if(safeSet(key,data)){
        renderLianyuMsgs();
        renderSetPreviews();
        notify('头像已更换');
      }
    }catch(err){ alert('头像读取失败'); }
    e.target.value='';
  };
  hiddenWallpaperFile.onchange=async e=>{
    const f=e.target.files[0]; if(!f) return;
    try{
      const data=await fileToDataURL(f,900,0.72);
      if(safeSet(WALLPAPER_KEY,data)){
        applyLianyuVisuals();
        renderSetPreviews();
        notify('壁纸已更换');
      }
    }catch(err){ alert('壁纸读取失败'); }
    e.target.value='';
  };

  function todaySummary(){
    if(typeof db==='undefined'||!db||!db.plans||!db.plans[sel]) return '今天还没有安排训练。';
    const lines=[];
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

  function actionLibrarySummary(){
    if(typeof db==='undefined'||!db.ex) return '';
    const names=Object.values(db.ex).slice(0,80).map(e=>e.name).filter(Boolean);
    return names.length?'动作库里已有动作：'+names.join('、'):'动作库暂无动作。';
  }

  function buildSystem(mode){
    const card=getCard();
    const parts=[];
    if(card){
      parts.push(`你是${card.name||'训练搭子'}。你要陪用户，语气和设定如下。`);
      if(card.system_prompt) parts.push('【角色系统提示】\n'+card.system_prompt);
      if(card.description) parts.push('【角色描述】\n'+card.description);
      if(card.personality) parts.push('【性格】\n'+card.personality);
      if(card.scenario) parts.push('【场景】\n'+card.scenario);
      if(card.mes_example) parts.push('【对话示例】\n'+card.mes_example);
    } else {
      parts.push('你是用户的训练搭子。');
    }
    const mem=getMem();
    if(mem.trim()) parts.push('【长期记忆与人设（优先遵循，与上面冲突时以这里为准）】\n'+mem.trim());
    parts.push('【今天训练】\n'+todaySummary());

    if(mode==='lianyu'){
      parts.push('【当前模式：恋与肌肉】');
      parts.push('【用户对小狗的备注】'+getNick());
      parts.push('- 这里不是倒计时界面，你可以多说几句（通常4～8句），可以分短段。');
      parts.push('- 我会偶尔不想练、想让你哄我，或者想让你陪我制定训练计划和饮食建议。先接住我的情绪，再给建议，不要一上来就催我训练。');
      parts.push('- 制定训练计划时：先问我的目标、器械、时间和伤病；再给热身/正式/冷身、组数次数和频率建议。'+actionLibrarySummary());
      parts.push('- 制定饮食建议时：先问我的目标、忌口和作息，再给日常可执行的建议；涉及疾病、极端节食要提醒我找专业人士。');
      parts.push('- 保持角色语气：嘴欠但心软、傲气、护食、偶尔吃醋，对我宠一点。');
      parts.push('- 输出尽量短句分段，方便我拆成聊天气泡。');
    } else {
      parts.push('【当前模式：训练中快聊】');
      parts.push('【要求】回复简短、口语化。训练中不要长篇大论。不要编造用户没做过的训练。');
    }
    return parts.join('\n\n');
  }

  async function callAI(hist, mode){
    const cfg=getCfg();
    if(!cfg.baseURL||!cfg.key||!cfg.model) throw new Error('请先在 AI 设置里填写 Base URL、Key、模型名');
    let url=cfg.baseURL.trim().replace(/\/+$/,'');
    if(!/\/chat\/completions$/.test(url)){
      if(/\/v1$/.test(url)) url+='/chat/completions';
      else url+='/v1/chat/completions';
    }
    const messages=[{role:'system',content:buildSystem(mode)}];
    const limit=mode==='lianyu'?20:12;
    hist.slice(-limit).forEach(m=>messages.push({role:m.role,content:m.content}));
    const res=await fetch(url,{
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+cfg.key},
      body:JSON.stringify({
        model:cfg.model,
        messages,
        temperature:mode==='lianyu'?0.9:0.8,
        max_tokens:mode==='lianyu'?900:500
      })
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

  async function sendMsg(mode){
    const isLianyu=mode==='lianyu';
    const inp=document.getElementById(isLianyu?'lianyuInput':'aiChatInput');
    const btn=document.getElementById(isLianyu?'lianyuSend':'aiChatSend');
    const text=inp.value.trim();
    if(!text) return;
    const key=isLianyu?LIANYU_HIST_KEY:histKey();
    const hist=getHist(key);
    hist.push({role:'user',content:text,ts:Date.now()});
    setHist(key,hist);
    inp.value='';
    if(isLianyu) renderLianyuMsgs();
    else renderQuickMsgs(document.getElementById('aiChatMsgs'),hist);
    btn.disabled=true; btn.textContent='…';
    try{
      const reply=await callAI(hist,mode);
      hist.push({role:'assistant',content:reply,ts:Date.now()});
      setHist(key,hist);
      if(isLianyu) renderLianyuMsgs();
      else renderQuickMsgs(document.getElementById('aiChatMsgs'),hist);
    }catch(err){
      alert('AI 调用失败：'+err.message);
    }finally{
      btn.disabled=false; btn.textContent='发送';
    }
  }

  document.getElementById('aiChatSend').onclick=()=>sendMsg('quick');
  document.getElementById('aiChatInput').addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); sendMsg('quick'); }
  });
  document.getElementById('lianyuSend').onclick=()=>sendMsg('lianyu');
  document.getElementById('lianyuInput').addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); sendMsg('lianyu'); }
  });

  const afterBtn=document.getElementById('aiAfterBtn');
  if(afterBtn) afterBtn.onclick=()=>openLianyu();

  window.__fitnessAI={
    openLianyu,closeLianyu,openQuickChat,closeQuickChat,openSettings,
    openLianyuSet,closeLianyuSet,getCfg,getCard,getNick
  };
})();