(() => {
  "use strict";
  const A=Feast.art;
  function cacheObject(obj){
    const canvas=document.createElement("canvas");canvas.width=256;canvas.height=102;
    const c=canvas.getContext("2d");c.imageSmoothingEnabled=false;c.translate(77-obj.x,80-obj.y);obj.draw(new A.Pixels(c));
    return {y:obj.y,draw:g=>g.c.drawImage(canvas,Math.round(obj.x)-77,Math.round(obj.y)-80)};
  }
  function gust(g,x,y,time,id){
    const slide=Math.sin(time*2+id)*2;
    g.at(x,y,()=>{
      const c=g.c;c.globalAlpha=.40;g.e(1,4,14,4,"#92b7c8");c.globalAlpha=.9;
      const lines=[
        [[-20,-2],[-12,-2],[-9,-4],[4,-4],[6,-6],[6,-8],[4,-10],[0,-10],[-2,-8],[-1,-6],[2,-6]],
        [[-17,1],[-9,1],[-6,0],[8,0],[11,-2],[13,-2]],
        [[-11,4],[3,4],[7,6],[10,6],[12,4],[11,2],[9,2]]];
      for(let k=0;k<lines.length;k++){
        const line=lines[k],shift=Math.round(slide*(k-1));
        for(let i=1;i<line.length;i++){
          const [a,b]=line[i-1],[d,e]=line[i];
          g.l(a+shift,b+1,d+shift,e+1,"#73a3b9");g.l(a+shift,b,d+shift,e,"#f4fbfc");
        }
      }
      for(let i=0;i<5;i++){const t=(time*.9+i/5)%1;g.r(-23+t*41,Math.sin(i*5+t*7)*5-2,i%2+1,1,"#effdff");}
      c.globalAlpha=1;
    });
  }
  class Renderer {
    constructor(canvas,labels){
      this.canvas=canvas;this.ctx=canvas.getContext("2d");this.g=new A.Pixels(this.ctx);
      this.ctx.imageSmoothingEnabled=false;this.labels=labels;
      const scene=A.makeScene();this.floor=scene.ground;this.objects=scene.objects.map(cacheObject);this.tables=new Map();
      this.drawTable=scene.table;
      const rand=A.rand(721);
      this.snow=Array.from({length:60},()=>({x:rand()*512,y:rand()*312,size:rand()>.85?2:1,speed:4+rand()*9}));
      this.shade=this.ctx.createRadialGradient(256,153,90,255,154,299);
      this.shade.addColorStop(0,"#39487100");this.shade.addColorStop(.73,"#3d4b7608");this.shade.addColorStop(1,"#25396047");
      this.labelNodes=new Map();
    }
    label(id,text,x,y,kind){
      let el=this.labelNodes.get(id);
      if(!el){el=document.createElement("span");this.labels.append(el);this.labelNodes.set(id,el);}
      if(el.textContent!==text)el.textContent=text;
      el.className="map-label "+kind;el.style.left=(x/512*100)+"%";el.style.top=(y/312*100)+"%";el.hidden=false;this.visible.add(id);
    }
    draw(game,t){
      const s=game.state,g=this.g,c=this.ctx;
      this.visible=new Set();
      c.drawImage(this.floor,0,0);
      if(!this.tables.has(s.served)){const loc=Feast.level.table;this.tables.set(s.served,cacheObject({x:loc.x,y:loc.y+6,draw:g=>this.drawTable(g,loc.x,loc.y,s.served)}));}
      const actors=[...this.objects,this.tables.get(s.served)];
      const fireSpot=s.wood && Feast.level.woodSpots[s.wood.index];
      if(fireSpot && s.wood.wait<=0 && s.items.some(i=>i.status==="cooking")){
        if(s.phase==="playing")this.label("firewood","柴火",fireSpot.x,fireSpot.y-10,"");
        actors.push({y:fireSpot.y,draw:g=>{
          g.e(fireSpot.x,fireSpot.y+1,10,3,"#c9b78d");A.log(g,fireSpot.x,fireSpot.y);
          for(let i=0;i<3;i++){let a=t+i*2;const x=fireSpot.x+Math.cos(a)*9,y=fireSpot.y-4+Math.sin(a)*4;g.r(x-1,y,3,1,"#fff3bb");g.r(x,y-1,1,3,"#fff3bb");}
        }});
      }
      for(const item of s.items){
        this.label("station-"+item.id,item.name,item.x,item.labelY,item.status==="available"?"ready":"");
        if(item.status==="available"){
          actors.push({y:item.y+1,draw:g=>{let y=item.y-3+Math.round(Math.sin(t*3)*1.5);
            g.e(item.x,item.y+1,5,2,"#baab92");g.p([[item.x,y],[item.x-4,y-5],[item.x-2,y-7],[item.x+2,y-7],[item.x+4,y-5]],"#8a6042");
            g.p([[item.x,y-1],[item.x-3,y-5],[item.x,y-7],[item.x+3,y-5]],"#ffe08e");}});
        }
      }
      const table=Feast.level.table;
      this.label("table","中央餐桌",table.x,table.y-23,"table");
      for(const p of s.players){
        actors.push({y:p.y,draw:g=>{
          g.e(p.x+1,p.y+1,8,3,"#91a5b7");
          if(p.buffs.shield){g.c.globalAlpha=.45;g.e(p.x,p.y-12,12,17,"#ffe6a2");g.c.globalAlpha=1;g.l(p.x-9,p.y-21,p.x-6,p.y-25,"#ffeda6",2);g.r(p.x+10,p.y-17,1,10,"#fff3c2");}
          if(p.buffs.haste){for(let i=0;i<3;i++)g.r(p.x-p.face*(10+i*2),p.y-4-i*5,4+i,1,"#ffdc8e");}
          A.actor(g,p.x,p.y,p.character.art,p.face,p.moving?p.walk:0);
          if(p.slow>0)for(let i=0;i<3;i++)g.r(p.x-6+i*5,p.y-29+Math.sin(t*10+i)*2,2,2,"#dcffff");
        }});
        let label=p.slot+"P";
        if(p.carry)label+=" · "+s.items.find(i=>i.id===p.carry).name;
        this.label("p"+p.slot,label,p.x,p.y-29,"player "+(p.slot===2?"two":""));
      }
      if(!game.hasRule("calm"))for(const w of s.winds)actors.push({y:w.y+1,draw:g=>gust(g,w.x,w.y,t,w.id)});
      actors.sort((a,b)=>a.y-b.y);for(const a of actors)a.draw(g);
      for(const f of s.flashes){c.strokeStyle="#ffe9aa";c.lineWidth=1;c.beginPath();c.ellipse(f.x,f.y-5,f.size*(1-f.ttl/.75),f.size*.55*(1-f.ttl/.75),0,0,7);c.stroke();}
      for(const flake of this.snow){
        const x=(flake.x+t*2+Math.sin(t*.3+flake.y)*2)%512,y=(flake.y+t*flake.speed)%312;
        c.globalAlpha=flake.size===2?.68:.82;g.r(x,y,flake.size,1,"#ffffff");if(flake.size===2)g.r(x+1,y-1,1,1,"#f9ffff");
      }
      c.globalAlpha=1;c.fillStyle=this.shade;c.fillRect(0,0,512,312);
      if(game.hasRule("calm")){
        c.fillStyle="#ffcb7027";c.fillRect(0,0,512,312);
        for(let i=0;i<19;i++){const x=(i*83+Math.sin(t+i)*3)%512,y=312-(i*37+t*7)%312;g.r(x-1,y,3,1,"#fff0b1");g.r(x,y-1,1,3,"#ffecb4");}
      }
      for(const [id,el] of this.labelNodes)if(!this.visible.has(id))el.hidden=true;
    }
  }
  A.Renderer=Renderer;
  A.sky=canvas=>{
    const w=window.innerWidth,h=window.innerHeight;canvas.width=Math.ceil(w/2);canvas.height=Math.ceil(h/2);
    const g=new A.Pixels(canvas.getContext("2d")),rand=A.rand(122);
    for(let i=0;i<w*h/4700;i++){
      const x=rand()*canvas.width,y=rand()*canvas.height;if(i%17===0){g.r(x-1,y,3,1,"#496077");g.r(x,y-1,1,3,"#496077");}else g.r(x,y,1,1,["#314459","#3e5368","#52677b"][i%3]);
    }
    for(let layer=0;layer<2;layer++){
      for(let i=0;i<canvas.width/14;i++){const x=i*16+rand()*12,height=10+rand()*22,y=canvas.height+(layer?9:3);
        for(let j=0;j<3;j++){const r=height*(.14+j*.07);g.p([[x,y-height+j*height/6],[x-r,y-height*.48+j*height/4],[x+r,y-height*.48+j*height/4]],layer?"#101a29":"#152234");}}
    }
  };
})();
