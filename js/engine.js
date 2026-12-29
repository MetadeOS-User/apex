// APEX ENGINE: céu HDR, sol, sombras e pós-processamento
const APEX={};
APEX.engine=(()=>{
const T=THREE,r=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;document.body.prepend(r.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.3,3000);
scene.fog=new T.FogExp2(0,.0022);scene.fog.color.setRGB(.42,.37,.34);
const dir=new T.Vector3(.55,.36,.65).normalize();
const sky=disk=>new T.Mesh(new T.SphereGeometry(1500,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{s:{value:dir},q:{value:disk}},
vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'uniform vec3 s;uniform float q;varying vec3 v;void main(){vec3 d=normalize(v);float h=max(d.y,0.),k=max(dot(d,s),0.);vec3 hor=mix(vec3(.42,.42,.46),vec3(1.,.55,.25),pow(k,3.));vec3 c=mix(hor,vec3(.05,.14,.42),pow(h,.45));c+=vec3(1.,.65,.3)*(pow(k,1500.)*q+pow(k,90.)*1.4+pow(k,8.)*.25);if(d.y<0.)c=mix(c,vec3(.04,.05,.025),min(1.,-d.y*8.));gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}'}));
scene.add(sky(24));
const env=new T.Scene();env.add(sky(6));scene.environment=new T.PMREMGenerator(r).fromScene(env,0,1,2000).texture;
const sun=new T.DirectionalLight(0xffffff,4.2);sun.color.setRGB(1,.7,.43);sun.castShadow=true;
sun.shadow.bias=-.0002;sun.shadow.normalBias=.03;
Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:20,far:380});
const fill=new T.DirectionalLight(0x6f8fd0,.45);fill.position.set(-.6,.4,-.7);
const hemi=new T.HemisphereLight(0x8fb0ff,0x2a2416,.4);
scene.add(sun,sun.target,fill,hemi);
// Pós-processamento: HDR, brilho, raios solares, ACES
const rt=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType});
const main=r.capabilities.isWebGL2?new T.WebGLMultisampleRenderTarget(1,1,{type:T.HalfFloatType}):rt(),A=rt(),B=rt(),G=rt();
const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;qs.add(quad);
const mk=(fs,u)=>new T.ShaderMaterial({uniforms:Object.assign({t:{value:null}},u),depthTest:false,depthWrite:false,
vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;'+fs});
const bright=mk('void main(){vec3 c=texture2D(t,u).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c*max(l-1.,0.)/max(l,.001),vec3(8.)),1.);}');
const blur=mk('uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;for(int i=1;i<5;i++){float w=i==1?.195:i==2?.122:i==3?.054:.016;vec2 o=d*float(i);c+=(texture2D(t,u+o).rgb+texture2D(t,u-o).rgb)*w;}gl_FragColor=vec4(c,1.);}',{d:{value:new T.Vector2()}});
const rays=mk('uniform vec2 s;void main(){vec2 p=u,st=(s-u)/44.;vec3 c=vec3(0.);float w=1.;for(int i=0;i<40;i++){c+=texture2D(t,p).rgb*w;w*=.95;p+=st;}gl_FragColor=vec4(c/18.,1.);}',{s:{value:new T.Vector2()}});
const out=mk('uniform sampler2D b,g;uniform float k,m;void main(){vec3 c=texture2D(t,u).rgb+texture2D(b,u).rgb*m+texture2D(g,u).rgb*k*vec3(1.,.82,.55);c*=.8;c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);c=pow(c,vec3(1./2.2));vec2 q=u-.5;c*=1.-dot(q,q)*.45;c+=(fract(sin(dot(u,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}',
{b:{value:A.texture},g:{value:G.texture},k:{value:0},m:{value:.45}});
const pass=(mat,src,dst)=>{mat.uniforms.t.value=src.texture;quad.material=mat;r.setRenderTarget(dst);r.render(qs,qc)};
let level=1;const f=new T.Vector3(),p=new T.Vector3();
function render(){r.setRenderTarget(main);r.render(scene,cam);
if(level){pass(bright,main,A);
const face=cam.getWorldDirection(f).dot(dir),k=T.MathUtils.smoothstep(face,.2,.8)*.55;out.uniforms.k.value=k;
p.copy(dir).multiplyScalar(500).add(cam.position).project(cam);rays.uniforms.s.value.set(p.x*.5+.5,p.y*.5+.5);
pass(rays,A,G);
for(const n of[1,2.5]){blur.uniforms.d.value.set(n/A.width,0);pass(blur,A,B);blur.uniforms.d.value.set(0,n/A.height);pass(blur,B,A)}}
pass(out,main,null)}
const right=new T.Vector3(0,1,0).cross(dir).normalize(),up=dir.clone().cross(right),c=new T.Vector3();
function follow(o){c.set(o.x,o.y,o.z);const t=96/sun.shadow.mapSize.x; // trava na grade para a sombra não tremer
for(const v of[right,up]){const a=c.dot(v);c.addScaledVector(v,Math.round(a/t)*t-a)}
sun.target.position.copy(c);sun.position.copy(c).addScaledVector(dir,180)}
function quality(q){level={LOW:0,HIGH:1,ULTRA:2}[q];r.setPixelRatio(Math.min(devicePixelRatio,[.75,1.25,2][level]));
sun.shadow.mapSize.setScalar([1024,2048,4096][level]);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
main.samples=level?4:0;main.dispose();out.uniforms.m.value=level?.45:0;if(!level)out.uniforms.k.value=0;resize()}
function resize(){r.setSize(innerWidth,innerHeight);const w=r.domElement.width,h=r.domElement.height;main.setSize(w,h);
for(const t of[A,B,G])t.setSize(Math.max(1,w>>2),Math.max(1,h>>2));cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);quality('HIGH');
function linearize(){const done=new Set();scene.traverse(o=>{const m=o.material;if(m&&m.color&&!done.has(m)&&!m.userData.lin){m.color.convertSRGBToLinear();done.add(m)}})}
function noise(base,amp,ru=1,rv=1){const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d'),d=x.createImageData(256,256);
for(let i=0;i<d.data.length;i+=4){const n=(Math.random()-.5)*amp;for(let k=0;k<3;k++)d.data[i+k]=base[k]+n;d.data[i+3]=255}
x.putImageData(d,0,0);const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(ru,rv);t.anisotropy=8;return t}
return{r,scene,cam,sun,dir,quality,noise,render,follow,linearize};
})();
