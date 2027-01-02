'use strict';
function bkReviveTick(dt){const K=D.bk;K.revU=null;if(P.dead||P.down||P.veh||P.zip||!IN.plant)return;const u=bkNearDown();if(!u)return;
 u.down.byP=Game.t;u.down.rev+=dt*(P.cls==='medic'?2:1);K.revU=u;if(u.down.rev>=3)bkBotUp(u);}
function bkGlowTick(){for(const s of allies){if(!s.alive)continue;const on=!!(s.down||(s.rv&&s.rv.until>Game.t&&((s.rv.u===PU&&P.down)||(s.rv.u!==PU&&s.rv.u.down))));
  if(on&&!s.gl){s.gl=[];for(const p of s.m.parts){if(!p.isMesh||p.geometry!==boxGeo||!p.parent)continue;const h=new THREE.Mesh(boxGeo,REVX.glx);h.position.copy(p.position);h.rotation.copy(p.rotation);h.scale.copy(p.scale).multiplyScalar(1.18);h.renderOrder=998;p.parent.add(h);s.gl.push(h);}}
  if(on&&s.m.vrm&&!s.gl){const q=s.m.vrm.mesh,h=new THREE.SkinnedMesh(q.geometry,REVX.glxS||(REVX.glxS=Object.assign(REVX.glx.clone(),{skinning:true})));h.bind(q.skeleton,q.bindMatrix);h.renderOrder=998;h.frustumCulled=false;q.parent.add(h);s.gl=[h];}
  if(s.gl&&s.glOn!==on){s.glOn=on;for(const h of s.gl)h.visible=on;}
  if(s.m.vrm)s.m.vrm.crouch=s.kneel>Game.t&&!s.down;else s.m.g.scale.y=(s.kneel>Game.t&&!s.down)?.8:1;}}
function bkRevFx(){const K=D.bk;const dn=allies.filter(a=>a.alive&&a.down);
 while(REVX.rings.length<6){const r=new THREE.Mesh(new THREE.RingGeometry(.9,1.15,40),REVX.ring);r.rotation.x=-Math.PI/2;r.renderOrder=998;r.visible=false;scene.add(r);REVX.rings.push(r);
  const t=document.createElement('div');t.className='revTag';t.hidden=true;t.innerHTML='<b></b><i><u></u></i>';$('revTags').appendChild(t);REVX.tags.push(t);}
 for(let i=0;i<6;i++){const a=dn[i],r=REVX.rings[i],t=REVX.tags[i];
  if(!a){r.visible=false;t.hidden=true;continue;}
  r.visible=true;r.position.set(a.pos.x,a.pos.y+.1,a.pos.z);r.scale.setScalar(1+.14*Math.sin(Game.t*6+i)+a.down.rev*.1);
  _rv.set(a.pos.x,a.pos.y+1.5,a.pos.z).project(camera);
  if(_rv.z>1||Math.abs(_rv.x)>1.1||Math.abs(_rv.y)>1.1){t.hidden=true;continue;}
  t.hidden=false;t.style.left=((_rv.x+1)/2*100)+'%';t.style.top=((1-_rv.y)/2*100)+'%';t.firstChild.textContent=a.name+' 求救';t.lastChild.firstChild.style.width=Math.min(100,a.down.rev/3*100)+'%';}
 // 屏幕中间的进度条
 const bar=$('revBar');let tx='',pc=-1;
 if(P.down){const d=P.down;pc=d.rev/3*100;tx=d.rev>0?'队友正在救你':(d.helper&&d.helper.alive?d.helper.name+' 正在赶来救你':'等待救援…');}
 else if(K.revU){pc=K.revU.down.rev/3*100;tx='救援 '+K.revU.name;}
 bar.hidden=pc<0;if(pc>=0){if($('revTx').textContent!==tx)$('revTx').textContent=tx;$('revU').style.width=pc+'%';}}
function bkTpOff(){P.tp=false;if(TP.bot&&TP.bot.g.parent)scene.remove(TP.bot.g);if(!P.dead&&!P.down&&!P.zip)vmRoot.visible=true;}
function bkTpToggle(){if(P.dead||D.cine)return;P.tp=!P.tp;if(!P.tp)bkTpOff();else vmRoot.visible=false;feed(P.tp?'第三人称':'第一人称',true);}
function bkTpCam(dt){const S=SKINS[skinI],key=skinI+P.cls;
 if(!TP.bot||TP.key!==key||TP.rule!==Game.mode+D.rule+VSET.live+VRM_VER){TP.rule=Game.mode+D.rule+VSET.live+VRM_VER;if(TP.bot)scene.remove(TP.bot.g);TP.bot=buildMe(S.k||'grunt',Object.assign({cls:P.cls},S.o));TP.key=key;}
 const b=TP.bot;if(!b.g.parent)scene.add(b.g);vmRoot.visible=false;
 const sp=Math.hypot(P.vel.x,P.vel.z);b.g.position.set(P.pos.x,P.pos.y,P.pos.z);b.g.rotation.order='YXZ';TP.sp=P.slide?(TP.sp||0)+.4:0;b.g.rotation.y=P.yaw+Math.PI+TP.sp;b.g.rotation.x=P.down?-1.4:0;b.g.scale.y=P.slide?.6:P.crouch&&!P.down?.82:1;b.legL.visible=b.legR.visible=b.armL.visible=b.armR.visible=!P.slide;
 if(b.vrm){b.vrm.slide=!!P.slide;b.vrm.crouch=!!P.crouch&&!P.slide&&!P.down;TP.sp=0;b.g.rotation.y=(P.slide?Math.atan2(P.slide.dx,P.slide.dz):P.yaw+Math.PI);b.g.scale.y=1;}
 if(b.vrm){b.vrm.slide=!!P.slide&&!P.down;b.vrm.crouch=!!P.crouch&&!P.slide&&!P.down;b.g.scale.y=1;b.legL.visible=b.legR.visible=b.armL.visible=b.armR.visible=true;if(P.slide)b.g.rotation.y=Math.atan2(P.vel.x,P.vel.z);}
 if(P.planting)b.workT=performance.now();
 const sw=Math.sin(Game.t*9)*Math.min(.9,sp*.12);b.legL.rotation.x=sw;b.legR.rotation.x=-sw;
 const cp=Math.cos(P.pitch),f=_tpD.set(-Math.sin(P.yaw)*cp,Math.sin(P.pitch),-Math.cos(P.yaw)*cp);
 const base=_tpB.set(P.pos.x+Math.cos(P.yaw)*.55,P.pos.y+P.eye+.1,P.pos.z-Math.sin(P.yaw)*.55);
 let dist=3.4;for(;dist>.7;dist-=.45){_tpC.copy(base).addScaledVector(f,-dist);if(!segBlocked(base,_tpC)&&_tpC.y>hfAt(_tpC.x,_tpC.z)+.3)break;}
 _tpC.copy(base).addScaledVector(f,-Math.max(.7,dist));
 camera.position.copy(_tpC);camera.rotation.set(P.pitch,P.yaw,0);if(Math.abs(camera.fov-72)>.01){camera.fov=72;camera.updateProjectionMatrix();}sky.position.copy(camera.position);return true;}
/* ---------- 倒地 · 滑索 · AI 出生点 ---------- */
function bkDown(){if(P.veh||P.down||D.over||D.cine)return false;if(!allies.some(a=>a.alive))return false;
 if(P.zip)P.zip=null;P.down={hp:70,t:22,rev:0};P.hp=1;IN.fire=false;IN.ads=false;vmRoot.visible=false;document.body.classList.add('down');SND.hurt();
 feed('你倒下了 · 等队友来救（按 G 放弃）',true);
 bkCallHelp(PU);if(NET.bn&&NET.role==='guest')netSend({t:'dn',v:1});return true;}
function bkUp(){spark(pEye.clone(),12,null,lin(0x35ff80));if(NET.bn&&NET.role==='guest')netSend({t:'dn',v:0});P.down=null;P.hp=45;P.protT=Game.t+2;vmRoot.visible=true;P.eye=EYE*.5;document.body.classList.remove('down');allies.forEach(a=>{a.rv=null;});feed('队友把你拉了起来',true);}
function bkGiveUp(){if(!P.down)return;P.down=null;document.body.classList.remove('down');P.hp=0;die();}
function bkDownTick(dt){const d=P.down;if(!d||P.dead)return;IN.fire=false;d.t-=dt;if(Game.t>(d.call||0)){d.call=Game.t+4;if(!(d.helper&&d.helper.alive&&!d.helper.down&&d.helper.rv))bkCallHelp(PU);}
let near=0;for(const a of allies)if(a.alive&&hDist(a.pos,P.pos)<3.4)near++;
 d.rev=near?d.rev+dt:Math.max(0,d.rev-dt*.6);if(d.rev>=3){bkUp();return;}if(d.t<=0||!allies.some(a=>a.alive))bkGiveUp();}
function bkZipNear(){if(P.dead||P.veh||P.zip||P.down||!MAPS[curMap].zips)return null;for(const z of MAPS[curMap].zips){if(!z.ok)continue;if(Math.hypot(P.pos.x-z.tx,P.pos.z-z.tz)<3.4&&Math.abs(P.pos.y+1.2-z.ty)<5)return z;}return null;}
function bkZipGo(z){P.zip={z,u:0,sp:3};P.vel.set(0,0,0);P.ground=false;vmRoot.visible=false;feed('抓住滑索 · 空格或 E 松手',true);}
function bkZipEnd(drop){const Z=P.zip;P.zip=null;vmRoot.visible=true;P.eye=EYE;if(!drop){P.pos.y=hfAt(P.pos.x,P.pos.z)+.05;P.ground=true;}P.vel.set(0,0,0);}
function bkZipPlayer(dt){const Z=P.zip,z=Z.z;if(!z.ok){feed('滑索断了！',false);bkZipEnd(true);return;}
 if(IN.jump){IN.jump=false;bkZipEnd(true);return;}
 Z.sp=Math.min(17,Z.sp+9*dt);Z.u+=Z.sp*dt/Math.max(1,z.len);IN.fire=false;
 if(Z.u>=1){P.pos.set(z.bx,hfAt(z.bx,z.bz)+.05,z.bz);bkZipEnd(false);return;}
 P.pos.set(lerp(z.tx,z.bx,Z.u),lerp(z.ty,z.by,Z.u)-2.1,lerp(z.tz,z.bz,Z.u));P.vel.set(0,0,0);P.ground=false;}
function bkPickSpawn(team,i){const K=D.bk,L=spawnsOf(team),foe=teamUnits(team==='atk'?'def':'atk'),fr=teamUnits(team),act=bkAct();
 let tgt=null;if(team==='atk')tgt=act.find(f=>f.real!=='atk')||act[0];else tgt=act.slice().sort((a,b)=>(b.an||0)-(a.an||0))[0];if(!tgt)return L[i%L.length];
 const cand=L.map(p=>[p[0],p[1],0]);
 for(const u of fr){if(u===PU&&P.dead)continue;if(!u.pos||u.alive===false||u.inVeh)continue;for(let k=0;k<2;k++){const a=Math.random()*6.28;cand.push([u.pos.x+Math.cos(a)*3,u.pos.z+Math.sin(a)*3,6]);}}
 const own=team==='atk'?(f=>f.real==='atk'):(f=>f.real==='def');
 if(team==='atk')for(const f of act)if(own(f))for(let k=0;k<4;k++){const a=Math.random()*6.28;cand.push([f.x+Math.cos(a)*9,f.z+Math.sin(a)*9,10]);}
 let best=null,bs=-1e9;
 for(const c of cand){if(c[1]>K.zmax-3||c[1]<K.zmin+3||Math.abs(c[0])>MAPR-4)continue;const [ci,cj]=cellOf({x:c[0],z:c[1]});if(blocked[ci*GN+cj])continue;if(tgt.f&&tgt.f[ci*GN+cj]>1e8)continue;
  let sc=c[2]-hDist({x:c[0],z:c[1]},tgt)*.6+Math.random()*5;const pa=new V3(c[0],hfAt(c[0],c[1])+1.6,c[1]);
  for(const o of foe){const dd=Math.hypot(o.pos.x-c[0],o.pos.z-c[1]);if(dd<22)sc-=70;else if(dd<40&&!segBlocked(pa,new V3(o.pos.x,o.pos.y+1.6,o.pos.z)))sc-=30;}
  if(sc>bs){bs=sc;best=c;}}
 return best?[best[0],best[1]]:L[i%L.length];}
/* ---------- 越界警告 ---------- */
function bkBounds(dt){const K=D.bk,el=$('bkWarn');if(P.dead||D.cine){if(!el.hidden)el.hidden=true;K.warn=0;return;}
 const z=P.veh&&P.veh.type!=='uav'?P.veh.z:P.pos.z;
 if(z>K.zmax||z<K.zmin){K.warn+=dt;el.hidden=false;const s=Math.max(0,Math.ceil(15-K.warn));setT('bkWn',String(s));if(K.warn>=15)bkBan();}
 else if(K.warn>0){K.warn=Math.max(0,K.warn-dt*4);if(K.warn<=0)el.hidden=true;}}
function bkBan(){const K=D.bk;K.warn=0;$('bkWarn').hidden=true;$('bkBan').hidden=false;K.banT=Game.t+5;SND.klaxon();
 if(P.veh&&P.veh.type!=='uav')vehExit(true);if(K.uav)bkUavEnd();P.protT=0;P.hp=0;demoPlayerDie();}
/* ---------- 死亡、部署 ---------- */
function bkPlayerDie(){const K=D.bk;P.down=null;P.zip=null;document.body.classList.remove('down');if(K.uav)bkUavEnd();if(P.veh)vehExit(true);vmRoot.visible=false;
 K.dead={x:P.pos.x,y:P.pos.y,z:P.pos.z,cy:P.pos.y+2,t:Game.t};D.pRes=Game.t+5;K.depOpen=false;K.sel={k:'home'};feed('你倒下了 · 即将进入部署',true);
 if(!D.over&&D.side==='atk'&&!(NET.bn&&NET.role==='guest')){K.tk--;bkCheck();}}
function bkDepOk(kind,o){const my=D.side,K=D.bk;
 if(kind==='flag'&&(o.z>K.zmax||o.z<K.zmin))return false;
 if(kind==='flag')return o.real===my||(my==='def'&&o.real===0&&o.en===0&&bkAct().includes(o))||(my==='def'&&o.real==='def'&&!o.lock&&bkAct().includes(o));
 if(kind==='veh')return o.alive&&o.friend&&!o.drv;
 if(kind==='mate')return o.alive&&!enemies.some(e=>e.alive&&hDist(e.pos,o.pos)<9);
 return true;}
function bkDepSnap(){try{const W=1024,rt=new THREE.WebGLRenderTarget(W,W);rt.texture.encoding=THREE.sRGBEncoding;const cam=new THREE.OrthographicCamera(-HF_H,HF_H,HF_H,-HF_H,1,500);cam.position.set(0,200,0);cam.up.set(0,0,-1);cam.lookAt(0,0,0);
 const fog=scene.fog;scene.fog=null;const vis=vmRoot.visible;vmRoot.visible=false;renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam);renderer.setRenderTarget(null);scene.fog=fog;vmRoot.visible=vis;
 const buf=new Uint8Array(W*W*4);renderer.readRenderTargetPixels(rt,0,0,W,W,buf);rt.dispose();
 const [c,x]=mkC(W,W),im=x.createImageData(W,W);for(let j=0;j<W;j++){const sr=(W-1-j)*W*4,dr=j*W*4;for(let i=0;i<W*4;i++)im.data[dr+i]=buf[sr+i];}x.putImageData(im,0,0);DPBASE=c;}catch(e){DPBASE=null;}}
function bkZones(){const K=D.bk,S=BK.SEC,L=[];S.forEach(sc=>{const fs=FLAGS.filter(f=>f.sec===sc);if(!fs.length)return;const zc=fs.reduce((a,f)=>a+f.z,0)/fs.length;let na=0,nd=0,lk=0;fs.forEach(f=>{if(f.real==='atk')na++;else if(f.real==='def')nd++;if(f.lock)lk++;});
  L.push({sc,zc,fs,col:na===fs.length?[216,55,42]:nd===fs.length?[47,127,214]:na+nd>0?[240,170,40]:[170,178,186],on:bkAct().includes(fs[0])});});
 L.sort((a,b)=>a.zc-b.zc);const lim=HF_H;L.forEach((z,i)=>{z.z0=i?(L[i-1].zc+z.zc)/2:-lim;z.z1=i<L.length-1?(z.zc+L[i+1].zc)/2:lim;});return L;}
function bkRelief(){const M0=MAPS[curMap];if(M0.relief)return M0.relief();if(RELIEF)return RELIEF;const [c,x]=mkC(HF_W,HF_W),im=x.createImageData(HF_W,HF_W);
 for(let j=0;j<HF_W;j++)for(let i=0;i<HF_W;i++){const k=j*HF_W+i,h=HFD[k],hx=HFD[j*HF_W+Math.min(HF_W-1,i+1)]-HFD[j*HF_W+Math.max(0,i-1)],sh=clamp(.78+hx*.25,.5,1.1),
   r=(120+h*9)*sh,g=(135+h*8)*sh,b=(150+h*6)*sh;im.data[k*4]=clamp(r,0,255);im.data[k*4+1]=clamp(g,0,255);im.data[k*4+2]=clamp(b,0,255);im.data[k*4+3]=255;}
 x.putImageData(im,0,0);RELIEF=c;return c;}
function bkDepDraw(){const K=D.bk,cv=$('dpMap'),x=cv.getContext('2d'),Q=cv.width/520,W=520;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);x.setTransform(Q,0,0,Q,0,0);
 x.imageSmoothingEnabled=true;if(DPBASE){x.filter='brightness(1.12) saturate(1.1)';x.drawImage(DPBASE,0,0,W,W);x.filter='none';}else{x.drawImage(bkRelief(),0,0,W,W);}
 const Z=bkZones(),zr=[];
 for(const z of Z){const a=dpMap(-HF_H,z.z0),b=dpMap(HF_H,z.z1),c='rgb('+z.col.join(',')+')',h=b[1]-a[1];
  x.fillStyle='rgba('+z.col.join(',')+','+(z.on?.46:.32)+')';x.fillRect(a[0],a[1],W,h);
  x.strokeStyle='rgba('+z.col.join(',')+','+(z.on?.95:.55)+')';x.lineWidth=z.on?4:2;x.setLineDash(z.on?[]:[10,8]);x.strokeRect(a[0]+2,a[1]+2,W-4,h-4);x.setLineDash([]);
  const fs=Math.min(h*.78,230);x.font='900 '+fs+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=Math.max(3,fs/30);x.strokeStyle='rgba(0,0,0,.45)';x.fillStyle='rgba('+z.col.join(',')+','+(z.on?.8:.55)+')';
  x.strokeText(z.sc,W/2,a[1]+h/2+fs*.04);x.fillText(z.sc,W/2,a[1]+h/2+fs*.04);}
 x.fillStyle='rgba(0,0,0,.55)';{const a=dpMap(0,K.zmax),b=dpMap(0,K.zmin);const ya=Math.min(a[1],b[1]),yb=Math.max(a[1],b[1]);x.fillRect(0,0,W,ya);x.fillRect(0,yb,W,W-yb);}
 const dot=(p,col,r,txt)=>{x.beginPath();x.arc(p[0],p[1],r,0,7);x.fillStyle=col;x.fill();x.lineWidth=2;x.strokeStyle='#000';x.stroke();if(txt){x.fillStyle='#fff';x.font='bold 11px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,p[0],p[1]+1);}};
 const hc=BK.COL[D.side],hp=dpMap(bkHqX(D.side),bkHqZ(D.side));x.fillStyle='#'+hc.toString(16).padStart(6,'0');x.fillRect(hp[0]-17,hp[1]-9,34,18);x.strokeStyle='#000';x.lineWidth=2;x.strokeRect(hp[0]-17,hp[1]-9,34,18);x.fillStyle='#fff';x.font='bold 12px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('基地',hp[0],hp[1]+1);
 const op=dpMap(bkHqX(D.side==='atk'?'def':'atk'),bkHqZ(D.side==='atk'?'def':'atk'));x.fillStyle='#'+BK.COL[D.side==='atk'?'def':'atk'].toString(16).padStart(6,'0');x.fillRect(op[0]-14,op[1]-8,28,16);x.strokeRect(op[0]-14,op[1]-8,28,16);
 for(const f of FLAGS){if(!(f.lock||bkAct().includes(f)))continue;const p=dpMap(f.x,f.z),ok=bkDepOk('flag',f);dot(p,f.real==='atk'?'#d8372a':f.real==='def'?'#2f7fd6':'#999',11,f.name);if(!ok){x.strokeStyle='rgba(0,0,0,.7)';x.beginPath();x.moveTo(p[0]-9,p[1]-9);x.lineTo(p[0]+9,p[1]+9);x.stroke();}}
 for(const v of VEH)if(v.alive&&v.friend){const p=dpMap(v.x,v.z);x.fillStyle=v.drv?'#666':'#ffd24a';x.fillRect(p[0]-8,p[1]-8,16,16);x.strokeStyle='#000';x.lineWidth=2;x.strokeRect(p[0]-8,p[1]-8,16,16);x.fillStyle='#000';x.font='bold 11px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(v.type==='tank'?'坦':'机',p[0],p[1]+1);}
 for(const a of allies)if(a.alive){const p=dpMap(a.pos.x,a.pos.z);dot(p,bkDepOk('mate',a)?'#7dff8a':'#777',5);}
 if(K.dead){const p=dpMap(K.dead.x,K.dead.z);x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.moveTo(p[0]-7,p[1]-7);x.lineTo(p[0]+7,p[1]+7);x.moveTo(p[0]+7,p[1]-7);x.lineTo(p[0]-7,p[1]+7);x.stroke();}
 const s=K.sel;let lab='回基地';if(s){let p=null;if(s.k==='home')p=hp;else if(s.k==='flag'){p=dpMap(s.o.x,s.o.z);lab=s.o.name+' 点';}else if(s.k==='veh'){p=dpMap(s.o.x,s.o.z);lab=s.o.type==='tank'?'坦克':'直升机';}else if(s.k==='mate'&&s.o.alive){p=dpMap(s.o.pos.x,s.o.pos.z);lab='队友 '+s.o.name;}
  if(p){x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.arc(p[0],p[1],18+Math.sin(Game.t*6)*2,0,7);x.stroke();}}
 const se=$('dpSel');if(se&&se.textContent!=='出生位置：'+lab)se.textContent='出生位置：'+lab;}
function bkDepList(){const K=D.bk;let h='';const on=(k,o)=>K.sel&&K.sel.k===k&&K.sel.o===o?' on':'';
 h+=`<button type="button" class="dpb${on('home')}" data-k="home">${ico('home')}回基地</button>`;
 bkAct().concat(FLAGS.filter(f=>f.lock&&!bkAct().includes(f))).forEach(f=>{const ok=bkDepOk('flag',f);h+=`<button type="button" class="dpb${on('flag',f)}" data-k="flag" data-i="${FLAGS.indexOf(f)}" ${ok?'':'disabled'}>${ico('flag')}${f.name} 点 ${ok?'':'（不可用）'}</button>`;});
 VEH.forEach((v,i)=>{if(!v.friend)return;const ok=bkDepOk('veh',v);h+=`<button type="button" class="dpb${on('veh',v)}" data-k="veh" data-i="${i}" ${ok?'':'disabled'}>${v.type==='tank'?ico('tank')+'坦克':ico('heli')+'直升机'} ${ok?'':v.alive?'（有人）':'（重建中）'}</button>`;});
 allies.forEach((a,i)=>{const ok=bkDepOk('mate',a);h+=`<button type="button" class="dpb${on('mate',a)}" data-k="mate" data-i="${i}" ${ok?'':'disabled'}>${ico('man')}${a.name} ${ok?'':a.alive?'（交火中）':'（阵亡）'}</button>`;});
 $('dpList').innerHTML=h;}
function bkDepOpen(){const K=D.bk;K.depOpen=true;clsUI();bkDepSnap();if(document.pointerLockElement)document.exitPointerLock();$('bkDep').hidden=false;bkDepList();bkDepDraw();}
function bkDepSel(k,i){const K=D.bk;let o=null;if(k==='flag')o=FLAGS[i];else if(k==='veh')o=VEH[i];else if(k==='mate')o=allies[i];if(k!=='home'&&(!o||!bkDepOk(k,o)))return;K.sel={k,o};bkDepList();bkDepDraw();}
function bkDeploy(){const K=D.bk,s=K.sel||{k:'home'};let sp=null,yaw=D.side==='atk'?0:Math.PI,veh=null;
 if(s.k==='flag'&&bkDepOk('flag',s.o)){const f=s.o,a0=Math.random()*6;for(let k=0;k<8&&!sp;k++){const a=a0+k*.8,q=[f.x+Math.cos(a)*3.4,f.z+Math.sin(a)*3.4],[ci,cj]=cellOf({x:q[0],z:q[1]});if(!blocked[ci*GN+cj])sp=q;}if(!sp)sp=[f.x+3,f.z];}
 else if(s.k==='mate'&&bkDepOk('mate',s.o)){const q=freeSpot(s.o.pos);sp=[q.x,q.z];yaw=s.o.yaw;}
 else if(s.k==='veh'&&bkDepOk('veh',s.o)){veh=s.o;sp=[veh.x,veh.z];}
 if(!sp)sp=pickSpawn(D.side,0);
 resetP(sp,yaw);P.pos.y=Math.max(hfAt(sp[0],sp[1]),veh?veh.y:0)+.05;P.protT=Game.t+3;P.pitch=0;
 if(veh)vehEnter(veh);
 SPEC.on=false;K.depOpen=false;K.dead=null;$('bkDep').hidden=true;document.body.classList.remove('spec');if(!isTouch)requestLock();updateHUD(true);
 if(NET.bn&&NET.role==='guest')netSend({t:'rs',x:r2(P.pos.x),y:r2(P.pos.y),z:r2(P.pos.z)});}
function bkDepTick(dt){const K=D.bk;if(!P.dead)return;
 if(!K.depOpen&&Game.t-K.dead.t>1.8&&!D.over)bkDepOpen();
 if(K.depOpen){const left=Math.max(0,Math.ceil(D.pRes-Game.t));const t=left>0?'重生倒计时 '+left+' 秒':'可以部署了';if($('dpT').textContent!==t)$('dpT').textContent=t;$('dpGo').disabled=left>0;
  if(Game.t-(K.depDrawT||0)>.5){K.depDrawT=Game.t;bkDepDraw();}
  if(Game.t>D.pRes+25)bkDeploy();}}
/* ---------- 入场动画、指挥官简报 ---------- */
function bkIntro(){const me=D.side,en=me==='atk'?'def':'atk',K=D.bk,px=me[0],ex=en[0];
 const pick=n=>1+Math.floor(Math.random()*n);const t1=pick(2),t2=3+pick(2)-1;
 const seq=[{cam:'fly',dur:6,title:true}];for(let k=1;k<=6;k++)seq.push({cam:'orbit',c:'me',id:px+'_b'+k,side:me});
 seq.push({cam:'orbit',c:'en',id:ex+'_t'+t1,side:en,bn:'敌方频道插入'},{cam:'orbit',c:'en',id:ex+'_t'+(t1%4+1),side:en},{cam:'orbit',c:'me',id:px+'_t'+pick(4),side:me},{cam:'drop',dur:3.4,fin:true});
 D.cine={seq,i:-1,t:0,wait:0,busy:false,skip:false};D.freezeT=999;document.body.classList.add('cine');$('cine').hidden=false;$('cineSkip').textContent=isTouch?'点击跳过 ▶':'按空格跳过 ▶';bkCineNext();}
function bkCineNext(){const C=D.cine;if(!C)return;C.i++;if(C.i>=C.seq.length){if(NET.bn&&NET.role==='guest'){C.i=C.seq.length-1;C.hold=1;return;}bkCineEnd();return;}const s=C.seq[C.i];C.t=0;C.cur=s;C.wait=0;
 const side=s.side||D.side;$('cinePort').className=side;$('cineName').textContent=s.id?BK.NAME[side]:'';$('cineBn').textContent=s.bn||'';$('cineBox').style.visibility=s.id?'visible':'hidden';
 if(s.title){$('cineTitle').hidden=false;$('cineTitle').innerHTML=bkPlace()+'突破<small>12 V 12 · 你是'+(D.side==='atk'?'<b class="a">进攻方 · 红队</b>':'<b class="d">防守方 · 蓝队</b>')+'</small>';}else $('cineTitle').hidden=true;
 if(s.id){C.busy=true;const idx=C.i;bkSay(s.id,'……',side,()=>{if(D.cine&&D.cine.i===idx){C.wait=.5;C.busy=false;}});}}
function bkCineTick(dt){const C=D.cine;if(!C)return;C.t+=dt;const s=C.cur;
 if(C.skip){C.skip=false;bkStopVoice();C.i=C.seq.length-2;C.busy=false;bkCineNext();return;}
 if(s.dur){if(C.t>=s.dur){if(C.hold)return;if(s.fin){if(NET.bn&&NET.role==='guest'){C.hold=1;return;}bkCineEnd();}else bkCineNext();}return;}
 if(!C.busy&&C.wait>0){C.wait-=dt;if(C.wait<=0)bkCineNext();}}
function bkCineSkip(){if(D.cine){if(D.cine.cur&&D.cine.cur.fin){if(!(NET.bn&&NET.role==='guest'))bkCineEnd();}else D.cine.skip=true;}}
function bkCineEnd(){if(NET.bn&&NET.role==='host')netSend({t:'cx'});bkStopVoice();D.cine=null;document.body.classList.remove('cine');$('cine').hidden=true;D.freezeT=3;P.protT=Game.t+6;
 banner(bkPlace()+'突破',D.side==='atk'?'进攻：先拿 A 区，逐个大区推进 · 兵力 '+BK.TK:'防守：守住 A、B、C 三道防线 · 兵力无限');
 feed(D.side==='atk'?'拿下一个大区会增加兵力、前移指挥部':'丢掉一个大区，指挥部会后撤',D.side==='atk');
 setTimeout(()=>bkCall('a_c7','d_c7','坦克和直升机就位了，上车，压过去！','增援抵达，坦克和直升机出动，把他们打回去！'),3500);}
function bkCam(dt){const K=D.bk;if(!K)return false;const C=D.cine;
 if(C&&C.cur){const s=C.cur,me=D.side,pz=bkHqZ(me,0),ez=bkHqZ(me==='atk'?'def':'atk',0),px=bkHqX(me,0),ex=bkHqX(me==='atk'?'def':'atk',0);let pos,look;
  if(s.cam==='fly'){const u=clamp(C.t/s.dur,0,1),k=u*u*(3-2*u),a=new V3(ex+60,64,ez),b=new V3((px+ex)/2-40,40,(pz+ez)/2),c=new V3(px,26,pz+(me==='atk'?10:-10));
   pos=new V3().lerpVectors(k<.5?a:b,k<.5?b:c,k<.5?k*2:(k-.5)*2);look=new V3(px+(ex-px)*(1-k)*.7,0,pz+(ez-pz)*(1-k)*.7);}
  else if(s.cam==='orbit'){const z=s.c==='me'?pz:ez,cx=s.c==='me'?px:ex,a=Game.t*.18+(s.c==='me'?0:2),r=17;pos=new V3(cx+Math.cos(a)*r,hfAt(cx,z)+5.5,z+Math.sin(a)*r);look=new V3(cx,hfAt(cx,z)+2.6,z);}
  else{const u=clamp(C.t/s.dur,0,1),k=u*u*(3-2*u),sp=spawnsOf(D.side)[0],st=new V3(sp[0],32,sp[1]+(me==='atk'?14:-14)),en=new V3(P.pos.x,P.pos.y+EYE,P.pos.z);pos=st.lerp(en,k);
   const l0=new V3(P.pos.x,P.pos.y,P.pos.z),l1=new V3(P.pos.x-Math.sin(P.yaw)*20,P.pos.y+EYE,P.pos.z-Math.cos(P.yaw)*20);look=l0.lerp(l1,k);}
  camera.position.copy(pos);camera.lookAt(look);if(Math.abs(camera.fov-70)>.01){camera.fov=70;camera.updateProjectionMatrix();}sky.position.copy(camera.position);return true;}
 if(P.dead&&K.dead){const d=K.dead;d.cy=lerp(d.cy,d.y+46,1-Math.exp(-1.5*dt));const a=Game.t*.25;camera.position.set(d.x+Math.sin(a)*8,d.cy,d.z+Math.cos(a)*8);camera.lookAt(d.x,d.y,d.z);
  if(Math.abs(camera.fov-75)>.01){camera.fov=75;camera.updateProjectionMatrix();}sky.position.copy(camera.position);return true;}
 if(P.veh&&P.veh.type==='uav'){const u=P.veh;camera.position.set(u.x,u.y-.3,u.z);camera.rotation.set(Math.min(-.15,P.pitch-.35),P.yaw,0);if(Math.abs(camera.fov-80)>.01){camera.fov=80;camera.updateProjectionMatrix();}sky.position.copy(camera.position);return true;}
 if(P.tp&&!P.dead&&!P.veh&&!P.zip)return bkTpCam(dt);
 return false;}
function railIn(x,z){const R=RAIL.rooms;for(let i=0;i<R.length;i++){const r=R[i].r;if(x>r[0]+.2&&x<r[2]-.2&&z>r[1]+.2&&z<r[3]-.2)return true;}return false;}
function railStart(){RAIL_ON=curMap==='rail'&&D.rule==='bk';SS.k=SS.fk=0;SS.state='calm';SS.next=Game.t+40+Math.random()*20;SS.dotT=0;SS.hudT=0;
 for(const p of PANC){scene.remove(p.g);if(p.st)scene.remove(p.st);}PANC.length=0;
 $('railHud').hidden=!RAIL_ON;$('sandOv').style.opacity=0;
 if(RAIL_ON)RAIL.bars.forEach((B,i)=>{B.state='idle';B.g.visible=false;B.next=Game.t+16+i*11+Math.random()*8;B.tracks.forEach(t=>t.hl.material.opacity=0);B.lampMat.emissiveIntensity=.3;});}
function railEnd(){RAIL_ON=false;$('railHud').hidden=true;$('sandOv').style.opacity=0;for(const p of PANC){scene.remove(p.g);if(p.st)scene.remove(p.st);}PANC.length=0;
 if(RAIL.bars)RAIL.bars.forEach(B=>{B.g.visible=false;B.state='idle';});}
function railHit(B,x,z,r){r=r||.4;if(Math.abs(z-B.tr.z)>2+r)return false;const x0=B.dir>0?B.hx-RK.BODY-4:B.hx-4,x1=B.dir>0?B.hx+4:B.hx+RK.BODY+4;return x>x0-r&&x<x1+r;}
function railBlood(c){for(let k=0;k<4;k++)puff(c.clone().add(new V3(rand(-.3,.3),rand(-.2,.4),rand(-.3,.3))),rand(.8,1.5),rand(.6,1.1),new V3(rand(-1,1),rand(.3,1),rand(-1,1)),lin(0x7a1a12));}
function railPancake(g,pos,col){const y=hfAt(pos.x,pos.z);
 if(g){g.rotation.set(0,Math.random()*6.28,0);g.scale.set(2.4,.05,2.4);g.position.set(pos.x,y+.04,pos.z);g.traverse(o=>{if(o.isSprite)o.visible=false;});}
 else{g=new THREE.Mesh(boxGeo,new THREE.MeshStandardMaterial({color:lin(col),roughness:.8}));g.scale.set(2.2,.05,2.2);g.position.set(pos.x,y+.04,pos.z);g.rotation.y=Math.random()*6.28;scene.add(g);}
 const st=new THREE.Mesh(new THREE.CircleGeometry(1.7,20),new THREE.MeshBasicMaterial({color:0x6a1a12,transparent:true,opacity:.85,depthWrite:false}));st.rotation.x=-Math.PI/2;st.position.set(pos.x,y+.03,pos.z);scene.add(st);
 PANC.push({g,st,until:Game.t+40});}
function railKillBot(s,B){const dir=new V3(B.dir,0,0),fly=Math.random()<.5,c=s.eye(),g=s.m.g,pos=s.pos.clone();
 s.alive=false;feed('列车 ➜ '+s.name+(fly?'（撞飞）':'（压成饼）'),s.friend);if(D.rule==='bk')bkKill(s,false);railBlood(c);
 if(fly){SND.boom(c);g.updateMatrixWorld(true);vrmDie(s.m,typeof dir!=='undefined'?dir:null);for(const part of s.m.parts){if(part.isSprite)continue;scene.attach(part);const v=dir.clone().multiplyScalar(rand(20,34));v.y+=rand(6,13);v.z+=rand(-5,5);
   debris.push({m:part,v,spin:new V3(rand(-12,12),rand(-12,12),rand(-12,12)),life:rand(4,5.5)});}scene.remove(g);}
 else{SND.hurt();railPancake(g,pos);}}
function railKillP(B){const pos=P.pos.clone(),col=BK.COL[D.side],fly=Math.random()<.5,dir=new V3(B.dir,0,0);
 P.down=null;document.body.classList.remove('down');P.hp=0;feed('你被动车'+(fly?'撞飞了':'压成了大饼'),false);railBlood(new V3(pos.x,pos.y+1,pos.z));
 if(fly){SND.boom(new V3(pos.x,pos.y+1,pos.z));const mt=new THREE.MeshStandardMaterial({color:lin(col),roughness:.7});
  for(const [sx,sy,sz,ox,oy] of [[.5,.7,.3,0,1.2],[.28,.28,.28,0,1.75],[.18,.7,.18,-.4,1.2],[.18,.7,.18,.4,1.2],[.2,.8,.2,-.15,.5],[.2,.8,.2,.15,.5]]){
   const m=new THREE.Mesh(boxGeo,mt);m.scale.set(sx,sy,sz);m.position.set(pos.x+ox,pos.y+oy,pos.z);scene.add(m);const v=dir.clone().multiplyScalar(rand(20,34));v.y+=rand(6,13);v.z+=rand(-5,5);
   debris.push({m,v,spin:new V3(rand(-12,12),rand(-12,12),rand(-12,12)),life:rand(4,5.5)});}}
 else{SND.hurt();railPancake(null,pos,col);}
 die();}
function trainKills(B){
 if(!P.dead&&!P.zip){if(P.veh){if(P.veh.type!=='uav'&&P.veh.type!=='heli'&&railHit(B,P.veh.x,P.veh.z,1.6))vehDmg(P.veh,99999);}else if(railHit(B,P.pos.x,P.pos.z))railKillP(B);}
 for(const v of VEH)if(v.alive&&v.type!=='heli'&&v.drv!=='p'&&railHit(B,v.x,v.z,1.6))vehDmg(v,99999);
 for(const s of allies.concat(enemies))if(s.alive&&!s.inVeh&&s.pos.y<4&&railHit(B,s.pos.x,s.pos.z))railKillBot(s,B);}
function railTick(dt){const t=Game.t,G=NET.bn&&NET.role==='guest';
 if(!G&&SS.state==='calm'&&t>=SS.next){SS.state='warn';SS.end=t+9;banner('沙尘暴来袭','尽快进入室内，室外会持续掉血，视野极差；室外的坦克和直升机会被卷毁');SND.klaxon();feed('沙尘暴即将来袭，躲进室内',false);}
 else if(!G&&SS.state==='warn'&&t>=SS.end){SS.state='storm';SS.end=t+48+Math.random()*14;}
 else if(!G&&SS.state==='storm'&&t>=SS.end){SS.state='fade';SS.end=t+7;}
 else if(!G&&SS.state==='fade'&&t>=SS.end){SS.state='calm';SS.next=t+55+Math.random()*30;feed('沙尘暴过去了',true);}
 const tg=SS.state==='storm'?1:SS.state==='warn'?.25:0;SS.k+=(tg-SS.k)*Math.min(1,dt*(tg>SS.k?.6:.7));
 const E=RAIL.env,ins=!P.dead&&!P.veh&&railIn(P.pos.x,P.pos.z),fkT=ins?SS.k*.3:SS.k;SS.fk+=(fkT-SS.fk)*Math.min(1,dt*3);
 scene.fog.density=E.fd+SS.fk*.034;scene.fog.color.copy(lin(E.fog)).lerp(_SC,SS.fk*.8);$('sandOv').style.opacity=(SS.fk*.85).toFixed(2);
 if(SS.k>.5&&!D.over&&!G){SS.dotT-=dt;if(SS.dotT<=0){SS.dotT=1;
   if(!P.dead&&!P.veh&&!railIn(P.pos.x,P.pos.z))hurtPlayer(3,null);
   for(const s of allies.concat(enemies))if(s.alive&&!s.inVeh&&!railIn(s.pos.x,s.pos.z))damageSoldier(s,3.2,STORM_BY);}}
 for(const v of VEH){if(!v.alive||SS.k<=.5||railIn(v.x,v.z)){v.stormT=0;continue;}if(!v.stormT)v.stormT=t+1.5+Math.random()*4;if(t>=v.stormT){v.stormT=0;vehDie(v);feed((v.friend?'我方':'敌方')+(v.type==='tank'?'坦克':'直升机')+'被沙尘暴卷毁了',!v.friend);}}
 let warnLine='';
 for(const B of RAIL.bars){
  if(!G&&B.state==='idle'&&t>=B.next&&!D.over){B.tr=B.tracks[Math.random()<.5?0:1];B.dir=Math.random()<.5?1:-1;B.state='warn';B.t=t+RK.WARN;B.g.position.set(B.dir>0?-130:130,0,B.tr.z);B.g.rotation.y=B.dir>0?0:Math.PI;SND.klaxon();}
  if(B.state==='warn'){const bl=Math.sin(t*14)>0;B.tr.hl.material.opacity=bl?.4:.15;B.lampMat.emissiveIntensity=bl?3:.3;warnLine+=`<div class="rw">列车 ${Math.max(1,Math.ceil(B.t-t))} 秒后经过${B.zc>0?'A':'C'}区铁轨，离开轨道！</div>`;
   if(!G&&t>=B.t){B.state='run';B.hx=B.dir>0?-125:125;B.g.visible=true;}}
  if(B.state==='run'){B.hx+=B.dir*RK.V*dt;B.g.position.x=B.hx;B.tr.hl.material.opacity=.1;B.lampMat.emissiveIntensity=3;if(!G)trainKills(B);
   if(!G&&(B.dir>0?B.hx-RK.BODY>128:B.hx+RK.BODY<-128)){B.state='idle';B.g.visible=false;B.next=t+22+Math.random()*16;B.tr.hl.material.opacity=0;B.lampMat.emissiveIntensity=.3;}}}
 for(let i=PANC.length-1;i>=0;i--){const p=PANC[i];if(t>p.until){scene.remove(p.g);scene.remove(p.st);PANC.splice(i,1);}}
 SS.hudT-=dt;if(SS.hudT<=0){SS.hudT=.25;let h=warnLine;
  if(SS.state==='warn')h+=`<div class="rs">沙尘暴 ${Math.max(1,Math.ceil(SS.end-t))} 秒后抵达，进室内躲避</div>`;
  else if(SS.state==='storm')h+=`<div class="rs ${ins?'ok':'bad'}">沙尘暴中 · 剩余 ${Math.max(1,Math.ceil(SS.end-t))} 秒 · ${ins?'室内安全':'室外持续掉血，快进屋'}</div>`;
  else if(SS.state==='fade')h+='<div class="rs ok">沙尘暴正在减弱</div>';
  $('railHud').innerHTML=h;}}
function railGoal(s){const p=s.pos;if(s.inVeh)return null;
 for(const B of RAIL.bars){if(B.state==='idle')continue;const dz=p.z-B.zc;
  if(Math.abs(dz)<7.5)return {point:new V3(p.x,0,B.zc+(dz>=0?1:-1)*11.5),act:'move'};
  if(Math.abs(dz)<14)return {point:p.clone(),act:'hold'};}
 if(SS.k>.2||SS.state==='warn'){
  const K_=D.bk,zl=K_?K_.zmin+2:-1e9,zh=K_?K_.zmax-2:1e9,okZ=z=>z>zl&&z<zh;
  if(railIn(p.x,p.z)&&okZ(p.z))return {point:p.clone(),act:'hold'}; // 只躲进作战范围内的室内，禁区（范围外）不去
  let best=null,bd=1e9;for(const R of RAIL.rooms){if(!okZ(R.in[1])||!R.spots.some(q=>okZ(q[1])))continue;const d=Math.hypot(p.x-R.in[0],p.z-R.in[1]);if(d<bd){bd=d;best=R;}}
  if(best){if(!best.f)best.f=bfs(new V3(best.in[0],0,best.in[1]));if(s.shR!==best||!s.shp||!okZ(s.shp.z)){s.shR=best;const ok=best.spots.filter(q=>okZ(q[1]));const q=ok[(Math.random()*ok.length)|0];s.shp=new V3(q[0],0,q[1]);}
   return {field:best.f,point:s.shp,act:'move'};}}
 return null;}
/* ---------- 每帧、HUD ---------- */
function updateBk(dt){envTick(dt);schTick(dt);hfFlush();fpTick(dt);const K=D.bk;
 if(navDirtyT>0&&Game.t-navDirtyT>1.5){navDirtyT=0;rebuildNav();}
 for(const s of allies.concat(enemies))if(s.cap&&!s.cap.visible&&Game.t>s.capT)s.cap.visible=true;
 if(D.cine){bkCineTick(dt);return;}
 if(D.freezeT>0){D.freezeT-=dt;if(D.freezeT<=0){banner('开战！',D.side==='atk'?'占住 A 区两个旗点':'守住旗点，别让他们占领');SND.klaxon();}return;}
 if(!$('bkBan').hidden&&Game.t>K.banT)$('bkBan').hidden=true;
 if(D.over)return;
 K.t+=dt;if(K.t>BK.TL)bkCheck();
 for(let i=D.respawn.length-1;i>=0;i--){const r=D.respawn[i];if(Game.t>=r.t){D.respawn.splice(i,1);if(r.team==='atk'&&K.tk<=0)continue;(r.friend?allies:enemies).push(makeSoldier(r.team,r.friend,r.slot,true));}}
 bkDownTick(dt);bkReviveTick(dt);bkRevFx();bkGlowTick();{const Z0=MAPS[curMap];if(Z0.zipTick)Z0.zipTick();}if(RAIL_ON)railTick(dt);bkDepTick(dt);
 {const e=IN.plant&&!P.plantPrev;P.plantPrev=IN.plant;if(e&&!P.dead&&!P.down&&!bkNearDown()){if(P.veh&&P.veh.type==='uav')bkUavEnd();else if(P.zip)bkZipEnd(true);else if(P.veh)vehExit();else{const v=nearVeh();if(v)vehEnter(v);else{const z=bkZipNear();if(z)bkZipGo(z);}}}}
 bkFlags(dt);vehUpdate(dt);bkAssign(dt);bkDrones(dt);bkBombs(dt);bkAiDrone(dt);bkBounds(dt);
 if(D.side==='atk'&&K.tk<=100&&!K.lowCall){K.lowCall=true;bkCall('a_c4','d_c4','兵力告急！别退，再撑一撑，旗就在前面！','红队的占领分快满了，所有人回防，现在！');}
 if(D.side==='def'&&K.score>=70&&!K.lowCall){K.lowCall=true;bkCall('a_c4','d_c4','兵力告急！','红队的占领分快满了，所有人回防，现在！');}
 Game.score=Math.round(K.ps);}
function bkHUD(){const K=D.bk;if(!K)return;$('tpBtn').hidden=!isTouch||P.dead||!!D.cine;const tk=Math.max(0,Math.ceil(K.tk)),left=Math.max(0,Math.ceil(BK.TL-K.t)),mm=Math.floor(left/60),ss=String(left%60).padStart(2,'0'),st=BK.SEC[Math.min(2,K.stage)];
 setT('waveN',`<span style="color:#ff6a5a">红 兵力 ${tk}</span> <span style="opacity:.55">|</span> <span style="color:#6fb6ff">蓝 无限</span>`);
 setT('waveLeft',`突破战 · ${st} 大区　占领分 ${Math.round(K.score)} / ${BK.GOAL}　${mm}:${ss}<div class="tbar"><i class="d" style="width:${Math.max(0,Math.min(100,tk/BK.TK*100)).toFixed(1)}%"></i></div><div class="tbar"><i class="a" style="width:${Math.min(100,K.score/BK.GOAL*100).toFixed(1)}%;background:#ff6a5a"></i></div>`);
 if(hudCache.prog!==''){setT('prog','');$('prog').style.display='none';}
 const nv=P.veh||nearVeh(),zn=bkZipNear(),nd=bkNearDown();document.body.classList.toggle('canplant',!!nv||!!zn||!!P.zip||!!nd);{const lb=nd?'救援':P.veh?'下车':P.zip?'松手':zn?'滑索':'上车';if($('bPlant').textContent!==lb)$('bPlant').textContent=lb;}
 for(const id of ['mkA','mkB','mkV']){const el=$(id);if(el.style.display!=='none')el.style.display='none';}
 const rec=bkRec(),act=bkAct();
 {const done=BK.SEC.map((s,i)=>`<span style="color:${K.done[i]?'#ff6a5a':i===K.stage?'#fff':'#777'}">${s}${K.done[i]?ico('check'):i===K.stage?'●':'○'}</span>`).join(' ');
  const h=`<div class="fc sec">${done}</div>`+act.map(f=>{const col=f.real==='atk'?'#ff6a5a':f.real==='def'?'#6fb6ff':'#ccc';
   return `<div class="fc" style="border-color:${col}"><b style="color:${col}">${f.name}${f===rec?ico('star'):''}</b><i><u style="width:${(Math.max(0,f.prog)*100)|0}%;background:#ff6a5a;float:left"></u><u style="width:${(Math.max(0,-f.prog)*100)|0}%;background:#6fb6ff;float:right"></u></i><small>红 ${f.an} · 蓝 ${f.dn}</small></div>`;}).join('');
  if(h!==D.fbHtml){D.fbHtml=h;$('flagbar').innerHTML=h;}}
 {const IT=[['armor','6','盔甲','armor'],['drone','7','自杀式无人机','drone'],['uav','8','遥控轰炸机','uav'],['smoke','9','烟幕弹','drone'],['arty','0','炮击','uav'],['missile','-','导弹','drone'],['charge','N','全体冲锋','medal']];
  const h='<button type="button" class="sbT" data-k="toggle">'+ico('medal')+'<span>连续得分奖励</span></button><div class="sbB"><div class="ps"><small>个人分</small><b>'+Math.round(K.ps)+'</b></div>'+IT.map(a=>{const c=BK.COST[a[0]]||0,cd=Math.max(0,Math.ceil((BKX.cd[a[0]]||0)-Game.t)),ok=K.ps>=c&&!cd;return '<button type="button" data-k="'+a[0]+'" class="it'+(ok?' rd':'')+'">'+ico(a[3])+'<span class="nm">'+a[2]+'<i><u style="width:'+Math.min(100,c?Math.round(K.ps/c*100):ok?100:0)+'%"></u></i></span><span class="kc"><kbd>'+a[1]+'</kbd>'+(cd?cd+'秒':c||'就绪')+'</span></button>';}).join('')+'</div>';
  if(h!==K.itH){K.itH=h;$('bkItems').innerHTML=h;}}
 if(!P.dead&&!hudCache.hint){const inF=act.find(f=>Math.hypot(P.pos.x-f.x,P.pos.z-f.z)<7);
  if(P.down)setT('hint','倒地 · 队友靠近 3 秒可救起 · '+Math.ceil(P.down.t)+' 秒后失血而亡 · 按 G 放弃');else if(P.zip)setT('hint','滑索中 · 空格或 E 松手');else if(zn)setT('hint','按 E 抓住滑索');else if(nd)setT('hint','按住 E 救援 '+nd.name);
  else if(P.veh&&P.veh.type==='uav')setT('hint','遥控轰炸机：左键投弹 '+P.veh.bombs+' · 空格升 C 降 · E 退出 · '+Math.ceil(P.veh.t)+' 秒');
  else if(P.protT>Game.t)setT('hint','部署保护中');else if(P.veh)setT('hint',P.veh.type==='tank'?'左键开炮 · E 下车':'左键机枪 · 空格升 · C 降 · E 下车');
  else if(nv)setT('hint','按 E 上'+(nv.type==='tank'?'坦克':'直升机'));
  else if(inF)setT('hint',inF.name+' 点：'+(inF.real==='atk'?'红队占领':inF.real==='def'?'蓝队占领':'中立')+' · 红 '+inF.an+' 蓝 '+inF.dn);
  else if(rec)setT('hint',D.side==='atk'?'先拿 '+rec.name+' 点（光柱处）':'守住 '+rec.name+' 点');}}
function zmHumans(){let n=0;for(const s of allies.concat(enemies))if(s.alive&&!s.zm)n++;if(!P.zm&&!P.dead)n++;return n;}
function zmZombies(){let n=0;for(const s of allies.concat(enemies))if(s.alive&&s.zm)n++;if(P.zm&&!P.dead)n++;return n;}
function zmStyle(s){const o=s.zm?{body:s.mother?ZM_MOM:ZM_BODY}:{trim:s.hero?0xffc830:0x2f7fd6,body:s.hero?0xd9a520:undefined};if(s.friend)o.tag=s.name;else o.outline=true;
 if(s.vrm){o.vrm=1;if(s.zm)o.zm={mom:!!s.mother,t0:s.zt0||0,type:s.ztype,mt:s.mother?s.mtype:null};else o.hero=!!s.hero;}return o;}
function zmRestyle(s){NURSE_NEXT=!!s.m.nurse;zmFkAbort(s);s.vrm=s.vrm||!!s.m.vrm;scene.remove(s.m.g);s.m=buildBot(s.kind,zmStyle(s));if(s.zm&&s.mother){zmMutateBox(s.m);zmMomBox(s.m,s.mtype);}else if(s.zm){zmTypeBox(s.m,s.ztype);if(!s.m.vrm)s.m.g.scale.setScalar(ZT_of(s).S);}s.m.own=s;scene.add(s.m.g);s.m.g.position.copy(s.pos);s.m.g.rotation.y=s.yaw;}
function zmMakeZombie(pos,name,mother,vrm,zt0){const friend=!!P.zm;if(name in NURSE_BY)NURSE_NEXT=NURSE_BY[name];
 const ztype=mother?null:zmRoll(),mtype=mother?zmMomRoll():null;
 const z=new Bot('rammer',pos.clone(),1,zmStyle({zm:true,mother,friend,name,vrm,zt0,ztype,mtype}));
 Object.assign(z,{team:'zm',zm:true,mother,friend,name,vrm,zt0,hp:mother?ZM.MHP:ZM.ZHP,maxhp:mother?ZM.MHP:ZM.ZHP,yaw:Math.random()*6.28,tgt:null,alertT:0,cool:0,losT:Math.random()*.2,
  stuckT:0,kickT:0,kb:new V3(),vy:0,hunt:null,atkT:0,protT:Game.t+1.2,slot:-1,ammo:0,reloadT:0,trackT:0,coverT:0,coverCD:0,inv:null,nades:null,spot:null,spotKey:null,
  lookT:0,watch:null,throwCD:1e9,burst:0,growlT:Game.t+rand(1,4)});
 z.mtype=mtype;if(mother){zmMutateBox(z.m);zmMomBox(z.m,mtype);}else zmTypeBox(z.m,ztype);z.ztype=ztype;zmTypeApply(z);NURSE_BY[name]=!!z.m.nurse;z.m.g.rotation.y=z.yaw;return z;}
function zmSpawnPt(){const L=MAPS[curMap].zsp,hs=allies.concat(enemies).filter(s=>s.alive&&!s.zm);if(!P.zm&&!P.dead)hs.push(PU);
 const ok=L.filter(p=>hs.every(h=>Math.hypot(h.pos.x-p[0],h.pos.z-p[1])>12));const c=ok.length?ok:L;return c[(Math.random()*c.length)|0];}
// 人类机器人被感染：原地换成僵尸
function zmInfectBot(s,by,mother){if(!s.alive||s.zm)return;NURSE_BY[s.name]=!!s.m.nurse;const c=s.eye();
 s.alive=false;scene.remove(s.m.g);SND.infect(c);spark(c,18,null,lin(0x7dff6a));for(let k=0;k<3;k++)puff(c.clone().add(new V3(rand(-.3,.3),rand(-.4,.2),rand(-.3,.3))),rand(1.2,2),rand(.8,1.3),new V3(0,rand(.3,.8),0),lin(0x4f8a3a));
 const z=zmMakeZombie(s.pos,s.name,!!mother,s.vrm||!!s.m.vrm,performance.now());z.yaw=s.yaw;(P.zm?allies:enemies).push(z);
 if(!mother)feed((by===PU?'你':by?by.name:'?')+' ➜ 感染了 '+s.name,!!(by&&by.friend));}
// 你被感染：阵营整个翻过来
function zmInfectPlayer(by,mother){if(P.zm)return;P.zm=true;P.zt0=performance.now();P.hero=false;zmFormReset();P.mother=!!mother;
 const a=allies.filter(s=>s.alive),e=enemies.filter(s=>s.alive);allies.length=0;enemies.length=0;
 for(const s of e){s.friend=true;s.tgt=null;zmRestyle(s);allies.push(s);}
 for(const s of a){s.friend=false;s.tgt=null;zmRestyle(s);enemies.push(s);}
 P.maxhp=mother?ZM.PMHP:ZM.PZHP;P.hp=P.maxhp;P.armor=0;P.reloading=false;P.ads=false;IN.ads=false;P.next=-1;P.swapT=0;showWeapon(2);P.protT=Game.t+1.5;zmPlayerType(mother);
 SND.infect(pEye.clone());document.body.classList.add('zmb');$('flash').style.opacity=.8;
 banner(mother?'你是母体僵尸！':'你被感染了！','去抓人类 · 左键挠一下就能感染他们');
 if(!mother)feed((by?by.name:'?')+' ➜ 感染了 你',true);updateHUD(true);}
function zmBite(z,tg){if(Game.t<((tg.isPlayer?P.protT:tg.protT)||0))return;SND.heavy(tg.isPlayer?pEye.clone():tg.eye());
 if(tg.isPlayer&&P.hero){hurtPlayer(z.mother?90:60,z.pos);return;}
 if(!tg.isPlayer&&tg.hero){tg.hp-=z.mother?90:60;tg.flash=.1;if(tg.hp>0)return;}
 if(tg.isPlayer)zmInfectPlayer(z,false);else zmInfectBot(tg,z,false);}
function zmHeroize(s){if(s===PU){P.hero=true;P.maxhp=500;P.hp=500;P.armor=100;WS[0].ammo=30;WS[0].res=900;WS[1].ammo=12;WS[1].res=240;P.nextPulse=Game.t+2;$('flash').style.opacity=.6;P.heroPick=true;$('hform').classList.add('on');D.pickT=Game.t+8;document.body.classList.add('hero');}
 else{s.hero=true;s.hp=s.maxhp=600;s.nextPulse=Game.t+rand(2,4);s.ammo=30;zmRestyle(s);s.protT=Game.t+1;}
 SND.klaxon();}
function zmPulse(o){const c=o.pos,self=o===PU;let n=0;
 for(const z of allies.concat(enemies)){if(!z.alive||!z.zm)continue;const d=hDist(z.pos,c);if(d>7||Math.abs(z.pos.y-c.y)>2.5)continue;n++;
  _kb.set(z.pos.x-c.x,0,z.pos.z-c.z);if(_kb.lengthSq()<1e-4)_kb.set(1,0,0);_kb.normalize();z.kb.addScaledVector(_kb,7);if(z.kb.length()>9)z.kb.setLength(9);damageSoldier(z,130*(1-d/10),o);}
 const p=new V3(c.x,c.y+.9,c.z);SND.boom(p);flashLight(p,12,.4);spark(p,40,null,lin(0xffd24a));for(let k=0;k<6;k++)puff(p.clone().add(new V3(rand(-1.5,1.5),rand(-.5,.5),rand(-1.5,1.5))),rand(2,3),rand(.5,1),new V3(rand(-2,2),.3,rand(-2,2)),lin(0xffe08a));
 if(self){P.shake=Math.max(P.shake,1.2);feed('冲击波！',true);}return n;}
function zmFormReset(){if(WORIG.a){Object.assign(WEAP[0],WORIG.a);Object.assign(WEAP[2],WORIG.k);}P.form=null;P.heroPick=false;$('hform').classList.remove('on');document.body.classList.remove('hero');}
function zmPickForm(f){if(!P.heroPick||!f)return;P.heroPick=false;P.form=f;$('hform').classList.remove('on');
 if(!WORIG.a){const a=WEAP[0],k=WEAP[2];WORIG.a={name:a.name,mag:a.mag,rpm:a.rpm,dmg:a.dmg,spreadHip:a.spreadHip,reload:a.reload,kick:a.kick,kickYaw:a.kickYaw};WORIG.k={name:k.name,dmg:k.dmg,rate:k.rate};}
 if(f==='gat'){Object.assign(WEAP[0],{name:'加特林',mag:300,rpm:1500,dmg:14,spreadHip:.045,reload:4,kick:.004,kickYaw:.003});WS[0].ammo=300;WS[0].res=900;P.reloading=false;P.next=-1;P.swapT=0;showWeapon(0);}
 else{Object.assign(WEAP[2],{name:'大砍刀',dmg:220,rate:.32});P.reloading=false;P.next=-1;P.swapT=0;showWeapon(2);}
 feed('你选了「'+(f==='gat'?'加特林':'大砍刀')+'」',true);}
function zmPulseP(){if(Game.mode!=='demo'||D.rule!=='zm'||!P.hero||P.dead||Game.t<P.nextPulse)return;P.nextPulse=Game.t+6;zmPulse(PU);}
function zmHeroTick(){zmxTick();
 if(!P.zm&&!P.dead&&P.hero&&Game.t>=P.nextPulse){let n=0;for(const z of allies.concat(enemies))if(z.alive&&z.zm&&hDist(z.pos,P.pos)<4.5)n++;if(n>=2){P.nextPulse=Game.t+6;zmPulse(PU);}}
 for(const s of allies.concat(enemies))if(s.alive&&s.hero&&!s.zm&&Game.t>=s.nextPulse){let n=0;for(const z of allies.concat(enemies))if(z.alive&&z.zm&&hDist(z.pos,s.pos)<4.5)n++;if(n>=2){s.nextPulse=Game.t+6;zmPulse(s);}}}
function zmDown(s){if(s.ztype==='bomber')zmBlast(s.pos);if(D.heroDone)return;D.respawn.push({name:s.name,vrm:s.vrm||!!(s.m&&s.m.vrm),t:Game.t+5});}
// 僵尸机器人：找最近的人类，同一层能直冲就直冲，否则沿流场爬楼梯
function zombieAI(s,dt,want){s.zmSpeed=0;
 s.losT-=dt;if(s.losT<=0||!s.tgt||!s.tgt.alive){s.losT=.3;s.tgt=zmPickPrey(s);}
 const tg=s.tgt;if(!tg)return;
 const dx=tg.pos.x-s.pos.x,dz=tg.pos.z-s.pos.z,d=Math.hypot(dx,dz)||1,dy=tg.pos.y-s.pos.y;
 if(d<1.3&&Math.abs(dy)<1.3&&Game.t>s.atkT&&Game.t>s.protT){s.atkT=Game.t+.6;if(s.m){s.m.atkAt=performance.now();s.m.claw=(s.m.claw|0)+1;}zmBite(s,tg);}
 const direct=Math.abs(dy)<.7&&d<12&&!segBlocked(_w.set(s.pos.x,s.pos.y+.6,s.pos.z),new V3(tg.pos.x,tg.pos.y+.6,tg.pos.z));
 if(direct)want.set(dx/d,0,dz/d);
 else{if(!s.hunt||Game.t>s.hunt.until||hDist(s.hunt.p,tg.pos)>3){const p=new V3(tg.pos.x,0,tg.pos.z);s.hunt={p,f:bfs(p),until:Game.t+1.2};}
  if(!flowDirF(s.hunt.f,s.pos,want))want.set(dx/d,0,dz/d);}
 s.stuckT+=dt;if(s.stuckT>1){s.stuckT=0;if(s.lastP&&hDist(s.lastP,s.pos)<.3){s.kick=new V3(rand(-1,1),0,rand(-1,1)).normalize();s.kickT=.45;s.hunt=null;}s.lastP=s.pos.clone();}
 if(s.kickT>0){s.kickT-=dt;want.add(s.kick).normalize();}
 s.zmSpeed=(s.mother?5.6:5.1)*ZD().spd;zmTypeAI(s,tg,d,dt);zmTactic(s,tg,d,dt,want);
 if(Game.t>s.growlT){s.growlT=Game.t+rand(3,7);if(hDist(s.pos,P.pos)<20)SND.growl(s.eye());}}
// 人类机器人：各自去一个高点守着
function zmGoal(s){if(!s.campP){const C=MAPS[curMap].camp,keys=Object.keys(C),zone=Math.random()<.65?D.zmZone:keys[(Math.random()*keys.length)|0],L=C[zone],p=L[(Math.random()*L.length)|0];
  s.campP=new V3(p[0]+rand(-.3,.3),0,p[1]+rand(-.3,.3));s.campF=bfs(s.campP);}
 return {field:s.campF,point:s.campP,act:'hold'};}
function zmStart(){zmApplyDiff();D.us=0;D.them=0;D.over=false;D.respawn=[];if(!D.zmNext){D.round=1;D.zw=[0,0];Game.score=0;Game.kills=0;}else D.round++;D.zmNext=false;D.zmNextT=0;D.side='def';
 enemies.forEach(e=>scene.remove(e.m.g));enemies.length=0;allies.forEach(a=>scene.remove(a.m.g));allies.length=0;
 debris.forEach(d=>scene.remove(d.m));debris.length=0;RAGS.forEach(r=>r.pts.forEach(q=>scene.remove(q.m)));RAGS.length=0;clearThrows();virusMesh.visible=false;
 D.planted=null;D.virus={state:'none',carrier:null,pos:new V3(),field:null,fetcher:null};D.defuser=null;D.purgeT=0;D.push=true;D.freezeT=0;D.endT=0;D.roundT=0;
 P.zm=false;P.mother=false;P.maxhp=100;document.body.classList.remove('zmb','spec','canplant');
 const hs=MAPS[curMap].def;resetP(hs[0],Math.PI);P.protT=0;WS[0].res=900;WS[1].res=240;P.nades={frag:2,molo:1};
 SPEC.on=false;SPEC.delay=1.6;
 const C=MAPS[curMap].camp,keys=Object.keys(C);D.zmZone=keys[(Math.random()*keys.length)|0];
 for(let i=1;i<ZM.N;i++){const s=makeSoldier('hm',true,i);allies.push(s);}
 D.zmPhase='prep';D.zmT=ZM.PREP;D.heroDone=false;P.hero=false;zmFormReset();D.beepT=0;
 banner(zmRounds>1?'第 '+D.round+' 回合':'生化模式',ZM.PREP+' 秒后出现母体僵尸 · 快找高处');feed('队友打算去守 '+(MAPS[curMap].campN||{tower:'中央高塔',ring:'高塔二层',deck:'北边指挥台',sw:'西南角楼',se:'东南角楼'})[D.zmZone]);updateHUD(true);}
function zmBegin(){const pool=allies.filter(s=>s.alive&&!s.zm).concat([PU]);
 for(let k=0;k<ZM.MOM&&pool.length;k++){const u=pool.splice((Math.random()*pool.length)|0,1)[0];if(u===PU)zmInfectPlayer(null,true);else zmInfectBot(u,null,true);}
 D.zmPhase='fight';D.zmT=ZM.TIME;SND.klaxon();
 if(!P.zm)banner('母体出现！','坚持 '+ZM.TIME+' 秒 · 别让僵尸靠近');feed('母体僵尸出现了！',true);}
function zmEnd(w){if(D.zmPhase==='over')return;D.zmPhase='over';D.endT=99;const win=(w==='hm')===!P.zm,hs=zmHumans();
 D.zw[win?0:1]++;
 if(Math.max(D.zw[0],D.zw[1])<Math.ceil(zmRounds/2)){banner(w==='hm'?'人类守住了！':'全员感染',(win?'本回合胜':'本回合负')+' · 比分 '+D.zw[0]+' : '+D.zw[1]+' · 下一回合马上开始');D.zmNextT=5;return;}
 banner(w==='hm'?'人类守住了！':'全员感染',win?'你们赢了':'你们输了');
 setTimeout(()=>{if(Game.mode!=='demo'||D.rule!=='zm'||Game.state!=='play')return;Game.state='over';
  $('dCode').textContent='生化模式 · '+MAPS[curMap].name;$('dTitle').textContent=win?'胜利':'失败';$('again').textContent='再来一局';
  $('dScore').textContent=Game.score;$('dKills').textContent=Game.kills;$('dWaveL').textContent=zmRounds>1?'回合比分':'幸存人类';$('dWave').textContent=zmRounds>1?D.zw[0]+' : '+D.zw[1]:hs+' 人';
  showResult(win?'win':'lose');},2200);}
function zmPlayerDie(){if(P.zm&&P.ztype==='bomber'&&!P.dead)zmBlast(P.pos);
 if(!P.zm){P.hp=D.zmPhase==='prep'?100:1;if(D.zmPhase==='fight')zmInfectPlayer(null,false);return;} // 人类被自己的雷炸死：直接变僵尸
 P.dead=true;IN.fire=false;IN.ads=false;feed(D.heroDone?'你被打倒了 · 无法复活':'你被打倒了 · 5 秒后复活',true);SPEC.on=false;SPEC.delay=1.6;D.pRes=D.heroDone?1e9:Game.t+5;}
function updateZm(dt){envTick(dt);
 if(P.dead&&!SPEC.on){SPEC.delay-=dt;P.eye=lerp(P.eye,.35,1-Math.exp(-3*dt));if(SPEC.delay<=0){SPEC.on=true;SPEC.init=false;SPEC.idx=0;document.body.classList.add('spec');}}
 if(D.zmPhase==='over'){if(D.zmNextT>0&&(D.zmNextT-=dt)<=0){D.zmNext=true;clearDemo();zmStart();}return;}
 D.zmT-=dt;
 if(D.zmPhase==='prep'){if(D.zmT<5){D.beepT-=dt;if(D.beepT<=0){D.beepT=1;SND.beep(null);}}if(D.zmT<=0)zmBegin();return;}
 for(let i=D.respawn.length-1;i>=0;i--){const r=D.respawn[i];if(Game.t>=r.t){D.respawn.splice(i,1);const p=zmSpawnPt();(P.zm?allies:enemies).push(zmMakeZombie(new V3(p[0],0,p[1]),r.name,false,r.vrm));}}
 if(P.dead&&P.zm&&Game.t>=D.pRes){const p=zmSpawnPt();Object.assign(P,{dead:false,hp:P.maxhp,eye:EYE});P.pos.set(p[0],0,p[1]);P.vel.set(0,0,0);P.kb.set(0,0,0);P.protT=Game.t+2;
  SPEC.on=false;document.body.classList.remove('spec');showWeapon(2);feed('你复活了',true);updateHUD(true);}
 const h=zmHumans();if(h===0)return zmEnd('zm');
 if(!D.heroDone&&h<=2){D.heroDone=true;const hs=allies.concat(enemies).filter(s=>s.alive&&!s.zm);if(!P.zm&&!P.dead)hs.push(PU);D.respawn.length=0;if(P.zm&&P.dead)D.pRes=1e9;hs.forEach(zmHeroize);banner('最后的幸存者觉醒！',P.hero?'你变身了 · 按 1 选加特林、按 2 选大砍刀 · X 放冲击波':'幸存者变身为英雄');feed('最后 '+h+' 名人类觉醒了！',true);}
 if(P.heroPick&&Game.t>D.pickT)zmPickForm('gat');
 zmHeroTick();
 if(D.heroDone&&zmZombies()===0)return zmEnd('hm');
 if(D.zmT<=0)return zmEnd('hm');}
function zmHUD(){const hs=zmHumans(),zs=zmZombies();
 setT('waveN',D.zmPhase==='prep'?`<span style="color:#7dff6a">母体倒计时 ${Math.max(0,Math.ceil(D.zmT))}</span>`:`<span style="color:#6fb6ff">人类 ${hs}</span> <span style="opacity:.55">:</span> <span style="color:#7dff6a">${zs} 僵尸</span>`);
 const t=Math.max(0,Math.ceil(D.zmPhase==='fight'?D.zmT:ZM.TIME));
 setT('waveLeft',`生化模式${zmRounds>1?' · 第 '+(D.round||1)+' 回合（'+(D.zw||[0,0])[0]+':'+(D.zw||[0,0])[1]+'）':''} · ${P.zm?'<span style="color:#7dff6a">你是僵尸</span>':'你是人类'} · 坚持 ${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`);
 if(hudCache.prog!==''){setT('prog','');$('prog').style.display='none';}
 document.body.classList.remove('canplant');
 for(const id of ['mkA','mkB','mkV']){const el=$(id);if(el.style.display!=='none')el.style.display='none';}
 if(!P.dead&&!hudCache.hint){if(P.zm)setT('hint','左键挠人类，挠到就会感染');else if(P.hero)setT('hint',Game.t>=P.nextPulse?'英雄 · 按 X 放冲击波':'英雄 · 冲击波冷却中');else if(D.zmPhase==='prep')setT('hint','趁现在跑上高处，楼梯口最好守');}}
/* ---- 观战 ---- */
function specList(){const a=allies.filter(x=>x.alive);return a.length?a:enemies.filter(x=>x.alive);}
function specCamera(dt){const L=specList(),k=1-Math.exp(-6*dt);let pos,look;
 if(L.length){const n=L.length,i=((SPEC.idx%n)+n)%n,t=L[i],fx=Math.sin(t.yaw),fz=Math.cos(t.yaw);
  const head=new V3(t.pos.x,t.pos.y+1.35,t.pos.z);
  const want=head.clone().add(new V3(-fx*3.2-fz*.7,.8,-fz*3.2+fx*.7)),dir=want.clone().sub(head),len=dir.length();dir.normalize();
  let tm=len;for(const b of boxes){const r=rayAABB(head.x,head.y,head.z,dir.x,dir.y,dir.z,b);if(r&&r.t<tm)tm=r.t;}
  pos=head.clone().addScaledVector(dir,Math.max(.3,tm-.25));look=head.clone().add(new V3(fx*5,-.2,fz*5));
  setT('specName',(t.friend?'观战：':'观战（敌方）：')+t.name+'　'+Math.max(0,Math.ceil(t.hp))+' HP');
  setT('specHint',n>1?(i+1)+' / '+n+(isTouch?'':' · 点击或 ← → 切换'):'');}
 else if(!SITES.length){const a=Game.t*.2;pos=new V3(Math.cos(a)*22,16,Math.sin(a)*22);look=new V3(0,3,0);setT('specName','观战');setT('specHint','');}
 else{const st=D.planted?D.planted.site:SITES[D.plan],a=Game.t*.25;pos=new V3(st.c.x+Math.cos(a)*10,7,st.c.z+Math.sin(a)*10);look=st.c.clone().setY(1);
  setT('specName','观战：'+st.name+' 点');setT('specHint','');}
 if(!SPEC.init){camera.position.copy(pos);SPEC.look.copy(look);SPEC.init=true;}
 camera.position.lerp(pos,k);SPEC.look.lerp(look,k);camera.lookAt(SPEC.look);
 if(Math.abs(camera.fov-75)>.01){camera.fov=75;camera.updateProjectionMatrix();}
 if((D.rule==='tdm'||D.rule==='zm'||D.rule==='bf'||D.rule==='duel')&&P.dead)setT('specHint','复活倒计时 '+Math.max(0,Math.ceil(D.pRes-Game.t))+' 秒');
 sky.position.copy(camera.position);}
function specStep(d){SPEC.idx+=d;SPEC.init=false;}
/* ---- HUD ---- */
function demoHUD(){if(D.rule==='duel')return duelHUD();if(D.rule==='bk')return bkHUD();if(D.rule==='bf')return bfHUD();if(D.rule==='zm')return zmHUD();if(D.rule==='tdm')return tdmHUD();const atk=D.side==='atk';
 const us=(P.dead?0:1)+allies.filter(a=>a.alive).length,them=enemies.filter(e=>e.alive).length;
 setT('waveN',`<span style="color:#6fb6ff">我方 ${D.us}</span> <span style="opacity:.55">:</span> <span style="color:#ff6a5a">${D.them} 敌方</span>`);
 let st;if(D.freezeT>0)st='准备 '+Math.ceil(D.freezeT);else if(D.planted)st=`<span style="color:#ff5a4a">病毒上传 ${Math.max(0,Math.ceil(D.uploadT))}s</span>`;else{const t=Math.max(0,Math.ceil(D.roundT));st=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');}
 setT('waveLeft',`第 ${D.round}/${DEMO.HALF*2} 回合 · ${atk?'进攻':'防守'} · ${st}<div class="alive"><span class="a">${'■'.repeat(us)}</span><span class="x">${'■'.repeat(Math.max(0,5-us))}</span>　<span class="d">${'■'.repeat(them)}</span><span class="x">${'■'.repeat(Math.max(0,5-them))}</span></div>`);
 let pr='';const cp=canPlant(),cu=canPurge();
 if(!P.dead&&D.endT<=0&&D.freezeT<=0){
  if(P.plantT>0)pr=`<b>${cp?'部署病毒中…':'清除病毒中…'}</b><div class="pb"><i style="width:${Math.min(100,P.plantT/(cp?DEMO.PLANT_T:DEMO.PURGE_T)*100)|0}%"></i></div>`;
  else if(cp)pr=isTouch?'按住「部署」上传病毒':'按住 <kbd>E</kbd> 部署病毒';
  else if(cu)pr=isTouch?'按住「清除」删除病毒':'按住 <kbd>E</kbd> 清除病毒';}
 if(!pr&&D.planted&&D.purgeT>0&&D.endT<=0)pr=atk?`<b style="color:#ff5a4a">防守方正在清除病毒</b><div class="pb r"><i style="width:${Math.min(100,D.purgeT/DEMO.PURGE_T*100)|0}%"></i></div>`
  :`<b style="color:#7dff6a">队友正在清除病毒</b><div class="pb"><i style="width:${Math.min(100,D.purgeT/DEMO.PURGE_T*100)|0}%"></i></div>`;
 setT('prog',pr);$('prog').style.display=pr?'block':'none';
 document.body.classList.toggle('canplant',cp||cu);const lb=cu?'清除':'部署';if($('bPlant').textContent!==lb)$('bPlant').textContent=lb;
 if(!P.dead&&!hudCache.hint){if(D.virus.state==='player')setT('hint','你携带着病毒');else if(!atk&&D.planted)setT('hint','病毒在 '+D.planted.site.name+' 点 · 赶去清除');}
 // 目标标记
 const W=innerWidth,H=innerHeight,cpos=camera.position;
 const put=(id,p,txt,cls)=>{const el=$(id);if(!p){el.style.display='none';return;}const v=p.clone().project(camera);if(v.z>1){el.style.display='none';return;}
  el.style.display='block';el.style.left=clamp((v.x+1)/2*W,28,W-28)+'px';el.style.top=clamp((1-v.y)/2*H,44,H-10)+'px';
  if(el._t!==txt){el.innerHTML=txt;el._t=txt;}const c='mk '+cls;if(el.className!==c)el.className=c;};
 SITES.forEach((s,i)=>{const p=s.c.clone().setY(2.7),pl=D.planted&&D.planted.site===s;
  put(i?'mkB':'mkA',p,s.name+' <small>'+Math.round(cpos.distanceTo(p))+'m</small>',pl?'pl':(atk&&i===D.plan&&!D.planted?'tg':''));});
 let vp=null;if(D.virus.state==='drop')vp=D.virus.pos.clone().setY(.9);else if(D.virus.state==='bot'&&D.virus.carrier&&D.virus.carrier.friend)vp=D.virus.carrier.pos.clone().setY(2.15);
 put('mkV',vp,'病毒','vi');}
function requestLock(){try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{lockFailed=true;});}catch(e){lockFailed=true;}}
function look(dx,dy,k){const s=k*sens*(P.ads?.62:1);P.yaw-=dx*s;P.pitch=clamp(P.pitch-dy*s,-1.5,1.5);}
function btn(id,down,up){const el=$(id);el.addEventListener('touchstart',e=>{if(LAYING)return;e.preventDefault();e.stopPropagation();for(const t of e.changedTouches)touches[t.identifier]={kind:id,x:t.clientX,y:t.clientY};el.classList.add('on');if(id!=='bFire'&&id!=='bFireL'&&navigator.vibrate)try{navigator.vibrate(6);}catch(x){}down&&down();},{passive:false});
 const end=e=>{if(LAYING)return;e.preventDefault();for(const t of e.changedTouches)delete touches[t.identifier];if(!Object.values(touches).some(v=>v.kind===id))el.classList.remove('on');up&&up();};
 el.addEventListener('touchend',end,{passive:false});el.addEventListener('touchcancel',end,{passive:false});}
/* ---------------- menus ---------------- */
function applyQuality(){const q=+$('gfx').value;GQ=q;renderer.setPixelRatio(q>=3?Math.min(devicePixelRatio*1.25,3):Math.min(devicePixelRatio,[1,isTouch?1.5:1.5,2][q]));
 PUFFN=q>=3?260:28;SNOWN=q>=3?7000:1400;SNOWP.geometry.setDrawRange(0,SNOWN);SNOWP.material.size=q>=3?.085:.07;WTR.visible=q>=3;sun.shadow.bias=q>=3?-.0003:0;sun.shadow.normalBias=q>=3?.03:0;
 {const e=curEnv;if(e){curEnv=null;applyEnv(e);}}
 sun.castShadow=q>0;const ms=[512,1024,2048,4096][q];if(sun.shadow.mapSize.x!==ms){sun.shadow.mapSize.set(ms,ms);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
 renderer.shadowMap.needsUpdate=true;scene.traverse(o=>{if(o.material){const ms2=Array.isArray(o.material)?o.material:[o.material];ms2.forEach(m=>m.needsUpdate=true);}});resize();}
function skinApply(){const S=SKINS[skinI];EYE=S.h;M.glove.color.copy(lin(S.gl));M.sleeve.color.copy(lin(S.sl));if(P.nurse)M.sleeve.color.copy(lin(0xeef2f1));if(DECO.coat)M.sleeve.color.copy(lin(0xeef0f2));if(!Game||Game.state==='menu')P.eye=EYE;}
function skinUI(){$('skName').textContent=SKINS[skinI].n;$('skInfo').textContent='视角高度 '+SKINS[skinI].h.toFixed(2)+' 米 · 局内手套袖子随形象';[...$('skChips').children].forEach((c,i)=>c.classList.toggle('on',i===skinI));}
function skinSet(i){skinI=(i+SKINS.length)%SKINS.length;try{localStorage.setItem('hgs-skin',skinI);}catch(e){}skinUI();skinApply();}
function knPick(i){knifeSkin(i);if(typeof ARM!=='undefined'&&ARM.on&&ARM.tab!=='knife')armTab('knife');}
function skinTick(on){
 if(!on){if(skinBot&&skinBot.g.parent)scene.remove(skinBot.g);return;}
 if(skinBuilt!==skinI||!skinBot){if(skinBot)scene.remove(skinBot.g);const S=SKINS[skinI];skinBot=buildMe(S.k||'grunt',Object.assign({preview:1},S.o));skinBuilt=skinI;}
 if(!skinBot.g.parent)scene.add(skinBot.g);
 camera.getWorldDirection(_sd);_sd.y=0;if(_sd.lengthSq()<1e-4)_sd.set(0,0,-1);_sd.normalize();
 const g=skinBot.g,cp=camera.position;g.position.set(cp.x+_sd.x*2.7,0,cp.z+_sd.z*2.7);
 g.rotation.y=Math.atan2(cp.x-g.position.x,cp.z-g.position.z)-.7;
 skinBot.legL.rotation.x=skinBot.legR.rotation.x=0;}
function armRelease(){const o=ARM.cur;if(!o)return;const g=o.g;o.par.add(g);g.position.copy(o.pos);g.rotation.copy(o.rot);g.scale.copy(o.sc);g.visible=o.vis;o.arms.forEach(a=>g.add(a));ARM.cur=null;}
function armSet(g,len,rot){armRelease();const arms=g.children.filter(c=>c.userData&&c.userData.arm);arms.forEach(a=>g.remove(a));
 ARM.cur={g,par:g.parent,pos:g.position.clone(),rot:g.rotation.clone(),sc:g.scale.clone(),vis:g.visible,arms};
 armRoot.add(g);const ry=armRoot.rotation.y,rx=armRoot.rotation.x;armRoot.rotation.set(0,0,0);
 g.visible=true;g.scale.setScalar(1);g.position.set(0,0,0);g.rotation.set(rot[0],rot[1],rot[2]);armRoot.updateMatrixWorld(true);
 const b=new THREE.Box3().setFromObject(g),sz=b.getSize(new V3());g.scale.setScalar(len/Math.max(sz.x,sz.y,sz.z,.01));armRoot.updateMatrixWorld(true);
 b.setFromObject(g);g.position.sub(b.getCenter(new V3()));armRoot.rotation.set(rx,ry,0);}
function nadeModel(k){const g=makeNade(k);g.visible=false;armScene.add(g);return g;}
function ldStat(w){return '伤害 '+w.dmg+(w.pel?' x'+w.pel:'')+' · 射速 '+w.rpm+' · 弹匣 '+w.mag+' · '+(w.auto?'全自动':'半自动');}
function armPv(){clsInitModel();const pv=ARM.pv||['prim',LD.prim];let g,len,txt='',rot=[0,-Math.PI/2,0];
 if(pv[0]==='prim'){const k=pv[1]==='auto'?'ar':pv[1],pr=PRIM[k];CLSX.scope.visible=pr.part==='scope';CLSX.pump.visible=pr.part==='pump';CLSX.lmg.visible=k==='lmg';CLSX.dmr.visible=k==='dmr';g=rifle;len=2.3;txt=pr.n+' · '+ldStat(pr.w)+(pv[1]==='auto'?'（按所选兵种默认）':'');}
 else if(pv[0]==='sec'){g=pistol;len=1.1;const w=Object.assign({},SEC0,SEC[pv[1]].w);txt=SEC[pv[1]].n+' · '+ldStat(w);}
 else if(pv[0]==='nade'){if(!nadePV)nadePV={frag:nadeModel('frag'),molo:nadeModel('molo')};const n=NADEP[pv[1]];g=(n.molo>n.frag?nadePV.molo:nadePV.frag);len=.75;rot=[0,0,0];txt=n.n+(pv[1]==='auto'?' · 数量与类型随兵种':'');}
 else{const m={knife:[knife,3.1,'战术匕首 · 默认近战，外观见下方'],bat:[bat,2.6,'棒球棍 · 出生后按 4 切换，一击把敌人打飞'],shovel:[shovel,2.6,'工兵铲 · 出生后按 5 切换，雪地模式可挖坑']}[pv[1]];g=m[0];len=m[1];txt=m[2];if(pv[1]==='knife')rot=[0,-Math.PI/2,.3];}
 armSet(g,len,rot);$('awInfo').textContent=txt+'  （下次出生生效）';
 document.querySelectorAll('#armTabs ~ * .lo-b,.arm-side .lo-b').forEach(b=>b.classList.toggle('on',(b.dataset.k==='prim'&&LD.prim===b.dataset.v)||(b.dataset.k==='sec'&&LD.sec===b.dataset.v)||(b.dataset.k==='nade'&&LD.nade===b.dataset.v)||(b.dataset.k==='mel'&&LD.mel===b.dataset.v)));}
function armWeapUI(){armPv();}
function ldBuild(){const mk=(id,k,list)=>{const box=$(id);box.innerHTML='';for(const [v,n] of list){const b=document.createElement('button');b.type='button';b.className='lo-b';b.dataset.k=k;b.dataset.v=v;b.textContent=n;b.addEventListener('click',()=>{if(k==='prim')LD.prim=v;else if(k==='sec')LD.sec=v;else if(k==='nade')LD.nade=v;else if(k==='mel')LD.mel=v;ldSave();ARM.pv=[k,v];armTab('weap');});box.appendChild(b);}};
 mk('loPrim','prim',PRIMORD.map(v=>[v,v==='auto'?'按兵种':PRIM[v].n]));mk('loSec','sec',Object.keys(SEC).map(v=>[v,SEC[v].n]));mk('loNade','nade',Object.keys(NADEP).map(v=>[v,NADEP[v].n]));mk('loMel','mel',[['knife','战术匕首'],['bat','棒球棍'],['shovel','工兵铲']]);}
function armTab(t){ARM.tab=t;armRelease();ARM.pitch=0;ARM.yaw=t==='char'?.5:-.2;ARM.idle=0;
 document.querySelectorAll('#armTabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));document.querySelectorAll('.arm-pg').forEach(p=>{p.hidden=!(p.dataset.p===t||(p.dataset.p==='weap'&&t==='knife'));});document.querySelectorAll('#armTabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t||(b.dataset.t==='weap'&&t==='knife')));
 if(ARM.bot&&ARM.bot.g.parent)armRoot.remove(ARM.bot.g);
 if(t==='char'){ARM.botI=-1;armDisc.position.y=0;}
 else{armDisc.position.y=-1.3;if(t==='knife'){armSet(knife,3.1,[0,-Math.PI/2,.3]);$('awInfo').textContent='点选匕首外观即装备';document.querySelectorAll('.arm-side .lo-b').forEach(b=>b.classList.toggle('on',(b.dataset.k==='prim'&&LD.prim===b.dataset.v)||(b.dataset.k==='sec'&&LD.sec===b.dataset.v)||(b.dataset.k==='nade'&&LD.nade===b.dataset.v)));}else armPv();}}
function armOpen(){if(Game.state!=='menu')return;closePanels();ARM.on=true;ARM.idle=0;ARM.zoom=1;ARM.yaw=.5;$('arm').hidden=false;$('menu').classList.add('armOn');armScene.environment=scene.environment;armTab(ARM.tab);}
function armClose(){if(!ARM.on)return;ARM.on=false;armRelease();if(ARM.bot&&ARM.bot.g.parent)armRoot.remove(ARM.bot.g);$('arm').hidden=true;$('menu').classList.remove('armOn');}
function armFrame(dt){
 const W=innerWidth,H=innerHeight,asp=W/H;if(!ARM.drag){ARM.idle+=dt;if(ARM.idle>2){ARM.yaw+=dt*.6;}ARM.yaw+=ARM.vy;ARM.vy*=Math.exp(-4*dt);}
 armRoot.rotation.y=ARM.yaw;armRoot.rotation.x=ARM.tab==='char'?0:ARM.pitch;
 if(ARM.tab==='char'){const S=SKINS[skinI];if(ARM.botI!==skinI||!ARM.bot){if(ARM.bot)armRoot.remove(ARM.bot.g);ARM.bot=buildMe(S.k||'grunt',Object.assign({preview:1},S.o));ARM.botI=skinI;}
  if(!ARM.bot.g.parent)armRoot.add(ARM.bot.g);const b=ARM.bot;b.g.position.set(0,0,0);b.legL.rotation.x=b.legR.rotation.x=0;
  armCam.position.set(0,1.2,6.6*ARM.zoom);armCam.lookAt(0,.85,0);}
 else{const d=(ARM.tab==='knife'?3.5:4.3)*ARM.zoom*Math.max(1,1.15/asp);armCam.position.set(0,.3,d);armCam.lookAt(0,0,0);if(ARM.tab==='knife')knifeSkinTick(Game.t);}
 armCam.aspect=asp;armCam.setViewOffset(W,H,0,Math.round(H*(ARM.tab==='char'?.17:.06)),W,H);armCam.updateProjectionMatrix();
 renderer.clear();renderer.render(armScene,armCam);}
function closePanels(){PANELS.forEach(p=>$(p).hidden=true);}
function openPanel(id){const was=!$(id).hidden;closePanels();$(id).hidden=was;}
function pause(){if(Game.state!=='play')return;if(STORY){STORY.voWas=!stAud.paused;stAud.pause();}mmBig(false);Game.state='pause';$('menu').classList.add('paused');closePanels();IN.plant=false;$('menu').hidden=false;IN.fire=false;if(A.ctx)A.ctx.suspend();}
function start(){if(ARM.on)armClose();if(STORY&&STORY.voWas&&Game.state==='pause'){STORY.voWas=false;stAud.play().catch(()=>{});}if(Game.mode==='demo'&&D.rule==='duel'&&!NET.go&&Game.state==='menu')return;initAudio();if(Game.state==='menu'){VSET.live=VSET.on;vrmLatch();resetGame();if(Game.dev)devBegin();}Game.state='play';closePanels();$('menu').classList.remove('paused');$('menu').hidden=true;$('dead').hidden=true;
 if(!isTouch)requestLock();else{try{document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{});}catch(e){}}
 last=performance.now();}
function toMenu(){pushEnd();devEnd();if(STORY){const c3=STORY.ch>=3;storyClear();STORY=null;if(c3)setDuMap('yard');}if(D.rule==='duel'||NET.coop||NET.bn)duelLeaveGame();Game.state='menu';P.dead=false;$('dead').hidden=true;$('menu').hidden=false;$('menu').classList.remove('paused');closePanels();
 enemies.forEach(e=>{scene.remove(e.m.g);e.jet&&e.jet.stop();});enemies.length=0;pickups.forEach(p=>scene.remove(p.m));pickups.length=0;debris.forEach(d=>scene.remove(d.m));debris.length=0;RAGS.forEach(r=>r.pts.forEach(q=>scene.remove(q.m)));RAGS.length=0;clearThrows();vrmClear();
 clearDemo();setWorld('yard',false);document.body.classList.remove('demo');$('mapWrap').hidden=Game.mode==='demo'&&(D.rule==='zm'||D.rule==='bf'||D.rule==='bk');
 SPEC.on=false;document.body.classList.remove('spec','canplant');if(A.ctx)A.ctx.resume();}
function setT(id,v){if(hudCache[id]!==v){hudCache[id]=v;$(id).innerHTML=v;}}
function flagFxClear(){if(FFX){scene.remove(FFX.g);FFX=null;}}
function flagFx(dt){const on=Game.mode==='demo'&&((D.rule==='bk'&&D.bk)||D.rule==='bf')&&FLAGS&&FLAGS.length;
 if(!on){if(FFX)FFX.g.visible=false;return;}
 if(!FFX||FFX.src!==FLAGS){flagFxClear();const g=new THREE.Group(),[c,x]=mkC(32,32),gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);
  const dotT=new THREE.CanvasTexture(c),N=56,SEG=64,list=[];
  for(const f of FLAGS){const pg=new THREE.BufferGeometry(),pos=new Float32Array(N*3),col=new Float32Array(N*3);pg.setAttribute('position',new THREE.BufferAttribute(pos,3));pg.setAttribute('color',new THREE.BufferAttribute(col,3));
   const pts=new THREE.Points(pg,new THREE.PointsMaterial({size:.34,map:dotT,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));pts.frustumCulled=false;
   const lg=new THREE.BufferGeometry(),lp=new Float32Array(SEG*3);lg.setAttribute('position',new THREE.BufferAttribute(lp,3));
   const ring=new THREE.LineLoop(lg,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));ring.frustumCulled=false;
   g.add(pts);g.add(ring);const sd=[];for(let k=0;k<N;k++)sd.push({a:Math.random()*6.283,r:Math.sqrt(Math.random()),ph:Math.random(),sp:.18+Math.random()*.25});
   list.push({f,pts,ring,pos,col,lp,sd,cc:new THREE.Color()});}
  scene.add(g);FFX={g,src:FLAGS,list,N,SEG};}
 FFX.g.visible=true;const t=Game.t,bk=D.rule==='bk',R=bk?7:6,H=4.2,act=bk?bkAct():FLAGS;
 for(const e of FFX.list){const f=e.f,vis=act.includes(f);e.pts.visible=e.ring.visible=vis;if(!vis)continue;
  const hex=bk?(f.real==='atk'?BK.COL.atk:f.real==='def'?BK.COL.def:0xffffff):(f.own===1?0x6fb6ff:f.own===-1?0xff6a5a:0xffffff);
  e.cc.setHex(hex);e.ring.material.color.setHex(hex);e.ring.material.opacity=.4+.2*Math.sin(t*3+f.x);
  for(let k=0;k<FFX.N;k++){const q=e.sd[k],u=(t*q.sp+q.ph)%1,x=f.x+Math.cos(q.a+t*.1)*q.r*R,z=f.z+Math.sin(q.a+t*.1)*q.r*R,fd=Math.sin(Math.PI*u)*.9;
   e.pos[k*3]=x;e.pos[k*3+1]=hfAt(x,z)+.12+u*H;e.pos[k*3+2]=z;e.col[k*3]=e.cc.r*fd;e.col[k*3+1]=e.cc.g*fd;e.col[k*3+2]=e.cc.b*fd;}
  for(let k=0;k<FFX.SEG;k++){const a=k/FFX.SEG*6.2832,x=f.x+Math.cos(a)*R,z=f.z+Math.sin(a)*R;e.lp[k*3]=x;e.lp[k*3+1]=hfAt(x,z)+.1;e.lp[k*3+2]=z;}
  e.pts.geometry.attributes.position.needsUpdate=true;e.pts.geometry.attributes.color.needsUpdate=true;e.ring.geometry.attributes.position.needsUpdate=true;}}
function mmBuild(){const B=MAPR+2,S=512,k=S/(2*B),[c,x]=mkC(S,S),M=MAPS[curMap];
 x.fillStyle={sand:'#cdb27c',snow:'#e3e9f1',storm:'#e3e9f1',ridge:'#dfe6ee',chem:'#2e3d33',hosp:'#4a514d',harbor:'#6f716c',rail:'#d4b77c',yard:'#6c5b49'}[curMap]||'#59606a';x.fillRect(0,0,S,S);
 if(M.relief){x.drawImage(M.relief(),(-HF_H+B)*k,(-HF_H+B)*k,2*HF_H*k,2*HF_H*k);}
 else if(SNOWF){const T=160,[c2,x2]=mkC(T,T),im=x2.createImageData(T,T);
  for(let j=0;j<T;j++)for(let i=0;i<T;i++){const wx=-HF_H+(i+.5)/T*2*HF_H,wz=-HF_H+(j+.5)/T*2*HF_H,h=hfAt(wx,wz),hx=hfAt(wx+1.2,wz)-hfAt(wx-1.2,wz),v=clamp(236-h*8-hx*12,110,250),q=(j*T+i)*4;im.data[q]=v-4;im.data[q+1]=v;im.data[q+2]=v+6;im.data[q+3]=255;}
  x2.putImageData(im,0,0);x.imageSmoothingEnabled=true;x.drawImage(c2,(-HF_H+B)*k,(-HF_H+B)*k,2*HF_H*k,2*HF_H*k);}
 const warm=curMap==='rail'||curMap==='sand',dark=curMap==='chem';
 for(const b of boxes){if(b.y1<.3)continue;const h=b.y1-b.y0;x.fillStyle=warm?(h>6?'#5b4733':h>1.4?'#8b7a62':'#a8a08f'):dark?(h>6?'#16201a':'#4a5a4e'):(h>6?'#3d444b':h>1.4?'#7d868f':'#9aa2aa');
  x.fillRect((b.x0+B)*k,(b.z0+B)*k,Math.max(1,(b.x1-b.x0)*k),Math.max(1,(b.z1-b.z0)*k));}
 MMBASE={c,B,k,key:curMap};}
function mmEnemies(){MM.en.length=0;if(P.dead)return;for(const o of enemies){if(!o.alive||o.zm&&false)continue;const d=Math.hypot(o.pos.x-P.pos.x,o.pos.z-P.pos.z);if(d<75&&!segBlocked(pEye,o.eye()))MM.en.push(o);}}
function mmCol(friend){if(D.rule==='bk'&&Game.mode==='demo')return '#'+BK.COL[friend?D.side:(D.side==='atk'?'def':'atk')].toString(16).padStart(6,'0');return friend?'#5ec8ff':'#ff5a4a';}
function mmMarkers(x,u,big){const B=MMBASE.B,dot=(px,pz,r,col,ring)=>{x.beginPath();x.arc(px,pz,r*u,0,7);if(ring){x.lineWidth=2*u;x.strokeStyle=col;x.stroke();}else{x.fillStyle=col;x.fill();x.lineWidth=1*u;x.strokeStyle='rgba(0,0,0,.7)';x.stroke();}},
  txt=(t,px,pz,col)=>{x.font='bold '+(12*u)+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=col;x.fillText(t,px,pz);};
 const bk=Game.mode==='demo'&&D.rule==='bk'&&D.bk&&!D.cine;
 if(bk){const K=D.bk;x.fillStyle='rgba(0,0,0,.45)';if(K.zmax<B)x.fillRect(-B,K.zmax,2*B,B-K.zmax);if(K.zmin>-B)x.fillRect(-B,-B,2*B,K.zmin+B);}
 if(RAIL_ON){const bl=Math.sin(Date.now()/110)>0;
  if(SS.state==='warn'||SS.state==='storm')for(const R of RAIL.rooms){x.lineWidth=2*u;x.strokeStyle='#5dff8a';x.strokeRect(R.r[0],R.r[1],R.r[2]-R.r[0],R.r[3]-R.r[1]);}
  for(const b of RAIL.bars){if(b.state==='idle')continue;x.fillStyle=b.state==='warn'?(bl?'rgba(255,40,30,.6)':'rgba(255,40,30,.25)'):'rgba(255,60,40,.5)';x.fillRect(-B,b.tr.z-2.4,2*B,4.8);
   if(b.state==='run'){x.fillStyle='#fff';const x0=b.dir>0?b.hx-RK.BODY:b.hx;x.fillRect(x0,b.tr.z-1.7,RK.BODY,3.4);}}}
 if(Game.mode==='demo'&&D.rule==='bomb')for(const st of SITES){dot(st.c.x,st.c.z,big?9:6,'#ffd24a',true);if(big)txt(st.name||'',st.c.x,st.c.z,'#ffd24a');}
 if(Game.mode==='demo'&&(D.rule==='bk'||D.rule==='bf')){const fa=bk?(FLAGSA||FLAGS):FLAGS;
  for(const f of FLAGS){const on=fa.includes(f),col=bk?(f.real==='atk'?'#'+BK.COL.atk.toString(16):f.real==='def'?'#'+BK.COL.def.toString(16):'#eeeeee'):(f.own===1?'#6fb6ff':f.own===-1?'#ff6a5a':'#eeeeee');
   if(bk&&!on&&!f.lock){dot(f.x,f.z,3,'#888');continue;}dot(f.x,f.z,big?9:6,col);if(on){dot(f.x,f.z,big?13:9,'#fff',true);}if(big)txt(f.name,f.x,f.z+0.1,'#000');}}
 if(bk){for(const team of ['atk','def']){const hx=bkHqX(team),hz=bkHqZ(team);x.fillStyle='#'+BK.COL[team].toString(16).padStart(6,'0');x.fillRect(hx-5*u*(big?2:1.3),hz-3*u*(big?2:1.3),10*u*(big?2:1.3),6*u*(big?2:1.3));if(big)txt('基地',hx,hz+9*u,'#fff');}}
 if(ADV)for(const n of ADV.nodes)dot(n.x,n.z,big?6:3.5,'#46e6ff');
 for(const v of VEH){if(!v.alive||v.type==='uav')continue;x.fillStyle=mmCol(v.team===D.side);const r=(v.type==='tank'?5:4)*u;x.fillRect(v.x-r,v.z-r,2*r,2*r);}
 for(const a of allies){if(!a.alive)continue;if(a.down){dot(a.pos.x,a.pos.z,big?7:5,'#35ff80',true);}else dot(a.pos.x,a.pos.z,big?5:3.6,mmCol(true));}
 for(const o of MM.en){if(!o.alive)continue;dot(o.pos.x,o.pos.z,big?5:3.6,mmCol(false));}}
function mmFrame(){if(Game.state!=='play'){if(MM&&MM.big)mmBig(false);return;}const now=Date.now();if(now<MM.t)return;MM.t=now+(MM.big?90:66);
 if(!MMBASE||MMBASE.key!==curMap)mmBuild();if(now>MM.enT){MM.enT=now+150;mmEnemies();}
 const cv=$('mm'),x=cv.getContext('2d'),W=cv.width,vis=MAPR>60?46:MAPR>30?34:26,s=W/2/vis;
 x.clearRect(0,0,W,W);x.save();x.beginPath();x.rect(0,0,W,W);x.clip();x.fillStyle='#222';x.fillRect(0,0,W,W);
 x.translate(W/2,W/2);x.rotate(P.yaw);x.scale(s,s);x.translate(-P.pos.x,-P.pos.z);x.drawImage(MMBASE.c,-MMBASE.B,-MMBASE.B,2*MMBASE.B,2*MMBASE.B);mmMarkers(x,1/s,false);
 x.setTransform(1,0,0,1,0,0);if(RAIL_ON&&SS.fk>.05){x.fillStyle='rgba(190,140,70,'+(SS.fk*.45).toFixed(2)+')';x.fillRect(0,0,W,W);}
 x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=1.5;x.beginPath();x.moveTo(W/2,W/2-W*.06);x.lineTo(W/2+W*.04,W/2+W*.045);x.lineTo(W/2,W/2+W*.02);x.lineTo(W/2-W*.04,W/2+W*.045);x.closePath();x.fill();x.stroke();x.restore();
 if(MM.big){const bg=$('bmCv'),y=bg.getContext('2d'),S=bg.width,k=S/(2*MMBASE.B);y.setTransform(1,0,0,1,0,0);y.fillStyle='#111';y.fillRect(0,0,S,S);y.save();y.setTransform(k,0,0,k,MMBASE.B*k,MMBASE.B*k);
  y.drawImage(MMBASE.c,-MMBASE.B,-MMBASE.B,2*MMBASE.B,2*MMBASE.B);mmMarkers(y,1/k,true);
  y.translate(P.pos.x,P.pos.z);y.rotate(Math.atan2(-Math.cos(P.yaw),-Math.sin(P.yaw)));const u=1/k;y.fillStyle='#fff';y.lineWidth=1.5*u;y.strokeStyle='#000';y.beginPath();y.moveTo(11*u,0);y.lineTo(-7*u,6*u);y.lineTo(-3*u,0);y.lineTo(-7*u,-6*u);y.closePath();y.fill();y.stroke();y.restore();
  if(RAIL_ON&&SS.fk>.05){y.fillStyle='rgba(190,140,70,'+(SS.fk*.3).toFixed(2)+')';y.fillRect(0,0,S,S);}}}
function mmBig(on){MM.big=on===undefined?!MM.big:!!on;if(MM.big&&Game.state!=='play')MM.big=false;$('bigMap').hidden=!MM.big;if(MM.big){$('bmInfo').textContent=MAPS[curMap].name+(RAIL_ON?' · 红色=列车预警 / 绿框=可避沙尘暴的室内':'');MM.t=0;}}
function updateHUD(force){if(force)hudCache={};mmFrame();
 const w=WEAP[P.cur],s=WS[P.cur];
 setT('score',String(Game.score));setT('kills','击杀 '+Game.kills);
 setT('hpN',String(Math.ceil(P.hp))+(P.armor>0?'  +'+Math.ceil(P.armor):''));$('arF').style.width=(P.armor||0)+'%';$('arB').style.opacity=P.armor>0?1:0;
 {let h='';for(const k in BUFF)if(buffOn(k))h+=`<span style="color:${BUFF[k].col}">${BUFF[k].label} ${Math.ceil(PB[k]-Game.t)}s</span>`;setT('buffs',h,true);}
 $('hpF').style.width=(P.hp/(P.maxhp||100)*100)+'%';$('hpF').style.background=P.zm?'#7dff6a':P.hp<35?'var(--danger)':'var(--ink)';
 setT('ammoN',w.melee?'—':s.ammo+'<small> / '+s.res+'</small>');setT('wName',w.name);
 let hint='';if(P.reloading)hint='换弹中';else if(!w.melee&&s.ammo===0&&s.res===0)hint='弹药耗尽 · 切换武器';else if(!w.melee&&s.ammo<=w.mag*.25)hint='弹药不足';
 setT('hint',hint);
 if(Game.mode==='demo')demoHUD();
 else if(PUSH)pushHUD();
 else if(Game.bonus){setT('waveN','奖励关卡');setT('waveLeft','剩余 '+enemies.filter(e=>e.alive&&!e.fly).length+' · '+Math.max(0,Math.ceil(Game.bonusT))+'s');}
 else{setT('waveN','第 '+Math.max(Game.wave,1)+' 波');const left=(NET.coop&&NET.role==='guest')?NET.left:enemies.length+Game.queue.length;setT('waveLeft',Game.breakT>0&&left===0?'下一波 '+Math.ceil(Game.breakT)+'s':'剩余敌人 '+left);}
 setT('nades',UI_NADE(P.nades.frag,P.nades.molo),true);
 if(isTouch){setT('bFrag','手雷<br>'+P.nades.frag);setT('bMolo','燃烧<br>'+P.nades.molo);}
 $('vig').style.opacity=P.dead&&Game.mode==='demo'?0:clamp((45-P.hp)/45,0,1)*.9;
}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();vmCam.aspect=w/h;vmCam.updateProjectionMatrix();}
function slideFx(){if(!SLD.arms){SLD.arms=[];WEAP.forEach(w=>{if(w.model)w.model.children.forEach(c=>{if(c.userData&&c.userData.arm)SLD.arms.push(c);});});}
 const on=!!P.slide;if(on!==SLD.on){SLD.on=on;if(!on&&typeof vmRoot!=='undefined')SLD.arms.forEach(a=>a.visible=true);}if(on&&!vrmMe())SLD.arms.forEach(a=>a.visible=false);}
function updatePlayer(dt){
 clsTick(dt);if(PUSH&&(PUSH.exec||PUSH.peek))return;
 if((Game.mode==='demo'||NET.coop)&&P.dead)return;
 if(P.veh){vehPlayer(dt);return;}
 if(P.zip){bkZipPlayer(dt);return;}
 const w=WEAP[P.cur];
 const frozen=Game.mode==='demo'&&D.freezeT>0;
 P.planting=Game.mode==='demo'&&demoAct(dt);
 // move intent
 let mx=(IN.r-IN.l)+IN.joy.x,mz=(IN.b-IN.f)+IN.joy.y;const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml;}
 if(frozen||P.planting){mx=0;mz=0;}
 const sprint=(IN.sprint||IN.joy.length()>.93)&&mz<-.3&&!P.crouch&&!IN.ads&&!IN.fire;
 P.crouch=IN.crouch;if(P.down){P.crouch=true;IN.fire=false;IN.ads=false;IN.jump=false;}
 {const cr=!!IN.crouch,edge=cr&&!SLD.pc;SLD.pc=cr;SLD.cd=Math.max(0,SLD.cd-dt);
  if(P.slide&&(P.dead||P.down||P.veh||P.zip))P.slide=null;
  if(!P.slide&&edge&&P.sprinting&&P.ground&&!P.down&&!P.dead&&!P.veh&&SLD.cd<=0&&!frozen){P.slide={t:0,dur:1.15,dx:-Math.sin(P.yaw),dz:-Math.cos(P.yaw)};SND.throwS();feed('滑铲！',true);}
  if(P.slide){const S=P.slide;S.t+=dt;P.crouch=true;if(S.t>=S.dur||IN.jump){P.slide=null;SLD.cd=.7;SLD.lock=true;}}
  if(SLD.lock&&!P.slide){if(!cr)SLD.lock=false;else P.crouch=false;}
  P.slK=lerp(P.slK||0,P.slide?1:0,1-Math.exp(-10*dt));}
 const sp=(P.down?1.2:P.crouch?2.4:sprint?7.3:(P.adsK>.5?3.4:5.0))*(buffOn('speed')?1.35:1)*zmxSpd();
 const fwdX=-Math.sin(P.yaw),fwdZ=-Math.cos(P.yaw),rX=Math.cos(P.yaw),rZ=-Math.sin(P.yaw);
 let tx=(rX*mx-fwdX*mz)*sp,tz=(rZ*mx-fwdZ*mz)*sp;
 const k=1-Math.exp(-(P.ground?12:2.2)*dt);P.vel.x=lerp(P.vel.x,tx,k);P.vel.z=lerp(P.vel.z,tz,k);
 if(P.slide){const S=P.slide,f=S.t/S.dur,spd=lerp(17,5.5,Math.pow(f,.8));S.dx=lerp(S.dx,rX*mx*.35-fwdX*mz*.0+S.dx,0);P.vel.x=S.dx*spd+rX*mx*1.6;P.vel.z=S.dz*spd+rZ*mx*1.6;}
 P.kb.multiplyScalar(Math.exp(-5*dt));
 if(IN.jump&&!P.ground&&P.zm&&P.mtype==='wing'&&P.pos.y<4.2)P.vel.y=6.5;
 if(IN.jump&&P.ground&&!P.crouch){P.vel.y=(P.zm?7.6:6.3)*(zmOn()?ZUP.jump:1);P.ground=false;}IN.jump=false;
 P.vel.y-=18*dt;if(P.zm&&P.mtype==='wing'&&P.vel.y<-2.5)P.vel.y=-2.5;
 moveCircle(P.pos,.32,P.slide?EYE*.4:EYE+.1,(P.vel.x+P.kb.x)*dt,(P.vel.z+P.kb.z)*dt,P.ground?.4:.05);
 const prevY=P.pos.y;P.pos.y+=P.vel.y*dt;
 if(P.vel.y>0){const hh=P.slide?EYE*.4:EYE+.1;for(const b of boxes){if(P.pos.x+.3>b.x0&&P.pos.x-.3<b.x1&&P.pos.z+.3>b.z0&&P.pos.z-.3<b.z1&&b.y0>=prevY+hh-.06&&b.y0<P.pos.y+hh){P.pos.y=Math.min(P.pos.y,b.y0-hh-.002);P.vel.y=0;}}}
 const gy=groundAt(P.pos.x,P.pos.z,.3,Math.max(prevY,P.pos.y),.42);
 if(P.pos.y<=gy){if(!P.ground&&P.vel.y<-3)SND.land(-P.vel.y);P.pos.y=gy;P.vel.y=0;P.ground=true;}else if(P.pos.y>gy+.05)P.ground=false;
 if(P.ground&&P.pos.y<gy+.42)P.pos.y=lerp(P.pos.y,gy,.5);
 P.pos.x=clamp(P.pos.x,.9-MAPR,MAPR-.9);P.pos.z=clamp(P.pos.z,.9-MAPR,MAPR-.9);
 const EY=vrmMe()?VSET.eye:EYE;P.eye=lerp(P.eye,P.down?EY*.32:P.slide?EY*.36:P.crouch?EY*.65:EY,1-Math.exp(-12*dt));slideFx();
 // footsteps
 const hs=Math.hypot(P.vel.x,P.vel.z);if(P.ground&&!P.slide&&hs>.8){P.stepAcc+=hs*dt;P.bobPh+=hs*dt*2.1;const stride=sprint?2.6:P.crouch?1.5:2.2;if(P.stepAcc>stride){P.stepAcc=0;SND.step(sprint,P.crouch);}}
 P.sprinting=sprint&&hs>4&&!P.slide;
 // ADS
 P.ads=(IN.ads||(CTL.af&&IN.fire))&&!w.melee&&!P.reloading&&P.swapT<=0&&!P.sprinting;
 P.adsK=lerp(P.adsK,P.ads?1:0,1-Math.exp(-14*dt));
 // regen
 {const MH=P.maxhp||100;if(Game.t-P.hurtT>(P.zm?2.5:4)&&P.hp<MH)P.hp=Math.min(MH,P.hp+(P.zm?90:22)*(zmOn()?ZUP.regen:1)*dt);}
 // weapon state
 if(P.swapT>0){P.swapT-=dt;if(P.swapT<.21&&!P.swapped){P.swapped=true;P.lastWeap=P.cur;showWeapon(P.next);}if(P.swapT<=0)P.next=-1;}
 if(P.reloading){P.reloadT+=dt*(zmOn()?ZUP.rl:1);if(P.reloadT>=WEAP[P.cur].reload)finishReload();}
 if(IN.fire&&!frozen&&!P.planting)fire();
 if(!IN.fire)P.triggerUsed=false;
 P.bloom=Math.max(0,P.bloom-dt*(IN.fire?.04:.18));
 // recoil recovery
 const rec=Math.min(1,dt*9);const rp=P.recoilP*rec,ry=P.recoilY*rec;P.pitch=clamp(P.pitch+P.recoilP*dt*60*.0+0,-1.5,1.5);
 P.recoilP-=rp;P.recoilY-=ry;P.pitch=clamp(P.pitch+rp*.6,-1.5,1.5);P.yaw+=ry*.6;
 // pickups
 for(let i=pickups.length-1;i>=0;i--){const pk=pickups[i];pk.t+=dt;pk.m.rotation.y+=dt*1.5;pk.m.position.y=pk.p.y+.2+Math.sin(pk.t*3)*.05;
  if(pk.t>40)pk.m.visible=Math.sin(pk.t*14)>-.3; // 快消失时闪烁
  if(pk.m.position.distanceTo(new V3(P.pos.x,P.pos.y+.4,P.pos.z))<1.3){takeItem(pk);scene.remove(pk.m);pickups.splice(i,1);}
  else if(pk.t>45){scene.remove(pk.m);pickups.splice(i,1);}}
}
function updateCamera(dt,t){
 if(puCam())return;
 if(Game.mode==='demo'&&D.rule==='bk'&&bkCam(dt))return;
 if(Game.mode==='demo'&&SPEC.on){specCamera(dt);return;}
 const hs=Math.hypot(P.vel.x,P.vel.z),bobAmt=P.ground&&!P.slide?clamp(hs/5,0,1.4):0;
 const bobY=Math.sin(P.bobPh*2)*.035*bobAmt*(1-P.adsK*.8),bobX=Math.cos(P.bobPh)*.02*bobAmt*(1-P.adsK*.8);
 P.shake=Math.max(0,P.shake-dt*2.5);const sh=P.shake*P.shake*.02;
 camera.position.set(P.pos.x,P.pos.y+P.eye+bobY,P.pos.z);
 camera.rotation.set(P.pitch+rand(-sh,sh),P.yaw+rand(-sh,sh),bobX*.15+(P.sprinting?Math.sin(P.bobPh)*.006:0));
 camera.position.add(new V3(bobX,0,0).applyEuler(new THREE.Euler(0,P.yaw,0)));
 const w=WEAP[P.cur];const fov=P.veh&&P.veh.type==='tank'?lerp(75,21,P.adsK):lerp(vrmMe()?VSET.fov:75,w.fov||75,P.adsK)+(P.sprinting?4:0)+(P.slK||0)*10;
 if(Math.abs(camera.fov-fov)>.01){camera.fov=lerp(camera.fov,fov,1-Math.exp(-16*dt));camera.updateProjectionMatrix();}
 vmCam.fov=lerp(56,40,P.adsK);vmCam.updateProjectionMatrix();
 sky.position.copy(camera.position);
}
function updateViewmodel(dt,t){
 const w=WEAP[P.cur],m=w.model,u=m.userData;
 const dyaw=P.yaw-lastYaw,dp=P.pitch-lastPitch;lastYaw=P.yaw;lastPitch=P.pitch;
 swayX=lerp(swayX,clamp(dyaw*2.2,-.04,.04),1-Math.exp(-10*dt));swayY=lerp(swayY,clamp(-dp*2.2,-.04,.04),1-Math.exp(-10*dt));
 const hs=Math.hypot(P.vel.x,P.vel.z),bob=(vmBobS=P.slide?0:lerp(vmBobS,P.ground?clamp(hs/5,0,1.4):.2,1-Math.exp(-8*dt))),k=1-P.adsK*.9;
 if(P.cur===0&&clsOn()){const c=CLS[P.cls]||CLS.assault,k=P.adsK;rifle.scale.set(lerp(c.sc[0],1,k),lerp(c.sc[1],1,k),lerp(c.sc[2],1,k));} // 开镜时枪模回到标准大小，不然放大的瞄具会挡住视野
 const base=u.hip.clone().lerp(u.ads,P.adsK);
 let px=base.x+swayX*k+Math.cos(P.bobPh)*.012*bob*k*(w.bob||1),py=base.y+swayY*k-Math.abs(Math.sin(P.bobPh))*.012*bob*k*(w.bob||1)+(-.015*(vmAir=lerp(vmAir,P.ground?0:1,1-Math.exp(-10*dt)))),pz=base.z;
 if(P.cur===0)py-=(m.scale.y-1)*.075*P.adsK; // 兵种枪模放大后，红点准星高度跟着补偿
 let rx=0,ry=0,rz=0;
 P.kickVM=Math.max(0,P.kickVM-dt*14);const kk=P.kickVM;pz+=kk*(P.cur===1?.035:.028)*(1-P.adsK*.4);rx+=kk*(P.cur===1?.14:.06);
 if(P.cur===1&&u.slide)u.slide.position.z=-.02+kk*.04;
 vmSpr=lerp(vmSpr,P.sprinting?1:0,1-Math.exp(-9*dt));if(vmSpr>.002){const q=vmSpr*vmSpr*(3-2*vmSpr);ry+=.55*q;rx-=.25*q;px-=.03*q;py-=.03*q;rz+=.15*q;}
 if(P.reloading){const r=P.reloadT/w.reload,e=r<.2?r/.2:r>.8?(1-r)/.2:1;rx-=.45*e;rz+=.35*e;py-=.05*e;
  if(u.mag){u.mag.position.y=(P.cur===0?-.1:-.115)-(r>.25&&r<.6?.25:0);}}
 else if(u.mag)u.mag.position.y=P.cur===0?-.1:-.115;
 if(P.swapT>0){const s=P.swapT>.21?(.42-P.swapT)/.21:P.swapT/.21;py-=.3*s;rx-=.6*s;}
 // knife swing
 const mt=(Game.t-P.meleeT)/P.meleeDur;
 KS.glint=0;
 let sw=null,swQuick=null;
 if(P.insp){if(IN.fire||P.adsK>.15||P.sprinting||P.reloading||P.swapT>0||P.dead||P.veh||mt<1||(Game.t-P.throwT)<.5)P.insp=false;else{const key=inspectKey(),SI=SWINSP[P.cur===2?'knife':(w.id==='bat'||w.id==='shovel')?'bat':''],I=SI||INSP[key],it=Game.t-P.inspS;
  if(it>=I.d)P.insp=false;else{if(SI)sw=swPose(SI.f,it,swRest(P.cur===2?'knife':w.id));else{const q=kfPose(I.f,it);px+=q[0];py+=q[1];pz+=q[2];rx+=q[3];ry+=q[4];rz+=q[5];}
   if(key==='knifeS'&&it>1.5&&it<2.8)KS.glint=Math.sin((it-1.5)/1.3*PI_);
   if(key==='pistol'&&u.slide&&it>2.5&&it<2.85)u.slide.position.z=-.02+.05*Math.sin((it-2.5)/.35*PI_);}}}
 knifeSkinTick(t);
 const knifeSw=SWING[(P.meleeN&1)?'knifeB':'knifeA'];
 if(mt<1){
  if(P.cur===2)sw=swPose(knifeSw,mt,swRest('knife'));
  else if(!P.quickMelee&&(w.id==='bat'||w.id==='shovel'))sw=swPose(SWING[w.id],mt,swRest(w.id));
  else{const e=Math.sin(mt*Math.PI);py-=.25*e;rx-=.5*e;if(P.quickMelee)swQuick=swPose(knifeSw,mt,swRest('knife'));} }
 // quick-melee shows knife briefly
 knife.visible=P.cur===2||(mt<1&&P.quickMelee);
 knife.position.set(0,0,0);knife.rotation.set(.2,.25,-.35);
 if(swQuick&&P.cur!==2){knife.position.copy(swQuick.p);knife.position.x+=.1;knife.position.y+=.11;knife.quaternion.premultiply(swQuick.q);}
 {const tt=(Game.t-P.throwT)/.45;if(tt<1){const e=Math.sin(tt*Math.PI);py-=.22*e;rx-=.5*e;}}
 {const a=1-Math.exp(-26*dt);if(!vmP)vmP=[px,py,pz,rx,ry,rz];else{vmP[0]+=(px-vmP[0])*a;vmP[1]+=(py-vmP[1])*a;vmP[2]+=(pz-vmP[2])*a;vmP[3]+=(rx-vmP[3])*a;vmP[4]+=(ry-vmP[4])*a;vmP[5]+=(rz-vmP[5])*a;}vmRoot.position.set(vmP[0],vmP[1],vmP[2]);vmRoot.rotation.set(vmP[3],vmP[4],vmP[5]);
  if(sw){vmRoot.position.add(sw.p);vmRoot.quaternion.premultiply(sw.q);}
  const back=sw&&(w.id==='bat'||w.id==='shovel')?new THREE.Quaternion().slerp(sw.q.clone().invert(),P.insp?1:.75):null;
  for(const g of [bat,shovel])for(const c of g.children)if(c.userData.arm){if(back&&g===m)c.quaternion.copy(back);else c.quaternion.identity();}} // 挥砍不走平滑，免得出手发软
 // light the viewmodel like the world: sun direction in view space, dimmed when standing in shadow
 const sv=SUN_DIR.clone().transformDirection(camera.matrixWorldInverse);vmSun.position.copy(sv);vmSun.target.position.set(0,0,0);
 if(((t*10)|0)%2===0){const cp=camera.getWorldPosition(new V3());inShadow=segBlocked(cp,cp.clone().addScaledVector(SUN_DIR,60))?1:0;}
 vmSun.intensity=lerp(vmSun.intensity,inShadow?.35:2.4,1-Math.exp(-8*dt));
 if(muzzleT>0){muzzleT-=dt;if(muzzleT<=0){WEAP.forEach(w=>w.muzzle||0);[rifle,pistol].forEach(g=>g.userData.muzzle.visible=false);}}
 muzzleLight.intensity=Math.max(0,muzzleLight.intensity-dt*90);vmFlashLight.intensity=Math.max(0,vmFlashLight.intensity-dt*70);
 vrmFP();vrmBody();
}
function updateFX(dt){
 for(const o of sparks){if(o.life<=0)continue;o.life-=dt;o.v.y-=12*dt;o.s.position.addScaledVector(o.v,dt);if(o.life<=0)o.s.visible=false;}
 for(const o of puffs){if(o.life<=0)continue;o.life-=dt;const k=1-o.life/o.max;o.s.position.addScaledVector(o.v,dt);o.v.multiplyScalar(Math.exp(-1.5*dt));o.s.scale.setScalar(o.grow*(.3+k*.9));o.s.material.opacity=.8*(1-k);if(o.life<=0)o.s.visible=false;}
 if(GQ>=3)ultraTick(dt);
 for(const o of tracers){if(o.life<=0)continue;o.life-=dt;o.m.material.opacity=Math.max(0,o.life/.06);if(o.life<=0)o.m.visible=false;}
 for(const o of casings){if(o.life<=0)continue;o.life-=dt;o.v.y-=12*dt;o.m.position.addScaledVector(o.v,dt);o.m.rotation.x+=o.spin.x*dt;o.m.rotation.y+=o.spin.y*dt;
  const gy=groundAt(o.m.position.x,o.m.position.z,.01,o.m.position.y+.05,.05);if(o.m.position.y<gy+.006){o.m.position.y=gy+.006;if(o.v.y<-1&&o.bounced<2){o.bounced++;}o.v.y*=-.35;o.v.x*=.5;o.v.z*=.5;o.spin.multiplyScalar(.5);}
  if(o.life<=0)o.m.visible=false;}
 for(let i=debris.length-1;i>=0;i--){const d=debris[i];d.life-=dt;d.v.y-=14*dt;d.m.position.addScaledVector(d.v,dt);d.m.rotation.x+=d.spin.x*dt;d.m.rotation.y+=d.spin.y*dt;d.m.rotation.z+=d.spin.z*dt;
  const gy=groundAt(d.m.position.x,d.m.position.z,.05,d.m.position.y+.1,.1)+.06;if(d.m.position.y<gy){d.m.position.y=gy;d.v.y*=-.3;d.v.x*=.6;d.v.z*=.6;d.spin.multiplyScalar(.5);}
  if(d.life<.6)d.m.scale.multiplyScalar(Math.pow(.02,dt));
  if(d.life<=0){scene.remove(d.m);if(d.m.geometry&&d.m.geometry!==boxGeo)d.m.geometry.dispose();debris.splice(i,1);}}
 for(const f of fxLights){if(f.flash>0){f.flash-=dt;f.l.intensity=f.inten*Math.max(0,f.flash/f.max);f.l.color.setRGB(1,.6,.25);}else if(!f.owner)f.l.intensity=0;}
}
function stSubHide(){stBox.style.display='none';}
function storyClear(){if(!STORY)return;if(STORY.ch===4)stRailClear();if(STORY.ch===5)stCh5Clear();if(STORY.ch===6)st6Clear();if(STORY.host){stHostDrop(STORY.host);STORY.host=null;}MAPS.sand.sites[0].setState('normal');for(const a of STORY.pals)scene.remove(a.g);STORY.pals=[];if(STORY.props){STORY.props.forEach(o=>scene.remove(o));STORY.props=[];}stAud.pause();stSubHide();stGoal.style.display=stBar.style.display='none';}
function storyReset(){storyClear();STORY={ch:stCh,i:-1,t:0,q:[],bark:[],boss:null,pals:[],props:[],t0:0};}
function stLine(n){STORY.last=n;const l=ST_CH[STORY.ch].lines[n-1],w=ST_WHO[l[0]],v=stVoice()['s'+STORY.ch+'_'+String(n).padStart(2,'0')];
 stBox.innerHTML='<b style="color:'+w[1]+'">'+w[0]+'</b>：'+l.slice(2);stBox.style.display='block';
 stBox.insertAdjacentHTML('beforeend','<span data-skip style="margin-left:14px;font-size:12px;opacity:.65;border:1px solid;padding:1px 7px;border-radius:3px">跳过</span>');
 if(!v){STORY.aud=false;return 2+l.length*.1;}STORY.aud=true;stAud.src='data:audio/mpeg;base64,'+v.a;stAud.volume=Math.min(1,+$('vol').value+.2);stAud.play().catch(()=>{if(STORY)STORY.aud=false;});return v.d+.4;}
function storySkip(){if(STORY&&!STORY.done&&Game.state==='play'){STORY.t=0;STORY.aud=false;stAud.pause();}}
function stPalSpawn(tag,body,trim,lampC,side){const m=buildBot('grunt',{body,trim,tag});if(m.label)m.label.visible=false;
 let lamp=null;if(lampC){lamp=new THREE.Mesh(new THREE.SphereGeometry(.06,8,8),new THREE.MeshBasicMaterial({color:lin(lampC)}));lamp.position.y=1.46;m.g.add(lamp);}
 const sy=Math.sin(P.yaw),cy=Math.cos(P.yaw),f=freeSpot(new V3(P.pos.x+cy*side-sy*4,0,P.pos.z-sy*side-cy*4));m.g.position.copy(f);scene.add(m.g);return {tag,g:m.g,m,lamp,cool:1,step:0,side};}
function stPal(S,A_,dt){if(A_.down)return;const p=A_.g.position,d=Math.hypot(P.pos.x-p.x,P.pos.z-p.z);let moving=false;
 for(const o of S.pals){if(o===A_||o.down)continue;const dx=p.x-o.g.position.x,dz=p.z-o.g.position.z,q=Math.hypot(dx,dz);if(q<1.1&&q>.01&&!A_.stay){const nx=p.x+dx/q*2*dt,nz=p.z+dz/q*2*dt;if(groundAt(nx,nz,.3,p.y,9)<p.y+.3){p.x=nx;p.z=nz;}}}
 if(A_.stay){}
 else if(d>22){p.copy(freeSpot(P.pos));}
 else if(d>3.4&&flowDir(p,_palDir)){const sp=d>8?5.6:4.2;p.x+=_palDir.x*sp*dt;p.z+=_palDir.z*sp*dt;A_.g.rotation.y=Math.atan2(_palDir.x,_palDir.z);moving=true;}
 if(d<1.8&&d>.01&&!A_.stay){const nx=p.x+(p.x-P.pos.x)/d*2.5*dt,nz=p.z+(p.z-P.pos.z)/d*2.5*dt;if(groundAt(nx,nz,.3,p.y,9)<p.y+.3){p.x=nx;p.z=nz;moving=true;}}
 p.y=groundAt(p.x,p.z,.3,p.y,.7);A_.step+=moving?dt*11:0;const sw=moving?Math.sin(A_.step)*.55:0;A_.m.legL.rotation.x=sw;A_.m.legR.rotation.x=-sw;
 if(A_.lamp)A_.lamp.visible=(Game.t*1.6%1)<.7;
 const eye=new V3(p.x,p.y+.95,p.z);let tgt=null,bd=30;
 for(const e of enemies){const c=e.eye(),dist=c.distanceTo(eye);if(dist<bd){if(!segBlocked(eye,c)){bd=dist;tgt=e;}}}
 A_.cool-=dt;if(!tgt)return;const c=tgt.eye();c.y-=.3;A_.g.rotation.y=Math.atan2(c.x-p.x,c.z-p.z);
 if(A_.cool<=0){if(!(A_.burst>0))A_.burst=3+(Math.random()*3|0);A_.cool=--A_.burst>0?.11:rand(.4,1);A_.g.updateMatrixWorld(true);const mz=new V3();A_.m.muzzle.getWorldPosition(mz);
  const hit=Math.random()<.5,end=hit?c:c.clone().add(new V3(rand(-.8,.8),rand(-.3,.6),rand(-.8,.8)));tracer(mz,end,lin(0x9fd0ff));SND.gun('enemy',mz);
  if(hit){tgt.hp-=WEAP[0].dmg*.25;tgt.flash=.08;spark(c,5,null,lin(0xffc070));if(tgt.hp<=0)killBot(tgt,false,c.clone().sub(mz).normalize());}}}
function stBeacon(x,z,col){const m=new THREE.Mesh(new THREE.CylinderGeometry(.25,.6,14,12,1,true),new THREE.MeshBasicMaterial({color:lin(col),transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));m.position.set(x,7,z);scene.add(m);STORY.props.push(m);return m;}
function stSpawn(kind,list){const far=list.map(([x,z])=>freeSpot(new V3(x,0,z))).filter(v=>v.distanceTo(P.pos)>11);
 if(!far.length){spawnBot(kind);return;}const e=new Bot(kind,far[(Math.random()*far.length)|0],1);enemies.push(e);}
function stDown(a){a.down=true;a.g.rotation.order='YXZ';a.g.rotation.x=-Math.PI/2;a.g.position.y+=.22;const p=a.g.position.clone().add(new V3(0,.7,0));
 SND.boom(p);flashLight(p,8,.4);spark(p,34,null,lin(0x7dff6a));if(a.lamp)a.lamp.visible=false;}
function storyDone(){const S=STORY,sec=Math.round(Game.t-S.t0),next=ST_CH[S.ch+1];$('dCode').textContent='剧情模式';$('dTitle').textContent='第 '+S.ch+' 章 完';
 $('again').textContent=next?'进入第 '+(S.ch+1)+' 章':'重玩本章';$('dWaveL').textContent='用时';$('dScore').textContent=Game.score;$('dKills').textContent=Game.kills;$('dWave').textContent=Math.floor(sec/60)+' 分 '+sec%60+' 秒';
 if(next){stCh=S.ch+1;setDuMap(next.map);}
 S.done=true;P.dead=true;Game.state='dead';setTimeout(()=>showResult('win'),900);}
// 中毒工人：绿皮的近战敌人，比第一章的？？？慢、血少
function stInfected(mom){const far=ST_Z.map(([x,z])=>freeSpot(new V3(x,0,z))).filter(v=>v.distanceTo(P.pos)>13).sort((a,b)=>a.distanceTo(P.pos)-b.distanceTo(P.pos)).slice(0,mom?1:4);
 const at=(far.length?far[(Math.random()*far.length)|0]:freeSpot(new V3(0,0,-20))).clone();
 return stMutant(mom,at);}
function stMutant(mom,at){
 const e=new Bot('rammer',at.clone(),1);scene.remove(e.m.g);
 e.m=buildBot('rammer',{body:mom?0x45692a:0x6f9a4a,trim:0x34402a});e.m.own=e;if(e.m.label)e.m.label.visible=false;scene.add(e.m.g);e.m.g.position.copy(e.pos);
 e.K=Object.assign({},e.K,{name:mom?'母体':'中毒工人',speed:mom?3.6:3.4});e.hp=e.maxhp=mom?2600:90;
 if(mom){e.m.g.scale.setScalar(1.8);e.m.S*=1.8;}enemies.push(e);return e;}
