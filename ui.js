(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const F=Feast,game=new F.Game(), renderer=new F.art.Renderer($("scene"),$("map-labels"));
  const paths={
    book:'<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14"/>',
    muted:'<path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6m0-6-5 6"/>',
    sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
    clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 6v6l4 2"/>',
    user:'<circle cx="12" cy="8" r="3.2"/><path d="M5 20v-2a7 6 0 0 1 14 0v2z"/>',
    users:'<circle cx="9" cy="8" r="3"/><path d="M3 19v-2a6 5 0 0 1 12 0v2zM16 5a3 3 0 0 1 0 6m1 2c3 0 4 2 4 5"/>',
    play:'<path d="m6 4 13 8-13 8z" fill="currentColor" stroke="none"/>',
    pause:'<path d="M7 5h3v14H7zm7 0h3v14h-3z" fill="currentColor" stroke="none"/>',
    basket:'<path d="m7 9 4-6m6 6-4-6M3 9h18l-2 11H5zM8 12l1 5m3-5v5m4-5-1 5"/>',
    swap:'<path d="M4 8h15l-3-3m4 11H5l3 3"/>',
    spark:'<path d="m11 3 2.1 6.1L19 12l-5.9 2.4L11 21l-2.3-6.6L3 12l5.7-2.9zM19 2v5m-2.5-2.5h5"/>',
    keyboard:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M5 9h1m3 0h1m3 0h1m3 0h1M5 12h1m3 0h1m3 0h1m3 0h1m-10 3h8"/>',
    dash:'<path d="M2 8h12c6 0 6-6 2-6m-12 10h15c4 0 4 5 0 5M2 16h9c4 0 4 5 0 5"/>',
    ward:'<path d="m12 3 8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6zM9 12l2 2 4-5"/>'
  };
  const svg=key=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(paths[key]||paths.spark)+'</svg>';
  const icon=(el,key)=>{el.dataset.icon=key;el.innerHTML=svg(key);};
  document.querySelectorAll("[data-icon]").forEach(el=>icon(el,el.dataset.icon));
  document.querySelectorAll("canvas[data-art]").forEach(el=>F.art.icon(el,el.dataset.art));
  const set=(el,v)=>{v=String(v);if(el.textContent!==v)el.textContent=v;};
  const fmt=n=>{const whole=Math.ceil(Math.max(0,n));return String(Math.floor(whole/60)).padStart(2,"0")+":"+String(whole%60).padStart(2,"0");};
  const create=(tag,cl,txt)=>{const el=document.createElement(tag);if(cl)el.className=cl;if(txt!==undefined)el.textContent=txt;return el;};
  const art=(id,cl,w=48,h=44)=>{const el=create("canvas",cl);el.width=w;el.height=h;el.setAttribute("aria-hidden","true");F.art.icon(el,id);return el;};
  const keycaps=keys=>'<span class="keycap-pack">'+keys.map(k=>'<kbd>'+k+'</kbd>').join("")+'</span>';
  function keyGroup(n){
    return '<div class="key-group"><span class="key-hint"><small>'+n+'P</small>'+keycaps(n===1?["W","A","S","D"]:["↑","←","↓","→"])+' 移动</span><span class="key-hint">'+keycaps(n===1?["空格"]:["Enter"])+' 技能</span></div>';
  }
  const escapeHint='<span class="key-hint">'+keycaps(["Esc"])+' 暂停</span>';
  $("guide-keys").innerHTML=keyGroup(1)+keyGroup(2);
  let cards=[],rows=[],signature="";
  function rebuild(){
    const s=game.state;
    $("item-list").replaceChildren();rows=s.items.map(item=>{
      const row=create("div","item-row"),state=create("span","item-state");
      row.append(art(item.art,"item-icon"),create("span","item-name",item.name),state);
      $("item-list").append(row);return state;
    });
    $("players").replaceChildren();$("players").classList.toggle("compact",s.players.length===2);
    cards=s.players.map(p=>{
      const c=p.character,skill=F.skills[c.skill];
      const row=create("div","player-row"),top=create("div","player-info"),text=create("div"),name=create("div","player-name");
      name.append(create("span","player-badge "+(p.slot===2?"two":""),p.slot+"P"),document.createTextNode(c.name+" · "+c.role));
      text.append(name,create("div","player-note",skill.hint));top.append(art(c.art,"portrait",36,38),text);
      const line=create("div","skill-line"),mark=create("span");mark.innerHTML=svg(c.skill);
      const status=create("b");line.append(mark,document.createTextNode(skill.name),status);row.append(top,line);
      if(s.players.length===1){const foot=create("div","skill-foot");foot.innerHTML='<span><kbd>空格</kbd> 发动技能</span>';foot.append(create("span","","冷却 "+skill.cooldown+" 秒"));row.append(foot);}
      $("players").append(row);
      return status;
    });
    $("key-hints").innerHTML=keyGroup(1)+(game.mode===2?keyGroup(2):"")+escapeHint;
    document.querySelector(".subtext").textContent=s.items.length===3?"把三份开席物品带回中央餐桌":"把 "+s.items.length+" 份开席物品带回中央餐桌";
  }
  function sync(){
    const s=game.state,phase=s.phase,isReady=phase==="ready",paused=phase==="paused",end=["won","lost"].includes(phase);
    const sig=s.players.map(p=>p.character.id).join()+"/"+s.items.map(i=>i.id).join();
    if(sig!==signature){signature=sig;rebuild();}
    set($("time"),fmt(s.remaining));$("time").parentElement.classList.toggle("urgent",s.remaining<=30);
    set($("phase"),({ready:"待开席",playing:"备席中",paused:"已暂停",won:"已开席",lost:"已打烊"})[phase]);$("phase").classList.toggle("live",phase==="playing"||phase==="won");
    set($("count"),s.served);set($("total"),s.items.length);
    $("wood-tip").hidden=!s.wood||!s.items.some(i=>i.status==="cooking");
    if(s.wood)set($("wood-hint"),isReady?"拾取柴火，让下一道菜提前出锅":s.wood.wait>0?"添柴成功 · "+Math.ceil(s.wood.wait)+" 秒后出现新柴火":"拾取发光柴火，备餐提前 "+F.level.woodLead+" 秒");
    s.items.forEach((item,i)=>{
      const carrier=s.players.find(p=>p.carry===item.id);
      const state=({cooking:isReady?"备餐中":"备餐 "+fmt(item.wait),available:"可取菜",carried:(carrier?.slot||1)+"P 携带",served:"已上桌"})[item.status];
      set(rows[i],state);rows[i].className="item-state "+(item.status==="served"?"done":carrier?"carried":"");
    });
    s.players.forEach((p,i)=>{
      const buff=p.character.skill==="ward"?p.buffs.shield:p.character.skill==="dash"?p.buffs.haste:null;
      const status=buff?"生效 "+Math.ceil(buff.time)+"s":p.cooldown>0?"冷却 "+Math.ceil(p.cooldown)+"s":"就绪";
      set(cards[i],status);cards[i].style.color=buff?"#f4d18d":p.cooldown>0?"#a8b7cb":"";
    });
    const active=s.events[0],next=game.nextEvent(),evt=active?.def||next?.event;
    set($("event-name"),evt?.name||"冬夜安宁");set($("event-effect"),evt?.effect||"会场恢复平常的节奏");
    set($("event-status"),active?"生效中":next?"待触发":"已结束");
    const history=game.schedule.filter(p=>p.triggered);
    const base=history.length?history[history.length-1].start+history[history.length-1].event.duration:0;
    const percent=active?(active.end-s.elapsed)/active.def.duration*100:next?(s.elapsed-base)/(next.start-base)*100:100;
    $("event-fill").style.width=Math.min(100,Math.max(1,percent))+"%";
    set($("event-time"),active?"效果剩余 "+fmt(active.end-s.elapsed):next?fmt(next.start-s.elapsed)+" 后触发  ·  持续 "+evt.duration+" 秒":"本局时令已结束");
    set($("toast"),s.toast?.text||"");$("toast").classList.toggle("visible",Boolean(s.toast)&&phase==="playing");
    $("single").setAttribute("aria-pressed",String(game.mode===1));$("double").setAttribute("aria-pressed",String(game.mode===2));
    $("single").disabled=$("double").disabled=!isReady;$("cycle").hidden=!isReady||game.roster.length<2;
    const primary=phase==="playing"?"暂停游戏":paused?"继续游戏":end?"再开一席":"开始游戏";
    set($("primary-label"),primary);
    const mainIcon=$("primary").firstElementChild,iconKey=phase==="playing"?"pause":"play";if(mainIcon.dataset.icon!==iconKey)icon(mainIcon,iconKey);
    $("overlay").hidden=!(paused||end);
    if(paused||end){
      set($("result-title"),paused?"会场已暂停":phase==="won"?"齐活，开席！":"会场打烊啦");
      set($("result-description"),paused?"炉火和倒计时都在等你。":phase==="won"?"冬至好味齐聚一桌，趁热开席。":"收摊时间到了，再来一局备齐冬至宴吧。");
      set($("result-stats"),"已上桌 "+s.served+" / "+s.items.length+"　·　"+(end?"用时 "+fmt(s.elapsed):"剩余 "+fmt(s.remaining)));
      set($("overlay-primary"),paused?"继续游戏":"再开一席");
    }
  }
  let audioOn=false,ac;
  function beep(hz,length=.12,offset=0){
    if(!audioOn||!ac)return;
    const oscillator=ac.createOscillator(),gain=ac.createGain(),start=ac.currentTime+offset;
    oscillator.type="sine";oscillator.frequency.setValueAtTime(hz,start);
    gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.075,start+.012);gain.gain.exponentialRampToValueAtTime(.0001,start+length);
    oscillator.connect(gain);gain.connect(ac.destination);oscillator.start(start);oscillator.stop(start+length+.015);
  }
  $("audio").onclick=async()=>{
    try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();await ac.resume();audioOn=!audioOn;}catch{audioOn=false;}
    icon($("audio").firstElementChild,audioOn?"sound":"muted");
    $("audio").ariaLabel=$("audio").title=audioOn?"关闭音效":"开启音效";$("audio").setAttribute("aria-pressed",String(audioOn));beep(660);
  };
  for(const [event,hz] of [["round:start",440],["item:picked",660],["wood:picked",550],["skill:used",780],["obstacle:contact",180],["item:delivered",880],["event:start",990],["round:end",523]])game.on(event,()=>{beep(hz);if(event==="item:delivered"||event==="round:end")beep(hz*1.25,.18,.13);});
  $("fullscreen").onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{$("fullscreen").title="请按 F11 切换全屏";}};
  document.addEventListener("fullscreenchange",()=>{$("fullscreen").ariaLabel=$("fullscreen").title=document.fullscreenElement?"退出全屏":"全屏";});
  $("single").onclick=()=>game.setMode(1);$("double").onclick=()=>game.setMode(2);$("cycle").onclick=()=>game.cycle();
  function mainAction(){if(game.state.phase==="playing")game.pause();else if(game.state.phase==="paused")game.resume();else game.start();$("primary").blur();}
  $("primary").onclick=mainAction;$("overlay-primary").onclick=mainAction;$("overlay-back").onclick=()=>game.reset();
  let returnToPlay=false;
  $("help").onclick=()=>{returnToPlay=game.state.phase==="playing";if(returnToPlay)game.pause();$("guide").showModal();};
  $("help-close").onclick=$("help-ok").onclick=()=>$("guide").close();
  $("guide").addEventListener("close",()=>{if(returnToPlay&&document.hasFocus())game.resume();returnToPlay=false;});
  const controls=new Set(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowLeft","ArrowDown","ArrowRight","Space","Enter","NumpadEnter","Escape"]);
  addEventListener("keydown",e=>{
    if(!controls.has(e.code)||e.altKey||e.ctrlKey||e.metaKey||$("guide").open)return;
    if(e.code==="Escape"){
      if(game.state.phase==="playing"||game.state.phase==="paused"){e.preventDefault();if(!e.repeat)mainAction();}return;
    }
    if(game.state.phase!=="playing")return;
    e.preventDefault();
    if(e.code==="Space"||e.code==="Enter"||e.code==="NumpadEnter"){
      if(!e.repeat)game.skill(e.code==="Space"?1:2);
    }else game.keys.add(e.code);
  });
  addEventListener("keyup",e=>game.keys.delete(e.code));
  addEventListener("blur",()=>game.pause());
  document.addEventListener("visibilitychange",()=>{if(document.hidden)game.pause();});
  game.on("state:change",()=>{sync();renderer.draw(game,game.state.elapsed);});
  F.art.sky($("night-sky"));addEventListener("resize",()=>F.art.sky($("night-sky")));
  let previous=performance.now(),lastUI=0,visualTime=0;
  function frame(now){
    const delta=Math.min(.1,Math.max(0,(now-previous)/1000));previous=now;
    if(game.state.phase==="playing"){
      // Small fixed maximum substeps keep collision and pickup consistent on slower projectors.
      for(let left=delta;left>0;left-=1/60)game.tick(Math.min(left,1/60));
    }
    if(game.state.phase==="ready"||game.state.phase==="playing")visualTime+=delta;
    renderer.draw(game,visualTime);
    if(now-lastUI>=80){sync();lastUI=now;}
    requestAnimationFrame(frame);
  }
  sync();renderer.draw(game,0);requestAnimationFrame(frame);
})();
