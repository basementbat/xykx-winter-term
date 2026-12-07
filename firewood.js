// Optional rule. Disable this module and all dishes still finish cooking naturally.
Feast.mechanisms.push({
  id:"firewood",enabled:true,
  on:{
    "round:setup"(game){game.state.wood={index:0,wait:0};},
    "time:tick"(game,{dt}){
      const wood=game.state.wood;wood.wait=Math.max(0,wood.wait-dt);
    },
    "player:step"(game,{player}){
      const state=game.state,wood=state.wood,level=Feast.level;
      const spot=level.woodSpots[wood.index];
      if(!spot||wood.wait>0||Math.hypot(player.x-spot.x,player.y-spot.y)>12)return;
      const cooking=state.items.filter(i=>i.status==="cooking");
      if(!cooking.length)return;
      for(const dish of cooking)dish.wait=Math.max(0,dish.wait-level.woodLead);
      wood.index=(wood.index+1)%level.woodSpots.length;wood.wait=level.woodRespawn;state.woodCount++;
      game.notify("拾柴添火 · 备餐提前 "+level.woodLead+" 秒");game.emit("wood:picked",{player});
    }
  }
});
