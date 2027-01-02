'use strict';
function bkPuppet(u){const sid=u[0],team=u[1],hum=u[10],friend=team===D.side,cls=u[13]||'assault';let opts;
 if(hum){const K=SKINS[u[11]|0]||SKINS[0];opts=Object.assign({},K.o,friend?{tag:u[12]}:{outline:true});}else opts=friend?{cls,trim:BK.COL[team],tag:u[12]}:{cls,trim:BK.COL[team],outline:true};
 const s=new Bot('grunt',new V3(u[2],u[3],u[4]),1,opts);
 Object.assign(s,{net:true,sid,team,friend,name:u[12],alive:true,hp:100,maxhp:100,protT:0,cls,tgt:null,alertT:0,slot:0,nades:{frag:0,molo:0},ammo:30,reloadT:0,walk:0,human:!!hum,bopt:opts});
 s.rx={x:u[2],y:u[3],z:u[4],yw:u[5],pt:u[6],hp:u[8],c:u[9],sl:u[18]|0,sk:u[11]|0};(friend?allies:enemies).push(s);if(hum&&u[17])wkRebuild(s,u[17]);return s;}
function railApply(r){const t=Game.t;
 if(SS.state!==r.s){const o=SS.state;SS.state=r.s;if(o==='calm'&&r.s==='warn'){banner('沙尘暴来袭','尽快进入室内，室外会持续掉血，视野极差');SND.klaxon();feed('沙尘暴即将来袭，躲进室内',false);}else if(r.s==='calm')feed('沙尘暴过去了',true);}
 SS.end=t+r.e;
 RAIL.bars.forEach((B,i)=>{const a=r.b[i];if(!a)return;const st=a[0];
  if(st!==B.state){
   if(st==='warn'){B.tr=B.tracks[a[2]]||B.tracks[0];B.dir=a[1];B.state='warn';B.t=t+a[4];B.g.position.set(B.dir>0?-130:130,0,B.tr.z);B.g.rotation.y=B.dir>0?0:Math.PI;SND.klaxon();}
   else if(st==='run'){B.tr=B.tracks[a[2]]||B.tracks[0];B.dir=a[1];B.state='run';B.hx=a[3];B.g.visible=true;B.g.rotation.y=B.dir>0?0:Math.PI;B.g.position.set(B.hx,0,B.tr.z);}
   else{B.state='idle';B.g.visible=false;if(B.tr)B.tr.hl.material.opacity=0;B.lampMat.emissiveIntensity=.3;}}
  else if(st==='run')B.hx=a[3];else if(st==='warn')B.t=t+a[4];});}
function bkApply(sn){NET.snapB=null;const K=D.bk;if(!K)return;
 K.tk=sn.tk;K.score=sn.sc;K.t=sn.kt;if(sn.dn)for(let i=0;i<3;i++)K.done[i]=!!sn.dn[i];
 if(sn.st>K.stage){K.stage=sn.st;bkSetHQ();K.warn=0;SND.klaxon();const nm=BK.SEC[sn.st-1];banner(nm+' 大区陷落',D.side==='atk'?'指挥部前移':'指挥部后撤 · 防线收缩');feed(nm+' 大区被攻陷',D.side==='atk');}
 sn.fl.forEach((a,i)=>{const f=FLAGS[i];if(!f)return;f.prog=a[0];const old=f.real;f.real=a[1]===1?'atk':a[1]===2?'def':0;f.lock=!!a[2];
  if(f.real!==old){feed('旗点 '+f.name+(f.real==='atk'?' 被红队占领':f.real==='def'?' 被蓝队占领':' 失去控制'),f.real===0?true:f.real===D.side);if(f.real)SND.klaxon();}});
 const seen=new Set();
 for(const u of sn.u){if(u[0]===NET.sid)continue;seen.add(u[0]);let p=NET.pu.get(u[0]);if(!p){if(!u[7])continue;p=bkPuppet(u);NET.pu.set(u[0],p);}
  p.rx={x:u[2],y:u[3],z:u[4],yw:u[5],pt:u[6],hp:u[8],c:u[9],sl:u[18]|0,sk:u[11]|0};if(u[17]&&p.human)wkRebuild(p,u[17]);if(!u[7]&&p.alive){p.alive=false;blowUp(p,null);}}
 for(const [id,p] of NET.pu){if(!seen.has(id)){if(p.alive){p.alive=false;blowUp(p,null);}NET.pu.delete(id);}}
 for(const u of sn.u){const p=NET.pu.get(u[0]);if(p){p.down=u[14]?{hp:1,t:9,rev:u[16]||0,call:0}:null;p.inVeh=!!u[15];}}
 if(sn.rl&&RAIL_ON)railApply(sn.rl);if(sn.vh)bkVehApply(sn.vh);if(sn.dr)bkDroneApply(sn.dr);}
function bkFlagsVis(){const act=bkAct(),my=D.side,near=(u,f)=>u.alive&&Math.hypot(u.pos.x-f.x,u.pos.z-f.z)<7&&Math.abs(u.pos.y-f.y)<4;
 for(const f of act){let pn=0,en=0;if(!P.dead&&Math.hypot(P.pos.x-f.x,P.pos.z-f.z)<7)pn++;for(const a of allies)if(near(a,f))pn++;for(const e of enemies)if(near(e,f))en++;f.an=my==='atk'?pn:en;f.dn=my==='atk'?en:pn;f.pn=pn;f.en=en;}
 for(const f of FLAGS){const act1=f.lock||act.includes(f);f.own=f.real===0?0:(f.real===my?1:-1);const pr=f.prog,cl=pr>.03?BK.COL.atk:pr<-.03?BK.COL.def:0xeeeeee;f.mat.color.setHex(cl);if(f.ban)f.ban.position.y=1.0+2.9*Math.min(1,Math.abs(pr));if(f.beam){f.beam.material.color.setHex(cl);f.beam.visible=act1;}}}
function bkClientTick(dt){envTick(dt);schTick(dt);hfFlush();fpTick(dt);const K=D.bk;if(!K)return;
 if(NET.snapB)bkApply(NET.snapB);
 if(D.over){NET.sendT=0;return;}
 if(D.freezeT>0){D.freezeT-=dt;if(D.freezeT<=0){banner('开战！',D.side==='atk'?'占住 A 区两个旗点':'守住旗点，别让他们占领');SND.klaxon();}}
 if(!$('bkBan').hidden&&Game.t>K.banT)$('bkBan').hidden=true;
 if(RAIL_ON)railTick(dt);{const Z0=MAPS[curMap];if(Z0.zipTick)Z0.zipTick();}
 {const e=IN.plant&&!P.plantPrev;P.plantPrev=IN.plant;if(e&&!P.dead&&!P.down&&!bkNearDown()){if(P.veh&&P.veh.type==='uav')bkUavEnd();else if(P.zip)bkZipEnd(true);else if(P.veh)vehExit();else{const v=nearVeh();if(v)vehEnter(v);else{const z=bkZipNear();if(z)bkZipGo(z);}}}}
 bkFlagsVis();bkDepTick(dt);bkBounds(dt);bkGuestExtra(dt);
 NET.sendT-=dt;if(NET.sendT<=0&&!P.dead&&NET.inGame){NET.sendT=.05;netSend({t:'s',x:r2(P.pos.x),y:r2(P.pos.y),z:r2(P.pos.z),yw:r2(P.yaw),pt:r2(P.pitch),hp:Math.round(P.hp),c:P.crouch?1:0,sl:P.slide?1:0,sk:skinI,iv:P.veh&&P.veh.type!=='uav'?1:0});}}
function bkEndClient(w){const K=D.bk;if(!K||D.over)return;D.over=true;K.winner=w;D.us=D.side===w?1:0;D.them=1-D.us;$('bkDep').hidden=true;K.depOpen=false;
 banner(D.us?'胜利':'失败',w==='atk'?'红队攻陷了'+bkPlace()+'防线':'蓝队守住了'+bkPlace());}
function bkNetDie(){P.dead=true;IN.fire=false;IN.ads=false;IN.plant=false;P.plantT=0;bkPlayerDie();netSend({t:'dead'});}
/* ---- 联机突破战：载具 / 倒地救援 / 连杀奖励 / 过场（房主权威，客人发指令） ---- */
function vehRelease(v){const pid=v.rpid;v.drv=null;v.rpid=null;v.inp=null;v.speed=0;const s=allies.concat(enemies).find(q=>q.pid===pid);if(s)s.inVeh=false;}
function vehRemote(v,dt){const I=v.inp;v.cd-=dt;if(!I)return;if(Game.t-I.t>6){vehRelease(v);return;}if(Game.t-I.t>1.5)return;
 const mx=I.mx,mz=I.mz;
 if(v.type==='tank'){v.yaw-=mx*1.1*dt*(mz>.1?-1:1);v.speed=lerp(v.speed,-mz*(mz<0?7:3.5),1-Math.exp(-2.5*dt));
  vehMove(v,-Math.sin(v.yaw)*v.speed*dt,-Math.cos(v.yaw)*v.speed*dt);v.y=lerp(v.y,groundAt(v.x,v.z,1,v.y+3,1.2),1-Math.exp(-10*dt));v.tyaw=I.yw;}
 else{v.yaw=angTo(v.yaw,I.yw,2.2,dt);const f=-mz*15,sd=mx*9,fx=-Math.sin(v.yaw),fz=-Math.cos(v.yaw);
  v.x=clamp(v.x+(fx*f+Math.cos(v.yaw)*sd)*dt,2-MAPR,MAPR-2);v.z=clamp(v.z+(fz*f-Math.sin(v.yaw)*sd)*dt,2-MAPR,MAPR-2);
  const floor=Math.max(hfAt(v.x,v.z),groundAt(v.x,v.z,2.5,100,100))+(v.y>3?2.2:.05);v.y=clamp(v.y+(Game.t<I.jt?7:I.c?-7:0)*dt,floor,28);v.tyaw=v.yaw;}}
function vehGuest(dt){const v=P.veh;v.cd-=dt;P.vel.set(0,0,0);if(v.type==='tank')IN.jump=false;
 const mx=clamp((IN.r-IN.l)+IN.joy.x,-1,1),mz=clamp((IN.b-IN.f)+IN.joy.y,-1,1);v.jl=v.jl||IN.jump;
 v.vsT=(v.vsT||0)-dt;if(v.vsT<=0){v.vsT=.05;netSend({t:'vi',i:VEH.indexOf(v),mx:r2(mx),mz:r2(mz),yw:r2(P.yaw),pt:r2(P.pitch),j:v.jl?1:0,c:IN.crouch?1:0});v.jl=false;}
 v.tyaw=P.yaw;
 if(v.type==='tank'){P.eye=2.9;if(IN.fire&&v.cd<=0){v.cd=2.2;const o=camera.getWorldPosition(new V3()),d=new V3(0,0,-1).applyQuaternion(camera.quaternion),h=hitscan(o,d,140),tp=h.type==='none'?o.clone().addScaledVector(d,140):h.p;
   netSend({t:'vf',i:VEH.indexOf(v),x:r2(tp.x),y:r2(tp.y),z:r2(tp.z)});shellFx(new V3(v.x-Math.sin(v.tyaw)*2.6,v.y+2,v.z-Math.cos(v.tyaw)*2.6),tp,()=>SND.boom(tp));SND.boom(v.g.position);P.shake=1.2;}}
 else{P.eye=1.5;if(IN.fire&&v.cd<=0){v.cd=.07;const o=camera.getWorldPosition(new V3()),d=new V3(0,0,-1).applyQuaternion(camera.quaternion);d.x+=rand(-.012,.012);d.y+=rand(-.012,.012);d.normalize();const h=hitscan(o,d,110);
   tracer(o.clone().addScaledVector(d,1.5).add(new V3(0,-.6,0)),h.type==='none'?o.clone().addScaledVector(d,110):h.p,lin(0xffd27a));
   if(h.type==='enemy')damageEnemy(h.e,14,h.head,h.p,d);else if(h.type==='veh')netSend({t:'vd',i:VEH.indexOf(h.v),d:h.v.type==='tank'?3:14});else if(h.type!=='none'){spark(h.p,3,h.n);hole(h.p,h.n||new V3(0,1,0));}}}
 IN.jump=false;P.pos.set(v.x,v.y,v.z);P.ground=false;}
function bkVehApply(L){L.forEach((a,i)=>{const v=VEH[i];if(!v)return;v.nx=a[0];v.ny=a[1];v.nz=a[2];v.nyaw=a[3];if(P.veh!==v)v.tyaw=a[4];
 if(a[5]<v.hp-.5)v.hitT=Game.t;v.hp=a[5];if(P.veh!==v)v.drv=a[7]?'o':null;
 if(v.nxInit===undefined){v.nxInit=1;v.x=a[0];v.y=a[1];v.z=a[2];v.yaw=a[3];}
 const al=!!a[6];
 if(v.alive&&!al){v.alive=false;if(P.veh===v)vehExit(true);vehBoom(v);feed((v.friend?'我方':'敌方')+(v.type==='tank'?'坦克':'直升机')+'被击毁',!v.friend);}
 else if(!v.alive&&al){v.alive=true;v.g.visible=true;v.g.rotation.set(0,0,0);v.x=a[0];v.y=a[1];v.z=a[2];v.yaw=a[3];feed((v.friend?'我方':'敌方')+'增援抵达：'+(v.type==='tank'?'坦克':'直升机'),v.friend);}});}
function bkVehTick(dt){vehBars(dt);const k=1-Math.exp(-14*dt);for(const v of VEH){if(!v.alive)continue;
 if(v.nx!==undefined){v.x+=(v.nx-v.x)*k;v.y+=(v.ny-v.y)*k;v.z+=(v.nz-v.z)*k;let dy=v.nyaw-v.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));v.yaw+=dy*k;}
 v.g.position.set(v.x,v.y,v.z);v.g.rotation.y=v.yaw;if(v.turret)v.turret.rotation.y=v.tyaw-v.yaw;if(v.rotor)v.rotor.rotation.y+=dt*(v.y>hfAt(v.x,v.z)+.5||v.drv?30:6);}}
function bkDroneApply(L){const K=D.bk;if(!K)return;
 while(K.drones.length<L.length){const t=L[K.drones.length][4]?'atk':'def',g=bkDroneMesh(BK.COL[t]);scene.add(g);K.drones.push({g,x:0,y:0,z:0,yaw:0,team:t});}
 while(K.drones.length>L.length){const d=K.drones.pop();scene.remove(d.g);}
 L.forEach((a,i)=>{const d=K.drones[i];d.g.position.set(a[0],a[1],a[2]);d.g.rotation.y=a[3];});}
function bkProxyDownTick(s,dt){const d=s.down;if(Game.t>d.call){d.call=Game.t+4;const hp=d.helper;if(!(hp&&hp.alive&&!hp.down&&hp.rv&&hp.rv.u===s))bkCallHelp(s);}
 let near=null;for(const o of (s.friend?allies:enemies))if(o!==s&&o.alive&&!o.down&&!o.zm&&hDist(o.pos,s.pos)<2.4){near=o;break;}
 const byP=d.byP>Game.t-.2;if(near)near.kneel=Game.t+.25;
 if(near||byP)d.rev+=dt*(near&&near.cls==='medic'?1.8:1);else d.rev=Math.max(0,d.rev-dt*.5);
 if(d.rev>=3)bkBotUp(s);}
function bkGuestExtra(dt){const K=D.bk;if(!K)return;if(D.cine)bkCineTick(dt);bkVehTick(dt);
 if(!D.cine){bkDownTick(dt);bkBombs(dt);}
 K.revU=null;if(!P.dead&&!P.down&&!P.veh&&!P.zip&&IN.plant&&!D.cine){const u=bkNearDown();if(u&&u.sid){K.revU=u;K.rvT=(K.rvT||0)-dt;if(K.rvT<=0){K.rvT=.1;netSend({t:'rv',id:u.sid});}}}
 bkRevFx();bkGlowTick();Game.score=Math.round(K.ps);}
function bnPlayerDie(){P.dead=true;IN.fire=false;IN.ads=false;IN.plant=false;P.plantT=0;netSend({t:'dead'});feed('你阵亡了 · 观战队友',true);SPEC.on=false;SPEC.delay=1.6;}
function bnPlant(st){if(NET.bn&&NET.role==='guest'){netSend({t:'plant',site:SITES.indexOf(st)});return;}doPlant(st,PU);}
function bnPurge(){if(NET.bn&&NET.role==='guest'){netSend({t:'purge'});return;}purged();}
function bnMsg(d,from){const t=d.t,bm=NET.mode==='bomb'||NET.mode==='bk'||NET.bn,host=NET.role==='host';
 if(t==='room'||t==='bs'||t==='rd'||t==='re'||t==='me'||(t==='ok'&&(d.mode==='bomb'||d.mode==='bk'))||t==='bke'||t==='kill'||t==='ex'){
  if(host)return true;
  if(t==='ok'){NET.role='guest';NET.opp=d.name||'房主';NET.mode=d.mode;if(d.bm)D.bkMap=d.bm;NET.me=d.pid;setDuMap(d.map);duSet('已加入房间 '+NET.room+' · 房主 '+NET.opp+' · 点「准备」');duUI();return true;}
  if(t==='room'){NET.mode=d.mode||'bomb';if(d.bm)D.bkMap=d.bm;NET.slots=d.slots.map(a=>({t:a[0],name:a[1],pid:a[2],ready:a[3]}));setDuMap(d.map);duUI();return true;}
  if(t==='bs'){if(NET.bn)NET.snapB=d;return true;}
  if(t==='rd'){if(NET.bn){if(D.rule==='bk')bkRound(d);else bnRound(d);}return true;}
  if(t==='bke'){if(NET.bn&&D.rule==='bk'&&!D.over)bkEndClient(d.w);return true;}
  if(t==='kill'){if(NET.bn&&!P.dead&&Game.state==='play'&&!NET.over){P.hp=0;die();}return true;}
  if(t==='ex'){if(NET.bn&&Game.state==='play'){NET.fxOnly=true;try{explodeFrag(new V3(d.x,d.y,d.z),'e',null);}finally{NET.fxOnly=false;}}return true;}
  if(t==='re'){if(!NET.bn)return true;D.endT=5;D.us=d.us;D.them=d.them;if(d.win){Game.score+=500;SND.fanfare();}banner(d.win?'回合胜利':'回合失败',d.reason+' · '+d.us+' : '+d.them);
   if(d.x>=0)destroySite(SITES[d.x]);else if(/清除/.test(d.reason)&&D.planted){D.planted.site.setState('normal');virusMesh.visible=false;}return true;}
  if(t==='me'){if(!NET.bn)return true;NET.over=true;NET.inGame=false;D.us=d.us;D.them=d.them;matchEnd();return true;}}
 if(!bm)return false;
 if(host){const s=from?allies.concat(enemies).find(q=>q.pid===from.__pid):null;
  switch(t){
  case 'join':return bnJoin(from,d),true;
  case 'mv':if(from)bnMove(from.__pid,d.slot|0);return true;
  case 'ready':{const i=NET.slots.findIndex(q=>q.t==='h'&&q.pid===(from&&from.__pid));if(i>=0){NET.slots[i].ready=d.v?1:0;bnRoom();}return true;}
  case 's':{if(!NET.inGame||!s||!s.alive)return true;s.rx={x:d.x,y:d.y,z:d.z,yw:d.yw,pt:d.pt,hp:d.hp,c:d.c,sl:d.sl|0,sk:d.sk|0,wk:d.wk};s.inVeh=!!d.iv;if(d.wk)wkRebuild(s,d.wk);const sl=NET.slots.find(q=>q.pid===from.__pid);if(sl)sl.sk=d.sk|0;return true;}
  case 'shot':if(NET.inGame){duelRemoteShot(d);netRelay(d,from);}return true;
  case 'eh':bnEh(d,from);return true;
  case 'rs':if(NET.inGame&&D.rule==='bk')bkRespawnProxy(from,d);return true;
  case 'dead':if(s&&s.alive){for(const v of VEH)if(v.rpid===from.__pid)vehRelease(v);s.selfDead=true;soldierDie(s,{name:s.lastBy||'?'});}return true;
  case 'plant':if(s&&s.alive&&s.team==='atk'&&D.virus.state==='bot'&&D.virus.carrier===s&&!D.planted&&D.freezeT<=0&&D.endT<=0){const st=SITES[d.site|0];if(st&&hDist(s.pos,st.c)<4)doPlant(st,s);}return true;
  case 'purge':if(s&&s.alive&&s.team==='def'&&D.planted&&D.endT<=0&&hDist(s.pos,D.planted.site.c)<4.5){purged();}return true;
  case 've':{const v=VEH[d.i|0];if(s&&s.alive&&!s.down&&v&&v.alive&&!v.drv&&v.team===s.team){v.drv='g';v.rpid=from.__pid;v.inp={mx:0,mz:0,yw:v.yaw,jt:0,c:0,t:Game.t};s.inVeh=true;}else if(from)netTo(from.__pid,{t:'vn',i:d.i|0});return true;}
  case 'vx':{const v=VEH[d.i|0];if(v&&from&&v.rpid===from.__pid)vehRelease(v);return true;}
  case 'vi':{const v=VEH[d.i|0];if(v&&from&&v.rpid===from.__pid&&v.inp)v.inp={mx:clamp(+d.mx||0,-1,1),mz:clamp(+d.mz||0,-1,1),yw:+d.yw||0,jt:d.j?Game.t+.12:(v.inp.jt||0),c:d.c?1:0,t:Game.t};return true;}
  case 'vf':{const v=VEH[d.i|0];if(v&&from&&v.rpid===from.__pid&&v.alive&&v.type==='tank'&&v.cd<=0){vehShell(v,new V3(+d.x||0,+d.y||0,+d.z||0));v.cd=2.2;}return true;}
  case 'vd':{const v=VEH[d.i|0];if(v&&v.alive&&s&&s.alive&&(v.rpid===from.__pid||v.team!==s.team))vehDmg(v,clamp(+d.d||0,0,400));return true;}
  case 'vb':{if(s&&s.alive)vehBlast(new V3(+d.x||0,+d.y||0,+d.z||0),s.team===D.side?'f':'e');return true;}
  case 'dn':if(s&&s.alive){if(d.v){if(!s.down){s.down={hp:45,t:999,rev:0,call:Game.t+4,byP:0,helper:null};s.m.g.rotation.order='YXZ';bkCallHelp(s);}}else if(s.down){const dd=s.down;s.down=null;if(dd.helper)dd.helper.rv=null;}}return true;
  case 'rv':{const t=allies.concat(enemies).find(q=>q.alive&&q.down&&q.sid===(d.id|0));if(s&&s.alive&&!s.down&&t&&t.team===s.team&&hDist(t.pos,s.pos)<4)t.down.byP=Game.t;return true;}
  case 'drn':if(s&&s.alive&&D.bk&&Game.t>(s.drnT||0)){s.drnT=Game.t+2;bkSpawnDrone(s.team,new V3(+d.x||0,+d.y||0,+d.z||0));}return true;
  case 'bmb':if(s&&s.alive&&D.bk&&Game.t>(s.bmbT||0)){s.bmbT=Game.t+.4;const bg=bkBombMesh();bg.position.set(+d.x||0,+d.y||0,+d.z||0);scene.add(bg);D.bk.bombs.push({x:+d.x||0,y:+d.y||0,z:+d.z||0,vy:-3,g:bg,pt:0,side:s.team===D.side?'f':'e'});}return true;
  case 'fi':if(s&&s.alive&&D.bk){netRelay(d,from);NET.fxOnly=true;try{ignite(new V3(+d.x||0,+d.y||0,+d.z||0),s.team===D.side?'f':'e',null,false);}finally{NET.fxOnly=false;}}return true;
  case 'dg':if(D.bk){hfDig(+d.x||0,+d.z||0,1.2,.6,-1.7);netRelay(d,from);}return true;
  case 'leave':if(from){NET.conns=NET.conns.filter(x=>x!==from);NET.conn=NET.conns[0]||null;bnGuestLeft(from.__pid);}return true;}
  return false;}
 switch(t){
  case 'start':if(Game.state==='menu'&&NET.meReady){NET.mode=d.mode||'bomb';Game.mode='demo';D.rule=NET.mode==='bk'?'bk':'bomb';if(d.bm)D.bkMap=d.bm;NET.bn=true;D.map=d.map;setDuMap(d.map);openDu(false);NET.go=true;start();NET.go=false;NET.inGame=true;}return true;
  case 'shot':case 'es':if(NET.inGame)duelRemoteShot(d);return true;
  case 'dmg':if(NET.inGame&&!P.dead&&!NET.over)hurtPlayer(d.d,{x:d.fx,z:d.fz});return true;
  case 'cx':if(NET.bn&&D.rule==='bk'&&D.cine)bkCineEnd();return true;
  case 'vn':if(NET.bn&&P.veh&&VEH.indexOf(P.veh)===(d.i|0))vehExit(true);return true;
  case 'vk':if(NET.bn&&P.veh){vehExit(true);P.hp=Math.max(1,P.hp-45);}return true;
  case 'up':if(NET.bn&&P.down)bkUp();return true;
  case 'ps':if(NET.bn&&D.bk){D.bk.ps+=(+d.v||0);if(d.v===100)Game.kills++;}return true;
  case 'fi':if(NET.bn&&Game.state==='play'){NET.fxOnly=true;try{ignite(new V3(+d.x||0,+d.y||0,+d.z||0),'e',null,true);}finally{NET.fxOnly=false;}}return true;
  case 'dg':if(NET.bn&&D.bk)hfDig(+d.x||0,+d.z||0,1.2,.6,-1.7);return true;}
 return false;}
function startMatch(){if(NET.bn&&NET.role==='guest')return D.rule==='bk'?bkClientStart():bnClientStart();if(D.rule==='duel')return duelStart();if(D.rule==='bk')return bkStart();if(D.rule==='bf')return bfStart();if(D.rule==='zm')return zmStart();if(D.rule==='tdm')return tdmStart();D.round=0;D.us=0;D.them=0;Game.score=0;Game.kills=0;D.side=Math.random()<.5?'atk':'def';startRound();}
function startRound(){VSET.live=VSET.on;vrmLatch();vrmClear();D.round++;let swap=false;
 if(D.round===DEMO.HALF+1){D.side=D.side==='atk'?'def':'atk';swap=true;}
 const atk=D.side==='atk';
 enemies.forEach(e=>scene.remove(e.m.g));enemies.length=0;allies.forEach(a=>scene.remove(a.m.g));allies.length=0;
 debris.forEach(d=>scene.remove(d.m));debris.length=0;RAGS.forEach(r=>r.pts.forEach(q=>scene.remove(q.m)));RAGS.length=0;clearThrows();
 SITES.forEach(s=>s.setState('normal'));virusMesh.visible=false;
 D.planted=null;D.uploadT=0;D.purgeT=0;D.purging=false;D.defuser=null;D.push=false;D.call=[0,0];D.noiseT=0;
 D.plan=Math.random()<.5?0:1;D.roundT=DEMO.ROUND_T;D.freezeT=DEMO.FREEZE_T;D.endT=0;
 Object.assign(P,{hp:100,armor:0,dead:false,reloading:false,cur:0,next:-1,swapT:0,ads:false,adsK:0,bloom:0,recoilP:0,recoilY:0,yaw:atk?0:Math.PI,pitch:0,eye:EYE,plantT:0,planting:false,hasBat:false,hasShovel:false});
 const sp=spawnsOf(D.side)[0];P.pos.set(sp[0],0,sp[1]);P.vel.set(0,0,0);P.kb.set(0,0,0);IN.fire=false;IN.ads=false;IN.plant=false;P.protT=Game.t+DEMO.FREEZE_T+1;
 clsApply();WEAP.forEach((w,i)=>{WS[i].ammo=w.mag||0;WS[i].res=w.res||0;});P.nades={frag:1,molo:1};for(const k in PB)PB[k]=0;clsPost();showWeapon(0);
 SPEC.on=false;SPEC.delay=1.6;document.body.classList.remove('spec');
 if(NET.bn&&NET.role==='host')bnRoster();else{
 for(let i=1;i<5;i++)allies.push(makeSoldier(D.side,true,i));
 for(let i=0;i<5;i++)enemies.push(makeSoldier(atk?'def':'atk',false,i));}
 const homes=[0,0,1,1,Math.random()<.5?0:1];teamBots('def').forEach((b,i)=>b.home=homes[i]);
 if(NET.bn&&NET.role==='host')bnVirus(atk);else if(atk)D.virus={state:'player',carrier:null,pos:new V3(),field:null,fetcher:null};
 else D.virus={state:'bot',carrier:enemies[(Math.random()*enemies.length)|0],pos:new V3(),field:null,fetcher:null};
 banner(swap?'攻守交换':'第 '+D.round+' 回合',atk?'你是进攻方 · 部署病毒，摧毁 Claube 算力中心':'你是防守方 · 保护 Claube 算力中心');
 feed(atk?'队友计划进攻 '+SITES[D.plan].name+' 点':'守住 A、B 两个节点，病毒插上就去清除');if(NET.bn&&NET.role==='host')bnSendRound(swap);updateHUD(true);}
function matchEnd(){if(NET.bn&&NET.role==='host')bnMe();const win=D.us>D.them,draw=D.us===D.them;Game.state='over';
 $('again').textContent=(D.rule==='duel'||NET.bn)?'回到房间':'再来一局';$('dCode').textContent=(D.rule==='duel'?'单挑 · ':'对局结束 · ')+MAPS[curMap].name;$('dTitle').textContent=draw?'平局':win?'胜利':'失败';
 $('dScore').textContent=Game.score;$('dKills').textContent=Game.kills;$('dWaveL').textContent=D.rule==='bk'?'占领分':D.rule==='bf'?'剩余兵力':'比分';$('dWave').textContent=D.rule==='bk'?Math.round(D.bk.score)+' / '+BK.GOAL:D.us+' : '+D.them;
 setTimeout(()=>showResult(draw?'draw':win?'win':'lose'),400);}
function demoPlayerDie(){if(NET.bn&&NET.role==='guest')return D.rule==='bk'?bkNetDie():bnPlayerDie();if(D.rule==='zm')return zmPlayerDie();if(D.rule==='duel')return duelPlayerDie();P.dead=true;IN.fire=false;IN.ads=false;IN.plant=false;P.plantT=0;
 if(D.rule==='bk')return bkPlayerDie();
 if(D.rule==='bf'){feed('你阵亡了 · 6 秒后复活',true);SPEC.on=false;SPEC.delay=1.6;if(!D.over){D.tkUs--;D.pRes=Game.t+6;bfCheck();}return;}
 if(D.rule==='tdm'){feed('你阵亡了 · 几秒后复活',true);SPEC.on=false;SPEC.delay=1.6;if(!D.over){D.them++;D.pRes=Game.t+4.5;tdmCheck();}return;}
 feed('你阵亡了 · 即将观战队友',true);if(D.virus.state==='player')dropVirus(P.pos.clone());SPEC.on=false;SPEC.delay=1.6;}
function updateDemo(dt){flagFx(dt);if(NET.bn){if(NET.role==='guest')return bnClientTick(dt);if(NET.inGame)bnSnap(dt);}if(D.rule==='duel')return updateDuel(dt);if(D.rule==='bk')return updateBk(dt);if(D.rule==='bf')return updateBf(dt);if(D.rule==='zm')return updateZm(dt);if(D.rule==='tdm')return updateTdm(dt);envTick(dt);
 if(P.dead&&!SPEC.on){SPEC.delay-=dt;P.eye=lerp(P.eye,.35,1-Math.exp(-3*dt));if(SPEC.delay<=0){SPEC.on=true;SPEC.init=false;SPEC.idx=0;document.body.classList.add('spec');}}
 if(D.planted&&D.planted.site.state==='infected'){const s=.5+.5*Math.sin(Game.t*(4+(1-D.uploadT/DEMO.UPLOAD_T)*10));const rm=D.planted.site.rackMat;rm.emissive.setRGB(1,.12+.1*s,.08);rm.emissiveIntensity=.7+.7*s;}
 if(D.endT>0){D.endT-=dt;if(D.endT<=0){if(D.us>=DEMO.WIN||D.them>=DEMO.WIN||D.round>=DEMO.HALF*2)matchEnd();else startRound();}return;}
 if(D.freezeT>0){D.freezeT-=dt;if(D.freezeT<=0){banner('行动！',D.side==='atk'?'队友去 '+SITES[D.plan].name+' 点 · 你带着病毒':'守住两个节点 · 留意报点');SND.klaxon();}return;}
 const atkAlive=teamUnits('atk').length,defAlive=teamUnits('def').length;
 if(defAlive===0)return roundEnd('atk','防守方全灭');
 if(!D.planted){D.roundT-=dt;
  if(atkAlive===0)return roundEnd('def','进攻方全灭');
  if(D.roundT<=0)return roundEnd('def','时间到 · 病毒没能部署');
  // 你拿着病毒去了另一个点：队友跟上
  if(D.side==='atk'&&D.virus.state==='player'&&!P.dead)for(let k=0;k<SITES.length;k++){if(k!==D.plan&&hDist(P.pos,SITES[k].c)<15&&hDist(P.pos,SITES[D.plan].c)>15){D.plan=k;D.push=true;feed('队友：跟你去 '+SITES[k].name+' 点');break;}}
  // 进攻方先在点外集合，人齐了或者时间不多了再一起冲
  if(!D.push){const st=SITES[D.plan],u=teamUnits('atk'),at=u.filter(x=>hDist(x.pos,st.stage)<5).length;
   if(D.roundT<DEMO.ROUND_T-28||at>=Math.min(3,u.length)||(D.side==='atk'&&!P.dead&&hDist(P.pos,st.c)<13)){D.push=true;if(D.side==='atk')feed('队友：冲 '+st.name+' 点！');}}}
 else{const st=D.planted.site;
  if(!D.purging)D.purgeT=0;D.purging=false;
  if(!D.defuser||!D.defuser.alive){let b=null,bd=1e9;for(const e of teamBots('def')){if(e.human)continue;const d=hDist(e.pos,st.c);if(d<bd){bd=d;b=e;}}D.defuser=b;D.purgeT=0;}
  D.uploadT-=dt;D.beepT-=dt;if(D.beepT<=0){D.beepT=clamp(D.uploadT/DEMO.UPLOAD_T,.12,1);SND.beep(st.c.clone().setY(1.1));}
  if(D.uploadT<=0){destroySite(st);return roundEnd('atk','Claube 算力中心已摧毁');}}
 // 掉在地上的病毒：进攻方的你走过去自动捡；进攻方 AI 里离得最近的去捡
 if(D.virus.state==='drop'){virusMesh.rotation.y+=dt*1.5;virusMesh.position.y=.15+Math.sin(Game.t*3)*.05;
  if(D.side==='atk'&&!P.dead&&hDist(P.pos,D.virus.pos)<1.2&&P.pos.y<1){D.virus.state='player';virusMesh.visible=false;SND.pickup();feed('你捡起了病毒',true);}
  else if(NET.bn&&bnPickup()){}
  else{let b=null,bd=1e9;for(const a of teamBots('atk')){if(a.human)continue;const d=hDist(a.pos,D.virus.pos);if(d<bd){bd=d;b=a;}}D.virus.fetcher=b;
   if(b&&bd<.9){D.virus.state='bot';D.virus.carrier=b;virusMesh.visible=false;if(b.friend)feed(b.name+' 捡起了病毒，去 '+SITES[D.plan].name+' 点');}}}}
/* ---- 机器人扔投掷物 ---- */
function tryNade(s,q,kind){if(!s.nades||Game.t<s.throwCD)return false;kind=kind||(s.nades.frag>0?'frag':s.nades.molo>0?'molo':null);if(!kind||s.nades[kind]<=0)return false;
 const p=s.eye();p.y-=.15;const d=hDist(p,q);if(d<4||d>22)return false;
 for(const f of (s.friend?allies.concat(P.dead?[]:[PU]):enemies))if(f!==s&&f.alive&&hDist(f.pos,q)<4.2)return false; // 不炸自己人
 const T=clamp(d/11,.45,1.4),v=new V3((q.x-p.x)/T,(q.y+.1-p.y)/T+8*T,(q.z-p.z)/T);
 let a=p.clone();for(let k=1;k<6;k++){const t=T*k/6,b=new V3(p.x+v.x*t,p.y+v.y*t-8*t*t,p.z+v.z*t);if(segBlocked(a,b))return false;a=b;} // 抛物线不能撞墙
 s.nades[kind]--;s.throwCD=Game.t+rand(7,12);const m=makeNade(kind);m.position.copy(p);scene.add(m);
 throws.push({kind,m,p,v,t:0,spin:new V3(rand(-12,12),rand(-6,6),rand(-12,12)),side:s.friend?'f':'e',own:s});
 if(s.friend)feed(s.name+(kind==='frag'?'：扔雷！':'：燃烧瓶！'));if(hDist(s.pos,P.pos)<14)SND.throwS();return true;}
function botNades(s,dt,busy){if(busy||!s.nades||Game.t<s.throwCD)return;
 // 病毒已部署、对面在清除：进攻方往主控台丢燃烧瓶
 if(D.rule==='bomb'&&D.planted&&s.team==='atk'&&D.purgeT>.8&&s.nades.molo>0){const c=D.planted.site.c;if(hDist(s.pos,c)<20&&tryNade(s,new V3(c.x,0,c.z+(s.pos.z>c.z?.8:-.8)),'molo'))return;}
 if(s.tgt&&Math.random()<dt*.22){const d=hDist(s.pos,s.tgt.pos);if(d>6&&d<20){const tv=s.tgt.isPlayer?P.vel:s.tgt.vel;tryNade(s,new V3(s.tgt.pos.x+tv.x*.6,0,s.tgt.pos.z+tv.z*.6));}}}
/* ---- 团队竞技 5V5：击杀 +1 分，先到 45 分获胜，阵亡后复活 ---- */
function pickSpawn(team,i){const L=spawnsOf(team),opp=teamUnits(team==='atk'?'def':'atk');let best=L[i%L.length],bs=-1;
 for(const p of L){let md=99,seen=false;const pa=new V3(p[0],1.6,p[1]);for(const o of opp){const dd=Math.hypot(o.pos.x-p[0],o.pos.z-p[1]);md=Math.min(md,dd);if(!seen&&dd<46&&!segBlocked(pa,new V3(o.pos.x,o.pos.y+1.6,o.pos.z)))seen=true;}md+=Math.random()*3-(seen?30:0);if(md>bs){bs=md;best=p;}}
 return best;}
function pickHunt(s){let p=null;const opp=oppList(s).filter(o=>o.alive);
 if(opp.length&&Math.random()<.7){const o=opp[(Math.random()*opp.length)|0];p=new V3(o.pos.x+rand(-4,4),0,o.pos.z+rand(-4,4));}
 for(let k=0;k<30;k++){if(p){p.x=clamp(p.x,-MAPR+1.5,MAPR-1.5);p.z=clamp(p.z,-MAPR+1.5,MAPR-1.5);const [i,j]=cellOf(p);if(!blocked[i*GN+j])break;}p=new V3(rand(7-MAPR,MAPR-7),0,rand(7-MAPR,MAPR-7));}
 return {p,f:bfs(p),until:Game.t+rand(6,11)};}
function huntGoal(s){if(s.inv&&Game.t<s.inv.until)return {field:s.inv.f,point:s.inv.p,act:'inv'};
 if(!s.hunt||Game.t>s.hunt.until||hDist(s.pos,s.hunt.p)<2)s.hunt=pickHunt(s);
 return {field:s.hunt.f,point:s.hunt.p,act:'move'};}
function resetP(sp,yaw){Object.assign(P,{hp:100,armor:0,dead:false,reloading:false,cur:0,next:-1,swapT:0,ads:false,adsK:0,bloom:0,recoilP:0,recoilY:0,yaw,pitch:0,eye:EYE,plantT:0,planting:false,hasBat:false,hasShovel:false,veh:null});vmRoot.visible=true;
 P.pos.set(sp[0],0,sp[1]);P.vel.set(0,0,0);P.kb.set(0,0,0);IN.fire=false;IN.ads=false;IN.plant=false;
 clsApply();WEAP.forEach((w,i)=>{WS[i].ammo=w.mag||0;WS[i].res=w.res||0;});P.nades={frag:1,molo:1};for(const k in PB)PB[k]=0;clsPost();showWeapon(0);}
function tdmStart(){D.us=0;D.them=0;D.over=false;D.respawn=[];D.round=1;Game.score=0;Game.kills=0;D.side=Math.random()<.5?'atk':'def';
 enemies.forEach(e=>scene.remove(e.m.g));enemies.length=0;allies.forEach(a=>scene.remove(a.m.g));allies.length=0;
 debris.forEach(d=>scene.remove(d.m));debris.length=0;RAGS.forEach(r=>r.pts.forEach(q=>scene.remove(q.m)));RAGS.length=0;clearThrows();virusMesh.visible=false;
 D.planted=null;D.virus={state:'none',carrier:null,pos:new V3(),field:null,fetcher:null};D.defuser=null;D.purgeT=0;D.push=true;D.freezeT=3;D.endT=0;D.roundT=0;
 resetP(spawnsOf(D.side)[0],D.side==='atk'?0:Math.PI);P.protT=Game.t+D.freezeT+1;
 SPEC.on=false;SPEC.delay=1.6;document.body.classList.remove('spec','canplant');
 for(let i=1;i<5;i++)allies.push(makeSoldier(D.side,true,i));
 for(let i=0;i<5;i++)enemies.push(makeSoldier(D.side==='atk'?'def':'atk',false,i));
 banner('团队竞技','5V5 · 先拿到 '+DEMO.TDM+' 分的队伍获胜');feed('击杀敌人 +1 分 · 阵亡几秒后复活');updateHUD(true);}
function tdmKill(s){if(D.over)return;if(s.friend)D.them++;else D.us++;
 D.respawn.push({team:s.team,friend:s.friend,slot:s.slot,t:Game.t+3});tdmCheck();}
function tdmCheck(){if(D.over||(D.us<DEMO.TDM&&D.them<DEMO.TDM))return;D.over=true;const w=D.us>=DEMO.TDM;
 banner(w?'胜利':'失败',D.us+' : '+D.them);setTimeout(()=>{if(Game.mode==='demo'&&D.rule==='tdm'&&D.over&&Game.state==='play')matchEnd();},1800);}
function tdmRespawnPlayer(){resetP(pickSpawn(D.side,0),D.side==='atk'?0:Math.PI);P.protT=Game.t+2;
 SPEC.on=false;SPEC.delay=1.6;document.body.classList.remove('spec');feed('你复活了 · 2 秒无敌',true);updateHUD(true);}
function updateTdm(dt){envTick(dt);
 if(P.dead&&!SPEC.on){SPEC.delay-=dt;P.eye=lerp(P.eye,.35,1-Math.exp(-3*dt));if(SPEC.delay<=0){SPEC.on=true;SPEC.init=false;SPEC.idx=0;document.body.classList.add('spec');}}
 if(D.freezeT>0){D.freezeT-=dt;if(D.freezeT<=0){banner('开战！','先拿到 '+DEMO.TDM+' 分获胜');SND.klaxon();}return;}
 if(D.over)return;
 for(let i=D.respawn.length-1;i>=0;i--){const r=D.respawn[i];if(Game.t>=r.t){D.respawn.splice(i,1);(r.friend?allies:enemies).push(makeSoldier(r.team,r.friend,r.slot,true));}}
 if(P.dead&&Game.t>=D.pRes)tdmRespawnPlayer();}
function tdmHUD(){const us=(P.dead?0:1)+allies.filter(a=>a.alive).length,them=enemies.filter(e=>e.alive).length;
 setT('waveN',`<span style="color:#6fb6ff">我方 ${D.us}</span> <span style="opacity:.55">:</span> <span style="color:#ff6a5a">${D.them} 敌方</span>`);
 const st=D.freezeT>0?'准备 '+Math.ceil(D.freezeT):'先到 '+DEMO.TDM+' 分获胜';
 setT('waveLeft',`团队竞技 · ${st}<div class="tbar"><i class="a" style="width:${Math.min(100,D.us/DEMO.TDM*100).toFixed(1)}%"></i></div><div class="tbar"><i class="d" style="width:${Math.min(100,D.them/DEMO.TDM*100).toFixed(1)}%"></i></div><div class="alive"><span class="a">${'■'.repeat(us)}</span><span class="x">${'■'.repeat(Math.max(0,5-us))}</span>　<span class="d">${'■'.repeat(them)}</span><span class="x">${'■'.repeat(Math.max(0,5-them))}</span></div>`);
 if(hudCache.prog!==''){setT('prog','');$('prog').style.display='none';}
 document.body.classList.remove('canplant');
 for(const id of ['mkA','mkB','mkV']){const el=$(id);if(el.style.display!=='none')el.style.display='none';}
 if(!P.dead&&P.protT>Game.t&&!hudCache.hint)setT('hint','复活保护中');}
function vehBuild(type,friend){const g=new THREE.Group(),col=friend?0x2f7fd6:0xd8372a;
 const M=(c,m=.5,r=.7)=>new THREE.MeshStandardMaterial({color:lin(c),metalness:m,roughness:r}),olive=M(0x4d5642,.3,.8),dark=M(0x23272b,.4,.6),mark=M(col,.2,.6);
 const B=(w,h,d,mat,x,y,z,par)=>{const m=new THREE.Mesh(boxGeo,mat);m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=true;(par||g).add(m);return m;};
 const o={g};g.rotation.order='YXZ';
 if(type==='tank'){B(3,.9,5,olive,0,.85,0);o.trk=[];for(const sx of [-1.7,1.7])for(let k=0;k<7;k++){const sz=-2.55+k*.85,sg=new THREE.Group();sg.position.set(sx,.5,sz);g.add(sg);B(.8,.8,.84,dark,0,0,0,sg);o.trk.push({g:sg,lx:sx,lz:sz});}B(3.2,.12,.6,mark,0,1.35,2.2);
  const tu=new THREE.Group();tu.position.set(0,1.5,0);g.add(tu);B(2.1,.7,2.4,olive,0,.35,.2,tu);B(.2,.2,3.6,dark,0,.4,-2.4,tu);B(.9,.12,.9,mark,0,.76,.3,tu);o.turret=tu;}
 else{B(1.8,1.6,4.2,olive,0,1.5,0);B(.5,.6,3.6,olive,0,1.7,3.6);B(1.6,.7,1.6,M(0x9fc3d8,.1,.2),0,1.9,-1.5);B(.12,.9,.12,dark,0,2.55,0);B(1.9,.2,.8,mark,0,1.0,.4);B(.1,.1,1.6,dark,.9,.9,-1);B(.1,.1,1.6,dark,-.9,.9,-1);
  const r=new THREE.Group();r.position.set(0,2.95,0);g.add(r);B(8.6,.06,.35,dark,0,0,0,r);B(.35,.06,8.6,dark,0,0,0,r);o.rotor=r;}
 if(!friend){const L=[];g.traverse(q=>{if(q.isMesh&&q.geometry===boxGeo)L.push(q);});for(const q of L){const h=new THREE.Mesh(boxGeo,OUTLINE_MAT);h.position.copy(q.position);h.rotation.copy(q.rotation);h.scale.set(q.scale.x+.16,q.scale.y+.16,q.scale.z+.16);q.parent.add(h);}}
 return o;}
function vehMake(type,team,x,z){const friend=team===D.side;const m=vehBuild(type,friend);scene.add(m.g);
 const v={type,team,friend,trk:m.trk,tp:0,tr:0,x,y:0,z,sx:x,sz:z,yaw:team==='atk'?0:Math.PI,tyaw:0,pitch:0,speed:0,hp:type==='tank'?700:320,max:type==='tank'?700:320,alive:true,drv:null,cd:0,respT:0,g:m.g,turret:m.turret,rotor:m.rotor,t:rand(0,6),stuck:0,lastX:x,lastZ:z,orb:rand(0,6)};
 v.y=type==='heli'?hfAt(x,z):groundAt(x,z,1,5,1);v.tyaw=v.yaw;v.g.position.set(x,v.y,z);v.g.rotation.y=v.yaw;VEH.push(v);return v;}
function vehInit(){VEH.forEach(v=>scene.remove(v.g));VEH.length=0;
 for(const [team,sg] of [['atk',1],['def',-1]]){vehMake('tank',team,-12,44*sg);vehMake('heli',team,12,44*sg);}}
function nearVeh(){if(P.dead||P.veh)return null;let b=null,bd=5;for(const v of VEH)if(v.alive&&v.friend&&!v.drv){const d=Math.hypot(v.x-P.pos.x,v.z-P.pos.z);if(d<bd){bd=d;b=v;}}return b;}
function vehEnter(v){if(NET.bn&&NET.role==='guest')netSend({t:'ve',i:VEH.indexOf(v)});P.veh=v;v.drv='p';IN.fire=false;IN.ads=false;vmRoot.visible=false;P.yaw=v.yaw;P.pitch=0;feed('上了'+(v.type==='tank'?'坦克':'直升机')+' · 按 E 下车',true);}
function vehExit(force){const v=P.veh;if(!v)return;P.ads=false;P.adsK=0;if(v.type==='heli'&&v.y>hfAt(v.x,v.z)+2.2&&!force){feed('降到地面附近才能下机',true);return;}
 if(NET.bn&&NET.role==='guest'&&v.type!=='uav')netSend({t:'vx',i:VEH.indexOf(v)});P.veh=null;v.drv=null;vmRoot.visible=true;P.eye=EYE;P.pos.set(v.x+3.2,v.y,v.z);P.pos.y=groundAt(P.pos.x,P.pos.z,.3,v.y+3,3);P.vel.set(0,0,0);P.ground=false;}
function vehDmg(v,d){if(!v.alive)return;if(NET.bn&&NET.role==='guest'){netSend({t:'vd',i:VEH.indexOf(v),d:Math.round(d)});if(v===P.veh){P.shake=Math.max(P.shake,.5);$('flash').style.opacity=clamp(d/200,.15,.5);flT=.2;SND.hurt();}return;}v.hp-=d;v.hitT=Game.t;if(v.drv==='p'){P.shake=Math.max(P.shake,.5);$('flash').style.opacity=clamp(d/200,.15,.5);flT=.2;SND.hurt();}
 if(v.hp<=0)vehDie(v);}
function vehParts(v,up){ // 零件四散
 v.g.updateMatrixWorld(true);const c=new V3(v.x,v.y+1.2,v.z),wp=new V3(),wq=new THREE.Quaternion(),ws=new V3();
 v.g.traverse(q=>{if(!q.isMesh||q.material===OUTLINE_MAT)return;q.getWorldPosition(wp);q.getWorldQuaternion(wq);q.getWorldScale(ws);
  const m=new THREE.Mesh(q.geometry,q.material);m.castShadow=true;m.position.copy(wp);m.quaternion.copy(wq);m.scale.copy(ws);scene.add(m);
  const out=wp.clone().sub(c);out.y=0;if(out.lengthSq()<1e-3)out.set(rand(-1,1),0,rand(-1,1));out.normalize().multiplyScalar(rand(4,10));
  const vel=out;vel.y=rand(5,11)+(v.turret&&q.parent===v.turret?up:0);if(v.rotor&&q.parent===v.rotor)vel.y+=rand(2,5);
  debris.push({m,v:vel,spin:new V3(rand(-8,8),rand(-8,8),rand(-8,8)),life:rand(3.5,6)});});}
function vehBoom(v){const c=new V3(v.x,v.y+1.2,v.z);SND.boom(c);flashLight(c,12,.6);spark(c,40,null,lin(0xffb040));
 for(let k=0;k<9;k++)puff(c.clone().add(new V3(rand(-1.8,1.8),rand(0,2),rand(-1.8,1.8))),rand(2.4,4),rand(1.2,2.2),new V3(rand(-1.2,1.2),rand(1,3),rand(-1.2,1.2)),lin(k%3?0x2a2622:0x5a3a20));
 vehParts(v,9);if(GQ>=3)ultraBlast(c,1.8);v.g.visible=false;const fr=v.friend;if(!(NET.bn&&NET.role==='guest'))explodeFrag(c,fr?'f':'e',null);P.shake=Math.max(P.shake,1.4*clamp(1-hDist(camera.position,c)/45,0,1));}
function vehDie(v){v.alive=false;v.respT=Game.t+(v.type==='tank'?55:45);const fr=v.friend;
 feed((fr?'我方':'敌方')+(v.type==='tank'?'坦克':'直升机')+'被击毁',fr?false:true);
 if(v.drv==='p'){vehExit(true);P.hp=Math.max(1,P.hp-45);}else if(v.rpid){netTo(v.rpid,{t:'vk'});vehRelease(v);}
 if(v.type==='heli'&&v.y>hfAt(v.x,v.z)+2.5){ // 失控坠毁：边转边掉，冒烟，落地再爆炸
  v.crash={vy:0,vyaw:(Math.random()<.5?-1:1)*rand(3,6),t:0,smk:0};const c=new V3(v.x,v.y+1.2,v.z);SND.boom(c);flashLight(c,8,.4);spark(c,22,null,lin(0xffb040));v.drv=null;return;}
 vehBoom(v);}
function vehCrashTick(v,dt){const k=v.crash;k.t+=dt;k.vy-=16*dt;v.y+=k.vy*dt;v.yaw+=k.vyaw*dt;v.x+=Math.sin(v.yaw)*-1.5*dt;v.z+=Math.cos(v.yaw)*-1.5*dt;
 v.g.position.set(v.x,v.y,v.z);v.g.rotation.set(Math.min(.8,k.t*.9),v.yaw,Math.min(.6,k.t*.7)*(k.vyaw>0?1:-1),'YXZ');if(v.rotor)v.rotor.rotation.y+=dt*28;
 k.smk-=dt;if(k.smk<=0){k.smk=.05;const c=new V3(v.x,v.y+1.2,v.z);puff(c,rand(1.4,2.4),rand(.9,1.5),new V3(rand(-.4,.4),rand(.3,1),rand(-.4,.4)),lin(Math.random()<.4?0xff7a28:0x2a2622));if(Math.random()<.4)spark(c,3,null,lin(0xffa040));}
 if(v.y<=hfAt(v.x,v.z)+.8||k.t>3.2){v.y=Math.max(v.y,hfAt(v.x,v.z));v.crash=null;v.g.rotation.set(0,0,0);vehBoom(v);}}
function vehBlast(p,side){for(const v of VEH){if(!v.alive||v.friend===(side==='f'))continue;const d=Math.hypot(v.x-p.x,(v.y+1)-p.y,v.z-p.z);if(d<5.5)vehDmg(v,(v.type==='tank'?220:300)*(1-d/5.5));}}
function vehMove(v,dx,dz){moveCircle(v,1.7,2.2,dx,dz,.5);v.x=clamp(v.x,2-MAPR,MAPR-2);v.z=clamp(v.z,2-MAPR,MAPR-2);}
function angTo(a,b,r,dt){let d=((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;return a+clamp(d,-r*dt,r*dt);}
function shellFx(o,tp,cb){if(!_shG){_shG=new THREE.CylinderGeometry(.1,.1,1.1,8);_shG.rotateX(Math.PI/2);_shM=new THREE.MeshBasicMaterial({color:0xffe6a0});}
 const m=new THREE.Mesh(_shG,_shM);m.position.copy(o);m.lookAt(tp);scene.add(m);const d=o.distanceTo(tp);SHELLS.push({m,o:o.clone(),tp:tp.clone(),t:0,dur:Math.max(.06,d/150),cb,lp:o.clone()});}
function shellTick(dt){for(let i=SHELLS.length-1;i>=0;i--){const q=SHELLS[i];q.t+=dt;const k=Math.min(1,q.t/q.dur);q.m.position.lerpVectors(q.o,q.tp,k);
  tracer(q.lp,q.m.position,lin(0xffc860));q.lp.copy(q.m.position);
  if(k>=1){scene.remove(q.m);SHELLS.splice(i,1);try{q.cb&&q.cb();}catch(e){}}}}
function vehShell(v,tp){const o=new V3(v.x-Math.sin(v.tyaw)*2.6,v.y+2,v.z-Math.cos(v.tyaw)*2.6);const fr=v.friend?'f':'e';shellFx(o,tp,()=>{explodeFrag(tp,fr,null);});SND.boom(o);flashLight(o,8,.2);v.smk=4.5;if(GQ>=3){const dx=-Math.sin(v.tyaw),dz=-Math.cos(v.tyaw),mp=new V3(v.x+dx*3.9,v.y+2.1,v.z+dz*3.9);smkEmit(mp,new V3(dx*7,.6,dz*7),9,.7,3.2,1.6,.5);smkEmit(mp,new V3(dx*2,1,dz*2),6,1,4.2,2.2,.38);}v.cd=v.drv==='p'?2.2:3.6;}
function vehPlayer(dt){const v=P.veh;if(!v||!v.alive){vehExit(true);return;}if(v.type==='uav')return uavPlayer(dt);
 {const tk=v.type==='tank'&&!D.cine;P.ads=tk&&IN.ads;P.adsK=lerp(P.adsK,P.ads?1:0,1-Math.exp(-10*dt));}
 if(NET.bn&&NET.role==='guest')return vehGuest(dt);
 const mx=clamp((IN.r-IN.l)+IN.joy.x,-1,1),mz=clamp((IN.b-IN.f)+IN.joy.y,-1,1);v.cd-=dt;if(v.type==='tank')IN.jump=false;
 P.vel.set(0,0,0);
 if(v.type==='tank'){v.yaw-=mx*1.1*dt*(mz>.1?-1:1);v.speed=lerp(v.speed,-mz*(mz<0?7:3.5),1-Math.exp(-2.5*dt));
  vehMove(v,-Math.sin(v.yaw)*v.speed*dt,-Math.cos(v.yaw)*v.speed*dt);v.y=lerp(v.y,groundAt(v.x,v.z,1,v.y+3,1.2),1-Math.exp(-10*dt));v.tyaw=P.yaw;
  P.eye=2.9;if(IN.fire&&v.cd<=0){const o=camera.getWorldPosition(new V3()),d=new V3(0,0,-1).applyQuaternion(camera.quaternion),h=hitscan(o,d,140);vehShell(v,h.type==='none'?o.clone().addScaledVector(d,140):h.p);P.shake=1.2;}}
 else{v.yaw=angTo(v.yaw,P.yaw,2.2,dt);const f=-mz*15,s=mx*9,fx=-Math.sin(v.yaw),fz=-Math.cos(v.yaw);
  v.x=clamp(v.x+(fx*f+Math.cos(v.yaw)*s)*dt,2-MAPR,MAPR-2);v.z=clamp(v.z+(fz*f-Math.sin(v.yaw)*s)*dt,2-MAPR,MAPR-2);
  const floor=Math.max(hfAt(v.x,v.z),groundAt(v.x,v.z,2.5,100,100))+(v.y>3?2.2:.05);v.y=clamp(v.y+(IN.jump?7:IN.crouch?-7:0)*dt,floor,28);IN.jump=false;
  P.eye=1.5;if(IN.fire&&v.cd<=0){v.cd=.07;const o=camera.getWorldPosition(new V3()),d=new V3(0,0,-1).applyQuaternion(camera.quaternion);d.x+=rand(-.012,.012);d.y+=rand(-.012,.012);d.normalize();const h=hitscan(o,d,110);
   tracer(o.clone().addScaledVector(d,1.5).add(new V3(0,-.6,0)),h.type==='none'?o.clone().addScaledVector(d,110):h.p,lin(0xffd27a));
   if(h.type==='enemy')damageEnemy(h.e,14,h.head,h.p,d);else if(h.type==='veh')vehDmg(h.v,h.v.type==='tank'?3:14);else if(h.type!=='none'){spark(h.p,3,h.n);hole(h.p,h.n||new V3(0,1,0));}}}
 P.pos.set(v.x,v.y,v.z);P.ground=false;}
function vehAI(v,dt){v.cd-=dt;const me=v.friend?1:-1,foes=v.friend?enemies:allies;
 let tg=null,bd=v.type==='tank'?46:36;for(const e of foes){if(!e.alive)continue;const d=Math.hypot(e.pos.x-v.x,e.pos.z-v.z);if(d<bd&&!segBlocked(new V3(v.x,v.y+2.2,v.z),new V3(e.pos.x,e.pos.y+1,e.pos.z))){bd=d;tg=e;}}
 let fl=null,fd=1e9;for(const f of (FLAGSA||FLAGS)){if(f.own===me)continue;const d=Math.hypot(f.x-v.x,f.z-v.z);if(d<fd){fd=d;fl=f;}}if(!fl)fl=(FLAGSA||FLAGS)[0];
 if(v.type==='tank'){const want=new V3();
  if(fd>9&&fl.f&&flowDirF(fl.f,_w.set(v.x,0,v.z),want)){v.yaw=angTo(v.yaw,Math.atan2(-want.x,-want.z),1.3,dt);const al=Math.abs(((Math.atan2(-want.x,-want.z)-v.yaw+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI);
   v.speed=lerp(v.speed,al<.5?4.6:0,1-Math.exp(-2*dt));vehMove(v,-Math.sin(v.yaw)*v.speed*dt,-Math.cos(v.yaw)*v.speed*dt);}else v.speed=0;
  v.y=lerp(v.y,groundAt(v.x,v.z,1,v.y+3,1.2),1-Math.exp(-10*dt));
  v.stuck+=dt;if(v.stuck>2){v.stuck=0;if(Math.hypot(v.x-v.lastX,v.z-v.lastZ)<.8&&fd>9)v.yaw+=rand(-1.5,1.5);v.lastX=v.x;v.lastZ=v.z;}
  if(tg){v.tyaw=angTo(v.tyaw,Math.atan2(-(tg.pos.x-v.x),-(tg.pos.z-v.z)),1.6,dt);const al=Math.abs(((Math.atan2(-(tg.pos.x-v.x),-(tg.pos.z-v.z))-v.tyaw+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI);
   if(al<.1&&v.cd<=0)vehShell(v,new V3(tg.pos.x+rand(-1.2,1.2),tg.pos.y,tg.pos.z+rand(-1.2,1.2)));}else v.tyaw=angTo(v.tyaw,v.yaw,1,dt);}
 else{v.orb+=dt*.45;const ox=fl.x+Math.cos(v.orb)*9,oz=fl.z+Math.sin(v.orb)*9,dx=ox-v.x,dz=oz-v.z,d=Math.hypot(dx,dz)||1,sp=Math.min(10,d*1.2);
  v.x+=dx/d*sp*dt;v.z+=dz/d*sp*dt;v.yaw=angTo(v.yaw,Math.atan2(-dx,-dz),1.5,dt);
  const floor=Math.max(hfAt(v.x,v.z),groundAt(v.x,v.z,2.5,100,100))+9;v.y=lerp(v.y,floor+3,1-Math.exp(-1.5*dt));
  if(tg&&v.cd<=0){v.cd=.16;const o=new V3(v.x,v.y+1,v.z),t=new V3(tg.pos.x,tg.pos.y+1,tg.pos.z);tracer(o,t,lin(0xffd27a));if(Math.random()<.55)damageSoldier(tg,rand(7,11),{pos:o,name:v.friend?'我方直升机':'敌方直升机',friend:v.friend,alive:false});}}}
function vehHud(dt){const cv=$('vhC');if(!cv)return;const v=P.veh,on=Game.state==='play'&&v&&v.alive&&v.type!=='uav'&&!P.dead&&!D.cine;
 document.body.classList.toggle('tscope',!!(on&&v.type==='tank'&&P.adsK>.6)); // 开镜时收起挡视野的面板和用不上的按钮
 if(!on){if(!cv.hidden){cv.hidden=true;document.body.classList.remove('inveh');}return;}
 if(cv.hidden){cv.hidden=false;document.body.classList.add('inveh');}
 const dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;if(cv.width!==(W*dpr|0)||cv.height!==(H*dpr|0)){cv.width=W*dpr|0;cv.height=H*dpr|0;}
 const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
 const tank=v.type==='tank',cx=W/2,cy=H/2,ink='#7df9ff',warn='#ff5a4a',sc=P.adsK;
 VHD.rt-=dt;if(VHD.rt<=0){VHD.rt=.1;const o=camera.getWorldPosition(new V3()),d=new V3(0,0,-1).applyQuaternion(camera.quaternion),h=hitscan(o,d,400);VHD.rg=h.type==='none'?0:h.t;}
 {const k=1-Math.exp(-6*dt),vx=(v.x-VHD.sx)/Math.max(dt,.001),vz=(v.z-VHD.sz)/Math.max(dt,.001),vy=(v.y-VHD.py)/Math.max(dt,.001);VHD.sp=lerp(VHD.sp,Math.hypot(vx,vz),k);VHD.vy=lerp(VHD.vy,vy,k);VHD.sx=v.x;VHD.sz=v.z;VHD.py=v.y;}
 x.lineWidth=1.6;x.strokeStyle=ink;x.fillStyle=ink;x.shadowColor='rgba(80,230,255,.7)';x.shadowBlur=6;x.font='600 13px ui-monospace,Menlo,Consolas,monospace';x.textBaseline='middle';
 const hdg=((-P.yaw*180/Math.PI)%360+360)%360,txt=(t,px,py,al,col,sz)=>{x.textAlign=al||'center';x.fillStyle=col||ink;if(sz)x.font='600 '+sz+'px ui-monospace,Menlo,Consolas,monospace';x.fillText(t,px,py);if(sz)x.font='600 13px ui-monospace,Menlo,Consolas,monospace';};
 if(sc>.6){ // ===== 坦克炮长镜 =====
  const R=Math.min(W,H)*.43;x.save();x.shadowBlur=0;x.fillStyle='rgba(0,0,0,.94)';x.beginPath();x.rect(0,0,W,H);x.moveTo(cx+R,cy);x.arc(cx,cy,R,0,Math.PI*2,true);x.fill('evenodd');x.restore();
  x.strokeStyle='rgba(125,249,255,.55)';x.beginPath();x.arc(cx,cy,R,0,7);x.stroke();
  x.beginPath();x.moveTo(cx-R,cy);x.lineTo(cx-18,cy);x.moveTo(cx+18,cy);x.lineTo(cx+R,cy);x.moveTo(cx,cy+18);x.lineTo(cx,cy+R);x.stroke();
  x.beginPath();for(let i=1;i<=8;i++){const dx=i*R/9,l=i%2?6:11;x.moveTo(cx-dx,cy-l);x.lineTo(cx-dx,cy+l);x.moveTo(cx+dx,cy-l);x.lineTo(cx+dx,cy+l);}
  for(let i=1;i<=6;i++){const dy=i*R/8,l=i%2?6:11;x.moveTo(cx-l,cy+dy);x.lineTo(cx+l,cy+dy);}x.stroke();
  x.beginPath();x.arc(cx,cy,2.2,0,7);x.fill();x.beginPath();x.arc(cx,cy,34,0,7);x.stroke();
  txt('主炮镜 x3.6',cx,cy-R-16,'center');txt(VHD.rg?'测距 '+Math.round(VHD.rg)+' m':'测距 ---',cx+R*.62,cy+R*.74,'center');
  txt(v.cd<=0?'炮弹就绪':'装填 '+Math.max(0,v.cd).toFixed(1)+' s',cx-R*.62,cy+R*.74,'center',v.cd<=0?ink:warn);
  txt('航向 '+String(Math.round(hdg)).padStart(3,'0')+'°',cx,cy+R+16,'center');}
 else{
  const a=1-sc*1.6;x.globalAlpha=Math.max(0,a);
  // 航向带
  {const tw=Math.min(420,W*.5),tx=cx-tw/2,ty=34;x.save();x.beginPath();x.rect(tx,ty-16,tw,40);x.clip();x.lineWidth=1.4;
   for(let d=-40;d<=40;d++){const dg=Math.round(hdg)+d,px=cx+(dg-hdg)*(tw/80),m=((dg%360)+360)%360;if(m%5)continue;const big=m%15===0;x.beginPath();x.moveTo(px,ty+(big?0:4));x.lineTo(px,ty+10);x.stroke();
    if(big){const L=m===0?'N':m===90?'E':m===180?'S':m===270?'W':String(m);txt(L,px,ty+22,'center',L.length===1?'#fff':ink);}}x.restore();
   x.beginPath();x.moveTo(cx,ty-13);x.lineTo(cx-6,ty-20);x.lineTo(cx+6,ty-20);x.closePath();x.fill();txt(String(Math.round(hdg)).padStart(3,'0'),cx,ty-30,'center','#fff',14);}
  // 目标框
  {const L=tank?enemies:enemies;let n=0;const q=new V3();const mark=(px,py,pz,d,lab)=>{q.set(px,py,pz).project(camera);if(q.z>1||Math.abs(q.x)>.96||Math.abs(q.y)>.9)return;const X=(q.x*.5+.5)*W,Y=(-q.y*.5+.5)*H,s=Math.max(7,Math.min(20,150/Math.max(d,6)));
    x.strokeStyle=warn;x.lineWidth=1.4;x.beginPath();x.moveTo(X-s,Y-s+5);x.lineTo(X-s,Y-s);x.lineTo(X-s+5,Y-s);x.moveTo(X+s-5,Y-s);x.lineTo(X+s,Y-s);x.lineTo(X+s,Y-s+5);x.moveTo(X-s,Y+s-5);x.lineTo(X-s,Y+s);x.lineTo(X-s+5,Y+s);x.moveTo(X+s-5,Y+s);x.lineTo(X+s,Y+s);x.lineTo(X+s,Y+s-5);x.stroke();txt(Math.round(d)+(lab||''),X,Y+s+10,'center',warn,11);};
   for(const e of enemies){if(!e.alive||n>=8)continue;const d=Math.hypot(e.pos.x-v.x,e.pos.z-v.z);if(d>85)continue;mark(e.pos.x,e.pos.y+1,e.pos.z,d);n++;}
   for(const o of VEH){if(o===v||!o.alive||o.friend)continue;const d=Math.hypot(o.x-v.x,o.z-v.z);if(d>140)continue;mark(o.x,o.y+1.5,o.z,d,o.type==='tank'?' 坦':' 机');}x.strokeStyle=ink;}
  // 准星
  x.lineWidth=1.8;x.beginPath();x.arc(cx,cy,tank?22:16,0,7);x.stroke();x.beginPath();x.arc(cx,cy,1.8,0,7);x.fill();
  x.beginPath();for(let i=0;i<4;i++){const an=i*Math.PI/2,r1=tank?22:16,r2=r1+9;x.moveTo(cx+Math.cos(an)*r1,cy+Math.sin(an)*r1);x.lineTo(cx+Math.cos(an)*r2,cy+Math.sin(an)*r2);}x.stroke();
  txt(VHD.rg?Math.round(VHD.rg)+' m':'---',cx,cy+(tank?42:36),'center');
  if(tank){const rd=v.cd<=0?1:1-v.cd/2.2;x.beginPath();x.arc(cx,cy,30,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(rd,0,1));x.strokeStyle=v.cd<=0?ink:warn;x.lineWidth=3;x.stroke();x.lineWidth=1.6;x.strokeStyle=ink;}
  // 左下：机体状态
  {const bx=34,by=H-86,bw=210,f=clamp(v.hp/v.max,0,1),lowc=f<.3?warn:ink;x.fillStyle='rgba(8,18,24,.55)';x.shadowBlur=0;x.fillRect(bx-12,by-34,bw+24,86);x.shadowBlur=6;
   x.strokeStyle=lowc;x.lineWidth=1.4;x.strokeRect(bx,by+8,bw,10);x.fillStyle=lowc;x.fillRect(bx+2,by+10,(bw-4)*f,6);
   txt(tank?'装甲':'机体',bx,by-18,'left','#fff',12);txt(Math.round(f*100)+'%',bx+bw,by-18,'right',lowc,14);
   txt('速度 '+Math.round(VHD.sp*3.6)+' km/h',bx,by+34,'left');if(!tank)txt('升降 '+(VHD.vy>=0?'+':'')+VHD.vy.toFixed(1),bx+bw,by+34,'right');}
  if(tank){ // 车体/炮塔示意
   const bx=W-96,by=H-110;x.save();x.fillStyle='rgba(8,18,24,.55)';x.shadowBlur=0;x.fillRect(bx-62,by-62,124,124);x.restore();
   x.save();x.translate(bx,by);x.rotate(((v.yaw-P.yaw)%(Math.PI*2)));x.strokeStyle=ink;x.lineWidth=1.6;x.strokeRect(-14,-24,28,48);x.beginPath();x.moveTo(-14,-24);x.lineTo(14,-24);x.stroke();x.fillStyle='rgba(125,249,255,.25)';x.fillRect(-14,-24,28,48);x.restore();
   x.beginPath();x.arc(bx,by,10,0,7);x.stroke();x.beginPath();x.moveTo(bx,by);x.lineTo(bx,by-48);x.moveTo(bx-5,by-40);x.lineTo(bx,by-48);x.lineTo(bx+5,by-40);x.stroke();txt('车体 / 炮塔',bx,by+72,'center','#fff',11);
   const gx=cx,gy=H-60,gw=230,gr=v.cd<=0?1:1-v.cd/2.2;x.strokeRect(gx-gw/2,gy,gw,9);x.fillStyle=v.cd<=0?ink:warn;x.fillRect(gx-gw/2+2,gy+2,(gw-4)*clamp(gr,0,1),5);txt(v.cd<=0?'主炮 · 就绪':'主炮 · 装填 '+Math.max(0,v.cd).toFixed(1)+' s',gx,gy-12,'center',v.cd<=0?'#fff':warn);txt('右键开镜',gx,gy+26,'center','rgba(255,255,255,.6)',11);}
  else{ // 直升机：俯仰梯 + 高度
   const alt=Math.max(0,v.y-Math.max(hfAt(v.x,v.z),0)),ppd=H/70,pit=P.pitch*180/Math.PI;x.save();x.beginPath();x.rect(cx-130,cy-150,260,300);x.clip();x.lineWidth=1.3;
   for(let d=-40;d<=40;d+=5){const py=cy-(d-pit)*ppd;if(Math.abs(py-cy)>150)continue;const big=d%10===0;if(d===0){x.beginPath();x.moveTo(cx-120,py);x.lineTo(cx-44,py);x.moveTo(cx+44,py);x.lineTo(cx+120,py);x.stroke();continue;}
    if(!big)continue;x.beginPath();x.moveTo(cx-60,py);x.lineTo(cx-30,py);x.moveTo(cx+30,py);x.lineTo(cx+60,py);x.stroke();txt(String(Math.abs(d)),cx-72,py,'center',ink,11);txt(String(Math.abs(d)),cx+72,py,'center',ink,11);}x.restore();
   const bx=W-60,by=cy;x.fillStyle='rgba(8,18,24,.55)';x.shadowBlur=0;x.fillRect(bx-68,by-26,100,52);x.shadowBlur=6;x.strokeRect(bx-68,by-26,100,52);txt('高度',bx-18,by-12,'center','#fff',11);txt(Math.round(alt)+' m',bx-18,by+8,'center',ink,18);
   txt('机枪 · 右键无',cx,H-58,'center','rgba(255,255,255,.6)',11);}
  x.globalAlpha=1;}
}
function vehTilt(v,dt){if(v.type!=='tank'||!v.alive||!v.trk)return;const sn=Math.sin(v.yaw),cs=Math.cos(v.yaw),fx=-sn,fz=-cs,rx=cs,rz=-sn,H=(x,z)=>groundAt(x,z,1,v.y+3,1.2),yb=v.y;
 const hf=H(v.x+fx*2.5,v.z+fz*2.5),hb=H(v.x-fx*2.5,v.z-fz*2.5),hr=H(v.x+rx*1.7,v.z+rz*1.7),hl=H(v.x-rx*1.7,v.z-rz*1.7);
 const tp=clamp(Math.atan2(hf-hb,5),-.5,.5),tr=clamp(Math.atan2(hr-hl,3.4),-.4,.4),k=1-Math.exp(-7*(dt||1/60));v.tp+=(tp-v.tp)*k;v.tr+=(tr-v.tr)*k;
 v.g.rotation.x=v.tp;v.g.rotation.z=v.tr;const tpn=Math.tan(v.tp),trn=Math.tan(v.tr);
 for(const t of v.trk){const wx=v.x+t.lx*rx-t.lz*fx,wz=v.z+t.lx*rz-t.lz*fz,plane=yb-t.lz*tpn+t.lx*trn,d=H(wx,wz)-plane;t.g.position.y=lerp(t.g.position.y,.5+clamp(d,-.3,.35),.4);t.g.rotation.x=lerp(t.g.rotation.x,0,.2);}}
function vehBars(dt){shellTick(dt||1/60);vehHud(dt||1/60);for(const v of VEH)vehTilt(v,dt);const box=$('vhp');if(!box)return;if(box.childElementCount>VEH.length){box.innerHTML='';VEH.forEach(v=>{v.bar=null;});}const on=Game.state==='play';
 for(const v of VEH){let show=on&&(v.alive||v.crash)&&v.hitT&&Game.t-v.hitT<4&&P.veh!==v;let p;
  if(show){p=new V3(v.x,v.y+(v.type==='tank'?3.3:4.4),v.z).project(camera);if(p.z>1||p.z<-1||Math.abs(p.x)>1.1||Math.abs(p.y)>1.1||hDist(camera.position,v)>170)show=false;}
  if(!v.bar){if(!show)continue;const d=document.createElement('div');d.className='vb '+(v.friend?'f':'e');d.innerHTML='<span></span><i></i>';box.appendChild(d);v.bar=d;v.barI=d.querySelector('i');v.barS=d.querySelector('span');}
  if(!show){if(v.bar.style.display!=='none')v.bar.style.display='none';continue;}
  v.bar.style.display='block';v.bar.style.left=((p.x*.5+.5)*innerWidth).toFixed(0)+'px';v.bar.style.top=((-p.y*.5+.5)*innerHeight).toFixed(0)+'px';
  const r=clamp(v.hp/v.max,0,1);v.barI.style.width=(r*100).toFixed(0)+'%';v.barS.textContent=(v.friend?'我方':'敌方')+(v.type==='tank'?'坦克':'直升机')+' '+Math.ceil(r*100)+'%';}}
function vehUpdate(dt){vehBars(dt);for(const v of VEH){
  if(!v.alive){if(v.crash){vehCrashTick(v,dt);continue;}if(Game.t>v.respT&&!(typeof RAIL_ON!=='undefined'&&RAIL_ON&&SS.state!=='calm')){v.alive=true;v.hp=v.max;v.x=v.sx;v.z=v.sz;v.y=v.type==='heli'?hfAt(v.x,v.z):groundAt(v.x,v.z,1,5,1);v.yaw=v.team==='atk'?0:Math.PI;v.speed=0;v.g.visible=true;v.g.rotation.set(0,0,0);v.crash=null;v.drv=null;feed((v.friend?'我方':'敌方')+'增援抵达：'+(v.type==='tank'?'坦克':'直升机'),v.friend);}continue;}
  if(v.drv!=='p'){if(v.rpid)vehRemote(v,dt);else vehAI(v,dt);}
  v.g.position.set(v.x,v.y,v.z);v.g.rotation.y=v.yaw;if(v.turret)v.turret.rotation.y=v.tyaw-v.yaw;if(v.rotor)v.rotor.rotation.y+=dt*(v.y>hfAt(v.x,v.z)+.5||v.drv?30:6);}}
function bfStart(){D.us=0;D.them=0;D.tkUs=BF.TK;D.tkThem=BF.TK;D.over=false;D.respawn=[];D.round=1;Game.score=0;Game.kills=0;D.side=Math.random()<.5?'atk':'def';
 enemies.forEach(e=>scene.remove(e.m.g));enemies.length=0;allies.forEach(a=>scene.remove(a.m.g));allies.length=0;
 debris.forEach(d=>scene.remove(d.m));debris.length=0;RAGS.forEach(r=>r.pts.forEach(q=>scene.remove(q.m)));RAGS.length=0;clearThrows();virusMesh.visible=false;
 D.planted=null;D.virus={state:'none',carrier:null,pos:new V3(),field:null,fetcher:null};D.defuser=null;D.purgeT=0;D.push=true;D.freezeT=BF.FREEZE;D.endT=0;D.roundT=0;D.bleed=0;
 resetP(spawnsOf(D.side)[0],D.side==='atk'?0:Math.PI);P.protT=Game.t+D.freezeT+1;
 SPEC.on=false;SPEC.delay=1.6;document.body.classList.remove('spec','canplant');
 for(let i=1;i<8;i++)allies.push(makeSoldier(D.side,true,i));
 for(let i=0;i<8;i++)enemies.push(makeSoldier(D.side==='atk'?'def':'atk',false,i));
 FLAGS.forEach(f=>{f.f=bfs(f.v);});vehInit();document.body.classList.add('bf');D.assignT=0;D.fbHtml='';
 banner('暴风雪 · 试验战场','8V8 占点 · 去小屋里拿铲子，挖雪、挖战壕');feed('占领旗点会让对方持续掉兵力 · 阵亡扣 1 点');updateHUD(true);}
function bfKill(s){if(D.over)return;if(s.friend)D.tkUs--;else D.tkThem--;D.respawn.push({team:s.team,friend:s.friend,slot:s.slot,t:Game.t+6});bfCheck();}
function bfCheck(){if(D.over||(D.tkUs>0&&D.tkThem>0))return;D.over=true;D.us=Math.max(0,Math.ceil(D.tkUs));D.them=Math.max(0,Math.ceil(D.tkThem));
 banner(D.us>D.them?'胜利':'失败','兵力 '+D.us+' : '+D.them);setTimeout(()=>{if(Game.mode==='demo'&&D.rule==='bf'&&D.over&&Game.state==='play')matchEnd();},1800);}
function bfRespawnPlayer(){resetP(pickSpawn(D.side,0),D.side==='atk'?0:Math.PI);P.protT=Game.t+2;SPEC.on=false;SPEC.delay=1.6;document.body.classList.remove('spec');feed('你复活了 · 2 秒无敌',true);updateHUD(true);}
function bfFlags(dt){const near=(u,f)=>u.alive&&Math.hypot(u.pos.x-f.x,u.pos.z-f.z)<6&&Math.abs(u.pos.y-f.y)<3;
 for(const f of FLAGS){let pn=0,en=0;if(!P.dead&&Math.hypot(P.pos.x-f.x,P.pos.z-f.z)<6)pn++;for(const a of allies)if(near(a,f))pn++;for(const e of enemies)if(near(e,f))en++;
  if(pn&&!en)f.prog=Math.min(1,f.prog+Math.min(pn,4)*.07*dt);else if(en&&!pn)f.prog=Math.max(-1,f.prog-Math.min(en,4)*.07*dt);
  f.pn=pn;f.en=en;const old=f.own;if(f.own===1&&f.prog<.5)f.own=0;else if(f.own===-1&&f.prog>-.5)f.own=0;
  if(f.own===0){if(f.prog>=1)f.own=1;else if(f.prog<=-1)f.own=-1;}
  if(f.own!==old){feed('旗点 '+f.name+(f.own===1?' 被我方占领':f.own===-1?' 被敌方占领':' 失去控制'),f.own===1);if(f.own)SND.klaxon();}
  {const cl=f.own===1?0x2f7fd6:f.own===-1?0xd8372a:0xbbbbbb;f.mat.color.setHex(cl);if(f.beam)f.beam.material.color.setHex(cl);}}
 const hu=FLAGS.filter(f=>f.own===1).length,hv=FLAGS.filter(f=>f.own===-1).length;
 D.bleed+=dt;if(D.bleed>=3){D.bleed=0;if(hu>hv)D.tkThem-=hu-hv;else if(hv>hu)D.tkUs-=hv-hu;bfCheck();}}
// 队伍层面的分工：先抢离自己基地最近的未占旗点，其余的分去占、防守；被偷家的旗点会增派人手
function bfAssign(dt){D.assignT=(D.assignT||0)-dt;if(D.assignT>0)return;D.assignT=3;
 for(const fr of [true,false]){const me=fr?1:-1,bots=(fr?allies:enemies).filter(s=>s.alive&&!s.zm);if(!bots.length)continue;
  const base=spawnsOf(fr?D.side:(D.side==='atk'?'def':'atk'))[0],bp=new V3(base[0],0,base[1]);
  const order=FLAGS.slice().sort((a,b)=>hDist(a.v,bp)-hDist(b.v,bp)),need=new Map(),cnt=new Map();
  order.forEach((f,i)=>{const threat=fr?f.en:f.pn;need.set(f,f.own!==me?(i===0?4:3):(threat>0?3:1));cnt.set(f,0);});
  const free=bots.filter(s=>!(s.inv&&Game.t<s.inv.until)).sort((a,b)=>hDist(a.pos,order[0].v)-hDist(b.pos,order[0].v));
  for(const s of free){let best=order[0],bs=1e9;for(const f of order){const have=cnt.get(f),nd=need.get(f),sc=hDist(s.pos,f.v)+(have>=nd?60+have*10:0)-(f.own!==me&&have<nd?20:0);if(sc<bs){bs=sc;best=f;}}
   cnt.set(best,cnt.get(best)+1);if(s.flag!==best){s.flag=best;s.fspot=null;}s.fidx=cnt.get(best);}}}
function bfRec(){let b=null,bd=1e9;for(const f of FLAGS){if(f.own===1)continue;const d=hDist(f.v,P.pos);if(d<bd){bd=d;b=f;}}return b;}
function bfGoal(s){if(RAIL_ON){const rg=railGoal(s);if(rg)return rg;}if(s.rv){const u=s.rv.u;if(Game.t<s.rv.until&&u&&u.alive!==false&&((u===PU&&P.down)||(u!==PU&&u.down)))return {field:s.rv.f,point:s.rv.p,act:'move'};s.rv=null;}
 if(s.inv&&Game.t<s.inv.until)return {field:s.inv.f,point:s.inv.p,act:'inv'};
 if(Game.t>(s.fpT||0)){s.fpT=Game.t+1.2;if(!s.tgt)for(let i=FP.length-1;i>=Math.max(0,FP.length-90);i--){const q=FP[i];if(q.fr===s.friend||Game.t-q.t>35)continue;
  if(Math.hypot(q.x-s.pos.x,q.z-s.pos.z)<11){const p=new V3(q.x,0,q.z);s.inv={p,f:bfs(p),until:Game.t+8};return {field:s.inv.f,point:p,act:'inv'};}}}
 {const FA=FLAGSA||FLAGS;if(!s.flag||!FA.includes(s.flag)){s.flag=FA[(Math.random()*FA.length)|0];s.fspot=null;}}
 if(!s.fspot){let p=s.flag.v.clone();const a0=(s.fidx||Math.random()*3)*2.4;for(let k=0;k<8;k++){const a=a0+k*.8,r=k<4?3.2:2,q=new V3(s.flag.x+Math.cos(a)*r,0,s.flag.z+Math.sin(a)*r),[ci,cj]=cellOf(q);if(!blocked[ci*GN+cj]){p=q;break;}}s.fspot=p;}
 return {field:s.flag.f,point:s.fspot,act:'move'};}
function updateBf(dt){envTick(dt);schTick(dt);hfFlush();fpTick(dt);
 if(P.dead&&!SPEC.on){SPEC.delay-=dt;P.eye=lerp(P.eye,.35,1-Math.exp(-3*dt));if(SPEC.delay<=0){SPEC.on=true;SPEC.init=false;SPEC.idx=0;document.body.classList.add('spec');}}
 for(const s of allies.concat(enemies))if(s.cap&&!s.cap.visible&&Game.t>s.capT)s.cap.visible=true;
 if(navDirtyT>0&&Game.t-navDirtyT>1.5){navDirtyT=0;rebuildNav();}
 if(D.freezeT>0){D.freezeT-=dt;if(D.freezeT<=0){banner('开战！','占住旗点，别让兵力耗尽');SND.klaxon();}return;}
 if(D.over)return;
 for(let i=D.respawn.length-1;i>=0;i--){const r=D.respawn[i];if(Game.t>=r.t){D.respawn.splice(i,1);(r.friend?allies:enemies).push(makeSoldier(r.team,r.friend,r.slot,true));}}
 if(P.dead&&Game.t>=D.pRes)bfRespawnPlayer();
 {const e=IN.plant&&!P.plantPrev;P.plantPrev=IN.plant;if(e&&!P.dead){if(P.veh)vehExit();else{const v=nearVeh();if(v)vehEnter(v);}}}
 if(!P.dead&&!P.hasShovel)for(const sv of STORM.shovels)if(Math.hypot(P.pos.x-sv.x,P.pos.z-sv.z)<2.2){P.hasShovel=true;sv.m.visible=false;SND.swap();feed('拿到工兵铲 · 按 5 切换，左键挖雪',true);setTimeout(()=>{sv.m.visible=true;},20000);break;}
 bfFlags(dt);vehUpdate(dt);bfAssign(dt);}
function bfHUD(){const us=(P.dead?0:1)+allies.filter(a=>a.alive).length,them=enemies.filter(e=>e.alive).length;
 setT('waveN',`<span style="color:#6fb6ff">我方 ${Math.max(0,Math.ceil(D.tkUs))}</span> <span style="opacity:.55">:</span> <span style="color:#ff6a5a">${Math.max(0,Math.ceil(D.tkThem))} 敌方</span>`);
 const fl=FLAGS.map(f=>`<span style="color:${f.own===1?'#6fb6ff':f.own===-1?'#ff6a5a':'#ccc'}">${f.name}${f.own?'●':'○'}</span>`).join(' ');
 setT('waveLeft',`试验战场 · ${D.freezeT>0?'准备 '+Math.ceil(D.freezeT):'占点'}　${fl}<div class="tbar"><i class="a" style="width:${Math.max(0,Math.min(100,D.tkUs/BF.TK*100)).toFixed(1)}%"></i></div><div class="tbar"><i class="d" style="width:${Math.max(0,Math.min(100,D.tkThem/BF.TK*100)).toFixed(1)}%"></i></div>`);
 if(hudCache.prog!==''){setT('prog','');$('prog').style.display='none';}
 const nv=P.veh||nearVeh();document.body.classList.toggle('canplant',!!nv);{const lb=P.veh?'下车':'上车';if($('bPlant').textContent!==lb)$('bPlant').textContent=lb;}
 for(const id of ['mkA','mkB','mkV']){const el=$(id);if(el.style.display!=='none')el.style.display='none';}
 const rec=bfRec();
 {const h=FLAGS.map(f=>{const col=f.own===1?'#6fb6ff':f.own===-1?'#ff6a5a':'#ccc',pc=Math.round(Math.abs(f.prog)*100),pcol=f.prog>0?'#6fb6ff':'#ff6a5a';
   return `<div class="fc" style="border-color:${col}"><b style="color:${col}">${f.name}${f===rec?ico('star'):''}</b><i><u style="width:${pc}%;background:${pcol}"></u></i><small>我 ${f.pn||0} · 敌 ${f.en||0}</small></div>`;}).join('');
  if(h!==D.fbHtml){D.fbHtml=h;$('flagbar').innerHTML=h;}}
 if(!P.dead&&!hudCache.hint){const inF=FLAGS.find(f=>Math.hypot(P.pos.x-f.x,P.pos.z-f.z)<6);
  if(P.protT>Game.t)setT('hint','复活保护中');else if(P.veh)setT('hint',P.veh.type==='tank'?'左键开炮 · E 下车':'左键机枪 · 空格升 · C 降 · E 下车');
  else if(nv)setT('hint','按 E 上'+(nv.type==='tank'?'坦克':'直升机'));
  else if(inF)setT('hint','占领 '+inF.name+' 点：'+(inF.own===1?'已占领':Math.round(Math.max(0,inF.prog)*100)+'%')+' · 点内 我 '+inF.pn+' 敌 '+inF.en);
  else if(rec)setT('hint','建议先占 '+rec.name+' 点（最近的未占旗点，地图上有光柱）');
  else if(!P.hasShovel)setT('hint','小屋里有铲子，拿了可以挖雪');}}
function bkMapSet(){Object.assign(BK,BKMAP[curMap]||BKMAP.ridge);if(BKG.parent)BKG.parent.remove(BKG);MAPS[curMap].group.add(BKG);
 for(const side of ['atk','def'])for(let i=0;i<3;i++){const hx=(side==='atk'?BK.AX:BK.DX)[i],hz=(side==='atk'?BK.ATKHQ:BK.DEFHQ)[i];noDigRect(hx-15,hz-8,hx+15,hz+8);}
 for(const side of ['atk','def'])HQM[side].forEach((g,i)=>g.position.set((side==='atk'?BK.AX:BK.DX)[i],0,(side==='atk'?BK.ATKHQ:BK.DEFHQ)[i]));}
function bkSetHQ(){const K=D.bk,M=MAPS[curMap],st=K.stage,vx=BK.vx||16;
 const fill=(arr,x,z)=>{arr.length=0;for(let k=0;k<12;k++)arr.push([x-9+(k%6)*3.6,z+(k<6?-1.6:1.6)]);};
 fill(M.atk,BK.AX[st],BK.ATKHQ[st]);fill(M.def,BK.DX[st],BK.DEFHQ[st]);
 HQM.atk.forEach((g,i)=>{g.visible=i===st;});HQM.def.forEach((g,i)=>{g.visible=i===st;});
 K.zmax=BK.ATKHQ[st]+10;K.zmin=Math.max(-MAPR,BK.DEFHQ[st]-10);WALL[0].position.z=K.zmax;WALL[1].position.z=K.zmin;
 for(const v of VEH){v.sx=bkHqX(v.team)+(v.type==='tank'?-vx:vx);v.sz=bkHqZ(v.team)+(v.team==='atk'?-8:8);}
 FLAGSA=bkAct();}
function bkVehInit(){VEH.forEach(v=>scene.remove(v.g));VEH.length=0;
 for(const team of ['atk','def'])for(const type of ['tank','heli'])vehMake(type,team,bkHqX(team)+(type==='tank'?-(BK.vx||16):(BK.vx||16)),bkHqZ(team)+(team==='atk'?-8:8));}
function bkSub(side,text,ms){const el=$('sub');el.innerHTML='<b class="'+side+'">'+BK.NAME[side]+'</b>'+text;el.style.opacity=1;const tk=++subTok;setTimeout(()=>{if(tk===subTok)el.style.opacity=0;},ms);}
function bkStopVoice(){try{if(curAud){curAud.pause();curAud=null;}if(window.speechSynthesis)speechSynthesis.cancel();}catch(e){}$('sub').style.opacity=0;subTok++;}
// 有配音文件就放文件（已带无线电效果），没有就用浏览器自带语音朗读，字幕始终显示
function bkSay(id,fb,side,cb){const e=bkVo()[id],text=e?e.t:fb,sd=e?e.s:side;let done=false,tm=null;
 const fin=()=>{if(done)return;done=true;clearTimeout(tm);if(cb)cb();};
 const est=(Math.max(1.8,text.length*.27+.8))*1000;bkSub(sd,text,est+1200);tm=setTimeout(fin,est+1800);
 if(e&&e.a){try{if(curAud)curAud.pause();const a=new Audio('data:audio/mpeg;base64,'+e.a);a.volume=.95;curAud=a;
  a.onloadedmetadata=()=>{clearTimeout(tm);tm=setTimeout(fin,(a.duration||est/1000)*1000+500);bkSub(sd,text,(a.duration||est/1000)*1000+900);};a.onended=()=>{clearTimeout(tm);setTimeout(fin,250);};a.play().catch(()=>{});}catch(x){}}
 else{try{if(window.speechSynthesis){const u=new SpeechSynthesisUtterance(text);u.lang='zh-CN';u.pitch=sd==='atk'?.55:.85;u.rate=sd==='atk'?1.12:.98;u.onend=()=>{clearTimeout(tm);setTimeout(fin,250);};speechSynthesis.speak(u);}}catch(x){}}}
function bkCall(idAtk,idDef,fbAtk,fbDef,force){if(!D.bk||D.rule!=='bk'||D.cine||(D.over&&!force))return;const K=D.bk;if(!force&&Game.t<K.callT)return;K.callT=Game.t+6;const me=D.side;
 if(me==='atk')bkSay(idAtk,fbAtk,'atk');else bkSay(idDef,fbDef,'def');}
/* ---------- 开始、阶段、结束 ---------- */
function bkStart(){D.over=false;D.respawn=[];D.round=1;Game.score=0;Game.kills=0;D.side=(NET.bn&&NET.role==='host')?bkHostSide():(Math.random()<.5?'atk':'def');D.us=0;D.them=0;
 const K=D.bk={stage:0,tk:BK.TK,score:0,ps:0,t:0,done:[false,false,false],drones:[],bombs:[],uav:null,aiDrone:{atk:Game.t+60,def:Game.t+80},warn:0,callT:0,depOpen:false,sel:null,dead:null,winner:null,zmax:0,zmin:0,banT:0};
 enemies.forEach(e=>scene.remove(e.m.g));enemies.length=0;allies.forEach(a=>scene.remove(a.m.g));allies.length=0;
 debris.forEach(d=>scene.remove(d.m));debris.length=0;RAGS.forEach(r=>r.pts.forEach(q=>scene.remove(q.m)));RAGS.length=0;clearThrows();virusMesh.visible=false;
 D.planted=null;D.virus={state:'none',carrier:null,pos:new V3(),field:null,fetcher:null};D.defuser=null;D.purgeT=0;D.push=true;D.endT=0;D.roundT=0;D.assignT=0;D.fbHtml='';
 FLAGS.forEach(f=>{f.val=BK.PTS[f.sec];f.real=0;f.prog=0;f.lock=false;f.own=0;f.an=0;f.dn=0;f.pn=0;f.en=0;});
 bkMapSet();bkVehInit();bkSetHQ();railStart();
 resetP(spawnsOf(D.side)[0],D.side==='atk'?0:Math.PI);P.pos.y=hfAt(P.pos.x,P.pos.z)+.05;
 SPEC.on=false;SPEC.delay=1.6;document.body.classList.remove('spec','canplant');document.body.classList.add('bk');
 for(let i=1;i<12;i++)allies.push(makeSoldier(D.side,true,i));
 for(let i=0;i<12;i++)enemies.push(makeSoldier(D.side==='atk'?'def':'atk',false,i));
 FLAGS.forEach(f=>{f.f=bfs(f.v);});
 if(NET.bn&&NET.role==='host')bkRoster();
 $('bkItems').hidden=false;$('bkDep').hidden=true;
 bkIntro();if(NET.bn&&NET.role==='host')bkSendInit();updateHUD(true);}
function bkCleanup(){if(!D.bk)return;railEnd();try{bkStopVoice();}catch(e){}
 if(D.bk.uav)bkUavEnd();for(const d of D.bk.drones)scene.remove(d.g);D.bk.drones.length=0;for(const b of D.bk.bombs)if(b.g)scene.remove(b.g);D.bk.bombs.length=0;
 VEH.forEach(v=>scene.remove(v.g));VEH.length=0;FLAGSA=null;D.cine=null;P.down=null;P.zip=null;$('tpBtn').hidden=true;bkTpOff();REVX.rings.forEach(r=>r.visible=false);REVX.tags.forEach(t=>t.hidden=true);$('revBar').hidden=true;document.body.classList.remove('down');
 for(const id of ['bkDep','cine','bkWarn','bkBan','bkItems'])$(id).hidden=true;$('sub').style.opacity=0;document.body.classList.remove('bk','cine');D.bk=null;}
function bkCheck(){const K=D.bk;if(D.over)return;if(K.tk<=0)bkEnd('def');else if(K.t>BK.TL)bkEnd('def');}
function bkPlace(){return curMap==='rail'||D.bkMap==='rail'?'黄沙动车站':'雪岭';}
function bkEnd(w){const K=D.bk;if(D.over)return;D.over=true;K.winner=w;if(NET.bn&&NET.role==='host')netSend({t:'bke',w});D.us=D.side===w?1:0;D.them=1-D.us;
 $('bkDep').hidden=true;K.depOpen=false;
 banner(D.us?'胜利':'失败',w==='atk'?'红队攻陷了'+bkPlace()+'防线':'蓝队守住了'+bkPlace());
 bkCall(w==='atk'?'a_c5':'a_c6',w==='atk'?'d_c6':'d_c5','占领分涨满，防线崩了！红队，大获全胜！','防线守住了！红队的兵力耗尽，蓝队，大获全胜！',true);
 setTimeout(()=>{if(Game.mode==='demo'&&D.rule==='bk'&&D.over&&Game.state==='play')matchEnd();},3600);}
function bkSectorDone(){const K=D.bk,i=K.stage,sec=BK.SEC[i];bkAct().forEach(f=>{f.lock=true;f.prog=1;f.real='atk';});K.done[i]=true;K.score=Math.min(BK.GOAL,K.score+BK.BONUS[sec]);K.tk+=BK.TKADD[i];if(D.side==='atk')K.ps+=300;
 if(i>=2){bkEnd('atk');return;}
 K.stage++;bkSetHQ();D.assignT=0;K.warn=0;SND.klaxon();
 banner(sec+' 大区陷落',D.side==='atk'?'指挥部前移 · 兵力 +'+BK.TKADD[i]:'指挥部后撤 · 防线收缩');feed(sec+' 大区被攻陷 · 大区奖励分 +'+BK.BONUS[sec]+' · 战线推进到 '+BK.SEC[K.stage]+' 大区',D.side==='atk');
 K.callT=0;if(i===0)bkCall('a_c2','d_c2','A 区全部拿下，增援到了！冲 B 点！','A 区全丢了。别慌，B 点有的是掩体，给我稳住！');else bkCall('a_c3','d_c3','B 区拿下了！最后一道，C 点，一鼓作气！','B 区失守！只剩最后一道防线了，C 点，死也要守住！');}
function bkKill(s,byP,head){if(D.over)return;const K=D.bk;if(s.team==='atk')K.tk--;
 if(!(s.human&&s.pid))D.respawn.push({team:s.team,friend:s.friend,slot:s.slot,t:Game.t+(s.team==='atk'?3.5:6)});if(byP)K.ps+=100+(head?50:0);bkCheck();}
/* ---------- 旗点、占领分 ---------- */
function bkFlags(dt){const K=D.bk,act=bkAct(),my=D.side,near=(u,f)=>u.alive&&Math.hypot(u.pos.x-f.x,u.pos.z-f.z)<7&&Math.abs(u.pos.y-f.y)<4;
 let capturing=false;
 for(const f of act){if(f.lock)continue;let pn=0,en=0;if(!P.dead&&Math.hypot(P.pos.x-f.x,P.pos.z-f.z)<7)pn++;for(const a of allies)if(near(a,f))pn++;for(const e of enemies)if(near(e,f))en++;
  const na=my==='atk'?pn:en,nd=my==='atk'?en:pn;f.an=na;f.dn=nd;f.pn=pn;f.en=en;
  if(na>nd)f.prog=Math.min(1,f.prog+Math.min(na-nd,4)*(nd?.03:.045)*dt);else if(nd>na)f.prog=Math.max(-1,f.prog-Math.min(nd-na,4)*(na?.035:.07)*dt);
  if(!P.dead&&Math.hypot(P.pos.x-f.x,P.pos.z-f.z)<7&&((my==='atk'&&na&&!nd)||(my==='def'&&nd&&!na)))capturing=true;
  const old=f.real;if(f.real==='def'&&f.prog>-.5)f.real=0;else if(f.real==='atk'&&f.prog<.5)f.real=0;
  if(f.real===0){if(f.prog>=1)f.real='atk';else if(f.prog<=-1)f.real='def';}
  if(f.real!==old){const mine=f.real===my;feed('旗点 '+f.name+(f.real==='atk'?' 被红队占领 · 占领分 +'+f.val:f.real==='def'?' 被蓝队占领':old==='atk'?' 失去控制 · 占领分 -'+f.val:' 失去控制'),f.real===0?true:mine);if(f.real){SND.klaxon();if(f.real==='atk'&&!K.firstCap){K.firstCap=true;bkCall('a_c1','d_c1','A 点拿下了！继续推进，别给他们喘气的机会！','A 点失守，退到 B 点，守住第二道防线！');}if(mine&&Math.hypot(P.pos.x-f.x,P.pos.z-f.z)<12)K.ps+=150;if(f.real&&NET.bn)for(const u of allies.concat(enemies))if(u.human&&u.pid&&u.alive&&u.team===f.real&&Math.hypot(u.pos.x-f.x,u.pos.z-f.z)<12)netTo(u.pid,{t:'ps',v:150});}}}
 if(capturing)K.ps+=dt*6;
 let sc=0;for(const f of FLAGS){const act1=f.lock||act.includes(f);f.own=f.real===0?0:(f.real===my?1:-1);if(f.real==='atk')sc+=f.val;
  const pr=f.prog,cl=pr>.03?BK.COL.atk:pr<-.03?BK.COL.def:0xeeeeee;f.mat.color.setHex(cl);if(f.ban)f.ban.position.y=1.0+2.9*Math.min(1,Math.abs(pr));if(f.beam){f.beam.material.color.setHex(cl);f.beam.visible=act1;}}
 for(let i=0;i<3;i++)if(K.done[i])sc+=BK.BONUS[BK.SEC[i]];K.score=sc;
 if(act.length&&act.every(f=>f.real==='atk'))bkSectorDone();
 if(!D.over&&K.score>=BK.GOAL)bkEnd('atk');}
/* ---------- AI：分队抢点/守点 ---------- */
function bkAssign(dt){D.assignT-=dt;if(D.assignT>0)return;D.assignT=2.5;const K=D.bk,act=bkAct();
 for(const fr of [true,false]){const team=fr?D.side:(D.side==='atk'?'def':'atk'),bots=(fr?allies:enemies).filter(s=>s.alive&&!s.zm&&!(s.inv&&Game.t<s.inv.until));if(!bots.length||!act.length)continue;
  const hp=new V3(bkHqX(team),0,bkHqZ(team)),fl=act.slice().sort((a,b)=>hDist(a.v,hp)-hDist(b.v,hp)),need=new Map(),cnt=new Map();
  fl.forEach((f,i)=>{let n=team==='atk'?(f.real==='atk'?1:(i===0?6:2)):(f.real==='atk'?4:3);if((team==='atk'?f.dn:f.an)>0)n+=1;need.set(f,n);cnt.set(f,0);});
  const order=bots.slice().sort((a,b)=>hDist(a.pos,fl[0].v)-hDist(b.pos,fl[0].v));
  for(const s of order){let best=fl[0],bs=1e9;for(const f of fl){const have=cnt.get(f),nd=need.get(f),sc=hDist(s.pos,f.v)*(have>=nd?1.6:1)+have*9-(have<nd?18:0);if(sc<bs){bs=sc;best=f;}}
   cnt.set(best,cnt.get(best)+1);if(s.flag!==best){s.flag=best;s.fspot=null;}s.fidx=cnt.get(best);}}}
function bkRec(){const act=bkAct();let b=null,bd=1e9;const my=D.side;
 for(const f of act){if(my==='atk'?f.real==='atk':false)continue;const d=hDist(f.v,P.pos)-((my==='def'&&f.an>0)?40:0);if(d<bd){bd=d;b=f;}}return b;}
/* ---------- 无人机、遥控轰炸机、盔甲 ---------- */
function bkDroneMesh(col){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:lin(0x2b2f33),roughness:.5,metalness:.4}),a=new THREE.MeshStandardMaterial({color:lin(col),emissive:lin(col),emissiveIntensity:.6});
 const b=new THREE.Mesh(boxGeo,m);b.scale.set(.5,.16,.9);g.add(b);const n=new THREE.Mesh(boxGeo,a);n.scale.set(.2,.2,.2);n.position.z=-.5;g.add(n);
 for(const [x,z] of [[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.02,10),a);r.position.set(x,.12,z);g.add(r);}return g;}
function bkSpawnDrone(team,o){const friend=team===D.side,g=bkDroneMesh(BK.COL[team]);scene.add(g);g.position.copy(o);
 D.bk.drones.push({g,x:o.x,y:o.y,z:o.z,team,friend,life:30,tgt:null,yaw:0});}
function bkDrones(dt){const K=D.bk;
 for(let i=K.drones.length-1;i>=0;i--){const d=K.drones[i];d.life-=dt;
  let tg=d.tgt;if(!tg||!tg.alive||Game.t>(d.reT||0)){d.reT=Game.t+1.2;tg=null;let bd=140;const L=d.friend?enemies:allies;
   for(const e of L){if(!e.alive)continue;const dd=Math.hypot(e.pos.x-d.x,e.pos.z-d.z);if(dd<bd){bd=dd;tg=e;}}
   if(!d.friend&&!P.dead){const dd=Math.hypot(P.pos.x-d.x,P.pos.z-d.z);if(dd<bd){bd=dd;tg=PU;}}d.tgt=tg;}
  let boom=d.life<=0;
  if(tg){const tx=tg.pos.x,tz=tg.pos.z,ty=tg.pos.y+1,hd=Math.hypot(tx-d.x,tz-d.z),gy=hfAt(d.x,d.z),wantY=hd>26?Math.max(gy+7,ty+6):ty,dy=wantY-d.y;
   const dx=tx-d.x,dz=tz-d.z,dl=Math.hypot(dx,dz)||1,sp=hd>26?22:26;d.x+=dx/dl*sp*dt;d.z+=dz/dl*sp*dt;d.y+=clamp(dy,-14*dt*(hd>26?1:2.2),14*dt*2);d.yaw=Math.atan2(-dx,-dz);
   if(Math.hypot(tx-d.x,tz-d.z,ty-d.y)<2.4)boom=true;}
  else{d.x+=Math.sin(d.yaw)*-6*dt;d.z+=Math.cos(d.yaw)*-6*dt;d.y=Math.max(d.y,hfAt(d.x,d.z)+6);}
  if(d.y<hfAt(d.x,d.z)+.3||segBlocked(new V3(d.x,d.y+.2,d.z),new V3(d.x,d.y-.5,d.z)))boom=true;
  d.g.position.set(d.x,d.y,d.z);d.g.rotation.y=d.yaw;
  if(boom){const c=new V3(d.x,d.y,d.z);explodeFrag(c,d.friend?'f':'e',null);explodeFrag(c.clone().add(new V3(1.6,.3,0)),d.friend?'f':'e',null);if(d.friend)K.ps+=0;scene.remove(d.g);K.drones.splice(i,1);}}}
function bkAiDrone(dt){const K=D.bk;for(const team of ['atk','def']){if(Game.t<K.aiDrone[team])continue;K.aiDrone[team]=Game.t+rand(70,110);
  const L=team===D.side?enemies:allies;if(!L.some(s=>s.alive))continue;const z=bkHqZ(team);bkSpawnDrone(team,new V3(bkHqX(team)+rand(-8,8),hfAt(bkHqX(team),z)+9,z+(team==='atk'?-6:6)));
  if(team!==D.side)feed('敌方放出了自杀式无人机！',false);}}
function bkUavStart(){const K=D.bk;const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:lin(0x2b2f33),roughness:.5,metalness:.4}),a=new THREE.MeshStandardMaterial({color:lin(BK.COL[D.side]),emissive:lin(BK.COL[D.side]),emissiveIntensity:.7});
 const b=new THREE.Mesh(boxGeo,m);b.scale.set(1.4,.3,2.2);g.add(b);for(const [x,z] of [[-1.2,-1.2],[1.2,-1.2],[-1.2,1.2],[1.2,1.2]]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.04,12),a);r.position.set(x,.2,z);g.add(r);}
 scene.add(g);const u={type:'uav',alive:true,friend:true,x:P.pos.x,y:P.pos.y+22,z:P.pos.z,yaw:P.yaw,bombs:4,t:40,g,fp:false};g.position.set(u.x,u.y,u.z);
 K.uav=u;P.veh=u;vmRoot.visible=false;IN.fire=false;IN.ads=false;feed('遥控轰炸机升空 · 左键投弹（4 枚）· E 退出',true);}
function bkUavEnd(){const K=D.bk,u=K.uav;if(!u)return;scene.remove(u.g);K.uav=null;if(P.veh===u)P.veh=null;if(!P.dead){vmRoot.visible=true;P.eye=EYE;}IN.fire=false;}
function uavPlayer(dt){const u=P.veh,K=D.bk;if(!u||K.uav!==u){P.veh=null;return;}
 P.vel.set(0,0,0);u.t-=dt;if(u.bombs<=0&&!K.bombs.length&&u.t>4)u.t=4;if(u.t<=0){bkUavEnd();feed('遥控轰炸机已回收',true);return;}
 const mx=clamp((IN.r-IN.l)+IN.joy.x,-1,1),mz=clamp((IN.b-IN.f)+IN.joy.y,-1,1),fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),rx=Math.cos(P.yaw),rz=-Math.sin(P.yaw);
 u.x=clamp(u.x+(fx*-mz+rx*mx)*18*dt,3-MAPR,MAPR-3);u.z=clamp(u.z+(fz*-mz+rz*mx)*18*dt,3-MAPR,MAPR-3);
 const fl=Math.max(hfAt(u.x,u.z),groundAt(u.x,u.z,2,100,100))+5;u.y=clamp(u.y+(IN.jump?10:IN.crouch?-10:0)*dt,fl,75);IN.jump=false;u.yaw=P.yaw;
 if(IN.fire&&!u.fp&&u.bombs>0){u.bombs--;{const bg=bkBombMesh();bg.position.set(u.x,u.y-.4,u.z);scene.add(bg);K.bombs.push({x:u.x,y:u.y-.4,z:u.z,vy:-3,g:bg,pt:0,side:'f'});if(NET.bn&&NET.role==='guest')netSend({t:'bmb',x:r2(u.x),y:r2(u.y-.4),z:r2(u.z)});}SND.swap();feed('投弹！剩 '+u.bombs+' 枚',true);}u.fp=IN.fire;
 u.g.position.set(u.x,u.y,u.z);u.g.rotation.y=u.yaw;}
function bkBombMesh(){const g=new THREE.Group(),steel=new THREE.MeshStandardMaterial({color:lin(0x3a4046),roughness:.4,metalness:.6}),hot=new THREE.MeshBasicMaterial({color:0xff7a2a});
 const body=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,1.3,10),steel);g.add(body);const nose=new THREE.Mesh(new THREE.ConeGeometry(.3,.6,10),hot);nose.position.y=-.95;nose.rotation.x=Math.PI;g.add(nose);
 for(const r of [0,Math.PI/2]){const f=new THREE.Mesh(boxGeo,steel);f.scale.set(.9,.5,.05);f.position.y=.6;f.rotation.y=r;g.add(f);}
 const gl=new THREE.Mesh(new THREE.SphereGeometry(.55,10,8),new THREE.MeshBasicMaterial({color:0xff5a1a,transparent:true,opacity:.35,depthWrite:false}));gl.position.y=-.4;g.add(gl);g.scale.setScalar(1.5);return g;}
function bkBombs(dt){const K=D.bk;for(let i=K.bombs.length-1;i>=0;i--){const b=K.bombs[i];b.vy-=22*dt;b.y+=b.vy*dt;
  if(b.g){b.g.position.set(b.x,b.y,b.z);b.pt-=dt;if(b.pt<=0){b.pt=.05;puff(new V3(b.x,b.y+1.2,b.z),1.1,.9,new V3(0,.2,0),lin(0xdddddd));}}
  const gy=Math.max(hfAt(b.x,b.z),groundAt(b.x,b.z,.3,b.y+.6,100));
  if(b.y<=gy+.2){const c=new V3(b.x,gy+.4,b.z);if(!(NET.bn&&NET.role==='guest'))for(const o of [[0,0],[2.6,0],[-2.6,0],[0,2.6],[0,-2.6]])explodeFrag(new V3(c.x+o[0],c.y,c.z+o[1]),b.side||'f',null);if(b.g)scene.remove(b.g);K.bombs.splice(i,1);}}}
function bkBuy(k){const K=D.bk;if(!K||Game.state!=='play'||D.over||D.cine||P.dead||D.freezeT>0)return;const c=BK.COST[k];
 if(K.ps<c){feed('个人分不够（需要 '+c+'）',false);return;}
 if(k==='armor'){if(P.armor>=100){feed('盔甲已满',false);return;}K.ps-=c;P.armor=100;SND.swap();feed('穿上了盔甲',true);}
 else if(k==='drone'){if(P.veh){feed('先下载具',false);return;}K.ps-=c;const o=camera.getWorldPosition(new V3());if(NET.bn&&NET.role==='guest')netSend({t:'drn',x:r2(o.x),y:r2(o.y+1.2),z:r2(o.z)});else bkSpawnDrone(D.side,new V3(o.x,o.y+1.2,o.z));SND.swap();feed('自杀式无人机已放出 · 自动索敌',true);}
 else if(k==='uav'){if(P.veh||K.uav){feed('先下载具',false);return;}K.ps-=c;bkUavStart();}
 updateHUD(true);}
function ldOn(){return !(Game.mode==='demo'&&D.rule==='duel')&&!P.zm;}
function ldSave(){try{localStorage.setItem('hgs-ld',JSON.stringify(LD));}catch(e){}}
function clsOn(){return Game.mode==='demo'&&D.rule==='bk';}
function clsInitModel(){if(CLSX.ok)return;CLSX.ok=true;const dm=new THREE.MeshStandardMaterial({color:lin(0x1c2024),metalness:.6,roughness:.4}),lens=new THREE.MeshBasicMaterial({color:lin(0x6fd6ff)});
 CLSX.stM=new THREE.MeshStandardMaterial({color:lin(0xffffff),roughness:.6});
 CLSX.scope=new THREE.Group();bx(CLSX.scope,.04,.04,.22,dm,0,.085,-.02);bx(CLSX.scope,.05,.05,.03,dm,0,.085,-.14);bx(CLSX.scope,.034,.034,.01,lens,0,.085,-.16);rifle.add(CLSX.scope);
 CLSX.pump=bx(rifle,.07,.05,.2,new THREE.MeshStandardMaterial({color:lin(0x5a3b22),roughness:.7}),0,-.03,-.42);
 CLSX.lmg=new THREE.Group();bx(CLSX.lmg,.05,.055,.34,dm,0,.0,-.55);bx(CLSX.lmg,.075,.2,.15,dm,0,-.15,-.12);bx(CLSX.lmg,.012,.11,.012,dm,-.035,-.07,-.6);bx(CLSX.lmg,.012,.11,.012,dm,.035,-.07,-.6);bx(CLSX.lmg,.02,.05,.2,dm,0,.07,-.1);rifle.add(CLSX.lmg);
 CLSX.dmr=new THREE.Group();bx(CLSX.dmr,.03,.03,.26,dm,0,.02,-.72);bx(CLSX.dmr,.045,.045,.05,dm,0,.02,-.86);bx(CLSX.dmr,.05,.04,.14,new THREE.MeshStandardMaterial({color:lin(0x6b4a2c),roughness:.7}),0,.045,.1);rifle.add(CLSX.dmr);
 CLSX.st=bx(rifle,.058,.07,.05,CLSX.stM,0,.004,-.2);CLSX.st2=bx(rifle,.058,.07,.03,CLSX.stM,0,.004,-.33);}
function clsApply(){const k=clsOn()&&CLS[P.pcls]?P.pcls:'assault',c=CLS[k];P.cls=k;clsInitModel();
 for(const key of Object.keys(WEAP[0]))if(key!=='model'&&!(key in CLS0))delete WEAP[0][key];
 const on=clsOn(),lo=ldOn(),pk=lo?(LD.prim!=='auto'&&PRIM[LD.prim]?LD.prim:(on?DEFP[k]:'ar')):'ar',pr=PRIM[pk];
 Object.assign(WEAP[0],CLS0,pr.w);P.pk=pk;
 for(const key of Object.keys(WEAP[1]))if(key!=='model'&&!(key in SEC0))delete WEAP[1][key];Object.assign(WEAP[1],SEC0,lo?SEC[LD.sec].w:{});
 rifle.scale.set(lo?pr.sc[0]:1,lo?pr.sc[1]:1,lo?pr.sc[2]:1);CLSX.scope.visible=lo&&pr.part==='scope';CLSX.pump.visible=lo&&pr.part==='pump';CLSX.lmg.visible=lo&&pk==='lmg';CLSX.dmr.visible=lo&&pk==='dmr';CLSX.st.visible=CLSX.st2.visible=on&&!!c.st;if(c.st)CLSX.stM.color.copy(lin(c.st));
 clsUI();}
function clsPost(){if(!clsOn()){const lo=ldOn();P.hasShovel=lo&&LD.mel==='shovel';if(lo&&LD.mel==='bat')P.hasBat=true;if(lo&&LD.nade!=='auto'){const nd=NADEP[LD.nade];P.nades={frag:nd.frag,molo:nd.molo};}gadReset(true);return;}const c=CLS[P.cls]||CLS.assault,nd=NADEP[LD.nade]&&LD.nade!=='auto'?NADEP[LD.nade]:c.nades;P.nades={frag:nd.frag,molo:nd.molo};P.armor=c.armor;P.hasShovel=!!c.shovel||LD.mel==='shovel';P.hasBat=LD.mel==='bat';gadReset();}
function clsPick(k){if(!CLS[k])return;P.pcls=k;try{localStorage.setItem('hgs-cls',k);}catch(e){}clsUI();feed('下次重生兵种：'+CLS[k].n,true);}
function clsUI(){const h=CLSORD.map((k,i)=>'<button type="button" class="cls-b'+(P.pcls===k?' on':'')+'" data-cls="'+k+'">'+ico(k)+'<b>'+CLS[k].n+'</b><small>'+CLS[k].d+'</small><kbd>'+(i+1)+'</kbd></button>').join('');
 for(const id of ['clsBar','dpCls']){const el=$(id);if(el&&el._h!==h){el._h=h;el.innerHTML=h;}}}
function gadMat(c){return _gadM[c]||(_gadM[c]=new THREE.MeshStandardMaterial({color:lin(c),roughness:.7,metalness:.2}));}
function gadMesh(kind){const g=new THREE.Group(),B=(w,h,d,m,x,y,z)=>{const q=new THREE.Mesh(boxGeo,m);q.scale.set(w,h,d);q.position.set(x,y,z);q.castShadow=true;g.add(q);return q;};
 if(kind==='crate'){B(.95,.55,.65,gadMat(0x4f5a3c),0,.28,0);B(.2,.57,.67,gadMat(0xe8e4d4),0,.29,0);B(.97,.12,.2,gadMat(0xe8e4d4),0,.3,0);B(.5,.06,.3,gadMat(0xffd24a),0,.58,0);}
 else if(kind==='mine'){B(.55,.12,.3,gadMat(0x2b2f2a),0,.08,0);B(.1,.1,.1,new THREE.MeshBasicMaterial({color:0xff3322}),0,.18,0);B(.04,.18,.04,gadMat(0x111111),-.22,.03,.12);B(.04,.18,.04,gadMat(0x111111),.22,.03,.12);}
 else{const m=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,1.3,8),gadMat(0xd8d4c4));m.rotation.x=Math.PI/2;g.add(m);const f=new THREE.Mesh(new THREE.CylinderGeometry(.14,.01,.5,8),new THREE.MeshBasicMaterial({color:0xffb347}));f.rotation.x=-Math.PI/2;f.position.z=.85;g.add(f);}
 scene.add(g);return g;}
function gadReset(off){for(const L of [GAD.crates,GAD.mines,GAD.miss]){for(const o of L)scene.remove(o.g);L.length=0;}if(GAD.beam)GAD.beam.visible=false;
 GAD.on=!off;if(off){$('gad').hidden=true;document.body.classList.remove('gadOn');return;}
 GAD.k=P.cls;const c=GADC[GAD.k];GAD.ch=c.max;GAD.rg=0;GAD.cd=0;$('gad').hidden=false;document.body.classList.add('gadOn');$('gadN').textContent=c.n;}
function gadPoint(){const o=camera.getWorldPosition(new V3()),d=new V3(0,0,-1).applyQuaternion(camera.quaternion);const h=hitscan(o,d,4.2);let x,z;if(h.type!=='none'&&h.p){x=h.p.x;z=h.p.z;}else{x=o.x+d.x*3.2;z=o.z+d.z*3.2;}
 return new V3(x,groundAt(x,z,.3,P.pos.y+2,2.5),z);}
function gadBoom(p,tgt){explodeFrag(p,'f',null);if(tgt&&tgt.alive)vehDmg(tgt,tgt.type==='heli'?330:270);}
function gadTick(dt){if(!GAD.on)return;const k=GAD.k,c=GADC[k];if(!c)return;const w=P.dead||P.down||P.veh||P.zip||D.cine||D.over,press=!!IN.gad&&!GAD.prev;GAD.prev=!!IN.gad;GAD.cd=Math.max(0,GAD.cd-dt);
 if(w||Game.state!=='play'){if(GAD.beam)GAD.beam.visible=false;}
 else if(k==='medic'){let heal=null;if(IN.gad&&GAD.ch>1){const o=camera.getWorldPosition(new V3()),d=new V3(0,0,-1).applyQuaternion(camera.quaternion);let bd=.93;for(const a of allies){if(!a.alive||a.hp>=a.maxhp)continue;const t=new V3(a.pos.x,a.pos.y+1.1,a.pos.z).sub(o),dist=t.length();if(dist>14)continue;const dt2=t.normalize().dot(d);if(dt2>bd&&!segBlocked(o,new V3(a.pos.x,a.pos.y+1.1,a.pos.z))){bd=dt2;heal=a;}}}
  if(heal){heal.hp=Math.min(heal.maxhp,heal.hp+48*dt);GAD.ch=Math.max(0,GAD.ch-24*dt);if(!GAD.beam){GAD.beam=new THREE.Mesh(boxGeo,new THREE.MeshBasicMaterial({color:0x6dffb0,transparent:true,opacity:.8}));scene.add(GAD.beam);}
   const o=camera.getWorldPosition(new V3()),R=new V3(.22,-.2,-.5).applyQuaternion(camera.quaternion).add(o),T=new V3(heal.pos.x,heal.pos.y+1.1,heal.pos.z);GAD.beam.position.copy(R).add(T).multiplyScalar(.5);GAD.beam.lookAt(T);GAD.beam.scale.set(.05+Math.sin(Game.t*30)*.015,.05,R.distanceTo(T));GAD.beam.visible=true;
   GAD.nt-=dt;if(GAD.nt<=0){GAD.nt=.25;spark(T,2,new V3(0,1,0));}}
  else{if(GAD.beam)GAD.beam.visible=false;GAD.ch=Math.min(c.max,GAD.ch+(IN.gad?4:14)*dt);}}
 else{if(GAD.beam)GAD.beam.visible=false;
  if(GAD.ch<c.max){GAD.rg+=dt;if(GAD.rg>=c.reg){GAD.rg=0;GAD.ch++;}}
  if(press&&GAD.ch>=1&&GAD.cd<=0){
   if(k==='assault'){const p=gadPoint(),g=gadMesh('crate');g.position.copy(p);g.rotation.y=P.yaw;GAD.crates.length>=1&&(scene.remove(GAD.crates[0].g),GAD.crates.shift());GAD.crates.push({g,p,t:45,pt:0,nt:0});GAD.ch--;GAD.cd=c.cd;SND.swap();feed('补给箱已放置 · 靠近即可补给弹药',true);}
   else if(k==='sniper'){const p=gadPoint(),g=gadMesh('mine');g.position.copy(p);g.rotation.y=P.yaw;if(GAD.mines.length>=3){scene.remove(GAD.mines[0].g);GAD.mines.shift();}GAD.mines.push({g,p,t:90});GAD.ch--;GAD.cd=c.cd;SND.swap();feed('感应地雷已布设',true);}
   else if(k==='engineer'){const o=camera.getWorldPosition(new V3()),d=new V3(0,0,-1).applyQuaternion(camera.quaternion);let tg=null,bd=.92;for(const v of VEH){if(!v.alive||v.friend||v.type==='uav')continue;const t=new V3(v.x,v.y+1.5,v.z).sub(o),dist=t.length();if(dist>260)continue;const dd=t.normalize().dot(d);if(dd>bd){bd=dd;tg=v;}}
    const g=gadMesh('miss'),pos=o.clone().addScaledVector(d,1.4);g.position.copy(pos);GAD.miss.push({g,pos,dir:d.clone(),tgt:tg,t:0,lp:pos.clone()});GAD.ch--;GAD.cd=c.cd;SND.boom(o);P.shake=.6;feed(tg?'毒刺已锁定 '+(tg.type==='heli'?'直升机':'坦克'):'毒刺发射（无锁定）',true);}}}
 // 世界物体
 for(let i=GAD.crates.length-1;i>=0;i--){const q=GAD.crates[i];q.t-=dt;if(q.t<=0){scene.remove(q.g);GAD.crates.splice(i,1);continue;}
  if(!P.dead&&Math.hypot(P.pos.x-q.p.x,P.pos.z-q.p.z)<3.3&&Math.abs(P.pos.y-q.p.y)<2.5){q.pt-=dt;if(q.pt<=0){q.pt=1.2;let got=false;WEAP.forEach((ww,j)=>{if(ww.res&&WS[j].res<ww.res){WS[j].res=Math.min(ww.res,WS[j].res+Math.ceil(ww.mag*.6));got=true;}});const cc=CLS[P.cls];if(cc&&q.nd!==1){/* 手雷每箱补一次 */}
   if(!q.nd&&cc){q.nd=1;if(P.nades.frag<cc.nades.frag){P.nades.frag++;got=true;}}if(got){SND.swap();updateHUD(true);}}}
  q.nt-=dt;if(q.nt<=0){q.nt=.5;}q.g.children[3].material.color.setHex(Math.sin(Game.t*5)>0?0xffd24a:0xb8902a);}
 for(let i=GAD.mines.length-1;i>=0;i--){const q=GAD.mines[i];q.t-=dt;let hit=q.t<=0;if(!hit)for(const e of enemies){if(e.alive&&Math.hypot(e.pos.x-q.p.x,e.pos.z-q.p.z)<2.6&&Math.abs(e.pos.y-q.p.y)<2){hit=true;break;}}
  q.g.children[1].visible=Math.sin(Game.t*4+i)>0;if(hit){scene.remove(q.g);GAD.mines.splice(i,1);gadBoom(new V3(q.p.x,q.p.y+.3,q.p.z));}}
 for(let i=GAD.miss.length-1;i>=0;i--){const m=GAD.miss[i];m.t+=dt;let boom=m.t>7;if(m.tgt&&m.tgt.alive){const want=new V3(m.tgt.x,m.tgt.y+1.5,m.tgt.z).sub(m.pos).normalize();m.dir.lerp(want,Math.min(1,3.4*dt)).normalize();}else m.tgt=null;
  const np=m.pos.clone().addScaledVector(m.dir,(m.t<.25?30:62)*dt);if(segBlocked(m.pos,np)||np.y<groundAt(np.x,np.z,.3,np.y+1,1.5)+.1)boom=true;
  if(!boom&&m.tgt&&np.distanceTo(new V3(m.tgt.x,m.tgt.y+1.5,m.tgt.z))<3.4)boom=true;
  if(!boom)for(const e of enemies){if(e.alive&&np.distanceTo(new V3(e.pos.x,e.pos.y+1,e.pos.z))<1.6){boom=true;break;}}
  tracer(m.lp,np,lin(0xffc27a));m.lp.copy(np);m.pos.copy(np);m.g.position.copy(np);m.g.lookAt(np.clone().add(m.dir));
  if(boom){scene.remove(m.g);GAD.miss.splice(i,1);gadBoom(np,m.tgt);}}
 // HUD
 const gb=$('gadB').firstChild,gc=$('gadC');let cv,mx;if(k==='medic'){cv=Math.round(GAD.ch);mx=c.max;gc.textContent=cv;}else{cv=GAD.ch;mx=c.max;gc.textContent=cv+'/'+mx;}
 const fr=k==='medic'?GAD.ch/mx:(GAD.ch>=mx?1:GAD.rg/c.reg);if(gb)gb.style.width=Math.round(clamp(fr,0,1)*100)+'%';$('gad').classList.toggle('cd',GAD.ch<1&&k!=='medic');
 const kn=k==='medic'?'按住 X 治疗准星对准的队友':'X 使用';if($('gadK').dataset.t!==kn){$('gadK').dataset.t=kn;$('gadK').title=kn;}}
function scopeDraw(dt){const cv=$('scopeC'),dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;if(cv.width!==(W*dpr|0)||cv.height!==(H*dpr|0)){cv.width=W*dpr|0;cv.height=H*dpr|0;}
 const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
 const dy=P.yaw-SCP.y0,dp=P.pitch-SCP.p0;SCP.y0=P.yaw;SCP.p0=P.pitch;const px=H/ (camera.fov*Math.PI/180);
 SCP.lx=clamp(SCP.lx+dy*px*.9,-60,60);SCP.ky=clamp(SCP.ky-dp*px*.9,-60,60);const dk=Math.exp(-5*dt);SCP.lx*=dk;SCP.ky*=dk;SCP.ph+=dt;
 const cx=W/2,cy=H/2,R=Math.min(W,H)*.47,mx=cx+SCP.lx+Math.sin(SCP.ph*1.7)*1.6,my=cy+SCP.ky+Math.sin(SCP.ph*1.1)*2.2;
 let g=x.createRadialGradient(mx,my,R*.5,mx,my,R*.96);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.32)');x.fillStyle=g;x.fillRect(0,0,W,H);
 g=x.createRadialGradient(mx,my,R*.9,mx,my,R*1.005);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.55,'rgba(0,0,0,.82)');g.addColorStop(1,'rgba(0,0,0,1)');x.fillStyle=g;x.fillRect(0,0,W,H);
 g=x.createRadialGradient(mx,my,R*.8,mx,my,R*.97);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.6,'rgba(70,255,190,.07)');g.addColorStop(1,'rgba(150,70,255,.12)');x.fillStyle=g;x.beginPath();x.arc(mx,my,R*.97,0,7);x.fill();
 x.lineWidth=1.6;x.strokeStyle='rgba(255,60,40,.20)';x.beginPath();x.arc(mx+1.8,my,R*.955,0,7);x.stroke();x.strokeStyle='rgba(40,200,255,.20)';x.beginPath();x.arc(mx-1.8,my,R*.955,0,7);x.stroke();
 x.save();x.beginPath();x.arc(mx,my,R*.97,0,7);x.clip();g=x.createLinearGradient(mx-R,my-R,mx+R*.2,my+R*.4);g.addColorStop(0,'rgba(190,225,255,.14)');g.addColorStop(.45,'rgba(190,225,255,.03)');g.addColorStop(1,'rgba(190,225,255,0)');x.fillStyle=g;x.beginPath();x.arc(mx-R*.12,my-R*.1,R*.95,Math.PI*.55,Math.PI*1.55);x.arc(mx+R*.12,my+R*.05,R*.95,Math.PI*1.55,Math.PI*.55,true);x.fill();x.restore();
 x.strokeStyle='#050505';x.lineWidth=R*.05;x.beginPath();x.arc(mx,my,R*1.02,0,7);x.stroke();x.strokeStyle='rgba(120,125,135,.45)';x.lineWidth=1.5;x.beginPath();x.arc(mx,my,R*.995,0,7);x.stroke();
 // 分划
 x.strokeStyle='rgba(8,8,8,.93)';x.fillStyle='rgba(8,8,8,.93)';const t0=R*.15;x.lineWidth=5;x.beginPath();x.moveTo(cx-R*.97,cy);x.lineTo(cx-t0,cy);x.moveTo(cx+t0,cy);x.lineTo(cx+R*.97,cy);x.moveTo(cx,cy+t0);x.lineTo(cx,cy+R*.97);x.moveTo(cx,cy-R*.97);x.lineTo(cx,cy-t0);x.stroke();
 x.lineWidth=1.2;x.beginPath();x.moveTo(cx-t0,cy);x.lineTo(cx+t0,cy);x.moveTo(cx,cy-t0);x.lineTo(cx,cy+t0);x.stroke();
 for(let i=1;i<=4;i++){const d=t0*i/5;x.beginPath();x.arc(cx+d,cy,1.9,0,7);x.arc(cx-d,cy,1.9,0,7);x.arc(cx,cy+d,1.9,0,7);x.arc(cx,cy-d,1.9,0,7);x.fill();}
 x.beginPath();x.arc(cx,cy,1.4,0,7);x.fill();
 for(let i=1;i<=3;i++){const d=R*.15+i*R*.12;x.lineWidth=1;x.beginPath();x.moveTo(cx-6,cy+d);x.lineTo(cx+6,cy+d);x.stroke();}}
function clsTick(dt){
 if(Game.state!=='play'){if(CLSX.sc){CLSX.sc=false;$('sniperScope').hidden=true;}if(GAD.on)gadReset(true);return;}
 const sc=P.pk&&PRIM[P.pk].part==='scope'&&ldOn()&&P.cur===0&&!P.tp&&!P.dead&&!P.veh&&!P.down&&!P.zip&&P.adsK>.92;
 if(sc){$('sniperScope').classList.toggle('ult',GQ>=3);if(GQ>=3)scopeDraw(dt);}
 if(sc!==CLSX.sc){CLSX.sc=sc;$('sniperScope').hidden=!sc;vmRoot.visible=!sc&&!P.dead&&!P.down&&!P.zip;}
 if(!clsOn()){if(GAD.on)gadReset(true);return;}
 gadTick(dt);
 if(!P.dead&&!P.down){
  if(P.cls==='medic'){if(Game.t-(P.hurtT||0)>4&&P.hp<100)P.hp=Math.min(100,P.hp+4*dt);for(const a of allies)if(a.alive&&a.hp<a.maxhp&&hDist(a.pos,P.pos)<7)a.hp=Math.min(a.maxhp,a.hp+6*dt);}
  if(P.cls==='engineer'&&typeof VEH!=='undefined')for(const v of VEH)if(v.alive&&v.team===D.side&&v.hp<v.max&&Math.hypot(P.pos.x-v.x,P.pos.z-v.z)<9)v.hp=Math.min(v.max,v.hp+30*dt);}
 for(const grp of [allies,enemies])for(const m of grp){if(m.cls!=='medic'||!m.alive)continue;for(const o of grp)if(o!==m&&o.alive&&o.hp<o.maxhp&&hDist(o.pos,m.pos)<7)o.hp=Math.min(o.maxhp,o.hp+5*dt);if(grp===allies&&!P.dead&&!P.down&&P.hp<100&&hDist(P.pos,m.pos)<7)P.hp=Math.min(100,P.hp+3*dt);}
}
function bkUnitDown(u){return u===PU?P.down:u.down;}
function bkNearDown(){if(!D.bk||P.dead||P.down||P.veh||P.zip)return null;for(const a of allies)if(a.alive&&a.down&&hDist(a.pos,P.pos)<2.8)return a;return null;}
function bkCallHelp(u){const mates=u===PU||u.friend?allies:enemies,dn=bkUnitDown(u),up=u===PU?P.pos:u.pos;if(!dn)return null;
 let best=null,bd=1e9,idle=null,id=1e9;
 for(const h of mates){if(h===u||!h.alive||h.down||h.zm||h.inVeh||(h.rv&&h.rv.until>Game.t&&h.rv.u!==u))continue;const d=hDist(h.pos,up);if(d>90)continue;
  if(!h.tgt&&d<id){id=d;idle=h;}if(d<bd){bd=d;best=h;}}
 const h=idle||(bd<28?best:null);dn.helper=h;
 if(h){h.rv={u,p:new V3(up.x,0,up.z),f:bfs(up),until:Game.t+30};}
 if(u!==PU&&u.friend)feed(u.name+' 倒地求救'+(h?' · '+h.name+' 赶去救援':''),true);
 return h;}
function bkBotDown(s,by){if(D.rule!=='bk'||s.down||s.noDown||s.zm||!s.alive)return false;
 const mates=s.friend?allies:enemies;if(!mates.some(h=>h!==s&&h.alive&&!h.down&&hDist(h.pos,s.pos)<70))return false;
 s.down={hp:45,t:26,rev:0,call:Game.t+4,byP:0,helper:null};s.hp=1;s.tgt=null;s.inv=null;s.rv=null;s.cool=1;
 s.m.g.rotation.order='YXZ';s.m.g.rotation.x=-1.4;s.m.g.position.y+=.18;bkCallHelp(s);return true;}
function bkBotUp(s,by){const d=s.down;s.down=null;s.hp=Math.round(s.maxhp*.5);s.protT=Game.t+2;s.m.g.rotation.x=0;s.m.g.scale.y=1;
 const c=s.eye();spark(c,12,null,lin(0x35ff80));if(d&&d.helper)d.helper.rv=null;s.rv=null;if(s.friend)feed(s.name+' 被救起',true);if(s.human&&s.pid)netTo(s.pid,{t:'up'});}
function bkBotDownTick(s,dt){const d=s.down;d.t-=dt;s.m.g.rotation.y=s.yaw;
 if(Game.t>d.call){d.call=Game.t+4;const hp=d.helper;if(!(hp&&hp.alive&&!hp.down&&hp.rv&&hp.rv.u===s))bkCallHelp(s);}
 let near=null;for(const o of (s.friend?allies:enemies))if(o!==s&&o.alive&&!o.down&&!o.zm&&hDist(o.pos,s.pos)<2.4){near=o;break;}
 const byP=d.byP>Game.t-.2;
 if(near||byP){d.rev+=dt*(byP&&P.cls==='medic'?2:(near&&near.cls==='medic'?1.8:1));if(near)near.kneel=Game.t+.25;}else d.rev=Math.max(0,d.rev-dt*.5);
 if(d.rev>=3){bkBotUp(s);return;}
 if(d.t<=0){s.down=null;s.noDown=true;soldierDie(s,null);}}
