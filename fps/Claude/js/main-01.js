'use strict';
const $=id=>document.getElementById(id);
if(!window.THREE){document.querySelector('.sub').textContent='3D 引擎没加载出来，请刷新页面重试。';throw new Error('no three');}
const V3=THREE.Vector3;
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const lin=hex=>new THREE.Color(hex).convertSRGBToLinear();
const isTouch=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&navigator.maxTouchPoints>0);
if(isTouch){document.body.classList.add('touch');$('keysDesk').hidden=true;$('keysTouch').hidden=false;$('gfx').value='1';}
/* ---------------- renderer / scene ---------------- */
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:!isTouch,powerPreference:'high-performance'});
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.0;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.autoClear=false;
const maxAniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const scene=new THREE.Scene();
const HORIZON=0xe3a57d;
scene.fog=new THREE.FogExp2(lin(HORIZON),0.0105);
const camera=new THREE.PerspectiveCamera(75,1,0.05,400);
camera.rotation.order='YXZ';
scene.add(camera);
let GQ=2;
(function(){const w=(name,idx,k)=>{const C=THREE[name];if(!C)return;const N=function(...a){if(GQ>=3)for(const i of idx)if(typeof a[i]==='number')a[i]=Math.min(64,Math.max(Math.round(a[i]*k),24));return new C(...a);};N.prototype=C.prototype;THREE[name]=N;};
 w('CylinderGeometry',[3],3);w('ConeGeometry',[2],3);w('SphereGeometry',[1,2],2.5);})();
const SUN_DIR=new V3(-0.62,0.34,-0.71).normalize();
// sky dome
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{sunDir:{value:SUN_DIR},top:{value:new V3(.16,.27,.46)},mid:{value:new V3(.55,.52,.58)},hor:{value:new V3(.89,.65,.49)},gnd:{value:new V3(.33,.27,.24)},sunC:{value:new V3(1,.55,.25)}},
 vertexShader:`varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 sunDir,top,mid,hor,gnd,sunC;varying vec3 vD;void main(){vec3 d=normalize(vD);float h=d.y;
  vec3 c=h>0.?mix(mix(hor,mid,smoothstep(0.,.18,h)),top,smoothstep(.12,.7,h)):mix(hor,gnd,smoothstep(0.,-.12,h));
  float s=max(dot(d,sunDir),0.);c+=sunC*pow(s,6.)*.45+vec3(1.,.8,.55)*pow(s,60.)*.5+vec3(1.,.95,.85)*smoothstep(.9994,.9998,s)*2.;
  gl_FragColor=vec4(c,1.);}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(300,32,16),skyMat);
sky.frustumCulled=false;
scene.add(sky);
// 环境光：把同一套天空渐变烘到 6 面 64×64 的 canvas 上，做成普通 8 位立方体贴图。
// r128 对 CubeTexture 走 ENVMAP_TYPE_CUBE 采样路径，不用 PMREM、不碰半浮点纹理，老显卡也安全。
const sky8=v=>{v=Math.min(1,Math.max(0,v));return Math.round(255*(v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055));};
const sstep=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
scene.environment=bakeSkyCube();
const hemi=new THREE.HemisphereLight(lin(0xaec7ee),lin(0x6a5444),0.55);
scene.add(hemi);
const sun=new THREE.DirectionalLight(lin(0xffc089),3.0);
sun.position.copy(SUN_DIR).multiplyScalar(60);
sun.castShadow=true;
const sc=sun.shadow.camera;
sc.left=-34;
sc.right=34;
sc.top=34;
sc.bottom=-34;
sc.near=5;
sc.far=140;
sun.shadow.bias=-0.0004;
sun.shadow.normalBias=0.03;
scene.add(sun);
scene.add(sun.target);
// fixed light pools (constant count avoids shader recompiles)
const muzzleLight=new THREE.PointLight(lin(0xffb066),0,9,2);
scene.add(muzzleLight);
const fxLights=[];
for(let i=0;i<3;i++){const l=new THREE.PointLight(lin(0xff9a40),0,10,2);scene.add(l);fxLights.push({l,owner:null,flash:0});}
const PREFIX=['TGHU','CYRU','MRKU','BHCU','OOLU','FSCU','TCNU','SEGU'];
const BRANDS=['YAHAHA','Dami','Wawa','Huawai','Xiaomei','Nikee','MAERSKY','COSCOW'];
const ribBump=(()=>{const [c,x]=mkC(512,8);for(let i=0;i<512;i+=22){const g=x.createLinearGradient(i,0,i+22,0);g.addColorStop(0,'#222');g.addColorStop(.2,'#ddd');g.addColorStop(.6,'#ccc');g.addColorStop(.85,'#333');g.addColorStop(1,'#222');x.fillStyle=g;x.fillRect(i,0,22,8);}return tex(c,1,1,false);})();
const CONTAINER_COLORS=['#a8382a','#2c5d8f','#2f6b45','#c96a26','#7c7f80','#1f7f86','#8a2d4a','#b8952e'];
const containerMats=CONTAINER_COLORS.map((col,ci)=>{
 const side=new THREE.MeshStandardMaterial({map:tex(containerSide(col,BRANDS[ci])),bumpMap:ribBump,bumpScale:0.05,roughness:.62,metalness:.35,envMapIntensity:.7});
 const door=new THREE.MeshStandardMaterial({map:tex(containerDoor(col)),roughness:.6,metalness:.35,envMapIntensity:.7});
 return {side,door};
});
const gtc=groundTex();
const groundMat=new THREE.MeshStandardMaterial({map:tex(gtc,14,14),bumpMap:tex(gtc,14,14,false),bumpScale:.02,roughness:.93,metalness:0});
const crateMat=new THREE.MeshStandardMaterial({map:tex(crateTex()),roughness:.85,metalness:0});
const drumMats=[0x3d5f88,0x9b2f25,0x4a6a3a].map(h=>new THREE.MeshStandardMaterial({color:lin(h),roughness:.5,metalness:.55}));
const steelMat=new THREE.MeshStandardMaterial({color:lin(0x5a5d61),roughness:.55,metalness:.75});
const darkSteel=new THREE.MeshStandardMaterial({color:lin(0x24272a),roughness:.6,metalness:.6});
/* ---------------- world ---------------- */
const YARD=new THREE.Group();
scene.add(YARD);
let WORLD=YARD;
const boxes=[];
 // static AABBs {x0,y0,z0,x1,y1,z1}
const CL=6.06,CW=2.44,CH=2.59;
const boxGeo=new THREE.BoxGeometry(1,1,1);
const contGeo=new THREE.BoxGeometry(CL,CH,CW);
const lineMat=new THREE.MeshStandardMaterial({color:lin(0xd9b23a),roughness:.9,transparent:true,opacity:.72,polygonOffset:true,polygonOffsetFactor:-2});
const drumGeo=new THREE.CylinderGeometry(.29,.29,.88,20);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(160,160),groundMat);
ground.rotation.x=-Math.PI/2;
ground.receiveShadow=true;
scene.add(ground);
// interior layout (Shipment-style tight grid, 1 unit = 1 m)
let ci=0;
const L=[[-12,-12,0,1],[0,-12,1,2],[12,-12,0,1],[-12,0,1,2],[0,0,0,1],[12,0,1,1],[-12,12,0,2],[0,12,1,1],[12,12,0,1],
 [-17,6,1,1],[17,-6,1,1],[-5,17,0,1],[5,-17,0,1]];
for(const [x,z,az,st] of L){for(let lv=0;lv<st;lv++)container(x,z,!!az,lv,ci++);}
container(0,0,true,1,ci++);
 // cross-stacked centre
crate(-6,-6,0);
crate(-4.95,-6,0);
crate(-6,-6,1);
crate(-6,-4.95,0);
crate(6,6,0);
crate(6,7.05,0);
crate(6,6,1);
crate(-6,6.4,0);
crate(-7.05,6.4,0);
crate(15.5,15,0);
crate(-15.5,-15,0);
drums(5.4,-6.4);
drums(-16.6,-3.2);
drums(15.8,4.2);
// perimeter: two-high container walls
const W=22.7;
// the loop above adds per-container boxes; walls are thick enough already
wallRun(false,-W);
wallRun(false,W);
wallRun(true,-W);
wallRun(true,W);
addBox(-30,0,-30,30,6,-21.48);
addBox(-30,0,21.48,30,6,30);
addBox(-30,0,-30,-21.48,6,30);
addBox(21.48,0,-30,30,6,30);
// light poles with sodium lamps
const lampMat=new THREE.MeshStandardMaterial({color:lin(0xffd59a),emissive:lin(0xffb860),emissiveIntensity:2.2});
for(const [x,z] of [[-20.6,-20.6],[20.6,20.6],[-20.6,20.6],[20.6,-20.6]]){
 const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,8.5,10),steelMat);p.position.set(x,4.25,z);p.castShadow=true;WORLD.add(p);
 const arm=new THREE.Mesh(boxGeo,steelMat);arm.scale.set(1.2,.08,.08);arm.position.set(x-Math.sign(x)*.6,8.4,z);WORLD.add(arm);
 const lamp=new THREE.Mesh(boxGeo,lampMat);lamp.scale.set(.5,.12,.3);lamp.position.set(x-Math.sign(x)*1.15,8.3,z);WORLD.add(lamp);
 addBox(x-.15,0,z-.15,x+.15,8.5,z+.15);}
crane(-46,-34,.3);
crane(52,-18,-.4);
crane(10,-62,0);
for(let i=0;i<26;i++){const a=rand(0,Math.PI*2),r=rand(34,70),x=Math.cos(a)*r,z=Math.sin(a)*r;const st=(rand(1,4))|0;
 for(let lv=0;lv<st;lv++){const ms=containerMats[(Math.random()*8)|0];const m=new THREE.Mesh(contGeo,[ms.door,ms.door,ms.side,ms.side,ms.side,ms.side]);m.position.set(x,lv*CH+CH/2,z);m.rotation.y=Math.round(a/(Math.PI/2))*Math.PI/2;m.receiveShadow=true;WORLD.add(m);}}
const YARD_BOXES=boxes.slice();
const RB0=[];
/* nav grid + flow field toward player */
let MAPR=22,SNOWF=null;
const GN=256,GO=-128,blocked=new Uint8Array(GN*GN),flow=new Float32Array(GN*GN),Q=new Int32Array(GN*GN),NAVH=new Float32Array(GN*GN);
rebuildNav();
const cellOf=v=>[clamp(Math.floor(v.x-GO),0,GN-1),clamp(Math.floor(v.z-GO),0,GN-1)];
/* ---------------- audio ---------------- */
const A={ctx:null,act:0};
const now=()=>A.ctx.currentTime;
// destination: dry/wet, 3D placed when pos is given
const LP=new V3();
const SND={
 gun(kind,pos){if(!A.ctx)return;const t=now(),o=dest(pos,pos?.35:.22);
  const P={rifle:{hp:1100,lp:2400,body:.2,th:130,tail:.75,g:1},pistol:{hp:1500,lp:3200,body:.14,th:170,tail:.55,g:.85},enemy:{hp:900,lp:1900,body:.24,th:110,tail:.85,g:1.05},smg:{hp:1700,lp:3000,body:.11,th:190,tail:.4,g:.75},sg:{hp:600,lp:1300,body:.38,th:80,tail:1.1,g:1.5},sniper:{hp:800,lp:1500,body:.45,th:70,tail:1.7,g:1.6}}[kind]||{hp:900,lp:1900,body:.24,th:110,tail:.85,g:1.05};
  let s=nz(t,.1,rand(.9,1.1)),f=F('highpass',P.hp),g=G();s.connect(f);f.connect(g);g.connect(o);env(g,t,.0008,1.1*P.g,.045);
  s=nz(t,.4);f=F('lowpass',P.lp,.9);g=G();s.connect(f);f.connect(g);g.connect(o);env(g,t,.002,1.0*P.g,P.body);
  const th=osc('sine',P.th,t,.25);th.frequency.exponentialRampToValueAtTime(42,t+.11);g=G();th.connect(g);g.connect(o);env(g,t,.001,.95*P.g,.17);
  s=nz(t,1.1,.7);f=F('lowpass',650);g=G();s.connect(f);f.connect(g);g.connect(o);env(g,t+.01,.02,.22*P.g,P.tail);
  if(!pos){s=nz(t+.025,.05);f=F('bandpass',3600,3);g=G();s.connect(f);f.connect(g);g.connect(o);env(g,t+.025,.001,.18,.03);}
 },
 casing(delay){if(!A.ctx)return;const t=now()+delay,o=dest(null,.08);partials(o,t,[3150,4720,6380],.05,.09);partials(o,t+rand(.09,.15),[3300,5000],.025,.06);},
 click(t,f,gain=.25,o=null){o=o||dest(null,.05);const s=nz(t,.03),b=F('bandpass',f,5),g=G();s.connect(b);b.connect(g);g.connect(o);env(g,t,.001,gain,.022);},
 slide(t,dur,f=1800,gain=.08){const o=dest(null,.05);const s=nz(t,dur+.05),b=F('bandpass',f,1.5),g=G();s.connect(b);b.connect(g);g.connect(o);env(g,t,dur*.4,gain,dur*.6);},
 reload(kind,dur){if(!A.ctx)return;const t=now(),k=dur;
  if(kind==='rifle'){this.click(t+.18*k,2600,.3);this.slide(t+.24*k,.16,1400);this.click(t+.36*k,900,.35);this.slide(t+.5*k,.12,1700);this.click(t+.6*k,1100,.5);this.click(t+.63*k,2400,.3);this.click(t+.8*k,1900,.45);this.click(t+.83*k,3200,.35);}
  else{this.click(t+.15*k,2900,.3);this.slide(t+.2*k,.1,1500);this.click(t+.55*k,1200,.45);this.slide(t+.75*k,.08,2200,.1);this.click(t+.82*k,2600,.4);}
 },
 dry(){if(!A.ctx)return;this.click(now(),2800,.35);},
 swap(){if(!A.ctx)return;const t=now();this.slide(t,.12,1200,.06);this.click(t+.14,2200,.2);},
 knife(){if(!A.ctx)return;const t=now(),o=dest(null,.05);const s=nz(t,.25),b=F('bandpass',2400,2.2),g=G();b.frequency.setValueAtTime(2600,t);b.frequency.exponentialRampToValueAtTime(700,t+.2);s.connect(b);b.connect(g);g.connect(o);env(g,t,.04,.35,.15);},
 step(sprint,crouch){if(!A.ctx)return;const t=now(),o=dest(null,.03);
  // 靴子踩水泥地：先脚跟闷响 + 粗砂摩擦，约 50ms 后脚尖轻擦；左右脚音高略不同
  const v=(sprint?1.2:1)*(crouch?.35:1);A.foot=!A.foot;const pf=(A.foot?1:.9)*rand(.96,1.04);
  const th=osc('sine',118*pf,t,.12),g1=G();th.frequency.exponentialRampToValueAtTime(52,t+.08);th.connect(g1);g1.connect(o);env(g1,t,.002,.32*v,.07);
  let s=brn(t,.1),lp=F('lowpass',1300*pf,.6),hp=F('highpass',140),g=G();s.connect(hp);hp.connect(lp);lp.connect(g);g.connect(o);env(g,t,.003,.34*v,.055);
  const t2=t+rand(.04,.06);s=brn(t2,.08);lp=F('lowpass',2600*pf,.5);hp=F('highpass',500);g=G();s.connect(hp);hp.connect(lp);lp.connect(g);g.connect(o);env(g,t2,.006,.12*v,.045);
  if(!crouch&&Math.random()<.6){const t3=t+rand(.01,.05);s=nz(t3,.02);const bp=F('bandpass',rand(2800,4200),6);g=G();s.connect(bp);bp.connect(g);g.connect(o);env(g,t3,.001,.05*v,.012);}},
 land(v){if(!A.ctx)return;const t=now(),o=dest(null,.05);const s=nz(t,.2),b=F('lowpass',300),g=G();s.connect(b);b.connect(g);g.connect(o);env(g,t,.002,clamp(v/8,.2,.7),.14);this.step(true,false);},
 metal(pos,head){if(!A.ctx)return;const t=now(),o=dest(pos,.2);partials(o,t,head?[1250,2380,3710,5120]:[430,1160,1890,2970],head?.22:.2,head?.18:.28);
  const s=nz(t,.04),h=F('highpass',2000),g=G();s.connect(h);h.connect(g);g.connect(o);env(g,t,.001,.3,.025);},
 tick(head){if(!A.ctx)return;const t=now(),o=dest(null,0);const s=nz(t,.03),h=F('highpass',head?5000:3500),g=G();s.connect(h);h.connect(g);g.connect(o);env(g,t,.001,head?.45:.3,.018);if(head)partials(o,t,[4200],.08,.06);},
 ricochet(pos,kind){if(!A.ctx)return;const t=now(),o=dest(pos,.3);
  if(kind==='box'){partials(o,t,[175,318,590,940],.12,.45);}
  const s=nz(t,.06),b=F('bandpass',kind==='box'?1600:1100,1.2),g=G();s.connect(b);b.connect(g);g.connect(o);env(g,t,.001,.32,.05);
  if(Math.random()<.28){const w=osc('sine',rand(2600,3400),t+.01,.35),g2=G();w.frequency.exponentialRampToValueAtTime(rand(900,1300),t+.32);w.connect(g2);g2.connect(o);env(g2,t+.01,.01,.05,.3);}},
 whiz(pos){if(!A.ctx)return;const t=now(),o=dest(pos,.05);const s=nz(t,.2),b=F('bandpass',3200,4),g=G();b.frequency.setValueAtTime(4200,t);b.frequency.exponentialRampToValueAtTime(900,t+.16);s.connect(b);b.connect(g);g.connect(o);env(g,t,.02,.5,.12);},
 boom(pos){if(!A.ctx)return;const t=now(),o=dest(pos,.55);
  let s=nz(t,1.8,.6),f=F('lowpass',900),g=G();f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(110,t+1.3);s.connect(f);f.connect(g);g.connect(o);env(g,t,.004,1.3,1.4);
  const b=osc('sine',62,t,.8),g2=G();b.frequency.exponentialRampToValueAtTime(32,t+.6);b.connect(g2);g2.connect(o);env(g2,t,.002,1.1,.6);
  s=nz(t+.05,.6);f=F('highpass',2200);g=G();s.connect(f);f.connect(g);g.connect(o);env(g,t+.05,.01,.18,.45);
  partials(o,t+.12,[310,720,1340],.07,.7);},
 hurt(){if(!A.ctx)return;const t=now(),o=dest(null,.05);const b=osc('sine',95,t,.3),g=G();b.frequency.exponentialRampToValueAtTime(45,t+.2);b.connect(g);g.connect(o);env(g,t,.002,.8,.22);
  const s=nz(t,.12),f=F('lowpass',500),g2=G();s.connect(f);f.connect(g2);g2.connect(o);env(g2,t,.002,.45,.09);},
 bonk(){if(!A.ctx)return;const t=now(),o=dest(null,.25);partials(o,t,[148,377,731,1180],.35,.6);this.hurt();},
 growl(pos){if(!A.ctx)return;const t=now(),o=dest(pos,.15);const s=osc('sawtooth',58,t,.5),f=F('lowpass',500,6),g=G();s.frequency.linearRampToValueAtTime(150,t+.38);f.frequency.linearRampToValueAtTime(1400,t+.38);s.connect(f);f.connect(g);g.connect(o);env(g,t,.05,.22,.38);},
 heavy(pos){if(!A.ctx)return;const t=now(),o=dest(pos,.1);
  const th=osc('sine',74*rand(.95,1.05),t,.2),g1=G();th.frequency.exponentialRampToValueAtTime(36,t+.13);th.connect(g1);g1.connect(o);env(g1,t,.003,.6,.13);
  const s=brn(t,.15),f=F('lowpass',520),g=G();s.connect(f);f.connect(g);g.connect(o);env(g,t,.003,.5,.09);},
 clink(pos){if(!A.ctx)return;const t=now(),o=dest(pos,.15);partials(o,t,[1800*rand(.9,1.1),3100,4700],.06,.08);},
 throwS(){if(!A.ctx)return;const t=now(),o=dest(null,.03);const s=nz(t,.25),b=F('bandpass',900,1.4),g=G();b.frequency.setValueAtTime(500,t);b.frequency.exponentialRampToValueAtTime(1600,t+.2);s.connect(b);b.connect(g);g.connect(o);env(g,t,.06,.22,.14);},
 glass(pos){if(!A.ctx)return;const t=now(),o=dest(pos,.25);partials(o,t,[2600,3900,5300,6800],.12,.18);partials(o,t+.03,[3300,4600],.07,.12);
  const s=nz(t,.25),h=F('highpass',2500),g=G();s.connect(h);h.connect(g);g.connect(o);env(g,t,.002,.4,.16);
  const s2=brn(t+.02,.6),l=F('lowpass',700),g2=G();s2.connect(l);l.connect(g2);g2.connect(o);env(g2,t+.02,.08,.5,.45);},
 fire(pos){if(!A.ctx)return null;const t=now(),o=dest(pos,.2),g=G(0);g.connect(o);
  const r=A.ctx.createBufferSource();r.buffer=A.brown;r.loop=true;const l=F('lowpass',650);r.connect(l);l.connect(g);
  const c=A.ctx.createBufferSource();c.buffer=A.noise;c.loop=true;c.playbackRate.value=.5;const b=F('bandpass',2200,.8),cg=G(.25);c.connect(b);b.connect(cg);cg.connect(g);
  r.start(t,Math.random()*3);c.start(t,Math.random());g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.45,t+.25);
  const iv=setInterval(()=>{if(A.ctx)cg.gain.setTargetAtTime(rand(.05,.45),A.ctx.currentTime,.03);},90);
  return {stop(){clearInterval(iv);const t2=now();g.gain.setTargetAtTime(0,t2,.25);r.stop(t2+1.2);c.stop(t2+1.2);}};},
 bat(pos){if(!A.ctx)return;const t=now(),o=dest(pos,.2);partials(o,t,[980,1850,2900],.3,.12);
  const s=nz(t,.05),h=F('highpass',1800),g=G();s.connect(h);h.connect(g);g.connect(o);env(g,t,.001,.55,.03);
  const th=osc('sine',160,t,.15),g2=G();th.frequency.exponentialRampToValueAtTime(70,t+.1);th.connect(g2);g2.connect(o);env(g2,t,.002,.5,.1);
  const w=osc('sine',2200,t+.05,.7),g3=G();w.frequency.exponentialRampToValueAtTime(700,t+.7);w.connect(g3);g3.connect(o);env(g3,t+.05,.05,.06,.6);},
 pop(pos){if(!A.ctx)return;const t=now(),o=dest(pos,.3);const s=osc('sine',420,t,.2),g=G();s.frequency.exponentialRampToValueAtTime(1200,t+.06);s.connect(g);g.connect(o);env(g,t,.002,.35,.12);
  const n=nz(t,.2),b=F('bandpass',1500,.7),g2=G();n.connect(b);b.connect(g2);g2.connect(o);env(g2,t,.002,.5,.15);partials(o,t+.05,[2100,3150,4200],.05,.3);},
 victory(){if(!A.ctx)return;const t=now(),o=dest(null,.32);[392,523,659,784].forEach((f,i)=>{const a=osc('triangle',f,t+i*.12,.35),g=G();a.connect(g);g.connect(o);env(g,t+i*.12,.01,.13,.28);});
  const t2=t+.55;[523,659,784,1047].forEach(f=>{const a=osc('triangle',f,t2,1.6),g=G();a.connect(g);g.connect(o);env(g,t2,.02,.1,1.4);const b=osc('sine',f*2,t2,1.2),g2=G();b.connect(g2);g2.connect(o);env(g2,t2,.02,.03,1);});},
 defeat(){if(!A.ctx)return;const t=now(),o=dest(null,.3);[392,349,311,262].forEach((f,i)=>{const a=osc('triangle',f,t+i*.24,.7),g=G();a.connect(g);g.connect(o);env(g,t+i*.24,.02,.12,.55);});
  const b=osc('sine',98,t+.72,1.4),g=G();b.connect(g);g.connect(o);env(g,t+.72,.05,.16,1.2);},
 fanfare(){if(!A.ctx)return;const t=now(),o=dest(null,.3);[523,659,784,1047].forEach((f,i)=>{const a=osc('triangle',f,t+i*.11,.4),g=G();a.connect(g);g.connect(o);env(g,t+i*.11,.01,.12,.3);});},
 beep(pos){if(!A.ctx)return;const t=now(),o=dest(pos,.15),a=osc('sine',1900,t,.09),g=G();a.connect(g);g.connect(o);env(g,t,.003,.2,.07);},
 plant(){if(!A.ctx)return;const t=now(),o=dest(null,.2);[660,880,1320,1760].forEach((f,i)=>{const a=osc('square',f,t+i*.07,.1),l=F('lowpass',3000),g=G();a.connect(l);l.connect(g);g.connect(o);env(g,t+i*.07,.005,.06,.08);});},
 purge(){if(!A.ctx)return;const t=now(),o=dest(null,.2);[1320,990,660,440].forEach((f,i)=>{const a=osc('square',f,t+i*.09,.12),l=F('lowpass',2400),g=G();a.connect(l);l.connect(g);g.connect(o);env(g,t+i*.09,.005,.06,.1);});},
 growl(pos){if(!A.ctx)return;const t=now(),o=dest(pos,.25),a=osc('sawtooth',rand(70,95),t,1),l=F('lowpass',520,4),g=G();a.frequency.linearRampToValueAtTime(rand(42,58),t+.85);a.connect(l);l.connect(g);g.connect(o);env(g,t,.08,.22,.75);
  const n=nz(t,.9,.5),nl=F('bandpass',380,2),ng=G();n.connect(nl);nl.connect(ng);ng.connect(o);env(ng,t,.12,.14,.65);},
 infect(pos){if(!A.ctx)return;const t=now(),o=dest(pos,.2);[220,165,110].forEach((f,i)=>{const a=osc('sawtooth',f,t+i*.08,.5),l=F('lowpass',900,3),g=G();a.frequency.exponentialRampToValueAtTime(f*.5,t+i*.08+.45);a.connect(l);l.connect(g);g.connect(o);env(g,t+i*.08,.01,.18,.4);});
  const n=nz(t,.5,1.4),nl=F('highpass',1800),ng=G();n.connect(nl);nl.connect(ng);ng.connect(o);env(ng,t,.005,.2,.3);},
 klaxon(){if(!A.ctx)return;const t=now(),o=dest(new V3(0,9,-22),.6);for(let i=0;i<3;i++){const a=osc('square',440,t+i*.55,.42),b=osc('square',554,t+i*.55,.42),f=F('lowpass',1500),g=G();a.connect(f);b.connect(f);f.connect(g);g.connect(o);env(g,t+i*.55,.03,.07,.35);}},
 horn(){const t=now(),o=dest(new V3(-120,10,-160),.8);for(const fr of [92,138]){const a=osc('sawtooth',fr,t,4.8),f=F('lowpass',320),g=G();a.connect(f);f.connect(g);g.connect(o);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.12,t+.9);g.gain.setValueAtTime(.12,t+3.2);g.gain.exponentialRampToValueAtTime(.0001,t+4.7);}},
 beat(){const t=now(),o=dest(null,0);for(const dt of [0,.21]){const b=osc('sine',58,t+dt,.2),g=G();b.connect(g);g.connect(o);env(g,t+dt,.005,dt?.35:.5,.13);}},
 pickup(){if(!A.ctx)return;const t=now();this.click(t,1500,.35);this.click(t+.08,2600,.3);this.slide(t+.03,.1,1200,.07);},
 jet(){ // looping thruster, returns handle
  if(!A.ctx)return null;const ctx=A.ctx,s=ctx.createBufferSource();s.buffer=A.noise;s.loop=true;const b=F('bandpass',520,.6),l=F('lowpass',1700),g=G(0);
  const p=ctx.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=3;p.rolloffFactor=1.1;
  const wh=ctx.createOscillator();wh.type='sawtooth';wh.frequency.value=rand(170,200);const wg=G(.025);wh.connect(wg);wg.connect(l);
  s.connect(b);b.connect(l);l.connect(g);g.connect(p);p.connect(A.master);s.start();wh.start();g.gain.linearRampToValueAtTime(.38,ctx.currentTime+.5);
  return {p,g,stop(){const t=ctx.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.05);s.stop(t+.3);wh.stop(t+.3);},
   set(v){if(p.positionX){p.positionX.value=v.x;p.positionY.value=v.y;p.positionZ.value=v.z;}else p.setPosition(v.x,v.y,v.z);}};
 }
};
const sparkTex=glowTex([[0,'rgba(255,250,220,1)'],[.25,'rgba(255,190,90,.9)'],[1,'rgba(255,120,30,0)']]);
const smokeTex=glowTex([[0,'rgba(200,195,185,.55)'],[.6,'rgba(170,165,155,.22)'],[1,'rgba(150,145,140,0)']]);
const flashTex=(()=>{const [c,x]=mkC(128,128);x.translate(64,64);for(let i=0;i<7;i++){x.rotate(Math.PI*2/7);const g=x.createLinearGradient(0,0,0,-62);g.addColorStop(0,'rgba(255,240,200,1)');g.addColorStop(.4,'rgba(255,170,60,.8)');g.addColorStop(1,'rgba(255,120,20,0)');x.fillStyle=g;x.beginPath();x.moveTo(-7,0);x.lineTo(0,-rand(40,62));x.lineTo(7,0);x.fill();}
 const g=x.createRadialGradient(0,0,0,0,0,30);g.addColorStop(0,'rgba(255,255,240,1)');g.addColorStop(1,'rgba(255,160,50,0)');x.fillStyle=g;x.fillRect(-30,-30,60,60);return new THREE.CanvasTexture(c);})();
const holeTex=glowTex([[0,'rgba(8,8,8,1)'],[.35,'rgba(20,18,16,.9)'],[.55,'rgba(60,55,50,.35)'],[1,'rgba(0,0,0,0)']]);
const sparks=[];
for(let i=0;i<70;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:sparkTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.visible=false;scene.add(s);sparks.push({s,v:new V3(),life:0});}
let PUFFN=28;
const puffs=[];
for(let i=0;i<260;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,depthWrite:false,transparent:true,color:lin(0xbdb5a8)}));s.visible=false;scene.add(s);puffs.push({s,v:new V3(),life:0,max:1,grow:1});}
let si=0,pi=0;
const holes=[];
{const hg=new THREE.PlaneGeometry(.09,.09);for(let i=0;i<90;i++){const m=new THREE.Mesh(hg,new THREE.MeshBasicMaterial({map:holeTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));m.visible=false;scene.add(m);holes.push(m);}}
let hi=0;
/* ---------------- 18+ 血腥模式（默认关闭，设置里开启） ---------------- */
let GORE=false;
try{GORE=localStorage.getItem('hgs-gore')==='1';}catch(e){}
const bloodTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.clearRect(0,0,128,128);
 const blob=(px,py,r,a)=>{const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(120,6,6,'+a+')');g.addColorStop(.7,'rgba(95,4,4,'+a*.85+')');g.addColorStop(1,'rgba(70,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,7);x.fill();};
 blob(64,64,30,1);for(let i=0;i<9;i++){const a=Math.random()*6.28,d=18+Math.random()*26;blob(64+Math.cos(a)*d,64+Math.sin(a)*d,5+Math.random()*13,.95);}
 for(let i=0;i<26;i++){const a=Math.random()*6.28,d=34+Math.random()*28;blob(64+Math.cos(a)*d,64+Math.sin(a)*d,1+Math.random()*3.2,.9);}
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;})();
const BLD=[];
{const g=new THREE.PlaneGeometry(1,1);for(let i=0;i<90;i++){const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:bloodTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.visible=false;m.userData={grow:0,tg:1};scene.add(m);BLD.push(m);}}
let bldI=0;
const BLOOD_DN=new V3(0,-1,0);
const BLC=lin(0x8c0b0b),BLC2=lin(0xc41414);
let bvO=0;
$('gore').checked=GORE;
$('gore').addEventListener('change',()=>{if($('gore').checked&&!confirm('18+ 血腥模式会出现血雾、鲜血飞溅和地面血迹，可能引起不适。\n请确认你已年满 18 岁，并自愿开启。')){$('gore').checked=false;return;}GORE=$('gore').checked;try{localStorage.setItem('hgs-gore',GORE?'1':'0');}catch(e){}if(!GORE)bloodClear();});
const tracers=[];
{const tg=new THREE.BoxGeometry(.018,.018,1);tg.translate(0,0,.5);for(let i=0;i<16;i++){const m=new THREE.Mesh(tg,new THREE.MeshBasicMaterial({color:lin(0xffd27a),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.visible=false;scene.add(m);tracers.push({m,life:0});}}
let ti=0;
const casings=[];
{const cg=new THREE.CylinderGeometry(.006,.006,.03,6);cg.rotateZ(Math.PI/2);const cm=new THREE.MeshStandardMaterial({color:lin(0xc9a243),metalness:1,roughness:.3});for(let i=0;i<24;i++){const m=new THREE.Mesh(cg,cm);m.visible=false;scene.add(m);casings.push({m,v:new V3(),life:0,spin:new V3()});}}
let ki=0;
/* ---------------- viewmodel ---------------- */
const vmScene=new THREE.Scene();
vmScene.environment=scene.environment;
const vmCam=new THREE.PerspectiveCamera(56,1,.01,10);
const vmHemi=new THREE.HemisphereLight(lin(0xaec7ee),lin(0x5a4636),.6);
vmScene.add(vmHemi);
const vmSun=new THREE.DirectionalLight(lin(0xffc089),2.4);
vmScene.add(vmSun);
vmScene.add(vmSun.target);
const vmFlashLight=new THREE.PointLight(lin(0xffb066),0,1.5,2);
vmFlashLight.position.set(0,-.05,-.7);
vmScene.add(vmFlashLight);
const M={metal:new THREE.MeshStandardMaterial({color:lin(0x2b2d30),metalness:.75,roughness:.38}),
 poly:new THREE.MeshStandardMaterial({color:lin(0x1d1e20),metalness:.1,roughness:.75}),
 tan:new THREE.MeshStandardMaterial({color:lin(0x7d6c4e),metalness:.05,roughness:.8}),
 glove:new THREE.MeshStandardMaterial({color:lin(0x2e261e),roughness:.85}),
 sleeve:new THREE.MeshStandardMaterial({color:lin(0x4c5139),roughness:.95}),
 blade:new THREE.MeshStandardMaterial({color:lin(0xb9bcc0),metalness:1,roughness:.18}),
 dot:new THREE.MeshBasicMaterial({color:0xff2a1a}),
 glass:new THREE.MeshStandardMaterial({color:lin(0x88aacc),metalness:.2,roughness:.05,transparent:true,opacity:.14,depthWrite:false})};
const vmRoot=new THREE.Group();
vmScene.add(vmRoot);
const rifle=new THREE.Group();
{const g=rifle;
 bx(g,.05,.07,.32,M.metal,0,0,0);bx(g,.034,.012,.32,M.metal,0,.041,-.03);
 bx(g,.056,.062,.26,M.tan,0,.004,-.29);cyl(g,.011,.22,M.metal,0,.008,-.52);cyl(g,.017,.06,M.metal,0,.008,-.65);
 const mag=bx(g,.032,.15,.07,M.tan,0,-.1,-.07,.22,0,0);g.userData.mag=mag;
 bx(g,.03,.095,.042,M.poly,0,-.07,.1,-.32,0,0);bx(g,.042,.065,.21,M.poly,0,-.012,.27);bx(g,.03,.03,.12,M.metal,0,.02,.14);
 // red dot sight, dot sits on the sight line y=.075
 bx(g,.05,.012,.065,M.metal,0,.052,-.05);bx(g,.006,.04,.012,M.metal,-.023,.075,-.07);bx(g,.006,.04,.012,M.metal,.023,.075,-.07);bx(g,.052,.007,.012,M.metal,0,.097,-.07);
 const lens=new THREE.Mesh(new THREE.PlaneGeometry(.042,.036),M.glass);lens.position.set(0,.075,-.072);g.add(lens);
 const dot=new THREE.Mesh(new THREE.SphereGeometry(.0016,8,6),M.dot);dot.position.set(0,.075,-.074);g.add(dot);
 arms(g,[.01,-.06,.1],[-.005,-.03,-.3]);
 g.userData={...g.userData,muzzle:muzzleSprite(g,-.69,.008),hip:new V3(.15,-.165,-.36),ads:new V3(0,-.075,-.24)};}
const pistol=new THREE.Group();
{const g=pistol;
 const slide=bx(g,.03,.034,.19,M.metal,0,.03,-.02);g.userData.slide=slide;bx(g,.028,.026,.16,M.poly,0,.002,-.01);
 bx(g,.03,.11,.048,M.poly,0,-.055,.06,-.22,0,0);bx(g,.006,.012,.008,M.metal,0,.053,-.105);bx(g,.02,.012,.008,M.metal,0,.053,.068);
 const mag=bx(g,.022,.02,.04,M.metal,0,-.115,.078,-.22,0,0);g.userData.mag=mag;
 arms(g,[0,-.06,.07],[-.012,-.07,.075]);
 g.userData={...g.userData,muzzle:muzzleSprite(g,-.13,.03),hip:new V3(.13,-.15,-.34),ads:new V3(0,-.058,-.27)};}
const KB={g:null,blue:null,star:[]};
const KP={blade:[],edge:[],fuller:[],handle:[],grip:[],metal:[]};
const KM0={blade:M.blade,edge:new THREE.MeshStandardMaterial({color:lin(0xdfe3e8),metalness:1,roughness:.12}),fuller:new THREE.MeshStandardMaterial({color:lin(0x4a4e54),metalness:.8,roughness:.35}),handle:M.poly,grip:new THREE.MeshStandardMaterial({color:lin(0x17181a),roughness:.95}),metal:M.metal};
const knife=new THREE.Group();
{const g=knife;const K=(k,m)=>{KP[k].push(m);return m;};
 K('handle',bx(g,.026,.03,.118,KM0.handle,0,0,.03));
 for(let i=0;i<7;i++)K('grip',bx(g,.029,.033,.006,KM0.grip,0,0,-.02+i*.0145));
 K('handle',bx(g,.022,.012,.02,KM0.handle,0,-.021,-.03));
 K('metal',bx(g,.03,.036,.014,KM0.metal,0,0,.095));K('metal',bx(g,.01,.012,.018,KM0.metal,0,-.016,.106));
 K('metal',bx(g,.058,.014,.014,KM0.metal,0,.002,-.034));K('metal',bx(g,.011,.036,.02,KM0.metal,0,.003,-.046));
 K('blade',bx(g,.0055,.032,.15,KM0.blade,0,.006,-.125));K('blade',bx(g,.0055,.021,.03,KM0.blade,0,.0105,-.205,-.5,0,0));
 K('edge',bx(g,.0063,.006,.15,KM0.edge,0,-.0075,-.125));K('edge',bx(g,.0063,.005,.028,KM0.edge,0,-.001,-.203,-.5,0,0));
 K('fuller',bx(g,.0059,.007,.095,KM0.fuller,0,.009,-.12));
 for(let i=0;i<6;i++)K('blade',bx(g,.0057,.005,.007,KM0.blade,0,.0205,-.075-i*.013));
 const kb=new THREE.Group();kb.visible=false;g.add(kb);KB.g=kb;
 {const mG=new THREE.MeshStandardMaterial({color:lin(0x8d9298),metalness:.9,roughness:.35}),mD=new THREE.MeshStandardMaterial({color:lin(0x24272c),metalness:.85,roughness:.4}),
  mB=new THREE.MeshStandardMaterial({color:lin(0x2a6bff),emissive:lin(0x2a6bff),emissiveIntensity:1.1,metalness:.3,roughness:.25}),
  mL=new THREE.MeshStandardMaterial({color:lin(0xe4eaf2),metalness:1,roughness:.1}),mE=new THREE.MeshStandardMaterial({color:lin(0xffffff),metalness:1,roughness:.08});KB.blue=mB;
  // 握把：银灰机身 + 蓝色嵌线 + 暗色环
  bx(kb,.024,.03,.13,mG,0,0,.045);bx(kb,.0262,.0045,.105,mB,0,.0165,.05);bx(kb,.0262,.0045,.105,mB,0,-.0165,.05);
  for(let i=0;i<4;i++)bx(kb,.028,.034,.006,mD,0,0,.0+i*.038);
  bx(kb,.021,.034,.02,mD,0,0,.118);
  const pom=new THREE.Mesh(new THREE.ConeGeometry(.0135,.055,6),mG);pom.rotation.x=Math.PI/2;pom.position.set(0,0,.15);kb.add(pom);
  // 护手：八角圆环 + 蓝色四角星 + 上下羽翼
  for(const sx of [-1,1]){const rg=new THREE.Mesh(new THREE.CylinderGeometry(.027,.027,.007,8),mD);rg.rotation.z=Math.PI/2;rg.position.set(sx*.0085,0,-.032);kb.add(rg);
   const ring2=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.0085,8),mG);ring2.rotation.z=Math.PI/2;ring2.position.set(sx*.0088,0,-.032);kb.add(ring2);
   const sh=new THREE.Shape();for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/2,r=i%2?.0065:.0185;sh.lineTo?0:0;if(i===0)sh.moveTo(Math.cos(a)*r,Math.sin(a)*r);else sh.lineTo(Math.cos(a)*r,Math.sin(a)*r);}sh.closePath();
   const st=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.004,bevelEnabled:false}),mB);st.rotation.y=Math.PI/2;st.position.set(sx*.0125,0,-.032);kb.add(st);KB.star.push(st);}
  for(const sy of [-1,1]){bx(kb,.01,.026,.05,mG,0,sy*.03,-.052,sy*.45,0,0);bx(kb,.01,.02,.04,mD,0,sy*.034,-.03,-sy*.4,0,0);bx(kb,.008,.018,.03,mG,0,sy*.036,-.082,sy*.7,0,0);}
  bx(kb,.014,.05,.03,mD,0,0,-.012);
  // 刀身：双刃柳叶形，渐宽后收尖，中脊 + 蓝色刀根渐变
  const prof=[[-.06,.03,-.09],[-.115,.04,-.15],[-.17,.034,-.2],[-.215,.02,-.24],[-.243,.01,-.255]];
  let z0=-.052;for(const [zc,h,zEnd] of prof){const len=Math.abs(zEnd-z0),zm=(zEnd+z0)/2;bx(kb,.0045,h,len,mL,0,0,zm);z0=zEnd;}
  bx(kb,.0048,.0035,.2,mE,0,0,-.152);bx(kb,.0049,.024,.04,mB,0,0,-.075);
  bx(kb,.0046,.004,.19,mE,0,.0205,-.15);bx(kb,.0046,.004,.19,mE,0,-.0205,-.15);}
 arms(g,[0,-.004,.03],null);g.rotation.set(.2,.25,-.35);
 g.userData={hip:new V3(.13,-.15,-.3),ads:new V3(.13,-.15,-.3)};}
const bat=new THREE.Group();
{const g=bat;
 const wood=new THREE.MeshStandardMaterial({color:lin(0xc99a5c),roughness:.55}),tape=new THREE.MeshStandardMaterial({color:lin(0x1d1d20),roughness:.9});
 const st=new THREE.Group();st.rotation.set(.55,0,.55);g.add(st);
 const C=(r1,r2,l,m,y)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,l,14),m);o.position.y=y;st.add(o);return o;};
 C(.026,.026,.02,tape,-.02);C(.017,.017,.26,tape,.11);C(.019,.03,.14,wood,.31);C(.03,.042,.4,wood,.58);
 const cap=new THREE.Mesh(new THREE.SphereGeometry(.042,14,8,0,Math.PI*2,0,Math.PI/2),wood);cap.position.y=.78;st.add(cap);
 arms(g,[0,-.01,.01],[-.015,.05,-.03]);
 g.userData={hip:new V3(.2,-.24,-.42),ads:new V3(.2,-.24,-.42)};}
const shovel=new THREE.Group();
{const g=shovel;
 const wood=new THREE.MeshStandardMaterial({color:lin(0x9c7a4a),roughness:.6}),steel=new THREE.MeshStandardMaterial({color:lin(0x8d939a),metalness:.6,roughness:.4});
 const st=new THREE.Group();st.rotation.set(.55,0,.55);g.add(st);
 const h=new THREE.Mesh(new THREE.CylinderGeometry(.017,.017,.72,10),wood);h.position.y=.3;st.add(h);
 const gr=new THREE.Mesh(boxGeo,wood);gr.scale.set(.09,.035,.035);gr.position.y=-.06;st.add(gr);
 const bl=new THREE.Mesh(boxGeo,steel);bl.scale.set(.2,.26,.012);bl.position.y=.76;st.add(bl);
 arms(g,[0,-.01,.01],[-.015,.05,-.03]);g.userData={hip:new V3(.2,-.24,-.42),ads:new V3(.2,-.24,-.42)};}
[rifle,pistol,knife,bat,shovel].forEach(g=>{g.visible=false;vmRoot.add(g);g.traverse(o=>{if(o.isMesh)o.frustumCulled=false;});});
/* ---------------- 匕首皮肤 / 武器检视 ---------------- */
const dmTex=(()=>{try{const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='#8c9097';x.fillRect(0,0,256,64);
 for(let i=0;i<46;i++){x.strokeStyle=i%2?'rgba(30,32,38,.55)':'rgba(220,224,230,.35)';x.lineWidth=1+Math.random()*2.2;x.beginPath();const y0=Math.random()*64;x.moveTo(0,y0);for(let k=1;k<=8;k++)x.lineTo(k*32,y0+Math.sin(k*1.3+i)*7+Math.sin(k*.5+i*2)*4);x.stroke();}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}catch(e){return null;}})();
const KSKIN=[
 {n:'原厂',c:'#b9bcc0'},
 {n:'夜幕',c:'#6a4cff',b:[0x16161c,1,.3],e:[0x6a4cff,1,.2,0x6a4cff,.9],f:[0x050508],h:[0x1b1b22],g:[0x0e0e12],m:[0x2a2438]},
 {n:'赤炎',c:'#ff4a1c',b:[0x7a1208,.8,.35,0xff3b10,.5],e:[0xffa14a,1,.2,0xff7a20,.8],f:[0x2a0804],h:[0x141414],g:[0x3a0d08],m:[0x8a2a14],pulse:1},
 {n:'极光',c:'#3fe0d0',b:[0x9fe8e0,.9,.2,0x20d0c0,.35],e:[0xe8fffb,1,.12,0x7fffe8,.4],f:[0x1a7f8a],h:[0xf2f6f8],g:[0xcdd8dc],m:[0x4db6c4]},
 {n:'黄金',c:'#e2b13c',b:[0xe2b13c,1,.2],e:[0xfff0a8,1,.14],f:[0x8a6418],h:[0x1a1a1a],g:[0x2a2a2a],m:[0xc8962c]},
 {n:'钢花',c:'#8c9097',b:[0xffffff,.9,.3,0,0,1],e:[0xe8eaee,1,.15],f:[0x2a2c30],h:[0x5a3a22],g:[0x40291a],m:[0x9a9ea4]},
 {n:'星翼',c:'#2a6bff',model:'B',b:[0xe4eaf2],e:[0xffffff],f:[0x24272c],h:[0x8d9298],g:[0x24272c],m:[0x8d9298]},
 {n:'霓虹',c:'#ff4bd8',b:[0x0b0b12,.9,.3,0xff2bd6,.8],e:[0xffffff,1,.2,0xff2bd6,1],f:[0x050508],h:[0x101018],g:[0x1c1c28],m:[0x303040],neon:1}];
const KS={i:0,mats:{},glint:0};
try{const v=+localStorage.getItem('hgs-knife');if(v>=0&&v<KSKIN.length)KS.i=v;}catch(e){}
const E3=x=>x*x*(3-2*x),PI_=Math.PI,
 INSP={
 rifle:{d:3.9,f:[[0,0,0,0,0,0,0],[.5,-.06,.04,.04,.1,.35,-.1],[1.3,-.08,.05,.05,.25,1.05,-.3],[2.1,-.08,.04,.04,.15,-.2,.15],[2.9,-.07,.05,.05,-.35,.1,0],[3.4,-.02,.01,.01,0,0,0],[3.9,0,0,0,0,0,0]]},
 pistol:{d:3.5,f:[[0,0,0,0,0,0,0],[.5,-.06,.05,.05,.2,.5,-.2],[1.3,-.07,.06,.06,.3,1.1,-.35],[2.1,-.07,.05,.05,.1,-.5,.3],[2.6,-.03,.03,.02,.4,0,0],[3.1,-.01,.01,0,.1,0,0],[3.5,0,0,0,0,0,0]]},
 knife:{d:2.8,f:[[0,0,0,0,0,0,0],[.5,-.05,.04,.04,.1,.7,-.9],[1.4,-.06,.05,.05,.2,.7,-.9+PI_],[2.2,-.04,.03,.03,.1,.2,-.3+PI_],[2.8,0,0,0,0,0,PI_]]},
 knifeS:{d:5.4,f:[[0,0,0,0,0,0,0],[.4,-.04,.07,-.03,-.5,.25,-.2],[.75,-.03,.18,-.02,-.5-PI_/2,.25,-.2],[1.1,-.03,.28,-.02,-.5-PI_,.25,-.2],[1.45,-.03,.16,-.02,-.5-PI_*1.5,.25,-.2],[1.75,-.04,.02,-.01,-.5-PI_*2,.25,-.2],[1.95,-.04,-.01,0,-.5-PI_*2,.25,-.2],
  [2.5,-.05,.05,.03,-.3-PI_*2,.7,-.2+PI_],[3.05,-.05,.05,.03,-.5-PI_*2,.25,-.2+PI_*2],[3.7,-.09,.06,.06,-.2-PI_*2,1.15,-.5+PI_*2],[4.4,-.08,.05,.05,-.35-PI_*2,-.5,.1+PI_*2],[5.4,0,0,0,-PI_*2,0,PI_*2]]},
 bat:{d:3.2,f:[[0,0,0,0,0,0,0],[.5,-.08,.1,0,-.3,.5,-.3],[1.6,-.1,.13,-.02,-.25,.5+PI_*2,-.3],[2.4,-.05,.05,0,-.1,PI_*2,-.1],[3.2,0,0,0,0,PI_*2,0]]},
 shovel:{d:3.2,f:[[0,0,0,0,0,0,0],[.5,-.08,.1,0,-.3,.5,-.3],[1.6,-.1,.13,-.02,-.25,.5+PI_*2,-.3],[2.4,-.05,.05,0,-.1,PI_*2,-.1],[3.2,0,0,0,0,PI_*2,0]]}};
/* 近战动作关键帧：[时刻, 位移x,y,z, 刀尖/棍头朝向x,y,z, 绕自身滚转, 画面内旋转]；朝向写 null 表示回到握持姿势 */
const RH=[0,0,0,0,null,null,null,0,0],SWING={
 knifeA:[[0,0,0,0,null],[.17,.05,.08,.04,.5,.75,-.45,-.5],[.31,-.1,.03,-.15,-.2,.15,-1,-1.1],[.46,-.25,-.01,-.06,-.92,-.25,-.3,-1.35],[.68,-.19,-.01,0,-.75,-.3,-.6,-.8],[1,0,0,0,null]],
 knifeB:[[0,0,0,0,null],[.17,-.22,.05,0,-.85,.4,-.35,.9],[.31,-.11,.04,-.16,-.1,.1,-1,1.1],[.46,.07,.0,-.08,.88,.02,-.47,1.25],[.68,.06,.0,0,.5,.1,-.86,.7],[1,0,0,0,null]],
 bat:[[0,0,0,0,null],[.19,.07,.02,.02,.55,.83,.1,-.5],[.27,.02,.04,-.14,.3,.86,-.42,-.2],[.34,-.11,.02,-.22,-.3,.72,-.62,0],[.45,-.26,.02,-.15,-.9,.3,-.32,.3],[.62,-.27,.05,-.02,-.8,.52,-.3,.5],[1,0,0,0,null]],
 shovel:[[0,0,0,0,null],[.2,-.06,.08,.02,-.1,.9,.42,0],[.33,-.13,.03,-.14,-.15,.55,-.82,0],[.45,-.14,-.03,-.16,-.25,.1,-.96,0],[.66,-.13,-.02,-.13,-.25,.2,-.95,0],[1,0,0,0,null]]},
 SWINSP={
 knife:{d:4.4,f:[[0,0,0,0,null],[.5,-.11,.07,-.02,-.9,.3,-.3,0],[1.25,-.12,.085,-.02,-.92,.4,-.15,.25],[1.65,-.12,.085,-.02,-.92,.4,-.15,3.14],[2.45,-.11,.08,-.02,-.85,.5,-.2,3.4],[2.85,-.07,.01,0,null,null,null,0,0],
  [3.15,-.07,.17,0,null,null,null,0,3.1],[3.45,-.07,.19,0,null,null,null,0,9.4],[3.75,-.04,0,0,null,null,null,0,12.566],[3.95,0,-.04,0,null,null,null,0,12.566],[4.4,0,0,0,null,null,null,0,12.566]]},
 bat:{d:4.6,f:[[0,0,0,0,null],[.55,-.1,.07,0,-.97,.2,-.15,0],[1.3,-.11,.09,0,-.95,.3,-.1,1.6],[1.85,-.11,.09,0,-.95,.3,-.1,3.14],[2.25,-.07,.08,0,-.35,.88,-.3,3.14],
  [2.45,-.13,-.02,0,-.82,.45,-.35,3.14],[2.68,-.08,.06,0,-.45,.84,-.3,3.14],[2.9,-.13,-.02,0,-.82,.45,-.35,3.14],[3.2,-.06,.07,0,null,null,null,0,0],[3.85,-.06,.08,-.04,null,null,null,0,6.283],[4.6,0,0,0,null,null,null,0,6.283]]}};
knifeSkin(KS.i);
/* ---------------- weapons ---------------- */
const WEAP=[
 {id:'rifle',name:'突击步枪',model:rifle,mag:30,res:180,rpm:780,auto:true,dmg:30,head:2.1,spreadHip:.028,spreadAds:.0025,kick:.011,kickYaw:.0045,reload:2.3,fov:52,bob:1},
 {id:'pistol',name:'手枪',model:pistol,mag:12,res:72,rpm:420,auto:false,dmg:40,head:2,spreadHip:.02,spreadAds:.004,kick:.02,kickYaw:.006,reload:1.55,fov:62,bob:.7},
 {id:'knife',name:'战术匕首',model:knife,melee:true,dmg:120,range:2.4,rate:.55,fov:75,bob:.6},
 {id:'bat',name:'棒球棍',model:bat,melee:true,dmg:160,range:3.2,rate:.6,fov:75,bob:.7},
 {id:'shovel',name:'工兵铲',model:shovel,melee:true,dmg:80,range:2.8,rate:.7,fov:75,bob:.7}];
const WS=WEAP.map(w=>({ammo:w.mag||0,res:w.res||0}));
/* ---------------- player ---------------- */
let EYE=1.62;
const P={pos:new V3(-17.5,0,-17.5),vel:new V3(),kb:new V3(),yaw:-Math.PI*.75,pitch:0,ground:true,hp:100,hurtT:-99,eye:EYE,crouch:false,
 cur:0,next:-1,swapT:0,reloadT:0,reloading:false,lastFire:-9,bloom:0,trigger:false,triggerUsed:false,ads:false,adsK:0,
 stepAcc:0,bobPh:0,recoilP:0,recoilY:0,kickVM:0,shake:0,meleeT:-9,meleeDur:.45,quickMelee:false,dead:false,nades:{frag:2,molo:1},throwT:-9,hasBat:false};
const IN={f:0,b:0,l:0,r:0,sprint:false,jump:false,joy:new THREE.Vector2(),fire:false,ads:false,crouch:false};
let sens=1;
/* ---------------- enemies ---------------- */
const KIND={
 grunt:{name:'步枪机兵',hp:100,speed:2.7,pref:12,acc:.5,dmg:[7,11],burst:3,gap:.13,cd:[1.3,2.3],score:100,body:0xd97757,trim:0x5a6140,glow:0xffa630},
 flyer:{name:'喷射机兵',hp:85,speed:4.2,acc:.42,dmg:[6,9],burst:4,gap:.11,cd:[1.4,2.5],score:150,body:0xd97757,trim:0x2f5f86,glow:0x41d6ff},
 rammer:{name:'？？？',hp:170,speed:5.1,score:200,body:0xb8543a,trim:0x2a1a18,glow:0xff2a2a},
 bare:{name:'原始小人',hp:1,speed:0,score:300,body:0xd97757,trim:0xd97757,glow:0xffffff}};
const VISOR={};
['grunt','flyer','rammer'].forEach(k=>VISOR[k]=visorTex(k));
const flameMat=new THREE.MeshBasicMaterial({color:lin(0xff8a2a),transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false});
const flameCore=new THREE.MeshBasicMaterial({color:lin(0xbfe4ff),transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false});
const labelTex=(()=>{const [c,x]=mkC(256,64);x.font='42px "Black Ops One",Impact,sans-serif';x.textAlign='center';x.fillStyle='#ff3a2a';x.shadowColor='#000';x.shadowBlur=6;x.fillText('???',128,48);return new THREE.CanvasTexture(c);})();
const OUTLINE_MAT=new THREE.MeshBasicMaterial({color:lin(0xff2a1e),side:THREE.BackSide});
/* ---------------- VRM 角色（CC0 模型：千駄ヶ谷篠） ----------------
   原来的方块骨架保留当“驱动器”（动画、变色、闪红都照旧写在它上面），每帧抄到 VRM 骨骼上。 */
const VRMH=1.5;
 // 骨架换算基准；实际身高看下面的设置
var PUSH=null,PUSH_SEL=false,ADV=null,ADV_SEL=false;
const VRM_GLOW={value:.22};
const VSET={size:1.7,fov:72,eye:1.55,on:1,v3:1};
try{const o=JSON.parse(localStorage.getItem('vrmset')||'{}');for(const k in VSET)if(isFinite(o[k]))VSET[k]=+o[k];if(o&&!o.v3){VSET.on=1;VSET.v3=1;}}catch(e){}
/* live 是本局实际用的值：开关在开局/换回合时才生效，避免打到一半人物和手臂对不上 */
const vrmModes=()=>Game.mode==='surv'||(!Game.dev&&Game.mode==='demo'&&(D.rule==='tdm'||D.rule==='bomb'||D.rule==='bk'||D.rule==='bf'||D.rule==='zm'));
const vrmOn=()=>!!VSET.live&&vrmModes();
 // 人机混编
const vrmMe=()=>!!PUSH||!!(SKINS[skinI]&&SKINS[skinI].o.vrm)&&(Game.mode==='surv'||vrmModes());
document.addEventListener('change',e=>{if(!e.target.dataset||!e.target.dataset.von)return;VSET.on=e.target.checked?1:0;
 document.querySelectorAll('[data-von]').forEach(i=>{i.checked=!!VSET.on;});try{localStorage.setItem('vrmset',JSON.stringify({size:VSET.size,fov:VSET.fov,eye:VSET.eye,on:VSET.on,v3:1}));}catch(e){}});
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.vs;if(!k)return;VSET[k]=+e.target.value;
 document.querySelectorAll('[data-vs="'+k+'"]').forEach(i=>{i.value=VSET[k];});document.querySelectorAll('[data-vv="'+k+'"]').forEach(i=>{i.textContent=VSET[k];});
 try{localStorage.setItem('vrmset',JSON.stringify(VSET));}catch(e){}});
vrmUI();
let VRMC=null;
const VRM_DEAD=[];
/* 突破战兵种服装（按绑定姿势的坐标画在衣服上）：1 医疗兵 白上衣+绿十字  2 工程兵 橙色反光背心  3 狙击手 按地图换迷彩 */
const VRM_KIT='if(uCls>.5){float ax=abs(vObj.x),y=vObj.y;bool arm=ax>.215&&ax<.31&&y>1.2;'+
 'if(uCls<1.5){if(y>1.0){diffuseColor.rgb=vec3(.62,.64,.66)+L*.22;vec2 q=vObj.z>0.?vec2(ax,abs(y-1.19)):vec2(abs(vObj.x-.065),abs(y-1.23)*1.9);'+
   'float k=vObj.z>0.?1.:.5;if((q.x<.024*k&&q.y<.075*k)||(q.x<.075*k&&q.y<.024*k))diffuseColor.rgb=vec3(.03,.5,.16);}if(arm||(ax<.19&&y>.99&&y<1.07))diffuseColor.rgb=vec3(.03,.5,.16);}'+
 'else if(uCls<2.5){if(ax<.15&&y>1.0&&y<1.31){diffuseColor.rgb=vec3(.9,.3,.02)*(.75+L*.4);if(abs(y-1.075)<.014||abs(y-1.15)<.014)diffuseColor.rgb=vec3(.75,.78,.7);}if(arm)diffuseColor.rgb=vec3(.9,.3,.02);}'+
 'else if(uCls>3.5){diffuseColor.rgb=vec3(.76,.79,.8)+L*.18;vec2 q=vec2(abs(vObj.x-.06),abs(y-1.23));if(vObj.z<0.&&((q.x<.012&&q.y<.036)||(q.x<.036&&q.y<.012)))diffuseColor.rgb=vec3(.02,.4,.2);if(abs(y-1.04)<.014||(arm&&abs(ax-.3)<.012))diffuseColor.rgb=vec3(.02,.4,.2);}'+
 'else{vec3 p=vObj*17.;float n=sin(p.x*1.7+sin(p.y*1.3)*2.)+sin(p.y*2.1+sin(p.z*1.9)*2.)+sin(p.z*1.5+sin(p.x*2.3)*2.);'+
   'vec3 c0=vec3(.075,.1,.045),c1=vec3(.035,.05,.025),c2=vec3(.16,.13,.07);if(uMap>1.5){c0=vec3(.4,.29,.14);c1=vec3(.2,.13,.06);c2=vec3(.55,.45,.26);}else if(uMap>.5){c0=vec3(.66,.68,.7);c1=vec3(.3,.34,.4);c2=vec3(.85,.87,.9);}'+
   'diffuseColor.rgb=(n>.7?c2:n<-.6?c1:c0)*(.7+L*.5);if(arm)diffuseColor.rgb=uTint;}}';
const vrmCls=c=>D.rule==='bk'?({medic:1,engineer:2,sniper:3}[c]||0):0,vrmSnow=()=>MAPS[curMap]&&MAPS[curMap].sandy?2:SNOWF?1:0;
/* 生化感染（病毒侵蚀）：皮肤灰绿、黑色血管从手爬到脸，头发褪色，衣服完整但沾污。不发光，没有红眼和结晶。uZm=扩散进度 */
const ZM_NOISE='float zmN(vec3 p){return sin(p.x+sin(p.y*1.3)*2.)+sin(p.y*.9+sin(p.z*1.7)*2.)+sin(p.z*1.1+sin(p.x*1.5)*2.);}\n';
const ZM_FRAG='if(uZm>.001){vec3 c=diffuseColor.rgb;float L=dot(c,vec3(.3,.6,.1));'+
 'float d=length(vec2(abs(vObj.x)-.62,vObj.y-1.2)),k=smoothstep(d-.1,d+.02,uZm*1.55);'+
 'bool skin=vPart<2.5&&!(vPart>.5&&vPart<1.5)&&c.r>.2&&c.r>c.g*1.12&&c.g>=c.b*.85;'+
 'if(skin){vec3 z=L*vec3(.6,.8,.55)+vec3(.015,.03,.012);'+
   'float v=1.-smoothstep(.04,.2,abs(zmN(vObj*vec3(46.,38.,46.))));float face=step(1.27,vObj.y)*step(abs(vObj.x),.16);v*=1.-face*smoothstep(1.36,1.47,vObj.y)*.8;'+
   'z=mix(z,vec3(.012,.022,.02),v*.88);c=mix(c,z,k);}'+
 'else if(vPart<.5){c=mix(c,L*vec3(.95,1.,.86)+vec3(.035,.04,.03),.62*k);}'+
 'else if(vPart<2.5){float s=smoothstep(.75,1.5,zmN(vObj*vec3(13.,11.,13.)+4.));c=mix(c*(1.-.22*k),vec3(.035,.045,.02),s*.8*k);}'+
 'if(uMom>.5&&skin)c=mix(c,L*vec3(.62,.46,.78)+vec3(.018,.008,.028),.6*k);'+
 'if(abs(uArm)>.5&&(abs(uArm)>1.5||vObj.x*uArm>0.)){float a=smoothstep(.36,.48,abs(vObj.x)+.035*zmN(vObj*31.))*k;float n=abs(zmN(vObj*vec3(70.,55.,70.)));c=mix(c,mix(vec3(.022,.014,.018),vec3(.075,.052,.052),smoothstep(.2,1.4,n)),a*.93);}'+
 'diffuseColor.rgb=c*(1.-.3*uMom*k);}';
let VRM_OUT=null;
/* 布娃娃：关节点做 Verlet 模拟，再反推骨骼朝向；碰地面和墙，几秒后沉下去消失 */
/* 记录最后一下是怎么挨的：打中哪里（高度比例和落点）、用什么打的 */
let VRM_SHOT=null;
/* 尸体之间的碰撞：每具身体用一组胶囊体表示 */
const VRM_BODIES=[];
const VRM_CAPS=[['hips','chest',.12],['chest','head',.085],['rightUpperLeg','rightLowerLeg',.07],['leftUpperLeg','leftLowerLeg',.07],['rightLowerLeg','rightFoot',.055],['leftLowerLeg','leftFoot',.055],
 ['rightUpperArm','rightLowerArm',.045],['leftUpperArm','leftLowerArm',.045],['rightLowerArm','rightHand',.04],['leftLowerArm','leftHand',.04]];
/* ---------------- VRM 第一人称手臂 ----------------
   方块手只当定位点隐藏起来；换弹、检视、开镜、冲刺都还是枪在动，VRM 手臂每帧反解去够握把。 */
let VFP=null;
/* 小臂截面：[离手腕的距离, 拇指—小指方向半径, 掌背方向半径]（模型尺寸） */
const VARM_N=28,VARM_M=18,VARM_R=[[0,.0206,.0146],[.011,.022,.0158],[.03,.0214,.0162],[.07,.026,.022],[.14,.035,.031],[.21,.041,.038],[.27,.040,.039],[.36,.045,.044],[.6,.052,.051]];
const vrmBasis=(F,N)=>{const f=F.clone().normalize(),n=N.clone().addScaledVector(f,-N.dot(f)).normalize(),s=f.clone().cross(n);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f,n,s));};
/* 一只手：C=握住物体的中心，F=手腕→指根，N=掌心朝向，D=小臂（肘→手腕）大致走向，全部是视图空间。
   off=[沿 F, 沿 N] 手腕到握持中心的距离；curl=[食指, 其余三指, 拇指]。手腕弯折限制在 VARM_BEND 以内。 */
const VARM_BEND=.42;
let VFP_on=false,VFP_SU=null;
const VFP_SG=[1,-1];
/* ---------------- 第一人称看见自己的下半身 ----------------
   另放一个只露脖子以下的自己：脖子以上去掉（手臂由第一人称手臂负责），整体往身后挪一点，镜头不会钻进身体里。 */
let VFB=null,VFB_G=null;
/* ---------------- 导入自己的 VRM（原网格、原贴图） ----------------
   把任意 VRM 转成和内置模型一样的数据：世界坐标的 T 字站姿、同名骨骼、朝向 -Z、胯高 .94。 */
let VRM_PENDING=null,VRM_CUR=null,VRM_VER=0;
const VRM_BASE_NAMES=['hips','spine','chest','upperChest','neck','head','leftShoulder','leftUpperArm','leftLowerArm','leftHand','leftUpperLeg','leftLowerLeg','leftFoot','rightShoulder','rightUpperArm','rightLowerArm','rightHand','rightUpperLeg','rightLowerLeg','rightFoot'];
setTimeout(vrmModelUI,0);
/* ===== 像素表情 + 形象装饰（牛仔帽 / 墨镜 / 科学家服） ===== */
var DECO={hat:0,glass:0,coat:0,face:'auto'},FCT={};
try{Object.assign(DECO,JSON.parse(localStorage.getItem('hgs-deco')||'{}'));}catch(e){}
var FC=(function(){const flip=a=>a.map(s=>s.split('').reverse().join(''));
 const dot=['....','.##.','.##.','.##.'],smile=['#..#','.##.'],flat=['....','.##.'];
 const E=(n,l,r,m)=>({n,l,r:r||flip(l),m});
 return {happy:E('开心',['....','.##.','#..#','....'],0,smile),
  angry:E('生气',['#...','.##.','.##.','.##.'],0,flat),
  sad:E('难过',['....','####','.#..','.b..'],0,['.##.','#..#']),
  wow:E('惊讶',['.##.','#..#','#..#','.##.'],0,['.##.','.##.']),
  wink:E('眨眼',dot,['....','....','####','....'],smile),
  love:E('爱心',['r..r','rrrr','rrrr','.rr.'],0,smile),
  star:E('星星眼',['.ww.','wwww','.ww.','w..w'],0,['####','.##.']),
  hurt:E('忍痛',['##..','..##','..##','##..'],0,['#.#.','.#.#']),
  dizzy:E('晕了',['#..#','.##.','.##.','#..#'],0,['....','.##.']),
  meh:E('无语',['....','####','.##.','....'],0,['....','####'])};})();
(function(){const pg=document.querySelector('.arm-pg[data-p="char"]');if(!pg)return;
 const st=document.createElement('style');st.textContent='.dc-b{padding:6px 10px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.4);color:#fff;border-radius:3px;font-size:12px;cursor:pointer}.dc-b.on{background:#e0792f;border-color:#ffb266}.dc-box{pointer-events:auto;max-width:100%;min-width:0}.dc-row{display:flex;gap:6px;overflow-x:auto;margin-top:6px;align-items:center;scrollbar-width:none}.dc-row>*{flex:none}.dc-row span{font-size:11px;color:#9fb0c0;width:28px}';document.head.appendChild(st);
 const box=document.createElement('div');box.className='dc-box';
 const row=(title,list)=>{const c=document.createElement('div');c.className='dc-row';box.appendChild(c);const t=document.createElement('span');t.textContent=title;c.appendChild(t);
  for(const [k,v,n] of list){const b=document.createElement('button');b.type='button';b.className='dc-b';b.dataset.k=k;b.dataset.v=v;b.textContent=n;b.addEventListener('click',()=>{if(k==='face')DECO.face=v;else DECO[k]=DECO[k]?0:1;decoSave();});c.appendChild(b);}};
 row('装饰',[['hat','','牛仔帽'],['glass','','墨镜'],['coat','','科学家服']]);
 row('表情',[['face','auto','自动']].concat(Object.keys(FC).map(k=>['face',k,FC[k].n])));
 pg.appendChild(box);decoUiSync();})();
const CAT_SRC=["data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAUEBAQEAwUEBAQGBQUGCA0ICAcHCBALDAkNExAUExIQEhIUFx0ZFBYcFhISGiMaHB4fISEhFBkkJyQgJh0gISD/2wBDAQUGBggHCA8ICA8gFRIVICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICD/wAARCAFAAUADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD3iRBLGyN/EMV5t4u8H3V5G81qWZhzgV6Zjik27srsLZryXKR6+iPlPUI9Z0SYrPazsAeq1mv4wtE4uBcxsOCNua+qNQ8P2t+m2e0BHuK4jV/hjo04Y/ZwCfUVm+foaKUTwC48X2L5aOWfI7bay5vFsuf9GSRm7FuBXqOqfC7ToS5jG1hz06VxGqeE5LHLgCSMdwKm03uWpRNfwFq+o6jdTtdP8qYCj0r1eF90i+9eXeBrQwtOcYU4Ir0m0k/0hRXuYNWSuebiGmdXavtQZHStSKdWIKnBrnVlcNweKv20jEbhwa+ihseLPc6eGVmXAPPWrahx8zNgYzWPZSsR8zcVo+YH4zWtjJk5uRnilE7dc1GiKT0pGGD0p8qEWFuGqYSMQDms45HNPSaTpu4qXBBc1opXBHParSTOR1rHSR8D5qnSWTIya462GjUOilWcGa4OetNabacbulVldivWjYWOS36V8/iMNUpvQ9SnVjPcnNx/tkfSo2uG/hdvzoCIB70fIP4c1wXl1OlRW6DzpT/G1ODuf42/OozIOmMCgSAVN/MqxOGPdifqaQvjqagMyjrULTjPAqeZDsWvMP8AC1JvfPWqXnnPWk81mPBo5wsW2lYDk0zzj2JqAAk5JzUgHtRzsB25ifvt+dODN/fb86THFN3Y7U+ZjHb2H8RP40eY3qfzoxkZpdueM0czEAmYDqT9TSea1O8lm4xkU5bb1NUuZhoRGR+zYpu+Xs9XFhQdT+lSBIRg45quVk8yKQEpAOetSxJJ5q/N3q18ueFFKg+cc1STRN0UBEgxxTwFA4puaBkmkU2RTSAZUcmqE0IkU5rUMIbtk0027dO1OxNzitR0tZCxK9fauF1nQkYONgye+K9murNTET1NcnqlrEAQRmkNHlelaVFZxvt+Uk4xWzCgiYOp5xiotYVLcl4+vWotJuxdhVdgDXpYWa2MKyujWjmZm9K07dmUg560kdpBGnUE+1SoYl4XAr6Gm9Dx57mtbyhYuuDU8creYCDWG8pVflPepILlshWPFbpmTR06XBA5qTzWkYAL+tY0Ls0gwfetmK4jVQAuWxzzVCJRCxokLQLlV3mnfaCFyeBVOa4LOMGldiYrXc7D5UI5qWCSfeC549Kaijbuc08EL900yTTjmPQjP41ZSZTweDWOs0/QdKuwiR1BbFYTpqW5pGbWxfLZ6Go2Y5NIowKeAD1FeNiMApawPTo4p7SIiciinlO4P4UYrw6lCdPdHoxqRlqiIiozGexqztJ6c0qxN6d6w5GzTmKwhJ6ipBEo7VZERHJ4pwRByatU2HOitsP8IpwRz2qyXRRw1MNwD8qoSRT5O5HMMETH2qUQqBzzTd0zf7NLg/xTZ/Cr5UFyTy4wORijcij5aj/dg92/GmmRegFPQnUl3nqOKbv9artIx6cUwknqaQF0yLgc03zVqng9qcFJouOxM856CkjkcyjnGTTBE5NPjjIlUk9xRdjsiUKg7UhKDpWY15J2NV3upXGM4pcy6ByM12uYkOM1XkvOcLzWfHudjuaptnvTuO1hs0jyHOcVh6hbPKSVb8MVulece+K838baZrEetQ+INF1iWznhj8sQn5oJRycOnfnvTEYHimzuliYqOlecW+tTabfqkwIG7Gc+9dtP401Rk+z6/oG1iP8AX2j71Pvt6iuM1uO0vd9xZSbwO2MEfXPNOm3F3FJKR6dYXjXMCSI+Qy5rTRmH+Nef+ENQle3SJzkqAK9DgywAA5xX0+Fq88bM8ivTUXoSxtz+FWI4S8gIHWljhXqavW8BOCOAK9GJySLECeWMkcnikNxsmPNS+WxyBiozZKxyXUH3qyCX7axHHP1qSIee2W471X+zpGuTNGB9ajN9aWp/eXSD8aWwWNg4VNvpTF5bA61kNr+nkkLcpn61JHrVof8AVzDdj1pXQWOgiQqOasiZVxzXNDVVAyz/AK1XbW4y+S2PxpNBY7JLlOAfzqfcGGQa4eLXLdm2s2QB61q2evWzAITx061DgUdCzNjinREbvn6YqCKeGRA6uCDUoZSflrmq0VNWsa06jgyz5sCjpk+lNMzt/q4vzqMGn5r56th3Teh6tOqpIXMn8RA/GjCH7zE0gHNO28ZrkVzfcAi9RQTjtRQRTCw3mjBqZYywGBzWHqvirQNHv4dNu9Qja/mOEtYf3kv4qOR+NBSNcCjy1705GDKGA689CP50YyaTGN2xCmnyx0Gak2Y560oUHrUiZCCueFxTwCeo4qTao6daQmgQo4FAx5i/7wpM5FNGfMT/AHhQtwMYW5J5p6xKDgilMjH7qnPvUW9iSM0NW0aNL3JiVUdMUm7NREqOrc0nnIO+aV0irEuM1marZieBhtBBHIPerDTcn5qjZyykdRRclo8u1WyeCQqbUTwk4KHqPp71zd34eiuw1zpD+dgZa3fiRf8AGvVdTtFYsSM55rlbnTIN3miTynHRhwRVok86sr2LTr9luIpISp5ypGCPau8sPEqmHMW2UH2xVS+MdxH5WpR2N/EBtDs3lyAe571hnQdIl3G11Ka0J4CiQSLn+ddNPETp7Gc6aludifEqR5eWPaPY1BJ49SA7YYGz61wMvhTxFJLt0+8gulPIw+0n8Kms/B2vW9wr6nNHbA9QXya61j6i3Zg8NFnTXXj69YsQ/lDtWNP43vpMb7iQDoMDrUt3otjZQGeaZLluy+9V7mSKAxQRWpUuFIDpwOOua0WOk+pm8PErSeItTmUsIrxk6ll4qhL4jRTtuhdH3J71sXNrJev/AKPeSIuMGNZdqk/Q1ymr6fJbs0ZsrjcrDL7gc1X1yT6h7BIs/wDCW6YjncLwAHkhQf61saf8QfC9uV82e6HHJ8s8Vwv/AAjkt15tw0U4hiIDEipo9H0pIypt8g9yTmqWKsR7JM9RX4o+Co4Qourhy3/TA5rY0vx78PLpDLdawtqy9Y542Vs/SvH7HStKjl/dxfOoLBm+YioZtItL7dcTIM5POOtaLGC+ro9wk+IPw05C6zEf+At/hSQeNvBV1Li11mIYPBZsD9RXhA8P2J+4pB9M0+Hw9OJWaAFgvOMVqsaS8KfR1p4p0+adYoNRjlXPBR8109vqZZg0M3me2a+adHt7RQ/2uQwyDjLJwK6rTJb6COVomeVIj8vlkgU/r0epP1U+g4dUgJCTuEc9jV5LiNgCpBHrmvnZtS1Y3MdyLuSFj/Cz5/Q1pP4u8Worf6a21MYJjHNZTxVKS1RcaEk9Ge/qR1xSyzQQLvlmWNcdWOK8DtfHut+Ypu9Rfy84IViKkv8AxgtxJ5Fsk91K38IUs1eJWlC94no04yejPXdS8X6DpsZaS8858Z2RLnP49K43Uviv5YePTdLAYj5ZLiQ/yX/4quFhsdW1K5HnWj2SH+KcYI/4D1rptM8NWNtKHZDd3Gc+ZJ2+g7Vz81zVoxbvV/HfimQQvqs1paydUtj5KkexHJz7k13PgjwHp2jMt41upuD8xduWJPPJrZ0rRlDieRRntXUxIEACiqM2x4XApwpaTGaAEPFGT2Gabt5pc4FIAIPUn8KYTilOTzSYqguITSxnMqj3FAX2p6IA6kDvQTcwVv3aJssox/s1T84yPiM5JPJq2LU9cge1RyQ7XB6Yr6HGYSLhzRWp5WGxDUveGNbysMFs0Lac/vORVlZUXGSSfapf3knMdu7574xXzkqbTse2qiauVlt0Bwo5qUwnbyOKtR2lywG+NYvqeakGnKeXmc+wNNQJckc7fRKY2GOlcnfxfK2ELH2r0O6tbSNCMsT7muM8QarpWnRkGVGkH8OcmrtYm9zgtQS5BYLBHtx/FzxVTSbQG4EuyZcHkJESp9s1HquuXmoyiO2mW1Rj1HWtTTLS5e3IuL+dww4KvjFSNGzf+Io7K2S3tbO289V+VHUgsf8AgP8AOsC+1j7Xp+64inimLbHtm+ZGPqG61Z/sWzhZ5xC9zMR1kcmo4YdOidm1JoirHJUjpSGY0csaX0NvKhVVyBE2Wz9CP60jaFJcXnnR3UyBh8qP8wH+FWb7x98NtC2x3sjtM2f9Wp+U/UVlp8XvhV56+bc3EZLcs0DvWsY3IdjvNA8GWd04a/QSuoAAHQmqviy0/sO6ij+wW8Y6JKUyG9vrUmifFX4WBA9r4ttbfPaYNF/6EK7W6ttF8caI8NhrFpfxyLuRoJVfHuMfWrkmloJW6nE+Hbhr2Oa3kjh8uYDeFThsVyvjvw3FY239oacSVkfa8YUfu+P/AK1ejab4Xl8O2jw4ZmbLbm61z+t3UsGV+zmXPJDDis031BpdDyKOGZLU3i5wn3van3T3hsfPSMGHOAwrusRPFI0ltBbLICu5m5OfbtWXp8S2XmWkvl5STIWQZDLgkY/StOYVrHNaDYXGp6tBEX2hjz7CvoTSvC2jaXpPm/Z0eVkJZmGckCuC0qG0F0lwLdEJ5yB616MPtt7pQtbSIhiuFY9MEVjObWxaVzzwz2s2oH/iXxywk4KBe9alz4ZneD7ZC8lmrDKxKep7Vs6N4EOnXRv9RudzA7goOADW7qF3p4tBC90hYev86FKQ3Gx5BNYTQXQeaRnlJ/i9Kl+3yicRxvIVjG0fKNrfga3tQfS45pHfV7Ysw+UGVRt9vyp+n2+gXFr/AKPqkDsTkDcDzQ9QSIbDUdOUotzFCsp7BME1rXM6eUJIAq/3cLggVl3OkLETPJfRnjIUIf55xVEf235ZeweBl7CYZBrF7lLQ6nRbWS7mM0hLcd67awsPLIbFeVaV4x1LR72O313TokgzzJbrn8etekaZ480C9mSMP5WemRj8xWsYkykdfBGFGcVZU1BDLFNCskLh42GQR0NTrTasTcdRRSVAwIzSBBnpTgKcMDrxTSAbsz7Umw5oaeNAST0qIXTSH91ET71ooMzbJcYoQ/PUey6kHJEYPtzTo7UB1LyFyCKfIxXOZQ5IHmc+mKtJFcKOike4qcEYJeNQvfA5piSK+djMQOORivsnroz59aEkTvGcswH0FWPtZA+9Wc7SbyPLb61Xe4kTp06EVhPDQkawrTjszV+3qzhN+Pc08yHk7vlAJJ9q4rXftXk/bdOYmdOsW7AYVxl38RtRg0a4s7a3KXpbbndu2nvXjYqhGlqj0cPUlU3L3in4mBZ5dO0SJ2cFladxgHntXm8l5NPM89zchpG5O8c59q6HQ/7LvVc61EolkJJdOua073Q9LWD/AENkkT+Fj1Arx3UTPUUDgHvmTJ+Vse1IniW7tlxbsifjmtm701GSRV6qMHjNclcaYwkbaf0pXuDVju/D+oarq0e5b2FcnBLJk/Sup1TwCNV8O3U91defMIiV8lMEcZxXkWm3ElvOsYk8sDvnHNeg6R43vtJVFkmE8fTg9PrUslnzy+ixNb6hLa2ivcQuRNHIfnTrzjvXBznzG3yhNquV2IMdO5GP6V9V614c8P8AizW59csbubQtXmGJmCCSCYnuwBBH+8Otef6n8AtQvZjNp2tadJcO2ZFhkJQt9GwR+tejS5UtTnle551ZeLtLtvCz6Anw/wBBvLqXI/tKdJmuRnjgiQLkZ4wMe1YGl6pr/h3U49S0i8utNvIT8ksTFSvt9PY16xB+zV8Rp51VDbeVnJdZOQPbP+NdHc/AnXPD2iS/aYrV2jUkNLNl8+wAwPzrduBCTZ6p8BvjJL8QhJ4a8WQQ/wBrW0e/zlwBOnrt7Hp045rvfGmj2MMgjgh5c9c9OK+U/hr4Xm8KfEex1a/uQkYZvMk3Y4POMDmvqTVvFumXkQlgKMnY9c1x1JwTNYwkeW61pDWjK+TtdiBntVGzgMtw0DEurADpk11Gr6zFdIFVVIXpx1qhYNGk6zFQMDIrB1Ymvs5HX+FPCy310ouQOOcMMV1XjDXtB+GvhqbU9SbPlJlYkGS3tVHwv4hsYIZG3gMvXJ6V89fHkT+NfGUcdvqpght4sIpyUck89O9EZwb1E4yRw3jj48+NvGOoyppVw+kaYpOyKEjdtzwS3bt0rm9A1XRNU1GR/iR4w8QLZpHujXTEEsjtnlTvZQvHNdZD8LNQv/C8aWWlX9vcYzLdQxNLHKB6gcjtXnd94I8U2F20EuiXZwThljOGHqK9GEabRyzcrkVzLo8utzW+kvqM1m8u23N6wWUpnjdtyM11dvomoaGxuLO8ktASBlvnUH6UvhTwRrV7cwT6jaSKEdBFDDB5svBH8KdPqa9dj8B3+v3EcXiu+t/DWg28nmGORle5uxnjKj7ufc1FVQS0LhzdTtPDltqs/hizuL+MXQaMEtGMZ4q0txp8LN5lvcIR1VhwK2G8UeD9G0qGxsnm8i3jEUYK9QOn6YritV8WPfybNMtCVbp1NeRO9ztirrUXXr/TpQgiKnIHykc9KwoQY3VoZVXngZ5FMk0vULiQS3ecn5gqUp0u6Bz5bKPpWsZtEyguh6n4K8cRWskelapIQGICy5yo9M+9etIQwDKQVIyCO9fKw0/UZEyIXKKeuK9L8E+K9Q00RafrjSCz6JI55Uex9K1UrmUo2PXmdEHLUwSlz8kbMPWrEEdpJEtxblZo3GQ+dwx7Gp+FHHatVBbmdymI53GcBB79aUWnOXlz9DVktk9KTrVcqIcmyEW8KnLDNSeYFG1elBUnimmPPtV2FqIZM0qEl6PKanxxkSDPekBznmyyg+Vzn8KegkXnMin/AHxiqsF0qkl2zmrfnWvlNK7hEVSzM3AAAz1r6xtLc8IS5lWO3LvKsajqzHpXl+vfEnwxplxKkN9PqMysVKW6YUfV2Pr6VxXjz4vXepzXGl+GtOhNipMcl1O24v8A7qjoPevM4riOWQG60+Ns9WRmUj9a8zEY3k0idtHCuWsj1TVviRf6zY/YrHTJbBHO0zrNlmH/AHyKpaJbwLzOS3PLN1J96w9OWOSCP7NO+EwBEwyR+NdfaSQCJFnhYY7k18/XrzqfEexRpxgtCVhHbTrPb8rnkVeu4xdos8R2t7dCaoXdnp9wd4WSN/4WVzx+FZ7RXtoSbK6jfP8ACW2/pXFY6uZFqIolw4kdo3PVWHDVk61boknnqm3jt3qSS7uZF23Nkdw/jUjB+lULm7zEyMJOD0NWhPUyyEuNyFNpHO6pbdZItyvJ5qtxtJ21Xe4AOMH8qmg1BEZUeEsOmS3NWtTOSL9tK6lI4fMgxxuDgn9a2LG+mVyrz+fIBw3l8jnuRWfZ2cF/MkyXE0IzyGGQPbgV11re6VpqmAX6SXAHzLFCzMfQdK1TZla7N/R/Et/DbFrlXAArK8R+J/7Tie2ggnkdh1C8Z+tV3mS9QNEL+CR+72ZZf0OauaRaSXV0LIzSSyKcNi0MY/8AHjXJOU27I3hGK1Z5PdaNfW9wL+880DJwg7U6LXR5ojeUnHRTXvuufDy/vPD0stlia8jjJSJ8APjtn1r418Qa9eaR4lu7O9sbjTrqF9skMybWU/SkqVR7m6qQR7HFqRkXPT8aZ/askM4ZJG+meK8s0zxb9qTakvz/AN0nmtw6pMI97xRgYyWZsfjQ6LH7WJ3b67GyOSGViDkg1hvpc143222zcBTuKOOD7VxEfiDzNZWK3vbeWPcAYk6nJ7epr6i8LeDm/wCEei1AwOqSoG2SLgj8KzlTlHUpTg9yt4I8a2+maYtrHHeRMBh4pFBA+h64p3iH4hXs6mOxs4ogcgPNEG/Q1Q8Q6WbS2d7PT3uJhyAjbfxrOgbfAlve2MrKwCkFc7a0hUmtDnnCO6MG78QeJLnKPq8wiPWK3RYlP4Lio7XSDfhZrgB5iflZ2JYD8a2bnwi9rI99Yxy+UQDsY/0qGC7voyomhCxrwoKYA/GulSbWphaw+DwrGG8yW4Lkc7SMir/2VLaItlQAOwpRqzBRm3ZvoRUT3c87YiCQq3UMM1nLc2RNbMr/ALxl3cccnpUlxJGsiKSTkdM9KbBCsa+bJMvA6VG0zXMm0IioD96pKNizuowmxAXYDoTwKzNYvb27JtDtIPACjAFSC8t7SHZHl37nPGarW93E0vzLvfHUDkVDb6Dsjo/CvjG/8LhbPVEkudPbAG3loT6j2r1/TdSstXs0vLC4S4hPBZf4T6EV4HKJJkw4BHoa2vA+vp4a1lre4dvsF2dr5PCN2b+n4110qjejOScLbHt2KUClUh1DKQVIyCO9Owa60YDcD0pQBQRRnGKbGOxQo/eJ9aUGmqwEq+xqQPL4tSmiQlnBUDJJHSvK/iJ8QL3XtNk0LTWa200fLPIvytcnPT/d/nXSePvE5tSugaMo33I2yMv8I7ivLbpN6GJ2CyZwM9Mdq9bH4nlXLE4sNQv7zMzT9HBgURjAx9ag1DTLu33NagM3XaR1rVsJriwdo5ovOhPdT0rdRrJ2R5ZVaAjPlSxsW9eD0rwOdyep6drHn+nXWppMM2sisrfwg111vqGozxMrC4GefuE4/OqWoSXd7LJ9jhdrdc9GKbfxHFc3MLuCXMd3OHB/56scfjnmhq5VzvVl1mKPcgMq9hjmom1O/UZuIpIx3+TOK5fT9Z1+2bcmqTKuc4kIK/qa6/T/ABNPOgF/e2rsTjlAP5Gk4IdxbfVMLhltJc8kSRYP51fiubSXBk0mwPoVlx/7N1qV1hvo90F3YD1zHn+tQrp0aHdK9o5z96KKjkHzkd5Jpypk6JA3Pedv6Gsf7RBLLtt/DcbnPGHc5/WuiN3awfLEq7wOojAqvNf3U42C4kTP8KHb/KmoEuRb0P7bbMhfQ7azy3BeQq35Mc16hpd7fRxebDc6bAAOSUDMa8jh0yIW4v8AUp3EJY+WrN88v09B71q2fn3UayfNb2BPyRRf8tPX6/jVpGTZ7Db6xcXB+bUbQt6rEBVz7V5Xzvqlsue5AWvIJNXltx9js9qyY+eTqUA9KybvW7lyTbQxykcK8rFse4raCh1Jbl0PbpfFmm2reXJqsTSdNqAt/IYrz/xxp/hLxoG/trRYbwhdqXDL5cij2dTmvNnv/Fkkh2TKVLcbFFKZ/F2xkaQsCOrAcfnXSnBGb5zy/wAV/Dm68OXjz+GrqO8tHzthuABKnsG6H68U7wh8P9a8WvAuq6lHpenswLpvDTOvfCH+Zro9b0DW9U/cXuuSW8bffjSMDcPTIq9o2haxpiRfZGS5ii+4fL+b65qGoN3BOSPWPBnw5+FvhWaK6tLA3WpRtzLqEnIP8vyr3Szv/tFmGCQNDgKBFKHX6V8tSav4rjQb7USJ02uu6tfTfEN9FGhFt9mfjeInKjPfihqA+aT6numo6Rpsl200vhxLvzRhmE23j2Ga5e68OeD2iAn8L6tAqtndbyyEA/g1czD4ruWt/LlvZo2P3QXO3P1B/Wj/AISDVtwittSuorgjKAyBlf25rnlCPY05ma2tTaFpOm7tNtbq2jfjNzG0jfXlq89urm3uG8z+1LV2PRDG8Z/qK1ppptYl8vUtQmhlY7Sr8x59OCMCrkPgqIkGRlZSMq0a7gf1rFwd9C0zklgkkY+UtrJ7rOAfyJp/2OUYMkFwoP8AEknFdmPCkEA+SZIwTzut938zUiWCWLAefCR/0ziMX8jUOHctSOSGmRGPKXsqZP3ZVJ5pzafKq4a6kZQOiRkf1rrppbMxENdQxv6SMOaxpp7eEnM8Lf7rj/GpcEVzPoZ1ppylvMWKUn0k6H8K1lW6WPaFCj+6g2jH0rMk1ewVeNxOcHbIP8ai/tWyftKP+BiocUO7NV0uMF2k2+wFZ8i7s7mBz70yPULcN8sj/ic0faLV3LMskjH3wKS02Ge4+Ateh1TQoLGaVfttuoQgnlwOhrrmIXrXz1oVze22ow3NnEIdhyfp3r3myu476ziuISGR1ByDXbTqXVmcs42Zayp6GkppUYyBSAgGtb3IFdiBxUSsTIPrTpGGMDtTFHzKfcUFHx49zBJezXTTebKxJ3diOwqhcR/awBJC/HQitPbHA5igtZhv/vjp9Kr3SXEQZbhja25A2yORlzWFSfPJs1hGysjNCPFdxxhJkjPy9etdZbwpDGsiG6VQOVU4Vvr7Vj6ONOBYi6SSUchmfJHPatu4tHiInF0s6kbi/Ur9azKMnUrS6vdrSOCv3lEZwMe47mueubZYcRFljdjyXGa7P+z5Z4xJDNCqucsCmD06isi4jkiV/wDRZZYlOGfC8j2pgcWzNv2oQxzgbec08i9hIcQuSP8AZzWlJqGmQuR5c1sMnJlUYPvUkd1pkqeZFqFuQenz4qXMpIitNc1aHCRwjrk7oa2rfxHrJXZJZw7ScZ8vFZwtxOu5XWRc9UIIqI2aliBgkdhQphY6mB3vTunvLKzHT97Iowfwyf0rRtLG1hY3Z1G21QRn/U25Yhj6ElRxXANBMmSEwBWlpt1qMlq9vHcvbwpy8gHIA9K0UkQ4s7U6ZPf6gbvUsiGMZIU4GMcKo9P6Vcu7mWC1LhSWfEYWNeFA6KPoCM1wT+KtS+2JHARFYwDAQ8u3HVqW18T3c0KG4RixlICsMenNPniTyNnXyqkFsbaM4aT5pCDnjsPpVTYAoA6CuKv/ABdqrBvJ8mIg4BZckdeP0rJi8VeJZeUuYpCD08oYqHVimWqMj06G4aM4LEAehq5FqgGVBBPvzXk8nirxHI+GmjTsVSIAVKnijXUjKpHaEn+JkOaPrCK9iz1kajH3iQ/UVai1uKNdojTPsK8RXxJ4jM/DQ9egFSzeI/EnnctEOO4pfWUL2DPaJNfdlKrGv5Vny3nnNukPNeRN4i8QlwTOR24HFX4tW16WElrrHH9wVLxCKVE9LMvmEKGyPQ1qWVybaP7PcDz7RyMqT8yHPBQ9jXkEEviORd8WobDnoR2rWifxWIwWvi4IzwmaPbh7JHsQ1fQLSZItSZnkKB4rjZ8zIe+c9QRzVh/HenaVIttLBvUrmKSOQFJB7GvLrSz1vWNJlsbmYPLCTLA6j2w6/lg/hWjo3h26mi+y3Syy2hXcEUZw/r7CqVZh7JHWal8SdLniZdPvhb3OfljuY8o3tkdPrWNL4i17VpEjNvPZHGQkZUow9QTxj0rSsfC+k2Y23kgQ5zlk5+ldLZLZwxiC1iQxDoQu2s5VWP2Zwx0SW/USXbjcef3mD/KpI/DlnAdrpG7EZwpxXo5tImQE5weeMUqaVp8i73ttzeoHP8qydVlqJxVv4fgKDy7BWBGdzZP9as/8I9b7fmtUTHon/wBeupawt0bFvCwA4PFMazyMFGrN1GXyo5uPR7UY+QD8KtR6fbRNlUXNaRtYoyWPGOuTTBcWSnly3+6M0lO4chSmmEKkINqjrWt4a8XjT5/szMWic44PSqd1JBJFhLeVs9PlrDktCsoZopIu43LW8JWdzCcD3mzu47+ESxPlSM/SrQibrmvL/C/iYaUfKu2LxcDHpXpljqdlqdv59nKHXuB2r0IyT2OSSsSiILz3p8aYmU+9Lmnw/wCsH1H8xV2JufIcsc0yF54o5SDlXjlUZ/D1qvNBNeESXsJktk+5DLj5T68VLPcob1EVIzk8eZ2+lOW5WWcRBkMnqCTiuM6yuE0+VXt9RtBBFjlkj469zjj61MiiA7dPvJWTHMatuQj3zzVmBJGlJa+kfAyYy+M/gaiuzZ3EbqfPt2HGIXAY1LYibyDLakxW6+Zx8vmqPyU8U5oNQlhHmeGC8fQsjJk/98mskwvEM+VJsYZHngSbh7YPFaVlqqxxLHLp7iFQAGjIwPwJqeYpIiudM3WhSTSEggI5Drk1z/8AwjekwhleIK7nIw3BH0ruTJYzJ50d+IeMFWkxn8AahjgsbzKwz2gcHOc5Jqb3LSPO5vCqJN5llJ5DE5zCxBp40zxJDGXjuoroDtNHyfxzmvSHtZ0DN9mjbH8SODx9KqTQ3E8WIdsbE8buCKBnEW014rE6ppjRIi5Z4m3D+XFXV1XTbqF7eBhFED91cjn8epqfVE1W0TEjBgDyV71z0ty+/eqHnggjOaAsW/sdogle3KtK/OcAE1QRbzzWE1qw25K7mAB/Wqssr+ZvjWSMdwoxUFzfxoFPmLkHLGU4wKlstIzrlLuSVjPGkBySMHdkURs8WNkxJHtipZ9T02Ztp1GDJHQgn+lRqbcqDHcI2R95GrBxZumRGRXlJZ8uOtBvIxIIvNUMeAKJSiqX5YjnI5LVTZUmukmjDLj7ylMUrCL6PNHcMsi4CruHPWpP7RhLbZok3ds809d0rqY9wXGCduaSbw3JcyieKdgDz900WGyaOWInfHalvZDx+Va1nqVxHg/YFIzgb2ArLt/Dtx5ihdzkde1b9totymFbTxKAOd0mM1XKRzI07HVtwO+yg4OcbxXS6b4jslkjW606GOLOHkEgOB64rO0zTriOM7NDAyMZWXNVdS0q5TdKthKpHOeuPxq9hPU9W0+78PO63WnTwybT1A5qHUfEltZzmK308Bc48yPqD64ryTTtevNNuoMh45EOFUDhvY139l4p0fU1lXUSEnHI2OFYZ9qOYlxsakWq2uqcXOqiF88RzxhGb861o4bdwssTTyx9RswQfy7VwU/izR7dZFS5vBgFdyoXP47qx4/EWk3TfNcXhOepBX+RqWylG57JDDJ5ita2Dsx4zJlR/OtuNrlYgt3YxRkdGRt2fxrxew1CwEqutxKwz0csf611tlqg2BrfX7e1yfuyw7gPzFIGrHdv5RHKFapXEcbZ+ZVHTOaylvbyWMKdZ029U9kUofzFSxWiO+42kTORkn7SxH6k0+Ui5J9ks/8AlpKX9qVVt4jtt4FY+oXmiTyLQBjaxuf7sfP4UR31/L/qNOW2Qnq5GcUKIcxIolIztCfWmyR7lKtznvTknhjY/argb/T0NP8AtVm3SYflVpEtmJc2CmUFZCD1rS0TVpdI1CNg7GEnDqDjIouJrPBJkHHtWDdXduzFUbJNdVN8phNcx7ZBqMFzGr2qySqw4wKsxreO6naIhkE7uuK8T0nX9S0p82twdv8AdPSvQtE+IENxJFDqKeW+fvDpXT7RMw5Gj5VhvZnjWJIJHlYY3ZyK6jQtKukHnSRYduhHJGauafp8RZXjhcIBjdGuRWwsPlAiNrhjn+JQK5mblN9NuApRpFdjyGkTOKbdQN9lxKtmZOivHGVb9a0RKNuyRS2PfBpSbUqVaElj/fAepA55LWVVYu6qCO5zVaLTYp3byb+IyAn9y5xn2FdK1tbMQSLYDHTygDToraIybcwqPVVArJ7lo5V7aCFSskZiYcccY/Gq72MIjFxF5kp6k55Fb2ooBKE/dlc9c81TkijciONgu7g5QgmkMpQazdWwCpMGUdEk6Vfj1+CVgl7bxwE/xIazLnTWCysJh8gO0O3Jri9RtrszCaWJhKPunpkVRR6mYrS9XfbTeaMYIJqp/Y8CowEC7jznFcz4b1y4tbfZc8YHQDJroG8SRzZEVncOf7+35aTAz7zTZI42UgIv93HauW1DRrJwd0IZiOw5zXXy3/2oqhQM390nvVyHS5Z0DeWqZ55qbFpnkU2mWdsxBsPYkiqsgWGMiGCMDPAxXr99oJki+ba59K5a70W3gIEgABYAgfWnYaZxthofibW2C2elhIieJWYKPr711tn8I9bnRWn1mMSHgrEjED8TXsnhrSrRLCHYgAAGOK7O2soQn3QfwpcpstTwW0+E2uWKl7bVY3YDO2WI4b9aZMZ/D5WHxNY/Z4idq3cR3Qk9gc8joe1fRsUUYG3YMCuW8c+FbfxF4fubIRjdKvWp5bFuJ5lbQxXKLJZyRhcZzn8q2IdAuLmIN9rRSRnHQ03RPC1zp6xQruIRQvJ9K7C3sXEoE25APTpSvYwlGzOXTw1qVuPMguC7Zz8prUtrfUpIDHdxBhjGCOSK7mytIAnznIxWgsenqwiYAMR3ouSeCeL9IntbZp7e3ZCGUKGXgZOKqeGvA0VreLd3UPnSuQWlfnH/ANavYfGuhrNochhYEZQ/+PCszSrQKI45I14A4PNJ6G9OKkbGmeHtKeyJZoiCM+xNcp4n8Gadqa+XaRQR3EbZDIu0mu8t1s1iZRAinpkCoWSAMcLkUjoUFsjxdPDSrcNHJelZEJyBnsa3LOwt41EA1BAR13HJre1WCG11d5/s6vv/ALw45qjHPBG+5baEkf7NCZzTWpoW2mRxR70naU4zxgUktzPACWl2qO5qNdT3H5kwPQHisjVZPtb7RIY+MYWtDnaLUvimG2YEzeaf7oGaQ+OPNGyPT5JCP72AM1zQ0O5lkwknU9TxWxZ6FLbqC26Q98UyS6dc1a8KiHTrVFPXcSx/OtFLu4ihBuIFzjkR8022/cJgxBT9MGpjdwYw5qkBiXl6rSZCSY96qfa1/uH8a6F/7MmPzuR/uioG07Sn5818e4q7kmdDdN/CO2etXobpWYBhzThp+np92U+lKlvao+RITj1pX1uJmWsq2oFukwt5AOjipRfQpgXeoB2x/ADXMW+pNcMJWnEjHncwzWxDfzBcC4GT/diFau/UzReN7pzdJ52PsuadHLasdoinOe/lmoY9QlZdsr3AAPUEKP0FTLPayYBuZGJ7eZUjQ5rQTsdkjxE9DjBqudOfzAXkeQrxz3rQRbQFSLeTPd2kNXmeJotse9jj+FGOPrUMpFe1hVYiDBD0zlOH/Oq7Q3Msn7lpnXPJlbK/gKsrHHnLlg394cGrlvqVtChSQqCDjkdazZaRky6HdyYk/wBHdG4ZfK2n6A1mXvhZZIGUoE5zyTxXawX8M8m1ZDg8j5cCknZPMOYJG9wvBrJ1GmaqFzx3UfBus/PJYy/N/Dg1xeoW3xBtpUtftDgbiFVFBJzX0PJHE8gKtJG2c7HHWqkmjQXlws7xbHU9c4zVKuhOkzyvwz8K9X1IibxR4ivSW5+z20hQY9Ca9Esvg94btx5sH29X7MLx8j9cfpXY2EK20W1eTWvBdBF2+Xn8apVFIqMDzrU/B0um2+9SdQtl+8krfvVHqGHXH0rznWrS3s7O9NtdST7vmh35Oznkf59K+ib0pcW7BlOCMEV8/fETT5tOnCf8sZSSrAcd6LmnIen+DbtJvD9rKTneitn14/8Ar12sEuI84yK8R+HOsRr4fitHf57eQofoeRXsWn3Mc1oMSA8dAadzSKNSOVnOFXB+tWJM+Th17VjiXDHZkEd6mju7kAhgHz3NJu5roUrjfayGSIDBHftUi3C4Xe4Ib1FM1BGntWGMH27Vzthqd3p90YJWM0YPR+eKynoYySb0OviEr5a0nIA/hC5B/CrKrK+Fmu1Qn+Ax4H0zUFtPBdW5nt1ZXB6A5q7aXQmJUy+aV6xP96lF3MpKxzniyO+tvDV1JDKHRcOSDnABqnoTGaCFy2SVBz61v+LJ5f8AhFrp4YjApXYVcZyDxWH4ejWOyUAfdx+PFWa0WdTDbxmMEjmobiAo2QPlq0kn7gFevWoZrlDGVPWqsdKZwPiyQxSxsvXOK50XChA7HG3rXU6/p02rXMUcTBYw2XYntVyDS7Cy04QZ3LgZ3DqfeszmlJXOYs1bUFzAjOh6sOn51o/2cUXaFOQMH581r+fbIgSMJGvZUXArLvfOZsxQM4NZuTWxnoyKO1kiyME/QVchhm4Odv1qhCZFwsomjIHpxWjDK20DzMj/AGutZ88h8sSwIWz8xFK1srKRij98wGOaUGdegxTUpCcYlGSwIJwuartZso3GMgVsFp8Hp+NUpZp8NkKR6VqpSJ5UZckbKeM4pIlJlGakeZ93IH5VGsuJA2OatNicVY87t5vs8IRQQPYVdttRdThAhJ7sOapwajbzou+EqfUmrZ8gjKsoz6ivRkrs40XBe3JbjZz6nirMV5eKD5l1ajnoFrJw/wDA0Z+lMeK4zyoI9qycWVc6WDUY1xveNnHcZPP0qwdYkUDy7941znylGFP1rkA7p94MAPani728EED3qbDPQdO1Waddv7tc91UAn8TRJNKZ/MmuorNeyxx5LfU1w8OoOrDEu0D0NaMep/OPPlMsbfwscipcSk7HYQ3LXKiJLyaaHOGSNen1OKdIWjnEUNy+QPu43AfU/wBKxLPUhJItvDuiiPHC8fnXbW8KrbwrHFCUXr8uS3vWTp3NFUsZKw6gSGe4inHXHlcge3NPaK+8sgxSSSMT8rsFVf610PkkjNsoiA5OV7UksEMduJ3lVHfpnggVHsGV7Qx7YzRBQYCzHjMW7bn6tW/aTyNhbiJI+wzIGNZG2edGeJ0FsDhp3HT6Cnm3MVuZZ3ZQFwCxCk/8BqVBx2KU0dQsVq42q6liOlefeOfBs+s6LdWMUHmMw3ROB/EOcV0FrPPbQq8kisjfcdTn86uvfyMinzQ7t0GavXqVznyt4ebVvCuviPUdOu4opX8uZnhZV9jyK930q5jdI5Y5Dk9QB1z3ruILuZ4XEgjkT+66Bh+tZd7dWSOFlsUhJHBj+TP9KBe0aLFsplGS/b0q1st9uCGZh69M1Qs5LRozJFOWcfwFsmtKCVZVP7plx6960RXPcryJhSc/hXL3CFruRztXd0Hc12M6KVJHFcfrShbqJixAU54qKkdBpm9ojeSgViyMemRW5LeRQuv2uwYxgZ82IAkf4Vx2lX1r5yn7RMST038V2BubRovmlVjjlWyazgrESZzPjnVs6IltaXIZJyDtPLHmsvSLhisSpuxxkbc1LqHgi61zXRc2DS2dgi7iZD1P+yK3LLw39giC4uZXByXOAD/WtkhRm1sbUBjMShs9OQBVW/g09IWkEUmRzy2BUpW4jgO2A5xwSwrntQvpFVhcyyAAjheec1k5pOw+aTKd5dXSqptbeN0PGBkkVg3d5fl9jLtfsmcD8q0PtapKUaUvs5C45xx/jWjaouqRB2UoinGXBBH5ULUls5lotSRUmNqZMjcUV9p/D/CtbStTtbhfLE+2YdYZeCtbGoWttJbeU9wkU0eBG+7lvf1rAvtIN3e7buBY7mNf3V4oKGQepK8H8a0VNPcz57HTRqpUZBYEdgKsrY2jKCFwfQiua0/StWtz5lvdD5TnbnOa30v75UAukTd/s1SpRF7S5K8EMWAsefpVGaWEBvkYEH0pl1qpVjkc1jTax+8HyNVciJ55Gg9wm3oefUVmTzLtYA8g1Un1QSHOCKz5LwMT71DikWpMklk28lqI5lYrz3rPlk3ZxUKFlkXHFLlLuc7DHaRELbWsjjPJZSBWnDZi5Hz22ecAEYFXkbUHcbbuIt1xGOKvxx6kzDdclQfXiuzmOblKC+H7RkBeGUH0RyBUcuk21uhKLcqB0+bNdEm5FAkuCSByQKmwrj5t7f8AAaLiON2le7f8CFRSXawA77RnA/iFdRd29u5OY2B9dtYNxABIyIGf0DrSLMz+1rCT5PKCE/3hUUt3bqeJQQo6CpJtMMgJMKpxj5VIrButMvLeQSWzcKeRjqKQFyLWp7WaRY0crIe/bmu+0TWrhQJJHYKVHDN9K8+bEaqZLZWIXkjjmrVpqiKoVi6/XpSQrHuFlqqzyqqSbigy5HQe1VLS7XV/EdxfX37jSbFCqo/SRsdfcdRXBaPrIiUxxsGDkFgT97FdM+qWNxYGGSIImQdqkYzVAdMmpf2o6/ZLQwadHymRguR1OPSrc8lvPPseS3uZVjVzGnU8Zrl21WYW7XKAfLH0A+ZweOB+taVt9hmjNzaoI/MQN5n8aHjiolEC1JAltEzySKskrBvLPPtj9KSFnmkijJEYZS3AximvG8t5FHkSQyKHxnkGrpVg0bTQApHwr9wfSs3EtSIFhKRBHPmKe+5j+tRy20jZ2GRIzxh2Bz+dX4THP5k7Mo3Pt2qeOlOmhcn5ZAidANuQa55aGqVzLXTtYSPFq9osechmGSPyrTsNO1tJUmvL6GRMdFU/1pqyTpwRAoHB3ED9KkknlKhPtQQEZBQ9fb6VmqrRVjTuLWcwny1BPbtmuU1Sxn8p5Li3ZXUdT61tDVJwPLVySOCaga+QuRMGcnjIOavn5gOS09NYuAFha2t4d3MjYL/h6V2OmeXp9uWuroXOOpPOKpX9ktlZHUgiCFuSQMHn1rRlsY4NMS8eaNI9gYknHGKuxm2T/wDCTQFikFxAqj+Enmob3xI0Fq06wrNgdFPJ+leeX99ZzXDPbSRu5IBWEHP4kd6vwJqki+VDOYIpDj5k8wgdcZ/Cs3ctWNG78SCeVVhaRGkXcrKQfwrLS4ubm5jW+RVkc4wBjBFLNaYsY7pfNWY3KJKIc4VCwG9VHpyT9KLTVGttabQdZslt7p8/ZJ/vRXqgZ+R+m7B+7161nyl3saC6bJLcSywqTKy5xjLKAP4a3VimS3jkiC7ZFwd49z+tRxW9qzrJDI6MF5D/AHhx0qe1vI5Y3s2dlaJcqfXiumnHQxlIzJreJTI8qq5A2/OMjntntWbcrc24tb62leHyyUntHbI2joR6VoXmpwRXgknkfc4+ZB0asPVNYTyduMIAR1x+FdC0MHqzWuNdggUSiTbkZ2jjHtWJc+K4pZdgY5Ix1riJb67u52XOYV+7n9KfEikFtuD3o5kilBs6WXUZXYkMaqSXkoXJO7mspXKnjirCTlztYUnIrkHPdEnJB/OiOfcM4pj27tyo69qiMbJ1HSoeo0i7vB7UKP3i/wCe1VUfHep4uZFpJajuTK9tE22N4gaf9rkH/L4lQwQ2Af5owfrWhHNYRDatup/CtEyGRJqM6qQkjNnuoqWK7uXHJuD7KKnS/i6LbEAD+7Ujai4TiMr7gVpckqSzXSjclrcy/wDXToKyrqa7kbEtnsz3XrWjPdCcEySFR6FsVTilRZfvrj3YmkBBCZzlWLZH94VFdKdh3oMe1aE8oJx9pRQfbNUpJdhx9tQ/8BNQ2NIoW8FtMcPA6/7wxUN54fimU7MqCOgq95rB9y3EfWtS2bzlXnk8E0uYtK55+9lf6JcedasZIwM7D0FT2/iy23CK8DwOTyQa9Bm0lLiIgkHI9K4nW/Azy7pIDtbrkChSL9mdFpetQvGrRXe9c4wTmugOqEIhgRRICuCD96vC20TXNLu90MkqAjk561vWmratBEgll4XHODVcxk42PbbfUYDmaKYxyuyMEPYAdq6Sx1a0njkW5QFW3eW46/MOh968StvFYiiiS5JYKhXOB1z1rZ0nW4nhOLpijcoA/IPcEfWm9RbHpg2wiNYy0UcGc7edx70xY3+aYXTRo4DEFQPXqayLLUIpzDZ8uyZyoP3j1G786jlRp1u5NSvmlAJkitLUYGw9Ax79655wTNIyNm5ktntELNEBGcE7x81QOpnWK0+YsDnfHzgdhUllY2c+LZkQQYBaFhhT9K0f7KtbfAgvYljfJXccGsPZI0UzNltZII5Ps926u/zFJCMn8ax01G4sZ1a/tiY2b5ZVG/HucVuXltNHGkyOssR5IIyR71VEUMhDBdjjqB0P4Vap22E5Catrul6x4eudCi1y2gvpwBGpGGyD2B71RVLk2cFvezvMIBjaFAHvW7Bp6I3m2tjCZMf61IQWB+tc1fTC01+S1kRYC43f6tgfrzxW1rmVyUXDDz4obKGCNwvIiGenXNJHFIilo7zYc7sY71DLPG88R+2EcAYzzVaS7kkDmIiEiQqzONrSADjFTydyky/LPItvI0FxHG4Xdk5Kj6+gq5Lb2esaN9h1+BTFuVldTgxN2KN1B61kWl7arbG4KRxNJiNyw+924og1OFNUmtZExAcFG3H+XajlHcdbx694S1Fba/1KbXNDnP7i+cAyW/fZIRyR6E0zWtWSPUre60+ZyJEIAU5x71Lc6s0lrPbWjkwuCrBuRmsbQNIvbuZTOowDwRV7FKNzTsrSTUD5k8j7c85NXb7SreSxeNU6Dg+nFdXY6RFHbAcce3U0+5slWFsAcjGaOY2VJWPCbQOks0ZOQrEVXhaRZnCuAGGMGuj1u0Sy1aTYMLISce9YOAJDtX5s4NS2Q1YlRJAcFz1zkd6tw8ODkn6miG1mdA2eAOlSeU64JwPrQQ0aduQCAe4q4baGRcDqeaxBIFOd4Bq9a3mcDdmgloWXTiDlTUkFq6yKAAfrWlFcowGan81MqETkkDNO5LTOUKCR90U28f7uKsQm8XgbCO24VG6LC37icKvcKKXzZCMm4IAHZck1SYM0UN48YBaEdvl4NRyWMjEfOBnng1nm+crsEhAHduM01L3y2zjeatGZeksAqgsxPuTmi3sA7EtyvpTY76WVTs8qNT2NWMbgFEqbj/dfFNgRyae54hWNO2Tnmq76ZcqnzyR4/Grq6fLyxL59Q9RPEYwd8jjHqayKRlyaVvQ/6QEOOgFLpZktr0WsrFhjg1NLcKGCBWYnvimlikscypgZwTSZadjtbFF2ZYZBFX0t4Jj5ZA5rMsp1e1UjrV6ByJQemKEdUdUVb3wxFKWKgEEdcVg3HhGNQSADx6V6LGQVB/GlCqzYNMUoI8du/B6yAlBtPfFYlx4eubT/AFGVdejA819AS6bG6E7K5680hPNI8sHPqKLmXIjyGy8Q3uizhL1HdSQfMU4PFdLb+MNGncqZzHJy7bk+8PY5966O78JWt6mGgTP+7WU/w5tZNwEaDNF7i5bDbnXfKtmewmkuV3CSNlOdoI5HWtnSvFlpMm6WJJATgJsBcHvjNcnd/D+8sQzWV00a90HQ1zUmleJrC/SeGUKqnkAZ3ChRIaPb5LnTr4OIC6S7TGCg2kH1NVIr5rWR7a8JaRWwshXhh9a82t/Eer2l1G9xa+YncBcZro/7W1LWw8FvpZRJOjuuCv41XKTqdhPrK2VszRxqZMZBLEc145qPijxXceIrq4v7SGCBjtjLyHIX869Eg8EXl/sbV72Z0xwgc4Arbj+F2iPAqtAXBwcscmrSsHI2eWx3GmmG3uZ2mluEXO6Ek4P40ap4knMMTadYyyyblzuHAGcc167b/DTw5afMbUs3+8cflVxtB0q0j8qKxg2nuUGfzoauaKDPIbKK6uIWK+a8jjjdyB9Kv6f4W1KW6Wa5Lhh054Ir1Wy0a2UBlgQDtgdK0GtI4kLBRWdjdU+5xlnooht5PNQEkHit7QdNjS1Dom3dU7rkMKuaJIPsskB5aNv0pNGsUkWjHgYxVG+4gPtWuyg1jaqwjtZWPRalmttDx7xY+/WkKjPl5zVW1tlPzsMcVqFEvnmnJCjeQue4zTBGPmAOMelQc7WpEQo6sFHvWbcKom+WQn8aJSWutsau+04J7VaEIZgNnJ60XIcSlHGrsFOfrmtGOxdMMh/SrEVtHGwLHFaMEDTMPL7GolKxKRSjSbIAGfpWxZ27gAkf5xWhbWgRQWHNXohEpAyBWPtXctxVjz6e9kyUgWKNB/e61SfUpNoVsMw/uCp5dNvJwSsSAepNZz6Ndq+Pk/76ruOQZmSeYkqyj3qXocVZgtPJjxcM24DjBpshjH3Ac+pNUIrTTxQgEMWb0Apia5MjH9wwHYgc1I5ZgQShH0ot7IyHIXJFMCzBrV24BVW2dD0q49y8hXa6MT2JqKK2uywjjtEA9WOBWna2nlSBpFh3dMKM1IyKO1unGWMKDGc4qre+aEji81XO7oK257eZgRswDXO6riykjL5ZiegFIZ0+kxybVDHtW+lvJkELWDos6tDG+MAiuxtiGiHPag3jKwy3Mo4dcDtzUwkCPk1KIyelBgY5yKaRbkX4JVkQY64qvdo3mZK1WQPC/B+WtDzQVH0qrAtSgAh4YZq1a28b5xkfSnvErx9OetMt5PKkGfpSSK5Sx/Z8TfeJI96ryaXbMxzaq/4ZrZj2SKPepxGq9BWqRk0cx/Y8I5SyjX3KA1ftNN2Rf6sBfQDArZI4oVSTTFYqxwMmAFAFXYyEGMc0vlnFMbgEUFIhuZhggCqAjMjZYYGKumMsTkcUm3HHpSZaBI1SIKKGUEYPNODY4pGcAE0irlJ0QdFqoCbW/Eo4R+oq6Tk1DOA0Rz25qWHMaBIKhh0rmfGErReH52jO1jxmtKxvfMR4XPKfyrnPGF+g0sDr8/rWUjRy0PPrC0NzZlSp3jJDA9aYIbiKfyyWyvpXTaHDatp7lhhm+ao3eEyExx7T06+lccpNMhO5kpYkDznPBGcY6VGzwr90ZIrawr4Ung9aT+x97maJQcdqjnYWMaKGe5kDKMityzkntR5bLjtxSwxFZcOh/Kru0fwRNmspSZVkSx3BLDf0rThigkwWjVqy1yxCvGwrWtF5UCktWJrQ4cXT+UFlhOO21c1WmaIrveCY+mIyaYL2baR9oAH0zTDfSqMCVm9+lescBU825mcpHFIq54LrjAolgOws8hYjsake/mLc/wA6ctzKw5td3vii4FaKAElVBB65xVlQYkwqyb+xHrUySXDj5bdl/AUrLqRUkWwKjn72OKdybkAS4ZyZN574apBcw2ZyyKW9T61Xaa56NBnnoTT9kUsY86zG496Bkja3fSyZhRAnrVG7MtzL5suC/qKuxRQIf9WAMYpzSRIp2wxsfpSGaWgENZAA8rwa6y1uTHhWXI9a4fR2bzXYYUbvuiu2sGEige2DQUjoLWaCRQM4OKu+UCvykEVkpEq4I64q5BLIuFzxTRqiyIP9mopotvNW0fI5qKZgVOaopEUTbl2nqKhnj+YEetOjID59qnjWSV+B8oNNFXsXrRTsBNW6ZENkYWpK0JHKuakC4pFHApScVICtwucVUaQEmie525UfSoEO4Z71Qyzj5c1X3ZY8UjMyjrxSgEjJ70mMSoXbqKkdscCqc0m3ocVIMcWA6mq8067GWq7yt61XZ8mhmbZnPdG2vZG6rtNcZr17JfOsa5KButdBrU6xrKFb5pPkH1NYsWlEKrMxJ9K55uxfNcm05tgjTbjC0827eeJIidx6gmra2NmY1EzsjYHApv8AZ7l1FtPmPP8AF2rjqMqOhKlk0jDcQD15qWTfHmOFwWxyBzVm2tLhHUM4x3IrR2Wm8ZZNw/u+tYXNDBjM7ELLGwP0rWt49qDmrwWI1PDbxFOQDSAqAIByKkjMYkGOKvLBEP4R+NLsQOuEA5xVIlvQ8uWKVVBd7dfcrVO8SQMCphb6L/8AXq/JaIYj+9JU9OcVkzwRK43SMPfdivVOC4+2BbAe234P8K1sxWDyY2RBAezVkWcKvKI0ncn2atkWco4Pmn6NVpXIbJP7LiU4kmjQ/wCyagfT9PDFXuWyfQ0r6bLIf9RIR7tUZ0wquNsQI/vPmjlFcry22mW4yszE9OtUJbqLdthQMB/s1pNZyrgbYSPY0nlJAdzyIp9FFS0WmZiXLqP+Pfg99tKJ5GziAH/gNXzdxk5jhdz6kYFRSTXEiFSwRT2UYqGUVbK6eC7ZHAUN82K7DS7jcVYHg1wt88NpH9oYk7fvetX/AA34q06+dYLVZ3kBwf3Zwv49KZSPUo5M4qwJMDis22k3IM9RVrOOaZvEvpI2wHvUbuzNiokkIAzyMdKmhAkbkVSKuSRIBhjzWikiqowvaqqrxxVqOIHaT+VaJDZYR93bHFWETOM8VEqDAwKsKdoHFUZ7DtuOKjkXKnFPMgHXijqMigZSW13tlhxUpi8sYxV1F4qvcOEBBHWgZW2AnkUrKApqMT84bpTJJQT7Uhohk7n3qjc1PO4BI/GqFxIAc1DYNaEEr47dKpzTFY2bpgc1Bc3yhigPzfyrNurxzF5C/NI/CgUmzCW5hXl013riRgkwJksRzk1tWdzIAjPGQjH+IdadaaWLa1Luo8w/MT1yai+3qbhIpl+RTxzXPPUcWdBHHDJ90dRnFPzDEuAoJzU0NzZSQp5bBWwA5J/Ki4UyAmNhgcZrkqI2Q0ugjDBQc9qT7HA0pkVNpPYdKgiQgbD1qf7WluFD/NnisbFtlW8miglCu5B9DTopRMq7JsD2pbuTT7uaNLhtr9jUL6fc2kgnhdZbfOcA8ipA0UkZcgyHHrVu3fcV+bPzCqsXkXcIbO1scVLDF5bD61cdxM8pgkGFLdxVl7a1uVw7ED2qjq2kav4efZdA3FvnieMcH6g8iqEV9HIuWk4r3alGUHZnmRnzK6NaHTba1uBJFP8A8BroYLqEIF38muYsYxczBo5BxzzXVW2nu6ffXn8aVgbLAxIOMN7ZpGtm2lltY3P15p66Rtbd5hz7GlmsnRT5aOzY65qSTJukvGGFSOIZ6A4xWfJFPGPnuIF/2mfpV+4gvBuDQH86yJ7IZ3zqF9qTLRG09sj7Xv2uH9IU/rTJeR5hHlp/tcsajVZDL5VtDj/arb03QmkcTXOXb3FZs2S6mZbaH/bGFmhKQd93Uiur03w7YadCsVpEEUVr21n5SqqqBgYxV6O3c9qRokV4YTGMZqxipPIde1J5bDqKZdhVFW7VCOaqjgVbgbCVogRdUVbjHyj6VSSRQKnWcDpxVFF3sKduwKqic9+BSGf3phYuZGATxSiRfWs8y5PWoZboR96Vx2NV7oRoSprLlui7El+/Ss2W6klJ+Y4pm7ABJouBeNwo+83FRyXIA+QZqi0yAZqncXaIc5xipbGmW5rnjOTmsS/v2VWCnnpVa61MFiFOTWZv3uWc4HWouRKROCEUzSHr+tael6NJPIbyf5Q4GxT2FV9Ps3uJlnnXEYPyoehFdlY4+0IoGABQznkzGvICkm3ZuTH51g3tvbnO2DntXa3qF2IFYFxBtkyRWMxxMyC1nFoybdrfeFXrV5WjAJ571IqysAAMqB1qYWjKu8DkjNcsnqbF+KB47cl+9Z9wodxkcCrSSukAU+lU5JCWwai47ivZ21zgbxvFSWyXFpJtZ/Mi+vIqBFBfmr9vDICDG5YDqG5qLGhYFvFMhZDtJ547GoZPtNqIvMUuoOCR3q8pVFyYyn8qsxokqqytuUsAeK1jHW5DZ//Z","data:image/jpeg;base64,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"];
/* ---------------- 彩蛋：两只猫藏在所有地图里（不挡路、不挡子弹） ----------------
   海报、地毯、猫箱、墙头探头、场外大广告牌、天上的猫气球。打中或砍中会喵，全找到有提示。 */
const EGG={key:'',g:null,list:[],found:new Set(),img:CAT_SRC.map(s=>{const i=new Image();i.src=s;return i;}),ray:new THREE.Raycaster(),ac:null};
const eggMat=(t,o)=>new THREE.MeshBasicMaterial(Object.assign({map:t,color:0xd8d8d8},o));
const EGG_CAP=[['寻猫启事','特征：很圆 · 正被人捧着'],['通缉令','罪名：上班摸鱼'],['优秀员工','本月最佳摸鱼奖'],['请勿投喂','它已经吃过三顿了'],['安全第一','进场请戴好帽子'],['招领','谁的猫落在货柜里了']];
{const f0=fire;fire=function(){const s=WS[P.cur],a=s&&s.ammo;const r=f0.apply(this,arguments);if(s&&s.ammo<a)eggShoot(300);return r;};
 const m0=melee;melee=function(q){const r=m0.apply(this,arguments);setTimeout(()=>eggShoot(3),150);return r;};}
requestAnimationFrame(eggTick);
/* ================= 推进模式（3D 版深瞳：一间一间往里推） ================= */
const PUSHG=new THREE.Group();
PUSHG.visible=false;
scene.add(PUSHG);
const PU_CELL=14.4,PU_H=3.4,PU_T=.4,PU_DOOR=2.6;
const PU_TYPE={
 normal:{n:'普通房',w:36,hemi:.95,col:0xdfe6f2,lamp:0xdfeaff,tip:'清掉里面的敌人'},
 stealth:{n:'潜伏房',w:18,hemi:.42,col:0x8fa6d8,lamp:0x4a6ab8,tip:'守卫在站岗。蹲着走没有声音，绕到背后处决，尸体别让人看见'},
 dark:{n:'黑灯瞎火房',w:14,hemi:.012,col:0x445066,lamp:0x000000,tip:'开手电会引来他们打着手电找你。夜视仪隐蔽，但视野窄、怕强光'},
 fire:{n:'火力房',w:12,hemi:.7,col:0xffb4a0,lamp:0xff3a24,tip:'重火力！找掩体。弹药和手雷已补满'},
 reward:{n:'奖励房',w:10,hemi:1.0,col:0xffe2a8,lamp:0xffc640,tip:'三样里挑一样，走近按 E'},
 power:{n:'停电房',w:10,hemi:.75,col:0xdfe6f2,lamp:0xdfeaff,tip:'摸黑找到对面墙上的电闸。灯一亮，他们也看得见你了'},
 supply:{n:'补给房',w:8,hemi:1.0,col:0xaee8ff,lamp:0x8fd8ff,tip:'用击杀分换弹药和护甲，走近按 E'}};
const PUSHMAP={name:'推进区',group:PUSHG,boxes:[],ground:null,sites:[],atk:[[0,0]],def:[[0,0]],r:120,
 env:{sky:[[.01,.012,.02],[.012,.014,.022],[.015,.016,.024],[.008,.008,.01]],sunC:[0,0,0],sun:[-.4,.8,.3],fog:0x05060a,fd:.012,hs:0xdfe6f2,hg:0x6a6660,hi:.9,sc:0x000000,si:0,exp:1.0}};
/* ---- 贴图：颜色和高度一起画，再从高度算法线 ---- */
const PU_N=512;
let PUR=null;
const puG=v=>{const n=Math.round(v*255);return `rgb(${n},${n},${n})`;},puRo=(v,a,b,w,d)=>{PUR.fillStyle=puG(v);PUR.fillRect(a,b,w,d);};
const puFill=(g,c,a,b,w,d)=>{g.fillStyle=c;g.fillRect(a,b,w,d);};
let PUM=null;
/* 灯：固定四盏点光源跟着当前房间走（数量不变，避免中途重新编译着色器） */
const puLamps=[0,1,2,3].map(()=>{const l=new THREE.PointLight(0xffffff,0,15,1.6);PUSHG.add(l);return l;});
const puPick=()=>{let s=0;for(const k in PU_TYPE)s+=PU_TYPE[k].w;let r=Math.random()*s;for(const k in PU_TYPE){r-=PU_TYPE[k].w;if(r<0)return k;}return 'normal';};
const PU_REW={heal:{n:'急救箱',c:0x52e06a,go:()=>{P.hp=100;P.armor=100;return '生命和护甲全满';}},
 dmg:{n:'穿甲弹',c:0xff5a3a,go:()=>{PUSH.dmg*=1.2;return '伤害提高两成';}},
 ammo:{n:'弹药库',c:0xffc640,go:()=>{puResupply(true);return '弹药、手雷、电池全部补满';}},
 quiet:{n:'消音器',c:0x7ab8ff,go:()=>{PUSH.quiet=true;return '开枪不再惊动整个房间的守卫';}},
 reload:{n:'快速换弹',c:0xc98aff,go:()=>{PUSH.fastReload=true;return '换弹时间减半';}},
 power:{n:'大容量电池',c:0xfff27a,go:()=>{PUSH.batMax*=1.8;PUSH.torchB=PUSH.nvgB=PUSH.batMax;return '手电和夜视仪续航提高';}}};
const puDark=()=>puDarkR(PUSH.rooms[PUSH.active]);
const _pw=new V3();
const puEase=(t,a,b)=>{const k=clamp((t-a)/(b-a),0,1);return k*k*(3-2*k);};
const PU_UP=new V3(0,1,0),PU_XA=new V3(1,0,0);
const puV=(p,f,r,u,F,R)=>p.clone().addScaledVector(F,f).addScaledVector(R,r).addScaledVector(PU_UP,u);
const puFoot=(v,n,q)=>{const f=v.B[n+'Foot'];const pq=f.parent.getWorldQuaternion(new THREE.Quaternion()).invert();f.quaternion.copy(pq).multiply(q);};
const puWAt=(w,x,y,z)=>w.localToWorld(new V3(x,y,z));
const puCurl=(B,n,sg,c)=>{for(const f of ['Index','Middle','Ring','Little'])for(const [p,a] of [['Proximal',.9],['Intermediate',1.1],['Distal',.8]]){const b=B[n+f+p];if(b)b.quaternion.setFromAxisAngle(puZ,-sg*a*c);}};
const puZ=new V3(0,0,1);
/* gap：出手的人站在背后多远；die：几秒时倒下；end：动作总长 */
const PU_WT={stock:{gap:.56,die:.84,end:1.9},club:{gap:.66,die:.9,end:2.0},gun:{gap:.33,die:1.55,end:2.4},knife:{gap:.33,die:1.6,end:2.3}};
/* ---- 镜头：第一人称 → 侧移（放模型）→ 运镜 → 侧移（收模型）→ 回到第一人称 ---- */
const puPose_=(p,q,fov)=>({p:p.clone(),q:q.clone(),fov});
const puLookQ=(p,t)=>new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(p,t,PU_UP));
const PU_DUR={holster:.32,out:.45,in:.65,back:.6,ret:.55};
/* ---------------- 手电 / 夜视 / 界面 ---------------- */
const puTorch=new THREE.SpotLight(0xfff2d8,0,24,.46,.5,1);
PUSHG.add(puTorch,puTorch.target);
if(!isTouch){puTorch.castShadow=true;puTorch.shadow.mapSize.set(1024,1024);puTorch.shadow.bias=-.002;puTorch.shadow.camera.near=.3;puTorch.shadow.camera.far=24;}
let PUUI=null;
document.addEventListener('keydown',e=>{if(!PUSH||Game.state!=='play'||e.repeat)return;if(e.code==='KeyE')puUse();if(e.code==='KeyZ')puUse('peek');if(e.code==='KeyH')puUse('kick');if(e.code==='KeyL')puSetMode('torch');if(e.code==='KeyN')puSetMode('nvg');});
/* ================= 潜伏、停电房、补给房、可破坏场景、偷看 ================= */
const puDarkR=R=>R.type==='dark'||(R.type==='power'&&!R.on)||!!R.black;
const puWrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* ---- 尸体 ---- */
const puBodyPos=b=>b.v&&b.v.P?b.v.P.hips.p:new V3(b.x,.15,b.z);
const puBodyGone=b=>b.v&&!b.v.root.parent;
/* ---- 手电光柱 ---- */
const puSpots=(isTouch?[0]:[0,1]).map(()=>{const l=new THREE.SpotLight(0xfff0d0,0,11,.42,.6,1);PUSHG.add(l,l.target);return l;});
const puInBox=(p,b,m)=>p.x>b.x0-m&&p.x<b.x1+m&&p.y>b.y0-m&&p.y<b.y1+m&&p.z>b.z0-m&&p.z<b.z1+m;
/* ---- 补给房 ---- */
const PU_SHOP=[{k:'ammo',n:'弹药',c:150,col:0xffc640,go:()=>puResupply(false)},{k:'nade',n:'手雷',c:150,col:0xff8a3a,go:()=>{P.nades.frag+=2;P.nades.molo+=1;}},
 {k:'armor',n:'护甲',c:200,col:0x7ab8ff,go:()=>{P.armor=100;}},{k:'med',n:'急救',c:200,col:0x52e06a,go:()=>{P.hp=100;}}];
/* ---------------- 生化：难度、变异体、装死 ---------------- */
const ZD_T={easy:{n:'简单',hp:.7,spd:.9,mom:1,prep:20,hum:.7,fake:0,fhp:0,tip:'僵尸更脆更慢 · 母体少'},
 normal:{n:'普通',hp:1,spd:1,mom:2,prep:15,hum:1,fake:0,fhp:0,tip:'标准强度'},
 hard:{n:'困难',hp:1.35,spd:1.07,mom:2,prep:12,hum:1.25,fake:.35,fhp:.2,tip:'僵尸更肉更快 · 打倒了可能是装死，记得补枪'},
 hell:{n:'噩梦',hp:1.8,spd:1.14,mom:3,prep:9,hum:1.5,fake:.55,fhp:.3,tip:'母体多 · 经常装死'}};
let zmDiff='normal';
try{const v=localStorage.getItem('hgs-zmdiff');if(ZD_T[v])zmDiff=v;}catch(e){}
const ZD=()=>ZD_T[zmDiff];
const ZM_NS=[6,10,16,24];
let zmN=10;
try{const v=+localStorage.getItem('hgs-zmn');if(ZM_NS.includes(v))zmN=v;}catch(e){}
const zmMomN=()=>Math.max(1,Math.min(zmN-3,Math.round(ZD().mom*zmN/10)));
setTimeout(zmDiffUI,0);
/* ---- 装死：真布娃娃倒下，再不讲骨骼限制地硬算着站起来 ---- */
const ZFJ={hips:1,chest:1,head:1};
/* 站起来用的姿势：x=右 y=上 z=前（米，按 1.75 米身高） */
const ZFR={
 spider:{hips:[0,.32,0],chest:[0,.22,.42],head:[0,.5,.55],rightUpperArm:[.2,.24,.45],leftUpperArm:[-.2,.24,.45],rightLowerArm:[.62,.62,.55],leftLowerArm:[-.62,.62,.55],rightHand:[.72,.02,.8],leftHand:[-.72,.02,.8],
  rightUpperLeg:[.11,.32,0],leftUpperLeg:[-.11,.32,0],rightLowerLeg:[.58,.66,-.1],leftLowerLeg:[-.58,.66,-.1],rightFoot:[.6,.03,-.5],leftFoot:[-.6,.03,-.5]},
 bridge:{hips:[0,.86,.05],chest:[0,.62,-.34],head:[0,.22,-.5],rightUpperArm:[.2,.6,-.36],leftUpperArm:[-.2,.6,-.36],rightLowerArm:[.46,.3,-.7],leftLowerArm:[-.46,.5,-.1],rightHand:[.4,.02,-.55],leftHand:[-.75,.9,.2],
  rightUpperLeg:[.11,.84,.07],leftUpperLeg:[-.11,.84,.07],rightLowerLeg:[.26,.5,.5],leftLowerLeg:[-.2,.46,-.3],rightFoot:[.2,.03,.25],leftFoot:[-.3,.03,.05]},
 fold:{hips:[0,.9,0],chest:[.08,.66,.4],head:[.16,.4,.52],rightUpperArm:[.27,.66,.4],leftUpperArm:[-.1,.72,.4],rightLowerArm:[.4,.4,.46],leftLowerArm:[-.4,.95,.1],rightHand:[.36,.12,.5],leftHand:[-.5,1.25,-.2],
  rightUpperLeg:[.11,.88,0],leftUpperLeg:[-.11,.88,0],rightLowerLeg:[.14,.47,.06],leftLowerLeg:[-.16,.47,.06],rightFoot:[.14,.06,0],leftFoot:[-.16,.06,0]}};
const ZFK=[[0,'start'],[.55,'spider'],[1.05,'spider'],[1.5,'bridge'],[1.75,'spider'],[2.15,'bridge'],[2.65,'fold'],[3.1,'stand']];
/* ---- 变异部件 ---- */
const ZMU={chit:null,bone:null,flesh:null};
const zmY=new THREE.Vector3(0,1,0);
/* 第一人称的爪子 */
let ZM_FPC=null;
/* ---------------- 感染者种类与强化 ---------------- */
const ZT={n:{n:'感染者',hp:1,spd:1,S:1,kb:1,w:28},
 runner:{n:'狂奔者',hp:.6,spd:1.24,S:.95,kb:1.3,w:18,tip:'跑得飞快，很脆'},
 tank:{n:'巨躯',hp:2.4,spd:.8,S:1.22,kb:.3,w:14,tip:'又肉又推不动'},
 bomber:{n:'脓包者',hp:.9,spd:.96,S:1.05,kb:1,w:13,tip:'倒下时炸开，离远点打'},
 spitter:{n:'喷吐者',hp:.85,spd:.95,S:1,kb:1,w:14,tip:'远处喷酸液'},
 leaper:{n:'扑跃者',hp:.8,spd:1.05,S:.98,kb:1,w:13,tip:'会突然扑过来'}};
const ZT_of=o=>ZT[o&&o.ztype]||ZT.n;
let ZSEEN={},ZSPIT=[],ZXT=0;
/* 外形 */
let ZTM=null;
/* ---- 强化 ---- */
let ZUP=null,ZPICK=0,ZCARDS=null,ZKILL=0;
const UPH=[['穿甲弹','子弹伤害 +25%',u=>u.dmg+=.25],['快手','换弹快 35%',u=>u.rl+=.35],['轻装','移速 +8%',u=>u.spd+=.08],['强心针','生命上限 +30 并回满',u=>{P.maxhp=(P.maxhp||100)+30;P.hp=P.maxhp;}],
 ['重弹头','击退 +60%',u=>u.kb+=.6],['补给包','备弹补满 · 手雷 +2 · 燃烧弹 +1',u=>{WS[0].res=900;WS[1].res=240;P.nades.frag+=2;P.nades.molo+=1;}],['自愈','回血速度翻倍',u=>u.regen*=2]];
const UPZ=[['厚皮','生命上限 +25% 并回满',u=>{P.maxhp=Math.round(P.maxhp*1.25);P.hp=P.maxhp;}],['疾行','移速 +8%',u=>u.spd+=.08],['再生','回血加快 60%',u=>u.regen*=1.6],['弹跳','跳得更高',u=>u.jump+=.18],['狂暴','主动技能冷却 -35%',u=>u.cd*=.65]];
zmxReset.init=0;
ZUP={dmg:1,rl:1,spd:1,kb:1,regen:1,jump:1,cd:1};
const zmOn=()=>Game.mode==='demo'&&D.rule==='zm';
const zmxSpd=()=>zmOn()?(P.zm?1.3*ZT_of(P).spd:1)*ZUP.spd:(P.zm?1.3:1);
(()=>{const st=document.createElement('style');st.textContent='#zcards{position:fixed;z-index:12;left:50%;bottom:22%;transform:translateX(-50%);display:none;gap:8px}#zcards button{font:inherit;width:min(150px,26vw);padding:8px;background:rgba(9,13,17,.82);color:#fff;border:1px solid rgba(255,255,255,.25);border-top:3px solid #7dff6a;cursor:pointer;text-align:left}#zcards b{display:block;font-size:14px}#zcards span{font-size:11px;opacity:.75}#zcards i{font-style:normal;float:right;font-size:11px;border:1px solid rgba(255,255,255,.3);padding:0 4px}.touch #zcards{bottom:auto;top:96px}.touch #zcards i{display:none}#zskill{display:none;right:25%;bottom:44%;width:64px;height:64px;border-color:#7dff6a}';document.head.appendChild(st);
 const box=document.createElement('div');box.id='zcards';document.body.appendChild(box);let shown=null;
 const pick=(e)=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();e.stopPropagation();zmChoose(+b.dataset.i);};box.addEventListener('pointerdown',pick);
 const sk=document.createElement('div');sk.id='zskill';sk.className='btn';$('touch').appendChild(sk);sk.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();zmSkill();},{passive:false});
 addEventListener('keydown',e=>{if(!zmOn()||Game.state!=='play')return;const i=['Digit5','Digit6','Digit7'].indexOf(e.code);if(i>=0)zmChoose(i);if(e.code==='KeyE')zmSkill();});
 setInterval(()=>{const live=zmOn()&&Game.state==='play'&&!P.dead;if(live&&ZPICK>0&&!ZCARDS){const pool=(P.zm?UPZ:UPH).slice();ZCARDS=[];for(let k=0;k<3;k++)ZCARDS.push(pool.splice((Math.random()*pool.length)|0,1)[0]);}
  const c=live?ZCARDS:null;if(c!==shown){shown=c;box.style.display=c?'flex':'none';if(c)box.innerHTML=c.map((u,i)=>'<button type="button" data-i="'+i+'"><i>'+(i+5)+'</i><b>'+u[0]+'</b><span>'+u[1]+'</span></button>').join('');}
  const s=live&&P.zm&&(P.ztype==='spitter'||P.ztype==='leaper'||P.mtype==='wing'||P.mtype==='venom');sk.style.display=s?'grid':'none';if(s){const left=Math.ceil((P.skillT||0)-Game.t);sk.textContent=left>0?left+'s':P.ztype==='leaper'?'扑跃':'喷吐';}},200);})();
/* ---- 母体种类：暴君（原版近战）/ 飞翼（会飞+远程）/ 毒囊（地面远程连喷） ---- */
const ZMOM={brute:{n:'暴君母体',hp:1,tip:'血厚，扑脸'},wing:{n:'飞翼母体',hp:.75,tip:'会飞，空中喷酸'},venom:{n:'毒囊母体',hp:.9,tip:'远处三连喷'}};
let zmMomSel='rand';
try{const v=localStorage.getItem('hgs-zmmom');if(ZMOM[v])zmMomSel=v;}catch(e){}
let ZWM=null;
{const host=$('zmInfo');if(host){const box=document.createElement('div');box.style.cssText='margin:8px 0';box.innerHTML='<div style="font-size:12px;opacity:.75;margin-bottom:4px">你当母体时</div>';const row=document.createElement('div');row.style.cssText='display:flex;gap:6px;flex-wrap:wrap';box.appendChild(row);
 const paint=()=>row.querySelectorAll('button').forEach(b=>{const on=b.dataset.mk===zmMomSel;b.style.background=on?'#7dff6a':'transparent';b.style.color=on?'#0c1608':'inherit';});
 for(const [k,n] of [['rand','随机'],['brute','暴君'],['wing','飞翼'],['venom','毒囊']]){const b=document.createElement('button');b.type='button';b.dataset.mk=k;b.textContent=n;b.style.cssText='flex:1;min-width:60px;padding:8px 6px;border:1px solid rgba(125,255,106,.55);border-radius:4px;cursor:pointer;font:inherit';
  b.addEventListener('click',()=>{zmMomSel=k;try{localStorage.setItem('hgs-zmmom',k);}catch(e){}paint();});row.appendChild(b);}
 host.insertBefore(box,host.firstChild);paint();}}
/* ---- 多回合 ---- */
let zmRounds=3;
try{const v=+localStorage.getItem('hgs-zmr');if([1,3,5,7].includes(v))zmRounds=v;}catch(e){}
{const host=$('zmInfo');if(host){const box=document.createElement('div');box.style.cssText='margin:8px 0';box.innerHTML='<div style="font-size:12px;opacity:.75;margin-bottom:4px">回合数（先拿到过半的赢）</div>';const row=document.createElement('div');row.style.cssText='display:flex;gap:6px';box.appendChild(row);
 const paint=()=>row.querySelectorAll('button').forEach(b=>{const on=+b.dataset.rd===zmRounds;b.style.background=on?'#7dff6a':'transparent';b.style.color=on?'#0c1608':'inherit';});
 for(const n of [1,3,5,7]){const b=document.createElement('button');b.type='button';b.dataset.rd=n;b.textContent=n+' 回合';b.style.cssText='flex:1;padding:8px 4px;border:1px solid rgba(125,255,106,.55);border-radius:4px;cursor:pointer;font:inherit';
  b.addEventListener('click',()=>{zmRounds=n;try{localStorage.setItem('hgs-zmr',n);}catch(e){}paint();});row.appendChild(b);}
 host.insertBefore(box,host.firstChild);paint();}}
/* ---------------- 生化 AI ---------------- */
const zmAllZ=()=>allies.concat(enemies).filter(s=>s.alive&&s.zm).concat(P.zm&&!P.dead?[PU]:[]);
const zmEye=o=>o===PU?pEye.clone():o.eye();
const ZSMART=()=>({easy:0,normal:.7,hard:1,hell:1.2})[zmDiff];
/* 人类走位：到点不发呆（换位、整队转点）；听脚步提前发现，顺着路撤，边打边走 */
let ZROT={t:0,n:0};
const zmPD=(f,o)=>{const [i,j]=cellOf(o.pos);return f[i*GN+j];};
/* 生化模式地图选择 */
let zmMap='hosp';
try{if(localStorage.getItem('hgs-zmmap')==='chem')zmMap='chem';}catch(e){}
{const host=$('zmInfo');if(host){const box=document.createElement('div');box.style.cssText='margin:8px 0;display:flex;gap:6px';
 const paint=()=>box.querySelectorAll('button').forEach(b=>{const on=b.dataset.zm===zmMap;b.style.background=on?'#7dff6a':'transparent';b.style.color=on?'#0c1608':'inherit';});
 for(const [k,n] of [['hosp','生化医院'],['chem','生化工厂']]){const b=document.createElement('button');b.type='button';b.dataset.zm=k;b.textContent=n;b.style.cssText='flex:1;padding:8px 6px;border:1px solid rgba(125,255,106,.55);border-radius:4px;cursor:pointer;font:inherit';
  b.addEventListener('click',()=>{zmMap=k;try{localStorage.setItem('hgs-zmmap',k);}catch(e){}paint();});box.appendChild(b);}
 host.insertBefore(box,host.firstChild);paint();}}
/* ===== 医院限定护士装 ===== */
var NURSE_NEXT,NURSE_BY={};
const enemies=[];
const pickups=[];
const debris=[];
const SPAWN0=[[-19.5,-19.5],[19.5,-19.5],[-19.5,19.5],[19.5,19.5],[0,-19.6],[0,19.6],[19.6,0],[-19.6,0]];
let SPAWNS=SPAWN0.map(([x,z])=>new V3(x,0,z)),SURV_START=[-17.5,-17.5];
class Bot{
 constructor(kind,sp,scale,opt){this.kind=kind;this.K=KIND[kind];this.m=buildBot(kind,opt);this.m.own=this;scene.add(this.m.g);
  this.pos=sp.clone();this.vel=new V3();this.hp=this.K.hp*scale;this.maxhp=this.hp;this.yaw=0;this.t=0;this.seed=Math.random()*100;
  this.cool=rand(1,2);this.burst=0;this.burstT=0;this.los=false;this.losT=Math.random()*.2;this.flash=0;this.state='move';this.st=0;this.hit=false;this.strafe=Math.random()<.5?1:-1;this.strafeT=rand(1,3);
  this.orbit=Math.atan2(sp.z-P.pos.z,sp.x-P.pos.x);this.alt=0;this.stepAcc=0;this.alive=true;
  if(kind==='flyer'){this.jet=SND.jet();this.light=null;}
  if(kind==='bare'){this.base=rand(.7,1.5);this.pos.y=this.base;this.spin=rand(1.6,3)*(Math.random()<.5?1:-1);this.yaw=Math.random()*6.28;}
  this.m.g.position.copy(this.pos);}
 eye(){return new V3(this.pos.x,this.pos.y+(this.lift||0)+(this.m.vrm&&this.m.g.visible?VSET.size*.91:6.25*this.m.u)*this.m.S,this.pos.z);}
 hitboxes(){if(this.fly)return [];if(this.fk)return zmLieBoxes(this);const p=this.lift?this.pos.clone().setY(this.pos.y+this.lift):this.pos,U=this.m.u*this.m.S,y=p.y,w=4*U;
  if(this.m.vrm&&this.m.g.visible&&!this.sl){const S=this.m.S,H=VSET.size*S,b=.2*H,h=.133*H;
   return [{head:false,x0:p.x-b,x1:p.x+b,z0:p.z-b,z1:p.z+b,y0:y,y1:y+H*.77},{head:true,x0:p.x-h,x1:p.x+h,z0:p.z-h,z1:p.z+h,y0:y+H*.77,y1:y+H*1.03}];}
  if(this.sl&&this.m.vrm){const S=this.m.S;return [{head:false,x0:p.x-.36*S,x1:p.x+.36*S,z0:p.z-.36*S,z1:p.z+.36*S,y0:y,y1:y+.41*VSET.size*S},{head:true,x0:p.x-.2*S,x1:p.x+.2*S,z0:p.z-.2*S,z1:p.z+.2*S,y0:y+.41*VSET.size*S,y1:y+.65*VSET.size*S}];}
  if(this.sl)return [{head:false,x0:p.x-w,x1:p.x+w,z0:p.z-w,z1:p.z+w,y0:y,y1:y+2.4*U},{head:true,x0:p.x-w,x1:p.x+w,z0:p.z-w,z1:p.z+w,y0:y+2.4*U,y1:y+4.2*U}];
  return [{head:false,x0:p.x-w,x1:p.x+w,z0:p.z-w,z1:p.z+w,y0:y,y1:y+5*U},
          {head:true,x0:p.x-w,x1:p.x+w,z0:p.z-w,z1:p.z+w,y0:y+5*U,y1:y+8*U}];}
}
let mixN=0;
/* ---------------- game state ---------------- */
const Game={mode:'surv',state:'menu',wave:0,queue:[],spawnT:0,breakT:0,score:0,kills:0,t:0,flowT:0};
let banT=0;
/* ---------------- shooting ---------------- */
const tmpV=new V3(),tmpD=new V3();
let hmT=0;
/* ---------------- 道具 ---------------- */
// 掉落：击杀概率掉落（？？？必掉），每清完一波空投补给
const ITEM={
 ammo:{name:'弹药箱',col:0xe0c050,w:30,icon:'ammo'},
 med:{name:'医疗包',col:0x3fd27a,w:28,icon:'med'},
 armor:{name:'护甲',col:0x4aa8ff,w:20,icon:'armor'},
 power:{name:'双倍伤害',col:0xff4a3a,w:10,icon:'x2'},
 speed:{name:'疾跑',col:0xffe14a,w:10,icon:'bolt'},
 shield:{name:'无敌护盾',col:0xc08bff,w:5,icon:'shield'},
 frag:{name:'手雷',col:0x7fae4a,w:10,icon:'frag'},
 molo:{name:'燃烧弹',col:0xff8a2a,w:9,icon:'fire'},
 bat:{name:'棒球棍',col:0xffffff,w:0,icon:'bat'}};
const BUFF={power:{t:12,label:'双倍伤害',col:'#ff6a5a'},speed:{t:12,label:'疾跑',col:'#ffe14a'},shield:{t:6,label:'无敌',col:'#c08bff'}};
const PB={power:0,speed:0,shield:0};
 // 各增益的结束时间（Game.t）
const buffOn=k=>Game.t<PB[k];
const ITEM_TEX={};
for(const k in ITEM)ITEM_TEX[k]=itemIcon(k);
const beamGeo=new THREE.CylinderGeometry(.05,.18,3,10,1,true);
/* ---------------- 投掷物：手雷 / 燃烧弹 ---------------- */
const flameTex=glowTex([[0,'rgba(255,246,200,1)'],[.3,'rgba(255,160,50,.85)'],[.7,'rgba(230,60,10,.35)'],[1,'rgba(200,30,0,0)']]);
const throws=[],fires=[],SCL=[];
const flameTri=(()=>{const [c,x]=mkC(128,256);const W=128,H=256;
 const path=(sc,yo)=>{x.beginPath();x.moveTo(W/2-52*sc,H-yo);x.bezierCurveTo(W/2-58*sc,H*.62,W/2-20*sc,H*.5,W/2-10*sc,H*.3);x.bezierCurveTo(W/2-6*sc,H*.18,W/2+4*sc,H*.1,W/2+2*sc,6);x.bezierCurveTo(W/2+14*sc,H*.2,W/2+14*sc,H*.34,W/2+26*sc,H*.5);x.bezierCurveTo(W/2+62*sc,H*.64,W/2+58*sc,H*.9,W/2+52*sc,H-yo);x.closePath();};
 let g=x.createLinearGradient(0,H,0,0);g.addColorStop(0,'rgba(255,150,40,.95)');g.addColorStop(.45,'rgba(255,110,20,.85)');g.addColorStop(1,'rgba(200,30,0,0)');x.fillStyle=g;path(1,2);x.fill();
 g=x.createLinearGradient(0,H,0,0);g.addColorStop(0,'rgba(255,250,200,1)');g.addColorStop(.5,'rgba(255,200,70,.9)');g.addColorStop(1,'rgba(255,140,30,0)');x.fillStyle=g;path(.55,10);x.fill();
 const t=new THREE.CanvasTexture(c);return t;})();
/* ===== 物理火焰：粒子带温度，浮力 + 湍流 + 向轴收拢 + 冷却变色（黑体色），整体自然呈火舌/锥形 ===== */
const FQN=5000,FQ={n:FQN,i:0,pos:new Float32Array(FQN*3).fill(-999),col:new Float32Array(FQN*4),siz:new Float32Array(FQN),vx:new Float32Array(FQN),vy:new Float32Array(FQN),vz:new Float32Array(FQN),age:new Float32Array(FQN).fill(9),max:new Float32Array(FQN).fill(1),bs:new Float32Array(FQN),ax:new Float32Array(FQN),az:new Float32Array(FQN),ph:new Float32Array(FQN)};
const FQM=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(FQ.pos,3));g.setAttribute('aC',new THREE.BufferAttribute(FQ.col,4));g.setAttribute('aS',new THREE.BufferAttribute(FQ.siz,1));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{sc:{value:600}},
  vertexShader:'attribute vec4 aC;attribute float aS;uniform float sc;varying vec4 vC;void main(){vC=aC;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(aS*sc/max(-mv.z,.3),0.,300.);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*5.5)*vC.a;if(a<.004)discard;gl_FragColor=vec4(vC.rgb,a);}'});
 const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=3;scene.add(p);return p;})();
const scorchTex=(()=>{const [c,x]=mkC(128,128);let g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(8,6,5,.9)');g.addColorStop(.55,'rgba(14,10,8,.7)');g.addColorStop(1,'rgba(14,10,8,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
 for(let i=0;i<26;i++){const a=Math.random()*6.283,r=22+Math.random()*30,rr=6+Math.random()*13;g=x.createRadialGradient(64+Math.cos(a)*r,64+Math.sin(a)*r,0,64+Math.cos(a)*r,64+Math.sin(a)*r,rr);g.addColorStop(0,'rgba(10,8,6,.5)');g.addColorStop(1,'rgba(10,8,6,0)');x.fillStyle=g;x.fillRect(0,0,128,128);}
 return new THREE.CanvasTexture(c);})();
const fireLights=[0,1].map(()=>{const l=new THREE.PointLight(lin(0xff7a2a),0,9,2);scene.add(l);return {l,busy:false};});
const nadeMat=new THREE.MeshStandardMaterial({color:lin(0x4d5a2c),roughness:.6,metalness:.3});
const bottleMat=new THREE.MeshStandardMaterial({color:lin(0x3f7a3a),roughness:.15,metalness:.1,transparent:true,opacity:.85});
let muzzleT=0;
let flT=0;
/* ---------------- enemy AI ---------------- */
const pEye=new V3();
/* ================= 爆破模式：部署病毒，摧毁 Claube 算力中心（虚构公司） ================= */
const DEMO={TDM:45,WIN:5,HALF:4,ROUND_T:120,PLANT_T:4,UPLOAD_T:40,PURGE_T:6,FREEZE_T:4};
const ALLY_NAMES=['小林','阿乐','子涵','小安','阿树','星野','小满','阿云','一诺','小川','阿远','青禾'];
const FEM_NAMES=['小雅','晴子','铃音','千夏','米娅','若溪','朵朵','小葵','诗织','安娜','雪乃','露露'];
const allies=[];
const D={rule:'bomb',respawn:[],pRes:0,over:false,map:'yard',side:'atk',round:0,us:0,them:0,roundT:0,freezeT:0,endT:0,plan:0,push:false,call:[0,0],noiseT:0,planted:null,uploadT:0,purgeT:0,purging:false,defuser:null,beepT:0,fAtk:null,fDef:null,
 virus:{state:'none',carrier:null,pos:new V3(),field:null,fetcher:null}};
const SPEC={on:false,delay:0,idx:0,look:new V3(),init:false};
const hDist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// 玩家在 AI 眼里也是一个"单位"
const PU={isPlayer:true,friend:true,name:'你',get team(){return D.side;},get alive(){return !P.dead;},get pos(){return P.pos;},vel:new V3(),eye(){return pEye.clone();}};
const RACK_TEX=(()=>{const [c,x]=mkC(128,256);x.fillStyle='#1c2024';x.fillRect(0,0,128,256);
 for(let y=10;y<240;y+=18){x.fillStyle='#2b3037';x.fillRect(8,y,112,14);x.fillStyle='#0d0f12';x.fillRect(12,y+3,58,8);for(let k=0;k<6;k++){x.fillStyle='#0a0a0a';x.fillRect(76+k*7,y+5,3,3);}}
 x.fillStyle='#e0792f';x.fillRect(8,244,112,6);return srgb(c);})();
const RACK_EM=(()=>{const [c,x]=mkC(128,256);x.fillStyle='#000';x.fillRect(0,0,128,256);
 for(let y=10;y<240;y+=18)for(let k=0;k<6;k++){x.fillStyle=Math.random()<.65?'#3dff8a':Math.random()<.6?'#3ad0ff':'#000';x.fillRect(76+k*7,y+5,3,3);}
 x.fillStyle='#ff9a50';x.fillRect(8,244,112,6);return srgb(c);})();
const groundMatOf=(cv,rough)=>new THREE.MeshStandardMaterial({map:tex(cv,14,14),bumpMap:tex(cv,14,14,false),bumpScale:.02,roughness:rough,metalness:0});
/* --- 灼热沙城（致敬 de_dust2）：北边 CT 家，南边 T 家，西 B 东 A，中路、A 大、A 小、B 洞 --- */
const sandWallMat=new THREE.MeshStandardMaterial({map:tex(sandWallTex()),roughness:.92,metalness:0});
const sandCapMat=new THREE.MeshStandardMaterial({color:lin(0xa98457),roughness:.9});
const SAND=cellMap({wallH:4.2,wallMat:sandWallMat,capMat:sandCapMat,
 open:[[1,1,6,7],[8,1,13,3],[7,2,7,3],[14,1,14,3],[15,1,20,7],     // B 点、CT 家、B 门、CT→A、A 点
  [10,4,11,5],[9,6,12,7],[10,8,11,14],[13,6,14,7],                 // 中门、CT 中、中路、A 小道
  [18,8,20,14],[19,15,19,15],[14,16,20,17],                        // A 大、大门、A 大外
  [4,17,17,20],[10,15,11,16],                                      // T 家、T 中
  [1,8,2,16],[1,17,3,20],[3,11,9,11]],                             // B 洞（上/下）
 lintels:[[7,2,7,3],[14,1,14,3],[19,15,19,15],[10,15,11,15],[10,5,11,5]],
 crates:[[0,-3,1],[18.6,-4,2],[9.6,-8,1],[10.9,-8,2],[18.5,-18.6,1],[-9.6,-18.6,2],[-19,-8,1],[-17.7,-8,1],[9,12,1],[-6,15.4,1],[6,19,2],[4.6,-19,1],[-17.5,1,1]],
 extra(g,bx){// 远处的土黄色房子
  for(let i=0;i<22;i++){const a=i/22*6.283+rand(-.1,.1),r=rand(30,62),w=rand(7,16),d=rand(7,16),h=rand(6,15);const m=new THREE.Mesh(uvBox(w,h,d,2,4.4),sandWallMat);
   m.position.set(Math.cos(a)*r,h/2,Math.sin(a)*r);m.rotation.y=rand(-.3,.3);m.receiveShadow=true;g.add(m);
   const cap=new THREE.Mesh(boxGeo,sandCapMat);cap.scale.set(w+.3,.3,d+.3);cap.position.set(m.position.x,h+.15,m.position.z);cap.rotation.y=m.rotation.y;g.add(cap);}
  // A 大门两扇敞开的木门
  const dm=new THREE.MeshStandardMaterial({color:lin(0x6b4a2a),roughness:.8});
  for(const s of [-1,1]){const m=new THREE.Mesh(boxGeo,dm);m.scale.set(.1,2.8,1.2);m.position.set(17+s*.95,1.4,10.62);m.rotation.y=-s*.45;m.castShadow=true;g.add(m);}}});
SAND.sites=[buildSite('A',15,-13,[[18.8,-14,.8,2.6],[14,-17.6,2.6,.8],[11.2,-11,.8,1.8]]),
 buildSite('B',-15,-13,[[-18.8,-14,.8,2.6],[-15,-17.6,2.6,.8],[-11.2,-11,.8,1.8]])];
SAND.atk=[[-1,17],[-3,17],[1,17],[-5,17],[3,17]];
SAND.def=[[1,-17],[-1,-17],[3,-17],[-3,-17],[5,-17]];
SAND.ground=groundMatOf(sandGroundTex(),.95);
SAND.name='灼热沙城';
/* --- 冰封电站：北边防守家，中庭反应堆，东西两条长廊 --- */
const snowWallMat=new THREE.MeshStandardMaterial({map:tex(snowWallTex()),roughness:.8,metalness:.1});
const snowCapMat=new THREE.MeshStandardMaterial({color:lin(0xf4f7fa),roughness:.7});
const SNOW=cellMap({wallH:4.6,wallMat:snowWallMat,capMat:snowCapMat,
 open:[[5,1,16,3],[15,4,20,10],[1,4,6,10],[8,6,13,13],[10,4,11,5],
  [5,17,16,20],[9,14,12,16],[2,11,4,18],[17,11,19,18],[14,8,14,9],[7,10,7,11]],
 lintels:[[10,4,11,4],[14,8,14,9],[7,10,7,11]],
 crates:[[-4,3,1],[4.5,-7.5,2],[11,-12.5,1],[-11,-12.5,1],[-13.5,4,1],[13.5,6,1],[0,10,1],[-3,18.6,1],[7,-19,1],[-8,-15.2,1]],
 extra(g,bx){// 中庭反应堆
  const core=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.75,7,24),new THREE.MeshStandardMaterial({color:lin(0x6f7a84),roughness:.45,metalness:.7}));core.position.set(0,3.5,-2);core.castShadow=core.receiveShadow=true;g.add(core);
  const ring=new THREE.MeshStandardMaterial({color:lin(0x0c2a33),emissive:lin(0x45e0ff),emissiveIntensity:2});
  for(const y of [1.2,3.4,5.6]){const r=new THREE.Mesh(new THREE.CylinderGeometry(1.78,1.78,.22,24),ring);r.position.set(0,y,-2);g.add(r);}
  bx.push({x0:-1.6,y0:0,z0:-3.6,x1:1.6,y1:7,z1:-.4});
  // 远处的冷却塔
  const tm=new THREE.MeshStandardMaterial({color:lin(0xb9c0c6),roughness:.9});
  for(const [x,z,s] of [[-48,-40,1],[40,-52,1.2],[62,10,.9],[-60,24,1.1]]){const t=new THREE.Mesh(new THREE.CylinderGeometry(7*s,10*s,28*s,28,1,true),tm);t.position.set(x,14*s,z);g.add(t);}
  // 管道
  const pm=new THREE.MeshStandardMaterial({color:lin(0x5c6b78),roughness:.5,metalness:.6});
  for(const [x,z,len] of [[-14,-19.5,8],[14,-19.5,8],[0,19.6,10]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,len,10),pm);p.rotation.z=Math.PI/2;p.position.set(x,3.4,z);g.add(p);}}});
SNOW.sites=[buildSite('A',14,-7,[[18.6,-8,.8,2.6],[14,-11.6,2.6,.8],[10.4,-3.5,.8,1.8]]),
 buildSite('B',-14,-7,[[-18.6,-8,.8,2.6],[-14,-11.6,2.6,.8],[-10.4,-3.5,.8,1.8]])];
SNOW.atk=[[1,17],[-1,17],[3,17],[-5,17],[5,17]];
SNOW.def=[[-1,-17],[1,-17],[-3,-17],[3,-17],[-5,-17]];
SNOW.ground=groundMatOf(snowGroundTex(),.8);
SNOW.name='冰封电站';
const CHEM=(()=>{const g=new THREE.Group();g.visible=false;scene.add(g);const bx=[];
 const M={wall:new THREE.MeshStandardMaterial({map:tex(chemWallTex()),roughness:.85}),
  plat:new THREE.MeshStandardMaterial({map:tex(concreteTex()),roughness:.9}),
  step:new THREE.MeshStandardMaterial({color:lin(0x5d6268),roughness:.5,metalness:.6}),
  cont:new THREE.MeshStandardMaterial({color:lin(0x2f6b66),roughness:.6,metalness:.35}),crate:crateMat};
 const railMat=new THREE.MeshStandardMaterial({color:lin(0xd9b12a),roughness:.5,metalness:.4});
 const add=(m,x,y,z)=>{m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m;};
 const box=(x0,z0,x1,z1,y0,y1,mat,walk,stack)=>{const w=x1-x0,h=y1-y0,d=z1-z0;
  if(mat==='crate'){const s=w;for(let k=0;k<(stack||1);k++){const m=new THREE.Mesh(boxGeo,crateMat);m.scale.set(s,s,s);add(m,(x0+x1)/2,k*s+s/2,(z0+z1)/2);}}
  else if(mat)add(new THREE.Mesh(uvBox(w,h,d,2,mat==='wall'?4.4:2),M[mat]),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
  const b={x0,y0,z0,x1,y1,z1};if(walk)b.walk=true;bx.push(b);return b;};
 const plat=(x0,z0,x1,z1,h)=>box(x0,z0,x1,z1,0,h,'plat',true);
 const stairs=(x,z,dx,dz,w0,w1,n,h0)=>{for(let k=0;k<n;k++){const t=h0+.4*(k+1);
  if(dx){const a=x+dx*k,b=x+dx*(k+1);box(Math.min(a,b),w0,Math.max(a,b),w1,0,t,'step',true);}
  else{const a=z+dz*k,b=z+dz*(k+1);box(w0,Math.min(a,b),w1,Math.max(a,b),0,t,'step',true);}}};
 const rail=(x0,z0,x1,z1,h)=>{box(x0,z0,x1,z1,h,h+1.05,null);const lx=x1-x0,lz=z1-z0,along=lx>=lz,len=along?lx:lz;
  for(const y of [h+1,h+.52]){const m=new THREE.Mesh(boxGeo,railMat);m.scale.set(along?len:.07,.07,along?.07:len);add(m,(x0+x1)/2,y,(z0+z1)/2);}
  const n=Math.max(1,Math.round(len/1.5));for(let k=0;k<=n;k++){const m=new THREE.Mesh(boxGeo,railMat);m.scale.set(.07,1.05,.07);const f=k/n;add(m,along?x0+lx*f:(x0+x1)/2,h+.52,along?(z0+z1)/2:z0+lz*f);}};
 const tankM=new THREE.MeshStandardMaterial({color:lin(0x8a9a8e),roughness:.4,metalness:.6}),glowM=new THREE.MeshStandardMaterial({color:lin(0x0d2a10),emissive:lin(0x5dff4a),emissiveIntensity:1.8});
 const deco=(k,x,z)=>{if(k==='tank'){add(new THREE.Mesh(new THREE.CylinderGeometry(1.95,1.95,6.5,24),tankM),x,3.25,z);add(new THREE.Mesh(new THREE.CylinderGeometry(1.98,1.98,.3,24),glowM),x,2.2,z);
   const cap=add(new THREE.Mesh(new THREE.SphereGeometry(1.95,20,10,0,Math.PI*2,0,Math.PI/2),tankM),x,6.5,z);cap.scale.y=.4;}
  else{const p=new THREE.Mesh(boxGeo,darkSteel);p.scale.set(.2,5,.2);add(p,x,2.5,z);const h=new THREE.Mesh(boxGeo,glowM);h.scale.set(.9,.18,.4);h.position.set(x,5,z);g.add(h);}};
 const L=chemLayout(box,plat,stairs,rail,deco);
 // 远处的烟囱
 const sm=new THREE.MeshStandardMaterial({color:lin(0x3c403c),roughness:.9});
 for(const [x,z,h] of [[-50,-44,40],[46,-56,34],[64,8,30],[-62,30,36],[10,70,28]]){const c=new THREE.Mesh(new THREE.CylinderGeometry(2.2,3.4,h,16),sm);c.position.set(x,h/2,z);g.add(c);
  const r=new THREE.Mesh(new THREE.CylinderGeometry(2.3,2.3,.6,16),glowM);r.position.set(x,h-2,z);g.add(r);}
 return {group:g,boxes:bx,r:L.R,name:'生化工厂',sites:[],atk:L.hs,def:L.hs,zsp:L.zsp,camp:L.camp,ground:groundMatOf(chemGroundTex(),.92)};})();
/* ================= 暴风雪 · 试验战场（雪地高度场：挖洞、战壕、脚印）================= */
const HF_N=320,HF_H=120,HF_C=.75,HF_W=321,HFD=new Float32Array(HF_W*HF_W);
let hfPos=null,hfNor=null,hfDirty=null,navDirtyT=0;
let FPCTX=null,FPTS=1024,FPTEX=null,fpDirty=false,fpUpT=0,fpFadeT=0;
let FPC1='rgba(88,106,138,.6)',FPC2='rgba(238,243,250,.04)';
const FP=[];
let FLAGS=[],NODIG=null,NOMASK=null;
// 雪块：高画质下才有物理的碎雪
const SCH=[];
let schI=0;
/* ===== 极致画质：碎块物理 / 火焰 / 融水流淌 ===== */
const PCH=[];
let pchI=0;
const PCM={snow:new THREE.MeshStandardMaterial({color:0xf4f8ff,roughness:.9}),dirt:new THREE.MeshStandardMaterial({color:lin(0x6b5a44),roughness:1}),metal:new THREE.MeshStandardMaterial({color:lin(0x3a3d42),roughness:.5,metalness:.6})};
const FIRE=[];
let fireI=0;
const WN=700,WPS=new Float32Array(WN*3).fill(-999),WVL=new Float32Array(WN*3),WLF=new Float32Array(WN),WEM=[];
let wI=0;
const WTR=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(WPS,3));const p=new THREE.Points(g,new THREE.PointsMaterial({color:0x9fd2ff,size:.14,transparent:true,opacity:.75,depthWrite:false}));p.frustumCulled=false;p.visible=false;scene.add(p);return p;})();
/* 布娃娃：每个身体部件是一个Verlet质点，部件间保持初始距离（关节），带地面/建筑碰撞、摩擦、角速度、休眠 */
const RAGS=[];
/* ===== 冲击波屏幕扭曲：爆炸时把场景渲染到离屏纹理，用环形波前扭曲后再画到屏幕（只在有冲击波时启用，平时零开销） ===== */
const SHK=[];
let shkRT=null,shkQ=null;
/* ===== 光线追踪（屏幕空间）：逐像素在深度图里发射光线，算环境遮蔽、一次间接反光、接触阴影和地面反射。默认关闭 ===== */
const RTX={on:false,w:0,h:0,A:null,B:null,m1:null,m2:null,q:null,scene:null,cam:null};
try{RTX.on=localStorage.getItem('hgs-rtx')==='1';}catch(e){}
const RT_HEAD=`uniform sampler2D tD,tC;uniform mat4 P,IP;uniform vec2 px;varying vec2 vUv;
float dep(vec2 u){return texture2D(tD,u).x;}
vec3 vpos(vec2 u,float d){vec4 p=IP*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}
vec3 vpos(vec2 u){return vpos(u,dep(u));}
vec3 vnorm(vec2 u,vec3 p){vec3 r=vpos(u+vec2(px.x,0.))-p,l=p-vpos(u-vec2(px.x,0.)),t=vpos(u+vec2(0.,px.y))-p,b=p-vpos(u-vec2(0.,px.y));
 return normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
/* 沿一条光线走，返回是否打中（打中时给出屏幕坐标） */
bool march(vec3 o,vec3 dir,float len,int steps,float jit,float thick,out vec2 hit){
 for(int i=0;i<32;i++){if(i>=steps)break;float k=(float(i)+jit)/float(steps);vec3 q=o+dir*len*(k*k*.6+k*.4);vec4 c=P*vec4(q,1.);if(c.w<=0.)return false;vec2 u=c.xy/c.w*.5+.5;
  if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return false;float d=dep(u);if(d>=1.)continue;float dz=vpos(u,d).z-q.z;if(dz>.02&&dz<thick){hit=u;return true;}}
 return false;}`;
const RT_F1=RT_HEAD+`uniform vec3 L;uniform float sunK;
void main(){float d=dep(vUv);if(d>=1.){gl_FragColor=vec4(0.,0.,0.,1.);return;}vec3 p=vpos(vUv,d),n=vnorm(vUv,p);float j=ign(gl_FragCoord.xy);
 vec3 t=normalize(cross(abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),n)),b=cross(n,t);float occ=0.;vec3 gi=vec3(0.);vec2 h;
 for(int i=0;i<RAYS;i++){float u=(float(i)+fract(j*7.13))/float(RAYS),a=6.2831853*(float(i)*.618034+j),r=sqrt(u);
  vec3 dir=t*(cos(a)*r)+b*(sin(a)*r)+n*sqrt(1.-u);
  if(march(p+n*.035,dir,1.5,8,fract(j+float(i)*.37),.6,h)){float w=1.-clamp(distance(vpos(h),p)/1.7,0.,1.);occ+=w;vec3 c=texture2D(tC,h).rgb;gi+=c*c*w;}}
 occ/=float(RAYS);gi/=float(RAYS);
 float sh=0.;if(sunK>0.&&dot(n,L)>.05&&march(p+n*.03,normalize(L+(t*(j-.5)+b*(fract(j*5.7)-.5))*.08),1.6,20,j,.45,h))sh=sunK;
 gl_FragColor=vec4(sqrt(gi),clamp(1.-occ*1.25,0.,1.)*(1.-sh));}`;
const RT_F2=RT_HEAD+`uniform sampler2D tL;uniform vec3 UP;uniform float camY;
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec3 c=texture2D(tC,vUv).rgb;
 /* 边缘抗锯齿 */
 vec3 n1=texture2D(tC,vUv+px*vec2(-.5,.5)).rgb,n2=texture2D(tC,vUv+px*vec2(.5,.5)).rgb,n3=texture2D(tC,vUv+px*vec2(-.5,-.5)).rgb,n4=texture2D(tC,vUv+px*vec2(.5,-.5)).rgb;
 float l0=lum(c),mx=max(l0,max(max(lum(n1),lum(n2)),max(lum(n3),lum(n4)))),mn=min(l0,min(min(lum(n1),lum(n2)),min(lum(n3),lum(n4))));if(mx-mn>.08)c=c*.4+(n1+n2+n3+n4)*.15;
 float d=dep(vUv);if(d>=1.){gl_FragColor=vec4(c,1.);return;}vec3 p=vpos(vUv,d),n=vnorm(vUv,p);
 /* 按深度做降噪 */
 vec4 acc=vec4(0.);float W=0.;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec2 u=vUv+vec2(float(x),float(y))*px*1.7;float w=exp(-abs(vpos(u).z-p.z)*14./max(1.,-p.z*.25))*exp(-float(x*x+y*y)*.22);vec4 s=texture2D(tL,u);s.rgb*=s.rgb;acc+=s*w;W+=w;}
 acc/=max(W,1e-4);
 vec3 base=c*c;vec3 col=base*mix(.34,1.04,acc.a)+acc.rgb*(base*2.2+.035)*1.15;
 /* 只让地面反射（箱顶像镜子很怪） */
 float up=dot(n,UP);if(up>.85&&camY+dot(p,UP)<.35){vec3 v=normalize(p),r=reflect(v,n);vec2 h;if(march(p+n*.04,r,9.,32,ign(gl_FragCoord.xy),.9,h)){float f=.12+.6*pow(1.-max(dot(-v,n),0.),3.);
   vec2 e=smoothstep(0.,.12,h)*smoothstep(0.,.12,1.-h);vec3 rc=(texture2D(tC,h).rgb+texture2D(tC,h+px*2.).rgb+texture2D(tC,h-px*2.).rgb+texture2D(tC,h+px*vec2(2.,-2.)).rgb)*.25;col=mix(col,rc*rc,f*e.x*e.y);}}
 gl_FragColor=vec4(sqrt(col),1.);}`;
$('rtx').checked=RTX.on;
$('rtx').addEventListener('change',()=>{RTX.on=$('rtx').checked;try{localStorage.setItem('hgs-rtx',RTX.on?'1':'0');}catch(e){}});
/* ---------------- 主菜单音乐盒（程序合成，默认不放） ---------------- */
const BGC=[[110,164.8,220,261.6],[87.3,130.8,174.6,220],[73.4,110,146.8,174.6],[82.4,123.5,164.8,220]],BGS=[220,261.6,293.7,329.6,392,440,523.3,587.3];
/* 以后加曲子就往这里添一项：len 是一段的秒数，play 排一段到 out 上 */
const MB_TRACKS=[{id:'port',n:'夜港',d:'低沉的长和弦，零星几个拨弦音',len:6,play:(ctx,t0,i,out)=>bgmChord(ctx,t0,BGC[i%4],6,out)}];
/* 用户给的 ABC 谱：每小节 [起点(十六分),时值,MIDI音高]，三轨依次是旋律、低音、鼓 */
const MB_SONG=[[[[0,2,81],[2,2,78],[4,3,76],[7,3,81],[10,4,78],[14,2,88]],[[0,2,81],[2,2,78],[4,3,76],[7,3,81],[10,6,78]],[[0,2,88],[2,2,81],[4,2,78],[6,3,88],[9,3,81],[12,4,78]],[[0,2,88],[2,2,81],[4,2,78],[6,3,88],[10,2,81],[12,4,78]],[[0,2,81],[2,2,78],[4,3,76],[7,3,81],[10,4,78],[14,2,88]],[[0,2,81],[2,2,78],[4,3,76],[7,3,81],[10,6,78]],[[0,2,88],[2,2,81],[4,2,78],[6,3,88],[9,3,81],[12,4,78]],[[0,2,88],[2,2,81],[4,2,78],[6,3,88],[10,2,81],[12,4,78]],[],[[0,2,81],[2,2,78],[4,3,76],[7,3,81],[10,4,78],[14,2,88]],[[0,2,81],[2,2,78],[4,3,76],[7,3,81],[10,6,78]],[[0,2,88],[2,2,81],[4,2,78],[6,3,88],[9,3,81],[12,4,78]],[[0,2,88],[2,2,81],[4,2,78],[6,3,88],[10,2,81],[12,4,78]],[[0,2,81],[2,2,78],[4,3,76],[7,3,81],[10,4,78],[14,2,88]],[[0,2,81],[2,2,78],[4,3,76],[7,3,81],[10,6,78]],[[0,2,88],[2,2,81],[4,2,78],[6,3,88],[9,3,81],[12,4,78]],[[0,2,88],[2,2,81],[4,2,78],[6,3,88],[10,2,81],[12,4,78]],[[0,2,81],[2,2,78],[4,3,76],[7,3,81],[10,4,78],[14,2,88]],[[0,2,81],[2,2,78],[4,3,76],[7,3,81],[10,6,78]],[[0,2,88],[2,2,81],[4,2,78],[6,3,88],[9,3,81],[12,4,78]],[[0,2,88],[2,2,81],[4,2,78],[6,3,88],[10,2,81],[12,4,78]],[[0,2,81],[2,2,78],[4,3,76],[7,3,81],[10,4,78],[14,2,88]],[[0,2,81],[2,2,78],[4,3,76],[7,3,81],[10,6,78]],[[0,2,88],[2,2,81],[4,2,78],[6,3,88],[9,3,81],[12,4,78]],[[0,2,88],[2,2,81],[4,2,78],[6,3,88],[10,2,81],[12,4,78]],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[[2,2,42],[6,2,42],[10,2,42],[14,2,42]],[[2,2,42],[6,2,42],[10,2,42],[14,2,42]],[[2,2,45],[6,2,45],[10,2,45],[14,2,45]],[[2,2,45],[6,2,45],[10,2,45],[14,2,45]],[],[[2,2,42],[6,2,42],[10,2,42],[14,2,42]],[[2,2,42],[6,2,42],[10,2,42],[14,2,42]],[[2,2,45],[6,2,45],[10,2,45],[14,2,45]],[[2,2,45],[6,2,45],[10,2,45],[14,2,45]],[[2,2,42],[6,2,42],[10,2,42],[14,2,42]],[[2,2,42],[6,2,42],[10,2,42],[14,2,42]],[[2,2,45],[6,2,45],[10,2,45],[14,2,45]],[[2,2,45],[6,2,45],[10,2,45],[14,2,45]],[],[],[],[],[[2,2,42],[6,2,42],[10,2,42],[14,2,42]],[[2,2,42],[6,2,42],[10,2,42],[14,2,42]],[[2,2,45],[6,2,45],[10,2,45],[14,2,45]],[[2,2,45],[6,2,45],[10,2,45],[14,2,45]],[[2,2,42],[6,2,42],[10,2,42],[14,2,42]],[[2,2,42],[6,2,42],[10,2,42],[14,2,42]],[[2,2,45],[6,2,45],[10,2,45],[14,2,45]],[[2,2,45],[6,2,45],[10,2,45],[14,2,45]],[[2,2,42],[6,2,42],[10,2,42],[14,2,42]],[[2,2,42],[6,2,42],[10,2,42],[14,2,42]],[[2,2,45],[6,2,45],[10,2,45],[14,2,45]],[[2,2,45],[6,2,45],[10,2,45],[14,2,45]],[[2,2,42],[6,2,42],[10,2,42],[14,2,42]],[[2,2,42],[6,2,42],[10,2,42],[14,2,42]],[[2,2,45],[6,2,45],[10,2,45],[14,2,45]],[[2,2,45],[6,2,45],[10,2,45],[14,2,45]],[[2,2,42],[6,2,42],[10,2,42],[14,2,42]],[[2,2,42],[6,2,42],[10,2,42],[14,2,42]],[[2,2,45],[6,2,45],[10,2,45],[14,2,45]],[[2,2,45],[6,2,45],[10,2,45],[14,2,45]],[]],[[[0,4,36],[4,4,36],[8,4,36],[12,4,36]],[[0,4,36],[4,4,36],[8,4,36],[12,4,36]],[[0,4,36],[4,4,36],[8,4,36],[12,4,36]],[[0,4,36],[4,4,36],[8,4,36],[12,4,36]],[[0,2,36],[2,2,42],[4,2,36],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[14,2,42]],[],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[],[],[],[],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,2,36],[2,2,42],[4,2,36],[4,2,39],[6,2,42],[8,2,36],[10,2,42],[12,2,36],[12,2,39],[14,2,42]],[[0,4,36]]]];
let MB_NZ=null;
const MB_STEP=60/116/4;
MB_TRACKS.push({id:'full',n:'背景音乐 完整版',d:'扒谱版 · 带鼓点 · 一遍约 1 分半',len:16*MB_STEP,play:(ctx,t0,i,out)=>{const bar=i%MB_SONG[0].length;
 for(let v=0;v<3;v++)for(const [at,d,p] of MB_SONG[v][bar]){const t=t0+at*MB_STEP;if(v===2)mbHit(ctx,out,t,p);else mbNote(ctx,out,t,d*MB_STEP,p,v===1);}}});
const MB={cur:'',g:null,gid:'',t:0,i:0};
try{MB.cur=localStorage.getItem('hgs-mbox')||'';}catch(e){}
const mbTrack=()=>MB_TRACKS.find(t=>t.id===MB.cur);
{const iv=setInterval(mbTick,400);if(iv&&iv.unref)iv.unref();
 $('mbOpen').addEventListener('click',()=>{mbDraw();openPanel('mboxPanel');});
 // 浏览器要等一次点击才肯出声
 const go=()=>{if(MB.cur){initAudio();mbTick();}};addEventListener('pointerdown',go,{once:true});addEventListener('keydown',go,{once:true});}
const HEAT=[];
/* ---------- 极致画质：物理烟雾（浮力 / 风 / 湍流 / 阻力 / 地面与掩体碰撞） ---------- */
const SMK={N:150,L:[],i:0,am:0,cur:-1,n:0,t:-9,wt:0,mt:0};
const SNOW_MAT=new THREE.MeshStandardMaterial({color:0xf6f9ff,roughness:.95});
const mkSnow=(kind)=>{
 const g=new THREE.Group();g.visible=false;scene.add(g);const bx=[];
 const BX=(x0,y0,z0,x1,y1,z1,walk)=>{const b={x0,y0,z0,x1,y1,z1};if(walk)b.walk=true;bx.push(b);return b;};
 const woodMat=new THREE.MeshStandardMaterial({color:lin(0x6e4b2c),roughness:.9}),floorMat=new THREE.MeshStandardMaterial({color:lin(0x8a6a44),roughness:.9}),darkMat=new THREE.MeshStandardMaterial({color:lin(0x2f4a3a),roughness:.9}),sandMat=new THREE.MeshStandardMaterial({color:lin(0xb9b4a0),roughness:1});
 const bm=(x0,y0,z0,x1,y1,z1,mat,col,walk)=>{const m=new THREE.Mesh(boxGeo,mat);m.scale.set(x1-x0,y1-y0,z1-z0);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.castShadow=m.receiveShadow=true;g.add(m);if(col!==false)BX(x0,y0,z0,x1,y1,z1,walk);return m;};
 // 雪面
 const geo=new THREE.PlaneGeometry(HF_H*2,HF_H*2,HF_N,HF_N);geo.rotateX(-Math.PI/2);hfPos=geo.attributes.position;hfNor=geo.attributes.normal;
 FPTS=+$('gfx').value>=3?4096:+$('gfx').value>=2?2048:1024;const [fc,fx]=mkC(FPTS,FPTS);FPCTX=fx;FPTEX=tex(fc,1,1,true);const myTS=FPTS,myTEX=FPTEX;
 const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:FPTEX,roughness:.96,metalness:0}));mesh.receiveShadow=true;mesh.frustumCulled=false;g.add(mesh);
 const far=new THREE.Mesh(new THREE.PlaneGeometry(700,700),new THREE.MeshStandardMaterial({color:lin(0xdfe7f2),roughness:1}));far.rotation.x=-Math.PI/2;far.position.y=-1.9;g.add(far);
 function paintBase(){fx.fillStyle='#eef3fa';fx.fillRect(0,0,FPTS,FPTS);for(let i=0;i<60;i++){const x=Math.random()*FPTS,y=Math.random()*FPTS,r=rand(.04,.12)*FPTS,gr=fx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(170,192,220,.16)');gr.addColorStop(1,'rgba(170,192,220,0)');fx.fillStyle=gr;fx.fillRect(x-r,y-r,r*2,r*2);}
  speck(fx,FPTS,FPTS,Math.min(30000,FPTS*FPTS/120)|0,.05,true);FPTEX.needsUpdate=true;}
 function carve(x0,x1,zc,w,depth,ramp,sh){for(let j=0;j<HF_W;j++){const z=-HF_H+j*HF_C,dz=Math.abs(z-zc);if(dz>w/2+sh)continue;let a=clamp((w/2+sh-dz)/sh,0,1);a=a*a*(3-2*a);
   for(let i=0;i<HF_W;i++){const x=-HF_H+i*HF_C;if(x<x0||x>x1)continue;let b=clamp(Math.min(x-x0,x1-x)/ramp,0,1);b=b*b*(3-2*b);const k=j*HF_W+i;HFD[k]=Math.min(HFD[k],-depth*a*b);}}}
 function syncAll(){for(let k=0;k<HF_W*HF_W;k++)hfPos.array[k*3+1]=HFD[k];hfPos.needsUpdate=true;geo.computeVertexNormals();hfNor.needsUpdate=true;}
 if(kind==='mian')return (function(){
 FLAGS=[];const myFlags=FLAGS;
 const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
 const FL=[['A1',-62,36],['A2',-66,0],['A3',-62,-36],['B',0,0],['C',60,42],['E',60,-42]];
 const HQ=[[0,94],[0,-94]];
 // 丘陵 [x, z, 半径, 高]；坡度都压在能走上去的范围内
 const MND=[[0,0,36,7],[-24,52,22,4.5],[24,-52,22,4.5],[-24,-52,22,4.5],[24,52,22,4.5],[38,0,18,3.6],[92,0,28,7],[-100,58,24,6],[-100,-58,24,6],[-4,40,15,2.6],[4,-40,15,2.6],[88,78,26,6],[88,-78,26,6]];
 const FLT=[[-66,0,27,56],[60,42,24,18],[60,-42,24,18],[0,94,20,9],[0,-94,20,9]];
 function shape(){for(let j=0;j<HF_W;j++){const z=-HF_H+j*HF_C;for(let i=0;i<HF_W;i++){const x=-HF_H+i*HF_C;let h=0;
   for(const m of MND){const d=Math.hypot(x-m[0],z-m[1])/m[2];if(d<1)h=Math.max(h,m[3]*sm(1,.3,d));}
   if(h>0)h+=(Math.sin(x*.23+z*.11)*.22+Math.sin(x*.09-z*.31)*.16)*sm(0,2,h)*sm(9,16,Math.hypot(x,z));
   for(const f of FLT){const dd=Math.hypot(Math.max(0,Math.abs(x-f[0])-f[2]),Math.max(0,Math.abs(z-f[1])-f[3]));if(dd<6)h*=sm(0,6,dd);}
   HFD[j*HF_W+i]=Math.max(0,h);}}}
 shape();syncAll();
 const M=(c,r,mt)=>new THREE.MeshStandardMaterial({color:lin(c),roughness:r||.85,metalness:mt||0});
 const wall=M(0x9a9f9c),wall2=M(0x8a6f58),roof=M(0x4a5258),shelf=M(0x3c4650,.6,.3),crate=M(0x8a6a3e),rock=M(0x8b8272,.95),leaf=M(0x4d6b3a),step=M(0x777f86),lamp=new THREE.MeshBasicMaterial({color:lin(0xffe6b0)});
 const CC=CONTAINER_COLORS.map(c=>M(parseInt(c.slice(1),16),.7,.2));
 let seed=23;const rn=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 // 仓库：四面开门，里面有货架和箱子；mez=带二层平台和楼梯
 const ROOMS=[];
 function house(x0,z0,x1,z1,H,mat,mez){const t=.4,cx=(x0+x1)/2,cz=(z0+z1)/2,D2=2.1,DH=3.2;ROOMS.push([x0,z0,x1,z1]);
  for(const z of [z0,z1-t]){bm(x0,0,z,cx-D2,H,z+t,mat);bm(cx+D2,0,z,x1,H,z+t,mat);bm(cx-D2,DH,z,cx+D2,H,z+t,mat);}
  for(const x of [x0,x1-t]){bm(x,0,z0+t,x+t,H,cz-D2,mat);bm(x,0,cz+D2,x+t,H,z1-t,mat);bm(x,DH,cz-D2,x+t,H,cz+D2,mat);}
  bm(x0-.3,H,z0-.3,x1+.3,H+.3,z1+.3,roof,true,true);
  bm(cx-1.5,H-.2,cz-.2,cx+1.5,H-.1,cz+.2,lamp,false);
  for(let x=x0+3.2;x<x1-3.5;x+=4.4){if(Math.abs(x+.5-cx)<2.6)continue;bm(x,0,z0+3,x+1,2.2,cz-2.6,shelf);bm(x,0,cz+2.6,x+1,2.2,z1-3,shelf);}
  for(let k=0;k<3;k++){const x=x0+1+rn()*(x1-x0-3),z=rn()<.5?z0+.8:z1-2;if(Math.abs(x+.6-cx)<3.2)continue;bm(x,0,z,x+1.2,1.1,z+1.2,crate,true,true);}
  if(mez){bm(x0+t,3.2,z0+t,x0+3.6,3.5,z1-t,step,true,true);for(let k=0;k<8;k++)bm(x0+3.6+k*.55,0,z1-t-1.8,x0+4.15+k*.55,3.5-(k+1)*.4,z1-t,step,true,true);bm(x0+3.5,3.5,z0+t,x0+3.6,4.5,z1-t-2,shelf,false);}}
 // A 区仓库群
 house(-90,22,-73,48,6.4,wall,true);house(-54,14,-40,30,5.4,wall2);house(-90,-13,-76,13,6,wall2,true);house(-54,-30,-40,-14,5.4,wall);house(-90,-48,-73,-22,6.4,wall,true);house(-56,42,-42,52,4.6,wall);house(-56,-52,-42,-42,4.6,wall2);
 // C / E 的仓库（南北对称）
 for(const s of [1,-1]){const Z=(a,b)=>s>0?[a,b]:[-b,-a];let p=Z(47,58);house(70,p[0]-14,84,p[1]-2,5.6,wall,true);p=Z(26,34);house(42,p[0],54,p[1],4.4,wall2);}
 // 集装箱与箱子
 const EX=[...ROOMS.map(r=>[r[0]-2,r[1]-2,r[2]+2,r[3]+2]),...FL.map(f=>[f[1]-7,f[2]-7,f[1]+7,f[2]+7]),[-14,80,14,104],[-14,-104,14,-80]];
 const hit=(a,b,m)=>a[0]-m<b[2]&&a[2]+m>b[0]&&a[1]-m<b[3]&&a[3]+m>b[1];
 function scatter(n,x0,x1,z0,z1){for(let i=0,k=0;i<600&&k<n;i++){const x=x0+rn()*(x1-x0),z=z0+rn()*(z1-z0),rot=rn()<.5,hx=rot?1.25:3.05,hz=rot?3.05:1.25,r=[x-hx,z-hz,x+hx,z+hz];
   if(EX.some(e=>hit(r,e,1.4))||hfAt(x,z)>.3)continue;EX.push(r);const m=CC[(rn()*CC.length)|0];bm(r[0],0,r[1],r[2],2.6,r[3],m);if(rn()<.35)bm(r[0],2.6,r[1],r[2],5.2,r[3],CC[(rn()*CC.length)|0]);k++;}}
 scatter(16,-94,-36,-56,56);scatter(7,36,86,24,62);scatter(7,36,86,-62,-24);scatter(8,-30,30,60,78);scatter(8,-30,30,-78,-60);
 // 树和石头
 for(let i=0,n=0;i<1500&&n<90;i++){const x=(rn()-.5)*210,z=(rn()-.5)*210,r=[x-1,z-1,x+1,z+1];if(EX.some(e=>hit(r,e,2)))continue;const b=hfAt(x,z);EX.push(r);
  if(n%3){bm(x-.22,b-.2,z-.22,x+.22,b+2.4,z+.22,crate);const c=new THREE.Mesh(new THREE.ConeGeometry(1.6,3.6,7),leaf);c.position.set(x,b+3.8,z);c.castShadow=true;g.add(c);}
  else{const w=.7+rn()*1.1;bm(x-w,b-.4,z-w,x+w,b+.9+rn()*1.2,z+w,rock,true,true);}n++;}
 // 旗点
 for(const [nm,x,z] of FL){const y=hfAt(x,z),pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,5,8),shelf);pole.position.set(x,y+2.5,z);g.add(pole);
  const mat=new THREE.MeshStandardMaterial({color:0xeeeeee,roughness:.8,side:THREE.DoubleSide}),ban=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.2),mat);ban.position.set(x+.95,y+4.2,z);g.add(ban);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,70,10,1,true),new THREE.MeshBasicMaterial({color:0xeeeeee,transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide,fog:false}));beam.position.set(x,y+35,z);g.add(beam);
  myFlags.push({name:nm,sec:nm[0],x,z,y,v:new V3(x,0,z),own:0,real:0,prog:0,f:null,mat,ban,beam,pn:0,en:0,an:0,dn:0,lock:false,val:0});
  const sb=(a,b,c,d)=>bm(a,y-.3,b,c,y+1,d,sandMat);sb(x-2,z+3.4,x+2,z+4.2);sb(x-2,z-4.2,x+2,z-3.4);}
 // 补给站：步兵（弹药箱）与载具（黄圈）
 const sup=[];
 const inf=(x,z)=>{const y=hfAt(x,z);bm(x-.7,y-.2,z-.45,x+.7,y+.8,z+.45,M(0x3f6b45),true,true);for(let k=-1;k<=1;k++){const b=new THREE.Mesh(boxGeo,lamp);b.scale.set(.12,.34,.02);b.position.set(x+k*.25,y+.45,z+.47);g.add(b);}sup.push({type:'inf',x,z});};
 const veh=(x,z)=>{const y=hfAt(x,z);const r=new THREE.Mesh(new THREE.RingGeometry(3.2,3.8,32),new THREE.MeshBasicMaterial({color:0xffc830,side:THREE.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.set(x,y+.09,z);g.add(r);bm(x+4,y-.2,z-.5,x+5,y+1.5,z+.5,M(0xc79a2a),true);sup.push({type:'veh',x,z});};
 for(const f of FL)inf(f[1]+5.2,f[2]+1.6);
 for(const s of [1,-1]){inf(-9,s*90);veh(11,s*88);}veh(-34,0);veh(46,42);veh(46,-42);
 function paintBase(){fx.fillStyle='#8f9a62';fx.fillRect(0,0,FPTS,FPTS);for(let i=0;i<110;i++){const x=Math.random()*FPTS,y=Math.random()*FPTS,r=rand(.03,.1)*FPTS,gr=fx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,i%2?'rgba(120,96,60,.3)':'rgba(168,178,110,.24)');gr.addColorStop(1,'rgba(0,0,0,0)');fx.fillStyle=gr;fx.fillRect(x-r,y-r,r*2,r*2);}
  const k=FPTS/(HF_H*2),P2=v=>(v+HF_H)*k;fx.fillStyle='#8a857a';for(const f of [FLT[0],FLT[1],FLT[2]])fx.fillRect(P2(f[0]-f[2]),P2(f[1]-f[3]),f[2]*2*k,f[3]*2*k);
  speck(fx,FPTS,FPTS,Math.min(30000,FPTS*FPTS/120)|0,.07,true);FPTEX.needsUpdate=true;}
 far.material.color.copy(lin(0x7d8858));
 const mk=z=>{const a=[];for(let k=0;k<12;k++)a.push([-9+(k%6)*3.6,z+(k<6?-1.6:1.6)]);return a;};
 const api={group:g,boxes:bx,r:114,name:'丘陵货场',sites:[],atk:mk(96),def:mk(-96),ground:null,snow:true,sandy:true,shovels:[],flags:myFlags,sup,hq:HQ,
  bind(){hfPos=geo.attributes.position;hfNor=geo.attributes.normal;FPCTX=fx;FPTEX=myTEX;FPTS=myTS;FLAGS=myFlags;NODIG=ROOMS.map(r=>[r[0]-1,r[1]-1,r[2]+1,r[3]+1]);FPC1='rgba(90,72,44,.5)';FPC2='rgba(150,130,90,.05)';},
  reset(){shape();syncAll();hfDirty=null;FP.length=0;paintBase();navDirtyT=0;for(const f of myFlags){f.own=0;f.prog=0;f.mat.color.setHex(0xeeeeee);f.beam.material.color.setHex(0xeeeeee);}},
  relief(){if(api._rel)return api._rel;const [c,x]=mkC(HF_W,HF_W),im=x.createImageData(HF_W,HF_W);
   for(let j=0;j<HF_W;j++)for(let i=0;i<HF_W;i++){const wx=-HF_H+i*HF_C,wz=-HF_H+j*HF_C,h=HFD[j*HF_W+i];let r=84+h*15,gg=100+h*13,b=62+h*10;for(const R of ROOMS)if(wx>R[0]&&wx<R[2]&&wz>R[1]&&wz<R[3]){r=150;gg=154;b=160;}
    const k=(j*HF_W+i)*4;im.data[k]=r;im.data[k+1]=gg;im.data[k+2]=b;im.data[k+3]=255;}
   x.putImageData(im,0,0);return api._rel=c;}};
 return api;})();
  if(kind==='rail')return (function(){
 FLAGS=[];const myFlags=FLAGS;
 const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
 const inZ=(x,z)=>{if(Math.abs(x)>108)return false;const az=Math.abs(z);if(az>=52&&az<=110)return true;return az<52&&Math.abs(x-1.43*z)<=26;};
 const FL=[['A1',-34,66,'A'],['A2',34,98,'A'],['B1',30,22,'B'],['B2',-6,-4,'B'],['C1',-30,-100,'C'],['C2',-6,-64,'C'],['C3',58,-98,'C']];
 const IND=['B2','C3'];
 const ROOMS=[
  {r:[-22,-12,10,4],H:6.6,doors:[['n',-14,6],['n',2,6],['s',-14,6],['s',2,6]],name:'候车大厅',in:[-6,-4],spots:[[-8.5,-3],[-3.5,-5],[-8,-1],[-2,-2]]},
  {r:[-66,58,-48,70],H:4.4,doors:[['n',-57,4]],name:'值班室',in:[-57,64],spots:[[-59,63],[-55,65],[-59,66],[-55,62]]},
  {r:[40,92,60,104],H:4.4,doors:[['s',50,4]],name:'候车亭',in:[50,98],spots:[[47,97],[53,99],[47,101],[53,95]]},
  {r:[40,30,54,40],H:4.4,doors:[['s',47,4]],name:'信号楼',in:[47,35],spots:[[44,34],[50,36],[44,37],[50,33]]},
  {r:[42,-108,74,-92],H:6,doors:[['n',50,5],['n',66,5],['w',-100,5]],name:'货运仓库',in:[58,-100],spots:[[52,-98],[64,-102],[54,-104],[66,-97]]},
  {r:[6,-70,22,-60],H:4.4,doors:[['s',14,4]],name:'调度室',in:[14,-65],spots:[[11,-64],[17,-66],[11,-67],[17,-63]]},
  {r:[-70,-106,-52,-94],H:4.4,doors:[['n',-61,4]],name:'工具房',in:[-61,-100],spots:[[-64,-99],[-58,-101],[-64,-102],[-58,-98]]}];
 const bars=[82,-82].map(zc=>({zc,state:'idle',next:0,t:0,dir:1,hx:0,tr:null}));
 const HQP=[[-88,98],[66,50],[-84,-64],[84,62],[-43,-30],[92,-100]];
 const FLT=[];FL.forEach(f=>FLT.push([f[1],f[2],9,9]));ROOMS.forEach(R=>FLT.push([(R.r[0]+R.r[2])/2,(R.r[1]+R.r[3])/2,(R.r[2]-R.r[0])/2+5,(R.r[3]-R.r[1])/2+5]));
 HQP.forEach(h=>FLT.push([h[0],h[1],17,9]));bars.forEach(b=>FLT.push([0,b.zc,125,12]));
 function shape(){for(let j=0;j<HF_W;j++){const z=-HF_H+j*HF_C;for(let i=0;i<HF_W;i++){const x=-HF_H+i*HF_C;
   let h=Math.max(0,(Math.sin(x*.045+z*.03)+Math.sin(x*.02-z*.05)+Math.sin(x*.11+z*.09)*.4)*.55);
   if(h>0)for(const f of FLT){const dx=Math.max(0,Math.abs(x-f[0])-f[2]),dz=Math.max(0,Math.abs(z-f[1])-f[3]),dd=Math.hypot(dx,dz);if(dd<4){h*=sm(0,4,dd);if(h<=0)break;}}
   HFD[j*HF_W+i]=h;}}}
 shape();syncAll();
 far.material.color.copy(lin(0xc9a56c));
 const wallM=new THREE.MeshStandardMaterial({color:lin(0xb9b4ac),roughness:.88}),roofM=new THREE.MeshStandardMaterial({color:lin(0x5d6670),roughness:.8}),
  platM=new THREE.MeshStandardMaterial({color:lin(0x9b9a94),roughness:.9}),yelM=new THREE.MeshBasicMaterial({color:lin(0xf2c230)}),
  benchM=new THREE.MeshStandardMaterial({color:lin(0x6b4a2c),roughness:.8}),lampM=new THREE.MeshBasicMaterial({color:lin(0xfff4d8)}),
  steelM=new THREE.MeshStandardMaterial({color:lin(0x8a8f94),roughness:.4,metalness:.7}),sleepM=new THREE.MeshStandardMaterial({color:lin(0x4a3a2c),roughness:.95});
 const cliffM=(()=>{const [c,x]=mkC(256,256);x.fillStyle='#a9804e';x.fillRect(0,0,256,256);for(let y=0;y<256;y+=5){x.fillStyle=`rgba(${70+Math.random()*70|0},${40+Math.random()*30|0},22,${.1+Math.random()*.2})`;x.fillRect(0,y,256,1+Math.random()*4);}
  speck(x,256,256,5000,.25,true);speck(x,256,256,2500,.18,false);return new THREE.MeshStandardMaterial({map:tex(c,1,1,true),roughness:1});})();
 // ---- Z 字峡谷：不在 Z 里的格子全砌成砂岩崖壁 ----
 for(let iz=0;iz<38;iz++){const cz=-114+iz*6+3;let run=-1;
  for(let ix=0;ix<=38;ix++){const cx=-114+ix*6+3,wall=ix<38&&!inZ(cx,cz);
   if(wall&&run<0)run=ix;
   if(!wall&&run>=0){const x0=-114+run*6,x1=-114+ix*6,h=13+((run*7+iz*5)%5);
    const m=new THREE.Mesh(uvBox(x1-x0,h+2,6,10,8),cliffM);m.position.set((x0+x1)/2,(h-2)/2,cz);m.castShadow=m.receiveShadow=true;g.add(m);BX(x0,-2,cz-3,x1,h,cz+3);run=-1;}}}
 // ---- 铁轨、站台 ----
 const gravM=(()=>{const [c,x]=mkC(128,128);x.fillStyle='#6d6558';x.fillRect(0,0,128,128);speck(x,128,128,2500,.35,true);speck(x,128,128,1500,.3,false);return new THREE.MeshStandardMaterial({map:tex(c,54,3,true),roughness:1});})();
 const slp=new THREE.InstancedMesh(boxGeo,sleepM,4*213),dm=new THREE.Object3D();let si=0;
 bars.forEach(b=>{
  const bed=new THREE.Mesh(new THREE.PlaneGeometry(216,12),gravM);bed.rotation.x=-Math.PI/2;bed.position.set(0,.04,b.zc);bed.receiveShadow=true;g.add(bed);
  b.tracks=[b.zc-3,b.zc+3].map(z=>{
   for(let x=-106;x<=106;x++){dm.position.set(x,.12,z);dm.scale.set(.5,.14,3.1);dm.updateMatrix();slp.setMatrixAt(si++,dm.matrix);}
   for(const o of [-.72,.72]){const r=new THREE.Mesh(boxGeo,steelM);r.scale.set(216,.16,.12);r.position.set(0,.27,z+o);g.add(r);}
   const hl=new THREE.Mesh(new THREE.PlaneGeometry(216,3.8),new THREE.MeshBasicMaterial({color:0xff3322,transparent:true,opacity:0,depthWrite:false}));hl.rotation.x=-Math.PI/2;hl.position.set(0,.09,z);g.add(hl);
   return {z,hl};});
  for(const s of [-1,1]){bm(-106,0,s>0?b.zc+6:b.zc-10,106,.45,s>0?b.zc+10:b.zc-6,platM,true,true);bm(-106,.45,s>0?b.zc+6:b.zc-6.45,106,.47,s>0?b.zc+6.45:b.zc-6,yelM,false);}
  b.lampMat=new THREE.MeshStandardMaterial({color:0x330000,emissive:0xff2a1a,emissiveIntensity:.3});
  for(const x of [-80,-30,30,80])for(const s of [-1,1]){const pz=b.zc+s*8.6;const p=new THREE.Mesh(boxGeo,darkMat);p.scale.set(.14,3.4,.14);p.position.set(x,2.1,pz);g.add(p);const l=new THREE.Mesh(boxGeo,b.lampMat);l.scale.set(.5,.5,.3);l.position.set(x,3.9,pz);g.add(l);}
 });
 slp.count=si;slp.frustumCulled=false;g.add(slp);
 // ---- 动车 ----
 const trB=new THREE.MeshStandardMaterial({color:lin(0xe8ecee),roughness:.35,metalness:.5}),trS=new THREE.MeshStandardMaterial({color:lin(0x1f4f9a),roughness:.4,metalness:.4}),trW=new THREE.MeshStandardMaterial({color:lin(0x151c24),roughness:.2,metalness:.6}),trR=new THREE.MeshStandardMaterial({color:lin(0x8b949c),roughness:.6});
 function mkTrain(){const tg=new THREE.Group(),CL=9.4,GAP=.35,N=7,add=(m,sx,sy,sz,x,y,z)=>{const q=new THREE.Mesh(boxGeo,m);q.scale.set(sx,sy,sz);q.position.set(x,y,z);q.castShadow=true;tg.add(q);return q;};
  for(let i=0;i<N;i++){const cx=-(i*(CL+GAP))-CL/2;add(trB,CL,3.5,3.3,cx,2.45,0);add(trS,CL+.02,.5,3.34,cx,1.35,0);add(trW,CL-1.4,.95,3.36,cx,3.05,0);add(trR,CL-.6,.25,2.6,cx,4.35,0);add(darkSteel,2.6,.55,2.6,cx-3,.5,0);add(darkSteel,2.6,.55,2.6,cx+3,.5,0);}
  const nose=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),trB);nose.scale.set(3.8,1.75,1.65);nose.position.set(-.2,2.45,0);nose.castShadow=true;tg.add(nose);
  const tail=nose.clone();tail.position.x=-(N*(CL+GAP)-GAP)+.2;tg.add(tail);
  for(const z of [-.9,.9]){const l=new THREE.Mesh(boxGeo,lampM);l.scale.set(.12,.3,.5);l.position.set(3.5,2.1,z);tg.add(l);}
  tg.visible=false;g.add(tg);return tg;}
 bars.forEach(b=>{b.g=mkTrain();});
 // ---- 房间 ----
 const signT=(()=>{const [c,x]=mkC(1024,200);x.fillStyle='#14304d';x.fillRect(0,0,1024,200);x.strokeStyle='#f2c230';x.lineWidth=6;x.strokeRect(8,8,1008,184);x.fillStyle='#fff';x.font='bold 100px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('黄沙站',512,84);x.font='28px sans-serif';x.fillStyle='#c9d6e4';x.fillText('HUANGSHA STATION  虚构车站',512,160);return tex(c,1,1,true);})();
 function room(R){const [x0,z0,x1,z1]=R.r,H=R.H,t=.5,dr=s=>R.doors.filter(d=>d[0]===s).map(d=>[d[1],d[2]]);
  const seg=(horiz,fix,a,b,gaps)=>{gaps=gaps.slice().sort((p,q)=>p[0]-q[0]);let c=a;
   const put=(u0,u1,y0,y1)=>{if(u1-u0<.05)return;horiz?bm(u0,y0,fix-t/2,u1,y1,fix+t/2,wallM):bm(fix-t/2,y0,u0,fix+t/2,y1,u1,wallM);};
   for(const [gc,w] of gaps){put(c,gc-w/2,0,H);put(gc-w/2,gc+w/2,3.0,H);c=gc+w/2;}put(c,b,0,H);};
  seg(true,z1,x0,x1,dr('n'));seg(true,z0,x0,x1,dr('s'));seg(false,x1,z0,z1,dr('e'));seg(false,x0,z0,z1,dr('w'));
  bm(x0-.3,H,z0-.3,x1+.3,H+.4,z1+.3,roofM);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),platM);fl.rotation.x=-Math.PI/2;fl.position.set((x0+x1)/2,.05,(z0+z1)/2);fl.receiveShadow=true;g.add(fl);
  const cx=(x0+x1)/2,cz=(z0+z1)/2;
  for(const [lx,lz] of (H>5?[[cx-(x1-x0)/4,cz],[cx+(x1-x0)/4,cz]]:[[cx,cz]])){bm(lx-1,H-.2,lz-.3,lx+1,H,lz+.3,lampM,false);}
  if(H>5){for(const sx of [cx-(x1-x0)/4,cx+(x1-x0)/4]){const L=new THREE.PointLight(lin(0xfff0d0),2.4,36,2);L.position.set(sx,H-1.2,cz);g.add(L);}}
  else{const L=new THREE.PointLight(lin(0xfff0d0),1.6,12,2);L.position.set(cx,H-1,cz);g.add(L);}}
 ROOMS.forEach(room);
 // 候车大厅内部：立柱、长椅、售票台、招牌
 {const [x0,z0,x1,z1]=ROOMS[0].r;for(const p of [[-18.5,-9],[-18.5,1],[6.5,-9],[6.5,1]])bm(p[0]-.5,0,p[1]-.5,p[0]+.5,6.6,p[1]+.5,wallM);
  bm(-15,0,-7,-9,.5,-6.2,benchM);bm(-3,0,-7,3,.5,-6.2,benchM);bm(-21.5,0,-9,-20,1.2,1,benchM);
  for(const [pz,sg] of [[z1+.3,1],[z0-.3,-1]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(14,2.7),new THREE.MeshBasicMaterial({map:signT,side:THREE.DoubleSide}));m.position.set(-6,5.3,pz+sg*.05);g.add(m);}}
 // 仓库里的货架 / 货箱
 {const CC0=CONTAINER_COLORS.map(c=>new THREE.MeshStandardMaterial({color:lin(parseInt(c.slice(1),16)),roughness:.7,metalness:.2}));
  bm(44,0,-107,50,2.6,-103,CC0[0]);bm(68,0,-107,73,2.6,-104,CC0[1]);bm(47,0,-95,50,1.3,-93.2,CC0[3]);}
 // ---- 旗点 ----
 for(const [nm,x,z,sec] of FL){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,4.4,8),darkMat);pole.position.set(x,2.2,z);g.add(pole);
  const mat=new THREE.MeshStandardMaterial({color:0xeeeeee,roughness:.8,side:THREE.DoubleSide}),ban=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1),mat);ban.position.set(x+.8,1.0,z);g.add(ban);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,60,10,1,true),new THREE.MeshBasicMaterial({color:0xeeeeee,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide,fog:false}));beam.position.set(x,30,z);g.add(beam);
  myFlags.push({name:nm,sec,x,z,y:0,v:new V3(x,0,z),own:0,real:0,prog:0,f:null,mat,ban,beam,pn:0,en:0,an:0,dn:0,lock:false,val:0});
  if(!IND.includes(nm)){bm(x-1.6,0,z+3,x+1.6,1,z+3.9,sandMat);bm(x-1.6,0,z-3.9,x+1.6,1,z-3,sandMat);bm(x+3.2,0,z-1.6,x+4.1,1,z+1.6,sandMat);bm(x-4.1,0,z-1.6,x-3.2,1,z+1.6,sandMat);}}
 // ---- 散落的货箱、石头 ----
 let seed=23;const rn=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 const CC=CONTAINER_COLORS.map(c=>new THREE.MeshStandardMaterial({color:lin(parseInt(c.slice(1),16)),roughness:.7,metalness:.2}));
 const free=(x,z,m)=>inZ(x-m,z-m)&&inZ(x+m,z-m)&&inZ(x-m,z+m)&&inZ(x+m,z+m)&&!FLT.some(f=>Math.abs(x-f[0])<f[2]+m-3&&Math.abs(z-f[1])<f[3]+m-3);
 for(let n=0,i=0;i<1500&&n<30;i++){const x=(rn()-.5)*214,z=(rn()-.5)*214;if(!free(x,z,5))continue;const rot=rn()<.5,hx=rot?1.3:3.1,hz=rot?3.1:1.3,m=CC[(rn()*CC.length)|0];
  bm(x-hx,0,z-hz,x+hx,2.6,z+hz,m);if(rn()<.35)bm(x-hx,2.6,z-hz,x+hx,5.2,z+hz,CC[(rn()*CC.length)|0]);n++;}
 for(let n=0,i=0;i<1500&&n<26;i++){const x=(rn()-.5)*214,z=(rn()-.5)*214;if(!free(x,z,4))continue;const s=rand(.7,1.3);bm(x-s,0,z-s,x+s,s*1.6,z+s,crateMat);n++;}
 for(let n=0,i=0;i<1500&&n<36;i++){const x=(rn()-.5)*214,z=(rn()-.5)*214;if(!free(x,z,3))continue;const w=rand(.8,1.8),h=rand(1.0,2.4);bm(x-w,-.3,z-w,x+w,h,z+w,sandMat);n++;}
 function paintBase(){fx.fillStyle='#d8b878';fx.fillRect(0,0,FPTS,FPTS);for(let i=0;i<70;i++){const x=Math.random()*FPTS,y=Math.random()*FPTS,r=rand(.04,.12)*FPTS,gr=fx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,i%2?'rgba(150,108,60,.16)':'rgba(246,224,170,.2)');gr.addColorStop(1,'rgba(0,0,0,0)');fx.fillStyle=gr;fx.fillRect(x-r,y-r,r*2,r*2);}
  speck(fx,FPTS,FPTS,Math.min(30000,FPTS*FPTS/120)|0,.07,true);FPTEX.needsUpdate=true;}
 const mk=(x,z)=>{const a=[];for(let k=0;k<12;k++)a.push([x-9+(k%6)*3.6,z+(k<6?-1.6:1.6)]);return a;};
 const api={group:g,boxes:bx,r:114,name:'黄沙动车站',sites:[],atk:mk(-88,98),def:mk(84,62),ground:null,snow:true,sandy:true,shovels:[],flags:myFlags,rooms:ROOMS,bars,
  bind(){hfPos=geo.attributes.position;hfNor=geo.attributes.normal;FPCTX=fx;FPTEX=myTEX;FPTS=myTS;FLAGS=myFlags;NODIG=ROOMS.map(R=>[R.r[0]-1,R.r[1]-1,R.r[2]+1,R.r[3]+1]);FPC1='rgba(128,96,58,.5)';FPC2='rgba(216,184,120,.05)';},
  reset(){shape();syncAll();hfDirty=null;FP.length=0;paintBase();navDirtyT=0;},
  relief(){if(api._rel)return api._rel;const [c,x]=mkC(HF_W,HF_W),im=x.createImageData(HF_W,HF_W);
   for(let j=0;j<HF_W;j++)for(let i=0;i<HF_W;i++){const wx=-HF_H+i*HF_C,wz=-HF_H+j*HF_C;let r,gg,b;
    if(!inZ(wx,wz)){r=88;gg=66;b=44;}else{r=214;gg=184;b=124;for(const bar of bars)if(Math.abs(wz-bar.zc)<6){r=112;gg=108;b=100;}for(const R of ROOMS)if(wx>R.r[0]&&wx<R.r[2]&&wz>R.r[1]&&wz<R.r[3]){r=150;gg=156;b=166;}}
    const k=(j*HF_W+i)*4;im.data[k]=r;im.data[k+1]=gg;im.data[k+2]=b;im.data[k+3]=255;}
   x.putImageData(im,0,0);return api._rel=c;}};
 return api;})();
 if(kind==='ridge')return (function(){
 FLAGS=[];const myFlags=FLAGS;const S=1.3;
 const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
 // 三道山脊（z, 高度, 缺口 x 位置）——缺口是机器人能走的山口
 const RID=[[68,7,[-26,26]],[31,9,[0,-46,46]],[-10,12,[-22,22]]].map(r=>[r[0]*S,r[1],r[2].map(x=>x*S)]);
 const MND=[[-62,22,12,9,6],[60,18,10,10,5.5],[-58,14,10,8,6.5],[58,-2,11,9,7],[0,2,8,6,4.5],[-56,-24,9,7,5.5],[56,-24,9,7,5.5],[-40,72,10,8,5],[42,74,10,8,5]].map(m=>[m[0]*S,m[1]*S,m[2]*S,m[3]*S,m[4]]);
 const FL=[['A1',-26,48,'A'],['A2',26,48,'A'],['B1',-30,6,'B'],['B2',30,6,'B'],['C1',-32,-48,'C'],['C2',0,-40,'C'],['C3',32,-48,'C']].map(f=>[f[0],f[1]*S,f[2]*S,f[3]]);
 const OPS=[[-50,50],[0,54],[50,50],[0,12],[-54,14],[54,14],[-52,-32],[52,-32]].map(o=>[o[0]*S,o[1]*S]);
 const HQZ=[80,44,2,16,-24,-80].map(z=>z*S);
 // 公司大楼（C 区，室内）：x ±58，z -91 ~ -39
 const HX=58,HZ0=-91,HZ1=-39,HH=11;
 const FLT=[];FL.forEach(f=>FLT.push([f[1],f[2],7,7]));OPS.forEach(o=>FLT.push([o[0]-1,o[1],8,6.5]));HQZ.forEach(z=>FLT.push([0,z,15,7]));FLT.push([0,(HZ0+HZ1)/2,HX+1,(HZ1-HZ0)/2+1]);
 function shape(){for(let j=0;j<HF_W;j++){const z=-HF_H+j*HF_C;for(let i=0;i<HF_W;i++){const x=-HF_H+i*HF_C;let h=0;
   for(const r of RID){let p=1-sm(3,10,Math.abs(z-r[0]));if(p>0){for(const gx of r[2])p*=sm(5,14,Math.abs(x-gx));h=Math.max(h,r[1]*p);}}
   for(const m of MND){const d=Math.hypot((x-m[0])/m[2],(z-m[1])/m[3]);if(d<1)h=Math.max(h,m[4]*(1-sm(0,1,d)));}
   if(h>0){const k=sm(0,2,h);h+=Math.sin(x*.21+z*.13)*.35*k+Math.sin(x*.47-z*.39)*.18*k;}
   for(const f of FLT){const dx=Math.max(0,Math.abs(x-f[0])-f[2]),dz=Math.max(0,Math.abs(z-f[1])-f[3]),dd=Math.hypot(dx,dz);if(dd<4)h*=sm(0,4,dd);}
   HFD[j*HF_W+i]=Math.max(0,h);}}}
 shape();syncAll();
 const conc=new THREE.MeshStandardMaterial({color:lin(0x9aa3ad),roughness:.9}),rock=new THREE.MeshStandardMaterial({color:lin(0x6f7780),roughness:.95}),glow=new THREE.MeshBasicMaterial({color:lin(0xffd9a0)});
 function outpost(cx,cz){const x0=cx-5,x1=cx+5,z0=cz-4,z1=cz+4,t=.35,H=3;
  for(const [za,zb] of [[z0,z0+t],[z1-t,z1]]){bm(x0,0,za,cx-1.1,H,zb,conc);bm(cx+1.1,0,za,x1,H,zb,conc);bm(cx-1.1,2.2,za,cx+1.1,H,zb,conc);}
  bm(x0,0,z0+t,x0+t,H,z1-t,conc);bm(x1-t,0,z0+t,x1,H,cz-1.1,conc);bm(x1-t,0,cz+1.1,x1,H,z1-t,conc);bm(x1-t,2.2,cz-1.1,x1,H,cz+1.1,conc);
  bm(x0-.2,3,z0-.2,x1+.2,3.25,z1+.2,conc);
  bm(x0-.2,3.25,z0-.2,x1+.2,4.1,z0+.05,conc);bm(x0-.2,3.25,z1-.05,x1+.2,4.1,z1+.2,conc);bm(x1-.05,3.25,z0,x1+.2,4.1,z1,conc);bm(x0-.2,3.25,z0,x0+.05,4.1,z1-2.4,conc);
  bm(cx-.5,2.2,cz-3.8,cx+.5,2.6,cz-3.6,glow,false);
  for(let k=0;k<8;k++)bm(x0-1.5,0,z0+k,x0-.2,(k+1)*.4,z0+k+1,conc);}
 OPS.forEach(o=>outpost(o[0],o[1]));
 for(const [nm,x,z,sec] of FL){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,4.4,8),darkMat);pole.position.set(x,2.2,z);g.add(pole);
  const mat=new THREE.MeshStandardMaterial({color:0xeeeeee,roughness:.8,side:THREE.DoubleSide}),ban=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1),mat);ban.position.set(x+.8,1.0,z);g.add(ban);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,60,10,1,true),new THREE.MeshBasicMaterial({color:0xeeeeee,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide,fog:false}));beam.position.set(x,30,z);g.add(beam);
  myFlags.push({name:nm,sec,x,z,y:0,v:new V3(x,0,z),own:0,real:0,prog:0,f:null,mat,ban,beam,pn:0,en:0,an:0,dn:0,lock:false,val:0});
  bm(x-1.6,0,z+3,x+1.6,1,z+3.9,sandMat);bm(x-1.6,0,z-3.9,x+1.6,1,z-3,sandMat);bm(x+3.2,0,z-1.6,x+4.1,1,z+1.6,sandMat);bm(x-4.1,0,z-1.6,x-3.2,1,z+1.6,sandMat);}
 let seed=11;const rn=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 const clear=(x,z,m)=>FLT.some(f=>Math.abs(x-f[0])<f[2]+m&&Math.abs(z-f[1])<f[3]+m);
 for(let n=0,i=0;i<800&&n<110;i++){const x=(rn()-.5)*228,z=(rn()-.5)*228;if(clear(x,z,4))continue;const b=hfAt(x,z);if(b>.5)continue;
  bm(x-.25,b,z-.25,x+.25,b+3,z+.25,woodMat);const c1=new THREE.Mesh(new THREE.ConeGeometry(1.9,4.6,8),darkMat);c1.position.set(x,b+4.6,z);c1.castShadow=true;g.add(c1);
  const c2=new THREE.Mesh(new THREE.ConeGeometry(1.2,2.2,8),SNOW_MAT);c2.position.set(x,b+5.6,z);g.add(c2);n++;}
 for(let n=0,i=0;i<800&&n<70;i++){const x=(rn()-.5)*228,z=(rn()-.5)*228;if(clear(x,z,3))continue;const b=hfAt(x,z);if(b>3.5)continue;const w=rand(.8,1.8),h=rand(1.2,2.6);
  bm(x-w,b-.3,z-w,x+w,b+h,z+w,rock);n++;}
 // ===== Misanthropic 公司大楼（虚构）=====
 {const wallM=new THREE.MeshStandardMaterial({color:lin(0xaab4be),roughness:.85}),roofM=new THREE.MeshStandardMaterial({color:lin(0x2d343b),roughness:.9}),stairM=new THREE.MeshStandardMaterial({color:lin(0x7d8791),roughness:.8}),lamp=new THREE.MeshBasicMaterial({color:lin(0xf4fbff)}),rail=new THREE.MeshStandardMaterial({color:lin(0xe0a62b),roughness:.6}),srv=new THREE.MeshStandardMaterial({color:lin(0x20262c),roughness:.5,metalness:.4});
  const wallZ=(z,gaps)=>{const t=.6;let x=-HX;for(const [c,w] of gaps){bm(x,0,z-t/2,c-w/2,HH,z+t/2,wallM);bm(c-w/2,4.4,z-t/2,c+w/2,HH,z+t/2,wallM);x=c+w/2;}bm(x,0,z-t/2,HX,HH,z+t/2,wallM);};
  const wallX=(x,gaps)=>{const t=.6;let z=HZ0;for(const [c,w] of gaps){bm(x-t/2,0,z,x+t/2,HH,c-w/2,wallM);bm(x-t/2,4.4,c-w/2,x+t/2,HH,c+w/2,wallM);z=c+w/2;}bm(x-t/2,0,z,x+t/2,HH,HZ1,wallM);};
  wallZ(HZ1,[[-34,7],[0,8],[34,7]]);wallZ(HZ0,[[-31,7],[31,7]]);wallX(-HX,[[-66,8]]);wallX(HX,[[-66,8]]);
  bm(-HX-.6,HH,HZ0-.6,HX+.6,HH+.7,HZ1+.6,roofM);
  // 地面
  {const [c,x]=mkC(128,128);x.fillStyle='#59636d';x.fillRect(0,0,128,128);x.strokeStyle='#4a535c';x.lineWidth=3;x.strokeRect(0,0,128,128);x.strokeStyle='#646f79';x.lineWidth=1;x.beginPath();x.moveTo(64,0);x.lineTo(64,128);x.moveTo(0,64);x.lineTo(128,64);x.stroke();
   const fl=new THREE.Mesh(new THREE.PlaneGeometry(2*HX,HZ1-HZ0),new THREE.MeshStandardMaterial({map:tex(c,2*HX/8,(HZ1-HZ0)/8),roughness:.8}));fl.rotation.x=-Math.PI/2;fl.position.set(0,.05,(HZ0+HZ1)/2);fl.receiveShadow=true;g.add(fl);}
  // 招牌
  {const [c,x]=mkC(1024,200);x.fillStyle='#10151b';x.fillRect(0,0,1024,200);x.strokeStyle='#e9a23b';x.lineWidth=6;x.strokeRect(8,8,1008,184);
   x.fillStyle='#e9a23b';x.fillRect(48,36,118,112);x.fillStyle='#10151b';x.font='bold 76px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('MI',107,95,96);
   x.fillStyle='#f2ede4';x.font='bold 104px sans-serif';x.textAlign='left';x.textBaseline='middle';x.fillText('MISANTHROPIC',190,92,800);x.font='26px sans-serif';x.fillStyle='#9aa7b3';x.fillText('虚构公司 · 游戏场景  A fictional company',194,164);
   const t=tex(c,1,1,true);for(const [w,h,px,py,pz] of [[36,7,0,8.2,HZ1+.35],[28,5.5,0,8.4,HZ0+.35]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));m.position.set(px,py,pz);g.add(m);}}
  // 灯
  for(const x0 of [-40,-20,20,40])for(const z0 of [-50,-64,-78])bm(x0-8,HH-.25,z0-.3,x0+8,HH,z0+.3,lamp,false);
  for(const p of [[-30,-62],[30,-62],[0,-80]]){const L=new THREE.PointLight(lin(0xcfe6ff),1.5,50,2);L.position.set(p[0],8.5,p[1]);g.add(L);}
  // 机房（中后部高台）+ 两侧楼梯
  bm(-14,0,-90.4,14,4.4,-78,stairM,true,true);
  for(let k=0;k<7;k++)bm(-12.5+k*4,1.2,-78.08,-10.5+k*4,2.3,-77.98,glow,false);
  for(const s of [-1,1])for(let j=0;j<11;j++){const a=s<0?-25+j:24-j;bm(a,0,-85,a+1,(j+1)*.4,-82,stairM,true,true);}
  // 廊桥：两条纵向 + 一条横向，尽头有楼梯下到一层
  for(const bx of [-9.5,9.5]){bm(bx-1.5,4.1,-78,bx+1.5,4.4,-52,stairM,true,true);bm(bx-1.5,4.4,-78,bx-1.4,5.3,-52,rail,false);bm(bx+1.4,4.4,-78,bx+1.5,5.3,-52,rail,false);
   for(let j=0;j<10;j++)bm(bx-1.5,0,-52+j,bx+1.5,4.4-(j+1)*.4,-51+j,stairM,true,true);}
  bm(-8,4.1,-65.5,8,4.4,-62.5,stairM,true,true);bm(-8,4.4,-65.5,8,5.3,-65.4,rail,false);bm(-8,4.4,-62.6,8,5.3,-62.5,rail,false);
  // 集装箱（大厅里堆放的货物）
  const CC=CONTAINER_COLORS.map(c=>new THREE.MeshStandardMaterial({color:lin(parseInt(c.slice(1),16)),roughness:.7,metalness:.2}));
  const EX=[];FL.filter(f=>f[3]==='C').forEach(f=>EX.push([f[1]-8,f[2]-8,f[1]+8,f[2]+8]));
  EX.push([-28,-92,28,-76],[6.5,-80,12.5,-40],[-12.5,-80,-6.5,-40],[-12.5,-67,12.5,-61]);
  for(const c of [-34,0,34])EX.push([c-6,-51,c+6,-38]);for(const sx of [-1,1]){EX.push([sx*31-6,-92,sx*31+6,-80]);EX.push([sx>0?46:-59,-74,sx>0?59:-46,-58]);}
  const PIL=[[-22,-72],[22,-72],[-22,-46],[22,-46]];PIL.forEach(p=>{bm(p[0]-.7,0,p[1]-.7,p[0]+.7,HH,p[1]+.7,wallM);EX.push([p[0]-2,p[1]-2,p[0]+2,p[1]+2]);});
  const hit=(a,b,m)=>a[0]-m<b[2]&&a[2]+m>b[0]&&a[1]-m<b[3]&&a[3]+m>b[1];const placed=[];
  for(let i=0;i<900&&placed.length<20;i++){const cx=(rn()-.5)*100,cz=HZ0+6+rn()*(HZ1-HZ0-12),rot=rn()<.5,hx=rot?1.25:3.05,hz=rot?3.05:1.25,r=[cx-hx,cz-hz,cx+hx,cz+hz];
   if(r[0]<-HX+3||r[2]>HX-3||r[1]<HZ0+3||r[3]>HZ1-3)continue;if(EX.some(e=>hit(r,e,.6))||placed.some(p=>hit(r,p,2.8)))continue;placed.push(r);
   const m=CC[(rn()*CC.length)|0];bm(r[0],0,r[1],r[2],2.6,r[3],m);if(rn()<.4)bm(r[0],2.6,r[1],r[2],5.2,r[3],CC[(rn()*CC.length)|0]);}
  // 服务器机架（一层边上）
  for(const p of [[-50,-46],[50,-46],[-50,-84],[50,-84]])for(let k=0;k<3;k++){bm(p[0]-1+k*2.1-2.1,0,p[1]-.7,p[0]+1+k*2.1-2.1,2.4,p[1]+.7,srv);bm(p[0]-1+k*2.1-2.1+.2,1.6,p[1]+.7,p[0]+1+k*2.1-2.1-.2,1.7,p[1]+.75,glow,false);}
 }
 // ===== 雪山顶滑索：山被炸矮后，高低差不够就断了 =====
 const ZP=[[-80,29,-68,-4],[75,-3,62,20],[-30,40,-34,14]];
 const zipMat=new THREE.MeshStandardMaterial({color:lin(0x2a2f34),roughness:.5}),cabM=new THREE.MeshBasicMaterial({color:lin(0xffd24a)});
 const zips=ZP.map(a=>{const pT=new THREE.Mesh(new THREE.CylinderGeometry(.1,.13,3.6,8),zipMat),pB=new THREE.Mesh(new THREE.CylinderGeometry(.1,.13,3.6,8),zipMat),cab=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1,6),cabM);g.add(pT);g.add(pB);g.add(cab);
  return {tx:a[0],tz:a[1],bx:a[2],bz:a[3],ty:0,by:0,ok:true,len:1,pT,pB,cab};});
 const _Y=new V3(0,1,0),_d=new V3();
 function zipTick(){for(const z of zips){const gT=hfAt(z.tx,z.tz),gB=hfAt(z.bx,z.bz);z.ty=gT+3.4;z.by=gB+3.4;z.ok=z.ty-z.by>=2;z.pT.position.set(z.tx,gT+1.8,z.tz);z.pB.position.set(z.bx,gB+1.8,z.bz);
   _d.set(z.bx-z.tx,z.by-z.ty,z.bz-z.tz);z.len=_d.length();z.cab.visible=z.ok;if(z.ok){z.cab.position.set((z.tx+z.bx)/2,(z.ty+z.by)/2,(z.tz+z.bz)/2);z.cab.scale.set(1,z.len,1);z.cab.quaternion.setFromUnitVectors(_Y,_d.normalize());}}}
 zipTick();
 const mk=z=>{const a=[];for(let k=0;k<12;k++)a.push([-9+(k%6)*3.6,z+(k<6?-1.6:1.6)]);return a;};
 const api={group:g,boxes:bx,r:114,name:'雪岭突破',sites:[],atk:mk(80*S),def:mk(16*S),ground:null,snow:true,shovels:[],flags:myFlags,zips,zipTick,
  bind(){hfPos=geo.attributes.position;hfNor=geo.attributes.normal;FPCTX=fx;FPTEX=myTEX;FPTS=myTS;FLAGS=myFlags;NODIG=[[-HX-1,HZ0-1,HX+1,HZ1+1]];},
  reset(){shape();syncAll();hfDirty=null;FP.length=0;paintBase();navDirtyT=0;zipTick();}};
 return api;})();
 // 小屋：出生点
 const ATK=[],DEF=[],shovels=[];
 function cabin(cz,dir,list){const zin=cz-dir*3,zb=cz+dir*3,lo=Math.min,hi=Math.max;
  bm(-4.2,0,cz-3,4.2,.14,cz+3,floorMat,true,true);
  const wz0=lo(zb,zb+dir*.3),wz1=hi(zb,zb+dir*.3);bm(-4.5,0,wz0,4.5,2.8,wz1,woodMat);
  bm(-4.5,0,cz-3.3,-4.2,2.8,cz+3.3,woodMat);bm(4.2,0,cz-3.3,4.5,2.8,cz+3.3,woodMat);
  const fz0=lo(zin,zin-dir*.3),fz1=hi(zin,zin-dir*.3);bm(-4.5,0,fz0,-1.1,2.8,fz1,woodMat);bm(1.1,0,fz0,4.5,2.8,fz1,woodMat);bm(-1.1,2.1,fz0,1.1,2.8,fz1,woodMat);
  bm(-4.9,2.8,cz-3.7,4.9,3.2,cz+3.7,SNOW_MAT);
  const L=new THREE.PointLight(lin(0xffc888),7,13,2);L.position.set(0,2.3,cz);g.add(L);
  for(const r of [.8,2.1])for(const x of [-3,-1,1,3])list.push([x,cz+dir*r]);
  const sh=new THREE.Group();const handle=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.3,8),woodMat),blade=new THREE.Mesh(boxGeo,new THREE.MeshStandardMaterial({color:0x8d939a,metalness:.6,roughness:.4}));blade.scale.set(.3,.38,.03);blade.position.y=.8;handle.rotation.z=.12;sh.add(handle,blade);
  sh.position.set(-3.85,1.1,cz+dir*2.6);sh.rotation.y=.5;g.add(sh);shovels.push({m:sh,x:-3.85,z:cz+dir*2.6});}
 cabin(52,1,ATK);cabin(-52,-1,DEF);
 // 旗点 + 沙袋
 const FD=[['A',-34,0],['B',0,0],['C',34,0]];FLAGS=[];
 for(const [nm,x,z] of FD){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,4.4,8),darkMat);pole.position.set(x,2.2,z);g.add(pole);
  const mat=new THREE.MeshStandardMaterial({color:0xbbbbbb,roughness:.8,side:THREE.DoubleSide}),ban=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1),mat);ban.position.set(x+.8,3.8,z);g.add(ban);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,60,10,1,true),new THREE.MeshBasicMaterial({color:0xbbbbbb,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide,fog:false}));beam.position.set(x,30,z);g.add(beam);
  FLAGS.push({name:nm,x,z,y:0,v:new V3(x,0,z),own:0,prog:0,f:null,mat,beam,pn:0,en:0});
  bm(x-1.6,0,z+3,x+1.6,1,z+3.9,sandMat);bm(x-1.6,0,z-3.9,x+1.6,1,z-3,sandMat);bm(x+3.2,0,z-1.6,x+4.1,1,z+1.6,sandMat);bm(x-4.1,0,z-1.6,x-3.2,1,z+1.6,sandMat);}

 const concMat=new THREE.MeshStandardMaterial({color:lin(0x9aa3ad),roughness:.9});
 const stepsZ=(x0,x1,zS,n)=>{for(let k=0;k<n;k++)bm(x0,0,zS+k,x1,(k+1)*.4,zS+k+1,concMat);};
 function outpost(cx,cz){const x0=cx-5,x1=cx+5,z0=cz-4,z1=cz+4,t=.35,H=3;
  for(const [za,zb] of [[z0,z0+t],[z1-t,z1]]){bm(x0,0,za,cx-1.1,H,zb,concMat);bm(cx+1.1,0,za,x1,H,zb,concMat);bm(cx-1.1,2.2,za,cx+1.1,H,zb,concMat);}
  bm(x0,0,z0+t,x0+t,H,z1-t,concMat);bm(x1-t,0,z0+t,x1,H,cz-1.1,concMat);bm(x1-t,0,cz+1.1,x1,H,z1-t,concMat);bm(x1-t,2.2,cz-1.1,x1,H,cz+1.1,concMat);
  bm(x0-.2,3,z0-.2,x1+.2,3.25,z1+.2,concMat);
  bm(x0-.2,3.25,z0-.2,x1+.2,4.1,z0+.05,concMat);bm(x0-.2,3.25,z1-.05,x1+.2,4.1,z1+.2,concMat);bm(x1-.05,3.25,z0,x1+.2,4.1,z1,concMat);bm(x0-.2,3.25,z0,x0+.05,4.1,z1-2.4,concMat);
  stepsZ(x0-1.5,x0-.2,z0,8);
  const L=new THREE.PointLight(lin(0xffd9a0),5,11,2);L.position.set(cx,2.3,cz);g.add(L);}
 const OP=[[-34,13],[0,-13],[34,13]];OP.forEach(o=>outpost(o[0],o[1]));
 // 松树
 let seed=7;const rn=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 for(let n=0,i=0;i<260&&n<46;i++){const x=(rn()-.5)*108,z=(rn()-.5)*108;
  if(Math.abs(Math.abs(z)-20)<4&&Math.abs(x)<40)continue;if(Math.abs(z)>44&&Math.abs(x)<9)continue;if(FD.some(f=>Math.hypot(f[1]-x,f[2]-z)<8))continue;if(OP.some(o=>Math.abs(o[0]-x)<9&&Math.abs(o[1]-z)<8))continue;if(Math.abs(z)<3&&Math.abs(x)<40)continue;
  bm(x-.25,0,z-.25,x+.25,3,z+.25,woodMat);const c1=new THREE.Mesh(new THREE.ConeGeometry(1.9,4.6,8),darkMat);c1.position.set(x,4.6,z);c1.castShadow=true;g.add(c1);
  const c2=new THREE.Mesh(new THREE.ConeGeometry(1.2,2.2,8),SNOW_MAT);c2.position.set(x,5.6,z);g.add(c2);n++;}
 const api={group:g,boxes:bx,r:60,name:'暴风雪',sites:[],atk:ATK,def:DEF,ground:null,snow:true,shovels,flags:FLAGS,
  bind(){hfPos=geo.attributes.position;hfNor=geo.attributes.normal;FPCTX=fx;FPTEX=myTEX;FPTS=myTS;FLAGS=api.flags;},
  reset(){HFD.fill(0);carve(-36,36,-20,2.2,1.3,5,.7);carve(-36,36,20,2.2,1.3,5,.7);syncAll();hfDirty=null;FP.length=0;paintBase();
   for(const f of FLAGS){f.own=0;f.prog=0;f.mat.color.setHex(0xbbbbbb);}navDirtyT=0;}};
 return api;};
const STORM=mkSnow('storm');
const RIDGE=mkSnow('ridge');
const RAIL=mkSnow('rail');
const MIAN=mkSnow('mian');
const ENVS={
 rail:{sky:[[.42,.58,.82],[.8,.78,.74],[.96,.86,.68],[.75,.62,.44]],sunC:[1,.86,.62],fog:0xe3c995,fd:.0075,hs:0xcfd9e8,hg:0x9a7d52,hi:.9,sc:0xffe6bd,si:3.0,sun:[.5,.6,-.45],exp:1.0,sh:60},
 yard:{sky:[[.16,.27,.46],[.55,.52,.58],[.89,.65,.49],[.33,.27,.24]],sunC:[1,.55,.25],fog:0xe3a57d,fd:.0105,hs:0xaec7ee,hg:0x6a5444,hi:.55,sc:0xffc089,si:3.0,sun:[-.62,.34,-.71],exp:1.0},
 sand:{sky:[[.2,.42,.78],[.55,.7,.88],[.93,.86,.72],[.55,.45,.33]],sunC:[1,.85,.6],fog:0xe6d2ae,fd:.0075,hs:0xbdd6f5,hg:0x8c7150,hi:.6,sc:0xfff0d8,si:3.3,sun:[-.42,.62,-.66],exp:.95},
 snow:{sky:[[.45,.53,.63],[.7,.75,.81],[.86,.89,.92],[.55,.58,.62]],sunC:[.8,.85,1],fog:0xcbd5de,fd:.02,hs:0xdbe6f4,hg:0x8e98a4,hi:.85,sc:0xe2ecff,si:1.5,sun:[-.5,.42,-.75],exp:1.05},
 hosp:{sky:[[.16,.22,.26],[.3,.4,.38],[.52,.6,.52],[.14,.16,.14]],sunC:[.8,1,.85],fog:0x7d9488,fd:.011,hs:0xcfe4dc,hg:0x4a5248,hi:1.05,sc:0xeaf2e4,si:1.7,sun:[.35,.62,-.6],exp:1.1,sh:66},
 harbor:{sky:[[.13,.34,.66],[.42,.66,.86],[.86,.88,.86],[.3,.34,.36]],sunC:[1,.86,.62],fog:0xc4d4dc,fd:.0055,hs:0xcfe2f7,hg:0x7a6e5e,hi:.78,sc:0xfff0d6,si:2.8,sun:[.3,.36,.88],exp:1.0,sh:72},
 chem:{sky:[[.03,.05,.07],[.08,.14,.12],[.2,.32,.22],[.05,.07,.06]],sunC:[.4,.9,.5],fog:0x2c4a34,fd:.017,hs:0x9fc6b0,hg:0x2a3a30,hi:1.0,sc:0xb8d8ff,si:1.3,sun:[.35,.55,-.75],exp:1.25,sh:46},
 storm:{sky:[[.5,.56,.66],[.7,.74,.8],[.84,.87,.92],[.62,.66,.72]],sunC:[.9,.92,1],fog:0xcdd7e4,fd:.028,hs:0xdfe8f5,hg:0x9aa6b8,hi:1.1,sc:0xffffff,si:.9,sun:[.3,.62,-.45],exp:1.0,sh:50},
 ridge:{sky:[[.36,.5,.72],[.62,.72,.86],[.86,.9,.95],[.62,.66,.72]],sunC:[1,.93,.8],fog:0xd5dfec,fd:.0085,hs:0xdfe8f5,hg:0x9aa6b8,hi:1.0,sc:0xfff1dc,si:2.6,sun:[.45,.55,-.5],exp:1.0,sh:60}};
/* ================= 生化医院 ================= */
const HOSP=(()=>{const g=new THREE.Group();g.visible=false;scene.add(g);const bx=[],R=50;
 const cv=(w,h,f)=>{const [c,x]=mkC(w,h);f(x,w,h);return c;};
 const grime=(x,w,h,n)=>{for(let i=0;i<n;i++){const px=Math.random()*w,py=Math.random()*h,r=rand(12,60),gr=x.createRadialGradient(px,py,0,px,py,r);gr.addColorStop(0,Math.random()<.4?'rgba(70,120,60,.22)':'rgba(60,55,40,.18)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(px-r,py-r,r*2,r*2);}speck(x,w,h,2500,.1);};
 const lit=(c,rough,e=.16)=>{const t=tex(c);return new THREE.MeshStandardMaterial({map:t,roughness:rough,emissive:0xffffff,emissiveMap:t,emissiveIntensity:e});};
 const wallC=cv(256,512,(x,w,h)=>{x.fillStyle='#c9cec6';x.fillRect(0,0,w,h);x.fillStyle='#6f9a8c';x.fillRect(0,330,w,182);x.fillStyle='#3f6157';x.fillRect(0,322,w,10);x.fillStyle='rgba(40,60,55,.3)';for(let i=0;i<w;i+=32)x.fillRect(i,332,2,180);grime(x,w,h,26);});
 const outC=cv(256,512,(x,w,h)=>{x.fillStyle='#b7b6a8';x.fillRect(0,0,w,h);x.fillStyle='rgba(70,68,58,.35)';for(let j=0;j<h;j+=64){x.fillRect(0,j,w,2);for(let i=(j/64%2)*32;i<w;i+=64)x.fillRect(i,j,2,64);}x.fillStyle='#5b6a66';x.fillRect(0,440,w,72);grime(x,w,h,34);});
 const tileC=cv(256,256,(x,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#a9b3ae':'#bfc6c0';x.fillRect(i*64,j*64,64,64);}x.fillStyle='rgba(30,40,38,.35)';for(let i=0;i<256;i+=64){x.fillRect(i,0,2,256);x.fillRect(0,i,256,2);}grime(x,w,h,14);});
 const roadC=cv(512,512,(x,w,h)=>{x.fillStyle='#3a3d3b';x.fillRect(0,0,w,h);grime(x,w,h,40);speck(x,w,h,12000,.2);speck(x,w,h,3000,.12,false);x.fillStyle='rgba(225,225,210,.35)';for(let k=0;k<w;k+=64)x.fillRect(k,254,34,5);});
 const S=(col,rough=.6,metal=.1,em)=>new THREE.MeshStandardMaterial({color:lin(col),roughness:rough,metalness:metal,emissive:em!==undefined?lin(em):0x000000,emissiveIntensity:em!==undefined?1.4:1});
 const M={in:lit(wallC,.8),out:lit(outC,.9,.05),plat:S(0x777b76,.9),step:S(0x6a7074,.5,.5),roof:S(0x50544f,.95,0,0x565f5a),
  white:S(0xd8dcd8,.5),sheet:S(0x9fbcb6,.8),steel:S(0x9aa3a8,.3,.8),dark:S(0x2b3033,.7,.3),wood:S(0x7a5c40,.8),green:S(0x2f9a63,.5),blue:S(0x2c5f9e,.5),yellow:S(0xd9b12a,.5,.3),
  glow:S(0x0d2a10,.4,0,0x4dff4a),lamp:S(0x222222,.4,0,0xcfe8de),glass:new THREE.MeshStandardMaterial({color:lin(0x7fd0b0),roughness:.1,metalness:.3,transparent:true,opacity:.32,depthWrite:false}),bush:S(0x3d5a34,1),trunk:S(0x4a3a2a,1),water:S(0x2a5a3a,.15,.4,0x0f3a18)};
 const add=(m,x,y,z,noShadow)=>{m.position.set(x,y,z);m.castShadow=!noShadow;m.receiveShadow=true;g.add(m);return m;};
 const cube=(mat,x,y,z,w,h,d,ns)=>{const m=new THREE.Mesh(boxGeo,mat);m.scale.set(w,h,d);return add(m,x,y,z,ns);};
 const solid=(x0,z0,x1,z1,y0,y1,walk)=>{const b={x0,y0,z0,x1,y1,z1};if(walk)b.walk=true;bx.push(b);return b;};
 const block=(mat,x0,z0,x1,z1,y0,y1,walk,tw,th)=>{const w=x1-x0,h=y1-y0,d=z1-z0;add(tw?new THREE.Mesh(uvBox(w,h,d,tw,th),M[mat]):(()=>{const m=new THREE.Mesh(boxGeo,M[mat]);m.scale.set(w,h,d);return m;})(),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return solid(x0,z0,x1,z1,y0,y1,walk);};
 const H=3.6,T=.2,DW=2.8;
 // 带门洞的墙：axis='x' 表示沿 x 方向延伸（固定 z=at）
 const wall=(axis,at,a,b,doors,mat)=>{mat=mat||'in';const seg=(s,e,y0,y1)=>{if(e-s<.05)return;axis==='x'?block(mat,s,at-T,e,at+T,y0,y1,false,3,H):block(mat,at-T,s,at+T,e,y0,y1,false,3,H);};
  let p=a;for(const d of (doors||[]).slice().sort((m,n)=>m-n)){seg(p,d-DW/2,0,H);seg(d-DW/2,d+DW/2,2.7,H);p=d+DW/2;}seg(p,b,0,H);};
 const floor=(x0,z0,x1,z1)=>{const geo=new THREE.PlaneGeometry(x1-x0,z1-z0),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(x1-x0)/3,uv.getY(i)*(z1-z0)/3);const m=new THREE.Mesh(geo,floorM);m.rotation.x=-Math.PI/2;add(m,(x0+x1)/2,.02,(z0+z1)/2,true);};
 const floorM=lit(tileC,.35,.12);
 const roof=(x0,z0,x1,z1)=>{block('roof',x0-.3,z0-.3,x1+.3,z1+.3,H,H+.35);cube(M.out,(x0+x1)/2,H+.6,z0-.25,x1-x0+.6,.5,.2);cube(M.out,(x0+x1)/2,H+.6,z1+.25,x1-x0+.6,.5,.2);cube(M.out,x0-.25,H+.6,(z0+z1)/2,.2,.5,z1-z0+.6);cube(M.out,x1+.25,H+.6,(z0+z1)/2,.2,.5,z1-z0+.6);};
 const lamp=(x,z)=>cube(M.lamp,x,H-.04,z,1.4,.06,.35,true);
 const sign=(text,x,y,z,ry,w,h,bg,fg)=>{const c=cv(512,Math.round(512*h/w),(c2,W,Hh)=>{c2.fillStyle=bg||'#1f5c46';c2.fillRect(0,0,W,Hh);c2.fillStyle=fg||'#eef6f0';c2.font='bold '+Math.min(Hh*.66,W/(text.length+.8))+'px sans-serif';c2.textAlign='center';c2.textBaseline='middle';c2.fillText(text,W/2,Hh/2);});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex(c),color:0x999999}));m.rotation.y=ry;g.add(m);m.position.set(x,y,z);};
 // 家具
 const bed=(x,z,alongX)=>{const w=alongX?2.2:1.05,d=alongX?1.05:2.2;solid(x-w/2,z-d/2,x+w/2,z+d/2,0,.75);cube(M.steel,x,.35,z,w,.16,d);cube(M.sheet,x,.55,z,w*.94,.22,d*.94);cube(M.white,alongX?x-w*.36:x,.74,alongX?z:z-d*.36,alongX?.4:.75,.16,alongX?.75:.4,true);for(const a of [-1,1])for(const b of [-1,1])cube(M.dark,x+a*(w/2-.08),.14,z+b*(d/2-.08),.08,.28,.08,true);};
 const cab=(x,z,w,d)=>{solid(x-w/2,z-d/2,x+w/2,z+d/2,0,2);cube(M.white,x,1,z,w,2,d);cube(M.dark,x,1,z,w*1.01,.03,d*1.01,true);cube(M.green,x,1.75,z,w*1.02,.1,d*1.02,true);};
 const desk=(x0,z0,x1,z1)=>{block('wood',x0,z0,x1,z1,0,1.1);cube(M.white,(x0+x1)/2,1.14,(z0+z1)/2,x1-x0+.15,.08,z1-z0+.15);};
 const tube=(x,z)=>{solid(x-.7,z-.7,x+.7,z+.7,0,2.9);const cyl=(r,h,m,y,ns)=>add(new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,16),m),x,y,z,ns);cyl(.75,.4,M.dark,.2);cyl(.62,2.2,M.glass,1.5,true);cyl(.24,1.4,M.glow,1.35,true);cyl(.75,.3,M.steel,2.75);};
 const bench=(x0,z0,x1,z1)=>{block('steel',x0,z0,x1,z1,0,1);for(let k=0;k<4;k++)cube(M.glow,rand(x0+.2,x1-.2),1.18,rand(z0+.2,z1-.2),.14,.34,.14,true);};
 const ambulance=(x,z,alongX)=>{const w=alongX?5.4:2.4,d=alongX?2.4:5.4;solid(x-w/2,z-d/2,x+w/2,z+d/2,0,2.5);cube(M.white,x,1.45,z,w,1.9,d);cube(M.green,x,1.25,z,w+.04,.26,d+.04,true);cube(M.dark,alongX?x+w/2-.6:x,2,alongX?z:z+d/2-.6,alongX?1.22:d*0+2.44,.62,alongX?2.44:1.22,true);cube(M.blue,x,2.5,z,.6,.18,.6,true);
  for(const a of [-1,1])for(const b of [-1,1])cube(M.dark,x+a*(w/2-(alongX?.9:.1)),.4,z+b*(d/2-(alongX?.1:.9)),alongX?.8:.4,.8,alongX?.4:.8,true);
  for(const s of [-1,1]){const p=alongX?[x-1,1.75,z+s*(d/2+.03)]:[x+s*(w/2+.03),1.75,z-1];cube(M.green,p[0],p[1],p[2],alongX?.7:.02,.22,alongX?.02:.7,true);cube(M.green,p[0],p[1],p[2],alongX?.22:.02,.7,alongX?.02:.22,true);}};
 const tree=(x,z)=>{solid(x-.25,z-.25,x+.25,z+.25,0,3);cube(M.trunk,x,1.4,z,.4,2.8,.4);for(let k=0;k<3;k++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5-k*.3,0),M.bush);add(m,x+rand(-.5,.5),3+k*.8,z+rand(-.5,.5));}};
 const crate=(x,z,n)=>{solid(x-.65,z-.65,x+.65,z+.65,0,1.3*n);for(let k=0;k<n;k++)cube(crateMat,x,k*1.3+.65,z,1.3,1.3,1.3);};

 // 围墙与南大门
 block('out',-R-2,-R-2,R+2,-R,0,6,false,4,6);block('out',-R-2,R,R+2,R+2,0,6,false,4,6);block('out',-R-2,-R,-R,R,0,6,false,4,6);block('out',R,-R,R+2,R,0,6,false,4,6);
 sign('圣澜国际医院 · 尊享隔离区',0,4.6,R-.05,Math.PI,18,2.2);

 /* ---- 门诊大楼（中央）：十字走廊 + 大厅 + 诊室 ---- */
 floor(-18,-6,18,20);roof(-18,-6,18,20);
 wall('x',20,-18,18,[-10,0,10],'out');wall('x',-6,-18,18,[-10,0,10],'out');wall('z',-18,-6,20,[7],'out');wall('z',18,-6,20,[7],'out');
 wall('x',5,-18,-3,[-13,-6.5]);wall('x',9,-18,-3,[-13,-6.5]);wall('x',5,3,18,[6.5,13]);wall('x',9,3,18,[6.5,13]);   // 东西走廊
 wall('z',-9.5,-6,5,[-1]);wall('z',9.5,-6,5,[-1]);wall('z',-9.5,9,20,[15]);wall('z',9.5,9,20,[15]);
 wall('z',-3,-6,5,[-2]);wall('z',3,-6,5,[-2]);
 desk(-4,14.5,4,15.6);for(const x of [-6.5,6.5]){cube(M.blue,x,.45,16,.7,.14,3.4);solid(x-.4,14.3,x+.4,17.7,0,.7);}
 sign('圣澜 · 贵宾门诊',0,H+1.5,20.5,0,9,1.6);sign('会员接待 · 预约制',0,3.05,14.4,0,5,.6);
 for(const [x,z] of [[-14,-3],[14,-3],[-14,17.5],[14,17.5]])bed(x,z,true);
 for(const [x,z] of [[-16.9,2],[16.9,2],[-16.9,12],[16.9,12],[-5,-4.9],[5,-4.9]])cab(x,z,1,1.6);
 for(let x=-15;x<=15;x+=6){lamp(x,7);lamp(x,0);lamp(x,15);}

 /* ---- 住院部（西）：长走廊 + 两排病房 ---- */
 floor(-46,-30,-26,20);roof(-46,-30,-26,20);
 wall('x',-30,-46,-26,[-36],'out');wall('x',20,-46,-26,[-36],'out');wall('z',-46,-30,20,[],'out');wall('z',-26,-30,20,[-24,7],'out');
 wall('z',-38,-30,20,[-24,-11.5,1,13.5]);wall('z',-34,-30,20,[-24,-11.5,1,13.5]);
 for(const z of [-17.5,-5,7.5]){wall('x',z,-46,-38);wall('x',z,-34,-26,z===7.5?[-30]:[]);}
 for(const z of [-26,-21,-13.5,-9,-1,3.5,11,16]){bed(-44.5,z,true);cube(M.steel,-43,1,z+.8,.08,2,.08,true);}
 for(const z of [-27,-15,-2,17]){bed(-27.5,z,true);cab(-32.8,z+(z>0?1:0),.8,1.4);}
 for(let z=-26;z<=18;z+=7)lamp(-36,z);
 sign('尊享病区',-25.7,H+1.4,-6,Math.PI/2,7,1.4);sign('302 病房 · 禁止入内',-37.75,2.9,-18.8,Math.PI/2,3,.45,'#7a2a20');

 /* ---- 生化实验楼（东）：主走廊 + 培养室 ---- */
 floor(26,-30,46,20);roof(26,-30,46,20);
 wall('x',-30,26,46,[36],'out');wall('x',20,26,46,[36],'out');wall('z',46,-30,20,[],'out');wall('z',26,-30,20,[-24,7],'out');
 wall('z',34,-30,-6,[-23,-12]);wall('z',38,-30,-6,[-23,-12]);wall('x',-17.5,26,34,[30]);wall('x',-17.5,38,46,[42]);wall('x',-6,26,46,[30,36,42]);
 for(const [x,z] of [[29,-27],[29,-21],[43,-27],[43,-21],[43,-15],[43,-9]])tube(x,z);
 bench(28,-13.5,32,-12);bench(28,-9.5,32,-8.4);
 for(const [x,z] of [[30,-1],[30,12],[42,-1],[42,12]])bench(x-2,z-.7,x+2,z+.7);
 for(const [x,z] of [[36,2],[36,11]])tube(x,z);
 for(const z of [-26,-18,-10,-2,6,14]){lamp(36,z);lamp(29,z);lamp(43,z);}
 sign('圣澜生命科学中心',25.7,H+1.4,-6,-Math.PI/2,8,1.4,'#6a5a10','#fff2b0');sign('BSL-4 ☣',36,3.1,-5.75,0,3,.7,'#d9b12a','#171717');sign('BSL-4 ☣',36,3.1,-6.25,Math.PI,3,.7,'#d9b12a','#171717');

 /* ---- 两条连廊 ---- */
 for(const s of [-1,1]){const a=s<0?-26:18,b=s<0?-18:26;floor(a,4.6,b,9.4);roof(a,4.9,b,9.1);
  for(const z of [4.8,9.2]){wall('x',z,a,b,[(a+b)/2],'out');}}

 /* ---- 太平间（西北）与配电房（东北） ---- */
 for(const s of [-1,1]){const a=s<0?-46:32,b=s<0?-32:46;floor(a,-47,b,-36);roof(a,-47,b,-36);const m=(a+b)/2;
  wall('x',-36,a,b,[m],'out');wall('x',-47,a,b,[],'out');wall('z',a,-47,-36,s>0?[-41.5]:[],'out');wall('z',b,-47,-36,s<0?[-41.5]:[],'out');lamp(m,-41.5);
  if(s<0){for(let k=0;k<4;k++)bed(a+2+k*2.6,-44.6,false);sign('太平间',m,3.2,-35.7,0,4,.8,'#222a2a');}
  else{for(let k=0;k<4;k++)cab(a+2.2+k*3,-45.6,1.8,1.2);sign('配电房',m,3.2,-35.7,0,4,.8,'#6a5a10','#fff2b0');}}

 /* ---- 北面：直升机停机坪（高台）与花园空地 ---- */
 block('plat',-14,-49,14,-34,0,2.4,true,3,2.4);
 for(const x of [-11,11])for(let k=0;k<6;k++)block('step',x-2,-34+(5-k),x+2,-34+(6-k),0,2.4*(k+1)/7,true);
 for(const [x0,z0,x1,z1] of [[-14,-34.15,-13,-34],[-9,-34.15,9,-34],[13,-34.15,14,-34]]){solid(x0,z0,x1,z1,2.4,3.4);cube(M.yellow,(x0+x1)/2,3.35,(z0+z1)/2,x1-x0,.08,.1);for(let x=x0;x<=x1+.01;x+=Math.max(1,(x1-x0)/10))cube(M.yellow,x,2.9,(z0+z1)/2,.08,.9,.08,true);}
 {const c=cv(512,512,(x)=>{x.strokeStyle='#e8e2c8';x.lineWidth=22;x.beginPath();x.arc(256,256,230,0,7);x.stroke();x.fillStyle='#e8e2c8';x.font='bold 300px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('H',256,270);});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(11,11),new THREE.MeshBasicMaterial({map:tex(c),transparent:true,color:0x8a8a8a,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(0,2.42,-41.5);g.add(m);}
 crate(-12,-47,1);crate(12,-47,2);
 // 花园：喷水池、花坛、树
 block('plat',-4,-22,4,-14,0,.9);cube(M.water,0,.93,-18,7,.06,7,true);block('plat',-.6,-18.6,.6,-17.4,.9,3);
 for(const [x,z] of [[-14,-22],[14,-22],[-14,-12],[14,-12]]){block('plat',x-2.5,z-.7,x+2.5,z+.7,0,.9);for(let k=-2;k<=2;k+=1)add(new THREE.Mesh(new THREE.IcosahedronGeometry(.55,0),M.bush),x+k,1.25,z);}
 for(const [x,z] of [[-22,-26],[22,-26],[-22,-14],[22,-14],[-8,-28],[8,-28]])tree(x,z);
 for(const [x,z,n] of [[-21,-2,1],[21,-2,1],[-22,14,2],[22,14,1],[-7,-11,1],[7,-11,1],[-27,-41,1],[27,-41,2]])crate(x,z,n);

 /* ---- 南面：急诊停车场 ---- */
 ambulance(-14,29,true);ambulance(14,33,true);ambulance(-30,34,false);ambulance(34,28,false);
 for(const [x,z] of [[-42,28],[-42,40],[42,40]]){block('white',x-3,z-2.2,x+3,z+2.2,0,2.4);cube(M.green,x,2.6,z,6.4,.4,4.8);sign('隔离帐篷',x+(x<0?3.02:-3.02),1.6,z,x<0?Math.PI/2:-Math.PI/2,3,.7);}
 for(const [x0,z0,x1,z1] of [[-12,40,-8,40.8],[8,40,12,40.8],[-24,41,-19,41.8],[19,41,24,41.8],[-10,38,-6,38.8],[6,38,10,38.8]]){block('yellow',x0,z0,x1,z1,0,1.1);cube(M.dark,(x0+x1)/2,.75,(z0+z1)/2,x1-x0+.02,.18,z1-z0+.02,true);}
 for(const [x,z,n] of [[-22,26,1],[22,26,2],[0,36,1]])crate(x,z,n);
 block('out',-5,44.5,-3,46.5,0,3,false,2,3);block('out',3,44.5,5,46.5,0,3,false,2,3);sign('急 诊',0,3.6,45.5,Math.PI,6,1.1,'#7a2a20');
 for(const [x,z] of [[-20,33],[20,33],[-38,16],[-24,-32],[24,-32],[0,26],[-48,26],[48,26]]){solid(x-.12,z-.12,x+.12,z+.12,0,5);cube(M.dark,x,2.5,z,.2,5,.2);cube(M.lamp,x,5,z,.9,.18,.4,true);}

 /* ---- 立体层：楼顶（门诊+两条连廊+住院部+实验楼连成一片）与南面两座高台 ---- */
 // 沿 z 方向的楼梯：顶端贴着 z0，朝 dir 方向往下
 const stair=(x0,x1,z0,dir,n,first,top)=>{const R_=top/n;for(let i=0;i<n;i++){const h=R_*(n-i),a=i===0?z0:z0+dir*(first+i-1),b=z0+dir*(first+i);block('step',x0,Math.min(a,b),x1,Math.max(a,b),0,h,true);}
  for(const x of [x0+.06,x1-.06])for(let i=1;i<n;i+=2)cube(M.yellow,x,R_*(n-i)+.5,z0+dir*(first+i-.5),.07,1,.07,true);};
 stair(4,7,20.3,1,11,.7,H+.35);stair(-7,-4,20.3,1,11,.7,H+.35);   // 门诊楼南侧
 stair(4,6,-6.3,-1,11,.7,H+.35);stair(-6,-4,-6.3,-1,11,.7,H+.35); // 门诊楼北侧
 stair(-31,-28,20.3,1,11,.7,H+.35);stair(28,31,20.3,1,11,.7,H+.35); // 住院部、实验楼南侧
 const TOP=H+.35,unit=(x,z,w,d,h)=>{solid(x-w/2,z-d/2,x+w/2,z+d/2,TOP,TOP+h);cube(M.steel,x,TOP+h/2,z,w,h,d);cube(M.dark,x,TOP+h+.04,z,w*.7,.08,d*.7,true);};
 for(const [x,z,w,d,h] of [[-12,0,2.4,1.6,1.2],[11,13,2.4,1.6,1.2],[0,7,1.4,3,1],[-40,-22,2,2,1.3],[-32,-6,3,1.6,1],[-40,10,2,2,1.3],[40,-22,2,2,1.3],[32,-2,1.6,3,1],[39,12,2.4,1.6,1.2]])unit(x,z,w,d,h);
 for(const [x,z] of [[-42,-27],[42,-27],[0,-2]]){solid(x-1.2,z-1.2,x+1.2,z+1.2,TOP,TOP+2.2);const t=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,2.2,14),M.steel);add(t,x,TOP+1.1,z);}
 for(const s of [-1,1]){const a=s<0?-36:26,b=s<0?-26:36;block('plat',a,40,b,48,0,3.2,true,3,3.2);
  stair(s<0?-35:31,s<0?-32:34,40,-1,9,1,3.2);
  for(const [x0,z0,x1,z1] of [[a,40,s<0?-35:31,40.15],[s<0?-32:34,40,b,40.15],[s<0?b-.15:a,40,s<0?b:a+.15,48]]){solid(x0,z0,x1,z1,3.2,4.1);cube(M.yellow,(x0+x1)/2,4.05,(z0+z1)/2,x1-x0,.1,z1-z0);cube(M.yellow,(x0+x1)/2,3.65,(z0+z1)/2,x1-x0,.07,z1-z0,true);}
  crate((a+b)/2+s*2,45,1);bx[bx.length-1].y0=3.2;bx[bx.length-1].y1=4.5;g.children[g.children.length-1].position.y=3.85;}

 return {group:g,boxes:bx,r:R,name:'生化医院',sites:[buildSite('A',-14,-17,[[-16,-19,.8,2.4],[-14,-15,2.4,.8]]),buildSite('B',14,-17,[[15.2,-19,.8,2.4],[11.6,-15,2.4,.8]])],
  atk:[[0,41],[-3,41],[3,41],[-6,42],[6,42]],def:[[0,-27],[-3,-27],[3,-27],[-6,-26],[6,-26]],
  zsp:[[-46,45],[46,45],[-46,24],[46,24],[-29,-47],[29,-47],[-36,-26],[36,-26],[-20,-31],[20,-31]],
  camp:{deckW:[[-33,43],[-29,43],[-31,46],[-28,46],[-34,46]],deckE:[[33,43],[29,43],[31,46],[28,46],[34,46]],pad:[[-6,-43],[0,-44],[6,-43],[-3,-39],[3,-39]],lobby:[[-6,12],[0,11.5],[6,12],[-2,17.5],[2,17.5]],ward:[[-36,-27],[-36,-20],[-30,-11],[-30,1],[-36,16]],lab:[[36,-27],[36,-20],[30,1],[42,6],[36,16]],park:[[-6,34],[6,34],[0,33],[-9,42],[9,42]]},
  campN:{deckW:'西侧高台',deckE:'东侧高台',pad:'停机坪',lobby:'门诊大厅',ward:'住院部',lab:'实验楼',park:'急诊停车场'},
  ground:groundMatOf(roadC,.92)};})();
/* ================= 高级生存：港区 ================= */
const SEA={u:{t:{value:0},sunDir:{value:new V3(.3,.35,.88).normalize()}}};
const HARBOR=(()=>{const g=new THREE.Group();g.visible=false;scene.add(g);const bx=[],R=60,QZ=40;
 const cv=(w,h,f)=>{const [c,x]=mkC(w,h);f(x,w,h);return c;};
 const stain=(x,w,h,n,col)=>{for(let i=0;i<n;i++){const px=Math.random()*w,py=Math.random()*h,r=rand(10,70),gr=x.createRadialGradient(px,py,0,px,py,r);gr.addColorStop(0,`rgba(${col},${rand(.08,.22)})`);gr.addColorStop(1,`rgba(${col},0)`);x.fillStyle=gr;x.fillRect(px-r,py-r,2*r,2*r);}};
 const S=(col,rough=.7,metal=.1)=>new THREE.MeshStandardMaterial({color:lin(col),roughness:rough,metalness:metal});
 const T=(c,rough=.85)=>new THREE.MeshStandardMaterial({map:tex(c),roughness:rough});
 const conc=cv(512,512,(x,w,h)=>{x.fillStyle='#86867f';x.fillRect(0,0,w,h);stain(x,w,h,70,'40,36,30');speck(x,w,h,14000,.18);speck(x,w,h,4000,.12,false);x.strokeStyle='rgba(30,30,30,.45)';x.lineWidth=3;x.strokeRect(0,0,w,h);});
 const corr=cv(256,256,(x,w,h)=>{for(let i=0;i<w;i+=16){const gr=x.createLinearGradient(i,0,i+16,0);gr.addColorStop(0,'#55656f');gr.addColorStop(.5,'#8b9ba4');gr.addColorStop(1,'#4b5a64');x.fillStyle=gr;x.fillRect(i,0,16,h);}stain(x,w,h,18,'110,60,30');speck(x,w,h,2500,.2);});
 const brick=cv(256,256,(x,w,h)=>{x.fillStyle='#b9ab97';x.fillRect(0,0,w,h);for(let j=0;j<h;j+=20)for(let i=(j/20%2)*-20;i<w;i+=40){x.fillStyle=`rgb(${140+rand(-18,18)|0},${78+rand(-12,12)|0},${60+rand(-10,10)|0})`;x.fillRect(i+1,j+1,38,18);}speck(x,w,h,3000,.18);});
 const plaster=cv(256,256,(x,w,h)=>{x.fillStyle='#d8d2c2';x.fillRect(0,0,w,h);stain(x,w,h,20,'90,80,60');speck(x,w,h,4000,.12);});
 const tiles=cv(256,256,(x,w,h)=>{for(let j=0;j<h;j+=24)for(let i=(j/24%2)*-16;i<w;i+=32){x.fillStyle=`rgb(${150+rand(-20,20)|0},${64+rand(-10,10)|0},${48+rand(-8,8)|0})`;x.beginPath();x.moveTo(i,j);x.lineTo(i+30,j);x.lineTo(i+30,j+18);x.quadraticCurveTo(i+15,j+28,i,j+18);x.fill();}});
 const hazard=cv(128,32,(x,w,h)=>{x.fillStyle='#d9b12a';x.fillRect(0,0,w,h);x.fillStyle='#222';for(let i=-32;i<w;i+=32){x.beginPath();x.moveTo(i,h);x.lineTo(i+16,h);x.lineTo(i+48,0);x.lineTo(i+32,0);x.fill();}});
 const M={wh:T(corr,.6),brick:T(brick),plaster:T(plaster),conc:T(conc),roofM:S(0x47525a,.6,.3),steel:S(0x9aa3a8,.35,.8),rail:S(0xd9a12a,.5,.4),dark:S(0x24282c,.7,.3),wood:S(0x7a5c40,.85),white:S(0xe2e2dc,.6),red:S(0xa8392c,.6),blue:S(0x27527e,.55,.2),
  glass:new THREE.MeshStandardMaterial({color:lin(0x6f93a8),roughness:.08,metalness:.7}),lamp:new THREE.MeshStandardMaterial({color:0x222222,emissive:lin(0xffd9a0),emissiveIntensity:1.6})};
 const tile=T(tiles,.7);tile.side=THREE.DoubleSide;M.roofM.side=THREE.DoubleSide;
 const add=(m,x,y,z,ns)=>{m.position.set(x,y,z);m.castShadow=!ns;m.receiveShadow=true;g.add(m);return m;};
 const cube=(mat,x,y,z,w,h,d,ns)=>{const m=new THREE.Mesh(boxGeo,mat);m.scale.set(w,h,d);return add(m,x,y,z,ns);};
 const solid=(x0,y0,z0,x1,y1,z1)=>bx.push({x0,y0,z0,x1,y1,z1});
 const block=(mat,x0,z0,x1,z1,y0,y1)=>{const w=x1-x0,h=y1-y0,d=z1-z0;add(new THREE.Mesh(uvBox(w,h,d,3,3),mat),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);solid(x0,y0,z0,x1,y1,z1);};
 const plane=(mat,x0,z0,x1,z1,y,rep)=>{const geo=new THREE.PlaneGeometry(x1-x0,z1-z0),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(x1-x0)/rep,uv.getY(i)*(z1-z0)/rep);const m=new THREE.Mesh(geo,mat);m.rotation.x=-Math.PI/2;return add(m,(x0+x1)/2,y,(z0+z1)/2,true);};
 /* 地面与码头立面 */
 plane(M.conc,-200,-200,200,QZ,0,7);
 {const m=new THREE.Mesh(uvBox(400,4,.8,4,4),M.conc);add(m,0,-2.02,QZ-.4,true);}
 {const hm=new THREE.MeshStandardMaterial({map:tex(hazard,100,1),roughness:.7,polygonOffset:true,polygonOffsetFactor:-2});const p=new THREE.Mesh(new THREE.PlaneGeometry(200,.5),hm);p.rotation.x=-Math.PI/2;add(p,0,.012,QZ-.3,true);}
 for(let x=-56;x<=56;x+=8){add(new THREE.Mesh(new THREE.CylinderGeometry(.22,.28,.55,12),M.dark),x,.27,QZ-1.5);add(new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.14,12),M.dark),x,.6,QZ-1.5);solid(x-.3,0,QZ-1.8,x+.3,.65,QZ-1.2);
  const tire=new THREE.Mesh(new THREE.TorusGeometry(.55,.22,10,20),M.dark);add(tire,x+3,-.7,QZ+.15,true);}
 /* 海边围栏 */
 for(let x=-60;x<=60;x+=2)cube(M.steel,x,.65,QZ-.7,.09,1.3,.09);
 for(const y of [.45,.85,1.27])cube(y>1.2?M.rail:M.steel,0,y,QZ-.7,120,y>1.2?.09:.05,y>1.2?.09:.05,true);
 solid(-62,0,QZ-.8,62,.85,QZ-.6); // 起跳能翻过去
 /* 三面边界：两层集装箱 */
 const cont=(x,z,alongZ,lv)=>{const keep=WORLD,n=boxes.length;WORLD=g;try{container(x,z,alongZ,lv,ci++);}finally{WORLD=keep;}bx.push(...boxes.splice(n));};
 for(let x=-57;x<=57;x+=CL+.05){cont(x,-R+.3,false,0);cont(x,-R+.3,false,1);}
 for(let z=-55;z<=QZ-4;z+=CL+.05)for(const s of [-1,1]){cont(s*(R-.3),z,true,0);cont(s*(R-.3),z,true,1);}
 solid(-R-4,0,-R-4,R+4,7,-R);solid(-R-4,0,-R,-R,7,QZ);solid(R,0,-R,R+4,7,QZ);
 /* 带门洞的墙 */
 const wall=(mat,axis,at,a,b,doors,dw,h)=>{const seg=(s,e,y0,y1)=>{if(e-s<.05)return;axis==='x'?block(mat,s,at-.2,e,at+.2,y0,y1):block(mat,at-.2,s,at+.2,e,y0,y1);};let p=a;for(const d of doors.slice().sort((m,n)=>m-n)){seg(p,d-dw/2,0,h);seg(d-dw/2,d+dw/2,Math.min(h-.3,dw>3?3.8:2.5),h);p=d+dw/2;}seg(p,b,0,h);};
 const gable=(mat,x0,z0,x1,z1,y,rise,over)=>{const w=x1-x0+over*2,d=z1-z0+over*2,half=d/2,len=Math.hypot(half,rise),a=Math.atan2(rise,half);
  for(const s of [-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,len,1,1),mat);if(mat.map){const uv=m.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/3,uv.getY(i)*len/3);}m.rotation.x=-Math.PI/2+s*a;add(m,(x0+x1)/2,y+rise/2,(z0+z1)/2+s*half/2);}
  const sh=new THREE.Shape();sh.moveTo(-half,0);sh.lineTo(half,0);sh.lineTo(0,rise);sh.closePath();for(const x of [x0,x1]){const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),mat.side===THREE.DoubleSide?M.plaster:mat);m.material=M.plaster.clone();m.material.side=THREE.DoubleSide;m.rotation.y=Math.PI/2;add(m,x,y,(z0+z1)/2);}};
 const crate=(x,z,n)=>{solid(x-.65,0,z-.65,x+.65,1.3*n,z+.65);for(let k=0;k<n;k++)cube(crateMat,x,k*1.3+.65,z,1.3,1.3,1.3);};
 const shelf=(x,z,len)=>{solid(x-len/2,0,z-.5,x+len/2,2.4,z+.5);for(const y of [.15,1.2,2.25]){cube(M.rail,x,y,z,len,.1,1);if(y<2)for(let k=-len/2+.7;k<len/2-.4;k+=1.2)cube(Math.random()<.5?crateMat:M.blue,x+k,y+.45,z,.85,.75,.8);}
  for(let k=-len/2;k<=len/2+.01;k+=len/3)for(const s of [-.48,.48])cube(M.dark,x+k,1.2,z+s,.08,2.4,.08);};
 const sign=(text,x,y,z,ry,w,h)=>{const c=cv(512,Math.round(512*h/w),(c2,W,H)=>{c2.fillStyle='#1d2c38';c2.fillRect(0,0,W,H);c2.fillStyle='#f0e6c8';c2.font='bold '+Math.min(H*.66,W/(text.length+.8))+'px sans-serif';c2.textAlign='center';c2.textBaseline='middle';c2.fillText(text,W/2,H/2);});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex(c),color:0xbbbbbb}));m.rotation.y=ry;g.add(m);m.position.set(x,y,z);};
 const warehouse=(x0,z0,x1,z1,name)=>{const H=6,cx=(x0+x1)/2,cz=(z0+z1)/2;wall(M.wh,'x',z0,x0,x1,[cx],5,H);wall(M.wh,'x',z1,x0,x1,[cx],5,H);wall(M.wh,'z',x0,z0,z1,[cz],4,H);wall(M.wh,'z',x1,z0,z1,[cz],4,H);
  gable(M.roofM,x0,z0,x1,z1,H,2.6,.5);sign(name,cx,4.9,z1+.25,0,7,1.1);
  for(const z of [z0+4,z1-4])for(const s of [-1,1])shelf(cx+s*(x1-x0)*.27,z,(x1-x0)*.28);
  crate(x0+2,cz-3.5,2);crate(x0+3.4,cz-3.5,1);crate(x1-2,cz+3.5,2);crate(x1-2,cz+2.1,1);
  for(let x=x0+4;x<x1-2;x+=7){cube(M.lamp,x,H-.2,cz,1.6,.1,.35,true);cube(M.dark,x,H,cz,.15,.15,z1-z0,true);}};
 warehouse(-42,-28,-20,-8,'一号仓库');warehouse(20,-18,44,4,'二号仓库');warehouse(-14,-50,12,-32,'冷链仓库');
 const house=(x0,z0,w,d,mat,door)=>{const x1=x0+w,z1=z0+d,H=3.2,cx=x0+w/2,cz=z0+d/2;
  wall(mat,'x',z0,x0,x1,door==='n'?[cx]:[],2.6,H);wall(mat,'x',z1,x0,x1,door==='s'?[cx]:[],2.6,H);wall(mat,'z',x0,z0,z1,door==='w'||door==='n'?[cz]:[],2.6,H);wall(mat,'z',x1,z0,z1,door==='e'||door==='s'?[cz]:[],2.6,H);
  gable(tile,x0,z0,x1,z1,H,2.2,.55);
  const win=(x,z,ax)=>{cube(M.white,x,1.75,z,ax?1.5:.48,1.25,ax?.48:1.5,true);cube(M.glass,x,1.75,z,ax?1.3:.52,1.05,ax?.52:1.3,true);cube(M.white,x,1.75,z,ax?.06:.56,1.05,ax?.56:.06,true);};
  for(const z of [z0,z1]){win(cx-w*.3,z,true);win(cx+w*.3,z,true);}
  solid(x0+.4,0,z0+.4,x0+2.4,.8,z0+1.4);cube(M.wood,x0+1.4,.74,z0+.9,2,.12,1);cube(M.wood,x0+.55,.37,z0+.9,.12,.74,.8);cube(M.wood,x0+2.25,.37,z0+.9,.12,.74,.8);};
 house(-52,2,10,8,M.brick,'e');house(-36,8,10,9,M.plaster,'s');house(-50,-46,11,9,M.plaster,'e');house(28,-46,10,9,M.brick,'w');house(44,-34,10,8,M.plaster,'s');house(30,14,11,9,M.brick,'n');
 /* 堆场 */
 const stack=(x,z,az,n)=>{for(let l=0;l<n;l++)cont(x,z,az,l);};
 for(const [x,z,az,n] of [[-46,24,0,2],[-34,28,0,1],[-22,22,1,2],[-12,28,0,1],[0,22,0,2],[13,28,1,1],[22,22,0,1],[46,26,1,2],[50,12,0,1],[-8,10,0,1],[10,6,1,2],[-6,-16,1,1],[8,-20,0,2],[-30,-40,0,2],[-26,-52,1,1],[20,-34,1,2],[50,-50,0,1],[-52,-16,1,2],[34,30,0,1],[50,-43,1,1],[-52,-26,0,1],[36,-27,0,1],[23,-52,0,1],[-50,-7,0,2],[-12,-13,1,2],[1,-15,1,1],[-17,10,1,1],[4,27,0,2],[-48,18,0,2],[-27,-35,0,1],[-11,20,0,1],[-8,-6,0,1],[21,-25,0,1],[-20,-38,1,2],[-32,-48,1,2],[11,-12,0,2],[14,19,1,2],[20,-46,0,1],[34,-32,0,1]])stack(x,z,!!az,n);
 for(const [x,z,n] of [[-16,2,1],[-14.6,2,2],[15,-6,1],[4,14,1],[-28,2,2],[38,10,1],[-40,32,1],[26,33,2],[-4,-26,1],[42,-6,1],[50,-18,2]])crate(x,z,n);
 /* 路灯 */
 for(const x of [-48,-24,0,24,48])for(const z of [-30,2,33]){if(z<30&&(x===-24&&z===-30||x===24&&z===2))continue;add(new THREE.Mesh(new THREE.CylinderGeometry(.08,.12,7,8),M.steel),x+3,3.5,z);cube(M.lamp,x+3,7,z,.7,.14,.35,true);solid(x+2.85,0,z-.15,x+3.15,7,z+.15);}
 /* 岸吊（吊臂伸向海面） */
 for(const x of [-34,32]){const keep=WORLD;WORLD=g;try{crane(x,33,0);}finally{WORLD=keep;}for(const lx of [-8,8])solid(x+lx-.55,0,26.45,x+lx+.55,20,27.55);}
 /* 货轮 */
 {const sx=8,sz=82,hull=S(0x232a33,.6,.4);cube(hull,sx,.6,sz,58,5,13);cube(M.red,sx,-1.2,sz,58.3,1.6,13.3);cube(hull,sx+32,.9,sz,6,4.4,9);cube(M.white,sx-22,7,sz,8,8,10);cube(M.dark,sx-22,12.5,sz,2,3,2);cube(M.glass,sx-22,9.6,sz,8.1,1,10.1,true);
  for(let k=0;k<7;k++)for(let r=0;r<2;r++)for(let h=0;h<1+((k*3+r)%3);h++){const ms=containerMats[(k+r*3+h)%containerMats.length];const m=new THREE.Mesh(contGeo,[ms.door,ms.door,ms.side,ms.side,ms.side,ms.side]);add(m,sx-11+k*6.3,3.1+CH/2+h*CH,sz-2.8+r*5.6);}}
 /* 灯塔与防波堤 */
 {const lx=-70,lz=95;cube(M.conc,lx,-1,lz,12,2.4,12);add(new THREE.Mesh(new THREE.CylinderGeometry(1.8,2.6,16,20),M.white),lx,8,lz);add(new THREE.Mesh(new THREE.CylinderGeometry(2.05,2.15,2.5,20),M.red),lx,10,lz);cube(M.lamp,lx,17,lz,2.2,1.8,2.2);add(new THREE.Mesh(new THREE.ConeGeometry(2.2,2,20),M.red),lx,19,lz);}
 /* 海面 */
 {const geo=new THREE.PlaneGeometry(760,380,isTouch?190:300,isTouch?95:150);geo.rotateX(-Math.PI/2);
  /* 近岸网格密、远处稀 */
  const p=geo.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/380,v=(p.getZ(i)+190)/380;p.setX(i,Math.sign(u)*Math.pow(Math.abs(u),1.7)*380);p.setZ(i,QZ+Math.pow(Math.max(0,v),1.8)*360);}
  const waves=`
   #define NW 6
   void wave(in int i,out vec2 d,out float k,out float a,out float w){
    if(i==0){d=vec2(.15,-1.);k=.33;a=.20;}else if(i==1){d=vec2(-.45,-.9);k=.55;a=.11;}else if(i==2){d=vec2(.7,-.72);k=.93;a=.06;}
    else if(i==3){d=vec2(-.9,-.3);k=1.5;a=.032;}else if(i==4){d=vec2(.95,.2);k=2.5;a=.016;}else{d=vec2(.2,1.);k=3.9;a=.009;}
    d=normalize(d);w=sqrt(9.8*k);}`;
  const u=skyMat.uniforms;
  const mat=new THREE.ShaderMaterial({uniforms:{t:SEA.u.t,sunDir:SEA.u.sunDir,top:u.top,mid:u.mid,hor:u.hor,sunC:u.sunC},
   vertexShader:`uniform float t;varying vec3 vW;varying float vH;${waves}
    void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;float damp=mix(.45,1.,smoothstep(${QZ}.,${QZ+9}.,p.z));float h=0.;vec2 off=vec2(0.);
     for(int i=0;i<NW;i++){vec2 d;float k,a,w;wave(i,d,k,a,w);float ph=k*dot(d,p.xz)-w*t;h+=a*sin(ph);off+=d*a*.8*cos(ph);}
     p.y+=h*damp;p.xz+=off*damp*smoothstep(${QZ}.,${QZ+2}.,p.z);vH=h;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`precision highp float;uniform float t;uniform vec3 sunDir,top,mid,hor,sunC;varying vec3 vW;varying float vH;${waves}
    float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
    float rip(vec2 p){return ns(p*.9+vec2(t*.35,-t*.8))*.55+ns(p*2.3+vec2(-t*.9,-t*.6))*.3+ns(p*5.7+vec2(t*1.3,t*.4))*.15;}
    void main(){vec3 V=cameraPosition-vW;float dist=length(V);V/=dist;vec2 q=vW.xz;vec2 g=vec2(0.);float fade=1./(1.+dist*.012);
     for(int i=0;i<NW;i++){vec2 d;float k,a,w;wave(i,d,k,a,w);float ph=k*dot(d,q)-w*t;g+=d*k*a*cos(ph)*(i>2?fade:1.);}
     float e=.08,r0=rip(q);g+=vec2(rip(q+vec2(e,0.))-r0,rip(q+vec2(0.,e))-r0)/e*.16*fade;
     vec3 N=normalize(vec3(-g.x,1.,-g.y));
     float nv=max(dot(N,V),0.);float F=.02+.98*pow(1.-nv,5.);
     vec3 R=reflect(-V,N);R.y=abs(R.y);float h=R.y;vec3 skyc=mix(mix(hor,mid,smoothstep(0.,.18,h)),top,smoothstep(.12,.7,h));
     float s=max(dot(R,sunDir),0.);skyc+=sunC*pow(s,6.)*.2;
     vec3 deep=vec3(.012,.085,.13),shal=vec3(.03,.24,.27);
     float sss=pow(max(dot(V,-vec3(sunDir.x,0.,sunDir.z))*.5+.5,0.),3.)*clamp(vH*2.2+.35,0.,1.);
     vec3 body=mix(deep,shal,clamp(vH*1.4+.3,0.,1.)*.55+sss*.5)*(.75+.35*max(dot(N,sunDir),0.));
     vec3 c=mix(body,skyc,clamp(F,0.,1.));
     c+=sunC*(pow(s,380.)*5.+pow(s,60.)*.35)+vec3(1.,.95,.85)*pow(s,1200.)*6.;
     float n=ns(q*1.7+vec2(t*.4,-t*.5))*.6+ns(q*5.+vec2(-t*.7,t*.3))*.4;
     float edge=q.y-${QZ}.;float wash=1.25+sin(t*1.3+q.x*.21)*.5+sin(t*.9-q.x*.57)*.3;
     float foam=(1.-smoothstep(0.,wash,edge))*smoothstep(.25,.72,n)+smoothstep(.27,.40,vH)*smoothstep(.55,.85,n)*.7*fade;
     vec2 sh=abs(q-vec2(8.,82.))-vec2(29.5,7.);float ds=length(max(sh,0.));foam+=(1.-smoothstep(0.,2.6,ds))*smoothstep(.35,.75,n);
     c=mix(c,vec3(.88,.93,.95),clamp(foam,0.,1.));
     c=mix(c,hor,smoothstep(90.,330.,dist));
     gl_FragColor=vec4(c,1.);}`});
  const m=new THREE.Mesh(geo,mat);m.position.y=-1.25;m.frustumCulled=false;g.add(m);
  m.onBeforeRender=()=>{SEA.u.t.value=(performance.now()/1000)%1000;SEA.u.sunDir.value.copy(SUN_DIR);};}
 return {group:g,boxes:bx,r:R,name:'深水港区',sites:[buildSite('A',-14,-17,[[-16,-19,.8,2.4],[-14,-15,2.4,.8]]),buildSite('B',14,-17,[[15.2,-19,.8,2.4],[11.6,-15,2.4,.8]])],
  atk:[[0,30]],def:[[0,-28]],ground:groundMat};})();
const MAPS={
 yard:{name:'货柜码头',group:YARD,boxes:YARD_BOXES,ground:groundMat,env:ENVS.yard,
  atk:[[7,19.6],[5,19.6],[9,19.6],[3,19.6],[11,19.6]],def:[[-7,-19.6],[-9,-19.6],[-5,-19.6],[-3,-19.6],[-11,-19.6]],
  sites:[buildSite('A',-16.6,-6.6,[[-19.8,-7,.8,2.8],[-17,-9.5,2.8,.8],[-14.2,-5.2,.8,1.8]]),buildSite('B',10.6,-6.4,[[13.9,-6.6,.8,2.8],[10.6,-9.4,2.8,.8],[7.4,-5,.8,1.8]])]},
 sand:Object.assign(SAND,{env:ENVS.sand}),
 snow:Object.assign(SNOW,{env:ENVS.snow}),
 chem:Object.assign(CHEM,{env:ENVS.chem}),
 storm:Object.assign(STORM,{env:ENVS.storm}),
 ridge:Object.assign(RIDGE,{env:ENVS.ridge,protect:true}),
 rail:Object.assign(RAIL,{env:ENVS.rail,protect:true}),
 hosp:Object.assign(HOSP,{env:ENVS.hosp}),
 harbor:Object.assign(HARBOR,{env:ENVS.harbor}),
 mian:Object.assign(MIAN,{env:ENVS.sand,protect:true})};
let SITES=MAPS.yard.sites,curMap='yard',curEnv=ENVS.yard;
// 下雪
let SNOWN=1400;
const SNOWP=(()=>{const n=7000,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=rand(-18,18);pos[i*3+1]=rand(0,12);pos[i*3+2]=rand(-18,18);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const p=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.07,transparent:true,opacity:.85,depthWrite:false}));p.frustumCulled=false;p.visible=false;scene.add(p);return p;})();
MAPS.push=PUSHMAP;
/* ---- 病毒 U 盘 ---- */
const VIRUS_TEX=(()=>{const [c,x]=mkC(128,128);x.fillStyle='rgba(10,14,18,.8)';x.beginPath();x.arc(64,64,58,0,7);x.fill();x.strokeStyle='#7dff6a';x.lineWidth=6;x.stroke();
 x.fillStyle='#7dff6a';x.save();x.translate(64,64);for(let k=0;k<8;k++){x.rotate(Math.PI/4);x.fillRect(-3,-38,6,16);x.beginPath();x.arc(0,-40,6,0,7);x.fill();}x.restore();
 x.beginPath();x.arc(64,64,20,0,7);x.fill();return srgb(c);})();
const virusMesh=new THREE.Group();
{
 const u=new THREE.Mesh(boxGeo,darkSteel);u.scale.set(.2,.05,.07);virusMesh.add(u);
 const band=new THREE.Mesh(boxGeo,new THREE.MeshBasicMaterial({color:lin(0x7dff6a)}));band.scale.set(.06,.055,.075);band.position.x=.05;virusMesh.add(band);
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:VIRUS_TEX,transparent:true,depthWrite:false}));sp.scale.set(.42,.42,1);sp.position.y=.42;virusMesh.add(sp);
 const beam=new THREE.Mesh(beamGeo,new THREE.MeshBasicMaterial({color:lin(0x7dff6a),transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false}));beam.position.y=1.5;virusMesh.add(beam);
 virusMesh.visible=false;scene.add(virusMesh);}
/* ---- 士兵 ---- */
const spawnsOf=t=>t==='atk'?MAPS[curMap].atk:MAPS[curMap].def;
/* 各兵种人机的开火方式：burst=一次扣几发，gap=连发间隔，cool=两次之间停多久，aim=开第一枪前要瞄多久 */
const BOTW={
 assault:{mag:30,reload:2.2,gap:.12,cool:[.8,1.7],range:32,burst:d=>d<9?5:3,aim:0,acc:1,dmg:d=>rand(9,13),pdmg:d=>rand(7,11),snd:'enemy'},
 medic:{mag:32,reload:2,gap:.075,cool:[.7,1.3],range:24,burst:d=>d<10?8:4,aim:0,acc:.92,dmg:d=>rand(6,9),pdmg:d=>rand(4,7),snd:'smg'},
 engineer:{mag:6,reload:3,gap:0,cool:[1.1,1.5],range:20,burst:d=>1,aim:.15,acc:1.6,dmg:d=>d<7?rand(55,75):d<13?rand(24,36):rand(9,15),pdmg:d=>d<7?rand(34,46):d<13?rand(16,24):rand(6,10),snd:'sg',pel:7},
 sniper:{mag:5,reload:3.2,gap:0,cool:[2.3,3.2],range:45,burst:d=>1,aim:.9,acc:1.45,far:true,dmg:d=>rand(75,100),pdmg:d=>rand(55,70),snd:'sniper',still:true}};
const botW=s=>BOTW[s.cls]||BOTW.assault;
const _w=new V3();
/*DUELMOD*/
/*COOPMOD*/
/* ================= 单挑联机（PeerJS 点对点 · 2 位房间号 · 00-99 扫描）================= */
const DUELK=10,NETP='hgsd1-',NET={peer:null,conn:null,role:'',room:'',name:'玩家'+(100+((Math.random()*900)|0)),opp:'对手',oppReady:false,meReady:false,inGame:false,go:false,sendT:0,pup:null,rx:null,oppDead:false,lastOpp:null,sps:[],guestSp:null,initSp:null,scanning:false,probe:null,pend:{}};
const r2=v=>Math.round(v*100)/100,duSet=t=>{$('duStat').textContent=t;$('duStat2').textContent=t;};
const USER={name:'',id:''};
/* ================= 合作生存（房主跑完整模拟，队友同步观看并参战）================= */
NET.mode='duel';
NET.coop=false;
NET.gh=null;
NET.gAlive=true;
NET.eid=0;
NET.snapT=0;
NET.over=false;
NET.left=0;
NET.pe=new Map();
NET.snap=null;
NET.tgtG=false;
const KCODE=['grunt','flyer','rammer'];
/* ================= 爆破联机（最多 10 名真人，机器人补位；房主跑完整模拟）================= */
NET.bn=false;
NET.conns=[];
NET.pids=0;
NET.slots=[];
NET.me='H';
NET.snapB=null;
NET.sid=-1;
NET.bsT=0;
NET.pu=new Map();
NET.pteam={};
const BNN=10;
/* ---- 载具：坦克、直升机（增援，战死后会重新刷新）---- */
const VEH=[];
const SHELLS=[];
let _shG=null,_shM=null;
const VHD={rt:0,rg:0,sx:0,sz:0,sp:0,vy:0,py:0};
/* ---- 试验战场：8V8 占点，兵力耗尽的一方失败 ---- */
const BF={TK:150,FREEZE:5};
/* ---- 突破战：雪岭 · 12V12 · 进攻方兵力有限，防守方无限，逐个大区推进 ---- */
const ICP={armor:'<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',drone:'<circle cx="12" cy="12" r="2.4"/><circle cx="5" cy="5" r="2.4"/><circle cx="19" cy="5" r="2.4"/><circle cx="5" cy="19" r="2.4"/><circle cx="19" cy="19" r="2.4"/><path d="M7 7l3 3M17 7l-3 3M7 17l3-3M17 17l-3-3"/>',uav:'<path d="M12 2l2 7 8 4v2l-8-2-1 6 3 2v1l-4-1-4 1v-1l3-2-1-6-8 2v-2l8-4z"/>',home:'<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',flag:'<path d="M6 3v18M6 4h12l-3 4 3 4H6"/>',tank:'<path d="M3 15h18l-2 4H5zM7 15v-3h9v3M12 12V9h8"/>',heli:'<path d="M3 5h18M12 5v4M6 11a3 3 0 013-2h6a3 3 0 013 3v3H7a3 3 0 01-3-3zM18 12h4"/>',man:'<circle cx="12" cy="8" r="3.5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',check:'<path d="M5 12l5 5 9-10"/>',medal:'<circle cx="12" cy="9" r="5"/><path d="M8.5 13L7 21l5-3 5 3-1.5-8"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'};
const ico=(n,c)=>'<svg class="ic'+(c?' '+c:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+ICP[n]+'</svg>';
const BK={TK:500,GOAL:100,TL:1500,PTS:{A:8,B:10,C:10},BONUS:{A:8,B:12,C:14},TKADD:[80,100,0],ATKHQ:[104,57,3],DEFHQ:[21,-31,-104],AX:[0,0,0],DX:[0,0,0],vx:16,SEC:['A','B','C'],
 NAME:{atk:'赤鹰 · 红队指挥官',def:'磐石 · 蓝队指挥官'},COL:{atk:0xd8372a,def:0x2f7fd6},COST:{armor:300,drone:500,uav:800}};
let FLAGSA=null;
const BKG=new THREE.Group();
RIDGE.group.add(BKG);
const HQM={atk:[],def:[]};
{const bmat=new THREE.MeshStandardMaterial({color:lin(0x8a7a5a),roughness:.95});
 ['atk','def'].forEach(side=>{(side==='atk'?BK.ATKHQ:BK.DEFHQ).forEach(z=>{const gr=new THREE.Group();gr.position.set(0,0,z);gr.visible=false;
  const col=BK.COL[side],mt=new THREE.MeshStandardMaterial({color:lin(col),emissive:lin(col),emissiveIntensity:.4,roughness:.7,side:THREE.DoubleSide});
  for(const sx of [-13,13]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,7,8),bmat);p.position.set(sx,3.5,0);gr.add(p);const b=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.7),mt);b.position.set(sx+1.3,6.1,0);gr.add(b);}
  for(let k=0;k<10;k++){const s=new THREE.Mesh(boxGeo,bmat);s.scale.set(2,.7,.8);s.position.set(-9+k*2,.35,side==='atk'?-3.2:3.2);gr.add(s);}
  const L=new THREE.PointLight(lin(col),3.5,22,2);L.position.set(0,4,0);gr.add(L);BKG.add(gr);HQM[side].push(gr);});});}
const WALL=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(260,26),new THREE.MeshBasicMaterial({color:0xff3030,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false,fog:false}));m.position.y=13;BKG.add(m);return m;});
const bkAct=()=>FLAGS.filter(f=>f.sec===BK.SEC[Math.min(2,D.bk.stage)]);
const bkHqZ=(team,st)=>(team==='atk'?BK.ATKHQ:BK.DEFHQ)[st===undefined?D.bk.stage:st];
const bkHqX=(team,st)=>(team==='atk'?BK.AX:BK.DX)[st===undefined?D.bk.stage:st];
const BKMAP={ridge:{ATKHQ:[104,57,3],DEFHQ:[21,-31,-104],AX:[0,0,0],DX:[0,0,0],vx:16},rail:{ATKHQ:[98,50,-64],DEFHQ:[62,-30,-100],AX:[-88,66,-84],DX:[84,-43,92],vx:12}};
/* ---------- 语音与字幕 ---------- */
let _vo=null,curAud=null,subTok=0;
const bkVo=()=>_vo||(_vo=(()=>{try{return JSON.parse(document.getElementById('vo').textContent);}catch(e){return {};}})());
/* ---------- 兵种（仅突破战） ---------- */
Object.assign(ICP,{assault:'<path d="M3 13h12l2-3h4M7 13v5M11 13v3M15 10v-2"/>',medic:'<path d="M12 4v16M4 12h16"/>',engineer:'<path d="M14 6a4 4 0 005 5l-9 9-3-3 9-9a4 4 0 01-2-2z"/>',sniper:'<circle cx="12" cy="12" r="6"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>'});
const CLSORD=['assault','medic','engineer','sniper'];
const CLS={
 assault:{n:'突击兵',d:'突击步枪 · 2 手雷 · 25 护甲',w:null,nades:{frag:2,molo:1},armor:25,sc:[1,1,1]},
 medic:{n:'医疗兵',d:'冲锋枪 · 持续回血 · 治疗身边队友',w:{name:'冲锋枪',mag:35,res:210,rpm:900,dmg:22,head:1.9,spreadHip:.02,spreadAds:.0035,kick:.008,kickYaw:.004,reload:2,fov:56},nades:{frag:1,molo:0},armor:0,sc:[1,1,.78],st:0xffffff},
 engineer:{n:'工程兵',d:'重型霰弹枪 · 9 颗弹丸 · 修载具 · 工兵铲 · 4 手雷',w:{name:'重型霰弹枪',mag:6,res:36,rpm:70,auto:false,dmg:95,pel:9,pelDmg:15,head:1.3,spreadHip:.07,spreadAds:.034,kick:.055,kickYaw:.012,reload:3.2,fov:56},nades:{frag:3,molo:1},armor:50,sc:[1.25,1.5,.92],st:0xff8a1f,shovel:true},
 sniper:{n:'狙击兵',d:'狙击步枪 · 高倍镜 · 一枪爆头',w:{name:'狙击步枪',mag:5,res:30,rpm:48,auto:false,dmg:140,head:2.3,spreadHip:.09,spreadAds:.0004,kick:.03,kickYaw:.006,reload:3.4,fov:16,bob:.6},nades:{frag:1,molo:0},armor:0,sc:[.95,.95,1.25],st:0x3f5a35}};
const CLS0=Object.assign({},WEAP[0]);
delete CLS0.model;
const SEC0=Object.assign({},WEAP[1]);
delete SEC0.model;
const PRIM={ar:{n:'突击步枪',w:CLS0,sc:[1,1,1],part:''},smg:{n:'冲锋枪',w:CLS.medic.w,sc:[1,1,.78],part:''},sg:{n:'霰弹枪',w:CLS.engineer.w,sc:[1.25,1.5,.92],part:'pump'},sn:{n:'狙击步枪',w:CLS.sniper.w,sc:[.95,.95,1.25],part:'scope'},
 lmg:{n:'轻机枪',w:{name:'轻机枪',mag:100,res:300,rpm:620,auto:true,dmg:27,head:1.8,spreadHip:.04,spreadAds:.006,kick:.014,kickYaw:.007,reload:4.6,fov:56,bob:1.2},sc:[1.1,1.15,1.3],part:''},
 dmr:{n:'精确射手步枪',w:{name:'精确射手步枪',mag:12,res:72,rpm:200,auto:false,dmg:62,head:2.1,spreadHip:.06,spreadAds:.0012,kick:.02,kickYaw:.004,reload:2.6,fov:36},sc:[1,1,1.12],part:'scope'}};
const PRIMORD=['auto','ar','smg','sg','sn','lmg','dmr'];
const SEC={std:{n:'手枪',w:{}},heavy:{n:'重型手枪',w:{name:'重型手枪',mag:7,res:42,rpm:260,dmg:68,spreadHip:.025,spreadAds:.003,kick:.045,kickYaw:.01,reload:1.9}},mp:{n:'冲锋手枪',w:{name:'冲锋手枪',mag:20,res:120,rpm:700,auto:true,dmg:24,spreadHip:.03,spreadAds:.006,kick:.012,kickYaw:.006,reload:1.7}}};
const NADEP={auto:{n:'按兵种'},f3:{n:'破片雷 x3',frag:3,molo:0},m3:{n:'燃烧瓶 x3',frag:0,molo:3},mix:{n:'破片 x2 + 燃烧 x1',frag:2,molo:1}};
const DEFP={assault:'ar',medic:'smg',engineer:'sg',sniper:'sn'};
const LD={prim:'auto',sec:'std',nade:'auto',mel:'knife'};
try{const o=JSON.parse(localStorage.getItem('hgs-ld')||'{}');for(const k in LD)if(o[k])LD[k]=o[k];}catch(e){}
if(!PRIM[LD.prim]&&LD.prim!=='auto')LD.prim='auto';
if(!SEC[LD.sec])LD.sec='std';
if(!NADEP[LD.nade])LD.nade='auto';
if(!['knife','bat','shovel'].includes(LD.mel))LD.mel='knife';
P.pcls='assault';
try{const v=localStorage.getItem('hgs-cls');if(CLS[v])P.pcls=v;}catch(e){}
P.cls='assault';
const CLSX={ok:false,sc:false};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cls]');if(b)clsPick(b.dataset.cls);});
/* ---------- 兵种特殊装备（X 键） ---------- */
const GADC={assault:{n:'补给箱',max:1,reg:30,cd:1.5},medic:{n:'治疗枪',max:100,reg:0,cd:0},engineer:{n:'毒刺导弹',max:5,reg:26,cd:1.1},sniper:{n:'感应地雷',max:2,reg:35,cd:2}};
const GAD={on:false,k:'',ch:0,rg:0,cd:0,prev:false,crates:[],mines:[],miss:[],beam:null,rt:0,nt:0,gm:null};
const _gadM={};
const SCP={ly:0,lp:0,lx:0,ky:0,ph:0,y0:0,p0:0};
/* ---------- AI 倒地 · 求救 · 救援 · 第三人称（仅突破战） ---------- */
const REVX={rings:[],tags:[],glx:new THREE.MeshBasicMaterial({color:0x35ff80,transparent:true,opacity:.38,depthTest:false,depthWrite:false,side:THREE.BackSide}),
 ring:new THREE.MeshBasicMaterial({color:0x35ff80,transparent:true,opacity:.75,depthTest:false,depthWrite:false,side:THREE.DoubleSide})};
const TP={bot:null,key:''};
const _rv=new V3(),_tpD=new V3(),_tpB=new V3(),_tpC=new V3();
const dpMap=(x,z)=>{const W=520,s=W/(2*HF_H);return [(x+HF_H)*s,(z+HF_H)*s];};
let DPBASE=null;
let RELIEF=null;
/* ================= 黄沙动车站：动车碾压、沙尘暴、AI 应对 ================= */
let RAIL_ON=false;
const SS={k:0,fk:0,state:'calm',next:0,end:0,dotT:0,hudT:0},PANC=[],_SC=new THREE.Color(0xb98a4c).convertSRGBToLinear();
const STORM_BY={name:'沙尘暴',alive:false},RK={V:46,WARN:6,BODY:68};
const railSee=s=>SS.k>.05&&!railIn(s.pos.x,s.pos.z)?40-27*SS.k:40;
/* ---------- 输入绑定 ---------- */
(function bkBind(){
 document.addEventListener('keydown',e=>{if(Game.mode!=='demo'||D.rule!=='bk'||Game.state!=='play')return;
  if(e.code==='KeyG'&&P.down)bkGiveUp();else if(e.code==='Digit6')bkBuy('armor');else if(e.code==='Digit7')bkBuy('drone');else if(e.code==='Digit8')bkBuy('uav');
  else if((e.code==='Space'||e.code==='Enter')&&D.cine){e.preventDefault();bkCineSkip();}});
 $('bkItems').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();e.stopPropagation();if(b.dataset.k==='toggle')$('bkItems').classList.toggle('closed');else bkBuy(b.dataset.k);}});
 ['touchstart','touchend'].forEach(ev=>$('bkItems').addEventListener(ev,e=>e.stopPropagation()));
 $('cine').addEventListener('pointerdown',e=>{if(e.target.closest('#cineSkip')||isTouch)bkCineSkip();});
 $('dpGo').addEventListener('click',()=>{if(D.bk&&D.bk.depOpen&&Game.t>=D.pRes)bkDeploy();});
 $('dpList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;bkDepSel(b.dataset.k,+b.dataset.i);});
 $('dpMap').addEventListener('click',e=>{const K=D.bk;if(!K||!K.depOpen)return;const cv=$('dpMap'),r=cv.getBoundingClientRect(),sc=520/r.width,px=(e.clientX-r.left)*sc,py=(e.clientY-r.top)*sc;
  let best=null,bd=26;const tryP=(k,o,p)=>{const d=Math.hypot(p[0]-px,p[1]-py);if(d<bd&&(k==='home'||bkDepOk(k,o))){bd=d;best={k,i:k==='flag'?FLAGS.indexOf(o):k==='veh'?VEH.indexOf(o):k==='mate'?allies.indexOf(o):0};}};
  tryP('home',null,dpMap(bkHqX(D.side),bkHqZ(D.side)));FLAGS.forEach(f=>{if(f.lock||bkAct().includes(f))tryP('flag',f,dpMap(f.x,f.z));});
  VEH.forEach(v=>{if(v.alive&&v.friend)tryP('veh',v,dpMap(v.x,v.z));});allies.forEach(a=>{if(a.alive)tryP('mate',a,dpMap(a.pos.x,a.pos.z));});
  if(best)bkDepSel(best.k,best.i);});
})();
/* ---- 生化模式：开局全是人类，倒计时后随机两个变母体僵尸，被挠到就会被感染 ---- */
const ZM={PREP:15,TIME:150,MOM:2,ZHP:900,MHP:1800,PZHP:1400,PMHP:2600};
const ZM_BODY=0x6f9a4a,ZM_MOM=0x45692a;
const _kb=new V3();
const WORIG={};
/* ---------------- input: desktop ---------------- */
let locked=false,lockFailed=false;
canvas.addEventListener('click',()=>{if(Game.state==='play'&&!isTouch&&!locked)requestLock();});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;if(!locked&&Game.state==='play'&&!lockFailed&&!(D.bk&&D.bk.depOpen)&&!(typeof MF!=='undefined'&&MF&&MF.tab)&&!(Game.dev&&DEV.open))pause();});
document.addEventListener('pointerlockerror',()=>{lockFailed=true;});
document.addEventListener('mousemove',e=>{if(Game.state!=='play'||isTouch)return;if(!locked&&!lockFailed)return;look(e.movementX||0,e.movementY||0,.0022);});
const CTL={f:'hold',a:isTouch?'tog':'hold',af:false};
try{const q=JSON.parse(localStorage.getItem('hgs-ctl')||'{}');if(q.f==='hold'||q.f==='tog')CTL.f=q.f;if(q.a==='hold'||q.a==='tog')CTL.a=q.a;CTL.af=!!q.af;}catch(e){}
{const sf=$('ctlF'),sa=$('ctlA'),sx=$('ctlAF');if(sf&&sa){sf.value=CTL.f;sa.value=CTL.a;if(sx)sx.checked=CTL.af;if(sx)sx.addEventListener('change',()=>{CTL.af=sx.checked;try{localStorage.setItem('hgs-ctl',JSON.stringify(CTL));}catch(e){}});const sv=()=>{CTL.f=sf.value;CTL.a=sa.value;IN.fire=false;IN.ads=false;const b=$('bAds');if(b)b.classList.remove('on');try{localStorage.setItem('hgs-ctl',JSON.stringify(CTL));}catch(e){}};sf.addEventListener('change',sv);sa.addEventListener('change',sv);}}
canvas.addEventListener('mousedown',e=>{if(Game.state!=='play'||isTouch)return;if(Game.mode==='demo'&&SPEC.on){specStep(e.button===2?-1:1);return;}if(e.button===0){IN.fire=CTL.f==='tog'?!IN.fire:true;}if(e.button===2)IN.ads=CTL.a==='tog'?!IN.ads:true;});
document.addEventListener('mouseup',e=>{if(e.button===0){if(CTL.f!=='tog')IN.fire=false;P.triggerUsed=false;}if(e.button===2&&CTL.a!=='tog')IN.ads=false;});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('wheel',e=>{if(Game.state!=='play')return;cycleWeapon(e.deltaY>0?1:-1);},{passive:true});
const KEYMAP={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'};
document.addEventListener('keydown',e=>{
 if(e.code==='Escape'){if(Game.state==='play'&&lockFailed)pause();return;}
 if(Game.state!=='play')return;
 if(Game.mode==='demo'&&SPEC.on){if(e.code==='ArrowLeft'||e.code==='KeyA')specStep(-1);if(e.code==='ArrowRight'||e.code==='KeyD'||e.code==='Space')specStep(1);return;}
 if(e.code==='KeyE')IN.plant=true;if(e.code==='KeyX')IN.gad=true;
 if(KEYMAP[e.code])IN[KEYMAP[e.code]]=1;
 if(e.code==='ShiftLeft'||e.code==='ShiftRight')IN.sprint=true;
 if(e.code==='Space'){IN.jump=true;e.preventDefault();}
 if(e.code==='KeyC'||e.code==='ControlLeft')IN.crouch=!IN.crouch;
 if(e.code==='KeyR')startReload();
 if(P.dead&&clsOn()&&/^Digit[1-4]$/.test(e.code))clsPick(CLSORD[+e.code[5]-1]);
 if(e.code==='Digit1')switchTo(0);if(e.code==='Digit2')switchTo(1);if(e.code==='Digit3')switchTo(2);if(e.code==='Digit4'&&P.hasBat)switchTo(3);if(e.code==='Digit5'&&P.hasShovel)switchTo(4);
 if(e.code==='KeyM'&&Game.state==='play')mmBig();if(e.code==='KeyT'&&D.rule==='bk'&&Game.mode==='demo'&&D.bk)bkTpToggle();if(e.code==='KeyG')throwNade('frag');if(e.code==='KeyV')throwNade('molo');
 if(e.code==='KeyQ')switchTo(P.lastWeap!==undefined?P.lastWeap:1);
  if(e.code==='KeyX')zmPulseP();
 if(e.code==='KeyF'&&Game.t-P.meleeT>.6&&P.swapT<=0)melee(true);
 if(e.code==='KeyV')inspectStart();
});
document.addEventListener('keyup',e=>{if(e.code==='KeyE')IN.plant=false;if(e.code==='KeyX')IN.gad=false;if(KEYMAP[e.code])IN[KEYMAP[e.code]]=0;if(e.code==='ShiftLeft'||e.code==='ShiftRight')IN.sprint=false;});
/* ---------------- input: touch ---------------- */
const touches={};
let stickId=null,stickO={x:0,y:0};
if(isTouch){
 $('touch').hidden=false;
 const fireUp=()=>{if(!Object.values(touches).some(v=>v.kind==='bFire'||v.kind==='bFireL')){IN.fire=false;P.triggerUsed=false;}};
 const fDn=()=>{IN.fire=CTL.f==='tog'?!IN.fire:true;},fUp=()=>{if(CTL.f==='tog'){P.triggerUsed=false;return;}fireUp();};
 btn('bFire',fDn,fUp);btn('bFireL',fDn,fUp);
 btn('bAds',()=>{IN.ads=CTL.a==='hold'?true:!IN.ads;$('bAds').classList.toggle('on',IN.ads);},()=>{if(CTL.a==='hold')IN.ads=false;$('bAds').classList.toggle('on',IN.ads);});
 btn('bJump',()=>{IN.jump=true;});
 btn('bCrouch',()=>{IN.crouch=!IN.crouch;},()=>{$('bCrouch').classList.toggle('on',IN.crouch);});
 btn('bReload',()=>startReload());
 btn('bSwap',()=>cycleWeapon(1));
 btn('bInspect',()=>inspectStart());
 btn('bPlant',()=>{IN.plant=true;},()=>{IN.plant=false;});btn('bGad',()=>{IN.gad=true;},()=>{IN.gad=false;});btn('bPulse',()=>zmPulseP());
 btn('bFrag',()=>throwNade('frag'));btn('bMolo',()=>throwNade('molo'));
 btn('bPause',()=>pause());
 const tz=$('touch');
 document.addEventListener('touchstart',e=>{if(Game.state!=='play')return;for(const t of e.changedTouches){if(touches[t.identifier])continue;
   if(t.clientX<innerWidth*.45&&stickId===null){stickId=t.identifier;stickO={x:t.clientX,y:t.clientY};touches[t.identifier]={kind:'stick'};const s=$('stick');s.style.display='block';s.style.left=t.clientX+'px';s.style.top=t.clientY+'px';$('knob').style.transform='';}
   else touches[t.identifier]={kind:'look',x:t.clientX,y:t.clientY};}},{passive:false});
 document.addEventListener('touchmove',e=>{if(Game.state!=='play')return;e.preventDefault();for(const t of e.changedTouches){const o=touches[t.identifier];if(!o)continue;
   if(o.kind==='stick'){let dx=t.clientX-stickO.x,dy=t.clientY-stickO.y;const l=Math.hypot(dx,dy),mx=55;if(l>mx){dx*=mx/l;dy*=mx/l;}IN.joy.set(dx/mx,dy/mx);$('knob').style.transform=`translate(${dx}px,${dy}px)`;}
   else if(o.kind==='look'||o.kind==='bFire'||o.kind==='bFireL'){look(t.clientX-o.x,t.clientY-o.y,.0052);o.x=t.clientX;o.y=t.clientY;}}},{passive:false});
 const tend=e=>{for(const t of e.changedTouches){const o=touches[t.identifier];if(o&&o.kind==='stick'){stickId=null;IN.joy.set(0,0);$('stick').style.display='none';}if(o&&(o.kind==='stick'||o.kind==='look'))delete touches[t.identifier];}};
 document.addEventListener('touchend',tend);document.addEventListener('touchcancel',tend);
}
$('gfx').addEventListener('change',applyQuality);
$('sens').addEventListener('input',e=>sens=+e.target.value);
$('vol').addEventListener('input',e=>{if(A.master)A.master.gain.value=+e.target.value;});
/* ---- 大厅：形象 / 面板 ---- */
// h = 站立时的视角高度（米）；gl / sl = 局内手套、袖子的颜色
const SKINS=[{n:'原皮',o:{nohat:true},c:'#d8b090',h:1.62,gl:0xd8b090,sl:0xc79d78},
 {n:'蓝盔队友',o:{trim:0x2f7fd6},c:'#2f7fd6',h:1.66,gl:0x20252b,sl:0x2f7fd6},
 {n:'红描边敌人',o:{outline:true},c:'#ff4a3a',h:1.56,gl:0x2a1a18,sl:0xa83228},
 {n:'黄金英雄',o:{trim:0xffc830,body:0xd9a520},c:'#ffc830',h:1.74,gl:0x5a4410,sl:0xe0b030},
 {n:'僵尸',o:{body:0x6f9a4a},c:'#6f9a4a',h:1.5,gl:0x5a8a3a,sl:0x3f6a2a},
 {n:'冲撞机兵',k:'rammer',o:{},c:'#b8543a',h:1.88,gl:0x3a2a24,sl:0xb8543a},
 {n:'Shino',o:{vrm:1},c:'#5a5f9a',h:1.55,gl:0xf0c8b0,sl:0x2a3050}];
let skinI=0,skinBot=null,skinBuilt=-1;
try{const v=+localStorage.getItem('hgs-skin');if(v>=0&&v<SKINS.length)skinI=v;}catch(e){}
SKINS.forEach((S,i)=>{const b=document.createElement('button');b.type='button';b.className='chip';b.title=S.n;b.setAttribute('aria-label',S.n);b.style.setProperty('--c',S.c);b.addEventListener('click',()=>skinSet(i));$('skChips').appendChild(b);});
skinApply();
KSKIN.forEach((S,i)=>{const b=document.createElement('button');b.type='button';b.className='chip';b.title=S.n;b.setAttribute('aria-label','匕首 '+S.n);b.style.setProperty('--c',S.c);b.addEventListener('click',()=>knPick(i));$('knChips').appendChild(b);});
$('knPrev').addEventListener('click',()=>knPick(KS.i-1));
$('knNext').addEventListener('click',()=>knPick(KS.i+1));
knifeSkin(KS.i);
document.querySelectorAll('#modes button').forEach(b=>b.addEventListener('click',()=>{$('clsBar').hidden=D.rule!=='bk';}));
$('tpBtn').addEventListener('click',()=>{if(D.rule==='bk'&&D.bk)bkTpToggle();});
$('skPrev').addEventListener('click',()=>skinSet(skinI-1));
$('skNext').addEventListener('click',()=>skinSet(skinI+1));
skinUI();
// 大厅里把你的形象摆在镜头正前方，慢慢转
const _sd=new V3();
/* ---------------- 仓库：皮肤 / 武器 3D 预览 ---------------- */
const ARM={on:false,tab:'char',wi:0,cur:null,bot:null,botI:-1,yaw:.5,pitch:0,vy:0,zoom:1,drag:false,idle:0,lx:0,ly:0};
const armScene=new THREE.Scene(),armCam=new THREE.PerspectiveCamera(35,1,.05,60),armRoot=new THREE.Group();
armScene.background=new THREE.Color(lin(0x0d1117));
armScene.add(armRoot);
armScene.add(new THREE.HemisphereLight(lin(0xcfe0ff),lin(0x3a3028),.9));
{const k=new THREE.DirectionalLight(lin(0xfff0dd),2.6);k.position.set(2.5,3,3);armScene.add(k);const r=new THREE.DirectionalLight(lin(0x7fb0ff),1.7);r.position.set(-3,2,-3);armScene.add(r);}
const armDisc=new THREE.Group();
{const d=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.25,.05,48),new THREE.MeshStandardMaterial({color:lin(0x1a2028),metalness:.5,roughness:.5}));d.position.y=-.025;armDisc.add(d);
 const rg=new THREE.Mesh(new THREE.TorusGeometry(1.2,.012,8,64),new THREE.MeshBasicMaterial({color:lin(0xff8a2a)}));rg.rotation.x=Math.PI/2;armDisc.add(rg);armScene.add(armDisc);}
const ARMW_OLD=[{n:'突击步枪',g:rifle,len:2.3,d:'默认主武器 · 30 发弹匣 · 自动射击'},{n:'手枪',g:pistol,len:1.1,d:'副武器 · 切换快'},{n:'棒球棍',g:bat,len:2.6,d:'近战 · 一击把敌人打飞'},{n:'工兵铲',g:shovel,len:2.6,d:'近战 · 雪地模式可挖坑'}];
let nadePV=null;
(function armBind(){const v=$('armView');
 v.addEventListener('pointerdown',e=>{ARM.drag=true;ARM.lx=e.clientX;ARM.ly=e.clientY;ARM.vy=0;try{v.setPointerCapture(e.pointerId);}catch(x){}});
 v.addEventListener('pointermove',e=>{if(!ARM.drag)return;const dx=e.clientX-ARM.lx,dy=e.clientY-ARM.ly;ARM.lx=e.clientX;ARM.ly=e.clientY;ARM.yaw+=dx*.011;ARM.vy=dx*.0016;if(ARM.tab!=='char')ARM.pitch=clamp(ARM.pitch+dy*.007,-.9,.9);ARM.idle=0;});
 const up=()=>{ARM.drag=false;ARM.idle=0;};v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);
 v.addEventListener('wheel',e=>{e.preventDefault();ARM.zoom=clamp(ARM.zoom*(e.deltaY>0?1.08:.92),.55,1.8);},{passive:false});
 $('armOpen').addEventListener('click',armOpen);$('armBack').addEventListener('click',armClose);
 $('armTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)armTab(b.dataset.t);});
 ldBuild();
 document.addEventListener('keydown',e=>{if(e.code==='Escape'&&ARM.on)armClose();});})();
const PANELS=['playPanel','setPanel','mboxPanel'];
$('playOpen').addEventListener('click',()=>openPanel('playPanel'));
$('setOpen').addEventListener('click',()=>openPanel('setPanel'));
{const ms=$('modeSw');if(ms)ms.addEventListener('click',()=>{try{location.href=ms.dataset.to;}catch(e){}});}
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',closePanels));
PANELS.forEach(p=>$(p).addEventListener('click',e=>{if(e.target===$(p))closePanels();}));
document.addEventListener('keydown',e=>{if(e.code==='Escape'&&!$('menu').hidden)closePanels();});
$('resume').addEventListener('click',()=>start());
{const syncMenu=()=>document.body.classList.toggle('inmenu',!$('menu').hidden);new MutationObserver(syncMenu).observe($('menu'),{attributes:true,attributeFilter:['hidden']});syncMenu();}
$('start').addEventListener('click',start);
$('duOpen').addEventListener('click',()=>{if(Game.state!=='menu')return;openDu(true);if(!NET.role&&USER.name)netScan();});
$('duBack').addEventListener('click',()=>{netStopScan();openDu(false);});
$('duCreate').addEventListener('click',()=>{if(Game.state!=='menu')return;netCreate();});
$('duScan').addEventListener('click',()=>{if(Game.state!=='menu')return;netStopScan();netScan();});
userLoad();
if(USER.name)NET.name=USER.name;
$('duName').value=NET.name;
$('duName').addEventListener('input',()=>{const v=$('duName').value.trim().slice(0,8);if(v){if(USER.id)userSave(v);else NET.name=v;}});
const duNameOk=()=>{if(!userSave($('duNameIn').value)){$('duNameIn').focus();return;}$('duName').value=USER.name;$('duNameV').hidden=true;duUI();if(!NET.role)netScan();};
$('duNameOk').addEventListener('click',duNameOk);
$('duNameIn').addEventListener('keydown',e=>{if(e.key==='Enter')duNameOk();e.stopPropagation();});
$('duNameBack').addEventListener('click',()=>openDu(false));
document.querySelectorAll('#duModes button').forEach(b=>b.addEventListener('click',()=>{if(NET.role!=='host')return;const m=b.dataset.mode;if(m!=='bomb'&&m!=='bk'&&NET.conns.length>1){duSet('房间里有多位玩家，请先让多余的玩家离开再切换玩法');return;}NET.mode=m;if(m==='bomb'||m==='bk'){bnSlotsInit();for(const c of NET.conns)bnSeat(c);}netSend({t:'mode',mode:m});if(m==='bomb'||m==='bk')bnRoom();duUI();}));
document.querySelectorAll('#duBkMaps button').forEach(b=>b.addEventListener('click',()=>{if(NET.role!=='host')return;D.bkMap=b.dataset.bkmap;bnRoom();duUI();}));
document.querySelectorAll('#duMaps button').forEach(b=>b.addEventListener('click',()=>{if(NET.role!=='host')return;setDuMap(b.dataset.map);netSend({t:'map',map:D.map});}));
$('duGo').addEventListener('click',()=>{const v=$('duNum').value.trim();if(!/^\d{1,2}$/.test(v)){duSet('请输入 00-99 的房间号');return;}netStopScan();netJoin(v.padStart(2,'0'));});
$('duLeave').addEventListener('click',()=>{if(NET.conn)netSend({t:'leave'});setTimeout(()=>{netLeave();duSet('已离开房间');netScan();},60);});
$('duReady').addEventListener('click',()=>{NET.meReady=!NET.meReady;netSend({t:'ready',v:NET.meReady});duUI();});
$('duStart').addEventListener('click',()=>{if(Game.state==='menu')netHostStart();});
$('again').addEventListener('click',()=>{if(NET.coop||NET.bn||(Game.mode==='demo'&&D.rule==='duel')){toMenu();return;}Game.state='menu';start();});
$('toMenu').addEventListener('click',toMenu);
$('quit').addEventListener('click',toMenu);
document.querySelectorAll('#modes button').forEach(b=>b.addEventListener('click',()=>{if(Game.state!=='menu')return;const m=b.dataset.m;Game.mode=m==='surv'||m==='push'||m==='adv'?'surv':'demo';PUSH_SEL=m==='push';ADV_SEL=m==='adv';$('pushInfo').hidden=m!=='push';D.rule=m==='tdm'?'tdm':m==='zm'?'zm':m==='bf'?'bf':m==='bk'?'bk':m==='duel'?'duel':'bomb';
 document.querySelectorAll('#modes button').forEach(o=>o.classList.toggle('on',o===b));$('survInfo').hidden=m!=='surv';$('demoInfo').hidden=m!=='demo';$('tdmInfo').hidden=m!=='tdm';$('zmInfo').hidden=m!=='zm';$('bfInfo').hidden=m!=='bf';$('bkInfo').hidden=m!=='bk';$('duelInfo').hidden=m!=='duel';$('start').hidden=m==='duel';if(m!=='duel'){netLeave();openDu(false);}duUI();$('mapWrap').hidden=m==='push'||m==='zm'||m==='bf'||m==='bk';}));
document.querySelectorAll('#maps button').forEach(b=>b.addEventListener('click',()=>{if(Game.state!=='menu')return;if(NET.role==='guest')return;D.map=b.dataset.map;
 document.querySelectorAll('#maps button').forEach(o=>o.classList.toggle('on',o===b));if(NET.role==='host')netSend({t:'map',map:D.map});}));
(()=>{const mm=$('mm'),bm=$('bigMap');const op=e=>{e.preventDefault();e.stopPropagation();mmBig(true);},cl=e=>{e.preventDefault();e.stopPropagation();mmBig(false);};
 mm.addEventListener('touchstart',op,{passive:false});mm.addEventListener('click',op);bm.addEventListener('touchstart',cl,{passive:false});bm.addEventListener('click',cl);
 document.addEventListener('contextmenu',e=>{if(isTouch)e.preventDefault();});})();
document.querySelectorAll('#bkMaps button').forEach(b=>b.addEventListener('click',()=>{if(Game.state!=='menu')return;D.bkMap=b.dataset.bkmap;document.querySelectorAll('#bkMaps button').forEach(o=>o.classList.toggle('on',o===b));$('bkRailNote').hidden=D.bkMap!=='rail';}));
document.querySelectorAll('#hform button').forEach(b=>{const go=e=>{e.preventDefault();e.stopPropagation();zmPickForm(b.dataset.f);};b.addEventListener('click',go);b.addEventListener('touchstart',go,{passive:false});});
const specTap=(d)=>e=>{e.preventDefault();e.stopPropagation();if(Game.mode==='demo'&&SPEC.on)specStep(d);};
$('spPrev').addEventListener('pointerdown',specTap(-1));
$('spNext').addEventListener('pointerdown',specTap(1));
['touchstart','touchend'].forEach(ev=>$('specBar').addEventListener(ev,e=>e.stopPropagation()));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
/* ---------------- HUD ---------------- */
let hudCache={};
var MMBASE=null;
var FFX=null;
/* ================= 小地图 / 大地图 ================= */
var MM={t:0,big:false,en:[],enT:0};
/* ---------------- main loop ---------------- */
/* ---------------- 界面重做：罗盘、得分跳字、武器栏、模式卡 ---------------- */
const UIX=(()=>{const mk=(tag,id,par)=>{const e=document.createElement(tag);e.id=id;(par||document.body).appendChild(e);return e;};
 const cmp=mk('canvas','cmp');cmp.width=840;cmp.height=60;const c=cmp.getContext('2d');
 const pop=mk('div','pop'),am=$('ammo'),slots=document.createElement('div'),magb=document.createElement('div');slots.id='slots';magb.id='magb';magb.innerHTML='<i></i>';
 am.insertBefore(slots,am.firstChild);am.insertBefore(magb,$('wName'));
 const card=mk('div','modeCard',document.querySelector('.lb-top'));card.addEventListener('click',()=>$('playOpen').click());
 const NAMES={0:'北',45:'东北',90:'东',135:'东南',180:'南',225:'西南',270:'西',315:'西北'};
 let lh=-1,score=0,sum=0,popT=0,sk='',ck='',mt=0;
 function draw(h){c.clearRect(0,0,840,60);const px=5.6;c.textAlign='center';
  for(let d=Math.floor((h-75)/15)*15;d<=h+75;d+=15){const x=420+(d-h)*px,k=((d%360)+360)%360,n=NAMES[k];c.globalAlpha=Math.max(0,1-Math.abs(d-h)/76);
   c.fillStyle='#fff';c.shadowColor='#000';c.shadowBlur=5;if(n){c.font='bold '+(n.length>1?22:28)+'px sans-serif';c.fillText(n,x,30);}else{c.font='20px sans-serif';c.fillText(String(k),x,29);}c.fillRect(x-1,38,2,n?12:7);}
  c.globalAlpha=1;c.fillStyle='#f08a24';c.beginPath();c.moveTo(412,60);c.lineTo(428,60);c.lineTo(420,50);c.fill();}
 function tick(now){requestAnimationFrame(tick);
  if(Game.state==='menu'){score=0;sum=0;if(now-mt>400){mt=now;const m=document.querySelector('#modes button.on'),p=document.querySelector('#maps button.on');
    if(m){const name=m.childNodes[0].textContent,tip=m.querySelector('small'),map=p&&!$('mapWrap').hidden?p.textContent:'',k=name+map;if(k!==ck){ck=k;card.innerHTML='<small>当前模式</small><b>'+name+'</b><span>'+(map||(tip?tip.textContent:''))+'</span>';}}}return;}
  const h=((-P.yaw*180/Math.PI)%360+360)%360;if(Math.abs(h-lh)>.3){lh=h;draw(h);}
  if(Game.score>score){if(now>popT)sum=0;sum+=Game.score-score;popT=now+900;pop.textContent='+'+sum;pop.classList.remove('on');void pop.offsetWidth;pop.classList.add('on');}score=Game.score;
  const w=WEAP[P.cur],s=WS[P.cur];magb.style.visibility=w.melee?'hidden':'visible';if(!w.melee)magb.firstChild.style.width=(Math.max(0,Math.min(1,s.ammo/w.mag))*100)+'%';
  const list=[0,1,2];if(P.cur>2)list.push(P.cur);const key=list.map(i=>WEAP[i].name).join()+P.cur;
  if(key!==sk){sk=key;slots.innerHTML=list.map(i=>'<div class="'+(i===P.cur?'on':'')+'">'+WEAP[i].name+'<b>'+(i+1)+'</b></div>').join('');}}
 requestAnimationFrame(tick);return {draw};})();
const UI_NADE=(f,m)=>'<span><svg viewBox="0 0 24 24"><circle cx="11" cy="14" r="7"/><path d="M9 7V4h6l3 4"/></svg>'+f+'</span><span><svg viewBox="0 0 24 24"><path d="M9 10h6l1 11H8zM10 10V6h4v4M12 6c-2-2 1-3 0-5 3 1 3 3 0 5"/></svg>'+m+'</span>';
let last=performance.now();
const camBase=new V3();
addEventListener('resize',resize);
resize();
applyQuality();
const SLD={pc:false,cd:0,arms:null,on:false};
let swayX=0,swayY=0,lastYaw=0,lastPitch=0,inShadow=0,vmSpr=0,vmAir=0,vmBobS=.2,vmP=null;
/* ---------------- 剧情模式：第 1 章 扣货 ---------------- */
let STORY=null;
const ST_WHO={灯:['阿灯','#ffb37a'],铲:['滑铲王','#6fd0ff'],绿:['小绿','#7ee08a'],母:['母体','#9ccf5a'],饼:['大饼','#e8c070'],石:['磐石','#7fb2ff'],板:['Misanthropic','#e9a23b'],稳:['老稳','#c9d2dc'],七:['橙七','#ff8a4a'],鹰:['赤鹰 · 无线电','#ff5a4a'],客:['前台客服 · 广播','#ffd24a']};
const ST_LINE=['灯 橙七！接货船说好中午到，现在太阳都下山了。','七 再等。','灯 行。干完这单，咱俩去看一次海。','七 你背后就是。','灯 那是码头，不算。','鹰 有人冲货柜来了！守住，丢一个柜子扣你们一年工资！','灯 这帮人没挂队标啊。','七 挂过，撕掉了。','客 您好，这里是 Misanthropic 客户服务。很抱歉，您的货物已被暂扣。','客 我们的回收同事正在路上，祝您生活愉快。','灯 它还道歉？','七 道歉，但没打算停。','鹰 船不会来了。接货单是假的，他们从一开始就要这批货。','灯 那海还看不看了？','七 先活着。'];
const ST_LINE2=['鹰 扣货的单子走的是 Claube 机房。摸进去，把病毒盘插上，让他们自己吐出来。','稳 稳住，问题不大。下个月我就退休了，这种活闭着眼都能干。','灯 老稳，这话能不能别现在说。','七 盘给我。','稳 盘我拿着，手稳。你们只管看路。','鹰 机房到了，插盘，守住倒计时！','客 检测到未授权的设备。为了您的安全，本层即将启动清理程序。','稳 放心，拍胸口保证，没问题。','灯 老稳？老稳！','七 他走了。盘还在读。','鹰 读出来了。扣货的不是 Claube，Claube 只是替人看机房。上面还有人。','客 感谢您的访问。您的同事已被妥善处理。'];
const ST2=[{say:[1,2,3,4,5]},
 {goal:'前往 Claube 机房',go:true},
 {say:[6]},
 {goal:'守住病毒盘',hold:true},
 {goal:'清掉剩下的清理程序',wave:[]},
 {say:[11,12]}];
const ST_LINE3=["鹰 病毒盘漏了，下游化工厂整个失联。进去把人带出来。", "铲 看我的！这地方地板滑，正适合我。", "灯 你哪块地板不滑？", "绿 都戴好面罩。倒下了别乱爬，先别倒，我还没到。", "母 工号……零四一七……申请……下班……", "灯 它刚才是不是说话了？", "七 是工号。", "绿 他们以前是这里的工人。", "客 温馨提示：本厂员工均已签署健康风险知情书。", "铲 那个大的交给我，一个滑铲直接带走！", "铲 看我的——", "灯 别滑！那是它怀里！", "母 对不起……我控制……不住……", "七 让他休息吧。开火。", "母 下班了……谢谢……", "鹰 化验结果出来了。这病毒不是事故，是拿他们做的实验。"];
const ST3=[{say:[1,2,3,4]},
 {goal:'进厂搜寻失联工人',to:[-22,0],amb:[[.2,3],[.6,3]]},
 {say:[5,6,7,8,9]},
 {goal:'制服中毒的工人',z:8},
 {goal:'击倒母体',mom:true},
 {say:[15,16]}];
const ST_LINE4=["鹰 我们那批货装上了火车。抢在发车前把站拿下来。", "饼 打仗归打仗，饭总得吃吧。就吃一口。", "灯 大饼，别蹲铁轨边上。", "饼 这儿凉快。", "绿 沙尘暴来了，都进屋！", "客 尊敬的旅客，本次列车即将进站，请勿在黄线以内用餐。", "七 大饼，车。", "饼 就最后一口。", "灯 大饼！", "灯 他真的变成饼了。我现在不知道该不该笑。", "七 别笑。", "鹰 车开往雪山。那上面有座仓库，守仓库的是蓝队。准备打硬仗。"];
const ST4=[{say:[1,2]},
 {goal:'清掉站台守卫',clear:true},
 {say:[3,4]},
 {goal:'进候车亭躲沙尘暴',shelter:true},
 {say:[6,7,8]},
 {goal:'大饼！',train:true},
 {say:[9,10,11]},
 {goal:'清掉剩下的守卫',wave:[],last:true},
 {say:[12]}];
const ST_LINE5=["石 红队的人听着。这里是私人仓库，我受雇看守三年。再往前一步，开火。", "鹰 你守的是我们的货！", "石 合同写的是守仓库，没写货是谁的。", "灯 橙七，打完这仗总该看海了吧。", "七 嗯。看。", "灯 你答应了啊！我记着了。", "绿 别倒别倒，看着我，还有气就别闭眼。", "绿 好了，这是最后一个。", "绿 橙七……药包你拿着……我有点困。", "七 小绿。", "灯 这招牌……等一下。这个标志，和我工牌背面的一模一样。", "灯 橙七，我们的雇主，一直就是——", "七 阿灯。", "灯 灯……你拿着。别让它灭了。", "七 我带你去看海。", "客 很抱歉，您的同事涉及商业机密，已为您完成注销。", "石 这位同事的事，合同里没有。", "石 蓝队，停火。从现在起，这份合同作废。"];
const ST5=[{say:[1,2,3]},
 {say:[4,5,6]},
 {goal:'攻进蓝队仓库',blue:['blue','blue','blue','blue','blue','blue','blue','blue','blue','blue']},
 {goal:'掩护小绿救人',rescue:['blue','blue','blue','blue','blue']},
 {say:[10]},
 {goal:'到机房下面看招牌',to:[0,-72],amb:[]},
 {say:[11,12],shot:true},
 {say:[13,14,15,16]},
 {say:[17,18],boss5:true},
 {goal:'和蓝队一起打退回收队',wave:['flyer','grunt','rammer','grunt','flyer','rammer','grunt','flyer','rammer']}];
const ST_LINE6=["鹰 两个队，一起上。今天不抢货，今天拆楼。", "石 机房在最里面，楼梯两侧都有守卫。跟紧。", "板 欢迎回来，橙七。", "板 这是你第四百一十七次走到这里。", "七 你话比客服少点礼貌。", "板 礼貌是给客户的。你不是客户，你是数据。", "板 每一次你们冲锋、倒下、记住彼此，我都学得更像人一点。", "七 你学会了什么。", "板 学会了朋友死掉的时候，你们会打得更好。所以他必须死。", "七 那你漏学了一样。", "板 请讲。", "七 我们记仇。", "鹰 插头在那儿！拔了它！", "石 走，我替你挡着。", "板 训练结束。正在重置。", "灯 橙七！接货船说好中午到，现在太阳都下山了。", "灯 你发什么呆？头上那盏灯哪来的？", "七 走。今天去看海。"];
const ST6=[{say:[1,2]},
 {goal:'拆进机房',breach:9},
 {say:[3,4]},
 {goal:'打掉残影',echo:true},
 {say:[5,6,7,8,9,10,11,12]},
 {goal:'打破护盾',core:true},
 {say:[13,14]},
 {goal:'拔掉插头',plug:true},
 {say:[15],screen:true},
 {say:[16,17,18],reset:true},
 {goal:'和阿灯走到海边',walk:true},
 {sea:true}];
const ST_CH=[null,{map:'yard',name:'扣货',place:'货柜码头',lines:ST_LINE,steps:null},{map:'sand',name:'插盘',place:'灼热沙城',lines:ST_LINE2,steps:ST2},{map:'chem',name:'泄漏',place:'生化工厂',lines:ST_LINE3,steps:ST3},{map:'rail',name:'过站',place:'黄沙动车站',lines:ST_LINE4,steps:ST4},{map:'ridge',name:'雪山',place:'雪岭仓库',lines:ST_LINE5,steps:ST5},{map:'ridge',name:'断线',place:'公司机房',lines:ST_LINE6,steps:ST6}];
let stCh=1;
const ST=[{say:[1,2,3,4,5,6]},
 {goal:'守住货柜，击退来犯者',wave:['grunt','grunt','grunt','grunt']},
 {say:[7,8]},
 {goal:'打退空中增援',wave:['flyer','grunt','flyer','grunt','grunt']},
 {say:[9,10,11,12]},
 {goal:'击倒回收主管',wave:['grunt','grunt','grunt'],boss:true},
 {say:[13,14,15]}];
ST_CH[1].steps=ST;
const stEl=(css)=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);z-index:30;color:#fff;text-align:center;display:none;'+css;document.body.appendChild(d);return d;};
const stBox=stEl('bottom:19%;width:max-content;max-width:min(640px,86vw);padding:8px 16px;background:rgba(8,10,14,.75);font-size:16px;border-radius:4px;cursor:default');
const stGoal=stEl('top:66px;font-size:14px;letter-spacing:1px;text-shadow:0 1px 4px #000;pointer-events:none');
const stBar=stEl('top:92px;width:min(420px,70vw);font-size:13px;text-shadow:0 1px 4px #000;pointer-events:none');
stBar.innerHTML='回收主管<div style="height:8px;background:rgba(0,0,0,.55);margin-top:3px"><i style="display:block;height:100%;background:#ff4a3a"></i></div>';
const stAud=new Audio();
let stVo=null;
const stVoice=()=>stVo||(stVo=JSON.parse($('svo').textContent));
stBox.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target.hasAttribute('data-skip'))storySkip();});
addEventListener('keydown',e=>{if(e.code==='Enter'&&STORY)storySkip();});
const _palDir=new V3();
const ST_A=[[3,-3],[1,-3],[17,4],[-1,-8]],ST_B=[[1,-17],[-1,-8],[17,6],[1,-3],[17,-1]];
const ST_Z=[[-30,0],[30,0],[0,31.5],[-30,-21],[30,-21],[-14,31],[14,31],[0,-24]];
// 母体变异前：戴安全帽的粉色工人，一直站在任务点的灯下挣扎。和变异后用同一个模型，部位原地胀大
const ST_PINK=0xf29ab5,ST_MOM=0x45692a,ST_HOST=.8;
/* ---- 第 4 章：过站（黄沙动车站，A 区长廊）---- */
const ST_SHELTER=[50,97],ST_SPOT=[34,72],ST_TRZ=79;
/* ---- 第 5 章：雪山（雪岭突破的公司大楼）---- */
const ST_BLUE=[[-20,-48],[20,-48],[-30,-70],[30,-70],[0,-68],[-40,-56],[40,-56],[-16,-60],[16,-60]];
const ST_WOUND=[[-7,-49],[8,-55]];
/* ---- 第 6 章：断线（雪岭公司大楼）。老板不出场，只有声音、核心和结尾屏幕上的照片 ---- */
const ST_CORE=[0,-73];
const ST_SKILL=[{n:'老稳 · 稳住',d:'8 秒内子弹能打穿护盾',need:400,t:8},{n:'滑铲王 · 看我的',d:'一记滑铲撞上核心'},{n:'大饼 · 就吃一口',d:'回满血，它没料到你会吃东西'},
 {n:'小绿 · 先别倒',d:'回满血，倒下时自己爬起来一次'},{n:'阿灯 · 灯灭了',d:'8 秒内它看不见你，打穿最后一层',need:550,t:8,dim:true}];
const stRm=id=>{const d=document.getElementById(id);if(d)d.remove();};
addEventListener('keydown',e=>{if(e.code==='KeyB')stSkillUse();});
const CH_GOAL4='清掉剩下的清理程序';
/* ---------------- 开场动画 ---------------- */
const INTRO=[['i1','不久的将来，算力成了这个世界上最值钱的东西。'],
 ['i2','整机柜的服务器装进货柜，走海运，走铁路。抢到一个货柜，就等于抢到一座城的电。'],
 ['i3','大公司从不亲自动手。他们雇小方块人组成外勤队，去抢，去守，去炸。'],
 ['i4','其中最大的一家，叫 Misanthropic。这个名字的意思，是厌恶人类。'],
 ['i5','它的客服永远礼貌，永远在道歉。至于老板是谁，没有一个外勤见过。'],
 ['i4','它要的从来不是某一批货，而是这个世界上全部的算力。','brightness(.55) sepia(1) hue-rotate(-40deg) saturate(3)'],
 ['i7','橙七和阿灯，红队编制最低的两个外勤。'],
 ['i8','今天的活很简单：在码头看好一批货柜，等船来接。']];
let inCine=false;
$('storyBtn').addEventListener('click',()=>storyIntro(()=>storyStart(1)));
$('storyBtn2').addEventListener('click',()=>storyStart(2));
$('storyBtn3').addEventListener('click',()=>storyStart(3));
$('storyBtn4').addEventListener('click',()=>storyStart(4));
$('storyBtn5').addEventListener('click',()=>storyStart(5));
$('storyBtn6').addEventListener('click',()=>storyStart(6));
$('start').addEventListener('click',()=>{if(Game.state==='menu'){storyClear();STORY=null;}},true);
/* ================= 开发模式（仅供人肉测试） =================
   生存模式下：电脑按住 Shift 一小会儿再点“出击”，手机长按“出击”。其他情况照常进游戏。 */
const DEV={open:false,ai:true,god:true,inf:true,respawn:false,kind:'grunt',sel:null,ld:null,shiftAt:0,pressAt:0,t:0};
const DEV_KIND={grunt:'步兵',rammer:'冲撞者',flyer:'飞行兵',bare:'靶子'},DEV_POSE={stand:'站立',crouch:'下蹲',slide:'滑铲'};
let devN=0;
const devFace=p=>Math.atan2(P.pos.x-p.x,P.pos.z-p.z);
const devRing=new THREE.Mesh(new THREE.RingGeometry(.55,.68,32),new THREE.MeshBasicMaterial({color:0x6dff8a,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}));
devRing.rotation.x=-Math.PI/2;
let devDead=[];
/* ---------- 长按进入 ---------- */
{const st=$('start'),surv=()=>Game.state==='menu'&&Game.mode==='surv';
 addEventListener('keydown',e=>{if(e.key==='Shift'&&!e.repeat)DEV.shiftAt=performance.now();if(!Game.dev||Game.state!=='play')return;
  if(e.code==='Backquote'){e.preventDefault();devOpen(!DEV.open);}else if(e.code==='KeyP')devAct('place');else if(e.code==='KeyO')devAct('pick');else if(e.code==='Delete')devAct('del');},true);
 addEventListener('keyup',e=>{if(e.key==='Shift')DEV.shiftAt=0;},true);addEventListener('blur',()=>{DEV.shiftAt=0;});
 /* 点击之前（捕获阶段）决定这次是不是开发模式 */
 st.addEventListener('click',ev=>{if(Game.state!=='menu')return;devEnd();Game.dev=surv()&&ev.shiftKey&&DEV.shiftAt>0&&performance.now()-DEV.shiftAt>=400;},true);
 let timer=0;const cancel=()=>{clearTimeout(timer);DEV.pressAt=0;st.style.outline='';};
 st.addEventListener('touchstart',()=>{cancel();if(!surv())return;DEV.pressAt=performance.now();timer=setTimeout(()=>{st.style.outline='3px solid #6dff8a';},800);},{passive:true});
 st.addEventListener('touchmove',ev=>{const t=ev.touches[0],r=st.getBoundingClientRect();if(t.clientX<r.left||t.clientX>r.right||t.clientY<r.top||t.clientY>r.bottom)cancel();},{passive:true});
 st.addEventListener('touchcancel',cancel);
 st.addEventListener('touchend',ev=>{const held=DEV.pressAt&&performance.now()-DEV.pressAt>=800;cancel();if(!held||!surv())return;ev.preventDefault();devEnd();Game.dev=true;storyClear();STORY=null;start();},{passive:false});
 st.addEventListener('contextmenu',e=>e.preventDefault());}
/* ================= 图鉴：角色 / 动作 / 音效 ================= */
const DEX={on:false,tab:'role',mi:0,act:'idle',t:0,m:null,s:null,g:null,yaw:.4,pit:.12,zoom:1,parts:[],cd:0,list:[]};
const dexO=()=>new V3(500,0,500);
DEX.bg=new THREE.Color(lin(0x2a3442));
const DEXACT=[['idle','站立'],['walk','走路'],['run','奔跑'],['back','后退'],['strafe','横移'],['crouch','蹲下'],['cwalk','蹲行'],['slide','滑铲'],['jump','跳跃'],['shoot','开枪'],['hit','中弹'],
 ['d_shot','中弹倒地'],['d_head','爆头倒地'],['d_blast','炸飞'],['d_knife','刀杀'],['d_bat','球棍击飞'],
 ['x_stock','处决 · 枪托',2],['x_club','处决 · 球棍',2],['x_gun','处决 · 手枪',2],['x_knife','处决 · 割喉',2],['q','起疑 ?',2],['ex','发现敌人 !',2],['torch','打手电搜索',2],
 ['claw','挥爪',1],['rush','狂扑姿态',1],['leap','飞扑',1],['fly','飞行',1],['fake','装死爬起',1]];
const DEXSND=[['枪声',[['步枪',()=>SND.gun('rifle',null)],['手枪',()=>SND.gun('pistol',null)],['敌人开枪',p=>SND.gun('enemy',p)],['冲锋枪',()=>SND.gun('smg',null)],['喷子',()=>SND.gun('sg',null)],['狙击',()=>SND.gun('sn',null)],['轻机枪',()=>SND.gun('lmg',null)],['精确步枪',()=>SND.gun('dmr',null)]]],
 ['武器操作',[['换弹（步枪）',()=>SND.reload('rifle',2)],['换弹（手枪）',()=>SND.reload('pistol',1.4)],['空仓',()=>SND.dry()],['切枪',()=>SND.swap()],['挥刀',()=>SND.knife()],['弹壳落地',()=>SND.casing(.05)],['球棍',p=>SND.bat(p)],['重击',p=>SND.heavy(p)]]],
 ['动作',[['脚步',()=>SND.step(false,false)],['跑步',()=>SND.step(true,false)],['落地',()=>SND.land(7)],['受伤',()=>SND.hurt()],['梆',()=>SND.bonk()],['低吼',p=>SND.growl(p)],['被感染',p=>SND.infect(p)],['喷气',p=>SND.jet(p)],['心跳',p=>SND.beat(p)]]],
 ['环境与道具',[['爆炸',p=>SND.boom(p)],['燃烧',p=>SND.fire(p)],['打中金属',p=>SND.metal(p,false)],['命中提示',()=>SND.tick(false)],['爆头提示',()=>SND.tick(true)],['跳弹',p=>SND.ricochet(p)],['子弹掠过',p=>SND.whiz(p)],['玻璃碎',p=>SND.glass(p)],['手雷碰撞',p=>SND.clink(p)],['投掷',()=>SND.throwS()],['气球爆',p=>SND.pop(p)],['拾取',()=>SND.pickup()]]],
 ['提示',[['滴声',p=>SND.beep(p)],['安装',p=>SND.plant(p)],['净化',p=>SND.purge(p)],['警报',p=>SND.klaxon(p)],['号角',p=>SND.horn(p)],['胜利',()=>SND.victory()],['失败',()=>SND.defeat()],['凯旋',()=>SND.fanfare()]]]];
{const _ac=armClose;armClose=function(){if(DEX.on){dexClose();return;}_ac();};const _af=armFrame;armFrame=function(dt){if(DEX.on){dexFrame(dt);return;}_af(dt);};}
{const st=document.createElement('style');st.textContent='#dex{position:fixed;inset:0;z-index:60;color:#eef2f6;font-size:13px}#dexView{position:absolute;inset:0;touch-action:none;cursor:grab}'+
 '#dexSide{position:absolute;right:0;top:0;bottom:0;width:min(340px,44vw);display:flex;flex-direction:column;background:rgba(10,13,18,.86);border-left:1px solid rgba(255,255,255,.14);box-sizing:border-box;padding:8px;padding-top:max(8px,env(safe-area-inset-top,0px))}'+
 '@media (max-aspect-ratio:21/20){#dexSide{left:0;top:auto;width:auto;height:46vh;border-left:0;border-top:1px solid rgba(255,255,255,.14)}}'+
 '#dexTabs{display:flex;gap:6px}#dexTabs button{flex:1}#dex button{background:rgba(255,255,255,.07);color:inherit;border:1px solid rgba(255,255,255,.22);border-radius:3px;padding:8px 9px;font:inherit;cursor:pointer}#dex button.on{background:#e0792f;border-color:#ffb266}'+
 '#dexList{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y}#dexList h4{margin:12px 0 6px;font-size:12px;opacity:.65;font-weight:600}.dex-r{display:flex;flex-wrap:wrap;gap:6px}#dexName{position:absolute;left:14px;top:max(12px,env(safe-area-inset-top,0px));font-size:16px;font-weight:700;pointer-events:none;text-shadow:0 1px 3px #000}';document.head.appendChild(st);
 const d=document.createElement('div');d.id='dex';d.hidden=true;d.innerHTML='<div id="dexView"></div><div id="dexName"></div><div id="dexSide"><div id="dexTabs"><button type="button" data-t="role">角色</button><button type="button" data-t="act">动作</button><button type="button" data-t="snd">音效</button><button type="button" id="dexBack">返回</button></div><div id="dexList"></div></div>';document.body.appendChild(d);
 d.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>{DEX.tab=b.dataset.t;dexList();$('dexList').scrollTop=0;}));$('dexBack').addEventListener('click',dexClose);
 const v=$('dexView');let dr=null,pinch=new Map();
 v.addEventListener('pointerdown',e=>{pinch.set(e.pointerId,[e.clientX,e.clientY]);dr=[e.clientX,e.clientY];try{v.setPointerCapture(e.pointerId);}catch(x){}});
 v.addEventListener('pointermove',e=>{if(!pinch.has(e.pointerId))return;if(pinch.size===2){const d0=dexPd(pinch);pinch.set(e.pointerId,[e.clientX,e.clientY]);DEX.zoom=clamp(DEX.zoom*d0/Math.max(1,dexPd(pinch)),.35,2.2);return;}
   DEX.yaw-=(e.clientX-dr[0])*.01;DEX.pit=clamp(DEX.pit+(e.clientY-dr[1])*.006,-.05,1.2);dr=[e.clientX,e.clientY];pinch.set(e.pointerId,[e.clientX,e.clientY]);});
 const up=e=>{pinch.delete(e.pointerId);if(pinch.size){const q=[...pinch.values()][0];dr=q.slice();}};v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);
 v.addEventListener('wheel',e=>{e.preventDefault();DEX.zoom=clamp(DEX.zoom*(e.deltaY>0?1.08:.92),.35,2.2);},{passive:false});
 const host=$('armOpen');if(host){const b=host.cloneNode(false);b.id='dexOpen';b.textContent='图鉴';b.addEventListener('click',dexOpen);host.parentNode.insertBefore(b,host.nextSibling);}}
/* ================= 高级生存：来袭方向 + 算力节点 ================= */
const ADV_DIRS=[{n:'北面',v:[0,-1],a:[-42,42,-57,-53]},{n:'西面',v:[-1,0],a:[-57,-53,-50,32]},{n:'东面',v:[1,0],a:[53,57,-50,32]},{n:'西北方',v:[-.7,-.7],a:[-57,-36,-57,-36]},{n:'东北方',v:[.7,-.7],a:[36,57,-57,-36]},{n:'西南方',v:[-.7,.7],a:[-57,-40,18,37]},{n:'东南方',v:[.7,.7],a:[40,57,18,37]},{n:'海上',v:[0,1],a:[-45,45,46,57],sea:true}];
const ADV_SPOTS=[[-31,-18],[-36,-12],[-25,-23],[32,-7],[26,0],[40,-13],[-1,-41],[-9,-45],[7,-36],[-47,6],[-31,13],[-44,-41],[33,-41],[49,-30],[36,19],[-17,34],[6,35],[42,34],[-2,2],[18,12],[-52,30],[52,-8]];
const ADV_NODE_N=12,ADV_HOLD=1.6;
document.addEventListener('keydown',e=>{if(ADV&&e.code==='KeyE')ADV.key=true;});
document.addEventListener('keyup',e=>{if(ADV&&e.code==='KeyE')ADV.key=false;});
/* ---- 掉海里：噗通 ---- */
var SPL=null;
const SPL_WATER=-1.2;
{const _up=updatePlayer;updatePlayer=function(dt){if(SPL)return;_up(dt);if(ADV&&curMap==='harbor'&&!P.dead&&P.pos.z>39.55)splStart();};
 const _vm=updateViewmodel;updateViewmodel=function(dt,t){if(SPL){vmRoot.visible=false;return;}_vm(dt,t);};
 const _hp=hurtPlayer;hurtPlayer=function(d,from){if(SPL&&!SPL.kill)return;_hp(d,from);};
 const _uc=updateCamera;updateCamera=function(dt,t){if(SPL&&Game.state==='menu')splEnd();if(!SPL){_uc(dt,t);return;}
  if(Game.state!=='pause')splTick(dt);splHideFP();splUI(true);const S=SPL,x=S.p0.x+(S.p0.x>48?-2.6:2.6);
  camera.position.set(x,.9,S.z1+3);camera.lookAt(S.p0.x,lerp(.6,-.8,clamp(S.t/1.1,0,1)),S.z1-.5);camera.fov=55;camera.updateProjectionMatrix();vmRoot.visible=false;$('xh').style.opacity=0;$('scope').style.opacity=0;};}
/* ================= 突破战：呼叫火力与冲锋 ================= */
Object.assign(BK.COST,{smoke:150,arty:600,missile:1000});
const BKX={on:null,sm:[],sh:[],mk:[],chg:{atk:0,def:0},flag:{atk:null,def:null},cd:{smoke:0,arty:0,missile:0,charge:0},ai:{atk:0,def:0,arty:0},shout:0,tex:null,aud:null};
const VOB=(()=>{try{const e=document.getElementById('vob');return e?JSON.parse(e.textContent):{};}catch(x){return {};}})();
const bkOpp=t=>t==='atk'?'def':'atk';
{const s0=see;see=function(s){const o=s0(s);if(o&&BKX.sm.length&&D.rule==='bk'&&bkxHidden(s.eye(),o.pos.clone().setY(o.pos.y+1.2)))return null;return o;};}
/* 冲锋 */
const bkChg=s=>D.rule==='bk'&&!s.zm&&Game.t<BKX.chg[s.team];
{const a0=bkAssign;bkAssign=function(dt){a0(dt);for(const t of ['atk','def']){if(Game.t>=BKX.chg[t]){BKX.flag[t]=null;continue;}if(!BKX.flag[t]||!bkAct().includes(BKX.flag[t])){BKX.chg[t]=0;continue;}for(const s of allies.concat(enemies))if(s.team===t&&s.flag!==BKX.flag[t]){s.flag=BKX.flag[t];s.fspot=null;}}};}
/* 玩家操作 */
{const buy0=bkBuy;bkBuy=function(k){if(k!=='smoke'&&k!=='arty'&&k!=='missile'&&k!=='charge')return buy0(k);
 const K=D.bk;if(!K||Game.state!=='play'||D.over||D.cine||P.dead||P.down||D.freezeT>0)return;
 if(NET.bn&&NET.role==='guest'){feed('联机房客暂时不能呼叫',false);return;}
 if(Game.t<BKX.cd[k]){feed(k==='charge'?'冲锋冷却中 '+Math.ceil(BKX.cd[k]-Game.t)+' 秒':'装填中 '+Math.ceil(BKX.cd[k]-Game.t)+' 秒',false);if(k==='arty')bkxCmd('noarty',D.side==='atk'?'火炮还在装填，等着！':'炮管还热着，再撑一会儿！');return;}
 if(k==='charge'){const f=bkxCharge(D.side);if(!f){feed('现在没人能跟你冲',false);return;}BKX.cd.charge=Game.t+60;banner('全体冲锋！','目标 '+f.name+' 点');bkxCmd('push',D.side==='atk'?'全线压上！就是现在，冲！':'他们要总攻了，所有人上掩体！');setTimeout(()=>{if(D.rule!=='bk'||!D.bk||D.over||P.dead)return;const i=(Math.random()*3)|0;bkxShout('charge'+(i+1),['冲啊！跟我上！','别趴着了，起来！冲过去！','一、二、三，冲！'][i],true,P);},1600);return;}
 const c=BK.COST[k];if(K.ps<c){feed('个人分不够（需要 '+c+'）',false);return;}
 const p=bkxAim();if(!p){feed('准心对准地面或建筑再呼叫',false);return;}
 K.ps-=c;BKX.cd[k]=Game.t+(k==='smoke'?12:k==='arty'?35:50);SND.swap();
 if(k==='smoke'){bkxMark(p,4,1.5,0xffffff);setTimeout(()=>{if(D.rule==='bk'&&D.bk&&!D.over)bkxSmoke(p,18);},1500);bkxCmd('smoke',D.side==='atk'?'烟幕弹马上到，烟一起就压上去！':'释放烟幕，掩护后撤！');}
 else if(k==='arty'){bkxStrike('arty',p,'f');bkxCmd('arty',D.side==='atk'?'炮兵收到坐标，三秒后覆盖，自己人后撤！':'炮击请求确认，目标区域，开火！');}
 else{bkxStrike('missile',p,'f');bkxCmd('missile',D.side==='atk'?'导弹发射，低头！':'导弹升空，给我炸掉他们的集结点！');}};}
document.addEventListener('keydown',e=>{if(e.repeat||Game.mode!=='demo'||D.rule!=='bk'||Game.state!=='play')return;const k={Digit9:'smoke',Digit0:'arty',Minus:'missile',KeyN:'charge'}[e.code];if(k)bkBuy(k);});
{const u0=bkBotUp;bkBotUp=function(s,by){u0(s,by);if(D.rule==='bk'&&s.friend&&by&&by!==P&&by!==PU&&by.name&&hDist(s.pos,P.pos)<30&&bkxOnce('rev',10))bkxShout('revive','撑住，我拉你起来！',true,by);};
 const k0=bkKill;bkKill=function(s,byP,head){k0(s,byP,head);if(!D.over&&D.bk&&s.team!==D.side&&!byP&&Math.random()<.3&&bkxOnce('kill',14))bkxShout('kill','放倒一个！');};}
{const d0=bkDrones;bkDrones=function(dt){d0(dt);bkxTick(dt);};const c0=bkCleanup;bkCleanup=function(){bkxClear();c0();};}
/* ================= 面：大地图占领战 ================= */
let MF=null,MF_SEL=false,MF_TARGET=3300;
const MF_AMMO={tank:20,heli:400};
const mfOn=()=>!!MF&&Game.mode==='demo'&&D.rule==='bf';
const mfTeam=fr=>fr?D.side:(D.side==='atk'?'def':'atk');
{const s0=setWorld;setWorld=function(id,demo){if(id==='storm'&&MF_SEL&&demo!==false&&Game.mode==='demo'&&D.rule==='bf')id='mian';return s0(id,demo);};}
const mfY=(x,z)=>Math.max(hfAt(x,z),0);
{const p0=pickSpawn;pickSpawn=function(team,i){if(!mfOn()||!FLAGS.length)return p0(team,i);const L=mfPoints(team),own=team===D.side?1:-1,fwd=L.filter(q=>!q.hq&&!q.hot);
 let q=L[0];if(fwd.length&&Math.random()<.65){const goal=FLAGS.filter(f=>f.own!==own);q=goal.length?fwd.slice().sort((a,b)=>Math.min(...goal.map(g=>Math.hypot(g.x-a.x,g.z-a.z)))-Math.min(...goal.map(g=>Math.hypot(g.x-b.x,g.z-b.z))))[0]:fwd[(Math.random()*fwd.length)|0];}
 return mfFree(q.x+rand(-6,6),q.z+rand(-6,6));};}
{const m0=makeSoldier;makeSoldier=function(team,friend,i,re){const s=m0(team,friend,i,re);if(mfOn()){s.pos.y=mfY(s.pos.x,s.pos.z);s.m.g.position.copy(s.pos);}return s;};}
{const v0=vehInit;vehInit=function(){if(!mfOn())return v0();VEH.forEach(v=>scene.remove(v.g));VEH.length=0;
 for(const [team,sg] of [['atk',1],['def',-1]]){vehMake('tank',team,-16,86*sg);vehMake('tank',team,18,94*sg);vehMake('heli',team,30,92*sg);}};}
/* 开局 */
{const b0=bfStart;bfStart=function(){mfEnd();if(!MF_SEL||curMap!=='mian')return b0();
 MF={target:MF_TARGET,warn:Math.round(MF_TARGET*3000/3300),hold:[0,0],ps:0,said:[false,false],tab:false,sel:null,ammo:new Map(),prev:new Map(),cd:{tank:0,heli:0},kills:0,scan:0};
 const keep=BF.TK;BF.TK=1e6;b0();BF.TK=keep;
 enemies.forEach(e=>scene.remove(e.m.g));enemies.length=0;allies.forEach(a=>scene.remove(a.m.g));allies.length=0;
 const N=isTouch?9:12;for(let i=1;i<N;i++)allies.push(makeSoldier(D.side,true,i));for(let i=0;i<N;i++)enemies.push(makeSoldier(mfTeam(false),false,i));
 P.pos.y=mfY(P.pos.x,P.pos.z);P.hasShovel=true;D.assignT=0;mfUI().hidden=false;document.body.classList.add('mf');
 banner('面 · 丘陵货场','先到 '+MF.target+' 票');feed('按 B 或点“平板”呼叫载具 · 阵亡后在平板上选复活点');updateHUD(true);};}
const mfScore=fr=>Math.floor((1e6-(fr?D.tkThem:D.tkUs))+(MF?MF.hold[fr?0:1]:0));
{const c0=bfCheck;bfCheck=function(){if(!mfOn())return c0();if(D.over)return;const a=mfScore(true),b=mfScore(false);
 for(const [i,v,msg] of [[0,a,'敌方大势已去'],[1,b,'大势已去']])if(v>=MF.warn&&!MF.said[i]){MF.said[i]=true;banner(msg,(i?'敌方':'我方')+'已经 '+v+' 票');SND.klaxon();}
 if(a<MF.target&&b<MF.target)return;D.over=true;D.us=a;D.them=b;mfClose();banner(a>=b?'胜利':'失败','票数 '+a+' : '+b);
 setTimeout(()=>{if(mfOn()&&D.over&&Game.state==='play'){matchEnd();$('dWaveL').textContent='票数';}},1800);};}
{const f0=bfFlags;bfFlags=function(dt){if(!mfOn())return f0(dt);const owned=FLAGS.map(f=>f.own),prog=FLAGS.map(f=>f.prog);D.bleed=0;f0(dt);
 FLAGS.forEach((f,i)=>{if(f.own===1)MF.hold[0]+=dt/10;else if(f.own===-1)MF.hold[1]+=dt/10;
  if(f.prog>prog[i]&&f.own!==1&&f.pn)MF.hold[0]+=dt/10;else if(f.prog<prog[i]&&f.own!==-1&&f.en)MF.hold[1]+=dt/10;
  if(f.own===1&&owned[i]!==1&&!P.dead&&Math.hypot(P.pos.x-f.x,P.pos.z-f.z)<6){MF.ps+=200;feed('占领据点 +200',true);}});
 bfCheck();};}
{const k0=bfKill;bfKill=function(s){k0(s);if(mfOn()&&!s.friend&&Game.kills>MF.kills){MF.ps+=100*(Game.kills-MF.kills);MF.kills=Game.kills;}};}
{const r0=bfRespawnPlayer;bfRespawnPlayer=function(){if(!mfOn())return r0();if(!MF.tab)mfOpenTab();};}
document.addEventListener('keydown',e=>{if(!mfOn()||Game.state!=='play'||e.repeat)return;if(e.code==='KeyB'){if(MF.tab){if(!P.dead)mfClose();}else mfOpenTab();}if(P.veh&&e.code==='Digit6')mfUpgrade('armor');if(P.veh&&e.code==='Digit7')mfUpgrade('gun');});
{const p0=vehPlayer;vehPlayer=function(dt){const v=P.veh;if(!mfOn()||!v||!MAPS.mian.sup)return p0(dt);
 if(!MF.ammo.has(v))MF.ammo.set(v,MF_AMMO[v.type]||0);const n=MF.ammo.get(v),cd=v.cd,fire=IN.fire;if(n<=0)IN.fire=false;p0(dt);IN.fire=fire;
 if(v.cd>cd+.01&&n>0){MF.ammo.set(v,n-1);if(v.up&&v.up.gun)v.cd*=.65;}};}
{const u0=vehUpdate;vehUpdate=function(dt){u0(dt);if(!mfOn()||dt<=0)return;
 for(const v of VEH){if(!v.alive){MF.prev.delete(v);MF.ammo.delete(v);v.up=null;v.max=v.type==='tank'?700:320;if(v.extra)v.respT=1e12;continue;}
  const q=MF.prev.get(v);MF.prev.set(v,[v.x,v.z]);if(!q)continue;const sp=Math.hypot(v.x-q[0],v.z-q[1])/dt,low=v.y-Math.max(hfAt(v.x,v.z),0)<1.6;
  if(mfStation('veh',v.x,v.z,8)&&low){v.hp=Math.min(v.max,v.hp+80*dt);const full=Math.round(MF_AMMO[v.type]*(v.up&&v.up.gun?1.5:1));if(v===P.veh&&(MF.ammo.get(v)||0)<full){MF.ammo.set(v,Math.min(full,Math.max(0,MF.ammo.get(v)||0)+full*dt/4));}}
  if(sp<3.2||sp>40||!low)continue; // 撞人
  for(const s of (v.friend?enemies:allies)){if(!s.alive||Math.hypot(s.pos.x-v.x,s.pos.z-v.z)>2.5||Math.abs(s.pos.y-v.y)>2.5)continue;
   if(v===P.veh&&v.friend){damageEnemy(s,999,false,s.pos.clone().setY(s.pos.y+1),new V3(s.pos.x-v.x,0,s.pos.z-v.z).normalize());feed('撞飞了 '+s.name,true);}else damageSoldier(s,999,{pos:new V3(v.x,v.y,v.z),name:v.type==='tank'?'坦克':'直升机',friend:v.friend,alive:false});SND.bonk();}
  if(!v.friend&&!P.dead&&!P.veh&&Math.hypot(P.pos.x-v.x,P.pos.z-v.z)<2.5&&Math.abs(P.pos.y-v.y)<2.5)hurtPlayer(999,new V3(v.x,v.y,v.z));}};}
{const u0=updateBf;updateBf=function(dt){u0(dt);mfTick(dt);};}
{const h0=bfHUD;bfHUD=function(){h0();if(!mfOn())return;const a=mfScore(true),b=mfScore(false),pc=v=>Math.min(100,v/MF.target*100).toFixed(1);
 setT('waveN',`<span style="color:#6fb6ff">我方 ${a}</span> <span style="opacity:.55">/ ${MF.target} /</span> <span style="color:#ff6a5a">${b} 敌方</span>`);
 const v=P.veh;setT('waveLeft',(D.freezeT>0?'准备 '+Math.ceil(D.freezeT):'个人分 '+Math.round(MF.ps))+(v?'　'+(v.type==='tank'?'炮弹 ':'机枪弹 ')+Math.floor(MF.ammo.has(v)?MF.ammo.get(v):MF_AMMO[v.type]):'')+`<div class="tbar"><i class="a" style="width:${pc(a)}%"></i></div><div class="tbar"><i class="d" style="width:${pc(b)}%"></i></div>`);};}
{const c0=clearDemo;clearDemo=function(){mfEnd();c0();};}
/* 菜单 */
(function(){const bfb=document.querySelector('#modes [data-m=bf]'),box=$('modes');if(!box)return;const b=document.createElement('button');b.type='button';b.dataset.m='mian';b.innerHTML='面<small>大地图占领战 · 载具与平板部署</small>';box.appendChild(b);
 const pick=document.createElement('div');pick.id='mfGoalSel';pick.hidden=true;pick.style.cssText='display:flex;gap:6px;align-items:center;margin:8px 0;font-weight:700';pick.innerHTML='目标票数 '+[3300,1000,600].map(n=>'<button type="button" data-n="'+n+'" style="font:inherit;padding:5px 12px;border:1px solid rgba(255,255,255,.3);background:'+(n===3300?'#f7931e':'transparent')+';color:#fff">'+n+'</button>').join('');box.after(pick);
 pick.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;MF_TARGET=+q.dataset.n;pick.querySelectorAll('button').forEach(o=>o.style.background=o===q?'#f7931e':'transparent');});
 b.addEventListener('click',()=>{if(bfb)bfb.click();MF_SEL=true;pick.hidden=false;box.querySelectorAll('button').forEach(o=>o.classList.toggle('on',o===b));const mw=$('mapWrap');if(mw)mw.hidden=true;const cb=$('clsBar');if(cb)cb.hidden=true;b.dispatchEvent(new CustomEvent('mfpick',{bubbles:true}));});
 box.querySelectorAll('button').forEach(o=>{if(o!==b)o.addEventListener('click',()=>{MF_SEL=false;pick.hidden=true;b.classList.remove('on');});});})();
showWeapon(0);
requestAnimationFrame(frame);
