{
const MAIL=['agnova.vbf','gmail.com'].join('@');
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const root=document.documentElement;
root.classList.add('js');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

/* ---- kinetikus főcím ---- */
const k=$('.k'); let n=0;
$$('.k-line').forEach(l=>{const t=l.textContent;l.textContent='';for(const c of t){const s=document.createElement('span');s.className='ch';s.textContent=c;s.style.setProperty('--i',n++);l.append(s);}});
const chs=$$('.k .ch');
if(still){k.classList.add('settled');}
else{chs[chs.length-1].addEventListener('animationend',()=>k.classList.add('settled'),{once:true});setTimeout(()=>k.classList.add('settled'),4000);}
if(!still&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  let rects=[],raf=0,px=-1e4,py=-1e4;
  const measure=()=>{rects=chs.map(c=>{const r=c.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})};
  const apply=()=>{raf=0;if(!k.classList.contains('settled'))return;chs.forEach((c,i)=>{const d=Math.hypot(rects[i][0]-px,rects[i][1]-py);const f=Math.max(0,1-d/170);c.style.fontWeight=Math.round(850+50*f);});};
  k.addEventListener('pointerenter',measure);
  k.addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;if(!raf)raf=requestAnimationFrame(apply)});
  k.addEventListener('pointerleave',()=>{px=-1e4;py=-1e4;if(!raf)raf=requestAnimationFrame(apply)});
}

/* ---- elosztó, műszer, mérőzsinórok ---- */
const data=[
  {f:'F1',n:'Konyha',b:'B16',zs:'0,62',zl:'2,87',ri:'> 200',t:'23'},
  {f:'F2',n:'Tűzhely',b:'B20',zs:'0,48',zl:'2,30',ri:'> 200',t:'23'},
  {f:'F3',n:'Iroda',b:'B16',zs:'0,71',zl:'2,87',ri:'186',t:'27'},
  {f:'F4',n:'Világítás',b:'B10',zs:'0,84',zl:'4,60',ri:'> 200',t:'24'},
  {f:'F5',n:'Fürdő',b:'B16',zs:'0,66',zl:'2,87',ri:'142',t:'25'},
  {f:'F6',n:'Garázs',b:'B16',zs:'0,93',zl:'2,87',ri:'98',t:'24'}];
const X=[102,170,238,306,374,442];
const vis=$('.hero-visual'), board=$('.board'), wrapEl=$('#boardWrap'), door=$('#door'), meter=$('#meter');
const mcbs=$$('.mcb'), leds=mcbs.map(m=>m.querySelector('.led')), segs=$$('#segs li');
const rcdLed=$('#rcdLed'), stamp=$('#stamp'), verdict=$('#verdict'), rerun=$('#rerun'), read=$('#read');
const el=id=>document.getElementById(id);
const leadsSvg=el('leads');
let token=0, current=-1, done=new Set(), started=false;
let redPos={x:X[0],y:401}, redFrom=null, redTo=null, redT0=0;

function setText(d){el('mF').textContent=d.f;el('mN').textContent=d.n;el('mB').textContent=d.b;el('lZs').textContent=d.zl;}
function setVals(a,b,c){el('vZs').textContent=a;el('vRi').textContent=b;el('vT').textContent=c;}
function setVerdict(txt,cls){verdict.textContent=txt;verdict.className='vd'+(cls?' '+cls:'');}

/* képernyő-koordináták */
function rel(r){const v=vis.getBoundingClientRect();return{x:r.left-v.left,y:r.top-v.top,w:r.width,h:r.height};}
function bpt(x,y){const r=rel(board.getBoundingClientRect());const s=r.w/560;return{x:r.x+x*s,y:r.y+y*s,s};}
function jack(id){const r=rel(el(id).getBoundingClientRect());return{x:r.x+r.w/2,y:r.y+r.h/2};}
function setLine(l,a,b,w){l.setAttribute('x1',a.x);l.setAttribute('y1',a.y);l.setAttribute('x2',b.x);l.setAttribute('y2',b.y);l.setAttribute('stroke-width',w);}
function cable(path,body,tip,S,E,dir,s){
  const Q={x:E.x+dir.x*8*s,y:E.y+dir.y*8*s}, P={x:E.x+dir.x*34*s,y:E.y+dir.y*34*s};
  const d=Math.hypot(P.x-S.x,P.y-S.y), kk=Math.max(50,d*.5);
  const c1={x:S.x,y:S.y-kk*.55}, c2={x:P.x+dir.x*kk,y:P.y+dir.y*kk};
  path.setAttribute('d',`M${S.x} ${S.y} C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${P.x} ${P.y}`);
  path.setAttribute('stroke-width',Math.max(3,7*s));
  setLine(body,P,Q,Math.max(6,13*s));setLine(tip,Q,E,Math.max(2,3.2*s));
}
function drawLeads(){
  if(!leadsSvg.classList.contains('on'))return;
  const now=performance.now();
  if(redTo){const t=Math.min(1,(now-redT0)/420),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
    redPos={x:redFrom.x+(redTo.x-redFrom.x)*e,y:redFrom.y+(redTo.y-redFrom.y)*e};if(t>=1)redTo=null;}
  const E1=bpt(redPos.x,redPos.y), E2=bpt(504,470);
  cable(el('cRed'),el('pRedBody'),el('pRedTip'),jack('jackR'),E1,{x:0,y:1},E1.s);
  const db=Math.hypot(1,.75);
  cable(el('cBlk'),el('pBlkBody'),el('pBlkTip'),jack('jackB'),E2,{x:-1/db,y:.75/db},E2.s);
  if(redTo)requestAnimationFrame(drawLeads);
}
function moveRed(i,instant){const to={x:X[i],y:401};if(instant||still){redPos=to;redTo=null;drawLeads();return;}redFrom={...redPos};redTo=to;redT0=performance.now();requestAnimationFrame(drawLeads);}
new ResizeObserver(()=>drawLeads()).observe(vis);
addEventListener('resize',drawLeads);

const rnd=(a,b,dec)=>{const v=a+Math.random()*(b-a);return dec?v.toFixed(dec).replace('.',','):String(Math.round(v));};
async function measure(i,my){
  current=i;const d=data[i];
  mcbs.forEach((m,j)=>m.classList.toggle('active',j===i));
  segs.forEach((s,j)=>s.classList.toggle('now',j===i));
  setText(d);moveRed(i);
  if(still){setVals(d.zs,d.ri,d.t);}
  else{
    meter.classList.add('busy');setVerdict('Mérés','run');
    for(let t=0;t<7;t++){if(my!==token)return false;setVals(rnd(.3,1.4,2),rnd(40,240),rnd(15,40));leds[i].classList.toggle('blink',t%2===0);await sleep(70);}
    if(my!==token)return false;
    meter.classList.remove('busy');leds[i].classList.remove('blink');
    setVals(d.zs,d.ri,d.t);
  }
  leds[i].classList.add('on');segs[i].classList.remove('now');segs[i].classList.add('done');done.add(i);
  setVerdict(done.size===6?'Megfelelt, 6/6':'Megfelelt','ok');
  if(done.size===6)stamp.classList.add('on');
  return true;
}
function reset(){
  done.clear();stamp.classList.remove('on');
  leds.forEach(l=>l.classList.remove('on','blink'));segs.forEach(s=>s.classList.remove('done','now'));
  mcbs.forEach(m=>m.classList.remove('active'));setVals('–','–','–');setVerdict('Készenlét');
}
async function scan(){
  const my=++token;rerun.disabled=true;reset();
  board.classList.remove('live');void board.getBoundingClientRect();board.classList.add('live');
  rcdLed.classList.add('on');
  await sleep(still?0:700);
  for(let i=0;i<6;i++){if(my!==token)return;const ok=await measure(i,my);if(!ok)return;await sleep(still?0:180);}
  if(my===token)rerun.disabled=false;
}
async function openBoard(){
  if(started)return;started=true;
  if(still){leadsSvg.classList.add('on');for(let i=0;i<6;i++){await measure(i,token);}setText(data[2]);setVals(data[2].zs,data[2].ri,data[2].t);mcbs.forEach((m,j)=>m.classList.toggle('active',j===2));moveRed(2,true);rcdLed.classList.add('on');return;}
  await sleep(250);door.classList.add('open');
  await sleep(950);leadsSvg.classList.add('on');moveRed(0,true);
  scan();
}
mcbs.forEach((m,i)=>{
  const go=()=>{if(!started)return;read.setAttribute('aria-live','polite');token++;const my=token;rerun.disabled=false;measure(i,my);};
  m.addEventListener('click',go);
  m.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}});
});
rerun.addEventListener('click',()=>{read.setAttribute('aria-live','polite');scan();});
const bio=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){bio.disconnect();openBoard();}},{threshold:.3});
bio.observe(wrapEl);

/* ---- megjelenéskor ---- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target);}}),{threshold:.3,rootMargin:'0px 0px -8% 0px'});
$$('[data-on]').forEach(x=>still?x.classList.add('on'):io.observe(x));

/* ---- lábléc szóvédjegy ---- */
const bw=el('bigword');{const t=bw.textContent;bw.textContent='';[...t].forEach((c,i)=>{const s=document.createElement('span');s.textContent=c;s.style.setProperty('--i',i);bw.append(s);});}
function fit(){const on=bw.classList.contains('on');bw.style.transition='none';bw.querySelectorAll('span').forEach(s=>s.style.transition='none');bw.classList.add('on');bw.style.fontSize='100px';const w=bw.getBoundingClientRect().width,t=bw.parentElement.clientWidth;bw.style.fontSize=(100*t/w*.995)+'px';if(!on)bw.classList.remove('on');void bw.offsetWidth;bw.style.transition='';bw.querySelectorAll('span').forEach(s=>s.style.transition='');}
fit();document.fonts.ready.then(()=>{fit();drawLeads();});addEventListener('resize',fit);
still?bw.classList.add('on'):io.observe(bw);

/* ---- menü, aktív menüpont, fejléc ---- */
const menu=$('.menu');
menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus();}});
const navLinks=$$('.nav a');
const sio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){navLinks.forEach(a=>a.classList.toggle('cur',a.getAttribute('href')==='#'+e.target.id));}}),{rootMargin:'-45% 0px -50% 0px'});
$$('main section[id]').forEach(s=>sio.observe(s));

/* ---- ajánlatkérés ---- */
const form=el('form'), status=el('status'), meretL=el('meret-l'), mitSet=el('mit');
const sizeLabel=['Alapterület (m²)','Alapterület (m²)','Eszközök száma'];
const radios=[...form.querySelectorAll('input[name=mit]')];
radios.forEach((r,i)=>r.addEventListener('change',()=>{meretL.textContent=sizeLabel[i];mitSet.removeAttribute('aria-invalid');el('mit-e').textContent='';}));
{const q=new URLSearchParams(location.search).get('szolg');if(q!==null&&radios[+q]){radios[+q].checked=true;radios[+q].dispatchEvent(new Event('change'));}}
$$('[data-svc]').forEach(a=>a.addEventListener('click',()=>{const r=radios[+a.dataset.svc];r.checked=true;r.dispatchEvent(new Event('change'));}));
const msgs={nev:'Írja be a nevét vagy a cég nevét.',email:'Írjon be egy e-mail-címet, például nev@ceg.hu.',mit:'Válassza ki, mit kell felülvizsgálni.',hely:'Írja be, melyik településen van az ingatlan.',meret:'Írja be számmal az alapterületet vagy az eszközök számát.'};
form.addEventListener('submit',e=>{
  e.preventDefault();
  let first=null;
  for(const id in msgs){
    let bad,target;
    if(id==='mit'){bad=!radios.some(r=>r.checked);target=radios[0];bad?mitSet.setAttribute('aria-invalid','true'):mitSet.removeAttribute('aria-invalid');}
    else{const f=form.elements[id];bad=!f.value.trim()||(f.type==='email'&&!f.validity.valid);target=f;f.setAttribute('aria-invalid',bad);}
    el(id+'-e').textContent=bad?msgs[id]:'';
    if(bad&&!first)first=target;
  }
  if(first){first.focus();status.textContent='';return;}
  const f=form.elements, mit=radios.find(r=>r.checked).value;
  const body=`Név: ${f.nev.value}\nE-mail: ${f.email.value}\nFelülvizsgálat: ${mit}\nTelepülés: ${f.hely.value}\nMéret: ${f.meret.value}\n\n${f.uzenet.value}`;
  location.href='mailto:'+MAIL+'?subject='+encodeURIComponent('Ajánlatkérés: '+mit)+'&body='+encodeURIComponent(body);
  status.textContent='Az üzenet megnyílt a levelezőprogramjában, onnan küldje el. Ha nem nyílt meg, írjon közvetlenül az '+MAIL+' címre.';
});
}

document.querySelectorAll('.mail').forEach(el=>{const a=document.createElement('a');a.href='mailto:'+['agnova.vbf','gmail.com'].join('@');a.textContent=['agnova.vbf','gmail.com'].join('@');el.replaceWith(a);});
