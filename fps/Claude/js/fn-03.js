'use strict';
/* 母体专属：背后四条节肢、角冠、肩甲、长尾 */
function zmMotherParts(chest,head,hips){const mut={limbs:[],tail:[]};
 for(const s of [1,-1]){
  mut.limbs.push(zmChain(chest,[s*.06,.07,.08],[[[s*.55,.8,.35],.4,.036,.026],[[s*.85,.12,-.1],.38,.028,.018],[[s*.2,-.8,-.55],.3,.022,.002]],ZMU.chit,true));
  mut.limbs.push(zmChain(chest,[s*.06,-.05,.09],[[[s*.85,.12,.45],.32,.03,.022],[[s*.5,-.75,.08],.32,.023,.015],[[0,-.8,-.6],.2,.018,.002]],ZMU.chit,true));}
 for(let i=0;i<5;i++)zmSpike(chest,[0,.12-i*.07,.085],[0,.45,1],.1-i*.008,.022,ZMU.chit);
 if(head){for(const s of [1,-1]){zmChain(head,[s*.065,.16,.02],[[[s*.55,.8,.25],.11,.026,.018],[[s*.15,.85,.55],.13,.019,.002]],ZMU.chit,true);
   zmSpike(head,[s*.035,.2,-.03],[s*.25,1,.1],.075,.013);}}
 if(hips){const segs=[];for(let i=0;i<8;i++){const k=i/7;segs.push([[0,-.75+k*1.5,.95-k*.45],.13-k*.03,.04-k*.028,.036-k*.028]);}
  mut.tail=zmChain(hips,[0,.01,.09],segs,ZMU.chit,true);}
 return mut;}
function zmMutate(vr,r,B,mom){zmMats();const seed=(Math.random()*997)|0,side=seed&1?'right':'left',sx=side==='right'?1:-1;let mut={limbs:[],tail:[]};
 vr.u.uArm.value=mom?2:sx;
 if(mom){mut=zmMotherParts(B.chest||B.spine,B.head,B.hips);
  for(const n of ['right','left']){const s=n==='right'?1:-1,u=B[n+'UpperArm'],l=B[n+'LowerArm'];
   for(let i=0;i<3;i++){const g=new THREE.SphereGeometry(.07-i*.012,8,5,0,Math.PI*2,0,Math.PI/2),o=zmMesh(u,g,ZMU.chit);o.position.set(s*(.01+i*.055),.018,0);o.scale.set(1.1,.75,1);o.rotation.z=-s*.25;}
   zmSpike(u,[s*.02,.06,.01],[s*.3,1,.3],.11,.02);zmSpike(l,[s*.04,.01,.025],[-s*.35,.5,1],.09,.016);
   zmClawSet(B,n,.07,.009);if(B[n+'Hand'])B[n+'Hand'].scale.setScalar(1.3);}}
 else{const U=B[side+'UpperArm'],L=B[side+'LowerArm'],H=B[side+'Hand'],C=B.upperChest||B.chest;
  if(H)H.scale.setScalar(1.95);zmClawSet(B,side,.085,.011);zmClawSet(B,side==='right'?'left':'right',.028,.006);
  for(let i=0;i<4;i++)zmSpike(L,[sx*(.03+i*.05),.012,.018],[sx*.4,.55+(i%2)*.45,1],.19-i*.02,.027);
  for(let i=0;i<3;i++){const o=zmMesh(C,new THREE.IcosahedronGeometry(.085-i*.015,0),ZMU.flesh);o.position.set(sx*(.09+i*.05),.07+(i===1?.05:0),.05);o.rotation.set(i,seed,i*2);}
  zmSpike(U,[sx*.03,.035,.02],[sx*.35,1,.45],.27,.04);zmSpike(U,[sx*.09,.03,.02],[sx*.8,.8,.6],.17,.028);
  zmChain(B.chest||B.spine,[sx*.05,.08,.08],[[[sx*.7,.75,.5],.22,.03,.02],[[sx*.5,.1,.5],.18,.018,.002]],ZMU.chit,true);
  for(let i=0;i<6;i++){const k=((seed>>i)&3)/3;zmSpike(B.chest||B.spine,[0,.13-i*.055,.078],[(k-.5)*.7,.4,1],.085+k*.1,.024);}}
 vr.mut=mut;}
/* 小方块母体：同一套节肢、角冠和尾巴 */
function zmMutateBox(m){if(!m||m.vrm||!m.torso)return;zmMats();const uS=m.u*m.S,k=8*uS/1.5,back=-2.6*uS,wrap=(p,sx,sc,y,z)=>{const g=new THREE.Group();g.rotation.y=Math.PI;g.scale.set(sx,sc,sc);g.position.set(0,y,z);p.add(g);return g;};
 const c=wrap(m.torso,k*1.9,k*1.45,3*uS,back),h=wrap(m.head,k*1.8,k*1.6,2.2*uS,0),hp=wrap(m.torso,k*1.4,k*1.4,.6*uS,back);zmMotherParts(c,h,hp);}
/* 尾巴和节肢的摆动；装死爬起、冲刺时的姿势 */
function zmPose(vr,r,now,t_){const B=vr.B,mut=vr.mut,q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),X=new THREE.Vector3(1,0,0),Z=new THREE.Vector3(0,0,1);
 if(mut){mut.tail.forEach((j,i)=>j.quaternion.copy(j.userData.q).premultiply(q.setFromAxisAngle(Z,Math.sin(t_*2.2-i*.7)*.13)));
  mut.limbs.forEach((L,n)=>L.forEach((j,i)=>j.quaternion.copy(j.userData.q).premultiply(q.setFromAxisAngle(i?X:Y,Math.sin(t_*(1.6+n*.23)+i*1.3+n*2)*(i?.09:.12)))));}
 const w=r.weird||0;
 if(w>0){const j=()=>(Math.random()-.5)*.25*w;B.spine.rotation.x+=.45*w;B.chest.rotation.x+=.35*w;B.spine.rotation.z+=.2*w*Math.sin(t_*9)+j();
  B.head.rotation.x+=.75*w;B.head.rotation.z+=.6*w*(Math.sin(t_*5)>0?1:-1)+j();
  for(const [n,sg] of [['right',1],['left',-1]]){const U=B[n+'UpperArm'].quaternion;U.premultiply(q.setFromAxisAngle(X,-(.9+Math.sin(t_*13+sg*2)*.35)*w));U.premultiply(q.setFromAxisAngle(Z,sg*(.35+j())*w));B[n+'LowerArm'].rotation.y+=sg*(.6+j())*w;}}
 if(now<(r.rushT||0)){B.spine.rotation.x-=.35;B.chest.rotation.x-=.15;B.head.rotation.x+=.4;B.head.rotation.z+=Math.sin(t_*3)>0?.35:-.1;
  for(const [n,sg] of [['right',1],['left',-1]]){const U=B[n+'UpperArm'].quaternion;U.premultiply(q.setFromAxisAngle(X,-1.35+Math.sin(t_*17+sg)*.2));}}}
function zmFPClaws(on,mom){if(!VFP)return;if(on&&(!ZM_FPC||ZM_FPC.owner!==VFP||ZM_FPC.mom!==mom)){if(ZM_FPC)ZM_FPC.list.forEach(o=>o.parent&&o.parent.remove(o));zmMats();
  const list=[...zmClawSet(VFP.B,'right',mom?.05:.038,.006),...zmClawSet(VFP.B,'left',mom?.05:.028,.005)];list.forEach(o=>o.frustumCulled=false);ZM_FPC={owner:VFP,mom,list};}
 if(ZM_FPC)ZM_FPC.list.forEach(o=>o.visible=on);}
function zmRoll(){let r=Math.random()*100;for(const k in ZT){r-=ZT[k].w;if(r<=0)return k;}return 'n';}
function zmTypeSeen(k){if(!k||k==='n'||ZSEEN[k]||Game.state!=='play')return;ZSEEN[k]=1;feed('出现了「'+ZT[k].n+'」：'+ZT[k].tip,true);}
function ztMats(){zmMats();if(!ZTM){const M=c=>new THREE.MeshLambertMaterial({color:lin(c)});ZTM={pus:M(0xb7b45a),acid:M(0x7c6a8e),dark:M(0x57202a)};}return ZTM;}
function ztBall(p,pos,r,mat,sy){const o=zmMesh(p,new THREE.SphereGeometry(r,9,7),mat);o.position.set(...pos);o.scale.y=sy||1;return o;}
function zmTypeDress(k,chest,neck,aL,aR){if(!k||k==='n'||!chest)return;const T=ztMats();
 if(k==='runner'){for(let i=0;i<5;i++)zmSpike(chest,[0,.16-i*.065,.075],[0,.15,1],.2-i*.018,.018,ZMU.bone);for(const s of [1,-1])zmSpike(chest,[s*.11,.1,.05],[s*.35,.2,1],.16,.016,ZMU.bone);}
 else if(k==='tank'){for(const s of [1,-1]){ztBall(chest,[s*.17,.13,.02],.12,ZMU.chit,.75);zmSpike(chest,[s*.2,.18,.02],[s*.6,1,.1],.14,.035,ZMU.bone);}ztBall(chest,[0,.02,.1],.17,ZMU.chit,1.15);for(const [a,s] of [[aL,-1],[aR,1]])if(a)ztBall(a,[s*.12,0,0],.085,ZMU.chit,.9);}
 else if(k==='bomber'){ztBall(chest,[0,.03,.13],.13,T.pus);ztBall(chest,[.12,.15,.08],.085,T.pus);ztBall(chest,[-.11,-.07,.1],.07,T.pus);ztBall(chest,[-.13,.16,.04],.055,T.pus);if(aL)ztBall(aL,[-.05,.04,0],.06,T.pus);}
 else if(k==='spitter'){ztBall(neck||chest,[0,0,-.055],.06,T.acid,1.2);ztBall(chest,[0,.06,.11],.1,T.acid,1.3);for(const s of [1,-1])zmChain(chest,[s*.07,.1,.1],[[[s*.35,.8,.45],.14,.03,.026],[[s*.1,.6,-.5],.12,.026,.03]],T.acid,false);}
 else if(k==='leaper'){for(const [a,s] of [[aL,-1],[aR,1]])if(a){zmSpike(a,[s*.06,0,.02],[s*1,-.15,.35],.42,.028,ZMU.bone);zmSpike(a,[s*.02,.01,.03],[s*.4,.5,1],.14,.018,ZMU.bone);}for(let i=0;i<3;i++)zmSpike(chest,[0,.12-i*.08,.08],[0,.6,1],.1,.016,ZMU.chit);}}
function zmTypeBox(m,k){if(!m||m.vrm||!m.torso||!k||k==='n')return;const q=8*m.u*m.S/1.5,wrap=x=>{const g=new THREE.Group();g.rotation.y=Math.PI;g.scale.setScalar(q);g.position.set(x,1.6*m.u*m.S,0);m.torso.add(g);return g;};
 zmTypeDress(k,wrap(0),null,wrap(3.4*m.u*m.S),wrap(-3.4*m.u*m.S));}
/* 属性 */
function zmTypeApply(z){const t=ZT_of(z),lv=1+.25*(D.zmLv||0);z.maxhp=z.hp=Math.round((z.mother?ZM.MHP:ZM.ZHP)*t.hp*lv);if(z.mother&&z.mtype){z.maxhp=z.hp=Math.round(z.maxhp*ZMOM[z.mtype].hp);if(!ZSEEN['m'+z.mtype]&&Game.state==='play'){ZSEEN['m'+z.mtype]=1;feed(ZMOM[z.mtype].n+'：'+ZMOM[z.mtype].tip,true);}}z.spitCD=Game.t+rand(2,4);z.leapCD=Game.t+rand(2,4);if(!z.m.vrm)z.m.g.scale.setScalar(t.S);zmTypeSeen(z.ztype);}
function zmSpitAt(from,tg,mine){const a=from.clone(),b=tg?(tg.isPlayer?pEye.clone():tg.eye()):null,dir=mine||b.sub(a).normalize(),m=new THREE.Mesh(new THREE.SphereGeometry(.13,7,5),new THREE.MeshBasicMaterial({color:lin(0x9fae3c)}));
 m.position.copy(a);m.raycast=()=>{};scene.add(m);ZSPIT.push({m,v:dir.clone().multiplyScalar(19).add(new V3(0,1.2,0)),life:1.4,mine:!!mine});SND.infect(a);}
function zmHurtHuman(o,d,from){if(o===PU){if(!P.zm&&!P.dead&&Game.t>=P.protT){if(P.hp<=d&&!P.hero)zmInfectPlayer(null,false);else hurtPlayer(d,from);}}
 else if(o.alive&&!o.zm){o.hp-=d;o.flash=.1;if(o.hp<=0){if(o.hero){o.alive=false;scene.remove(o.m.g);feed(o.name+' 倒下了',true);}else zmInfectBot(o,null,false);}}}
function zmHumanList(){const l=allies.concat(enemies).filter(s=>s.alive&&!s.zm);if(!P.zm&&!P.dead)l.push(PU);return l;}
function zmBlast(p){const c=new V3(p.x,p.y+.9,p.z);SND.boom(c);spark(c,30,null,lin(0xc8c44e));for(let k=0;k<7;k++)puff(c.clone().add(new V3(rand(-1,1),rand(-.5,.5),rand(-1,1))),rand(1.8,2.8),rand(.7,1.3),new V3(rand(-1,1),rand(.2,.8),rand(-1,1)),lin(0x9a9a3a));
 for(const o of zmHumanList())if(Math.hypot(o.pos.x-p.x,o.pos.z-p.z)<4&&Math.abs(o.pos.y-p.y)<2)zmHurtHuman(o,40,new V3(p.x,p.y,p.z));}
function zmTypeAI(s,tg,d,dt){zmTryAir(s,tg,dt);if(s.mother&&s.mtype)zmMomAI(s,tg,d,dt);const t=ZT_of(s);s.zmSpeed*=t.spd*(1+.08*(D.zmLv||0));
 if(s.ztype==='spitter'){if(s.spitT>Game.t)s.zmSpeed=0;if(d>3&&d<15&&Game.t>s.spitCD&&!segBlocked(s.eye(),tg.isPlayer?pEye.clone():tg.eye())){s.spitCD=Game.t+rand(3.5,5);s.spitT=Game.t+.5;s.yaw=Math.atan2(tg.pos.x-s.pos.x,tg.pos.z-s.pos.z);zmSpitAt(s.eye(),tg);}}
 else if(s.ztype==='leaper'){if(d>3.5&&d<10&&Math.abs(tg.pos.y-s.pos.y)<.7&&Game.t>s.leapCD&&!segBlocked(s.eye(),tg.isPlayer?pEye.clone():tg.eye())){s.leapCD=Game.t+rand(4.5,6);s.leapT=Game.t+.5;if(s.m)s.m.rushT=performance.now()+500;SND.growl(s.eye());}
  if(s.leapT>Game.t)s.zmSpeed=13;}}
function zmxReset(){ZUP={dmg:1,rl:1,spd:1,kb:1,regen:1,jump:1,cd:1};ZPICK=0;ZCARDS=null;ZKILL=0;ZSEEN={};ZSPIT.forEach(q=>scene.remove(q.m));ZSPIT=[];D.zmLv=0;ZXT=0;P.ztype=null;P.mtype=null;P.skillT=0;}
function zmPoint(){ZPICK++;}
function zmKillCount(){if(P.zm)return;if(++ZKILL%3===0)zmPoint();}
function zmChoose(i){if(!ZCARDS||!ZCARDS[i])return;const c=ZCARDS[i];c[2](ZUP);ZCARDS=null;ZPICK--;feed('强化：'+c[0]+'（'+c[1]+'）',true);SND.swap();updateHUD(true);}
function zmPlayerType(mother){ZPICK=0;ZCARDS=null;ZUP={dmg:1,rl:1,spd:1,kb:1,regen:1,jump:1,cd:1};P.ztype=mother?null:zmRoll();P.mtype=mother?(zmMomSel==='rand'?zmMomRoll():zmMomSel):null;
 if(mother){P.maxhp=P.hp=Math.round(ZM.PMHP*ZMOM[P.mtype].hp);const mk=P.mtype;setTimeout(()=>feed('你是「'+ZMOM[mk].n+'」'+(mk==='wing'?'：空中连按跳跃飞行，E 喷酸':mk==='venom'?'：按 E 三连喷':''),true),50);return;}if(!P.ztype)return;const t=ZT[P.ztype];P.maxhp=P.hp=Math.round(ZM.PZHP*t.hp);
 if(P.ztype!=='n')feed('你是「'+t.n+'」'+(P.ztype==='spitter'?'：按 E 喷酸液':P.ztype==='leaper'?'：按 E 扑过去':P.ztype==='bomber'?'：死的时候会炸':''),true);}
function zmSkill(){if(!zmOn()||!P.zm||P.dead||Game.state!=='play'||Game.t<(P.skillT||0))return;const f=new V3(0,0,-1).applyQuaternion(camera.quaternion);
 if(P.mtype==='wing'||P.mtype==='venom'){const n=P.mtype==='venom'?3:1;P.skillT=Game.t+(n>1?5:2.5)*ZUP.cd;for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.12,c=Math.cos(a),sn=Math.sin(a);zmSpitAt(pEye.clone().addScaledVector(f,.5),null,new V3(f.x*c+f.z*sn,f.y,f.z*c-f.x*sn));}return;}
 if(P.ztype==='spitter'){P.skillT=Game.t+4*ZUP.cd;zmSpitAt(pEye.clone().addScaledVector(f,.5),null,f);}
 else if(P.ztype==='leaper'){P.skillT=Game.t+5*ZUP.cd;const h=new V3(f.x,0,f.z).normalize();P.kb.addScaledVector(h,16);if(P.ground){P.vel.y=6;P.ground=false;}SND.growl(pEye.clone());}}
function zmxTick(){const now=Game.t,dt=Math.max(0,Math.min(.05,now-ZXT));ZXT=now;
 if(D.zmPhase==='fight'){const lv=D.zmT<ZM.TIME-100?2:D.zmT<ZM.TIME-50?1:0;if(lv>(D.zmLv||0)){D.zmLv=lv;for(const z of allies.concat(enemies))if(z.alive&&z.zm){z.maxhp=Math.round(z.maxhp*1.2);z.hp=Math.round(z.hp*1.2);}
   banner('尸潮强化 '+lv,'感染者更肉、更快了');SND.klaxon();if(!P.zm)zmPoint();}}
 for(let i=ZSPIT.length-1;i>=0;i--){const q=ZSPIT[i],a=q.m.position.clone();q.v.y-=5*dt;q.m.position.addScaledVector(q.v,dt);q.life-=dt;const b=q.m.position;let done=q.life<=0||b.y<0||dt>0&&segBlocked(a,b);
  if(!done){if(q.mine){const o=allies.concat(enemies).find(s=>s.alive&&!s.zm&&Math.hypot(s.pos.x-b.x,s.pos.z-b.z)<.6&&b.y>s.pos.y&&b.y<s.pos.y+2);if(o){zmHurtHuman(o,45,a);done=true;}}
   else{const o=zmHumanList().find(s=>Math.hypot(s.pos.x-b.x,s.pos.z-b.z)<.6&&b.y>s.pos.y-.2&&b.y<s.pos.y+2);if(o){zmHurtHuman(o,25,a);done=true;}}}
  if(done){spark(b.clone(),10,null,lin(0xc8c44e));scene.remove(q.m);ZSPIT.splice(i,1);}}}
function zmMomRoll(){const k=Object.keys(ZMOM);return k[(Math.random()*k.length)|0];}
function zmWings(chest){if(!ZWM)ZWM={skin:new THREE.MeshLambertMaterial({color:lin(0x8a4a66),emissive:lin(0x24101a),side:THREE.DoubleSide}),bone:new THREE.MeshLambertMaterial({color:lin(0x2c2026)})};
 for(const s of [1,-1]){const w=new THREE.Group();w.position.set(s*.05,.12,.09);chest.add(w);
  const P_=[[0,0,0],[.34,.3,.05],[.78,.34,.1],[.66,.02,.1],[.5,-.02,.08],[.4,-.24,.08],[.24,-.1,.05],[.07,-.26,.03]],v=[];
  for(let i=1;i<P_.length-1;i++)for(const q of [P_[0],P_[i],P_[i+1]])v.push(q[0]*s,q[1],q[2]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();
  const m=new THREE.Mesh(g,ZWM.skin);m.frustumCulled=false;m.raycast=()=>{};w.add(m);
  for(const [a,b] of [[0,1],[1,2],[1,3],[1,5],[0,7]]){const A=new V3(P_[a][0]*s,P_[a][1],P_[a][2]),B=new V3(P_[b][0]*s,P_[b][1],P_[b][2]),d=B.clone().sub(A),c=new THREE.Mesh(new THREE.CylinderGeometry(.007,.018,d.length(),5),ZWM.bone);
   c.position.copy(A).addScaledVector(d,.5);c.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());c.raycast=()=>{};w.add(c);}
  m.onBeforeRender=()=>{w.rotation.y=s*Math.sin(performance.now()/130)*.45;};}}
function zmMomDress(k,chest,neck,aL,aR){if(!chest)return;if(k==='wing')zmWings(chest);else if(k==='venom'){zmTypeDress('spitter',chest,neck,aL,aR);const T=ztMats();ztBall(chest,[.09,.02,.11],.085,T.acid);ztBall(chest,[-.1,-.04,.1],.07,T.acid);}}
function zmMomBox(m,k){if(!m||m.vrm||!m.torso||!k||k==='brute')return;const q=8*m.u*m.S/1.5,g=new THREE.Group();g.rotation.y=Math.PI;g.scale.setScalar(q*(k==='wing'?2.4:1.3));g.position.set(0,(k==='wing'?2.4:1.6)*m.u*m.S,k==='wing'?-2.2*m.u*m.S:0);m.torso.add(g);zmMomDress(k,g,null);}
function zmMomSpit(s,tg,n){const from=s.eye(),to=tg.isPlayer?pEye.clone():tg.eye(),dir=to.sub(from).normalize();
 for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.13,c=Math.cos(a),sn=Math.sin(a);zmSpitAt(from,null,new V3(dir.x*c+dir.z*sn,dir.y,dir.z*c-dir.x*sn));ZSPIT[ZSPIT.length-1].mine=false;}}
function zmMomAI(s,tg,d,dt){const see=()=>!segBlocked(s.eye(),tg.isPlayer?pEye.clone():tg.eye());
 if(s.mtype==='wing'){const p=s.pos,roof=boxes.some(b=>p.x>b.x0-.5&&p.x<b.x1+.5&&p.z>b.z0-.5&&p.z<b.z1+.5&&b.y0>p.y+2&&b.y0<p.y+5);
  const want=d<3.4?0:roof?.5:2.5;s.lift=(s.lift||0)+(want-(s.lift||0))*Math.min(1,dt*3);
  if(d>4&&d<20&&Game.t>(s.spitCD||0)&&see()){s.spitCD=Game.t+rand(2.4,3.4);s.yaw=Math.atan2(tg.pos.x-s.pos.x,tg.pos.z-s.pos.z);zmMomSpit(s,tg,1);}}
 else if(s.mtype==='venom'){if(s.spitT>Game.t)s.zmSpeed=0;if(d>3&&d<17&&Game.t>(s.spitCD||0)&&see()){s.spitCD=Game.t+rand(3.8,5);s.spitT=Game.t+.6;s.yaw=Math.atan2(tg.pos.x-s.pos.x,tg.pos.z-s.pos.z);zmMomSpit(s,tg,3);}}}
/* ---- 够不着就飞扑上去（飞翼母体直接飞过去） ---- */
function zmTryAir(s,tg,dt){if(s.air||D.zmPhase!=='fight')return;const h=hDist(s.pos,tg.pos),up=tg.pos.y-s.pos.y,wing=s.mtype==='wing';
 // 卡住：离得不远却半天靠不近
 if(h<s.airBest-.5||s.airBest==null||h>s.airBest+3){s.airBest=h;s.airStuck=0;}else s.airStuck=(s.airStuck||0)+dt;
 if(Game.t<(s.airCD||0)||h>(wing?18:8)||up>(wing?14:9))return;
 if(!(up>.9||(s.airStuck>2.2&&h>1.8)))return;
 const ux=(s.pos.x-tg.pos.x)/(h||1),uz=(s.pos.z-tg.pos.z)/(h||1);let to=null;
 for(const r of [.9,.4,0]){const x=tg.pos.x+ux*r,z=tg.pos.z+uz*r,y=groundAt(x,z,.25,tg.pos.y+.4,.1);if(Math.abs(y-tg.pos.y)<.8){to=new V3(x,y,z);break;}}
 if(!to)return;const top=Math.max(s.pos.y,to.y)+1.5,eye=tg.isPlayer?pEye.clone():tg.eye();
 if(segBlocked(new V3(s.pos.x,top,s.pos.z),eye))return; // 隔着墙、楼板不能穿过去
 s.air={a:s.pos.clone(),b:to,t:0,dur:Math.max(.6,Math.hypot(h,up)/(wing?9:11)),top:top-Math.max(s.pos.y,to.y)};s.airCD=Game.t+rand(2.5,3.5);s.airStuck=0;s.airBest=null;s.lift=0;
 s.yaw=Math.atan2(to.x-s.pos.x,to.z-s.pos.z);if(s.m)s.m.rushT=performance.now()+800;SND.growl(s.eye());}
function zmAirTick(s,dt){const j=s.air;j.t+=dt;const k=Math.min(1,j.t/j.dur);s.pos.lerpVectors(j.a,j.b,k);
 s.pos.y=lerp(j.a.y,j.b.y,k)+Math.sin(k*Math.PI)*(j.top+Math.max(0,(j.b.y-j.a.y)*.25));s.vy=0;
 s.m.g.position.copy(s.pos);s.m.g.rotation.y=s.yaw;if(k>=1){s.pos.y=j.b.y;s.air=null;}}
/* 感染者选猎物：近的、落单的优先；同一个人围的太多就换一个 */
function zmPickPrey(s){const H=oppList(s).filter(o=>o.alive),Z=zmAllZ(),k=ZSMART();let best=null,bs=1e9;
 for(const o of H){let v=Math.hypot(o.pos.x-s.pos.x,(o.pos.y-s.pos.y)*2,o.pos.z-s.pos.z),near=0;for(const q of H)if(q!==o&&hDist(q.pos,o.pos)<6)near++;
  let on=0;for(const z of Z)if(z!==s&&z!==PU&&z.tgt===o)on++;
  v+=k*(s.ztype==='bomber'?-near*3:near*1.6+on*1.4-(near?0:4));if(o===s.tgt)v-=2;if(v<bs){bs=v;best=o;}}
 return best;}
/* 感染者走位：绕侧、挨打走之字、落单时等一下同伴；喷吐者保持距离 */
function zmTactic(s,tg,d,dt,want){const k=ZSMART();if(!k||s.leapT>Game.t)return;const dx=(tg.pos.x-s.pos.x)/d,dz=(tg.pos.z-s.pos.z)/d,flat=Math.abs(tg.pos.y-s.pos.y)<.7;
 if(s.flank==null){s.flank=(Math.random()<.5?-1:1)*rand(.45,1);s.lastHp=s.hp;s.waitT=0;}
 if(s.hp<s.lastHp){s.dodge=Game.t+1.4;s.lastHp=s.hp;}
 const see_=flat&&d<22&&!segBlocked(s.eye(),zmEye(tg));if(!see_)return;
 if(s.ztype==='spitter'&&d<13){if(d<6)want.set(-dx,0,-dz);else want.set(-dz*Math.sign(s.flank),0,dx*Math.sign(s.flank));return;}
 let a=0;if(d>4.5&&!s.mother&&s.ztype!=='tank')a=s.flank*k*Math.min(1,(d-4.5)/6);
 if(d>4&&Game.t<s.dodge&&s.ztype!=='tank')a+=Math.sin(Game.t*6+s.flank*9)*.9*k;
 if(a){const c=Math.cos(a),n=Math.sin(a),x=dx*c-dz*n,z=dx*n+dz*c;_w.set(s.pos.x,s.pos.y+.6,s.pos.z);if(!segBlocked(_w,new V3(s.pos.x+x*2,s.pos.y+.6,s.pos.z+z*2)))want.set(x,0,z);}
 if(d>9&&d<18&&s.waitT<2.5&&!s.mother){let mates=0,guards=0;for(const z of zmAllZ())if(z!==s&&hDist(z.pos,s.pos)<8)mates++;for(const o of oppList(s))if(o.alive&&hDist(o.pos,tg.pos)<6)guards++;
  if(!mates&&guards>=3){s.waitT+=dt;s.zmSpeed*=.25;}}}
/* 人类：先打最危险的，背后贴脸也会回头；脓包者太近时换目标 */
function zmSeeHuman(s){if(s.zm||D.zmPhase!=='fight')return null;const eye=s.eye();let best=null,bs=1e9;
 for(const z of zmAllZ()){const d=hDist(z.pos,s.pos);if(d>16||Math.abs(z.pos.y-s.pos.y)>4)continue;const boom=z!==PU&&z.ztype==='bomber';if(boom&&d<4.2)continue;
  let v=d-(z.ztype==='leaper'?3:0)-(z.ztype==='spitter'?3:0)-(boom&&d<10?2:0)+(z===s.tgt?-1.5:0)+(z.fk?20:0);if(v<bs&&!segBlocked(eye,zmEye(z))){bs=v;best=z;}}
 return best;}
function zmSafeSpot(s,Z,H,skip){const C=MAPS[curMap].camp;let bp=null,bk=null,bv=-1e9;for(const key in C){if(key===skip)continue;for(const p of C[key]){let dz=45,al=0;for(const z of Z)dz=Math.min(dz,Math.hypot(z.pos.x-p[0],z.pos.z-p[1]));for(const o of H)if(Math.hypot(o.pos.x-p[0],o.pos.z-p[1])<9)al++;
   const v=dz+al*4-Math.hypot(s.pos.x-p[0],s.pos.z-p[1])*.3+rand(0,4);if(v>bv){bv=v;bp=p;bk=key;}}}return bp&&{p:bp,k:bk};}
function zmGo(s,x,z){const v=new V3(x,0,z),[i,j]=cellOf(v);if(blocked[i*GN+j])return false;s.campP=v;s.campF=bfs(v);return true;}
function zmHumanAI(s,dt,want){const Z=zmAllZ(),H=zmHumanList().filter(o=>o!==s);let near=1e9,nz=null;
 for(const z of Z){if(Math.abs(z.pos.y-s.pos.y)>3)continue;const d=hDist(z.pos,s.pos)-(z.ztype==='tank'||z.ztype==='bomber'||z.mother?1.5:0);if(d<near){near=d;nz=z;}}
 // 整队定时转点
 if(Game.t>ZROT.t||ZROT.t-Game.t>40){ZROT.t=Game.t+rand(16,26);ZROT.n++;const r=zmSafeSpot(s,Z,H,D.zmZone);if(r)D.zmZone=r.k;}
 if(s.rotN!==ZROT.n&&near>9){s.rotN=ZROT.n;const L=MAPS[curMap].camp[D.zmZone];if(L){const p=L[(Math.random()*L.length)|0];zmGo(s,p[0]+rand(-.4,.4),p[1]+rand(-.4,.4));}}
 s.campT=(s.campT||0)-dt;if(s.campT<=0&&s.campP){s.campT=rand(.6,1);
  // 按走路距离算：僵尸快摸到守点就提前走，不等贴脸
  let bad=0,good=1;for(const z of Z)if(zmPD(s.campF,z)<=20)bad+=z.mother?2:1;for(const o of H)if(hDist(o.pos,s.campP)<8)good++;
  if(bad&&bad*2>=good){const r=zmSafeSpot(s,Z,H);if(r)zmGo(s,r.p[0]+rand(-.4,.4),r.p[1]+rand(-.4,.4));}
  // 听声辨位：朝最近的僵尸方向盯着
  if(nz&&near<30){s.watch=Math.atan2(nz.pos.x-s.pos.x,nz.pos.z-s.pos.z)+rand(-.25,.25);s.lookT=Game.t+1.2;}}
 // 到点了就在附近换位置、巡一圈
 if(s.campP&&hDist(s.pos,s.campP)<1.3){if(s.roamT==null)s.roamT=rand(1.2,3);s.roamT-=dt;if(s.roamT<=0){s.roamT=null;for(let k=0;k<8;k++){const a=Math.random()*6.283,r=rand(2.5,6),x=s.campP.x+Math.cos(a)*r,z=s.campP.z+Math.sin(a)*r;
      if(Math.abs(x)<MAPR-1.5&&Math.abs(z)<MAPR-1.5&&!segBlocked(new V3(s.pos.x,s.pos.y+.6,s.pos.z),new V3(x,s.pos.y+.6,z))&&zmGo(s,x,z))break;}}}
 if(near>13&&s.reloadT<=0&&s.ammo<botW(s).mag*.6)s.reloadT=botW(s).reload;
 const seen=s.tgt&&s.tgt===nz;
 if(near>=(seen?11:8)){s.flee=null;return -1;}
 // 撤退：优先顺着路去安全点；那条路要撞上僵尸才就地找方向
 s.runT=(s.runT||0)-dt;if(s.runT<=0&&(!s.campP||hDist(s.pos,s.campP)<3||zmPD(s.campF,nz)<12)){s.runT=1.5;const r=zmSafeSpot(s,Z,H);if(r)zmGo(s,r.p[0]+rand(-.4,.4),r.p[1]+rand(-.4,.4));}
 const dx=(nz.pos.x-s.pos.x)/(Math.hypot(nz.pos.x-s.pos.x,nz.pos.z-s.pos.z)||1),dz=(nz.pos.z-s.pos.z)/(Math.hypot(nz.pos.x-s.pos.x,nz.pos.z-s.pos.z)||1),w=new V3();
 if(near>3&&s.campF&&flowDirF(s.campF,s.pos,w)&&w.x*dx+w.z*dz<.35){want.set(w.x,0,w.z);return near<5?4.6:4.1;}
 s.fleeT=(s.fleeT||0)-dt;if(!s.flee||s.fleeT<=0){s.fleeT=.3;let bv=-1e9;const from=new V3(s.pos.x,s.pos.y+.6,s.pos.z);
  for(let i=0;i<12;i++){const a=i*Math.PI/6,x=Math.sin(a),z=Math.cos(a),to=new V3(s.pos.x+x*3.2,s.pos.y+.6,s.pos.z+z*3.2);if(Math.abs(to.x)>MAPR-1.5||Math.abs(to.z)>MAPR-1.5||segBlocked(from,to))continue;
   let v=0;for(const q of Z){if(Math.abs(q.pos.y-s.pos.y)>2)continue;const d=Math.hypot(q.pos.x-to.x,q.pos.z-to.z);if(d<12)v-=(12-d)*(12-d);}
   let al=1e9;for(const o of H)al=Math.min(al,Math.hypot(o.pos.x-to.x,o.pos.z-to.z));if(al<1e9)v-=al*2.5;if(s.flee)v+=(x*s.flee.x+z*s.flee.z)*8;
   if(v>bv){bv=v;s.flee={x,z};}}}
 if(!s.flee)return -1;want.set(s.flee.x,0,s.flee.z);return near<3.5?4.6:4.1;}
/* 不许倒着跑：要往敌人反方向走，就转身跑一段、停下回身打一阵 */
function zmNoMoonwalk(s,dt,want,speed){s.running=false;const t=s.tgt;if(!t||speed<=0||want.lengthSq()<.01)return speed;
 const dx=t.pos.x-s.pos.x,dz=t.pos.z-s.pos.z,d=Math.hypot(dx,dz)||1;if((want.x*dx+want.z*dz)/d/want.length()>-.15){s.kiteT=0;return speed;}
 s.kiteT=((s.kiteT||0)+dt)%1.7;if(s.kiteT>1.05&&d>3.2)return 0;
 s.running=true;s.burst=0;return Math.max(speed,4.4);}
function zmMapId(){return zmMap;}
function nurseRoll(opt){const n=curMap==='hosp'&&(opt.me?!!P.nurse:NURSE_NEXT!==undefined?NURSE_NEXT:Math.random()<.35);NURSE_NEXT=undefined;return n;}
function nurseMatch(id){NURSE_BY={};P.nurse=id==='hosp'&&Math.random()<.4;try{skinApply();}catch(e){}
 if(P.nurse)setTimeout(()=>{try{if(Game.state==='play'&&P.nurse)feed('你抽到了限定护士装',false);}catch(e){}},1800);}
function nurseDress(out){if(!out.nurse)return;
 const mat=c=>new THREE.MeshLambertMaterial({color:lin(c),emissive:lin(c).multiplyScalar(.12)}),W=mat(0xf4f6f6),G=mat(0x1f9d66);
 const mk=(p,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(boxGeo,m);o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o;};
 if(out.vrm){const v=out.vrm,hb=v.B.head,wy=VRMC.bones.find(q=>q.n==='head').w[1],top=VRMC.h-wy,c=new THREE.Group();c.position.set(0,top+.008,-.028);c.rotation.x=-.1;c.scale.setScalar(1.18);hb.add(c);out.nurseCap=c;
  mk(c,.13,.05,.1,W,0,0,0);mk(c,.14,.012,.108,G,0,-.022,0);mk(c,.012,.032,.004,G,0,.006,-.052);mk(c,.032,.012,.004,G,0,.006,-.052);return;}
 if(!out.head||!out.torso)return;const q=out.u*out.S,h=out.head,t=out.torso,D=h.children[0]?h.children[0].scale.z/q:5;
 const B=(p,w,hh,d,m,x,y,z)=>{const o=mk(p,w*q,hh*q,d*q,m,x*q,y*q,z*q);out.parts.push(o);return o;};
 if(!(out.me&&DECO.hat)){B(h,6.2,1.5,D*.7,W,0,3.9,0);B(h,6.6,.4,D*.75,G,0,3.25,0);B(h,.45,1.1,.2,G,0,4,D*.35+.1);B(h,1.4,.4,.2,G,0,4,D*.35+.1);}
 const z=D/2+.14;B(t,8.5,3.1,.25,W,0,1.5,z);B(t,8.5,3.1,.25,W,0,1.5,-z);for(const s of[-1,1])B(t,.25,3.1,D+.3,W,s*4.16,1.5,0);
 B(t,8.7,1,D+.5,W,0,-.35,0);B(t,8.75,.25,D+.55,G,0,.12,0);B(t,.6,1.7,.2,G,2.2,1.9,z+.16);B(t,1.7,.6,.2,G,2.2,1.9,z+.16);}
function buildBot(kind,opt){opt=opt||{};const NUR=nurseRoll(opt);
 // 按 gif.md 的 sprite：整体 8 格高 × 8 格宽，两侧各 2 格手臂，四条腿（两两一组迈步）
 const K=KIND[kind],g=new THREE.Group(),parts=[],big=kind==='rammer',S=big?1.18:1,u=.15,D=5; // u = 一格（米），D = 厚度格数
 const body=new THREE.MeshStandardMaterial({color:lin(opt.body!==undefined?opt.body:K.body),metalness:.05,roughness:.78,flatShading:true,emissive:new THREE.Color(0)});
 const trim=new THREE.MeshStandardMaterial({color:lin(opt.trim!==undefined?opt.trim:K.trim),metalness:.25,roughness:.6,flatShading:true,emissive:new THREE.Color(0)});
 const eyeM=big?new THREE.MeshBasicMaterial({color:lin(0xff2a1e)}):new THREE.MeshStandardMaterial({color:lin(0x141414),roughness:.35});
 // B 用"格"为单位
 const B=(p,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(boxGeo,m);o.scale.set(w*u*S,h*u*S,d*u*S);o.position.set(x*u*S,y*u*S,z*u*S);o.castShadow=true;p.add(o);parts.push(o);return o;};
 // 腿：第 1/3/4/6 列，2 格高；legL = 1、4 列，legR = 3、6 列
 const legL=new THREE.Group(),legR=new THREE.Group();legL.position.y=legR.position.y=2*u*S;g.add(legL,legR);
 for(const c of [1,4])B(legL,1,2,1,body,c+.5-4,-1,0);
 for(const c of [3,6])B(legR,1,2,1,body,c+.5-4,-1,0);
 // 身体下半 3 格
 const torso=new THREE.Group();torso.position.y=2*u*S;g.add(torso);
 B(torso,8,3,D,body,0,1.5,0);
 // 手臂：两侧各 2 格宽、1 格高
 const armL=new THREE.Group(),armR=new THREE.Group();armL.position.set(-4*u*S,2.5*u*S,0);armR.position.set(4*u*S,2.5*u*S,0);torso.add(armL,armR);
 B(armL,2,1,2,body,-1,0,0);B(armR,2,1,2,body,1,0,0);
 const muzzle=new THREE.Object3D();
 if(kind==='grunt'||kind==='flyer'){ // 右臂端着枪
  const gun=new THREE.Group();gun.position.set(1.4*u*S,.6*u*S,.1);armR.add(gun);
  const G=(w,h,d,x,y,z)=>{const o=new THREE.Mesh(boxGeo,darkSteel);o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=true;gun.add(o);parts.push(o);};
  G(.09,.12,.5,0,0,.15);G(.045,.045,.24,0,.02,.5);G(.06,.14,.08,0,-.11,.05);
  if(kind==='flyer')G(.1,.07,.1,0,.1,.1);
  let mz=.63;const wk=opt.wk||({sniper:'sn',engineer:'sg',medic:'smg'})[opt.cls];
  if(wk==='lmg'){G(.07,.07,.3,0,.02,.6);G(.09,.22,.14,0,-.17,.15);G(.015,.12,.015,-.04,-.08,.62);G(.015,.12,.015,.04,-.08,.62);mz=.92;}
  else if(wk==='dmr'||wk==='sn'){G(.035,.035,.36,0,.02,.74);G(.05,.05,.22,0,.12,.15);mz=.98;}
  else if(wk==='sg'){G(.085,.06,.28,0,-.04,.5);mz=.72;}
  else if(wk==='smg'){G(.05,.2,.05,0,-.15,.1);mz=.5;}
  muzzle.position.set(0,.02,mz);gun.add(muzzle);}
 // 身体上半 3 格（头），和下半拼成一个整块
 const head=new THREE.Group();head.position.y=3*u*S;torso.add(head);
 B(head,8,3,D,body,0,1.5,0);
 // 眼睛：第 2、5 列，1 格宽 1.5 格高
 const ez=D/2+.15;
 const eyes=[B(head,1,1.5,.3,eyeM,-1.5,1.25,ez),B(head,1,1.5,.3,eyeM,1.5,1.25,ez)];
 eyes.forEach(o=>o.userData.h=o.scale.y);
 // 配件都放在头顶上方（gif.md：头上留给配件的空间）
 if(kind==='grunt'&&!opt.nohat){ // 小钢盔 + 天线灯
  B(head,8.4,.9,D+.4,trim,0,3.45,0);B(head,.3,1.6,.3,darkSteel,2.6,4.7,-1);
  const tip=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,.08),new THREE.MeshBasicMaterial({color:lin(K.glow)}));tip.position.set(2.6*u*S,5.6*u*S,-1*u*S);head.add(tip);parts.push(tip);}
 if(kind==='flyer'){ // 头顶飞行护目镜
  B(head,8.3,.8,D+.3,trim,0,3.3,0);
  for(const sx of [-1,1]){const l=new THREE.Mesh(boxGeo,new THREE.MeshBasicMaterial({color:lin(K.glow)}));l.scale.set(1.5*u,.6*u,.1*u);l.position.set(sx*1.5*u,3.3*u,(D/2+.2)*u);head.add(l);parts.push(l);}}
 if(opt.cls&&opt.cls!=='assault'){const cm=c=>new THREE.MeshStandardMaterial({color:lin(c),roughness:.7,flatShading:true});
  if(opt.cls==='medic'){B(head,8.6,.8,D+.5,cm(0xf4f4f4),0,3.55,0);B(head,1.6,.5,.2,cm(0x2fbf5f),0,3.55,D/2+.35);B(torso,5,3,.25,cm(0xf4f4f4),0,1.5,D/2+.1);B(torso,2.6,.7,.3,cm(0x2fbf5f),0,1.6,D/2+.25);B(torso,.7,2.4,.3,cm(0x2fbf5f),0,1.6,D/2+.25);}
  else if(opt.cls==='engineer'){B(head,8.8,1.1,D+.6,cm(0xf08a1c),0,3.6,0);B(head,8.8,.3,D+2,cm(0xf08a1c),0,3.2,.8);B(torso,5,3,1.8,cm(0x6b5a3a),0,1.5,-D/2-.7);}
  else if(opt.cls==='sniper'){B(head,8.8,1.5,D+.6,cm(0x3d4a34),0,3.6,0);B(head,8.8,2.4,.8,cm(0x3d4a34),0,2.3,-D/2-.3);B(torso,.5,.5,5,cm(0x20262c),2.6,2.4,-1);}}
 let label=null;
 if(big){ // 生气的斜眉毛 + 两个小角
  const b1=B(head,1.8,.4,.3,trim,-1.5,2.45,ez),b2=B(head,1.8,.4,.3,trim,1.5,2.45,ez);b1.rotation.z=-.4;b2.rotation.z=.4;
  for(const sx of [-1,1])B(head,1,1,1,trim,sx*3,3.5,0);
  label=new THREE.Sprite(new THREE.SpriteMaterial({map:labelTex,transparent:true,depthWrite:false}));label.scale.set(1.2,.3,1);label.position.y=1.85;g.add(label);}
 const flames=[];
 if(kind==='flyer'){for(const lg of [legL,legR]){const pod=new THREE.Mesh(new THREE.CylinderGeometry(.12,.09,.18,12),darkSteel);pod.position.set(0,-2*u-.09,0);pod.castShadow=true;lg.add(pod);parts.push(pod);
   const fl=new THREE.Mesh(new THREE.ConeGeometry(.1,.6,12,1,true),flameMat);fl.rotation.x=Math.PI;fl.position.set(0,-2*u-.48,0);lg.add(fl);
   const fc=new THREE.Mesh(new THREE.ConeGeometry(.05,.32,10,1,true),flameCore);fc.rotation.x=Math.PI;fc.position.set(0,-2*u-.34,0);lg.add(fc);flames.push(fl,fc);}}
 if(opt.outline){for(const o of parts.slice()){if(!o.isMesh||o.geometry!==boxGeo||o.userData.h)continue; // 红色描边：背面放大的外壳
   const q=new THREE.Mesh(boxGeo,OUTLINE_MAT);q.position.copy(o.position);q.rotation.copy(o.rotation);q.scale.set(o.scale.x+.06,o.scale.y+.06,o.scale.z+.06);o.parent.add(q);}}
 let tag=null;if(opt.tag){tag=new THREE.Sprite(new THREE.SpriteMaterial({map:tagTex(opt.tag),transparent:true,depthTest:false,depthWrite:false}));tag.scale.set(.85,.32,1);tag.position.y=1.75;tag.renderOrder=999;g.add(tag);}
 const out={g,torso,head,legL,legR,armL,armR,muzzle,flames,label,parts,mats:[body,trim],big,eyes,S,u,tag};out.nurse=NUR;out.me=!!opt.me;vrmApply(out,opt,kind);decoApply(out,opt,kind);nurseDress(out);return out;
}
// 生存模式换地图：玩家出生点、敌人刷新点都要落在能走、并且互相走得通的地方
function survPoints(){const ok=(x,z)=>{const [i,j]=cellOf({x,z});return !blocked[i*GN+j]&&groundAt(x,z,.5,9,0)<.05;};
 let st=null;for(const c of [[-17.5,-17.5],[-17.5,17.5],[17.5,-17.5],[17.5,17.5],[0,0]])if(ok(c[0],c[1])){st=c;break;}
 if(!st)for(let x=-MAPR+3;x<MAPR&&!st;x+=2)for(let z=-MAPR+3;z<MAPR&&!st;z+=2)if(ok(x,z))st=[x,z];
 st=st||[-17.5,-17.5];const f=bfs(new V3(st[0],0,st[1])),reach=(x,z)=>{const [i,j]=cellOf({x,z});return f[i*GN+j]<1e9;};
 const pick=SPAWN0.filter(p=>ok(p[0],p[1])&&reach(p[0],p[1])),pool=[];
 for(let x=-MAPR+2;x<=MAPR-2;x+=2)for(let z=-MAPR+2;z<=MAPR-2;z+=2)if((Math.abs(x)>MAPR-8||Math.abs(z)>MAPR-8)&&ok(x,z)&&reach(x,z))pool.push([x,z]);
 while(pick.length<8&&pool.length){let bi=0,bd=-1;pool.forEach((p,i)=>{let md=99;for(const q of pick)md=Math.min(md,Math.hypot(p[0]-q[0],p[1]-q[1]));if(md>bd){bd=md;bi=i;}});pick.push(pool.splice(bi,1)[0]);}
 if(!pick.length)pick.push(st);return {start:st,spawns:pick.map(([x,z])=>new V3(x,0,z))};}
function spawnBot(kind){
 const cand=SPAWNS.filter(s=>s.distanceTo(P.pos)>15);const sp=(cand.length?cand:SPAWNS)[(Math.random()*(cand.length||SPAWNS.length))|0].clone();
 sp.x+=rand(-.6,.6);sp.z+=rand(-.6,.6);
 const mix=kind==='grunt'&&!NET.coop&&vrmOn()&&(mixN++%2===0)&&enemies.filter(q=>q.alive&&q.m.vrm).length<6;
 const e=new Bot(kind,sp,1+(Game.wave-1)*.06,mix?{vrm:1,outline:false}:undefined);enemies.push(e);
}
function waveList(n){const l=[];const gr=2+n,fl=n>=2?Math.min(1+((n-2)>>1),6):0,ra=n>=2?Math.min(1+((n-2)/2|0),5):0;
 for(let i=0;i<gr;i++)l.push('grunt');for(let i=0;i<fl;i++)l.push('flyer');for(let i=0;i<ra;i++)l.push('rammer');
 for(let i=l.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[l[i],l[j]]=[l[j],l[i]];}return l;}
function nextWave(){Game.wave++;if(NET.coop){netSend({t:'wv',w:Game.wave});if(P.dead)coopRevive();}if(Game.wave%5===0&&!NET.coop){startBonus();return;}Game.queue=waveList(Game.wave);Game.spawnT=1.5;banner('敌袭','第 '+Game.wave+' 波');SND.klaxon();
 if(Game.wave>1){WS[0].res=Math.min(WS[0].res+60,240);WS[1].res=Math.min(WS[1].res+24,96);}}
function banner(b,a){$('banB').textContent=b;$('banA').textContent=a;$('banner').style.opacity=1;banT=2.4;}
function feed(txt,hs){const d=document.createElement('div');d.textContent=txt;if(hs)d.className='hs';$('feed').prepend(d);setTimeout(()=>d.remove(),3000);while($('feed').children.length>5)$('feed').lastChild.remove();}
function resetGame(){
 pushEnd();advEnd();
 enemies.forEach(e=>{scene.remove(e.m.g);e.jet&&e.jet.stop();});enemies.length=0;
 clearDemo();setWorld((Game.mode==='demo'&&D.rule==='zm')?zmMapId():(Game.mode==='demo'&&D.rule==='bk')?(D.bkMap||'ridge'):(Game.mode==='demo'&&D.rule==='bf')?'storm':(Game.mode==='surv'&&ADV_SEL&&!NET.coop&&!STORY)?'harbor':D.map,Game.mode==='demo');document.body.classList.toggle('demo',Game.mode==='demo');
 pickups.forEach(p=>scene.remove(p.m));pickups.length=0;debris.forEach(d=>scene.remove(d.m));debris.length=0;RAGS.forEach(r=>r.pts.forEach(q=>scene.remove(q.m)));RAGS.length=0;
 for(const k in PB)PB[k]=0;
 clearThrows();P.nades={frag:2,molo:1};P.hasBat=false;Game.bonus=false;
 if(typeof stBox!=='undefined')stBox.style.display='none';if(STORY)storyReset();
 Object.assign(P,{hp:100,armor:0,dead:false,reloading:false,cur:0,next:-1,swapT:0,ads:false,adsK:0,bloom:0,recoilP:0,recoilY:0,yaw:-Math.PI*.75,pitch:0});
 P.pos.set(SURV_START[0],0,SURV_START[1]);P.vel.set(0,0,0);P.kb.set(0,0,0);IN.fire=false;IN.ads=false;IN.crouch=false;IN.jump=false;IN.joy.set(0,0);
 clsApply();WEAP.forEach((w,i)=>{WS[i].ammo=w.mag||0;WS[i].res=w.res||0;});clsPost();
 Game.wave=0;Game.score=0;Game.kills=0;Game.queue=[];Game.breakT=2.5;
 showWeapon(0);updateHUD(true);
 if(Game.mode==='demo')startMatch();
 else if(PUSH_SEL){pushStart();showWeapon(0);updateHUD(true);}
 else if(ADV_SEL&&!NET.coop&&!STORY&&!Game.dev){advStart();updateHUD(true);}
}
function hitscan(o,d,range){let best={t:range,type:'none'};
 for(const b of boxes){const r=rayAABB(o.x,o.y,o.z,d.x,d.y,d.z,b);if(r&&r.t<best.t)best={t:r.t,type:'world',ax:r.ax,sg:r.sg};}
 for(const b of railBoxes()){const r=rayAABB(o.x,o.y,o.z,d.x,d.y,d.z,b);if(r&&r.t<best.t)best={t:r.t,type:'world',ax:r.ax,sg:r.sg};}
 if(SNOWF){const t=hfRay(o,d,Math.min(best.t,130));if(t<best.t)best={t,type:'ground',ax:1,sg:1};}else if(d.y<0){const t=-o.y/d.y;if(t<best.t)best={t,type:'ground',ax:1,sg:1};}
 for(const v of VEH){if(!v.alive||v.friend||v===P.veh)continue;const r=rayAABB(o.x,o.y,o.z,d.x,d.y,d.z,{x0:v.x-1.8,x1:v.x+1.8,z0:v.z-2.6,z1:v.z+2.6,y0:v.y,y1:v.y+(v.type==='tank'?2.3:3)});if(r&&r.t<best.t)best={t:r.t,type:'veh',v};}
 for(const e of enemies){if(!e.alive)continue;for(const hb of e.hitboxes()){const r=rayAABB(o.x,o.y,o.z,d.x,d.y,d.z,hb);if(r&&r.t<best.t)best={t:r.t,type:'enemy',e,head:hb.head};}}
 best.p=o.clone().addScaledVector(d,best.t);
 if(best.ax!==undefined){best.n=new V3();best.n.setComponent(best.ax,best.sg);}
 return best;}
function damageEnemy(e,dmg,head,p,dir,src){
 if(PUSH){if(PUSH.exec&&PUSH.exec.e===e)return;dmg*=PUSH.dmg;}
 vrmHit(e,head?'head':'shot',dir,p);
 if(e.net){if(NET.bn)bnHit(e,dmg,head,p,dir);else if(NET.coop)coopHit(e,dmg,head,p,dir);else duelHit(e,dmg,head,p,dir);return;}
 if(e.kind==='bare'){if(src==='bat'){homeRun(e,dir||new V3(0,0,-1));return;}
  e.flash=.05;spark(p,3,dir?dir.clone().negate():null,lin(0xffffff));SND.clink(p);
  if(Game.t-(Game.hintT||-9)>2.5){Game.hintT=Game.t;feed(P.hasBat?'只有棒球棍打得动！按 4 换棒球棍':'子弹打不动！去捡棒球棍',true);}return;}
 if(e.team&&e.protT>Game.t)return;
 if(e.team&&Game.mode==='demo'&&D.rule==='zm'){if(P.zm){if(!e.zm){if(e.hero){if(Game.t<(e.protT||0))return;e.hp-=P.mother?90:60;e.flash=.12;hitmark(false);if(e.hp>0)return;}zmInfectBot(e,PU,false);zmPoint();Game.score+=150;Game.kills++;hitmark(true);}return;}
  if(e.zm&&e.kb){_kb.set(e.pos.x-P.pos.x,0,e.pos.z-P.pos.z);if(_kb.lengthSq()>1e-4){e.kb.addScaledVector(_kb.normalize(),Math.min(3.5,dmg*.08)*ZT_of(e).kb*ZUP.kb);if(e.kb.length()>7)e.kb.setLength(7);}}}
 if(e.team){e.alertT=Game.t+2.5;if(!e.tgt)e.tgt=PU;}
 if(Game.mode==='demo'&&D.rule==='zm'&&!P.zm)dmg*=ZUP.dmg;if(buffOn('power'))dmg*=2;if(P.hero)dmg*=3;e.hp-=dmg;e.flash=.08;SND.metal(p,head);spark(p,head?10:6,dir?dir.clone().negate():null,lin(head?0xfff2c0:0xffc070));if(GORE)bloodHit(p,dir,head?16:10);
 const kill=e.hp<=0;hitmark(kill);SND.tick(head);
 if(kill&&!(e.team&&zmFake(e,dir)))killBot(e,head,dir);}
function hitmark(kill){const h=$('hm');h.className=kill?'hud kill':'hud';h.style.opacity=1;hmT=kill?.35:.15;}
function killBot(e,head,dir){
 e.alive=false;Game.kills++;if(Game.mode==='demo'&&D.virus.state==='bot'&&D.virus.carrier===e)dropVirus(e.pos.clone());if(Game.mode==='demo'&&D.rule==='tdm'&&e.team)tdmKill(e);if(Game.mode==='demo'&&D.rule==='bf'&&e.team)bfKill(e);if(Game.mode==='demo'&&D.rule==='bk'&&e.team)bkKill(e,true,head);if(Game.mode==='demo'&&D.rule==='zm'&&e.zm){zmKillCount();zmDown(e);}const pts=e.K.score+(head?50:0);Game.score+=pts;feed((head?'爆头 · ':'')+(e.team?'你 ➜ '+e.name:e.K.name)+'  +'+pts,head);
 const c=e.eye();SND.boom(c);flashLight(c,6,.35);bloodDeath(c,dir);
 for(let k=0;k<5;k++)puff(c.clone().add(new V3(rand(-.4,.4),rand(-.6,.3),rand(-.4,.4))),rand(1.6,2.6),rand(.9,1.6),new V3(rand(-.5,.5),rand(.4,1.2),rand(-.5,.5)),lin(0x4a4642));
 spark(c,24,null,lin(0xffb050));
 e.m.g.updateMatrixWorld(true);
 if(false&&GQ>=3&&e.cls!=='flyer'&&ragdoll(e,dir,c)){e.m.flames.forEach(f=>f.visible=false);scene.remove(e.m.g);e.jet&&e.jet.stop();return;}
 vrmDie(e.m,typeof dir!=='undefined'?dir:null);for(const part of e.m.parts){if(part.isSprite)continue;scene.attach(part);const v=part.getWorldPosition(new V3()).sub(c).normalize().multiplyScalar(rand(3,8));v.y+=rand(2,5);if(dir)v.addScaledVector(dir,3);
  debris.push({m:part,v,spin:new V3(rand(-9,9),rand(-9,9),rand(-9,9)),life:rand(3,4.5)});}
 e.m.flames.forEach(f=>f.visible=false);scene.remove(e.m.g);e.jet&&e.jet.stop();
 if(Game.mode!=='demo'&&(e.kind==='rammer'||Math.random()<.5))dropItem(e.kind==='rammer'&&Math.random()<.5?(Math.random()<.5?'med':'armor'):rollItem(),new V3(e.pos.x,0,e.pos.z));
}
function itemIcon(kind){const [c,x]=mkC(128,128),col='#'+ITEM[kind].col.toString(16).padStart(6,'0');
 x.fillStyle='rgba(12,14,18,.78)';x.beginPath();x.arc(64,64,58,0,7);x.fill();x.lineWidth=7;x.strokeStyle=col;x.stroke();
 x.fillStyle=col;x.strokeStyle=col;x.lineJoin='round';
 const ic=ITEM[kind].icon;
 if(ic==='med'){x.fillRect(52,28,24,72);x.fillRect(28,52,72,24);}
 else if(ic==='armor'){x.beginPath();x.moveTo(64,26);x.lineTo(98,38);x.lineTo(94,72);x.quadraticCurveTo(88,94,64,104);x.quadraticCurveTo(40,94,34,72);x.lineTo(30,38);x.closePath();x.fill();}
 else if(ic==='shield'){x.lineWidth=9;x.beginPath();x.arc(64,66,32,0,7);x.stroke();x.beginPath();x.arc(64,66,14,0,7);x.fill();}
 else if(ic==='x2'){x.font='bold 58px Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('×2',64,68);}
 else if(ic==='frag'){x.beginPath();x.ellipse(60,72,26,30,0,0,7);x.fill();x.fillRect(52,30,18,14);x.fillRect(66,34,22,7);x.lineWidth=5;x.beginPath();x.arc(44,36,9,0,7);x.stroke();}
 else if(ic==='fire'){x.beginPath();x.moveTo(64,18);x.bezierCurveTo(98,52,100,76,88,92);x.quadraticCurveTo(64,116,40,92);x.bezierCurveTo(28,76,34,60,48,46);x.quadraticCurveTo(50,62,58,66);x.quadraticCurveTo(54,40,64,18);x.fill();}
 else if(ic==='bat'){x.save();x.translate(64,64);x.rotate(-Math.PI/4);x.beginPath();x.moveTo(-46,-4);x.lineTo(-2,-6);x.lineTo(40,-12);x.quadraticCurveTo(52,0,40,12);x.lineTo(-2,6);x.lineTo(-46,4);x.closePath();x.fill();x.fillRect(-52,-8,7,16);x.restore();}
 else if(ic==='bolt'){x.beginPath();x.moveTo(72,20);x.lineTo(36,70);x.lineTo(60,70);x.lineTo(52,108);x.lineTo(92,54);x.lineTo(67,54);x.closePath();x.fill();}
 else {for(const bx of [40,58,76]){x.fillRect(bx,52,13,46);x.beginPath();x.moveTo(bx,52);x.quadraticCurveTo(bx+6.5,26,bx+13,52);x.fill();}}
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
function freeSpot(p){ // 找附近一块平地（不能落在货柜顶上）
 for(let r=0;r<=4;r+=.5)for(let k=0;k<(r?10:1);k++){const a=k/10*Math.PI*2,x=clamp(p.x+Math.cos(a)*r,-MAPR+1.5,MAPR-1.5),z=clamp(p.z+Math.sin(a)*r,-MAPR+1.5,MAPR-1.5);
  if(groundAt(x,z,.3,9,0)<.05)return new V3(x,0,z);}
 return new V3(P.pos.x,0,P.pos.z);}
function dropItem(kind,p){p=freeSpot(p);p.y=0;
 const I=ITEM[kind],g=new THREE.Group();
 const box=new THREE.Mesh(boxGeo,new THREE.MeshStandardMaterial({color:lin(0x2b2f35),roughness:.6,metalness:.3}));box.scale.set(.42,.22,.3);box.castShadow=true;g.add(box);
 const band=new THREE.Mesh(boxGeo,new THREE.MeshStandardMaterial({color:lin(I.col),emissive:lin(I.col),emissiveIntensity:.9}));band.scale.set(.43,.06,.31);g.add(band);
 const ic=new THREE.Sprite(new THREE.SpriteMaterial({map:ITEM_TEX[kind],transparent:true,depthWrite:false}));ic.scale.set(.48,.48,1);ic.position.y=.5;g.add(ic);
 const beam=new THREE.Mesh(beamGeo,new THREE.MeshBasicMaterial({color:lin(I.col),transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false}));beam.position.y=1.5;g.add(beam);
 g.position.copy(p);scene.add(g);pickups.push({m:g,p,t:0,kind,ic,beam});}
function rollItem(){let tot=0;for(const k in ITEM)tot+=ITEM[k].w;let r=Math.random()*tot;for(const k in ITEM){if(!ITEM[k].w)continue;r-=ITEM[k].w;if(r<=0)return k;}return 'ammo';}
function dropAmmo(p){dropItem('ammo',p);}
 // 兼容旧调用
function supplyDrop(){ // 清场后在玩家附近空投：医疗包 + 护甲 + 一个随机
 const kinds=['med','armor',['power','ammo','frag','molo'][(Math.random()*4)|0]];
 kinds.forEach((k,i)=>{const a=P.yaw+Math.PI+(i-1)*.7;const p=new V3(P.pos.x+Math.sin(a)*2.6,0,P.pos.z+Math.cos(a)*2.6);dropItem(k,p);});
 feed('补给空投已到达');}
function takeItem(pk){const k=pk.kind;
 if(k==='ammo'){WS[0].res=Math.min(WS[0].res+60,300);WS[1].res=Math.min(WS[1].res+24,120);feed('弹药 +');}
 else if(k==='med'){P.hp=Math.min(100,P.hp+50);feed('医疗包 · 生命 +50');}
 else if(k==='armor'){P.armor=Math.min(100,(P.armor||0)+50);feed('护甲 +50');}
 else if(k==='frag'){P.nades.frag=Math.min(5,P.nades.frag+2);feed('手雷 +2');}
 else if(k==='molo'){P.nades.molo=Math.min(4,P.nades.molo+2);feed('燃烧弹 +2');}
 else if(k==='bat'){P.hasBat=true;switchTo(3);feed('拿到棒球棍！打飞它们',true);}
 else {PB[k]=Game.t+BUFF[k].t;feed(BUFF[k].label+' '+BUFF[k].t+' 秒',true);}
 SND.pickup();}
function fqEmit(F,dt){if(!F.pk){F.pk=[];for(let i=0;i<11;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*2.2;F.pk.push({x:F.p.x+Math.cos(a)*r,z:F.p.z+Math.sin(a)*r,ph:Math.random()*6.28,sp:rand(2,5),h:rand(.5,1.05)});}}
 const tn=performance.now()/1000;F.em=(F.em||0)+dt*620*(GQ>=3?1.6:1)*clamp(F.t,0,1)*(.4+.6*clamp((7-F.t)*2,0,1));
 while(F.em>=1){F.em--;const P_=F.pk[(Math.random()*F.pk.length)|0],f=.5+.5*Math.sin(tn*P_.sp+P_.ph);if(Math.random()>.35+.65*f)continue;
  const i=FQ.i++%FQ.n,a=Math.random()*6.283,r=Math.sqrt(Math.random())*.42,o=i*3;
  FQ.pos[o]=P_.x+Math.cos(a)*r;FQ.pos[o+1]=F.p.y+.05;FQ.pos[o+2]=P_.z+Math.sin(a)*r;FQ.vx[i]=rand(-.2,.2);FQ.vy[i]=rand(.3,.9);FQ.vz[i]=rand(-.2,.2);
  FQ.age[i]=0;FQ.max[i]=rand(.5,.95)*P_.h*(.7+.6*f);FQ.bs[i]=rand(.26,.5);FQ.ax[i]=P_.x;FQ.az[i]=P_.z;FQ.ph[i]=Math.random()*6.283;}}
function fqTick(dt){const t=performance.now()/1000;let any=false;
 for(let i=0;i<FQ.n;i++){const o=i*3,c=i*4;if(FQ.age[i]>=FQ.max[i]){if(FQ.pos[o+1]>-900){FQ.pos[o+1]=-999;FQ.col[c+3]=0;}continue;}any=true;
  FQ.age[i]+=dt;const k=FQ.age[i]/FQ.max[i];if(k>=1){FQ.pos[o+1]=-999;FQ.col[c+3]=0;continue;}
  const T=Math.pow(1-k,.9),x=FQ.pos[o],y=FQ.pos[o+1],z=FQ.pos[o+2],h=Math.max(0,y-(FQ.ay||0));
  const ph=FQ.ph[i];let vx=FQ.vx[i],vy=FQ.vy[i],vz=FQ.vz[i];
  vy+=(3+5*T)*dt;const dr=Math.exp(-.9*dt);vx*=dr;vy*=dr;vz*=dr;
  vx+=(Math.sin(y*2.1+t*2.7+ph)+Math.sin(z*1.9-t*2.3))*2.4*dt*(.25+T);vz+=(Math.cos(y*1.7-t*2.1+ph)+Math.sin(x*2.2+t*2.9))*2.4*dt*(.25+T);
  const pull=dt*(1.5+k*3);vx+=(FQ.ax[i]-x)*pull;vz+=(FQ.az[i]-z)*pull;
  FQ.vx[i]=vx;FQ.vy[i]=vy;FQ.vz[i]=vz;FQ.pos[o]=x+vx*dt;FQ.pos[o+1]=y+vy*dt;FQ.pos[o+2]=z+vz*dt;
  FQ.siz[i]=FQ.bs[i]*(.35+1.0*T)*(1+k*.5);
  let r,g,b;if(T>.7){const u=(T-.7)/.3;r=1;g=.72+.25*u;b=.25+.5*u;}else if(T>.35){const u=(T-.35)/.35;r=1;g=.3+.42*u;b=.05+.2*u;}else{const u=T/.35;r=.35+.65*u;g=.08+.22*u;b=.02+.03*u;}
  FQ.col[c]=r;FQ.col[c+1]=g;FQ.col[c+2]=b;FQ.col[c+3]=Math.min(.8,.08+T*.8)*Math.min(1,k*8+.2);}
 FQM.visible=any;if(any){const g=FQM.geometry.attributes;g.position.needsUpdate=g.aC.needsUpdate=g.aS.needsUpdate=true;
  FQM.material.uniforms.sc.value=renderer.getDrawingBufferSize(new THREE.Vector2()).y/(2*Math.tan(camera.fov*Math.PI/360));}}
function makeNade(kind){const g=new THREE.Group();
 if(kind==='frag'){const b=new THREE.Mesh(new THREE.SphereGeometry(.065,12,10),nadeMat);b.scale.y=1.15;b.castShadow=true;g.add(b);const t=new THREE.Mesh(boxGeo,darkSteel);t.scale.set(.04,.04,.03);t.position.y=.08;g.add(t);const lv=new THREE.Mesh(boxGeo,darkSteel);lv.scale.set(.015,.09,.025);lv.position.set(.04,.04,0);g.add(lv);}
 else{const b=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,.17,12),bottleMat);b.castShadow=true;g.add(b);const n=new THREE.Mesh(new THREE.CylinderGeometry(.018,.03,.08,10),bottleMat);n.position.y=.12;g.add(n);
  const rag=new THREE.Mesh(boxGeo,new THREE.MeshStandardMaterial({color:lin(0xd8c8a0),roughness:1}));rag.scale.set(.03,.05,.03);rag.position.y=.17;g.add(rag);
  const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));fl.scale.setScalar(.22);fl.position.y=.23;g.add(fl);g.userData.fl=fl;}
 return g;}
function throwNade(kind){if(Game.mode==='demo'&&D.rule==='duel')return;if(Game.state!=='play'||P.dead||P.zm||P.nades[kind]<=0||Game.t-P.throwT<.8)return;
 P.nades[kind]--;P.throwT=Game.t;SND.throwS();
 const o=camera.getWorldPosition(new V3()),f=new V3(0,0,-1).applyQuaternion(camera.quaternion),r=new V3(1,0,0).applyQuaternion(camera.quaternion);
 const p=o.clone().addScaledVector(f,.45).addScaledVector(r,.18);p.y-=.12;
 const v=f.clone().multiplyScalar(kind==='frag'?15:13.5);v.y+=3.2;v.x+=P.vel.x*.5;v.z+=P.vel.z*.5;
 const m=makeNade(kind);m.position.copy(p);scene.add(m);throws.push({kind,m,p,v,t:0,spin:new V3(rand(-12,12),rand(-6,6),rand(-12,12)),side:'f',own:null});}
function boxAt(p){for(const b of boxes)if(p.x>b.x0&&p.x<b.x1&&p.z>b.z0&&p.z<b.z1&&p.y>b.y0&&p.y<b.y1)return b;return null;}
function explodeFrag(p,side='f',own=null){if(PUSH)puBlast(p);shockwave(p);if(NET.bn&&NET.role==='host'&&D.rule==='bk'&&!NET.fxOnly)netSend({t:'ex',x:r2(p.x),y:r2(p.y),z:r2(p.z)});if(VEH.length){if(NET.bn&&NET.role==='guest'){if(!NET.fxOnly)netSend({t:'vb',x:r2(p.x),y:r2(p.y),z:r2(p.z)});}else vehBlast(p,side);}if(SNOWF){hfDig(p.x,p.z,2.6,1.1,-2.2);snowChunks(p,26);}if(GQ>=3)ultraBlast(p); // side: f=我方（你或队友）丢的，e=敌人丢的；own=丢雷的机器人
 SND.boom(p);flashLight(p,9,.45);spark(p,34,null,lin(0xffc060));
 for(let k=0;k<6;k++)puff(p.clone().add(new V3(rand(-.6,.6),rand(0,.6),rand(-.6,.6))),rand(2,3.2),rand(1.2,2),new V3(rand(-.8,.8),rand(.6,1.6),rand(-.8,.8)),lin(0x4a4642));
 const R=NET.fxOnly?0:5.5;
 for(const e of (side==='e'?allies:enemies)){if(!e.alive||e.fly||e.kind==='bare')continue;const c=new V3(e.pos.x,e.pos.y+.6,e.pos.z);const d=c.distanceTo(p);
  if(d<R){if(e.m)e.m.blast={p:p.clone(),t:performance.now()};const dm=30+150*(1-d/R);if(e.team&&(own||side==='e'))damageSoldier(e,dm*.6,own);else damageEnemy(e,dm,false,c,c.clone().sub(p).normalize());}}
 const pc=new V3(P.pos.x,P.pos.y+.8,P.pos.z),dp=pc.distanceTo(p);
 if(!NET.fxOnly&&dp<4.5&&!(side==='f'&&own)){hurtPlayer(Math.round(45*(1-dp/4.5)),p);P.kb.add(pc.clone().sub(p).setY(0).normalize().multiplyScalar(6*(1-dp/4.5)));}
 P.shake=Math.max(P.shake,1.3*clamp(1-dp/16,0,1));}
function ignite(p,side='f',own=null,fx=false){
 if(NET.bn&&D.rule==='bk'&&!fx&&!NET.fxOnly){netSend({t:'fi',x:r2(p.x),y:r2(p.y),z:r2(p.z)});if(NET.role==='guest')fx=true;}
 const gy=groundAt(p.x,p.z,.1,p.y+.3,.4);const c=new V3(p.x,gy,p.z);
 SND.glass(c);flashLight(c.clone().setY(gy+.6),5,.3);spark(c.clone().setY(gy+.2),14,null,lin(0xffa040));
 const fl=[];FQ.ay=gy;
 const scm=new THREE.Mesh(new THREE.PlaneGeometry(5.8,5.8),new THREE.MeshBasicMaterial({map:scorchTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));scm.rotation.x=-Math.PI/2;scm.rotation.z=Math.random()*6.28;scm.position.set(c.x,gy+.03,c.z);scm.scale.setScalar(.2);scene.add(scm);SCL.push({m:scm,age:0,burn:true,life:50});if(SCL.length>26){const o=SCL.shift();scene.remove(o.m);o.m.material.dispose();o.m.geometry.dispose();}
 const L=fireLights.find(l=>!l.busy);if(L){L.busy=true;L.l.position.set(c.x,gy+.8,c.z);}
 fires.push({p:c,t:7,fl,L,snd:SND.fire(c),acc:0,side,own,fx,sc:SCL[SCL.length-1]});}
function burnEnemy(e,d){if(buffOn('power'))d*=2;e.hp-=d;e.flash=Math.max(e.flash,.03);if(e.hp<=0)killBot(e,false,null);}
function updateThrows(dt){
 for(let i=throws.length-1;i>=0;i--){const T=throws[i];T.t+=dt;T.v.y-=16*dt;
  const np=T.p.clone().addScaledVector(T.v,dt);let hit=false;
  const b=boxAt(np);
  if(b){hit=true;const o=T.p;
   if(o.x<=b.x0||o.x>=b.x1)T.v.x*=-.4;else if(o.z<=b.z0||o.z>=b.z1)T.v.z*=-.4;else{T.v.y*=-.32;T.v.x*=.7;T.v.z*=.7;}
   if(T.kind==='frag'&&T.v.length()>1.5)SND.clink(o);}
  else T.p.copy(np);
  const hg0=SNOWF?hfAt(T.p.x,T.p.z):0;if(T.p.y<=hg0+.06){T.p.y=hg0+.06;if(T.v.y<0){hit=true;if(T.kind==='frag'&&T.v.y<-1.5)SND.clink(T.p);T.v.y*=-.32;T.v.x*=.7;T.v.z*=.7;}}
  if(Math.abs(T.p.x)>MAPR||Math.abs(T.p.z)>MAPR){T.v.x*=Math.abs(T.p.x)>MAPR?-.4:1;T.v.z*=Math.abs(T.p.z)>MAPR?-.4:1;T.p.x=clamp(T.p.x,-MAPR,MAPR);T.p.z=clamp(T.p.z,-MAPR,MAPR);hit=true;}
  if(T.kind==='molo'&&!hit)for(const e of (T.side==='e'?allies:enemies)){if(!e.alive||e.fly||e.kind==='bare')continue;if(Math.hypot(e.pos.x-T.p.x,e.pos.z-T.p.z)<.7&&T.p.y>e.pos.y&&T.p.y<e.pos.y+1.3){hit=true;break;}}
  T.m.position.copy(T.p);T.m.rotation.x+=T.spin.x*dt;T.m.rotation.y+=T.spin.y*dt;T.m.rotation.z+=T.spin.z*dt;
  if(T.m.userData.fl)T.m.userData.fl.scale.setScalar(rand(.16,.26));
  const done=T.kind==='frag'?T.t>=2:(hit&&T.t>.05)||T.t>5;
  if(done){scene.remove(T.m);throws.splice(i,1);if(T.kind==='frag')explodeFrag(T.p.clone().setY(T.p.y+.1),T.side,T.own);else ignite(T.p,T.side,T.own);}}
 fqTick(dt);
 for(let i=SCL.length-1;i>=0;i--){const o=SCL[i];if(o.age===undefined)continue;if(!fires.some(f=>f.sc===o)){o.age+=dt;if(o.age>o.life-15)o.m.material.opacity=clamp((o.life-o.age)/15,0,1);if(o.age>=o.life){scene.remove(o.m);o.m.material.dispose();o.m.geometry.dispose();SCL.splice(i,1);}}}
 for(let i=fires.length-1;i>=0;i--){const F_=fires[i];F_.t-=dt;const fade=clamp(F_.t,0,1);
  fqEmit(F_,dt);
  if(F_.sc){F_.sc.age+=dt;F_.sc.m.scale.setScalar(Math.min(1,.2+F_.sc.age*.5));}
  if(F_.L)F_.L.l.intensity=(2.4+Math.random()*1.4)*fade;
  if(Math.random()<dt*40)spark(F_.p.clone().add(new V3(rand(-2,2),.3,rand(-2,2))),1,new V3(0,1,0),lin(0xffa040));
  if(!F_.fx)for(const e of (F_.side==='e'?allies:enemies)){if(!e.alive||e.fly||e.kind==='bare')continue;if(Math.hypot(e.pos.x-F_.p.x,e.pos.z-F_.p.z)<2.7&&Math.abs(e.pos.y-F_.p.y)<1.2){if(e.m)e.m.burn=performance.now();if(e.net){e.fAcc=(e.fAcc||0)+38*dt;if(e.fAcc>=6){const a_=e.fAcc;e.fAcc=0;damageSoldier(e,a_,F_.own);}}else if(e.team&&(F_.own||F_.side==='e'))damageSoldier(e,23*dt,F_.own);else burnEnemy(e,38*dt);}}
  if(!(F_.side==='f'&&F_.own)&&Math.hypot(P.pos.x-F_.p.x,P.pos.z-F_.p.z)<2.6&&Math.abs(P.pos.y-F_.p.y)<1){F_.acc+=dt;if(F_.acc>.45){F_.acc=0;hurtPlayer(7,F_.p);}}
  if(F_.t<=0){F_.fl.forEach(s=>{scene.remove(s);s.material.dispose();});if(F_.L){F_.L.busy=false;F_.L.l.intensity=0;}F_.snd&&F_.snd.stop();fires.splice(i,1);}}}
function clearThrows(){bloodClear();FQ.age.fill(9);FQ.pos.fill(-999);FQ.col.fill(0);SCL.forEach(o=>{scene.remove(o.m);o.m.material.dispose();});SCL.length=0;throws.forEach(T=>scene.remove(T.m));throws.length=0;fires.forEach(F_=>{F_.fl.forEach(s=>scene.remove(s));if(F_.L){F_.L.busy=false;F_.L.l.intensity=0;}F_.snd&&F_.snd.stop();});fires.length=0;}
/* ---------------- 奖励关卡：原始小人 + 棒球棍 ---------------- */
function homeRun(e,dir){
 const d=dir.clone().setY(0).normalize();e.fly={v:d.multiplyScalar(15).add(new V3(0,9,0)),t:0};
 Game.bonusHits++;Game.kills++;Game.score+=e.K.score;feed('全垒打！ +'+e.K.score,true);hitmark(true);SND.tick(true);}
function bareExplode(e){
 e.alive=false;const c=new V3(e.pos.x,e.pos.y+.6,e.pos.z);SND.pop(c);flashLight(c,4,.25);
 for(const col of [0xffd94a,0x4ad8ff,0xff5a8a,0x7dff6a,0xffffff])spark(c,7,null,lin(col));
 e.m.g.updateMatrixWorld(true);
 vrmDie(e.m,typeof dir!=='undefined'?dir:null);for(const part of e.m.parts){scene.attach(part);const v=part.getWorldPosition(new V3()).sub(c).normalize().multiplyScalar(rand(3,7));v.y+=rand(1,4);debris.push({m:part,v,spin:new V3(rand(-9,9),rand(-9,9),rand(-9,9)),life:rand(1.5,2.5)});}
 scene.remove(e.m.g);}
function startBonus(){
 Game.bonus=true;Game.bonusT=40;Game.bonusHits=0;Game.queue=[];
 const N=Math.min(10+Math.floor(Game.wave/5)*2,16);
 const spots=[];for(let tries=0;spots.length<N&&tries<400;tries++){const q=freeSpot(new V3(rand(-19,19),0,rand(-19,19)));
  if(q.distanceTo(new V3(P.pos.x,0,P.pos.z))<4)continue;if(spots.some(o=>o.distanceTo(q)<2.6))continue;spots.push(q);}
 for(const q of spots){const e=new Bot('bare',q,1);enemies.push(e);}
 Game.bonusN=spots.length;
 const a=P.yaw+Math.PI;dropItem('bat',new V3(P.pos.x+Math.sin(a)*5,0,P.pos.z+Math.cos(a)*5));
 banner('奖励关卡','去捡棒球棍，把它们全打飞！');SND.fanfare();}
function endBonus(){
 for(const e of enemies){if(!e.alive)continue;e.alive=false;puff(new V3(e.pos.x,e.pos.y+.6,e.pos.z),1.6,.9,new V3(0,.6,0),lin(0xdddddd));scene.remove(e.m.g);}
 enemies.length=0;
 for(let i=pickups.length-1;i>=0;i--)if(pickups[i].kind==='bat'){scene.remove(pickups[i].m);pickups.splice(i,1);}
 P.hasBat=false;if(P.cur===3||P.next===3){P.next=-1;P.swapT=0;P.reloading=false;showWeapon(0);}
 const all=Game.bonusHits>=Game.bonusN;if(all)Game.score+=1000;
 banner(all?'完美！':'奖励关卡结束',all?'全部打飞 · 额外 +1000':'打飞 '+Game.bonusHits+' / '+Game.bonusN);
 Game.bonus=false;Game.breakT=9;supplyDrop();}
function cycleWeapon(dir){const L=[0,1,2];if(P.hasBat)L.push(3);if(P.hasShovel)L.push(4);let i=L.indexOf(P.next>=0?P.next:P.cur);if(i<0)i=0;switchTo(L[(i+dir+L.length)%L.length]);}
function shovelDig(o,f){const t=hfRay(o,f,3.4);if(t>1e8)return;const p=o.clone().addScaledVector(f,t);hfDig(p.x,p.z,1.2,.6,-1.7);snowChunks(p,10);SND.land(5);if(NET.bn&&D.rule==='bk')netSend({t:'dg',x:r2(p.x),z:r2(p.z)});}
function flashLight(p,inten,dur){let best=fxLights[0];for(const f of fxLights)if(f.flash<best.flash)best=f;best.l.position.copy(p);best.l.intensity=inten;best.flash=dur;best.max=dur;best.inten=inten;best.owner=null;}
function fire(){
 if(PUSH&&(PUSH.exec||PUSH.peek))return;
 const w=WEAP[P.cur],s=WS[P.cur];
 if(w.melee){if(Game.t-P.meleeT>=w.rate)melee(false);return;}
 if(P.reloading||P.swapT>0)return;
 if(Game.t-P.lastFire<60/w.rpm)return;
 if(!w.auto&&P.triggerUsed)return;
 if(s.ammo<=0){if(!P.triggerUsed){SND.dry();P.triggerUsed=true;}if(s.res>0)startReload();return;}
 P.triggerUsed=true;P.lastFire=Game.t;s.ammo--;if(Game.mode==='demo')demoNoise(P.pos,22);
 const moving=Math.hypot(P.vel.x,P.vel.z)>1;
 let spr=lerp(w.spreadHip,w.spreadAds,P.adsK)+P.bloom+(moving?.012*(1-P.adsK*.7):0)+(P.ground?0:.05)-(P.crouch?.006:0);spr=Math.max(spr,.0008);
 const o=camera.getWorldPosition(new V3());const d0=new V3(0,0,-1).applyQuaternion(camera.quaternion);
 const right=new V3(1,0,0).applyQuaternion(camera.quaternion),up=new V3(0,1,0).applyQuaternion(camera.quaternion);
 const np=w.pel||1,pd=w.pelDmg||w.dmg;
 for(let pi=0;pi<np;pi++){
 const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*spr;
 const d=d0.clone().addScaledVector(right,Math.cos(a)*r).addScaledVector(up,Math.sin(a)*r).normalize();
 const h=PUSH?puScan(o,d,pd):hitscan(o,d,150);
 if(NET.inGame&&(NET.bn||(Game.mode==='demo'&&D.rule==='duel'))&&pi<3){const ee=h.p||o.clone().addScaledVector(d,h.t);netSend({t:'shot',o:[r2(o.x),r2(o.y),r2(o.z)],e:[r2(ee.x),r2(ee.y),r2(ee.z)]});}
 if(h.type==='enemy'){VRM_SHOT={w,dist:h.t};const fall=np>1?clamp(1.2-h.t/28,.2,1):(h.t>35?.8:1);damageEnemy(h.e,pd*(h.head?w.head:1)*fall*(h.mul||1),h.head,h.p,d);}
 else if(h.type==='veh'){vehDmg(h.v,pd*(h.v.type==='tank'?.18:.9));spark(h.p,np>1?2:5,null,lin(0xffd090));if(pi<2)SND.ricochet(h.p,'box');}
 else if(h.type!=='none'){hole(h.p,h.n);if(pi<4){spark(h.p,4,h.n,lin(0xffd090));puff(h.p.clone().addScaledVector(h.n,.05),.5,.7,h.n.clone().multiplyScalar(.6),h.type==='ground'?lin(0xa49e92):lin(0x8a7f74));}if(pi<2)SND.ricochet(h.p,h.type==='world'?'box':'gnd');}
 if(P.cur===0&&((np>1&&pi<4)||(np===1&&s.ammo%3===0)))tracer(camera.localToWorld(new V3(.12,-.1,-.9)),h.p||o.clone().addScaledVector(d,h.t));
 }
 // recoil
 const rp=w.kick*(P.crouch?.75:1)*(1-P.adsK*.25);P.recoilP+=rp;P.recoilY+=rand(-w.kickYaw,w.kickYaw);P.bloom=Math.min(P.bloom+(P.cur===0?.006:.01),.06);P.kickVM=1;P.shake=Math.max(P.shake,.25);
 SND.gun(w.id,null);SND.casing(rand(.32,.45));ejectCasing();
 w.model.userData.muzzle.visible=true;w.model.userData.muzzle.material.rotation=Math.random()*6;w.model.userData.muzzle.scale.setScalar(rand(.16,.24));muzzleT=.045;
 muzzleLight.position.copy(camera.localToWorld(new V3(.1,-.05,-.9)));muzzleLight.intensity=4;vmFlashLight.intensity=3;
 if(s.ammo===0&&s.res>0)setTimeout(()=>{if(WS[P.cur]===s&&!P.reloading)startReload();},180);
}
function melee(quick){
 if(PUSH&&(PUSH.exec||PUSH.peek))return;
 P.meleeT=Game.t;P.meleeN=(P.meleeN|0)+1;P.quickMelee=quick;P.meleeDur=(!quick&&P.cur>=3)?.5:.45;SND.knife();
 setTimeout(()=>{if(P.dead)return;const o=camera.getWorldPosition(new V3()),f=new V3(0,0,-1).applyQuaternion(camera.quaternion);let best=null,bd=1e9;
  if(!quick&&P.cur===4&&SNOWF)shovelDig(o,f);
  const mw=(!quick&&P.cur>=3)?WEAP[P.cur]:WEAP[2],isBat=mw.id==='bat';
  for(const e of enemies){if(!e.alive||e.fly)continue;const c=new V3(e.pos.x,clamp(o.y,e.pos.y+.2,e.pos.y+1.1),e.pos.z);const v=c.clone().sub(o);const dd=v.length();if(dd>(isBat?3.3:(P.hero&&P.form==='mac'?3.8:2.5)))continue;if(v.normalize().dot(f)<(isBat?.45:.55))continue;if(dd<bd){bd=dd;best=e;}}
  if(best){const hp=best.eye();if(best.m)best.m.melee={k:mw.id,t:performance.now(),sw:mw.id==='knife'&&(P.meleeN&1)?-1:1};damageEnemy(best,mw.dmg,false,hp.lerp(o,.3),f,isBat?'bat':null);if(isBat)SND.bat(hp);else SND.heavy(hp);P.shake=isBat?.8:.5;}
  else{const h=hitscan(o,f,2.2);if(h.type!=='none'&&h.type!=='enemy'){SND.ricochet(h.p,'box');spark(h.p,5,h.n);}}},150);
}
function startReload(){const w=WEAP[P.cur],s=WS[P.cur];if(w.melee||P.reloading||s.ammo>=w.mag||s.res<=0||P.swapT>0)return;
 P.reloading=true;P.reloadT=0;SND.reload(w.id,w.reload);}
function finishReload(){const w=WEAP[P.cur],s=WS[P.cur];const n=Math.min(w.mag-s.ammo,s.res);s.ammo+=n;s.res-=n;P.reloading=false;}
function switchTo(i){if(P.heroPick){zmPickForm(i===0?'gat':'mac');return;}if(i===P.cur&&P.swapT<=0||P.dead||P.zm)return;if(P.next===i)return;P.reloading=false;P.next=i;P.swapT=.42;P.swapped=false;SND.swap();}
function showWeapon(i){WEAP.forEach((w,k)=>w.model.visible=k===i);P.cur=i;}
/* ---------------- damage to player ---------------- */
function hurtPlayer(d,from){if(Game.dev&&DEV.god)return;if(NET.tgtG){netSend({t:'dmg',d:Math.round(d),fx:from?r2(from.x):0,fz:from?r2(from.z):0});return;}if(P.dead)return;if(P.veh&&P.veh.type!=='uav'){vehDmg(P.veh,d*(P.veh.type==='tank'?.5:1.6));return;}if(Game.mode==='demo'&&P.protT>Game.t)return;if(buffOn('shield')){SND.tick(true);return;}
 if(P.down){P.down.hp-=d;P.hurtT=Game.t;SND.hurt();$('flash').style.opacity=.4;flT=.3;if(P.down.hp<=0){P.down=null;document.body.classList.remove('down');P.hp=0;die();}return;}
 if(P.armor>0){const ab=Math.min(P.armor,d*2/3);P.armor-=ab;d-=ab;}
 P.hp-=d;P.hurtT=Game.t;P.shake=Math.max(P.shake,.6);SND.hurt();if(GORE)bvO=Math.min(1,Math.max(bvO,.35+d/45));
 $('flash').style.opacity=clamp(d/25,.25,.8);flT=.3;
 if(from){const a=Math.atan2(from.x-P.pos.x,from.z-P.pos.z);const rel=a-(P.yaw+Math.PI);const div=document.createElement('div');div.style.transform=`rotate(${-rel}rad)`;$('dmg').appendChild(div);setTimeout(()=>div.remove(),1100);}
 if(P.hp<=0){if(Game.mode==='demo'&&D.rule==='bk'&&bkDown())return;P.hp=0;die();}}
// 结算画面：横幅滑入，标题逐字弹出，然后是数据和按钮；赢了撒彩纸
function showResult(kind){if(!PUSH&&$('puSum'))$('puSum').hidden=true;const o=$('dead');o.classList.remove('play','win','lose','draw');o.classList.add(kind);
 const t=$('dTitle'),txt=t.textContent;t.innerHTML=[...txt].map((ch,i)=>`<span style="animation-delay:${(.62+i*.08).toFixed(2)}s">${ch===' '?'&nbsp;':ch}</span>`).join('');
 const cf=$('confetti');cf.innerHTML='';
 if(kind==='win')for(let i=0;i<40;i++){const d=document.createElement('i');
  d.style.cssText=`left:${(Math.random()*100).toFixed(1)}%;background:${['#e0792f','#f2c14e','#ece6d8','#6fb6ff','#7dff6a'][i%5]};animation-delay:${(.55+Math.random()*1.3).toFixed(2)}s;animation-duration:${(2.2+Math.random()*1.8).toFixed(2)}s;--dx:${(Math.random()*180-90)|0}px;--r:${(Math.random()*900-450)|0}deg`;cf.appendChild(d);}
 o.hidden=false;void o.offsetWidth;o.classList.add('play');
 if(document.pointerLockElement)document.exitPointerLock();
 setTimeout(()=>{if(kind==='win')SND.victory();else if(kind==='lose')SND.defeat();else SND.fanfare();},450);}
function die(){if(PUSH){if(PUSH.exec)return;$('dCode').textContent='阵亡';$('again').textContent='再闯一次';$('dTitle').textContent='推进失败';$('dWaveL').textContent='推进到';P.dead=true;Game.state='dead';$('dScore').textContent=Game.score;$('dKills').textContent=Game.kills;puPeekEnd();puSummary();PUUI.alt.style.display=PUUI.pk.style.display='none';$('dWave').textContent='第 '+PUSH.floor+' 层第 '+PUSH.active+' 间';renderer.domElement.style.filter='';PUUI.nv.style.display=PUUI.pr.style.display=PUUI.bar.style.display='none';setTimeout(()=>showResult('lose'),900);return;}if(STORY&&STORY.revive){STORY.revive=false;P.hp=60;feed('小绿的药包：你又爬起来了',true);return;}if(STORY){stAud.pause();stSubHide();stGoal.style.display=stBar.style.display='none';}if(NET.coop&&NET.inGame){coopDie();return;}if(Game.mode==='demo'){demoPlayerDie();return;}
 $('dCode').textContent='阵亡';$('again').textContent='重新部署';$('dTitle').textContent='你倒下了';$('dWaveL').textContent='坚持到';
 P.dead=true;Game.state='dead';$('dScore').textContent=Game.score;$('dKills').textContent=Game.kills;$('dWave').textContent='第 '+Game.wave+' 波';
 setTimeout(()=>showResult('lose'),900);}
function updateEnemies(dt){
 if(PUSH)return;
 pEye.set(P.pos.x,P.pos.y+P.eye,P.pos.z);
 if(NET.coop&&NET.gh&&NET.role==='host')netPuppetTick(NET.gh,dt);
 if(NET.coop&&NET.role==='guest'){coopGuestTick(dt);return;}
 if(Game.mode==='demo'){updateSoldiers(dt);return;}
 let jetIdx=0;fxLights.forEach(f=>{if(f.owner)f.owner=null;});
 for(const e of enemies){if(!e.alive)continue;e.t+=dt;if(Game.dev&&devBot(e,dt))continue;const K=e.K,m=e.m;
  if(e.kind==='bare'){ // 原地漂浮转圈；被打飞后旋转着飞出去再炸开
   if(e.fly){e.fly.t+=dt;e.fly.v.y-=9*dt;e.pos.addScaledVector(e.fly.v,dt);e.yaw+=dt*18;m.g.rotation.x+=dt*11;if(e.fly.t>.75||boxAt(new V3(e.pos.x,e.pos.y+.6,e.pos.z)))bareExplode(e);}
   else{e.yaw+=dt*e.spin;e.pos.y=e.base+Math.sin(e.t*1.8+e.seed)*.18;m.legL.rotation.x=Math.sin(e.t*3+e.seed)*.35;m.legR.rotation.x=-m.legL.rotation.x;m.armL.rotation.z=Math.sin(e.t*2.4)*.3;m.armR.rotation.z=-m.armL.rotation.z;}
   m.g.position.copy(e.pos);m.g.rotation.y=e.yaw;
   if(m.eyes){const bl=((e.t+e.seed)%3.4)<.11;m.eyes.forEach(o=>o.scale.y=bl?o.userData.h*.15:o.userData.h);}
   if(e.flash>0){e.flash-=dt;const v=Math.max(e.flash,0)*10;m.mats.forEach(mt=>mt.emissive.setRGB(v,v,v));}
   continue;}
  const swp=coopSwapIn(e);
  const to=new V3(P.pos.x-e.pos.x,0,P.pos.z-e.pos.z),dist=to.length();to.normalize();
  e.losT-=dt;if(e.losT<=0){e.losT=.2;e.los=!segBlocked(e.eye(),pEye);}
  let want=new V3(),speed=K.speed;
  if(e.kind==='flyer'){
   if(e.alt<6.4)e.alt=Math.min(6.4,e.alt+dt*3.2);
   e.orbit+=dt*.25*e.strafe;e.strafeT-=dt;if(e.strafeT<0){e.strafe*=-1;e.strafeT=rand(2,5);}
   const R=dist>18?9:12;const tx=P.pos.x+Math.cos(e.orbit)*R,tz=P.pos.z+Math.sin(e.orbit)*R;
   want.set(tx-e.pos.x,0,tz-e.pos.z);if(want.length()>1)want.normalize();
   e.vel.x=lerp(e.vel.x,want.x*speed,1-Math.exp(-2*dt));e.vel.z=lerp(e.vel.z,want.z*speed,1-Math.exp(-2*dt));
   e.pos.x=clamp(e.pos.x+e.vel.x*dt,1.5-MAPR,MAPR-1.5);e.pos.z=clamp(e.pos.z+e.vel.z*dt,1.5-MAPR,MAPR-1.5);
   const ty=e.alt+Math.sin(e.t*1.3+e.seed)*.6;e.pos.y=lerp(e.pos.y,ty,1-Math.exp(-3*dt));
   if(e.jet)e.jet.set(e.pos);
   if(jetIdx<fxLights.length){const fl=fxLights[jetIdx];if(fl.flash<=0){fl.owner=e;fl.l.position.set(e.pos.x,e.pos.y-.4,e.pos.z);fl.l.intensity=1.6+Math.random()*.6;fl.l.color.copy(lin(0xff9a40));}jetIdx++;}
   m.flames.forEach((f,i)=>{const s=rand(.8,1.25);f.scale.set(1,s*(e.alt<6.3?1.4:1),1);});
   m.legL.rotation.x=lerp(m.legL.rotation.x,-e.vel.z*.04,.1);m.legR.rotation.x=m.legL.rotation.x*.8;m.torso.rotation.z=-e.vel.x*.03;
  } else if(e.still){ e.vel.set(0,0,0);
  } else if(e.slider){ // 滑铲头目：走近 → 蓄力 → 边转边铲 → 硬直
   e.cd-=dt;
   if(e.state==='wind'){e.st-=dt;e.vel.set(0,0,0);m.g.scale.y=1.35*(.75+Math.sin(e.t*40)*.04);if(e.st<=0){e.state='slide';e.st=1;e.hit=false;e.lungeDir=to.clone();SND.growl(e.eye());}}
   else if(e.state==='slide'){e.st-=dt;e.sl=true;e.spinA=(e.spinA||0)+dt*24;e.vel.x=e.lungeDir.x*12;e.vel.z=e.lungeDir.z*12;
    if(!e.hit&&dist<1.5&&Math.abs(P.pos.y-e.pos.y)<1.4){e.hit=true;hurtPlayer(24*(e.dmgX||1),e.pos);SND.bonk();P.kb.copy(e.lungeDir).multiplyScalar(10);P.vel.y=Math.max(P.vel.y,4);P.ground=false;P.shake=1.2;}
    if(e.st<=0){e.state='rest';e.st=1.4;e.sl=false;e.spinA=0;}}
   else if(e.state==='rest'){e.st-=dt;e.vel.set(0,0,0);if(e.st<=0){e.state='move';e.cd=1.6;}}
   else{e.state='move';if(e.los&&dist<7)want.copy(to);else if(!flowDir(e.pos,want))want.copy(to);
    e.vel.x=lerp(e.vel.x,want.x*speed,1-Math.exp(-8*dt));e.vel.z=lerp(e.vel.z,want.z*speed,1-Math.exp(-8*dt));
    if(e.cd<=0&&e.los&&dist<13){e.state='wind';e.st=.6;}}
   const low=e.state==='slide';m.legL.visible=m.legR.visible=m.armL.visible=m.armR.visible=!low;if(e.state!=='wind')m.g.scale.y=low?.75:1.35;
   moveCircle(e.pos,.52,1.8,e.vel.x*dt,e.vel.z*dt,.6);
  } else if(e.kind==='rammer'){
   if(e.state==='move'){
    if(e.los&&dist<7)want.copy(to);else if(!flowDir(e.pos,want))want.copy(to);
    if(e.los&&dist<3.3){e.state='windup';e.st=.42;SND.growl(e.eye());}
   } else if(e.state==='windup'){speed=0;e.st-=dt;m.head.rotation.x=lerp(m.head.rotation.x,-.55,.2);m.torso.rotation.x=lerp(m.torso.rotation.x,-.25,.2);
    if(e.st<=0){e.state='lunge';e.st=.32;e.hit=false;e.lungeDir=to.clone();}
   } else if(e.state==='lunge'){e.st-=dt;m.head.rotation.x=lerp(m.head.rotation.x,.6,.4);m.torso.rotation.x=lerp(m.torso.rotation.x,.4,.4);
    e.vel.x=e.lungeDir.x*13;e.vel.z=e.lungeDir.z*13;
    if(!e.hit&&dist<1.25&&Math.abs(P.pos.y-e.pos.y)<1.4){e.hit=true;hurtPlayer(28*(e.dmgX||1),e.pos);SND.bonk();P.kb.copy(e.lungeDir).multiplyScalar(9);P.vel.y=Math.max(P.vel.y,3.5);P.ground=false;P.shake=1.2;}
    if(e.st<=0){e.state='recover';e.st=.85;}
   } else {e.st-=dt;speed=0;m.head.rotation.x=lerp(m.head.rotation.x,0,.1);m.torso.rotation.x=lerp(m.torso.rotation.x,.12,.1);if(e.st<=0)e.state='move';}
   if(e.state!=='lunge'){e.vel.x=lerp(e.vel.x,want.x*speed,1-Math.exp(-9*dt));e.vel.z=lerp(e.vel.z,want.z*speed,1-Math.exp(-9*dt));}
   moveCircle(e.pos,.52,1.8,e.vel.x*dt,e.vel.z*dt,.6);
   e.stepAcc+=Math.hypot(e.vel.x,e.vel.z)*dt;if(e.stepAcc>1.1){e.stepAcc=0;if(dist<16)SND.heavy(e.pos.clone().setY(.1));}
  } else { // grunt
   if(e.los&&dist<26){
    e.strafeT-=dt;if(e.strafeT<0){e.strafe*=-1;e.strafeT=rand(1.2,3);}
    const side=new V3(-to.z,0,to.x).multiplyScalar(e.strafe);
    if(dist<K.pref*.65)want.copy(to).negate().add(side.multiplyScalar(.5));else if(dist>K.pref*1.25)want.copy(to).add(side.multiplyScalar(.4));else want.copy(side);
    want.normalize();speed*=.75;
   } else if(!flowDir(e.pos,want))want.copy(to);
   e.vel.x=lerp(e.vel.x,want.x*speed,1-Math.exp(-6*dt));e.vel.z=lerp(e.vel.z,want.z*speed,1-Math.exp(-6*dt));
   moveCircle(e.pos,.52,1.8,e.vel.x*dt,e.vel.z*dt,.6);
  }
  // separation
  for(const o of enemies){if(o===e||!o.alive||o.kind==='flyer'||e.kind==='flyer')continue;const dx=e.pos.x-o.pos.x,dz=e.pos.z-o.pos.z,d2=dx*dx+dz*dz;if(d2<.8&&d2>1e-4){const d=Math.sqrt(d2),push=(.9-d)*.5;moveCircle(e.pos,.52,1.8,dx/d*push,dz/d*push,.6);}}
  if(e.kind!=='flyer'){const gy=groundAt(e.pos.x,e.pos.z,.3,e.pos.y,.6);if(e.pos.y>gy+.02){e.vy=(e.vy||0)-18*dt;e.pos.y=Math.max(gy,e.pos.y+e.vy*dt);}else{e.vy=0;e.pos.y=gy>e.pos.y?lerp(e.pos.y,gy,Math.min(1,dt*16)):gy;}}
  if(e.kind!=='flyer'){const dx=e.pos.x-P.pos.x,dz=e.pos.z-P.pos.z,d=Math.hypot(dx,dz);if(d<.8&&d>1e-4)moveCircle(e.pos,.52,1.8,dx/d*(.8-d),dz/d*(.8-d),.6);
   e.pos.x=clamp(e.pos.x,1-MAPR,MAPR-1);e.pos.z=clamp(e.pos.z,1-MAPR,MAPR-1);}
  // facing + walk cycle
  const faceYaw=Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z);let dyaw=faceYaw-e.yaw;dyaw=Math.atan2(Math.sin(dyaw),Math.cos(dyaw));e.yaw+=dyaw*Math.min(1,dt*(e.kind==='rammer'&&e.state==='lunge'?2:7));
  m.g.position.copy(e.pos);m.g.rotation.y=e.yaw+(e.spinA||0);
  if(e.kind!=='flyer'){const sp=Math.hypot(e.vel.x,e.vel.z);e.walk=(e.walk||0)+sp*dt*3.2;const sw=Math.sin(e.walk)*Math.min(sp/3,1)*.6;
   m.legL.rotation.x=sw;m.legR.rotation.x=-sw;m.g.position.y=e.pos.y+Math.abs(Math.cos(e.walk))*(m.vrm?0:.04)*Math.min(sp,1);
   if(e.kind==='rammer'&&e.state==='move'){m.torso.rotation.x=lerp(m.torso.rotation.x,.22,.1);m.armL.rotation.x=-sw*.8+.25;m.armR.rotation.x=sw*.8+.25;}}
  // aim head toward player
  if(e.kind!=='rammer'){const dy=pEye.y-e.eye().y;m.head.rotation.x=clamp(-Math.atan2(dy,dist)*.6,-.5,.5);m.torso.rotation.x=clamp(-Math.atan2(dy,dist)*.4,-.6,.4);}
  if(m.label)m.label.material.opacity=.6+Math.random()*.4;
  if(m.eyes){const bl=((e.t+e.seed)%3.4)<.11;m.eyes.forEach(o=>o.scale.y=bl?o.userData.h*.15:o.userData.h);}
  // hit flash
  if(e.flash>0){e.flash-=dt;const v=Math.max(e.flash,0)*10;m.mats.forEach(mt=>mt.emissive.setRGB(v,v*.9,v*.8));}
  // shooting
  if(e.kind!=='rammer'){e.cool-=dt;
   if(e.burst>0){e.burstT-=dt;if(e.burstT<=0){e.burst--;e.burstT=K.gap;botShoot(e,dist);}}
   else if(e.cool<=0&&e.los&&dist<30&&(e.kind!=='flyer'||e.alt>4)){e.burst=K.burst;e.burstT=0;e.cool=rand(K.cd[0],K.cd[1]);}}
 if(swp)coopSwapOut();
 }
 for(let i=enemies.length-1;i>=0;i--)if(!enemies[i].alive)enemies.splice(i,1);
}
function botShoot(e,dist){
 e.m.g.updateMatrixWorld(true);const mz=e.m.muzzle.getWorldPosition(new V3());
 const moving=Math.hypot(P.vel.x,P.vel.z);let acc=e.K.acc*clamp(1.25-dist/30,.25,1.1);if(moving>5)acc*=.6;else if(moving>1)acc*=.8;if(P.crouch)acc*=.8;if(P.slide)acc*=.5;if(!P.ground)acc*=.6;
 const hit=Math.random()<acc&&!segBlocked(mz,pEye);
 let end;
 if(hit){end=pEye.clone().add(new V3(rand(-.15,.15),rand(-.4,0),rand(-.15,.15)));hurtPlayer((rand(e.K.dmg[0],e.K.dmg[1])*(e.cls==='sniper'?2.2:1))|0,e.pos);}
 else{const miss=new V3(rand(-1,1),rand(-.6,.8),rand(-1,1)).normalize().multiplyScalar(rand(.6,2));const dir=pEye.clone().add(miss).sub(mz).normalize();const h=hitscan(mz,dir,60);end=h.p;
  if(h.type==='world'||h.type==='ground'){hole(h.p,h.n);spark(h.p,3,h.n);if(h.p.distanceTo(pEye)<8)SND.ricochet(h.p,h.type==='world'?'box':'gnd');}
  // near miss whiz: closest point on the ray to the listener
  const t=clamp(pEye.clone().sub(mz).dot(dir),0,h.t);const cp=mz.clone().addScaledVector(dir,t);if(cp.distanceTo(pEye)<2.2)SND.whiz(cp);}
 if(NET.coop&&NET.role==='host')netSend({t:'es',o:[r2(mz.x),r2(mz.y),r2(mz.z)],e:[r2(end.x),r2(end.y),r2(end.z)]});
 tracer(mz,end,lin(e.kind==='flyer'?0x8fe8ff:0xffc56a));SND.gun('enemy',mz);flashLight(mz,3,.06);spark(mz,2,null,lin(0xffd080));
}
/* ---- 寻路：任意目标的流场 ---- */
function bfs(target){const f=new Float32Array(GN*GN).fill(1e9),[si,sj]=cellOf(target);let h=0,t=0;f[si*GN+sj]=0;Q[t++]=si*GN+sj;
 while(h<t){const c=Q[h++],i=(c/GN)|0,j=c%GN,d=f[c]+1;
  if(i>0&&!blocked[c-GN]&&f[c-GN]>d&&NAVH[c]-NAVH[c-GN]<=.6){f[c-GN]=d;Q[t++]=c-GN;}
  if(i<GN-1&&!blocked[c+GN]&&f[c+GN]>d&&NAVH[c]-NAVH[c+GN]<=.6){f[c+GN]=d;Q[t++]=c+GN;}
  if(j>0&&!blocked[c-1]&&f[c-1]>d&&NAVH[c]-NAVH[c-1]<=.6){f[c-1]=d;Q[t++]=c-1;}
  if(j<GN-1&&!blocked[c+1]&&f[c+1]>d&&NAVH[c]-NAVH[c+1]<=.6){f[c+1]=d;Q[t++]=c+1;}}
 return f;}
function flowDirF(f,p,out){const [i,j]=cellOf(p);let best=f[i*GN+j],bi=-1,bj=-1;
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const ni=i+a,nj=j+b;if(ni<0||nj<0||ni>=GN||nj>=GN)continue;
  if(blocked[ni*GN+nj]||NAVH[ni*GN+nj]-NAVH[i*GN+j]>.6)continue;if(a&&b&&(blocked[(i+a)*GN+j]||blocked[i*GN+j+b]||NAVH[ni*GN+nj]!==NAVH[i*GN+j]))continue;
  const v=f[ni*GN+nj]+(a&&b?.41:0);if(v<best){best=v;bi=ni;bj=nj;}}
 if(bi<0)return false;out.set(GO+bi+.5-p.x,0,GO+bj+.5-p.z).normalize();return true;}
// 沿流场走出一条路径（格子中心）
function pathCells(f,from){const out=[];let [i,j]=cellOf(from);
 for(let k=0;k<300;k++){out.push(new V3(GO+i+.5,0,GO+j+.5));let b=f[i*GN+j],bi=-1,bj=-1;
  for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){if(!a&&!c)continue;const ni=i+a,nj=j+c;if(ni<0||nj<0||ni>=GN||nj>=GN||blocked[ni*GN+nj]||NAVH[ni*GN+nj]-NAVH[i*GN+j]>.6)continue;
   if(a&&c&&(blocked[(i+a)*GN+j]||blocked[i*GN+j+c]))continue;const v=f[ni*GN+nj];if(v<b){b=v;bi=ni;bj=nj;}}
  if(bi<0)break;i=bi;j=bj;}
 return out;}
function spotsAround(c,field,r0,r1,maxF,n){const out=[];
 for(let k=0;k<140&&out.length<n;k++){const a=Math.random()*6.283,r=rand(r0,r1),p=new V3(c.x+Math.cos(a)*r,0,c.z+Math.sin(a)*r);
  const [i,j]=cellOf(p);if(blocked[i*GN+j])continue;if(groundAt(p.x,p.z,.5,9,0)>.05)continue;if(field[i*GN+j]>maxF)continue;out.push(p);}
 if(!out.length)out.push(c.clone());return out;}
/* ---- Claube 算力中心节点 ---- */
function srgb(c){const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
function screenTex(name,state){const [c,x]=mkC(256,160);
 x.fillStyle={normal:'#0b1a26',infected:'#2a0606',destroyed:'#060606'}[state];x.fillRect(0,0,256,160);
 if(state==='destroyed'){x.strokeStyle='rgba(210,210,210,.55)';x.lineWidth=2;x.beginPath();x.moveTo(30,10);x.lineTo(120,80);x.lineTo(90,150);x.moveTo(120,80);x.lineTo(230,40);x.moveTo(120,80);x.lineTo(200,150);x.stroke();}
 else{const col=state==='normal'?'#5ad1ff':'#ff4a3a';x.fillStyle=col;x.font='bold 28px monospace';x.fillText('CLAUBE',16,38);x.font='bold 19px sans-serif';
  x.fillText(state==='normal'?'算力节点 '+name+' · 运行中':'检测到病毒',16,72);x.font='15px monospace';
  x.fillText(state==='normal'?'GPU 集群负载 97%':'核心正在被改写…',16,104);x.fillText(state==='normal'?'状态：正常':'即将熔毁',16,128);}
 for(let y=0;y<160;y+=3){x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,y,256,1);}return srgb(c);}
function signTex(name){const [c,x]=mkC(512,160);x.fillStyle='#15181c';x.fillRect(0,0,512,160);x.fillStyle='#e0792f';x.fillRect(0,0,512,10);x.fillRect(0,150,512,10);
 x.fillStyle='#f2ece0';x.font='bold 50px sans-serif';x.fillText('CLAUBE',28,74);x.font='bold 34px sans-serif';x.fillText('算力中心',28,124);
 x.fillStyle='#e0792f';x.beginPath();x.arc(430,80,56,0,7);x.fill();x.fillStyle='#15181c';x.font='bold 76px sans-serif';x.textAlign='center';x.fillText(name,430,106);return srgb(c);}
function decalTex(name){const [c,x]=mkC(256,256);x.strokeStyle='rgba(224,121,47,.85)';x.lineWidth=12;x.beginPath();x.arc(128,128,112,0,7);x.stroke();
 x.fillStyle='rgba(224,121,47,.85)';x.font='bold 150px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(name,128,138);return srgb(c);}
function buildSite(name,cx,cz,racks){const g=new THREE.Group();g.visible=false;scene.add(g);
 const st={name,c:new V3(cx,0,cz),group:g,boxes:[],spots:[],field:null,state:'normal'};
 const rm=new THREE.MeshStandardMaterial({map:RACK_TEX,emissiveMap:RACK_EM,emissive:new THREE.Color(1,1,1),emissiveIntensity:1.1,roughness:.45,metalness:.5});st.rackMat=rm;
 for(const [x,z,w,d] of racks){const m=new THREE.Mesh(boxGeo,rm);m.scale.set(w,2.1,d);m.position.set(x,1.05,z);m.castShadow=m.receiveShadow=true;g.add(m);
  const top=new THREE.Mesh(boxGeo,darkSteel);top.scale.set(w+.06,.08,d+.06);top.position.set(x,2.12,z);top.castShadow=true;g.add(top);
  st.boxes.push({x0:x-w/2,y0:0,z0:z-d/2,x1:x+w/2,y1:2.16,z1:z+d/2});}
 const body=new THREE.Mesh(boxGeo,darkSteel);body.scale.set(.8,1.05,.6);body.position.set(cx,.525,cz);body.castShadow=body.receiveShadow=true;g.add(body);
 st.boxes.push({x0:cx-.4,y0:0,z0:cz-.3,x1:cx+.4,y1:1.05,z1:cz+.3});
 const scrMat=new THREE.MeshBasicMaterial({map:screenTex(name,'normal')});
 const scr=new THREE.Mesh(new THREE.PlaneGeometry(.68,.42),scrMat);scr.position.set(cx,.8,cz+.305);g.add(scr);
 const scr2=new THREE.Mesh(scr.geometry,scrMat);scr2.rotation.y=Math.PI;scr2.position.set(cx,.8,cz-.305);g.add(scr2);
 st.tex={normal:scrMat.map,infected:screenTex(name,'infected'),destroyed:screenTex(name,'destroyed')};
 st.setState=s=>{st.state=s;scrMat.map=st.tex[s];scrMat.needsUpdate=true;
  if(s==='normal'){rm.emissive.setRGB(1,1,1);rm.emissiveIntensity=1.1;rm.color.setRGB(1,1,1);}
  else if(s==='destroyed'){rm.emissiveIntensity=0;rm.color.setRGB(.22,.2,.18);}};
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.8),new THREE.MeshBasicMaterial({map:signTex(name),side:THREE.DoubleSide}));sg.position.set(cx,3.1,cz-1.65);g.add(sg);
 for(const sx of [-1.15,1.15]){const p=new THREE.Mesh(boxGeo,steelMat);p.scale.set(.08,3.1,.08);p.position.set(cx+sx,1.55,cz-1.7);p.castShadow=true;g.add(p);}
 const fd=new THREE.Mesh(new THREE.PlaneGeometry(3.2,3.2),new THREE.MeshBasicMaterial({map:decalTex(name),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));
 fd.rotation.x=-Math.PI/2;fd.position.set(cx,.012,cz+1.6);g.add(fd);
 return st;}
/* ================= 地图 ================= */
// 贴图按真实尺寸平铺的盒子
function uvBox(w,h,d,tw,th){const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv;const dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
 for(let f=0;f<6;f++){const [a,b]=dims[f];for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*a/tw,uv.getY(i)*b/th);}}
 uv.needsUpdate=true;return g;}
function sandWallTex(){const [c,x]=mkC(256,512);x.fillStyle='#c9a46e';x.fillRect(0,0,256,512);
 for(let i=0;i<40;i++){const px=Math.random()*256,py=Math.random()*512,r=rand(20,90),g=x.createRadialGradient(px,py,0,px,py,r),d=Math.random()<.5;
  g.addColorStop(0,d?'rgba(140,100,60,.22)':'rgba(240,215,170,.2)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);}
 x.strokeStyle='rgba(118,84,48,.33)';x.lineWidth=2;
 for(let y=40,row=0;y<512;y+=56,row++){x.beginPath();x.moveTo(0,y);x.lineTo(256,y);x.stroke();for(let k=(row%2)*64;k<256;k+=128){x.beginPath();x.moveTo(k,y);x.lineTo(k,y+56);x.stroke();}}
 for(let i=0;i<5;i++){const px=rand(0,200),py=rand(80,420),w=rand(24,60),h=rand(14,36);x.fillStyle='rgba(158,98,58,.55)';x.fillRect(px,py,w,h);
  x.strokeStyle='rgba(90,55,30,.5)';x.lineWidth=1;for(let yy=py+9;yy<py+h;yy+=9){x.beginPath();x.moveTo(px,yy);x.lineTo(px+w,yy);x.stroke();}}
 const g=x.createLinearGradient(0,380,0,512);g.addColorStop(0,'rgba(95,68,40,0)');g.addColorStop(1,'rgba(95,68,40,.55)');x.fillStyle=g;x.fillRect(0,0,256,512);
 x.fillStyle='rgba(150,108,66,.55)';x.fillRect(0,0,256,14);
 speck(x,256,512,5000,.14);speck(x,256,512,1500,.12,false);return c;}
function sandGroundTex(){const S=512,[c,x]=mkC(S,S);x.fillStyle='#cfb488';x.fillRect(0,0,S,S);
 for(let i=0;i<50;i++){const px=Math.random()*S,py=Math.random()*S,r=rand(30,140),g=x.createRadialGradient(px,py,0,px,py,r),d=Math.random()<.5;
  g.addColorStop(0,d?'rgba(150,115,70,.22)':'rgba(240,222,185,.2)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);}
 x.strokeStyle='rgba(130,98,60,.25)';x.lineWidth=2;for(let i=0;i<=S;i+=128){x.beginPath();x.moveTo(i,0);x.lineTo(i,S);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(S,i);x.stroke();}
 speck(x,S,S,16000,.2);speck(x,S,S,5000,.15,false);return c;}
function snowWallTex(){const [c,x]=mkC(256,512);x.fillStyle='#8f989f';x.fillRect(0,0,256,512);
 for(let i=0;i<30;i++){const px=Math.random()*256,py=Math.random()*512,r=rand(20,80),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,Math.random()<.5?'rgba(60,66,72,.2)':'rgba(200,208,214,.18)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);}
 for(let k=0;k<22;k++){const sx=Math.random()*256,sy=rand(10,300),len=rand(40,200),g=x.createLinearGradient(0,sy,0,sy+len);g.addColorStop(0,'rgba(55,50,45,.4)');g.addColorStop(1,'rgba(55,50,45,0)');x.fillStyle=g;x.fillRect(sx,sy,rand(1,3),len);}
 x.fillStyle='rgba(40,44,48,.6)';x.fillRect(0,0,3,512);x.fillRect(126,0,3,512);x.fillRect(0,250,256,3);
 for(let i=0;i<256;i+=32){x.fillStyle='#d9b12a';x.fillRect(i,452,16,18);x.fillStyle='#1d1d1d';x.fillRect(i+16,452,16,18);}
 const g=x.createLinearGradient(0,470,0,512);g.addColorStop(0,'rgba(240,245,250,0)');g.addColorStop(1,'rgba(240,245,250,.9)');x.fillStyle=g;x.fillRect(0,470,256,42);
 x.fillStyle='rgba(245,248,252,.95)';x.fillRect(0,0,256,10);
 speck(x,256,512,4000,.15);return c;}
function snowGroundTex(){const S=512,[c,x]=mkC(S,S);x.fillStyle='#e2e8ee';x.fillRect(0,0,S,S);
 for(let i=0;i<40;i++){const px=Math.random()*S,py=Math.random()*S,r=rand(20,110),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,Math.random()<.4?'rgba(120,130,140,.35)':'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);}
 x.strokeStyle='rgba(140,150,160,.3)';x.lineWidth=7;for(let k=0;k<4;k++){const y=rand(0,S);x.beginPath();x.moveTo(0,y);x.bezierCurveTo(170,y+rand(-60,60),340,y+rand(-60,60),S,y+rand(-40,40));x.stroke();}
 speck(x,S,S,9000,.1);speck(x,S,S,6000,.3,false);return c;}
// 网格地图：22×22 个 2 米格，默认全是墙，按矩形挖出通道
function cellMap(o){const g=new THREE.Group();g.visible=false;scene.add(g);const bx=[],N=22;const solid=new Uint8Array(N*N).fill(1);
 for(const [c0,r0,c1,r1] of o.open)for(let c=c0;c<=c1;c++)for(let r=r0;r<=r1;r++)solid[r*N+c]=0;
 const S=(c,r)=>c<0||r<0||c>=N||r>=N||solid[r*N+c];const X=c=>-22+2*c;
 for(let r=0;r<N;r++){let c=0;while(c<N){if(!solid[r*N+c]){c++;continue;}let e=c;while(e+1<N&&solid[r*N+e+1])e++;
   const x0=X(c),x1=X(e+1),z0=X(r),z1=z0+2,w=x1-x0,h=o.wallH+((r*7+c*13)%5)*.22;
   let vis=!S(c-1,r)||!S(e+1,r);for(let k=c;k<=e&&!vis;k++)if(!S(k,r-1)||!S(k,r+1))vis=true;
   if(vis){const m=new THREE.Mesh(uvBox(w,h,2,2,4.4),o.wallMat);m.position.set((x0+x1)/2,h/2,z0+1);m.castShadow=m.receiveShadow=true;g.add(m);
    const cap=new THREE.Mesh(boxGeo,o.capMat);cap.scale.set(w+.14,.18,2.14);cap.position.set((x0+x1)/2,h+.09,z0+1);cap.castShadow=true;g.add(cap);}
   bx.push({x0,y0:0,z0,x1,y1:h+.18,z1});c=e+1;}}
 // 门洞上方的过梁
 for(const [c0,r0,c1,r1] of o.lintels||[]){const x0=X(c0),x1=X(c1+1),z0=X(r0),z1=X(r1+1),h=o.wallH;
  const m=new THREE.Mesh(uvBox(x1-x0,h-3,z1-z0,2,4.4),o.wallMat);m.position.set((x0+x1)/2,3+(h-3)/2,(z0+z1)/2);m.castShadow=m.receiveShadow=true;g.add(m);
  bx.push({x0,y0:3,z0,x1,y1:h,z1});}
 for(const [x,z,n] of o.crates||[]){const s=1.3;for(let lv=0;lv<n;lv++){const m=new THREE.Mesh(boxGeo,o.crateMat||crateMat);m.scale.set(s,s,s);m.position.set(x,lv*s+s/2,z);m.castShadow=m.receiveShadow=true;g.add(m);}
  bx.push({x0:x-s/2,y0:0,z0:z-s/2,x1:x+s/2,y1:n*s,z1:z+s/2});}
 if(o.extra)o.extra(g,bx);
 return {group:g,boxes:bx};}
/* --- 生化工厂（生化模式专属）：68×68 米，中央三层阶梯高塔、北边两层平台、南边两座角楼，全靠楼梯上下 --- */
// 只放"摆在哪"的数据，方便单独检查寻路
function chemLayout(box,plat,stairs,rail,deco){const R=34;
 // 外墙
 box(-R-2,-R-2,R+2,-R,0,9,'wall');box(-R-2,R,R+2,R+2,0,9,'wall');box(-R-2,-R,-R,R,0,9,'wall');box(R,-R,R+2,R,0,9,'wall');
 // 中央阶梯高塔：一层 2.4 米、二层 4.8 米、塔顶 7.2 米
 plat(-13,-13,13,13,2.4);plat(-8,-8,8,8,4.8);plat(-3,-3,3,3,7.2);
 stairs(0,18,0,-1,-2,2,5,0);stairs(0,-18,0,1,-2,2,5,0);      // 地面 → 一层（南、北）
 stairs(13,0,-1,0,-2,2,5,2.4);stairs(-13,0,1,0,-2,2,5,2.4);  // 一层 → 二层（东、西）
 stairs(0,-8,0,1,-1,1,5,4.8);                                // 二层 → 塔顶（只有北边一条）
 rail(-3,2.88,3,3,7.2);rail(-3,-3,-2.88,3,7.2);rail(2.88,-3,3,3,7.2);rail(-3,-3,-1,-2.88,7.2);rail(1,-3,3,-2.88,7.2);
 // 北边：2.4 米长平台 + 4.8 米指挥台
 plat(-R,-R,R,-27,2.4);plat(-10,-R,10,-30,4.8);
 stairs(0,-22,0,-1,-24,-20,5,0);stairs(0,-22,0,-1,20,24,5,0);
 stairs(15,0,-1,0,-R,-30,5,2.4);stairs(-15,0,1,0,-R,-30,5,2.4);
 rail(-R,-27.12,-24,-27,2.4);rail(-20,-27.12,20,-27,2.4);rail(24,-27.12,R,-27,2.4);rail(-10,-30.12,10,-30,4.8);
 // 南边两座角楼：2.4 米一层 + 4.8 米楼顶
 for(const s of [-1,1]){const X=(a,b)=>[Math.min(s*a,s*b),Math.max(s*a,s*b)];
  const [a0,a1]=X(22,R),[u0,u1]=X(22,R);plat(a0,22,a1,R,2.4);plat(u0,29,u1,R,4.8);
  const [g0,g1]=X(26,30);stairs(0,17,0,1,g0,g1,5,0);
  const [t0,t1]=X(22,26);stairs(0,24,0,1,t0,t1,5,2.4);
  const [r0,r1]=X(30,R),[r2,r3]=X(22,26);rail(r0,22,r1,22.12,2.4);rail(r2,22,r3,22.12,2.4);
  const [e0,e1]=X(22,22.12);rail(e0,22,e1,29,2.4);rail(e0,29,e1,R,4.8);
  const [n0,n1]=X(26,R);rail(n0,29,n1,29.12,4.8);}
 // 地面掩体：储罐、集装箱、木箱
 for(const [x,z] of [[-26,-5],[-26,5],[26,-5],[26,5]]){box(x-2,z-2,x+2,z+2,0,6.5,null);deco('tank',x,z);}
 for(const [x0,z0,x1,z1] of [[-20,10,-17.4,16],[17.4,10,20,16],[-6,-25.6,0,-23],[4,-25.6,10,-23],[-31,-16,-25,-13.4],[25,-16,31,-13.4]])box(x0,z0,x1,z1,0,2.6,'cont');
 for(const [x,z,n] of [[-16,22,1],[16,22,2],[-10,28,1],[10,28,1],[-30,-10,2],[30,-10,1],[-16,-20,1],[16,-20,2],[0,29,1],[-8,18,1],[8,18,1]])box(x-.65,z-.65,x+.65,z+.65,0,1.3*n,'crate',false,n);
 for(const [x,z] of [[-18,-8],[18,-8],[-18,19],[18,19],[-29,12],[29,12]]){box(x-.12,z-.12,x+.12,z+.12,0,5,null);deco('lamp',x,z);}
 return {R,
  hs:[[0,22],[-3,22],[3,22],[-6,22],[6,22],[0,24.5],[-3,24.5],[3,24.5],[-6,24.5],[6,24.5]],
  zsp:[[-30,0],[30,0],[0,31.5],[-30,-21],[30,-21],[-14,31],[14,31],[0,-24]],
  camp:{tower:[[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5],[0,.5]],ring:[[-6,-6],[6,-6],[-6,6],[6,6],[0,6]],
   deck:[[-6,-32.5],[0,-32.5],[6,-32.5],[-3,-33],[3,-33]],sw:[[-31,31.5],[-28,32.5],[-33,31]],se:[[31,31.5],[28,32.5],[33,31]]}};}
function concreteTex(){const S=256,[c,x]=mkC(S,S);x.fillStyle='#71746f';x.fillRect(0,0,S,S);
 for(let i=0;i<30;i++){const px=Math.random()*S,py=Math.random()*S,r=rand(20,80),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,Math.random()<.5?'rgba(40,42,40,.25)':'rgba(170,175,168,.18)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);}
 x.fillStyle='rgba(28,30,28,.6)';x.fillRect(0,0,S,3);x.fillRect(0,0,3,S);x.fillRect(0,127,S,2);
 for(let k=0;k<8;k++){const sx=Math.random()*S,sy=rand(0,120),len=rand(40,130),g=x.createLinearGradient(0,sy,0,sy+len);g.addColorStop(0,'rgba(90,200,70,.35)');g.addColorStop(1,'rgba(90,200,70,0)');x.fillStyle=g;x.fillRect(sx,sy,rand(2,5),len);}
 speck(x,S,S,5000,.16);speck(x,S,S,1500,.1,false);return c;}
function chemWallTex(){const [c,x]=mkC(256,512);x.fillStyle='#4b4f4b';x.fillRect(0,0,256,512);
 for(let i=0;i<30;i++){const px=Math.random()*256,py=Math.random()*512,r=rand(20,90),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,Math.random()<.5?'rgba(20,22,20,.3)':'rgba(140,150,140,.15)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);}
 x.fillStyle='rgba(20,22,20,.7)';x.fillRect(0,0,3,512);x.fillRect(126,0,3,512);x.fillRect(0,250,256,3);
 for(let i=0;i<256;i+=32){x.fillStyle='#d9b12a';x.fillRect(i,400,16,20);x.fillStyle='#161616';x.fillRect(i+16,400,16,20);}
 for(let k=0;k<12;k++){const sx=Math.random()*256,sy=rand(0,300),len=rand(60,220),g=x.createLinearGradient(0,sy,0,sy+len);g.addColorStop(0,'rgba(100,230,80,.45)');g.addColorStop(1,'rgba(100,230,80,0)');x.fillStyle=g;x.fillRect(sx,sy,rand(2,6),len);}
 speck(x,256,512,6000,.16);return c;}
function chemGroundTex(){const S=512,[c,x]=mkC(S,S);x.fillStyle='#323532';x.fillRect(0,0,S,S);
 for(let i=0;i<50;i++){const px=Math.random()*S,py=Math.random()*S,r=rand(30,120),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,Math.random()<.5?'rgba(15,16,15,.35)':'rgba(90,95,90,.18)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);}
 for(let i=0;i<7;i++){const px=Math.random()*S,py=Math.random()*S,r=rand(18,50),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(90,220,70,.45)');g.addColorStop(.7,'rgba(60,160,50,.25)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.ellipse(px,py,r,r*.6,Math.random()*3,0,7);x.fill();}
 x.fillStyle='rgba(220,180,40,.55)';for(let k=0;k<S;k+=48)x.fillRect(k,250,26,6);
 speck(x,S,S,16000,.22);speck(x,S,S,4000,.12,false);return c;}
function noDigRect(x0,z0,x1,z1){if(!NOMASK)return;const i0=Math.max(0,Math.floor((x0+HF_H)/HF_C)),i1=Math.min(HF_N,Math.ceil((x1+HF_H)/HF_C)),j0=Math.max(0,Math.floor((z0+HF_H)/HF_C)),j1=Math.min(HF_N,Math.ceil((z1+HF_H)/HF_C));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)NOMASK[j*HF_W+i]=1;}
function noDigBuild(M){NOMASK=null;if(!M.protect)return;NOMASK=new Uint8Array(HF_W*HF_W);for(const b of boxes){if(b.y1<.25||b.y0>1.6)continue;const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;if(!(b.walk||b.y1>=3||FLAGS.some(f=>Math.hypot(f.x-cx,f.z-cz)<9)))continue;noDigRect(b.x0-1.2,b.z0-1.2,b.x1+1.2,b.z1+1.2);}for(const f of FLAGS)noDigRect(f.x-4.5,f.z-4.5,f.x+4.5,f.z+4.5);if(M.bars)for(const b of M.bars)noDigRect(-110,b.zc-7.5,110,b.zc+7.5);}
function hfAt(x,z){let u=(x+HF_H)/HF_C,v=(z+HF_H)/HF_C;if(u<0)u=0;else if(u>HF_N-.001)u=HF_N-.001;if(v<0)v=0;else if(v>HF_N-.001)v=HF_N-.001;
 const i=u|0,j=v|0,fu=u-i,fv=v-j,k=j*HF_W+i;return (HFD[k]*(1-fu)+HFD[k+1]*fu)*(1-fv)+(HFD[k+HF_W]*(1-fu)+HFD[k+HF_W+1]*fu)*fv;}
function hfBlock(a,dx,dy,dz,len){const n=Math.ceil(len/.5);for(let k=1;k<n;k++){const t=k/n;if(a.y+dy*t<hfAt(a.x+dx*t,a.z+dz*t)-.02)return true;}return false;}
function hfRay(o,d,max){let prev=0;for(let t=.25;t<max;t+=.25){if(o.y+d.y*t<hfAt(o.x+d.x*t,o.z+d.z*t)){let lo=prev,hi=t;for(let k=0;k<5;k++){const m=(lo+hi)/2;if(o.y+d.y*m<hfAt(o.x+d.x*m,o.z+d.z*m))hi=m;else lo=m;}return hi;}prev=t;}return 1e9;}
function hfMark(i0,j0,i1,j1){if(!hfDirty)hfDirty=[i0,j0,i1,j1];else{hfDirty[0]=Math.min(hfDirty[0],i0);hfDirty[1]=Math.min(hfDirty[1],j0);hfDirty[2]=Math.max(hfDirty[2],i1);hfDirty[3]=Math.max(hfDirty[3],j1);}}
function hfDig(x,z,r,amt,minH){const i0=Math.max(0,Math.floor((x-r+HF_H)/HF_C)),i1=Math.min(HF_N,Math.ceil((x+r+HF_H)/HF_C)),j0=Math.max(0,Math.floor((z-r+HF_H)/HF_C)),j1=Math.min(HF_N,Math.ceil((z+r+HF_H)/HF_C));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot(-HF_H+i*HF_C-x,-HF_H+j*HF_C-z);if(d>=r)continue;if(NOMASK&&NOMASK[j*HF_W+i])continue;if(NODIG&&NODIG.some(q=>-HF_H+i*HF_C>q[0]&&-HF_H+i*HF_C<q[2]&&-HF_H+j*HF_C>q[1]&&-HF_H+j*HF_C<q[3]))continue;let f=1-d/r;f=f*f*(3-2*f);const k=j*HF_W+i;HFD[k]=Math.max(minH,HFD[k]-amt*f);}
 hfMark(i0,j0,i1,j1);}
function hfFlush(){if(!hfDirty||!hfPos)return;const [i0,j0,i1,j1]=hfDirty;hfDirty=null;const p=hfPos.array,n=hfNor.array;
 for(let j=Math.max(0,j0-1);j<=Math.min(HF_N,j1+1);j++)for(let i=Math.max(0,i0-1);i<=Math.min(HF_N,i1+1);i++){const k=j*HF_W+i;p[k*3+1]=HFD[k];
  const hl=HFD[j*HF_W+Math.max(0,i-1)],hr=HFD[j*HF_W+Math.min(HF_N,i+1)],hu=HFD[Math.max(0,j-1)*HF_W+i],hd=HFD[Math.min(HF_N,j+1)*HF_W+i];
  const nx=(hl-hr)/(2*HF_C),nz=(hu-hd)/(2*HF_C),l=Math.hypot(nx,1,nz);n[k*3]=nx/l;n[k*3+1]=1/l;n[k*3+2]=nz/l;}
 hfPos.needsUpdate=true;hfNor.needsUpdate=true;navDirtyT=Game.t||1e-3;}
