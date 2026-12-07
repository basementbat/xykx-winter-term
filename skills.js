Feast.skills.dash = {
  name:"踏雪疾行", cooldown:9, duration:3, hint:"移速翻倍，持续 3 秒",
  activate(game,player){ game.buff(player,"haste",3,2); }
};
Feast.skills.ward = {
  name:"围炉暖灯", cooldown:12, duration:5, hint:"为附近队友挡风 5 秒",
  activate(game,player){
    for(const ally of game.state.players){
      if(Math.hypot(ally.x-player.x,ally.y-player.y)<=72){
        game.buff(ally,"shield",5,1); ally.slow=0;
      }
    }
    game.state.flashes.push({x:player.x,y:player.y,ttl:.7,size:72});
  }
};
