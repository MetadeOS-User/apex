// Cenário: árvores com folhagem, boxes, arquibancadas e público
APEX.scenery=(()=>{
const T=THREE,{scene}=APEX.engine,{P,N}=APEX.track,O=new T.Object3D(),V=(x,y,z)=>new T.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const lin=h=>new T.Color(h).convertSRGBToLinear(),W=0xffffff;
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=8)=>new T.CylinderGeometry(a,b,h,n),ball=(r,a=8,b=6,l=Math.PI)=>new T.SphereGeometry(r,a,b,0,Math.PI*2,0,l);
function bag(){const p=[],n=[],c=[];return{add(geo,color,x=0,y=0,z=0,rx=0,ry=0,rz=0){const g=geo.index?geo.toNonIndexed():geo.clone();O.position.set(x,y,z);O.rotation.set(rx,ry,rz);O.scale.set(1,1,1);O.updateMatrix();g.applyMatrix4(O.matrix);
const k=lin(color);p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)c.push(k.r,k.g,k.b);return this},
geo(){const g=new T.BufferGeometry();[['position',p],['normal',n],['color',c]].forEach(([k,a])=>g.setAttribute(k,new T.Float32BufferAttribute(a,3)));return g}}}
const std=o=>new T.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.6},o));
const mesh=(geo,mat,to=scene)=>{const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;to.add(m);return m};
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
function sign(text,bg,w,h,x,y,z,ry,rep=1,to=scene){const t=tex(512,64,g=>{g.fillStyle=bg;g.fillRect(0,0,512,64);g.fillStyle='#fff';g.font='italic bold 40px sans-serif';g.textAlign='center';g.fillText(text,256,46)});
t.wrapS=T.RepeatWrapping;t.repeat.x=rep;const m=mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,roughness:.5}),to);m.position.set(x,y,z);m.rotation.y=ry}
const crowd=[],shirts=[0xd32f2f,0x1565c0,0xffca28,0xeeeeee,0x2e7d32,0xef6c00,0x6a1b9a,0x26a69a],skins=[0xf2c9a5,0xd9a071,0xb5774d,0x8a5436,0x5c3824];
// ---- boxes ----
const b=bag(),glass=bag(),glow=bag(),teams=['#b71c1c','#0d47a1','#00695c','#ef6c00','#4a148c','#263238'];
b.add(box(5,.04,150),0x3b3e42,-11.5,.02,100).add(box(5.6,.05,122),0xa8a9a4,-16.8,.02,100);
for(let i=0;i<12;i++){const z=40+i*10,c=z+5,team=teams[i%6],col=new T.Color(team).getHex();
b.add(box(8,.06,9.7),0xb9bcbf,-23.6,.03,c).add(box(.2,4.1,9.8),0xdfe3e6,-27.5,2.05,c).add(box(8,4.1,.3),0xcfd4d8,-23.6,2.05,z)
.add(box(.3,.9,9.7),col,-19.75,3.65,c).add(cyl(.22,.22,9.6),0x555b60,-20.1,3.25,c,Math.PI/2).add(box(.7,1.05,1.9),col,-27,.55,c-2.8);
for(let k=1;k<4;k++)b.add(box(.02,.03,1.8),0xdddddd,-26.64,k*.26,c-2.8);
for(const dz of[1.6,2.45,3.3])for(let k=0;k<4;k++)b.add(new T.TorusGeometry(.27,.11,6,14),0x151515,-26.7,.14+k*.23,c+dz,Math.PI/2).add(new T.TorusGeometry(.27,.015,4,14),0xffcf2e,-26.7,.14+k*.23,c+dz,Math.PI/2);
for(const dz of[-1,.4]){b.add(box(.08,.7,1.1),0x111111,-27.36,2.2,c+dz);glow.add(box(.02,.58,.96),dz<0?0x2a7fd0:0x1fa06a,-27.31,2.2,c+dz)}
glow.add(box(5,.04,.14),0xfff2d8,-23.5,4.02,c-2).add(box(5,.04,.14),0xfff2d8,-23.5,4.02,c+2);
for(const dz of[-3,3])b.add(box(3.4,.02,.12),0xffcf2e,-11.5,.06,c+dz);
sign('EQUIPE '+(i+1),team,6,.75,-19.55,3.65,c,Math.PI/2);
for(const dz of[-1.2,1.8])crowd.push({x:rnd(-25,-21.5),y:.46,z:c+dz,ry:Math.PI,c:col,v:'s'})}
b.add(box(9.2,.3,122),0x8d9398,-23.2,4.25,100).add(box(9.4,.28,123),0xeef1f3,-23.8,7.35,100).add(box(.2,.45,123),0x1c5c4a,-19.1,7.35,100).add(box(.07,.07,122),0xdddddd,-18.75,5.45,100);
glass.add(box(6.2,2.8,120),0x3a5a70,-24.4,5.8,100);
for(let z=40;z<=160;z+=2.5)b.add(box(.1,2.8,.1),0xe4e7e9,-21.25,5.8,z).add(box(.06,1,.06),0xdddddd,-18.75,4.95,z);
for(let z=48;z<160;z+=16)b.add(box(2,.8,3),0x9ba1a6,-25,7.9,z);
b.add(box(7,9,8),0xe6e9eb,-24,4.5,169).add(box(8,.35,9),0x1c5c4a,-24,11.4,169).add(cyl(.06,.06,4),0x333333,-24,13.5,169);glass.add(box(7.5,2.2,8.5),0x3a5a70,-24,10.1,169);
sign('CONTROLE DE PROVA','#10261f',7,.9,-20.45,8,169,Math.PI/2);
// ---- arquibancadas ----
const stands=[];
function stand(i,side,len){const a=P[i],ox=a.p.x+a.nx*side*23,oz=a.p.z+a.nz*side*23,ry=Math.atan2(-a.nz*side,a.nx*side),C=Math.cos(ry),S=Math.sin(ry),at=(x,z)=>[ox+x*C+z*S,oz-x*S+z*C];
for(const x of[0,5,9])for(let z=-len/2;z<=len/2;z+=8){const[X,Z]=at(x,z);if(P.some(q=>Math.hypot(q.p.x-X,q.p.z-Z)<19)||(X<-10&&X>-40&&Z>25&&Z<185))return false}
if(stands.some(s=>Math.hypot(s.x-ox,s.z-oz)<70))return false;const[cx,cz]=at(4,0);stands.push({x:cx,z:cz,r:len/2+9});
const g=new T.Group(),s=bag(),h=a.p.y+1.2;g.position.set(ox,a.p.y,oz);g.rotation.y=ry;scene.add(g);s.add(box(8,h,len),0x6b7076,4,-h/2,0);
for(let r=0;r<8;r++){const top=.55*(r+1);s.add(box(1,top,len),0x9aa0a6,r+.5,top/2,0).add(box(.1,.4,len),r%2?0x1c5c4a:0x2a8066,r+.92,top+.2,0);
for(let z=-len/2+6;z<len/2;z+=12)s.add(box(.12,.05,1.3),0xffcf2e,r+.07,top+.02,z);
for(let z=-len/2+.6;z<len/2-.4;z+=.75){const m=((z+len/2-6)%12+12)%12;if(m<.8||m>11.2||Math.random()<.2)continue;const[X,Z]=at(r+.5,z);crowd.push({x:X,y:a.p.y+top+.12,z:Z,ry,c:pick(shirts),v:Math.random()<.3?'u':'d'})}}
s.add(box(.2,2,len),0x7d848b,8.1,5.3,0).add(box(9.6,.16,len+1.5),0xe8ebee,4.4,8.2,0,0,0,-.09).add(box(.2,.5,len+1.5),0x1c5c4a,-.4,8.65,0).add(box(.07,.07,len),0xeeeeee,-.15,1.4,0);
for(let z=-len/2;z<=len/2;z+=2)s.add(box(.05,.85,.05),0xcccccc,-.15,.98,z);
for(let z=-len/2;z<=len/2;z+=len/6)s.add(cyl(.13,.16,8.8),0x454b52,8.35,3.4,z).add(box(4.6,.12,.12),0x454b52,6.3,6.9,z,0,0,-.55);
mesh(s.geo(),std({side:T.DoubleSide}),g);sign('PROJECT APEX','#10261f',len,.8,-.03,.42,0,-Math.PI/2,len/10,g);return true}
stand(P.findIndex(a=>a.p.z>100),1,90);let extra=0;
for(const f of[.22,.34,.48,.6,.72,.86])for(const s of[1,-1])if(extra<2&&stand(f*N|0,s,44))extra++;
mesh(b.geo(),std());mesh(glass.geo(),std({metalness:.9,roughness:.07}));
const gm=new T.MeshBasicMaterial({vertexColors:true});gm.color.setScalar(2.2);gm.userData.lin=true;scene.add(new T.Mesh(glow.geo(),gm));
// ---- público ----
function person(v){const s=bag(),k=bag(),d=bag();s.add(cyl(.15,.19,.55,7),W,0,.55,0);
for(const z of[-.22,.22]){if(v==='u'){s.add(cyl(.05,.06,.52,5),W,0,.98,z*1.35,Math.sign(z)*.35);k.add(ball(.06,5,4),W,0,1.24,z*1.75)}else{s.add(cyl(.05,.06,.48,5),W,-.06,.55,z,0,0,-.28);k.add(ball(.06,5,4),W,-.14,.3,z)}}
k.add(ball(.13),W,0,1,0);d.add(ball(.14,8,4,1.4),0x2a1a10,.015,1.02,0);
for(const z of[-.09,.09]){if(v==='s')d.add(box(.14,.75,.13),0x20242c,0,-.08,z);else d.add(box(.45,.13,.15),0x263248,-.2,.26,z).add(box(.12,.4,.13),0x263248,-.4,.06,z)}
return[s.geo(),k.geo(),d.geo()]}
const groups=['d','u','s'].map(v=>{const L=crowd.filter(p=>p.v===v),ms=person(v).map((geo,j)=>{const m=new T.InstancedMesh(geo,std({roughness:.85}),L.length);m.frustumCulled=false;m.receiveShadow=true;
if(j<2)L.forEach((p,i)=>m.setColorAt(i,lin(j?pick(skins):p.c)));scene.add(m);return m});return{v,L,ms}});
let n=0;function animate(t){if(n++%2)return;for(const{v,L,ms}of groups){L.forEach((p,i)=>{const jump=v==='u'?Math.max(0,Math.sin(t*5-p.z*.22))*.2:Math.sin(t*1.4+i)*.012;
O.position.set(p.x,p.y+jump,p.z);O.rotation.set(0,p.ry,0);O.scale.set(1,1,1);O.updateMatrix();for(const m of ms)m.setMatrixAt(i,O.matrix)});for(const m of ms)m.instanceMatrix.needsUpdate=true}}
animate(0);
// ---- árvores ----
const green=(g,l)=>`hsl(${rnd(88,g)},${rnd(35,55)}%,${rnd(20,l)}%)`;
const needles=tex(128,128,g=>{for(let i=0;i<650;i++){const t=Math.random(),x=8+t*116,y=64+rnd(-1,1)*((1-t)*52+8);g.strokeStyle=green(130,42);g.lineWidth=2.2;g.beginPath();g.moveTo(x-12,64+(y-64)*.55);g.lineTo(x,y);g.stroke()}});
const leaves=tex(128,128,g=>{for(let i=0;i<300;i++){const r=Math.sqrt(Math.random())*58,a=rnd(0,7);g.fillStyle=green(118,48);g.beginPath();g.ellipse(64+r*Math.cos(a),64+r*Math.sin(a),7,3.8,rnd(0,3),0,7);g.fill()}});
function cards(quads){const p=[],n=[],u=[];for(const[q,c]of quads)for(const i of[0,1,2,0,2,3]){const v=q[i];p.push(v.x,v.y,v.z);const d=v.clone().sub(c).normalize();d.y+=.6;d.normalize();n.push(d.x,d.y,d.z);u.push(i===1||i===2?1:0,i>1?1:0)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));return g}
const pine=[],oak=[],up=V(0,1,0);
for(let k=0;k<9;k++){const y=2.2+k*.85,L=3.3*(1-k/10)+.3;for(let j=0;j<6;j++){const a=j*1.047+k*.7,f=(x,h,z)=>V(x,h,z).applyAxisAngle(up,a),w=L*.45,c=V(0,y-1,0);
pine.push([[f(0,y+.4,-w*.4),f(L,y-.6,-w),f(L,y-.3,w),f(0,y+.5,w*.4)],c],[[f(0,y-.1,0),f(L,y-1,0),f(L,y-.1,0),f(0,y+.8,0)],c])}}
for(let i=0;i<48;i++){const c=V(0,5.6,0),o=V(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize().multiplyScalar(rnd(.4,1)).multiply(V(2.8,2.3,2.8)).add(c),a=V(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize().multiplyScalar(1.25),d=a.clone().cross(V(rnd(-1,1),1,rnd(-1,1))).setLength(1.25);
oak.push([[o.clone().sub(a).sub(d),o.clone().add(a).sub(d),o.clone().add(a).add(d),o.clone().sub(a).add(d)],c])}
const bark=0x5a4030,pt=bag().add(cyl(.05,.32,10,7),bark,0,5,0).geo(),ot=bag().add(cyl(.2,.4,5,7),bark,0,2.5,0);
for(let j=0;j<4;j++)ot.add(cyl(.07,.14,2.8,5),bark,Math.cos(j*1.6)*.7,5,Math.sin(j*1.6)*.7,Math.sin(j*1.6)*.55,0,-Math.cos(j*1.6)*.55);
function forest(geo,map,trunk,count,near,far,size,lift){const mat=new T.MeshStandardMaterial({map,alphaTest:.4,side:T.DoubleSide,roughness:.9});
mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')};
const leaf=new T.InstancedMesh(geo,mat,count),stem=trunk&&new T.InstancedMesh(trunk,std({roughness:1}),count);
leaf.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,alphaTest:.4});
for(let i=0,tries=0;i<count&&tries<30000;tries++){const x=rnd(-180,520),z=rnd(-380,420);let d=1e9,a;for(let k=0;k<N;k+=3){const q=P[k],e=(q.p.x-x)**2+(q.p.z-z)**2;if(e<d){d=e;a=q}}d=Math.sqrt(d);
if(d<near||d>far||(x>-38&&x<38&&z>28&&z<180)||stands.some(s=>Math.hypot(s.x-x,s.z-z)<s.r))continue;
const y=d<22?a.p.y:d<48?a.p.y*(48-d)/26-(d-22)/26:-1,s=size*rnd(.7,1.45);O.position.set(x,y-lift,z);O.rotation.set(0,rnd(0,7),0);O.scale.setScalar(s);O.updateMatrix();
leaf.setMatrixAt(i,O.matrix);leaf.setColorAt(i,new T.Color(rnd(.75,1.25),rnd(.85,1.15),rnd(.7,1)));if(stem)stem.setMatrixAt(i,O.matrix);i++}
for(const m of[leaf,stem])if(m){m.frustumCulled=false;m.castShadow=m.receiveShadow=true;scene.add(m)}}
forest(cards(pine),needles,pt,900,27,999,1,.2);forest(cards(oak),leaves,ot.geo(),600,26,120,1,.2);forest(cards(oak),leaves,null,500,20.5,28,.24,.8);
return{animate};
})();
