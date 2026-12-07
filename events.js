// A timed event owns its temporary rules. The engine expires them at end time.
Feast.events.push({
  id:"winterLights",name:"冬灯初上",effect:"全员加速 30%，寒风暂歇",
  art:"eventLights",starts:[38,108,178],duration:20,enabled:true,
  rules:{calm:true,speed:1.3}
});
