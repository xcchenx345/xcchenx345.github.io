'use strict';
function stHostSpawn(x,z){const pos=freeSpot(new V3(x,0,z));const m=buildBot('rammer',{body:ST_PINK,trim:0x2a3a1c});if(m.label)m.label.visible=false;
 const horns=m.head.children.filter(o=>o.material===m.mats[1]);horns.forEach(o=>o.visible=false);
 const eyeM=m.eyes[0].material;eyeM.color.copy(lin(0x141414));
 const hat=new THREE.Group(),hm=new THREE.MeshStandardMaterial({color:lin(0xffcc1a),roughness:.6,flatShading:true}),c=m.u*m.S;hat.position.y=3*c;m.head.add(hat);
 for(const [w,h,d,y,zz] of [[8.8,.4,6,.2,.1],[6.6,1.4,4.6,1.05,0],[1.4,.5,4.8,1.95,0]]){const o=new THREE.Mesh(boxGeo,hm);o.scale.set(w*c,h*c,d*c);o.position.set(0,y*c,zz*c);o.castShadow=true;hat.add(o);}
 m.g.scale.setScalar(ST_HOST);m.g.position.copy(pos);scene.add(m.g);
 const glow=(geo,op)=>new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:lin(0x4dff5a),transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
 const light=new THREE.Group(),beam=glow(new THREE.CylinderGeometry(.8,1.6,7,24,1,true),.14),pool=glow(new THREE.CircleGeometry(1.7,32),.35);
 beam.position.y=3.5;pool.rotation.x=-Math.PI/2;pool.position.y=.04;light.add(beam,pool);light.position.copy(pos);scene.add(light);
 STORY.host={m,pos,light,beam,hat,horns,eyeM,t:0,sick:-1,turn:-1,groan:2,stage:0};}
// 左臂 → 右臂 → 头 → 腿 → 身子，最后整个撑到目标体型
function stParts(m,a,s0,s1){const grow=clamp((a-1.8)/.7,0,1),part=(o,x,peak)=>{const k=clamp((a-x)/.35,0,1);o.scale.setScalar(lerp(1+(peak-1)*k+Math.sin(k*Math.PI)*.45,1,grow));};
 part(m.armL,0,2.3);part(m.armR,.35,2.3);part(m.head,.7,1.5);part(m.legL,1.05,1.6);part(m.legR,1.05,1.6);part(m.torso,1.4,1.35);
 m.legL.position.y=m.legR.position.y=m.torso.position.y=2*m.u*m.S*m.legL.scale.y;m.g.scale.setScalar(lerp(s0,s1,grow)+Math.sin(grow*Math.PI)*.22);}
// 滑铲王倒下后有一半概率爬起来变异
function stFall(S,w){stDown(w);if(Math.random()<.5)S.rv={t:0,w,y:w.g.position.y-.22,stage:0,m:null};}
function stReviveTick(S,dt){const v=S.rv;if(!v)return;const w=v.w;v.t+=dt;const t=v.t,O=0xd97757;
 if(t<2)return;
 if(t<2.9){const k=(t-2)/.9;w.g.rotation.x=-Math.PI/2*(1-k*k);w.g.position.y=v.y+.22*(1-k);w.g.rotation.z=Math.sin(t*40)*.07;
  const on=Math.floor(t*9)%2;w.m.mats[0].color.copy(lin(on?0x6f9a4a:O));return;}
 if(!v.m){const m=buildBot('rammer',{body:O,trim:0x2f6f9a});if(m.label)m.label.visible=false;v.horns=m.head.children.filter(o=>o.material===m.mats[1]);v.horns.forEach(o=>o.visible=false);
  m.g.position.set(w.g.position.x,v.y,w.g.position.z);m.g.rotation.y=Math.atan2(P.pos.x-w.g.position.x,P.pos.z-w.g.position.z);m.g.scale.setScalar(.85);scene.add(m.g);scene.remove(w.g);w.g=m.g;w.m=m;w.lamp=null;v.m=m;
  SND.growl(m.g.position.clone().setY(1));banner('不对劲','滑铲王在变异');}
 const a=t-2.9,m=v.m;stParts(m,a,.85,1.35);m.mats[0].color.copy(lin(O)).lerp(lin(0x6f9a4a),clamp(a/1.6,0,1));m.mats[0].emissive.setRGB(0,.3*(1-clamp((a-1.8)/.7,0,1)),0);
 const marks=[0,.35,.7,1.05,1.4,1.8];while(v.stage<marks.length&&a>=marks[v.stage]){const q=m.g.position.clone();q.y+=.5+v.stage*.2;SND.boom(q);spark(q,18,null,lin(0x7dff6a));flashLight(q,6,.3);
  if(v.stage===2){v.horns.forEach(o=>o.visible=true);m.eyes[0].material.color.copy(lin(0xff2a1e));}v.stage++;}
 if(a>=2.6){const e=new Bot('rammer',m.g.position.clone(),1);scene.remove(e.m.g);scene.remove(m.g);
  e.m=buildBot('rammer',{body:0x6f9a4a,trim:0x2f6f9a});e.m.own=e;if(e.m.label)e.m.label.visible=false;e.m.g.scale.setScalar(1.35);e.m.S*=1.35;scene.add(e.m.g);e.m.g.position.copy(e.pos);
  e.K=Object.assign({},e.K,{name:'滑铲王',speed:3.6});e.hp=e.maxhp=1400;e.slider=true;e.cd=1.2;e.yaw=m.g.rotation.y;enemies.push(e);S.slider=e;S.rv=null;banner('头目出现','滑铲王');SND.klaxon();}}
function stHostDrop(h){scene.remove(h.m.g);scene.remove(h.light);}
function stHostTick(S,dt){const h=S.host;if(!h)return;const m=h.m,g=m.g,body=m.mats[0];h.t+=dt;const t=h.t;
 h.beam.material.opacity=.13+Math.sin(t*3)*.03;
 if(S.last>=5&&h.sick<0)h.sick=0; // 台词“申请下班”起开始发作
 if(h.turn<0){const c=m.u*m.S,dx=P.pos.x-h.pos.x,dz=P.pos.z-h.pos.z,cramp=Math.max(0,Math.sin(t*1.7));
  g.rotation.y=Math.atan2(dx,dz)+Math.sin(t*2.3)*.25;g.position.set(h.pos.x+Math.sin(t*31)*.025,h.pos.y,h.pos.z+Math.cos(t*27)*.025);
  m.torso.rotation.x=.08+cramp*.36;m.torso.rotation.z=Math.sin(t*3.1)*.16;m.head.rotation.x=cramp*.2-.04;m.head.rotation.z=Math.sin(t*9)*.14;
  m.armL.rotation.z=-1.05+Math.sin(t*11)*.18;m.armR.rotation.z=1.05+Math.sin(t*13)*.18; // 抱着头
  m.legL.rotation.x=Math.sin(t*4)*.12;m.legR.rotation.x=-m.legL.rotation.x;
  h.groan-=dt;if(h.groan<=0){h.groan=rand(3.5,5.5);if(Math.hypot(dx,dz)<14)SND.growl(h.pos.clone().setY(1));}
  let k=0;if(h.sick>=0){h.sick+=dt;const u=h.sick%3.4;k=u<2.8?u/2.8*.9:(Math.floor(u*14)%2?.9:0);} // 慢慢变绿，再闪回去
  body.color.copy(lin(ST_PINK)).lerp(lin(ST_MOM),k);body.emissive.setRGB(.2*(1-k),.02+.12*k,.07*(1-k));return;}
 h.turn+=dt;const a=h.turn,K=x=>clamp((a-x)/.35,0,1),grow=clamp((a-1.8)/.7,0,1);
 stParts(m,a,ST_HOST,1.8);g.position.set(h.pos.x+Math.sin(a*60)*.05*(1-grow),h.pos.y,h.pos.z);
 const fade=1-grow;m.armL.rotation.z=-1.05*(1-K(0));m.armR.rotation.z=1.05*(1-K(.35));m.torso.rotation.set(.18*fade,0,0);m.head.rotation.set((K(.7)-1)*.2-.3*Math.sin(K(.7)*Math.PI),0,0);
 body.color.copy(lin(ST_PINK)).lerp(lin(ST_MOM),clamp(a/1.6,0,1));{const c=clamp(a/1.6,0,1),f=1-grow;body.emissive.setRGB(.2*(1-c)*f,.3*c*f,.07*(1-c)*f);}
 const marks=[0,.35,.7,1.05,1.4,1.8];while(h.stage<marks.length&&a>=marks[h.stage]){const p=h.pos.clone().setY(.5+h.stage*.25);SND.boom(p);spark(p,20,null,lin(0x7dff6a));flashLight(p,6,.3);
  if(h.stage===2){h.horns.forEach(o=>o.visible=true);h.eyeM.color.copy(lin(0xff2a1e));g.updateMatrixWorld(true);scene.attach(h.hat);debris.push({m:h.hat,v:new V3(rand(-2,2),rand(5,7),rand(-2,2)),spin:new V3(rand(-8,8),rand(-8,8),rand(-8,8)),life:3});}
  h.stage++;}
 if(a>=2.6){const e=stMutant(true,h.pos);e.yaw=g.rotation.y;stHostDrop(h);S.host=null;if(S.mark)S.mark.visible=false;S.boss=e;S.half=false;S.bark.push(14,10,11,12);S.t=0;banner('头目出现','母体');SND.klaxon();}}
// 滑铲王：一路滑进母体怀里
function stSlide(S,dt){const w=S.pals[1],b=S.boss;if(!w||w.down||!S.slide)return;const p=w.g.position;
 if(!b||!b.alive){stFall(S,w);return;}
 const dx=b.pos.x-p.x,dz=b.pos.z-p.z,d=Math.hypot(dx,dz);S.slideT+=dt;w.g.rotation.y+=dt*22;w.g.scale.y=.45;
 if(d>1.6&&S.slideT<3){const v=Math.min(d,11*dt);p.x+=dx/d*v;p.z+=dz/d*v;return;}
 w.g.scale.y=1;p.x=b.pos.x-dx/(d||1)*1.5;p.z=b.pos.z-dz/(d||1)*1.5;stFall(S,w);banner('滑进了它怀里','滑铲王倒下了');}
function stMom(S,dt){const w=S.pals[1],b=S.boss,h=S.host;
 if(!S.momOn){S.momOn=true;S.boss=null;S.bark=[13];return;}
 if(!b){stGoal.textContent='目标：靠近母体';stGoal.style.display='block';
  // “我控制……不住”话音一落就变异
  if(h&&h.turn<0&&S.last===13&&(!S.aud||stAud.ended||stAud.currentTime>=stAud.duration-.45)){h.turn=0;SND.growl(h.pos.clone().setY(1));}
  return;}
 if(S.boss&&!S.slide&&(S.last===11||S.last===12)&&w&&!w.down){S.slide=true;S.slideT=0;SND.klaxon();}
 stSlide(S,dt);
 stGoal.textContent='目标：击倒母体';stGoal.style.display='block';
 if(b&&b.alive){stBar.firstChild.textContent='母体';stBar.style.display='block';stBar.querySelector('i').style.width=Math.max(0,b.hp/b.maxhp*100)+'%';
  if(!S.half&&b.hp<b.maxhp*.5){S.half=true;stInfected();stInfected();}return;}
  const z=S.slider;if(z&&z.alive){stBar.firstChild.textContent='滑铲王';stBar.style.display='block';stBar.querySelector('i').style.width=Math.max(0,z.hp/z.maxhp*100)+'%';stGoal.textContent='目标：让滑铲王安息';}else stBar.style.display='none';
 if(w&&!w.down){stFall(S,w);}
 if(!enemies.length&&!S.rv&&!S.bark.length&&!S.aud){S.boss=null;storyStep();}}
// 小绿：附近血少时帮你包扎
function stMedic(S,dt){const m=S.pals[2];if(!m||m.down)return;S.healT=(S.healT||0)-dt;const max=P.maxhp||100;
 if(S.healT<=0&&P.hp<max*.6&&m.g.position.distanceTo(P.pos)<7){S.healT=9;P.hp=Math.min(max,P.hp+30);feed('小绿给你包扎了 +30',true);}}
// 在 (x,z) 周围 r0~r1 米找一个敌人能走到玩家身边的落点
function stAround(x,z,r0,r1){updateFlow(P.pos);for(let k=0;k<50;k++){const a=rand(0,6.283),r=rand(r0,r1),px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;
  if(Math.abs(pz)>106||Math.abs(px)>104||pz<55||Math.abs(pz-82)<6)continue;const [i,j]=cellOf({x:px,z:pz});if(blocked[i*GN+j]||flow[i*GN+j]>1e8||railIn(px,pz)||Math.hypot(px-P.pos.x,pz-P.pos.z)<12)continue;
  return new V3(px,groundAt(px,pz,.4,0,1),pz);}return null;}
function stGuard(x,z){const p=stAround(x,z,10,24)||stAround(P.pos.x,P.pos.z,13,30);if(!p)return;const e=new Bot(Math.random()<.78?'grunt':'flyer',p,1);enemies.push(e);}
function stPanOff(){for(const p of PANC){scene.remove(p.st);}PANC.length=0;}
function stTrainOff(){const B=RAIL.bars[0];B.g.visible=false;B.state='idle';B.tracks.forEach(t=>t.hl.material.opacity=0);B.lampMat.emissiveIntensity=.3;}
function stRailClear(){stTrainOff();stPanOff();$('sandOv').style.opacity=0;MAPS.rail.flags.forEach(f=>f.beam.visible=true);if(curMap==='rail'){scene.fog.density=RAIL.env.fd;scene.fog.color.copy(lin(RAIL.env.fog));}}
// 沙尘暴：室外持续掉血、视野变差，室内安全
function stStorm(S,dt){const tg=S.storm?1:0;S.sk=(S.sk||0)+(tg-(S.sk||0))*Math.min(1,dt*.6);if(!S.storm&&S.sk<.01){$('sandOv').style.opacity=0;return;}
 const ins=railIn(P.pos.x,P.pos.z),fk=ins?S.sk*.3:S.sk;S.fk=(S.fk||0)+(fk-(S.fk||0))*Math.min(1,dt*3);const E=RAIL.env;
 scene.fog.density=E.fd+S.fk*.034;scene.fog.color.copy(lin(E.fog)).lerp(lin(0xb98a52),S.fk*.8);$('sandOv').style.opacity=(S.fk*.85).toFixed(2);
 if(S.sk>.5&&S.storm&&!ins){S.dot=(S.dot||0)-dt;if(S.dot<=0){S.dot=1;hurtPlayer(3,null);}}}
function stTrainTick(S,dt){const B=RAIL.bars[0],w=S.pals[1];
 if(B.state==='warn'){B.tr.hl.material.opacity=Math.sin(Game.t*14)>0?.4:.15;B.lampMat.emissiveIntensity=Math.sin(Game.t*14)>0?3:.3;
  if(S.last===8){B.state='run';B.hx=-125;B.g.visible=true;SND.klaxon();}return;}
 if(B.state!=='run')return;B.hx+=RK.V*dt;B.g.position.x=B.hx;B.tr.hl.material.opacity=.1;
 if(w&&!w.down&&railHit(B,w.g.position.x,w.g.position.z)){w.down=true;const p=w.g.position.clone();railBlood(new V3(p.x,p.y+1,p.z));SND.hurt();SND.boom(p);if(S.bing)S.bing.visible=false;w.g.scale.y=1;w.g.rotation.x=0;railPancake(w.g,p);banner('大饼','变成了饼');}
 if(!P.dead&&railHit(B,P.pos.x,P.pos.z)){railKillP(B);return;}
 for(const e of enemies.slice())if(e.alive&&e.pos.y<4&&railHit(B,e.pos.x,e.pos.z))killBot(e,false,new V3(1,.5,0));
 if(B.hx-RK.BODY>128)stTrainOff();}
// 大饼蹲在铁轨边吃东西
function stSit(S){const w=S.pals[1];if(!w)return;w.stay=true;w.sit=true;w.g.position.set(40,groundAt(40,77.8,.3,1,1),77.8);w.g.rotation.y=Math.PI;w.g.scale.y=.72;
 const b=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.07,14),new THREE.MeshStandardMaterial({color:lin(0xd9a24a),roughness:.8}));b.rotation.x=Math.PI/2;w.g.add(b);b.position.set(0,.85,.55);S.bing=b;}
function stCh4(S,dt,c){
 if(c.clear){const d=Math.hypot(P.pos.x-ST_SPOT[0],P.pos.z-ST_SPOT[1]);
  if(S.q4>0){if(S.t<=0&&enemies.length<5){S.q4--;stGuard(P.pos.x,P.pos.z);S.t=1.3;}}
  stGoal.textContent='目标：'+c.goal+(!S.q4&&!enemies.length?'（到绿色光柱去，还有 '+Math.round(d)+' 米）':'');stGoal.style.display='block';
  if(!S.q4&&!enemies.length&&d<6)storyStep();return true;}
 if(c.shelter){const ins=railIn(P.pos.x,P.pos.z)&&P.pos.z>90;stGoal.textContent=ins?'目标：守住候车亭':'目标：进候车亭躲沙尘暴（绿色光柱，过铁轨）';stGoal.style.display='block';
  if(ins&&!S.in4){S.in4=true;S.mark.visible=false;S.q4=8;S.t=1;}
  if(S.in4){if(S.q4>0){if(S.t<=0&&enemies.length<4){S.q4--;stGuard(ST_SHELTER[0],ST_SHELTER[1]);S.t=2.2;}}else if(!enemies.length&&!S.bark.length&&!S.aud)storyStep();}return true;}
 if(c.train){const w=S.pals[1];if(w.down){S.wait4=(S.wait4||0)+dt;if(S.wait4>1.6)storyStep();}else if(RAIL.bars[0].state==='idle')stTrainTickForce(S);return true;}
 return false;}
// 车没撞上（比如被暂停打断）就重新发一趟
function stTrainTickForce(S){const B=RAIL.bars[0];B.tr=B.tracks[0];B.dir=1;B.g.position.set(-130,0,B.tr.z);B.g.rotation.y=0;B.state='run';B.hx=-125;B.g.visible=true;}
// 在大楼里刷敌人：蓝队士兵（蓝皮）或公司回收队
function stHall(kind){updateFlow(P.pos);const l=ST_BLUE.map(([x,z])=>freeSpot(new V3(x,0,z))).filter(v=>{const [i,j]=cellOf(v);return flow[i*GN+j]<1e8&&v.distanceTo(P.pos)>11;}).sort((a,b)=>a.distanceTo(P.pos)-b.distanceTo(P.pos)).slice(0,4);
 const at=(l.length?l[(Math.random()*l.length)|0]:freeSpot(new V3(0,0,-70))).clone(),blue=kind==='blue';const e=new Bot(blue?'grunt':kind,at,1);
 if(blue){scene.remove(e.m.g);e.m=buildBot('grunt',{body:0x3f78c8,trim:0x26344d});e.m.own=e;if(e.m.label)e.m.label.visible=false;scene.add(e.m.g);e.m.g.position.copy(e.pos);e.K=Object.assign({},e.K,{name:'蓝队'});}
 enemies.push(e);}
function stLampHud(on){let d=document.getElementById('stLampHud');if(!on){if(d)d.remove();return;}if(d)return;d=document.createElement('div');d.id='stLampHud';
 d.style.cssText='position:fixed;right:14px;top:42%;z-index:6;pointer-events:none;color:#ffe9a8;font:12px sans-serif;text-align:center;text-shadow:0 1px 3px #000';
 d.innerHTML='<div style="width:14px;height:14px;margin:0 auto 4px;border-radius:50%;background:#ffd860;box-shadow:0 0 14px 6px rgba(255,216,96,.7);animation:stBlink 1.2s steps(1) infinite"></div>阿灯的灯<style>@keyframes stBlink{70%{opacity:.25}}</style>';document.body.appendChild(d);}
function stCh5Clear(){stLampHud(false);if(MAPS.ridge.flags)MAPS.ridge.flags.forEach(f=>f.beam.visible=true);}
// 倒在地上等人救的红队队员
function stWounded(){return ST_WOUND.map(([x,z])=>{const m=buildBot('grunt',{body:0xd97757,trim:0x5a6140});if(m.label)m.label.visible=false;const p=freeSpot(new V3(x,0,z));
 m.g.rotation.order='YXZ';m.g.rotation.set(-Math.PI/2,rand(0,6.28),0);m.g.position.set(p.x,p.y+.22,p.z);scene.add(m.g);STORY.props.push(m.g);return {m,p};});}
function stWalk(a,x,z,dt){const p=a.g.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<.3)return true;const v=Math.min(d,6*dt);p.x+=dx/d*v;p.z+=dz/d*v;p.y=groundAt(p.x,p.z,.3,p.y,.7);a.g.rotation.y=Math.atan2(dx,dz);return false;}
// 掩护小绿：两个伤员依次救起，最后她自己倒下
function stRescue(S,dt){const m=S.pals[1];S.rt+=dt;
 const near=k=>stWalk(m,S.w[k].p.x+1,S.w[k].p.z,dt),up=k=>{const g=S.w[k].m.g;g.rotation.x=Math.min(0,g.rotation.x+dt*1.6);g.position.y=Math.max(S.w[k].p.y,g.position.y-dt*.2);return g.rotation.x>=0;};
 if(S.rs===0){if(near(0)){S.rs=1;S.rt=0;S.bark.push(7);}}
 else if(S.rs===1){m.g.rotation.x=.25;if(S.rt>4&&up(0)&&!S.aud){m.g.rotation.x=0;S.rs=2;S.rt=0;}}
 else if(S.rs===2){if(near(1)){S.rs=3;S.rt=0;S.bark.push(8);}}
 else if(S.rs===3){m.g.rotation.x=.25;if(S.rt>3&&up(1)&&!S.aud&&!S.bark.length){m.g.rotation.x=0;S.rs=4;S.rt=0;}}
 else if(S.rs===4){if(S.rt>1.2){stDown(m);banner('救完了最后一个','小绿倒下了');S.rs=5;S.bark.push(9);S.rt=0;}}}
// 冷枪打中阿灯
function stShot(S){const a=S.pals[0],to=a.g.position.clone().add(new V3(0,.9,0)),from=new V3(to.x+7,10,-88);tracer(from,to);SND.gun('enemy',from);SND.boom(to);spark(to,26,null,lin(0xffb060));stDown(a);S.shake=1;P.shake=1.4;}
function stCh5(S,dt,c){
 if(c.blue){if(S.q5.length){if(S.t<=0&&enemies.length<5){stHall(S.q5.shift());S.t=1.2;}}
  const inside=P.pos.z<-41;stGoal.textContent='目标：'+c.goal+(inside?'':'（进大楼）');stGoal.style.display='block';if(!S.q5.length&&!enemies.length&&inside)storyStep();return true;}
 if(c.rescue){stRescue(S,dt);stGoal.textContent='目标：'+c.goal;stGoal.style.display='block';
  if(S.q5.length&&S.t<=0&&enemies.length<4){stHall(S.q5.shift());S.t=3;}
  if(S.rs===5&&!S.bark.length&&!S.aud&&!enemies.length&&!S.q5.length)storyStep();return true;}
 return false;}
function st6El(id,css,html){let d=document.getElementById(id);if(!d){d=document.createElement('div');d.id=id;document.body.appendChild(d);}d.style.cssText=css;d.innerHTML=html||'';return d;}
function st6Clear(){['stSkill','stDim','stScreen','stSea'].forEach(stRm);stLampHud(false);if(MAPS.ridge.flags)MAPS.ridge.flags.forEach(f=>f.beam.visible=true);if(STORY){STORY.sk=null;STORY.revive=false;}}
function stAlly(tag,body,trim,side){return stPalSpawn(tag,body,trim,0,side);}
function stCount(S){return enemies.filter(e=>e.alive&&e!==S.core&&e!==S.echo).length;}
function stRemoveFoes(){for(const e of enemies.splice(0)){e.alive=false;scene.remove(e.m.g);}}
function stGuards(n){for(let k=0;k<n;k++){stHall(Math.random()<.65?'grunt':Math.random()<.5?'flyer':'rammer');const e=enemies[enemies.length-1];if(e.kind==='grunt'){e.m.mats[0].color.copy(lin(0x3a3f4a));e.m.mats[1].color.copy(lin(0xe9a23b));e.K=Object.assign({},e.K,{name:'公司守卫'});}}}
/* 残影：重复你 3 秒前的走位和开枪。走它没见过的路，它就卡住 */
function stEchoSpawn(S){const e=new Bot('grunt',new V3(0,0,-60),1);scene.remove(e.m.g);e.m=buildBot('grunt',{body:0xff8a3d,trim:0x8a4a20});e.m.own=e;if(e.m.label)e.m.label.visible=false;scene.add(e.m.g);
 e.still=true;e.K=Object.assign({},e.K,{name:'残影',score:500});e.hp=e.maxhp=1e9;enemies.push(e);S.echo=e;S.ehp=1500;S.hist=[];S.stun=0;S.cool=4;S.efire=2;S.ammo=null;}
function stEchoTick(S,dt){const e=S.echo;if(!e)return;const now_=Game.t,H=S.hist;
 if(!e.alive){S.echo=null;return;}
 const res=WS.map(w=>w.mag).join(),fired=S.ammo!==null&&res!==S.ammo;S.ammo=res;
 H.push({t:now_,x:P.pos.x,y:P.pos.y,z:P.pos.z,f:fired});while(H.length&&now_-H[0].t>12)H.shift();
 S.cool-=dt;S.efire-=dt;
 if(S.stun>0){S.stun-=dt;e.m.mats[0].emissive.setRGB(Math.sin(now_*20)>0?.8:.1,0,0);
  if(S.stun<=0){S.ehp=e.hp;e.hp=e.maxhp=1e9;e.m.mats[0].emissive.setRGB(0,0,0);S.cool=3;}return;}
 let past=null,novel=99,seen=false;for(const q of H){const age=now_-q.t;if(age>=3)past=q;if(age>1.8){seen=true;const d=Math.hypot(q.x-P.pos.x,q.z-P.pos.z);if(d<novel)novel=d;}}
 if(past){e.pos.set(past.x,past.y,past.z);e.yaw=Math.atan2(P.pos.x-past.x,P.pos.z-past.z);e.m.g.position.copy(e.pos);
  if((past.f&&S.efire<=1.4)||S.efire<=0){S.efire=1.6;const a=new V3(e.pos.x,e.pos.y+1.1,e.pos.z),b=new V3(P.pos.x,P.pos.y+1.1,P.pos.z);if(a.distanceTo(b)<34&&!segBlocked(a,b)){tracer(a,b,lin(0xff8a3d));SND.gun('enemy',a);if(Math.random()<.65)hurtPlayer(7,a);}}}
 if(seen&&S.cool<=0&&novel>6){S.stun=3.5;e.hp=e.maxhp=S.ehp;banner('它没见过这条路','残影卡住了，打它');SND.klaxon();}}
/* 核心和五层护盾 */
function stCoreSpawn(S){const at=new V3(ST_CORE[0],0,ST_CORE[1]);const e=new Bot('grunt',at,1);scene.remove(e.m.g);e.m.g.visible=false;e.m.S*=3;e.still=true;e.K=Object.assign({},e.K,{name:'机房核心',score:2000});e.hp=e.maxhp=1e9;enemies.push(e);S.core=e;
 const g=new THREE.Group();g.position.copy(at);const dark=new THREE.MeshStandardMaterial({color:lin(0x1b2129),roughness:.5,metalness:.5}),eye=new THREE.MeshBasicMaterial({color:lin(0xffa62b)});
 const add=(m,w,h,d,x,y,z)=>{const o=new THREE.Mesh(boxGeo,m);o.scale.set(w,h,d);o.position.set(x,y,z);g.add(o);return o;};
 add(dark,2.2,3.4,2.2,0,1.9,0);add(eye,1.2,.45,.06,0,2.6,1.13);for(let k=0;k<4;k++)add(eye,1.7,.07,.06,0,.7+k*.35,1.12);
 S.shields=[];for(let k=0;k<5;k++){const m=new THREE.Mesh(new THREE.SphereGeometry(2.25+k*.22,24,16),new THREE.MeshBasicMaterial({color:lin(0x6fc8ff),transparent:true,opacity:.09,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.position.y=2;g.add(m);S.shields.push(m);}
 scene.add(g);S.props.push(g);S.coreG=g;S.sk=0;S.use=null;}
function stBreak(S){const m=S.shields.pop();if(m)S.coreG.remove(m);const p=new V3(ST_CORE[0],2.4,ST_CORE[1]+2);SND.boom(p);SND.klaxon();spark(p,50,null,lin(0x6fc8ff));flashLight(p,12,.6);P.shake=1.2;
 banner('我们记仇',ST_SKILL[S.sk].n.split(' · ')[0]+' 打碎了一层护盾');S.sk++;S.use=null;stRm('stDim');if(S.sk<5)stGuards(3+(S.sk>2?1:0));}
function stSkillUse(){const S=STORY;if(!S||S.ch!==6||!S.core||S.use||S.sk>4||Game.state!=='play'||P.dead||!S.ready)return;const k=ST_SKILL[S.sk];
 S.use={t:0,from:P.pos.clone()};stRm('stSkill');banner(k.n,k.d);SND.klaxon();
 if(S.sk===0){WS[0].mag=30;WS[0].res=240;}
 if(S.sk===2||S.sk===3)P.hp=P.maxhp||100;if(S.sk===3)S.revive=true;
 if(k.dim)st6El('stDim','position:fixed;inset:0;z-index:3;pointer-events:none;background:radial-gradient(circle at 50% 50%,transparent 30%,rgba(0,0,10,.82) 80%)');}
function stCoreTick(S,dt){const c=S.core,p=new V3(ST_CORE[0],0,ST_CORE[1]);c.pos.set(p.x,0,p.z);c.yaw=0;
 S.shields.forEach((m,i)=>{m.material.opacity=.08+Math.sin(Game.t*3+i)*.03;m.rotation.y+=dt*(.2+i*.07);});
 const u=S.use,k=ST_SKILL[S.sk];
 const dmg=1e9-c.hp;c.hp=c.maxhp=1e9;
 if(!u){S.ready=stCount(S)===0&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<16;
  if(S.ready&&!document.getElementById('stSkill')){const d=st6El('stSkill','position:fixed;left:50%;transform:translateX(-50%);bottom:27%;z-index:40;background:#e9a23b;color:#14181d;font:bold 15px sans-serif;padding:10px 18px;border-radius:6px;text-align:center;cursor:pointer;touch-action:none',k.n+'<div style="font-size:11px;font-weight:normal">点这里或按 B</div>');
   const go=ev=>{ev.preventDefault();ev.stopPropagation();stSkillUse();};d.addEventListener('pointerdown',go);d.addEventListener('touchstart',go);}
  if(!S.ready)stRm('stSkill');
  stGoal.textContent='目标：打破护盾（还剩 '+S.shields.length+' 层）'+(stCount(S)?'　先清掉守卫':S.ready?'':'　靠近核心');return;}
 u.t+=dt;
 if(S.sk===1){const tx=p.x,tz=p.z+3.2,q=Math.min(1,u.t/.8);P.pos.x=lerp(u.from.x,tx,q);P.pos.z=lerp(u.from.z,tz,q);P.pos.y=Math.max(0,u.from.y*(1-q));P.shake=.6;if(q>=1)stBreak(S);return;}
 if(S.sk===2||S.sk===3){if(u.t>1.4)stBreak(S);return;}
 u.dmg=(u.dmg||0)+dmg;stGoal.textContent='目标：朝核心开火 '+Math.min(100,Math.floor(u.dmg/k.need*100))+'%　剩 '+Math.max(0,Math.ceil(k.t-u.t))+' 秒';
 if(u.dmg>=k.need)stBreak(S);else if(u.t>k.t){S.use=null;stRm('stDim');banner('差一点',k.n+' 可以再用一次');}}
/* 结尾大屏幕上的老板照片 */
function stBossImg(){try{return 'data:image/jpeg;base64,'+JSON.parse($('bimg').textContent).a;}catch(e){return '';}}
function stScreen(S){const img=new Image();img.onload=()=>{if(STORY!==S)return;const [c,x]=mkC(512,576);x.drawImage(img,0,0,512,576);const m=new THREE.Mesh(new THREE.PlaneGeometry(5.8,6.5),new THREE.MeshBasicMaterial({map:tex(c,1,1,true),fog:false}));m.position.set(0,7.7,-77.6);scene.add(m);S.props.push(m);S.screenM=m;};img.src=stBossImg();
 P.yaw=0;P.pitch=.3;P.pos.set(0,0,-64);S.scr=0;}
function stScreenTick(S,dt){S.scr+=dt;P.yaw=0;P.pitch+=(.3-P.pitch)*Math.min(1,dt*3);if(S.screenM)S.screenM.visible=S.scr>1.2||Math.sin(S.scr*40)>0;
 if(S.scr>3&&!document.getElementById('stScreen'))st6El('stScreen','position:fixed;inset:0;z-index:30;pointer-events:none;background:#05070a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#e9a23b;font:bold 20px sans-serif;letter-spacing:4px;transition:background 1.6s',
  '<img src="'+stBossImg()+'" style="max-height:70vh;max-width:86vw;box-shadow:0 0 40px rgba(233,162,59,.35)"><div>正在重置……</div>');
 const o=document.getElementById('stScreen');if(o&&S.scr>7){o.style.background='#fff';o.firstChild.style.display='none';o.lastChild.style.display='none';}
 if(S.scr>9&&!S.aud)storyStep();}
/* 重置回码头 */
function stReset6(S){stRemoveFoes();S.echo=S.core=null;for(const a of S.pals)scene.remove(a.g);for(const o of S.props)scene.remove(o);S.props=[];S.pals=[];
 for(const q of debris.splice(0))scene.remove(q.m);for(const q of pickups.splice(0))scene.remove(q.g||q.m);
 setWorld('yard',false);P.pos.set(0,0,13);P.yaw=0;P.pitch=0;P.vel.set(0,0,0);P.hp=P.maxhp||100;Game.wave=0;
 S.pals=[stPalSpawn('阿灯',0xd97757,0x5a6140,0xffd860,2)];const a=S.pals[0];a.g.position.copy(freeSpot(new V3(.8,0,8.5)));a.g.rotation.y=0;a.stay=true;
 const o=document.getElementById('stScreen');if(o){o.style.transition='opacity 2.5s';o.style.opacity='0';setTimeout(()=>o.remove(),2700);}}
function stSea(S){S.sea=0;stLampHud(false);st6El('stSea','position:fixed;inset:0;z-index:30;overflow:hidden;background:linear-gradient(#27305c 0%,#c96a55 42%,#f4b56a 55%,#23506e 55.2%,#0e2436 100%);opacity:0;transition:opacity 2.5s;color:#fff3dc;font-family:sans-serif;text-align:center',
  '<div style="position:absolute;left:50%;top:55%;width:16vmin;height:8vmin;transform:translate(-50%,-100%);border-radius:16vmin 16vmin 0 0;background:#ffdf9a"></div>'+
  '<div style="position:absolute;left:0;right:0;bottom:0;height:14%;background:#1a1410"></div>'+
  [-7,4].map((x,i)=>'<div style="position:absolute;left:calc(50% + '+x+'vmin);bottom:14%;width:7vmin;height:6vmin;background:#d97757">'+(i===0?'<i style="position:absolute;left:44%;top:-2.4vmin;width:1.4vmin;height:1.4vmin;border-radius:50%;background:#ffd860;box-shadow:0 0 3vmin 1.4vmin rgba(255,216,96,.7)"></i>':'')+'</div>').join('')+
  '<div style="position:absolute;top:12%;left:0;right:0;font-size:34px;font-weight:bold;letter-spacing:8px">货柜突击</div><div style="position:absolute;top:22%;left:0;right:0;font-size:14px;line-height:2.1;opacity:.9">剧情模式 · 完<br>橙七　阿灯　赤鹰　磐石<br>老稳　滑铲王　大饼　小绿<br>Misanthropic 为虚构公司</div>');
 requestAnimationFrame(()=>{const d=document.getElementById('stSea');if(d)d.style.opacity='1';});}
function stCh6(S,dt,c){
 if(c.breach){if(S.q6>0){if(S.t<=0&&enemies.length<5){S.q6--;stGuards(1);S.t=1.3;}}stGoal.textContent='目标：'+c.goal+'（机房方向）';stGoal.style.display='block';if(!S.q6&&!enemies.length&&P.pos.z<-44)storyStep();return true;}
 if(c.echo){stEchoTick(S,dt);stGoal.textContent=S.echo&&S.stun>0?'目标：它卡住了，打它':'目标：打掉残影（走它没见过的路，让它卡住）';stGoal.style.display='block';
  if(S.echo){stBar.firstChild.textContent='残影';stBar.style.display='block';stBar.querySelector('i').style.width=Math.max(0,(S.stun>0?S.echo.hp:S.ehp)/1500*100)+'%';}else{stBar.style.display='none';storyStep();}return true;}
 if(c.core){stGoal.style.display='block';stCoreTick(S,dt);if(S.sk>=5){stRm('stSkill');S.coreG.visible=false;const i=enemies.indexOf(S.core);if(i>=0)enemies.splice(i,1);S.core=null;const p=new V3(ST_CORE[0],2,ST_CORE[1]);SND.boom(p);spark(p,60,null,lin(0xffa62b));flashLight(p,16,.8);storyStep();}return true;}
 if(c.plug){const d=Math.hypot(P.pos.x-ST_CORE[0],P.pos.z-ST_CORE[1]);S.hurtT-=dt;if(P.hp<S.hp0-.5)S.hurtT=.9;S.hp0=P.hp;
  if(d<3.5)S.plug=S.hurtT>0?Math.max(0,S.plug-dt*1.5):S.plug+dt;else S.plug=Math.max(0,S.plug-dt*.5);
  if(S.t<=0&&enemies.length<5){stGuards(1);S.t=2.4;}
  stGoal.textContent=d<3.5?(S.hurtT>0?'被打断！进度回退':'目标：拔插头 ')+Math.floor(S.plug/20*100)+'%':'目标：到插头那儿（绿色光柱）';stGoal.style.display='block';
  if(S.plug>=20){stRemoveFoes();storyStep();}return true;}
 if(c.walk){const a=S.pals[0],d=Math.hypot(P.pos.x,P.pos.z+17);a.stay=false;stGoal.textContent='和阿灯走到海边';stGoal.style.display='block';if(S.mark)S.mark.visible=true;if(d<3.5)storyStep();return true;}
 if(c.sea){S.sea+=dt;if(S.sea>10){storyStep();}return true;}
 return false;}
function stRefill(){WS[0].res=240;WS[1].res=96;P.hp=Math.min(P.maxhp||100,P.hp+40);}
function storyStep(){const S=STORY,CH=ST_CH[S.ch],c=CH.steps[++S.i];S.t=0;S.line=-1;stSubHide();stGoal.style.display='none';
 if(!c){storyDone();return;}
 if(c.to){S.mark=stBeacon(c.to[0],c.to[1],0x7dff6a);S.amb=c.amb.slice();S.d0=Math.hypot(P.pos.x-c.to[0],P.pos.z-c.to[1]);banner('第 '+S.ch+' 章 · '+CH.name,c.goal);}
 if(c.z){S.zq=c.z;Game.wave++;stRefill();supplyDrop();banner('第 '+S.ch+' 章 · '+CH.name,c.goal);SND.klaxon();}
 if(c.mom){Game.wave++;stRefill();supplyDrop();S.momOn=false;S.slide=false;}
 if(c.clear){S.q4=9;S.t=1;Game.wave++;S.mark=stBeacon(ST_SPOT[0],ST_SPOT[1],0x7dff6a);banner('第 4 章 · 过站',c.goal);SND.klaxon();}
 if(S.ch===4&&c.say&&c.say[0]===3)stSit(S);
 if(c.shelter){Game.wave++;S.in4=false;stRefill();supplyDrop();S.storm=true;S.bark=[5];S.mark.visible=true;S.mark.position.set(ST_SHELTER[0],7,ST_SHELTER[1]);banner('沙尘暴来袭','进屋，室外会持续掉血');SND.klaxon();}
 if(S.ch===4&&c.say&&c.say[0]===6){const B=RAIL.bars[0];B.tr=B.tracks[0];B.dir=1;B.g.position.set(-130,0,B.tr.z);B.g.rotation.y=0;B.state='warn';SND.klaxon();}
 if(c.train)S.wait4=0;
 if(c.blue){S.q5=c.blue.slice();S.t=.5;Game.wave++;stRefill();supplyDrop();banner('第 5 章 · 雪山',c.goal);SND.klaxon();}
 if(c.rescue){S.q5=c.rescue.slice();S.t=2;Game.wave++;stRefill();supplyDrop();S.rs=0;S.rt=0;S.bark=[];S.w=stWounded();const m=S.pals[1];m.stay=true;banner('有人倒下了',c.goal);SND.klaxon();}
 if(c.boss5){const x=freeSpot(new V3(0,0,-58));const m=stPalSpawn('磐石',0x3f78c8,0x26344d,0,2.6);m.g.position.copy(x);STORY.pals.push(m);}
 if(S.ch===6){
  if(c.breach){S.q6=c.breach;S.t=.5;Game.wave++;stRefill();supplyDrop();banner('第 6 章 · 断线',c.goal);SND.klaxon();}
  if(c.echo){Game.wave++;stRefill();supplyDrop();stEchoSpawn(S);banner('它在学你','残影会重复你 3 秒前的动作');SND.klaxon();}
  if(c.core){Game.wave++;stRefill();supplyDrop();stCoreSpawn(S);banner('护盾五层','靠近核心，用他们的招');SND.klaxon();}
  if(c.plug){Game.wave++;stRefill();supplyDrop();S.plug=0;S.hurtT=0;S.hp0=P.hp;S.t=1;S.mark=stBeacon(ST_CORE[0],ST_CORE[1],0x7dff6a);banner('插头在那儿','站在光柱里拔掉它');SND.klaxon();}
  if(c.screen){stRemoveFoes();if(S.mark)S.mark.visible=false;stScreen(S);}
  if(c.reset){stReset6(S);S.mark=null;}
  if(c.walk){S.mark=stBeacon(0,-17,0xffd860);}
  if(c.sea){if(S.mark)S.mark.visible=false;stSea(S);}}
 if(c.last){S.storm=false;Game.wave++;S.q=['grunt','grunt','flyer','grunt'];S.t=0;}
 if(c.wave){if(!c.wave.length)return;Game.wave++;S.q=c.wave.slice();S.needBoss=!!c.boss;banner('第 '+S.ch+' 章 · '+CH.name,c.goal);SND.klaxon();WS[0].res=240;WS[1].res=96;if(Game.wave>1){supplyDrop();stRefill();}}
 if(c.go){const a=MAPS.sand.sites[0].c;S.mark=stBeacon(a.x,a.z,0x7dff6a);S.amb=[[.15,['grunt','grunt','grunt'],ST_A],[.55,['grunt','grunt','flyer'],ST_A]];S.d0=Math.hypot(P.pos.x-a.x,P.pos.z-a.z);banner('第 2 章 · 插盘',c.goal);}
 if(c.hold){const st=MAPS.sand.sites[0];S.prog=0;S.spawnT=2.5;S.ev=0;S.bark=[];Game.wave++;stRefill();supplyDrop();
  const d=virusMesh.clone();d.visible=true;d.position.set(st.c.x,1.12,st.c.z);scene.add(d);S.props.push(d);st.setState('infected');
  const w=S.pals[1];if(w){w.g.position.copy(freeSpot(new V3(st.c.x,0,st.c.z+1.3)));w.g.rotation.y=Math.PI;w.stay=true;}
  banner('插盘完成','守住病毒盘');SND.klaxon();}}
// 守盘：只有待在盘附近进度才走；中途插播台词和老稳的结局
function stHold(S,dt){const st=MAPS.sand.sites[0],near=Math.hypot(P.pos.x-st.c.x,P.pos.z-st.c.z)<10,NEED=60;
 if(near)S.prog=Math.min(NEED,S.prog+dt);
 stGoal.textContent=near?'目标：守住病毒盘　读取 '+Math.floor(S.prog/NEED*100)+'%':'超出范围，读取暂停（回到绿色光柱附近）';stGoal.style.display='block';
 S.spawnT-=dt;const cap=S.prog<30?4:5;if(S.spawnT<=0&&enemies.length<cap){S.spawnT=S.prog<30?3.2:2.6;const r=Math.random();stSpawn(S.prog<18||r<.6?'grunt':r<.82?'flyer':'rammer',ST_B);}
 if(S.ev===0&&S.prog>=20){S.ev=1;S.bark=[7,8];SND.klaxon();}
 else if(S.ev===1&&!S.bark.length&&!S.aud&&S.t<=0){S.ev=2;const w=S.pals[1];if(w)stDown(w);banner('病毒盘警报','老稳倒下了');SND.klaxon();stSpawn('rammer',ST_B);S.bark=[9,10];S.t=1.6;}
 if(S.prog>=NEED&&S.ev===2&&!S.bark.length&&!S.aud){st.setState('destroyed');storyStep();banner('读取完成',CH_GOAL4);}}
// 等当前这句配音放完
function stWaitAud(S){if(S.aud){if(stAud.ended){S.aud=false;S.t=.4;}else if(S.t>-8)return true;else S.aud=false;}return false;}
function storyTick(dt){const S=STORY;Game.breakT=0;if(S.done)return;const CH=ST_CH[S.ch];
 if(S.i<0){if(S.ch===2){P.pos.set(-1,0,15);P.yaw=0;P.pos.y=groundAt(-1,15,.3,9,0);const st=MAPS.sand.sites[0];st.group.visible=true;st.setState('normal');boxes.push(...st.boxes);rebuildNav();}
  if(S.ch===6){P.pos.set(0,0,-29);P.yaw=0;MAPS.ridge.flags.forEach(f=>f.beam.visible=false);stLampHud(true);S.last=0;}
  if(S.ch===5){P.pos.set(0,0,-29);P.yaw=0;P.pos.y=groundAt(0,-29,.3,1,1);MAPS.ridge.flags.forEach(f=>f.beam.visible=false);S.last=0;}
  if(S.ch===4){P.pos.set(0,0,68);P.yaw=-Math.PI/2;P.pos.y=groundAt(0,68,.3,1,1);MAPS.rail.flags.forEach(f=>f.beam.visible=false);stTrainOff();S.last=0;}
  if(S.ch===3){P.pos.set(0,0,24);P.yaw=0;S.last=0;stHostSpawn(-22,0);}
  S.pals=[stPalSpawn('阿灯',0xd97757,0x5a6140,0xffd860,2.6)];if(S.ch===6){S.pals.forEach(a=>scene.remove(a.g));S.pals=[stAlly('磐石',0x3f78c8,0x26344d,2.6),stAlly('蓝队',0x3f78c8,0x26344d,-2.6),stAlly('红队',0xd97757,0x5a6140,0)];}
  if(S.ch===2)S.pals.push(stPalSpawn('老稳',0xc46a48,0x8a8f98,0,-2.6));
  if(S.ch===3)S.pals.push(stPalSpawn('滑铲王',0xd97757,0x2f6f9a,0,-2.6),stPalSpawn('小绿',0xcf7a52,0x3f9a55,0,0));
  if(S.ch===4)S.pals.push(stPalSpawn('大饼',0xd97757,0x9a7a3a,0,-2.6),stPalSpawn('小绿',0xcf7a52,0x3f9a55,0,0));
  if(S.ch===5)S.pals.push(stPalSpawn('小绿',0xcf7a52,0x3f9a55,0,-2.6));
  S.t0=Game.t;banner('第 '+S.ch+' 章 · '+CH.place,CH.name);S.i=0;S.line=-1;S.t=2.2;return;}
 if(S.ch===6&&CH.steps[S.i]&&CH.steps[S.i].screen)stScreenTick(S,dt);
 for(const a of S.pals){if(!(S.slide&&a===S.pals[1]))stPal(S,a,dt);}if(S.ch===3){stMedic(S,dt);stHostTick(S,dt);stReviveTick(S,dt);}
 if(S.ch===4){stMedic(S,dt);stStorm(S,dt);stTrainTick(S,dt);}const c=CH.steps[S.i];S.t-=dt;
 if(c.say){if(stWaitAud(S))return;
  if(S.t<=0){const n=c.say[++S.line];if(!n){if(c.screen){S.line--;return;}if(c.shot)stShot(S);storyStep();if(c.shot){S.t=2.2;banner('冷枪','阿灯倒下了');}return;}if(n===15){const a=S.pals[0];if(a.lamp){a.g.remove(a.lamp);a.lamp=null;}stLampHud(true);}S.t=stLine(n);}return;}
 // 战斗中插播的台词
 if(!stWaitAud(S)&&S.t<=0){if(S.bark.length)S.t=stLine(S.bark.shift());else stSubHide();}
 if(S.ch===4&&stCh4(S,dt,c))return;
 if(S.ch===5&&stCh5(S,dt,c))return;
 if(S.ch===6&&stCh6(S,dt,c))return;
 if(c.to){const d=Math.hypot(P.pos.x-c.to[0],P.pos.z-c.to[1]);stGoal.textContent='目标：'+c.goal+'（绿色光柱，还有 '+Math.round(d)+' 米）';stGoal.style.display='block';
  if(S.amb.length&&1-d/S.d0>=S.amb[0][0]){const n=S.amb.shift()[1];for(let k=0;k<n;k++)stInfected();}
  if(d<4)storyStep();return;}
 if(c.z){stGoal.textContent='目标：'+c.goal;stGoal.style.display='block';if(S.zq){if(S.t<=0&&enemies.length<5){S.zq--;stInfected();S.t=1.2;}return;}if(!enemies.length)storyStep();return;}
 if(c.mom){stMom(S,dt);return;}
 if(c.go){const a=MAPS.sand.sites[0].c,d=Math.hypot(P.pos.x-a.x,P.pos.z-a.z);stGoal.textContent='目标：'+c.goal+'（绿色光柱，还有 '+Math.round(d)+' 米）';stGoal.style.display='block';
  if(S.amb.length&&1-d/S.d0>=S.amb[0][0]){const g=S.amb.shift();for(const k of g[1])stSpawn(k,g[2]);}
  if(d<4.5){storyStep();}return;}
 if(c.hold){stHold(S,dt);return;}
 stGoal.textContent='目标：'+c.goal;stGoal.style.display='block';
 if(S.q.length){if(S.t<=0){if(S.ch===4){S.q.shift();stGuard(P.pos.x,P.pos.z);}else if(S.ch===5)stHall(S.q.shift());else spawnBot(S.q.shift());S.t=1;}return;}
 if(S.needBoss){S.needBoss=false;spawnBot('rammer');const e=enemies[enemies.length-1];e.m.g.scale.setScalar(1.5);e.m.S*=1.5;e.hp=e.maxhp=e.maxhp*8;S.boss=e;S.half=false;banner('头目出现','回收主管');return;}
 const b=S.boss;if(b){if(b.alive){stBar.firstChild.textContent='回收主管';stBar.style.display='block';stBar.querySelector('i').style.width=Math.max(0,b.hp/b.maxhp*100)+'%';
   if(!S.half&&b.hp<b.maxhp*.5){S.half=true;spawnBot('grunt');spawnBot('flyer');banner('回收主管','呼叫增援');SND.klaxon();}}
  else{S.boss=null;stBar.style.display='none';}}
 if(!enemies.length)storyStep();}
function storyStart(ch){if(Game.state!=='menu')return;stCh=ch||1;document.querySelector('#modes [data-m="surv"]').click();setDuMap(ST_CH[stCh].map);storyReset();
 const v=stVoice()['s'+stCh+'_01'];if(v){stAud.src='data:audio/mpeg;base64,'+v.a;stAud.muted=true;stAud.play().then(()=>{stAud.pause();stAud.muted=false;}).catch(()=>{stAud.muted=false;});}
 start();}
function storyIntro(done){if(inCine||Game.state!=='menu')return;inCine=true;initAudio();
 const img=JSON.parse($('iimg').textContent),vo=$('ivo')?JSON.parse($('ivo').textContent):{};
 const box=document.createElement('div');box.style.cssText='position:fixed;inset:0;z-index:60;background:#000;overflow:hidden;color:#fff';
 box.innerHTML='<div data-bg style="position:absolute;inset:0"></div><div style="position:absolute;left:0;right:0;top:0;height:8%;background:#000"></div><div style="position:absolute;left:0;right:0;bottom:0;height:19%;background:#000;display:flex;align-items:center;justify-content:center"><div data-cap style="max-width:min(820px,90vw);text-align:center;font-size:clamp(14px,2.4vw,22px);line-height:1.6;letter-spacing:1px"></div></div><button type="button" data-skip style="position:absolute;right:14px;top:14px;padding:6px 14px;background:rgba(0,0,0,.55);color:#fff;border:1px solid rgba(255,255,255,.5);border-radius:3px;font-size:13px;cursor:pointer">跳过动画</button>';
 document.body.appendChild(box);const bg=box.querySelector('[data-bg]'),cap=box.querySelector('[data-cap]'),btn=box.querySelector('[data-skip]');
 let i=-1,tm=null,ended=false;
 const finish=()=>{if(!inCine)return;inCine=false;clearTimeout(tm);stAud.onended=null;stAud.pause();removeEventListener('keydown',key,true);box.remove();done();};
 const key=e=>{if(e.code==='Enter'||e.code==='Escape'){e.preventDefault();e.stopPropagation();finish();}};
 const next=()=>{clearTimeout(tm);stAud.onended=null;const s=INTRO[++i];
  if(!s){ended=true;btn.textContent='开始第 1 章';btn.style.cssText+=';top:auto;bottom:26%;right:50%;transform:translateX(50%);font-size:18px;padding:10px 30px;background:#d97757;border-color:#d97757';return;}
  const d=document.createElement('div');d.style.cssText='position:absolute;inset:0;background:url(data:image/jpeg;base64,'+img[s[0]]+') center/cover;opacity:0;transition:opacity .9s;filter:'+(s[2]||'none');bg.appendChild(d);
  const v=vo['v0_'+String(i+1).padStart(2,'0')],dur=v?v.d:2+s[1].length*.17;
  if(d.animate)d.animate([{transform:'scale(1.02)'},{transform:'scale(1.15) translateX('+(i%2?-1.5:1.5)+'%)'}],{duration:(dur+1.6)*1000,fill:'forwards'});
  requestAnimationFrame(()=>requestAnimationFrame(()=>{d.style.opacity=1;}));while(bg.children.length>2)bg.firstChild.remove();
  cap.textContent=s[1];
  if(v){stAud.src='data:audio/mpeg;base64,'+v.a;stAud.muted=false;stAud.volume=Math.min(1,+$('vol').value+.2);stAud.onended=()=>{tm=setTimeout(next,500);};tm=setTimeout(next,(dur+6)*1000);stAud.play().catch(()=>{clearTimeout(tm);tm=setTimeout(next,dur*1000);});}
  else tm=setTimeout(next,dur*1000);};
 btn.addEventListener('click',finish);addEventListener('keydown',key,true);next();}
function updateWaves(dt){
 if(PUSH){pushTick(dt);return;}
 if(Game.dev){devTick(dt);return;}
 if(STORY&&!NET.coop&&Game.mode==='surv'){storyTick(dt);return;}
 if(NET.coop){coopTick(dt);if(NET.role==='guest')return;if(NET.inGame&&!NET.over&&P.dead&&!NET.gAlive){coopOver();return;}}
 if(Game.mode==='demo'){updateDemo(dt);return;}
 if(ADV){advTick(dt);return;}
 if(Game.breakT>0){Game.breakT-=dt;if(Game.breakT<=0)nextWave();return;}
 if(Game.bonus){Game.bonusT-=dt;if(enemies.length===0||Game.bonusT<=0)endBonus();return;}
 if(Game.queue.length){Game.spawnT-=dt;const cap=Math.min(4+Game.wave,10);if(Game.spawnT<=0&&enemies.length<cap){spawnBot(Game.queue.pop());Game.spawnT=rand(.8,1.6);}}
 else if(enemies.length===0&&Game.wave>0){Game.breakT=9;banner('清场完毕','第 '+Game.wave+' 波已击退');supplyDrop();}
}
function devApply(e){const B=KIND[e.kind],v=e.dv,l=v.lv-1,dm=(1+l*.1)*v.dmg;
 e.K=Object.assign({},B,{speed:(B.speed||0)*(1+l*.04)*v.spd,acc:Math.min(1,(B.acc||0)*(1+l*.05)),dmg:B.dmg&&[B.dmg[0]*dm,B.dmg[1]*dm]});
 e.dmgX=dm;const f=e.maxhp?e.hp/e.maxhp:1;e.maxhp=(B.hp||100)*(1+l*.15)*v.hp;e.hp=e.maxhp*Math.max(0,Math.min(1,f));
 e.m.g.scale.setScalar(v.size);e.m.S=e.m.S0*v.size;}
function devMake(kind,pos,yaw,v){const e=new Bot(kind,pos,1,kind==='grunt'&&(devN++%2)?{vrm:1}:undefined);e.dv=Object.assign({lv:1,hp:1,spd:1,dmg:1,size:1,ai:false,pose:'stand'},v);
 e.m.S0=e.m.S;e.home=pos.clone();e.yaw=yaw;if(kind==='bare'){e.pos.y=e.base=pos.y+1;}devApply(e);e.hp=e.maxhp;e.m.g.position.copy(e.pos);e.m.g.rotation.y=yaw;enemies.push(e);return e;}
function devDrop(e){e.alive=false;scene.remove(e.m.g);e.jet&&e.jet.stop();const i=enemies.indexOf(e);if(i>=0)enemies.splice(i,1);if(DEV.sel===e)DEV.sel=null;}
/* 按新设置重新造一遍（切换 VRM 时用） */
function devRebuild(){const old=enemies.slice(),sel=DEV.sel;for(const e of old){devDrop(e);const n=devMake(e.kind,e.pos,e.yaw,e.dv);n.home=e.home;if(sel===e)DEV.sel=n;}}
/* 准星指着的地面点 */
function devAim(){const o=camera.getWorldPosition(new V3()),d=new V3(0,0,-1).applyQuaternion(camera.quaternion),h=hitscan(o,d,60);
 let p=h.p?h.p.clone():o.clone().addScaledVector(d,6);if(h.n&&h.type!=='enemy')p.addScaledVector(h.n,.45);
 if(Math.hypot(p.x-o.x,p.z-o.z)>30||h.type==='none')p.set(o.x-Math.sin(P.yaw)*4,p.y,o.z-Math.cos(P.yaw)*4);
 p.x=clamp(p.x,1-MAPR,MAPR-1);p.z=clamp(p.z,1-MAPR,MAPR-1);p.y=groundAt(p.x,p.z,.3,Math.max(0,p.y)+.3,.6);return p;}
function devPick(){const o=camera.getWorldPosition(new V3()),d=new V3(0,0,-1).applyQuaternion(camera.quaternion);let best=null,bs=.96;
 for(const e of enemies){const v=e.eye().add(new V3(0,-.5,0)).sub(o),s=v.normalize().dot(d);if(s>bs){bs=s;best=e;}}
 if(best)DEV.sel=best;else feed('准星附近没有人机');}
/* 每个人机每帧：返回 true 表示 AI 关着，原来的逻辑跳过 */
function devBot(e,dt){const v=e.dv;if(!v)return false;const m=e.m,vr=m.vrm;
 if(vr){vr.crouch=v.pose==='crouch';vr.slide=v.pose==='slide';}
 if(DEV.ai&&v.ai){if(!vr)m.g.scale.y=v.size;return false;}
 e.vel.set(0,0,0);e.burst=0;e.state='move';e.sl=false;
 if(e.kind!=='flyer'&&e.kind!=='bare'){const gy=groundAt(e.pos.x,e.pos.z,.3,e.pos.y,.6);if(e.pos.y>gy+.02){e.vy=(e.vy||0)-18*dt;e.pos.y=Math.max(gy,e.pos.y+e.vy*dt);}else{e.vy=0;e.pos.y=gy;}}
 m.g.position.copy(e.pos);m.g.rotation.y=e.yaw;if(!vr){m.g.scale.y=v.size*(v.pose==='stand'?1:v.pose==='crouch'?.7:.5);m.legL.rotation.x=m.legR.rotation.x=0;}
 if(m.flames)m.flames.forEach(f=>f.visible=e.kind==='flyer');
 if(e.flash>0){e.flash-=dt;const c=Math.max(e.flash,0)*10;m.mats.forEach(mt=>mt.emissive.setRGB(c,c*.9,c*.8));}
 return true;}
function devTick(dt){Game.breakT=0;Game.queue=[];
 if(DEV.inf){WEAP.forEach((w,i)=>{if(w.mag){WS[i].res=w.res;}});if(P.nades.frag<2)P.nades.frag=2;if(P.nades.molo<1)P.nades.molo=1;}
 if(DEV.god&&!P.dead)P.hp=P.maxhp||100;
 /* 记住活着的，死掉的按需要原地复活 */
 for(const e of DEV.live||[])if(!e.alive){if(DEV.sel===e)DEV.sel=null;if(DEV.respawn)devDead.push({t:Game.t+3,kind:e.kind,pos:e.home,yaw:e.yaw,v:e.dv});}
 for(let i=devDead.length-1;i>=0;i--)if(Game.t>=devDead[i].t){const q=devDead.splice(i,1)[0];devMake(q.kind,q.pos,q.yaw,q.v);}
 DEV.live=enemies.slice();
 const s=DEV.sel;if(s&&s.alive){if(!devRing.parent)scene.add(devRing);devRing.position.set(s.pos.x,groundAt(s.pos.x,s.pos.z,.3,s.pos.y,.6)+.03,s.pos.z);}else if(devRing.parent)scene.remove(devRing);
 DEV.t-=dt;if(DEV.t<=0){DEV.t=.25;devInfo();const w=$('waveN');if(w)w.textContent='开发模式';const l=$('waveLeft');if(l)l.textContent='人机 '+enemies.length;}}
/* ---------- 面板 ---------- */
function devUI(){if($('devBtn'))return;
 const css=document.createElement('style');css.textContent='#devBtn{position:fixed;left:150px;top:10px;z-index:60;padding:8px 14px;border-radius:8px;border:1px solid #6dff8a;background:rgba(10,30,16,.75);color:#bfffcc;font:14px sans-serif}'+
 '#devPanel{position:fixed;right:8px;top:8px;bottom:8px;width:min(330px,62vw);z-index:61;overflow:auto;background:rgba(14,18,22,.94);border:1px solid #3a4652;border-radius:10px;padding:10px;color:#e8eef4;font:13px sans-serif;touch-action:pan-y}'+
 '#devPanel h4{margin:12px 0 6px;font-size:13px;color:#9fd8ff}#devPanel button{margin:0 5px 5px 0;padding:8px 10px;border-radius:7px;border:1px solid #475563;background:#222b33;color:#e8eef4;font:inherit}#devPanel button.on{background:#1f6b3a;border-color:#6dff8a}'+
 '#devPanel .dr{display:flex;align-items:center;gap:6px;margin:4px 0}#devPanel .dr span{width:52px}#devPanel .dr b{min-width:58px;text-align:center}#devPanel .dr button{margin:0;min-width:38px}#start{-webkit-touch-callout:none;user-select:none;-webkit-user-select:none}';
 document.head.appendChild(css);
 const b=document.createElement('button');b.id='devBtn';b.type='button';b.textContent='开发面板';b.hidden=true;document.body.appendChild(b);
 const p=document.createElement('div');p.id='devPanel';p.hidden=true;document.body.appendChild(p);
 for(const el of [b,p])for(const n of ['touchstart','touchmove','touchend','pointerdown','pointerup','mousedown','mouseup','wheel'])el.addEventListener(n,ev=>ev.stopPropagation(),{passive:true});
 b.addEventListener('click',ev=>{ev.stopPropagation();devOpen(!DEV.open);});p.addEventListener('click',ev=>{ev.stopPropagation();const t=ev.target.closest('button');if(t)devAct(t.dataset.a,t.dataset.v);});}
function devOpen(on){DEV.open=on;$('devPanel').hidden=!on;IN.fire=IN.ads=false;if(on){devDraw();if(document.pointerLockElement)document.exitPointerLock();}else if(!isTouch&&Game.state==='play')requestLock();}
function devDraw(){const p=$('devPanel'),top=p.scrollTop,btn=(a,v,n,on)=>'<button type="button" data-a="'+a+'" data-v="'+v+'"'+(on?' class="on"':'')+'>'+n+'</button>',s=DEV.sel&&DEV.sel.alive?DEV.sel:null;
 const row=(n,k,txt)=>'<div class="dr"><span>'+n+'</span>'+btn(k,-1,'−')+'<b>'+txt+'</b>'+btn(k,1,'+')+'</div>';
 let h=btn('close','','关闭面板')+'<h4>全局</h4>'+btn('ai','','AI 总开关',DEV.ai)+btn('god','','我无敌',DEV.god)+btn('inf','','弹药无限',DEV.inf)+btn('respawn','','人机自动复活',DEV.respawn)+btn('vrm','','VRM 模型',!!VSET.on)+
  '<h4>摆放（放在准星指的地方）</h4>'+Object.entries(DEV_KIND).map(([k,n])=>btn('kind',k,n,DEV.kind===k)).join('')+'<br>'+btn('place','','放一个')+btn('line','','放一排 5 个')+btn('clear','','清空')+
  '<h4>选中的人机</h4>'+btn('pick','','选准星指着的')+btn('next','','换下一个')+'<div data-dinfo style="margin:4px 0;opacity:.85"></div>';
 if(s){const v=s.dv;h+=btn('sai','','AI',v.ai)+btn('move','','挪到准星处')+btn('face','','面向我')+btn('turn','','转 45°')+
  row('等级','lv',v.lv)+row('血量','hp','×'+v.hp)+row('速度','spd','×'+v.spd)+row('伤害','dmg','×'+v.dmg)+row('体型','size','×'+v.size)+
  Object.entries(DEV_POSE).map(([k,n])=>btn('pose',k,n,v.pose===k)).join('')+'<br>'+btn('heal','','回满血')+btn('kill','','击杀')+btn('del','','删除')+btn('all','','套用给全部');}
 h+='<h4>拿武器</h4>'+[['0','主武器'],['1','手枪'],['2','匕首'],['3','棒球棍'],['4','工兵铲']].map(([k,n])=>btn('wp',k,n,P.cur===+k)).join('')+'<br>'+Object.entries(PRIM).map(([k,q])=>btn('prim',k,q.n,LD.prim===k)).join('')+
  '<div style="opacity:.6;margin-top:8px">电脑快捷键：` 开关面板，P 放置，O 选中，Delete 删除</div>';
 p.innerHTML=h;p.scrollTop=top;devInfo();}
function devInfo(){const el=document.querySelector('[data-dinfo]');if(!el)return;const s=DEV.sel;
 el.textContent=s&&s.alive?DEV_KIND[s.kind]+' · 血量 '+Math.ceil(s.hp)+'/'+Math.ceil(s.maxhp)+' · AI '+(s.dv.ai?(DEV.ai?'开':'开（总开关关着）'):'关'):'还没选';}
function devGive(i){if(i===3)P.hasBat=true;if(i===4)P.hasShovel=true;switchTo(i);}
function devAct(a,v){const s=DEV.sel&&DEV.sel.alive?DEV.sel:null,step=(k,d,lo,hi)=>{s.dv[k]=Math.round(Math.max(lo,Math.min(hi,s.dv[k]+d*+v))*100)/100;devApply(s);};
 if(a==='close')return devOpen(false);
 if(a==='ai'||a==='god'||a==='inf'||a==='respawn'){DEV[a]=!DEV[a];if(a==='ai'&&DEV.ai&&!enemies.some(e=>e.dv.ai))feed('总开关已开，再把单个人机的 AI 打开');}
 else if(a==='vrm'){VSET.on=VSET.on?0:1;document.querySelectorAll('[data-von]').forEach(i=>{i.checked=!!VSET.on;});VSET.live=VSET.on;if(typeof vrmLatch==='function'){vrmLatch();vrmClear();}devRebuild();}
 else if(a==='kind')DEV.kind=v;
 else if(a==='place'){const p=devAim();DEV.sel=devMake(DEV.kind,p,devFace(p));}
 else if(a==='line'){const p=devAim(),rx=Math.cos(P.yaw),rz=-Math.sin(P.yaw);for(let i=-2;i<=2;i++){const q=p.clone();q.x+=rx*i*1.3;q.z+=rz*i*1.3;q.y=groundAt(q.x,q.z,.3,p.y+.3,.6);DEV.sel=devMake(DEV.kind,q,devFace(q));}}
 else if(a==='clear'){enemies.slice().forEach(devDrop);devDead=[];DEV.live=[];}
 else if(a==='pick')devPick();
 else if(a==='next'){if(enemies.length)DEV.sel=enemies[(enemies.indexOf(DEV.sel)+1)%enemies.length];}
 else if(a==='wp')devGive(+v);
 else if(a==='prim'){LD.prim=v;clsApply();clsPost();WS[0].ammo=WEAP[0].mag;WS[0].res=WEAP[0].res;showWeapon(0);}
 else if(s){if(a==='sai')s.dv.ai=!s.dv.ai;else if(a==='move'){const p=devAim();s.pos.copy(p);if(s.kind==='bare')s.pos.y=s.base=p.y+1;s.home=p;}
  else if(a==='face')s.yaw=devFace(s.pos);else if(a==='turn')s.yaw+=Math.PI/4;
  else if(a==='lv')step('lv',1,1,20);else if(a==='hp')step('hp',.5,.5,20);else if(a==='spd')step('spd',.25,0,4);else if(a==='dmg')step('dmg',.5,0,10);else if(a==='size')step('size',.1,.5,2.5);
  else if(a==='pose')s.dv.pose=v;else if(a==='heal')s.hp=s.maxhp;else if(a==='kill'){const h=s.eye();damageEnemy(s,1e9,false,h,new V3(-Math.sin(P.yaw),0,-Math.cos(P.yaw)),s.kind==='bare'?'bat':null);}
  else if(a==='del')devDrop(s);else if(a==='all')for(const e of enemies){Object.assign(e.dv,s.dv);devApply(e);}}
 devDraw();}
function devBegin(){devUI();devDead=[];DEV.sel=null;DEV.live=[];DEV.open=false;DEV.ld=LD.prim;$('devBtn').hidden=false;$('devPanel').hidden=true;
 const p=new V3(P.pos.x-Math.sin(P.yaw)*5,0,P.pos.z-Math.cos(P.yaw)*5);p.y=groundAt(p.x,p.z,.3,.5,.6);DEV.sel=devMake('grunt',p,devFace(p));banner('开发模式','仅供人肉测试');}
function devEnd(){if(!Game.dev)return;Game.dev=false;DEV.open=false;DEV.sel=null;devDead=[];if(devRing.parent)scene.remove(devRing);if($('devBtn')){$('devBtn').hidden=true;$('devPanel').hidden=true;}if(DEV.ld)LD.prim=DEV.ld;}
function frame(){
 requestAnimationFrame(frame);
 const tnow=performance.now();let dt=(tnow-last)/1000;last=tnow;dt=Math.min(dt,.05);
 if(Game.state==='play'){
  Game.t+=dt;
  Game.flowT-=dt;if(Game.flowT<=0){Game.flowT=.3;updateFlow(P.pos);}
  updatePlayer(dt);updateWaves(dt);updateEnemies(dt);updateThrows(dt);updateFX(dt);if(Game.mode==='surv')envTick(dt);
  if(hmT>0){hmT-=dt;if(hmT<=0)$('hm').style.opacity=0;}
  if(flT>0){flT-=dt;if(flT<=0)$('flash').style.opacity=0;}
  bloodTick(dt);
  if(banT>0){banT-=dt;if(banT<=0)$('banner').style.opacity=0;}
  // crosshair
  const w=WEAP[P.cur];const moving=Math.hypot(P.vel.x,P.vel.z)>1;const spr=w.melee?.01:lerp(w.spreadHip,w.spreadAds,P.adsK)+P.bloom+(moving?.012:0)+(P.ground?0:.05);
  const gap=4+spr/Math.tan(camera.fov*Math.PI/360)*innerHeight*.5;$('xh').style.setProperty('--g',Math.min(gap,90)+'px');$('xh').style.opacity=P.adsK>.5&&!w.melee||P.sprinting?0:1;
  $('scope').style.opacity=P.adsK*.8;
  if(A.ctx){if(P.hp<35&&!P.dead&&Game.t>A.nextBeat){A.nextBeat=Game.t+.85;SND.beat();}
   if(A.ctx.currentTime>A.nextHorn){A.nextHorn=A.ctx.currentTime+rand(40,70);SND.horn();}}
  updateHUD();
 } else if(Game.state==='dead'){updateEnemies(dt*.3);updateFX(dt);P.eye=lerp(P.eye,.35,1-Math.exp(-3*dt));}
 else if(Game.state==='menu'){Game.t+=dt;P.pos.set(-17.5,0,-17.5);P.vel.set(0,0,0);P.yaw=-Math.PI*.75+.4+Math.sin(Game.t*.08)*.05;P.pitch=-.2;}
 updateCamera(dt,Game.t);if(!ARM.on)updateViewmodel(dt,Game.t);skinTick(Game.state==='menu'&&!$('menu').hidden&&!ARM.on);
 if(Game.state!=='pause')updateListener();
 sunFollow();
 if(ARM.on){armFrame(dt);return;}
 const _sa=SHK.length&&shkActive(),_hn=GQ>=2&&fires.length?heatPrep():(HEAT.length=0);
 if(_sa||_hn)shkRender();else if(RTX.on)rtRender(null);else{renderer.clear();renderer.render(scene,camera);}
 if(!P.dead&&Game.state!=='menu'&&!(PUSH&&(PUSH.peek||PUSH.exec&&PUSH.exec.ph!=='holster'))){const d_=puGunDown(),y_=vmRoot.position.y,x_=vmRoot.rotation.x;vmRoot.position.y-=d_*.7;vmRoot.rotation.x-=d_*.9;renderer.clearDepth();renderer.render(vmScene,vmCam);vmRoot.position.y=y_;vmRoot.rotation.x=x_;}
}
function dexModels(){const L=[],add=(g,n,f,z)=>L.push({g,n,f,z:!!z});
 const build=(kind,o,cfg)=>{cfg=cfg||{};const cm=curMap,dk=Object.assign({},DECO);curMap=cfg.nurse?'hosp':'__dex';NURSE_NEXT=!!cfg.nurse;if(cfg.deco)Object.assign(DECO,{hat:0,glass:0,coat:0,face:'auto'},cfg.deco);
  const opt=Object.assign({preview:1},o);delete opt.tag;delete opt.outline;if(cfg.outline)opt.outline=true;if(cfg.deco)opt.me=1;let m;try{m=buildBot(kind,opt);}finally{curMap=cm;Object.assign(DECO,dk);}
  if(cfg.cls&&m.vrm)m.vrm.u.uCls.value=cfg.cls;return {m};};
 const zom=(vrm,o)=>()=>{const s={zm:true,vrm,mother:!!o.mother,ztype:o.z||null,mtype:o.mt||null,zt0:0,friend:false,name:'图鉴',kind:o.mother?'rammer':'grunt'};
  const opt=zmStyle(s);const r=build(s.kind,opt);const m=r.m;if(s.mother){zmMutateBox(m);zmMomBox(m,s.mtype);}else zmTypeBox(m,s.ztype);r.s=s;return r;};
 for(const vrm of [true,false]){const T=vrm?'少女':'方块',G=vrm?'人类 · 少女模型':'人类 · 小方块';
  add(G,T+'队员',()=>build('grunt',vrm?{vrm:1,trim:0x2f7fd6}:{trim:0x2f7fd6}));
  add(G,T+'敌方',()=>build('grunt',vrm?{vrm:1}:{},{outline:true}));
  add(G,T+'英雄',()=>build('grunt',Object.assign({vrm:vrm?1:0},{trim:0xffc830,body:0xd9a520,hero:true})));
  add(G,T+'护士（医院限定）',()=>build('grunt',{vrm:vrm?1:0},{nurse:true}));
  if(vrm)for(const [c,n] of [[1,'少女 · 医疗兵装'],[2,'少女 · 工程兵装'],[3,'少女 · 狙击迷彩']])add(G,n,()=>build('grunt',{vrm:1},{cls:c}));}
 SKINS.forEach(S=>add('仓库形象',S.n,()=>build(S.k||'grunt',Object.assign({},S.o))));
 add('装扮','牛仔帽',()=>build('grunt',{},{deco:{hat:1}}));add('装扮','墨镜',()=>build('grunt',{},{deco:{glass:1}}));add('装扮','科学家服',()=>build('grunt',{},{deco:{coat:1}}));
 add('装扮','全套装扮',()=>build('grunt',{},{deco:{hat:1,glass:1,coat:1}}));
 document.querySelectorAll('.dc-b[data-k="face"]').forEach(b=>{const v=b.dataset.v;add('像素表情',b.textContent,()=>build('grunt',{},{deco:{face:v}}));});
 add('机兵','步枪机兵',()=>build('grunt',{}));add('机兵','喷射机兵',()=>build('flyer',{}));add('机兵','冲撞机兵',()=>build('rammer',{}));add('机兵','原始小人',()=>build('bare',{}));
 for(const [n,tr] of [['守卫',0x8a2a2a],['电房守卫',0x3a3a2a],['黑灯房守卫',0x2a2a34],['潜伏房哨兵',0x34406a],['重装兵',0x1a1a1a]])add('推进模式',n,()=>build('grunt',{vrm:1,trim:tr},{outline:true}));
 for(const vrm of [true,false]){const G=vrm?'感染者 · 少女模型':'感染者 · 小方块';
  for(const k in ZT)add(G,ZT[k].n,zom(vrm,{z:k==='n'?null:k}),true);
  for(const k in ZMOM)add(G,ZMOM[k].n,zom(vrm,{mother:true,mt:k}),true);}
 return L;}
/* 推进处决：借用局内的两人姿势，镜头留给图鉴自己 */
function dexExecStart(){const type=DEX.act.slice(2),id={stock:'rifle',club:'bat',gun:'pistol',knife:'knife'}[type];
 let m=DEX.m;if(!m.vrm||DEX.e.s){dexClear();m=DEX.m=buildBot('grunt',{vrm:1,trim:0x8a2a2a,outline:true,preview:1});m.g.position.copy(dexO());scene.add(m.g);$('dexName').textContent='处决对象 · 守卫';}
 const keep=PUSH,cur=P.cur,pp=P.pos.clone(),e={pos:dexO(),yaw:0,m,pu:{},q:{},ex:{},alive:true};
 PUSH={exec:null};P.cur=Math.max(0,WEAP.findIndex(w=>w.id===id));P.pos.set(500,0,498.6);
 try{puExec(e);const X=DEX.x=PUSH.exec;X.aside=puV(X.base,-.5,.5,0,X.F,X.R);}finally{PUSH=keep;P.cur=cur;P.pos.copy(pp);}
 DEX.yaw=1.25;DEX.pit=.1;}
function dexExecTick(dt){const X=DEX.x,e=X.e,a=X.actor,t=X.t+=dt,k=puEase(t,0,.34),d=puEase(t,X.end-.6,X.end),behind=puV(X.base,-X.gap,0,0,X.F,X.R);
 a.g.visible=true;a.g.position.lerpVectors(X.start,behind,k).lerp(X.aside,d);X.yaw=a.g.rotation.y=X.f;const lg=k<1?Math.sin(t*17)*.4:0;a.legL.rotation.x=lg;a.legR.rotation.x=-lg;
 const h=X.headC||X.base.clone().setY(1.4);
 if(!X.cue&&t>.45){X.cue=true;if(X.type==='gun'||X.type==='knife')SND.tick(true);else SND.swap();}
 if(!X.hit&&t>(X.type==='knife'?.9:X.die)){X.hit=true;if(X.type==='gun'){SND.gun('pistol',null);flashLight(h,3,.08);}else if(X.type==='knife')SND.heavy(h);else if(X.wid==='bat'){SND.bat(h);SND.land(9);}else{SND.metal(h,true);SND.land(9);}}
 if(!X.dead&&t>=X.die){X.dead=true;e.m.puPose=false;if(e.m.vrm.gun)e.m.vrm.gun.visible=true;const dir=X.F.clone();e.m.hit={k:'shot',gun:'rifle',zone:'head',pow:X.type==='club'?5:4};
  if(X.type==='gun')dir.copy(X.R).multiplyScalar(-X.S);else if(X.type==='knife'){e.m.hit={k:'fire'};dir.multiplyScalar(.3);}vrmDie(e.m,dir);scene.remove(e.m.g);}
 if(t>X.end)X.wp.visible=false;if(t>X.end+3){const y=DEX.yaw,p=DEX.pit;dexSpawn();DEX.yaw=y;DEX.pit=p;}}
function dexClear(){if(DEX.x){const a=DEX.x.actor;scene.remove(a.g);if(a.vrm)scene.remove(a.vrm.root);scene.remove(DEX.x.wp);DEX.x=null;}
 if(DEX.cone){DEX.cone.parent&&DEX.cone.parent.remove(DEX.cone);DEX.cone=null;}
 if(DEX.m){scene.remove(DEX.m.g);if(DEX.m.vrm)scene.remove(DEX.m.vrm.root);}DEX.parts.forEach(p=>scene.remove(p.o));DEX.parts=[];DEX.m=null;DEX.s=null;}
function dexSpawn(){dexClear();const e=DEX.list[DEX.mi];if(!e)return;const r=e.f();DEX.m=r.m;DEX.e=r;DEX.t=0;DEX.cd=0;const m=r.m;m.g.position.copy(dexO());m.g.rotation.set(0,0,0);scene.add(m.g);
 if(m.vrm)m.vrm.snap=false;const a=DEXACT.find(x=>x[0]===DEX.act);if(a&&a[2]===1&&!e.z||a&&a[2]===2&&e.z)DEX.act='idle';
 if(DEX.act[0]==='x'&&DEX.act[1]==='_')dexExecStart();else if(DEX.act==='q'||DEX.act==='ex'){const q=DEX.act==='q',sp=puTextSprite(q?'?':'!',q?'#ffd23a':'#ff4a3a',96);sp.scale.set(1.4,.35,1);sp.position.y=VSET.size+.35;m.g.add(sp);}
 else if(DEX.act==='torch'){const keep=PUSH;PUSH={g:DEX.g};try{DEX.cone=puCone();scene.add(DEX.cone);}finally{PUSH=keep;}DEX.yaw=1.35;DEX.pit=.18;}$('dexName').textContent=e.g+' · '+e.n;}
function dexDie(k){const m=DEX.m,p=m.g.position,now=performance.now(),dir=new V3(0,0,-1);
 if(k==='d_head')m.hit={k:'head',zone:'head',t:now,dir,gun:'rifle',pow:5,hp:p.clone().setY(1.5)};
 else if(k==='d_blast')m.blast={p:p.clone().add(new V3(0,0,1)),t:now};
 else if(k==='d_knife'||k==='d_bat')m.melee={k:k==='d_bat'?'bat':'knife',sw:1,t:now};
 else m.hit={k:'shot',zone:'torso',t:now,dir,gun:'rifle',pow:5,hp:p.clone().setY(1.1)};
 if(m.vrm){vrmDie(m,dir);return;}
 scene.updateMatrixWorld(true);const pow=k==='d_blast'?6:k==='d_bat'?5:2.5;for(const o of m.parts.slice()){if(!o.isMesh||!o.parent)continue;scene.attach(o);DEX.parts.push({o,v:new V3(rand(-1,1)*pow*.4,rand(1,3)*(pow/3),-rand(.5,1.5)*pow*.5),w:new V3(rand(-5,5),rand(-5,5),rand(-5,5))});}m.g.visible=false;}
function dexStep(dt){const m=DEX.m;if(!m)return;const a=DEX.act,o=dexO(),g=m.g,v=m.vrm,now=performance.now();DEX.t+=dt;const t=DEX.t;DEX.cd-=dt;
 if(DEX.parts.length){for(const p of DEX.parts){p.v.y-=14*dt;p.o.position.addScaledVector(p.v,dt);p.o.rotation.x+=p.w.x*dt;p.o.rotation.z+=p.w.z*dt;if(p.o.position.y<.08){p.o.position.y=.08;p.v.multiplyScalar(.5);p.v.y=Math.abs(p.v.y)*.4;p.w.multiplyScalar(.6);}}}
 if(DEX.x){dexExecTick(dt);return;}
 if(DEX.cone){const yaw=Math.sin(t*1.1)*.9;g.rotation.y=yaw;DEX.cone.position.set(g.position.x+Math.sin(yaw)*.35,1.15,g.position.z+Math.cos(yaw)*.35);DEX.cone.rotation.set(0,yaw,0);return;}
 if(a.startsWith('d_')){if(t>.6&&!DEX.dead){DEX.dead=true;dexDie(a);}if(t>5){DEX.dead=false;dexSpawn();}return;}
 const sp={walk:2,run:5.4,back:-2,strafe:2,cwalk:1.3,slide:6,rush:5}[a]||0;
 if(sp){if(a==='strafe')g.position.x+=sp*dt;else g.position.z+=sp*dt;}
 const ph=t*(a==='run'||a==='rush'?13:8),sw=sp&&a!=='slide'?Math.sin(ph)*(a==='run'?.8:.55):0;if(m.legL){m.legL.rotation.x=sw;m.legR.rotation.x=-sw;}
 const cr=a==='crouch'||a==='cwalk',sl=a==='slide'&&(t%1.8)<1.2;if(v){v.crouch=cr;v.slide=sl;}else{g.scale.y=cr?.72:sl?.6:1;g.rotation.x=sl?-.5:0;}
 if(a==='jump'){const k=t%1.5;g.position.y=k<.8?Math.sin(k/.8*Math.PI)*1.3:0;}
 if(a==='shoot'&&DEX.cd<=0){DEX.cd=(t%2<1.2)?.11:.8;if(t%2<1.2){m.fireT=now;SND.gun('enemy',camera.position.clone());}}
 if(a==='hit'&&DEX.cd<=0){DEX.cd=1.2;m.hit={k:'shot',zone:'torso',t:now,dir:new V3(0,0,-1),pow:4};const ms=m.mats||[];ms.forEach(x=>x.emissive&&x.emissive.setRGB(.9,.8,.7));setTimeout(()=>ms.forEach(x=>x.emissive&&x.emissive.setRGB(0,0,0)),110);}
 if(a==='claw'&&DEX.cd<=0){DEX.cd=.9;m.atkAt=now;m.claw=(m.claw|0)+1;SND.growl(camera.position.clone());}
 if(a==='rush')m.rushT=now+200;
 if(a==='leap'){const k=(t%2)/1;g.position.y=k<1?Math.sin(k*Math.PI)*1.8:0;if(k<1){g.position.z+=5*dt;m.rushT=now+200;}}
 if(a==='fly'){g.position.y=.7+Math.sin(t*3)*.12;}
 if(a==='fake'){if(!DEX.s&&t>.5){const s=zmMakeZombie(o.clone().setZ(g.position.z),'图鉴',false,!!v,0);dexClear();DEX.s=s;DEX.m=s.m;scene.add(s.m.g);
     const gm=Game.mode,dr=D.rule,R=Math.random;s.faked=false;s.zm=true;Game.mode='demo';D.rule='zm';try{Math.random=()=>0;zmFake(s,new V3(0,0,-1));}finally{Math.random=R;Game.mode=gm;D.rule=dr;}}
  if(DEX.s){const s=DEX.s;if(s.fk){s.t=(s.t||0)+dt;zmFakeTick(s,dt);}if(DEX.t>6)dexSpawn();}}}
function dexStage(){const g=new THREE.Group(),c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#1b2028';x.fillRect(0,0,128,128);x.strokeStyle='#3a4657';x.lineWidth=3;x.strokeRect(0,0,128,128);
 const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(60,60);tx.encoding=THREE.sRGBEncoding;const f=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshLambertMaterial({map:tx}));f.rotation.x=-Math.PI/2;f.position.y=-.002;f.receiveShadow=true;g.add(f);
 const l=new THREE.PointLight(0xfff2e0,.9,14);l.position.set(2,3.5,3);g.add(l);const l2=new THREE.PointLight(0x88aaff,.7,14);l2.position.set(-3,2.5,-2);g.add(l2);return g;}
function dexFrame(dt){const W=innerWidth,H=innerHeight,h=Math.min(dt,.05);dexStep(h);const m=DEX.m;if(!m)return;const p=m.g.position,o=dexO();
 DEX.g.position.set(Math.round(p.x),0,Math.round(p.z));
 const port=W<H*1.05,pw=port?0:Math.min(340,W*.44),ph=port?H*.46:0,d=5.2*DEX.zoom*(port?1.25:1),cy=.85+p.y*.8;
 armCam.position.set(p.x+Math.sin(DEX.yaw)*Math.cos(DEX.pit)*d,cy+Math.sin(DEX.pit)*d,p.z+Math.cos(DEX.yaw)*Math.cos(DEX.pit)*d);armCam.lookAt(p.x,cy,p.z);if(DEX.x){const X=DEX.x,v=X.e.m.vrm,a=X.actor.g.position,b=X.dead&&v?v.B.hips.getWorldPosition(new V3()):X.e.pos;X.fx=lerp(X.fx===undefined?p.x:X.fx,(a.x+b.x)/2,.1);X.fz=lerp(X.fz===undefined?p.z:X.fz,(a.z+b.z)/2,.1);armCam.position.x+=X.fx-p.x;armCam.position.z+=X.fz-p.z;armCam.lookAt(X.fx,cy-.15,X.fz);}
 armCam.aspect=W/H;armCam.setViewOffset(W,H,Math.round(pw/2),Math.round(ph/2),W,H);armCam.updateProjectionMatrix();
 const fg=scene.fog,bg=scene.background;scene.fog=null;scene.background=DEX.bg;renderer.clear();renderer.render(scene,armCam);scene.fog=fg;scene.background=bg;}
function dexList(){const box=$('dexList');box.innerHTML='';const sec=n=>{const h=document.createElement('h4');h.textContent=n;box.appendChild(h);const r=document.createElement('div');r.className='dex-r';box.appendChild(r);return r;};
 const btn=(r,n,on,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=n;if(on)b.className='on';b.addEventListener('click',()=>fn(b));r.appendChild(b);return b;};
 if(DEX.tab==='role'){let g='',r;DEX.list.forEach((e,i)=>{if(e.g!==g){g=e.g;r=sec(g);}btn(r,e.n,i===DEX.mi,()=>{DEX.mi=i;DEX.dead=false;dexSpawn();const y=box.scrollTop;dexList();box.scrollTop=y;});});}
 else if(DEX.tab==='act'){const z=DEX.list[DEX.mi].z;for(const [title,L] of [['当前角色的动作',DEXACT.filter(x=>!x[2]||x[2]===1&&z)],['推进模式',z?[]:DEXACT.filter(x=>x[2]===2)]]){if(!L.length)continue;const r=sec(title);for(const [k,n] of L)btn(r,n,k===DEX.act,()=>{DEX.act=k;DEX.dead=false;DEX.yaw=.4;dexSpawn();dexList();});}
  if(!z){const p=document.createElement('p');p.textContent='挥爪、飞扑、装死爬起是感染者专属；处决等推进动作要先选一个人类。';box.appendChild(p);}}
 else{for(const [g,L] of DEXSND){const r=sec(g);for(const [n,fn] of L)btn(r,n,false,()=>{initAudio();setTimeout(()=>{try{fn(camera.position.clone());}catch(e){}},30);});}
  const r=sec('音乐');for(const t of MB_TRACKS)btn(r,t.n,false,()=>{initAudio();dexMusicStop();const c=A.ctx;if(!c)return;DEX.mg=c.createGain();DEX.mg.gain.value=.55;DEX.mg.connect(A.master);t.play(c,c.currentTime+.1,0,DEX.mg);});btn(r,'停止音乐',false,dexMusicStop);}
 document.querySelectorAll('#dexTabs button[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===DEX.tab));}
function dexMusicStop(){if(DEX.mg){DEX.mg.disconnect();DEX.mg=null;}}
function dexOpen(){if(Game.state!=='menu')return;closePanels();if(ARM.on)armClose();DEX.on=true;ARM.on=true;DEX.list=dexModels();if(DEX.mi>=DEX.list.length)DEX.mi=0;DEX.g=dexStage();DEX.g.position.copy(dexO());scene.add(DEX.g);
 $('dex').hidden=false;$('menu').style.visibility='hidden';DEX.dead=false;dexSpawn();dexList();}
function dexClose(){if(!DEX.on)return;DEX.on=false;ARM.on=false;dexMusicStop();dexClear();if(DEX.g)scene.remove(DEX.g);$('dex').hidden=true;$('menu').style.visibility='';armCam.clearViewOffset();}
function dexPd(m){const a=[...m.values()];return Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);}
function advHolo(){const m=buildBot('bare',{preview:1}); // 和奖励关一样的原始小人，不拿枪
 m.g.traverse(o=>{if(o.isSprite||o.isLight)o.visible=false;if(!o.isMesh)return;const f=x=>{const c=x.clone();c.transparent=true;c.opacity=.6;c.depthWrite=false;if(c.emissive){c.emissive=lin(0x1c5a78);}return c;};o.material=Array.isArray(o.material)?o.material.map(f):f(o.material);o.castShadow=false;});
 m.g.scale.multiplyScalar(.5);return m.g;}
function advNode(x,z){const p=freeSpot(new V3(x,0,z));const g=new THREE.Group();g.position.set(p.x,0,p.z);
 const dark=new THREE.MeshStandardMaterial({color:lin(0x1d242c),roughness:.5,metalness:.6}),glow=new THREE.MeshBasicMaterial({color:0x46e6ff});
 const c=(mat,y,w,h,d,xx,zz)=>{const m=new THREE.Mesh(boxGeo,mat);m.scale.set(w,h,d);m.position.set(xx||0,y,zz||0);m.castShadow=mat===dark;g.add(m);return m;};
 c(dark,.48,.8,.96,.8);for(let k=0;k<4;k++)for(const s of [-1,1]){c(glow,.22+k*.2,.5,.035,.02,0,s*.41);c(glow,.22+k*.2,.02,.035,.5,s*.41,0);}c(glow,.985,.6,.03,.6);
 const holo=new THREE.Group();holo.position.y=1.2;holo.add(advHolo());g.add(holo);
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,14,8,1,true),new THREE.MeshBasicMaterial({color:0x46e6ff,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false}));beam.position.y=9;g.add(beam);
 HARBOR.group.add(g);const box={x0:p.x-.4,x1:p.x+.4,z0:p.z-.4,z1:p.z+.4,y0:0,y1:.96};boxes.push(box);
 return {x:p.x,z:p.z,g,holo,box,ph:Math.random()*6};}
function advDrop(n){HARBOR.group.remove(n.g);const i=boxes.indexOf(n.box);if(i>=0)boxes.splice(i,1);}
function advSpotFree(){const used=ADV.nodes,L=ADV_SPOTS.filter(([x,z])=>Math.hypot(x-P.pos.x,z-P.pos.z)>14&&!used.some(n=>Math.hypot(n.x-x,n.z-z)<5));return L.length?L[(Math.random()*L.length)|0]:null;}
function advUI(){let el=$('advUI');if(el)return el;const st=document.createElement('style');st.textContent='#advUI{position:fixed;inset:0;pointer-events:none;z-index:30;color:#fff;font-weight:700;text-shadow:0 1px 3px #000}#advDir{position:absolute;left:50%;top:78px;transform:translateX(-50%);display:flex;align-items:center;gap:8px;font-size:14px}#advArrow{display:inline-block;width:0;height:0;border-left:9px solid transparent;border-right:9px solid transparent;border-bottom:20px solid #ff6a4a;filter:drop-shadow(0 1px 2px #000)}#advCnt{position:absolute;left:50%;top:102px;transform:translateX(-50%);font-size:12px;color:#8ff0ff;white-space:nowrap}#advBtn{position:absolute;left:50%;bottom:27%;transform:translateX(-50%);pointer-events:auto;min-width:150px;padding:12px 20px;border:2px solid #46e6ff;border-radius:6px;background:rgba(6,30,40,.82);color:#dffbff;font:700 15px sans-serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}#advBar{position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(70,230,255,.45)}#advBtn span{position:relative}';document.head.appendChild(st);
 el=document.createElement('div');el.id='advUI';el.innerHTML='<div id="advDir"><i id="advArrow"></i><span id="advDirT"></span></div><div id="advCnt"></div><button type="button" id="advBtn" hidden><i id="advBar"></i><span></span></button>';document.body.appendChild(el);
 const b=$('advBtn'),up=()=>{if(ADV)ADV.touch=false;};b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(ADV)ADV.touch=true;try{b.setPointerCapture(e.pointerId);}catch(x){}});b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);b.addEventListener('contextmenu',e=>e.preventDefault());
 for(const ev of ['touchstart','touchmove','mousedown'])b.addEventListener(ev,e=>e.stopPropagation(),{passive:true});return el;}
function advStart(){ADV={nodes:[],re:[],hold:0,touch:false,key:false,dir:null,boom:0,flowT:0};advUI().hidden=false;
 P.pos.set(2,0,-6);P.yaw=0;
 for(let i=0;i<ADV_NODE_N;i++){const s=advSpotFree();if(!s)break;ADV.nodes.push(advNode(s[0],s[1]));}
 rebuildNav();MMBASE=null;Game.breakT=4;feed('找到算力节点（蓝色光柱），长按引爆');}
function advEnd(){splEnd();if(!ADV)return;ADV.nodes.forEach(advDrop);ADV=null;const el=$('advUI');if(el)el.hidden=true;}
function advSpawnList(d){const L=[],[x0,x1,z0,z1]=d.a,f=bfs(P.pos);for(let k=0;k<500&&L.length<14;k++){const x=rand(x0,x1),z=rand(z0,z1);if(!d.sea){const [i,j]=cellOf({x,z});if(blocked[i*GN+j]||f[i*GN+j]>=1e9||NAVH[i*GN+j]>.3)continue;}L.push(new V3(x,0,z));}return L.length?L:SPAWNS;}
function advWave(){Game.wave++;const land=ADV_DIRS.filter(d=>!d.sea&&d!==ADV.dir),sea=Game.wave>=3&&Math.random()<.2&&!(ADV.dir&&ADV.dir.sea);const d=sea?ADV_DIRS[ADV_DIRS.length-1]:land[(Math.random()*land.length)|0];ADV.dir=d;
 Game.queue=waveList(Game.wave);if(d.sea)Game.queue=Game.queue.map(()=>'flyer');Game.spawnT=1.5;ADV.sp=advSpawnList(d);
 banner('敌人从'+d.n+'来袭','第 '+Game.wave+' 波');SND.klaxon();
 if(Game.wave>1){WS[0].res=Math.min(WS[0].res+60,240);WS[1].res=Math.min(WS[1].res+24,96);}}
function advBoom(n){advDrop(n);ADV.nodes.splice(ADV.nodes.indexOf(n),1);rebuildNav();MMBASE=null;ADV.boom++;ADV.re.push(45);Game.score+=300;
 const p=new V3(n.x,.9,n.z),pp=P.pos.clone();P.pos.set(999,0,999); // 自己点的节点不伤自己
 explodeFrag(p,'f',null);explodeFrag(p.clone().setY(1.8),'f',null);P.pos.copy(pp);P.shake=Math.max(P.shake,.9);
 feed('算力节点已引爆  +300',true);updateHUD(true);}
function advTick(dt){const A=ADV,el=advUI();el.hidden=false;
 for(const n of A.nodes){n.holo.rotation.y+=dt*1.6;n.holo.position.y=1.2+Math.sin(Game.t*2+n.ph)*.08;}
 for(let i=A.re.length-1;i>=0;i--){A.re[i]-=dt;if(A.re[i]<=0){const s=advSpotFree();if(!s){A.re[i]=5;continue;}A.re.splice(i,1);A.nodes.push(advNode(s[0],s[1]));rebuildNav();MMBASE=null;feed('新的算力节点上线');}}
 const near=P.dead?null:A.nodes.find(n=>Math.hypot(n.x-P.pos.x,n.z-P.pos.z)<2.1&&P.pos.y<1.4),b=$('advBtn');b.hidden=!near;
 if(near&&(A.touch||A.key)){A.hold+=dt;if(Math.floor(A.hold*5)!==Math.floor((A.hold-dt)*5))SND.beep(P.pos.clone());}else A.hold=0;
 if(!near)A.touch=false;else{b.lastChild.textContent=isTouch?'长按引爆节点':'按住 E 引爆节点';$('advBar').style.width=Math.min(100,A.hold/ADV_HOLD*100)+'%';if(A.hold>=ADV_HOLD){A.hold=0;A.touch=false;advBoom(near);}}
 $('advCnt').textContent='算力节点 '+A.nodes.length+' · 已引爆 '+A.boom;
 const D_=$('advDir');if(A.dir&&(Game.queue.length||enemies.length)){D_.style.display='flex';const [x,z]=A.dir.v,y=P.yaw,fw=-x*Math.sin(y)-z*Math.cos(y),rt=x*Math.cos(y)-z*Math.sin(y);$('advArrow').style.transform='rotate('+Math.atan2(rt,fw)+'rad)';$('advDirT').textContent=A.dir.n+'来袭';}else D_.style.display='none';
 if(Game.breakT>0){Game.breakT-=dt;if(Game.breakT<=0)advWave();return;}
 if(Game.queue.length){Game.spawnT-=dt;const cap=Math.min(5+Game.wave,14);if(Game.spawnT<=0&&enemies.length<cap){const keep=SPAWNS;SPAWNS=A.sp;try{spawnBot(Game.queue.pop());}finally{SPAWNS=keep;}Game.spawnT=rand(.6,1.3);}}
 else if(enemies.length===0&&Game.wave>0){Game.breakT=9;banner('清场完毕','第 '+Game.wave+' 波已击退');supplyDrop();}}
function splSound(big){initAudio();const c=A.ctx;if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();
 o.frequency.setValueAtTime(big?190:520,t);o.frequency.exponentialRampToValueAtTime(big?45:1100,t+(big?.28:.07));g.gain.setValueAtTime(big?.9:.12,t);g.gain.exponentialRampToValueAtTime(.001,t+(big?.4:.09));o.connect(g);g.connect(A.master);o.start(t);o.stop(t+.45);
 if(!big)return;const n=c.createBuffer(1,c.sampleRate*1.3|0,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++){const k=i/d.length;d[i]=(Math.random()*2-1)*Math.pow(1-k,2.4)*(k<.012?k/.012:1);}
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g2=c.createGain();s.buffer=n;f.type='lowpass';f.frequency.setValueAtTime(5200,t);f.frequency.exponentialRampToValueAtTime(380,t+1.1);g2.gain.value=.8;s.connect(f);f.connect(g2);g2.connect(A.master);s.start(t+.02);}
function splStart(){const S=(typeof SKINS!=='undefined'&&SKINS[skinI])||{o:{nohat:true}},m=buildBot(S.k||'grunt',Object.assign({me:1,preview:1},S.o));
 const g=m.g;g.rotation.order='YXZ';g.position.copy(P.pos);g.rotation.y=0;scene.add(g);
 SPL={m,g,t:0,p0:P.pos.clone(),z1:Math.max(P.pos.z+1.6,41.8),hit:false,parts:[],rings:[],tilt:0,done:false,kill:false,bub:0};
 if(m.vrm){const v=m.vrm,root=v.root,base=root.updateMatrixWorld;if(v.gun)v.gun.visible=false;
  root.updateMatrixWorld=function(f){if(SPL&&SPL.m===m){this.rotation.order='YXZ';this.rotation.x=SPL.tilt;}base.call(this,f);if(SPL&&SPL.m===m){const B=v.B,t=SPL.t;for(const [n,sg] of [['left',1],['right',-1]]){B[n+'UpperArm'].rotation.set(0,0,sg*(-.9+Math.sin(t*17+sg)*.8));B[n+'UpperLeg'].rotation.x=Math.sin(t*13+sg*1.6)*.7;}if(v.gun)v.gun.visible=false;this.children.forEach(c=>c.updateMatrixWorld(true));}};}
 IN.fire=IN.ads=false;P.reloading=false;P.vel.set(0,0,0);P.adsK=0;const u=$('advUI');if(u)u.hidden=true;SND.hurt();}
function splBurst(x,z){const S=SPL,mat=new THREE.MeshBasicMaterial({color:0xe8f6fb,transparent:true,opacity:.92,depthWrite:false});
 const drop=(vx,vy,vz,r,life)=>{const o=new THREE.Mesh(boxGeo,mat);o.scale.setScalar(r);o.position.set(x+rand(-.3,.3),SPL_WATER,z+rand(-.3,.3));scene.add(o);S.parts.push({o,v:new V3(vx,vy,vz),life,r});};
 for(let i=0;i<90;i++){const a=Math.random()*6.283,h=rand(.4,3);drop(Math.cos(a)*h,rand(2.5,8),Math.sin(a)*h,rand(.05,.14),rand(.7,1.4));}
 for(let i=0;i<40;i++)drop(rand(-.5,.5),rand(5,10),rand(-.5,.5),rand(.1,.24),rand(.6,1.2));
 for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.RingGeometry(.8,1,40),new THREE.MeshBasicMaterial({color:0xeaf8ff,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.set(x,SPL_WATER+.28,z);scene.add(r);S.rings.push({r,t:-i*.22});}
 splSound(true);banner('噗通！','掉进海里就回不去了');$('banner').style.marginTop='-16vh';}
function splTick(dt){const S=SPL,t=S.t+=dt,g=S.g,m=S.m;
 // 翻过围栏往下掉，入水后扑腾几下沉下去
 const T=.78;if(!S.hit){const k=Math.min(1,t/T);g.position.set(S.p0.x,lerp(S.p0.y,SPL_WATER-.6,k)+Math.sin(k*Math.PI)*1.5,lerp(S.p0.z,S.z1,k));S.tilt=k*1.5;if(k>=1){S.hit=true;S.th=t;splBurst(S.p0.x,S.z1);}}
 else{const u=t-S.th;S.tilt=lerp(1.5,.1,Math.min(1,u/.6));const bob=u<1.5?-.55+Math.sin(u*9)*.28-Math.max(0,.7-u*1.6):-.55-(u-1.5)*1.25;g.position.y=SPL_WATER+bob-.5;
  S.bub-=dt;if(S.bub<=0&&u<2.6){S.bub=u<1.5?.35:.16;splSound(false);const o=new THREE.Mesh(boxGeo,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false}));o.scale.setScalar(rand(.07,.14));o.position.set(g.position.x+rand(-.5,.5),SPL_WATER,g.position.z+rand(-.5,.5));scene.add(o);S.parts.push({o,v:new V3(rand(-.6,.6),rand(1,2.4),rand(-.6,.6)),life:.6,r:o.scale.x});}
  if(u>2.9)g.visible=false;}
 g.rotation.x=m.vrm?0:S.tilt;if(m.vrm&&m.vrm.root)m.vrm.root.visible=g.visible;
 if(m.armL){m.armL.rotation.z=-1.6+Math.sin(t*17)*.9;m.armR.rotation.z=1.6-Math.sin(t*17+1)*.9;}if(m.legL){m.legL.rotation.x=Math.sin(t*13)*.8;m.legR.rotation.x=-m.legL.rotation.x;}
 for(let i=S.parts.length-1;i>=0;i--){const p=S.parts[i];p.life-=dt;p.v.y-=13*dt;p.o.position.addScaledVector(p.v,dt);p.o.scale.setScalar(p.r*clamp(p.life*2,0,1));if(p.life<=0||p.o.position.y<SPL_WATER-.2&&p.v.y<0){scene.remove(p.o);S.parts.splice(i,1);}}
 for(const q of S.rings){q.t+=dt;if(q.t<0)continue;q.r.scale.setScalar(.5+q.t*2.6);q.r.material.opacity=Math.max(0,.75-q.t*.45);}
 if(!S.done&&t>3.9){S.done=true;S.kill=true;if(!P.dead){P.armor=0;P.hp=0;die();$('dTitle').textContent='落水';}}}
/* 第一人称的手臂和下半身不归 vmRoot 管，要单独藏 */
function splHideFP(){vmScene.visible=false;if(typeof VFB!=='undefined'&&VFB&&VFB.g)VFB.g.visible=false;}
/* 落水时只留画面和横幅 */
function splUI(hide){let st=$('splCss');if(!st){st=document.createElement('style');st.id='splCss';st.textContent='body.spl .hud:not(#banner),body.spl #mm,body.spl #mini,body.spl #compass{visibility:hidden!important}';document.head.appendChild(st);}document.body.classList.toggle('spl',hide&&Game.state==='play');for(const e of document.body.children){if(e===renderer.domElement||e.tagName==='SCRIPT'||e.id==='dead'||e.id==='banner'||e.contains(renderer.domElement)||e.contains($('banner')))continue;
  if(hide&&Game.state==='play'){if(e.dataset.spl===undefined){e.dataset.spl=e.style.visibility;e.style.visibility='hidden';}}else if(e.dataset.spl!==undefined){e.style.visibility=e.dataset.spl;delete e.dataset.spl;}}}
function splEnd(){if(SPL)$('banner').style.marginTop='';if(!SPL)return;splUI(false);const S=SPL;SPL=null;scene.remove(S.g);if(S.m.vrm&&S.m.vrm.root)scene.remove(S.m.vrm.root);S.parts.forEach(p=>scene.remove(p.o));S.rings.forEach(q=>scene.remove(q.r));vmRoot.visible=true;vmScene.visible=true;}
function vobPlay(id,vol,force){const v=VOB[id];if(!v)return;try{if(curAud&&!curAud.paused&&!curAud.ended)return;const c=BKX.aud;if(c&&!c.paused&&!c.ended){if(!force)return;c.pause();}const a=new Audio('data:audio/mpeg;base64,'+(v.a||v));a.volume=clamp((vol===undefined?.95:vol)*Math.min(1,(+$('vol').value||0)*1.25),0,1);BKX.aud=a;a.play().catch(()=>{});}catch(x){}}
function bkxSub(cls,who,text,ms){const el=$('sub');el.innerHTML='<b class="'+cls+'">'+who+'</b>'+text;el.style.opacity=1;const tk=++subTok;setTimeout(()=>{if(tk===subTok)el.style.opacity=0;},ms||2200);}
function bkxCmd(key,text){const s=D.side;bkxSub(s,BK.NAME[s],text,2800);vobPlay((s==='atk'?'a_':'d_')+key,1,true);}
/* 嗓音标记：少女模型一律女声；方块人机按名字固定分配；玩家方块为男声 */
function bkVox(u){if(u===P||u===PU)return vrmMe()?'f':'m';if(u.vrm||(u.m&&u.m.vrm))return 'f';let h=0;for(const c of String(u.name||''))h=(h*31+c.codePointAt(0))>>>0;return h%2?'f':'m';}
function bkxShout(key,text,force,who){if(!force&&Game.t<BKX.shout)return;BKX.shout=Game.t+3.5;if(!who){const m=allies.filter(a=>a.alive&&!a.down);if(!m.length)return;who=m[(Math.random()*m.length)|0];}
 const g=bkVox(who);who.vox=g;bkxSub(D.side,who===P?'你':who.name,text,1800);vobPlay(g+'_'+key,who===P?.95:clamp(1-hDist(who.pos,P.pos)/60,.3,.95),force);}
function bkxGround(x,z,y){return Math.max(SNOWF?hfAt(x,z):0,groundAt(x,z,.2,y===undefined?40:y,.6));}
function bkxAim(){const o=camera.getWorldPosition(new V3()),d=camera.getWorldDirection(new V3()),p=o.clone();
 for(let t=2;t<170;t+=.7){p.copy(o).addScaledVector(d,t);if(Math.abs(p.x)>MAPR||Math.abs(p.z)>MAPR)return null;if(boxAt(p)||p.y<=(SNOWF?hfAt(p.x,p.z):0)+.1||(d.y<0&&p.y<=bkxGround(p.x,p.z,p.y)+.15))return new V3(p.x,bkxGround(p.x,p.z,p.y+1),p.z);}return null;}
/* 烟幕 */
function bkxSmoke(c,dur,say){if(!BKX.tex)BKX.tex=glowTex([[0,'rgba(220,218,212,.95)'],[.55,'rgba(190,188,182,.7)'],[1,'rgba(170,168,162,0)']]);
 const sp=[];for(let i=0;i<16;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:BKX.tex,transparent:true,depthWrite:false,opacity:0}));s.position.set(c.x+rand(-3,3),c.y+rand(.6,3),c.z+rand(-3,3));s.userData.s=rand(3.5,5.5);scene.add(s);sp.push(s);}
 if(say!==false&&Game.t>BKX.shout)setTimeout(()=>{if(D.bk&&!D.over)bkxShout('smoke','扔烟了！借着烟过去！');},900);
 BKX.sm.push({c:new V3(c.x,c.y+1.5,c.z),t:0,dur:dur||16,sp});SND.swap();}
function bkxHidden(a,b){for(const m of BKX.sm){if(m.t<.8||m.t>m.dur-2)continue;const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,l2=dx*dx+dy*dy+dz*dz||1,k=clamp(((m.c.x-a.x)*dx+(m.c.y-a.y)*dy+(m.c.z-a.z)*dz)/l2,0,1);if(Math.hypot(a.x+dx*k-m.c.x,(a.y+dy*k-m.c.y)*1.4,a.z+dz*k-m.c.z)<4.2)return true;}return false;}
/* 炮弹与导弹 */
function bkxMark(p,r,life,col){const m=new THREE.Mesh(new THREE.RingGeometry(r-.45,r,48),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false,depthTest:false}));m.rotation.x=-Math.PI/2;m.position.set(p.x,p.y+.25,p.z);scene.add(m);BKX.mk.push({m,t:0,life});}
function bkxShell(target,delay,side,big){BKX.sh.push({p:target,t:-delay,side,big,m:null,dur:big?1.5:.65});}
function bkxStrike(kind,p,side){const mine=side==='f',col=mine?0xffd24a:0xff3a30;
 if(kind==='arty'){const n=mine?14:9,w=mine?3:4;bkxMark(p,11,w+4.5,col);for(let i=0;i<n;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*10,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;bkxShell(new V3(x,bkxGround(x,z,p.y+6),z),w+i*.3+rand(0,.15),side,false);}}
 else{bkxMark(p,9,4.5,col);bkxShell(p.clone(),2.5,side,true);}}
function bkxBoom(s){const p=s.p,c=new V3(p.x,p.y+.4,p.z);if(!s.big){explodeFrag(c,s.side,null);return;}
 for(const o of [[0,0],[3.5,0],[-3.5,0],[0,3.5],[0,-3.5],[2.6,2.6],[-2.6,-2.6],[2.6,-2.6],[-2.6,2.6]]){const q=new V3(c.x+o[0],c.y,c.z+o[1]);explodeFrag(q,s.side,null);}
 for(let i=0;i<22;i++)puff(c.clone().add(new V3(rand(-4,4),rand(0,7),rand(-4,4))),rand(5,8),rand(2.5,4),new V3(rand(-1,1),rand(1,3),rand(-1,1)),lin(0x3c3733));
 flashLight(c.clone().setY(c.y+4),30,.8);P.shake=Math.max(P.shake,2.4*clamp(1-Math.hypot(P.pos.x-p.x,P.pos.z-p.z)/70,0,1));}
function bkxWhistle(){const c=A.ctx;if(!c)return;const t=c.currentTime,o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),g=c.createGain();o.frequency.value=2350;l.frequency.value=34;lg.gain.value=190;l.connect(lg);lg.connect(o.frequency);g.gain.setValueAtTime(0,t);
 for(const [a,b] of [[0,.35],[.45,1.35]]){g.gain.setValueAtTime(0,t+a);g.gain.linearRampToValueAtTime(.16,t+a+.03);g.gain.setValueAtTime(.16,t+b-.05);g.gain.linearRampToValueAtTime(0,t+b);}
 o.connect(g);g.connect(A.master);o.start(t);l.start(t);o.stop(t+1.4);l.stop(t+1.4);}
function bkxCharge(team){const act=bkAct();if(!act.length)return false;const bots=allies.concat(enemies).filter(s=>s.alive&&s.team===team&&!s.zm);if(!bots.length)return false;
 const mid=bots.reduce((v,s)=>v.add(s.pos),new V3()).multiplyScalar(1/bots.length),ref=team===D.side?P.pos:mid;
 const want=act.filter(f=>f.real!==team),f=(want.length?want:act).slice().sort((a,b)=>hDist(a.v,ref)-hDist(b.v,ref))[0];
 BKX.chg[team]=Game.t+22;BKX.flag[team]=f;for(const s of bots){s.flag=f;s.fspot=null;s.inv=null;s.coverT=0;}
 const dx=f.x-mid.x,dz=f.z-mid.z,l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;
 for(const o of [-6,0,6]){const x=mid.x+dx*.66+nx*o,z=mid.z+dz*.66+nz*o;bkxSmoke(new V3(x,bkxGround(x,z,f.y!==undefined?f.y+6:40),z),18,false);}
 bkxWhistle();return f;}
/* 战场事件喊话 */
function bkxOnce(k,cd){BKX.ev=BKX.ev||{};if(Game.t<(BKX.ev[k]||0))return false;BKX.ev[k]=Game.t+cd;return true;}
function bkxEvents(){if(Game.t<(BKX.scan||0))return;BKX.scan=Game.t+.4;const me=D.side,mates=allies.filter(a=>a.alive&&!a.down);
 for(const a of allies){if(a.alive&&a.down&&!a.downSaid){a.downSaid=true;if(hDist(a.pos,P.pos)<35&&bkxOnce('down',9))bkxShout('down','我中弹了！拉我一把！',true,a);}else if(!a.down)a.downSaid=false;}
 for(const T of throws)if(T.kind==='frag'&&!P.dead&&T.p.distanceTo(P.pos)<8&&bkxOnce('nade',8))bkxShout('nade','手雷！快散开！',true);
 for(const v of VEH){if(!v.alive||v.team===me||!v.drv||hDist(v,P.pos)>50)continue;if(bkxOnce(v.type,30))bkxShout(v.type,v.type==='tank'?'敌人坦克！快躲开！':'头顶有直升机！',true);}
 if(enemies.some(e=>e.alive&&e.cls==='sniper'&&e.tgt&&(e.tgt===PU||allies.includes(e.tgt))&&hDist(e.pos,P.pos)<60)&&bkxOnce('sniper',40))bkxShout('sniper','有狙击手！别露头！',true);
 const w=WS[P.cur];if(!P.dead&&w&&w.ammo===0&&bkxOnce('ammo',45))bkxShout('ammo','子弹快打光了，谁有弹药？',true,P);
 for(const f of bkAct()){const k='f'+f.name,was=BKX.own&&BKX.own[k];(BKX.own=BKX.own||{})[k]=f.real;
  if(was!==undefined&&was!==f.real){if(was===me&&bkxOnce('lose',20))bkxCmd(me==='atk'?'lose':'cap',me==='atk'?'点位被夺回去了，重新打！':'据点被踩了，马上把人清出去！');
   else if(me==='def'&&f.real==='def'&&bkxOnce('back',20))bkxCmd('back','点位夺回来了，干得漂亮！');}
  else if((me==='atk'?f.an:f.dn)>0&&f.real!==me&&me==='atk'&&bkxOnce('cap',35))bkxCmd('cap','我们正在占点，把人都给我填进去！');
  else if(me==='def'&&f.an>0&&f.real!=='atk'&&bkxOnce('cap',35))bkxCmd('cap','据点被踩了，马上把人清出去！');}}
/* 每帧 */
function bkxTick(dt){const K=D.bk;if(!K)return;if(BKX.on!==K){bkxClear();BKX.on=K;BKX.ai={atk:Game.t+rand(45,70),def:Game.t+rand(60,90),arty:Game.t+rand(40,65)};}
 for(let i=BKX.sm.length-1;i>=0;i--){const m=BKX.sm[i];m.t+=dt;const a=Math.min(1,m.t/1.5,(m.dur-m.t)/4);m.sp.forEach(s=>{s.material.opacity=Math.max(0,a)*.9;const z=s.userData.s*(.35+.65*Math.min(1,m.t/2.5));s.scale.setScalar(z);s.position.y+=dt*.04;});if(m.t>m.dur){m.sp.forEach(s=>{scene.remove(s);s.material.dispose();});BKX.sm.splice(i,1);}}
 for(let i=BKX.mk.length-1;i>=0;i--){const m=BKX.mk[i];m.t+=dt;m.m.material.opacity=.35+.45*Math.abs(Math.sin(m.t*6));if(m.t>m.life){scene.remove(m.m);m.m.geometry.dispose();m.m.material.dispose();BKX.mk.splice(i,1);}}
 for(let i=BKX.sh.length-1;i>=0;i--){const s=BKX.sh[i];s.t+=dt;if(s.t<0)continue;
  if(!s.m){s.m=new THREE.Mesh(new THREE.CylinderGeometry(s.big?.45:.12,s.big?.45:.12,s.big?5:2.2,8),new THREE.MeshBasicMaterial({color:s.big?0xd8dde2:0xffc470}));scene.add(s.m);}
  const f=Math.min(1,s.t/s.dur);s.m.position.set(s.p.x,s.p.y+(s.big?110:55)*(1-f*f),s.p.z);if(s.big&&Math.random()<.8){puff(s.m.position.clone().add(new V3(0,3.5,0)),1.8,1.1,new V3(0,.5,0),lin(0xdddddd));spark(s.m.position.clone().add(new V3(0,-2.6,0)),3,null,lin(0xffa040));}
  if(f>=1){scene.remove(s.m);s.m.geometry.dispose();s.m.material.dispose();BKX.sh.splice(i,1);bkxBoom(s);}}
 if(D.over||D.cine||D.freezeT>0)return;
 bkxEvents();
 /* 对面（以及友军）指挥官也会下令 */
 const foe=bkOpp(D.side);
 for(const t of ['atk','def']){if(Game.t<BKX.ai[t])continue;BKX.ai[t]=Game.t+rand(t==='atk'?60:110,t==='atk'?90:150);if(t===D.side||Game.t<BKX.chg[t])continue;if(bkxCharge(t)){feed('敌军开始冲锋',false);bkxShout('hold','守住！别让他们进来！',true);}}
 if(Game.t>BKX.ai.arty){BKX.ai.arty=Game.t+rand(55,85);const mine=allies.filter(a=>a.alive).map(a=>a.pos);if(!P.dead&&!P.veh)mine.push(P.pos,P.pos);let best=null,bn=0;for(const q of mine){const n=mine.filter(o=>hDist(o,q)<9).length;if(n>bn){bn=n;best=q;}}
  if(best){const x=best.x+rand(-3,3),z=best.z+rand(-3,3);bkxStrike('arty',new V3(x,bkxGround(x,z,best.y+3),z),'e');banner('敌方炮击！','离开红圈');bkxShout('incoming','炮击！找掩护！',true);}}
 if(Game.t<BKX.chg[D.side]&&Game.t>BKX.shout+1.5){const L=[['charge1','冲啊！跟我上！'],['follow','跟紧我，这边走！'],['cap','进点了！快进点！'],['flank','侧面！他们从侧面绕过来了！'],['reload','换弹！掩护我！']];const q=L[(Math.random()*L.length)|0];bkxShout(q[0],q[1]);}}
function bkxClear(){BKX.sm.forEach(m=>m.sp.forEach(s=>scene.remove(s)));BKX.mk.forEach(m=>scene.remove(m.m));BKX.sh.forEach(s=>s.m&&scene.remove(s.m));BKX.sm.length=BKX.mk.length=BKX.sh.length=0;BKX.chg={atk:0,def:0};BKX.cd={smoke:0,arty:0,missile:0,charge:0};BKX.on=null;BKX.shout=0;BKX.ev={};BKX.own={};BKX.scan=0;if(BKX.aud){BKX.aud.pause();BKX.aud=null;}}
function mfFree(x,z){for(let r=0;r<=8;r+=1)for(let k=0;k<(r?12:1);k++){const a=k/12*6.283+Math.random()*.5,q=[x+Math.cos(a)*r,z+Math.sin(a)*r],[i,j]=cellOf({x:q[0],z:q[1]});if(!blocked[i*GN+j])return q;}return [x,z];}
/* 复活点：本方出生地，或已经占下、眼下没敌人的据点 */
function mfPoints(team){const M=MAPS.mian,hz=M.hq[team==='atk'?0:1],own=team===D.side?1:-1;
 const L=[{n:'基地',x:hz[0],z:hz[1],hq:true}];for(const f of FLAGS)if(f.own===own)L.push({n:f.name,x:f.x,z:f.z,f,hot:(own===1?f.en:f.pn)>0});return L;}
/* 平板 */
function mfUI(){let el=$('mfUI');if(el)return el;const st=document.createElement('style');st.textContent=`#mfUI{position:fixed;inset:0;pointer-events:none;z-index:31;color:#fff;font-weight:700}#mfUI[hidden],#mfTab[hidden],#mfOpen[hidden],#mfShop[hidden]{display:none!important}
#mfOpen,#mfShop button,#mfBtns button{pointer-events:auto;font:inherit;font-weight:800;color:#fff;background:rgba(10,16,22,.82);border:1px solid rgba(255,255,255,.3);border-radius:6px;padding:8px 12px}
#mfOpen{position:absolute;right:14px;top:34%}#mfShop{position:absolute;left:50%;bottom:96px;transform:translateX(-50%);display:flex;gap:8px;white-space:nowrap}
#mfTab{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.35);pointer-events:auto;touch-action:none}
#mfPad{display:flex;gap:12px;background:#15191d;border:3px solid #3b434b;border-radius:18px;padding:12px;box-shadow:0 12px 40px #000c;max-width:96vw;max-height:94vh}
#mfCv{width:min(74vh,60vw,520px);height:min(74vh,60vw,520px);background:#222;border-radius:8px;touch-action:none;cursor:none}
#mfBtns{display:flex;flex-direction:column;gap:8px;width:150px}#mfBtns b{font-size:15px}#mfBtns small{opacity:.65;font-weight:400}#mfBtns button:disabled{opacity:.4}
#mfPen{position:fixed;width:10px;height:120px;margin:-118px 0 0 -5px;transform-origin:5px 118px;transform:rotate(32deg);background:linear-gradient(90deg,#d9dee3,#8f979e);border-radius:5px 5px 1px 1px;pointer-events:none;box-shadow:4px 6px 8px #0008;z-index:40}#mfPen:after{content:'';position:absolute;bottom:-7px;left:2px;border:3px solid transparent;border-top:7px solid #222}
body.mf #mapWrap{display:none}`;document.head.appendChild(st);
 const el2=document.createElement('div');el2.id='mfUI';el2.innerHTML='<button type="button" id="mfOpen">平板 (B)</button><div id="mfShop" hidden></div><div id="mfTab" hidden><div id="mfPad"><canvas id="mfCv" width="520" height="520"></canvas><div id="mfBtns"></div></div><div id="mfPen" hidden></div></div>';document.body.appendChild(el2);
 $('mfOpen').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();mfOpenTab();});
 const pen=e=>{const p=$('mfPen');p.hidden=false;p.style.left=e.clientX+'px';p.style.top=e.clientY+'px';};
 $('mfTab').addEventListener('pointermove',pen);
 $('mfCv').addEventListener('pointerdown',e=>{pen(e);const r=$('mfCv').getBoundingClientRect(),x=((e.clientX-r.left)/r.width)*232-116,z=((e.clientY-r.top)/r.height)*232-116;
  let b=null,bd=16;for(const q of mfPoints(D.side)){const d=Math.hypot(q.x-x,q.z-z);if(d<bd){bd=d;b=q;}}if(b){MF.sel=b.n;SND.swap();mfDraw();}});
 $('mfShop').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();e.stopPropagation();mfUpgrade(b.dataset.k);}});
 $('mfBtns').addEventListener('pointerdown',e=>{const b=e.target.closest('button');e.stopPropagation();if(!b||b.disabled)return;const k=b.dataset.k;if(k==='close')mfClose();else mfDeploy(k);});
 for(const ev of ['touchstart','touchmove','mousedown','click'])for(const id of ['mfTab','mfOpen','mfShop'])$(id).addEventListener(ev,e=>e.stopPropagation(),{passive:true});return el2;}
function mfOpenTab(){if(!mfOn()||D.over||D.freezeT>0||Game.state!=='play'||MF.tab)return;if(P.veh){feed('先下载具',false);return;}
 MF.tab=true;IN.fire=false;IN.ads=false;if(document.pointerLockElement)document.exitPointerLock();const L=mfPoints(D.side);
 MF.sel=(P.dead?L[0]:L.slice().sort((a,b)=>Math.hypot(a.x-P.pos.x,a.z-P.pos.z)-Math.hypot(b.x-P.pos.x,b.z-P.pos.z))[0]).n;$('mfTab').hidden=false;mfDraw();}
function mfClose(){if(!MF||!MF.tab)return;MF.tab=false;$('mfTab').hidden=true;$('mfPen').hidden=true;if(!isTouch&&Game.state==='play'&&!D.over)requestLock();}
function mfDraw(){const cv=$('mfCv'),x=cv.getContext('2d'),W=cv.width,k=W/232,X=v=>(v+116)*k,M=MAPS.mian;
 x.clearRect(0,0,W,W);x.drawImage(M.relief(),X(-HF_H),X(-HF_H),2*HF_H*k,2*HF_H*k);
 const dot=(px,pz,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X(px),X(pz),r,0,7);x.fill();};
 for(const s of M.sup){x.fillStyle=s.type==='veh'?'#ffc830':'#7be08a';x.fillRect(X(s.x)-4,X(s.z)-4,8,8);}
 x.font='bold 17px sans-serif';x.textAlign='center';x.textBaseline='middle';
 for(const f of FLAGS){dot(f.x,f.z,15,f.own===1?'#2f7fd6':f.own===-1?'#d8372a':'#aaa');x.fillStyle='#fff';x.fillText(f.name,X(f.x),X(f.z));}
 const hz=M.hq[D.side==='atk'?0:1];x.fillStyle='#2f7fd6';x.fillRect(X(hz[0])-22,X(hz[1])-11,44,22);x.fillStyle='#fff';x.fillText('基地',X(hz[0]),X(hz[1]));
 for(const a of allies)if(a.alive)dot(a.pos.x,a.pos.z,3,'#9fd0ff');
 for(const v of VEH)if(v.alive&&v.friend){x.fillStyle='#d8f0ff';x.fillText(v.type==='tank'?'坦':'直',X(v.x),X(v.z));}
 if(!P.dead)dot(P.pos.x,P.pos.z,5,'#fff');
 const q=mfPoints(D.side).find(p=>p.n===MF.sel);if(q){x.strokeStyle='#ffd24a';x.lineWidth=3;x.beginPath();x.arc(X(q.x),X(q.z),22,0,7);x.stroke();}
 const near=q&&(P.dead||Math.hypot(q.x-P.pos.x,q.z-P.pos.z)<60),wait=P.dead?Math.max(0,Math.ceil(D.pRes-Game.t)):0;
 const btn=(id,t,s,ok)=>'<button type="button" data-k="'+id+'"'+(ok?'':' disabled')+'>'+t+'<br><small>'+s+'</small></button>';
 const vb=(t,n)=>{const c=Math.max(0,Math.ceil(MF.cd[t]-Game.t));return btn(t,n,c?'冷却 '+c+' 秒':!near?'离得太远':q.hot?'那里正在交火':'投放到这里',!c&&near&&!q.hot&&!wait);};
 const h='<b>'+(q?q.n:'请点选')+'</b><small>用笔点自己的据点或基地</small>'+(P.dead?btn('foot','步兵部署',wait?wait+' 秒后':q&&q.hot?'那里正在交火':'出发',!wait&&q&&!q.hot):'')+vb('tank','坦克')+vb('heli','直升机')+(P.dead?'':btn('close','收起平板','',true));
 if(h!==MF.padH){MF.padH=h;$('mfBtns').innerHTML=h;}}
