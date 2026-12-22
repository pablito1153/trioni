(function(){
  const raiz=document.getElementById('hero'); if(!raiz||!raiz.classList.contains('ini')) return;
  const $=(s,b=raiz)=>b.querySelector(s), campo=$('#rubro'), nombre=$('.nombre'), txt=$('.nombre span'), tabla=$('.tabla'), cartel=$('.cartel'), mods=$('.mods'), fondos=$('.ini-fondos'), pausa=$('.ini-pausa'), escena=$('.ini-escena'), hueco=$('.ini-cartel');
  const wa=$('#ini-wa'), frm=$('#ini-frm'), chips=[...raiz.querySelectorAll('.arm-opt')], quieto=matchMedia('(prefers-reduced-motion: reduce)').matches, celu=matchMedia('(max-width:860px)');
  const plano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  // que fondo le toca a cada rubro; lo que no este en la lista va con la ciudad, que sirve para todo
  const ESCENAS=[['perro',/veterin|perr|mascot|canin|felin|gato|pet ?shop|peluqueria canina|adiestra/],['pesas',/gimnas|\bgym|crossfit|entrena|fitness|pilates|boxeo|deport|\bclub|natacion|artes marciales/],
    ['campo',/campo|agr[oi]|tambo|semill|cereal|estancia|ganad|vivero|finca|cosech|chacra|huerta|fumiga|rural/],['panes',/panad|paster|panific|confiter|cafe|\bbar\b|resto|comida|pizz|cocin|aliment|almacen|diet|roti|gastro|catering|helad|cervec|hambur|vinot/],
    ['herramientas',/ferret|taller|mecanic|herramient|gomer|chap|torner|herrer|soldad|metal|industri|constru|electric|plomer|gasista|repuesto|lubric|carpint|fabric|corral|mantenim|service|bicicl|cerraj|pintur/]];
  const cual=r=>{ const p=plano(r); const e=ESCENAS.find(([,x])=>x.test(p)); return e?e[0]:'ciudad'; };
  const DEMO=[['Veterinaria',['turnos','clientes','stock']],['Taller mecánico',['turnos','stock','caja']],['Estudio contable',['equipo','turnos','sitio']],['Gimnasio',['turnos','caja','clientes']],['Productora agrícola',['stock','equipo','caja']],['Panadería',['vender','stock','caja']],['Inmobiliaria',['sitio','equipo','clientes']],['Ferretería',['vender','stock','caja']]];

  // ── cartel: el texto se acomoda solo, en una o dos lineas ──
  function partir(t){ const p=t.trim().split(/\s+/); if(p.length<2||t.length<12) return t.trim(); let m=null; for(let i=1;i<p.length;i++){ const a=p.slice(0,i).join(' '), b=p.slice(i).join(' '), d=Math.max(a.length,b.length); if(!m||d<m[0]) m=[d,a+'\n'+b]; } return m[1]; }
  let actual='Veterinaria';
  function escribir(t){ actual=t; txt.textContent=partir(t); txt.style.fontSize='100px'; const W=nombre.clientWidth, H=nombre.clientHeight, k=Math.min(W/txt.offsetWidth,H/txt.offsetHeight,H*.66/100); txt.style.fontSize=(100*k*.985).toFixed(1)+'px'; raiz.querySelectorAll('[data-rubro]').forEach(e=>e.textContent=t); }

  // ── fisica: el cartel es un pendulo y cada pieza cuelga con el suyo ──
  let ang=0, vel=0, piezas=[], ult=0, viva=true, anda=false;
  const empujar=f=>{ if(!quieto){ vel+=f; arrancar(); } };
  function cuadro(t){
    if(!viva){ anda=false; return; }
    const dt=Math.min(.034,(t-ult)/1000||.016); ult=t;
    const brisa=Math.sin(t/1700)*.34+Math.sin(t/2900+1)*.26, ac=-26*(ang-brisa)-1.5*vel; vel+=ac*dt; ang+=vel*dt; ang=Math.max(-9,Math.min(9,ang));
    cartel.style.transform=`rotate(${ang.toFixed(3)}deg)`;
    piezas.forEach(p=>{ const a=-46*p.a-2.6*p.v-ac*.42-26*(p.a+ang)*.35; p.v+=a*dt; p.a+=p.v*dt; if(p.y<0||p.vy){ p.vy+=(-p.y*190-p.vy*15)*dt; p.y+=p.vy*dt; if(Math.abs(p.y)<.2&&Math.abs(p.vy)<3) p.y=p.vy=0; } p.el.style.transform=`translate3d(0,${p.y.toFixed(1)}px,0) rotate(${p.a.toFixed(3)}deg)`; });
    requestAnimationFrame(cuadro);
  }
  function arrancar(){ if(!anda&&viva&&!quieto){ anda=true; ult=performance.now(); requestAnimationFrame(cuadro); } }

  // ── piezas colgadas ──
  function colgar(n,i=0){ if(piezas.some(p=>p.n===n)) return; const el=raiz.querySelector(`template[data-mod="${n}"]`).content.firstElementChild.cloneNode(true); const r=el.querySelector('[data-rubro]'); if(r) r.textContent=actual; mods.append(el);
    const p={n,el,a:quieto?0:(i%2?5:-5),v:0,y:quieto?0:-46,vy:.01}; piezas.push(p); if(!quieto){ el.animate([{opacity:0},{opacity:1}],{duration:180,delay:i*90,fill:'backwards'}); empujar((i%2?1:-1)*7); } }
  function descolgar(n){ const p=piezas.find(p=>p.n===n); if(!p) return; piezas=piezas.filter(q=>q!==p); if(quieto){ p.el.remove(); return; }
    const b=p.el.getBoundingClientRect(), c=raiz.getBoundingClientRect(), f=p.el.cloneNode(true); p.el.remove(); f.classList.add('cae'); Object.assign(f.style,{position:'absolute',left:b.left-c.left+'px',top:b.top-c.top+'px',width:b.width+'px',zIndex:2,pointerEvents:'none',transform:'none'}); f.setAttribute('aria-hidden','true'); raiz.append(f);
    f.animate([{transform:'none',opacity:1},{transform:`translateY(${120+Math.random()*60}px) rotate(${Math.random()<.5?-16:16}deg)`,opacity:0}],{duration:420,easing:'cubic-bezier(.5,0,.9,.5)'}).onfinish=()=>f.remove(); empujar(5); }
  function dejar(lista){ if(!mia&&celu.matches) lista=lista.slice(0,2); piezas.map(p=>p.n).filter(n=>!lista.includes(n)).forEach(descolgar); lista.forEach((n,i)=>colgar(n,i)); }

  // ── fondo: entra en diagonal, con el filo celeste adelante ──
  let fondo='perro', pedido=0; const url=n=>`source/escenas/rubro-${n}.webp`, listas=new Map();
  const traer=n=>{ if(!listas.has(n)){ const i=new Image(); i.src=url(n); i.alt=''; listas.set(n,(i.decode?i.decode():new Promise(r=>i.onload=r)).then(()=>i,()=>null)); } return listas.get(n); };
  async function pintar(n){ if(n===fondo) return; fondo=n; const yo=++pedido, i=await traer(n); if(!i||yo!==pedido) return; const nueva=i.cloneNode(); if(quieto){ fondos.replaceChildren(nueva); return; }
    const filo=document.createElement('div'); filo.className='corte'; fondos.append(filo,nueva); const de='polygon(140% 0,140% 0,120% 100%,120% 100%)', a='polygon(-20% 0,140% 0,120% 100%,-40% 100%)', o={duration:780,easing:'cubic-bezier(.7,0,.2,1)',fill:'both'};
    filo.animate([{clipPath:de},{clipPath:a}],o); nueva.animate([{clipPath:de},{clipPath:a}],{...o,delay:70}).onfinish=()=>{ while(fondos.firstChild!==nueva) fondos.firstChild.remove(); nueva.getAnimations().forEach(x=>x.cancel()); }; }

  // ── vuelta de muestra, hasta que la persona toca algo ──
  let turno=0, reloj=0, mia=false, parada=quieto;
  function mostrar(i){ const [r,m]=DEMO[i]; pintar(cual(r)); if(quieto){ escribir(r); dejar(m); return; }
    tabla.animate([{transform:'rotateX(0)'},{transform:'rotateX(88deg)'}],{duration:190,easing:'ease-in'}).onfinish=()=>{ if(mia) return; escribir(r); dejar(m); empujar(i%2?26:-26); tabla.animate([{transform:'rotateX(-88deg)'},{transform:'rotateX(14deg)',offset:.6},{transform:'rotateX(0)'}],{duration:420,easing:'ease-out'}); }; traer(cual(DEMO[(i+1)%DEMO.length][0])); }
  function agenda(){ clearInterval(reloj); if(!mia&&!parada&&viva&&!document.hidden) reloj=setInterval(()=>{ turno=(turno+1)%DEMO.length; mostrar(turno); },4600); }
  function tomar(){ if(mia) return; mia=true; clearInterval(reloj); pausa.hidden=true; tabla.getAnimations().forEach(a=>a.cancel()); dejar([]); if(!campo.value.trim()) escribir('Tu rubro'); }

  // ── pedido ──
  const items=()=>chips.filter(c=>c.getAttribute('aria-pressed')==='true');
  function pedidoTexto(){ const r=campo.value.trim(), it=items(), web=it.length>0&&it.every(c=>c.dataset.n==='sitio'), p=!it.length?'nada':web?'web':'medida';
    raiz.querySelectorAll('.ini-precio>div').forEach(d=>d.hidden=d.dataset.p!==p);
    const msg=['Hola Trioni, vengo de la web.',r&&`Me dedico a: ${r}`,it.length&&`Quiero resolver: ${it.map(c=>c.textContent.trim().toLowerCase()).join(', ')}`].filter(Boolean).join('\n');
    wa.href=`https://wa.me/5493525509152?text=${encodeURIComponent(msg)}`; const n=it.map(c=>c.dataset.n), TIPO={sitio:'Sitio web',vender:'Tienda online',turnos:'Turnero online',clientes:'Club de clientes'};
    const q=new URLSearchParams(), cuerpo=msg.split('\n').slice(1).join('\n'); if(cuerpo) q.set('mensaje',cuerpo); if(n.length) q.set('tipo',n.length===1&&n[0]==='otra'?'Quiero asesorarme':n.length===1&&TIPO[n[0]]||'Sistema de gestión'); frm.href='contacto.html'+(q.size?'?'+q:''); }
  let espera=0;
  campo.addEventListener('focus',tomar);
  campo.addEventListener('input',()=>{ tomar(); const v=campo.value.trim(); escribir(v||'Tu rubro'); empujar((Math.random()<.5?-1:1)*6); clearTimeout(espera); espera=setTimeout(()=>pintar(v?cual(v):'ciudad'),380); pedidoTexto(); });
  campo.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); campo.blur(); } });
  chips.forEach(c=>c.addEventListener('click',()=>{ tomar(); const on=c.getAttribute('aria-pressed')!=='true'; c.setAttribute('aria-pressed',on); on?colgar(c.dataset.n):descolgar(c.dataset.n); pedidoTexto(); }));
  pausa.addEventListener('click',()=>{ parada=!parada; pausa.classList.toggle('on',parada); pausa.setAttribute('aria-label',parada?'Seguir con la rotación de rubros':'Pausar la rotación de rubros'); agenda(); });
  let px=null; hueco.addEventListener('pointermove',e=>{ if(e.pointerType==='mouse'&&px!==null) empujar(Math.max(-3,Math.min(3,(e.clientX-px)*.09))); px=e.clientX; }); hueco.addEventListener('pointerleave',()=>px=null); hueco.addEventListener('click',()=>empujar(34));

  function medir(){ if(celu.matches){ const c=raiz.getBoundingClientRect(), b=hueco.getBoundingClientRect(); raiz.style.setProperty('--et',(b.top-c.top-14)+'px'); raiz.style.setProperty('--eh',(b.height+28)+'px'); } escribir(actual); }
  new ResizeObserver(medir).observe(hueco); if(document.fonts){ document.fonts.ready.then(medir); document.fonts.addEventListener('loadingdone',medir); } addEventListener('load',()=>{ medir(); document.fonts&&document.fonts.load('800 100px Archivo').then(medir,()=>{}); });
  new IntersectionObserver(([e])=>{ viva=e.isIntersecting; if(viva) arrancar(); agenda(); }).observe(raiz); document.addEventListener('visibilitychange',agenda);
  medir(); dejar(DEMO[0][1]); pedidoTexto(); traer('herramientas'); if(quieto) pausa.hidden=true; arrancar(); agenda();
})();
