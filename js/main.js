// Entrada, câmeras, cronometragem, HUD e laço principal
(()=>{
const{r,scene,cam,sun,dir,quality}=APEX.engine,tr=APEX.track,car=new APEX.Vehicle(),$=id=>document.getElementById(id),keys={};
const map={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'},cams=['Perseguição','Cockpit','T-Cam','Transmissão'];
APEX.engine.linearize();
let bumped=false,view=0,lap=0,last=0,best=0,half=false,prev=performance.now(),acc=0,shown=0;
const fmt=t=>t?Math.floor(t/60)+':'+(t%60).toFixed(3).padStart(6,'0'):'--';
addEventListener('pointerdown',APEX.audio.start);addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;APEX.audio.start();let k=e.key.toLowerCase();k=map[k]||k;if(e.key.startsWith('Arrow'))e.preventDefault();keys[k]=1;
if(e.repeat)return;if(k==='m')actions.mute();if(k==='c')actions.camera();if(k==='r')actions.reset();if(k==='1'||k==='2'||k==='3')car.fit(k-1)});
const actions={mute:()=>APEX.audio.mute(),camera:()=>view=(view+1)%4,reset:()=>{car.reset(car.i);half=false;lap=0},
tyre:d=>car.fit((car.tyre+d+3)%3)};
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[map[k]||k]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=()=>keys[b.dataset.k]=1;b.onpointerup=b.onpointercancel=b.onpointerleave=()=>keys[b.dataset.k]=0});
$('q').onchange=e=>{quality(e.target.value);e.target.blur()};
const mc=$('mapa').getContext('2d'),mp=p=>[220-p.x*.55,135-p.z*.34];
function hud(){
$('vel').textContent=Math.round(Math.abs(car.vx)*3.6);$('rpm').style.width=(car.rpm/120)+'%';
const C=APEX.compounds[car.tyre];
$('info').innerHTML=`km/h, marcha ${car.vx<-.5?'R':car.gear}, ${Math.round(car.rpm)} rpm<br><span style="color:${C.c}">${C.n}</span>: ${car.temp.map(t=>Math.round(t)+'°').join(' ')}<br>desgaste ${Math.round(Math.max(...car.wear)*100)}%, ${car.surf<.7?'grama':'pista'}`;
$('tempos').innerHTML=`Volta ${fmt(lap)}<br>Última ${fmt(last)}<br>Melhor ${fmt(best)}<br>Câmera: ${cams[view]}`;
mc.clearRect(0,0,260,260);mc.strokeStyle='#fff';mc.lineWidth=5;mc.beginPath();tr.P.forEach((a,i)=>mc[i?'lineTo':'moveTo'](...mp(a.p)));mc.closePath();mc.stroke();
mc.fillStyle='#ffcf2e';mc.beginPath();mc.arc(...mp({x:car.x,z:car.z}),8,0,7);mc.fill();for(const d of APEX.net.dots){mc.fillStyle=d.col;mc.beginPath();mc.arc(...mp(d),8,0,7);mc.fill()}}
const at=new THREE.Vector3(),look=new THREE.Vector3(),want=new THREE.Vector3();
function camera(dt){const S=Math.sin(car.h),K=Math.cos(car.h),v=Math.abs(car.vx),sh=(Math.random()-.5)*v*(car.surf<1?.0016:.00025);
const rel=(f,y)=>want.set(car.x+S*f,car.y+y,car.z+K*f);
if(view===0){cam.position.lerp(rel(-7,2.4),1-Math.exp(-dt*12));look.set(car.x+S*4,car.y+.8,car.z+K*4)}
else if(view<3){cam.position.copy(rel(view===1?.05:-.6,view===1?.98:1.6));look.set(car.x+S*20,car.y+(view===1?.6:.4)-(car.pitch||0)*20,car.z+K*20)}
else{const a=tr.P[(Math.floor(car.i/90)*90+55)%tr.N];cam.position.set(a.p.x+a.nx*17,a.p.y+5,a.p.z+a.nz*17);look.set(car.x,car.y,car.z)}
cam.position.y+=sh;cam.lookAt(look);cam.fov=view===3?35:62+v*.22;cam.updateProjectionMatrix()}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-prev)/1000);prev=now;acc+=dt;
const pad=APEX.pad.poll(actions),inp={gas:Math.max(keys.w?1:0,pad.gas),brake:Math.max(keys.s?1:0,pad.brake),
steer:Math.max(-1,Math.min(1,(keys.a?1:0)-(keys.d?1:0)+pad.steer))};
while(acc>=1/240){const old=car.i;car.step(1/240,inp);acc-=1/240;bumped=bumped||car.hit;
if(lap||inp.gas)lap+=1/240;
if(car.i>tr.N*.45&&car.i<tr.N*.55)half=true;
if(old>tr.N*.9&&car.i<tr.N*.1&&half){last=lap;if(!best||lap<best)best=lap;lap=1e-3;half=false}}
car.sync(dt);camera(dt);APEX.audio.update(car,inp.gas,bumped);APEX.pad.rumble(car,bumped,now);bumped=false;APEX.net.update(car,dt,now,best);tr.animate(now/1000);
APEX.engine.follow(car);APEX.engine.render();if(now-shown>80){shown=now;hud()}}
requestAnimationFrame(frame);
})();
