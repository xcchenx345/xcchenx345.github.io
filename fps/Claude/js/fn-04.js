'use strict';
// 脚印：画在雪面的贴图上，同时记下来给 AI 看
function stampFoot(x,z,ang,fr){if(!FPCTX)return;const k=FPTS/(HF_H*2),px=(x+HF_H)*k,py=(z+HF_H)*k;
 FPCTX.save();FPCTX.translate(px,py);FPCTX.rotate(ang);FPCTX.fillStyle=FPC1;FPCTX.beginPath();FPCTX.ellipse(0,0,.27*k,.11*k,0,0,7);FPCTX.fill();FPCTX.restore();fpDirty=true;
 FP.push({x,z,t:Game.t,fr});if(FP.length>260)FP.shift();}
function fpUnit(u,pos,fr){if(u.fpX===undefined||Math.hypot(pos.x-u.fpX,pos.z-u.fpZ)>4){u.fpX=pos.x;u.fpZ=pos.z;u.fpS=1;return;}
 const dx=pos.x-u.fpX,dz=pos.z-u.fpZ,d=Math.hypot(dx,dz);if(d<.85)return;u.fpS=-(u.fpS||1);const nx=-dz/d*.14*u.fpS,nz=dx/d*.14*u.fpS;
 stampFoot(pos.x+nx,pos.z+nz,Math.atan2(dz,dx),fr);u.fpX=pos.x;u.fpZ=pos.z;}
function fpTick(dt){if(!FPCTX)return;if(!P.dead&&P.ground)fpUnit(P,P.pos,true);
 for(const s of allies)if(s.alive)fpUnit(s,s.pos,true);for(const s of enemies)if(s.alive)fpUnit(s,s.pos,false);
 if(Game.t>fpFadeT){fpFadeT=Game.t+6;FPCTX.fillStyle=FPC2;FPCTX.fillRect(0,0,FPTS,FPTS);fpDirty=true;}
 if(fpDirty&&Game.t>fpUpT){FPTEX.needsUpdate=true;fpDirty=false;fpUpT=Game.t+(FPTS>1024?.5:.3);}}
function snowChunks(p,n){for(let k=0;k<Math.min(4,n/4+1);k++)puff(p.clone().add(new V3(rand(-.3,.3),rand(0,.3),rand(-.3,.3))),rand(.5,1),rand(.5,.9),new V3(rand(-1,1),rand(.5,1.6),rand(-1,1)),lin(0xf2f6ff));
 if(GQ>=3){chunks(p,Math.min(60,n*2),'snow');return;}
 if(GQ<2)return;
 if(!SCH.length){const m=new THREE.MeshStandardMaterial({color:0xf4f8ff,roughness:.9});for(let i=0;i<70;i++){const mm=new THREE.Mesh(boxGeo,m);mm.visible=false;scene.add(mm);SCH.push({m:mm,v:new V3(),life:0});}}
 for(let k=0;k<n;k++){const c=SCH[schI++%SCH.length];c.m.visible=true;c.m.position.set(p.x,p.y+.1,p.z);c.v.set(rand(-2.4,2.4),rand(1.5,4.4),rand(-2.4,2.4));const s=rand(.05,.14);c.m.scale.set(s,s,s);c.life=rand(2,4);}}
function schTick(dt){for(const c of SCH){if(c.life<=0)continue;c.life-=dt;const m=c.m;if(c.life<=0){m.visible=false;continue;}
 c.v.y-=14*dt;m.position.addScaledVector(c.v,dt);const gh=hfAt(m.position.x,m.position.z);if(m.position.y<gh+.04){m.position.y=gh+.04;c.v.set(c.v.x*.15,0,c.v.z*.15);if(c.life>1)c.life=1;}m.rotation.x+=dt*3;}}
function chunks(p,n,kind){if(!PCH.length)for(let i=0;i<420;i++){const m=new THREE.Mesh(boxGeo,PCM.snow);m.visible=false;m.castShadow=true;scene.add(m);PCH.push({m,v:new V3(),sp:new V3(),life:0,rest:false});}
 const sn=kind==='snow';for(let k=0;k<n;k++){const c=PCH[pchI++%PCH.length],m=c.m;m.material=PCM[kind]||PCM.dirt;m.visible=true;m.scale.set(1,1,1);m.position.set(p.x+rand(-.3,.3),p.y+rand(.05,.4),p.z+rand(-.3,.3));
  const a=Math.random()*6.283,sp=rand(1.5,sn?5:9);c.v.set(Math.cos(a)*sp,rand(2,sn?5:11),Math.sin(a)*sp);c.sp.set(rand(-9,9),rand(-9,9),rand(-9,9));const z=rand(.05,sn?.16:.24);m.scale.set(z*rand(.7,1.4),z*rand(.6,1.2),z*rand(.7,1.4));c.life=rand(3,7);c.rest=false;}}
function pchTick(dt){for(const c of PCH){if(c.life<=0)continue;c.life-=dt;const m=c.m;if(c.life<=0){m.visible=false;continue;}
  if(c.rest){if(c.life<.5)m.scale.multiplyScalar(Math.pow(.02,dt));continue;}
  c.v.y-=14*dt;m.position.addScaledVector(c.v,dt);m.rotation.x+=c.sp.x*dt;m.rotation.y+=c.sp.y*dt;m.rotation.z+=c.sp.z*dt;
  const gy=groundAt(m.position.x,m.position.z,.04,m.position.y+.12,.12)+m.scale.y*.5;
  if(m.position.y<gy){m.position.y=gy;if(c.v.y<-1.2){c.v.y*=-.38;c.v.x*=.7;c.v.z*=.7;c.sp.multiplyScalar(.6);}else{c.v.set(c.v.x*.8,0,c.v.z*.8);c.sp.multiplyScalar(.6);if(Math.hypot(c.v.x,c.v.z)<.15)c.rest=true;}}}}
function fireBurst(p,n,size){if(!FIRE.length)for(let i=0;i<160;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));sp.visible=false;scene.add(sp);FIRE.push({s:sp,v:new V3(),life:0,max:1,grow:1});}
 for(let k=0;k<n;k++){const o=FIRE[fireI++%FIRE.length];o.s.visible=true;o.s.position.set(p.x+rand(-.5,.5)*size,p.y+rand(-.2,.5)*size,p.z+rand(-.5,.5)*size);o.v.set(rand(-1.4,1.4),rand(1.6,4.2),rand(-1.4,1.4));o.life=o.max=rand(.5,1.15);o.grow=size*rand(1.4,2.6);o.s.material.rotation=Math.random()*6;}}
function fireTick(dt){for(const o of FIRE){if(o.life<=0)continue;o.life-=dt;const k=1-o.life/o.max;o.s.position.addScaledVector(o.v,dt);o.v.multiplyScalar(Math.exp(-1.2*dt));o.v.y+=2.2*dt;
  o.s.scale.setScalar(o.grow*(.35+k*.75));o.s.material.opacity=.95*Math.pow(1-k,1.4);o.s.material.color.setRGB(1,.82-.62*k,.28-.24*k);if(o.life<=0)o.s.visible=false;}}
function waterBurst(p,n){for(let k=0;k<n;k++){const i=(wI++)%WN,o=i*3,a=Math.random()*6.283,sp=rand(.5,3.5);WPS[o]=p.x+rand(-.4,.4);WPS[o+1]=p.y+rand(.1,.6);WPS[o+2]=p.z+rand(-.4,.4);WVL[o]=Math.cos(a)*sp;WVL[o+1]=rand(1.5,5);WVL[o+2]=Math.sin(a)*sp;WLF[i]=rand(2.5,5);}WEM.push({x:p.x,z:p.z,t:4,c:0});}
function waterTick(dt){
 for(let k=WEM.length-1;k>=0;k--){const e=WEM[k];e.t-=dt;e.c+=dt*30;while(e.c>=1){e.c--;const i=(wI++)%WN,o=i*3,a=Math.random()*6.283,r=rand(.6,2.2),x=e.x+Math.cos(a)*r,z=e.z+Math.sin(a)*r;WPS[o]=x;WPS[o+1]=hfAt(x,z)+.05;WPS[o+2]=z;WVL[o]=WVL[o+1]=WVL[o+2]=0;WLF[i]=rand(2,4);}if(e.t<=0)WEM.splice(k,1);}
 for(let i=0;i<WN;i++){const o=i*3;if(WLF[i]<=0){if(WPS[o+1]>-900)WPS[o+1]=-999;continue;}WLF[i]-=dt;if(WLF[i]<=0){WPS[o+1]=-999;continue;}
  WVL[o+1]-=14*dt;WPS[o]+=WVL[o]*dt;WPS[o+1]+=WVL[o+1]*dt;WPS[o+2]+=WVL[o+2]*dt;
  const x=WPS[o],z=WPS[o+2],gy=SNOWF?hfAt(x,z):groundAt(x,z,.02,WPS[o+1]+.1,.1);
  if(WPS[o+1]<gy+.03){WPS[o+1]=gy+.03;if(WVL[o+1]<-2.5){WVL[o+1]*=-.25;WVL[o]*=.6;WVL[o+2]*=.6;}
   else{WVL[o+1]=0;const gx=hfAt(x+.35,z)-hfAt(x-.35,z),gz=hfAt(x,z+.35)-hfAt(x,z-.35);WVL[o]-=gx*dt*40;WVL[o+2]-=gz*dt*40;const f=Math.exp(-1.6*dt);WVL[o]*=f;WVL[o+2]*=f;}}}
 WTR.geometry.attributes.position.needsUpdate=true;}
function ultraBlast(p,sc=1){chunks(p,(28*sc)|0,'dirt');chunks(p,(10*sc)|0,'metal');fireBurst(p,(16*sc)|0,1.4*sc);
 for(let k=0;k<5;k++)puff(p.clone().add(new V3(rand(-1,1),rand(.3,1.6),rand(-1,1))),rand(3,5)*sc,rand(1.6,2.6),new V3(rand(-.6,.6),rand(1,2.4),rand(-.6,.6)),lin(0x2a2622));
 if(SNOWF)waterBurst(p,70);}
function ragdoll(e,dir,c){const ps=[];vrmDie(e.m,typeof dir!=='undefined'?dir:null);for(const part of e.m.parts){if(part.isSprite||!part.isMesh)continue;scene.attach(part);ps.push(part);}
 if(ps.length<3||RAGS.length>=14)return false;
 const root=e.pos?new V3(e.pos.x,0,e.pos.z):c,n=ps.length,pts=[];
 const imp=dir?dir.clone().multiplyScalar(4.5):new V3(rand(-1,1),0,rand(-1,1)).multiplyScalar(2.2);imp.y+=rand(1.5,3.2);
 const side=new V3(rand(-1,1),0,rand(-1,1)).normalize();
 for(const m of ps){const p=m.position.clone(),h=Math.max(0,p.y-root.y),v=imp.clone().multiplyScalar(.55+h*.35);v.addScaledVector(side,(h-.8)*1.6);v.x+=rand(-.5,.5);v.z+=rand(-.5,.5);
  pts.push({m,p,o:p.clone().addScaledVector(v,-1/60),r:Math.max(.03,Math.min(m.scale.x,m.scale.y,m.scale.z)*.45),w:new V3(rand(-4,4),rand(-4,4),rand(-4,4))});}
 const cons=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const d=pts[i].p.distanceTo(pts[j].p);if(d<.55)cons.push([i,j,d]);}
 const ex=pts.map(q=>{q.m.updateMatrix();const E=q.m.matrix.elements;return [(Math.abs(E[0])+Math.abs(E[4])+Math.abs(E[8]))*.5,(Math.abs(E[1])+Math.abs(E[5])+Math.abs(E[9]))*.5,(Math.abs(E[2])+Math.abs(E[6])+Math.abs(E[10]))*.5];});
 const fm=new Float32Array(n*n);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=pts[i].p,b=pts[j].p,Rr=Math.max(Math.abs(b.x-a.x)/(ex[i][0]+ex[j][0]),Math.abs(b.y-a.y)/(ex[i][1]+ex[j][1]),Math.abs(b.z-a.z)/(ex[i][2]+ex[j][2]));fm[i*n+j]=Rr>=1?1:0;}
 RAGS.push({pts,cons,fm,n,life:9,sleep:0});return true;}
function ragTick(dt){if(!RAGS.length)return;dt=Math.min(dt,1/30);
 for(let k=RAGS.length-1;k>=0;k--){const R=RAGS[k];R.life-=dt;
  if(R.life<=0){for(const q of R.pts){scene.remove(q.m);}RAGS.splice(k,1);continue;}
  if(R.sleep>1){if(R.life<.8)for(const q of R.pts)q.m.scale.multiplyScalar(Math.pow(.02,dt));continue;}
  let mv=0;
  for(const q of R.pts){const p=q.p,o=q.o,m=q.m;m.updateMatrix();const E=m.matrix.elements;q.e=[(Math.abs(E[0])+Math.abs(E[4])+Math.abs(E[8]))*.5,(Math.abs(E[1])+Math.abs(E[5])+Math.abs(E[9]))*.5,(Math.abs(E[2])+Math.abs(E[6])+Math.abs(E[10]))*.5];q.g=false;
   let vx=(p.x-o.x)*.992,vy=(p.y-o.y)*.998,vz=(p.z-o.z)*.992;const L=Math.hypot(vx,vy,vz);if(L>.35){const k=.35/L;vx*=k;vy*=k;vz*=k;}o.copy(p);p.x+=vx;p.y+=vy-14*dt*dt;p.z+=vz;}
  for(let it=0;it<5;it++){
   for(const [i,j,d] of R.cons){const a=R.pts[i].p,b=R.pts[j].p,dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,L=Math.hypot(dx,dy,dz)||1e-4,f=(L-d)/L*.5;a.x+=dx*f;a.y+=dy*f;a.z+=dz*f;b.x-=dx*f;b.y-=dy*f;b.z-=dz*f;}
   {const PT=R.pts,N=R.n;for(let i=0;i<N;i++){const a=PT[i];for(let j=i+1;j<N;j++){const b=PT[j],f=R.fm[i*N+j];const dx=b.p.x-a.p.x,dy=b.p.y-a.p.y,dz=b.p.z-a.p.z;
     const ox=f*.7*(a.e[0]+b.e[0])-Math.abs(dx);if(ox<=0)continue;const oy=f*.42*(a.e[1]+b.e[1])-Math.abs(dy);if(oy<=0)continue;const oz=f*.7*(a.e[2]+b.e[2])-Math.abs(dz);if(oz<=0)continue;
     if(ox<=oz){const sg=(dx>=0?1:-1)*ox*.5;a.p.x-=sg;b.p.x+=sg;}else{const sg=(dz>=0?1:-1)*oz*.5;a.p.z-=sg;b.p.z+=sg;}}}}
   for(const q of R.pts){const p=q.p,e=q.e,hx=e[0],hy=e[1],hz=e[2],gy=groundAt(p.x,p.z,Math.max(hx,hz)*.8,p.y+.3,.3)+hy;
    if(p.y<gy){p.y=gy;const o=q.o;o.x+=(p.x-o.x)*.28;o.z+=(p.z-o.z)*.28;q.g=true;}
    if(it<2)for(const b of boxes){if(p.x+hx<=b.x0||p.x-hx>=b.x1||p.z+hz<=b.z0||p.z-hz>=b.z1||p.y+hy<=b.y0||p.y-hy>=b.y1-.12)continue;
     const dx0=p.x+hx-b.x0,dx1=b.x1-(p.x-hx),dz0=p.z+hz-b.z0,dz1=b.z1-(p.z-hz),m=Math.min(dx0,dx1,dz0,dz1);
     if(m===dx0)p.x-=dx0;else if(m===dx1)p.x+=dx1;else if(m===dz0)p.z-=dz0;else p.z+=dz1;q.o.x=p.x+(q.o.x-p.x)*.3;q.o.z=p.z+(q.o.z-p.z)*.3;}}}
  for(const q of R.pts){const m=q.m,vx=q.p.x-q.o.x,vy=q.p.y-q.o.y,vz=q.p.z-q.o.z,sp=Math.hypot(vx,vy,vz);mv+=sp;m.position.copy(q.p);
   m.rotation.x+=q.w.x*dt;m.rotation.y+=q.w.y*dt;m.rotation.z+=q.w.z*dt;const dm=Math.exp(-(q.g?5:1.2)*dt);q.w.multiplyScalar(dm);if(q.g&&sp<.12){const k=1-Math.exp(-5*dt),H=Math.PI/2;for(const a of ['x','y','z'])m.rotation[a]+=(Math.round(m.rotation[a]/H)*H-m.rotation[a])*k;}if(sp>.05&&q.w.lengthSq()<4){q.w.x+=vz*20;q.w.z-=vx*20;}}
  R.sleep=mv/R.pts.length<.0012?R.sleep+dt:0;}}
function shockwave(p,sc=1){if(GQ<1)return;const d=p.distanceTo(camera.position);if(d>45)return;
 const k=Math.pow(clamp(1-d/45,0,1),.8)*sc;if(k<.05)return;SHK.push({p:p.clone(),t0:performance.now()/1000,k});if(SHK.length>4)SHK.shift();}
function shkInit(){const w=renderer.getDrawingBufferSize(new THREE.Vector2());
 if(!shkRT||shkRT.width!==w.x||shkRT.height!==w.y){if(shkRT)shkRT.dispose();
  shkRT=(isTouch||!THREE.WebGLMultisampleRenderTarget)?new THREE.WebGLRenderTarget(w.x,w.y):new THREE.WebGLMultisampleRenderTarget(w.x,w.y);
  shkRT.texture.encoding=THREE.sRGBEncoding;shkRT.texture.minFilter=THREE.LinearFilter;shkRT.texture.magFilter=THREE.LinearFilter;shkRT.texture.generateMipmaps=false;}
 if(!shkQ){const mat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:null},W:{value:[new THREE.Vector4(),new THREE.Vector4(),new THREE.Vector4(),new THREE.Vector4()]},C:{value:[new THREE.Vector2(.5,.5),new THREE.Vector2(.5,.5),new THREE.Vector2(.5,.5),new THREE.Vector2(.5,.5)]},asp:{value:1},tm:{value:0},H:{value:[new THREE.Vector4(),new THREE.Vector4(),new THREE.Vector4(),new THREE.Vector4()]}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'uniform sampler2D t;uniform vec4 W[4];uniform vec2 C[4];uniform float asp,tm;uniform vec4 H[4];varying vec2 vUv;void main(){vec2 off=vec2(0.);for(int i=0;i<4;i++){float hs=H[i].w;if(hs<=0.)continue;vec2 d=(vUv-H[i].xy)*vec2(asp,1.);float r=H[i].z;float fx=exp(-pow(d.x/(r*1.1),2.));float fy=smoothstep(-.25*r,.1*r,d.y)*exp(-pow((d.y-r*1.4)/(r*2.0),2.));float w=fx*fy*hs;off+=vec2(sin(d.y*55./r*.1+tm*9.+d.x*18.)+.6*sin(d.y*130./r*.1-tm*13.),cos(d.y*40./r*.1-tm*8.)*.5)*w/vec2(asp,1.);}for(int i=0;i<4;i++){float s=W[i].w;if(s<=0.)continue;vec2 d=(vUv-C[i])*vec2(asp,1.);float l=length(d)+1e-4;float x=(l-W[i].z)/W[i].x;float ring=exp(-x*x);off+=d/l*sin(x*5.5)*ring*s/vec2(asp,1.);}'
  +'vec3 c=vec3(texture2D(t,vUv+off*1.12).r,texture2D(t,vUv+off).g,texture2D(t,vUv+off*.88).b);gl_FragColor=vec4(c,1.);}'});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);m.frustumCulled=false;shkQ={mat,scene:new THREE.Scene(),cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1)};shkQ.scene.add(m);}}
function shkActive(){const now=performance.now()/1000;for(let i=SHK.length-1;i>=0;i--)if(now-SHK[i].t0>1.3)SHK.splice(i,1);return SHK.length>0;}
function rtInit(){const s=renderer.getDrawingBufferSize(new THREE.Vector2());if(RTX.w===s.x&&RTX.h===s.y&&RTX.A)return;RTX.w=s.x;RTX.h=s.y;
 if(RTX.A){RTX.A.dispose();RTX.A.depthTexture.dispose();RTX.B.dispose();}
 const A=new THREE.WebGLRenderTarget(s.x,s.y);A.texture.encoding=THREE.sRGBEncoding;A.texture.generateMipmaps=false;A.depthTexture=new THREE.DepthTexture(s.x,s.y);A.depthTexture.type=THREE.UnsignedIntType;RTX.A=A;
 const k=isTouch?.4:.5;RTX.B=new THREE.WebGLRenderTarget(Math.max(2,s.x*k|0),Math.max(2,s.y*k|0));RTX.B.texture.generateMipmaps=false;
 if(!RTX.m1){const mk=(f,u,def)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,defines:def||{},uniforms:Object.assign({tD:{value:null},tC:{value:null},P:{value:new THREE.Matrix4()},IP:{value:new THREE.Matrix4()},px:{value:new THREE.Vector2()}},u),vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:f});
  RTX.m1=mk(RT_F1,{L:{value:new THREE.Vector3(0,1,0)},sunK:{value:0}},{RAYS:isTouch?6:12});RTX.m2=mk(RT_F2,{tL:{value:null},UP:{value:new THREE.Vector3(0,1,0)},camY:{value:0}});
  RTX.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),RTX.m1);RTX.q.frustumCulled=false;RTX.scene=new THREE.Scene();RTX.scene.add(RTX.q);RTX.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);}}
function rtRender(target){rtInit();const A=RTX.A,m1=RTX.m1,m2=RTX.m2;
 renderer.setRenderTarget(A);renderer.clear();renderer.render(scene,camera);
 for(const m of [m1,m2]){const u=m.uniforms;u.tD.value=A.depthTexture;u.tC.value=A.texture;u.P.value.copy(camera.projectionMatrix);u.IP.value.copy(camera.projectionMatrixInverse);u.px.value.set(1/A.width,1/A.height);}
 const L=m1.uniforms.L.value.copy(sun.position);if(sun.target)L.sub(sun.target.position);L.normalize().transformDirection(camera.matrixWorldInverse);m1.uniforms.sunK.value=sun.intensity>.2?.5:0;
 m2.uniforms.camY.value=camera.position.y;m2.uniforms.UP.value.set(0,1,0).transformDirection(camera.matrixWorldInverse);
 RTX.q.material=m1;renderer.setRenderTarget(RTX.B);renderer.clear();renderer.render(RTX.scene,RTX.cam);
 m2.uniforms.tL.value=RTX.B.texture;RTX.q.material=m2;renderer.setRenderTarget(target||null);renderer.clear();renderer.render(RTX.scene,RTX.cam);renderer.setRenderTarget(null);}
function bgmChord(ctx,t0,ch,dur,out){
 ch.forEach((f,i)=>{for(const dt of [-1,1]){const o=ctx.createOscillator();o.type=i?'sawtooth':'sine';o.frequency.value=f;o.detune.value=dt*9;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=i?700:300;const g=ctx.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(i?.045:.14,t0+dur*.35);g.gain.linearRampToValueAtTime(0,t0+dur+1.2);o.connect(lp);lp.connect(g);g.connect(out);o.start(t0);o.stop(t0+dur+1.3);}});
 for(let n=0;n<4;n++){const f=BGS[(Math.random()*BGS.length)|0],tt=t0+n*dur/4+Math.random()*.25,o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(.11,tt+.01);g.gain.exponentialRampToValueAtTime(.001,tt+1.6);o.connect(g);g.connect(out);if(A.rev){const sd=ctx.createGain();sd.gain.value=.8;g.connect(sd);sd.connect(A.rev);}o.start(tt);o.stop(tt+1.7);}}
function mbHit(ctx,out,t,p){const g=ctx.createGain();g.connect(out);
 if(p===36){const o=ctx.createOscillator();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(.55,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g);o.start(t);o.stop(t+.24);return;}
 if(!MB_NZ||MB_NZ.sampleRate!==ctx.sampleRate){MB_NZ=ctx.createBuffer(1,ctx.sampleRate*.3|0,ctx.sampleRate);const d=MB_NZ.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
 const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),hat=p===42,len=hat?.05:.16;s.buffer=MB_NZ;f.type=hat?'highpass':'bandpass';f.frequency.value=hat?7500:1800;f.Q.value=hat?.7:.9;
 g.gain.setValueAtTime(hat?.12:.34,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f);f.connect(g);s.start(t);s.stop(t+len+.02);}
function mbNote(ctx,out,t,dur,p,bass){const f=440*Math.pow(2,(p-69)/12),lp=ctx.createBiquadFilter(),g=ctx.createGain();lp.type='lowpass';lp.frequency.setValueAtTime(bass?900:5200,t);lp.frequency.exponentialRampToValueAtTime(bass?220:1400,t+dur);
 const v=bass?.2:.09,end=t+dur+(bass?.04:.18);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(v*.45,t+dur);g.gain.exponentialRampToValueAtTime(.001,end);lp.connect(g);g.connect(out);
 for(const [type,mul] of bass?[['sawtooth',1],['sine',1]]:[['triangle',1],['square',1.003]]){const o=ctx.createOscillator();o.type=type;o.frequency.value=f*mul;o.connect(lp);o.start(t);o.stop(end+.02);}
 if(!bass&&A.rev&&ctx===A.ctx){const sd=ctx.createGain();sd.gain.value=.45;g.connect(sd);sd.connect(A.rev);}}
function mbTick(){const ctx=A.ctx;if(!ctx)return;const m=$('menu'),T=mbTrack(),want=!!T&&Game.state==='menu'&&!m.hidden&&!m.classList.contains('paused')&&!document.hidden;
 // 停掉或换曲时把旧的那路淡出再丢掉，两首不会叠在一起
 if(MB.g&&(!want||MB.gid!==MB.cur)){const g=MB.g;g.gain.setTargetAtTime(0,ctx.currentTime,.25);setTimeout(()=>g.disconnect(),1800);MB.g=null;}
 if(!want)return;
 if(!MB.g){MB.g=ctx.createGain();MB.gid=MB.cur;MB.g.gain.value=0;MB.g.connect(A.master);MB.g.gain.setTargetAtTime(.55,ctx.currentTime,.8);MB.t=ctx.currentTime+.1;MB.i=0;}
 if(MB.t<ctx.currentTime+.6){if(MB.t<ctx.currentTime)MB.t=ctx.currentTime+.1;T.play(ctx,MB.t,MB.i++,MB.g);MB.t+=T.len;}}
function mbDraw(){const box=$('mbList');box.innerHTML='';
 for(const t of MB_TRACKS){const on=MB.cur===t.id,b=document.createElement('button');b.type='button';b.className='mb-item'+(on?' on':'');b.setAttribute('aria-pressed',on);
  b.innerHTML='<span><b>'+t.n+'</b><small>'+t.d+'</small></span><em>'+(on?'停止':'播放')+'</em>';
  b.addEventListener('click',()=>{MB.cur=on?'':t.id;try{localStorage.setItem('hgs-mbox',MB.cur);}catch(e){}initAudio();mbDraw();mbTick();});box.appendChild(b);}}
function heatPrep(){HEAT.length=0;const th=Math.tan(camera.fov*Math.PI/360),c=[];
 for(const F of fires){const d=F.p.distanceTo(camera.position);if(d>40||F.t<=0)continue;const v=F.p.clone();v.y+=.6;v.project(camera);if(v.z>1||Math.abs(v.x)>1.5||Math.abs(v.y)>1.5)continue;c.push({d,x:v.x*.5+.5,y:v.y*.5+.5,F});}
 c.sort((a,b)=>a.d-b.d);for(let i=0;i<Math.min(4,c.length);i++){const o=c[i];HEAT.push([o.x,o.y,Math.min(.7,2.4/(2*Math.max(o.d,2)*th)),.0075*clamp(o.F.t,0,1)*clamp(1.4-o.d/40,.3,1)]);}
 return HEAT.length;}
function shkRender(){shkInit();const now=performance.now()/1000,u=shkQ.mat.uniforms;u.asp.value=camera.aspect;u.tm.value=now%1000;
 for(let i=0;i<4;i++){const h=u.H.value[i],q=HEAT[i];if(q)h.set(q[0],q[1],q[2],q[3]);else h.set(0,0,1,0);}
 for(let i=0;i<4;i++){const w=u.W.value[i],c=u.C.value[i],S=SHK[i];if(!S){w.set(0,0,0,0);continue;}
  const t=(now-S.t0)/1.3,v=S.p.clone().project(camera);let beh=v.z>1;c.set(beh?.5:v.x*.5+.5,beh?.5:v.y*.5+.5);
  const fade=Math.pow(1-t,1.6);w.set(.11+t*.1,0,t*1.15,.028*S.k*fade*(beh?.5:1));}
 u.t.value=shkRT.texture;if(RTX.on)rtRender(shkRT);else{renderer.setRenderTarget(shkRT);renderer.clear();renderer.render(scene,camera);renderer.setRenderTarget(null);}renderer.clear();renderer.render(shkQ.scene,shkQ.cam);}
function smkInit(){if(SMK.L.length)return;const tex=glowTex([[0,'rgba(215,212,205,.62)'],[.45,'rgba(185,182,175,.34)'],[1,'rgba(160,158,152,0)']]);for(let i=0;i<SMK.N;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthWrite:false,transparent:true}));sp.visible=false;scene.add(sp);SMK.L.push({s:sp,p:sp.position,v:new V3(),life:0,max:1,s0:.2,gr:1,tm:1,sd:0,al:.5});}}
function smkEmit(p,v,n,size,life,temp,al){if(GQ<3)return;smkInit();for(let k=0;k<n;k++){const o=SMK.L[SMK.i++%SMK.N];o.s.visible=true;o.p.set(p.x+rand(-.04,.04)*size,p.y+rand(-.04,.04)*size,p.z+rand(-.04,.04)*size);o.v.set(v.x+rand(-.25,.25),v.y+rand(-.1,.3),v.z+rand(-.25,.25));o.life=o.max=life*rand(.8,1.25);o.s0=size*rand(.7,1);o.gr=size*rand(3,5);o.tm=temp;o.sd=Math.random()*20;o.al=al||.5;o.s.material.rotation=Math.random()*6;o.s.scale.setScalar(o.s0);o.s.material.opacity=0;}}
function smkTick(dt){if(GQ<3||!SMK.L.length&&Game.state!=='play')return;
 if(Game.state==='play'&&!P.dead&&!P.veh&&WS[P.cur]){const a=WS[P.cur].ammo;if(SMK.cur===P.cur&&a<SMK.am){SMK.n++;SMK.t=Game.t;}SMK.am=a;SMK.cur=P.cur;
  if(SMK.n>0&&Game.t-SMK.t>.3){const w=WEAP[P.cur],mz=w.model&&w.model.userData&&w.model.userData.muzzle,o=new V3();if(mz&&mz.getWorldPosition)mz.getWorldPosition(o);else camera.getWorldPosition(o);const d=new V3(0,0,-1).applyQuaternion(camera.quaternion);
   const big=Math.min(1,SMK.n/8);smkEmit(o,d.clone().multiplyScalar(.9),Math.round(3+big*7),.2+big*.12,2.6+big*1.2,1,.42+big*.16);SMK.n=0;}}
 else SMK.n=0;
 for(const v of VEH){if(v.type!=='tank'||!v.alive)continue;if(v.smk>0){v.smk-=dt;v.smt=(v.smt||0)-dt;if(v.smt<=0){v.smt=.1;const dx=-Math.sin(v.tyaw),dz=-Math.cos(v.tyaw);smkEmit(new V3(v.x+dx*3.9,v.y+2.1,v.z+dz*3.9),new V3(dx*.8,.5,dz*.8),1,.5,3.4,1,.4);}}}
 if(!SMK.L.length)return;const t=Game.t,wx=Math.sin(t*.13)*.45+.5,wz=Math.cos(t*.09)*.3;
 for(const o of SMK.L){if(o.life<=0)continue;o.life-=dt;if(o.life<=0){o.s.visible=false;continue;}const age=1-o.life/o.max,p=o.p,v=o.v,sd=o.sd;
  o.tm*=Math.exp(-.9*dt);v.y+=(.55+1.5*o.tm)*dt;
  v.x+=(wx-v.x)*.5*dt+Math.sin(p.y*1.9+t*1.3+sd)*.7*dt;v.z+=(wz-v.z)*.5*dt+Math.cos(p.x*1.7+t*1.1+sd*1.7)*.7*dt;v.y+=Math.sin(p.x*1.3+p.z*1.1+t*.9+sd)*.25*dt;
  const dr=Math.exp(-1.25*dt);v.x*=dr;v.z*=dr;v.y*=Math.exp(-.7*dt);
  p.x+=v.x*dt;p.y+=v.y*dt;p.z+=v.z*dt;
  const g=groundAt(p.x,p.z,.2,p.y+.7,1.4),r=.12+o.s0*.3*(1+age*2);if(p.y<g+r){p.y=g+r;if(v.y<0)v.y*=-.1;v.x*=.9;v.z*=.9;}
  const sz=o.s0+o.gr*Math.pow(age,.55);o.s.scale.setScalar(sz);o.s.material.opacity=o.al*Math.min(1,age*9)*Math.pow(1-age,1.4);}}
function ultraTick(dt){smkTick(dt);ragTick(dt);pchTick(dt);fireTick(dt);if(WTR.visible)waterTick(dt);}
function envTick(dt){if(!SNOWP.visible)return;const a=SNOWP.geometry.attributes.position,arr=a.array,c=camera.position;
 for(let i=0,L=SNOWN*3;i<L;i+=3){arr[i+1]-=dt*(1.1+(i%7)*.12);arr[i]+=Math.sin(Game.t*.8+i)*dt*.35+(curMap==='storm'?dt*7:0);if(arr[i+1]<0)arr[i+1]+=12;
  arr[i]=c.x+((((arr[i]-c.x+18)%36)+36)%36)-18;arr[i+2]=c.z+((((arr[i+2]-c.z+18)%36)+36)%36)-18;}
 a.needsUpdate=true;}
function applyEnv(E){const u=skyMat.uniforms;u.top.value.set(...E.sky[0]);u.mid.value.set(...E.sky[1]);u.hor.value.set(...E.sky[2]);u.gnd.value.set(...E.sky[3]);u.sunC.value.set(...E.sunC);
 SUN_DIR.set(...E.sun).normalize();sun.position.copy(SUN_DIR).multiplyScalar(60);
 scene.fog.color.copy(lin(E.fog));scene.fog.density=E.fd;hemi.color.copy(lin(E.hs));hemi.groundColor.copy(lin(E.hg));hemi.intensity=E.hi;
 sun.color.copy(lin(E.sc));sun.intensity=E.si;renderer.toneMappingExposure=E.exp;
 {const c=sun.shadow.camera,h=E.sh||34;if(c.right!==h){c.left=c.bottom=-h;c.right=c.top=h;c.updateProjectionMatrix();}}
 if(curEnv!==E){curEnv=E;const old=scene.environment;scene.environment=vmScene.environment=bakeSkyCube();if(old)old.dispose();}}
// 将帅见面：双方出生点之间不能一眼看到对面。看得见的就在附近换一个看不见的点
function spawnSeen(p,list){const a=new V3(p[0],1.6,p[1]),b=new V3();for(const o of list){if(Math.hypot(o[0]-p[0],o[1]-p[1])>46)continue;b.set(o[0],1.6,o[1]);if(!segBlocked(a,b))return true;}return false;}
function fixSpawns(M){if(!M.atk0){M.atk0=M.atk.map(p=>p.slice());M.def0=M.def.map(p=>p.slice());}
 M.atk=M.atk0.map(p=>p.slice());M.def=M.def0.map(p=>p.slice());
 const fix=(mine,opp)=>{mine.forEach((p,i)=>{if(!spawnSeen(p,opp))return;let best=null;
   for(let r=1;r<=9&&!best;r+=1)for(let k=0;k<24&&!best;k++){const a=k/24*6.283,q=[p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r];
    if(Math.abs(q[0])>MAPR-2||Math.abs(q[1])>MAPR-2)continue;const [ci,cj]=cellOf({x:q[0],z:q[1]});if(blocked[ci*GN+cj]||groundAt(q[0],q[1],.5,9,0)>.05)continue;
    if(mine.some((o,j)=>j!==i&&Math.hypot(o[0]-q[0],o[1]-q[1])<1.3))continue;if(spawnSeen(q,opp))continue;best=q;}
   if(best){p[0]=best[0];p[1]=best[1];}});};
 fix(M.atk,M.def);fix(M.def,M.atk);}
function setWorld(id,demo){const M=MAPS[id];nurseMatch(id);
 for(const k in MAPS){const N=MAPS[k];N.group.visible=k===id;for(const st of N.sites)st.group.visible=demo&&D.rule==='bomb'&&k===id;}
 boxes.length=0;for(const b of M.boxes)boxes.push(b);if(demo&&D.rule==='bomb')for(const st of M.sites)for(const b of st.boxes)boxes.push(b);
 MAPR=M.r||22;NODIG=null;FPC1='rgba(88,106,138,.6)';FPC2='rgba(238,243,250,.04)';SNOWF=M.snow?HFD:null;ground.visible=!SNOWF&&id!=='harbor';if(M.bind)M.bind();if(M.reset)M.reset();rebuildNav();noDigBuild(M);flagFxClear();SITES=M.sites;curMap=id;MMBASE=null;if(M.ground)ground.material=M.ground;applyEnv(M.env);SNOWP.visible=id==='snow'||id==='storm'||id==='ridge';
 if(!demo){const sv=survPoints();SPAWNS=sv.spawns;SURV_START=sv.start;}
 if(demo&&D.rule!=='zm'&&D.rule!=='bk')fixSpawns(M);
 if(demo){const a=new V3(M.atk[0][0],0,M.atk[0][1]),d=new V3(M.def[0][0],0,M.def[0][1]);D.fAtk=bfs(a);D.fDef=bfs(d);
  SITES.forEach((st,i)=>{st.i=i;st.field=bfs(st.c);st.spots=spotsAround(st.c,st.field,2,5,12,10);
   const path=pathCells(st.field,a);st.stage=path[Math.max(0,path.length-14)].clone();st.stageField=bfs(st.stage);st.stageSpots=spotsAround(st.stage,st.stageField,.5,3,6,8);});}}
function dropVirus(p){const q=freeSpot(p);D.virus={state:'drop',carrier:null,pos:q,field:bfs(q),fetcher:null};
 virusMesh.position.set(q.x,.15,q.z);virusMesh.visible=true;feed('病毒掉落了！',true);}
function teamBots(t){return (D.side===t?allies:enemies).filter(s=>s.alive);}
function teamUnits(t){const a=teamBots(t);if(D.side===t&&!P.dead)a.push(PU);return a;}
function makeSoldier(team,friend,i,re){const cls=D.rule==='bk'?['assault','assault','medic','engineer','sniper'][(Math.random()*5)|0]:'assault';const sp=re?(D.rule==='bk'&&D.bk?bkPickSpawn(team,i):pickSpawn(team,i)):((L,n)=>n<L.length?L[n]:[L[n%L.length][0]+.8,L[n%L.length][1]+.8])(spawnsOf(team),i);
 const fem=vrmOn()&&(i+(friend?0:1))%2===0,nm=(fem?FEM_NAMES:ALLY_NAMES)[(i+11+(friend?0:6))%12];
 const s=new Bot('grunt',new V3(sp[0]+rand(-.3,.3),0,sp[1]+rand(-.3,.3)),1,Object.assign({cls},fem?{vrm:1}:{},D.rule==='bk'?(friend?{trim:BK.COL[team],tag:nm}:{trim:BK.COL[team],outline:true}):friend?{trim:0x2f7fd6,tag:nm}:{outline:true}));
 Object.assign(s,{cls,team,friend,name:nm,hp:100,maxhp:100,yaw:team==='atk'?Math.PI:0,
  tgt:null,alertT:0,cool:rand(.5,1),burst:0,burstT:0,losT:Math.random()*.25,plantT:0,spot:null,spotKey:null,stuckT:0,kickT:0,
  ammo:(BOTW[cls]||BOTW.assault).mag,reloadT:0,trackT:0,cover:null,coverT:0,coverCD:0,inv:null,rot:null,home:0,lookT:0,watch:null,
  slot:i,nades:{frag:1,molo:1},throwCD:Game.t+rand(5,9),protT:re?Game.t+2:Game.t+(D.freezeT||0)+1,hunt:null});
 if(SNOWF&&!MAPS[curMap].sandy&&s.m.head&&!s.m.vrm){const u=s.m.u,cap=new THREE.Mesh(boxGeo,SNOW_MAT);cap.scale.set(7.4*u,.8*u,4.6*u);cap.position.set(0,4.15*u,0);s.m.head.add(cap);s.cap=cap;s.capT=0;}
 if(D.rule==='bk'&&team==='atk'){s.hp=s.maxhp=135;}
 if(cls==='sniper'){s.hp=s.maxhp=Math.round(s.maxhp*.8);}else if(cls==='engineer'){s.hp=s.maxhp=Math.round(s.maxhp*1.15);}
 s.m.g.rotation.y=s.yaw;scene.add(s.m.g);return s;}
function oppList(s){return s.friend?enemies:(P.dead?allies:allies.concat([PU]));}
function see(s){const e=s.eye(),fx=Math.sin(s.yaw),fz=Math.cos(s.yaw);let best=null,bs=1e9;
 for(const o of oppList(s)){if(!o.alive)continue;const dx=o.pos.x-s.pos.x,dz=o.pos.z-s.pos.z,d=Math.hypot(dx,dz);if(d>(RAIL_ON?railSee(s):40))continue;
  if(d>5&&Game.t>s.alertT&&o!==s.tgt&&(dx*fx+dz*fz)/(d||1)<.15)continue; // 背后看不见（被打、听到枪声会警觉）
  if(segBlocked(e,o.isPlayer?pEye:o.eye()))continue;
  const sc=d-(o===s.tgt?6:0);if(sc<bs){bs=sc;best=o;}}
 return best;}
// 防守方报点：看到进攻方靠近某个点，另一个点派最多两人回防
function callout(st){const i=SITES.indexOf(st);if(D.call[i]>Game.t)return;D.call[i]=Game.t+20;
 const cand=teamBots('def').filter(b=>!b.rot&&SITES[b.home]!==st).sort((a,b)=>hDist(a.pos,st.c)-hDist(b.pos,st.c)).slice(0,2);
 cand.forEach(b=>{b.rot=st;b.spot=null;});
 if(D.side==='def')feed('队友报点：敌人在 '+st.name+' 点！',true);}
// 听到你开枪：附近没目标的敌人会转头，偶尔派一个人过来摸
function demoNoise(p,r){if(Game.mode!=='demo'||Game.t<D.noiseT)return;D.noiseT=Game.t+.6;let inv=enemies.filter(s=>s.alive&&s.inv).length;
 for(const s of enemies){if(!s.alive||s.tgt)continue;const d=hDist(s.pos,p);if(d>r)continue;s.alertT=Game.t+3;s.watch=Math.atan2(p.x-s.pos.x,p.z-s.pos.z);s.lookT=Game.t+2.5;
  if(inv<1&&!s.inv&&d>5&&!D.planted&&D.virus.carrier!==s&&D.defuser!==s&&Math.random()<.5){const q=p.clone();q.y=0;s.inv={p:q,f:bfs(q),until:Game.t+7};inv++;}}}
function findCover(s,tg){const te=tg.isPlayer?pEye:tg.eye(),ey=s.eye().y,e=new V3(),a0=new V3(s.pos.x,1,s.pos.z),a1=new V3();let best=null,bd=1e9;
 for(let k=0;k<14;k++){const a=k/14*6.283+Math.random()*.3,r=rand(1.5,6.5),p=new V3(s.pos.x+Math.cos(a)*r,0,s.pos.z+Math.sin(a)*r);
  if(Math.abs(p.x)>MAPR-1.5||Math.abs(p.z)>MAPR-1.5)continue;const [i,j]=cellOf(p);if(blocked[i*GN+j])continue;
  e.set(p.x,ey,p.z);if(!segBlocked(e,te))continue;a1.set(p.x,1,p.z);if(segBlocked(a0,a1))continue;
  const sc=r-hDist(p,tg.pos)*.15;if(sc<bd){bd=sc;best=p;}}
 return best;}
function holdAt(s,key,field,spots){if(s.spotKey!==key||!s.spot){s.spotKey=key;s.spot=spots[(Math.random()*spots.length)|0];}return {field,point:s.spot,act:'hold'};}
function goalOf(s){if(D.rule==='bf'||D.rule==='bk')return bfGoal(s);if(D.rule==='zm')return zmGoal(s);if(D.rule==='tdm')return huntGoal(s);const pl=D.planted;
 if(s.team==='atk'){const st=SITES[D.plan];
  if(D.virus.state==='bot'&&D.virus.carrier===s){
   if(!D.push&&hDist(s.pos,st.stage)>2.5)return {field:st.stageField,point:st.stage,act:'move'};
   return {field:st.field,point:st.c,act:'plant'};}
  if(D.virus.state==='drop'&&D.virus.fetcher===s)return {field:D.virus.field,point:D.virus.pos,act:'pickup'};
  if(pl)return holdAt(s,'post'+pl.site.name,pl.site.field,pl.site.spots);
  if(s.inv&&Game.t<s.inv.until)return {field:s.inv.f,point:s.inv.p,act:'inv'};
  if(!D.push)return holdAt(s,'stage'+st.name,st.stageField,st.stageSpots);
  return holdAt(s,'site'+st.name,st.field,st.spots);}
 if(pl){const st=pl.site;if(D.defuser===s)return {field:st.field,point:st.c,act:'purge'};return holdAt(s,'ret'+st.name,st.field,st.spots);}
 if(s.inv&&Game.t<s.inv.until)return {field:s.inv.f,point:s.inv.p,act:'inv'};
 const st=s.rot||SITES[s.home];return holdAt(s,'def'+st.name,st.field,st.spots);}
function damageSoldier(s,d,by){
 if(by&&by.pos&&s.pos)vrmHit(s,'shot',{x:s.pos.x-by.pos.x,y:0,z:s.pos.z-by.pos.z});if(bnSoldierHit(s,d,by))return;if(!s.alive||s.protT>Game.t||s.fk&&by&&by!==PU)return;if(D.rule==='bk'&&s.team==='atk'&&by!==PU&&!s.zm)d*=.6;
 if(s.down){s.down.hp-=d;s.flash=.08;if(s.down.hp<=0){s.down=null;s.noDown=true;soldierDie(s,by);}return;}
 if(s.zm){d*=2.2;if(by&&by.pos&&s.kb){_kb.set(s.pos.x-by.pos.x,0,s.pos.z-by.pos.z);if(_kb.lengthSq()>1e-4){s.kb.addScaledVector(_kb.normalize(),Math.min(3,d*.09));if(s.kb.length()>7)s.kb.setLength(7);}}}
if(GORE&&Math.random()<.7&&s.m){const _c=s.eye(),_d=by&&by.pos?new V3(s.pos.x-by.pos.x,0,s.pos.z-by.pos.z).normalize():null;bloodHit(_c,_d,6);}
s.hp-=d;s.flash=.08;s.alertT=Game.t+2.5;if(by&&by.alive&&!s.tgt)s.tgt=by;if(s.hp<=0){if(bkBotDown(s,by))return;if(!zmFake(s))soldierDie(s,by);}}
function blowUp(e,dir){const c=e.eye();SND.boom(c);flashLight(c,6,.35);bloodDeath(c,dir);if(GQ>=3)fireBurst(c,6,.7);
 for(let k=0;k<5;k++)puff(c.clone().add(new V3(rand(-.4,.4),rand(-.6,.3),rand(-.4,.4))),rand(1.6,2.6),rand(.9,1.6),new V3(rand(-.5,.5),rand(.4,1.2),rand(-.5,.5)),lin(0x4a4642));
 spark(c,24,null,lin(0xffb050));e.m.g.updateMatrixWorld(true);
 if(false&&GQ>=3&&ragdoll(e,dir,c)){scene.remove(e.m.g);return;}
 vrmDie(e.m,typeof dir!=='undefined'?dir:null);for(const part of e.m.parts){if(part.isSprite)continue;scene.attach(part);const v=part.getWorldPosition(new V3()).sub(c).normalize().multiplyScalar(rand(3,8));v.y+=rand(2,5);if(dir)v.addScaledVector(dir,3);
  debris.push({m:part,v,spin:new V3(rand(-9,9),rand(-9,9),rand(-9,9)),life:rand(3,4.5)});}
 scene.remove(e.m.g);}
function soldierDie(s,by){
 if(by&&by.m)by.m.killT=performance.now();s.alive=false;if(NET.bn&&NET.role==='host'&&s.human&&s.pid&&!s.selfDead)netTo(s.pid,{t:'kill'});feed((by?by.name:'?')+' ➜ '+s.name,s.friend);blowUp(s,null);if(D.rule==='tdm')tdmKill(s);if(D.rule==='bf')bfKill(s);if(D.rule==='bk'){bkKill(s,false);if(by&&by.human&&by.pid&&by.team&&by.team!==s.team)netTo(by.pid,{t:'ps',v:100});}if(D.rule==='zm'&&s.zm)zmDown(s);
 if(D.virus.state==='bot'&&D.virus.carrier===s)dropVirus(s.pos.clone());}
function soldierShoot(s,tg,d){
 if(s.m)s.m.fireT=performance.now();
 const W_=botW(s);
 if(s.cap&&s.cap.visible){s.cap.visible=false;s.capT=Game.t+22;snowChunks(s.eye(),6);}
 s.m.g.updateMatrixWorld(true);const mz=s.m.muzzle.getWorldPosition(new V3()),te=tg.isPlayer?pEye.clone():tg.eye();
 let acc=W_.acc*(s.friend?.42:.44)*(W_.far?.95:clamp(1.25-d/30,.25,1.1))*(.55+.45*clamp(s.trackT/1.2,0,1)); // 刚看到你时打不准，跟得越久越准
 if(tg.sl)acc*=.5;if(tg.isPlayer){const mv=Math.hypot(P.vel.x,P.vel.z);if(mv>5)acc*=.6;else if(mv>1)acc*=.8;if(P.crouch)acc*=.8;if(P.slide)acc*=.5;if(!P.ground)acc*=.6;}
 else if(Math.hypot(tg.vel.x,tg.vel.z)>1.5)acc*=.8;
 const hit=Math.random()<acc&&!segBlocked(mz,te);let end;
 if(hit){end=te.clone().add(new V3(rand(-.15,.15),rand(-.4,0),rand(-.15,.15)));if(tg.isPlayer){hurtPlayer((W_.pdmg(d)*(P.zm?2*ZD().hum:1))|0,s.pos);if(P.zm){_kb.set(P.pos.x-s.pos.x,0,P.pos.z-s.pos.z).normalize();P.kb.addScaledVector(_kb,1.6);}}else damageSoldier(tg,W_.dmg(d)*(Math.random()<.15&&!W_.pel?(W_.far?1.4:2):1)*(s.hero?3:1),s);}
 else{const miss=new V3(rand(-1,1),rand(-.6,.8),rand(-1,1)).normalize().multiplyScalar(rand(.6,2));const dir=te.clone().add(miss).sub(mz).normalize();const h=hitscan(mz,dir,60);end=h.p;
  if(h.type==='world'||h.type==='ground'){hole(h.p,h.n);if(h.p.distanceTo(pEye)<10)spark(h.p,3,h.n);}
  if(tg.isPlayer){const t=clamp(pEye.clone().sub(mz).dot(dir),0,h.t);const cp=mz.clone().addScaledVector(dir,t);if(cp.distanceTo(pEye)<2.2)SND.whiz(cp);}}
 if(NET.bn&&NET.role==='host')netSend({t:'es',o:[r2(mz.x),r2(mz.y),r2(mz.z)],e:[r2(end.x),r2(end.y),r2(end.z)]});
 tracer(mz,end,lin(s.friend?0x9fd0ff:0xffc56a));SND.gun(W_.snd,mz);
 for(let i=1;i<(W_.pel||1);i++){const e_=end.clone().add(new V3(rand(-1,1),rand(-1,1),rand(-1,1)).multiplyScalar(.12+d*.045));tracer(mz,e_,lin(s.friend?0x9fd0ff:0xffc56a));} // 霰弹：一把散开的弹丸
 if(W_.far)flashLight(mz,5,.1);if(mz.distanceTo(pEye)<20)flashLight(mz,3,.06);
 // 枪声：附近没目标的对手会转头看
 for(const o of (s.friend?enemies:allies))if(o.alive&&!o.tgt&&hDist(o.pos,s.pos)<18){o.alertT=Game.t+3;if(Game.t>o.lookT-1){o.watch=Math.atan2(s.pos.x-o.pos.x,s.pos.z-o.pos.z);o.lookT=Game.t+2;}}}
function updateSoldiers(dt){
 const all=allies.concat(enemies),active=D.freezeT<=0&&D.endT<=0;
 for(const s of all){if(!s.alive)continue;if(s.net){netPuppetTick(s,dt);continue;}if(s.down){bkBotDownTick(s,dt);continue;}if(s.fk){s.air=null;s.t+=dt;zmFakeTick(s,dt);continue;}if(s.air){s.t+=dt;zmAirTick(s,dt);continue;}s.t+=dt;const m=s.m;let want=new V3(),speed=0,busy=false;
  if(s.reloadT>0){s.reloadT-=dt;if(s.reloadT<=0)s.ammo=botW(s).mag;}
  if(s.zm){if(active)zombieAI(s,dt,want);speed=s.zmSpeed||0;if(s.rushT>Game.t)speed=10;busy=true;}
  else if(active){
   s.losT-=dt;if(s.losT<=0){s.losT=.22;const old=s.tgt,nt=(D.rule==='zm'&&zmSeeHuman(s))||see(s);
    if(nt&&nt!==old){s.cool=Math.max(s.cool,rand(.35,.65));s.trackT=0;s.inv=null;}
    // 目标躲起来了：去最后看到的地方摸一下
    if(!nt&&old&&old.alive&&!s.inv&&Math.random()<.6&&s!==D.virus.carrier&&s!==D.defuser){const q=old.pos.clone();q.y=0;s.inv={p:q,f:bfs(q),until:Game.t+5};if(Math.random()<.45)tryNade(s,q);}
    s.tgt=nt;
    if(nt&&D.rule==='bomb'&&s.team==='def'&&nt.team==='atk'&&!D.planted)for(const st of SITES)if(hDist(nt.pos,st.c)<13)callout(st);}
   if(s.tgt&&!s.tgt.alive)s.tgt=null;
   const g=goalOf(s),dg=hDist(s.pos,g.point),arrive=g.act==='pickup'?.6:g.act==='hold'?.8:(g.act==='move'||g.act==='inv')?1.6:1.35;
   if(g.act==='inv'&&dg<arrive)s.inv=null;
   busy=(g.act==='plant'||g.act==='purge')&&dg<=arrive;if(busy&&s.m)s.m.workT=performance.now();
   if(busy){if(g.act==='plant'){s.plantT+=dt;if(s.plantT>=DEMO.PLANT_T)doPlant(SITES[D.plan],s);}else{D.purgeT+=dt;D.purging=true;if(D.purgeT>=DEMO.PURGE_T)purged();}}
   else{if(g.act==='plant')s.plantT=0;
    const critical=g.act==='purge'||g.act==='pickup'||(g.act==='plant'&&dg<10);
    if(s.coverT>0){s.coverT-=dt;if(!s.tgt&&s.reloadT<=0)s.coverT=0;}
    if(D.rule!=='zm'&&!bkChg(s)&&s.tgt&&!critical&&s.coverT<=0&&Game.t>s.coverCD&&(s.hp<45||s.reloadT>0)){s.coverCD=Game.t+3.5;const c=findCover(s,s.tgt);if(c){s.cover=c;s.coverT=2.4;}}
    if(s.coverT>0&&!critical){_w.set(s.cover.x-s.pos.x,0,s.cover.z-s.pos.z);const l=_w.length();if(l>.3){want.copy(_w).multiplyScalar(1/l);speed=4;}}
    else if(D.rule==='zm'&&s.tgt&&!critical&&hDist(s.pos,s.tgt.pos)>4.5){if(dg>arrive){if(!(g.field&&flowDirF(g.field,s.pos,want)))want.set(g.point.x-s.pos.x,0,g.point.z-s.pos.z).normalize();speed=3.8;}}
    else if(s.tgt&&!critical&&!(bkChg(s)&&hDist(s.pos,s.tgt.pos)>7)){const to=new V3(s.tgt.pos.x-s.pos.x,0,s.tgt.pos.z-s.pos.z),d=to.length();to.normalize();
     s.strafeT-=dt;if(s.strafeT<0){s.strafe*=-1;s.strafeT=rand(.8,2.2);}
     const side=new V3(-to.z,0,to.x).multiplyScalar(s.strafe);
     if(d<7||s.hp<45)want.copy(to).negate().add(side.multiplyScalar(.6));else if(d>16)want.copy(to).add(side.multiplyScalar(.4));else want.copy(side);
     want.normalize();speed=botW(s).still&&d>10&&s.hp>=45?0:2.6;} // 狙击手中远距离站定了打
    else if(dg>arrive){if(!(dg>3.5&&g.field&&flowDirF(g.field,s.pos,want)))want.set(g.point.x-s.pos.x,0,g.point.z-s.pos.z).normalize();speed=dg>12?4.2:3.6;
     s.stuckT+=dt;if(s.stuckT>1.2){s.stuckT=0;if(s.lastP&&hDist(s.lastP,s.pos)<.35){s.spot=null;s.kick=new V3(rand(-1,1),0,rand(-1,1)).normalize();s.kickT=.5;}s.lastP=s.pos.clone();}
     if(s.kickT>0){s.kickT-=dt;want.add(s.kick).normalize();}}}
   // 开火：30 发弹匣，打空要换弹
   if(s.tgt&&!busy&&s.reloadT<=0){const tg=s.tgt,d=hDist(s.pos,tg.pos);s.cool-=dt;s.trackT+=dt;
    if(s.burst>0){s.burstT-=dt;if(s.burstT<=0){s.burst--;s.burstT=botW(s).gap;soldierShoot(s,tg,d);if(--s.ammo<=0){s.burst=0;s.reloadT=botW(s).reload;}}}
    else if(s.cool<=0&&d<botW(s).range&&s.trackT>botW(s).aim){const fy=Math.atan2(tg.pos.x-s.pos.x,tg.pos.z-s.pos.z);let dy=fy-s.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));
     if(Math.abs(dy)<.3){const W_=botW(s);s.burst=W_.burst(d);s.burstT=0;s.cool=rand(W_.cool[0],W_.cool[1]);}}}
   else if(!s.tgt&&s.reloadT<=0&&s.ammo<botW(s).mag/2)s.reloadT=botW(s).reload;
   botNades(s,dt,busy);}
  if(bkChg(s)&&speed>0)speed=Math.max(speed,5.4);
  if(active&&!busy&&!s.zm&&D.rule==='zm'&&D.zmPhase==='fight'){const r=zmHumanAI(s,dt,want);if(r>=0)speed=r;}
  if(active&&!busy&&!s.zm&&D.rule==='zm')speed=zmNoMoonwalk(s,dt,want,speed);
  if(!busy){// 躲手雷和火
   for(const T of throws)if(T.kind==='frag'&&T.t>.45){const dx=s.pos.x-T.p.x,dz=s.pos.z-T.p.z,d=Math.hypot(dx,dz);if(d<5.5&&d>.01){want.set(dx/d,0,dz/d);speed=4.4;break;}}
   for(const F_ of fires){const dx=s.pos.x-F_.p.x,dz=s.pos.z-F_.p.z,d=Math.hypot(dx,dz);if(d<3.1&&d>.01&&!(D.defuser===s&&D.purgeT>3)){want.set(dx/d,0,dz/d);speed=4;s.spot=null;break;}}}
  if(!s.zm&&active&&!busy&&!s.sl){s.slCD=(s.slCD==null?rand(3,8):s.slCD)-dt;if(s.slCD<=0){s.slCD=rand(7,14);if(speed>=3.6&&want.lengthSq()>.5&&!s.cover&&s.reloadT<=0)s.sl={t:0,dur:1.15,dx:want.x,dz:want.z};}}
  if(s.sl){s.sl.t+=dt;const f=s.sl.t/s.sl.dur;if(f>=1||busy||s.zm)s.sl=null;else{speed=lerp(14,5,Math.pow(f,.8));want.set(s.sl.dx,0,s.sl.dz);s.vel.x=want.x*speed;s.vel.z=want.z*speed;}}
  s.vel.x=lerp(s.vel.x,want.x*speed,1-Math.exp(-7*dt));s.vel.z=lerp(s.vel.z,want.z*speed,1-Math.exp(-7*dt));
  if(s.kb){const kd=Math.exp(-4*dt);s.kb.multiplyScalar(kd);}
  moveCircle(s.pos,.45,s.sl?.8:1.8,(s.vel.x+(s.kb?s.kb.x:0))*dt,(s.vel.z+(s.kb?s.kb.z:0))*dt,.6);
  for(const o of all){if(o===s||!o.alive)continue;const dx=s.pos.x-o.pos.x,dz=s.pos.z-o.pos.z,d2=dx*dx+dz*dz;if(d2<.8&&d2>1e-4&&Math.abs(s.pos.y-o.pos.y)<1.2){const d=Math.sqrt(d2),push=(.9-d)*.5;moveCircle(s.pos,.45,1.8,dx/d*push,dz/d*push,.6);}}
  if(!P.dead){const dx=s.pos.x-P.pos.x,dz=s.pos.z-P.pos.z,d=Math.hypot(dx,dz);if(d<.8&&d>1e-4&&Math.abs(s.pos.y-P.pos.y)<1.2)moveCircle(s.pos,.45,1.8,dx/d*(.8-d),dz/d*(.8-d),.6);}
  s.pos.x=clamp(s.pos.x,1-MAPR,MAPR-1);s.pos.z=clamp(s.pos.z,1-MAPR,MAPR-1);
  {const gy=groundAt(s.pos.x,s.pos.z,.3,s.pos.y,.6);if(s.pos.y>gy+.02){s.vy=(s.vy||0)-18*dt;s.pos.y=Math.max(gy,s.pos.y+s.vy*dt);}else{s.vy=0;s.pos.y=gy>s.pos.y?lerp(s.pos.y,gy,Math.min(1,dt*16)):gy;if(gy-s.pos.y<.03)s.pos.y=gy;}}
  // 朝向：有目标看目标；走路看前面；站岗时盯着敌人会来的方向
  let fy=null;const spd=Math.hypot(s.vel.x,s.vel.z);
  if(s.tgt&&active&&!(s.zm&&spd>.6)&&!(s.running&&spd>.6))fy=Math.atan2(s.tgt.pos.x-s.pos.x,s.tgt.pos.z-s.pos.z);
  else if(spd>.6)fy=Math.atan2(s.vel.x,s.vel.z);
  else if(active){if(Game.t>s.lookT){s.lookT=Game.t+rand(2,4);const f=(D.rule==='zm'||D.rule==='bf'||D.rule==='bk')?null:s.team==='def'?D.fAtk:(D.rule==='tdm'||D.planted?D.fDef:SITES[D.plan].field);
    if(f&&flowDirF(f,s.pos,_w))s.watch=Math.atan2(_w.x,_w.z)+rand(-.6,.6);else if(!f)s.watch=Math.random()*6.283;}
   if(s.watch!=null)fy=s.watch;}
  if(fy!==null){let dy=fy-s.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));s.yaw+=dy*Math.min(1,dt*8);}
  m.g.position.copy(s.pos);m.g.rotation.y=s.yaw;
  if(m.vrm){m.vrm.slide=!!s.sl;if(s.sl)m.g.rotation.y=Math.atan2(s.sl.dx,s.sl.dz);}else if(s.sl){s.spn=(s.spn||0)+dt*28;m.g.rotation.y=s.yaw+s.spn;m.g.scale.y=.6;if(!s.slv){s.slv=1;m.legL.visible=m.legR.visible=m.armL.visible=m.armR.visible=false;}}else if(s.slv){s.slv=0;s.spn=0;m.g.scale.y=1;m.legL.visible=m.legR.visible=m.armL.visible=m.armR.visible=true;}
  s.walk=(s.walk||0)+spd*dt*3.2;const sw=Math.sin(s.walk)*Math.min(spd/3,1)*.6;
  m.legL.rotation.x=sw;m.legR.rotation.x=-sw;m.g.position.y=s.pos.y+Math.abs(Math.cos(s.walk))*(m.vrm?0:.04)*Math.min(spd,1);
  if(s.tgt){const te=s.tgt.isPlayer?pEye:s.tgt.eye(),dy=te.y-s.eye().y,d=hDist(s.pos,s.tgt.pos);m.head.rotation.x=clamp(-Math.atan2(dy,d)*.6,-.5,.5);m.torso.rotation.x=clamp(-Math.atan2(dy,d)*.4,-.6,.4);}
  else{m.head.rotation.x=lerp(m.head.rotation.x,0,.1);m.torso.rotation.x=lerp(m.torso.rotation.x,busy?.35:0,.1);}
  if(m.eyes){const bl=((s.t+s.seed)%3.4)<.11;m.eyes.forEach(o=>o.scale.y=bl?o.userData.h*.15:o.userData.h);}
  if(s.flash>0){s.flash-=dt;const v=Math.max(s.flash,0)*10;m.mats.forEach(mt=>mt.emissive.setRGB(v,v*.9,v*.8));}}
 for(const arr of [allies,enemies])for(let i=arr.length-1;i>=0;i--)if(!arr[i].alive)arr.splice(i,1);}
/* ---- 回合流程 ---- */
function nearSite(){if(P.pos.y>.6)return null;for(const st of SITES)if(hDist(P.pos,st.c)<2.2)return st;return null;}
function canPlant(){return Game.mode==='demo'&&D.side==='atk'&&D.virus.state==='player'&&!P.dead&&D.endT<=0&&D.freezeT<=0&&P.ground&&!!nearSite();}
function canPurge(){return Game.mode==='demo'&&D.side==='def'&&!!D.planted&&!P.dead&&D.endT<=0&&P.ground&&P.pos.y<.6&&hDist(P.pos,D.planted.site.c)<2.2;}
// 玩家按住 E：进攻方部署，防守方清除
function demoAct(dt){const pl=canPlant(),pu=!pl&&canPurge(),on=IN.plant&&(pl||pu);
 if(on){P.plantT=(P.plantT||0)+dt;if(pl&&P.plantT>=DEMO.PLANT_T){P.plantT=0;bnPlant(nearSite());}else if(pu&&P.plantT>=DEMO.PURGE_T){P.plantT=0;Game.score+=300;bnPurge();}}
 else P.plantT=0;return on;}
function doPlant(st,by){D.plan=SITES.indexOf(st);D.planted={site:st};D.push=true;D.uploadT=DEMO.UPLOAD_T;D.virus={state:'planted',carrier:null,pos:st.c.clone(),field:null,fetcher:null};
 D.purgeT=0;D.defuser=null;D.beepT=0;virusMesh.position.set(st.c.x,1.12,st.c.z);virusMesh.visible=true;st.setState('infected');SND.plant();
 if(by===PU)Game.score+=200;enemies.concat(allies).forEach(s=>{s.inv=null;s.rot=null;});
 if(D.side==='atk'){banner('病毒已部署',st.name+' 点 · 守住 '+DEMO.UPLOAD_T+' 秒');feed((by===PU?'你':by.name)+' 在 '+st.name+' 点部署了病毒',true);}
 else{banner('病毒被部署了！',st.name+' 点 · '+DEMO.UPLOAD_T+' 秒内清除它');feed('敌人在 '+st.name+' 点部署了病毒',true);}}
function purged(){const st=D.planted.site;SND.purge();st.setState('normal');virusMesh.visible=false;roundEnd('def','病毒已被清除');}
function destroySite(st){st.setState('destroyed');virusMesh.visible=false;
 st.boxes.forEach((b,i)=>{const p=new V3((b.x0+b.x1)/2,1.2,(b.z0+b.z1)/2);setTimeout(()=>{SND.boom(p);flashLight(p,10,.5);spark(p,30,null,lin(0xff8040));
  for(let k=0;k<5;k++)puff(p.clone().add(new V3(rand(-.8,.8),rand(0,1),rand(-.8,.8))),rand(2.5,4),rand(2,3.5),new V3(rand(-.5,.5),rand(.8,1.8),rand(-.5,.5)),lin(0x2c2a28));},i*220);});
 P.shake=Math.max(P.shake,1.5*clamp(1-hDist(camera.position,st.c)/30,.2,1));}
function roundEnd(w,reason){if(D.endT>0)return;D.endT=5;const win=w===D.side;if(win)D.us++;else D.them++;
 if(win){Game.score+=500;SND.fanfare();}
 banner(win?'回合胜利':'回合失败',reason+' · '+D.us+' : '+D.them);if(NET.bn&&NET.role==='host')bnRe(w,reason);}
function clearDemo(){allies.forEach(a=>scene.remove(a.m.g));allies.length=0;virusMesh.visible=false;P.zm=false;P.mother=false;P.hero=false;if(typeof zmFormReset==='function')zmFormReset();P.maxhp=100;D.zmPhase=null;document.body.classList.remove('zmb','bf','bk');if(typeof bkCleanup==='function')bkCleanup();VEH.forEach(v=>scene.remove(v.g));VEH.length=0;P.veh=null;vmRoot.visible=true;
 SPEC.on=false;document.body.classList.remove('spec','canplant');D.endT=0;D.freezeT=0;D.planted=null;D.defuser=null;SITES.forEach(s=>s.setState('normal'));}
function netLib(cb){if(typeof window!=='undefined'&&window.Peer)return cb(true);
 const urls=['https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js','https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js','https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'];let i=0;
 const nx=()=>{if(i>=urls.length)return cb(false);const sc=document.createElement('script');sc.src=urls[i++];sc.onload=()=>window.Peer?cb(true):nx();sc.onerror=nx;document.head.appendChild(sc);};nx();}
function netSend(o){try{if(NET.role==='host'&&NET.conns.length){for(const c of NET.conns)if(c.open)c.send(o);}else if(NET.conn&&NET.conn.open)NET.conn.send(o);}catch(e){}}
function duUI(){const host=NET.role==='host',guest=NET.role==='guest',inRoom=host||guest,conn=!!(NET.conn&&NET.conn.open);
 $('duListV').hidden=inRoom||!$('duNameV').hidden;$('duRoomV').hidden=!inRoom;$('duScan').disabled=NET.scanning;$('duCreate').disabled=NET.scanning&&false;
 $('duEmpty').hidden=!!$('duList').children.length||NET.scanning;
 if(!inRoom)return;
 $('duRoomNo').textContent=NET.room;
 const slot=(el,name,chip,cls,empty)=>{el.innerHTML='';el.className='duSlot'+(empty?' empty':'');const b=document.createElement('b');b.textContent=name;el.appendChild(b);if(chip){const c=document.createElement('span');c.className='chip '+cls;c.textContent=chip;el.appendChild(c);}};
 const myChip=host?['房主','host']:NET.meReady?['已准备','ok']:['未准备',''],opC=guest?['房主','host']:NET.oppReady?['已准备','ok']:['未准备',''];
 slot($('duS1'),host?NET.name:NET.opp,host?'房主':'房主','host');
 if(host)slot($('duS2'),conn?NET.opp:'等待对手加入…',conn?opC[0]:'',opC[1],!conn);else slot($('duS2'),NET.name,myChip[0],myChip[1]);
 if(host)$('duS1').querySelector('b').textContent=NET.name+'（你）';else $('duS2').querySelector('b').textContent=NET.name+'（你）';
 document.querySelectorAll('#duMaps button').forEach(b=>{b.classList.toggle('on',b.dataset.map===D.map);b.disabled=!host;});
 $('duMapNote').textContent=host?'点击选择':'由房主选择';
 document.querySelectorAll('#duModes button').forEach(b=>{b.classList.toggle('on',b.dataset.mode===NET.mode);b.disabled=!host;});$('duModeNote').textContent=host?'点击选择':'由房主选择';$('duMapBox').hidden=NET.mode==='coop'||NET.mode==='bk';$('duBkBox').hidden=NET.mode!=='bk';document.querySelectorAll('#duBkMaps button').forEach(b=>{b.classList.toggle('on',b.dataset.bkmap===(D.bkMap||'ridge'));b.disabled=!host;});$('duBkNote').textContent=host?'点击选择':'由房主选择';
 $('duRuleTx').textContent=NET.mode==='bk'?'突破战：红队进攻、蓝队防守，每队最多 5 名真人，其余位置由机器人补满 · 占领旗点推进战线 · 本版本联机暂不能驾驶载具和使用连杀奖励':NET.mode==='coop'?'合作生存：货柜码头 · 两人共同抵御一波接一波的敌人 · 倒下后下一波开始时复活 · 两人都倒下则失败':'先拿到 10 杀获胜 · 阵亡 3 秒后复活（2 秒无敌）· 优先复活在离对手最远处 · 本模式不能扔手雷';
 $('duReady').hidden=!(guest&&conn);$('duStart').hidden=!host;
 $('duReady').textContent=NET.meReady?'取消准备':'准备';
 $('duStart').disabled=!(host&&conn&&NET.oppReady);$('duStart').textContent=!conn?'等待对手加入':NET.oppReady?'开始对战':'等待对手准备';
 const bomb=NET.mode==='bomb'||NET.mode==='bk';document.querySelector('.duSlots').hidden=bomb;$('duBomb').hidden=!bomb;
 if(bomb){bnUI();const ok=bnCanStart();$('duStart').disabled=!ok;$('duStart').textContent=ok?'开始对战':(NET.mode==='bk'?'等待玩家准备':'等待玩家准备（两队至少各 1 人）');$('duReady').hidden=!(guest&&conn);}}
function netLeave(){try{NET.conn&&NET.conn.close();}catch(e){}NET.conns.forEach(c=>{try{c.close();}catch(e){}});NET.conns=[];NET.bn=false;NET.inGame=false;try{NET.peer&&NET.peer.destroy();}catch(e){}try{NET.probe&&NET.probe.destroy();}catch(e){}
 NET.conn=NET.peer=NET.probe=null;NET.role='';NET.room='';NET.oppReady=NET.meReady=false;NET.scanning=false;duUI();}
function setDuMap(m){if(!MAPS[m])return;D.map=m;document.querySelectorAll('#maps button').forEach(o=>o.classList.toggle('on',o.dataset.map===m));duUI();}
function netCreate(){netLib(ok=>{if(!ok){duSet('无法加载联机组件，请检查网络');return;}netLeave();duSet('正在创建房间…');const r0=(Math.random()*100)|0;let k=0;
 const attempt=()=>{if(k>=100){duSet('00-99 的房间号都被占用了');return;}const n=String((r0+k++)%100).padStart(2,'0');let done=false;const p=new Peer(NETP+n);
  p.on('open',()=>{done=true;NET.peer=p;NET.role='host';NET.room=n;
   p.on('connection',c=>{c.on('data',d=>{if(c.__reg){netMsg(d,c);return;}if(!d)return;
     const cap=NET.mode==='bomb'||NET.mode==='bk'?9:1,cnt=NET.conns.filter(x=>x.open).length,full=NET.inGame||cnt>=cap;
     if(d.t==='q'){try{c.send({t:'info',n:NET.room,map:D.map,mode:NET.mode,st:full?'full':'wait',name:NET.name,cnt:cnt+1,cap:cap+1});}catch(e){}setTimeout(()=>{try{c.close();}catch(e){}},500);return;}
     if(d.t==='join'){if(full){try{c.send({t:'full'});}catch(e){}setTimeout(()=>{try{c.close();}catch(e){}},300);return;}c.__reg=true;c.__name=d.name;NET.conns.push(c);NET.conn=NET.conns[0];c.on('close',()=>netGuestClosed(c));netMsg(d,c);}});});
   duSet('房间 '+n+' 已创建（地图 '+MAPS[D.map].name+'），把房间号告诉对手');duUI();});
  p.on('error',e=>{if(done){if(e.type==='network'||e.type==='server-error')duSet('与服务器连接不稳定：'+e.type);return;}try{p.destroy();}catch(x){}if(e.type==='unavailable-id')attempt();else duSet('创建失败：'+e.type);});};attempt();});}
function netJoin(n){netLib(ok=>{if(!ok){duSet('无法加载联机组件，请检查网络');return;}netLeave();duSet('正在连接房间 '+n+' …');const p=new Peer();NET.peer=p;NET.room=n;let opened=false;
 p.on('open',()=>{const c=p.connect(NETP+n,{reliable:true});NET.conn=c;c.on('open',()=>{opened=true;c.send({t:'join',name:NET.name});});c.on('data',netMsg);c.on('close',()=>{if(NET.conn===c)netOppLeft();});
  setTimeout(()=>{if(!opened&&NET.conn===c){duSet('连接超时，对方可能不在同一网络或已关闭');netLeave();}},10000);});
 p.on('error',e=>{if(e.type==='peer-unavailable')duSet('房间 '+n+' 不存在');else duSet('连接失败：'+e.type);netLeave();});});}
function duRow(d){const el=document.createElement('div');el.className='duRow'+(d.st==='full'?' full':'');
 const n=document.createElement('div');n.className='n';n.textContent=d.n;const i=document.createElement('div');i.className='i';const b=document.createElement('b'),sm=document.createElement('small');
 b.textContent=(d.mode==='coop'?'合作生存 · 货柜码头':d.mode==='bk'?'突破战 · '+(d.cnt||1)+'/'+(d.cap||10)+' 人':d.mode==='bomb'?'爆破 · '+(d.cnt||1)+'/'+(d.cap||10)+' 人 · '+(MAPS[d.map]?MAPS[d.map].name:''):'单挑 · '+(MAPS[d.map]?MAPS[d.map].name:'未知地图'));sm.textContent='房主 '+(d.name||'?')+' · '+(d.st==='full'?'对战中/已满':'等待中');i.appendChild(b);i.appendChild(sm);
 const bt=document.createElement('button');bt.type='button';bt.className='duBtn'+(d.st==='full'?'':' pri');bt.textContent=d.st==='full'?'已满':'加入';bt.disabled=d.st==='full';
 bt.onclick=()=>{netStopScan();netJoin(d.n);};el.appendChild(n);el.appendChild(i);el.appendChild(bt);$('duList').appendChild(el);$('duEmpty').hidden=true;}
function userLoad(){try{const o=JSON.parse(localStorage.getItem('hgs-user')||'null');if(o&&o.name&&o.id){USER.name=o.name;USER.id=o.id;}}catch(e){}}
function userSave(name){name=(name||'').trim().slice(0,8);if(!name)return false;if(!USER.id){USER.id=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16);});}
 USER.name=name;NET.name=name;try{localStorage.setItem('hgs-user',JSON.stringify({name:USER.name,id:USER.id}));}catch(e){}return true;}
function openDu(v){$('duPage').hidden=!v;if(v){const need=!USER.name&&!NET.role;$('duNameV').hidden=!need;if(need){$('duListV').hidden=true;$('duRoomV').hidden=true;setTimeout(()=>{try{$('duNameIn').focus();}catch(e){}},50);return;}duUI();}}
function netStopScan(){try{NET.probe&&NET.probe.destroy();}catch(e){}NET.probe=null;NET.scanning=false;}
function netScan(){if(NET.scanning)return;netLib(ok=>{if(!ok){duSet('无法加载联机组件，请检查网络');return;}netLeave();NET.scanning=true;NET.pend={};$('duList').innerHTML='';let found=0,done=0,idx=0,active=0;duSet('正在扫描房间 00-99 …');$('duProg').style.width='0';duUI();
 const p=new Peer();NET.probe=p;
 const fin=()=>{if(NET.probe!==p)return;netStopScan();duUI();$('duProg').style.width='100%';duSet(found?'扫描完成，找到 '+found+' 个房间（点击加入）':'没有扫描到房间，可以自己创建一个');};
 const launch=()=>{while(active<16&&idx<100&&NET.probe===p){probe(String(idx++).padStart(2,'0'));}};
 function probe(n){active++;let over=false;const c=p.connect(NETP+n,{reliable:true}),end=()=>{if(over)return;over=true;delete NET.pend[n];try{c.close();}catch(e){}active--;done++;if(NET.scanning){duSet('正在扫描 '+done+'/100 · 找到 '+found);$('duProg').style.width=done+'%';}if(done>=100)fin();else launch();};
  NET.pend[n]=end;c.on('open',()=>{try{c.send({t:'q'});}catch(e){}});c.on('data',d=>{if(d&&d.t==='info'){found++;duRow(d);end();}});c.on('error',end);c.on('close',end);setTimeout(end,5000);}
 p.on('open',launch);p.on('error',e=>{if(e.type==='peer-unavailable'){const m=/(\d\d)\s*$/.exec(e.message||'');if(m&&NET.pend[m[1]])NET.pend[m[1]]();}else if(e.type!=='network'){duSet('扫描失败：'+e.type);netStopScan();}});});}
function netHostStart(){if(NET.mode==='bomb'||NET.mode==='bk'){if(!bnCanStart())return;Game.mode='demo';D.rule=NET.mode==='bk'?'bk':'bomb';NET.bn=true;NET.over=false;netSend({t:'start',map:D.map,mode:NET.mode,bm:D.bkMap||'ridge'});openDu(false);NET.go=true;start();NET.go=false;NET.inGame=true;return;}
 if(NET.role!=='host'||!NET.conn||!NET.oppReady)return;if(NET.mode==='coop'){Game.mode='surv';D.rule='bomb';D.map='yard';}else{Game.mode='demo';D.rule='duel';}openDu(false);NET.go=true;start();NET.go=false;netSend({t:'start',map:D.map,sp:NET.guestSp,mode:NET.mode});if(NET.mode==='coop')coopInit();}
function netGuestClosed(c){if(!NET.conns.includes(c))return;NET.conns=NET.conns.filter(x=>x!==c);NET.conn=NET.conns[0]||null;if(NET.mode==='bomb'||NET.mode==='bk'||NET.bn)bnGuestLeft(c.__pid);else netOppLeft();}
function netOppLeft(){if(NET.bn&&NET.role==='guest'){NET.bn=false;NET.inGame=false;banner('房主已离开','');Game.mode='demo';D.rule='duel';NET.conn=null;setTimeout(()=>{if(Game.state!=='menu')toMenu();},1200);setTimeout(netLeave,1300);return;}
 if(NET.coop&&NET.inGame&&!NET.over){if(NET.role==='guest'){coopOver(Game.score,Game.kills,Game.wave);feed('房主已离开',true);NET.oppReady=false;NET.conn=null;setTimeout(netLeave,50);return;}
  coopKillGhost();NET.gAlive=false;feed(NET.opp+' 已离开',true);NET.oppReady=false;NET.conn=null;if(P.dead)coopOver();duUI();return;}
 if(NET.inGame&&!D.over){D.over=true;NET.inGame=false;D.us=DUELK;banner('对手已离开','你获胜');setTimeout(()=>{if(Game.mode==='demo'&&D.rule==='duel'&&Game.state==='play')matchEnd();},1500);}
 else duSet('对手已离开房间');NET.oppReady=false;NET.conn=null;if(NET.role==='guest'){NET.peer&&setTimeout(netLeave,50);}duUI();}
function netMsg(d,from){if(!d||!d.t)return;if(d.t==='join'&&from)from.__name=d.name;if(bnMsg(d,from))return;
 switch(d.t){
 case 'join':NET.opp=d.name||'对手';NET.oppReady=false;netSend({t:'ok',name:NET.name,map:D.map,mode:NET.mode});duSet('对手 '+NET.opp+' 已加入，等待对方准备');duUI();break;
 case 'ok':NET.role='guest';NET.opp=d.name||'房主';NET.mode=d.mode||'duel';setDuMap(d.map);duSet('已加入房间 '+NET.room+' · 房主 '+NET.opp+' · 地图 '+MAPS[d.map].name+' · 点「准备」');duUI();break;
 case 'full':duSet('房间已满');netLeave();break;
 case 'map':setDuMap(d.map);duSet('房主把地图换成了 '+MAPS[d.map].name);break;
 case 'ready':NET.oppReady=!!d.v;duUI();break;
 case 'start':if(NET.role==='guest'&&Game.state==='menu'&&NET.meReady){setDuMap(d.map);NET.initSp=d.sp;NET.mode=d.mode||'duel';if(NET.mode==='coop'){Game.mode='surv';D.rule='bomb';D.map='yard';}else{Game.mode='demo';D.rule='duel';}openDu(false);NET.go=true;start();NET.go=false;if(NET.mode==='coop')coopInit();}break;
 case 's':if(!NET.inGame)break;NET.rx={x:d.x,y:d.y,z:d.z,yw:d.yw,pt:d.pt,hp:d.hp,c:d.c,sl:d.sl|0,sk:d.sk|0,wk:d.wk};NET.lastOpp={x:d.x,z:d.z};if(NET.coop){if(!NET.gh&&NET.gAlive)coopMakeGhost(d.x,d.y,d.z);break;}if(!NET.pup&&!NET.oppDead)duelMakePuppet(d.x,d.y,d.z);break;
 case 'shot':if(NET.inGame)duelRemoteShot(d);break;
 case 'h':if(NET.inGame&&!D.over&&Game.state==='play'&&!P.dead&&D.freezeT<=0)hurtPlayer(d.d,NET.pup?NET.pup.pos:P.pos);break;
 case 'dead':if(NET.coop)coopOppDead();else duelOppDead();break;
 case 'cs':if(NET.coop&&NET.role==='guest')NET.snap=d;break;
 case 'es':if(NET.coop&&NET.inGame)duelRemoteShot(d);break;
 case 'dmg':if(NET.coop&&NET.inGame&&!P.dead&&!NET.over)hurtPlayer(d.d,{x:d.fx,z:d.fz});break;
 case 'eh':if(NET.coop&&NET.role==='host'){const e=enemies.find(q=>q.alive&&q.nid===d.id);if(e)damageEnemy(e,d.d,!!d.hd,e.eye().clone(),null);}break;
 case 'wv':if(NET.coop&&NET.role==='guest'){Game.wave=d.w;banner('敌袭','第 '+d.w+' 波');SND.klaxon();if(P.dead)coopRevive();else{WS[0].res=Math.min(WS[0].res+60,240);WS[1].res=Math.min(WS[1].res+24,96);}}break;
 case 'over':if(NET.coop)coopOver(d.sc,d.k,d.w);break;
 case 'mode':NET.mode=d.mode;duUI();break;
 case 'rs':NET.oppDead=false;NET.lastOpp={x:d.x,z:d.z};if(NET.coop){NET.gAlive=true;if(NET.inGame)coopMakeGhost(d.x,d.y,d.z);break;}if(NET.inGame)duelMakePuppet(d.x,d.y,d.z);break;
 case 'leave':netOppLeft();break;}}
/* ---- 对局 ---- */
function duelSpawnList(){const M=MAPS[curMap],L=[],base=M.atk[0],f=bfs(new V3(base[0],0,base[1]));
 for(const p of M.atk.concat(M.def))L.push([p[0],p[1]]);
 const ok=(i,j)=>{const c=i*GN+j;if(blocked[c]||f[c]>=1e9||NAVH[c]>.3)return false;return !(blocked[c+GN]||blocked[c-GN]||blocked[c+1]||blocked[c-1]);},cand=[];
 for(let i=3;i<GN-3;i+=3)for(let j=3;j<GN-3;j+=3){const x=GO+i+.5,z=GO+j+.5;if(Math.abs(x)<MAPR-2&&Math.abs(z)<MAPR-2&&ok(i,j))cand.push([x,z]);}
 const pk=[];if(cand.length){const dm=new Float32Array(cand.length).fill(1e9);let cur=cand[(Math.random()*cand.length)|0];
  for(let n=0;n<44;n++){pk.push(cur);let bi=-1,bd=-1;for(let k=0;k<cand.length;k++){const d=Math.hypot(cand[k][0]-cur[0],cand[k][1]-cur[1]);if(d<dm[k])dm[k]=d;if(dm[k]>bd){bd=dm[k];bi=k;}}if(bd<7)break;cur=cand[bi];}}
 return L.concat(pk);}
function duelStart(){D.us=0;D.them=0;D.over=false;D.respawn=[];D.round=1;Game.score=0;Game.kills=0;D.side=NET.role==='host'?'atk':'def';
 enemies.forEach(e=>scene.remove(e.m.g));enemies.length=0;allies.forEach(a=>scene.remove(a.m.g));allies.length=0;debris.forEach(d=>scene.remove(d.m));debris.length=0;RAGS.forEach(r=>r.pts.forEach(q=>scene.remove(q.m)));RAGS.length=0;clearThrows();virusMesh.visible=false;
 D.planted=null;D.virus={state:'none',carrier:null,pos:new V3(),field:null,fetcher:null};D.defuser=null;D.purgeT=0;D.push=true;D.freezeT=3;D.endT=0;D.roundT=0;
 NET.pup=null;NET.rx=null;NET.oppDead=false;NET.inGame=true;NET.sendT=0;NET.lastOpp=null;NET.sps=duelSpawnList();
 let a=NET.sps[0];
 if(NET.role==='host'){let bd=-1,b=a;for(let i=0;i<NET.sps.length;i++)for(let j=i+1;j<NET.sps.length;j++){const d=Math.hypot(NET.sps[i][0]-NET.sps[j][0],NET.sps[i][1]-NET.sps[j][1]);if(d>bd){bd=d;a=NET.sps[i];b=NET.sps[j];}}NET.guestSp=b;}
 else if(NET.initSp)a=NET.initSp;
 resetP(a,Math.atan2(a[0],a[1]));P.protT=Game.t+D.freezeT+1;SPEC.on=false;SPEC.delay=1.6;document.body.classList.remove('spec','canplant');
 banner('单挑','先拿到 '+DUELK+' 杀获胜 · 对手 '+NET.opp);feed('阵亡后 3 秒复活，优先复活在离对手最远的点');updateHUD(true);}
function duelMakePuppet(x,y,z){duelKillPuppet(false);const sk=SKINS[(NET.rx&&NET.rx.sk)|0]||SKINS[0],s=new Bot(sk.k||'grunt',new V3(x,y,z),1,Object.assign({},sk.o,{outline:true}));
 Object.assign(s,{team:D.side==='atk'?'def':'atk',friend:false,name:NET.opp,hp:100,maxhp:100,net:true,protT:0,cls:'assault',tgt:null,alertT:0,slot:0,nades:{frag:0,molo:0},ammo:30,reloadT:0,yaw:0,walk:0});
 NET.pup=s;enemies.push(s);}
function duelKillPuppet(boom){const s=NET.pup;if(!s)return;s.alive=false;if(boom)blowUp(s,null);else scene.remove(s.m.g);const i=enemies.indexOf(s);if(i>=0)enemies.splice(i,1);NET.pup=null;}
function netPuppetTick(s,dt){const r=s.rx||NET.rx;if(!r)return;const k=1-Math.exp(-dt*18),ox=s.pos.x,oz=s.pos.z,m=s.m;
 s.pos.x+=(r.x-s.pos.x)*k;s.pos.y+=(r.y-s.pos.y)*k;s.pos.z+=(r.z-s.pos.z)*k;let dy=r.yw+Math.PI-s.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));s.yaw+=dy*Math.min(1,dt*14);s.hp=r.hp;
 const spd=Math.hypot(s.pos.x-ox,s.pos.z-oz)/Math.max(dt,1e-3);m.g.position.copy(s.pos);if(s.lift)m.g.position.y+=s.lift;m.g.rotation.y=s.yaw;if(s.down!==undefined||s.inVeh!=null){m.g.rotation.order='YXZ';m.g.rotation.x=s.down?-1.4:0;if(s.inVeh!=null)m.g.visible=!s.inVeh;}s.walk=(s.walk||0)+spd*dt*3.2;const sw=Math.sin(s.walk)*Math.min(spd/3,1)*.6;
 m.legL.rotation.x=sw;m.legR.rotation.x=-sw;m.g.position.y=s.pos.y+Math.abs(Math.cos(s.walk))*(m.vrm?0:.04)*Math.min(spd,1);m.head.rotation.x=clamp(-r.pt*.6,-.5,.5);m.torso.rotation.x=clamp(-r.pt*.4,-.6,.4);m.g.scale.y=m.vrm?1:r.sl?.6:r.c?.82:1;if(m.vrm){m.vrm.slide=!!r.sl;m.vrm.crouch=!!r.c&&!r.sl;}
 if(r.sl&&!m.vrm){s.spn=(s.spn||0)+dt*28;m.g.rotation.y=s.yaw+s.spn;if(!s.slv){s.slv=1;m.legL.visible=m.legR.visible=m.armL.visible=m.armR.visible=false;}}else if(s.slv){s.slv=0;s.spn=0;m.legL.visible=m.legR.visible=m.armL.visible=m.armR.visible=true;}
 if(s.flash>0){s.flash-=dt;const v=Math.max(s.flash,0)*10;m.mats.forEach(mt=>mt.emissive.setRGB(v,v*.9,v*.8));}}
function duelHit(e,dmg,head,p,dir){if(D.over||P.dead||D.freezeT>0)return;netSend({t:'h',d:Math.round(dmg),hd:head?1:0});e.flash=.08;
 spark(p,head?10:6,dir?dir.clone().negate():null,lin(head?0xfff2c0:0xffc070));SND.metal(p,head);hitmark(false);SND.tick(head);}
function duelRemoteShot(d){const o=new V3(d.o[0],d.o[1],d.o[2]),e=new V3(d.e[0],d.e[1],d.e[2]);tracer(o,e,lin(0xffc56a));SND.gun('enemy',o);if(o.distanceTo(pEye)<20)flashLight(o,3,.06);spark(e,2,null,lin(0xffd090));
 const dir=e.clone().sub(o).normalize(),t=clamp(pEye.clone().sub(o).dot(dir),0,o.distanceTo(e)),cp=o.clone().addScaledVector(dir,t);if(cp.distanceTo(pEye)<2.2)SND.whiz(cp);}
function duelPlayerDie(){P.dead=true;IN.fire=false;IN.ads=false;SPEC.on=false;feed('你阵亡了 · 3 秒后复活',true);if(D.over)return;D.them++;D.pRes=Game.t+3;netSend({t:'dead'});duelCheck();}
function duelOppDead(){if(!NET.inGame||D.over)return;NET.oppDead=true;feed('你 ➜ '+NET.opp,false);duelKillPuppet(true);D.us++;Game.kills++;Game.score+=100;hitmark(true);duelCheck();updateHUD(true);}
function duelCheck(){if(D.over||(D.us<DUELK&&D.them<DUELK))return;D.over=true;NET.inGame=false;const w=D.us>=DUELK;banner(w?'胜利':'失败',D.us+' : '+D.them);
 setTimeout(()=>{if(Game.mode==='demo'&&D.rule==='duel'&&D.over&&Game.state==='play')matchEnd();},1800);}
function duelPickSpawn(){const L=NET.sps,o=NET.lastOpp||{x:0,z:0},oe=new V3(o.x,1.6,o.z),sc=L.map(p=>({p,d:Math.hypot(p[0]-o.x,p[1]-o.z)})).sort((a,b)=>b.d-a.d);
 const hid=sc.slice(0,8).filter(e=>segBlocked(new V3(e.p[0],1.6,e.p[1]),oe)),pool=(hid.length?hid:sc).slice(0,3);return pool[(Math.random()*pool.length)|0].p;}
function duelRespawn(){const sp=duelPickSpawn(),o=NET.lastOpp||{x:0,z:0};resetP(sp,Math.atan2(-(o.x-sp[0]),-(o.z-sp[1])));P.protT=Game.t+2;document.body.classList.remove('spec');
 feed('你复活了 · 2 秒无敌',true);netSend({t:'rs',x:r2(sp[0]),y:0,z:r2(sp[1])});updateHUD(true);}
function updateDuel(dt){envTick(dt);if(P.dead)P.eye=lerp(P.eye,.35,1-Math.exp(-3*dt));
 if(D.freezeT>0){D.freezeT-=dt;if(D.freezeT<=0){banner('开战！','先拿到 '+DUELK+' 杀');SND.klaxon();}}
 if(D.over||!NET.inGame)return;NET.sendT-=dt;
 if(NET.sendT<=0&&!P.dead){NET.sendT=.05;netSend({t:'s',x:r2(P.pos.x),y:r2(P.pos.y),z:r2(P.pos.z),yw:r2(P.yaw),pt:r2(P.pitch),hp:Math.round(P.hp),c:P.crouch?1:0,sl:P.slide?1:0,sk:skinI,wk:P.pk||'ar'});}
 if(P.dead&&Game.t>=D.pRes)duelRespawn();}
function duelHUD(){setT('waveN',`<span style="color:#6fb6ff">你 ${D.us}</span> <span style="opacity:.55">:</span> <span style="color:#ff6a5a">${D.them} ${NET.opp}</span>`);
 const st=D.freezeT>0?'准备 '+Math.ceil(D.freezeT):'先到 '+DUELK+' 杀获胜';
 setT('waveLeft',`单挑 · ${st}<div class="tbar"><i class="a" style="width:${Math.min(100,D.us/DUELK*100).toFixed(1)}%"></i></div><div class="tbar"><i class="d" style="width:${Math.min(100,D.them/DUELK*100).toFixed(1)}%"></i></div>`);
 if(hudCache.prog!==''){setT('prog','');$('prog').style.display='none';}document.body.classList.remove('canplant');
 for(const id of ['mkA','mkB','mkV']){const el=$(id);if(el.style.display!=='none')el.style.display='none';}
 if(!P.dead&&P.protT>Game.t&&!hudCache.hint)setT('hint','复活保护中');}
function duelLeaveGame(){if(NET.bn){const host=NET.role==='host',mid=NET.inGame&&!NET.over;NET.bn=false;NET.pu.forEach(e=>scene.remove(e.m.g));NET.pu.clear();
  if(mid){netSend({t:'leave'});setTimeout(netLeave,80);}
  else{NET.meReady=false;if(host){NET.slots.forEach(q=>{if(q.t==='h'&&q.pid!=='H')q.ready=0;});bnRoom();}else netSend({t:'ready',v:false});if(NET.conns.length||(NET.conn&&NET.conn.open))openDu(true);}
  NET.inGame=false;NET.over=false;Game.mode='demo';D.rule='duel';duUI();return;}
 const wasCoop=NET.coop;NET.coop=false;coopKillGhost();NET.pe.forEach(e=>scene.remove(e.m.g));NET.pe.clear();NET.tgtG=false;if(wasCoop){Game.mode='demo';D.rule='duel';NET.over=false;}let left=false;if(NET.inGame&&!(wasCoop?NET.over:D.over)){left=true;netSend({t:'leave'});setTimeout(netLeave,80);}NET.inGame=false;NET.pup=null;NET.meReady=false;NET.oppReady=false;if(NET.role==='guest'&&NET.conn&&!left)netSend({t:'ready',v:false});if(!left&&NET.conn&&NET.conn.open)openDu(true);duUI();}
function coopInit(){NET.coop=true;NET.inGame=true;NET.over=false;NET.sendT=0;NET.snapT=0;NET.eid=0;NET.rx=null;NET.gAlive=true;NET.oppDead=false;coopKillGhost();
 NET.pe.forEach(e=>{scene.remove(e.m.g);});NET.pe.clear();
 if(NET.role==='guest'){P.pos.x+=1.6;feed('合作生存：和房主一起守住堆场',false);}else feed('合作生存：队友 '+NET.opp+' 已加入',false);}
function coopMakeGhost(x,y,z){coopKillGhost();const sk=SKINS[(NET.rx&&NET.rx.sk)|0]||SKINS[0],s=new Bot(sk.k||'grunt',new V3(x,y,z),1,Object.assign({},sk.o,{tag:NET.opp}));
 Object.assign(s,{team:'ally',friend:true,name:NET.opp,hp:100,maxhp:100,walk:0,yaw:0});NET.gh=s;NET.gAlive=true;}
function coopKillGhost(){const g=NET.gh;if(g){scene.remove(g.m.g);}NET.gh=null;}
function coopDie(){P.dead=true;IN.fire=false;IN.ads=false;P.hp=0;feed('你倒下了 · 下一波开始时复活',true);netSend({t:'dead'});
 if(NET.role==='host'&&!NET.gAlive)coopOver();}
function coopOppDead(){NET.gAlive=false;const g=NET.gh;if(g){blowUp(g,null);NET.gh=null;}feed(NET.opp+' 倒下了',true);if(NET.role==='host'&&P.dead)coopOver();}
function coopRevive(){const a=Math.atan2(-Math.sin(P.yaw),-Math.cos(P.yaw));resetP([SURV_START[0]+(NET.role==='guest'?1.6:0),SURV_START[1]],P.yaw);P.eye=EYE;document.body.classList.remove('spec');
 WS[0].res=Math.min(WS[0].res+60,240);WS[1].res=Math.min(WS[1].res+24,96);feed('你复活了',true);netSend({t:'rs',x:r2(P.pos.x),y:0,z:r2(P.pos.z)});}
function coopOver(sc,k,w){if(NET.over)return;NET.over=true;NET.inGame=false;if(sc===undefined){sc=Game.score;k=Game.kills;w=Game.wave;netSend({t:'over',sc,k,w});}
 Game.state='dead';$('dCode').textContent='合作生存 · 全员阵亡';$('again').textContent='回到房间';$('dTitle').textContent='任务失败';$('dWaveL').textContent='坚持到';
 $('dScore').textContent=sc;$('dKills').textContent=k;$('dWave').textContent='第 '+w+' 波';setTimeout(()=>showResult('lose'),900);}
function coopTick(dt){if(!NET.inGame||NET.over)return;
 if(P.dead)P.eye=lerp(P.eye,.35,1-Math.exp(-3*dt));
 NET.sendT-=dt;if(NET.sendT<=0&&!P.dead){NET.sendT=.05;netSend({t:'s',x:r2(P.pos.x),y:r2(P.pos.y),z:r2(P.pos.z),yw:r2(P.yaw),pt:r2(P.pitch),hp:Math.round(P.hp),c:P.crouch?1:0,sl:P.slide?1:0,sk:skinI,wk:P.pk||'ar'});}
 if(NET.role!=='host')return;
 NET.snapT-=dt;if(NET.snapT<=0){NET.snapT=.07;const L=[];for(const e of enemies){if(!e.alive)continue;const k=KCODE.indexOf(e.kind);if(k<0)continue;if(!e.nid)e.nid=++NET.eid;L.push([e.nid,k,r2(e.pos.x),r2(e.pos.y),r2(e.pos.z),r2(e.yaw),e.state==='lunge'?1:0]);}
  netSend({t:'cs',e:L,w:Game.wave,sc:Game.score,k:Game.kills,bt:Math.max(0,r2(Game.breakT)),l:enemies.length+Game.queue.length});}}
function coopGuestTick(dt){if(NET.gh)netPuppetTick(NET.gh,dt);
 const s=NET.snap;if(s){NET.snap=null;Game.wave=s.w;Game.score=s.sc;Game.kills=s.k;Game.breakT=s.bt;NET.left=s.l;const seen=new Set();
  for(const a of s.e){const id=a[0];seen.add(id);let e=NET.pe.get(id);
   if(!e){e=new Bot(KCODE[a[1]]||'grunt',new V3(a[2],a[3],a[4]),1);e.net=true;e.nid=id;e.tx=a[2];e.ty=a[3];e.tz=a[4];e.tyaw=a[5];NET.pe.set(id,e);enemies.push(e);}
   e.tx=a[2];e.ty=a[3];e.tz=a[4];e.tyaw=a[5];e.lunge=a[6];}
  for(const [id,e] of NET.pe){if(!seen.has(id)){NET.pe.delete(id);if(e.alive){e.alive=false;blowUp(e,null);if(e.jet)e.jet.stop();}}}}
 for(const e of NET.pe.values()){if(!e.alive)continue;const k=1-Math.exp(-dt*14),m=e.m,ox=e.pos.x,oz=e.pos.z;e.t+=dt;
  e.pos.x+=(e.tx-e.pos.x)*k;e.pos.y+=(e.ty-e.pos.y)*k;e.pos.z+=(e.tz-e.pos.z)*k;let dy=e.tyaw-e.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));e.yaw+=dy*Math.min(1,dt*12);
  const spd=Math.hypot(e.pos.x-ox,e.pos.z-oz)/Math.max(dt,1e-3);m.g.position.copy(e.pos);m.g.rotation.y=e.yaw;
  if(e.jet)e.jet.set(e.pos);
  if(e.kind==='flyer'){m.flames.forEach(f=>f.scale.set(1,rand(.8,1.25)*1.4,1));}
  else{e.walk=(e.walk||0)+spd*dt*3.2;const sw=Math.sin(e.walk)*Math.min(spd/3,1)*.6;m.legL.rotation.x=sw;m.legR.rotation.x=-sw;m.g.position.y=e.pos.y+Math.abs(Math.cos(e.walk))*(m.vrm?0:.04)*Math.min(spd,1);}
  if(e.kind==='rammer'){m.head.rotation.x=lerp(m.head.rotation.x,e.lunge?.6:0,.3);m.torso.rotation.x=lerp(m.torso.rotation.x,e.lunge?.4:.15,.2);}
  if(e.flash>0){e.flash-=dt;const v=Math.max(e.flash,0)*10;m.mats.forEach(mt=>mt.emissive.setRGB(v,v*.9,v*.8));}}
 for(let i=enemies.length-1;i>=0;i--)if(!enemies[i].alive)enemies.splice(i,1);}
function coopHit(e,dmg,head,p,dir){netSend({t:'eh',id:e.nid,d:Math.round(dmg),hd:head?1:0});e.flash=.08;spark(p,head?10:6,dir?dir.clone().negate():null,lin(head?0xfff2c0:0xffc070));SND.metal(p,head);hitmark(false);SND.tick(head);}
/* 房主：敌人选目标（离谁近打谁），打队友时把伤害转发给队友 */
function coopSwapIn(e){const g=NET.gh;if(!NET.coop||NET.role!=='host'||!g||!NET.gAlive)return false;
 const dg=Math.hypot(g.pos.x-e.pos.x,g.pos.z-e.pos.z),dp=Math.hypot(P.pos.x-e.pos.x,P.pos.z-e.pos.z);if(!P.dead&&dp<=dg)return false;
 const S=NET.sv||(NET.sv={pos:new V3(),vel:new V3(),kb:new V3()});S.pos.copy(P.pos);S.vel.copy(P.vel);S.kb.copy(P.kb);S.cr=P.crouch;S.gr=P.ground;S.dead=P.dead;S.shake=P.shake;
 P.pos.copy(g.pos);P.vel.set(0,0,0);P.crouch=!!(NET.rx&&NET.rx.c);P.ground=true;P.dead=false;pEye.set(P.pos.x,P.pos.y+(P.crouch?1.0:1.55),P.pos.z);NET.tgtG=true;return true;}
function coopSwapOut(){const S=NET.sv;P.pos.copy(S.pos);P.vel.copy(S.vel);P.kb.copy(S.kb);P.crouch=S.cr;P.ground=S.gr;P.dead=S.dead;P.shake=S.shake;NET.tgtG=false;pEye.set(P.pos.x,P.pos.y+P.eye,P.pos.z);}
function netTo(pid,o){try{const c=NET.conns.find(x=>x.__pid===pid);if(c&&c.open)c.send(o);}catch(e){}}
function netRelay(o,from){for(const c of NET.conns)if(c!==from&&c.open){try{c.send(o);}catch(e){}}}
function bnSlotsInit(){NET.slots=[];for(let i=0;i<BNN;i++)NET.slots.push({t:'e'});NET.slots[0]={t:'h',pid:'H',name:NET.name,ready:1,sk:0};NET.me='H';}
function bnCount(t){let n=0;for(let i=t*5;i<t*5+5;i++)if(NET.slots[i]&&NET.slots[i].t!=='e')n++;return n;}
function bnSeat(c){const ti=bnCount(0)<=bnCount(1)?0:1;let si=-1;
 for(const t of [ti,1-ti]){for(let i=t*5;i<t*5+5;i++)if(NET.slots[i].t==='e'){si=i;break;}if(si>=0)break;}
 if(si<0)return false;c.__pid=c.__pid||('g'+(++NET.pids));NET.slots[si]={t:'h',pid:c.__pid,name:(c.__name||'玩家').slice(0,8),ready:0,sk:0};return true;}
function bnJoin(c,d){c.__name=d.name||'玩家';if(!bnSeat(c)){try{c.send({t:'full'});}catch(e){}setTimeout(()=>{try{c.close();}catch(e){}},300);return false;}
 try{c.send({t:'ok',name:NET.name,map:D.map,mode:NET.mode,bm:D.bkMap||'ridge',pid:c.__pid});}catch(e){}bnRoom();return true;}
function bnRoom(){if(NET.role!=='host')return;NET.slots[0].name=NET.name;NET.slots[0].sk=skinI;
 netSend({t:'room',mode:NET.mode,bm:D.bkMap||'ridge',map:D.map,slots:NET.slots.map(s=>[s.t,s.name||'',s.pid||'',s.ready?1:0])});bnUI();}
function bnMove(pid,slot){if(!(slot>=0&&slot<BNN)||NET.slots[slot].t!=='e')return;const i=NET.slots.findIndex(s=>s.t==='h'&&s.pid===pid);if(i<0)return;NET.slots[slot]=NET.slots[i];NET.slots[i]={t:'e'};bnRoom();}
function bnCanStart(){if(NET.role!=='host')return false;if(NET.mode!=='bk'&&(!bnCount(0)||!bnCount(1)))return false;return NET.slots.every(s=>s.t!=='h'||s.pid==='H'||s.ready);}
function bnGuestLeft(pid){for(const v of VEH)if(v.rpid===pid)vehRelease(v);const i=NET.slots.findIndex(s=>s.t==='h'&&s.pid===pid);if(i>=0)NET.slots[i]={t:'e'};
 if(NET.bn&&NET.inGame){const s=allies.concat(enemies).find(q=>q.pid===pid);if(s&&s.alive)soldierDie(s,{name:'断线'});}
 if(!NET.inGame)bnRoom();else duUI();}
function bnUI(){const box=$('duBomb');if(!box)return;box.innerHTML='';const host=NET.role==='host',sl=NET.slots;if(!sl.length)return;
 const mk=(tag,cls,tx)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(tx!==undefined)e.textContent=tx;return e;};
 if(host&&NET.mode!=='bk'){const tb=mk('div','bnTools');
  const a=mk('button','duBtn','一键补满机器人');a.type='button';a.onclick=()=>{for(let i=0;i<BNN;i++)if(sl[i].t==='e')sl[i]={t:'b',name:ALLY_NAMES[i%ALLY_NAMES.length]};bnRoom();};
  const b=mk('button','duBtn','清空机器人');b.type='button';b.onclick=()=>{for(let i=0;i<BNN;i++)if(sl[i].t==='b')sl[i]={t:'e'};bnRoom();};tb.appendChild(a);tb.appendChild(b);box.appendChild(tb);}
 const cols=mk('div','bnCols');
 for(let t=0;t<2;t++){const col=mk('div','bnCol');col.appendChild(mk('div','bnTitle',(NET.mode==='bk'?(t?'蓝队 · 防守':'红队 · 进攻'):'队伍 '+(t+1))+' · '+bnCount(t)+'/5'));
  for(let i=t*5;i<t*5+5;i++){const s=sl[i],row=mk('div','bnRow'+(s.t==='e'?' empty':''));let nm;
   if(s.t==='h'){nm=mk('b','',s.name+(s.pid===NET.me?'（你）':''));row.appendChild(nm);const ch=mk('span','chip'+(s.pid==='H'||s.ready?' ok':''),s.pid==='H'?'房主':s.ready?'已准备':'未准备');row.appendChild(ch);}
   else if(s.t==='b'){row.appendChild(mk('b','',s.name));row.appendChild(mk('span','chip','机器人'));if(host){const k=mk('button','bnBtn','踢出');k.type='button';k.onclick=()=>{sl[i]={t:'e'};bnRoom();};row.appendChild(k);}}
   else{row.appendChild(mk('b','',NET.mode==='bk'?'机器人补位':'空位'));if(host&&NET.mode!=='bk'){const k=mk('button','bnBtn','加机器人');k.type='button';k.onclick=()=>{sl[i]={t:'b',name:ALLY_NAMES[i%ALLY_NAMES.length]};bnRoom();};row.appendChild(k);}
    const m=mk('button','bnBtn','坐这里');m.type='button';m.onclick=()=>{if(host)bnMove('H',i);else netSend({t:'mv',slot:i});};row.appendChild(m);}
   col.appendChild(row);}
  cols.appendChild(col);}
 box.appendChild(cols);}
/* ---- 对局：房主端 ---- */
function wkRebuild(s,wk){if(!s.bopt||s.wkk===wk||wk==='ar'&&!s.wkk)return;s.wkk=wk;const g=s.m.g,pos=g.position.clone(),ry=g.rotation.y,vis=g.visible;scene.remove(g);s.m=buildBot('grunt',Object.assign({},s.bopt,{wk}));s.m.own=s;scene.add(s.m.g);s.m.g.position.copy(pos);s.m.g.rotation.y=ry;s.m.g.visible=vis;}
function bnProxy(team,friend,k,slot){const s=makeSoldier(team,friend,k);scene.remove(s.m.g);const sk=SKINS[slot.sk|0]||SKINS[0];
 s.bopt=Object.assign({},sk.o,friend?{tag:slot.name}:{outline:true});s.m=buildBot('grunt',s.bopt);s.m.own=s;scene.add(s.m.g);
 Object.assign(s,{net:true,human:true,pid:slot.pid,name:slot.name,friend});s.rx={x:s.pos.x,y:0,z:s.pos.z,yw:team==='atk'?0:Math.PI,pt:0,hp:100,c:0,sk:slot.sk|0};return s;}
function bnRoster(){let sid=0;const hs=NET.slots.findIndex(s=>s.pid==='H'),ht=hs<5?0:1,oth=D.side==='atk'?'def':'atk';NET.pteam={};
 const mk=(slot,team,friend,k)=>{const s=slot.t==='b'?makeSoldier(team,friend,k):bnProxy(team,friend,k,slot);s.sid=++sid;if(slot.t==='h')NET.pteam[slot.pid]=team;return s;};
 let k=1;for(let i=ht*5;i<ht*5+5;i++){if(i===hs||NET.slots[i].t==='e')continue;allies.push(mk(NET.slots[i],D.side,true,k++));}
 k=0;for(let i=(1-ht)*5;i<(1-ht)*5+5;i++){if(NET.slots[i].t==='e')continue;enemies.push(mk(NET.slots[i],oth,false,k++));}
 NET.pteam.H=D.side;P.sid=0;}
function bnVirus(atk){const L=atk?allies:enemies,c0=[];if(atk)c0.push(PU);for(const s of L)if(s.human)c0.push(s);
 let c=c0.length?c0[(Math.random()*c0.length)|0]:(L.length?L[(Math.random()*L.length)|0]:null);
 if(c===PU)D.virus={state:'player',carrier:null,pos:new V3(),field:null,fetcher:null};
 else D.virus={state:c?'bot':'none',carrier:c,pos:new V3(),field:null,fetcher:null};}
function bnSendRound(swap){for(const c of NET.conns){const s=allies.concat(enemies).find(q=>q.pid===c.__pid);if(!s)continue;const same=s.team===D.side;
 try{c.send({t:'rd',n:D.round,side:s.team,swap:swap?1:0,sid:s.sid,x:r2(s.pos.x),z:r2(s.pos.z),yw:s.team==='atk'?0:Math.PI,plan:D.plan,ft:DEMO.FREEZE_T,rt:DEMO.ROUND_T,us:same?D.us:D.them,them:same?D.them:D.us,carry:D.virus.carrier===s?1:0});}catch(e){}}}
function bnSnap(dt){if(D.rule==='bk')return bkSnap(dt);NET.bsT-=dt;if(NET.bsT>0)return;NET.bsT=1/12;
 const U=[[0,D.side,r2(P.pos.x),r2(P.pos.y),r2(P.pos.z),r2(P.yaw),r2(P.pitch),P.dead?0:1,Math.round(P.hp),P.crouch?1:0,1,skinI,NET.name]];
 for(const s of allies.concat(enemies)){const hu=!!s.human,rx=s.rx;U.push([s.sid,s.team,r2(s.pos.x),r2(s.pos.y),r2(s.pos.z),r2(hu&&rx?rx.yw:s.yaw-Math.PI),hu&&rx?r2(rx.pt):0,s.alive?1:0,Math.round(s.hp),hu&&rx?rx.c:0,hu?1:0,hu&&rx?rx.sk:0,s.name]);}
 const v=D.virus;let vs=0,vc=-1;if(v.state==='player'){vs=1;vc=0;}else if(v.state==='bot'&&v.carrier){vs=1;vc=v.carrier.sid;}else if(v.state==='drop')vs=2;else if(v.state==='planted')vs=3;
 netSend({t:'bs',u:U,rt:r2(D.roundT),ft:r2(D.freezeT),up:r2(D.uploadT),pg:r2(D.purgeT),pl:D.planted?SITES.indexOf(D.planted.site):-1,vs,vc,vx:r2(v.pos.x),vz:r2(v.pos.z),plan:D.plan});}
function bnPickup(){if(D.side==='atk'&&false)return false;for(const a of teamBots('atk')){if(a.human&&a.pos.y<1&&hDist(a.pos,D.virus.pos)<1.2){D.virus={state:'bot',carrier:a,pos:new V3(),field:null,fetcher:null};virusMesh.visible=false;SND.pickup();feed(a.name+' 捡起了病毒',a.friend);return true;}}return false;}
function bnRe(w,reason){const x=(D.planted&&/摧毁/.test(reason))?SITES.indexOf(D.planted.site):-1;
 for(const c of NET.conns){const tm=NET.pteam[c.__pid]||'',same=tm===D.side;try{c.send({t:'re',win:tm===w?1:0,reason,us:same?D.us:D.them,them:same?D.them:D.us,x});}catch(e){}}}
function bnMe(){NET.over=true;NET.inGame=false;for(const c of NET.conns){const same=(NET.pteam[c.__pid]||'')===D.side;try{c.send({t:'me',us:same?D.us:D.them,them:same?D.them:D.us});}catch(e){}}}
function bnEh(d,from){if(!NET.inGame||D.freezeT>0||D.endT>0)return;const sh=allies.concat(enemies).find(q=>q.pid===from.__pid);if(!sh||!sh.alive)return;const dm=clamp(+d.d||0,0,200);
 if(d.id===0){if(sh.team===D.side)return;hurtPlayer(dm,sh.pos);return;}
 const t=allies.concat(enemies).find(q=>q.alive&&q.sid===d.id);if(!t||t.team===sh.team)return;t.lastBy=sh.name;
 if(t.human)netTo(t.pid,{t:'dmg',d:dm,fx:r2(sh.pos.x),fz:r2(sh.pos.z)});else damageSoldier(t,dm,sh);}
function bnHit(e,dmg,head,p,dir){if(e.friend||!e.alive||D.freezeT>0)return;e.flash=.08;spark(p,head?10:6,dir?dir.clone().negate():null,lin(head?0xfff2c0:0xffc070));SND.metal(p,head);hitmark(false);SND.tick(head);
 if(NET.role==='guest')netSend({t:'eh',id:e.sid,d:Math.round(dmg),hd:head?1:0});
 else if(e.human){e.lastBy=NET.name;netTo(e.pid,{t:'dmg',d:Math.round(dmg),fx:r2(P.pos.x),fz:r2(P.pos.z)});}}
function bnSoldierHit(s,d,by){ // damageSoldier 对真人代理 / 客户端幻影的转发；返回 true 表示已处理
 if(!s.net||!NET.bn)return false;if(!s.alive||s.protT>Game.t)return true;
 if(NET.role==='guest'){if(!s.friend&&D.freezeT<=0){s.flash=.08;netSend({t:'eh',id:s.sid,d:Math.round(d),hd:0});}return true;}
 if(s.human){if(by===PU&&s.friend)return true;s.lastBy=by&&by.name;netTo(s.pid,{t:'dmg',d:Math.round(d),fx:by&&by.pos?r2(by.pos.x):0,fz:by&&by.pos?r2(by.pos.z):0});}return true;}
/* ---- 对局：客户端 ---- */
function bnClientStart(){D.freezeT=6;D.endT=0;D.roundT=0;D.us=0;D.them=0;D.round=0;D.side='atk';NET.pu=new Map();NET.sid=-1;NET.over=false;NET.snapB=null;enemies.length=0;allies.length=0;}
function bnRound(d){D.round=d.n;D.side=d.side;NET.sid=d.sid;P.sid=d.sid;const atk=d.side==='atk';
 enemies.forEach(e=>scene.remove(e.m.g));enemies.length=0;allies.forEach(a=>scene.remove(a.m.g));allies.length=0;NET.pu=new Map();
 debris.forEach(x=>scene.remove(x.m));debris.length=0;clearThrows();SITES.forEach(s=>s.setState('normal'));virusMesh.visible=false;
 D.planted=null;D.uploadT=0;D.purgeT=0;D.purging=false;D.defuser=null;D.push=false;D.call=[0,0];D.noiseT=0;D.plan=d.plan;D.roundT=d.rt;D.freezeT=d.ft;D.endT=0;D.us=d.us;D.them=d.them;
 Object.assign(P,{hp:100,armor:0,dead:false,reloading:false,cur:0,next:-1,swapT:0,ads:false,adsK:0,bloom:0,recoilP:0,recoilY:0,yaw:d.yw,pitch:0,eye:EYE,plantT:0,planting:false,hasBat:false,hasShovel:false});
 P.pos.set(d.x,0,d.z);P.vel.set(0,0,0);P.kb.set(0,0,0);IN.fire=false;IN.ads=false;IN.plant=false;P.protT=Game.t+d.ft+1;
 clsApply();WEAP.forEach((w,i)=>{WS[i].ammo=w.mag||0;WS[i].res=w.res||0;});P.nades={frag:1,molo:1};for(const k in PB)PB[k]=0;clsPost();showWeapon(0);
 SPEC.on=false;SPEC.delay=1.6;document.body.classList.remove('spec');
 D.virus={state:d.carry?'player':'none',carrier:null,pos:new V3(),field:null,fetcher:null};
 banner(d.swap?'攻守交换':'第 '+d.n+' 回合',atk?'你是进攻方 · 部署病毒，摧毁 Claube 算力中心':'你是防守方 · 保护 Claube 算力中心');updateHUD(true);}
function bnPuppet(u){if(D.rule==='bk')return bkPuppet(u);const sid=u[0],team=u[1],hum=u[10],friend=team===D.side;let opts;
 if(hum){const K=SKINS[u[11]|0]||SKINS[0];opts=Object.assign({},K.o,friend?{tag:u[12]}:{outline:true});}else opts=friend?{trim:0x2f7fd6,tag:u[12]}:{outline:true};
 const s=new Bot('grunt',new V3(u[2],u[3],u[4]),1,opts);
 Object.assign(s,{net:true,sid,team,friend,name:u[12],alive:true,hp:100,maxhp:100,protT:0,cls:'assault',tgt:null,alertT:0,slot:0,nades:{frag:0,molo:0},ammo:30,reloadT:0,walk:0,human:!!hum});
 s.rx={x:u[2],y:u[3],z:u[4],yw:u[5],pt:u[6],hp:u[8],c:u[9],sl:u[18]|0,sk:u[11]|0};(friend?allies:enemies).push(s);return s;}
function bnApply(s){NET.snapB=null;D.roundT=s.rt;D.freezeT=Math.max(0,s.ft);D.uploadT=s.up;D.purgeT=s.pg;
 if(s.pl>=0&&!D.planted){const st=SITES[s.pl];D.planted={site:st};D.plan=s.pl;st.setState('infected');virusMesh.position.set(st.c.x,1.12,st.c.z);virusMesh.visible=true;SND.plant();
  banner(D.side==='atk'?'病毒已部署':'病毒被部署了！',st.name+' 点 · '+DEMO.UPLOAD_T+' 秒');}
 const v=D.virus;
 if(s.vs===1){if(s.vc===NET.sid){if(v.state!=='player'){v.state='player';feed('你拿到了病毒',true);}}else v.state='bot';virusMesh.visible=!!D.planted;}
 else if(s.vs===2){v.state='drop';v.pos.set(s.vx,0,s.vz);virusMesh.visible=true;virusMesh.position.x=s.vx;virusMesh.position.z=s.vz;}
 else if(s.vs===3)v.state='planted';else if(!D.planted)v.state='none';
 const seen=new Set();
 for(const u of s.u){if(u[0]===NET.sid)continue;seen.add(u[0]);let p=NET.pu.get(u[0]);if(!p){if(!u[7])continue;p=bnPuppet(u);NET.pu.set(u[0],p);}
  p.rx={x:u[2],y:u[3],z:u[4],yw:u[5],pt:u[6],hp:u[8],c:u[9],sl:u[18]|0,sk:u[11]|0};if(u[17]&&p.human)wkRebuild(p,u[17]);if(!u[7]&&p.alive){p.alive=false;blowUp(p,null);}}
 for(const [id,p] of NET.pu){if(!seen.has(id)){if(p.alive){p.alive=false;blowUp(p,null);}NET.pu.delete(id);}}}
function bnClientTick(dt){if(D.rule==='bk')return bkClientTick(dt);envTick(dt);if(NET.snapB)bnApply(NET.snapB);
 if(P.dead&&!SPEC.on){SPEC.delay-=dt;P.eye=lerp(P.eye,.35,1-Math.exp(-3*dt));if(SPEC.delay<=0){SPEC.on=true;SPEC.init=false;SPEC.idx=0;document.body.classList.add('spec');}}
 if(D.planted&&D.planted.site.state==='infected'){const s=.5+.5*Math.sin(Game.t*(4+(1-D.uploadT/DEMO.UPLOAD_T)*10));const rm=D.planted.site.rackMat;rm.emissive.setRGB(1,.12+.1*s,.08);rm.emissiveIntensity=.7+.7*s;}
 if(D.endT>0)D.endT-=dt;
 else if(D.freezeT>0){D.freezeT-=dt;if(D.freezeT<=0){banner('行动！',D.side==='atk'?'队友去 '+SITES[D.plan].name+' 点 · 留意病毒':'守住两个节点 · 留意报点');SND.klaxon();}}
 else if(!D.planted)D.roundT-=dt;
 else{D.uploadT-=dt;D.beepT-=dt;if(D.beepT<=0){D.beepT=clamp(D.uploadT/DEMO.UPLOAD_T,.12,1);SND.beep(D.planted.site.c.clone().setY(1.1));}}
 if(D.virus.state==='drop'){virusMesh.rotation.y+=dt*1.5;virusMesh.position.y=.15+Math.sin(Game.t*3)*.05;}
 NET.sendT-=dt;if(NET.sendT<=0&&!P.dead&&NET.inGame){NET.sendT=.05;netSend({t:'s',x:r2(P.pos.x),y:r2(P.pos.y),z:r2(P.pos.z),yw:r2(P.yaw),pt:r2(P.pitch),hp:Math.round(P.hp),c:P.crouch?1:0,sl:P.slide?1:0,sk:skinI,wk:P.pk||'ar'});}}
/* ================= 联机突破战（房主跑完整战场，其他真人是代理士兵；客人同步旗点/兵力/人员/沙尘暴/列车） ================= */
function bkHostSide(){const hs=NET.slots.findIndex(q=>q.pid==='H');return hs<5?'atk':'def';}
function bkRoster(){NET.pteam={};NET.sidc=100;
 const rm=L=>{for(let i=L.length-1;i>=0;i--)if(!L[i].human){const b=L.splice(i,1)[0];scene.remove(b.m.g);return;}};let ka=1,ke=0;
 NET.slots.forEach((sl,i)=>{if(sl.t!=='h'||sl.pid==='H')return;const team=i<5?'atk':'def',friend=team===D.side,L=friend?allies:enemies;rm(L);
  const s=bnProxy(team,friend,friend?(ka++):(ke++),sl);s.sid=i+1;s.noDown=true;L.push(s);NET.pteam[sl.pid]=team;});
 NET.pteam.H=D.side;P.sid=0;}
function bkSendInit(){for(const c of NET.conns){const s=allies.concat(enemies).find(q=>q.pid===c.__pid);if(!s)continue;
 try{c.send({t:'rd',bk:1,side:s.team,sid:s.sid,x:r2(s.pos.x),z:r2(s.pos.z),yw:s.team==='atk'?0:Math.PI,ft:D.cine?3:D.freezeT,cn:D.cine?1:0});}catch(e){}}}
function bkRespawnProxy(from,d){const pid=from&&from.__pid;if(!pid||D.over||!D.bk)return;const all=allies.concat(enemies);if(all.some(q=>q.pid===pid&&q.alive))return;
 const sl=NET.slots.find(q=>q.pid===pid);if(!sl)return;const team=NET.pteam[pid],friend=team===D.side,i=NET.slots.indexOf(sl);if(team==='atk'&&D.bk.tk<=0)return;
 const dead=all.find(q=>q.pid===pid);if(dead){const L=allies.includes(dead)?allies:enemies,k=L.indexOf(dead);if(k>=0)L.splice(k,1);scene.remove(dead.m.g);}
 const x=+d.x||0,z=+d.z||0,y=isFinite(+d.y)?+d.y:hfAt(x,z)+.05;
 const s=bnProxy(team,friend,1,sl);s.sid=i+1;s.noDown=true;s.protT=Game.t+3;s.pos.set(x,y,z);s.rx={x,y,z,yw:team==='atk'?0:Math.PI,pt:0,hp:100,c:0,sk:sl.sk|0};(friend?allies:enemies).push(s);}
function bkSnap(dt){if(!D.cine&&D.freezeT<=0)for(const s of allies.concat(enemies))if(s.human&&s.pid&&s.down&&s.alive)bkProxyDownTick(s,dt);NET.bsT-=dt;if(NET.bsT>0)return;NET.bsT=1/12;const K=D.bk;if(!K)return;
 const U=[[0,D.side,r2(P.pos.x),r2(P.pos.y),r2(P.pos.z),r2(P.yaw),r2(P.pitch),P.dead?0:1,Math.round(P.hp),P.crouch?1:0,1,skinI,NET.name,'assault',P.down?1:0,P.veh&&P.veh.type!=='uav'?1:0,P.down?r2(P.down.rev):0,P.pk||'',P.slide?1:0]];
 for(const s of allies.concat(enemies)){if(!s.sid)s.sid=++NET.sidc;const hu=!!s.human,rx=s.rx;U.push([s.sid,s.team,r2(s.pos.x),r2(s.pos.y),r2(s.pos.z),r2(hu&&rx?rx.yw:s.yaw-Math.PI),hu&&rx?r2(rx.pt):0,s.alive?1:0,Math.round(s.hp),hu&&rx?rx.c:0,hu?1:0,hu&&rx?rx.sk:0,s.name,s.cls||'assault',s.down?1:0,s.inVeh?1:0,s.down?r2(s.down.rev):0,hu&&rx&&rx.wk?rx.wk:'',(hu&&rx?rx.sl:s.sl)?1:0]);}
 const o={t:'bs',bk:1,u:U,tk:Math.round(K.tk),sc:r2(K.score),st:K.stage,kt:r2(K.t),dn:K.done.map(x=>x?1:0),fl:FLAGS.map(f=>[r2(f.prog),f.real==='atk'?1:f.real==='def'?2:0,f.lock?1:0])};
 if(VEH.length)o.vh=VEH.map(v=>[r2(v.x),r2(v.y),r2(v.z),r2(v.yaw),r2(v.tyaw),Math.round(v.hp),v.alive?1:0,v.drv?1:0]);
 o.dr=K.drones.map(d=>[r2(d.x),r2(d.y),r2(d.z),r2(d.yaw),d.team==='atk'?1:0]);
 if(RAIL_ON)o.rl={s:SS.state,e:r2(SS.end-Game.t),b:RAIL.bars.map(B=>[B.state,B.dir||1,B.tr?B.tracks.indexOf(B.tr):0,r2(B.hx||0),r2((B.t||0)-Game.t)])};
 netSend(o);}
/* ---- 客人 ---- */
function bkClientStart(){D.over=false;D.respawn=[];D.round=1;Game.score=0;Game.kills=0;D.side='atk';D.us=0;D.them=0;
 const K=D.bk={stage:0,tk:BK.TK,score:0,ps:0,t:0,done:[false,false,false],drones:[],bombs:[],uav:null,aiDrone:{atk:1e9,def:1e9},warn:0,callT:0,depOpen:false,sel:null,dead:null,winner:null,zmax:0,zmin:0,banT:0};
 enemies.forEach(e=>scene.remove(e.m.g));enemies.length=0;allies.forEach(a=>scene.remove(a.m.g));allies.length=0;
 debris.forEach(d=>scene.remove(d.m));debris.length=0;clearThrows();virusMesh.visible=false;
 D.planted=null;D.virus={state:'none',carrier:null,pos:new V3(),field:null,fetcher:null};D.defuser=null;D.purgeT=0;D.push=true;D.endT=0;D.roundT=0;D.assignT=0;D.fbHtml='';
 FLAGS.forEach(f=>{f.val=BK.PTS[f.sec];f.real=0;f.prog=0;f.lock=false;f.own=0;f.an=0;f.dn=0;f.pn=0;f.en=0;});
 bkMapSet();VEH.forEach(v=>scene.remove(v.g));VEH.length=0;bkSetHQ();railStart();
 SPEC.on=false;SPEC.delay=1.6;document.body.classList.remove('spec','canplant');document.body.classList.add('bk');
 NET.pu=new Map();NET.sid=-1;NET.over=false;NET.snapB=null;D.freezeT=999;$('bkItems').hidden=false;$('bkDep').hidden=true;updateHUD(true);}
function bkRound(d){D.side=d.side;NET.sid=d.sid;P.sid=d.sid;const K=D.bk;if(!K)return;K.stage=0;bkSetHQ();
 enemies.forEach(e=>scene.remove(e.m.g));enemies.length=0;allies.forEach(a=>scene.remove(a.m.g));allies.length=0;NET.pu=new Map();
 resetP([d.x,d.z],d.yw);P.pos.set(d.x,hfAt(d.x,d.z)+.05,d.z);P.vel.set(0,0,0);P.protT=Game.t+6;P.sid=d.sid;D.freezeT=d.ft||3;
 banner(bkPlace()+'突破',D.side==='atk'?'进攻：先拿 A 区，逐个大区推进 · 兵力 '+BK.TK:'防守：守住 A、B、C 三道防线 · 兵力无限');
 feed(D.side==='atk'?'拿下一个大区会增加兵力、前移指挥部':'丢掉一个大区，指挥部会后撤',D.side==='atk');bkVehInit();if(d.cn)bkIntro();updateHUD(true);}
