// Modelo 3D do F1: cascos suaves, asas com perfil, rodas raiadas e suspensão
APEX.buildCar=color=>{
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),g=new T.Group();g.rotation.order='YXZ';
const M=(hex,o,C=T.MeshStandardMaterial)=>{const m=new C(o);m.color=new T.Color(hex).convertSRGBToLinear();m.userData.lin=true;return m};
const cv=document.createElement('canvas');cv.width=cv.height=64;const cx=cv.getContext('2d');
for(let i=0;i<8;i++)for(let j=0;j<8;j++){cx.fillStyle=(i+j)%4<2?'#35383c':'#17191b';cx.fillRect(i*8,j*8,8,8)}
const weave=new T.CanvasTexture(cv);weave.encoding=T.sRGBEncoding;weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(6,6);
const paint=M(color,{metalness:.5,roughness:.26,clearcoat:1,clearcoatRoughness:.03},T.MeshPhysicalMaterial),
carbon=M(0xffffff,{map:weave,metalness:.35,roughness:.38,side:T.DoubleSide}),dark=M(0x08090a,{roughness:.8}),rubber=M(0x101010,{roughness:.88}),
gold=M(0xffcf2e,{metalness:.75,roughness:.24}),steel=M(0x70757a,{metalness:.95,roughness:.3}),ring=M(0xffcf2e,{roughness:.5}),
lamp=M(0x330000,{emissive:0xff1505,emissiveIntensity:.5});
const add=(geo,mat,x=0,y=0,z=0,p=g)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const box=(w,h,d,m,x,y,z,p)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,p);
const rod=(a,b,r,m)=>{const d=b.clone().sub(a),o=add(new T.CylinderGeometry(r,r,d.length(),8),m);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o};
// seções: [z, meia largura, base, topo]
function loft(S,mat,xc=0){const n=32,p=[],uv=[],ix=[],pw=v=>Math.sign(v)*Math.abs(v)**.65;
S.forEach(([z,w,a,b],i)=>{for(let j=0;j<n;j++){const t=j/n*Math.PI*2;p.push(xc+w*pw(Math.cos(t)),(a+b)/2+(b-a)/2*pw(Math.sin(t)),z);uv.push(j/n,i/4)}});
for(let i=0;i<S.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
for(const[i,end]of[[0,0],[S.length-1,1]]){const c=p.length/3,[z,,a,b]=S[i];p.push(xc,(a+b)/2,z);uv.push(0,0);
for(let j=0;j<n;j++){const u=i*n+j,v=i*n+(j+1)%n;end?ix.push(c,u,v):ix.push(c,v,u)}}
const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();return add(geo,mat)}
loft([[-.6,.38,.18,.66],[0,.36,.18,.7],[.5,.3,.2,.66],[1.2,.21,.24,.56],[1.9,.14,.25,.46],[2.35,.09,.2,.34],[2.6,.03,.2,.27]],paint);
loft([[-.38,.18,.6,.71],[.1,.2,.6,.73],[.42,.12,.6,.68]],dark);
loft([[-2.2,.07,.28,.42],[-1.5,.18,.22,.62],[-.8,.27,.2,.92],[-.45,.2,.5,1.08],[-.32,.11,.8,1.06]],paint);
loft([[-.32,.08,.86,1.02],[-.3,.08,.86,1.02]],dark);
for(const x of[-.52,.52]){loft([[-1.6,.1,.18,.34],[-1,.21,.17,.46],[-.2,.26,.18,.6],[.35,.25,.24,.6],[.5,.2,.32,.57]],paint,x);
loft([[.5,.17,.36,.53],[.52,.17,.36,.53]],dark,x);
box(.17,.08,.07,paint,x,.74,.34);rod(V(x*.6,.6,.4),V(x*.93,.73,.35),.012,carbon)}
const fl=new T.Shape([[.3,1.3],[.78,.7],[.8,-1.2],[.55,-1.6],[.5,-2.1],[-.5,-2.1],[-.55,-1.6],[-.8,-1.2],[-.78,.7],[-.3,1.3]].map(a=>new T.Vector2(...a)));
add(new T.ExtrudeGeometry(fl,{depth:.04,bevelEnabled:false}),carbon,0,.17,0).rotation.x=Math.PI/2;
function wing(span,ch,y,z,ang,m){const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(ch*.4,ch*.24,ch,0);s.quadraticCurveTo(ch*.4,ch*.04,0,0);
const geo=new T.ExtrudeGeometry(s,{depth:span,bevelEnabled:false});geo.translate(-ch/2,0,-span/2);geo.rotateY(-Math.PI/2);add(geo,m,0,y,z).rotation.x=ang}
wing(1.96,.3,.12,2.62,.05,carbon);wing(1.9,.22,.17,2.45,.22,paint);wing(1.7,.17,.24,2.32,.4,gold);
wing(1.04,.42,.92,-2.1,.18,paint);wing(1.04,.2,1.07,-2.33,.5,gold);wing(.9,.22,.48,-2.2,.2,carbon);
for(const s of[-1,1]){box(.03,.22,.6,paint,s*.99,.21,2.48);box(.035,.64,.62,carbon,s*.54,.82,-2.18);
for(const x of[.1,.3])box(.02,.16,.45,carbon,s*x,.22,-2.02)}
box(.05,.55,.14,carbon,0,.66,-2.08);box(.18,.12,.05,lamp,0,.4,-2.28);
for(const x of[-.09,.09]){const e=add(new T.CylinderGeometry(.055,.065,.22,16,1,true),steel,x,.52,-2.12);e.rotation.x=Math.PI/2}
add(new T.TubeGeometry(new T.CatmullRomCurve3([V(-.3,.66,-.42),V(-.36,.86,-.1),V(-.24,.9,.3),V(0,.9,.48),V(.24,.9,.3),V(.36,.86,-.1),V(.3,.66,-.42)]),40,.035,10),carbon);
rod(V(0,.91,.48),V(0,.64,.6),.028,carbon);
add(new T.SphereGeometry(.16,32,20),gold,0,.76,-.12);add(new T.SphereGeometry(.164,24,8,Math.PI*.15,Math.PI*.7,Math.PI*.38,Math.PI*.2),M(0x111a22,{metalness:1,roughness:.08}),0,.76,-.12);
const wheels=[[.82,1.9],[-.82,1.9],[.82,-1.7],[-.82,-1.7]].map(([x,z],k)=>{
const s=Math.sign(x),wd=k<2?.34:.44,h=wd/2,pivot=new T.Group(),spin=new T.Group();pivot.position.set(x,.36,z);pivot.add(spin);g.add(pivot);
const axle=o=>{o.rotation.z=Math.PI/2;return o};
axle(add(new T.LatheGeometry([[.24,-h],[.31,-h],[.35,-h*.86],[.362,-h*.6],[.362,h*.6],[.35,h*.86],[.31,h],[.24,h]].map(a=>new T.Vector2(...a)),48),rubber,0,0,0,spin));
axle(add(new T.CylinderGeometry(.24,.24,wd*.86,32,1,true),carbon,0,0,0,spin));
axle(add(new T.CylinderGeometry(.19,.19,.04,32),steel,-s*h*.5,0,0,spin));
axle(add(new T.CylinderGeometry(.055,.055,.06,12),gold,s*h*.95,0,0,spin));
for(let i=0;i<7;i++)box(.02,.47,.028,steel,s*h*.86,0,0,spin).rotation.x=i*Math.PI/7;
add(new T.TorusGeometry(.29,.011,8,48),ring,s*(h+.004),0,0,spin).rotation.y=Math.PI/2;
for(const y of[.25,.48])for(const dz of[-.3,.3])rod(V(s*.18,y,z+dz),V(x-s*h,y,z),.018,carbon);
return{pivot,spin}});
return{g,wheels,lamp,ring};
};
