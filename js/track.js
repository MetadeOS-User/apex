// Circuito 4: floresta, com elevação, zebras, barreiras, boxes e público
APEX.track=(()=>{
const T=THREE,{scene,noise}=APEX.engine,N=900,W=7;
const curve=new T.CatmullRomCurve3([[0,0,0],[0,0,40],[0,0,180],[0,0,220],[40,1,320],[140,3,340],[230,6,290],[220,9,190],[140,10,140],[150,8,50],[270,5,20],[330,3,-90],[270,2,-200],[130,1,-220],[30,0,-150]].map(p=>new T.Vector3(...p)),true,'centripetal');
const len=curve.getLength(),P=[];
for(let i=0;i<N;i++){const p=curve.getPointAt(i/N),t=curve.getTangentAt(i/N),h=Math.hypot(t.x,t.z);
P.push({p,tx:t.x/h,tz:t.z/h,nx:t.z/h,nz:-t.x/h,slope:t.y/h})}
P.forEach((a,i)=>{const b=P[(i+8)%N];a.curv=Math.abs(a.tx*b.nx+a.tz*b.nz)});
function ribbon(o0,o1,y0,y1,mat,color,filter){const v=[],uv=[],c=[],col=new T.Color();
for(let i=0;i<N;i++){if(filter&&!filter(P[i]))continue;const q=[];
for(const k of[i,i+1]){const a=P[k%N];for(const[o,y]of[[o0,y0],[o1,y1]])q.push([a.p.x+a.nx*o,y==null?-1:a.p.y+y,a.p.z+a.nz*o,o/14,k*len/N/14])}
if(color)col.setHex(color(i));
for(const j of[0,2,1,1,2,3]){const e=q[j];v.push(e[0],e[1],e[2]);uv.push(e[3],e[4]);c.push(col.r,col.g,col.b)}}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
if(color)g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
mat.side=T.DoubleSide;const m=new T.Mesh(g,mat);m.receiveShadow=true;scene.add(m);return m}
const S=o=>new T.MeshStandardMaterial(o);
const grain=noise([128,128,128],120,6,6),asf=noise([66,68,72],38,2,2),grass=noise([62,92,42],48,3,3);
ribbon(-W,W,0,0,S({map:asf,bumpMap:grain,bumpScale:.015,roughness:.78}));
for(const s of[-1,1]){
ribbon(s*W,s*8.4,.04,.07,S({vertexColors:true,roughness:.6}),i=>(i>>1)%2?0xb51f1f:0xe8e8e0,a=>a.curv>.12);
ribbon(s*(W-.35),s*(W-.15),.012,.012,S({color:0xdddddd}));
ribbon(s*W,s*22,-.03,-.03,S({map:grass,roughness:1}));
ribbon(s*22,s*48,-.03,null,S({map:grass,roughness:1}));
ribbon(s*19.4,s*19.4,0,1.2,S({color:0x9aa4a8,metalness:.8,roughness:.35}),null,a=>s>0||!(a.p.z>38&&a.p.z<174&&Math.abs(a.p.x)<8)).castShadow=true}
for(const o of[-2.2,1.4])ribbon(o,o+.6,.008,.008,S({color:0x111111,transparent:true,opacity:.28,depthWrite:false}),null,a=>a.curv>.18);
const gt=noise([52,76,36],40,300,300),ground=new T.Mesh(new T.PlaneGeometry(2400,2400),S({map:gt,roughness:1}));
ground.rotation.x=-Math.PI/2;ground.position.y=-1.1;scene.add(ground);
function box(w,h,d,color,x,y,z){const m=new T.Mesh(new T.BoxGeometry(w,h,d),S({color,roughness:.5}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;scene.add(m);return m}
// Pórtico e largada
for(const x of[-9,9])box(.6,7,.6,0x222222,x,3.5,12);box(19,1.4,.8,0x1c5c4a,0,7,12);
for(let i=0;i<28;i++)box(.5,.02,.5,0xffffff,-6.75+i*.5,.02,10+(i%2)*.5);
const animate=t=>APEX.scenery.animate(t);
function nearest(x,z,h){let best=h,d=1e18;for(let k=-20;k<=20;k++){const i=(h+k+N)%N,e=(P[i].p.x-x)**2+(P[i].p.z-z)**2;if(e<d){d=e;best=i}}return best}
return{P,N,nearest,animate};
})();
