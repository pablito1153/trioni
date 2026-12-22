(function(){
  const raiz=document.getElementById('escenas'); if(!raiz) return;
  const $=(s,b=raiz)=>b.querySelector(s), escenario=$('.escenario'), escenas=[...raiz.querySelectorAll('.esc')], botones=[...raiz.querySelectorAll('.indice button')];
  const video=$('.taller'), cv=$('.chispas'), cx=cv.getContext('2d'), fondo=$('.esc-fondo'), mod=$('.modulo'), modImg=$('.modulo img'), intro=$('.intro');
  const lamS=$('.esc-seven .lamina'), rayos=$('.rayos'), pelota=$('.pelota'), lamM=$('.esc-martini .lamina'), obra=$('.obra'), plano=$('.plano'), regla=$('.regla'), lupa=$('.lupa');
  // las imagenes de cada escena se piden recien al acercarse
  const cargadas=new Set();
  function cargar(i){ if(cargadas.has(i)||!escenas[i]) return; cargadas.add(i); escenas[i].querySelectorAll('[data-src]').forEach(e=>{ if(e.dataset.poster) e.poster=e.dataset.poster; e.src=e.dataset.src; }); }
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ raiz.classList.add('quieto'); escenas.forEach((_,i)=>cargar(i)); return; }

  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), r=(a,b,x)=>clamp((x-a)/(b-a)), sale=t=>1-Math.pow(1-t,3), mezcla=t=>t*t*(3-2*t);
  // recorrido, en pantallas de scroll: donde entra cada escena y donde queda quieta
  const ENTRA=[0,1.5,3.1,4.85], CORTE=.8, PARADA=[1.15,2.7,4.45,6.05], FIN=6.2;
  const E=escenas.map((el,i)=>({el,corte:i?el.parentElement:null,texto:$('.proyecto',el)}));
  let W=0,H=0,dpr=1,p=0,px=0,py=0,mx=0,my=0,ang=0,vel=0,antY=scrollY,ult=0,visible=true,ch=[],golpe=0,uAnt=0,lx=.6,ly=.45,lr=0,lupaOn=false,lupaFin=0;
  function medir(){ W=raiz.clientWidth; H=escenario.clientHeight; dpr=Math.min(devicePixelRatio||1,2); cv.width=W*dpr; cv.height=H*dpr; }
  const meta=()=>clamp((scrollY-raiz.offsetTop)/innerHeight,0,FIN), celu=()=>W<=860;
  function texto(el,ent,sal,dy){ const o=clamp(ent*(1-sal)); el.style.opacity=o; el.style.transform=`translate3d(0,${(1-ent)*dy-sal*dy}px,0)`; el.style.visibility=o<.01?'hidden':'visible'; }

  // ── Zoilo: chispas ──
  function punto(){ const b=video.getBoundingClientRect(), z=cv.getBoundingClientRect(), s=Math.max(b.width/1920,b.height/1080), ox=celu()?.70:.5; return [b.left-z.left+(b.width-1920*s)*ox+1075*s, b.top-z.top+(b.height-1080*s)+985*s, s]; }
  function chispa(x,y,s,f=1){ const a=-Math.PI/2+(Math.random()-.5)*2.7, v=(240+Math.random()*900)*f*Math.max(.6,s); ch.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,d:.35+Math.random()*.9,g:1.6+Math.random()*3,b:Math.random()<.6}); }
  function estrella(x,y,s,t){
    const paso=Math.floor(t*12), az=n=>{ const v=Math.sin(paso*12.9898+n*78.233)*43758.5453; return v-Math.floor(v); };
    [['#00d4ff',150],['#f0f4ff',92]].forEach(([col,R],q)=>{ cx.fillStyle=col; cx.beginPath(); for(let i=0;i<26;i++){ const an=i/26*Math.PI*2+az(q)*.4, rr=(i%2?.17:.42+.58*az(i+q*40))*R*s*1.15; cx.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr); } cx.closePath(); cx.fill(); });
  }
  function chispas(dt,activa,t){
    cx.setTransform(dpr,0,0,dpr,0,0); cx.clearRect(0,0,W,H);
    if(activa){ const [x,y,s]=punto(); estrella(x,y,s,t); const ritmo=(Math.sin(t*2.1)+Math.sin(t*5.3+1)>-.3?330:40)*(celu()?.45:1); let n=ritmo*dt; n=Math.floor(n)+(Math.random()<n%1); while(n-->0&&ch.length<600) chispa(x,y,s); }
    cx.lineCap='round';
    ch=ch.filter(c=>{ c.t+=dt; if(c.t>c.d) return false; c.vy+=1500*dt; c.vx*=1-.9*dt; const ax=c.x,ay=c.y; c.x+=c.vx*dt; c.y+=c.vy*dt;
      if(c.y>H-3&&c.vy>0){ c.y=H-3; c.vy*=-.38; c.vx*=.7; }
      const k=1-c.t/c.d; cx.strokeStyle=c.b&&k>.35?'#f0f4ff':k>.2?'#00d4ff':'#0a6f9e'; cx.lineWidth=c.g*(.5+k*.7); cx.beginPath(); cx.moveTo(ax-c.vx*.012,ay-c.vy*.012); cx.lineTo(c.x,c.y); cx.stroke(); return true; });
  }
  // ── una funcion por escena: c = cuanto entro, s = cuanto la tapo la siguiente ──
  const PINTA=[
    (c,s,t)=>{ const baja=sale(r(.08,1.0,p)); fondo.style.transform=`translate3d(${-px*10-s*W*.05}px,${-py*6+(1-baja)*H*.02}px,0) scale(${1.05-.03*baja})`;
      mod.style.transform=`translate3d(${-px*26-s*W*.16}px,${-(1-baja)*H*1.12-py*10}px,0)`; modImg.style.transform=`rotate(${ang}rad)`; texto(intro,1,mezcla(r(.05,.42,p)),90); },
    (c,s,t,dt)=>{ const u=r(ENTRA[1]+.32,ENTRA[1]+1.0,p), w=lamS.clientWidth, h=lamS.clientHeight, q=1-u; if(u>=1&&uAnt<1) golpe=1; uAnt=u; golpe*=Math.exp(-dt*4.5);
      const sx=Math.sin(t*61)*7*golpe, sy=Math.cos(t*53)*7*golpe;
      lamS.style.transform=`translate3d(${(1-c)*W*.08-s*W*.08-px*10+sx}px,${-py*6+sy}px,0) scale(1.05)`;
      rayos.style.transform=`translate3d(${px*12}px,${py*8}px,0) rotate(${t*2.2+p*16}deg) scale(${.82+.18*mezcla(u)+.16*golpe})`;
      pelota.style.transform=`translate3d(${-q*w*.60}px,${q*h*.80-Math.sin(Math.PI*u)*h*.10}px,0) scale(${1+Math.pow(q,1.4)*3.4+.10*golpe}) rotate(${-q*560-14}deg) scaleX(${.64+.36*Math.pow(u,5)})`; },
    (c,s,t,dt)=>{ const d=mezcla(r(ENTRA[2]+.5,ENTRA[2]+1.2,p)), x=16+88*d, listo=d>=1; lamM.style.transform=`translate3d(${(1-c)*W*.08-s*W*.08-px*10}px,${-py*6}px,0) scale(1.05)`;
      if(!listo){ lr=0; obra.style.clipPath=`inset(0 ${100-x}% 0 0)`; plano.style.clipPath=`inset(0 0 0 ${x}%)`; regla.style.left=x+'%'; regla.style.visibility=d>0?'visible':'hidden'; lupa.style.visibility='hidden'; return; }
      obra.style.clipPath='none'; regla.style.visibility='hidden';
      if(lupaFin&&t>lupaFin){ lupaOn=false; lupaFin=0; }
      const R=Math.min(170,W*.24); lr+=((lupaOn?R:0)-lr)*(1-Math.exp(-dt*10)); if(lr<1) lr=0;
      plano.style.clipPath=`circle(${lr}px at ${lx*100}% ${ly*100}%)`; lupa.style.cssText=`left:${lx*100}%;top:${ly*100}%;--rl:${lr};visibility:${lr?'visible':'hidden'}`; },
    (c,s,t,dt)=>{ video.style.transform=`translate3d(${(1-c)*W*.08-px*8}px,0,0) scale(1.02)`; chispas(dt,c>.45,t); }
  ];
  function cuadro(ms){
    if(!visible){ ult=0; return; }
    requestAnimationFrame(cuadro);
    const dt=ult?Math.min((ms-ult)/1000,.05):.016; ult=ms; const t=ms/1000;
    p+=(meta()-p)*(1-Math.exp(-dt*9)); px+=(mx-px)*(1-Math.exp(-dt*5)); py+=(my-py)*(1-Math.exp(-dt*5));
    const dy=scrollY-antY; antY=scrollY; vel+=clamp(dy,-60,60)*.0011;                       // el scroll empuja la carga
    vel+=(-7.5*ang-.55*vel+.018*Math.sin(t*.8))*dt; ang=clamp(ang+vel*dt,-.16,.16);
    const C=ENTRA.map((e,i)=>i?mezcla(r(e,e+CORTE,p)):1); let act=0;
    E.forEach((e,i)=>{ const c=C[i], s=C[i+1]||0, ver=c>0&&s<1; if(p>ENTRA[i]-1.7) cargar(i); if(i&&p>ENTRA[i]+CORTE/2) act=i;
      if(e.corte){ e.corte.style.visibility=ver?'visible':'hidden'; const a=130-130*c, cl=x=>`polygon(${x}% 0,100% 0,100% 100%,${x-30}% 100%)`; if(ver){ e.corte.style.clipPath=cl(a-(c<1?1.1:0)); e.el.style.clipPath=cl(a-(c<1?0:1)); } }
      else e.el.style.visibility=ver?'visible':'hidden';
      const ent=i?sale(r(ENTRA[i]+.55,ENTRA[i]+.9,p)):sale(r(.72,1.05,p)), sig=ENTRA[i+1]; texto(e.texto,ver?ent:0,sig?mezcla(r(sig+.05,sig+.5,p)):0,70);
      if(ver) PINTA[i](c,s,t,dt); });
    const vz=C[3]>0; if(vz&&video.paused&&video.src) video.play().catch(()=>{}); else if(!vz&&!video.paused) video.pause(); if(!vz) ch=[];
    botones.forEach((b,i)=>b.setAttribute('aria-current',i===act&&p>.45));
  }
  new IntersectionObserver(([e])=>{ const v=e.isIntersecting; if(v&&(!visible||!ult)){ visible=true; requestAnimationFrame(cuadro); } visible=v; if(!v) video.pause(); }).observe(raiz);
  const ir=(i,suave)=>{ cargar(i); scrollTo({top:raiz.offsetTop+PARADA[i]*innerHeight,behavior:suave?'smooth':'instant'}); };
  botones.forEach((b,i)=>b.addEventListener('click',()=>ir(i,true)));
  E.forEach((e,i)=>e.texto.addEventListener('focusin',()=>{ if(Math.abs(meta()-PARADA[i])>.45) ir(i); }));   // teclado
  addEventListener('pointermove',e=>{ mx=e.clientX/innerWidth*2-1; my=e.clientY/innerHeight*2-1; },{passive:true});
  mod.addEventListener('pointermove',e=>{ if(e.pointerType==='mouse') vel-=clamp(e.movementX,-40,40)*.0007; },{passive:true});
  mod.addEventListener('pointerdown',e=>{ const b=mod.getBoundingClientRect(); vel+=(e.clientX<b.left+b.width*.55?-1:1)*.24; });
  escenas[1].addEventListener('pointerdown',e=>{ if(!e.target.closest('a')&&uAnt>=1) golpe=1; });
  const lente=e=>{ const b=lamM.getBoundingClientRect(); lx=(e.clientX-b.left)/b.width; ly=(e.clientY-b.top)/b.height; lupaOn=!e.target.closest('.proyecto'); };
  escenas[2].addEventListener('pointermove',e=>{ if(e.pointerType==='mouse'){ lente(e); lupaFin=0; } },{passive:true});
  escenas[2].addEventListener('pointerleave',e=>{ if(e.pointerType==='mouse') lupaOn=false; });
  escenas[2].addEventListener('pointerdown',e=>{ if(e.pointerType!=='mouse'){ lente(e); lupaFin=performance.now()/1000+2.2; } });
  escenas[3].addEventListener('pointerdown',e=>{ if(e.target.closest('a')) return; const b=cv.getBoundingClientRect(); for(let i=0;i<46;i++) chispa(e.clientX-b.left,e.clientY-b.top,.8,.75); });
  addEventListener('resize',medir); medir(); p=meta(); requestAnimationFrame(cuadro);
})();
