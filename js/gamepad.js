// Controle de PS4 (DualShock 4) pela Gamepad API, mapeamento "standard"
APEX.pad=(()=>{
const el=document.getElementById('pad');let prev=[],lastBuzz=0,gp=null;
const dead=(v,d)=>Math.abs(v)<d?0:Math.sign(v)*(Math.abs(v)-d)/(1-d);
// actions: {camera,reset,mute,tyre(passo)}
function poll(actions){
const list=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];
gp=list.find(g=>g.mapping==='standard')||list[0]||null;
if(!gp){prev=[];el.textContent='Controle: aperte um botão nele';return{gas:0,brake:0,steer:0}}
el.textContent=gp.mapping==='standard'?'Controle conectado':'Controle sem mapeamento padrão: tente Chrome ou Edge';
const b=i=>gp.buttons[i]?gp.buttons[i].value:0;
const down=gp.buttons.map(x=>x.pressed),hit=i=>down[i]&&!prev[i];
if(down.some((d,i)=>d&&!prev[i]))APEX.audio.start();
if(hit(3))actions.camera();      // Triângulo
if(hit(9))actions.reset();       // Options
if(hit(2))actions.mute();        // Quadrado
if(hit(4))actions.tyre(-1);      // L1
if(hit(5))actions.tyre(1);       // R1
prev=down;
const x=dead(gp.axes[0]||0,.08);
// no jogo, steer positivo = esquerda
const steer=b(14)-b(15)-Math.sign(x)*Math.pow(Math.abs(x),1.6);
return{gas:dead(b(7),.04),brake:dead(b(6),.04),steer:Math.max(-1,Math.min(1,steer))}}
// vibração em batidas e na grama
function rumble(car,hit,now){
const a=gp&&gp.vibrationActuator;if(!a||now-lastBuzz<120)return;
const grass=car.surf<.7&&Math.abs(car.vx)>5;if(!hit&&!grass)return;
lastBuzz=now;
a.playEffect('dual-rumble',{duration:hit?200:130,strongMagnitude:hit?1:.15,weakMagnitude:hit?.8:.35}).catch(()=>{})}
return{poll,rumble}})();
