{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
document.documentElement.classList.add('js');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const menu=$('.menu');
menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus();}});
const bw=$('#bigword');
{const t=bw.textContent;bw.textContent='';[...t].forEach((c,i)=>{const s=document.createElement('span');s.textContent=c;s.style.setProperty('--i',i);bw.append(s);});}
function fit(){const on=bw.classList.contains('on');const sp=bw.querySelectorAll('span');bw.style.transition='none';sp.forEach(s=>s.style.transition='none');bw.classList.add('on');bw.style.fontSize='100px';const w=bw.getBoundingClientRect().width,t=bw.parentElement.clientWidth;bw.style.fontSize=(100*t/w*.995)+'px';if(!on)bw.classList.remove('on');void bw.offsetWidth;bw.style.transition='';sp.forEach(s=>s.style.transition='');}
fit();document.fonts.ready.then(fit);addEventListener('resize',fit);
if(still)bw.classList.add('on');
else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target);}}),{threshold:.3});io.observe(bw);}
}
