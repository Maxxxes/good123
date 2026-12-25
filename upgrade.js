(function(){
  if(document.getElementById('upUpgradeLoaded')) return;

  /* ================= 数据初始化 ================= */
  if(!db.water) db.water = {};
  if(!db.bodyLogs) db.bodyLogs = [];
  if(!db.profile) db.profile = {height:165,targetWater:8,goalWeight:''};
  if(!db.favEx) db.favEx = [];
  try{ save(); }catch(e){}

  /* ================= 样式注入 ================= */
  const style = document.createElement('style');
  style.id = 'upUpgradeLoaded';
  style.textContent = `
/* 夜览模式 */
body[data-night="1"]{
  --bg:#1d1c1a; --card:#272522; --surface:#34302b; --line:#4b453d;
  --muted:#8d857a; --accent:#d6b483; --on-accent:#1d1c1a;
  --text:#efe9df; --sub:#bcb3a6;
}
body[data-night="1"] .start-train-btn{
  background:linear-gradient(135deg,#d6b483,#a98656);color:#1d1c1a;
  box-shadow:0 6px 18px rgba(0,0,0,.35);
}
body[data-night="1"] .train-box{background:var(--bg)}
body[data-night="1"] .pause-panel{background:rgba(29,28,26,.97)}
body[data-night="1"] .done-text{
  background:linear-gradient(135deg,#f0d7a8,#d6b483);
  -webkit-background-clip:text;background-clip:text;color:transparent;
}
body{transition:background .25s ease,color .25s ease}

/* 精致卡片 */
.card{
  background:linear-gradient(180deg,var(--card),color-mix(in srgb,var(--card) 92%,var(--surface)));
  box-shadow:0 8px 26px rgba(59,57,54,.07);
}
.row-item{
  box-shadow:0 2px 10px rgba(0,0,0,.03);
}
.row-item:active{transform:scale(.985)}

/* 快捷胶囊栏 */
.up-quick-bar{
  display:flex;gap:8px;overflow-x:auto;padding:2px 0 12px;
  -webkit-overflow-scrolling:touch;scrollbar-width:none;
}
.up-quick-bar::-webkit-scrollbar{display:none}
.up-pill{
  flex:none;background:var(--card);border:1px solid var(--surface);
  color:var(--text);border-radius:999px;padding:8px 14px;
  font-size:13px;font-weight:600;white-space:nowrap;
  box-shadow:0 3px 10px rgba(0,0,0,.04);
  transition:transform .14s ease,background .2s ease,box-shadow .2s ease;
}
.up-pill:active{transform:scale(.95);background:var(--surface)}
.up-pill.primary{
  background:var(--accent);color:var(--on-accent);border-color:var(--accent);
}

/* 首页仪表盘 */
.up-dash{
  display:grid;grid-template-columns:1fr;gap:12px;margin-bottom:14px;
}
@media(min-width:520px){
  .up-dash{grid-template-columns:1fr 1fr}
}
.up-card{
  background:var(--card);border:1px solid var(--surface);border-radius:18px;
  padding:14px;box-shadow:0 6px 20px rgba(59,57,54,.06);
  position:relative;overflow:hidden;
}
.up-card-head{
  display:flex;align-items:center;justify-content:space-between;
  gap:8px;margin-bottom:10px;
}
.up-card-title{font-size:14px;font-weight:800;display:flex;align-items:center;gap:6px}
.up-card-sub{font-size:11px;color:var(--muted)}

/* 饮水 */
.up-water-cups{
  display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 10px;
}
.up-cup{
  width:30px;height:36px;border-radius:8px 8px 10px 10px;
  border:1.5px solid var(--line);background:var(--bg);
  display:flex;align-items:center;justify-content:center;
  font-size:14px;color:var(--muted);transition:all .18s ease;
  position:relative;overflow:hidden;
}
.up-cup.on{
  background:linear-gradient(180deg,#9bd3f0,#5fa8d3);
  border-color:#5fa8d3;color:#fff;
  box-shadow:0 4px 12px rgba(95,168,211,.35);
  transform:translateY(-2px);
}
.up-water-bar{
  height:8px;border-radius:999px;background:var(--surface);overflow:hidden;margin-bottom:8px;
}
.up-water-bar i{
  display:block;height:100%;width:0;border-radius:999px;
  background:linear-gradient(90deg,#7bc4e8,#4a96c7);
  transition:width .25s ease;
}
.up-water-btns{display:flex;gap:8px;flex-wrap:wrap}
.up-mini-btn{
  border:1px solid var(--surface);background:var(--bg);color:var(--text);
  border-radius:10px;padding:7px 11px;font-size:12px;font-weight:600;
}
.up-mini-btn:active{transform:scale(.96);background:var(--surface)}
.up-mini-btn.accent{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}

/* 身体速览 */
.up-body-metrics{display:flex;gap:10px;flex-wrap:wrap}
.up-metric{
  flex:1;min-width:82px;background:var(--bg);border:1px solid var(--surface);
  border-radius:12px;padding:9px 10px;text-align:center;
}
.up-metric b{display:block;font-size:17px;font-weight:800;font-variant-numeric:tabular-nums}
.up-metric span{font-size:10px;color:var(--muted);display:block;margin-top:2px}
.up-trend-up{color:#b85c5c}
.up-trend-down{color:#4f8f6b}

/* 通用弹窗 */
#upStatsMask,#upBodyMask,#upTimerMask,#upReportMask{z-index:620}
.up-modal-body{padding:0 16px 16px;overflow-y:auto;-webkit-overflow-scrolling:touch}
.up-grid-4{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:12px}
@media(min-width:420px){.up-grid-4{grid-template-columns:repeat(4,1fr)}}
.up-stat-box{
  background:var(--bg);border:1px solid var(--surface);border-radius:12px;
  padding:10px 8px;text-align:center;
}
.up-stat-box b{display:block;font-size:18px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--text)}
.up-stat-box span{font-size:10px;color:var(--muted);margin-top:2px;display:block}

/* 柱状图 */
.up-chart{
  background:var(--bg);border:1px solid var(--surface);border-radius:14px;
  padding:12px;margin-bottom:12px;
}
.up-bars{
  display:flex;align-items:flex-end;gap:3px;height:110px;padding-top:10px;
}
.up-bar-col{
  flex:1;min-width:10px;display:flex;flex-direction:column;align-items:center;
  justify-content:flex-end;height:100%;gap:3px;
}
.up-bar{
  width:100%;max-width:18px;border-radius:6px 6px 3px 3px;
  background:linear-gradient(180deg,var(--accent),color-mix(in srgb,var(--accent) 60%,#fff));
  min-height:2px;transition:height .3s ease;position:relative;
}
.up-bar.zero{background:var(--surface)}
.up-bar-val{font-size:8px;color:var(--muted);min-height:10px;line-height:1}
.up-bar-lbl{font-size:8px;color:var(--muted);white-space:nowrap;transform:scale(.9)}

/* 部位分布条 */
.up-dist-row{display:flex;align-items:center;gap:8px;margin-bottom:8px;font-size:12px}
.up-dist-name{width:42px;flex:none;color:var(--sub)}
.up-dist-track{flex:1;height:8px;border-radius:999px;background:var(--surface);overflow:hidden}
.up-dist-fill{height:100%;border-radius:999px;background:var(--accent);width:0;transition:width .35s ease}
.up-dist-num{width:42px;text-align:right;color:var(--muted);font-variant-numeric:tabular-nums;flex:none}

/* PR 与徽章 */
.up-pr-item{
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  padding:8px 10px;background:var(--bg);border:1px solid var(--surface);
  border-radius:10px;margin-bottom:6px;font-size:12px;
}
.up-pr-item b{color:var(--accent);font-size:13px}
.up-badges{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.up-badge{
  background:var(--bg);border:1px solid var(--surface);border-radius:12px;
  padding:10px 6px;text-align:center;opacity:.42;filter:grayscale(1);
  transition:all .25s ease;
}
.up-badge.on{
  opacity:1;filter:none;border-color:var(--accent);
  box-shadow:0 4px 14px color-mix(in srgb,var(--accent) 25%,transparent);
  transform:translateY(-1px);
}
.up-badge .ic{font-size:22px;display:block;margin-bottom:4px}
.up-badge .nm{font-size:10px;font-weight:700;color:var(--text);line-height:1.3}
.up-badge .ds{font-size:8px;color:var(--muted);margin-top:2px;line-height:1.3}

/* 体重折线图 */
.up-line-wrap{
  background:var(--bg);border:1px solid var(--surface);border-radius:14px;
  padding:10px;margin-bottom:12px;overflow:hidden;
}
.up-line-svg{width:100%;height:140px;display:block}

/* 身体历史 */
.up-history-item{
  display:flex;align-items:center;gap:8px;padding:9px 10px;
  background:var(--bg);border:1px solid var(--surface);border-radius:10px;
  margin-bottom:6px;font-size:12px;
}
.up-history-main{flex:1;min-width:0}
.up-history-date{font-weight:700;margin-bottom:2px}
.up-history-sub{color:var(--muted);font-size:11px;line-height:1.5}
.up-history-del{
  width:26px;height:26px;border-radius:50%;background:var(--surface);
  color:var(--sub);font-size:14px;flex:none;
}

/* 休息计时器 */
.up-timer-wrap{
  position:relative;width:210px;height:210px;margin:6px auto 12px;
  display:flex;align-items:center;justify-content:center;
}
.up-timer-svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.up-timer-track{fill:none;stroke:var(--surface);stroke-width:12}
.up-timer-fill{
  fill:none;stroke:var(--accent);stroke-width:12;stroke-linecap:round;
  transition:stroke-dashoffset .18s linear;
}
.up-timer-num{
  position:relative;z-index:2;font-size:46px;font-weight:800;
  font-variant-numeric:tabular-nums;letter-spacing:-1px;
}
.up-timer-unit{font-size:11px;color:var(--muted);text-align:center;margin-top:-8px}
.up-timer-presets{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:10px}
.up-timer-presets button{
  padding:6px 11px;border-radius:999px;background:var(--bg);
  border:1px solid var(--surface);font-size:12px;color:var(--text);
}
.up-timer-presets button.on{
  background:var(--accent);color:var(--on-accent);border-color:var(--accent);
}
.up-timer-actions{display:flex;gap:8px;justify-content:center}
.up-timer-actions .btn{flex:1;max-width:130px}

/* 迷你悬浮计时 */
.up-mini-timer{
  position:fixed;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));
  z-index:600;background:var(--accent);color:var(--on-accent);
  border-radius:999px;padding:9px 14px;font-size:13px;font-weight:800;
  box-shadow:0 8px 22px rgba(0,0,0,.25);display:flex;align-items:center;gap:6px;
  cursor:pointer;animation:modalPop .2s ease both;
}

/* 周报框 */
.up-report-box{
  background:var(--bg);border:1px solid var(--surface);border-radius:12px;
  padding:12px;font-size:13px;line-height:1.75;white-space:pre-wrap;
  margin-bottom:12px;
}

/* 动作库外链提示 */
.up-lib-tip{
  font-size:11px;color:var(--muted);line-height:1.6;
  background:var(--bg);border:1px dashed var(--line);border-radius:10px;
  padding:8px 10px;margin-bottom:10px;
}

/* 夜览按钮 */
.up-night-btn{font-size:12px;border:1px solid var(--line);border-radius:999px;padding:4px 10px;color:var(--sub);background:var(--card);white-space:nowrap}
`;
  document.head.appendChild(style);

  /* ================= 注入按钮与容器 ================= */
  // 夜览按钮
  const topRight = document.querySelector('.top-right');
  if(topRight && !document.getElementById('upNightBtn')){
    const btn = document.createElement('button');
    btn.className = 'up-night-btn';
    btn.id = 'upNightBtn';
    btn.textContent = '🌙';
    btn.title = '夜览模式';
    topRight.insertBefore(btn, topRight.firstChild);
  }
  let nightOn = localStorage.getItem('fitness-night') === '1';
  function applyNight(){
    document.body.dataset.night = nightOn ? '1' : '';
    const b = document.getElementById('upNightBtn');
    if(b) b.textContent = nightOn ? '☀️' : '🌙';
  }
  applyNight();
  const nightBtn = document.getElementById('upNightBtn');
  if(nightBtn){
    nightBtn.onclick = ()=>{
      nightOn = !nightOn;
      localStorage.setItem('fitness-night', nightOn ? '1' : '0');
      applyNight();
      toast(nightOn ? '已开启夜览模式' : '已恢复日间模式');
    };
  }

  // 快捷胶囊栏
  const todayOv = document.getElementById('todayOverview');
  if(todayOv && !document.getElementById('upQuickBar')){
    const bar = document.createElement('div');
    bar.className = 'up-quick-bar';
    bar.id = 'upQuickBar';
    bar.innerHTML = `
      <button class="up-pill primary" data-up="stats">📊 数据中心</button>
      <button class="up-pill" data-up="body">⚖️ 体重围度</button>
      <button class="up-pill" data-up="timer">⏱ 休息计时</button>
      <button class="up-pill" data-up="report">🤖 周报总结</button>
      <button class="up-pill" data-up="copyLast">📋 复制上次计划</button>
      <button class="up-pill" data-up="clearToday">🧹 清空今日</button>
    `;
    todayOv.parentNode.insertBefore(bar, todayOv);
  }

  // 首页仪表盘容器
  const startBtn = document.getElementById('startTrainBtn');
  if(startBtn && !document.getElementById('upDash')){
    const dash = document.createElement('div');
    dash.className = 'up-dash';
    dash.id = 'upDash';
    startBtn.parentNode.insertBefore(dash, startBtn.nextSibling);
  }

  // 动作库外链提示
  const importPanel = document.getElementById('importPanel');
  if(importPanel && !document.querySelector('.up-lib-tip')){
    const tip = document.createElement('div');
    tip.className = 'up-lib-tip';
    tip.innerHTML = '💡 B站 / YouTube 会自动内嵌播放；小红书 / 抖音会保存为外链一键跳转；也可以直接上传本地视频。动作可以不绑定视频单独保存。';
    importPanel.insertBefore(tip, importPanel.firstChild);
  }

  /* ================= 弹窗注入 ================= */
  const modalsHtml = `
  <!-- 数据中心 -->
  <div class="mask hide" id="upStatsMask">
    <div class="modal" style="max-width:560px">
      <div class="bar">
        <span>📊 数据中心</span>
        <button class="btn ghost" data-up-close="upStatsMask">关闭</button>
      </div>
      <div class="up-modal-body" id="upStatsBody"></div>
    </div>
  </div>

  <!-- 体重围度 -->
  <div class="mask hide" id="upBodyMask">
    <div class="modal" style="max-width:520px">
      <div class="bar">
        <span>⚖️ 体重与围度</span>
        <button class="btn ghost" data-up-close="upBodyMask">关闭</button>
      </div>
      <div class="up-modal-body">
        <div class="field">
          <label>身高（cm，用于估算 BMI）</label>
          <div class="ai-model-row">
            <input id="upHeight" type="number" min="100" max="230" step="0.5" placeholder="如 165">
            <button class="btn ghost" id="upHeightSave" type="button">保存</button>
          </div>
        </div>
        <div class="field">
          <label>记录日期</label>
          <input id="upBodyDate" type="date">
        </div>
        <div class="field">
          <label>体重（kg）</label>
          <input id="upWeight" type="number" min="20" max="300" step="0.1" placeholder="如 55.5">
        </div>
        <div class="field">
          <label>腰围 / 臀围 / 腿围（cm，可选）</label>
          <div class="set-detail-row">
            <span class="lbl">腰围</span><input id="upWaist" type="number" step="0.1" placeholder="cm">
            <span class="lbl">臀围</span><input id="upHip" type="number" step="0.1" placeholder="cm">
            <span class="lbl">腿围</span><input id="upThigh" type="number" step="0.1" placeholder="cm">
          </div>
        </div>
        <div class="field">
          <label>备注（可选）</label>
          <input id="upBodyNote" placeholder="如：晨起空腹、生理期前…">
        </div>
        <div class="row-btns">
          <button class="btn" id="upBodySaveBtn">保存记录</button>
        </div>
        <div class="sec-title">体重趋势</div>
        <div id="upBodyChart"></div>
        <div class="sec-title">历史记录</div>
        <div id="upBodyHistory"></div>
      </div>
    </div>
  </div>

  <!-- 休息计时器 -->
  <div class="mask hide" id="upTimerMask">
    <div class="modal small" style="max-width:400px">
      <div class="bar">
        <span>⏱ 组间休息计时器</span>
        <button class="btn ghost" data-up-close="upTimerMask">关闭</button>
      </div>
      <div class="modal-body" style="text-align:center">
        <div class="up-timer-wrap">
          <svg class="up-timer-svg" viewBox="0 0 200 200">
            <circle class="up-timer-track" cx="100" cy="100" r="86"></circle>
            <circle class="up-timer-fill" id="upTimerRing" cx="100" cy="100" r="86"
              style="stroke-dasharray:${2*Math.PI*86};stroke-dashoffset:0"></circle>
          </svg>
          <div class="up-timer-num" id="upTimerNum">60</div>
        </div>
        <div class="up-timer-unit">秒</div>
        <div class="up-timer-presets" id="upTimerPresets">
          <button data-t="30">30s</button>
          <button data-t="45">45s</button>
          <button data-t="60" class="on">60s</button>
          <button data-t="90">90s</button>
          <button data-t="120">120s</button>
        </div>
        <div class="up-timer-actions">
          <button class="btn" id="upTimerToggle">开始</button>
          <button class="btn ghost" id="upTimerAdd15">+15s</button>
          <button class="btn ghost" id="upTimerReset">重置</button>
        </div>
      </div>
    </div>
  </div>

  <!-- 周报 -->
  <div class="mask hide" id="upReportMask">
    <div class="modal small" style="max-width:480px">
      <div class="bar">
        <span>🤖 本周训练周报</span>
        <button class="btn ghost" data-up-close="upReportMask">关闭</button>
      </div>
      <div class="up-modal-body">
        <div class="up-report-box" id="upReportText"></div>
        <div class="row-btns">
          <button class="btn ghost" id="upReportCopy">复制文本</button>
          <button class="btn" id="upReportDog">发给小狗点评</button>
        </div>
      </div>
    </div>
  </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalsHtml);

  /* 迷你悬浮计时器 */
  const miniTimer = document.createElement('div');
  miniTimer.className = 'up-mini-timer hide';
  miniTimer.id = 'upMiniTimer';
  miniTimer.innerHTML = '⏱ <span id="upMiniTimerNum">60</span>s';
  document.body.appendChild(miniTimer);

  /* ================= 通用打开关闭 ================= */
  function openMask(id){ document.getElementById(id).classList.remove('hide'); }
  function closeMask(id){ document.getElementById(id).classList.add('hide'); }
  document.body.addEventListener('click', e=>{
    const c = e.target.closest('[data-up-close]');
    if(c){ closeMask(c.dataset.upClose); return; }
    const mask = e.target.closest('.mask');
    if(mask && ['upStatsMask','upBodyMask','upTimerMask','upReportMask'].includes(mask.id) && e.target === mask){
      closeMask(mask.id);
    }
  });

  /* ================= 饮水 & 首页仪表盘 ================= */
  function todayKey(){ return typeof sel !== 'undefined' ? sel : fmt(new Date()); }
  function getWater(){ return Number(db.water[todayKey()]) || 0; }
  function setWater(n){
    const target = db.profile.targetWater || 8;
    n = Math.max(0, Math.min(target, n));
    db.water[todayKey()] = n;
    save();
    renderUpHome();
    if(n === target) toast('今日饮水达标 💧 很棒！');
  }

  function calcWeekDone(){
    const d = new Date(todayKey()+'T00:00:00');
    const dow = (d.getDay()+6)%7;
    const mon = new Date(d); mon.setDate(d.getDate()-dow);
    let days = 0, sets = 0;
    for(let i=0;i<7;i++){
      const x = new Date(mon); x.setDate(mon.getDate()+i);
      const k = fmt(x);
      const st = computeDayStats(k);
      if(st.sets>0){ days++; sets+=st.sets; }
    }
    return {days, sets};
  }

  function renderUpHome(){
    const dash = document.getElementById('upDash');
    if(!dash) return;
    const target = db.profile.targetWater || 8;
    const water = getWater();
    const wPct = Math.round(water/target*100);

    const lastBody = db.bodyLogs.length ? db.bodyLogs[db.bodyLogs.length-1] : null;
    const prevBody = db.bodyLogs.length > 1 ? db.bodyLogs[db.bodyLogs.length-2] : null;
    let trendHtml = '<span style="color:var(--muted)">暂无</span>';
    if(lastBody && lastBody.weight){
      if(prevBody && prevBody.weight){
        const diff = +(lastBody.weight - prevBody.weight).toFixed(1);
        if(diff > 0) trendHtml = `<span class="up-trend-up">+${diff}kg</span>`;
        else if(diff < 0) trendHtml = `<span class="up-trend-down">${diff}kg</span>`;
        else trendHtml = '<span style="color:var(--muted)">持平</span>';
      } else {
        trendHtml = '<span style="color:var(--muted)">首次</span>';
      }
    }
    const week = calcWeekDone();

    let cups = '';
    for(let i=0;i<target;i++){
      cups += `<button class="up-cup ${i<water?'on':''}" data-cup="${i+1}" title="第${i+1}杯">💧</button>`;
    }

    dash.innerHTML = `
      <div class="up-card">
        <div class="up-card-head">
          <div>
            <div class="up-card-title">💧 今日饮水</div>
            <div class="up-card-sub">${todayKey()} · ${water}/${target} 杯（约 ${water*250}ml）</div>
          </div>
          <button class="up-mini-btn" id="upWaterTargetBtn">目标 ${target}</button>
        </div>
        <div class="up-water-cups">${cups}</div>
        <div class="up-water-bar"><i style="width:${Math.min(100,wPct)}%"></i></div>
        <div class="up-water-btns">
          <button class="up-mini-btn accent" id="upWaterAdd">＋250ml</button>
          <button class="up-mini-btn" id="upWaterMinus">−1 杯</button>
          <button class="up-mini-btn" id="upWaterReset">清零</button>
        </div>
      </div>

      <div class="up-card">
        <div class="up-card-head">
          <div>
            <div class="up-card-title">⚖️ 身体与本周</div>
            <div class="up-card-sub">本周已练 ${week.days}/7 天 · 共 ${week.sets} 组</div>
          </div>
          <button class="up-mini-btn accent" id="upBodyQuickBtn">记录</button>
        </div>
        <div class="up-body-metrics">
          <div class="up-metric">
            <b>${lastBody&&lastBody.weight?lastBody.weight:'--'}<small style="font-size:10px;font-weight:600">kg</small></b>
            <span>最近体重</span>
          </div>
          <div class="up-metric">
            <b style="font-size:14px">${trendHtml}</b>
            <span>较上次变化</span>
          </div>
          <div class="up-metric">
            <b>${lastBody&&lastBody.waist?lastBody.waist:'--'}<small style="font-size:10px;font-weight:600">cm</small></b>
            <span>最近腰围</span>
          </div>
        </div>
      </div>
    `;
  }

  // 仪表盘事件
  document.addEventListener('click', e=>{
    const cup = e.target.closest('[data-cup]');
    if(cup){
      const n = +cup.dataset.cup;
      setWater(getWater() === n ? n-1 : n);
      return;
    }
    if(e.target.id==='upWaterAdd'){ setWater(getWater()+1); return; }
    if(e.target.id==='upWaterMinus'){ setWater(getWater()-1); return; }
    if(e.target.id==='upWaterReset'){ setWater(0); return; }
    if(e.target.id==='upWaterTargetBtn'){
      const v = prompt('每天饮水目标杯数（1~16）：', db.profile.targetWater||8);
      if(v===null) return;
      const n = parseInt(v);
      if(n>=1 && n<=16){ db.profile.targetWater = n; save(); renderUpHome(); toast('饮水目标已更新'); }
      return;
    }
    if(e.target.id==='upBodyQuickBtn'){ openBodyModal(); return; }
  });

  /* ================= 快捷栏功能 ================= */
  document.addEventListener('click', e=>{
    const pill = e.target.closest('[data-up]');
    if(!pill) return;
    const act = pill.dataset.up;
    if(act==='stats'){ openStats(); }
    else if(act==='body'){ openBodyModal(); }
    else if(act==='timer'){ openTimer(); }
    else if(act==='report'){ openReport(); }
    else if(act==='copyLast'){ copyLastPlan(); }
    else if(act==='clearToday'){ clearTodayPlan(); }
  });

  function copyLastPlan(){
    const base = new Date(todayKey()+'T00:00:00');
    let foundKey = null;
    for(let i=1;i<=30;i++){
      const d = new Date(base); d.setDate(base.getDate()-i);
      const k = fmt(d);
      const p = db.plans[k];
      if(p && SECTIONS.some(([sec])=>(p[sec]||[]).length)){ foundKey = k; break; }
    }
    if(!foundKey){ toast('前 30 天里没找到可复制的计划'); return; }
    const hasCur = hasPlanContent();
    const doCopy = ()=>{
      const src = db.plans[foundKey];
      const copy = {warmup:[],main:[],cooldown:[]};
      SECTIONS.forEach(([sec])=>{
        copy[sec] = (src[sec]||[]).filter(it=>db.ex[it.id]).map(it=>({
          id:it.id, sets:it.sets||0, target:it.target||0, weight:it.weight||0,
          perSet:(it.perSet||[]).map(x=>({...x}))
        }));
        copy[sec].forEach(it=>ensureItem(it,sec));
      });
      db.plans[todayKey()] = copy;
      save(); renderPlan(); renderCal(); renderUpHome();
      toast('已复制 '+foundKey+' 的计划到今天');
    };
    if(hasCur){
      showConfirm('复制上次计划', `用 ${foundKey} 的计划覆盖今天（${todayKey()}）当前计划？`, '取消', '覆盖', doCopy);
    } else {
      doCopy();
    }
  }

  function clearTodayPlan(){
    if(!hasPlanContent()){ toast('今天本来就没有计划'); return; }
    showConfirm('清空今日计划', `确定清空 ${todayKey()} 的所有动作吗？`, '取消', '清空', ()=>{
      db.plans[todayKey()] = {warmup:[],main:[],cooldown:[]};
      save(); renderPlan(); renderCal(); renderUpHome();
      toast('今日计划已清空');
    });
  }

  /* ================= 数据中心 ================= */
  function openStats(){
    renderStats();
    openMask('upStatsMask');
  }

  function renderStats(){
    const body = document.getElementById('upStatsBody');
    if(!body) return;

    let totalSets = 0, totalActs = 0, trainedDays = 0;
    const daySets = {};
    const smallCount = {};
    const prMap = {};

    Object.keys(db.plans).forEach(date=>{
      const p = db.plans[date];
      if(!p) return;
      let ds = 0;
      SECTIONS.forEach(([sec])=>{
        (p[sec]||[]).forEach(it=>{
          const ex = db.ex[it.id];
          if(!ex) return;
          const s = Number(it.sets)||0;
          if(s>0){
            totalActs++;
            totalSets += s;
            ds += s;
            if((ex.small||[]).length){
              ex.small.forEach(sm=>{ smallCount[sm] = (smallCount[sm]||0) + s; });
            } else {
              smallCount['other'] = (smallCount['other']||0) + s;
            }
            let mw = Number(it.weight)||0;
            (it.perSet||[]).forEach(ps=>{
              const w = Number(ps.weight)||0;
              if(w>mw) mw = w;
            });
            if(mw>0 && (!prMap[it.id] || mw > prMap[it.id].weight)){
              prMap[it.id] = {name:ex.name, weight:mw, date};
            }
          }
        });
      });
      if(ds>0){ trainedDays++; daySets[date] = ds; }
    });

    // 近14天
    const today = new Date();
    const days14 = [];
    let maxSet = 1;
    for(let i=13;i>=0;i--){
      const d = new Date(today); d.setDate(today.getDate()-i);
      const k = fmt(d);
      const v = daySets[k]||0;
      if(v>maxSet) maxSet = v;
      days14.push({key:k, label:`${d.getMonth()+1}/${d.getDate()}`, v});
    }
    const barsHtml = days14.map(x=>{
      const h = x.v ? Math.max(6, Math.round(x.v/maxSet*92)) : 3;
      return `<div class="up-bar-col" title="${x.key}：${x.v}组">
        <div class="up-bar-val">${x.v||''}</div>
        <div class="up-bar ${x.v?'':'zero'}" style="height:${h}px"></div>
        <div class="up-bar-lbl">${x.label}</div>
      </div>`;
    }).join('');

    // 部位分布
    const distList = SMALLS.map(s=>({id:s.id, name:s.name, v:smallCount[s.id]||0}));
    if(smallCount['other']) distList.push({id:'other', name:'其他', v:smallCount['other']});
    const maxDist = Math.max(1, ...distList.map(x=>x.v));
    const distHtml = distList.map(x=>`
      <div class="up-dist-row">
        <span class="up-dist-name">${x.name}</span>
        <div class="up-dist-track"><div class="up-dist-fill" style="width:${Math.round(x.v/maxDist*100)}%"></div></div>
        <span class="up-dist-num">${x.v}组</span>
      </div>
    `).join('');

    // PR
    const prs = Object.values(prMap).sort((a,b)=>b.weight-a.weight).slice(0,5);
    const prHtml = prs.length
      ? prs.map(p=>`<div class="up-pr-item"><span>${esc(p.name)}</span><span><b>${p.weight}kg</b> <small style="color:var(--muted)">${p.date}</small></span></div>`).join('')
      : '<div class="empty">暂无重量记录，去训练里填一次重量就能上榜 🏋️</div>';

    // 徽章
    const streak = calcStreak();
    const badges = [
      {ic:'🌱', nm:'初次起航', ds:'累计打卡 ≥ 1 天', on: trainedDays >= 1},
      {ic:'🔥', nm:'三日热身', ds:'连续打卡 ≥ 3 天', on: streak >= 3},
      {ic:'📅', nm:'周更达人', ds:'累计打卡 ≥ 7 天', on: trainedDays >= 7},
      {ic:'💎', nm:'钢铁意志', ds:'连续打卡 ≥ 14 天', on: streak >= 14},
      {ic:'💯', nm:'百组挑战', ds:'累计组数 ≥ 100', on: totalSets >= 100},
      {ic:'🏆', nm:'千组大神', ds:'累计组数 ≥ 500', on: totalSets >= 500}
    ];
    const badgeHtml = badges.map(b=>`
      <div class="up-badge ${b.on?'on':''}">
        <span class="ic">${b.ic}</span>
        <div class="nm">${b.nm}</div>
        <div class="ds">${b.ds}</div>
      </div>
    `).join('');

    const week = calcWeekDone();

    body.innerHTML = `
      <div class="up-grid-4">
        <div class="up-stat-box"><b>${trainedDays}</b><span>累计打卡天</span></div>
        <div class="up-stat-box"><b>${streak}</b><span>连续打卡天</span></div>
        <div class="up-stat-box"><b>${totalSets}</b><span>累计总组数</span></div>
        <div class="up-stat-box"><b>${week.days}/7</b><span>本周已练</span></div>
      </div>

      <div class="sec-title">近 14 天训练量（组）</div>
      <div class="up-chart">
        <div class="up-bars">${barsHtml}</div>
      </div>

      <div class="sec-title">训练部位分布</div>
      <div class="up-chart">${distHtml}</div>

      <div class="sec-title">个人纪录 PR 榜</div>
      <div style="margin-bottom:12px">${prHtml}</div>

      <div class="sec-title">成就徽章</div>
      <div class="up-badges">${badgeHtml}</div>

      <div class="row-btns" style="margin-top:14px">
        <button class="btn" id="upStatsReportBtn">生成本周周报</button>
      </div>
    `;

    const repBtn = document.getElementById('upStatsReportBtn');
    if(repBtn) repBtn.onclick = ()=>{ closeMask('upStatsMask'); openReport(); };
  }

  /* ================= 体重围度 ================= */
  function openBodyModal(){
    document.getElementById('upHeight').value = db.profile.height || '';
    document.getElementById('upBodyDate').value = fmt(new Date());
    document.getElementById('upWeight').value = '';
    document.getElementById('upWaist').value = '';
    document.getElementById('upHip').value = '';
    document.getElementById('upThigh').value = '';
    document.getElementById('upBodyNote').value = '';
    renderBodyChart();
    renderBodyHistory();
    openMask('upBodyMask');
  }

  document.getElementById('upHeightSave').onclick = ()=>{
    const h = parseFloat(document.getElementById('upHeight').value);
    if(!(h>=100 && h<=230)){ toast('请输入合理身高（100~230cm）'); return; }
    db.profile.height = h;
    save();
    renderBodyChart();
    toast('身高已保存');
  };

  document.getElementById('upBodySaveBtn').onclick = ()=>{
    const date = document.getElementById('upBodyDate').value || fmt(new Date());
    const weight = parseFloat(document.getElementById('upWeight').value) || 0;
    const waist = parseFloat(document.getElementById('upWaist').value) || 0;
    const hip = parseFloat(document.getElementById('upHip').value) || 0;
    const thigh = parseFloat(document.getElementById('upThigh').value) || 0;
    const note = document.getElementById('upBodyNote').value.trim();
    if(!weight && !waist && !hip && !thigh && !note){
      toast('至少填一项再保存吧'); return;
    }
    const rec = {date, weight, waist, hip, thigh, note, ts:Date.now()};
    const idx = db.bodyLogs.findIndex(x=>x.date===date);
    if(idx>=0) db.bodyLogs[idx] = rec;
    else db.bodyLogs.push(rec);
    db.bodyLogs.sort((a,b)=>a.date.localeCompare(b.date));
    save();
    renderBodyChart();
    renderBodyHistory();
    renderUpHome();
    toast('身体数据已保存');
  };

  function renderBodyHistory(){
    const el = document.getElementById('upBodyHistory');
    if(!el) return;
    if(!db.bodyLogs.length){
      el.innerHTML = '<div class="empty">还没有记录</div>';
      return;
    }
    const list = [...db.bodyLogs].reverse();
    el.innerHTML = list.map(x=>{
      const parts = [];
      if(x.weight) parts.push(`体重 ${x.weight}kg`);
      if(x.waist) parts.push(`腰 ${x.waist}cm`);
      if(x.hip) parts.push(`臀 ${x.hip}cm`);
      if(x.thigh) parts.push(`腿 ${x.thigh}cm`);
      if(x.note) parts.push(x.note);
      return `<div class="up-history-item">
        <div class="up-history-main">
          <div class="up-history-date">${x.date}</div>
          <div class="up-history-sub">${esc(parts.join(' · ') || '无数据')}</div>
        </div>
        <button class="up-history-del" data-body-del="${x.date}">×</button>
      </div>`;
    }).join('');
  }

  document.getElementById('upBodyHistory').addEventListener('click', e=>{
    const b = e.target.closest('[data-body-del]');
    if(!b) return;
    const date = b.dataset.bodyDel;
    db.bodyLogs = db.bodyLogs.filter(x=>x.date!==date);
    save();
    renderBodyChart();
    renderBodyHistory();
    renderUpHome();
    toast('已删除该条记录');
  });

  function renderBodyChart(){
    const el = document.getElementById('upBodyChart');
    if(!el) return;
    const pts = db.bodyLogs.filter(x=>x.weight>0).slice(-12);
    if(!pts.length){
      el.innerHTML = '<div class="up-line-wrap"><div class="empty" style="text-align:center">记录体重后自动生成趋势图</div></div>';
      return;
    }
    const W = 320, H = 140, padX = 26, padY = 18;
    const weights = pts.map(p=>p.weight);
    const minW = Math.min(...weights);
    const maxW = Math.max(...weights);
    const span = Math.max(1, maxW - minW);
    const coords = pts.map((p, i)=>{
      const x = pts.length === 1 ? W/2 : padX + (i/(pts.length-1))*(W-padX*2);
      const y = H - padY - ((p.weight - minW)/span)*(H - padY*2);
      return {x, y, p};
    });
    const linePts = coords.map(c=>`${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const areaPath = `M ${coords[0].x.toFixed(1)} ${H-padY} ` +
      coords.map(c=>`L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ') +
      ` L ${coords[coords.length-1].x.toFixed(1)} ${H-padY} Z`;

    let dots = '';
    coords.forEach((c, i)=>{
      const isLast = i === coords.length-1;
      dots += `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${isLast?4.5:3}" fill="${isLast?'var(--accent)':'var(--card)'}" stroke="var(--accent)" stroke-width="2">
        <title>${c.p.date}：${c.p.weight}kg</title>
      </circle>`;
    });

    let lastLabel = '';
    if(coords.length){
      const last = coords[coords.length-1];
      lastLabel = `<text x="${Math.min(W-58, Math.max(6, last.x-22)).toFixed(1)}" y="${Math.max(12, last.y-9).toFixed(1)}" font-size="10" font-weight="700" fill="var(--text)">${last.p.weight}kg</text>`;
    }

    let bmiHtml = '';
    const lastBody = db.bodyLogs[db.bodyLogs.length-1];
    if(db.profile.height && lastBody && lastBody.weight){
      const h = db.profile.height/100;
      const bmi = (lastBody.weight/(h*h)).toFixed(1);
      let tag = '正常';
      if(bmi < 18.5) tag = '偏瘦';
      else if(bmi >= 24 && bmi < 28) tag = '偏重';
      else if(bmi >= 28) tag = '偏胖';
      bmiHtml = `<div style="text-align:center;font-size:11px;color:var(--muted);margin-top:4px">当前 BMI 约 <b style="color:var(--text)">${bmi}</b>（${tag}）</div>`;
    }

    el.innerHTML = `<div class="up-line-wrap">
      <svg class="up-line-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
        <defs>
          <linearGradient id="upWeightGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent)" stop-opacity=".28"/>
            <stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <line x1="${padX}" y1="${H-padY}" x2="${W-padX}" y2="${H-padY}" stroke="var(--surface)" stroke-width="1"/>
        <line x1="${padX}" y1="${padY}" x2="${W-padX}" y2="${padY}" stroke="var(--surface)" stroke-width="1" stroke-dasharray="3 4"/>
        <path d="${areaPath}" fill="url(#upWeightGrad)"></path>
        <polyline points="${linePts}" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        ${dots}
        ${lastLabel}
      </svg>
      <div style="display:flex;justify-content:space-between;font-size:9px;color:var(--muted);padding:0 6px">
        <span>${pts[0].date}</span><span>${pts[pts.length-1].date}</span>
      </div>
      ${bmiHtml}
    </div>`;
  }

  /* ================= 休息计时器 ================= */
  let timerTotal = 60, timerLeft = 60, timerRunning = false, timerInt = null;
  const RING_C = 2 * Math.PI * 86;

  function openTimer(){ openMask('upTimerMask'); updateTimerUI(); }
  function updateTimerUI(){
    const num = document.getElementById('upTimerNum');
    const ring = document.getElementById('upTimerRing');
    const toggle = document.getElementById('upTimerToggle');
    const mini = document.getElementById('upMiniTimer');
    const miniNum = document.getElementById('upMiniTimerNum');
    const disp = Math.ceil(Math.max(0, timerLeft));
    if(num) num.textContent = disp;
    if(miniNum) miniNum.textContent = disp;
    const prog = timerTotal ? (timerLeft/timerTotal) : 0;
    if(ring) ring.style.strokeDashoffset = String(RING_C * (1 - Math.max(0, Math.min(1, prog))));
    if(toggle) toggle.textContent = timerRunning ? '暂停' : '开始';
    if(mini){
      const modal = document.getElementById('upTimerMask');
      const isOpen = modal && !modal.classList.contains('hide');
      mini.classList.toggle('hide', !(timerRunning && !isOpen));
    }
  }
  function stopTimerInt(){
    if(timerInt){ clearInterval(timerInt); timerInt = null; }
  }
  function beepDone(){
    try{
      const AC = window.AudioContext || window.webkitAudioContext;
      if(!AC) return;
      const ctx = new AC();
      const play = (freq, start, dur)=>{
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
        g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + start + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(ctx.currentTime + start); o.stop(ctx.currentTime + start + dur + 0.05);
      };
      play(660, 0, 0.2); play(880, 0.25, 0.38);
      setTimeout(()=>{ try{ ctx.close(); }catch(e){} }, 1200);
    }catch(e){}
  }
  function startTimer(){
    if(timerLeft <= 0) timerLeft = timerTotal;
    timerRunning = true;
    stopTimerInt();
    const startAt = Date.now();
    const baseLeft = timerLeft;
    timerInt = setInterval(()=>{
      const elapsed = (Date.now() - startAt)/1000;
      timerLeft = Math.max(0, baseLeft - elapsed);
      updateTimerUI();
      if(timerLeft <= 0){
        stopTimerInt();
        timerRunning = false;
        updateTimerUI();
        beepDone();
        if(navigator.vibrate) try{ navigator.vibrate([180,80,180]); }catch(e){}
        toast('休息结束，开始下一组！');
      }
    }, 100);
  }
  function pauseTimer(){
    timerRunning = false;
    stopTimerInt();
    updateTimerUI();
  }

  document.getElementById('upTimerPresets').addEventListener('click', e=>{
    const b = e.target.closest('[data-t]');
    if(!b) return;
    timerTotal = +b.dataset.t;
    timerLeft = timerTotal;
    timerRunning = false;
    stopTimerInt();
    document.querySelectorAll('#upTimerPresets button').forEach(x=>x.classList.toggle('on', x===b));
    updateTimerUI();
  });
  document.getElementById('upTimerToggle').onclick = ()=>{
    if(timerRunning) pauseTimer(); else startTimer();
  };
  document.getElementById('upTimerAdd15').onclick = ()=>{
    timerLeft += 15;
    timerTotal = Math.max(timerTotal, timerLeft);
    updateTimerUI();
  };
  document.getElementById('upTimerReset').onclick = ()=>{
    timerRunning = false;
    stopTimerInt();
    timerLeft = timerTotal;
    updateTimerUI();
  };
  miniTimer.onclick = ()=>{ openTimer(); };

  /* ================= 周报 ================= */
  function buildWeeklyReport(){
    const now = new Date();
    const dow = (now.getDay()+6)%7;
    const mon = new Date(now); mon.setDate(now.getDate()-dow);
    const dates = [];
    for(let i=0;i<7;i++){
      const d = new Date(mon); d.setDate(mon.getDate()+i);
      dates.push(fmt(d));
    }
    let days = 0, sets = 0, dur = 0;
    const smallCount = {};
    dates.forEach(k=>{
      const st = computeDayStats(k);
      if(st.sets>0){ days++; sets += st.sets; dur += st.mins; }
      const p = db.plans[k];
      if(p){
        SECTIONS.forEach(([sec])=>{
          (p[sec]||[]).forEach(it=>{
            const ex = db.ex[it.id];
            if(!ex) return;
            const s = Number(it.sets)||0;
            if(s>0){
              (ex.small||[]).forEach(sm=>{ smallCount[sm] = (smallCount[sm]||0)+s; });
            }
          });
        });
      }
    });
    const topParts = Object.entries(smallCount).sort((a,b)=>b[1]-a[1]).slice(0,3)
      .map(([id,n])=>{
        const sm = SMALLS.find(x=>x.id===id);
        return (sm?sm.name:id)+' '+n+'组';
      }).join('、') || '暂无';
    const waterTotal = dates.reduce((a,k)=>a+(Number(db.water[k])||0), 0);
    const lastBody = db.bodyLogs.length ? db.bodyLogs[db.bodyLogs.length-1] : null;
    return [
      '【本周训练周报】',
      `周期：${dates[0]} ~ ${dates[6]}`,
      `训练天数：${days}/7 天`,
      `累计完成：${sets} 组 · 约 ${dur} 分钟`,
      `主要部位：${topParts}`,
      `饮水打卡：${waterTotal} 杯`,
      lastBody && lastBody.weight ? `最新体重：${lastBody.weight}kg` : null,
      `连续打卡：${calcStreak()} 天`,
      '请小狗帮我点评一下，并给我下周的训练与饮食建议～'
    ].filter(Boolean).join('\n');
  }

  function openReport(){
    document.getElementById('upReportText').textContent = buildWeeklyReport();
    openMask('upReportMask');
  }
  document.getElementById('upReportCopy').onclick = async ()=>{
    const text = document.getElementById('upReportText').textContent;
    try{
      await navigator.clipboard.writeText(text);
      toast('周报已复制');
    }catch(e){
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove(); toast('周报已复制');
    }
  };
  document.getElementById('upReportDog').onclick = ()=>{
    const text = document.getElementById('upReportText').textContent;
    if(window.__fitnessAI && typeof window.__fitnessAI.openLianyu === 'function'){
      window.__fitnessAI.openLianyu();
      setTimeout(()=>{
        const inp = document.getElementById('lianyuInput');
        if(inp){
          inp.value = text;
          inp.focus();
          if(inp.setSelectionRange) inp.setSelectionRange(text.length, text.length);
        } else {
          navigator.clipboard.writeText(text).catch(()=>{});
          toast('已打开聊天并复制周报');
        }
      }, 260);
    } else {
      navigator.clipboard.writeText(text).catch(()=>{});
      toast('已复制周报，去聊天里粘贴给小狗吧');
    }
    closeMask('upReportMask');
  };

  /* ================= 小红书 / 抖音外链识别增强 ================= */
  try{
    const origParse = parseLink;
    parseLink = function(url){
      if(/xiaohongshu\.com|xhslink\.com/i.test(url)) return {site:'link', url, platform:'小红书'};
      if(/douyin\.com|iesdouyin\.com/i.test(url)) return {site:'link', url, platform:'抖音'};
      return origParse(url);
    };
    const origLabel = videoLabel;
    videoLabel = function(v){
      if(v.site === 'link' && v.platform) return v.platform + ' · 外链';
      return origLabel(v);
    };
  }catch(e){}

  /* ================= 备份增强（包含新数据） ================= */
  const exportBtn = document.getElementById('exportBackupBtn');
  if(exportBtn){
    exportBtn.onclick = ()=>{
      const aiCfg = JSON.parse(localStorage.getItem('fitness-ai-config')||'{}');
      const quickHistories = {};
      for(let i=0;i<localStorage.length;i++){
        const k = localStorage.key(i);
        if(k && k.startsWith('fitness-ai-history-')) quickHistories[k] = localStorage.getItem(k);
      }
      let card = null;
      try{ card = JSON.parse(localStorage.getItem('fitness-ai-card')||'null'); }catch(e){}
      const data = {
        version: 3,
        exportedAt: new Date().toISOString(),
        ex: db.ex,
        plans: db.plans,
        templates: db.templates,
        logs: db.logs,
        water: db.water,
        bodyLogs: db.bodyLogs,
        profile: db.profile,
        favEx: db.favEx,
        ai: {
          card,
          memory: localStorage.getItem('fitness-ai-memory')||'',
          lianyuHistory: localStorage.getItem('fitness-lianyu-history')||'[]',
          nick: localStorage.getItem('fitness-lianyu-nick')||'',
          avatarDog: localStorage.getItem('fitness-lianyu-avatar-dog')||'',
          avatarUser: localStorage.getItem('fitness-lianyu-avatar-user')||'',
          wallpaper: localStorage.getItem('fitness-lianyu-wallpaper')||'',
          baseURL: aiCfg.baseURL||'',
          model: aiCfg.model||'',
          quickHistories
        }
      };
      const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fitness-backup-${fmt(new Date())}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(()=>URL.revokeObjectURL(url), 1200);
      toast('已导出完整备份（含饮水/围度，不含 API Key）');
    };
  }

  const importFile = document.getElementById('importBackupFile');
  if(importFile){
    importFile.onchange = e=>{
      const f = e.target.files[0];
      if(!f) return;
      const reader = new FileReader();
      reader.onload = ()=>{
        try{
          const data = JSON.parse(reader.result);
          if(!data || typeof data !== 'object' || !data.ex || !data.plans) throw new Error('文件格式不正确');
          showConfirm('导入备份', '导入会覆盖当前动作库、计划、方案、日记、饮水与围度数据，并恢复备份里的 AI 人设/聊天（保留手机当前 API Key）。确定吗？', '取消', '导入', ()=>{
            db.ex = data.ex || {};
            db.plans = data.plans || {};
            db.templates = Array.isArray(data.templates) ? data.templates : [];
            db.logs = data.logs || {};
            if(data.water && typeof data.water === 'object') db.water = data.water;
            if(Array.isArray(data.bodyLogs)) db.bodyLogs = data.bodyLogs;
            if(data.profile && typeof data.profile === 'object') db.profile = Object.assign({height:165,targetWater:8,goalWeight:''}, data.profile);
            if(Array.isArray(data.favEx)) db.favEx = data.favEx;
            save();
            if(data.ai && typeof data.ai === 'object'){
              const ai = data.ai;
              if(ai.card) localStorage.setItem('fitness-ai-card', JSON.stringify(ai.card));
              if(typeof ai.memory === 'string') localStorage.setItem('fitness-ai-memory', ai.memory);
              if(typeof ai.lianyuHistory === 'string') localStorage.setItem('fitness-lianyu-history', ai.lianyuHistory);
              if(typeof ai.nick === 'string') localStorage.setItem('fitness-lianyu-nick', ai.nick);
              if(typeof ai.avatarDog === 'string') localStorage.setItem('fitness-lianyu-avatar-dog', ai.avatarDog);
              if(typeof ai.avatarUser === 'string') localStorage.setItem('fitness-lianyu-avatar-user', ai.avatarUser);
              if(typeof ai.wallpaper === 'string') localStorage.setItem('fitness-lianyu-wallpaper', ai.wallpaper);
              const oldCfg = JSON.parse(localStorage.getItem('fitness-ai-config')||'{}');
              const newCfg = {...oldCfg};
              if(ai.baseURL) newCfg.baseURL = ai.baseURL;
              if(ai.model) newCfg.model = ai.model;
              localStorage.setItem('fitness-ai-config', JSON.stringify(newCfg));
              if(ai.quickHistories && typeof ai.quickHistories === 'object'){
                Object.keys(ai.quickHistories).forEach(k=>{
                  if(k.startsWith('fitness-ai-history-')) localStorage.setItem(k, ai.quickHistories[k]);
                });
              }
            }
            toast('已导入，正在刷新');
            setTimeout(()=>location.reload(), 350);
          });
        }catch(err){
          alert('导入失败：' + err.message);
        }
        e.target.value = '';
      };
      reader.readAsText(f);
    };
  }

  /* ================= 日期切换时刷新首页小组件 ================= */
  const calGrid = document.getElementById('calGrid');
  if(calGrid) calGrid.addEventListener('click', ()=>setTimeout(renderUpHome, 0));
  const weekBar = document.getElementById('weekBar');
  if(weekBar) weekBar.addEventListener('click', ()=>setTimeout(renderUpHome, 0));

  /* 启动渲染 */
  renderUpHome();
  updateTimerUI();

  // 暴露给控制台/调试可选
  window.__fitnessUpgrade = {
    openStats, openBodyModal, openTimer, openReport,
    renderUpHome, renderStats
  };
})();
/* ===== 练后日记主页顶端显示补丁 开始 ===== */
(function(){
  const style = document.createElement('style');
  style.textContent = `
.up-diary-card{
  background:linear-gradient(135deg,var(--card),var(--bg));
  border:1px solid var(--surface);
  border-left:4px solid var(--accent);
  border-radius:14px;
  padding:11px 12px;
  margin:2px 0 12px;
  box-shadow:0 4px 14px rgba(0,0,0,.04);
  cursor:pointer;
  transition:transform .14s ease, background .2s ease;
}
.up-diary-card:active{transform:scale(.99);background:var(--surface)}
.up-diary-head{display:flex;align-items:center;gap:8px;margin-bottom:6px}
.up-diary-title{font-size:12px;font-weight:800;color:var(--sub);letter-spacing:.3px}
.up-diary-mood{
  font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;color:#fff;
  box-shadow:0 2px 6px rgba(0,0,0,.12);
}
.up-diary-edit{margin-left:auto;font-size:11px;color:var(--muted);flex:none}
.up-diary-text{
  font-size:13px;line-height:1.65;color:var(--text);white-space:pre-wrap;word-break:break-word;
}
.up-diary-empty{font-size:12px;color:var(--muted);font-style:italic}
`;
  document.head.appendChild(style);

  function renderDiaryOnPlan(){
    const card = document.getElementById('planCard');
    if(!card) return;
    card.querySelectorAll('.mood-line, .up-diary-card').forEach(el=>el.remove());

    const dateKey = (typeof sel !== 'undefined') ? sel : '';
    if(!dateKey) return;
    const log = (typeof db !== 'undefined' && db.logs) ? db.logs[dateKey] : null;
    if(!log) return;

    const hasMood = !!log.mood;
    const hasText = !!(log.text && log.text.trim());
    if(!hasMood && !hasText) return;

    const moods = (typeof MOODS !== 'undefined') ? MOODS : [];
    const moodColors = (typeof MOOD_COLORS !== 'undefined') ? MOOD_COLORS : {};
    const moodObj = hasMood ? moods.find(m=>m.id===log.mood) : null;
    const moodName = moodObj ? moodObj.name : (hasMood ? log.mood : '');
    const moodColor = hasMood ? (moodColors[log.mood] || 'var(--accent)') : 'var(--accent)';

    const diary = document.createElement('div');
    diary.className = 'up-diary-card';
    diary.title = '点击编辑练后日记';
    diary.innerHTML = `
      <div class="up-diary-head">
        <span class="up-diary-title">📝 练后日记</span>
        ${hasMood ? `<span class="up-diary-mood" style="background:${moodColor}">${esc(moodName)}</span>` : ''}
        <span class="up-diary-edit">点击编辑 ✎</span>
      </div>
      ${hasText
        ? `<div class="up-diary-text">${esc(log.text)}</div>`
        : `<div class="up-diary-empty">这次只记了心情，点击可以补充两句～</div>`
      }
    `;

    diary.onclick = ()=>{
      if(typeof renderSummary === 'function'){
        document.getElementById('doneView').classList.add('hide');
        document.getElementById('summaryView').classList.remove('hide');
        document.getElementById('summaryMask').classList.remove('hide');
        renderSummary();
      } else {
        toast('点击下方“开始训练”完成一次训练后可编辑');
      }
    };

    const head = card.querySelector('.plan-head');
    if(head && head.nextSibling) card.insertBefore(diary, head.nextSibling);
    else if(head) card.appendChild(diary);
    else card.insertBefore(diary, card.firstChild);
  }

  // 包装 renderPlan，每次重渲染计划后自动补上日记
  if(typeof window.renderPlan === 'function' && !window.renderPlan.__upDiaryWrapped){
    const orig = window.renderPlan;
    const wrapped = function(){
      const ret = orig.apply(this, arguments);
      renderDiaryOnPlan();
      return ret;
    };
    wrapped.__upDiaryWrapped = true;
    window.renderPlan = wrapped;
  }

  // 保存日记 / 切换日期后兜底刷新
  document.addEventListener('click', e=>{
    if(e.target.closest('#saveLogBtn') ||
       e.target.closest('#summaryClose') ||
       e.target.closest('.cell[data-key]') ||
       e.target.closest('.wb-day')){
      setTimeout(renderDiaryOnPlan, 60);
    }
  });

  // 启动时先渲染一次
  renderDiaryOnPlan();
})();
/* ===== 练后日记主页顶端显示补丁 结束 ===== */
/* ===== 顶部栏防挤压补丁 开始 ===== */
(function(){
  const style = document.createElement('style');
  style.textContent = `
.top{
  gap:6px !important;
  align-items:center !important;
}
.top-left{
  gap:6px !important;
  min-width:0;
}
#mainTitle{
  font-size:15px !important;
  line-height:1.2 !important;
  white-space:nowrap !important;
  display:inline-flex !important;
  align-items:center;
  gap:2px;
  flex:none;
}
#mainTitle .ai-h1-arrow{
  font-size:10px;
}
.theme-btn,
.up-night-btn{
  padding:4px 8px !important;
  font-size:11px !important;
  line-height:1.2 !important;
  flex:none;
}
.top-right{
  gap:5px !important;
  flex:none;
}
.top-right .btn{
  padding:5px 9px !important;
  font-size:12px !important;
  line-height:1.2 !important;
  border-radius:10px;
}
@media (max-width: 380px){
  #mainTitle{ font-size:14px !important; }
  .theme-btn, .up-night-btn{
    padding:3px 6px !important;
    font-size:10.5px !important;
  }
  .top-right .btn{
    padding:4px 7px !important;
    font-size:11px !important;
  }
}
`;
  document.head.appendChild(style);
})();
/* ===== 顶部栏防挤压补丁 结束 ===== */
/* ===== 练后日记删除键补丁 开始 ===== */
(function(){
  const style = document.createElement('style');
  style.textContent = `
.up-diary-del{
  border:1px solid color-mix(in srgb, #b85c5c 45%, var(--surface));
  background:color-mix(in srgb, #b85c5c 12%, var(--bg));
  color:#b85c5c;
  border-radius:999px;
  padding:2px 8px;
  font-size:11px;
  font-weight:700;
  line-height:1.4;
  flex:none;
  margin-left:6px;
  white-space:nowrap;
}
.up-diary-del:active{
  transform:scale(.94);
  background:#b85c5c;
  color:#fff;
}
.up-diary-card .up-diary-head{flex-wrap:nowrap}
.up-diary-card .up-diary-edit{margin-left:auto;font-size:10.5px}
`;
  document.head.appendChild(style);

  function ensureDelBtn(){
    const card = document.querySelector('.up-diary-card');
    if(!card) return;
    const head = card.querySelector('.up-diary-head');
    if(!head) return;
    if(head.querySelector('[data-up-diary-del]')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'up-diary-del';
    btn.dataset.upDiaryDel = '1';
    btn.textContent = '删除';
    btn.title = '删除当日练后日记';
    head.appendChild(btn);
  }

  const planCard = document.getElementById('planCard');
  if(planCard){
    new MutationObserver(()=>ensureDelBtn()).observe(planCard, {childList:true, subtree:true});
    ensureDelBtn();
  } else {
    document.addEventListener('DOMContentLoaded', ()=>{
      const pc = document.getElementById('planCard');
      if(pc){
        new MutationObserver(()=>ensureDelBtn()).observe(pc, {childList:true, subtree:true});
        ensureDelBtn();
      }
    });
  }

  // 用捕获阶段拦截，避免点删除时顺带触发卡片的“编辑”
  document.addEventListener('click', e=>{
    const del = e.target.closest('[data-up-diary-del]');
    if(!del) return;
    e.preventDefault();
    e.stopPropagation();

    const key = (typeof sel !== 'undefined') ? sel : '';
    if(!key || !db.logs || !db.logs[key]){
      if(typeof toast === 'function') toast('当前没有可删除的日记');
      return;
    }

    const doDel = ()=>{
      delete db.logs[key];
      save();
      if(typeof renderPlan === 'function') renderPlan();
      if(typeof renderCal === 'function') renderCal();
      document.querySelectorAll('.up-diary-card').forEach(el=>el.remove());
      if(typeof toast === 'function') toast('练后日记已删除');
    };

    const text = `确定要删除 ${key} 的练后日记吗？删除后无法恢复。`;
    if(typeof showConfirm === 'function'){
      showConfirm('删除练后日记', text, '取消', '删除', doDel);
    } else if(confirm(text)){
      doDel();
    }
  }, true);
})();
/* ===== 练后日记删除键补丁 结束 ===== */
/* ===== 分享/私人双模式补丁 开始 ===== */
(function(){
  const params = new URLSearchParams(location.search);
  const forcedGuest = params.get('guest') === '1';
  const forcedOwner = params.get('owner') === '1';

  if(forcedOwner){
    localStorage.setItem('fitness-owner-flag', '1');
    localStorage.removeItem('fitness-guest-mode');
  }

  function hasOwnerSignals(){
    const nick = localStorage.getItem('fitness-lianyu-nick') || '';
    const card = localStorage.getItem('fitness-ai-card');
    const mem = (localStorage.getItem('fitness-ai-memory') || '').trim();
    const hist = localStorage.getItem('fitness-lianyu-history') || '';
    return !!card || !!mem || (!!nick && nick !== '训练搭子') || hist.length > 2;
  }
  function dbHasData(){
    try{
      return (db && db.ex && Object.keys(db.ex).length > 0) ||
             (db && db.plans && Object.keys(db.plans).length > 0) ||
             (db && db.logs && Object.keys(db.logs).length > 0);
    }catch(e){ return false; }
  }

  let isGuestMode = false;
  if(forcedGuest){
    isGuestMode = true;
  } else if(localStorage.getItem('fitness-guest-mode') === '1'){
    isGuestMode = true;
  } else if(localStorage.getItem('fitness-owner-flag') === '1'){
    isGuestMode = false;
  } else {
    if(dbHasData() || hasOwnerSignals()){
      localStorage.setItem('fitness-owner-flag', '1');
      isGuestMode = false;
    } else {
      localStorage.setItem('fitness-guest-mode', '1');
      isGuestMode = true;
    }
  }

  if(!isGuestMode) return;

  if(!forcedGuest && !localStorage.getItem('fitness-lianyu-nick')){
    localStorage.setItem('fitness-lianyu-nick', '训练搭子');
  }

  /* 整句优先替换，避免出现怪句子 */
  const phrasePairs = [
    ['小狗记下了，今天真把力气都掏空了，去歇会儿。', '今天把力气都掏空了，去好好歇会儿吧。'],
    ['小狗看到了，累了就早点睡，明天我陪你慢点。', '累了就早点睡，明天我们慢点来。'],
    ['稳稳当当的一天，小狗给你记一笔。', '稳稳当当的一天，已经帮你记下来了。'],
    ['今天状态挺得劲，小狗也跟着摇尾巴。', '今天状态挺得劲，继续保持！'],
    ['这么舒嫩？白总今天很漂亮，小狗记一辈子。', '状态这么好？今天真棒，继续保持！'],
    ['小狗记下了，今天辛苦啦。', '今天辛苦啦，已经记下来了。'],
    ['今天不想练也没关系，过来跟我说说。', '你好呀，我是你的训练搭子。今天想练什么，或者想聊聊计划？'],
    ['不想练，哄哄我。', '今天不太想练，给我一点动力。']
  ];

  const wordPairs = [
    ['💬 恋与肌肉', '💬 AI 训练搭子'],
    ['恋与肌肉', 'AI 训练搭子'],
    ['小狗与聊天页', 'AI 搭子与聊天页'],
    ['小狗备注（顶部和菜单显示）', 'AI 备注（顶部和菜单显示）'],
    ['小狗备注', 'AI 备注'],
    ['小狗头像', '搭子头像'],
    ['给小狗的备注：', '给 AI 搭子的备注：'],
    ['哄哄我', '鼓励一下'],
    ['夸夸我', '打打气'],
    ['白总', '你'],
    ['小狗', '训练搭子']
  ];

  function neutralizeText(str){
    if(!str) return str;
    let out = String(str);
    phrasePairs.forEach(([a,b])=>{
      if(out.includes(a)) out = out.split(a).join(b);
    });
    wordPairs.forEach(([a,b])=>{
      if(out.includes(a)) out = out.split(a).join(b);
    });
    return out;
  }

  function walkText(root){
    if(!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let n;
    while((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(node=>{
      const old = node.nodeValue;
      if(!old) return;
      const next = neutralizeText(old);
      if(next !== old) node.nodeValue = next;
    });
  }

  function neutralizeAttrs(root){
    if(!root || !root.querySelectorAll) return;
    const els = root.querySelectorAll('[placeholder],[title],[aria-label]');
    els.forEach(el=>{
      ['placeholder','title','aria-label'].forEach(attr=>{
        const v = el.getAttribute(attr);
        if(!v) return;
        const next = neutralizeText(v);
        if(next !== v) el.setAttribute(attr, next);
      });
    });
  }

  let scheduled = false;
  function scheduleNeutralize(){
    if(scheduled) return;
    scheduled = true;
    requestAnimationFrame(()=>{
      scheduled = false;
      neutralizeUI();
    });
  }

  function neutralizeUI(){
    if(!isGuestMode) return;

    // 全页面文本 + 弹窗 + toast + 动态生成的内容
    walkText(document.body);
    neutralizeAttrs(document.body);

    const title = document.getElementById('lianyuTitle');
    if(title){
      const next = neutralizeText(title.textContent);
      if(next !== title.textContent) title.textContent = next;
    }

    const menuNick = document.getElementById('menuDogNick');
    if(menuNick){
      const next = neutralizeText(menuNick.textContent);
      if(next !== menuNick.textContent) menuNick.textContent = next;
    }

    // 快捷按钮实际发给 AI 的话
    document.querySelectorAll('#lianyuQuick [data-quick]').forEach(b=>{
      const next = neutralizeText(b.dataset.quick);
      if(next !== b.dataset.quick) b.dataset.quick = next;
    });

    // 默认头像 🐶 → 🤖（只在没图片且还是 🐶 时改，避免循环）
    document.querySelectorAll('.wx-avatar, #setAvatarDogPreview').forEach(el=>{
      if(el.children.length === 0 && el.textContent.trim() === '🐶'){
        el.textContent = '🤖';
      }
    });
    const dogPreview = document.getElementById('setAvatarDogPreview');
    if(dogPreview && !dogPreview.querySelector('img') && dogPreview.textContent.trim() !== '🤖'){
      dogPreview.textContent = '🤖';
    }

    // manifest 里应用名也中性化
    const mLink = document.querySelector('link[rel="manifest"]');
    if(mLink && mLink.href.includes(encodeURIComponent('恋与肌肉'))){
      mLink.href = mLink.href
        .split(encodeURIComponent('恋与肌肉')).join(encodeURIComponent('训练搭子'));
    }
    const appleTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if(appleTitle && appleTitle.content.includes('恋与肌肉')){
      appleTitle.content = '我的训练计划';
    }
  }

  /* 拦截保存日记后的小狗吐槽 */
  if(typeof window.showDogComment === 'function' && !window.showDogComment.__guestWrapped){
    const origShowDog = window.showDogComment;
    window.showDogComment = function(msg){
      return origShowDog.call(this, neutralizeText(msg));
    };
    window.showDogComment.__guestWrapped = true;
  }

  neutralizeUI();
  new MutationObserver(scheduleNeutralize).observe(document.body, {childList:true, subtree:true});
  document.addEventListener('click', ()=>setTimeout(scheduleNeutralize, 60), true);

  /* prompt 提示语中性化 */
  const origPrompt = window.prompt;
  window.prompt = function(msg, def){
    if(isGuestMode && typeof msg === 'string'){
      msg = neutralizeText(msg);
      if(def === '小狗') def = '训练搭子';
    }
    return origPrompt.call(window, msg, def);
  };

  /* 拦截 AI 请求系统提示词 */
  const origFetch = window.fetch;
  window.fetch = function(input, init){
    try{
      const url = typeof input === 'string' ? input : (input && input.url) || '';
      const isChat = /chat\/completions/i.test(url);
      if(isGuestMode && isChat && init && init.method === 'POST' && typeof init.body === 'string'){
        const payload = JSON.parse(init.body);
        if(Array.isArray(payload.messages) && payload.messages[0] && payload.messages[0].role === 'system'){
          let sys = payload.messages[0].content || '';
          sys = neutralizeText(sys)
            .replace(/【当前模式：恋与肌肉】/g, '【当前模式：AI 训练搭子】')
            .replace(/【用户对小狗的备注】[^\n]*/g, '【用户对搭子的备注】训练搭子');

          const hasCustom = !!localStorage.getItem('fitness-ai-card') ||
                            !!(localStorage.getItem('fitness-ai-memory') || '').trim();
          if(!hasCustom){
            sys = sys
              .replace(/你是小狗。你要陪用户，语气和设定如下。/g, '你是用户的健身训练搭子。')
              .replace(/你是小狗/g, '你是训练搭子')
              .replace(/小狗/g, '训练搭子')
              .replace(/嘴欠但心软、傲气、护食、偶尔吃醋，对我宠一点。/g, '自然、友善、支持性的健身训练搭子，先接住用户情绪，再给具体可执行建议。');
          }
          payload.messages[0].content = sys;
          init = Object.assign({}, init, { body: JSON.stringify(payload) });
        }
      }
    }catch(e){}
    return origFetch.call(this, input, init);
  };
})();
/* ===== 分享/私人双模式补丁 结束 ===== */
/* ===== 饮水与身体卡片折叠补丁 开始 ===== */
(function(){
  const dash = document.getElementById('upDash');
  if(!dash || document.getElementById('upHealthToggle')) return;

  const style = document.createElement('style');
  style.textContent = `
#upDash.up-collapsed{ display:none !important; }
.up-health-toggle{
  display:flex; align-items:center; justify-content:space-between; gap:8px;
  width:100%; padding:9px 13px; margin:0 0 12px;
  background:var(--card); border:1px solid var(--surface); border-radius:14px;
  color:var(--text); font-size:12px; font-weight:600;
  box-shadow:0 3px 10px rgba(0,0,0,.04);
  text-align:left;
}
.up-health-toggle:active{ transform:scale(.99); background:var(--surface); }
.up-health-summary{ display:flex; align-items:center; gap:10px; flex-wrap:wrap; min-width:0; }
.up-health-arrow{ color:var(--muted); font-size:11px; flex:none; margin-left:auto; white-space:nowrap; }
`;
  document.head.appendChild(style);

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.id = 'upHealthToggle';
  toggle.className = 'up-health-toggle';
  dash.parentNode.insertBefore(toggle, dash);

  function getKey(){
    try{ return (typeof sel !== 'undefined' && sel) ? sel : fmt(new Date()); }
    catch(e){ return fmt(new Date()); }
  }

  function updateBar(){
    const key = getKey();
    const target = (db.profile && db.profile.targetWater) || 8;
    const water = (db.water && Number(db.water[key])) || 0;
    const logs = db.bodyLogs || [];
    const last = logs.length ? logs[logs.length - 1] : null;
    const weightText = (last && last.weight) ? (last.weight + 'kg') : '--';
    const isCollapsed = dash.classList.contains('up-collapsed');
    toggle.innerHTML = `
      <span class="up-health-summary">
        <span>💧 饮水 ${water}/${target} 杯</span>
        <span>⚖️ 体重 ${weightText}</span>
      </span>
      <span class="up-health-arrow">${isCollapsed ? '▾ 展开' : '▴ 收起'}</span>
    `;
  }

  const saved = localStorage.getItem('fitness-up-dash-collapsed');
  const startCollapsed = saved === null ? true : saved === '1';
  dash.classList.toggle('up-collapsed', startCollapsed);

  toggle.onclick = ()=>{
    const collapsed = dash.classList.toggle('up-collapsed');
    localStorage.setItem('fitness-up-dash-collapsed', collapsed ? '1' : '0');
    updateBar();
  };

  updateBar();

  new MutationObserver(()=>updateBar()).observe(dash, {childList:true, subtree:true});
  document.addEventListener('click', ()=>setTimeout(updateBar, 60), true);
})();
/* ===== 饮水与身体卡片折叠补丁 结束 ===== */