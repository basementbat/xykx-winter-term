Feast.obstacles.push({
  id:"coldWind",enabled:true,
  paths:[{x:145,y:138,rx:71,ry:23,period:15,offset:.2},
    {x:336,y:188,rx:61,ry:30,period:18,offset:2.3},
    {x:183,y:246,rx:53,ry:17,period:13,offset:4}],
  update(game){
    const s=game.state;
    s.winds=this.paths.map((path,i)=>{
      const a=s.elapsed*Math.PI*2/path.period+path.offset;
      return {id:i,x:path.x+Math.sin(a)*path.rx,y:path.y+Math.sin(2*a)*path.ry};
    });
    if(game.hasRule("calm"))return;
    for(const player of s.players){
      if(player.grace>0)continue;
      const wind=s.winds.find(w=>Math.hypot(w.x-player.x,(w.y-player.y)*1.18)<14);
      if(!wind)continue;
      player.grace=2.5;
      const blocked=Boolean(player.buffs.shield);
      if(!blocked)player.slow=1.35;
      game.emit("obstacle:contact",{player,obstacle:this.id,blocked});
      game.notify(blocked?"暖灯挡住了寒风":player.slot+"P 遇到寒风 · 减速 1.4 秒",1.4);
    }
  }
});
