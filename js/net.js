// Sala on-line por código (capacidade room). Dados recebidos não são confiáveis.
APEX.net=(()=>{
const $=id=>document.getElementById(id),T=THREE,{scene}=APEX.engine,rivals=new Map(),KEYS=['x','y','z','h','v','st','rpm','best'];
let api=null,sala=null,tick=0;const dots=[],say=t=>$('net').textContent=t;
Promise.resolve(window.claude&&window.claude.use?window.claude.use('room'):null).then(x=>{api=x;say(x?'Fora de sala':'On-line indisponível nesta visualização')}).catch(()=>say('On-line indisponível'));
function drop(id){const r=rivals.get(id);scene.remove(r.c.g);if(r.snd)r.snd.o.stop();rivals.delete(id)}
async function join(code){APEX.audio.start();code=String(code).toLowerCase().replace(/[^a-z0-9]/g,'');
if(!api)return say('On-line indisponível nesta visualização');if(code.length<4)return say('Digite um código de 4 ou mais letras');
try{if(sala)await sala.leave();[...rivals.keys()].forEach(drop);sala=null;say('Entrando…');sala=await api.join('apex-'+code);
sala.onPeers(()=>{},()=>say('Conexão com a sala perdida'));$('code').value=code.toUpperCase();say('Sala '+code.toUpperCase()+' (envie este código)')}
catch(e){say('Não foi possível entrar: '+(e.code||'erro'))}}
$('entrar').onclick=e=>{e.target.blur();join($('code').value)};
$('criar').onclick=e=>{e.target.blur();const a='abcdefghjkmnpqrstuvwxyz23456789';join(Array.from({length:5},()=>a[Math.random()*a.length|0]).join(''))};
$('code').onkeydown=e=>{if(e.key==='Enter'){e.target.blur();join(e.target.value)}};
function update(car,dt,now,best){if(!sala)return;
if(now-tick>60){tick=now;const s={};for(const k of KEYS)s[k]=+((k==='v'?car.vx:k==='best'?best:car[k])||0).toFixed(3);sala.presence(s).catch(()=>{})}
const list=sala.peers().filter(p=>!p.sameTab&&p.kind==='viewer'&&KEYS.every(k=>Number.isFinite(p.presence[k]))).slice(0,7),seen=new Set(),lines=[(list.length+1)+' na sala'];dots.length=0;
for(const p of list){const s=p.presence,name=p.peer.slice(0,4).toUpperCase();seen.add(p.peer);let r=rivals.get(p.peer);
if(!r){const hue=[...p.peer].reduce((a,c)=>(a*31+c.charCodeAt(0))%360,7)/360,col=new T.Color().setHSL(hue,.75,.45).getHex();
r={c:APEX.buildCar(col),col:'#'+col.toString(16).padStart(6,'0')};r.c.g.position.set(s.x,s.y,s.z);r.c.g.rotation.y=s.h;scene.add(r.c.g);rivals.set(p.peer,r)}
const o=r.c.g,age=Math.min(.2,(Date.now()-p.updatedAt)/1000),k=1-Math.exp(-dt*14);
o.position.lerp(new T.Vector3(s.x+Math.sin(s.h)*s.v*age,s.y,s.z+Math.cos(s.h)*s.v*age),k);
const d=s.h-o.rotation.y;o.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*k;
r.c.wheels.forEach((w,i)=>{w.spin.rotation.x+=s.v*dt/.36;if(i<2)w.pivot.rotation.y=Math.max(-.5,Math.min(.5,s.st))});
if(!r.snd)r.snd=APEX.audio.rival();
if(r.snd){const dx=o.position.x-car.x,dz=o.position.z-car.z,dist=Math.hypot(dx,dz);
APEX.audio.set(r.snd.o.frequency,Math.max(50,Math.min(700,s.rpm/20)));APEX.audio.set(r.snd.g.gain,.35/(1+dist/8));
APEX.audio.set(r.snd.pan.pan,dist?Math.max(-1,Math.min(1,(-dx*Math.cos(car.h)+dz*Math.sin(car.h))/dist)):0)}
dots.push({x:o.position.x,z:o.position.z,col:r.col});lines.push('Piloto '+name+(s.best>0?', melhor '+s.best.toFixed(2)+' s':''))}
[...rivals.keys()].filter(id=>!seen.has(id)).forEach(drop);$('players').textContent=lines.join('\n')}
return{update,dots};
})();
