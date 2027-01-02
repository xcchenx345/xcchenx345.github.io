'use strict';
function sunFollow(){const h=sun.shadow.camera.right,ms=sun.shadow.mapSize.x||1024,ts=2*h/ms,c=camera.position,x=Math.round(c.x/ts)*ts,z=Math.round(c.z/ts)*ts;
 sun.target.position.set(x,0,z);sun.position.set(x+SUN_DIR.x*60,SUN_DIR.y*60,z+SUN_DIR.z*60);sun.target.updateMatrixWorld();}
function bakeSkyCube(){const U=skyMat.uniforms,S=GQ>=3?256:64,T=U.top.value,M=U.mid.value,H=U.hor.value,G=U.gnd.value,C=U.sunC.value,sd=U.sunDir.value;
 const d=new V3(),c=new V3(),faces=[];
 for(let f=0;f<6;f++){const cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d'),img=x.createImageData(S,S),px=img.data;
  for(let yy=0;yy<S;yy++)for(let xx=0;xx<S;xx++){const u=2*(xx+.5)/S-1,v=2*(yy+.5)/S-1;
   switch(f){case 0:d.set(1,-v,-u);break;case 1:d.set(-1,-v,u);break;case 2:d.set(u,1,v);break;case 3:d.set(u,-1,-v);break;case 4:d.set(u,-v,1);break;default:d.set(-u,-v,-1);}
   d.normalize();d.x=-d.x; // three.js 采样 CubeTexture 时会把 x 翻过来，这里先翻回去
   const h=d.y;
   if(h>0)c.copy(H).lerp(M,sstep(0,.18,h)).lerp(T,sstep(.12,.7,h));else c.copy(H).lerp(G,sstep(0,-.12,h));
   const s=Math.max(d.dot(sd),0),p60=Math.pow(s,60)*.5,disc=sstep(.9994,.9998,s)*2;
   c.addScaledVector(C,Math.pow(s,6)*.45);c.x+=p60+disc;c.y+=p60*.8+disc*.95;c.z+=p60*.55+disc*.85;
   const i=(yy*S+xx)*4;px[i]=sky8(c.x);px[i+1]=sky8(c.y);px[i+2]=sky8(c.z);px[i+3]=255;}
  x.putImageData(img,0,0);faces.push(cv);}
 const t=new THREE.CubeTexture(faces);t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;return t;}
/* ---------------- procedural textures ---------------- */
function mkC(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];}
function tex(c,rx=1,ry=1,srgb=true){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=maxAniso;return t;}
function speck(x,w,h,n,a,dark=true){for(let i=0;i<n;i++){const v=dark?0:255;x.fillStyle=`rgba(${v},${v},${v},${Math.random()*a})`;x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2);}}
function rustSpots(x,w,h,n){for(let i=0;i<n;i++){const px=Math.random()*w,py=Math.random()*h,r=rand(2,16);const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(105,52,24,.65)');g.addColorStop(1,'rgba(105,52,24,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);}}
function containerSide(base,brand){
 const [c,x]=mkC(512,256);x.fillStyle=base;x.fillRect(0,0,512,256);
 for(let i=0;i<512;i+=22){const g=x.createLinearGradient(i,0,i+22,0);
  g.addColorStop(0,'rgba(0,0,0,.30)');g.addColorStop(.18,'rgba(255,255,255,.13)');g.addColorStop(.45,'rgba(255,255,255,.04)');g.addColorStop(.62,'rgba(0,0,0,.04)');g.addColorStop(.85,'rgba(0,0,0,.18)');g.addColorStop(1,'rgba(0,0,0,.32)');
  x.fillStyle=g;x.fillRect(i,0,22,256);}
 for(let k=0;k<46;k++){const sx=Math.random()*512,sy=rand(0,60),len=rand(30,190),g=x.createLinearGradient(0,sy,0,sy+len);
  g.addColorStop(0,'rgba(98,48,22,.55)');g.addColorStop(1,'rgba(98,48,22,0)');x.fillStyle=g;x.fillRect(sx,sy,rand(1,3.5),len);}
 rustSpots(x,512,256,30);
 const dg=x.createLinearGradient(0,150,0,256);dg.addColorStop(0,'rgba(45,35,25,0)');dg.addColorStop(1,'rgba(45,35,25,.6)');x.fillStyle=dg;x.fillRect(0,0,512,256);
 x.fillStyle='rgba(20,18,16,.55)';x.fillRect(0,0,512,9);x.fillRect(0,247,512,9);x.fillRect(0,0,9,256);x.fillRect(503,0,9,256);
 const code=PREFIX[(Math.random()*PREFIX.length)|0]+' '+String((Math.random()*899999+100000)|0)+' '+((Math.random()*9)|0);
 x.font='bold 21px monospace';x.fillStyle='rgba(238,236,228,.82)';x.fillText(code,330,42);
 x.font='bold 13px monospace';x.fillText('45G1   MGW 30480 KG',330,62);x.fillText('TARE  3750 KG',330,78);
 if(brand){let fs=74;x.font='italic 900 '+fs+'px Impact,"Arial Black",sans-serif';const w=x.measureText(brand).width;if(w>290){fs=Math.floor(fs*290/w);x.font='italic 900 '+fs+'px Impact,"Arial Black",sans-serif';}
  x.save();x.translate(26,168);x.lineJoin='round';x.lineWidth=7;x.strokeStyle='rgba(20,16,12,.55)';x.strokeText(brand,0,0);x.fillStyle='rgba(244,240,228,.92)';x.fillText(brand,0,0);
  x.fillStyle='rgba(244,240,228,.7)';x.fillRect(0,12,Math.min(290,w),4);x.restore();}
 speck(x,512,256,2600,.18);speck(x,512,256,900,.1,false);
 for(let i=0;i<14;i++){x.strokeStyle='rgba(230,225,215,.18)';x.lineWidth=1;x.beginPath();const sx=Math.random()*512,sy=Math.random()*256;x.moveTo(sx,sy);x.lineTo(sx+rand(-40,40),sy+rand(-6,6));x.stroke();}
 return c;
}
function containerDoor(base){
 const [c,x]=mkC(256,256);x.fillStyle=base;x.fillRect(0,0,256,256);
 for(let i=0;i<256;i+=12){x.fillStyle='rgba(0,0,0,.12)';x.fillRect(i,0,3,256);x.fillStyle='rgba(255,255,255,.07)';x.fillRect(i+4,0,2,256);}
 x.fillStyle='rgba(15,12,10,.7)';x.fillRect(126,10,4,236);
 x.fillStyle='rgba(15,12,10,.6)';x.fillRect(0,0,256,10);x.fillRect(0,246,256,10);x.fillRect(0,0,10,256);x.fillRect(246,0,10,256);
 for(const rx of [40,92,164,216]){x.fillStyle='#6c6a66';x.fillRect(rx,14,6,228);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(rx+6,14,2,228);x.fillStyle='#7a7873';x.fillRect(rx-6,120,18,8);}
 rustSpots(x,256,256,26);speck(x,256,256,1500,.2);
 return c;
}
function groundTex(){
 const S=1024,[c,x]=mkC(S,S);x.fillStyle='#8b8880';x.fillRect(0,0,S,S);
 for(let i=0;i<60;i++){const px=Math.random()*S,py=Math.random()*S,r=rand(40,200),g=x.createRadialGradient(px,py,0,px,py,r);const d=Math.random()<.5;
  g.addColorStop(0,d?'rgba(60,58,52,.18)':'rgba(170,165,155,.14)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);}
 for(let i=0;i<10;i++){const px=Math.random()*S,py=Math.random()*S,r=rand(15,60),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(25,22,20,.5)');g.addColorStop(1,'rgba(25,22,20,0)');x.fillStyle=g;x.beginPath();x.ellipse(px,py,r,r*rand(.5,1),Math.random()*3,0,7);x.fill();}
 speck(x,S,S,40000,.22);speck(x,S,S,14000,.12,false);
 x.strokeStyle='rgba(40,38,34,.75)';x.lineWidth=3;for(let i=0;i<=S;i+=256){x.beginPath();x.moveTo(i,0);x.lineTo(i,S);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(S,i);x.stroke();}
 x.strokeStyle='rgba(35,32,30,.6)';x.lineWidth=1.2;
 for(let k=0;k<26;k++){let px=Math.random()*S,py=Math.random()*S;x.beginPath();x.moveTo(px,py);for(let s=0;s<14;s++){px+=rand(-14,14);py+=rand(-14,14);x.lineTo(px,py);}x.stroke();}
 return c;
}
function crateTex(){const [c,x]=mkC(256,256);x.fillStyle='#8c6a43';x.fillRect(0,0,256,256);
 for(let i=0;i<256;i+=42){x.fillStyle=`rgba(${rand(60,120)|0},${rand(40,80)|0},20,.25)`;x.fillRect(0,i,256,40);x.fillStyle='rgba(30,20,10,.55)';x.fillRect(0,i+40,256,2);}
 for(let i=0;i<300;i++){x.strokeStyle='rgba(50,32,15,.18)';x.beginPath();const y=Math.random()*256;x.moveTo(0,y);x.bezierCurveTo(80,y+rand(-3,3),170,y+rand(-3,3),256,y+rand(-2,2));x.stroke();}
 x.fillStyle='#6b4e2f';x.fillRect(0,0,256,22);x.fillRect(0,234,256,22);x.fillRect(0,0,22,256);x.fillRect(234,0,22,256);
 x.save();x.translate(128,128);x.rotate(Math.PI/4);x.fillRect(-170,-11,340,22);x.restore();
 x.font='bold 22px monospace';x.fillStyle='rgba(20,15,10,.6)';x.fillText('FRAGILE',80,70);
 speck(x,256,256,1500,.2);return c;}
function addBox(x0,y0,z0,x1,y1,z1){boxes.push({x0,y0,z0,x1,y1,z1});}
function paintLine(x,z,w,d){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),lineMat);m.rotation.x=-Math.PI/2;m.position.set(x,0.005,z);m.receiveShadow=true;WORLD.add(m);}
function container(x,z,alongZ,level,ci){
 const ms=containerMats[ci%containerMats.length];
 const m=new THREE.Mesh(contGeo,[ms.door,ms.door,ms.side,ms.side,ms.side,ms.side]);
 m.position.set(x,level*CH+CH/2,z);if(alongZ)m.rotation.y=Math.PI/2;
 m.castShadow=m.receiveShadow=true;WORLD.add(m);
 const hx=(alongZ?CW:CL)/2,hz=(alongZ?CL:CW)/2;
 addBox(x-hx,level*CH,z-hz,x+hx,level*CH+CH,z+hz);
 if(level===0&&Math.abs(x)<20&&Math.abs(z)<20){const ox=hx+.3,oz=hz+.3,t=.12;
  paintLine(x,z-oz,ox*2,t);paintLine(x,z+oz,ox*2,t);paintLine(x-ox,z,t,oz*2);paintLine(x+ox,z,t,oz*2);}
}
function crate(x,z,level,s=1.05){const m=new THREE.Mesh(boxGeo,crateMat);m.scale.set(s,s,s);m.position.set(x,level*s+s/2,z);m.rotation.y=0;m.castShadow=m.receiveShadow=true;WORLD.add(m);addBox(x-s/2,level*s,z-s/2,x+s/2,level*s+s,z+s/2);}
function drums(x,z){const pts=[[0,0],[.62,0],[.31,.55],[-.31,.55]];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
 for(const [dx,dz] of pts){const m=new THREE.Mesh(drumGeo,drumMats[(Math.random()*3)|0]);m.position.set(x+dx,.44,z+dz);m.castShadow=m.receiveShadow=true;WORLD.add(m);
  x0=Math.min(x0,x+dx-.3);x1=Math.max(x1,x+dx+.3);z0=Math.min(z0,z+dz-.3);z1=Math.max(z1,z+dz+.3);}
 addBox(x0,0,z0,x1,.88,z1);}
function wallRun(alongZ,fixed){for(let s=-21;s<=21;s+=6){for(let lv=0;lv<2;lv++){const x=alongZ?fixed:s,z=alongZ?s:fixed;container(x,z,alongZ,lv,(ci++)*3);}}}
// distant gantry cranes and stacks for silhouette
function crane(x,z,rot){const g=new THREE.Group();const legH=34;
 for(const [lx,lz] of [[-8,-6],[8,-6],[-8,6],[8,6]]){const l=new THREE.Mesh(boxGeo,darkSteel);l.scale.set(1.1,legH,1.1);l.position.set(lx,legH/2,lz);g.add(l);}
 const beam=new THREE.Mesh(boxGeo,darkSteel);beam.scale.set(2,2.2,46);beam.position.set(0,legH+1,8);g.add(beam);
 const cab=new THREE.Mesh(boxGeo,new THREE.MeshStandardMaterial({color:lin(0x9b8a3a),roughness:.6}));cab.scale.set(4,3,5);cab.position.set(0,legH-2.5,2);g.add(cab);
 for(const lz of [-6,6]){const t=new THREE.Mesh(boxGeo,darkSteel);t.scale.set(17,1.2,1.2);t.position.set(0,legH,lz);g.add(t);}
 g.position.set(x,0,z);g.rotation.y=rot;WORLD.add(g);}
/* ---------------- collision helpers ---------------- */
function rayAABB(ox,oy,oz,dx,dy,dz,b){
 let tmin=-Infinity,tmax=Infinity,ax=-1,sg=0,t1,t2,s;
 if(Math.abs(dx)<1e-9){if(ox<b.x0||ox>b.x1)return null;}else{t1=(b.x0-ox)/dx;t2=(b.x1-ox)/dx;s=-1;if(t1>t2){const k=t1;t1=t2;t2=k;s=1;}if(t1>tmin){tmin=t1;ax=0;sg=s;}if(t2<tmax)tmax=t2;}
 if(Math.abs(dy)<1e-9){if(oy<b.y0||oy>b.y1)return null;}else{t1=(b.y0-oy)/dy;t2=(b.y1-oy)/dy;s=-1;if(t1>t2){const k=t1;t1=t2;t2=k;s=1;}if(t1>tmin){tmin=t1;ax=1;sg=s;}if(t2<tmax)tmax=t2;}
 if(Math.abs(dz)<1e-9){if(oz<b.z0||oz>b.z1)return null;}else{t1=(b.z0-oz)/dz;t2=(b.z1-oz)/dz;s=-1;if(t1>t2){const k=t1;t1=t2;t2=k;s=1;}if(t1>tmin){tmin=t1;ax=2;sg=s;}if(t2<tmax)tmax=t2;}
 if(tmax<tmin||tmax<0||tmin<0)return null;return {t:tmin,ax,sg};
}
function railBoxes(){if(!RAIL_ON||!RAIL.bars)return RB0;const L=[];for(const B of RAIL.bars){if(B.state!=='run'||!B.tr)continue;const x0=B.dir>0?B.hx-RK.BODY:B.hx;L.push({x0,x1:x0+RK.BODY,y0:.3,y1:4.5,z0:B.tr.z-1.65,z1:B.tr.z+1.65});}return L;}
function onTrain(p){for(const b of railBoxes())if(p.x>b.x0-.3&&p.x<b.x1+.3&&p.z>b.z0-.3&&p.z<b.z1+.3&&p.y<b.y1+.3)return true;return false;}
function segBlocked(a,b){const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,len=Math.hypot(dx,dy,dz);
 for(const bx of boxes){const r=rayAABB(a.x,a.y,a.z,dx/len,dy/len,dz/len,bx);if(r&&r.t<len)return true;}
 for(const bx of railBoxes()){const r=rayAABB(a.x,a.y,a.z,dx/len,dy/len,dz/len,bx);if(r&&r.t<len)return true;}if(SNOWF)return hfBlock(a,dx,dy,dz,len);return false;}
function moveCircle(p,r,h,dx,dz,step){
 const res=(axis,d)=>{const o0=axis===0?p.x:p.z;if(axis===0)p.x+=d;else p.z+=d;
  if(SNOWF&&hfAt(p.x,p.z)>p.y+step+.02){if(axis===0)p.x=o0;else p.z=o0;return;}
  for(const b of boxes){if(b.y1<=p.y+step||b.y0>=p.y+h)continue;
   if(p.x+r>b.x0&&p.x-r<b.x1&&p.z+r>b.z0&&p.z-r<b.z1){
    if(axis===0)p.x=d>0?b.x0-r-1e-4:b.x1+r+1e-4;else p.z=d>0?b.z0-r-1e-4:b.z1+r+1e-4;}}};
 if(dx)res(0,dx);if(dz)res(2,dz);
}
function groundAt(x,z,r,y,step){let g=SNOWF?hfAt(x,z):0;for(const b of boxes){if(x+r>b.x0&&x-r<b.x1&&z+r>b.z0&&z-r<b.z1&&b.y1<=y+step&&b.y1>g)g=b.y1;}return g;}
// 每格的地面高度 = 盖在格子中心上最高的可走平台；平台上方有挡头的东西才算堵
function rebuildNav(){blocked.fill(0);NAVH.fill(0);
 if(SNOWF)for(let i=0;i<GN;i++)for(let j=0;j<GN;j++)NAVH[i*GN+j]=hfAt(GO+i+.5,GO+j+.5);
 const rg=(b,m)=>[Math.max(0,Math.floor(b.x0-GO-m)),Math.min(GN-1,Math.ceil(b.x1-GO+m)),Math.max(0,Math.floor(b.z0-GO-m)),Math.min(GN-1,Math.ceil(b.z1-GO+m))];
 for(const b of boxes)if(b.walk){const [i0,i1,j0,j1]=rg(b,0);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const cx=GO+i+.5,cz=GO+j+.5;if(cx>b.x0&&cx<b.x1&&cz>b.z0&&cz<b.z1&&b.y1>NAVH[i*GN+j])NAVH[i*GN+j]=b.y1;}}
 for(const b of boxes){const [i0,i1,j0,j1]=rg(b,.5);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const cx=GO+i+.5,cz=GO+j+.5,f=NAVH[i*GN+j];
  if(b.y1>f+.55&&b.y0<f+1.6&&cx+.46>b.x0&&cx-.46<b.x1&&cz+.46>b.z0&&cz-.46<b.z1)blocked[i*GN+j]=1;}}}
function updateFlow(target){flow.fill(1e9);const [si,sj]=cellOf(target);let h=0,t=0;flow[si*GN+sj]=0;Q[t++]=si*GN+sj;
 while(h<t){const c=Q[h++],i=(c/GN)|0,j=c%GN,d=flow[c]+1;
  if(i>0&&!blocked[c-GN]&&flow[c-GN]>d&&NAVH[c]-NAVH[c-GN]<=.6){flow[c-GN]=d;Q[t++]=c-GN;}
  if(i<GN-1&&!blocked[c+GN]&&flow[c+GN]>d&&NAVH[c]-NAVH[c+GN]<=.6){flow[c+GN]=d;Q[t++]=c+GN;}
  if(j>0&&!blocked[c-1]&&flow[c-1]>d&&NAVH[c]-NAVH[c-1]<=.6){flow[c-1]=d;Q[t++]=c-1;}
  if(j<GN-1&&!blocked[c+1]&&flow[c+1]>d&&NAVH[c]-NAVH[c+1]<=.6){flow[c+1]=d;Q[t++]=c+1;}}}
function flowDir(p,out){const [i,j]=cellOf(p);let best=flow[i*GN+j],bi=-1,bj=-1;
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const ni=i+a,nj=j+b;if(ni<0||nj<0||ni>=GN||nj>=GN)continue;
  if(blocked[ni*GN+nj]||NAVH[ni*GN+nj]-NAVH[i*GN+j]>.6)continue;if(a&&b&&(blocked[(i+a)*GN+j]||blocked[i*GN+j+b]||NAVH[ni*GN+nj]!==NAVH[i*GN+j]))continue;
  const v=flow[ni*GN+nj]+(a&&b?.41:0);if(v<best){best=v;bi=ni;bj=nj;}}
 if(bi<0)return false;out.set(GO+bi+.5-p.x,0,GO+bj+.5-p.z).normalize();return true;}
function initAudio(){
 if(A.ctx){A.ctx.resume();return;}
 const ctx=new (window.AudioContext||window.webkitAudioContext)();A.ctx=ctx;
 const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=5;comp.attack.value=.002;comp.release.value=.22;comp.connect(ctx.destination);
 A.master=ctx.createGain();A.master.gain.value=+$('vol').value;A.master.connect(comp);
 // impulse: diffuse tail plus early slap-back from steel container walls
 const len=ctx.sampleRate*2.4,ir=ctx.createBuffer(2,len,ctx.sampleRate);
 for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++){d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)*.55;}
  for(const [tm,g] of [[.018,.7],[.041,.5],[.066,.42],[.093,.3],[.13,.22],[.19,.15]]){const k=(tm*(1+ch*.07)*ctx.sampleRate)|0;for(let q=0;q<60;q++)d[k+q]+=(Math.random()*2-1)*g*(1-q/60);}}
 A.rev=ctx.createConvolver();A.rev.buffer=ir;const rg=ctx.createGain();rg.gain.value=.42;A.rev.connect(rg);rg.connect(A.master);
 const nb=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;A.noise=nb;
 const bb=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),bd=bb.getChannelData(0);let last=0;for(let i=0;i<bd.length;i++){last=(last+.02*(Math.random()*2-1))/1.02;bd[i]=last*3.5;}A.brown=bb;
 // ambient harbour wind
 const w=ctx.createBufferSource();w.buffer=bb;w.loop=true;const wl=ctx.createBiquadFilter();wl.type='lowpass';wl.frequency.value=420;
 A.wind=ctx.createGain();A.wind.gain.value=.07;w.connect(wl);wl.connect(A.wind);A.wind.connect(A.master);w.start();
 A.nextHorn=ctx.currentTime+18;A.nextBeat=0;
}
function G(v=1){const g=A.ctx.createGain();g.gain.value=v;return g;}
function F(type,f,q=.7){const b=A.ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b;}
function env(g,t,a,p,d){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);}
function nz(t,dur,rate=1){const s=A.ctx.createBufferSource();s.buffer=A.noise;s.playbackRate.value=rate;s.start(t,Math.random()*1.5);s.stop(t+dur);return s;}
function brn(t,dur){const s=A.ctx.createBufferSource();s.buffer=A.brown;s.start(t,Math.random()*3.5);s.stop(t+dur);return s;}
function osc(type,f,t,dur){const o=A.ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.start(t);o.stop(t+dur);return o;}
function dest(pos,wet=.25){const ctx=A.ctx,inp=G();
 if(ctx.state==='suspended')ctx.resume();
 if(pos&&A.act>34&&pos.distanceTo(LP)>10)return inp; // 战斗太激烈时先丢掉远处的声音，免得声音线程过载整个哑掉
 A.act++;setTimeout(()=>{A.act--;},1500);
 if(!pos){inp.connect(A.master);const s=G(wet);inp.connect(s);s.connect(A.rev);return inp;}
 const d=pos.distanceTo(LP);const air=F('lowpass',clamp(20000/(1+d*.09),900,20000));
 const p=ctx.createPanner();p.panningModel=d>14?'equalpower':'HRTF';p.distanceModel='inverse';p.refDistance=2.5;p.rolloff=1;p.rolloffFactor=1.05;p.maxDistance=300;
 if(p.positionX){p.positionX.value=pos.x;p.positionY.value=pos.y;p.positionZ.value=pos.z;}else p.setPosition(pos.x,pos.y,pos.z);
 inp.connect(air);air.connect(p);p.connect(A.master);if(d<45){const s=G(clamp(wet+d*.02,0,.9));air.connect(s);s.connect(A.rev);}return inp;}
function partials(o,t,fs,gain,dec){fs.forEach((f,i)=>{const s=osc('sine',f*rand(.97,1.03),t,dec+.05),g=G();s.connect(g);g.connect(o);env(g,t,.001,gain/(1+i*.6),dec*(1-i*.12));});}
function updateListener(){if(!A.ctx)return;const l=A.ctx.listener,p=camera.getWorldPosition(LP),f=new V3(0,0,-1).applyQuaternion(camera.quaternion);
 if(l.positionX){l.positionX.value=p.x;l.positionY.value=p.y;l.positionZ.value=p.z;l.forwardX.value=f.x;l.forwardY.value=f.y;l.forwardZ.value=f.z;l.upX.value=0;l.upY.value=1;l.upZ.value=0;}
 else{l.setPosition(p.x,p.y,p.z);l.setOrientation(f.x,f.y,f.z,0,1,0);}}
/* ---------------- effects ---------------- */
function glowTex(stops){const [c,x]=mkC(64,64);const g=x.createRadialGradient(32,32,0,32,32,32);stops.forEach(([o,col])=>g.addColorStop(o,col));x.fillStyle=g;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);return t;}
function spark(p,n,dir,col){for(let k=0;k<n;k++){const o=sparks[si++%sparks.length];o.s.visible=true;o.s.position.copy(p);o.v.set(rand(-1,1),rand(-.3,1.4),rand(-1,1)).normalize().multiplyScalar(rand(2,7));if(dir)o.v.addScaledVector(dir,3);o.life=rand(.12,.3);o.s.scale.setScalar(rand(.05,.11));o.s.material.color.copy(col||lin(0xffffff));}}
function puff(p,size,life,v,col){if(GQ>=3){size*=1.25;life*=1.5;}const o=puffs[pi++%PUFFN];o.s.visible=true;o.s.position.copy(p);o.v.copy(v||new V3(0,.4,0));o.life=o.max=life;o.grow=size;o.s.scale.setScalar(size*.3);o.s.material.opacity=.8;o.s.material.color.copy(col||lin(0xbdb5a8));o.s.material.rotation=Math.random()*6;}
function hole(p,n){if(PUSH&&puShot(p))return;if(onTrain(p))return;if(SNOWF&&n.y>.7&&Math.abs(p.y-hfAt(p.x,p.z))<.25){hfDig(p.x,p.z,.45,.1,-3);snowChunks(p,2);}const m=holes[hi++%holes.length];m.visible=true;m.position.copy(p).addScaledVector(n,.01);m.lookAt(p.clone().add(n));m.rotation.z=Math.random()*6;m.scale.setScalar(rand(.8,1.3));}
function bloodDecal(p,n,size,pool){if(onTrain(p))return;const m=BLD[bldI++%BLD.length];m.visible=true;m.position.copy(p).addScaledVector(n,.012+(bldI%7)*.0008);m.lookAt(p.clone().add(n));m.rotation.z=Math.random()*6.28;
 m.material.opacity=pool?.92:rand(.75,.95);m.userData.tg=size;if(pool){m.userData.grow=1;m.scale.setScalar(size*.15);}else{m.userData.grow=0;m.scale.setScalar(size);}}
function bloodAt(x,y,z,size,pool){const h=hitscan(new V3(x,y+1.4,z),BLOOD_DN,5);if(h.p&&h.n&&(h.type==='ground'||h.type==='world'))bloodDecal(h.p,h.n,size,pool);}
function bloodHit(p,dir,n){if(!GORE)return;spark(p,n,dir?dir.clone().negate():null,BLC2);
 for(let k=0;k<2;k++)puff(p.clone().add(new V3(rand(-.1,.1),rand(-.1,.1),rand(-.1,.1))),rand(.55,.95),rand(.5,.9),new V3(rand(-.4,.4),rand(.1,.6),rand(-.4,.4)).addScaledVector(dir||new V3(),.8),BLC);
 if(dir){const h=hitscan(p.clone().addScaledVector(dir,.3),dir,7);if(h.p&&h.n&&(h.type==='ground'||h.type==='world'))bloodDecal(h.p,h.n,rand(.45,1.0));}
 bloodAt(p.x+rand(-.6,.6),p.y,p.z+rand(-.6,.6),rand(.35,.8));}
function bloodDeath(c,dir){if(!GORE)return;
 for(let k=0;k<7;k++)puff(c.clone().add(new V3(rand(-.5,.5),rand(-.7,.4),rand(-.5,.5))),rand(1.3,2.3),rand(1.0,1.8),new V3(rand(-.9,.9),rand(.3,1.3),rand(-.9,.9)),BLC);
 spark(c,36,null,BLC2);
 bloodAt(c.x,c.y,c.z,rand(2.2,2.8),true);
 for(let k=0;k<7;k++){const a=Math.random()*6.28,r=rand(.6,2.6);bloodAt(c.x+Math.cos(a)*r,c.y,c.z+Math.sin(a)*r,rand(.5,1.3));}
 if(dir)for(let k=0;k<3;k++){const h=hitscan(c.clone().add(new V3(0,rand(-.3,.3),0)),dir.clone().add(new V3(rand(-.3,.3),rand(-.1,.3),rand(-.3,.3))).normalize(),9);if(h.p&&h.n&&(h.type==='world'||h.type==='ground'))bloodDecal(h.p,h.n,rand(.8,1.6));}}
function bloodTick(dt){for(const m of BLD){const u=m.userData;if(u.grow>0&&m.visible){u.grow=Math.min(2,u.grow+dt*.35);const k=Math.min(1,.15+(u.grow-1)*1.2);m.scale.setScalar(u.tg*k);if(k>=1)u.grow=0;}}
 const lo=GORE&&Game.state==='play'&&!P.dead?clamp((38-P.hp)/38,0,1)*.45:0;bvO=Math.max(lo,bvO-dt*.4);if(!GORE)bvO=0;$('bloodV').style.opacity=bvO.toFixed(3);}
function bloodClear(){BLD.forEach(m=>{m.visible=false;});}
function tracer(a,b,col){const o=tracers[ti++%tracers.length];o.m.visible=true;o.m.position.copy(a);o.m.lookAt(b);o.m.scale.set(1,1,a.distanceTo(b));o.life=.06;o.m.material.color.copy(col||lin(0xffd27a));o.m.material.opacity=1;}
function ejectCasing(){const o=casings[ki++%casings.length];o.m.visible=true;o.m.position.copy(camera.localToWorld(new V3(.13,-.09,-.35)));
 const r=new V3(1,0,0).applyQuaternion(camera.quaternion),u=new V3(0,1,0);o.v.copy(r).multiplyScalar(rand(2.2,3.2)).addScaledVector(u,rand(1.8,2.6)).add(new V3(0,0,-.4).applyQuaternion(camera.quaternion)).add(P.vel);o.life=2.5;o.spin.set(rand(-20,20),rand(-20,20),rand(-20,20));o.bounced=0;}
function bx(p,w,h,d,mat,x,y,z,rx=0,ry=0,rz=0){const m=new THREE.Mesh(boxGeo,mat);m.scale.set(w,h,d);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);p.add(m);return m;}
function cyl(p,r,l,mat,x,y,z){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,14),mat);m.rotation.x=Math.PI/2;m.position.set(x,y,z);p.add(m);return m;}
function arms(p,rightAt,leftAt){ // simple gloved hands + sleeves reaching off-screen
 const r=new THREE.Group();r.userData.arm=1;p.add(r);bx(r,.05,.06,.09,M.glove,rightAt[0],rightAt[1],rightAt[2]);bx(r,.075,.08,.32,M.sleeve,rightAt[0]+.03,rightAt[1]-.05,rightAt[2]+.2,-.25,0,0);
 if(leftAt){bx(r,.055,.05,.1,M.glove,leftAt[0],leftAt[1],leftAt[2]);bx(r,.075,.08,.36,M.sleeve,leftAt[0]-.07,leftAt[1]-.06,leftAt[2]+.2,-.2,-.35,0);}}
function muzzleSprite(p,z,y){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flashTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.position.set(0,y,z);s.scale.setScalar(.2);s.visible=false;p.add(s);return s;}
function ksMat(a,tex){const m=new THREE.MeshStandardMaterial({color:lin(a[0]),metalness:a[1]===undefined?.2:a[1],roughness:a[2]===undefined?.8:a[2]});if(a[3]){m.emissive=lin(a[3]);m.emissiveIntensity=a[4]||.5;}if(tex&&dmTex){m.map=dmTex;m.color.set(0xffffff);}return m;}
function knifeSkin(i){KS.i=(i+KSKIN.length)%KSKIN.length;try{localStorage.setItem('hgs-knife',KS.i);}catch(e){}const S=KSKIN[KS.i];
 let set;if(!S.b)set=KM0;else{set=KS.mats[KS.i]||(KS.mats[KS.i]={blade:ksMat(S.b,S.b[5]),edge:ksMat(S.e),fuller:ksMat(S.f),handle:ksMat(S.h),grip:ksMat(S.g),metal:ksMat(S.m)});}
 KS.set=set;const isB=S.model==='B';for(const k in KP)KP[k].forEach(m=>{m.material=set[k];m.visible=!isB;});if(KB.g)KB.g.visible=isB;
 const n=$('knName');if(n)n.textContent='匕首 · '+S.n;[...($('knChips')||{children:[]}).children].forEach((c,j)=>c.classList.toggle('on',j===KS.i));}
function knifeSkinTick(t){const S=KSKIN[KS.i];if(S.model==='B'){if(KB.blue)KB.blue.emissiveIntensity=.9+.45*Math.sin(t*3)+KS.glint*1.6;KB.star.forEach((m,i)=>{m.rotation.x=(i?-1:1)*(t*.8+KS.glint*3);});return;}if(!S.b)return;const st=KS.set,g=KS.glint;
 if(S.pulse){const p=.5+.5*Math.sin(t*4);st.blade.emissiveIntensity=.35+.35*p+g*1.2;st.edge.emissiveIntensity=.6+.4*p+g;}
 else if(S.neon){const h=(t*.25)%1;st.blade.emissive.setHSL(h,1,.5);st.edge.emissive.setHSL((h+.5)%1,1,.55);st.blade.emissiveIntensity=.8+g;st.edge.emissiveIntensity=1+g;}
 else if(st.blade.emissive&&st.blade.emissiveIntensity>0){st.blade.emissiveIntensity=(S.b[4]||.3)+g*1.2;st.edge.emissiveIntensity=(S.e[4]||.3)+g*1.2;}
 else if(g>0){st.blade.emissive=lin(0xffffff);st.blade.emissiveIntensity=g*.5;}}
/* 某个时刻的姿势：位移直接加，朝向从握持方向转过去。用 Catmull-Rom 过关键帧，挥起来是弧线 */
function swPose(F,t,rest){const n=F.length,key=i=>{const k=F[Math.max(0,Math.min(n-1,i))],r=k[4]===null||k[4]===undefined;
  const d=r?rest:new V3(k[4],k[5],k[6]).normalize();return[k[1],k[2],k[3],d.x,d.y,d.z,k[7]||0,k[8]||0];};
 let i=1;while(i<n-1&&t>F[i][0])i++;const a=F[i-1][0],b=F[i][0],u=clamp((t-a)/(b-a),0,1);
 const p0=key(i-2),p1=key(i-1),p2=key(i),p3=key(i+1),u2=u*u,u3=u2*u;
 const v=p1.map((_,j)=>{const m1=(p2[j]-p0[j])*.35,m2=(p3[j]-p1[j])*.35;return(2*u3-3*u2+1)*p1[j]+(u3-2*u2+u)*m1+(-2*u3+3*u2)*p2[j]+(u3-u2)*m2;});
 const d=new V3(v[3],v[4],v[5]).normalize(),q=new THREE.Quaternion().setFromUnitVectors(rest,d);
 q.premultiply(new THREE.Quaternion().setFromAxisAngle(d,v[6]));q.premultiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,0,1),v[7]));
 return{p:new V3(v[0],v[1],v[2]),q};}
/* 握持时刀尖 / 棍头指哪 */
function swRest(id){if(id==='knife'){const v=typeof vrmOn==='function'&&vrmOn();return new V3(0,0,-1).applyEuler(new THREE.Euler(v?1.2:.2,v?.28:.25,-.35));}
 return new V3(0,1,0).applyEuler(new THREE.Euler(.55,0,.55));}
function kfPose(F,t){if(t<=F[0][0])return F[0].slice(1);for(let i=1;i<F.length;i++){if(t<=F[i][0]){const a=F[i-1],b=F[i],k=E3((t-a[0])/(b[0]-a[0]));return b.slice(1).map((v,j)=>a[j+1]+(v-a[j+1])*k);}}return F[F.length-1].slice(1);}
function inspectKey(){const w=WEAP[P.cur];return P.cur===2?(KS.i>0?'knifeS':'knife'):(w&&INSP[w.id]?w.id:'rifle');}
function inspectStart(){if(Game.state!=='play'||P.dead||P.down||P.veh||P.zip||P.reloading||P.swapT>0||IN.fire||P.adsK>.15||P.sprinting||P.insp)return;if(Game.t-P.meleeT<.6)return;P.insp=true;P.inspS=Game.t;}
function visorTex(kind){const [c,x]=mkC(128,64);x.fillStyle='#06080b';x.fillRect(0,0,128,64);
 const gl={grunt:'#ffae3a',flyer:'#4fe0ff',rammer:'#ff3326'}[kind];x.fillStyle=gl;x.shadowColor=gl;x.shadowBlur=10;
 if(kind==='grunt'){x.fillRect(22,26,30,10);x.fillRect(76,26,30,10);}
 else if(kind==='flyer'){x.lineWidth=7;x.strokeStyle=gl;x.beginPath();x.arc(64,32,16,0,7);x.stroke();x.fillRect(10,30,24,4);x.fillRect(94,30,24,4);}
 else{x.font='bold 54px "Black Ops One",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('?',64,34);}
 x.shadowBlur=0;for(let y=0;y<64;y+=3){x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,y,128,1);}
 const g=x.createLinearGradient(0,0,128,64);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(.4,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,64);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
 // 自己选了 Shino
function vrmClear(){while(VRM_DEAD.length)VRM_DEAD[0]();}
function vrmUI(){let h='<div class="vset" style="text-align:left;margin:12px 0"><div class="gnote">VRM 画面调整</div>'+
  [['size','人物大小',1.3,2,.05],['fov','视野范围',60,100,1],['eye','视角高度',1.2,1.9,.05]].map(([k,n,a,b,st])=>'<label style="display:flex;gap:10px;align-items:center;justify-content:space-between;margin:6px 0"><span>'+n+' <b data-vv="'+k+'">'+VSET[k]+'</b></span><input type="range" data-vs="'+k+'" min="'+a+'" max="'+b+'" step="'+st+'" value="'+VSET[k]+'"></label>').join('')+'</div>';
 const sw='<label style="display:flex;gap:10px;align-items:center;justify-content:space-between;margin:10px 0"><span>VRM 与小方块混编<br><small style="opacity:.7">生存、团队竞技、爆破、突破战、生化和试验战场 · 下一局或下一回合生效</small></span><input type="checkbox" data-von="1" '+(VSET.on?'checked':'')+' style="width:22px;height:22px"></label>';
 h=sw+h;
 const row=document.querySelector('#setPanel .row'),pz=document.querySelector('#pauseBox .pz');if(row)row.insertAdjacentHTML('beforeend',h);if(pz)pz.insertAdjacentHTML('beforeend',h);}
function vrmInit(){const D=VRM_CUR||VRM_DATA,IT=D.i32?Uint32Array:Uint16Array,dec=s=>{if(typeof s!=='string')return s.buffer;const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer;};
 const g=new THREE.BufferGeometry(),A=(n,T,s,size,norm)=>g.setAttribute(n,new THREE.BufferAttribute(new T(dec(s)),size,norm));
 A('position',Float32Array,D.pos,3);A('normal',Int8Array,D.nor,3,true);A('uv',Uint16Array,D.uv,2,true);A('skinIndex',Uint8Array,D.j,4);A('skinWeight',Uint8Array,D.w,4,true);A('aPart',Uint8Array,D.c,1);
 {const W=g.attributes.skinWeight.array; // 四个权重必须正好凑满 255，差一点点，尸体（骨骼在世界坐标里）就会被扯出尖刺
  for(let i=0;i<W.length;i+=4){let m=i,s=0;for(let k=i;k<i+4;k++){s+=W[k];if(W[k]>W[m])m=k;}W[m]+=255-s;}}
 g.setIndex(new THREE.BufferAttribute(new IT(dec(D.idx)),1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.85,0),1.3);
 // 表情：眨眼 生气 难过 开心 张嘴a 张嘴o 惊讶（只有脸部顶点有偏移）
 {const mi=new IT(dec(D.mi)),md=new Int16Array(dec(D.md)),n=g.attributes.position.count,list=[];
  for(let t=0;t<7;t++){const a=new Float32Array(n*3);mi.forEach((v,i)=>{for(let c=0;c<3;c++)a[v*3+c]=md[(i*7+t)*3+c]*1e-5;});list.push(new THREE.BufferAttribute(a,3));}
  g.morphAttributes.position=list;g.morphTargetsRelative=true;}
 const tex=D.canvas?new THREE.CanvasTexture(D.canvas):new THREE.TextureLoader().load(D.tex);tex.flipY=false;tex.encoding=THREE.sRGBEncoding;
 const bones=D.bones.slice(),hi=bones.findIndex(b=>b.n==='head');
 if(hi>=0){const hb=bones.length,hy_=bones[hi].w[1],P_=g.attributes.position,J=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array;bones.push({n:'hair',p:hi,w:bones[hi].w.slice()});
  for(let v=0;v<P_.count;v++){const t=Math.min(1,(hy_-.04-P_.getY(v))/.28);if(t<=0)continue;const o=v*4;
   for(let k=o;k<o+4;k++){if(J[k]!==hi||!W[k])continue;const mv=Math.round(W[k]*t);let fr=-1;for(let q=o;q<o+4;q++)if(!W[q]){fr=q;break;}
    if(fr>=0){J[fr]=hb;W[fr]=mv;W[k]-=mv;}else if(t>.5)J[k]=hb;break;}}}
 VRMC={g,tex,bones,h:D.h};}
function vrmMat(u){const m=new THREE.MeshLambertMaterial({map:VRMC.tex,skinning:true,alphaTest:.5,side:THREE.DoubleSide});
 m.onBeforeCompile=sh=>{sh.uniforms.uGlow=VRM_GLOW;sh.fragmentShader='uniform float uGlow;\n'+sh.fragmentShader;Object.assign(sh.uniforms,u);
  sh.vertexShader='attribute float aPart;\nuniform float uGl;\nuniform float uArm;\nvarying float vPart;\nvarying vec3 vObj;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPart=aPart;vObj=position;\nif(abs(uArm)>.5&&(abs(uArm)>1.5||position.x*uArm>0.)){float a=smoothstep(.3,.44,abs(position.x))*(1.-smoothstep(.58,.64,abs(position.x)));transformed+=objectNormal*a*(abs(uArm)>1.5?.012:.02+.014*sin(position.x*70.)*sin(position.y*90.+position.z*60.));}\nif(uGl>.5){float h=fract(sin(floor(position.y*16.)*91.7+uGl*7.3)*43758.5);if(h>.62)transformed.x+=(h-.81)*.22;}');
  sh.fragmentShader='uniform vec3 uTint;\nuniform vec3 uEmis;\nuniform float uSk;\nuniform float uPants;\nuniform float uCls;\nuniform float uMap;\nuniform float uZm;\nuniform float uMom;\nuniform float uArm;\nvarying float vPart;\nvarying vec3 vObj;\n'+ZM_NOISE+sh.fragmentShader
   .replace('#include <map_fragment>','#include <map_fragment>\n{float L=dot(diffuseColor.rgb,vec3(.3,.6,.1));if(vPart>.5&&vPart<1.5){diffuseColor.rgb=mix(diffuseColor.rgb,uTint*(L*1.3+.3),.72);'+VRM_KIT+'}else if(vPart>2.5){diffuseColor=vec4(uTint*.16,1.);}else if(uPants>.5&&vPart>1.5&&vObj.y<1.&&abs(vObj.x)<.25){diffuseColor=vec4(uTint*.09+vec3(.018,.02,.026)+L*.03,1.);}else if(vPart>1.5&&vObj.y>(abs(vObj.x)<.085?.72:.785)&&vObj.y<1.&&abs(vObj.x)<.22){diffuseColor=vec4(uTint*.16,1.);}else if(vPart>1.5)diffuseColor.rgb=mix(diffuseColor.rgb,uTint*(L+.15),uSk);}'+ZM_FRAG)
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=uEmis+diffuseColor.rgb*uGlow;');};
 return m;}
function vrmOutMat(){if(VRM_OUT)return VRM_OUT;const m=new THREE.MeshBasicMaterial({color:0xff2a22,skinning:true,side:THREE.BackSide});
 m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normal*.024;')
  // 把外壳沿视线往后推，屏幕位置不变：脸和头发里层的面就不会穿到前面，只露出轮廓外那一圈
  .replace('#include <project_vertex>','#include <project_vertex>\ngl_Position=projectionMatrix*vec4(mvPosition.xyz*(1.+.4/max(.6,length(mvPosition.xyz))),1.);');};return VRM_OUT=m;}
/* 两段骨骼的反解：肩→肘→手 */
function vrmIK(S,E,H,T,pole){const V=THREE.Vector3,u=E.clone().sub(S),f=H.clone().sub(E),a=u.length(),b=f.length(),d=T.clone().sub(S),L=Math.min(a+b-.002,Math.max(.05,d.length()));d.normalize();
 const x=(a*a-b*b+L*L)/(2*L),h=Math.sqrt(Math.max(0,a*a-x*x)),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();
 const e=S.clone().addScaledVector(d,x).addScaledVector(p,h),q1=new THREE.Quaternion().setFromUnitVectors(u.normalize(),e.clone().sub(S).normalize());
 const rest=S.clone().addScaledVector(d,L).sub(e).applyQuaternion(q1.clone().invert()).normalize();
 return [q1,new THREE.Quaternion().setFromUnitVectors(f.normalize(),rest)];}
function vrmApply(r,opt,kind){
 if(!opt||!opt.vrm||opt.noVrm||!(opt.preview||(opt.me?vrmMe():vrmOn())))return; // 团队竞技和爆破
 if(!VRMC)vrmInit();if(opt.zm)r.S=opt.zm.mom?1.16:(ZT[opt.zm.type]||ZT.n).S; // 原来是哪种就还是哪种：VRM 感染后保持正常身高，母体略高
 const V=THREE.Vector3,S=r.S,sc=VRMH*S/VRMC.h;
 const gun=(kind==='grunt'||kind==='flyer')?r.armR.children.find(o=>o.isGroup):null;
 const inGun=o=>{for(let p=o;p;p=p.parent)if(p===gun)return true;return false;};
 const hide=new Set();r.g.traverse(o=>{if(o.isMesh&&o.geometry.type==='BoxGeometry'&&!(gun&&inGun(o)))hide.add(o);});
 hide.forEach(o=>o.visible=false);for(let i=r.parts.length-1;i>=0;i--)if(hide.has(r.parts[i]))r.parts.splice(i,1);
 const root=new THREE.Group(),model=new THREE.Group();root.rotation.y=Math.PI;root.scale.setScalar(sc);root.add(model);
 const B={},list=VRMC.bones.map(b=>{const o=new THREE.Bone();B[b.n]=o;return o;});
 VRMC.bones.forEach((b,i)=>{const p=b.p<0?[0,0,0]:VRMC.bones[b.p].w;list[i].position.set(b.w[0]-p[0],b.w[1]-p[1],b.w[2]-p[2]);(b.p<0?model:list[b.p]).add(list[i]);});
 const u={uTint:{value:new THREE.Color(1,1,1)},uEmis:{value:new THREE.Color(0)},uSk:{value:0},uPants:{value:0},uCls:{value:r.nurse?4:vrmCls(opt.cls)},uMap:{value:vrmSnow()},uArm:{value:0},uZm:{value:0},uMom:{value:opt.zm&&opt.zm.mom?1:0},uGl:{value:0}};
 const bm=vrmMat(u);bm.morphTargets=true;const mesh=new THREE.SkinnedMesh(VRMC.g,bm);mesh.castShadow=true;model.add(mesh);model.updateMatrixWorld(true);
 const skel=new THREE.Skeleton(list);mesh.bind(skel,new THREE.Matrix4());
 let outline=null;if(opt.outline){outline=new THREE.SkinnedMesh(VRMC.g,vrmOutMat());model.add(outline);outline.bind(skel,new THREE.Matrix4());}
 r.g.add(root);
 const W=n=>{const b=VRMC.bones.find(q=>q.n===n);return new V(b.w[0],b.w[1],b.w[2]);},toM=(x,y,z)=>new V(-x/sc,y/sc,-z/sc);
 const hipY=B.hips.position.y,torsoY=r.torso.position.y;let hold=null;
 const Q=(sx,x,y,z)=>new THREE.Quaternion().setFromUnitVectors(new V(sx,0,0),new V(x,y,z).normalize());
 const down={right:Q(1,.2,-1,0),left:Q(-1,-.2,-1,0)},limp={right:Q(1,.6,-1,.1),left:Q(-1,-.5,-1,-.15)},ID=new THREE.Quaternion();
 if(gun){ // 枪挂在模型胸口上：弯腰、滑铲、蹲下时自动跟着走；手每帧反解去握枪
  B.chest.add(gun);gun.scale.set(.52/sc,.6/sc,.66/sc);gun.traverse(o=>{if(o.isMesh&&o.material===OUTLINE_MAT)o.visible=false;});hold=true;}
 const RU=W('rightUpperArm'),RL=W('rightLowerArm'),RH=W('rightHand'),LU=W('leftUpperArm'),LL=W('leftLowerArm'),LH=W('leftHand'),CH=W('chest'),
  qpi=new THREE.Quaternion().setFromAxisAngle(new V(0,1,0),Math.PI),ge=new THREE.Euler(0,0,0,'YXZ'),qe=new THREE.Quaternion(),PR=new V(1,-1,.3),PL=new V(-1,-1,.2);
 /* rd=跑动时枪斜放低位；rc=后坐；down=枪口下压角；yaw=枪口朝左角 */
 const holdGun=(rd,rc,down,yaw)=>{const m=(a,b)=>a+(b-a)*rd,o=toM(m(-.07,-.02)*S,m(1.12,1.0)*S,(m(.13,.12)-.035*rc)*S);
  ge.set(-(m(down,.55)-.1*rc),m(yaw,.75),0);qe.setFromEuler(ge);gun.position.copy(o).sub(CH);gun.quaternion.copy(qe).multiply(qpi);
  const at=(x,y,z)=>toM(x*S,y*S,z*S).applyQuaternion(qe).add(o);
  const R_=vrmIK(RU,RL,RH,at(-.015,-.065,.02),PR),L_=vrmIK(LU,LL,LH,at(.015,-.02,.19),PL);
  B.rightUpperArm.quaternion.copy(R_[0]);B.rightLowerArm.quaternion.copy(R_[1]);B.leftUpperArm.quaternion.copy(L_[0]);B.leftLowerArm.quaternion.copy(L_[1]);};
 const vr={root,u,B,outline,gun,mesh,face:[0,0,0,0,0,0,0],blinkT:performance.now()+Math.random()*3000,yaw:null,p:0,q:{},rd:0,seed:Math.random()*9,dead:false,slide:false,crouch:false,ks:0,kc:0,last:0};r.vrm=vr;vr.k=VSET.size/VRMH;if(opt.zm){zmMutate(vr,r,B,!!opt.zm.mom);zmTypeDress(opt.zm.type,B.chest||B.spine,B.neck,B.leftLowerArm,B.rightLowerArm);if(opt.zm.mt)zmMomDress(opt.zm.mt,B.chest||B.spine,B.neck,B.leftLowerArm,B.rightLowerArm);}
 const X=new V(1,0,0),qs=new THREE.Quaternion(),qi=new THREE.Quaternion(),tv=new V(),H0=W('hips'),mix=(a,b,k)=>a+(b-a)*k;
 const leg={};for(const n of ['right','left'])leg[n]={U:W(n+'UpperLeg'),L:W(n+'LowerLeg'),F:W(n+'Foot'),x:W(n+'Foot').x};
 /* 脚踩到指定位置（模型坐标：-z 是前方），膝盖朝 pole 弯 */
 const plant=(n,hy,hx,fx,fy,fz,pole)=>{const l=leg[n];qi.copy(B.hips.quaternion).invert();tv.set(fx-hx,fy,fz);tv.y-=hy;tv.z-=H0.z;tv.applyQuaternion(qi).add(H0);
  const q=vrmIK(l.U,l.L,l.F,tv,pole.clone().applyQuaternion(qi));B[n+'UpperLeg'].quaternion.copy(q[0]);B[n+'LowerLeg'].quaternion.copy(q[1]);
  B[n+'Foot'].quaternion.copy(B.hips.quaternion).multiply(q[0]).multiply(q[1]).invert();};
 const FWD=new V(0,0,-1),FY=leg.right.F.y;
 /* 步态：相位按走过的距离推进。前 duty 段脚踩地（以身体速度向后，正好抵消位移，不打滑），其余时间抬起向前迈 */
 const G={ph:Math.random(),x:null,z:0,t:0,vx:0,vz:0,v:0,w:0,L:1.4,duty:.6,run:0,dx:0,dz:1};vr.gait=G;
 const step=now=>{const p=vr.vpos||r.g.position;if(G.x===null){G.x=p.x;G.z=p.z;G.t=now;return;}
  const dt=(now-G.t)/1000;if(dt<.012)return;let mx=p.x-G.x,mz=p.z-G.z;G.x=p.x;G.z=p.z;G.t=now;
  if(Math.hypot(mx,mz)>1.2){mx=mz=0;} // 复活/瞬移
  const h=Math.min(dt,.1),k=Math.min(1,h*10);G.vx+=(mx/h-G.vx)*k;G.vz+=(mz/h-G.vz)*k;G.v=Math.hypot(G.vx,G.vz);
  G.run=Math.min(1,Math.max(0,(G.v-1.6)/2.2));G.L=Math.min(2.3,.85+G.v*.3)*(1-.4*vr.kc)*S*vr.k;G.duty=mix(.62,.36,G.run)+.12*vr.kc;
  G.w+=(Math.min(1,G.v/.9)-G.w)*Math.min(1,h*9);
  if(G.v>.15){G.ph=(G.ph+Math.hypot(mx,mz)/G.L)%1;const y=r.g.rotation.y,c=Math.cos(y),sn=Math.sin(y);
   G.dx=(G.vx*c-G.vz*sn)/G.v;G.dz=(G.vx*sn+G.vz*c)/G.v;
   G.side=G.dx*G.dx;G.L=mix(G.L,Math.min(G.L,mix(.62,.9,G.run)*(1-.4*vr.kc)*S*vr.k),G.side);}}; // 横移用小碎步：步子短、频率高，两脚不交叉 // 速度换到角色自己的朝向：dz 前后，dx 左右
 const foot=off=>{const u=(G.ph+off)%1,D=G.duty,A=Math.min(.95*vr.k,G.L*D)*G.w/S;
  if(u<D)return{d:A*(.5-u/D),h:0,p:0};const q=(u-D)/(1-D),e=q*q*(3-2*q),r_=G.run*(1-(G.side||0));
  // 跑：脚先向后上方撩起（脚跟靠近大腿），再提膝甩到前面落地
  const w=Math.min(1,Math.max(0,(q-.14)/.78)),er=w*w*(3-2*w),kick=Math.sin(Math.PI*Math.pow(q,.7));
  return{d:A*(mix(e,er,r_)-.5),h:mix(Math.sin(Math.PI*q)*mix(.09,.16,G.run),kick*.44,r_)*(1-.45*vr.kc)*G.w,p:kick*r_*G.w*(1-vr.kc)};};
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),UP=new V(0,1,0),qy=new THREE.Quaternion(),TS={right:{y:null,t:1,from:0},left:{y:null,t:1,from:0}};
 const turnFoot=(n,other,ks)=>{const q=TS[n],by=vr.yaw===null?r.g.rotation.y:vr.yaw,dt=Math.min(.05,vr.ldt||0);
  if(q.y===null||vr.snap||ks>.1||vr.fpose&&ks>0||r.g.rotation.x<-1){q.y=by;q.t=1;return{a:0,h:0};}
  if(G.w>.3){q.y+=wrap(by-q.y)*Math.min(1,dt*12);q.t=1;return{a:wrap(q.y-by),h:0};} // 走起来了：脚跟着身体转
  let d=wrap(by-q.y),h=0;
  if(q.t>=1&&Math.abs(d)>.5&&TS[other].t>=1){q.t=0;q.from=q.y;}
  if(q.t<1){q.t=Math.min(1,q.t+dt/.18);const e=q.t*q.t*(3-2*q.t);q.y=q.from+wrap(by-q.from)*e;h=Math.sin(Math.PI*q.t)*.09;d=wrap(by-q.y);}
  if(Math.abs(d)>1.2){q.y=by-Math.sign(d)*1.2;d=Math.sign(d)*1.2;}
  return{a:-d,h};};
 const legs=(hy,kc,ks,hx)=>{ // hy=胯高；kc=下蹲程度；ks=滑铲程度
  for(const [n,off,side] of [['right',0,1],['left',.5,-1]]){const l=leg[n],f=foot(off);
   // 模型坐标：前方是 -z，右侧是 +x
   const m=sc*vr.k;const air=(vr.air||0)*(1-ks),s=(G.side||0)*G.w*(1-kc)*(1-ks),tn=turnFoot(n,side>0?'left':'right',ks);let fz=-f.d*G.dz/m*S,fx=mix(l.x*.9,side*.22,s)-f.d*G.dx/m*S,fy=FY+(f.h+tn.h)/sc*S;
   fx=side>0?Math.max(.035,fx):Math.min(-.035,fx);
   fz-=(vr.fwd||0)*(1-ks);fz+=kc*(side>0?-.12:.14);fx=mix(fx,side*.065,kc);
   fz=mix(fz,side>0?-.76:-.42,ks);fy=mix(fy,side>0?.1:.07,ks);fx=mix(fx,side*.045,ks);
   if(air>.01){const up=(vr.vy||0)>0; // 腾空：上升时收腿，一前一后；下落时腿伸开准备着地
    fy+=air*(side>0?.3:.17)*(up?1:.55);fz=mix(fz,side>0?-.2:.2,air);fx=mix(fx,side*.08,air);}
   // 这只脚踩到的地面有多高
   let dh=0;if(vr.gy!==null&&!ks&&!air){const th=Math.PI+(vr.yaw===null?r.g.rotation.y:vr.yaw),c_=Math.cos(th),s_=Math.sin(th),wx=(fx*c_+fz*s_)*m,wz=(-fx*s_+fz*c_)*m,P_=vr.vpos||r.g.position;
    dh=Math.max(-.45,Math.min(.45,groundAt(P_.x+wx,P_.z+wz,.06,vr.sy,.5)-vr.sy));}
   vr.dh[n]=(vr.dh[n]||0)+(dh-(vr.dh[n]||0))*Math.min(1,(vr.ldt||1)*16);fy+=vr.dh[n]/m;
   const ca=Math.cos(tn.a),sa=Math.sin(tn.a),pole=ks>.5?new V(-side*.12,1,-.5):FWD.clone().applyAxisAngle(UP,tn.a);
   plant(n,hy,hx||0,fx*ca+fz*sa,fy,fz*ca-fx*sa,pole);if(tn.a)B[n+'Foot'].quaternion.multiply(qy.setFromAxisAngle(UP,tn.a));
   const pit=f.p*(1-air)*.9+air*.5;if(pit>.01)B[n+'Foot'].quaternion.multiply(qy.setFromAxisAngle(X,-pit));}};
 vr.sp={};vr.dh={right:0,left:0};vr.gy=null;vr.sy=null;
 const ground=dt=>{const P_=vr.vpos||r.g.position,far=!vr.vpos&&(P_.x-camera.position.x)**2+(P_.z-camera.position.z)**2>1600,flat=r.g.rotation.x<-1;
  const gy=groundAt(P_.x,P_.z,.3,P_.y,.6),jump=Math.abs(P_.y-(vr.py===undefined?P_.y:vr.py))>1.2;
  if(dt>0&&dt<1){const v_=jump?0:(P_.y-(vr.py===undefined?P_.y:vr.py))/dt;vr.vy=(vr.vy||0)+(v_-(vr.vy||0))*Math.min(1,dt*14);vr.py=P_.y;}else vr.py=P_.y;
  const air=!flat&&!vr.snap&&(vr.vpos?!P.ground&&!P.zip&&!P.down:P_.y-gy>.18);
  if(vr.wasAir&&!air)vr.land=Math.min(1,Math.max(0,-(vr.vyAir||0)/7));vr.wasAir=air;if(air)vr.vyAir=vr.vy;
  vr.land=(vr.land||0)*Math.exp(-dt*7);vr.air=(vr.air||0)+((air?1:0)-(vr.air||0))*Math.min(1,dt*12);
  // 上下台阶：身体高度缓一下，不再一格一格跳
  if(vr.sy===null||vr.snap||air||jump||vr.vpos||flat||Math.abs(P_.y-vr.sy)>.7)vr.sy=P_.y;else vr.sy+=(P_.y-vr.sy)*Math.min(1,dt*13);
  root.position.y=(vr.sy-P_.y)/(r.g.scale.y||1);
  const sl=G.v>.4&&!air?Math.max(-.6,Math.min(.8,vr.vy/G.v)):0;vr.slope=(vr.slope||0)+(sl-(vr.slope||0))*Math.min(1,dt*6);
  vr.gy=far||flat?null:gy;};
 /* 僵尸姿态：弓背、歪头、双臂垂着晃；跑起来往前扑；左右手轮流抓；刚感染时抽搐一秒 */
 const Yx=new V(1,0,0),Yy=new V(0,1,0),Yz=new V(0,0,1),qz=new THREE.Quaternion();
 const zombie=(now,age,move,run)=>{const t_=now/1000+vr.seed,tw=Math.max(0,1-age/1.1),j=()=>(Math.random()-.5)*tw,
   ap=(now-(r.atkAt||-1e9))/420,atk=ap<1?ap:-1,as_=r.claw&1?'right':'left';
  // 上身角度直接给定，不和走路、跑步的前倾叠加（叠起来会弯成爬行）
  B.spine.rotation.x=-.07-.13*run+Math.sin(t_*2.1)*.02+j()*.5;B.chest.rotation.x=-.03+j()*.3;B.spine.rotation.z+=j()*.4;
  B.head.rotation.x+=.06+.1*run+j()*.8;B.head.rotation.z+=.05+j()*.8;B.head.rotation.y+=j()*.6;
  for(const [n,sg] of [['right',1],['left',-1]]){let fw=.08+.5*run+.05*move+Math.sin(t_*1.7+sg)*.04+Math.sin(2*Math.PI*vr.gait.ph+(sg>0?0:Math.PI))*(.3-.1*run)*move+j(),el=.22+.3*run+j()*.6,roll=0;
   if(atk>=0&&n===as_){const up=atk<.3?atk/.3:1,dn=Math.min(1,Math.max(0,(atk-.3)/.3)),back=Math.max(0,(atk-.65)/.35);
    fw=mix(mix(mix(fw,2.35,up),.75,dn),fw,back);el=mix(mix(el,.75,up),.15,dn);roll=-sg*.75*dn*(1-back);
    B.spine.rotation.y+=sg*(.35*up-.75*dn)*(1-back);B.spine.rotation.x-=.22*dn*(1-back);}
   const U=B[n+'UpperArm'].quaternion;U.copy(down[n]);U.premultiply(qz.setFromAxisAngle(Yz,sg*.1));U.premultiply(qz.setFromAxisAngle(Yx,fw));if(roll)U.premultiply(qz.setFromAxisAngle(Yy,roll));
   B[n+'LowerArm'].quaternion.setFromAxisAngle(Yy,sg*el);
   for(const f of ['Index','Middle','Ring','Little'])for(const [s_,a] of [['Proximal',.3],['Intermediate',.6],['Distal',.45]]){const b=B[n+f+s_];if(b)b.quaternion.setFromAxisAngle(Yz,-sg*a);}}
  zmPose(vr,r,now,t_);};
 const team=lin(opt.outline?0xd8322a:0x2f78d8);
 const sync=()=>{if(D.rule==='bk'){const e_=r.g.position,d2=(e_.x-camera.position.x)**2+(e_.z-camera.position.z)**2;mesh.castShadow=d2<324;if(outline)outline.visible=d2<2500;}
  const c=team;u.uTint.value.copy(c);u.uEmis.value.copy(r.mats[0].emissive);u.uSk.value=(c.g>c.r*1.15&&c.g>c.b*1.15)?.6:0;
  const now=performance.now(),dt=vr.snap?9:Math.min(.1,(now-vr.last)/1000);vr.last=now;vr.ldt=vr.snap?0:dt;
  vr.ks+=((vr.slide?1:0)-vr.ks)*Math.min(1,dt*14);const work=now-(r.workT||-1e9)<200;vr.wk=(vr.wk||0)+((work?1:0)-(vr.wk||0))*Math.min(1,dt*10);vr.kc+=((vr.crouch||work?1:0)-vr.kc)*Math.min(1,dt*12);
  const Z=opt.zm,age=Z?(Z.t0?(now-Z.t0)/1000:9):0;
  if(opt.hero)u.uTint.value.copy(lin(0xd9a520));
  if(Z){u.uTint.value.lerp(new THREE.Color(.09,.1,.07),.55);u.uSk.value=0;u.uZm.value=Math.min(1,.1+age/1.1);
   const ph=(now/1000+vr.seed*3)%6;u.uGl.value=ph<.09||age<.9&&Math.random()<.3?1+Math.floor(now/40)%9:0;}
  step(now);const ks=vr.ks,kc=vr.kc*(1-ks),a=r.legL.rotation.x*(1-ks),b=r.legR.rotation.x*(1-ks),move=G.w*(1-ks),run=G.run*move;
  // 走路时踩地脚经过身下时身体最高；跑步时反过来
  const bob=Math.cos(4*Math.PI*(G.ph-G.duty/2))*mix(.018,-.045,G.run)*move;
  const hy=mix(mix(H0.y-.012-.012*move-.065*run+bob-.03*(G.side||0)*move,.6+bob*.5,kc),.25,ks),tw=Math.sin(2*Math.PI*G.ph)*.17*move*(1-kc)*G.dz;
  ground(vr.ldt||0);const F=vr.fpose,drop=Math.min(0,vr.dh.right,vr.dh.left)/(sc*vr.k),hy2=F?F.hy:hy+drop-.2*(vr.land||0)*(1-ks);B.hips.position.y=hy2;B.hips.rotation.set(F?F.lean:.75*ks,tw,0);
  const t=r.torso,h=r.head,PT=.6,px=-t.rotation.x*PT*(1-ks);
  B.spine.rotation.set(px-(.03*move+.21*run)*G.dz+(vr.slope||0)*.35*move+(vr.land||0)*.25-.3*kc-.3*ks,t.rotation.y-tw,-t.rotation.z);B.chest.rotation.set(-.32*ks,0,0);
  B.head.rotation.set(-h.rotation.x*.5*(1-ks)+.22*kc-.1*ks,h.rotation.y,-h.rotation.z);B.head.scale.copy(h.scale);B.spine.scale.copy(t.scale);
  // 身体的"肉感"：胯随步子左右移、高低摆，肩膀反着扭；站着时换重心；起步急停有前后晃
  let hx=0;const dt_=Math.min(.05,vr.ldt||0),T_=now/1000+vr.seed,still=(1-G.w)*(1-kc)*(1-ks),soft=F||vr.snap?0:1-ks;
  const spr=(n,to,k,c)=>{const q=vr.sp[n]||(vr.sp[n]={x:0,v:0});if(vr.snap||!dt_){q.x=vr.snap?0:q.x;q.v=0;return q.x;}q.v+=((to-q.x)*k-q.v*c)*dt_;q.x+=q.v*dt_;return q.x;};
  const mv=Math.min(5,G.v)*(G.v>.15?1:0),vf=mv*G.dz,vs=mv*G.dx,yr=dt_?Math.atan2(Math.sin(r.g.rotation.y-(vr.py_||0)),Math.cos(r.g.rotation.y-(vr.py_||0)))/(vr.ldt||1):0;vr.py_=r.g.rotation.y;
  const lf=spr('lf',vf,70,11),ls=spr('ls',vs,70,11),af=Math.max(-.22,Math.min(.22,(vf-lf)*.11)),as=Math.max(-.18,Math.min(.18,(vs-ls)*.09));
  if(soft){const sw=Math.sin(2*Math.PI*G.ph)*move*(1-kc),idle=Math.sin(T_*1.15)*still;
   hx=Math.cos(2*Math.PI*(G.ph-G.duty/2))*.03*move*(1-kc)+idle*.024;B.hips.position.x=hx;B.hips.rotation.z=-sw*.085-idle*.035;
   B.spine.rotation.z+=sw*.075+idle*.045;B.spine.rotation.x+=-af;B.spine.rotation.z+=as;B.chest.rotation.y+=-sw*.09;
   B.head.rotation.z+=-sw*.02-idle*.015-as*.5;B.head.rotation.x+=af*.5;B.hips.position.y-=(1-Math.cos(T_*2.3))*.005*still;}
  else{B.hips.position.x=0;B.hips.rotation.z=0;}
  // 头发：跟着速度、下落和转身往后甩，有弹性
  if(B.hair){const hxr=spr('hx',Math.max(-.6,Math.min(.1,-vf*.1-Math.max(0,-(vr.vy||0))*.08+Math.sin(T_*1.7)*.025)),55,6.5),
    hzr=spr('hz',Math.max(-.35,Math.min(.35,vs*.08+Math.max(-4,Math.min(4,yr))*.07+Math.sin(T_*1.3)*.02+Math.sin(2*Math.PI*G.ph)*.07*move)),55,6);
   B.hair.rotation.set(Math.max(-.7,Math.min(.14,hxr-(move*.04*(1+Math.sin(4*Math.PI*G.ph))))),0,Math.max(-.4,Math.min(.4,hzr)));}
  legs(hy2,kc,ks,hx);
  if(hold){const t_=now/1000+vr.seed,since=now-(r.fireT||-1e9),fired=since<900,rc=Math.max(0,1-since/130),still=1-move;
   vr.rd+=((G.run>.5&&!fired&&ks<.5?1:0)-vr.rd)*Math.min(1,dt*9);const rd=vr.rd,aim=(fired?1:0);vr.am=(vr.am||0)+(aim-(vr.am||0))*Math.min(1,dt*14);const am=vr.am*(1-ks)*(1-rd);
   const k_=vr.snap?1:1-Math.exp(-dt*14);vr.p+=(r.armR.rotation.x-vr.p)*k_;const p=vr.p*(1-rd),br=Math.sin(t_*1.9)*.022*still;
   B.spine.rotation.x+=-p*.45-.07*am;B.spine.rotation.y-=.24*am;          // 上下瞄准带动腰，开火时侧身抵肩
   B.chest.rotation.x+=br+.05*rc;B.chest.rotation.y+=Math.sin(2*Math.PI*G.ph)*.11*G.run*move;B.chest.rotation.z=Math.sin(t_*.8)*.025*still;
   B.head.rotation.y+=.24*am+Math.sin(t_*.55)*.22*still*(1-am);B.head.rotation.x+=-br*.5-p*.2;B.head.rotation.z+=-.13*am;
   holdGun(rd,rc,p*.55+br*.6+(Math.sin(4*Math.PI*G.ph)*.075*move+af*.6)*(1-am),.24*am+(Math.sin(2*Math.PI*G.ph)*.1*move-as*.5)*(1-am));gun.visible=vr.wk<.4&&r.g.rotation.x>-1;
   if(vr.wk>.02){const w_=vr.wk,j=Math.sin(t_*13)*.025;for(const [n,sg,U_,L_,H_,pole] of [['right',1,RU,RL,RH,PR],['left',-1,LU,LL,LH,PL]]){const q=vrmIK(U_,L_,H_,toM(-.08*sg*S,(.9+sg*j)*S,.36*S),pole);B[n+'UpperArm'].quaternion.slerp(q[0],w_);B[n+'LowerArm'].quaternion.slerp(q[1],w_);}
    B.spine.rotation.x-=.28*w_;B.head.rotation.x-=.25*w_;}
   // 中弹时上身被打得一顿
   const h_=r.hit,ago=h_?now-h_.t:1e9;if(ago<260&&h_.dir){const w_=Math.sin(Math.PI*Math.min(1,ago/260)),y=r.g.rotation.y,fz=h_.dir.x*Math.sin(y)+h_.dir.z*Math.cos(y),fx=h_.dir.x*Math.cos(y)-h_.dir.z*Math.sin(y);
    B.spine.rotation.x+=-fz*.3*w_;B.spine.rotation.z+=fx*.22*w_;B.head.rotation.x+=-fz*(h_.k==='head'?.45:.15)*w_;}}
  else if(Z&&!opt.me){zombie(now,age,move,run);}
  else{B.rightUpperArm.quaternion.copy(down.right);B.leftUpperArm.quaternion.copy(down.left);
   qs.setFromAxisAngle(X,-(r.armL.rotation.x-b*.6));B.rightUpperArm.quaternion.premultiply(qs);qs.setFromAxisAngle(X,-(r.armR.rotation.x-a*.6));B.leftUpperArm.quaternion.premultiply(qs);}
  if(F){B.spine.rotation.set(0,0,0);B.chest.rotation.set(0,0,0);}
  if(r.g.rotation.x<-1){B.rightUpperArm.quaternion.copy(down.right);B.leftUpperArm.quaternion.copy(down.left);B.rightLowerArm.quaternion.copy(ID);B.leftLowerArm.quaternion.copy(ID);}}; // 倒地：胳膊放下来
 const face=(now,dt)=>{if(opt.zm){const I=vr.mesh.morphTargetInfluences;I.fill(0);const a_=now-(r.atkAt||-1e9)<400;I[1]=.55;I[a_?4:5]=a_?.8:.2;return;}
  const F=vr.face,h_=r.hit,hurt=h_&&now-h_.t<450,fire=now-(r.fireT||-1e9)<900,glad=now-(r.killT||-1e9)<1600&&!hurt;
  if(now>vr.blinkT+140)vr.blinkT=now+1800+Math.random()*3200;const bl=now>vr.blinkT?Math.sin(Math.PI*(now-vr.blinkT)/140):0;
  //      眨眼 生气 难过 开心 a o 惊讶
  const t=[hurt?.75:0,fire&&!hurt&&!glad?.75:0,hurt?.85:0,glad?.8:0,hurt?.2:(!glad&&G.run>.5?.18:0),0,0],k=vr.snap?1:1-Math.exp(-dt*13),I=vr.mesh.morphTargetInfluences;
  for(let i=0;i<7;i++){F[i]+=(t[i]-F[i])*k;I[i]=F[i];}I[0]=Math.min(1,F[0]+(F[3]>.3?0:bl));};
 /* 转身和上身不再一帧到位 */
 const smooth=(dt)=>{const k=vr.snap?1:1-Math.exp(-dt*13);for(const n of ['spine','chest','head']){const q=B[n].quaternion,o=vr.q[n]||(vr.q[n]=q.clone());o.slerp(q,k);q.copy(o);}
  const y=r.g.rotation.y;if(vr.yaw===null||vr.snap)vr.yaw=y;let d_=Math.atan2(Math.sin(y-vr.yaw),Math.cos(y-vr.yaw));vr.yaw+=d_*(vr.snap?1:1-Math.exp(-dt*13));d_=Math.atan2(Math.sin(vr.yaw-y),Math.cos(vr.yaw-y));root.rotation.y=Math.PI+d_;};
 const base=root.updateMatrixWorld,tag=r.g.children.find(o=>o.isSprite&&o.position.y===1.75);
 root.updateMatrixWorld=function(force){if(!vr.dead){vr.k=VSET.size/VRMH;root.scale.setScalar(sc*vr.k);if(tag)tag.position.y=VSET.size+.28;const n0=vr.last;sync();const n1=vr.last,dt_=Math.min(.1,(n1-n0)/1000);smooth(dt_);face(n1,dt_);}else if(vr.fall)vr.fall();base.call(this,force);};
root.updateMatrixWorld();}
function vrmHit(e,k,dir,p){const m=e&&e.m,S=VRM_SHOT;VRM_SHOT=null;if(!m)return;
 const h={k,dir:dir?new THREE.Vector3(dir.x,0,dir.z).normalize():null,t:performance.now()};
 if(k==='shot'||k==='head'){
  // 落点：高度换算成占身高的比例；人机互射没有落点，按常见分布抽一个
  let f,px=e.pos?e.pos.x:0,pz=e.pos?e.pos.z:0;
  if(p&&e.hitboxes){const b=e.hitboxes(),H=b.length?b[b.length-1].y1-e.pos.y:0;f=H>0?(p.y-e.pos.y)/H:.65;px=p.x;pz=p.z;}
  else{const r=Math.random();f=r<.06?.9:r<.26?.25:.62;if(e.pos&&h.dir){const lat=r>.8?(Math.random()<.5?-.28:.28):(Math.random()-.5)*.16;px-=h.dir.z*lat;pz+=h.dir.x*lat;}}
  h.f=Math.max(.05,Math.min(.96,f));h.px=px;h.pz=pz;h.cx=e.pos?e.pos.x:px;h.cz=e.pos?e.pos.z:pz;
  h.lat=e.pos?Math.hypot(px-e.pos.x,pz-e.pos.z):0;h.zone=k==='head'||h.f>.8?'head':h.f<.42?'legs':h.lat>.22&&h.f>.45?'arm':'torso';
  const w=S&&S.w;h.gun=!w?'rifle':w.pel?'shotgun':w.dmg>=100?'sniper':'rifle';
  h.pow=w&&w.id==='pistol'?Math.max(3,Math.min(5.5,w.dmg*.08)):h.gun==='shotgun'?Math.max(3.5,8.8-S.dist*.35):h.gun==='sniper'?9:w?Math.max(3,Math.min(6.8,2.4+w.dmg*.065)):4.4;}
 m.hit=h;}
function vrmCause(m){const now=performance.now(),is=(o,ms)=>o&&now-o.t<ms;
 if(is(m.blast,200))return{k:'blast',p:m.blast.p};if(is(m.melee,400))return{k:m.melee.k,sw:m.melee.sw};
 if(m.burn&&now-m.burn<200&&!is(m.hit,120))return{k:'fire'};if(is(m.hit,400))return m.hit;return{k:m.burn&&now-m.burn<300?'fire':'shot'};}
/* 中枪时每个关节的初速度：整个人被带一点，离落点越近的关节被打得越狠，再按部位加动作 */
function vrmShot(info,n,p,d,side,v){const gun=info.gun||'rifle',zone=info.zone||(info.k==='head'?'head':'torso'),pow=info.pow||4.4,
  top=/chest|head|Arm|Hand/.test(n),legs=/Leg|Foot/.test(n),head=n==='head';
 const near=info.hp?Math.exp(-p.distanceToSquared(info.hp)/(.3*.3)):/chest/.test(n)?1:.2;
 const all=gun==='shotgun'?.75:gun==='sniper'?.55:.25;
 v.copy(d).multiplyScalar(pow*(all*(legs?.4:1)+near*(gun==='shotgun'?.6:1.1)));
 v.y+=top?.5:.1;
 if(gun==='shotgun')v.y+=pow*(legs?.12:.34);else if(gun==='sniper')v.y+=top?1.3:.5;
 if(zone==='head'){if(head){v.addScaledVector(d,pow*1.1);v.y+=1.8;}else if(legs)v.multiplyScalar(.4);}
 else if(zone==='legs'){if(legs){v.addScaledVector(d,pow*.9*(.3+near));v.y+=near*1.4;}else if(top){v.addScaledVector(d,-pow*.75);v.y-=1.6;}}  // 腿被打断：下身往后甩，上身往前栽
 else if(zone==='arm'){if(info.hp&&top){const same=(p.x-info.cx)*(info.hp.x-info.cx)+(p.z-info.cz)*(info.hp.z-info.cz)>0,arm=/Arm|Hand/.test(n);
  v.multiplyScalar(arm&&same?.8:.45);v.addScaledVector(d,arm?(same?pow*.3:-pow*.6):0);}else v.multiplyScalar(.5);} // 打在胳膊上：中弹那条胳膊被带走，另一侧反向，整个人拧过去，身子退得不多
 else if(head)v.addScaledVector(d,-pow*.25);   // 打在躯干：胸口先走，头滞后
}
/* 每个关节的初速度（米/秒） */
function vrmImpulse(info,n,p,d,side){const V=THREE.Vector3,top=/chest|head|UpperArm|Hand|LowerArm/.test(n),legs=/Leg|Foot/.test(n),head=n==='head',chest=n==='chest'||/UpperArm/.test(n),r=()=>Math.random()-.5,v=new V();
 const lt=new V(d.z,0,-d.x).multiplyScalar(info.sw||1); // 挥击扫过去的方向（出手方的左边为 1）
 switch(info.k){
  case 'knife':v.copy(d).multiplyScalar(chest?3.4:head?1.5:legs?.2:1.8).addScaledVector(lt,chest||head?2.6:legs?-.8:.6);v.y+=top?-.8:0;break;
  case 'bat':v.copy(d).multiplyScalar(top?4.5:legs?2.2:3.5).addScaledVector(lt,head?8:top?6:legs?-1.8:2);v.y+=legs?4:top?2.8:3.4;break;
  case 'shovel':v.copy(d).multiplyScalar(head?4.5:chest?3.2:legs?-.8:1);v.y+=head?-3.5:chest?-1.8:n==='hips'?-2.5:0;break;
  case 'blast':{const o=p.clone().sub(info.p);const dist=o.length();o.y=0;o.normalize();const k=Math.max(4.5,9.5-dist);v.copy(o).multiplyScalar(k*(legs?1.25:1));v.y+=k*(legs?1.1:head?.45:.75);v.x+=r()*3;v.z+=r()*3;break;}
  case 'fire':v.copy(d).multiplyScalar(chest||head?.9:n==='hips'?-.3:0);v.y+=top?-.6:0;if(/LowerLeg/.test(n))v.addScaledVector(d,1.6);break;
  default:vrmShot(info,n,p,d,side,v);}
 v.x+=r()*.5;v.z+=r()*.5;return v;}
/* 两条线段上最近两点的参数 */
function vrmClosest(p1,q1,p2,q2){const d1x=q1.x-p1.x,d1y=q1.y-p1.y,d1z=q1.z-p1.z,d2x=q2.x-p2.x,d2y=q2.y-p2.y,d2z=q2.z-p2.z,rx=p1.x-p2.x,ry=p1.y-p2.y,rz=p1.z-p2.z,
 a=d1x*d1x+d1y*d1y+d1z*d1z||1e-9,e=d2x*d2x+d2y*d2y+d2z*d2z||1e-9,f=d2x*rx+d2y*ry+d2z*rz,c=d1x*rx+d1y*ry+d1z*rz,b=d1x*d2x+d1y*d2y+d1z*d2z,den=a*e-b*b,cl=x=>x<0?0:x>1?1:x;
 let s=den>1e-9?cl((b*f-c*e)/den):.5,t=(b*s+f)/e;if(t<0){t=0;s=cl(-c/a);}else if(t>1){t=1;s=cl((b-c)/a);}return[s,t];}
function vrmBodies(me){const n=new THREE.Vector3(),push=(q,w,k)=>{if(w<=0)return;q.p.addScaledVector(n,k*w);q.o.addScaledVector(n,k*w*.9);};
 for(const o of VRM_BODIES){if(o===me||o.age>2.8)continue;const still=o.age>1.6;const A=me.P,B=o.P;if(A.hips.p.distanceToSquared(B.hips.p)>6.25)continue;
  for(const [a0,a1,ra] of VRM_CAPS)for(const [b0,b1,rb] of VRM_CAPS){const p1=A[a0].p,q1=A[a1].p,p2=B[b0].p,q2=B[b1].p,[s,t]=vrmClosest(p1,q1,p2,q2);
   n.set(p1.x+(q1.x-p1.x)*s-p2.x-(q2.x-p2.x)*t,p1.y+(q1.y-p1.y)*s-p2.y-(q2.y-p2.y)*t,p1.z+(q1.z-p1.z)*s-p2.z-(q2.z-p2.z)*t);
   const L=n.length(),pen=ra+rb-L;if(pen<=0)continue;if(L<1e-5)n.set(0,1,0);else n.divideScalar(L);
   const k=Math.min(pen,.04)*.5,na=(1-s)*(1-s)+s*s,nb=(1-t)*(1-t)+t*t;
   push(A[a0],(1-s)/na,k);push(A[a1],s/na,k);if(!still){push(B[b0],(1-t)/nb,-k);push(B[b1],t/nb,-k);}}}}
function vrmRag(v,dir,info){const V=THREE.Vector3,Q=THREE.Quaternion,B=v.B,root=v.root,sc=root.scale.x;
 const W=n=>{const b=VRMC.bones.find(q=>q.n===n);return new V(b.w[0],b.w[1],b.w[2]);},HE=new V(0,.14,0);
 const names=['hips','chest','head','rightUpperArm','leftUpperArm','rightLowerArm','leftLowerArm','rightHand','leftHand','rightUpperLeg','leftUpperLeg','rightLowerLeg','leftLowerLeg','rightFoot','leftFoot'];
 const d=new V(dir&&dir.x||0,0,dir&&dir.z||0);if(d.lengthSq()<1e-4)d.set(Math.random()-.5,0,Math.random()-.5);d.normalize();
 const side=new V(-d.z,0,d.x);if(Math.random()<.5)side.negate();
 const P={},R={},step=1/60;
 // 落点换到模型身上：高度按身高比例
 if(info&&info.f){const feet=B.rightFoot.getWorldPosition(new V()).y-.1*sc;info.hp=new V(info.px,feet+info.f*VSET.size,info.pz);}
 for(const n of names){const p=n==='head'?B.head.localToWorld(HE.clone()):B[n].getWorldPosition(new V());R[n]=n==='head'?W('head').add(HE):W(n);
  const vel=vrmImpulse(info||{k:'shot'},n,p,d,side);
  P[n]={p,o:p.clone().addScaledVector(vel,-step),r:n==='head'?.1:n==='hips'||n==='chest'?.11:.05};}
 root.position.set(0,0,0);root.quaternion.identity();
 const C=[],link=(a,b,min,max)=>{const L=R[a].distanceTo(R[b])*sc;C.push([P[a],P[b],min===undefined?L:min,max===undefined?L:max,L]);};
 const T=['hips','chest','rightUpperArm','leftUpperArm','rightUpperLeg','leftUpperLeg'];
 for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++)link(T[i],T[j]);
 link('head','chest');
 for(const s of ['right','left']){link(s+'UpperArm',s+'LowerArm');link(s+'LowerArm',s+'Hand');link(s+'UpperLeg',s+'LowerLeg');link(s+'LowerLeg',s+'Foot');
  const arm=R[s+'UpperArm'].distanceTo(R[s+'Hand'])*sc,lg=R[s+'UpperLeg'].distanceTo(R[s+'Foot'])*sc;
  link(s+'UpperArm',s+'Hand',arm*.45,arm);link(s+'UpperLeg',s+'Foot',lg*.5,lg);}
 link('rightLowerLeg','leftLowerLeg',.08,.17);link('rightFoot','leftFoot',.08,.3); // 两腿保持并拢
 const collide=q=>{const p=q.p,r=q.r;let hit=false;
  for(const b of boxes){if(p.x<=b.x0-r||p.x>=b.x1+r||p.z<=b.z0-r||p.z>=b.z1+r||p.y<=b.y0-r||p.y>=b.y1+r)continue;
   const e=[p.x-b.x0+r,b.x1+r-p.x,p.z-b.z0+r,b.z1+r-p.z,b.y1+r-p.y];let k=0;for(let i=1;i<5;i++)if(e[i]<e[k])k=i;
   if(k===0)p.x-=e[0];else if(k===1)p.x+=e[1];else if(k===2)p.z-=e[2];else if(k===3)p.z+=e[3];else p.y+=e[4];hit=true;
   if(k<2)q.o.x=p.x;else if(k<4)q.o.z=p.z;else q.o.y=p.y;}
  const gy=groundAt(p.x,p.z,.05,p.y+.1,.25)+r;if(p.y<gy){p.y=gy;q.o.y=gy;hit=true;}
  if(hit){q.o.x+=(p.x-q.o.x)*.25;q.o.z+=(p.z-q.o.z)*.25;}};
 /* 关节活动范围：躯干坐标系 r=右 u=上 f=前。修正量同时记到上一帧位置上，避免凭空加速 */
 const lr=new V(),lu=new V(),lf=new V(),la=new V(),lb=new V(),lc=new V();
 const move=(q,v,k)=>{q.p.addScaledVector(v,k);q.o.addScaledVector(v,k*.8);};
 const frame=()=>{lu.subVectors(P.chest.p,P.hips.p).normalize();lr.subVectors(P.rightUpperLeg.p,P.leftUpperLeg.p).addScaledVector(lu,-lr.dot(lu)).normalize();lf.crossVectors(lu,lr);};
 /* 父关节→子关节的方向限制在 [右(朝外), 上, 前] 的范围里 */
 const cone=(a,b,sg,xr,yr,zr)=>{la.subVectors(b.p,a.p);const L=la.length()||1e-6;la.divideScalar(L);
  const c=(v,m)=>Math.min(m[1],Math.max(m[0],v)),x=la.dot(lr)*sg,y=la.dot(lu),z=la.dot(lf),X=c(x,xr),Y=c(y,yr),Z=c(z,zr);if(X===x&&Y===y&&Z===z)return;
  lb.set(0,0,0).addScaledVector(lr,X*sg).addScaledVector(lu,Y).addScaledVector(lf,Z).normalize().sub(la).multiplyScalar(L*.6);move(b,lb,.75);move(a,lb,-.25);};
 /* 铰链：中间关节只能朝 pole 那一侧弯 */
 const hinge=(a,m,b,pole,min)=>{la.subVectors(b.p,a.p);const L2=la.lengthSq()||1e-6,t=lb.subVectors(m.p,a.p).dot(la)/L2;lb.addScaledVector(la,-t);
  lc.copy(pole).addScaledVector(la,-pole.dot(la)/L2);if(lc.lengthSq()<1e-6)return;lc.normalize();const d=min-lb.dot(lc);if(d<=0)return;move(m,lc,d*.7);move(a,lc,-d*.3*(1-t));move(b,lc,-d*.3*t);};
 const pole=new V(),limits=()=>{frame();
  cone(P.chest,P.head,1,[-.5,.5],[.6,1],[-.4,.65]); // 脖子
  for(const [n,sg] of [['right',1],['left',-1]]){const S=P[n+'UpperArm'],E=P[n+'LowerArm'],H=P[n+'Hand'],hp=P[n+'UpperLeg'],K=P[n+'LowerLeg'],F=P[n+'Foot'];
   cone(S,E,sg,[-.35,1],[-1,.9],[-.45,1]);               // 肩：不能往背后翻
   cone(hp,K,sg,[-.25,.3],[-1,-.1],[-.3,.72]);            // 髋：往后只能摆一点，不劈叉
   pole.copy(lf).multiplyScalar(-1).addScaledVector(lu,-.4).addScaledVector(lr,.5*sg);hinge(S,E,H,pole,0);   // 手肘不反折
   hinge(hp,K,F,lf,.012);}};                                // 膝盖只能向后弯
 let age=0;const me={P,age:0};VRM_BODIES.push(me);v.body=me;const tmp=new V(),sim=()=>{age+=step;me.age=age;if(age>2.4)return;const was={};if(age>1)for(const n in P)was[n]=P[n].p.clone();
  // 落地一会儿后，还翘在半空的腿和头加快放平
  if(age>.7)for(const n in P)if(/Leg|Foot|head|Hand/.test(n)){const up=P[n].p.y-P.hips.p.y;if(up>.22)P[n].p.y-=.004;}for(const n in P){const q=P[n],p=q.p,vx=(p.x-q.o.x)*.99,vy=(p.y-q.o.y)*.99,vz=(p.z-q.o.z)*.99;q.o.copy(p);p.set(p.x+vx,p.y+vy-9.8*step*step,p.z+vz);}
  vrmBodies(me);
  for(let it=0;it<8;it++){for(const c of C){const a=c[0].p,b=c[1].p;tmp.subVectors(b,a);const L=tmp.length()||1e-6,t=L<c[2]?c[2]:L>c[3]?c[3]:L;if(t===L)continue;tmp.multiplyScalar((L-t)/L*.5);a.add(tmp);b.sub(tmp);}
   limits();
   if(it%3===2||it===7)for(const n in P)collide(P[n]);}
  if(age>1){const cap=Math.pow(Math.max(0,(2.4-age)/1.4),2)*.025;for(const n in P){const q=P[n],a=was[n],dx=q.p.x-a.x,dy=q.p.y-a.y,dz=q.p.z-a.z,h=Math.hypot(dx,dz);
    if(h>cap){const k=cap/h;q.p.x=a.x+dx*k;q.p.z=a.z+dz*k;}if(dy>cap)q.p.y=a.y+cap;q.o.lerp(q.p,.15);}}};
 /* 由两根参考轴求整体朝向 */
 const basis=(x,y)=>{const Y=y.clone().normalize(),X=x.clone().addScaledVector(Y,-x.dot(Y)).normalize(),Z=X.clone().cross(Y);return new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z));};
 const sub=(o,a,b)=>o[b].p?o[b].p.clone().sub(o[a].p):o[b].clone().sub(o[a]);
 const qh0=basis(sub(R,'leftUpperLeg','rightUpperLeg'),sub(R,'hips','chest')).invert(),qc0=basis(sub(R,'leftUpperArm','rightUpperArm'),sub(R,'hips','chest')).invert();
 const aim=(bone,parent,rest,want)=>{bone.quaternion.setFromUnitVectors(rest.clone().normalize(),want.normalize().applyQuaternion(parent.clone().invert()));return parent.clone().multiply(bone.quaternion);};
 const pose=()=>{const qh=basis(sub(P,'leftUpperLeg','rightUpperLeg'),sub(P,'hips','chest')).multiply(qh0),qc=basis(sub(P,'leftUpperArm','rightUpperArm'),sub(P,'hips','chest')).multiply(qc0);
  B.hips.position.copy(P.hips.p).divideScalar(sc);B.hips.quaternion.copy(qh);B.spine.quaternion.identity();B.spine.scale.set(1,1,1);B.chest.quaternion.copy(qh).invert().multiply(qc);
  aim(B.head,qc,sub(R,'chest','head'),sub(P,'chest','head'));
  for(const s of ['right','left']){const qa=aim(B[s+'UpperArm'],qc,sub(R,s+'UpperArm',s+'LowerArm'),sub(P,s+'UpperArm',s+'LowerArm'));aim(B[s+'LowerArm'],qa,sub(R,s+'LowerArm',s+'Hand'),sub(P,s+'LowerArm',s+'Hand'));
   const ql=aim(B[s+'UpperLeg'],qh,sub(R,s+'UpperLeg',s+'LowerLeg'),sub(P,s+'UpperLeg',s+'LowerLeg'));aim(B[s+'LowerLeg'],ql,sub(R,s+'LowerLeg',s+'Foot'),sub(P,s+'LowerLeg',s+'Foot'));B[s+'Foot'].quaternion.identity();}};
 pose();
 let acc=0,last=performance.now();const t0=last,life=Game.mode==='demo'&&D.rule==='bomb'?8:20.5;
 v.sim=sim;v.pose=pose;v.P=P;
 v.check=()=>{frame();let knee=1,hip=1;for(const n of ['right','left']){const h=P[n+'UpperLeg'].p,k=P[n+'LowerLeg'].p,f=P[n+'Foot'].p,l=f.clone().sub(h),t=k.clone().sub(h).dot(l)/l.lengthSq(),off=k.clone().sub(h).addScaledVector(l,-t),pl=lf.clone().addScaledVector(l,-lf.dot(l)/l.lengthSq()).normalize();knee=Math.min(knee,off.dot(pl));hip=Math.min(hip,k.clone().sub(h).normalize().dot(lf));}return[knee,hip];};
 v.fall=()=>{const now=performance.now(),t=(now-t0)/1000;acc+=Math.min(.1,(now-last)/1000);last=now;
  let n=0;while(acc>=step){acc-=step;if(t<2.8){sim();n++;}}
  if(n)pose();if(t>life-2.5&&!PUSH)root.position.y=-(t-life+2.5)*.4;};}
function vrmDie(m,dir){const v=m&&m.vrm;if(v&&v.zmFk){zmFkCorpse(m);return;}if(!v||v.dead||!m.g.visible||!m.g.parent)return;
 const info=vrmCause(m);if(!dir&&m.hit)dir=m.hit.dir;m.g.updateMatrixWorld(true);v.dead=true;const root=v.root;scene.attach(root);
 for(const n of ['leftUpperArm','rightUpperArm','leftUpperLeg','rightUpperLeg'])v.B[n].scale.set(1,1,1);v.B.head.scale.set(1,1,1);root.updateMatrixWorld(true);
 vrmRag(v,dir,info);v.cause=info.k;
 {const I=v.mesh.morphTargetInfluences;I.fill(0);I[0]=1;I[info.k==='blast'||info.k==='bat'?5:4]=.35;}
 // 倒地后骨骼离开了模型原点，按原包围球裁剪会整具消失
 root.traverse(o=>{if(o.isMesh)o.frustumCulled=false;});
 const gone=()=>{const b_=VRM_BODIES.indexOf(v.body);if(b_>=0)VRM_BODIES.splice(b_,1);scene.remove(root);root.children[0].children.forEach(o=>{if(o.isSkinnedMesh&&o.material!==VRM_OUT)o.material.dispose();});const i=VRM_DEAD.indexOf(gone);if(i>=0)VRM_DEAD.splice(i,1);};
 VRM_DEAD.push(gone);if(VRM_DEAD.length>12)VRM_DEAD[0]();if(!PUSH)setTimeout(gone,(Game.mode==='demo'&&D.rule==='bomb'?8:20.5)*1000);}
function vrmFPInit(){if(!VRMC)vrmInit();const D=(VRM_CUR||VRM_DATA).fp,V=THREE.Vector3,IT=(VRM_CUR||VRM_DATA).i32?Uint32Array:Uint16Array,dec=s=>{if(typeof s!=='string')return s.buffer;const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer;};
 const g=new THREE.BufferGeometry(),A=(n,T,s,size,norm)=>g.setAttribute(n,new THREE.BufferAttribute(new T(dec(s)),size,norm));
 A('position',Float32Array,D.pos,3);A('normal',Int8Array,D.nor,3,true);A('uv',Uint16Array,D.uv,2,true);A('skinIndex',Uint8Array,D.j,4);A('skinWeight',Uint8Array,D.w,4,true);A('aPart',Uint8Array,D.c,1);
 // 只画手（手腕以外）。小臂不用模型自带的网格（衣服下面的皮肤残缺，一弯就拧、鼓包），另外生成一根干净的
 const part=new Uint8Array(dec(D.c)),pos=new Float32Array(dec(D.pos)),all=new IT(dec(D.idx)),ix=[],cut=Math.abs(D.bones.find(q=>q.n==='rightHand').w[0])-.006;
 for(let i=0;i<all.length;i+=3)if([0,1,2].every(k=>part[all[i+k]]===2&&Math.abs(pos[all[i+k]*3])>cut-.012))ix.push(all[i],all[i+1],all[i+2]);
 g.setIndex(new THREE.BufferAttribute(new IT(ix),1));
 const root=new THREE.Group(),B={},W={},list=D.bones.map(b=>{const o=new THREE.Bone();B[b.n]=o;W[b.n]=new V(b.w[0],b.w[1],b.w[2]);return o;});
 D.bones.forEach((b,i)=>{const p=b.p<0?new V():W[D.bones[b.p].n];list[i].position.copy(W[b.n]).sub(p);(b.p<0?root:list[b.p]).add(list[i]);});
 const u={uTint:{value:lin(0x2f78d8).multiplyScalar(.42)},uEmis:{value:new THREE.Color(0)},uSk:{value:0}};
 const mm=vrmMat(u),ob=mm.onBeforeCompile,zu={uZa:{value:0},uPulse:{value:0},uZmom:{value:0}};
 // 光胳膊（不加衣袖和手套）
 // 腕口收成和小臂完全一致的椭圆，接缝处不会有台阶或锯齿
 const nf=v=>v.toFixed(4),H0=W.rightHand,wx=Math.abs(H0.x);
 mm.onBeforeCompile=sh=>{ob(sh);
  sh.vertexShader=sh.vertexShader.replace('vObj=position;','vObj=position;{float t=clamp(('+nf(wx+.014)+'-abs(position.x))/.016,0.,1.);vec2 c=vec2('+nf(H0.y)+','+nf(H0.z+.004)+'),d=transformed.yz-c;float e=length(d/vec2(.0156,.0218));transformed.yz=c+d*mix(1.,1./max(e,.001),t);}transformed+=objectNormal*.0004;');
  sh.vertexShader=sh.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n{float t=clamp(('+nf(wx+.022)+'-abs(position.x))/.022,0.,1.);vec3 rn=normalize(vec3(0.,(position.y-('+nf(H0.y)+'))/.00025,(position.z-('+nf(H0.z+.004)+'))/.00048));objectNormal=normalize(mix(objectNormal,rn,t));}');
  Object.assign(sh.uniforms,zu);sh.fragmentShader='uniform float uZa;\nuniform float uPulse;\nuniform float uZmom;\n'+sh.fragmentShader.replace('#include <alphatest_fragment>',
   'if(abs(vObj.x)<'+nf(wx-.006)+')discard;\ndiffuseColor=vec4(.66,.40,.30,1.);\n{float k=clamp(uZa*4.,0.,1.),v=1.-smoothstep(.04,.14+.14*uPulse,abs(zmN(vec3(abs(vObj.x)*150.,vObj.y*260.,vObj.z*260.))));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.27,.36,.25),vec3(.012,.022,.02),v*.85)*(1.-.28*uZmom),k);}\n#include <alphatest_fragment>');};
 const mesh=new THREE.SkinnedMesh(g,mm);mesh.frustumCulled=false;root.add(mesh);root.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(list),new THREE.Matrix4());
 const skin=new THREE.Color(.66,.40,.30),am=new THREE.MeshLambertMaterial({color:skin,emissive:skin.clone().multiplyScalar(.22),side:THREE.DoubleSide}),arm={};
 am.onBeforeCompile=sh=>{sh.uniforms.uGlow=VRM_GLOW;sh.fragmentShader='uniform float uGlow;\n'+sh.fragmentShader;Object.assign(sh.uniforms,zu);
  sh.vertexShader='attribute float aL;\nattribute float aA;\nvarying vec3 vZ;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvZ=vec3(aL,cos(aA),sin(aA));');
  sh.fragmentShader='uniform float uZa;\nuniform float uPulse;\nuniform float uZmom;\nvarying vec3 vZ;\n'+ZM_NOISE+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float k=smoothstep(vZ.x-.05,vZ.x+.02,uZa*.75),v=1.-smoothstep(.04,.14+.14*uPulse,abs(zmN(vec3(vZ.x*75.,vZ.y*2.6,vZ.z*2.6))));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.27,.36,.25),vec3(.012,.022,.02),v*.85)*(1.-.28*uZmom),k);}')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance=diffuseColor.rgb*uGlow;');};
 am.emissive.setRGB(0,0,0);
 for(const side of ['right','left']){const ag=new THREE.BufferGeometry(),N=VARM_N,M=VARM_M,id=[];ag.setAttribute('position',new THREE.BufferAttribute(new Float32Array((N+1)*M*3),3));
  ag.setAttribute('aL',new THREE.BufferAttribute(new Float32Array((N+1)*M),1));ag.setAttribute('aA',new THREE.BufferAttribute(new Float32Array((N+1)*M),1));
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const p=i*M+j,q=i*M+(j+1)%M;id.push(p,q,p+M,q,q+M,p+M);}
  ag.setIndex(id);arm[side]=new THREE.Mesh(ag,am);arm[side].frustumCulled=false;vmScene.add(arm[side]);}
 // 模型自带的短袖：记下每个顶点离手腕多远、在胳膊哪一侧，之后贴到生成的手臂上
 const uvA=new Uint16Array(dec(D.uv)),su=VFP_SU={uTint:{value:lin(0x2f78d8).multiplyScalar(.65)},uEmis:u.uEmis,uSk:{value:0}},sm=vrmMat(su);sm.skinning=false;sm.side=THREE.DoubleSide;
 const sleeve={},UY=W.rightUpperArm.y,UZ=W.rightUpperArm.z;
 for(const side of ['right','left']){const sg=side==='right'?1:-1,map=new Map(),loc=[],uv=[],id=[];
  for(let i=0;i<all.length;i+=3){const t=[all[i],all[i+1],all[i+2]];if(!t.every(k=>part[k]===1&&pos[k*3]*sg>0))continue;
   for(const k of t){if(!map.has(k)){map.set(k,loc.length);loc.push([wx-Math.abs(pos[k*3]),-(pos[k*3+2]-UZ),sg*-(pos[k*3+1]-UY)]);uv.push(uvA[k*2],uvA[k*2+1]);}id.push(map.get(k));}}
  const sg_=new THREE.BufferGeometry();sg_.setAttribute('position',new THREE.BufferAttribute(new Float32Array(loc.length*3),3));sg_.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(loc.length*3),3));
  sg_.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(uv),2,true));sg_.setAttribute('aPart',new THREE.BufferAttribute(new Uint8Array(loc.length).fill(1),1));sg_.setIndex(id);
  const m=new THREE.Mesh(sg_,sm);m.frustumCulled=false;m.visible=false;vmScene.add(m);sleeve[side]={m,loc};}
 root.visible=false;vmScene.add(root);VFP={root,B,W,arm,sleeve,zu};}
function vrmArmShape(side,wrist,F,N,D){const V=THREE.Vector3,mesh=VFP.arm[side],sc=VFP.root.scale.x,a=mesh.geometry.attributes.position,L=.5*sc;
 const th=F.clone().cross(N).multiplyScalar(side==='right'?1:-1).normalize(); // 拇指那一侧
 const p0=wrist.clone().addScaledVector(F,.004*sc).addScaledVector(th,-.004*sc),p3=p0.clone().addScaledVector(D,-L),
  p1=p0.clone().addScaledVector(F,-.07*sc),p2=p3.clone().addScaledVector(D,L*.55);
 const at=t=>{const u=1-t;return p0.clone().multiplyScalar(u*u*u).addScaledVector(p1,3*u*u*t).addScaledVector(p2,3*u*t*t).addScaledVector(p3,t*t*t);};
 let T=F.clone().negate(),x=th.clone(),len=0,prev=at(0);const rings=[];
 for(let i=0;i<=VARM_N;i++){const t=Math.pow(i/VARM_N,1.4),c=at(t),T2=at(Math.min(1,t+.01)).sub(at(Math.max(0,t-.01))).normalize();
  x.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(T,T2));T=T2;len+=c.distanceTo(prev);prev=c;rings.push({l:len/sc,c,x:x.clone(),y:T.clone().cross(x).normalize()});
  const y=T.clone().cross(x).normalize(),l=len/sc;let k=1;while(k<VARM_R.length-1&&VARM_R[k][0]<l)k++;
  const r0=VARM_R[k-1],r1=VARM_R[k],f=Math.min(1,Math.max(0,(l-r0[0])/(r1[0]-r0[0]))),rx=(r0[1]+(r1[1]-r0[1])*f)*sc,ry=(r0[2]+(r1[2]-r0[2])*f)*sc;
  for(let j=0;j<VARM_M;j++){const g=j/VARM_M*Math.PI*2,p=c.clone().addScaledVector(x,Math.cos(g)*rx).addScaledVector(y,Math.sin(g)*ry);a.setXYZ(i*VARM_M+j,p.x,p.y,p.z);mesh.geometry.attributes.aL.setX(i*VARM_M+j,l);mesh.geometry.attributes.aA.setX(i*VARM_M+j,g);}}
 a.needsUpdate=true;mesh.geometry.attributes.aL.needsUpdate=mesh.geometry.attributes.aA.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.visible=true;
 // 袖子：原模型里袖口离手腕约 .29，往手腕方向收一截，第一人称里才看得见
 const S=VFP.sleeve[side],sp=S.m.geometry.attributes.position;
 S.loc.forEach(([l0,oa,ob],i)=>{const l=Math.max(0,l0-.075);let k=1;while(k<rings.length-1&&rings[k].l<l)k++;const q0=rings[k-1],q1=rings[k],f=Math.min(1.5,Math.max(0,(l-q0.l)/Math.max(1e-5,q1.l-q0.l)));
  let j=1;while(j<VARM_R.length-1&&VARM_R[j][0]<l)j++;const need=VARM_R[j][1]+.004,r=Math.hypot(oa,ob)||1e-5,g=Math.max(r,need)/r*sc;
  const p=q0.c.clone().lerp(q1.c,f).addScaledVector(q0.x,oa*g).addScaledVector(q0.y,ob*g);sp.setXYZ(i,p.x,p.y,p.z);});
 sp.needsUpdate=true;S.m.geometry.computeVertexNormals();S.m.visible=true;}
function vrmHand(side,C,F,N,D,off,curl){const V=THREE.Vector3,Q=THREE.Quaternion,{B,W,root}=VFP,sc=root.scale.x,sg=side==='right'?1:-1;
 const f=F.clone().normalize(),n=N.clone().addScaledVector(f,-N.dot(f)).normalize(),d=D.clone().normalize();
 const ang=d.angleTo(f);if(ang>VARM_BEND)d.applyQuaternion(new Q().slerp(new Q().setFromUnitVectors(d,f),(ang-VARM_BEND)/ang));
 const wrist=C.clone().addScaledVector(f,-off[0]*sc).addScaledVector(n,-off[1]*sc);
 const U=side+'UpperArm',L=side+'LowerArm',H=side+'Hand',F0=new V(sg,0,0),N0=new V(0,-1,0),qh=vrmBasis(f,n).multiply(vrmBasis(F0,N0).invert());
 // 整只手当刚体摆：腕部蒙皮不参与弯折，就不会拧成麻花
 B[U].quaternion.copy(qh);B[L].quaternion.identity();B[H].quaternion.identity();
 B[U].position.copy(wrist).sub(root.position).divideScalar(sc).sub(W[H].clone().sub(W[U]).applyQuaternion(qh));
 const axis=F0.clone().cross(N0),K=[.95,1.05,.8];
 for(const [g,a] of [['Index',curl[0]],['Middle',curl[1]],['Ring',curl[1]*1.04],['Little',curl[1]*1.08]])['Proximal','Intermediate','Distal'].forEach((s,i)=>{const b=B[side+g+s];if(b)b.quaternion.setFromAxisAngle(axis,a*K[i]);});
 const tp=B[side+'ThumbIntermediate'],t0=B[side+'ThumbProximal'];if(t0&&tp){const dir=W[side+'ThumbIntermediate'].clone().sub(W[side+'ThumbProximal']).normalize(),ta=dir.clone().cross(N0.clone().addScaledVector(F0,.4)).normalize();
  ['Proximal','Intermediate','Distal'].forEach((s,i)=>{const b=B[side+'Thumb'+s];if(b)b.quaternion.setFromAxisAngle(ta,curl[2]*[.7,.8,.6][i]);});}
 vrmArmShape(side,wrist,f,n,d);}
function vrmBoxArms(show){for(const g of [rifle,pistol,knife,bat,shovel])for(const c of g.children)if(c.userData&&c.userData.arm)c.visible=show;}
 // 右手掌心朝左，左手掌心朝右
/* 感染后的第一人称：不拿武器，两条空手臂、手指张开成爪；左右手轮流抓；刚感染时抽搐 */
function vrmZmHands(mt,age){const V=THREE.Vector3,v=(x,y,z)=>new V(x,y,z),mix=(a,b,k)=>a.lerp(b,k);knife.visible=false;
 const nx=Math.min(1,vmCam.aspect/1.5+.1),tw=Math.max(0,1-age/1.1),sp=P.sprinting?1:0,bob=Math.sin(P.bobPh||Game.t*9),j=()=>(Math.random()-.5)*.07*tw;
 for(const [side,sg] of [['right',1],['left',-1]]){
  let C=v(sg*.2*nx+j(),-.215+Math.sin(Game.t*2+sg)*.008+sp*(.05+bob*sg*.03)+j(),-.5-sp*.05+j()),F=v(-sg*.22,.42-.15*sp,-1),N=v(-sg*.35,-1,-.25),curl=[.35,.45,.25];
  const mine=(P.meleeN&1)?side==='right':side==='left';
  if(mt>=0&&mt<1&&mine){const up=Math.min(1,mt/.25),dn=Math.min(1,Math.max(0,(mt-.25)/.3)),back=Math.max(0,(mt-.62)/.38),
    keep=C.clone(),kf=F.clone(),kn=N.clone();
   mix(C,v(sg*.3*nx,-.02,-.46),up);mix(F,v(-sg*.2,.95,-.5),up);mix(N,v(-sg*.5,-.3,-.9),up);
   mix(C,v(-sg*.1*nx,-.24,-.62),dn);mix(F,v(-sg*.75,.05,-.7),dn);mix(N,v(-sg*.2,-1,-.1),dn);
   mix(C,keep,back);mix(F,kf,back);mix(N,kn,back);curl=[.55,.7,.4];}
  vrmHand(side,C,F,N,v(-sg*.34,.6,-.72),[.048,.02],curl);
  [['Index',.17],['Middle',.02],['Ring',-.13],['Little',-.28]].forEach(([g,a])=>{const b=VFP.B[side+g+'Proximal'];if(b)b.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(v(0,1,0),sg*a));});}
 VFP.B.leftUpperArm.scale.setScalar(1);}
function vrmFP(){const on=vrmMe()&&!P.veh&&!P.zip;
 if(!on){if(VFP_on){VFP_on=false;rifle.rotation.y=pistol.rotation.y=0;VFP.root.visible=VFP.arm.right.visible=VFP.arm.left.visible=VFP.sleeve.right.m.visible=VFP.sleeve.left.m.visible=false;vrmBoxArms(true);}return;}
 if(!VRMC)vrmInit();if(!VFP)vrmFPInit();VFP_on=true;vrmBoxArms(false);
 {const c=vrmCls(P.cls),m=vrmSnow(); // 袖子跟着兵种换
  VFP_SU.uTint.value.copy(P.nurse||c===1?new THREE.Color(.9,.92,.95):c===3?new THREE.Color(...(m===2?[.4,.29,.14]:m===1?[.66,.68,.7]:[.09,.12,.055])):lin(0x2f78d8).multiplyScalar(.65));}
 const V=THREE.Vector3,v=(x,y,z)=>new V(x,y,z),root=VFP.root,w=WEAP[P.cur],gun=w.model;
 root.visible=vmRoot.visible;VFP.arm.right.visible=VFP.arm.left.visible=VFP.sleeve.right.m.visible=VFP.sleeve.left.m.visible=false;if(!vmRoot.visible)return;root.scale.setScalar(1.12);
 const mt=(Game.t-P.meleeT)/P.meleeDur,quick=P.quickMelee&&mt<1&&P.cur!==2;
 // 原来的握把在画面下沿以外：VRM 模式下把枪抬高、推远一点，手才看得见（开镜时只推远，不动准星高度）
 {const hip=1-P.adsK,rk=P.reloading?Math.sin(Math.PI*Math.min(1,P.reloadT/w.reload)):0,O=[[.048,-.012],[.05,-.09],[.035,-.07],[.05,-.06],[.05,-.06]][P.cur];
  vmRoot.position.y+=O[0]*hip+.02*rk;vmRoot.position.x-=.02*rk;vmRoot.position.z+=O[1]-.17*rk;
  {const k=Math.min(1,Math.max(0,(-P.pitch-.45)/.7))*hip;vmRoot.position.x+=.1*k;vmRoot.position.y-=.05*k;} // 低头时枪让到右下，露出腿
  if(P.cur<2)gun.rotation.y=.11*hip*(1-rk);
  const narrow=Math.min(1,Math.max(0,(1.5-vmCam.aspect)/.9));vmRoot.position.x-=.06*narrow*hip;vmRoot.position.z-=.06*narrow*hip;}
 // 匕首：刀尖朝左上立起来，手腕才能是正常的握刀姿势
 if(P.cur===2)knife.rotation.set(1.2,.28,-.35);else if(quick){const e=Math.sin(mt*Math.PI);knife.rotation.x+=.95;knife.position.y+=.24*e;knife.position.x+=.05*e;}
  // 换弹：原动作把枪口压得很低、枪托翻到眼前像一块黑砖，改成枪口略抬、侧转露出弹匣
 if(P.reloading&&P.cur<2){const r=P.reloadT/w.reload,e=r<.2?r/.2:r>.8?(1-r)/.2:1;vmRoot.rotation.x+=.55*e;vmRoot.position.y+=.012*e;}
 vmRoot.updateMatrixWorld(true);
 const at=(o,p)=>o.localToWorld(p.clone()),dir=(o,p)=>p.clone().applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion())).normalize();
 // 小臂走向：右手从右下后方来，左手从画面底部偏左伸上来
 const DR=v(-.42,.72,-.55),DL=v(.3,.68,-.67);
 const grip=(o,c,F,N,D,off,curl)=>({C:at(o,c),F:dir(o,F),N:dir(o,N),D:D.clone(),off,curl});
 const knifeHold=()=>{const t=dir(knife,v(0,0,-1)),F=v(-.22,.12,-.97);F.addScaledVector(t,-F.dot(t)*.75).normalize();
  return {C:at(knife,v(0,0,.035)),F,N:t.clone().cross(F).normalize(),D:DR.clone(),off:[.05,.026],curl:[1.3,1.4,.4]};};
 const zf=!!P.zm&&Game.mode==='demo'&&D.rule==='zm',zg=zf?(performance.now()-(P.zt0||0))/1000:0;
 VFP.zu.uZa.value=zf?Math.min(1,.08+zg/1.1):0;VFP.zu.uZmom.value=zf&&P.mother?1:0;VFP.zu.uPulse.value=zf?Math.pow(Math.max(0,Math.sin(Game.t*6.6)),8):0;
 if(zf){VFP_SU.uTint.value.setRGB(.075,.095,.06);vrmZmHands(mt,zg);zmFPClaws(true,!!P.mother);return;}
 zmFPClaws(false,false);
 let R,L=null;
 if(P.cur===0){R=grip(gun,v(0,-.072,.102),v(.02,-.2,-1),v(-1,0,0),DR,[.046,.038],[.15,1.25,.45]);
  L=grip(gun,v(0,.002,-.29),v(.6,.45,-.66),v(.8,.6,0),DL,[.052,.043],[.85,.95,.6]);}
 else if(P.cur===1){R=grip(gun,v(0,-.055,.062),v(-.1,-.12,-1),v(-1,0,0),DR,[.048,.03],[.5,1.25,.4]);
  L=grip(gun,v(-.006,-.074,.05),v(.55,.2,-.8),v(.83,.25,.5),DL,[.046,.04],[1.05,1.1,.25]);}
 else if(P.cur===2)R=knifeHold();
 else{ // 棍、铲：手指方向按小臂走向来算（垂直于握柄），挥起来手臂始终从画面下方伸上来
  const ax=v(0,1,0).applyEuler(new THREE.Euler(.55,0,.55)),wa=dir(gun,ax);
  const hold=(t,D,sg)=>{const F=D.clone().normalize();F.addScaledVector(wa,-F.dot(wa));F.z-=.35;F.addScaledVector(wa,-F.dot(wa)).normalize();
   return {C:at(gun,ax.clone().multiplyScalar(t)),F,N:wa.clone().cross(F).multiplyScalar(sg).normalize(),D:D.clone(),off:[.048,.03],curl:[1.2,1.35,.65]};};
  R=hold(.03,DR,VFP_SG[0]);L=hold(.14,DL,VFP_SG[1]);}
 if(quick)R=knifeHold();
 vrmHand('right',R.C,R.F,R.N,R.D,R.off,R.curl);
 // 左手：换弹时去抓弹匣，跟着抽出来再插回去；扔雷时抬手甩出去
 const mag=gun.userData.mag;
 if(L&&P.reloading&&mag){const r=P.reloadT/w.reload,k=Math.min(1,Math.max(0,Math.min((r-.06)/.16,(.9-r)/.16))),e=k*k*(3-2*k);
  if(e>0){L.C.lerp(at(gun,mag.position.clone().add(v(0,-.035,0))),e);L.F.lerp(dir(gun,v(.35,.55,-.75)),e);L.N.lerp(dir(gun,v(1,.2,.2)),e);L.off=[.052,.044-.012*e];L.curl=[.8+.3*e,.9+.3*e,.3];}}
 const tt=(Game.t-P.throwT)/.45;
 if(tt>=0&&tt<1){const e=Math.sin(tt*Math.PI),k=Math.min(1,e*1.6),to=v((-.2+.14*tt)*Math.min(1,vmCam.aspect/1.5+.1),-.16+.16*e,-.42-.34*tt),F=v(.15,.7,-.7);
  if(!L)L={C:v(-.25,-.5,-.35),F:F.clone(),N:v(.6,0,-.6),D:DL.clone(),off:[.05,.02],curl:[.6,.7,.3]};
  L.C.lerp(to,k);L.F.lerp(F,k);L.N.lerp(v(.7,.2,-.6),k);L.curl=[.6,.7,.3];}
 // 单手武器时左手整个收起（缩成 0），不然会停在上一把枪的位置
 VFP.B.leftUpperArm.scale.setScalar(L?1:0);
 if(L)vrmHand('left',L.C,L.F,L.N,L.D,L.off,L.curl);}
function vrmBody(){const on=vrmMe()&&Game.state!=='menu'&&!P.dead&&!P.down&&!P.veh&&!P.zip&&!P.tp&&!D.cine&&!(PUSH&&(PUSH.exec||PUSH.peek));
 if(!on){if(VFB&&VFB.g.parent)scene.remove(VFB.g);return;}
 const zf=!!P.zm&&Game.mode==='demo'&&D.rule==='zm';
 const S=SKINS[skinI],key=skinI+P.cls+(zf?'z'+(P.mother?1:0):'');
 if(!VFB||VFB.key!==key){if(VFB&&VFB.g.parent)scene.remove(VFB.g);const b=buildBot('grunt',Object.assign({cls:P.cls},S.o,{outline:false,me:1},zf?{zm:{mom:!!P.mother,t0:P.zt0}}:null));if(!b.vrm)return;b.key=key;VFB=b;
  b.g.children.filter(o=>o.isSprite).forEach(o=>b.g.remove(o));
  const v=b.vrm;v.mesh.castShadow=false;if(v.gun)v.gun.scale.setScalar(1e-4);b.head.scale.setScalar(.001);
  for(const n of ['leftUpperArm','rightUpperArm'])v.B[n].scale.setScalar(.001);
  // 只留脖子以下的三角面（裙子和腿），领口盖一片，从上往下看不到里面
  if(!VFB_G){const G=v.mesh.geometry,p=G.attributes.position,ix=G.index.array;
   const cut=h=>{const ok=i=>p.getY(i)<h&&Math.abs(p.getX(i))<.2,out=[];for(let i=0;i<ix.length;i+=3)if(ok(ix[i])&&ok(ix[i+1])&&ok(ix[i+2]))out.push(ix[i],ix[i+1],ix[i+2]);
    const g=G.clone();g.morphTargetsRelative=true;g.setIndex(new THREE.BufferAttribute(new G.index.array.constructor(out),1));g.boundingSphere=G.boundingSphere;return g;};
   VFB_G=[cut(1.36)];} // 脖子以下全身
  b.full=VFB_G[0];
  const cap=new THREE.Mesh(new THREE.CircleGeometry(1,20),new THREE.MeshLambertMaterial({color:lin(0x2a2f3a),side:THREE.DoubleSide})); // 领口盖一片
  cap.rotation.x=-Math.PI/2;cap.scale.set(.05,.045,1);cap.position.set(0,.115,.03);v.B.upperChest.add(cap);b.cap=cap;}
 const b=VFB,v=b.vrm;if(!b.g.parent)scene.add(b.g);
 const low=!!P.slide||!!P.crouch;v.mesh.geometry=VFB_G[0];b.cap.visible=true;v.u.uPants.value=low?1:0;v.u.uCls.value=P.nurse?4:vrmCls(P.cls);if(b.nurseCap)b.nurseCap.visible=false;else if(v.nurseCap)v.nurseCap.visible=false; // 任何时候都是脖子以下整个身体
 v.vpos=P.pos;v.fwd=.34;v.slide=!!P.slide;v.crouch=!!P.crouch&&!P.slide;
 v.fpose=P.slide?{hy:.2,lean:1.15}:v.crouch?{hy:.34,lean:.12}:null;
 const yaw=P.slide?Math.atan2(P.slide.dx,P.slide.dz):P.yaw+Math.PI,back=.26,sx=Math.sin(P.yaw),cz=Math.cos(P.yaw);
 b.g.position.set(P.pos.x+sx*back,P.pos.y,P.pos.z+cz*back);b.g.rotation.y=yaw;
 if(low){ // 蹲下、滑铲：按领口的位置对齐镜头（领口固定在眼睛后下方），怎么摆都不会钻进身体
  b.g.updateMatrixWorld(true);const n=v.B.upperChest.localToWorld(new V3(0,.115,.03)),d=P.slide?.2:.19,h=P.slide?.23:.27;
  b.g.position.x+=P.pos.x+sx*d-n.x;b.g.position.y+=P.pos.y+P.eye-h-n.y;b.g.position.z+=P.pos.z+cz*d-n.z;}}
async function vrmConvert(buf){const V=THREE.Vector3,M4=THREE.Matrix4;
 const dv=new DataView(buf);if(buf.byteLength<20||dv.getUint32(0,true)!==0x46546c67)throw new Error('这不是 VRM 文件');
 const jl=dv.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl))),bin=20+jl+8;
 const ext=j.extensions||{},v0=ext.VRM,v1=ext.VRMC_vrm;if(!v0&&!v1)throw new Error('文件里没有 VRM 人体骨骼信息');
 const hb={};if(v0)for(const b of v0.humanoid.humanBones)hb[b.bone]=b.node;
 else{for(const k in v1.humanoid.humanBones)hb[k]=v1.humanoid.humanBones[k].node;
  for(const s of ['left','right'])if(hb[s+'ThumbMetacarpal']!==undefined){hb[s+'ThumbIntermediate']=hb[s+'ThumbProximal'];hb[s+'ThumbProximal']=hb[s+'ThumbMetacarpal'];}}
 for(const n of ['hips','head','leftHand','rightHand','leftUpperArm','rightUpperArm','leftLowerArm','rightLowerArm','leftUpperLeg','rightUpperLeg','leftLowerLeg','rightLowerLeg','leftFoot','rightFoot'])if(hb[n]===undefined)throw new Error('缺少骨骼：'+n);
 /* 节点世界矩阵 */
 const nodes=j.nodes,par={},world=[];nodes.forEach((n,i)=>(n.children||[]).forEach(c=>{par[c]=i;}));
 const wm=i=>{if(world[i])return world[i];const n=nodes[i],m=new M4();if(n.matrix)m.fromArray(n.matrix);else m.compose(new V().fromArray(n.translation||[0,0,0]),new THREE.Quaternion().fromArray(n.rotation||[0,0,0,1]),new V().fromArray(n.scale||[1,1,1]));
  if(par[i]!==undefined)m.premultiply(wm(par[i]));return world[i]=m;};
 const CT={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
 const acc=i=>{const a=j.accessors[i],c=NC[a.type],T=CT[a.componentType],n=a.count,out=new Float32Array(n*c);
  const read=(view,off,cnt,comp,Type)=>{const bv=j.bufferViews[view],st=bv.byteStride||comp*Type.BYTES_PER_ELEMENT,o=bin+(bv.byteOffset||0)+off,r=new Float64Array(cnt*comp),
    get={5120:'getInt8',5121:'getUint8',5122:'getInt16',5123:'getUint16',5125:'getUint32',5126:'getFloat32'}[Object.keys(CT).find(k=>CT[k]===Type)];
   for(let k=0;k<cnt;k++)for(let q=0;q<comp;q++)r[k*comp+q]=dv[get](o+k*st+q*Type.BYTES_PER_ELEMENT,true);return r;};
  if(a.bufferView!==undefined)out.set(read(a.bufferView,a.byteOffset||0,n,c,T));
  if(a.sparse){const s=a.sparse,ix=read(s.indices.bufferView,s.indices.byteOffset||0,s.count,1,CT[s.indices.componentType]),val=read(s.values.bufferView,s.values.byteOffset||0,s.count,c,T);
   ix.forEach((v,k)=>{for(let q=0;q<c;q++)out[v*c+q]=val[k*c+q];});}
  if(a.normalized){const d=a.componentType===5121?255:a.componentType===5123?65535:a.componentType===5120?127:32767;for(let k=0;k<out.length;k++)out[k]/=d;}
  return out;};
 /* 朝向和大小：右手要在 +x，胯高对齐到 .94 */
 const wpos=n=>new V().setFromMatrixPosition(wm(n)),flip=wpos(hb.rightHand).x<0?-1:1,hy=wpos(hb.hips).y;if(!(hy>.01))throw new Error('模型不是站立姿势');
 const k=.94/hy,fix=p=>p.set(p.x*flip*k,p.y*k,p.z*flip*k);
 const jw={};for(const n in hb)jw[n]=fix(wpos(hb[n]));
 const mid=(a,b,t)=>jw[a].clone().lerp(jw[b],t);
 if(!jw.spine)jw.spine=mid('hips','head',.1);if(!jw.chest)jw.chest=mid('spine','head',.25);if(!jw.upperChest)jw.upperChest=mid('chest','head',.4);if(!jw.neck)jw.neck=mid('upperChest','head',.6);
 for(const s of ['left','right'])if(!jw[s+'Shoulder'])jw[s+'Shoulder']=mid('upperChest',s+'UpperArm',.2);
 const rw=n=>jw[n].toArray().map(x=>+x.toFixed(4));
 const node2={};for(const n in hb)node2[hb[n]]=n;
 const up=n=>{while(n!==undefined&&!node2[n])n=par[n];return n===undefined?'hips':node2[n];};
 /* 全身用 20 根骨头；手指、眼睛、头发骨等并到上一级 */
 const bidx={};VRM_BASE_NAMES.forEach((n,i)=>bidx[n]=i);
 const toBase=n=>{let p=n;while(p!==undefined){const h=node2[p];if(h!==undefined&&bidx[h]!==undefined)return bidx[h];p=par[p];}return 0;};
 const BP={hips:-1,spine:'hips',chest:'spine',upperChest:'chest',neck:'upperChest',head:'neck'};for(const s of ['left','right'])Object.assign(BP,{[s+'Shoulder']:'upperChest',[s+'UpperArm']:s+'Shoulder',[s+'LowerArm']:s+'UpperArm',[s+'Hand']:s+'LowerArm',[s+'UpperLeg']:'hips',[s+'LowerLeg']:s+'UpperLeg',[s+'Foot']:s+'LowerLeg'});
 const bones=VRM_BASE_NAMES.map(n=>({n,p:BP[n]===-1?-1:bidx[BP[n]],w:rw(n)}));
 /* 第一人称手臂和手指 */
 const fpNames=[];for(const s of ['left','right']){fpNames.push(s+'UpperArm',s+'LowerArm',s+'Hand');for(const f of ['Thumb','Index','Middle','Ring','Little'])for(const q of ['Proximal','Intermediate','Distal'])if(jw[s+f+q])fpNames.push(s+f+q);}
 const fidx={};fpNames.forEach((n,i)=>fidx[n]=i);
 const toFp=n=>{let p=n;while(p!==undefined){const h=node2[p];if(h!==undefined){if(fidx[h]!==undefined)return fidx[h];if(!/Eye|Jaw|Toes/.test(h))return -1;}p=par[p];}return -1;};
 const fpBones=fpNames.map(n=>{let p=par[hb[n]];while(p!==undefined&&fidx[node2[p]]===undefined)p=par[p];return{n,p:p===undefined?-1:fidx[node2[p]],w:rw(n)};});
 /* 贴图拼成一张 */
 const mats=j.materials||[{}],prims=[];
 nodes.forEach((n,ni)=>{if(n.mesh===undefined)return;j.meshes[n.mesh].primitives.forEach(pr=>{if((pr.mode===undefined||pr.mode===4)&&pr.attributes.POSITION!==undefined)prims.push({pr,ni,n});});});
 const used=[...new Set(prims.map(p=>p.pr.material||0))],grid=Math.ceil(Math.sqrt(used.length)),AS=Math.min(4096,renderer.capabilities.maxTextureSize),CS=Math.floor(AS/grid);
 const cv=document.createElement('canvas');cv.width=cv.height=AS;const cx=cv.getContext('2d'),slot={};
 for(let s=0;s<used.length;s++){const mi=used[s],mt=mats[mi]||{},pbr=mt.pbrMetallicRoughness||{};slot[mi]=s;
  let col=pbr.baseColorFactor||[1,1,1,1],ti=pbr.baseColorTexture?pbr.baseColorTexture.index:undefined;
  const mp=v0&&v0.materialProperties&&v0.materialProperties[mi];if(mp){if(mp.vectorProperties&&mp.vectorProperties._Color)col=mp.vectorProperties._Color;if(mp.textureProperties&&mp.textureProperties._MainTex!==undefined)ti=mp.textureProperties._MainTex;}
  const t=document.createElement('canvas');t.width=t.height=CS;const x=t.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,CS,CS);
  if(ti!==undefined){const im=j.images[j.textures[ti].source];if(im&&im.bufferView!==undefined){const bv=j.bufferViews[im.bufferView];
    const bmp=await createImageBitmap(new Blob([new Uint8Array(buf,bin+(bv.byteOffset||0),bv.byteLength)],{type:im.mimeType||'image/png'}));x.clearRect(0,0,CS,CS);x.drawImage(bmp,0,0,CS,CS);bmp.close&&bmp.close();}}
  const id=x.getImageData(0,0,CS,CS),d=id.data,opaque=(mt.alphaMode||'OPAQUE')==='OPAQUE';
  for(let q=0;q<d.length;q+=4){d[q]*=Math.min(1,col[0]);d[q+1]*=Math.min(1,col[1]);d[q+2]*=Math.min(1,col[2]);d[q+3]=opaque?255:d[q+3]*(col[3]===undefined?1:col[3]);}
  cx.putImageData(id,(s%grid)*CS,Math.floor(s/grid)*CS);await new Promise(r=>setTimeout(r,0));}
 /* 表情：眨眼 生气 难过 开心 张嘴a 张嘴o 惊讶；每项记 [网格, 形变目标, 权重] */
 const EX=[[],[],[],[],[],[],[]];
 if(v0){const G=(v0.blendShapeMaster||{}).blendShapeGroups||[];['blink','angry','sorrow','joy','a','o','surprised'].forEach((n,t)=>{const g=G.find(q=>(q.presetName||'').toLowerCase()===n)||G.find(q=>(q.name||'').toLowerCase()===n);if(g)for(const b of g.binds||[])EX[t].push({mesh:b.mesh,i:b.index,w:b.weight/100});});}
 else{const P_=(v1.expressions||{}).preset||{};['blink','angry','sad','happy','aa','oh','surprised'].forEach((n,t)=>{for(const b of (P_[n]||{}).morphTargetBinds||[])EX[t].push({mesh:nodes[b.node].mesh,i:b.index,w:b.weight});});}
 /* 合并网格 */
 const O={pos:[],nor:[],uv:[],j:[],w:[],c:[],idx:[],mi:[],md:[]},F={pos:[],nor:[],uv:[],j:[],w:[],c:[],idx:[]};let nv=0,nf=0;
 for(const{pr,ni,n}of prims){const at=pr.attributes,mi=pr.material||0,name=(mats[mi]||{}).name||'';
  const pos=acc(at.POSITION),cnt=pos.length/3,nor=at.NORMAL!==undefined?acc(at.NORMAL):null,uv=at.TEXCOORD_0!==undefined?acc(at.TEXCOORD_0):null;
  const ix=pr.indices!==undefined?acc(pr.indices):Float32Array.from({length:cnt},(_,i)=>i);
  const skin=n.skin!==undefined&&at.JOINTS_0!==undefined?j.skins[n.skin]:null;let jm,joints,weights;
  if(skin){const ibm=skin.inverseBindMatrices!==undefined?acc(skin.inverseBindMatrices):null;joints=acc(at.JOINTS_0);weights=acc(at.WEIGHTS_0);
   jm=skin.joints.map((jn,i)=>{const m=wm(jn).clone();if(ibm)m.multiply(new M4().fromArray(ibm,i*16));return m;});}
  const cloth=/cloth|tops|bottom|skirt|pant|shirt|dress|uniform|outfit|jacket|coat|shoe|sock|服|衣|裙|裤|鞋/i.test(name),skinName=!cloth&&/skin|body|face|肌|肤|肤色/i.test(name),known=cloth||skinName||/hair|eye|brow|lash|mouth|teeth|髪|发|眼/i.test(name);
  const morph=[];if(pr.targets)EX.forEach((list,t)=>{for(const b of list)if(b.mesh===n.mesh&&pr.targets[b.i]&&pr.targets[b.i].POSITION!==undefined)morph.push({t,w:b.w,d:acc(pr.targets[b.i].POSITION)});});
  const s=slot[mi],p=new V(),q=new V(),m=new M4(),e=m.elements,nm=new THREE.Matrix3(),base=nv,part=new Uint8Array(cnt),fpOk=new Uint8Array(cnt),fpv=[];
  for(let v=0;v<cnt;v++){const bj=[0,0,0,0],bw=[0,0,0,0],fj=[0,0,0,0];let fdom=-1,best=-1;
   if(skin){e.fill(0);let sum=0;for(let c=0;c<4;c++){const w=weights[v*4+c],ji=joints[v*4+c];if(!w)continue;sum+=w;const a=jm[ji].elements;for(let z=0;z<16;z++)e[z]+=a[z]*w;
       bj[c]=toBase(skin.joints[ji]);bw[c]=w;const f=toFp(skin.joints[ji]);fj[c]=f<0?0:f;if(w>best){best=w;fdom=f;}}
     if(!sum){m.copy(wm(ni));bj[0]=0;bw[0]=1;}else{for(let z=0;z<16;z++)e[z]/=sum;for(let c=0;c<4;c++)bw[c]/=sum;}}
   else{m.copy(wm(ni));bj[0]=toBase(ni);bw[0]=1;}
   fix(p.fromArray(pos,v*3).applyMatrix4(m));nm.getNormalMatrix(m);
   if(nor){q.fromArray(nor,v*3).applyMatrix3(nm).normalize();q.x*=flip;q.z*=flip;}else q.set(0,0,-1);
   let U=uv?uv[v*2]:.5,W_=uv?uv[v*2+1]:.5;if(U<0||U>1)U-=Math.floor(U);if(W_<0||W_>1)W_-=Math.floor(W_);U=Math.min(.998,Math.max(.002,U));W_=Math.min(.998,Math.max(.002,W_));
   const au=((s%grid)+U)*CS/AS,av=(Math.floor(s/grid)+W_)*CS/AS;
   // 防走光：认不出是衣服的部分，胯部一律按皮肤处理（会涂深色）；胸口再单独标出来盖住
   let fl=cloth?1:skinName?2:0;if(!cloth&&(skinName||!known)){const ax=Math.abs(p.x);if(p.y>.72&&p.y<1&&ax<.22)fl=2;else if(p.y>1.08&&p.y<1.24&&ax<.14)fl=3;}
   O.pos.push(p.x,p.y,p.z);O.nor.push(q.x*127,q.y*127,q.z*127);O.uv.push(au*65535,av*65535);O.j.push(...bj);O.w.push(...bw.map(x=>Math.round(x*255)));O.c.push(fl);
   if(morph.length){const acc_=new Float32Array(21);let any=false;for(const mo of morph){q.fromArray(mo.d,v*3);const x=e[0]*q.x+e[4]*q.y+e[8]*q.z,y=e[1]*q.x+e[5]*q.y+e[9]*q.z,z=e[2]*q.x+e[6]*q.y+e[10]*q.z;
       acc_[mo.t*3]+=x*mo.w*flip*k;acc_[mo.t*3+1]+=y*mo.w*k;acc_[mo.t*3+2]+=z*mo.w*flip*k;if(Math.abs(x)+Math.abs(y)+Math.abs(z)>2e-5)any=true;}
     if(any){O.mi.push(nv);for(const a of acc_)O.md.push(Math.max(-32767,Math.min(32767,Math.round(a*1e5))));}}
   // 第一人称只要胳膊和手
   if(fdom>=0&&Math.abs(p.x)>.125&&p.y>1.05){fpOk[v]=1;const sw=bw.map((x,c)=>x);fpv[v]={p:[p.x,p.y,p.z],n:O.nor.slice(-3),uv:[au*65535,av*65535],j:fj,w:sw.map(x=>Math.round(x*255)),c:cloth?1:2};}
   nv++;}
  const map=new Map();
  for(let i=0;i+2<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2];O.idx.push(base+a,base+b,base+c);
   if(fpOk[a]&&fpOk[b]&&fpOk[c])for(const v of [a,b,c]){if(!map.has(v)){const f=fpv[v];map.set(v,nf++);F.pos.push(...f.p);F.nor.push(...f.n);F.uv.push(...f.uv);F.j.push(...f.j);F.w.push(...f.w);F.c.push(f.c);}F.idx.push(map.get(v));}}
  await new Promise(r=>setTimeout(r,0));}
 if(!O.idx.length)throw new Error('没有读到网格');
 let h=0;for(let i=1;i<O.pos.length;i+=3)h=Math.max(h,O.pos[i]);
 const pack=o=>({i32:true,pos:new Float32Array(o.pos),nor:new Int8Array(o.nor),uv:new Uint16Array(o.uv),j:new Uint8Array(o.j),w:new Uint8Array(o.w),c:new Uint8Array(o.c),idx:new Uint32Array(o.idx)});
 const d=Object.assign(pack(O),{bones,h,mi:new Uint32Array(O.mi),md:new Int16Array(O.md),canvas:cv,name:(v0&&v0.meta&&v0.meta.title)||(v1&&v1.meta&&v1.meta.name)||'自定义模型'});
 d.fp=Object.assign(pack(F),{bones:fpBones});d.tris=O.idx.length/3;return d;}
