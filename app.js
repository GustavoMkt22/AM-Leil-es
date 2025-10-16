// ===== Contagem
const NEXT_AUCTION_ISO = '2025-10-16T10:00:00-03:00';
document.getElementById('nextLabel').textContent =
  new Date(NEXT_AUCTION_ISO).toLocaleString('pt-BR',{dateStyle:'full',timeStyle:'short'});

const el = {
  dd: document.getElementById('dd'),
  hh: document.getElementById('hh'),
  mm: document.getElementById('mm'),
  ss: document.getElementById('ss')
};
const pad = n => String(n).padStart(2,'0');
function tick(){
  const now = new Date(), target = new Date(NEXT_AUCTION_ISO);
  let diff = Math.max(0, target - now);
  const d = Math.floor(diff/86400000); diff -= d*86400000;
  const h = Math.floor(diff/3600000);  diff -= h*3600000;
  const m = Math.floor(diff/60000);    diff -= m*60000;
  const s = Math.floor(diff/1000);
  el.dd.textContent = pad(d); el.hh.textContent = pad(h);
  el.mm.textContent = pad(m); el.ss.textContent = pad(s);
}
tick(); setInterval(tick,1000);

// ===== Live semanal (quinta 10h, 180min)
const LIVE_VIDEO_ID='dM02_AgAsy0', REF_TZ='-03:00', REF_START_ISO='2025-10-09', REF_HOUR=10, REF_MIN=0, FREQ_DAYS=7, WINDOW_MIN=180;
const z = n => String(n).padStart(2,'0');
const makeDate = (y,m,d,h=0,min=0)=>new Date(`${y}-${z(m)}-${z(d)}T${z(h)}:${z(min)}:00${REF_TZ}`);
const addDays = (dt,days)=>{const d=new Date(dt); d.setDate(d.getDate()+days); return d}
function nextOccurrence(baseISO,freq){
  const [y,m,d] = baseISO.split('-').map(Number);
  const base = makeDate(y,m,d,REF_HOUR,REF_MIN);
  const now = new Date();
  if(now<=base) return base;
  const diff = Math.ceil((now-base)/86400000);
  const steps = Math.ceil(diff/freq)*freq;
  return addDays(base,steps);
}
const inWindow = (start,min)=>{const now=new Date(); return now>=start && now<new Date(start.getTime()+min*60000)}

function renderPlayer(contentEl,vid){
  contentEl.innerHTML =
    `<div style="position:relative;width:100%;aspect-ratio:16/9;border-radius:16px;overflow:hidden">
       <iframe width="100%" height="100%" src="https://www.youtube.com/embed/${vid}?autoplay=1&rel=0"
         title="Leilão ao vivo" frameborder="0"
         allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
         allowfullscreen></iframe>
     </div>`;
}
function formatDiff(target){let d=Math.max(0,target-new Date());
  const D=Math.floor(d/86400000); d-=D*86400000;
  const H=Math.floor(d/3600000);  d-=H*3600000;
  const M=Math.floor(d/60000);
  return {d:D,h:H,m:M};
}
function renderFallback(contentEl,next){
  const {d,h,m}=formatDiff(next);
  const s=next.toLocaleString('pt-BR',{dateStyle:'full',timeStyle:'short'});
  const end=new Date(next.getTime()+WINDOW_MIN*60000);
  const sCal=next.toISOString().replace(/[-:]/g,'').replace('.000Z','Z');
  const eCal=end.toISOString().replace(/[-:]/g,'').replace('.000Z','Z');
  const link=`https://calendar.google.com/calendar/render?action=TEMPLATE&text=Leil%C3%A3o%20AM&dates=${sCal}/${eCal}&details=Leil%C3%A3o%20AM%20Leil%C3%B5es`;
  contentEl.innerHTML =
    `<div style="text-align:center;padding:24px">
       <h3 style="margin:0 0 6px;color:#101114">Nenhuma transmissão agora</h3>
       <p style="margin:0 0 14px;color:#3c4352">Próximo leilão: <strong>${s}</strong></p>
<div class="mini-countdown">
         <div class="cd"><strong>${z(d)}</strong><span>dias</span></div>
         <div class="cd"><strong>${z(h)}</strong><span>horas</span></div>
         <div class="cd"><strong>${z(m)}</strong><span>min</span></div>
       </div><br>
       <a class="btn btn-primary" href="${link}" target="_blank" rel="noopener">Definir lembrete</a>
     </div>`;
}
(function initLive(){
  const content = document.getElementById('live-content');
  const btn = document.getElementById('liveBtn');
  const start = nextOccurrence(REF_START_ISO,FREQ_DAYS);

  if(inWindow(start,WINDOW_MIN)){
    if(btn){ btn.href=`https://www.youtube.com/watch?v=${LIVE_VIDEO_ID}`; btn.style.display='inline-block'; }
    renderPlayer(content, LIVE_VIDEO_ID);
  }else{
    if(btn){ btn.style.display='none'; }
    renderFallback(content, start);
    setInterval(()=>renderFallback(content, start), 60000);
  }
})();

// ===== Destaques
const LOTES = [
  {titulo:'Lote 01 — 22 Novilhas Angus', desc:'Recria • 12–14 meses • 260 kg médio', img:'angus22.jpg'},
  {titulo:'Lote 02 — 18 Bezerros Nelore', desc:'Cria • 8–10 meses • desmamados',     img:'bezerros-nelore-mk-002.jpg'},
  {titulo:'Lote 03 — 30 Bois cruzados',   desc:'Engorda • 500+ kg • prontos p/ abate', img:'boiscruzados.webp'},
  {titulo:'Lote 04 — 25 Novilhas Girolando', desc:'Recria • 12–15 meses • lote homogêneo', img:'novilhasgirolando.webp'},
  {titulo:'Lote 05 — 15 Touros Nelore PO',  desc:'Genética • avaliação • prontos p/ cobertura', img:'touros.jpg'}
];
(function renderDestaques(){
  const wrap=document.getElementById('destaques');
  LOTES.forEach(l=>{
    const art=document.createElement('article');
    art.className='card card--white';
    art.setAttribute('role','listitem');
    art.tabIndex=0;
    art.innerHTML=`<div class="art"><img loading="lazy" decoding="async" src="${l.img}" alt="${l.titulo}"></div>
      <h3 style="margin:12px 0 6px">${l.titulo}</h3>
      <p style="margin:0">${l.desc}</p>`;
    wrap.appendChild(art);
  });
})();

// ===== Carrossel
(function carouselNav(){
  const scroller=document.getElementById('destaques');
  const prev=document.getElementById('prevLot');
  const next=document.getElementById('nextLot');
  if(!scroller) return;
  const step=() => scroller.clientWidth * 0.9;
  if(prev) prev.addEventListener('click',()=> scroller.scrollBy({left:-step(),behavior:'smooth'}));
  if(next) next.addEventListener('click',()=> scroller.scrollBy({left: step(),behavior:'smooth'}));
})();
(function carouselAuto(){
  const scroller = document.getElementById('destaques');
  if (!scroller) return;
  const GAP = 18, INTERVAL = 2500;
  const cardWidth = () => {
    const card = scroller.querySelector('article');
    return card ? card.getBoundingClientRect().width : scroller.clientWidth;
  };
  const step = () => cardWidth() + GAP;
  const atEnd = () => Math.ceil(scroller.scrollLeft + scroller.clientWidth) >= scroller.scrollWidth - 2;
  let timer = null;
  const start = () => { if (!timer) timer = setInterval(() => { if (atEnd()) scroller.scrollTo({ left: 0, behavior: 'auto' }); else scroller.scrollBy({ left: step(), behavior: 'smooth' }); }, INTERVAL); };
  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  scroller.addEventListener('mouseenter', stop);
  scroller.addEventListener('mouseleave', start);
  scroller.addEventListener('pointerdown', stop);
  scroller.addEventListener('wheel', stop, { passive: true });
  scroller.addEventListener('focusin', stop);
  scroller.addEventListener('focusout', start);
  document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
  let resizeTO; window.addEventListener('resize', () => { clearTimeout(resizeTO); resizeTO = setTimeout(() => { const s = step(); const nearest = Math.round(scroller.scrollLeft / s) * s; scroller.scrollTo({ left: nearest, behavior: 'auto' }); }, 150); });
  start();
})();

// ===== Agenda
const EVENTS=[
  {date:'2025-10-16T10:00:00-03:00',title:'Leilão Semanal — Quinta 10h',subtitle:'Cria & Recria • Transmissão ao vivo',mode:'Online'},
  {date:'2025-10-23T10:00:00-03:00',title:'Especial Engorda',subtitle:'Confinados • Lotes fechados',mode:'Híbrido'},
  {date:'2025-11-06T10:00:00-03:00',title:'Genética e Reprodutores',subtitle:'Touros PO • Avaliações',mode:'Online'}
];
function modeBadge(m){return `<span class="badge">${m}</span>`}
function addToCalendarLink(iso,mins=120){
  const s=new Date(iso), e=new Date(s.getTime()+mins*60000);
  const S=s.toISOString().replace(/[-:]/g,'').replace('.000Z','Z');
  const E=e.toISOString().replace(/[-:]/g,'').replace('.000Z','Z');
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=Leil%C3%A3o%20AM&dates=${S}/${E}&details=Leil%C3%A3o%20AM%20Leil%C3%B5es`;
}
(function renderAgenda(){
  const box=document.getElementById('agenda'), now=new Date();
  EVENTS.sort((a,b)=>new Date(a.date)-new Date(b.date))
    .filter(ev=>new Date(ev.date)>=now || (now-new Date(ev.date))<7*86400000)
    .forEach((ev,i)=>{
      const when=new Date(ev.date), label=when.toLocaleString('pt-BR',{dateStyle:'full',timeStyle:'short'});
      const row=document.createElement('div'); row.className='row'; row.style.animationDelay=`${.02+i*0.08}s`;
      row.innerHTML=`<div><strong>${label}</strong><br><small>${ev.title} • ${ev.subtitle}</small></div>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
          ${modeBadge(ev.mode)}
          <a class="btn btn-primary" style="padding:8px 12px" target="_blank" rel="noopener" href="${addToCalendarLink(ev.date)}">Adicionar ao calendário</a>
        </div>`;
      box.appendChild(row);
    });
})();

// ===== FAQ (apenas uma aberta)
document.getElementById('faq').addEventListener('toggle',e=>{
  if(e.target.tagName!=='DETAILS' || !e.target.open) return;
  document.querySelectorAll('#faq details').forEach(d=>{ if(d!==e.target) d.removeAttribute('open') })
},true);

// ===== Reveal + Stats + Ano
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(n=>io.observe(n));
const nums=document.querySelectorAll('.num');
const io2=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const el=e.target,end=+el.dataset.count;let cur=0;const step=Math.max(1,Math.round(end/50));const t=setInterval(()=>{cur+=step;if(cur>=end){cur=end;clearInterval(t)}el.textContent=cur},16);io2.unobserve(el)}}),{threshold:.6});
nums.forEach(n=>io2.observe(n));
document.getElementById('y').textContent=new Date().getFullYear();

// ===== Hero smart video
(function smartVideo(){
  const v=document.getElementById('heroVideo');
  if(!v || typeof IntersectionObserver === 'undefined') return;
  const obs=new IntersectionObserver(es=>{
    es.forEach(e=>{ e.isIntersecting ? v.play().catch(()=>{}) : v.pause(); });
  },{threshold:.15});
  obs.observe(v);
})();

/* ===== Debug (opcional): loga se algum clique for prevenido ou se houver cobertura sobre botões */
(function debugClicks(){
  // mostra no console se algum listener está chamando preventDefault()
  ['touchstart','pointerdown','click'].forEach(type=>{
    document.addEventListener(type, e=>{
      if(e.defaultPrevented) console.warn('Evento prevenido:', type, 'alvo:', e.target);
    }, true);
  });

  // detecta se algo está cobrindo os botões
  function isCovered(el){
    const r=el.getBoundingClientRect();
    const x=(r.left+r.right)/2, y=(r.top+r.bottom)/2;
    const topEl = document.elementFromPoint(x,y);
    return topEl && topEl!==el && !el.contains(topEl) ? topEl : null;
  }
  window.addEventListener('load', ()=>{
    document.querySelectorAll('a.btn, button').forEach(el=>{
      const blk=isCovered(el);
      if(blk) console.warn('Clicável coberto por:', blk, '->', el);
    });
  });
})();
/* ===== RESGATE DE CLIQUES PARA CTA (mobile) =====
   - Força navegação ao tocar em botões de ação.
   - Não interfere em outros links do site. */
(function linkRescue(){
  // limite aos botões que te interessam
  const selectors = 'a.btn, .cta-row a[href], .local-actions a[href]';

  function go(a){
    // se for externo/novo, abre nova aba; senão, mesma aba
    if (a.target === '_blank') {
      try { window.open(a.href, '_blank', 'noopener'); }
      catch(_) { location.assign(a.href); }
    } else {
      location.assign(a.href);
    }
  }

  function handler(e){
    const a = e.target && e.target.closest && e.target.closest(selectors);
    if (!a) return;

    // evita que qualquer outro listener bloqueie
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    // navega
    go(a);
  }

  // captura no topo da pilha de eventos
  document.addEventListener('pointerup', handler, true);
  document.addEventListener('touchend', handler, true);
  document.addEventListener('click', handler, true);
})();
