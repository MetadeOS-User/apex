// Dinâmica do veículo (4 rodas) e modelo 3D
APEX.compounds=[{n:'Macio',mu:1.85,w:2.2,c:'#ff4040'},{n:'Médio',mu:1.74,w:1.2,c:'#ffcf2e'},{n:'Duro',mu:1.64,w:.6,c:'#eeeeee'}];
APEX.Vehicle=class{
constructor(){this.tyre=1;this.reset(0);this.fit(1);this.build()}
reset(i){const a=APEX.track.P[i];Object.assign(this,{i,x:a.p.x,z:a.p.z,y:a.p.y,h:Math.atan2(a.tx,a.tz),vx:0,vy:0,r:0,ax:0,ay:0,st:0,gear:1,rpm:4000})}
fit(k){this.tyre=k;this.temp=[70,70,70,70];this.wear=[0,0,0,0]}
step(dt,inp){
const tr=APEX.track,C=APEX.compounds[this.tyre],m=800,Iz=1150,a=1.9,b=1.7,L=a+b,w=.8,v=Math.hypot(this.vx,this.vy);
this.i=tr.nearest(this.x,this.z,this.i);const s=tr.P[this.i],off=(this.x-s.p.x)*s.nx+(this.z-s.p.z)*s.nz,ab=Math.abs(off);
const surf=ab<7?1:ab<8.4?.93:.55;this.surf=surf;
this.st+=(inp.steer*.36/(1+v/32)-this.st)*Math.min(1,dt*9);
const down=.6*3.2*v*v,dLong=m*this.ax*.3/L/2,dLat=m*this.ay*.3/(2*w)/2;
const reverse=inp.brake>0&&this.vx<1&&!inp.gas;
let FX=0,FY=0,Mz=0,slip=0;
[[a,w],[a,-w],[-b,w],[-b,-w]].forEach(([px,py],k)=>{
const front=k<2,d=front?this.st:0,c=Math.cos(d),sn=Math.sin(d);
const Fz=Math.max(100,front?m*9.81*b/L/2+down*.45/2-dLong-Math.sign(py)*dLat:m*9.81*a/L/2+down*.55/2+dLong-Math.sign(py)*dLat);
const wx=this.vx-this.r*py,wy=this.vy+this.r*px,u=wx*c+wy*sn,q=-wx*sn+wy*c,al=Math.atan2(q,Math.max(Math.abs(u),4));
const heat=Math.max(.75,1-((this.temp[k]-95)/170)**2);
const max=C.mu*heat*(1-.25*this.wear[k])*surf*(1-.000012*Fz)*Fz;
let fy=-max*Math.sin(1.4*Math.atan(10*al)),fx=0;
if(reverse){if(!front&&this.vx>-8)fx=-1800}
else{if(!front)fx=inp.gas*Math.min(14000,735000/Math.max(v,1))/2;
if(inp.brake)fx-=Math.max(-1,Math.min(1,u))*inp.brake*(front?.29:.21)*32000}
const lim=.93*Math.sqrt(Math.max(0,max*max-fy*fy*.8));fx=Math.max(-lim,Math.min(lim,fx)); // TC/ABS
const tot=Math.hypot(fx,fy);if(tot>max){fx*=max/tot;fy*=max/tot}
const bx=fx*c-fy*sn,by=fx*sn+fy*c;FX+=bx;FY+=by;Mz+=px*by-py*bx;
slip=Math.max(slip,Math.abs(al));const work=Math.abs(al)*Math.min(v,80)*.55+Math.abs(fx)/Fz*v*.04;
this.temp[k]+=dt*(work+v*.012-(this.temp[k]-35)*.035);
this.wear[k]=Math.min(1,this.wear[k]+dt*work*C.w*.00012)});
this.slip=slip;FX-=.72*this.vx*Math.abs(this.vx)+this.vx*(surf<.7?120:12);
this.ax=FX/m-9.81*s.slope*(Math.sin(this.h)*s.tx+Math.cos(this.h)*s.tz);this.ay=FY/m;
this.vx+=(this.ax+this.r*this.vy)*dt;this.vy+=(this.ay-this.r*this.vx)*dt;this.r+=Mz/Iz*dt;
if(v<.5&&!inp.gas&&!inp.brake){this.vx*=.95;this.vy*=.9;this.r*=.9}
this.h+=this.r*dt;const S=Math.sin(this.h),K=Math.cos(this.h);
let X=this.vx*S+this.vy*K,Z=this.vx*K-this.vy*S;this.x+=X*dt;this.z+=Z*dt;
this.hit=false;if(ab>18.4){const g=Math.sign(off),vn=(X*s.nx+Z*s.nz)*g;this.x-=s.nx*g*(ab-18.4);this.z-=s.nz*g*(ab-18.4);
if(vn>0){X-=s.nx*g*vn*1.3;Z-=s.nz*g*vn*1.3;this.vx=(X*S+Z*K)*.85;this.vy=(X*K-Z*S)*.85;this.r*=.5;this.hit=true}}
const along=(this.x-s.p.x)*s.tx+(this.z-s.p.z)*s.tz;this.y=s.p.y+s.slope*along;this.pitch=-Math.atan(s.slope*(S*s.tx+K*s.tz));
const tops=[24,36,47,57,66,75,84,102],sp=Math.abs(this.vx);let g=tops.findIndex(t=>sp<t);if(g<0)g=7;this.gear=g+1;this.rpm=4000+8000*Math.min(1,sp/tops[g])}
build(){const c=APEX.buildCar(0x0a6e55);this.mesh=c.g;this.wheels=c.wheels;this.lamp=c.lamp;this.ring=c.ring;APEX.engine.scene.add(c.g)}
sync(dt){this.ring.color.set(APEX.compounds[this.tyre].c).convertSRGBToLinear();this.lamp.emissiveIntensity=this.ax<-6?7:.5;this.mesh.position.set(this.x,this.y,this.z);this.mesh.rotation.set(this.pitch||0,this.h,this.ay*.0006);
this.wheels.forEach((w,k)=>{w.spin.rotation.x+=this.vx*dt/.36;if(k<2)w.pivot.rotation.y=this.st})}
};
