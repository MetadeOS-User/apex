// Áudio sintetizado: motor, turbo, pneus, vento, piso e adversários
APEX.audio=(()=>{
let A,master,sh,filt,vol,eng,turbo,n,muted=false,gear=1,cut=0;
const gain=(v,to)=>{const g=A.createGain();g.gain.value=v;g.connect(to);return g};
const osc=(type,to,v)=>{const o=A.createOscillator(),g=gain(v,to);o.type=type;o.connect(g);o.start();return{o,g}};
const set=(p,v,t=.03)=>p.setTargetAtTime(v,A.currentTime,t);
function start(){if(A){A.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C();
const comp=A.createDynamicsCompressor();comp.connect(A.destination);master=gain(muted?0:.5,comp);
vol=gain(0,master);filt=A.createBiquadFilter();filt.connect(vol);sh=A.createWaveShaper();sh.curve=new Float32Array(512).map((_,i)=>Math.tanh((i/256-1)*3));sh.connect(filt);
eng=[['sawtooth',1,.5],['square',.5,.35],['sawtooth',2.01,.18]].map(([t,m,v])=>({o:osc(t,sh,v).o,m}));turbo=osc('sine',master,0);
const b=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
const band=(type,f,q)=>{const s=A.createBufferSource(),bf=A.createBiquadFilter(),g=gain(0,master);s.buffer=b;s.loop=true;bf.type=type;bf.frequency.value=f;bf.Q.value=q;s.connect(bf);bf.connect(g);s.start();return g.gain};
n={tyre:band('bandpass',1100,7),wind:band('lowpass',700,.5),floor:band('lowpass',140,2)}}
function update(car,gas,bump){if(!A)return;const v=Math.abs(car.vx),t=A.currentTime,f=car.rpm/20;
if(car.gear!==gear){cut=t+.07;gear=car.gear}
eng.forEach(e=>set(e.o.frequency,f*e.m));set(filt.frequency,500+car.rpm*(gas?.55:.18));set(vol.gain,t<cut?.03:.13+gas*.2,.015);
set(turbo.o.frequency,1500+car.rpm*.4,.1);set(turbo.g.gain,gas*car.rpm/12000*.025,.2);
set(n.tyre,v>8?Math.min(.35,Math.max(0,car.slip-.07)*3):0);set(n.wind,Math.min(.45,(v/90)**2*.45),.1);
set(n.floor,bump?2.5:car.surf<1&&v>3?.9:0,bump?.005:.08)}
function rival(){if(!A)return null;const pan=A.createStereoPanner(),f=A.createBiquadFilter();pan.connect(master);f.frequency.value=1500;f.connect(pan);const s=osc('sawtooth',f,0);return{o:s.o,g:s.g,pan}}
function mute(){muted=!muted;if(A)set(master.gain,muted?0:.5)}
return{start,update,rival,mute,set:(p,v)=>A&&set(p,v)};
})();
