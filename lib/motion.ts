// @ts-nocheck
// Animated scenes for the home page, drawn on a canvas: 0 noise into signal, 1 build, 2 secure, 3 run, 4 automate.
// The canvas is 960 x 540 units and scales to its width. Red always marks the one detail that matters.

const INK='#17181c',BODY='#4d5059',MUTED='#8b8e97',LINE='#ddd4c2',RED='#e5484d',GREEN='#14894a',BLUE='#2563eb',AMBER='#c98a1b';
const W=960,H=540,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>cl((t-a)/(b-a));
const io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out=t=>1-Math.pow(1-t,3),back=t=>{const c=1.70158,d=c+1;return 1+d*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return `rgba(${n>>16},${(n>>8)&255},${n&255},${a})`};
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function tx(c,s,x,y,font,color,align,a){c.save();c.globalAlpha*=(a===undefined?1:a);c.font=font;c.fillStyle=color;c.textAlign=align||'left';c.textBaseline='middle';c.fillText(s,x,y);c.restore()}
function card(c,x,y,w,h,r,o){o=o||{};c.save();c.shadowColor=o.shadow||'rgba(70,50,25,.16)';c.shadowBlur=o.blur===undefined?22:o.blur;c.shadowOffsetY=o.dy===undefined?8:o.dy;rr(c,x,y,w,h,r);c.fillStyle=o.fill||'#fffdf8';c.fill();c.restore();if(o.stroke!==null){rr(c,x,y,w,h,r);c.strokeStyle=o.stroke||'rgba(70,50,25,.13)';c.lineWidth=o.lw||1;c.stroke()}}
function check(c,x,y,s,color,p){p=p===undefined?1:p;c.save();c.strokeStyle=color;c.lineWidth=s*.22;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x-s*.42,y);const a=cl(p/.4),b=cl((p-.4)/.6);c.lineTo(x-s*.42+s*.3*a,y+s*.3*a);if(b>0)c.lineTo(x-s*.12+s*.56*b,y+s*.3-s*.66*b);c.stroke();c.restore()}
function backdrop(){}
function kicker(c,s,sub){tx(c,s.toUpperCase(),36,36,'500 11px "Geist Mono", monospace',RED);c.save();c.font='500 11px "Geist Mono", monospace';const w=c.measureText(s.toUpperCase()).width;c.restore();if(sub)tx(c,sub,36+w+12,36,'400 11px "Geist Mono", monospace',MUTED)}
function pill(c,x,y,s,col,a,sc){sc=sc===undefined?1:sc;c.save();c.globalAlpha*=a;c.translate(x,y);c.scale(sc,sc);c.font='500 13px "Geist Sans", sans-serif';const w=c.measureText(s).width+44;card(c,-w/2,-17,w,34,17,{blur:18,dy:6});c.beginPath();c.arc(-w/2+18,0,4.5,0,7);c.fillStyle=col;c.fill();tx(c,s,-w/2+31,1,'500 13px "Geist Sans", sans-serif',INK);c.restore()}

/* ───────── 01 noise into signal ───────── */
const NAMES=['HighErrorRate','KubePodCrashLooping','TargetDown','Latency p99','NodeMemoryPressure','DiskBusy','5xx spike','QueueLag','CPU use is unusual','PodNotReady','RestartsHigh','InventorySyncLag','Memory over limit','NightlyBatchSlow'];
function init1(){let s=7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};const P=[];let guard=0;
 while(P.length<47&&guard++<4000){const x=70+rnd()*820,y=70+rnd()*400,dx=(x-480)/190,dy=(y-255)/120;if(dx*dx+dy*dy<1)continue;if(x<300&&y>400)continue;if(P.some(p=>Math.abs(p.hx-x)<(P.length<14?120:46)&&Math.abs(p.hy-y)<30))continue;
  P.push({hx:x,hy:y,ph:rnd()*6.28,d:rnd(),w:22+rnd()*34,name:P.length<14?NAMES[P.length]:null,sev:rnd()<.3?RED:AMBER})}
 return{P,mx:-999,my:-999}}
function draw1(c,t,T,S){const cx=480,cy=250,rel=io(seg(t,10.7,11.9)),merged=seg(t,7.15,7.6)*(1-rel);
 backdrop(c,T,cl(merged));kicker(c,'03:07','on-call · prod-eu-west');
 for(let i=0;i<2;i++){const q=seg(t,4.4+i*.45,5.9+i*.45);if(q>0&&q<1){c.beginPath();c.arc(cx,cy,out(q)*430,0,7);c.strokeStyle=rgba(RED,(1-q)*.35);c.lineWidth=1.5;c.stroke()}}
 const listen=seg(t,4.4,5.2)*(1-rel);
 for(const p of S.P){const k=io(seg(t,5.3+p.d*.9,6.5+p.d*.9))*(1-rel);
  const drx=Math.sin(T*.55+p.ph)*9,dry=Math.cos(T*.45+p.ph*1.3)*7,a0=Math.atan2(p.hy-cy,p.hx-cx),r0=Math.hypot(p.hx-cx,p.hy-cy);
  let x=cx+Math.cos(a0+k*1.5)*r0*(1-k)+drx*(1-k),y=cy+Math.sin(a0+k*1.5)*r0*(1-k)+dry*(1-k);
  const md=Math.hypot(x-S.mx,y-S.my);if(md<110&&k<.3){const f=(1-md/110)*26;x+=(x-S.mx)/md*f;y+=(y-S.my)/md*f}
  if(k>.02&&k<.98){const k2=Math.max(0,k-.07),x2=cx+Math.cos(a0+k2*1.5)*r0*(1-k2),y2=cy+Math.sin(a0+k2*1.5)*r0*(1-k2);c.beginPath();c.moveTo(x2,y2);c.lineTo(x,y);c.strokeStyle=rgba(RED,.25*(1-k));c.lineWidth=1.4;c.stroke()}
  const al=Math.pow(1-k,1.4),sc=1-k*.55;if(al<.02)continue;c.save();c.globalAlpha=al;c.translate(x,y);c.scale(sc,sc);
  if(p.name){c.font='500 11.5px "Geist Sans", sans-serif';const w=c.measureText(p.name).width+30;card(c,-w/2,-13,w,26,7,{blur:12,dy:4,shadow:'rgba(23,24,28,.10)'});c.beginPath();c.arc(-w/2+11,0,3,0,7);c.fillStyle=listen>.5?MUTED:p.sev;c.fill();tx(c,p.name,-w/2+20,.5,'500 11.5px "Geist Sans", sans-serif',listen>.5?MUTED:INK)}
  else{rr(c,-p.w/2,-5,p.w,10,5);c.fillStyle=rgba('#8b8e97',.28+.2*Math.sin(T*2+p.ph));c.fill()}
  c.restore()}
 if(merged>0){const sh=seg(t,7.15,8.3);if(sh<1){c.beginPath();c.arc(cx,cy,out(sh)*250,0,7);c.strokeStyle=rgba(RED,(1-sh)*.5);c.lineWidth=2;c.stroke()}
  const pu=1+.07*Math.sin(T*3.4),R=15*back(cl(merged))*pu;const h=c.createRadialGradient(cx,cy,0,cx,cy,70);h.addColorStop(0,rgba(RED,.28*merged));h.addColorStop(1,rgba(RED,0));c.fillStyle=h;c.fillRect(cx-70,cy-70,140,140);
  c.save();c.translate(cx,cy);c.rotate(T*.5);c.setLineDash([3,7]);c.beginPath();c.arc(0,0,34,0,7);c.strokeStyle=rgba(RED,.5*merged);c.lineWidth=1.2;c.stroke();c.restore();
  c.beginPath();c.arc(cx,cy,Math.max(0,R),0,7);c.fillStyle=RED;c.fill();
  const q=out(seg(t,7.6,8.15))*(1-rel);if(q>0){c.save();c.globalAlpha=q;c.translate(0,(1-q)*14);card(c,cx-170,cy+58,340,64,14);tx(c,'ROOT CAUSE',cx-150,cy+79,'500 10.5px "Geist Mono", monospace',RED);tx(c,'confidence high',cx+150,cy+79,'400 10.5px "Geist Mono", monospace',MUTED,'right');tx(c,'Service postgres-primary selects 0 pods',cx-150,cy+102,'500 14.5px "Geist Sans", sans-serif',INK);c.restore()}}
 const n=Math.round(lerp(47,1,io(seg(t,5.3,7.2))*(1-rel)));tx(c,String(n),36,480,'700 76px "Geist Sans", sans-serif',n===1?RED:INK);c.save();c.font='700 76px "Geist Sans", sans-serif';const nw=c.measureText(String(n)).width;c.restore();
 tx(c,n===1?'root cause':'alerts firing',36+nw+14,492,'500 17px "Geist Sans", sans-serif',n===1?INK:BODY)}

/* ───────── 02 build ───────── */
const ST=[['commit','a1f3c9e'],['build','image · 84 MB'],['test','148 passed'],['scan','0 critical'],['deploy','prod-eu-west']];
function draw2(c,t,T){backdrop(c,T,1);const done=t>7.2,x0=60,w=136,h=88,gap=40,y=236,span=5*w+4*gap,t0=.8,step=1.25;
 kicker(c,'pipeline #2481',done?'passed in 6 min 12 s':'running');c.beginPath();c.arc(W-44,36,4,0,7);c.fillStyle=done?GREEN:rgba(AMBER,.5+.5*Math.sin(T*6));c.fill();
 const pr=cl((t-t0)/(5*step)),px=x0+pr*span;c.lineCap='round';c.beginPath();c.moveTo(x0,y+h/2);c.lineTo(x0+span,y+h/2);c.strokeStyle=LINE;c.lineWidth=3;c.stroke();
 c.beginPath();c.moveTo(x0,y+h/2);c.lineTo(px,y+h/2);c.strokeStyle=INK;c.lineWidth=3;c.stroke();
 ST.forEach((s,i)=>{const bx=x0+i*(w+gap),si=t0+i*step,run=t>=si&&t<si+1.05,ok=t>=si+1.05,lift=run?-6*Math.sin(Math.PI*seg(t,si,si+1.05)):0,q=out(seg(t,si+1.05,si+1.4));
  c.save();c.translate(0,lift);card(c,bx,y,w,h,14,{blur:run?30:16,dy:run?14:6,shadow:run?'rgba(23,24,28,.2)':'rgba(23,24,28,.09)',stroke:run?INK:'rgba(23,24,28,.08)',lw:run?1.6:1});
  tx(c,(i+1).toString().padStart(2,'0'),bx+16,y+22,'400 10.5px "Geist Mono", monospace',MUTED);tx(c,s[0],bx+16,y+46,'700 17px "Geist Sans", sans-serif',ok||run?INK:MUTED);
  tx(c,ok?s[1]:(run?'running…':'waiting'),bx+16,y+68,'400 11px "Geist Mono", monospace',ok?BODY:MUTED,'left',ok?q:1);
  if(run){c.beginPath();c.arc(bx+w-20,y+22,7,T*7,T*7+4.2);c.strokeStyle=INK;c.lineWidth=2;c.stroke()}
  if(ok){c.beginPath();c.arc(bx+w-20,y+22,9*back(q),0,7);c.fillStyle=GREEN;c.fill();check(c,bx+w-20,y+22,9,'#fff',q)}
  c.restore()});
 const chx=cl(px,x0+112,x0+span-112),ca=1-seg(t,7.0,7.4);if(ca>0){c.save();c.globalAlpha=ca;c.setLineDash([3,5]);c.beginPath();c.moveTo(px,170);c.lineTo(px,y-8);c.strokeStyle=rgba(INK,.35);c.lineWidth=1.2;c.stroke();c.setLineDash([]);
  card(c,chx-112,134,224,36,10,{blur:16,dy:6});c.beginPath();c.arc(chx-94,152,4,0,7);c.fillStyle=RED;c.fill();tx(c,'a1f3c9e',chx-82,152.5,'500 11.5px "Geist Mono", monospace',INK);tx(c,'fix: retry on 503',chx-22,152.5,'400 11px "Geist Mono", monospace',MUTED);
  c.beginPath();c.arc(px,y+h/2,6,0,7);c.fillStyle=RED;c.fill();c.beginPath();c.arc(px,y+h/2,12,0,7);c.fillStyle=rgba(RED,.18);c.fill();c.restore()}
 const r=seg(t,7.2,7.7),fo=1-seg(t,8.5,9);if(r>0){const ring=seg(t,7.2,8.4);c.beginPath();c.arc(480,430,out(ring)*120,0,7);c.strokeStyle=rgba(GREEN,(1-ring)*.4);c.lineWidth=2;c.stroke();pill(c,480,430,'Released · v2.3.1 · prod-eu-west',GREEN,fo,back(r))}}

/* ───────── 03 secure ───────── */
function draw3(c,t,T){const C=16,R=7,sz=34,g=8,x0=(W-(C*(sz+g)-g))/2,y0=152,bc=10,br=3,bx0=x0-30,bx1=x0+C*(sz+g)+22;
 const bp=seg(t,.6,5.4),beam=lerp(bx0,bx1,bp),tb=.6+((x0+bc*(sz+g)+sz/2-bx0)/(bx1-bx0))*4.8,patched=t>7.0,found=t>tb;
 backdrop(c,T,found&&!patched?0:1);kicker(c,'security scan','code · dependencies · image');
 let n=0;for(let r=0;r<R;r++)for(let k=0;k<C;k++){const x=x0+k*(sz+g),y=y0+r*(sz+g),f=seg(beam-(x+sz/2)+r*5,0,54),passed=f>.5,isBad=k===bc&&r===br;if(passed)n++;
  c.save();c.translate(x+sz/2,y+sz/2);let sx=1-.82*Math.sin(Math.PI*f);
  if(isBad&&found){const pf=seg(t,7.0,7.5);if(!patched){c.translate(Math.sin(T*46)*2.2*(1-seg(t,tb,tb+.7)),0);const s=1+.1*Math.sin(T*5);c.scale(s,s);rr(c,-sz/2,-sz/2,sz,sz,7);c.fillStyle=RED;c.fill();tx(c,'!',0,1,'700 17px "Geist Sans", sans-serif','#fff','center')}
   else{c.scale(1-.82*Math.sin(Math.PI*pf),1);rr(c,-sz/2,-sz/2,sz,sz,7);c.fillStyle=pf>.5?rgba(GREEN,.9):RED;c.fill();if(pf>.5)check(c,0,0,13,'#fff',seg(pf,.5,1))}}
  else{c.scale(sx,1);rr(c,-sz/2,-sz/2,sz,sz,7);c.fillStyle=passed?rgba(GREEN,.13):'#fffdf8';c.fill();c.strokeStyle=passed?rgba(GREEN,.38):'rgba(70,50,25,.2)';c.lineWidth=1.2;c.stroke();if(passed&&(k*7+r*3)%5===0)check(c,0,0,9,rgba(GREEN,.7),seg(f,.5,1))}
  c.restore()}
 if(bp>0&&bp<1){const gr=c.createLinearGradient(beam-70,0,beam,0);gr.addColorStop(0,rgba(RED,0));gr.addColorStop(1,rgba(RED,.13));c.fillStyle=gr;c.fillRect(beam-70,y0-16,70,R*(sz+g)+24);c.beginPath();c.moveTo(beam,y0-22);c.lineTo(beam,y0+R*(sz+g)+14);c.strokeStyle=RED;c.lineWidth=2;c.stroke();tx(c,'scanning',beam,y0-34,'500 10.5px "Geist Mono", monospace',RED,'center')}
 if(found){const q=out(seg(t,tb+.15,tb+.6))*(1-seg(t,8.5,8.9)),cxb=x0+bc*(sz+g)+sz/2,cyb=y0+br*(sz+g);if(q>0){c.save();c.globalAlpha=q;const kx=cxb-150,ky=44+(1-q)*10;
   c.beginPath();c.moveTo(cxb,cyb-4);c.lineTo(cxb,ky+72);c.strokeStyle=patched?GREEN:RED;c.lineWidth=1.4;c.setLineDash([3,4]);c.stroke();c.setLineDash([]);
   card(c,kx,ky,300,72,14);rr(c,kx+16,ky+14,patched?72:48,20,10);c.fillStyle=patched?GREEN:RED;c.fill();tx(c,patched?'PATCHED':'HIGH',kx+16+(patched?36:24),ky+24.5,'500 10px "Geist Mono", monospace','#fff','center');
   tx(c,'CVE-2024-45491',kx+(patched?98:74),ky+24.5,'700 14px "Geist Sans", sans-serif',INK);tx(c,patched?'libexpat bumped to 2.6.3':'libexpat 2.6.2 · fixed in 2.6.3',kx+16,ky+52,'400 11.5px "Geist Mono", monospace',BODY);c.restore()}}
 const by=488;tx(c,String(Math.min(112,n)),36,by,'700 30px "Geist Sans", sans-serif',INK);c.save();c.font='700 30px "Geist Sans", sans-serif';const nw=c.measureText(String(Math.min(112,n))).width;c.restore();tx(c,'of 112 scanned',36+nw+10,by+4,'500 14px "Geist Sans", sans-serif',BODY);
 if(found)pill(c,W-150,by,patched?'Release unblocked':'Release blocked',patched?GREEN:RED,1,patched?back(seg(t,7.0,7.5)):back(seg(t,tb,tb+.45)))}

/* ───────── 04 run ───────── */
const A30=Math.PI/6,isoP=(x,y,z)=>[480+(x-y)*Math.cos(A30)*.94,318+(x+y)*Math.sin(A30)*.94-z*.94];
function poly(c,pts,fill,stroke){c.beginPath();pts.forEach((p,i)=>{const q=isoP(p[0],p[1],p[2]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}}
function cube(c,x,y,z,w,d,h,top,left,right,st){poly(c,[[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],left,st);poly(c,[[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],right,st);poly(c,[[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],top,st)}
const NODES=[[-175,175],[0,0],[175,-175]],PODS=[[10,49],[49,49],[88,49]];
function draw4(c,t,T){const sick=t>=3&&t<6,repl=t>=6&&t<7.5,healed=t>=7.5;backdrop(c,T,sick?0:1);kicker(c,'cluster','prod-eu-west · 3 nodes');
 const st='rgba(70,50,25,.2)';
 for(let i=0;i<2;i++){const a=isoP(NODES[i][0]+65,NODES[i][1]+65,0),b=isoP(NODES[i+1][0]+65,NODES[i+1][1]+65,0);c.beginPath();c.moveTo(a[0],a[1]+34);c.lineTo(b[0],b[1]+34);c.strokeStyle='rgba(23,24,28,.14)';c.setLineDash([2,6]);c.lineWidth=1.6;c.stroke();c.setLineDash([]);
  for(let k=0;k<3;k++){const f=((T*.35+k/3+i*.17)%1),dir=k%2?1-f:f,x=lerp(a[0],b[0],dir),y=lerp(a[1],b[1],dir)+34,bad=sick&&k===1;c.beginPath();c.arc(x,y,3.2,0,7);c.fillStyle=bad?RED:INK;c.globalAlpha=Math.sin(Math.PI*f)*.9;c.fill();c.globalAlpha=1}}
 NODES.forEach((nd,i)=>{const [nx,ny]=nd,ctr=isoP(nx+65,ny+65,0);
  const sh=c.createRadialGradient(ctr[0],ctr[1]+30,10,ctr[0],ctr[1]+30,140);sh.addColorStop(0,'rgba(23,24,28,.13)');sh.addColorStop(1,'rgba(23,24,28,0)');c.save();c.translate(0,ctr[1]+30);c.scale(1,.5);c.translate(0,-(ctr[1]+30));c.fillStyle=sh;c.fillRect(ctr[0]-150,ctr[1]-120,300,300);c.restore();
  cube(c,nx,ny,-22,130,130,20,'#fffdf8','#e9e1d2','#ddd3c1',st);
  PODS.map((p,j)=>({p,j})).sort((a,b)=>(a.p[0]+a.p[1])-(b.p[0]+b.p[1])).forEach(({p,j})=>{const bad=i===1&&j===1;let z=1.6*Math.sin(T*1.6+i*2+j*1.3)+2,al=1,top='#fffdf8',l='#ece4d6',r='#e0d7c6';
   if(bad){if(sick){const b=Math.sin(T*9)>0;top=b?RED:'#f3a6a8';l=b?'#c93a3f':'#e58f92';r=b?'#b23338':'#d98589';z=2+Math.sin(T*30)*.8}
    if(repl){const o=seg(t,6,6.6),nw=seg(t,6.5,7.4);if(nw<=0){al=1-o;z=2-o*16;top=RED;l='#c93a3f';r='#b23338'}else{z=lerp(130,2,back(cl(nw))*.999+0);z=2+(1-out(nw))*130;al=cl(nw*3);top='#d9f2e3';l='#bfe3cf';r='#aed8c1'}}
    if(healed){const f=seg(t,7.5,8.6);top=f<1?'#d9f2e3':'#fffdf8';if(f<1){l='#cfe9da';r='#c0dfcd'}}}
   c.save();c.globalAlpha=al;cube(c,nx+p[0],ny+p[1],z,32,32,30,top,l,r,st);c.restore()});
  const top=isoP(nx+65,ny+65,128),bad=i===1&&(sick||repl);c.beginPath();c.moveTo(top[0],top[1]+30);c.lineTo(top[0],top[1]+62);c.strokeStyle='rgba(23,24,28,.18)';c.lineWidth=1;c.setLineDash([2,4]);c.stroke();c.setLineDash([]);
  const fl=Math.sin(T*1.2+i)*3;c.save();c.translate(0,fl);card(c,top[0]-78,top[1]-30,156,60,12,{blur:18,dy:8,stroke:bad?rgba(RED,.5):'rgba(23,24,28,.08)'});tx(c,'node-'+(i+1),top[0]-64,top[1]-14,'500 10.5px "Geist Mono", monospace',MUTED);
  tx(c,bad?'6 restarts':['cpu 38%','cpu 44%','cpu 31%'][i],top[0]+64,top[1]-14,'500 10.5px "Geist Mono", monospace',bad?RED:BODY,'right');
  c.beginPath();for(let q=0;q<26;q++){let v=Math.sin(T*1.8+q*.55+i*2)*4+Math.sin(T*.9+q*.21)*2;if(bad&&q>14)v+=(q-14)*(Math.sin(T*8+q)>0?2.4:-.6);const X=top[0]-64+q*5.1,Y=top[1]+12-v;q?c.lineTo(X,Y):c.moveTo(X,Y)}c.strokeStyle=bad?RED:INK;c.lineWidth=1.5;c.lineJoin='round';c.stroke();c.restore()});
 const msg=sick?'payments-api · CrashLoopBackOff':repl?'replacing the pod…':healed?'Pod replaced · 9 of 9 ready':'9 of 9 pods ready';pill(c,480,496,msg,sick?RED:repl?AMBER:GREEN,1,1)}

/* ───────── 05 automate ───────── */
const GN={web:[130,270],checkout:[350,150],cart:[350,390],payments:[590,210],cache:[520,452],db:[830,300]};
const GE=[['web','checkout',-1],['web','cart',1],['checkout','payments',-1],['cart','payments',1],['cart','cache',-1],['payments','db',-1]];
const HIT={db:1.0,payments:1.8,checkout:2.6,cart:2.6,web:3.4},TR=[['web','checkout',-1,'run_range_query'],['checkout','payments',-1,'get_pod_logs'],['payments','db',-1,'describe_object']];
function ctrl(a,b,s){const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);return[mx-dy/l*26*s,my+dx/l*26*s]}
function part(c,a,b,k,f){const q=[lerp(a[0],k[0],f),lerp(a[1],k[1],f)],r=[lerp(k[0],b[0],f),lerp(k[1],b[1],f)],s=[lerp(q[0],r[0],f),lerp(q[1],r[1],f)];c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(q[0],q[1],s[0],s[1]);c.stroke();return s}
function draw5(c,t,T){const fade=1-seg(t,10.3,11),found=seg(t,7.8,8.3)*fade;backdrop(c,T,t>1&&found<.5?0:1);kicker(c,'service map','prod-eu-west');
 for(let i=0;i<3;i++){const q=seg(t,1+i*.8,2.6+i*.8);if(q>0&&q<1){c.beginPath();c.arc(GN.db[0],GN.db[1],out(q)*330,0,7);c.strokeStyle=rgba(RED,(1-q)*.3);c.lineWidth=1.5;c.stroke()}}
 c.lineCap='round';GE.forEach(([a,b,s])=>{const A=GN[a],B=GN[b],k=ctrl(A,B,s);c.strokeStyle='rgba(23,24,28,.16)';c.lineWidth=2;part(c,A,B,k,1);
  if(HIT[b]!==undefined&&HIT[a]!==undefined){const f=seg(t,HIT[b],HIT[a])*fade;if(f>0){c.strokeStyle=rgba(AMBER,.75*fade);c.lineWidth=2.4;part(c,B,A,k,f)}}});
 TR.forEach(([a,b,s,tool],i)=>{const f=io(seg(t,4.8+i,5.8+i));if(f<=0)return;const A=GN[a],B=GN[b],k=ctrl(A,B,s);c.save();c.globalAlpha=fade;c.strokeStyle=RED;c.lineWidth=3.6;const h=part(c,A,B,k,f);
  if(f<1){const g=c.createRadialGradient(h[0],h[1],0,h[0],h[1],22);g.addColorStop(0,rgba(RED,.45));g.addColorStop(1,rgba(RED,0));c.fillStyle=g;c.fillRect(h[0]-22,h[1]-22,44,44);c.beginPath();c.arc(h[0],h[1],5.5,0,7);c.fillStyle=RED;c.fill()}
  const la=out(seg(f,.35,.8));if(la>0){const m=[.25*A[0]+.5*k[0]+.25*B[0],.25*A[1]+.5*k[1]+.25*B[1]];c.globalAlpha=la*fade;c.font='500 10.5px "Geist Mono", monospace';const w=c.measureText(tool).width+18;const oy=i===0?16:-34;card(c,m[0]-w/2,m[1]+oy-(1-la)*6,w,22,6,{blur:10,dy:3,fill:INK,stroke:null});tx(c,tool,m[0],m[1]+oy+11.5-(1-la)*6,'500 10.5px "Geist Mono", monospace','#fff','center')}
  c.restore()});
 for(const n in GN){const [x,y]=GN[n],hit=HIT[n]!==undefined&&t>=HIT[n]&&fade>.5,isDb=n==='db',col=hit?(isDb?RED:AMBER):GREEN,pop=hit?1+.08*(1-seg(t,HIT[n],HIT[n]+.4)):1;
  c.save();c.translate(x,y);c.scale(pop,pop);if(isDb&&found>0){c.beginPath();c.arc(0,0,44+6*Math.sin(T*3),0,7);c.strokeStyle=rgba(RED,.5*found);c.lineWidth=1.5;c.setLineDash([4,6]);c.stroke();c.setLineDash([])}
  card(c,-62,-21,124,42,12,{blur:16,dy:6,stroke:hit?rgba(col,.55):'rgba(23,24,28,.08)',lw:hit?1.5:1});c.beginPath();c.arc(-44,0,4.5,0,7);c.fillStyle=col;c.fill();if(hit){c.beginPath();c.arc(-44,0,9,0,7);c.fillStyle=rgba(col,.18);c.fill()}
  tx(c,n,-32,1,'500 14px "Geist Sans", sans-serif',INK);c.restore()}
 const sy=out(seg(t,3.6,4.1))*fade;if(sy>0){c.save();c.globalAlpha=sy;const [x,y]=GN.web;card(c,x-96,y-66-(1-sy)*6,124,26,8,{fill:INK,stroke:null,blur:12,dy:4});tx(c,'users see 5xx',x-34,y-52.5-(1-sy)*6,'500 11px "Geist Mono", monospace','#fff','center');tx(c,'symptom',x,y+38,'400 10.5px "Geist Mono", monospace',MUTED,'center');c.restore()}
 if(found>0){c.save();c.globalAlpha=found;const x=GN.db[0]-222,y=GN.db[1]+46+(1-found)*10;card(c,x,y,300,82,14);tx(c,'ROOT CAUSE',x+18,y+22,'500 10.5px "Geist Mono", monospace',RED);tx(c,'confidence high',x+282,y+22,'400 10.5px "Geist Mono", monospace',MUTED,'right');tx(c,'db: the Service selects 0 pods',x+18,y+45,'500 14.5px "Geist Sans", sans-serif',INK);check(c,x+24,y+65,9,GREEN);tx(c,'3 cited queries re-run',x+38,y+65.5,'400 11px "Geist Mono", monospace',BODY);c.restore()}
 const msg=t<1?'all services healthy':t<4.6?'a failure is spreading':t<7.8?'tracing back from the symptom…':'web → checkout → payments → db';tx(c,msg,36,500,'500 15px "Geist Sans", sans-serif',t>=7.8&&fade>.5?INK:BODY)}


/* ───────── runtime ───────── */
const SCENES=[[12.2,draw1,init1],[9.4,draw2,null],[9.4,draw3,null],[10,draw4,null],[11.2,draw5,null]];
const STILL=[8.6,7.9,6.2,4.5,8.8];

// Draws scene i on the canvas, looping while it is on screen. Returns a cleanup function and a replay function.
export function mount(cv,i){
 const [dur,draw,init]=SCENES[i],ctx=cv.getContext('2d'),S=init?init():{mx:-999,my:-999};
 const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let k=1,t0=performance.now(),vis=false,raf=0,dead=false;
 const size=()=>{const d=Math.min(2,window.devicePixelRatio||1),w=cv.clientWidth||W;cv.width=Math.round(w*d);cv.height=Math.round(w*9/16*d);k=cv.width/W;paint(performance.now())};
 const paint=now=>{const t=reduce?STILL[i]:((now-t0)/1000)%dur;ctx.setTransform(k,0,0,k,0,0);ctx.clearRect(0,0,W,H);draw(ctx,t,now/1000,S)};
 const loop=now=>{if(dead)return;paint(now);if(vis&&!reduce)raf=requestAnimationFrame(loop)};
 const move=e=>{const r=cv.getBoundingClientRect();S.mx=(e.clientX-r.left)/r.width*W;S.my=(e.clientY-r.top)/r.height*H};
 const leave=()=>{S.mx=S.my=-999};
 const io=new IntersectionObserver(es=>es.forEach(e=>{const was=vis;vis=e.isIntersecting;if(vis&&!was){t0=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}}),{threshold:.2});
 const start=()=>{if(dead)return;size();io.observe(cv)};
 window.addEventListener('resize',size);cv.addEventListener('pointermove',move);cv.addEventListener('pointerleave',leave);
 const fonts=document.fonts;if(fonts&&fonts.load)Promise.all(['500 12px "Geist Sans"','600 12px "Geist Sans"','400 12px "Geist Mono"'].map(f=>fonts.load(f))).then(start,start);else start();
 return{stop(){dead=true;cancelAnimationFrame(raf);io.disconnect();window.removeEventListener('resize',size);cv.removeEventListener('pointermove',move);cv.removeEventListener('pointerleave',leave)},replay(){t0=performance.now();if(!vis||reduce)paint(performance.now())}};
}
