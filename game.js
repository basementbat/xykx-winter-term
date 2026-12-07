(() => {
  "use strict";
  const F=Feast;
  class Game {
    constructor(){
      this.listeners=new Map();
      this.keys=new Set();
      this.selection=0;
      this.mode=1;
      this.reset();
    }
    get roster(){return F.characters.filter(c=>c.enabled!==false && F.skills[c.skill]?.enabled!==false && F.skills[c.skill]);}
    on(name,callback){
      if(!this.listeners.has(name))this.listeners.set(name,new Set());
      this.listeners.get(name).add(callback);
      return ()=>this.listeners.get(name)?.delete(callback);
    }
    emit(name,data={}){
      for(const callback of this.listeners.get(name)||[])callback(this,data);
      for(const module of this.modules){
        if(!this.disabled.has(module) && module.on?.[name])this.run(module,()=>module.on[name](this,data));
      }
    }
    run(module,fn){
      try {fn();} catch(error){
        this.disabled.add(module);
        console.error("已停用出错的游戏模块",module.id||module.name,error);
      }
    }
    reset(){
      this.keys.clear();
      this.modules=[...F.obstacles,...F.events,...F.objectives,...F.mechanisms].filter(m=>m.enabled!==false);
      this.disabled=new Set();
      const roster=this.roster;
      this.state={phase:"ready",elapsed:0,remaining:F.level.roundSeconds,served:0,
        players:Array.from({length:this.mode},(_,i)=>({slot:i+1,...F.level.spawns[i],
          character:roster[(this.selection+i)%roster.length],carry:null,cooldown:0,buffs:{},slow:0,grace:0,
          face:1,moving:false,walk:0})),
        items:F.items.filter(i=>i.enabled!==false).map(i=>({...i,status:i.readyAt>0?"cooking":"available",wait:i.readyAt})),
        winds:[],flashes:[],events:[],toast:null,wood:null,woodCount:0
      };
      this.schedule=F.events.filter(e=>e.enabled!==false).flatMap(event=>event.starts.map(start=>({event,start,triggered:false}))).sort((a,b)=>a.start-b.start);
      for(const module of F.obstacles.filter(o=>o.enabled!==false))this.run(module,()=>module.update?.(this,0));
      this.emit("round:setup");this.emit("state:change");
    }
    setMode(n){if(this.state.phase==="ready"){this.mode=n;this.reset();}}
    cycle(){if(this.state.phase==="ready"){this.selection=(this.selection+1)%this.roster.length;this.reset();}}
    start(){this.reset();this.state.phase="playing";this.notify("走到饺子摊前取菜，送回中央餐桌",4);this.emit("round:start");this.emit("state:change");}
    pause(){if(this.state.phase!=="playing")return;this.keys.clear();this.state.phase="paused";this.emit("state:change");}
    resume(){if(this.state.phase!=="paused")return;this.keys.clear();this.state.phase="playing";this.emit("state:change");}
    finish(won){
      if(this.state.phase!=="playing")return;
      this.keys.clear();this.state.phase=won?"won":"lost";
      this.emit("round:end",{won});this.emit("state:change");
    }
    notify(text,ttl=2.3){this.state.toast={text,ttl};}
    hasRule(key){return this.state.events.some(e=>e.def.rules?.[key]);}
    buff(p,id,time,factor){p.buffs[id]={time,factor};}
    skill(slot){
      const p=this.state.players[slot-1];
      if(this.state.phase!=="playing"||!p||p.cooldown>0)return;
      const skill=F.skills[p.character.skill];
      if(this.disabled.has(skill))return;
      this.run(skill,()=>{skill.activate(this,p);p.cooldown=skill.cooldown;this.notify(p.slot+"P "+skill.name+" · "+skill.hint);this.emit("skill:used",{player:p,skill});});
    }
    canStand(x,y){
      const b=F.level.bounds;
      if(x<b.left||x>b.right||y<b.top||y>b.bottom)return false;
      return !F.level.solids.some(r=>x>r.x-2&&x<r.x+r.w+2&&y>r.y-1&&y<r.y+r.h+2);
    }
    move(p,dt){
      const keys=p.slot===1?["KeyW","KeyS","KeyA","KeyD"]:["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"];
      let x=Number(this.keys.has(keys[3]))-Number(this.keys.has(keys[2]));
      let y=Number(this.keys.has(keys[1]))-Number(this.keys.has(keys[0]));
      // Arrow keys are an equivalent one-player layout.
      if(this.mode===1){x=Math.sign(x+Number(this.keys.has("ArrowRight"))-Number(this.keys.has("ArrowLeft")));y=Math.sign(y+Number(this.keys.has("ArrowDown"))-Number(this.keys.has("ArrowUp")));}
      const length=Math.hypot(x,y);
      p.moving=length>0;
      if(!length)return;
      if(x)p.face=Math.sign(x);
      const weather=this.state.events.reduce((v,e)=>v*(e.def.rules?.speed||1),1);
      const speed=F.level.speed*(p.carry?F.level.carrySpeed:1)*(p.slow>0?.4:1)*(p.buffs.haste?.factor||1)*weather;
      const step=speed*dt/length;
      if(this.canStand(p.x+x*step,p.y))p.x+=x*step;
      if(this.canStand(p.x,p.y+y*step))p.y+=y*step;
      p.walk+=dt*speed*.15;
    }
    serve(p){
      const s=this.state,t=F.level.table;
      if(p.carry){
        if(Math.hypot((p.x-t.x)/t.reachX,(p.y-t.y)/t.reachY)>1)return;
        const item=s.items.find(i=>i.id===p.carry);
        p.carry=null;item.status="served";s.served++;
        this.notify(item.name+"已上桌！  "+s.served+" / "+s.items.length);
        this.emit("item:delivered",{player:p,item});return;
      }
      const item=s.items.find(i=>i.status==="available"&&Math.hypot(p.x-i.x,p.y-i.y)<13);
      if(item){item.status="carried";p.carry=item.id;this.notify("已取"+item.name+" · 送回中央餐桌");this.emit("item:picked",{player:p,item});}
    }
    nextEvent(){return this.schedule.find(e=>!e.triggered&&!this.disabled.has(e.event));}
    tick(dt){
      const s=this.state;
      if(s.phase!=="playing"||dt<=0)return;
      const previous=s.elapsed;s.elapsed=Math.min(F.level.roundSeconds,s.elapsed+dt);s.remaining=Math.max(0,F.level.roundSeconds-s.elapsed);
      this.emit("time:tick",{previous,elapsed:s.elapsed,dt});
      for(const plan of this.schedule){
        if(!plan.triggered && !this.disabled.has(plan.event) && s.elapsed>=plan.start){
          plan.triggered=true;s.events.push({def:plan.event,end:plan.start+plan.event.duration,start:plan.start});
          this.emit("event:start",{event:plan.event});this.notify(plan.event.name+" · "+plan.event.effect,3.5);
        }
      }
      s.events=s.events.filter(e=>{
        if(s.elapsed<e.end)return true;
        this.emit("event:end",{event:e.def});return false;
      });
      if(s.remaining<=0){this.finish(false);return;}
      if(s.toast && (s.toast.ttl-=dt)<=0)s.toast=null;
      s.flashes=s.flashes.filter(f=>(f.ttl-=dt)>0);
      for(const item of s.items){
        if(item.status==="cooking" && (item.wait-=dt)<=0){
          item.status="available";item.wait=0;this.notify(item.name+"备好啦！快去取菜");this.emit("item:ready",{item});
        }
      }
      for(const p of s.players){
        p.cooldown=Math.max(0,p.cooldown-dt);p.slow=Math.max(0,p.slow-dt);p.grace=Math.max(0,p.grace-dt);
        for(const [id,b] of Object.entries(p.buffs)){if((b.time-=dt)<=0)delete p.buffs[id];}
        this.move(p,dt);this.serve(p);if(s.phase!=="playing")return;
        this.emit("player:step",{player:p,dt});
      }
      for(const o of F.obstacles){if(o.enabled!==false&&!this.disabled.has(o))this.run(o,()=>o.update?.(this,dt));}
    }
  }
  F.Game=Game;
})();
