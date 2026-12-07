(() => {
  "use strict";
  // All artwork is drawn to a low-resolution grid and enlarged with nearest-neighbour sampling.
  const A=Feast.art;
  A.rand=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  class Pixels {
    constructor(context){this.c=context;}
    r(x,y,w,h,color){if(w<=0||h<=0)return;this.c.fillStyle=color;this.c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
    l(x0,y0,x1,y1,color,width=1){
      x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
      const dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1;
      let err=dx+dy;
      for(;;){this.r(x0,y0,width,width,color);if(x0===x1&&y0===y1)break;const e=2*err;if(e>=dy){err+=dy;x0+=sx;}if(e<=dx){err+=dx;y0+=sy;}}
    }
    p(points,color){
      const ys=points.map(p=>p[1]),lo=Math.floor(Math.min(...ys)),hi=Math.ceil(Math.max(...ys));
      for(let y=lo;y<hi;y++){
        const cuts=[],scan=y+.5;
        for(let i=0,j=points.length-1;i<points.length;j=i++){
          const a=points[j],b=points[i];if((a[1]>scan)===(b[1]>scan))continue;
          cuts.push(a[0]+(scan-a[1])*(b[0]-a[0])/(b[1]-a[1]));
        }
        cuts.sort((a,b)=>a-b);for(let k=0;k+1<cuts.length;k+=2){const x=Math.round(cuts[k]);this.r(x,y,Math.round(cuts[k+1])-x,1,color);}
      }
    }
    e(x,y,rx,ry,color){
      for(let j=-Math.ceil(ry);j<=ry;j++){const span=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));this.r(x-span,y+j,2*span+1,1,color);}
    }
    at(x,y,fn,sx=1,sy=sx){this.c.save();this.c.translate(Math.round(x),Math.round(y));this.c.scale(sx,sy);fn(this);this.c.restore();}
  }
  A.Pixels=Pixels;
  A.shadow=(g,x,y,w,h)=>g.e(x+2,y,w,h,"#849bb7");
  function steam(g,x,y,tone="#f1ece2"){g.r(x,y,2,3,tone);g.r(x+1,y-3,2,3,tone);g.r(x,y-5,1,2,tone);}
  function dumpling(g,x,y){
    g.p([[x,y+6],[x+1,y+3],[x+3,y+3],[x+4,y+1],[x+6,y+2],[x+8,y],[x+10,y+2],[x+12,y+2],[x+13,y+5],[x+15,y+6],[x+14,y+8],[x+2,y+8]],"#9e8062");
    g.p([[x+1,y+6],[x+3,y+4],[x+4,y+2],[x+6,y+3],[x+8,y+1],[x+10,y+3],[x+12,y+3],[x+13,y+5],[x+14,y+6],[x+10,y+7],[x+3,y+7]],"#fff1c8");
    g.r(x+5,y+3,1,2,"#ccad85");g.r(x+8,y+2,1,3,"#cdb790");g.r(x+11,y+4,1,2,"#c6ac87");g.r(x+4,y+6,7,1,"#ebd6ae");
  }
  function banquet(g){
    const o="#443946";
    steam(g,14,9,"#a2afb8");steam(g,23,6,"#dfe0d7");steam(g,31,9,"#b6c3c7");
    g.e(24,35,21,5,"#121e30");g.e(24,30,21,9,o);g.r(3,25,43,6,o);
    g.e(24,29,20,8,"#b57a44");g.r(4,22,41,10,"#b77d47");
    g.e(24,26,20,7,"#e8ad66");g.e(24,23,20,8,"#f5cc86");g.e(24,22,17,6,"#925c39");
    g.at(4,4,()=>{dumpling(g,3,11);dumpling(g,16,9);dumpling(g,14,15);});
    g.p([[4,24],[11,29],[24,32],[35,30],[44,25],[43,29],[35,33],[23,35],[11,32],[4,28]],"#ffd48b");
    g.r(8,29,2,3,"#855b3a");g.r(16,32,2,4,"#91653c");g.r(29,32,2,4,"#936438");g.r(38,29,2,4,"#965d38");g.r(10,35,7,1,"#ebad69");g.r(24,37,8,1,"#dea363");
  }
  function bowl(g){steam(g,18,7);steam(g,28,6,"#a9b9c4");
    g.e(24,34,15,3,"#142235");g.p([[4,20],[43,20],[40,29],[32,34],[29,36],[18,36],[16,33],[8,29]],"#374958");
    g.p([[6,21],[41,21],[38,28],[30,32],[18,32],[10,28]],"#71a9b3");
    g.p([[10,26],[18,29],[29,29],[38,25],[37,28],[30,32],[18,32]],"#508493");g.e(24,20,19,8,"#d7d5b7");g.e(24,20,17,6,"#9e765a");
    for(const [x,y,c] of [[15,18,"#f9e8cc"],[25,16,"#fff3d7"],[33,20,"#ebbec0"],[22,22,"#ffebd5"]]){g.e(x,y,5,4,"#b39886");g.e(x,y-1,5,3,c);g.r(x-2,y-2,3,1,"#fff2e3");}
    g.r(13,27,7,1,"#c5e5db");g.r(21,33,8,2,"#b1c9cc");
  }
  function wine(g){g.e(24,37,15,3,"#172133");g.p([[18,6],[29,6],[29,13],[33,16],[37,21],[38,30],[35,35],[30,38],[17,38],[12,35],[10,30],[11,21],[17,14]],"#5a443b");
    g.p([[18,13],[28,13],[31,17],[35,21],[36,29],[33,34],[28,36],[18,36],[14,33],[12,28],[13,21]],"#c38e56");
    g.e(23,25,10,10,"#dfaf76");g.r(14,22,2,7,"#f3d397");g.r(18,7,11,6,"#d5b180");g.r(16,5,15,4,"#8e423f");g.r(17,5,12,2,"#ce6554");g.r(16,11,15,2,"#ecc777");g.p([[24,16],[32,23],[24,31],[16,23]],"#a3423d");g.r(22,20,4,1,"#f3d08c");g.r(23,22,2,5,"#f3d08c");g.r(21,24,6,1,"#f3d08c");
    g.l(30,10,35,14,"#b74942",2);g.r(34,14,2,4,"#d98d65");
  }
  A.lantern=(g,x,y,s=1)=>g.at(x,y,()=>{
    g.r(-1,-5,1,6,"#50516a");g.r(-4,0,8,2,"#563d3c");g.r(-3,1,6,1,"#f6c370");
    g.p([[-4,2],[4,2],[6,5],[6,10],[3,13],[-3,13],[-6,10],[-6,5]],"#823e40");
    g.e(0,7,5,5,"#e66d4a");g.e(0,7,3,5,"#ffaf61");g.r(-1,4,2,6,"#ffdc86");
    g.r(-4,12,8,2,"#69403d");g.r(-2,14,4,1,"#e9b964");g.r(0,15,1,4,"#b75542");g.r(-1,18,3,2,"#e6a262");
  },s);
  A.log=(g,x,y)=>g.at(x,y,()=>{
    g.e(0,3,7,3,"#8c98a6");for(const [a,b] of [[-4,0],[-1,2],[0,-2]]){g.p([[a-2,b],[a+4,b-5],[a+7,b-4],[a+7,b-1],[a+1,b+4],[a-2,b+3]],"#765137");g.l(a,b,a+5,b-4,"#cb9c60",2);g.r(a-1,b+1,3,2,"#e9c38c");}
  });
  A.actor=(g,x,y,id,face=1,step=0)=>{
    const blue=id!=="envoy",dark="#293448",hair=blue?"#403c40":"#483742",coat=blue?"#416b90":"#a04f52",light=blue?"#7aa3bf":"#dc8581",scarf=blue?"#e9b359":"#e9cd9c";
    g.at(x,y,()=>{
      const s=Math.sin(step*2)>0?1:0;
      g.r(-5,-4,4,4-s,dark);g.r(2,-4,4,3+s,dark);g.r(-6,-1-s,5,2,"#445060");g.r(2,-2+s,5,2,"#445060");
      g.p([[-4,-14],[4,-14],[7,-11],[8,-7],[6,-5],[5,-3],[-5,-3],[-7,-5],[-8,-8],[-6,-11]],dark);
      g.p([[-4,-13],[4,-13],[6,-10],[5,-6],[5,-4],[-5,-4],[-6,-9]],coat);
      g.r(-7,-10,3,4,light);g.r(5,-10,3,4,coat);g.r(-7,-7,3,2,"#dfb18e");g.r(6,-7,2,2,"#edc39e");
      g.r(-4,-7,9,1,light);g.r(1,-11,1,6,scarf);g.r(-5,-5,3,1,light);
      g.r(-6,-22,12,9,dark);g.r(-7,-20,2,5,dark);g.r(5,-20,2,6,dark);g.r(-5,-20,10,7,"#e6b18d");g.r(-3,-20,8,6,"#f5d3aa");
      g.r(-4,-16,2,1,"#db9c83");g.r(3,-16,2,1,"#db9c83");g.r(-2,-18,1,2,dark);g.r(3,-18,1,2,dark);
      g.r(-4,-23,9,3,hair);g.r(-5,-22,3,5,hair);g.r(-2,-22,4,3,hair);g.r(3,-22,2,2,hair);
      if(blue){
        g.r(-5,-25,8,2,dark);g.r(-6,-24,12,3,hair);g.r(1,-26,3,3,hair);g.r(-4,-23,10,1,"#b18454");
        for(const a of [-3,2]){g.r(a,-24,4,3,"#d3ae6f");g.r(a+1,-24,2,2,"#82b2bf");}
        g.r(-5,-14,10,3,scarf);g.r(-5,-13,3,7,"#d89943");g.r(-5,-8,3,2,"#f6d784");g.r(-1,-13,5,1,"#ffe09c");
      }else{
        g.r(-6,-24,12,3,"#813e4b");g.r(-4,-26,8,2,"#bb6060");g.r(-6,-23,12,2,"#e6cdc2");g.r(-7,-21,2,6,"#bf6b6b");g.r(4,-24,3,3,"#efc674");
        g.r(-5,-14,10,3,scarf);g.r(2,-12,3,5,"#d4b784");g.r(-3,-12,3,2,"#ecbc69");
      }
    },face,1);
  };
  A.icon=(canvas,id)=>{
    if(!canvas)return;
    const c=canvas.getContext("2d"),g=new Pixels(c);
    c.clearRect(0,0,canvas.width,canvas.height);c.imageSmoothingEnabled=false;
    c.save();c.scale(canvas.width/48,canvas.height/44);
    switch(id){
      case "banquet":case "dumplings":banquet(g);break;
      case "riceballs":bowl(g);break;
      case "wine":wine(g);break;
      case "wood":g.at(22,25,()=>A.log(g,0,0),2.1);break;
      case "gear":case "envoy":g.at(24,54,()=>A.actor(g,0,0,id),1.7);break;
      case "lantern":A.lantern(g,24,6,1.7);break;
      case "eventLights":
        g.l(2,3,23,10,"#b49c7b");g.l(23,10,46,3,"#b49c7b");A.lantern(g,12,8,1.05);A.lantern(g,34,9,.75);
        for(const [x,y] of [[3,27],[28,32],[41,24]]){g.r(x-2,y,5,1,"#e3bb73");g.r(x,y-2,1,5,"#e3bb73");}break;
      default:banquet(g);
    }
    c.restore();
  };
})();
