
/* ---------------- 触屏键位：默认布局 + 自定义 ---------------- */
// a: 'r' 从右边量 / 'l' 从左边量；x,y 是按钮中心到该侧边、到底边的距离（px）；s 直径
const LAY_KEY='hgs-layout-v1',LAY_NAME={bFire:'开火',bFireL:'左开火',bAds:'瞄准',bCrouch:'蹲',bJump:'跳',bReload:'换弹',bSwap:'切枪',bInspect:'检视',bFrag:'手雷',bMolo:'燃烧弹'};
const LAY_DEF={op:.85,b:{
 bFire:{a:'r',x:80,y:150,s:90},          // 右拇指自然落点
 bAds:{a:'r',x:188,y:118,s:64},          // 拇指往左一滚
 bJump:{a:'r',x:46,y:46,s:58},           // 右下角，往下一抹
 bCrouch:{a:'r',x:158,y:40,s:54},        // 底边，和跳分开免得误触
 bReload:{a:'r',x:182,y:222,s:52},       // 瞄准上方
 bSwap:{a:'r',x:80,y:258,s:52},          // 开火正上方
 bInspect:{a:'r',x:272,y:284,s:44},
 bFrag:{a:'r',x:272,y:62,s:50},          // 投掷物放在拇指往左够的一列
 bMolo:{a:'r',x:272,y:172,s:50},
 bFireL:{a:'l',x:74,y:205,s:70,off:true} // 三指：左手食指
}};
const layClone=o=>JSON.parse(JSON.stringify(o));
function layLoad(){const L=layClone(LAY_DEF);try{const j=JSON.parse(localStorage.getItem(LAY_KEY)||'null');
  if(j&&j.b){if(typeof j.op==='number')L.op=j.op;for(const k in L.b)if(j.b[k])Object.assign(L.b[k],j.b[k]);}}catch(e){}return L;}
function laySave(){try{localStorage.setItem(LAY_KEY,JSON.stringify(LAY));}catch(e){}}
let LAY=layLoad(),LAYING=false,laySel='bFire';
function layApply(){for(const id in LAY.b){const el=document.getElementById(id);if(!el)continue;const c=LAY.b[id];
  el.style.width=el.style.height=c.s+'px';el.style.fontSize=Math.round(Math.max(11,c.s*.19))+'px';
  const edge=`calc(env(safe-area-inset-${c.a==='r'?'right':'left'},0px) + ${c.x-c.s/2}px)`;
  if(c.a==='r'){el.style.right=edge;el.style.left='auto';}else{el.style.left=edge;el.style.right='auto';}
  el.style.bottom=`calc(env(safe-area-inset-bottom,0px) + ${c.y-c.s/2}px)`;el.style.top='auto';
  el.hidden=!!c.off;el.style.opacity=LAY.op;el.classList.toggle('sel',LAYING&&id===laySel);}}
function laySelect(id){laySel=id;document.getElementById('laySel').textContent='选中：'+LAY_NAME[id];document.getElementById('laySize').value=LAY.b[id].s;layApply();}
function layOpen(){LAYING=true;document.body.classList.add('laying');document.getElementById('menu').hidden=true;document.getElementById('touch').hidden=false;
  document.getElementById('layBar').hidden=false;document.getElementById('layOp').value=LAY.op;document.getElementById('layL').checked=!LAY.b.bFireL.off;laySelect('bFire');}
function layClose(){laySave();LAYING=false;document.body.classList.remove('laying');document.getElementById('layBar').hidden=true;document.getElementById('menu').hidden=false;layApply();}
(function(){
 let drag=null;
 for(const id in LAY.b){const el=document.getElementById(id);
  el.addEventListener('pointerdown',e=>{if(!LAYING)return;e.preventDefault();laySelect(id);const r=el.getBoundingClientRect();
   drag={id,pid:e.pointerId,dx:e.clientX-(r.left+r.width/2),dy:e.clientY-(r.top+r.height/2)};try{el.setPointerCapture(e.pointerId);}catch(_){}document.body.classList.add('laydrag');});
  el.addEventListener('pointermove',e=>{if(!LAYING||!drag||drag.pid!==e.pointerId)return;const c=LAY.b[drag.id],W=innerWidth,H=innerHeight,h=c.s/2;
   const cx=Math.min(Math.max(e.clientX-drag.dx,h),W-h),cy=Math.min(Math.max(e.clientY-drag.dy,h),H-h);
   c.a=cx<W/2?'l':'r';c.x=Math.round(c.a==='l'?cx:W-cx);c.y=Math.round(H-cy);layApply();});
  const up=e=>{if(drag&&drag.pid===e.pointerId){drag=null;document.body.classList.remove('laydrag');}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);}
 document.getElementById('laySize').addEventListener('input',e=>{LAY.b[laySel].s=+e.target.value;layApply();});
 document.getElementById('layOp').addEventListener('input',e=>{LAY.op=+e.target.value;layApply();});
 document.getElementById('layL').addEventListener('change',e=>{LAY.b.bFireL.off=!e.target.checked;if(e.target.checked)laySelect('bFireL');else{if(laySel==='bFireL')laySelect('bFire');layApply();}});
 document.getElementById('layReset').addEventListener('click',()=>{LAY=layClone(LAY_DEF);document.getElementById('layOp').value=LAY.op;document.getElementById('layL').checked=false;laySelect('bFire');});
 document.getElementById('layDone').addEventListener('click',layClose);
 document.getElementById('layOpen').addEventListener('click',layOpen);
 layApply();
})();
