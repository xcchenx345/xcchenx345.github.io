'use strict';
/* 换模型在开局 / 换回合时生效 */
function vrmLatch(){if(VRM_PENDING===VRM_CUR)return;vrmClear();VRM_CUR=VRM_PENDING;VRMC=null;VRM_VER++;
 if(VFP){if(VFP_on){vrmBoxArms(true);VFP_on=false;}for(const o of [VFP.root,VFP.arm.right,VFP.arm.left,VFP.sleeve.right.m,VFP.sleeve.left.m])vmScene.remove(o);VFP=null;}
 if(VFB&&VFB.g.parent)scene.remove(VFB.g);VFB=null;VFB_G=null;}
/* 存在浏览器里，下次打开还在 */
function vrmStore(mode,fn){return new Promise((ok,no)=>{const r=indexedDB.open('hgs-vrm',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onerror=()=>no(r.error);
 r.onsuccess=()=>{const t=r.result.transaction('f',mode),q=fn(t.objectStore('f'));t.oncomplete=()=>{ok(q&&q.result);r.result.close();};t.onerror=()=>no(t.error);};});}
function vrmSay(t){document.querySelectorAll('[data-vst]').forEach(e=>{e.textContent=t;});}
async function vrmUse(buf,from){vrmSay('正在处理模型…');
 try{const d=await vrmConvert(buf);VRM_PENDING=d;vrmSay(from+'：'+d.name+'（'+Math.round(d.tris/1000)+'k 面）· 下一局生效'+(d.tris>40000?'。面数高，手机上可能卡':''));return true;}
 catch(e){vrmSay('导入失败：'+(e&&e.message||e));return false;}}
/* 找同目录的模型：网页不能列文件夹，只能按固定名字去读（本地服务器能列目录时顺便看一眼） */
async function vrmFind(quiet){if(!quiet)vrmSay('正在找同目录的模型…');
 const page=decodeURIComponent(location.pathname.split('/').pop()||'').replace(/\.html?$/i,''),names=['model.vrm','模型.vrm','avatar.vrm',page&&page+'.vrm'].filter(Boolean);
 if(/^https?:/.test(location.protocol))try{const t=await(await fetch('./')).text();for(const m of t.matchAll(/href="([^"?#]+\.vrm)"/gi))names.unshift(decodeURIComponent(m[1]));}catch(e){}
 for(const n of names){try{const r=await fetch(encodeURI(n));if(!r.ok&&r.status!==0)continue;const b=await r.arrayBuffer();if(b.byteLength<20||new DataView(b).getUint32(0,true)!==0x46546c67)continue;return await vrmUse(b,'同目录 '+n);}catch(e){}}
 if(!quiet)vrmSay(location.protocol==='file:'?'直接打开网页时浏览器不让读同目录文件，请用“导入模型”':'没找到。把文件命名为 model.vrm 放在网页旁边，或用“导入模型”');return false;}
function vrmModelUI(){const bs='style="padding:8px 14px;border-radius:8px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font:inherit"',h='<div style="margin:10px 0;text-align:left"><div class="gnote">VRM 模型</div><div data-vst style="font-size:12px;opacity:.8;margin:4px 0">内置模型</div>'+
  '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" '+bs+' data-vimp>导入模型</button><button type="button" '+bs+' data-vfind>找同目录</button><button type="button" '+bs+' data-vdef>用内置</button></div></div>';
 for(const s of ['#setPanel .row','#pauseBox .pz']){const el=document.querySelector(s);if(el)el.insertAdjacentHTML('beforeend',h);}
 const inp=document.createElement('input');inp.type='file';inp.accept='.vrm';inp.style.display='none';inp.id='vrmFile';document.body.appendChild(inp);
 inp.onchange=async()=>{const f=inp.files[0];inp.value='';if(!f)return;const b=await f.arrayBuffer();if(await vrmUse(b,'已导入')){const c=document.querySelector('[data-von]');if(c&&!c.checked){c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}));}
    try{await vrmStore('readwrite',o=>o.put({b,name:f.name},'m'));}catch(e){vrmSay('已载入，但浏览器存不下，下次打开要重新导入');}}};
 document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-vimp],[data-vfind],[data-vdef]');if(!t)return;e.preventDefault();e.stopPropagation();
  if(t.hasAttribute('data-vimp'))inp.click();else if(t.hasAttribute('data-vfind'))vrmFind(false);else{VRM_PENDING=null;try{await vrmStore('readwrite',o=>o.delete('m'));}catch(x){}vrmSay('内置模型 · 下一局生效');}},true);
 (async()=>{let s=null;try{s=await vrmStore('readonly',o=>o.get('m'));}catch(e){}if(s)await vrmUse(s.b,'已导入');else await vrmFind(true);})();}
function tagTex(name){const [c,x]=mkC(256,96);x.font='bold 34px sans-serif';x.textAlign='center';const w=x.measureText(name).width+28;
 x.fillStyle='rgba(20,60,120,.78)';x.fillRect(128-w/2,6,w,48);x.fillStyle='#cfe6ff';x.fillText(name,128,43);x.fillStyle='#5aa8ff';x.beginPath();x.moveTo(112,62);x.lineTo(144,62);x.lineTo(128,88);x.closePath();x.fill();
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
function fcTex(k,ink){const key=k+ink;if(FCT[key])return FCT[key];const cv=document.createElement('canvas');cv.width=16;cv.height=6;const x=cv.getContext('2d'),col={'#':ink,r:'#d80f2c',b:'#3fa8ff',w:'#fff6c0'};
 const put=(a,ox,oy)=>a.forEach((s,j)=>{for(let i=0;i<s.length;i++)if(s[i]!=='.'){x.fillStyle=col[s[i]];x.fillRect(ox+i,oy+j,1,1);}});
 const F=FC[k];if(F){put(F.l,3,1);put(F.r,9,1);} // 这个设计没有嘴，表情只画眼睛
 const t=new THREE.CanvasTexture(cv);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.encoding=THREE.sRGBEncoding;return FCT[key]=t;}
function fcPick(out,me){if(me&&DECO.face!=='auto'&&FC[DECO.face])return DECO.face;
 const o=out.own,now=performance.now();if(!o){if(!me)return '';}
 else{if(o.alive===false)return 'dizzy';const hp=o.hp;if(out.hp0!==undefined&&hp<out.hp0-.5)out.hurtT=now+650;out.hp0=hp;if(out.max===undefined||hp>out.max)out.max=hp;
  if(now<(out.hurtT||0))return 'hurt';if(out.killT&&now-out.killT<1600)return 'happy';if(P.dead&&!o.friend&&o.pos&&Math.hypot(o.pos.x-P.pos.x,o.pos.z-P.pos.z)<30)return 'happy';if(hp<out.max*.35)return 'sad';}
 // 闲着的时候偶尔做个表情
 if(out.seed===undefined)out.seed=Math.random()*97;const t=now/1000+out.seed,c=Math.floor(t/9);if(t%9<1.3)return ['happy','wink','wow','meh','happy'][(c*7+Math.floor(out.seed))%5];return '';}
function decoApply(out,opt,kind){if(!out||out.vrm||!out.head)return;const q=out.u*out.S,me=!!opt.me,h=out.head,t=out.torso;
 const D=h.children[0].scale.z/q,ink='#'+out.eyes[0].material.color.clone().convertLinearToSRGB().getHexString();
 if(!out.big){const fm=new THREE.MeshBasicMaterial({map:fcTex('none',ink),transparent:true,alphaTest:.5});
  const fp=new THREE.Mesh(new THREE.PlaneGeometry(8*q,3*q),fm);fp.position.set(0,1.5*q,(D/2)*q+.008);h.add(fp);out.facePlane=fp;
  let shown='';fp.onBeforeRender=()=>{const k=fcPick(out,me);if(k===shown)return;shown=k;fm.map=fcTex(k||'none',ink);for(const e of out.eyes)e.visible=!k;};}
 if(!me)return;
 const M_=(c,r,m)=>new THREE.MeshStandardMaterial({color:lin(c),roughness:r===undefined?.8:r,metalness:m||0,flatShading:true});
 const B=(p,w,hh,d,mat,x,y,z,rz)=>{const o=new THREE.Mesh(boxGeo,mat);o.scale.set(w*q,hh*q,d*q);o.position.set(x*q,y*q,z*q);o.rotation.z=rz||0;o.castShadow=true;p.add(o);out.parts.push(o);return o;};
 if(DECO.hat){const br=M_(0x7a4a22),dk=M_(0x55321a),band=M_(0x2a1a10),gold=M_(0xe8c050,.3,.7),g=new THREE.Group();g.position.y=3*q;h.add(g);
  B(g,9,.5,D+3,br,0,.25,0);for(const s of[-1,1]){B(g,1.2,.5,D+3,br,s*5,.65,0);B(g,.7,.6,D+2,br,s*5.8,1.15,0);B(g,.3,.3,D+2,dk,s*6.15,1.55,0);}
  B(g,5.4,.7,D*.86,band,0,.85,0);B(g,5,1.5,D*.8,br,0,1.95,0);for(const s of[-1,1])B(g,1.8,.6,D*.8,br,s*1.6,3,0);B(g,1.4,.2,D*.8,dk,0,2.8,0);
  B(g,.8,.55,.2,gold,0,.85,D*.43+.12);}
 if(DECO.glass){const blk=M_(0x0b0d12,.12,.8),fr=M_(0x23262e,.3,.7),wht=new THREE.MeshBasicMaterial({color:0xffffff}),z=D/2+.45;
  for(const s of[-1,1]){B(h,2.6,1.3,.2,blk,s*1.65,1.3,z);B(h,2.9,.35,.3,fr,s*1.65,2.05,z);B(h,.5,.35,.06,wht,s*1.65-.75,1.6,z+.13);B(h,.3,.3,.06,wht,s*1.65-.3,1.25,z+.13);
   B(h,.55,.35,.3,fr,s*3.3,1.9,z);B(h,.25,.35,D+.55,fr,s*4.17,1.9,.15);}
  B(h,.7,.3,.25,fr,0,1.75,z);}
 if(DECO.coat){const w=M_(0xf2f4f6,.85),sh=M_(0xc9d0d8),dk=M_(0x39414c),z=D/2+.12;
  for(const s of[-1,1]){B(t,2.7,3.05,.25,w,s*2.75,1.5,z);B(t,.3,3.05,D+.3,w,s*4.08,1.5,0);
   B(t,1.1,1.5,.2,sh,s*1.55,2.35,z+.14,s*.42);
   B(t,2.6,1.5,.25,w,s*2.8,-.7,z);B(t,.3,1.5,D+.3,w,s*4.08,-.7,0);
   B(s<0?out.armL:out.armR,1.7,1.25,2.3,w,s*.85,0,0);B(s<0?out.armL:out.armR,.35,1.32,2.4,sh,s*1.75,0,0);
   B(t,2,.2,.1,sh,s*2.8,.95,z+.16);
   for(let i=0;i<2;i++)B(t,.28,.28,.12,dk,s<0?-1.2:-1.2,.35+i*.7,z+.18);}
  B(t,8.45,3.05,.25,w,0,1.5,-z);B(t,8.45,1.5,.25,w,0,-.7,-z);B(t,.18,1.6,.06,sh,0,-.7,-z-.14);
  B(t,.22,1,.2,M_(0x2a6fdb,.3,.4),2.3,1.4,z+.2);B(t,.22,1,.2,M_(0xd23a3a,.3,.4),2.75,1.4,z+.2);
  B(t,1.7,1.05,.15,M_(0xffffff,.5),-2.8,1.85,z+.18);B(t,1.7,.3,.17,M_(0x2a6fdb),-2.8,2.3,z+.19);B(t,1,.14,.18,dk,-2.8,1.75,z+.2);}}
function buildMe(k,o){return buildBot(k,Object.assign({me:1},o,DECO.hat?{nohat:true}:{}));}
function decoSave(){try{localStorage.setItem('hgs-deco',JSON.stringify(DECO));}catch(e){}
 try{ARM.botI=-1;skinBuilt=-1;if(typeof TP!=='undefined')TP.key=null;if(typeof SNBI!=='undefined')SNBI=-1;if(typeof EX!=='undefined'){EX.cs=null;if(typeof HUB!=='undefined'&&Game.state==='menu'&&typeof exHomeRender!=='undefined'){const d=document.querySelector('.hm-top');if(d&&typeof exDirtyHub==='function')exDirtyHub();}}skinApply();}catch(e){}decoUiSync();}
function decoUiSync(){document.querySelectorAll('.dc-b').forEach(b=>{const k=b.dataset.k;b.classList.toggle('on',k==='face'?DECO.face===b.dataset.v:!!DECO[k]);});}
function eggRnd(seed){let a=2166136261;for(const c of seed)a=Math.imul(a^c.charCodeAt(0),16777619);return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function eggTex(n,cap,round){const c=document.createElement('canvas'),x=c.getContext('2d'),im=EGG.img[n];
 if(cap){c.width=360;c.height=460;x.fillStyle='#f3ead2';x.fillRect(0,0,360,460);x.strokeStyle='#5a3b22';x.lineWidth=8;x.strokeRect(8,8,344,444);x.fillStyle='#7a1f14';x.textAlign='center';x.font='bold 46px sans-serif';x.fillText(cap[0],180,66);x.drawImage(im,28,86,304,304);x.fillStyle='#2b2118';x.font='bold 26px sans-serif';x.fillText(cap[1],180,432);}
 else{c.width=c.height=320;if(round){x.beginPath();x.arc(160,160,158,0,6.2832);x.clip();}x.drawImage(im,0,0,320,320);}
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
function eggAdd(o,far){o.userData.id=EGG.list.length;o.userData.far=!!far;EGG.g.add(o);EGG.list.push(o);return o;}
function eggBuild(){if(EGG.g){scene.remove(EGG.g);EGG.g.traverse(o=>{if(o.material){[].concat(o.material).forEach(m=>{if(m.map)m.map.dispose();m.dispose();});}});}
 EGG.g=new THREE.Group();scene.add(EGG.g);EGG.list=[];EGG.found=new Set();
 const M=MAPS[curMap],R=eggRnd(curMap),V=THREE.Vector3,rad=MAPR||22,big=rad>40,ray=new THREE.Raycaster();M.group.updateMatrixWorld(true);
 const inBox=(x,y,z)=>boxes.some(b=>x>b.x0&&x<b.x1&&y>b.y0&&y<b.y1&&z>b.z0&&z<b.z1);
 const used=[],apart=(p,d)=>used.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>d||Math.abs(p.y-q.y)>2);
 /* 1. 墙上海报：只贴在看得见的实体墙面上 */
 const faces=[];for(const b of boxes){if(b.y1-b.y0<1.6)continue;for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]){const w=nx?b.z1-b.z0:b.x1-b.x0;if(w<1.3)continue;
   const t=.2+R()*.6,x=nx?(nx>0?b.x1:b.x0):b.x0+.55+t*Math.max(0,w-1.1),z=nz?(nz>0?b.z1:b.z0):b.z0+.55+t*Math.max(0,w-1.1);faces.push({b,nx,nz,x,z,s:R()});}}
 faces.sort((a,b)=>a.s-b.s);const want=big?24:9;let np=0,tried=0;
 for(const f of faces){if(np>=want||tried>600)break;const px=f.x+f.nx*.5,pz=f.z+f.nz*.5;if(Math.abs(px)>rad-.3||Math.abs(pz)>rad-.3)continue;
  const gy=groundAt(px,pz,.1,f.b.y0+.3,.9),y=Math.max(gy,f.b.y0)+1.35;if(y+.6>f.b.y1||y-gy>2.2||inBox(px,y,pz))continue;const p=new V(f.x+f.nx*.025,y,f.z+f.nz*.025);if(!apart(p,big?9:4.5))continue;tried++;
  const ok=[[-.4,.5],[.4,.5],[-.4,-.5],[.4,-.5]].every(([u,v])=>{ray.set(new V(px+(f.nz?u:0),y+v,pz+(f.nx?u:0)),new V(-f.nx,0,-f.nz));const h=ray.intersectObject(M.group,true)[0];return h&&h.distance>.4&&h.distance<.62;});if(!ok)continue;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.86,1.1),eggMat(eggTex(np&1,EGG_CAP[np%EGG_CAP.length])));m.position.copy(p);m.rotation.y=Math.atan2(f.nx,f.nz);m.rotation.z=(R()-.5)*.14;eggAdd(m);used.push(p);np++;}
 /* 随机找一块能站东西的地面 */
 const spot=(maxH,r0,clear)=>{for(let k=0;k<300;k++){const x=(R()*2-1)*rad*r0,z=(R()*2-1)*rad*r0,y=groundAt(x,z,.05,60,0),base=SNOWF?hfAt(x,z):0;
   if(y-base>maxH)continue;if(![[-1,-1],[1,-1],[-1,1],[1,1]].every(([a,b])=>Math.abs(groundAt(x+a*clear,z+b*clear,.05,60,0)-y)<.2))continue;const p=new V(x,y,z);if(apart(p,big?8:3.5)){used.push(p);return p;}}return null;};
 /* 2. 猫箱：六面都是猫的小方块 */
 for(let i=0;i<(big?8:3);i++){const p=spot(1.7,.8,.4);if(!p)continue;const t=[eggMat(eggTex(i&1)),eggMat(eggTex((i+1)&1))];const m=new THREE.Mesh(new THREE.BoxGeometry(.52,.52,.52),[t[0],t[0],t[1],t[1],t[0],t[0]]);
  m.position.set(p.x,p.y+.265,p.z);m.rotation.y=R()*6.28;m.userData.cube=p.y+.265;m.castShadow=true;eggAdd(m);}
 /* 3. 墙头探头 */
 const tops=boxes.filter(b=>b.y1>2&&b.y1<7&&b.x1-b.x0>.8&&b.z1-b.z0>.8&&Math.abs((b.x0+b.x1)/2)<rad*.95&&Math.abs((b.z0+b.z1)/2)<rad*.95).map(b=>({b,s:R()})).sort((a,b)=>a.s-b.s);let nt=0;
 for(const {b} of tops){if(nt>=(big?8:3))break;const p=new V(b.x0+.35+R()*(b.x1-b.x0-.7),b.y1+.2,b.z0+.35+R()*(b.z1-b.z0-.7));if(inBox(p.x,b.y1+.2,p.z)||!apart(p,big?10:5))continue;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:eggTex(nt&1,null,true),color:0xd8d8d8}));s.scale.set(.62,.62,1);s.position.copy(p);s.userData.peek=p.y;eggAdd(s);used.push(p);nt++;}
 /* 4. 地毯 */
 for(let i=0;i<(big?4:1);i++){const p=spot(.05,.6,1.2);if(!p)continue;const m=new THREE.Mesh(new THREE.PlaneGeometry(2.2,2.2),eggMat(eggTex((i+1)&1,null,true),{transparent:true,alphaTest:.3,opacity:.92,polygonOffset:true,polygonOffsetFactor:-4}));
  m.rotation.x=-Math.PI/2;m.rotation.z=R()*6.28;m.position.set(p.x,p.y+.03,p.z);eggAdd(m);}
 /* 5. 场外大广告牌 */
 {const S=Math.max(7,rad*.13),a=R()*6.283,d=rad*1.08+3;for(const [i,da] of [[0,0],[1,Math.PI]]){const x=Math.sin(a+da)*d,z=Math.cos(a+da)*d,gy=SNOWF?hfAt(x,z):0;
   const m=new THREE.Mesh(new THREE.PlaneGeometry(S,S*1.28),eggMat(eggTex(i,i?['猫猫牌罐头','好吃到瞳孔放大']:['货柜突击','本图由本喵赞助']),{side:THREE.DoubleSide,fog:false}));
   m.position.set(x,gy+S*.64+Math.max(4,rad*.12),z);m.lookAt(0,m.position.y,0);const leg=new THREE.Mesh(new THREE.BoxGeometry(.3,m.position.y-gy,.3),new THREE.MeshBasicMaterial({color:0x2a2a2a}));leg.position.set(0,-(m.position.y-gy)/2,-.2);m.add(leg);eggAdd(m,true);}}
 /* 6. 猫气球 */
 {const g=new THREE.Group(),s=big?5:2.6,ball=new THREE.Mesh(new THREE.SphereGeometry(s,28,20),eggMat(eggTex(1),{fog:false}));ball.material.map.wrapS=THREE.RepeatWrapping;ball.material.map.repeat.set(3,1);ball.material.map.needsUpdate=true;g.add(ball);
  const bk=new THREE.Mesh(new THREE.BoxGeometry(s*.45,s*.35,s*.45),new THREE.MeshBasicMaterial({color:0x6b4a2a,fog:false}));bk.position.y=-s*1.45;g.add(bk);
  const face=new THREE.Sprite(new THREE.SpriteMaterial({map:eggTex(0,null,true),fog:false}));face.scale.set(s*.6,s*.6,1);face.position.y=-s*1.12;g.add(face);
  g.userData.balloon={r:rad*.55,y:(big?34:15)+s,a:R()*6.28};eggAdd(g,true);}}
function eggMeow(){try{const A=EGG.ac||(EGG.ac=new(window.AudioContext||window.webkitAudioContext)()),o=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain(),t=A.currentTime,k=.9+Math.random()*.35;
  o.type='sawtooth';o.frequency.setValueAtTime(520*k,t);o.frequency.linearRampToValueAtTime(860*k,t+.12);o.frequency.linearRampToValueAtTime(470*k,t+.48);
  f.type='bandpass';f.Q.value=3;f.frequency.setValueAtTime(900,t);f.frequency.linearRampToValueAtTime(2100,t+.16);f.frequency.linearRampToValueAtTime(1000,t+.48);
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.3,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+.5);o.connect(f);f.connect(g);g.connect(A.destination);o.start(t);o.stop(t+.52);}catch(e){}}
function eggShoot(range){if(!EGG.g||Game.state!=='play')return;EGG.ray.setFromCamera({x:0,y:0},camera);EGG.ray.far=range;
 const h=EGG.ray.intersectObjects(EGG.list,true)[0];if(!h)return;let o=h.object;while(o.parent!==EGG.g)o=o.parent;
 if(!o.userData.far){const w=hitscan(EGG.ray.ray.origin.clone(),EGG.ray.ray.direction.clone(),range);if(w.type==='world'&&w.t<h.distance-.3)return;}
 o.userData.hop=performance.now();eggMeow();const id=o.userData.id;if(EGG.found.has(id))return;EGG.found.add(id);
 if(EGG.found.size===EGG.list.length)banner('猫猫全找到了','这张图的 '+EGG.list.length+' 只都被你发现了');else feed('发现猫猫 '+EGG.found.size+' / '+EGG.list.length,true);}
function eggTick(){requestAnimationFrame(eggTick);
 if(!EGG.img.every(i=>i.complete&&i.naturalWidth))return;const M=MAPS[curMap];if(!M)return;const key=curMap+'|'+boxes.length+'|'+M.group.children.length;
 // 地图换了（或者墙变了）就重摆，位置按地图固定
 if(!EGG.g||EGG.map!==curMap||(Game.state!=='play'&&EGG.key!==key)){const keep=EGG.map===curMap?EGG.found:null;eggBuild();if(keep)EGG.found=keep;EGG.key=key;EGG.map=curMap;}
 EGG.g.visible=M.group.visible;const now=performance.now();
 for(const o of EGG.list){const U=o.userData,h=U.hop?(now-U.hop)/600:9;
  if(U.cube!==undefined){o.position.y=U.cube+(h<1?Math.sin(Math.PI*h)*.6:0);if(h<1)o.rotation.y+=.25;}
  else if(U.peek!==undefined)o.position.y=U.peek+Math.sin(now/900+U.id*2)*.09+(h<1?Math.sin(Math.PI*h)*.45:0);
  else if(U.balloon){const B=U.balloon,a=B.a+now*.00004;o.position.set(Math.sin(a)*B.r,B.y+Math.sin(now/1500)*.8,Math.cos(a)*B.r);o.rotation.y=now*.0002+(h<1?h*12.566:0);}
  else if(h<1)o.scale.setScalar(1+Math.sin(Math.PI*h)*.18);else o.scale.setScalar(1);}}
function puNormal(hc,str){const S=hc.width,d=hc.getContext('2d').getImageData(0,0,S,S).data,[c,x]=mkC(S,S),im=x.createImageData(S,S),o=im.data,H=(i,j)=>d[(((j+S)%S)*S+((i+S)%S))*4]/255;
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){let nx=-(H(i+1,j)-H(i-1,j))*str,ny=-(H(i,j-1)-H(i,j+1))*str,nz=1;const L=Math.hypot(nx,ny,nz),k=(j*S+i)*4;o[k]=(nx/L*.5+.5)*255;o[k+1]=(ny/L*.5+.5)*255;o[k+2]=(nz/L*.5+.5)*255;o[k+3]=255;}
 x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
/* 湿斑和磨亮的地方：粗糙度压低（画得越黑越反光） */
function puWet(S,n,v,a0,a1){for(let i=0;i<n;i++){const px=rand(60,S-60),py=rand(60,S-60),r=rand(a0,a1);PUR.save();PUR.translate(px,py);PUR.rotate(rand(0,3));PUR.scale(1,rand(.4,.8));const k=Math.round(v*255),g=PUR.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${k},${k},${k},1)`);g.addColorStop(.65,`rgba(${k},${k},${k},.9)`);g.addColorStop(1,`rgba(${k},${k},${k},0)`);PUR.fillStyle=g;PUR.beginPath();PUR.arc(0,0,r,0,7);PUR.fill();PUR.restore();}}
function puSurf(draw,str,ro,opt){const S=PU_N,[c,x]=mkC(S,S),[hc,h]=mkC(S,S),[rc,r]=mkC(S,S);h.fillStyle='#808080';h.fillRect(0,0,S,S);PUR=r;puRo(ro,0,0,S,S);draw(x,h,S);
 const map=tex(c),rm=new THREE.CanvasTexture(rc);map.anisotropy=4;rm.wrapS=rm.wrapT=THREE.RepeatWrapping;rm.anisotropy=4;
 return new THREE.MeshStandardMaterial(Object.assign({map,normalMap:puNormal(hc,str),roughnessMap:rm,roughness:1,metalness:0},opt));}
/* 颗粒、麻坑：颜色和高度各点一下 */
function puGrain(x,h,S,n,a,r){for(let i=0;i<n;i++){const px=Math.random()*S,py=Math.random()*S,s=rand(1,r),up=Math.random()<.4;x.fillStyle=`rgba(${up?'255,255,255':'0,0,0'},${Math.random()*a})`;x.fillRect(px,py,s,s);h.fillStyle=`rgba(${up?'255,255,255':'0,0,0'},${Math.random()*.35})`;h.fillRect(px,py,s,s);PUR.fillStyle=`rgba(${up?'255,255,255':'0,0,0'},${Math.random()*.3})`;PUR.fillRect(px,py,s,s);}}
function puStain(x,S,n,c){for(let i=0;i<n;i++){const px=Math.random()*S,py=Math.random()*S,r=rand(20,90),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(${c},${rand(.05,.2)})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);}}
function puDot(x,h,px,py,r,c,v){PUR.fillStyle=puG(.28);PUR.beginPath();PUR.arc(px,py,r,0,7);PUR.fill();x.fillStyle=c;x.beginPath();x.arc(px,py,r,0,7);x.fill();h.fillStyle=v;h.beginPath();h.arc(px,py,r,0,7);h.fill();}
function puScratch(x,h,S,n){for(let i=0;i<n;i++){const a=Math.random()*S,b=Math.random()*S,c=a+rand(-60,60),d=b+rand(-25,25);for(const [g,s] of [[x,'rgba(200,200,205,.14)'],[h,'rgba(40,40,40,.5)'],[PUR,'rgba(20,20,20,.7)']]){g.strokeStyle=s;g.lineWidth=1;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();}}}
function puMats(){if(PUM)return PUM;
 const wall=puSurf((x,h,S)=>{puFill(x,'#8d9094',0,0,S,S);puStain(x,S,40,'40,38,34');puStain(x,S,16,'220,220,215');puGrain(x,h,S,9000,.22,3);
   for(let i=0;i<14;i++){const px=Math.random()*S,g=x.createLinearGradient(0,0,0,S*.7);g.addColorStop(0,'rgba(35,30,24,.22)');g.addColorStop(1,'rgba(35,30,24,0)');x.fillStyle=g;const w=rand(2,7);x.fillRect(px,0,w,S*.7);PUR.fillStyle='rgba(70,70,70,.6)';PUR.fillRect(px,0,w,S*rand(.3,.7));}
   for(const k of [0,S/2,S]){puFill(x,'rgba(20,22,26,.75)',k-3,0,6,S);puFill(h,'#1c1c1c',k-4,0,8,S);} puFill(x,'rgba(20,22,26,.6)',0,S*.5-2,S,4);puFill(h,'#2a2a2a',0,S*.5-3,S,6);
   for(const a of [.07,.43,.57,.93])for(const b of [.08,.42,.58,.92])puDot(x,h,a*S,b*S,7,'#4a4d52','#282828');},3.2,.9);
 const floor=puSurf((x,h,S)=>{puFill(x,'#4b4e53',0,0,S,S);const s=S/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=rand(-12,12)|0;puFill(x,`rgba(${v>0?255:0},${v>0?255:0},${v>0?255:0},${Math.abs(v)/160})`,i*s,j*s,s,s);puFill(h,'#909090',i*s+6,j*s+6,s-12,s-12);puRo(rand(.42,.68),i*s,j*s,s,s);}
   puStain(x,S,30,'18,16,14');puGrain(x,h,S,7000,.2,3);puScratch(x,h,S,90);puWet(S,5,.07,34,90);for(let i=0;i<=4;i++){puFill(x,'#1b1d20',i*s-3,0,6,S);puFill(x,'#1b1d20',0,i*s-3,S,6);puFill(h,'#101010',i*s-3,0,6,S);puFill(h,'#101010',0,i*s-3,S,6);puRo(.95,i*s-3,0,6,S);puRo(.95,0,i*s-3,S,6);}},3,.55);
 const ceil=puSurf((x,h,S)=>{puFill(x,'#6a6c6e',0,0,S,S);puGrain(x,h,S,12000,.3,4);puStain(x,S,10,'60,45,20');const s=S/4;for(let i=0;i<=4;i++){puFill(x,'#2c2e31',i*s-4,0,8,S);puFill(x,'#2c2e31',0,i*s-4,S,8);puFill(h,'#e0e0e0',i*s-4,0,8,S);puFill(h,'#e0e0e0',0,i*s-4,S,8);puRo(.55,i*s-4,0,8,S);puRo(.55,0,i*s-4,S,8);}},2.2,.92);
 const crate=puSurf((x,h,S)=>{const n=5,s=S/n;for(let i=0;i<n;i++){puFill(x,`hsl(30,${42+rand(-6,6)}%,${33+rand(-6,6)}%)`,0,i*s,S,s);for(let k=0;k<26;k++){const y=i*s+rand(4,s-4);x.strokeStyle=`rgba(45,25,8,${rand(.15,.45)})`;x.lineWidth=rand(1,2.5);x.beginPath();x.moveTo(0,y);for(let a=0;a<=S;a+=32)x.lineTo(a,y+Math.sin(a*.02+k)*rand(1,3));x.stroke();}puFill(x,'#241505',0,i*s-2,S,4);puFill(h,'#151515',0,i*s-3,S,6);}
   const B=54;for(const [a,b,w,d] of [[0,0,S,B],[0,S-B,S,B],[0,0,B,S],[S-B,0,B,S]]){puFill(x,'#6b4a26',a,b,w,d);puFill(h,'#d8d8d8',a,b,w,d);x.strokeStyle='rgba(30,16,4,.7)';x.lineWidth=3;x.strokeRect(a,b,w,d);h.strokeStyle='#303030';h.lineWidth=5;h.strokeRect(a,b,w,d);}
   for(const a of [27,S/2,S-27])for(const b of [27,S-27])puDot(x,h,a,b,7,'#2b2b2e','#ffffff');puGrain(x,h,S,3000,.18,3);},3,.82);
 const shelf=puSurf((x,h,S)=>{puFill(x,'#46545f',0,0,S,S);puStain(x,S,18,'90,55,25');puGrain(x,h,S,3000,.14,2);for(const a of [0,S/2]){x.strokeStyle='#161c22';x.lineWidth=6;x.strokeRect(a+10,10,S/2-20,S-20);h.strokeStyle='#101010';h.lineWidth=8;h.strokeRect(a+10,10,S/2-20,S-20);
     for(let i=0;i<6;i++){puFill(x,'#12171c',a+50,46+i*18,S/2-100,8);puFill(h,'#181818',a+50,46+i*18,S/2-100,8);}puFill(x,'#aab2ba',a+S/2-48,S*.5,14,56);puFill(h,'#ffffff',a+S/2-48,S*.5,14,56);}puScratch(x,h,S,40);puWet(S,6,.85,20,55);for(const a of [0,S/2])puRo(.16,a+S/2-48,S*.5,14,56);},3.4,.38,{metalness:.2});
 const sand=puSurf((x,h,S)=>{puFill(x,'#4d4430',0,0,S,S);puFill(h,'#101010',0,0,S,S);const rh=S/4,bw=S/2;for(let j=0;j<4;j++)for(let i=-1;i<3;i++){const cx=i*bw+(j%2)*bw/2+bw/2,cy=j*rh+rh/2;
     h.save();h.translate(cx,cy);h.scale(bw/2-3,rh/2-3);let g=h.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#eee');g.addColorStop(.7,'#bbb');g.addColorStop(1,'#333');h.fillStyle=g;h.beginPath();h.arc(0,0,1,0,7);h.fill();h.restore();
     x.fillStyle=`hsl(42,${26+rand(-5,5)}%,${39+rand(-5,5)}%)`;x.beginPath();x.ellipse(cx,cy,bw/2-5,rh/2-5,0,0,7);x.fill();}
   for(let a=0;a<S;a+=5){puFill(x,'rgba(30,22,8,.16)',a,0,1,S);puFill(x,'rgba(30,22,8,.16)',0,a,S,1);puFill(h,'rgba(0,0,0,.14)',a,0,1,S);puFill(h,'rgba(0,0,0,.14)',0,a,S,1);}puGrain(x,h,S,4000,.2,3);},3,.97);
 const door=puSurf((x,h,S)=>{puFill(x,'#6d7681',0,0,S,S);puStain(x,S,20,'30,28,26');puGrain(x,h,S,3000,.14,2);for(let i=0;i<5;i++){const y=60+i*76;puFill(x,'#7f8994',34,y,S-68,30);puFill(h,'#dddddd',34,y,S-68,30);puFill(x,'rgba(0,0,0,.4)',34,y+30,S-68,5);}
   for(let a=0;a<S;a+=64){x.fillStyle='#d9a81f';x.beginPath();x.moveTo(a,S);x.lineTo(a+32,S);x.lineTo(a+80,S-48);x.lineTo(a+48,S-48);x.fill();x.fillStyle='#17181a';x.beginPath();x.moveTo(a+32,S);x.lineTo(a+64,S);x.lineTo(a+112,S-48);x.lineTo(a+80,S-48);x.fill();}
   for(let a=20;a<S;a+=59)for(const b of [20,S-68])puDot(x,h,a,b,7,'#39404a','#ffffff');puScratch(x,h,S,60);for(let i=0;i<5;i++)puRo(.3,34,60+i*76,S-68,30);puWet(S,5,.8,25,70);},3.4,.45,{metalness:.2});
 for(const m of [crate,shelf,door])m.userData.fit=true;
 const trim=new THREE.MeshStandardMaterial({color:0x23272e,roughness:.35,metalness:.25}),pipe=new THREE.MeshStandardMaterial({color:0x6a4a34,roughness:.42,metalness:.3});
 /* 墙根和箱脚的接触阴影 */
 const [ac,ax]=mkC(8,64),g=ax.createLinearGradient(0,0,0,64);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');ax.fillStyle=g;ax.fillRect(0,0,8,64);
 const ao=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(ac),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,fog:false});
 return PUM={wall,floor,ceil,crate,shelf,sand,door,trim,pipe,ao,ped:new THREE.MeshPhongMaterial({color:0x2a2e38,shininess:40})};}
/* 按实际尺寸铺贴图；箱子、柜门这类每个面铺一整张 */
function puBox(w,h,d,mat,x,y,z,parent){const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,dim=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
 if(!mat.userData.fit)for(let f=0;f<6;f++)for(let v=0;v<4;v++){const i=f*4+v;uv.setXY(i,uv.getX(i)*dim[f][0]/3,uv.getY(i)*dim[f][1]/3);}
 const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=!mat.isMeshBasicMaterial&&mat!==(PUM&&PUM.ceil);(parent||PUSH.g).add(m);return m;}
/* 贴地的渐变条：从 (cx,cz) 沿长度方向铺开，朝 (nx,nz) 那一侧渐渐变淡 */
function puAO(cx,cz,len,nx,nz,w){const m=new THREE.Mesh(new THREE.PlaneGeometry(len,w),puMats().ao);m.rotation.set(-Math.PI/2,0,Math.atan2(nx,nz)+Math.PI);m.position.set(cx+nx*w/2,.012,cz+nz*w/2);PUSH.g.add(m);}
function puSolid(x0,y0,z0,x1,y1,z1,mat){const n0=PUSH.g.children.length;puBox(x1-x0,y1-y0,z1-z0,mat,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);const b={x0,y0,z0,x1,y1,z1};PUSHMAP.boxes.push(b);boxes.push(b);
 if(y0<.05){const mx=(x0+x1)/2,mz=(z0+z1)/2,wx=x1-x0,wz=z1-z0;puAO(mx,z1,wx,0,1,.5);puAO(mx,z0,wx,0,-1,.5);puAO(x1,mz,wz,1,0,.5);puAO(x0,mz,wz,-1,0,.5);
  if(mat===PUM.wall){const thin=wx<wz;puBox(thin?wx+.08:wx,.16,thin?wz:wz+.08,PUM.trim,mx,.08,mz);puBox(thin?wx+.05:wx,.07,thin?wz:wz+.05,PUM.trim,mx,1.05,mz);}}
 if(mat===PUM.crate)b.crate={hp:110,meshes:PUSH.g.children.slice(n0)};
 return b;}
/* 每个房间的横梁和管道 */
function puDeco(R){const M=puMats(),H=PU_CELL/2;for(const d of [-1.9,1.9]){puBox(PU_CELL-.4,.2,.26,M.trim,R.x,PU_H-.1,R.z+d*2.9/1.9*(d<0?1:1));}
 for(const [off,r] of [[.34,.09],[.58,.055]]){const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,PU_CELL-.4,10),M.pipe);c.rotation.z=Math.PI/2;c.position.set(R.x,PU_H-.34,R.z-H+off);PUSH.g.add(c);
  for(let k=-2;k<=2;k++)puBox(.07,r*2+.05,r*2+.05,M.trim,R.x+k*3,PU_H-.34,R.z-H+off);}}
function puPath(n){for(let tr=0;tr<200;tr++){const p=[[0,0]],used=new Set(['0,0']);
 while(p.length<n){const [x,z]=p[p.length-1];const c=[[1,0],[-1,0],[0,-1],[0,-1],[0,1]].map(d=>[x+d[0],z+d[1]]).filter(q=>!used.has(q+'')&&Math.abs(q[0])<=3&&q[1]<=1&&q[1]>=-6);
  if(!c.length)break;const q=c[(Math.random()*c.length)|0];p.push(q);used.add(q+'');}
 if(p.length===n)return p;}return Array.from({length:n},(_,i)=>[0,-i]);}
function puTextSprite(txt,col,size){const [c,x]=mkC(512,128);x.font='bold '+(size||64)+'px "Microsoft YaHei","PingFang SC",sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=10;x.strokeStyle='rgba(0,0,0,.8)';x.strokeText(txt,256,64);x.fillStyle=col;x.fillText(txt,256,64);
 const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(2,.5,1);s.raycast=()=>{};return s;}
function puClearLevel(){const S=PUSH;enemies.forEach(e=>{scene.remove(e.m.g);});enemies.length=0;vrmClear();
 pickups.forEach(p=>scene.remove(p.m));pickups.length=0;debris.forEach(d=>scene.remove(d.m));debris.length=0;
 if(S.g){PUSHG.remove(S.g);S.g.traverse(o=>{if(o.geometry&&o.geometry!==boxGeo&&!o.isSprite)o.geometry.dispose();});}
 S.g=new THREE.Group();PUSHG.add(S.g);PUSHMAP.boxes.length=0;boxes.length=0;}
function puFloor(){const S=PUSH,M=puMats();puClearLevel();S.exec=null;
 const path=puPath(9),xs=path.map(p=>p[0]),ox=-(Math.min(...xs)+Math.max(...xs))/2,oz=-(Math.min(...path.map(p=>p[1]))+Math.max(...path.map(p=>p[1])))/2;
 let prev='';S.rooms=path.map((p,i)=>{let type=i?puPick():'start';while((type==='reward'||type==='supply')&&(prev==='reward'||prev==='supply'||i<(type==='supply'?3:2)))type=puPick();prev=type;
  return {i,type,gx:p[0],gz:p[1],x:(p[0]+ox)*PU_CELL,z:(p[1]+oz)*PU_CELL,cleared:i===0,spawned:false,lamps:[]};});
 S.cur=0;S.doors=[];S.peds=[];S.shop=[];S.bodies=[];S.frags=[];S.cones=[];S.drag=null;S.peek=null;S.noise=null;S.exit=null;
 const H=PU_CELL/2,done=new Set();
 for(const R of S.rooms){
  const fl=puBox(PU_CELL,.1,PU_CELL,M.floor,R.x,-.045,R.z);puBox(PU_CELL,.1,PU_CELL,M.ceil,R.x,PU_H+.05,R.z);
  const T=PU_TYPE[R.type]||PU_TYPE.normal,lm=new THREE.MeshBasicMaterial({color:T.lamp,fog:false});
  if(R.type!=='dark')for(const dx of [-3.6,3.6])for(const dz of [-3.6,3.6]){const x=R.x+dx,z=R.z+dz,m=lm.clone();if(R.type==='power')m.color.setHex(0x14161a);const l=puBox(1.8,.04,.34,m,x,PU_H-.02,z);R.lamps.push(l);
    const L=l.userData.L={R,mesh:l,out:false},b={x0:x-.95,y0:PU_H-.14,z0:z-.24,x1:x+.95,y1:PU_H,z1:z+.24,lamp:L};PUSHMAP.boxes.push(b);boxes.push(b);}
  for(const [ax,dx,dz] of [['x',1,0],['x',-1,0],['z',0,1],['z',0,-1]]){
   const n=S.rooms.find(q=>q.gx===R.gx+dx&&q.gz===R.gz+dz),cx=R.x+dx*H,cz=R.z+dz*H,key=Math.round(cx*10)+','+Math.round(cz*10);if(done.has(key))continue;done.add(key);
   const link=n&&Math.abs(n.i-R.i)===1;
   const seg=(a,b,y0,y1)=>ax==='x'?puSolid(cx-PU_T/2,y0,cz+a,cx+PU_T/2,y1,cz+b,M.wall):puSolid(cx+a,y0,cz-PU_T/2,cx+b,y1,cz+PU_T/2,M.wall);
   if(!link){seg(-H-.2,H+.2,0,PU_H);continue;}
   seg(-H-.2,-PU_DOOR/2,0,PU_H);seg(PU_DOOR/2,H+.2,0,PU_H);seg(-PU_DOOR/2,PU_DOOR/2,2.8,PU_H);
   const w=ax==='x'?.24:PU_DOOR,d=ax==='x'?PU_DOOR:.24;
   const g=new THREE.Group();g.position.set(cx,0,cz);S.g.add(g);puBox(w,2.8,d,M.door,0,1.4,0,g);
   const lamp=new THREE.MeshBasicMaterial({color:0xff2a22,fog:false});puBox(ax==='x'?.28:.5,.1,ax==='x'?.5:.28,lamp,0,1.55,0,g);
   const box={x0:cx-w/2,y0:0,z0:cz-d/2,x1:cx+w/2,y1:2.8,z1:cz+d/2};PUSHMAP.boxes.push(box);boxes.push(box);
   const a=Math.min(R.i,n.i);S.doors.push({a,b:a+1,g,lamp,box,x:cx,z:cz,ax,k:0,opening:false,open:false,label:null});}
 }
 S.doors.sort((p,q)=>p.a-q.a);
 for(const d of S.doors){const T=PU_TYPE[S.rooms[d.b].type];const s=puTextSprite(T.n,'#'+new THREE.Color(T.col).getHexString());s.position.set(d.x,3.05,d.z);
  const A_=S.rooms[d.a];s.position.x+=Math.sign(A_.x-d.x)*.45;s.position.z+=Math.sign(A_.z-d.z)*.45;s.scale.set(1.6,.4,1);S.g.add(s);d.label=s;}
 for(const R of S.rooms){puDeco(R);if(R.i)puFurnish(R);}
 const s0=S.rooms[0],d0=S.doors[0];
 P.pos.set(s0.x-Math.sign(d0.x-s0.x)*3,0,s0.z-Math.sign(d0.z-s0.z)*3);P.yaw=Math.atan2(-(d0.x-P.pos.x),-(d0.z-P.pos.z));P.pitch=0;P.vel.set(0,0,0);P.kb.set(0,0,0);
 rebuildNav();if(typeof EGG!=='undefined')EGG.map=null;MMBASE=null;
 banner('走到门口按 E 开门','第 '+S.floor+' 层');}
/* 掩体和摆设：门口到房间中心的通道留空 */
function puFurnish(R){const S=PUSH,M=puMats(),doors=S.doors.filter(d=>d.a===R.i||d.b===R.i),placed=[];
 const clear=(x,z,r)=>{if(Math.abs(x-R.x)<1.2+r&&Math.abs(z-R.z)<1.2+r)return false;
  for(const d of doors){const vx=R.x-d.x,vz=R.z-d.z,L=Math.hypot(vx,vz),t=clamp(((x-d.x)*vx+(z-d.z)*vz)/(L*L),0,1);if(Math.hypot(x-d.x-vx*t,z-d.z-vz*t)<1.5+r)return false;}
  return !placed.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+r+1.1);};
 const put=(w,h,d,mat,n)=>{for(let k=0;k<60&&n>0;k++){const x=R.x+rand(-5.6,5.6),z=R.z+rand(-5.6,5.6),r=Math.max(w,d)/2;if(!clear(x,z,r))continue;placed.push([x,z,r]);const sw=Math.random()<.5,a=sw?d:w,b=sw?w:d;puSolid(x-a/2,0,z-b/2,x+a/2,h,z+b/2,mat);n--;}};
 if(R.type==='reward'){const kinds=['heal','dmg','ammo','quiet','reload','power'].sort(()=>Math.random()-.5).slice(0,3);
  const d=doors.find(d=>d.a===R.i-1),vx=R.x-d.x,vz=R.z-d.z,L=Math.hypot(vx,vz),fx=vx/L,fz=vz/L;
  kinds.forEach((k,i)=>{const o=(i-1)*2.4,x=R.x-fz*o+fx*1.6,z=R.z+fx*o+fz*1.6;puSolid(x-.35,0,z-.35,x+.35,.9,z+.35,M.ped);
   const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.24),new THREE.MeshBasicMaterial({color:PU_REW[k].c}));gem.position.set(x,1.3,z);S.g.add(gem);
   const t=puTextSprite(PU_REW[k].n,'#fff',54);t.position.set(x,1.85,z);S.g.add(t);S.peds.push({R,k,x,z,gem,t});});return;}
 if(R.type==='supply'){const d=doors.find(d=>d.a===R.i-1),vx=R.x-d.x,vz=R.z-d.z,L=Math.hypot(vx,vz),fx=vx/L,fz=vz/L;
  PU_SHOP.forEach((it,i)=>{const o=(i-1.5)*1.9,x=R.x-fz*o+fx*1.6,z=R.z+fx*o+fz*1.6;puSolid(x-.35,0,z-.35,x+.35,.9,z+.35,M.ped);
   const gem=puBox(.34,.34,.34,new THREE.MeshBasicMaterial({color:it.col}),x,1.25,z,S.g);const t=puTextSprite(it.n+' '+it.c,'#fff',54);t.position.set(x,1.8,z);S.g.add(t);S.shop.push({R,it,x,z,gem});});return;}
 if(R.type==='power'){const d=doors.find(d=>d.a===R.i-1),vx=R.x-d.x,vz=R.z-d.z,L=Math.hypot(vx,vz),fx=vx/L,fz=vz/L,h=PU_CELL/2-.3,sd=Math.random()<.5?3.8:-3.8;
  const x=R.x+fx*h-fz*sd,z=R.z+fz*h+fx*sd;puAddSwitch(R,x,z,Math.atan2(-fx,-fz));placed.push([x-fx*.6,z-fz*.6,.9]);}
 if(R.type==='stealth'){put(2.6,2.2,.7,M.shelf,4);put(1.1,1.1,1.1,M.crate,3);}
 else if(R.type==='fire'){put(2.4,1.05,.6,M.sand,6);put(1.2,1.2,1.2,M.crate,2);}
 else{put(1.1,1.1,1.1,M.crate,4);put(2.2,1.1,.8,M.shelf,2);put(1.2,2.2,1.2,M.crate,1);}}
function puResupply(all){WEAP.forEach((w,i)=>{if(w.mag)WS[i].res=Math.max(WS[i].res,(w.res||0)*(all?2:1));});P.nades={frag:all?4:2,molo:all?2:1};if(all)PUSH.torchB=PUSH.nvgB=PUSH.batMax;}
/* ---------------- 敌人 ---------------- */
function puBot(x,z,o){const e=new Bot('grunt',new V3(x,0,z),1,{vrm:1,outline:true,trim:o.trim||0x8a2a2a});
 e.hp=e.maxhp=(o.hp||90)*(1+.09*(PUSH.floor-1));e.pu=Object.assign({spawn:{x:x,z:z},state:'post',see:0,seeT:0,alertT:0,aim:0,burst:0,gap:0,cool:rand(.8,1.6),swing:Math.random()*6,stun:0},o);
 e.name=o.heavy?'重装兵':'守卫';e.K=Object.assign({},KIND.grunt,{name:e.name,score:o.heavy?250:100});e.yaw=o.face;e.m.g.position.copy(e.pos);e.m.g.rotation.y=e.yaw;
 const q=puTextSprite('?','#ffd23a',90),a=puTextSprite('!','#ff4a3a',96);for(const s of [q,a]){s.scale.set(1.4,.35,1);s.position.y=VSET.size+.35;s.visible=false;e.m.g.add(s);}
 e.q=q;e.ex=a;enemies.push(e);return e;}
function puSpawn(R){if(R.spawned)return;R.spawned=true;const f=PUSH.floor,d=PUSH.doors.find(d=>d.b===R.i),ex=Math.atan2(d.x-R.x,d.z-R.z); // ex：房间朝入口的方向
 const spot=()=>{for(let k=0;k<200;k++){const x=R.x+rand(-5.8,5.8),z=R.z+rand(-5.8,5.8);if(Math.hypot(x-d.x,z-d.z)<6.5)continue;
   if(boxes.some(b=>b.y1>.3&&b.y0<1.6&&x+.55>b.x0&&x-.55<b.x1&&z+.55>b.z0&&z-.55<b.z1))continue;if(enemies.some(e=>Math.hypot(e.pos.x-x,e.pos.z-z)<2))continue;return [x,z];}return [R.x,R.z];};
 const add=(n,o)=>{for(let i=0;i<n;i++){const [x,z]=spot();puBot(x,z,Object.assign({R},o(i,x,z)));}};
 const up=Math.floor((f-1)/2);
 if(R.type==='normal')add(Math.min(7,3+up),()=>({face:ex+rand(-1,1)}));
 else if(R.type==='power')add(Math.min(6,3+up),()=>({face:rand(-3.14,3.14),trim:0x3a3a2a}));
 else if(R.type==='dark')add(Math.min(6,3+up),()=>({face:rand(-3.14,3.14),trim:0x2a2a34}));
 else if(R.type==='stealth')add(Math.min(6,4+up),i=>({face:ex+Math.PI+rand(-1.1,1.1),patrol:i%3===2,swivel:i%3===1,trim:0x34406a}));
 else if(R.type==='fire'){add(Math.min(6,4+up),()=>({face:ex,mg:true}));add(f>2?2:1,()=>({face:ex,mg:true,heavy:true,hp:260,trim:0x1a1a1a}));puResupply(false);}
 for(const e of enemies)if(e.pu.R===R)e.pu.base=e.yaw;
 if(puDarkR(R))for(const e of enemies){if(e.pu.R!==R)continue;const o=e.m.vrm&&e.m.vrm.outline;if(o)o.visible=false;}}
/* 记下最后一次看见/听见的位置：守卫只知道这个点，不知道你现在在哪 */
function puNote(R,pt){R.last={x:pt.x,y:0,z:pt.z};R.lostT=0;}
/* 跟丢太久：从交战退回搜索，搜不到就解除 */
function puLose(R){const dark=puDarkR(R),l=enemies.filter(e=>e.alive&&e.pu.R===R&&e.pu.state==='combat');if(!l.length)return;
 for(const e of l){e.pu.state='post';e.pu.see=0;e.pu.burst=0;}
 feed('守卫跟丢了，开始搜索',true);puSearch(R,R.last,true);
 for(const e of l){const s=e.pu;s.delay=rand(.2,.9);s.lit=dark;if(s.spawn)s.home={x:s.spawn.x,z:s.spawn.z};}}
function puAlert(R,pt){puNote(R,pt||P.pos);let any=false;for(const e of enemies){if(!e.alive||e.pu.R!==R||e.pu.state==='combat')continue;e.pu.state='combat';e.pu.aim=rand(.35,.8);if(puDarkR(R))e.pu.lit=true;any=true;}R.searching=false;
 if(any){SND.klaxon();feed(R.type==='stealth'?'暴露了！全屋警戒':'敌人发现你了',true);}}
/* 敌人能看多远：黑屋里取决于你开着什么 */
function puRange(e){if(!puDarkR(e.pu.R))return 13;if(Game.t-PUSH.flashAt<1.2)return 15;if(PUSH.mode==='torch')return 11;if(e.pu.lit)return 9;return PUSH.mode==='nvg'?3.6:4.2;}
function puShoot(e,d){const s=e.pu;e.m.g.updateMatrixWorld(true);e.m.fireT=performance.now();const mz=e.m.muzzle.getWorldPosition(new V3()),te=pEye.clone();
 let acc=(s.mg?.2:.36)*clamp(1.3-d/22,.3,1.1);if(Math.hypot(P.vel.x,P.vel.z)>3)acc*=.65;if(P.crouch)acc*=.75;if(P.slide)acc*=.5;if(puDark()&&PUSH.mode!=='torch')acc*=.55;
 let end;if(Math.random()<acc&&!segBlocked(mz,te)){end=te.clone().add(new V3(rand(-.15,.15),rand(-.4,0),rand(-.15,.15)));hurtPlayer(s.mg?(4+Math.random()*3)|0:(7+Math.random()*4)|0,e.pos);}
 else{const dir=te.clone().add(new V3(rand(-1,1),rand(-.7,.7),rand(-1,1))).sub(mz).normalize(),h=hitscan(mz,dir,40);end=h.p;if(h.type==='world'||h.type==='ground')hole(h.p,h.n);SND.whiz(mz.clone().lerp(te,.9));}
 tracer(mz,end,lin(0xffb060));SND.gun('rifle',mz);flashLight(mz,puDark()?5:2,.07);}
function puAI(dt){pEye.set(P.pos.x,P.pos.y+P.eye,P.pos.z);
 {const R=PUSH.rooms[PUSH.active];if(R.last&&!PUSH.exec&&enemies.some(e=>e.alive&&e.pu.R===R&&e.pu.state==='combat')){R.lostT+=dt;R.fieldT=(R.fieldT||0)-dt;
  if(R.fieldT<=0){R.fieldT=.4;updateFlow(R.last);R.field=flow.slice();}
  if(R.lostT>7)puLose(R);}}
 for(const e of enemies){if(!e.alive)continue;const s=e.pu,m=e.m,range=puRange(e);e.t+=dt;
  const dx=P.pos.x-e.pos.x,dz=P.pos.z-e.pos.z,d=Math.hypot(dx,dz),ang=Math.atan2(dx,dz),da=Math.abs(Math.atan2(Math.sin(ang-e.yaw),Math.cos(ang-e.yaw)));
  s.seeT-=dt;if(s.seeT<=0){s.seeT=.15;s.los=!segBlocked(e.eye(),pEye);}
  let spd=0,fy=e.yaw;
  if(PUSH.exec)continue;
  if(s.stun>0){s.stun-=dt;fy=e.yaw;}
  else if(s.state==='post'){
   const stealth=s.R.type==='stealth',vr=stealth?Math.min(range,10):range,cone=stealth?.87:1.25;
   const seen=!P.dead&&!PUSH.peek&&s.los&&d<vr&&da<cone;
   const rate=(1.5-clamp(d/vr,0,1))*(P.crouch?.55:1)*(stealth||puDarkR(s.R)?1:2.6);
   s.see=clamp(s.see+(seen?rate*dt:-.35*dt),0,1);if(s.see>=1)puAlert(s.R);else puSeeBody(e,dt);
   if(s.see>.3){fy=ang;}
   else if(s.patrol){const a=s.base,k=Math.sin(e.t*.45+s.swing),go=Math.cos(e.t*.45+s.swing)>0?1:-1;if(Math.abs(k)<.85){spd=.8;e.pos.y=0;moveCircle(e.pos,.3,1.7,Math.sin(a)*go*spd*dt,Math.cos(a)*go*spd*dt,.4);}fy=go>0?a:a+Math.PI;}
   else fy=s.base+(s.swivel?Math.sin(e.t*.5+s.swing)*1.3:Math.sin(e.t*.3+s.swing)*.18);
   }else if(s.state==='search'){
    const q=puSearchAI(e,dt);spd=q.spd;fy=q.fy;
    const seen=!P.dead&&!PUSH.peek&&s.delay<=0&&s.los&&d<range&&da<1.0;
    s.see=clamp(s.see+(seen?(1.6-clamp(d/range,0,1))*(P.crouch?.65:1)*1.8*dt:-.3*dt),0,1);if(seen)fy=ang;
    if(s.see>=1)puAlert(s.R);else puSeeBody(e,dt);
   }else{ // 交战
   const vis=!PUSH.peek&&s.los&&d<(puDarkR(s.R)?range:20)&&(da<1.7||d<3);
   if(vis&&!P.dead&&!(s.stun>0)&&!segBlocked(e.eye(),pEye))puNote(s.R,P.pos);
   if(P.dead){}else if(vis){fy=ang;
    if(d>(s.mg?11:8)){spd=2.4;}else if(d<3.5){spd=-1.6;}
    if(spd){moveCircle(e.pos,.3,1.7,dx/d*spd*dt,dz/d*spd*dt,.4);}
    else{s.st=(s.st||0)-dt;if(s.st<=0){s.st=rand(.8,2);s.side=Math.random()<.4?0:Math.random()<.5?1:-1;}if(s.side){spd=1.3;moveCircle(e.pos,.3,1.7,dz/d*s.side*spd*dt,-dx/d*s.side*spd*dt,.4);}}
    s.aim-=dt;if(s.aim<=0){if(s.burst>0){s.gap-=dt;if(s.gap<=0){s.gap=s.mg?.085:.13;s.burst--;puShoot(e,d);}}else{s.cool-=dt;if(s.cool<=0){s.burst=s.mg?12:3;s.cool=s.mg?rand(.7,1.3):rand(1.1,2.2);}}}
   }else{s.aim=Math.max(s.aim,.3);s.burst=0;const L=s.R.last,lx=L.x-e.pos.x,lz=L.z-e.pos.z,ld=Math.hypot(lx,lz);
    if(ld>1.8){if(!(s.R.field&&flowDirF(s.R.field,e.pos,_pw)))_pw.set(lx/ld,0,lz/ld);spd=s.heavy?1.6:2.5;fy=Math.atan2(_pw.x,_pw.z);moveCircle(e.pos,.3,1.7,_pw.x*spd*dt,_pw.z*spd*dt,.4);}
    else fy=e.yaw+Math.sin(e.t*2+s.swing)*1.2;}
  }
  for(const o of enemies){if(o===e||!o.alive)continue;const ax=e.pos.x-o.pos.x,az=e.pos.z-o.pos.z,q=ax*ax+az*az;if(q<.5&&q>1e-6){const k=(.7-Math.sqrt(q))*dt*3/Math.sqrt(q);moveCircle(e.pos,.3,1.7,ax*k,az*k,.4);}}
  e.pos.x=clamp(e.pos.x,s.R.x-30,s.R.x+30);
  let dy=Math.atan2(Math.sin(fy-e.yaw),Math.cos(fy-e.yaw));e.yaw+=dy*Math.min(1,dt*(s.state==='combat'?8:3));
  m.g.position.copy(e.pos);m.g.rotation.y=e.yaw;e.walk=(e.walk||0)+Math.abs(spd)*dt*3.2;const sw=Math.sin(e.walk)*Math.min(Math.abs(spd)/3,1)*.6;m.legL.rotation.x=sw;m.legR.rotation.x=-sw;
  m.head.rotation.x=0;m.torso.rotation.x=s.stun>0?.35:0;
  const sus=Math.max(s.see,s.bsee||0);e.q.visible=s.state!=='combat'&&(sus>.02||s.state==='search');if(e.q.visible){e.q.scale.set(1.4*(.5+sus*.6),.35*(.5+sus*.6),1);}e.ex.visible=s.state==='combat'&&!puDark();
  if(e.hp<(s.hpSeen||e.maxhp)){s.hpSeen=e.hp;puNote(s.R,P.pos);if(s.state!=='combat')puAlert(s.R);}
  if(e.flash>0){e.flash-=dt;const v=Math.max(e.flash,0)*10;m.mats.forEach(mt=>mt.emissive.setRGB(v,v*.9,v*.8));}}
 for(let i=enemies.length-1;i>=0;i--)if(!enemies[i].alive){const e=enemies[i];if(e.cone)e.cone.visible=false;puAddBody(e);enemies.splice(i,1);}}
/* ---------------- 处决 ---------------- */
function puExecTarget(){if(P.dead||PUSH.exec)return null;for(const e of enemies){if(!e.alive||e.pu.state==='combat'&&!(e.pu.stun>0))continue;
  const dx=P.pos.x-e.pos.x,dz=P.pos.z-e.pos.z,d=Math.hypot(dx,dz);if(d>2.1||d<.01)continue;
  const behind=(dx*Math.sin(e.yaw)+dz*Math.cos(e.yaw))/d<-.35;if(!behind&&!(e.pu.stun>0))continue;
  if(segBlocked(new V3(P.pos.x,1.2,P.pos.z),new V3(e.pos.x,1.2,e.pos.z)))continue;return e;}return null;}
/* 在 VRM 每帧自带动作算完之后，再盖上处决姿势 */
function puHook(m,pose){const v=m.vrm;if(!v)return;const root=v.root,base=root.updateMatrixWorld;
 root.updateMatrixWorld=function(f){ // 走路留下的半身转向要抹掉，否则两个人对不上
  if(!v.dead&&m.puPose){const w=m.puW?m.puW():1,d=Math.atan2(Math.sin(root.rotation.y-Math.PI),Math.cos(root.rotation.y-Math.PI));root.rotation.y=Math.PI+d*(1-w);root.position.y*=1-w;}base.call(this,f);if(!v.dead&&m.puPose){const w=m.puW?m.puW():1,B=v.B,old={};if(w<1)for(const n in B)old[n]=[B[n].quaternion.clone(),B[n].position.clone()];
  pose(v);if(w<1)for(const n in B){B[n].quaternion.slerp(old[n][0],1-w);B[n].position.lerp(old[n][1],1-w);}this.children.forEach(c=>c.updateMatrixWorld(true));}};}
/* 世界坐标两段 IK：不管脊柱胯部怎么转，手脚都能落到指定点 */
function puAim(b,child,dir){const q=b.parent.getWorldQuaternion(new THREE.Quaternion()).invert();b.quaternion.setFromUnitVectors(child.position.clone().normalize(),dir.clone().normalize().applyQuaternion(q));b.updateWorldMatrix(false,true);}
function puReach(B,n1,n2,n3,target,pole){const a=B[n1],b=B[n2],c=B[n3];a.updateWorldMatrix(true,true);const A=a.getWorldPosition(new V3()),la=b.getWorldPosition(new V3()).distanceTo(A),lb=c.getWorldPosition(new V3()).distanceTo(b.getWorldPosition(new V3()));
 const d=target.clone().sub(A),L=clamp(d.length(),Math.abs(la-lb)+.01,la+lb-.003);d.normalize();const ca=clamp((la*la+L*L-lb*lb)/(2*la*L),-1,1),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();
 const E=A.clone().addScaledVector(d,la*ca).addScaledVector(p,la*Math.sqrt(1-ca*ca));puAim(a,b,E.clone().sub(A));puAim(b,c,A.clone().addScaledVector(d,L).sub(b.getWorldPosition(new V3())));c.quaternion.identity();}
/* 挡在镜头和动作之间的其他人 */
function puBlockers(e,a,c){const vx=c.x-a.x,vz=c.z-a.z,L=vx*vx+vz*vz||1;return enemies.filter(o=>{if(o===e||!o.alive)return false;const k=clamp(((o.pos.x-a.x)*vx+(o.pos.z-a.z)*vz)/L,0,1.25);return Math.hypot(o.pos.x-a.x-vx*k,o.pos.z-a.z-vz*k)<.9;});}
/* 处决用的武器：照着手里那把复制一份（不带第一人称的手） */
function puWClone(o){const n=o.isMesh?new THREE.Mesh(o.geometry,o.material):new THREE.Group();n.position.copy(o.position);n.quaternion.copy(o.quaternion);n.scale.copy(o.scale);n.visible=o.visible;
 for(const c of o.children){if(c.userData&&c.userData.arm||c.isSprite||c.isLight)continue;n.add(puWClone(c));}return n;}
function puWClone_fix(w,id){w.position.set(0,0,0);w.quaternion.identity();if(id==='bat'||id==='shovel')for(const c of w.children)c.quaternion.identity();return w;}
/* 把武器上的 local 点放到世界坐标 at；dir：枪是枪口朝向（up 给定），棍是握把指向棍头 */
function puWPose(w,at,local,dir,up){const d=dir.clone().normalize();let x,y,z;
 if(up){z=d.clone().negate();x=up.clone().cross(z).normalize();y=z.clone().cross(x);}else{y=d;x=new V3(1,0,0);if(Math.abs(y.x)>.9)x.set(0,0,1);z=x.clone().cross(y).normalize();x=y.clone().cross(z);}
 w.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));w.position.copy(at).sub(local.clone().multiplyScalar(w.scale.x).applyQuaternion(w.quaternion));w.updateMatrixWorld(true);}
/* 处决：背后出手 → 往后拖、挣扎 → 脱力 → 轻放到地上 → 起身 */
function puExec(e){const f=e.yaw,F=new V3(Math.sin(f),0,Math.cos(f)),R=new V3(-Math.cos(f),0,Math.sin(f));
 const actor=buildBot('grunt',{me:1,vrm:1,preview:1,body:0x2f4a7a,trim:0x2a3550});scene.add(actor.g);actor.label&&(actor.label.visible=false);if(actor.vrm&&actor.vrm.gun)actor.vrm.gun.visible=false;actor.flames&&actor.flames.forEach(x=>x.visible=false);
 const base=e.pos.clone();base.y=0;
 // 机位：挑两头都没被挡住的一侧
 const camAt=(s,th,r,h)=>base.clone().addScaledVector(F,Math.cos(th)*r).addScaledVector(R,Math.sin(th)*r*s).addScaledVector(PU_UP,h);
 let S_=0,near=1;const sides=[-1,1].sort((a,b)=>puBlockers(e,base,camAt(a,1.2,1.9,1.3)).length-puBlockers(e,base,camAt(b,1.2,1.9,1.3)).length);
 for(const n of [1,.72,.52]){for(const s of sides){const l=base.clone().setY(1.1);if(!segBlocked(l,camAt(s,.95,1.9*n,1.45))&&!segBlocked(l,camAt(s,1.45,1.8*n,1.2))){S_=s;near=n;break;}}if(S_)break;}
 if(!S_){S_=-1;near=.45;}
 const start=P.pos.clone().setY(0),aside=puV(base,-.42,-S_*.46,0,F,R),from=puV(base,-.45,0,0,F,R);moveCircle(from,.3,1.7,aside.x-from.x,aside.z-from.z,.4);aside.copy(from).setY(0);actor.g.position.copy(start);actor.g.rotation.y=f;actor.g.visible=false;
 const wid=WEAP[P.cur].id,type=wid==='pistol'?'gun':wid==='knife'?'knife':wid==='bat'||wid==='shovel'?'club':'stock';
 const T=PU_WT[type],wp=puWClone_fix(puWClone(WEAP[P.cur].model),wid);wp.scale.setScalar(VSET.size/1.6*1.1);wp.visible=false;scene.add(wp);
 const X=PUSH.exec={e,actor,F,R,f,S:S_,near,base,start,aside,yaw:f,ph:'holster',pt:0,c0:puPose_(camera.position,camera.quaternion,camera.fov),t:0,type,wid,wp,die:T.die,end:T.end,gap:T.gap,hit:false,dead:false,cue:false,look:base.clone().setY(1.2),cam:camAt(S_,.95,2.1*near,1.5),camAt};
 const out=e.m.vrm&&e.m.vrm.outline;if(out)out.visible=false;
 const rest=v=>v.B.hips.parent;
 const choke=type==='gun'||type==='knife';
 /* 受害者：站岗 → 被制住（手枪/刀）→ 挨那一下 */
 puHook(e.m,v=>{const t=X.t,B=v.B,k=VSET.size/1.6;
  const g=choke?puEase(t,.3,.55):0, cut=type==='knife'?puEase(t,.9,1.1):0, buck=type==='knife'?puEase(t,1.0,1.55):0;
  const amp=type==='gun'?puEase(t,.45,.6)*(1-puEase(t,1.25,1.45)):0,j=Math.sin(t*31)*amp,kick=a=>Math.max(0,Math.sin(t*12+a))*amp;
  if(X.h0===undefined){X.h0=B.hips.getWorldPosition(new V3()).y;}
  const hips=puV(base,-.05*g+.1*buck,j*.02,0,F,R);hips.y=X.h0-(.08*g+.4*buck)*k;
  B.hips.position.copy(rest(v).worldToLocal(hips.clone()));B.hips.rotation.set(.1*g-.2*buck,j*.08,0);
  B.spine.rotation.set(.16*g*(1-cut)-.3*buck,j*.1,0);B.spine.scale.set(1,1,1);B.chest.rotation.set(.1*g*(1-cut)-.14*buck,-j*.07,0);
  B.head.rotation.set((type==='knife'?.45:.14)*g*(1-cut)-.55*buck,j*.2,type==='gun'?-.14*g*X.S:0);B.hips.updateWorldMatrix(true,true);
  const q=new THREE.Quaternion();B.hips.parent.getWorldQuaternion(q);
  for(const [n,sg,a] of [['left',-1,0],['right',1,3.1]]){puReach(B,n+'UpperLeg',n+'LowerLeg',n+'Foot',puV(base,.12*g+.18*kick(a),sg*.11,.075+.07*kick(a),F,R),puV(new V3(),1,sg*.1,.4,F,R));puFoot(v,n,q);}
  const neck=B.head.getWorldPosition(new V3());X.neck=neck.clone();X.headC=B.head.localToWorld(new V3(0,.09,0));
  for(const [n,sg] of [['left',-1],['right',1]]){const sh=B[n+'UpperArm'].getWorldPosition(new V3()),hang=puV(sh,.04,sg*.1,-.5,F,R);
   const up=type==='knife'?puEase(t,.95,1.15):puEase(t,.35,.6);
   const grab=type==='knife'?puV(neck,.1,sg*.05,-.04,F,R):puV(neck,.14+.02*Math.sin(t*23+sg),sg*.085,-.07+.025*Math.sin(t*19+sg),F,R);
   puReach(B,n+'UpperArm',n+'LowerArm',n+'Hand',hang.lerp(grab,choke?up:0),puV(new V3(),.15,sg,-.6,F,R));}
  X.chest=B.chest.getWorldPosition(new V3());
  if(v.gun)v.gun.visible=t<(choke?.45:X.die-.05);});
 /* 出手的人 */
 puHook(actor,v=>{if(v.gun)v.gun.visible=false;const t=X.t,B=v.B,k=VSET.size/1.6,w=puEase(t,.2,.5),u=puEase(t,X.end-.55,X.end-.1);
  const F2=new V3(Math.sin(X.yaw),0,Math.cos(X.yaw)),R2=new V3(-Math.cos(X.yaw),0,Math.sin(X.yaw)),p=v.root.getWorldPosition(new V3()).setY(0);
  // 发力：swing 蓄力到打出（0→1），follow 打完的跟进
  const wind=type==='stock'?puEase(t,.34,.68):type==='club'?puEase(t,.3,.72):0,swing=type==='stock'?puEase(t,.72,X.die):type==='club'?puEase(t,.74,X.die):0,follow=swing*(1-u);
  const lean=type==='club'?.16*wind*(1-swing)-.34*follow:type==='stock'?.08*wind*(1-swing)-.26*follow:-.08*w*(1-u);
  const twist=type==='stock'?.4*wind*(1-swing)-.22*follow:0;
  const h0=X.h0===undefined?.85*k:X.h0,hips=p.clone();hips.y=h0-(.08*w*(1-u)+(type==='club'?.12:.05)*follow)*k;
  B.hips.position.copy(rest(v).worldToLocal(hips.clone()));B.hips.rotation.set(-.08*follow,twist*.4,0);
  B.spine.rotation.set(lean,twist*.4,0);B.spine.scale.set(1,1,1);B.chest.rotation.set(lean*.3,twist*.2,0);
  B.head.rotation.set(-lean*.6,-twist*.7,0);B.hips.updateWorldMatrix(true,true);
  const q=new THREE.Quaternion();B.hips.parent.getWorldQuaternion(q);
  // 弓步：左脚在前
  const step=choke?0:.16*swing*(1-u);
  puReach(B,'leftUpperLeg','leftLowerLeg','leftFoot',puV(p,.15+step,-.14,.075,F2,R2),puV(new V3(),1,-.1,.4,F2,R2));puFoot(v,'left',q);
  puReach(B,'rightUpperLeg','rightLowerLeg','rightFoot',puV(p,-.22,.15,.075,F2,R2),puV(new V3(),1,.1,.3,F2,R2));puFoot(v,'right',q);
  const neck=X.neck||puV(base,0,0,1.3,F,R),H=X.headC||puV(neck,0,0,.09,F,R),S=X.S;
  const idle=(sg)=>puV(B[(sg<0?'left':'right')+'UpperArm'].getWorldPosition(new V3()),.06,sg*.08,-.46,F2,R2);
  const arm=(sg,tg,pole)=>{const n=sg<0?'left':'right';puReach(B,n+'UpperArm',n+'LowerArm',n+'Hand',idle(sg).lerp(tg,w*(1-u)),pole);};
  const side=sg=>puV(new V3(),sg<0?.4:-.3,sg,-.7,F2,R2);
  if(type==='stock'){ // 枪托朝前：拉到肩后，猛地捅出去
   const butt=puV(neck,-.2,.16*S,-.22,F,R).lerp(puV(neck,-.42,.22*S,.08,F,R),wind).lerp(puV(H,.01,.04*S,-.05,F,R),swing);
   puWPose(wp,butt,new V3(0,-.012,.38),puV(new V3(),-1,.18*S,.5*(1-.6*swing),F,R),PU_UP);
   arm(1,puWAt(wp,.01,-.06,.1),side(1));arm(-1,puWAt(wp,-.005,-.1,-.07),side(-1));}
  else if(type==='club'){ // 双手抡过头顶劈下来
   const sh=wid==='shovel',hy=sh?.72:.66,g1=sh?.02:.06,g2=sh?.24:.17;
   const ang=lerp(lerp(1.0,2.3,wind),.45,swing),dir=puV(new V3(),Math.cos(ang),0,Math.sin(ang),F,R);
   const hitAt=puV(H,-.06,0,.06,F,R),g0=hitAt.clone().addScaledVector(puV(new V3(),Math.cos(.45),0,Math.sin(.45),F,R),-(hy-g1)*wp.scale.x);
   const grip=puV(neck,-.34,.14,-.3,F,R).lerp(puV(neck,-.52,.06,.12,F,R),wind).lerp(g0,swing);
   puWPose(wp,grip,new V3(0,g1,0),dir,null);
   arm(1,puWAt(wp,0,g1,0),puV(new V3(),-.2,1,-.2,F,R));arm(-1,puWAt(wp,0,g2,0),puV(new V3(),-.2,-1,-.2,F,R));}
  else if(type==='gun'){ // 一只手锁喉，另一只手把枪顶在太阳穴上
   const up=puEase(t,.6,1.1),bang=puEase(t,X.die,X.die+.06)*(1-puEase(t,X.die+.1,X.die+.35));
   const muz=puV(neck,-.14,.34*S,-.3,F,R).lerp(puV(H,0,.1*S+.09*S*bang,.01+.04*bang,F,R),up);
   puWPose(wp,muz,new V3(0,.03,-.128),puV(new V3(),0,-S,0,F,R),PU_UP);
   arm(S,puWAt(wp,0,-.06,.07),puV(new V3(),-.2,S,-.45,F,R));
   const rel=puEase(t,X.die+.05,X.die+.3);
   arm(-S,puV(neck,.085,.13*S,-.055,F,R).lerp(idle(-S),rel),side(-S));}
  else{ // 捂嘴掰头，横着一刀划过脖子
   const set=puEase(t,.45,.78),cutK=puEase(t,.86,1.02),away=puEase(t,1.1,1.45);
   const th=puV(neck,.1,0,-.085,F,R);
   const at=puV(neck,-.12,.32*S,-.35,F,R).lerp(puV(th,0,-.05*S,0,F,R),set).lerp(puV(th,-.04,.22*S,-.03,F,R),cutK).lerp(puV(neck,-.25,.34*S,-.4,F,R),away);
   puWPose(wp,at,new V3(0,-.008,-.13),puV(new V3(),.25,-S,0,F,R),PU_UP);
   arm(S,puWAt(wp,0,-.004,.03),puV(new V3(),-.3,S,-.35,F,R));
   const rel=puEase(t,1.0,1.3);
   arm(-S,puV(neck,.12,.02*S,.025,F,R).lerp(idle(-S),rel),side(-S));}
  // 握武器的手攥紧，空着的手半握
  const grip=w*(1-u);for(const [n,sg] of [['left',-1],['right',1]]){const hold=choke?(sg===S?1:.35):1;puCurl(B,n,sg,.3+.95*grip*hold);}
  wp.visible=t>.18&&t<X.end-.25;wp.updateMatrixWorld(true);});
 actor.puPose=e.m.puPose=true;e.m.puW=()=>puEase(X.t,0,.32);e.q.visible=e.ex.visible=false;IN.fire=IN.ads=false;P.reloading=false;SND.swap();}
function puBlend(a,b,k){camera.position.lerpVectors(a.p,b.p,k);camera.quaternion.copy(a.q).slerp(b.q,k);camera.fov=lerp(a.fov,b.fov,k);camera.updateProjectionMatrix();}
/* 找一个侧移机位：保证站在 spot 的整个人都在画面外 */
function puWay(X,spot,fov){const head=spot.clone().setY(1.5);let W=null;
 for(const d of [1,.75,.5,.35]){for(const f_ of [.35,0]){const c=puV(spot,f_,X.S*d,1.55,X.F,X.R);if(!segBlocked(head,c)){W=c;break;}}if(W)break;}
 if(!W)W=puV(spot,0,X.S*.35,1.8,X.F,X.R);
 const cam=new THREE.PerspectiveCamera(fov,camera.aspect,.05,80),fr=new THREE.Frustum(),sp=new THREE.Sphere(new V3(),.4),
  yaw=Math.atan2(-(X.base.x-W.x),-(X.base.z-W.z)),e=new THREE.Euler(0,0,0,'YXZ');
 cam.position.copy(W);
 for(let k=0;k<=36;k++)for(const sg of k?[-X.S,X.S]:[1]){e.set(-.06,yaw+sg*k*.0873,0);cam.quaternion.setFromEuler(e);cam.updateMatrixWorld(true);fr.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  if(![.2,.65,1.1,1.55].some(y=>fr.intersectsSphere((sp.center.set(spot.x,y,spot.z),sp))))return puPose_(W,cam.quaternion,fov);}
 return puPose_(W,cam.quaternion,fov);}
function puCine(X){const p=X.camAt(X.S,.95,2.1*X.near,1.5);return puPose_(p,puLookQ(p,X.base.clone().setY(1.2)),48);}
function puNext(X,ph){X.ph=ph;X.pt=0;}
function puExecTick(dt){const X=PUSH.exec,h=Math.min(dt,.05),a=X.actor,e=X.e;X.pt+=h;
 P.pos.set(X.ph==='back'||X.ph==='ret'?X.aside.x:X.start.x,0,X.ph==='back'||X.ph==='ret'?X.aside.z:X.start.z);P.vel.set(0,0,0);P.kb.set(0,0,0);IN.fire=IN.ads=false;
 const k=puEase(X.pt,0,PU_DUR[X.ph]||1),done=X.pt>=PU_DUR[X.ph];
 if(X.ph==='holster'){if(done){X.w=puWay(X,X.start,X.c0.fov);puNext(X,'out');}}
 else if(X.ph==='out'){puBlend(X.c0,X.w,k);if(done){a.g.visible=true;X.c1=puCine(X);puNext(X,'in');}}
 else if(X.ph==='in'){puBlend(X.w,X.c1,k);if(done){X.cam.copy(X.c1.p);X.look.copy(X.base).setY(1.2);puNext(X,'act');}}
 else if(X.ph==='act'){puAct(X,h);
  if(X.t>=X.end){scene.remove(X.wp);X.c2=puPose_(camera.position,camera.quaternion,camera.fov);X.w2=puWay(X,X.aside,X.c0.fov);puNext(X,'back');}}
 else if(X.ph==='back'){puBlend(X.c2,X.w2,k);if(done){scene.remove(a.g);for(const o of enemies)if(o!==e)o.m.g.visible=true;
   P.yaw=Math.atan2(-X.F.x,-X.F.z);P.pitch=-.12;const p=new V3(X.aside.x,P.eye,X.aside.z),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(P.pitch,P.yaw,0,'YXZ'));X.c3=puPose_(p,q,X.c0.fov);puNext(X,'ret');}}
 else if(X.ph==='ret'){puBlend(X.w2,X.c3,k);if(done){PUSH.exec=null;PUSH.draw=.4;SND.swap();}}}
function puAct(X,dt){const e=X.e,a=X.actor,t=X.t+=dt,F=X.F,R=X.R,k=puEase(t,0,.34),d=puEase(t,X.end-.6,X.end);
 const behind=puV(X.base,-X.gap,0,0,F,R),aside=X.aside;
 a.g.position.lerpVectors(X.start,behind,k).lerp(aside,d);
 const face=Math.atan2(X.base.x-F.x*.3-aside.x,X.base.z-F.z*.3-aside.z);let dy=Math.atan2(Math.sin(face-X.f),Math.cos(face-X.f));X.yaw=a.g.rotation.y=X.f+dy*d;
 const lg=k<1?Math.sin(t*17)*.4:0;a.legL.rotation.x=lg;a.legR.rotation.x=-lg;
 if(!X.dead){e.m.g.position.copy(e.pos);e.m.g.rotation.y=X.f;e.m.legL.rotation.x=e.m.legR.rotation.x=0;}
 // 出声
 if(!X.cue&&t>.45){X.cue=true;if(X.type==='gun'||X.type==='knife'){SND.tick(true);SND.land(3);}else SND.swap();}
 if(!X.hit&&t>(X.type==='knife'?.9:X.die)){X.hit=true;const h=X.headC||X.base.clone().setY(1.4);
  if(X.type==='gun'){SND.gun('pistol',null);flashLight(h,3,.08);}else if(X.type==='knife')SND.heavy(h);else if(X.wid==='bat'){SND.bat(h);SND.land(9);}else{SND.metal(h,true);SND.land(9);}}
 if(!X.dead&&t>=X.die){X.dead=true;e.m.puPose=false;if(e.m.vrm&&e.m.vrm.gun)e.m.vrm.gun.visible=true;
  let dir=new V3(F.x,0,F.z);e.m.hit={k:'shot',gun:'rifle',zone:'head',pow:X.type==='club'?5:4};
  if(X.type==='gun')dir.copy(R).multiplyScalar(-X.S);else if(X.type==='knife'){e.m.hit={k:'fire'};dir.multiplyScalar(.3);}
  vrmDie(e.m,dir);e.alive=false;scene.remove(e.m.g);Game.kills++;Game.score+=200;feed('处决  +200',true);e.pu.execed=true;PUSH.st.exec++;
  PUSH.noise={x:e.pos.x,z:e.pos.z,r:X.type==='gun'?(PUSH.quiet?3:30):X.type==='club'?7:X.type==='stock'?4.5:0};}
 // 镜头：从侧前方绕到侧面，人倒了跟着往下看
 const o=puEase(t,.2,X.end-.3),low=puEase(t,X.die,X.die+.7),want=X.camAt(X.S,lerp(.95,1.45,o),lerp(2.1,X.type==='club'||X.type==='stock'?2.15:1.8,puEase(t,0,.8))*X.near,lerp(1.5,1.25,low));
 const at=X.type==='knife'?.9:X.die,jolt=puEase(t,at,at+.05)*(1-puEase(t,at+.05,at+.35));want.y+=Math.sin(t*60)*.035*jolt;X.cam.copy(want);
 const v=e.m.vrm,aim=X.dead&&v?v.B.hips.getWorldPosition(new V3()):X.chest;
 if(aim)X.look.lerp(aim.clone().addScaledVector(PU_UP,X.dead?.15:.1),Math.min(1,dt*(X.dead?5:9))*puEase(t,0,.4));
 for(const o_ of puBlockers(e,X.base,X.cam))o_.m.g.visible=false;
 camera.position.copy(X.cam);camera.lookAt(X.look);camera.fov=48;camera.updateProjectionMatrix();}
/* 收枪 / 掏枪时第一人称手臂往下压多少（0~1） */
function puGunDown(){if(!PUSH)return 0;if(PUSH.exec)return puEase(PUSH.exec.pt,0,.3);return PUSH.draw>0?puEase(PUSH.draw,0,.4):0;}
function puCam(){const k=PUSH&&PUSH.peek;if(k){camera.position.copy(k.pos);camera.rotation.set(P.pitch,P.yaw,0,'YXZ');camera.fov=58;camera.updateProjectionMatrix();return true;}return !!(PUSH&&PUSH.exec&&PUSH.exec.ph!=='holster');}
function puSetMode(m){if(!PUSH||P.dead)return;m=PUSH.mode===m?'':m;if(m==='torch'&&PUSH.torchB<=0||m==='nvg'&&PUSH.nvgB<=0){feed('没电了，等它回一会儿电');return;}PUSH.mode=m;SND.swap();const R=PUSH.rooms[PUSH.active];if(m==='torch'&&puDarkR(R))puSearch(R,{x:P.pos.x,z:P.pos.z},true);}
function puUI(){if(PUUI)return PUUI;const st=document.createElement('style');st.textContent=`
#puNv{position:fixed;inset:0;pointer-events:none;z-index:1;display:none;background:radial-gradient(circle at 50% 50%,transparent 0,transparent 36vmax,rgba(0,0,0,.75) 40vmax,#000 46vmax),repeating-linear-gradient(0deg,rgba(0,0,0,.16) 0 1px,transparent 1px 3px)}
#puFl{position:fixed;inset:0;pointer-events:none;z-index:1;background:#d8ffd8;opacity:0}
#puPrompt{position:fixed;left:50%;bottom:30%;transform:translateX(-50%);z-index:6;pointer-events:auto;background:rgba(10,14,20,.8);border:1px solid #9fb6d8;color:#fff;border-radius:8px;padding:10px 18px;font-size:15px;white-space:nowrap;display:none;cursor:pointer}
#puBar{position:fixed;right:12px;top:42%;z-index:6;display:none;flex-direction:column;gap:8px}
#puBar button{min-width:92px;min-height:44px;background:rgba(10,14,20,.66);color:#dfe8f8;border:1px solid #566a8c;border-radius:8px;font-size:13px;padding:6px 8px}
@media (pointer:coarse){#puBar{left:max(12px,env(safe-area-inset-left,0px));right:auto;top:76px;flex-direction:row}#puBar button{min-width:76px}}
#puBar button.on{border-color:#7dff6a;color:#7dff6a}
body.puexec #xh,body.puexec #touch,body.puexec #banner,body.puexec .hud,body.puexec #mk,body.puexec #puBar,body.puexec #feed{visibility:hidden}
.puLb{position:fixed;left:0;right:0;height:0;background:#000;z-index:5;pointer-events:none;transition:height .25s}body.puexec .puLb{height:9vh}
#puAlt{position:fixed;left:50%;bottom:calc(30% - 52px);transform:translateX(-50%);z-index:6;display:none;gap:10px}
#puAlt button{min-width:96px;min-height:42px;background:rgba(10,14,20,.72);color:#dfe8f8;border:1px solid #566a8c;border-radius:8px;font-size:14px;white-space:nowrap}
#puPk{position:fixed;inset:0;z-index:4;pointer-events:none;display:none;background:linear-gradient(90deg,#000 0,#000 34%,rgba(0,0,0,.55) 37%,transparent 41%,transparent 59%,rgba(0,0,0,.55) 63%,#000 66%,#000 100%)}
@media (orientation:portrait){#puPk{background:linear-gradient(90deg,#000 0,#000 18%,transparent 30%,transparent 70%,#000 82%,#000 100%)}}
body.pupeek #xh,body.pupeek #puBar{visibility:hidden}`;document.head.appendChild(st);
 const mk=(tag,id,html)=>{const d=document.createElement(tag);d.id=id;d.innerHTML=html||'';document.body.appendChild(d);return d;};
 for(const y of ['top','bottom']){const d=document.createElement('div');d.className='puLb';d.style[y]='0';document.body.appendChild(d);}
 const nv=mk('div','puNv'),fl=mk('div','puFl'),pr=mk('div','puPrompt'),bar=mk('div','puBar','<button type="button" id="puT"></button><button type="button" id="puN"></button>'),alt=mk('div','puAlt','<button type="button"></button><button type="button"></button>'),pk=mk('div','puPk');
 const tap=(el,fn)=>{el.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();fn();},{passive:false});el.addEventListener('mousedown',e=>{e.preventDefault();e.stopPropagation();fn();});};
 tap(pr,()=>puUse());tap(alt.children[0],()=>puUse('peek'));tap(alt.children[1],()=>puUse('kick'));tap(bar.children[0],()=>puSetMode('torch'));tap(bar.children[1],()=>puSetMode('nvg'));
 return PUUI={alt,pk,nv,fl,pr,t:bar.children[0],n:bar.children[1],bar};}
function puContext(){const S=PUSH;if(S.exec||S.draw>0||P.dead)return null;
 if(S.peek)return {k:'unpeek',t:'收回视线'};
 if(S.drag)return {k:'drop',t:'放下尸体'};
 const v=puExecTarget();if(v)return {k:'exec',v,t:'处决'};
 const near=(p,r)=>Math.hypot(p.x-P.pos.x,p.z-P.pos.z)<r;
 for(const p of S.peds)if(!p.R.picked&&near(p,1.6))return {k:'ped',p,t:'拿取 '+PU_REW[p.k].n};
 for(const p of S.shop)if(near(p,1.3))return {k:'buy',p,t:'买'+p.it.n+'（'+p.it.c+' 分，现有 '+S.cr+'）'};
 for(const b of S.bodies)if(!puBodyGone(b)&&b.v&&b.v.P&&b.v.body.age>=2.4&&near(puBodyPos(b),1.1))return {k:'drag',b,t:'拖尸体'};
 for(const d of S.doors)if(!d.open&&!d.opening&&near(d,2.4)){const ok=S.rooms[d.a].cleared;return {k:'door',d,ok,t:ok?'开门（'+PU_TYPE[S.rooms[d.b].type].n+'）':'门锁着：先清掉这个房间'};}
 if(S.exit&&near(S.exit,1.8))return {k:'exit',t:'进入下一层'};
 const R=S.rooms[S.active];if(R.type==='power'&&!R.on&&near(R.sw,1.6))return {k:'sw',t:'合上电闸'};
 let best=null,bd=1.6;for(const b of S.bodies){if(puBodyGone(b)||!b.v||!b.v.P||b.v.body.age<2.4)continue;const p=puBodyPos(b),d=Math.hypot(p.x-P.pos.x,p.z-P.pos.z);if(d<bd){bd=d;best=b;}}
 if(best)return {k:'drag',b:best,t:'拖尸体'};
 return null;}
function puUse(alt){if(!PUSH||Game.state!=='play')return;const c=puContext();if(!c)return;const S=PUSH;
 if(alt){if(c.k==='door'&&c.ok){if(alt==='peek')puPeek(c.d);else puOpen(c.d,true);}return;}
 if(c.k==='unpeek')puPeekEnd();
 else if(c.k==='drop'){S.drag=null;SND.land(2);}
 else if(c.k==='drag'){S.drag=c.b;SND.land(2);feed('拖着尸体走，再按一次放下');}
 else if(c.k==='exec')puExec(c.v);
 else if(c.k==='ped'){c.p.R.picked=true;feed(PU_REW[c.p.k].n+'：'+PU_REW[c.p.k].go(),true);SND.fanfare();for(const p of S.peds)if(p.R===c.p.R){S.g.remove(p.gem);S.g.remove(p.t);}S.peds=S.peds.filter(p=>p.R!==c.p.R);}
 else if(c.k==='buy')puBuy(c.p);
 else if(c.k==='sw')puSwitchOn(S.rooms[S.active]);
 else if(c.k==='door'){if(!c.ok){SND.dry();return;}puOpen(c.d,false);}
 else if(c.k==='exit'){S.floor++;P.hp=Math.min(100,P.hp+35);puResupply(false);S.active=0;puFloor();}}
/* ---- 起疑和搜索 ---- */
function puSearch(R,pt,sweep,list){const all=sweep||R.type==='stealth';let n=0,fresh=0;
 for(const e of list&&!all?list:enemies){if(!e.alive||e.pu.R!==R||e.pu.state==='combat')continue;const s=e.pu;n++;
  const jx=()=>pt.x+rand(-.8,.8),jz=()=>pt.z+rand(-.8,.8),far=()=>({x:R.x+rand(-5,5),z:R.z+rand(-5,5)});
  if(s.state!=='search'){fresh++;s.state='search';s.delay=rand(.5,2.8);s.lit=false;s.home={x:e.pos.x,z:e.pos.z};s.wps=[{x:jx(),z:jz()}];if(all)s.wps.push(far(),far());s.back=false;}
  else{s.wps.unshift({x:jx(),z:jz()});if(s.wps.length>4)s.wps.length=4;s.back=false;}
  s.wt=0;s.sw=0;}
 if(fresh){R.searching=true;feed(puDarkR(R)?'守卫起疑了，陆续打开手电找人':'守卫起疑了，过来查看',true);SND.tick(false);}
 return n;}
/* 响声：半径内的守卫听见；潜伏房里一个听见全屋一起扫 */
function puHear(pos,r){const S=PUSH,R=S.rooms[S.active];const l=enemies.filter(e=>e.alive&&e.pu.R===R&&e.pu.state!=='combat'&&Math.hypot(e.pos.x-pos.x,e.pos.z-pos.z)<r);
 if(l.length)puSearch(R,{x:pos.x,z:pos.z},false,l);
 if(enemies.some(e=>e.alive&&e.pu.R===R&&e.pu.state==='combat'&&Math.hypot(e.pos.x-pos.x,e.pos.z-pos.z)<r*1.5))puNote(R,pos);}
function puSearchAI(e,dt){const s=e.pu;
 if(s.delay>0){s.delay-=dt;const w=s.wps[0];if(s.delay<=0){s.lit=true;SND.tick(true);}return {spd:0,fy:w?Math.atan2(w.x-e.pos.x,w.z-e.pos.z):s.base};}
 let w=s.wps[0];
 if(!w){if(!s.back){s.back=true;s.wt=0;}w=s.home;}
 const dx=w.x-e.pos.x,dz=w.z-e.pos.z,d=Math.hypot(dx,dz);s.wt+=dt;
 if(d>.8&&s.wt<5){const v=s.heavy?1.1:1.6;moveCircle(e.pos,.3,1.7,dx/d*v*dt,dz/d*v*dt,.4);s.hd=Math.atan2(dx,dz);return {spd:v,fy:s.hd};}
 if(s.back){s.state='post';s.lit=false;s.see=0;s.back=false;return {spd:0,fy:s.base};}
 s.sw+=dt;const fy=(s.hd===undefined?e.yaw:s.hd)+Math.sin(s.sw*2.4)*1.4;
 if(s.sw>2){s.wps.shift();s.sw=0;s.wt=0;}
 return {spd:0,fy};}
function puAddBody(e){const S=PUSH,s=e.pu;S.bodies.push({R:s.R,v:e.m.vrm,x:e.pos.x,z:e.pos.z,found:s.state==='combat'});S.cr+=s.heavy?200:s.execed?150:100;}
/* 站岗和搜索中的守卫看不看得见某具尸体 */
function puSeeBody(e,dt){const S=PUSH,s=e.pu,dark=puDarkR(s.R),vr=s.lit?9:dark?2.2:8;let hit=null;
 for(const b of S.bodies){if(b.found||b.R!==s.R||puBodyGone(b))continue;const p=puBodyPos(b),dx=p.x-e.pos.x,dz=p.z-e.pos.z,d=Math.hypot(dx,dz);
  if(d>vr||Math.abs(puWrap(Math.atan2(dx,dz)-e.yaw))>1.05||segBlocked(e.eye(),new V3(p.x,p.y+.3,p.z)))continue;hit=b;break;}
 s.bsee=clamp((s.bsee||0)+(hit?(s.state==='search'?1.6:.55)*dt:-.4*dt),0,1);
 if(hit&&s.bsee>=1){for(const b of S.bodies)if(b.R===s.R)b.found=true;feed('尸体被发现了',true);puAlert(s.R,puBodyPos(hit));}
 return s.bsee;}
/* 拖尸体：整具布娃娃平移过来，头朝外 */
function puDragTick(dt){const S=PUSH,b=S.drag;if(!b)return;if(puBodyGone(b)||P.dead||S.exec){S.drag=null;return;}
 const Q_=b.v.P,h=Q_.hips.p,ax=h.x-P.pos.x,az=h.z-P.pos.z,d=Math.hypot(ax,az)||.01;
 const step=Math.min(Math.max(0,d-1.25),3*dt),mx=-ax/d*step,mz=-az/d*step,nx=h.x+mx,nz=h.z+mz;
 if(!boxes.some(q=>q.y0<.5&&q.y1>.2&&nx>q.x0-.2&&nx<q.x1+.2&&nz>q.z0-.2&&nz<q.z1+.2)){
  const hd=Q_.head.p,rot=puWrap(Math.atan2(ax,az)-Math.atan2(hd.x-h.x,hd.z-h.z))*Math.min(1,dt*3),c=Math.cos(rot),sn=Math.sin(rot),hx=h.x,hz=h.z;
  let low=9;for(const n in Q_)low=Math.min(low,Q_[n].p.y);const my=(.07-low)*Math.min(1,dt*6);
  for(const n in Q_){const p=Q_[n].p,rx=p.x-hx,rz=p.z-hz;p.set(hx+rx*c+rz*sn+mx,p.y+my,hz-rx*sn+rz*c+mz);Q_[n].o.copy(p);}
  b.v.pose();}
 const d2=Math.hypot(h.x-P.pos.x,h.z-P.pos.z);if(d2>1.9){const k=(d2-1.9)/d2;P.pos.x+=(h.x-P.pos.x)*k;P.pos.z+=(h.z-P.pos.z)*k;}
 if(IN.fire){S.drag=null;feed('放下了尸体');}}
function puCone(){const g=new THREE.ConeGeometry(1.5,6,18,1,true);g.translate(0,-3,0);g.rotateX(-Math.PI/2);
 /* 光柱：越远越淡、边缘发虚 */
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,
  vertexShader:'varying float vA;varying vec3 vN,vV;void main(){vA=uv.y;vN=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.0);vV=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying float vA;varying vec3 vN,vV;void main(){float e=abs(dot(normalize(vN),normalize(vV)));float a=.22*pow(clamp(vA,0.,1.),1.6)*pow(e,2.2)*smoothstep(.15,1.1,length(vV));gl_FragColor=vec4(1.0,.94,.78,a);}'}));
 m.raycast=()=>{};PUSH.g.add(m);return m;}
function puRayLen(o,dx,dy,dz,max){let t=max;for(const b of boxes){const r=rayAABB(o.x,o.y,o.z,dx,dy,dz,b);if(r&&r.t<t)t=r.t;}return t;}
function puCones(){const S=PUSH,on=[];
 for(const e of enemies){const s=e.pu,want=e.alive&&s.lit&&!(S.exec&&S.exec.e===e);
  if(!want){if(e.cone)e.cone.visible=false;continue;}
  if(!e.cone)e.cone=puCone();const o=e.eye();o.y-=.25;const c=Math.cos(.13),dx=Math.sin(e.yaw)*c,dy=-Math.sin(.13),dz=Math.cos(e.yaw)*c,L=Math.max(.6,puRayLen(o,dx,dy,dz,7));
  e.cone.visible=true;e.cone.position.copy(o).add(new V3(dx*.35,dy*.35,dz*.35));e.cone.rotation.set(.13,e.yaw,0,'YXZ');e.cone.scale.set(L/6,L/6,L/6);
  on.push({o,dx,dy,dz,d:o.distanceTo(camera.position)});}
 for(const c of S.cones)if(!c.e.alive)c.m.visible=false;
 S.cones=enemies.filter(e=>e.cone).map(e=>({e,m:e.cone}));
 on.sort((a,b)=>a.d-b.d);
 puSpots.forEach((l,i)=>{const q=on[i];l.intensity=q?1.7:0;if(q){l.position.copy(q.o);l.target.position.set(q.o.x+q.dx*6,q.o.y+q.dy*6,q.o.z+q.dz*6);}});}
/* ---- 灯管和木箱 ---- */
function puBreakLamp(b){const S=PUSH,L=b.lamp,R=L.R;if(L.out)return;L.out=true;L.mesh.material.color.setHex(0x14161a);
 for(const arr of [boxes,PUSHMAP.boxes]){const i=arr.indexOf(b);if(i>=0)arr.splice(i,1);}
 const p=new V3(L.mesh.position.x,PU_H-.15,L.mesh.position.z);spark(p,16,null,lin(0xdfeaff));SND.clink(p);S.st.lamps++;
 if(!puDarkR(R)&&R.lamps.length&&R.lamps.every(m=>m.userData.L.out)){R.black=true;for(const e of enemies)if(e.pu.R===R){const o=e.m.vrm&&e.m.vrm.outline;if(o)o.visible=false;}puSearch(R,{x:P.pos.x,z:P.pos.z},true);}
 else puHear(p,6);}
function puBreakCrate(b){const S=PUSH;if(b.broken)return;b.broken=true;
 for(const arr of [boxes,PUSHMAP.boxes]){const i=arr.indexOf(b);if(i>=0)arr.splice(i,1);}
 for(const m of b.crate.meshes){S.g.remove(m);m.geometry.dispose();}
 for(const h of holes){const p=h.position;if(h.visible&&p.x>b.x0-.05&&p.x<b.x1+.05&&p.z>b.z0-.05&&p.z<b.z1+.05&&p.y<b.y1+.05)h.visible=false;}
 const mid=new V3((b.x0+b.x1)/2,b.y1/2,(b.z0+b.z1)/2),w=b.x1-b.x0;
 for(let i=0;i<12;i++){const m=puBox(w*rand(.35,.75),.05,.14,PUM.crate,mid.x+rand(-.4,.4),rand(.15,b.y1),mid.z+rand(-.4,.4),S.g);m.castShadow=false;m.rotation.set(rand(0,6),rand(0,6),rand(0,6));
  S.frags.push({m,v:new V3(rand(-2.4,2.4),rand(.5,3.2),rand(-2.4,2.4)),w:new V3(rand(-9,9),rand(-9,9),rand(-9,9)),t:0});}
 for(let i=0;i<5;i++)puff(mid.clone().add(new V3(rand(-.4,.4),rand(-.3,.4),rand(-.4,.4))),rand(.8,1.4),rand(.8,1.3),new V3(rand(-.6,.6),rand(.1,.7),rand(-.6,.6)),lin(0x8a7258));
 SND.land(7);SND.ricochet(mid,'box');S.st.crates++;rebuildNav();updateFlow(P.pos);puHear(mid,8);}
function puHurtCrate(b,d){if(b.broken)return;b.crate.hp-=d;if(b.crate.hp<=0)puBreakCrate(b);}
/* 子弹打到世界：灯管在这里处理 */
function puShot(p){const b=boxes.find(b=>b.lamp&&puInBox(p,b,.03));if(!b)return false;puBreakLamp(b);return true;}
/* 玩家子弹：木箱能打穿（伤害减半左右），顺便掉耐久 */
function puScan(o,d,dmg){let h=hitscan(o,d,150),mul=1;const off=[];
 for(let n=0;n<2&&h.type==='world';n++){const b=boxes.find(b=>b.crate&&puInBox(h.p,b,.03));if(!b)break;
  hole(h.p,h.n);spark(h.p,4,h.n,lin(0xd8b080));puff(h.p.clone().addScaledVector(h.n,.05),.4,.6,h.n.clone().multiplyScalar(.5),lin(0x8a7258));
  puHurtCrate(b,dmg*mul);const i=boxes.indexOf(b);if(i>=0){boxes.splice(i,1);off.push(b);}mul*=.55;h=hitscan(o,d,150);}
 for(const b of off)if(!b.broken)boxes.push(b);
 h.mul=mul;return h;}
function puBlast(p){for(const b of boxes.slice()){if(!b.crate&&!b.lamp)continue;const d=Math.hypot((b.x0+b.x1)/2-p.x,(b.z0+b.z1)/2-p.z);if(b.crate&&d<3)puHurtCrate(b,200);else if(b.lamp&&d<4.5)puBreakLamp(b);}}
function puFragTick(dt){const F=PUSH.frags;for(const f of F){if(f.t>2.5)continue;f.t+=dt;f.v.y-=9.8*dt;f.m.position.addScaledVector(f.v,dt);f.m.rotation.x+=f.w.x*dt;f.m.rotation.y+=f.w.y*dt;f.m.rotation.z+=f.w.z*dt;
  if(f.m.position.y<.04){f.m.position.y=.04;f.v.y*=-.25;f.v.x*=.6;f.v.z*=.6;f.w.multiplyScalar(.5);if(Math.abs(f.v.y)<.4){f.v.set(0,0,0);f.w.set(0,0,0);f.m.rotation.x=f.m.rotation.z=0;f.t=9;}}}}
/* ---- 停电房的电闸 ---- */
function puAddSwitch(R,x,z,face){const S=PUSH,g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=face;S.g.add(g);
 puBox(.62,.82,.14,PUM.trim,0,1.35,0,g);const lm=new THREE.MeshBasicMaterial({color:0xff3020,fog:false});puBox(.09,.09,.05,lm,.17,1.62,.09,g);
 const lever=puBox(.09,.34,.09,PUM.pipe,-.08,1.34,.11,g);lever.rotation.x=.7;R.sw={x,z,lm,lever};}
function puSwitchOn(R){R.on=true;R.sw.lm.color.setHex(0x3aff7a);R.sw.lever.rotation.x=-.7;for(const m of R.lamps)if(!m.userData.L.out)m.material.color.setHex(PU_TYPE.power.lamp);
 for(const e of enemies)if(e.pu.R===R){const o=e.m.vrm&&e.m.vrm.outline;if(o)o.visible=true;}SND.land(6);SND.klaxon();feed('电闸合上了',true);puSearch(R,{x:R.sw.x,z:R.sw.z},true);}
/* ---- 开门、偷看、踹门 ---- */
function puOpen(d,kick){const S=PUSH,R=S.rooms[d.b];d.opening=true;d.fast=kick;S.active=d.b;S.cur=d.b;puSpawn(R);const T=PU_TYPE[R.type];banner(T.tip,T.n);
 if(R.type==='reward'||R.type==='supply')R.cleared=true;
 if(kick){SND.land(10);SND.metal(new V3(d.x,1.2,d.z),true);P.shake=Math.max(P.shake,.7);for(const e of enemies)if(e.alive&&e.pu.R===R){e.pu.stun=1.5;e.pu.state='combat';e.pu.aim=rand(.4,.8);if(puDarkR(R))e.pu.lit=true;}feed('踹门！里面的人愣住了',true);}
 else SND.land(4);}
function puPeek(d){const S=PUSH,R=S.rooms[d.b];puSpawn(R);S.drag=null;const dx=Math.sign(R.x-d.x),dz=Math.sign(R.z-d.z);
 S.peek={d,t:0,hurt:P.hurtT,yaw:Math.atan2(-dx,-dz),pos:new V3(d.x+dx*.45,1.35,d.z+dz*.45),fov:camera.fov};P.yaw=S.peek.yaw;P.pitch=0;SND.swap();
 const n=enemies.filter(e=>e.alive&&e.pu.R===R).length,T=PU_TYPE[R.type];
 banner(!n?'里面没有人':puDarkR(R)?'太黑了，听脚步大约 '+n+' 个人':'门缝里数到 '+n+' 个人',T.n);}
function puPeekEnd(){const S=PUSH;if(!S.peek)return;camera.fov=S.peek.fov;camera.updateProjectionMatrix();S.peek=null;S.draw=.25;}
function puPeekTick(dt){const S=PUSH,k=S.peek;if(!k)return;k.t+=dt;if(k.t>7||P.dead||P.hurtT!==k.hurt){puPeekEnd();return;}
 P.yaw=k.yaw+clamp(puWrap(P.yaw-k.yaw),-.8,.8);P.pitch=clamp(P.pitch,-.45,.25);P.vel.set(0,0,0);P.kb.set(0,0,0);IN.fire=IN.ads=false;}
function puBuy(p){const S=PUSH,it=p.it;if(S.cr<it.c){SND.dry();feed('击杀分不够（现有 '+S.cr+'）');return;}S.cr-=it.c;it.go();SND.fanfare();feed('买到'+it.n+'，剩 '+S.cr+' 分',true);updateHUD(true);}
/* ---- 结算 ---- */
function puSummary(){const S=PUSH;let el=$('puSum');if(!el){el=document.createElement('div');el.id='puSum';el.style.cssText='margin:10px 0 14px;font-size:14px;line-height:1.9;text-align:center';const b=document.querySelector('#dead .rbtn');b.parentNode.insertBefore(el,b);}
 const score=(S.floor-1)*100+S.active;let best={s:-1};try{best=JSON.parse(localStorage.getItem('hgs-push-best'))||best;}catch(e){}
 const now={s:score,f:S.floor,r:S.active},rec=score>best.s;if(rec)try{localStorage.setItem('hgs-push-best',JSON.stringify(now));}catch(e){}
 const b=rec?now:best;
 el.innerHTML='清掉房间 '+S.st.rooms+'　处决 '+S.st.exec+'　打灭灯管 '+S.st.lamps+'　打碎木箱 '+S.st.crates+'<br>最高纪录：第 '+b.f+' 层第 '+b.r+' 间'+(rec?'（刚刚刷新）':'');el.hidden=false;}
/* ---- 每帧 ---- */
function puSneakTick(dt){const S=PUSH,R=S.rooms[S.active];
 puPeekTick(dt);puDragTick(dt);puFragTick(dt);
 if(S.noise&&!S.exec){puHear(S.noise,S.noise.r);S.noise=null;}
 // 脚步声：蹲着走没有声音
 S.stepT-=dt;const v=Math.hypot(P.vel.x,P.vel.z);if(S.stepT<=0&&P.ground&&!P.crouch&&v>3&&!S.peek){S.stepT=.5;puHear(P.pos,P.sprinting||P.slide?7.5:3.2);}
 puCones();
 if(R.searching&&!enemies.some(e=>e.alive&&e.pu.R===R&&e.pu.state==='search')){R.searching=false;if(!enemies.some(e=>e.alive&&e.pu.R===R&&e.pu.state==='combat')&&enemies.some(e=>e.alive&&e.pu.R===R))feed('没发现什么，守卫解除警戒');}}
/* ---------------- 主循环 ---------------- */
function pushStart(){PUSH={floor:1,g:null,active:0,cur:0,mode:'',batMax:100,torchB:100,nvgB:60,flashAt:-9,dmg:1,quiet:false,fastReload:false,ammoWas:0,exec:null,cr:0,stepT:0,st:{exec:0,lamps:0,crates:0,rooms:0},vm:[vmHemi.intensity,vmSun.intensity]};
 VSET.live=true;vrmLatch();PUSH.nvgB=PUSH.torchB=PUSH.batMax;puUI();setWorld('push',false);ground.visible=false;puFloor();document.body.classList.add('push');$('mm')&&($('mm').style.display='none');}
function pushEnd(){if(!PUSH)return;const S=PUSH;if(S.exec){scene.remove(S.exec.actor.g);scene.remove(S.exec.wp);}puClearLevel();PUSHG.remove(S.g);
 vmHemi.intensity=S.vm[0];vmSun.intensity=S.vm[1];VRM_GLOW.value=.22;renderer.domElement.style.filter='';PUUI.nv.style.display=PUUI.pr.style.display=PUUI.bar.style.display=PUUI.alt.style.display=PUUI.pk.style.display='none';PUUI.fl.style.opacity=0;puSpots.forEach(l=>l.intensity=0);
 ground.visible=true;puTorch.intensity=0;PUSH=null;document.body.classList.remove('push','puexec','pupeek');$('mm')&&($('mm').style.display='');}
function pushTick(dt){const S=PUSH,U=puUI();if(S.exec)puExecTick(dt);else if(S.draw>0)S.draw-=dt;
 ground.visible=false;
 const ammo=WS[P.cur].ammo,fired=Game.t===P.lastFire||Game.t-P.lastFire<.02;
 // 开枪：黑屋里暴露位置；潜伏房惊动全屋
 if(fired&&!WEAP[P.cur].melee){S.flashAt=Game.t;const R=S.rooms[S.active];if(!S.quiet)puAlert(R);else puHear(P.pos,5);}
 if(P.reloading&&S.fastReload)P.reloadT+=dt;
 // 手电、夜视
 if(S.mode==='torch'){S.torchB-=dt*.8;if(S.torchB<=0){S.torchB=0;S.mode='';}}else S.torchB=Math.min(S.batMax,S.torchB+dt*.7);
 if(S.mode==='nvg'){S.nvgB-=dt*1.7;if(S.nvgB<=0){S.nvgB=0;S.mode='';feed('夜视仪没电了',true);}}else S.nvgB=Math.min(S.batMax,S.nvgB+dt*1.1);
 const torch=S.mode==='torch',nvg=S.mode==='nvg';
 camera.getWorldDirection(_pw);puTorch.position.copy(camera.position);puTorch.position.x+=Math.cos(P.yaw)*.22;puTorch.position.z-=Math.sin(P.yaw)*.22;puTorch.position.y-=.18;puTorch.target.position.copy(camera.position).addScaledVector(_pw,8);puTorch.intensity=torch?2.2:0;
 if(torch&&puDark())for(const e of enemies){if(!e.alive||e.pu.stun>0||e.pu.blind>Game.t)continue;const v=e.eye().sub(camera.position),d=v.length();if(d<6&&v.normalize().dot(_pw)>.95&&!segBlocked(e.eye(),camera.position)){e.pu.stun=1.3;e.pu.blind=Game.t+5;feed('强光晃到他了');}}
 // 灯光跟着当前房间走
 const R=S.peek?S.rooms[S.peek.d.b]:S.rooms[S.active],T=PU_TYPE[R.type]||PU_TYPE.normal,dark=puDarkR(R),k=Math.min(1,dt*3),out=R.lamps.filter(m=>m.userData.L.out).length;
 const hi=nvg?Math.max(1.3,T.hemi):dark?.012:T.hemi*.55*(1-.18*out);
 const li=dark?0:R.type==='stealth'?.3:R.type==='fire'?.5:.62;puLamps.forEach((l,n)=>{l.position.set(R.x+(n&1?3.6:-3.6),PU_H-.45,R.z+(n&2?3.6:-3.6));l.color.copy(lin(R.type==='fire'?0xff9a80:R.type==='stealth'?0x9ab4ff:R.type==='reward'?0xffd898:0xfff1dc));const m=R.lamps[((n&1)?2:0)+((n&2)?1:0)];l.intensity=m&&m.userData.L.out?0:li;});hemi.intensity=S.hi=S.hi===undefined?hi:lerp(S.hi,hi,nvg||S.nvgWas?1:k);S.nvgWas=nvg;
 hemi.color.copy(lin(nvg?0xffffff:T.col));hemi.groundColor.copy(lin(nvg?0x888888:0x4a4640));sun.intensity=0;
 VRM_GLOW.value=dark?(nvg?.22:.004):.18;vmHemi.intensity=dark&&!nvg?(torch?.28:.035):.75;vmSun.intensity=dark&&!nvg?(torch?.35:.03):1.0;
 puMats().ceil.emissive.setHex(dark?0:0x101216);
 scene.fog.color.setRGB(0,0,0);scene.fog.density=dark&&!nvg?.05:.012;
 renderer.domElement.style.filter=nvg?'grayscale(1) sepia(1) hue-rotate(58deg) saturate(3.4) brightness(1.15) contrast(1.1)':'';U.nv.style.display=nvg?'block':'none';
 if(nvg&&Game.t-S.flashAt<.12)U.fl.style.opacity=.55;else U.fl.style.opacity=Math.max(0,(+U.fl.style.opacity||0)-dt*3);
 if(typeof EGG!=='undefined'&&EGG.g){const c=dark&&!nvg?.006:1;if(S.eggK!==c||S.eggG!==EGG.g){S.eggK=c;S.eggG=EGG.g;EGG.g.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>{if(m.color){if(!m.userData.c0)m.userData.c0=m.color.clone();m.color.copy(m.userData.c0).multiplyScalar(c);}});});}}
 puAI(dt);puSneakTick(dt);
 // 房间清空 → 解锁下一扇门
 if(!S.peek&&!R.cleared&&R.spawned&&!enemies.some(e=>e.alive&&e.pu.R===R)){R.cleared=true;Game.score+=300;S.st.rooms++;SND.fanfare();
  if(R.i===S.rooms.length-1){S.exit={x:R.x,z:R.z};const pad=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.06,24),new THREE.MeshBasicMaterial({color:0x3affa0}));pad.position.set(R.x,.04,R.z);S.g.add(pad);const t=puTextSprite('下一层','#3affa0');t.position.set(R.x,1.5,R.z);S.g.add(t);banner('走到绿色圆台按 E 上下一层','本层清空');}
  else banner('去开下一扇门','房间清空');}
 for(const d of S.doors){d.lamp.color.setHex(S.rooms[d.a].cleared?0x3aff7a:0xff2a22);
  if(d.opening&&!d.open){d.k=Math.min(1,d.k+dt*(d.fast?6:1.5));d.g.position.y=d.k*2.75;if(d.k>.7){d.open=true;const i=boxes.indexOf(d.box);if(i>=0)boxes.splice(i,1);const j=PUSHMAP.boxes.indexOf(d.box);if(j>=0)PUSHMAP.boxes.splice(j,1);rebuildNav();updateFlow(P.pos);}}
  else if(d.open&&d.k<1){d.k=Math.min(1,d.k+dt*1.5);d.g.position.y=d.k*2.75;}}
 for(const p of S.peds)p.gem.rotation.y+=dt*2;for(const p of S.shop)p.gem.rotation.y+=dt*1.5;
 const c=puContext();U.alt.style.display=c&&c.k==='door'&&c.ok?'flex':'none';U.alt.children[0].textContent=isTouch?'偷看':'Z 偷看';U.alt.children[1].textContent=isTouch?'踹门':'H 踹门';U.pk.style.display=S.peek?'block':'none';document.body.classList.toggle('pupeek',!!S.peek);
 if(c){U.pr.style.display='block';const txt=(isTouch?'':'E　')+c.t;if(U.pr.textContent!==txt)U.pr.textContent=txt;}else U.pr.style.display='none';
 U.bar.style.display='flex';U.t.textContent=(isTouch?'手电 ':'L 手电 ')+Math.round(S.torchB/S.batMax*100);U.n.textContent=(isTouch?'夜视 ':'N 夜视 ')+Math.round(S.nvgB/S.batMax*100);U.t.classList.toggle('on',torch);U.n.classList.toggle('on',nvg);
 document.body.classList.toggle('puexec',!!S.exec);}
function pushHUD(){if(!PUSH)return;const S=PUSH,R=S.rooms[S.active],n=enemies.filter(e=>e.alive).length;setT('waveN','第 '+S.floor+' 层 · '+S.active+'/'+(S.rooms.length-1));
 setT('waveLeft',(PU_TYPE[R.type]?PU_TYPE[R.type].n:'入口')+(n?' · 敌人 '+n+(enemies.some(e=>e.pu.R===R&&e.pu.state==='combat')?'':enemies.some(e=>e.pu.R===R&&e.pu.state==='search')?' · 搜索中':R.type==='stealth'?' · 未被发现':''):'')+' · 击杀分 '+S.cr);}
function zmApplyDiff(){const d=ZD();zmxReset();ZM.PREP=d.prep;ZM.N=zmN;ZM.MOM=zmMomN();ZM.ZHP=Math.round(900*d.hp);ZM.MHP=Math.round(1800*d.hp);}
function zmDiffUI(){const host=$('zmInfo');if(!host||$('zmDiffBox'))return;const box=document.createElement('div');box.id='zmDiffBox';box.style.cssText='margin:8px 0';
 const row=document.createElement('div');row.style.cssText='display:flex;gap:6px;flex-wrap:wrap';const tip=document.createElement('p');tip.className='sub';tip.style.margin='6px 0 0';
 const paint=()=>{row.querySelectorAll('button').forEach(b=>{const on=b.dataset.zd===zmDiff;b.style.background=on?'#7dff6a':'transparent';b.style.color=on?'#0c1608':'inherit';});tip.textContent=ZD().tip+' · 母体 '+zmMomN()+' 只';
  nrow.querySelectorAll('button').forEach(b=>{const on=+b.dataset.zn===zmN;b.style.background=on?'#7dff6a':'transparent';b.style.color=on?'#0c1608':'inherit';});nlab.textContent='总人数（含你自己）'+(zmN>=16?' · 人多，手机上可能会卡':'');};
 for(const k in ZD_T){const b=document.createElement('button');b.type='button';b.dataset.zd=k;b.textContent=ZD_T[k].n;b.style.cssText='flex:1;min-width:64px;padding:8px 6px;border:1px solid rgba(125,255,106,.55);border-radius:4px;cursor:pointer;font:inherit';
  b.addEventListener('click',()=>{zmDiff=k;try{localStorage.setItem('hgs-zmdiff',k);}catch(e){}paint();});row.appendChild(b);}
 const nlab=document.createElement('p');nlab.className='sub';nlab.style.margin='8px 0 4px';const nrow=document.createElement('div');nrow.style.cssText=row.style.cssText;
 for(const n of ZM_NS){const b=document.createElement('button');b.type='button';b.dataset.zn=n;b.textContent=n+' 人';b.style.cssText='flex:1;min-width:64px;padding:8px 6px;border:1px solid rgba(125,255,106,.55);border-radius:4px;cursor:pointer;font:inherit';
  b.addEventListener('click',()=>{zmN=n;try{localStorage.setItem('hgs-zmn',String(n));}catch(e){}paint();});nrow.appendChild(b);}
 box.append(row,tip,nlab,nrow);host.insertBefore(box,host.firstChild);paint();}
function zmFake(s,dir){if(Game.mode!=='demo'||D.rule!=='zm'||!s.zm||s.faked||s.net||Math.random()>=ZD().fake)return false;
 s.faked=1;s.hp=s.maxhp*ZD().fhp;s.vel.set(0,0,0);if(s.kb)s.kb.set(0,0,0);s.sl=null;const m=s.m,f=s.fk={t:0,lie:rand(2.4,3.6),stage:'lie',yaw:s.yaw,acc:0};
 const v=m.vrm;
 if(v&&!v.dead&&m.g.parent){m.g.position.copy(s.pos);m.g.rotation.set(0,s.yaw,0);m.g.updateMatrixWorld(true);const root=v.root;
  f.v=v;f.save={par:root.parent,p:root.position.clone(),q:root.quaternion.clone(),sc:root.scale.clone(),b:Object.values(v.B).map(b=>[b,b.position.clone(),b.quaternion.clone(),b.scale.clone()])};
  v.dead=true;v.fall=null;v.zmFk=1;scene.attach(root);root.updateMatrixWorld(true);vrmRag(v,dir,{k:'shot'});v.fall=null;f.P=v.P;
  root.traverse(o=>{if(o.isMesh)o.frustumCulled=false;});
  f.gone=()=>{const i=VRM_BODIES.indexOf(v.body);if(i>=0)VRM_BODIES.splice(i,1);scene.remove(root);const j=VRM_DEAD.indexOf(f.gone);if(j>=0)VRM_DEAD.splice(j,1);};VRM_DEAD.push(f.gone);
  // 记下站着时各关节相对脚下的位置
  const c=Math.cos(-s.yaw),sn=Math.sin(-s.yaw);f.stand={};for(const n in f.P){const o=f.P[n].o,x=o.x-s.pos.x,z=o.z-s.pos.z,y=o.y-s.pos.y;f.stand[n]=new V3(x*c+z*sn,y,-x*sn+z*c);}}
 else{f.parts=[m.torso,m.head,m.armL,m.armR,m.legL,m.legR].filter(Boolean).map((o,i)=>({o,p:o.position.clone(),r:[o.rotation.x,o.rotation.y,o.rotation.z],
   to:[rand(-.9,.9),0,rand(-.9,.9)],rr:[rand(-3,3),rand(-3,3),rand(-3,3)],d:i*.09}));}
 SND.heavy(s.eye());return true;}
function zmFkPoint(s,f,key,n){if(key==='start')return f.start[n];const k=VSET.size/1.75,c=Math.cos(f.yaw),sn=Math.sin(f.yaw);let x,y,z;
 if(key==='stand'){const q=f.stand[n];x=q.x;y=q.y;z=q.z;}else{const q=ZFR[key][n];x=-q[0]*k;y=q[1]*k;z=q[2]*k;}
 return new V3(s.pos.x+x*c+z*sn,s.pos.y+y,s.pos.z-x*sn+z*c);}
function zmFkDone(s){const f=s.fk,m=s.m;
 if(f.v){const v=f.v,root=v.root,i=VRM_BODIES.indexOf(v.body);if(i>=0)VRM_BODIES.splice(i,1);const j=VRM_DEAD.indexOf(f.gone);if(j>=0)VRM_DEAD.splice(j,1);
  (f.save.par||m.g).add(root);root.position.copy(f.save.p);root.quaternion.copy(f.save.q);root.scale.copy(f.save.sc);for(const [b,p,q,sc_] of f.save.b){b.position.copy(p);b.quaternion.copy(q);b.scale.copy(sc_);}v.dead=false;v.fall=null;v.zmFk=0;}
 if(f.parts)for(const q of f.parts){q.o.position.copy(q.p);q.o.rotation.set(...q.r);}
 s.fk=null;m.weird=0;s.yaw=f.yaw;m.g.position.copy(s.pos);m.g.rotation.set(0,s.yaw,0);s.rushT=Game.t+1.9;m.rushT=performance.now()+1900;s.losT=0;s.hunt=null;}
function zmFakeTick(s,dt){const f=s.fk,m=s.m;f.t+=dt;m.g.position.copy(s.pos);m.g.rotation.set(0,f.yaw,0);
 if(f.v){f.v.fall=null;if(f.v.u&&f.v.u.uEmis)f.v.u.uEmis.value.setRGB(0,0,0);
  if(f.stage==='lie'){f.acc+=Math.min(.1,dt);while(f.acc>=1/60){f.acc-=1/60;f.v.sim();}f.v.pose();
   if(f.t>f.lie){f.stage='rise';f.t=0;const h=f.P.hips.p;s.pos.x=clamp(h.x,1-MAPR,MAPR-1);s.pos.z=clamp(h.z,1-MAPR,MAPR-1);s.pos.y=groundAt(s.pos.x,s.pos.z,.3,h.y+.2,.6);
    const tg=s.tgt&&s.tgt.alive?s.tgt.pos:P.pos;f.yaw=Math.atan2(tg.x-s.pos.x,tg.z-s.pos.z);f.start={};for(const n in f.P)f.start[n]=f.P[n].p.clone();const c=s.eye();c.y=s.pos.y+.5;SND.infect(c);SND.growl(c);}}
  else{let i=1;while(i<ZFK.length-1&&f.t>ZFK[i][0])i++;const [t0,a]=ZFK[i-1],[t1,b]=ZFK[i],u=clamp((f.t-t0)/(t1-t0),0,1);
   // 一顿一顿地算：每个关节快慢不一，偶尔算错抽一下
   let nn=0;for(const n in f.P){const lag=(nn++*7%5)*.07,w=clamp((u-lag)/(1-lag),0,1),st=Math.floor(w*5)/5,e=st+Math.min(1,(w*5-Math.floor(w*5))*2.5)/5;
    const pa=zmFkPoint(s,f,a,n),pb=zmFkPoint(s,f,b,n),q=f.P[n].p;q.lerpVectors(pa,pb,Math.min(1,e));if(b!=='stand'&&Math.random()<.035){q.x+=rand(-.22,.22);q.y+=rand(-.05,.25);q.z+=rand(-.22,.22);if(n==='head')SND.tick&&0;}f.P[n].o.copy(q);}
   f.v.pose();if(f.t>=ZFK[ZFK.length-1][0]){zmFkDone(s);return;}}}
 else{ // 小方块：摔散架，再一块块硬拼回去
  if(f.stage==='lie'&&f.t>f.lie){f.stage='rise';f.t=0;const c=s.eye();SND.infect(c);SND.growl(c);}
  const H=8*m.u*m.S;for(const q of f.parts){let k;if(f.stage==='lie')k=Math.min(1,Math.max(0,(f.t-q.d)/.35));else{const w=clamp((f.t-q.d*3)/1.9,0,1),st=Math.floor(w*6)/6;k=1-(st+Math.min(1,(w*6-Math.floor(w*6))*2)/6);if(w>0&&w<1&&Math.random()<.2)k+=rand(-.25,.25);}
    const gy=.12*H;q.o.position.set(q.p.x+q.to[0]*k,q.p.y+(gy-q.p.y)*k*k+Math.sin(Math.PI*clamp(k,0,1))*(f.stage==='rise'?.7:.1),q.p.z+q.to[2]*k);q.o.rotation.set(q.r[0]+q.rr[0]*k,q.r[1]+q.rr[1]*k,q.r[2]+q.rr[2]*k);}
  if(f.stage==='rise'&&f.t>2.4){zmFkDone(s);return;}}
 if(s.flash>0){s.flash-=dt;const v=Math.max(s.flash,0)*10;m.mats.forEach(mt=>mt.emissive.setRGB(v,v*.9,v*.8));}}
/* 装死时挨了致命一下：布娃娃原地变成真尸体 */
function zmFkCorpse(m){const v=m.vrm;v.zmFk=0;let acc=0,last=performance.now(),t=0;v.fall=()=>{const now=performance.now(),d=Math.min(.1,(now-last)/1000);last=now;t+=d;acc+=d;let n=0;while(acc>=1/60){acc-=1/60;if(t<2.5){v.sim();n++;}}if(n)v.pose();};
 for(const q in v.P)v.P[q].o.copy(v.P[q].p);if(v.body){v.body.age=0;}const root=v.root,gone=()=>{const i=VRM_BODIES.indexOf(v.body);if(i>=0)VRM_BODIES.splice(i,1);scene.remove(root);const j=VRM_DEAD.indexOf(gone);if(j>=0)VRM_DEAD.splice(j,1);};VRM_DEAD.push(gone);setTimeout(gone,15000);}
/* 换装（阵营翻转）时打断装死 */
function zmFkAbort(s){if(!s.fk)return;const f=s.fk;if(f.v)f.gone();s.fk=null;}
/* 躺着的时候受击框跟着布娃娃走，补枪要朝地上打 */
function zmLieBoxes(s){const f=s.fk,out=[],box=(p,r,h,head)=>out.push({head:!!head,x0:p.x-r,x1:p.x+r,z0:p.z-r,z1:p.z+r,y0:p.y-h,y1:p.y+h});
 if(f.P){for(const n of ['hips','chest','rightLowerLeg','leftLowerLeg'])box(f.P[n].p,.26,.22);box(f.P.head.p,.2,.2,true);}else box({x:s.pos.x,y:s.pos.y+.3,z:s.pos.z},.7,.3);return out;}
function zmMats(){if(ZMU.chit)return ZMU;const M=c=>new THREE.MeshLambertMaterial({color:lin(c)});ZMU.chit=M(0x3b2d34);ZMU.bone=M(0xc4b594);ZMU.flesh=M(0x4d5642);return ZMU;}
function zmMesh(p,geo,mat){const o=new THREE.Mesh(geo,mat);o.raycast=()=>{};p.add(o);return o;}
/* 一节一节的肢体：dirs 是每节在父骨骼坐标里的绝对方向 */
function zmChain(parent,pos,segs,mat,tip){let host=parent,acc=new THREE.Quaternion(),at=new THREE.Vector3(...pos);const joints=[];
 segs.forEach(([d,len,r0,r1],i)=>{const j=new THREE.Group();j.position.copy(at);const want=new THREE.Quaternion().setFromUnitVectors(zmY,new THREE.Vector3(...d).normalize());
  j.quaternion.copy(acc.clone().invert().multiply(want));host.add(j);acc.copy(want);j.userData.q=j.quaternion.clone();joints.push(j);
  const last=i===segs.length-1,geo=last&&tip?new THREE.ConeGeometry(r0,len,6):new THREE.CylinderGeometry(r1,r0,len,6);geo.translate(0,len/2,0);zmMesh(j,geo,last&&tip?ZMU.bone:mat);
  if(!last)zmMesh(j,new THREE.SphereGeometry(r1*1.25,6,5),mat).position.y=len;
  host=j;at=new THREE.Vector3(0,len,0);});return joints;}
function zmSpike(p,pos,dir,len,r,mat){const g=new THREE.ConeGeometry(r,len,5);g.translate(0,len/2,0);const o=zmMesh(p,g,mat||ZMU.bone);o.position.set(...pos);o.quaternion.setFromUnitVectors(zmY,new THREE.Vector3(...dir).normalize());return o;}
function zmClawSet(B,side,len,r){const sx=side==='right'?1:-1,out=[];for(const f of ['Index','Middle','Ring','Little']){const b=B[side+f+'Distal'];if(b)out.push(zmSpike(b,[sx*.012,0,0],[sx,-.45,0],len,r));}return out;}
