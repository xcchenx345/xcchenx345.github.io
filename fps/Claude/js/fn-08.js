'use strict';
function mfDeploy(kind){const q=mfPoints(D.side).find(p=>p.n===MF.sel);if(!q||q.hot)return;if(P.dead&&Game.t<D.pRes)return;
 const p=mfFree(q.x+(q.hq?rand(-8,8):-7),q.z+(q.hq?0:rand(-3,3)));
 if(P.dead){resetP(p,D.side==='atk'?0:Math.PI);P.pos.y=mfY(p[0],p[1]);P.hasShovel=true;P.protT=Game.t+2;SPEC.on=false;SPEC.delay=1.6;document.body.classList.remove('spec');}
 if(kind!=='foot'){if(!P.dead&&Math.hypot(q.x-P.pos.x,q.z-P.pos.z)>=60&&!q.hq)return;
  let v=VEH.find(o=>o.alive&&o.friend&&!o.drv&&o.type===kind&&o.extra)||null;
  if(!v&&VEH.filter(o=>o.friend&&o.type===kind&&o.extra).length<1){v=vehMake(kind,D.side,p[0],p[1]);v.extra=true;}
  if(!v)v=VEH.filter(o=>o.alive&&o.friend&&!o.drv&&o.type===kind).sort((a,b)=>Math.hypot(b.x-q.x,b.z-q.z)-Math.hypot(a.x-q.x,a.z-q.z))[0];
  if(!v){feed('暂时没有可调的'+(kind==='tank'?'坦克':'直升机'),false);mfClose();return;}
  v.x=p[0];v.z=p[1];v.y=mfY(p[0],p[1]);v.speed=0;MF.cd[kind]=Game.t+45;MF.ammo.set(v,MF_AMMO[kind]);MF.prev.delete(v);
  P.pos.set(v.x,v.y,v.z);P.yaw=v.yaw;vehEnter(v);}
 else feed('已部署到 '+q.n,true);
 MF.padH='';mfClose();updateHUD(true);}
/* 载具：弹药、补给、改装、撞人 */
function mfStation(type,x,z,r){return MAPS.mian.sup.some(s=>s.type===type&&Math.hypot(s.x-x,s.z-z)<r);}
function mfUpgrade(k){const v=P.veh;if(!mfOn()||!v||!mfStation('veh',v.x,v.z,8))return;const u=v.up||(v.up={});
 if(u[k]){feed('这项已经改装过了',false);return;}if(MF.ps<300){feed('个人分不够（需要 300）',false);return;}MF.ps-=300;u[k]=true;SND.swap();
 if(k==='armor'){v.max=Math.round(v.max*1.4);v.hp=v.max;feed('加装了附加装甲 · 耐久 +40%',true);}else feed('换装了强化火炮 · 射速更快、备弹更多',true);if(k==='gun')MF.ammo.set(v,Math.round(MF_AMMO[v.type]*1.5));}
/* 步兵补给站与界面 */
function mfTick(dt){if(!mfOn())return;
 for(const s of allies.concat(enemies))if(s.alive&&s.hp<s.maxhp&&mfStation('inf',s.pos.x,s.pos.z,3.5))s.hp=Math.min(s.maxhp,s.hp+15*dt);
 if(!P.dead&&!P.veh&&mfStation('inf',P.pos.x,P.pos.z,2.8)){P.hp=Math.min(P.maxhp||100,P.hp+25*dt);
  if(Game.t>(MF.resT||0)){MF.resT=Game.t+3;let got=false;WEAP.forEach((w,i)=>{if(w.res&&WS[i].res<w.res){WS[i].res=w.res;got=true;}});if(P.nades.frag<1||P.nades.molo<1){P.nades.frag=Math.max(1,P.nades.frag);P.nades.molo=Math.max(1,P.nades.molo);got=true;}if(got){feed('步兵补给站：弹药已补满',true);SND.swap();updateHUD(true);}}}
 const sh=$('mfShop'),v=P.veh;let h='';if(v&&mfStation('veh',v.x,v.z,8)){const u=v.up||{};h='<button type="button" data-k="armor">'+(u.armor?'装甲已改':'改装甲 300 (6)')+'</button><button type="button" data-k="gun">'+(u.gun?'火力已改':'改火力 300 (7)')+'</button>';}
 if(h!==MF.shH){MF.shH=h;sh.innerHTML=h;sh.hidden=!h;}
 $('mfOpen').hidden=P.dead||!!P.veh||MF.tab;
 if(MF.tab&&Game.t>(MF.drawT||0)){MF.drawT=Game.t+.25;mfDraw();}}
function mfEnd(){if(!MF)return;MF.tab=false;MF=null;document.body.classList.remove('mf');const el=$('mfUI');if(el){el.hidden=true;$('mfTab').hidden=true;}}
