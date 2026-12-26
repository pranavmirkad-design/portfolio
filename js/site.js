{
const $=i=>document.getElementById(i),all=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const press=(bs,b)=>bs.forEach(x=>x.setAttribute('aria-pressed',x===b));
const seen=(el,on,off,t=.4)=>new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?on():off&&off()),{threshold:t}).observe(el);

/* phone tables label each cell with its column */
all('.stack').forEach(t=>{const h=[...t.rows[0].cells].map(c=>c.textContent);[...t.tBodies[0].rows].forEach(r=>[...r.cells].forEach((c,i)=>c.dataset.l=h[i]))});

/* pages: the work list and one article per case study, routed on the hash */
const A=all('article'),work=$('work'),home=$('home'),cases=A.filter(a=>a.dataset.name),chb=$('chb'),chs=$('chs');
let cur=null,workY=0;
const heads=a=>all('.s h2',a);
const coverOf=a=>a.querySelector('.cover');
const thumbOf=(id,p=work)=>all(p===work?`#pv .${id} img,#rows .${id} img`:`#${p.id} a[href="#${id}"] img`).find(i=>i.offsetParent);
const isCase=a=>!!a.dataset.name;
const chaps=a=>chs.innerHTML=heads(a).map((h,i)=>`<button type="button" data-i="${i}">${h.textContent}</button>`).join('');
const swap=a=>{
  if(cur===work)workY=scrollY;
  A.forEach(x=>x.hidden=x!==a);cur=a;
  const B=document.body.classList;B.toggle('onwork',a===work);B.toggle('oncase',isCase(a));B.toggle('onpage',a!==work&&!isCase(a));
  all('nav a[href^="#"]').forEach(l=>{const on=l.hash==='#'+a.id||(isCase(a)&&l.hash==='#work');on?l.setAttribute('aria-current',l.hash==='#'+a.id?'page':'true'):l.removeAttribute('aria-current')});
  if(!isCase(a))tint(a);
  document.title=(isCase(a)?a.dataset.name+' case study, ':a===home?'':a===work?'Work, ':'About, ')+(a===home?'Pranav Mirkad, product designer':'Pranav Mirkad');
  if(isCase(a))chaps(a);B.toggle('locked',a.hasAttribute('data-locked'));
  scrollTo({top:a===work?workY:0,behavior:'instant'});onScroll();
};
const go=()=>{
  const a=A.find(x=>x.id===location.hash.slice(1))||home;
  if(a===cur)return;
  const prev=cur;
  if(!prev||calm||!document.startViewTransition)return swap(a);
  let from=null;
  if(!isCase(prev))from=isCase(a)?thumbOf(a.id,prev):null;
  else if(!isCase(a))from=a===work?coverOf(prev):null;
  else{const n=prev.querySelector('.next');if(n.hash==='#'+a.id)from=n.querySelector('img')}
  const r=from&&from.getBoundingClientRect();
  if(r&&(r.bottom<0||r.top>innerHeight))from=null;
  if(from)from.style.viewTransitionName='cover';
  let to=null;
  const t=document.startViewTransition(()=>{
    if(from)from.style.viewTransitionName='';
    if(a===work&&isCase(prev))pick(prev.id);
    swap(a);
    to=from&&(a===work?thumbOf(prev.id):coverOf(a));
    if(to)to.style.viewTransitionName='cover';
  });
  t.finished.catch(()=>{}).then(()=>{if(to)to.style.viewTransitionName=''});
};
addEventListener('hashchange',go);

/* reading progress and chapter menu */
let tick=0;
function onScroll(){
  tick=0;if(!cur||!isCase(cur))return;
  const h=document.documentElement.scrollHeight-innerHeight;
  $('prog').style.transform=`scaleX(${h>0?Math.min(1,scrollY/h):0})`;
  const hs=heads(cur);let n=-1;hs.forEach((x,i)=>{if(x.getBoundingClientRect().top<innerHeight*.4)n=i});
  const label=n<0?'Chapters':hs[n].textContent;if(chb.textContent!==label)chb.textContent=label;
  all('button',chs).forEach((b,i)=>i===n?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
}
addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(onScroll)},{passive:true});
chs.onclick=e=>{const b=e.target.closest('button');if(!b)return;const h=heads(cur)[b.dataset.i];chs.hidePopover?.();h.tabIndex=-1;h.focus({preventScroll:true});scrollTo({top:h.getBoundingClientRect().top+scrollY-90,behavior:calm?'auto':'smooth'})};

/* work list: colour field and preview follow the row in focus */
const rows=all('#rows li:not(.sub)'),pvs=all('#pv>div');
function pick(id){
  rows.forEach(r=>r.classList.toggle('on',r.classList.contains(id)));
  pvs.forEach(p=>p.classList.toggle('on',p.classList.contains(id)));
  work.className=id;
  if(cur===work)tint(work);
}
function tint(a){const c=getComputedStyle(a);document.body.style.setProperty('--wf',c.getPropertyValue('--f'));document.body.style.setProperty('--wo',c.getPropertyValue('--o'))}
cases.forEach((c,i)=>{const go=()=>pick(c.id),a=rows[i].firstElementChild;a.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&go());a.addEventListener('focus',go)});
if(!calm)$('pv').addEventListener('pointermove',e=>{const r=e.currentTarget.getBoundingClientRect(),s=e.currentTarget.style;s.setProperty('--px',`${((e.clientX-r.left)/r.width-.5)*-14}px`);s.setProperty('--py',`${((e.clientY-r.top)/r.height-.5)*-10}px`)});
pick('application-evaluator');

try{localStorage.removeItem('notes')}catch{}

/* headline numbers count up once, ending on the text in the page */
const nums=r=>{if(!calm)all('.num',r).forEach(n=>{
  const full=n.textContent,m=full.match(/[\d,.]+/);if(!m)return;
  const v=parseFloat(m[0].replace(/,/g,'')),d=(m[0].split('.')[1]||'').length;let done=0;
  seen(n,()=>{if(done++)return;const t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/900),x=v*(1-(1-k)**3);n.textContent=k<1?full.replace(m[0],x.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})):full;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)},null,.6);
})};nums();

/* tour: pick a numbered region and the image moves to it */
const tours=r=>all('.tour',r).forEach(T=>{
  const R=JSON.parse(T.dataset.r),iw=+T.dataset.w,ih=+T.dataset.h,mx=+T.dataset.m,st=T.querySelector('.stage'),pan=T.querySelector('.pan'),spot=T.querySelector('.spot'),bs=all('.side li button',T),whole=T.querySelector('.whole');let at=-1;
  const show=i=>{at=i;press(bs,bs[i]);T.classList.toggle('zoomed',i>=0);if(whole)whole.disabled=i<0;
    all('.pin',T).forEach(p=>p.tabIndex=i<0?0:-1);
    if(i<0){pan.style.transform='';return}
    const [x,y,w,h]=R[i],W=st.clientWidth,H=st.clientHeight,k=W/iw,full=ih*k,s=Math.max(1,Math.min(mx,.86*W/(w*k),.8*H/(h*k)));
    const cl=(c,V,C)=>Math.min(0,Math.max(V-C*s,V/2-c*s));
    pan.style.transform=`translate(${cl((x+w/2)*k,W,W)}px,${cl((y+h/2)*k,H,full)}px) scale(${s})`;
    spot.style.cssText=`left:${x/iw*100}%;top:${y/ih*100}%;width:${w/iw*100}%;height:${h/ih*100}%`};
  T.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)show(+b.dataset.i===at?-1:+b.dataset.i);else if(e.target===whole||(at>=0&&st.contains(e.target)))show(-1)});
  new ResizeObserver(()=>{if(at>=0)show(at)}).observe(st);
});tours();

/* player: recordings run in order, each step can be opened by hand */
all('.player').forEach(P=>{
  const scr=all('.screen>div',P),bs=all('.side li button',P),vs=all('video',P),pp=P.querySelector('.pp');let at=0,vis=false,stop=calm;
  const bar=()=>{const v=vs[at];if(!v)return;bs[at].querySelector('u i').style.transform=`scaleX(${v.duration?v.currentTime/v.duration:0})`;if(!v.paused)requestAnimationFrame(bar)};
  const sync=()=>{vs.forEach((v,i)=>{if(i!==at)v.pause()});const v=vs[at];if(!v)return;if(vis&&!stop)v.play().then(bar).catch(()=>{});else v.pause();pp.textContent=stop?'Play':'Pause'};
  const show=i=>{at=i;press(bs,bs[i]);scr.forEach((d,j)=>d.classList.toggle('on',j===i));P.querySelector('.screen').scrollTop=0;if(vs[i]){vs[i].currentTime=0;sync()}};
  bs.forEach((b,i)=>b.onclick=()=>{stop=false;show(i)});
  vs.forEach((v,i)=>{v.onended=()=>i===at&&show((i+1)%vs.length);v.onclick=()=>pp.click()});
  if(pp){pp.onclick=()=>{stop=!stop;sync()};pp.textContent=stop?'Play':'Pause'}
  seen(P,()=>{vis=true;sync()},()=>{vis=false;sync()},.25);
});
/* single looping recording */
all('video[loop]').forEach(v=>{let off=calm;const f=()=>{off=!v.paused;off?v.pause():v.play().catch(()=>{})};v.onclick=f;v.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();f()}};seen(v,()=>{if(!off)v.play().catch(()=>{})},()=>v.pause())});

/* compare: one nudge on first view shows that it moves */
const cmps=r=>all('.cmp',r).forEach(c=>{const r=c.querySelector('input'),set=v=>c.style.setProperty('--x',v+'%');let used=calm;r.oninput=()=>{used=true;set(r.value)};
  seen(c,()=>{if(used)return;used=true;const t0=performance.now();let own=true;r.addEventListener('input',()=>own=false,{once:true});const f=t=>{if(!own)return;const k=Math.min(1,(t-t0)/1500);set(50+Math.sin(k*Math.PI*2)*26*(1-k*.4));if(k<1)requestAnimationFrame(f);else set(r.value)};requestAnimationFrame(f)},null,.6)});cmps();

/* Zof AI: follow a rule through the loop */
{const L=$('loop'),ps=all('p',L).sort((a,b)=>a.dataset.n-b.dataset.n),say=JSON.parse($('ls').dataset.say),b=$('lp'),sc=L.parentNode;let n=-1,tm=0;
 const end=()=>{clearInterval(tm);tm=0;n=-1;L.classList.remove('run');ps.forEach(p=>p.classList.remove('at','was'));b.textContent='Follow it again'};
 const step=()=>{n++;if(n>=ps.length)return end();ps.forEach((p,i)=>{p.classList.toggle('at',i===n);p.classList.toggle('was',i<n)});$('ls').textContent=say[n];sc.scrollTo({left:ps[n].offsetLeft-sc.offsetLeft-90,behavior:calm?'auto':'smooth'})};
 b.onclick=()=>{if(tm)return end();L.classList.add('run');b.textContent='Stop';step();tm=setInterval(step,2600)}}
/* Zof AI: whose work is in each navigation group */
{const bs=all('#role button'),g=all('#ia>div'),map={0:[0,2],1:[1,2]};bs.forEach(b=>b.onclick=()=>{press(bs,b);const m=map[b.dataset.v];g.forEach((d,i)=>{d.classList.toggle('lit',!!m&&m.includes(i));d.classList.toggle('dim',!!m&&!m.includes(i))})})}
/* Zof AI: score against gap */
$('gb').onclick=e=>{const s=$('gap').classList.toggle('show');e.currentTarget.setAttribute('aria-pressed',s);e.currentTarget.textContent=s?'Back to the score':'Show what the score hides'};
/* Zof AI: spec review. Only the tax rewrite is from the original screen, the rest is sample text */
{const S=[['Add retry limit rules for invoice submission failures','Failed invoices are submitted again.','Failed invoices are retried up to 3 times, then flagged for review.','A'],
['Clarify tax formulas for EU and US separately','Tax is calculated at the point of invoice generation.','Tax should be calculated using region-based rules, with support for tiered tax structures and override handling.',''],
['Expand currency fallback behavior','Use the default currency if none is set.','If no currency is set, use the account currency, then the region default, and show which one was applied.',''],
['Add default case when no billing method is assigned','Invoices use the assigned billing method.','If no billing method is assigned, hold the invoice and notify the account owner.',''],
['Reword discount section with clear rules and triggers','Discounts apply where appropriate.','A discount applies when its start date has passed and the order meets the minimum amount.','']];
let c=1;const L={A:'Accepted',R:'Rejected'};
const draw=()=>{$('sug').innerHTML=S.map((s,i)=>`<li><button type="button" data-i="${i}"${i===c?' aria-current="true"':''}><span>${i+1}. ${s[0]}</span><em class="${s[3]}">${L[s[3]]||(i===c?'Current':'Pending')}</em></button></li>`).join('');
 $('old').textContent=S[c][1];$('new').textContent=S[c][2];if(!calm)$('new').animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:500,easing:'ease-out'});
 const d=S.filter(s=>s[3]).length;$('stat').textContent=d<5?`${d} of 5 reviewed. Nothing changes until you decide.`:`Review complete: ${S.filter(s=>s[3]==='A').length} accepted. Select any line to change your mind.`};
const mark=k=>{S[c][3]=k;const n=S.findIndex(s=>!s[3]);if(n>=0)c=n;draw()};
$('acc').onclick=()=>mark('A');$('rej').onclick=()=>mark('R');$('sug').onclick=e=>{const b=e.target.closest('button');if(b){c=+b.dataset.i;draw();all('button',$('sug'))[c].focus()}};draw()}

/* Cohart: guess the price before seeing the estimate */
{const r=$('gr'),b=$('gg');const lab=()=>$('gv').textContent='$'+(+r.value).toLocaleString('en-US');
 const res=()=>{const v=+r.value,p=Math.max(0,Math.min(100,(v-265)/320*100)),m=$('gm');m.style.left=p+'%';m.classList.toggle('r',p>70);
  $('gt').textContent=v<265?`At $${v} you would be giving some of it away. Similar work sells from $265.`:v>585?`$${v.toLocaleString('en-US')} is above anything similar that sold. It may sit there for a while.`:Math.abs(v-425)<=40?`$${v} is very close to the suggestion. Now imagine listing it without ever finding that out.`:`$${v} is inside the range. You just had no way to know that a moment ago.`};
 r.oninput=()=>{b.disabled=false;lab();if(!$('gres').hidden)res()};
 b.onclick=()=>{$('gres').hidden=false;b.hidden=true;res()}}
/* Cohart: price by edge and by area, both $360 at 20 x 16 in */
{const w=$('sw'),h=$('sh'),ps=all('#size [data-s]'),usd=n=>'$'+Math.round(n).toLocaleString('en-US');
 const draw=()=>{const W=+w.value,H=+h.value,l=(W+H)*10,s=W*H*1.125,k=Math.min(5.4,($('cv').parentNode.clientWidth-40)/60);
  $('cv').style.width=W*k+'px';$('cv').style.height=H*k+'px';$('ow').textContent=W+' in';$('oh').textContent=H+' in';$('pl').textContent=usd(l);$('ps').textContent=usd(s);$('bl').style.width=l/4050*100+'%';$('bs').style.width=s/4050*100+'%';
  const q=s/l;$('sz').textContent=q<.8?`By area, this piece loses ${Math.round((1-q)*100)}% of its price. Small work is punished.`:q>1.25?`By area, the price is ${q.toFixed(1)} times higher. Hard to explain to a buyer.`:'Both methods roughly agree at this size.';
  ps.forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===W+','+H))};
 w.oninput=h.oninput=draw;ps.forEach(b=>b.onclick=()=>{[w.value,h.value]=b.dataset.s.split(',');draw()});new ResizeObserver(draw).observe($('cv').parentNode)}
/* Cohart: three routes through the journey map */
{const bs=all('#route button'),R={a:['Mark it for sale','Read about the tool','Enter art details','See estimate and similar work','Accept','Listed with a verified price'],b:['Mark it for sale','Read about the tool','Enter art details','See estimate and similar work','Add my own price','Listed'],c:['Mark it for sale','Add my own price','Listed']};
 const draw=b=>{press(bs,b);$('path').innerHTML=R[b.dataset.v].map((t,i)=>`<li style="animation-delay:${i*90}ms">${t}</li>`).join('')};bs.forEach(b=>b.onclick=()=>draw(b));draw(bs[0])}

/* e-Turn: the survey as 76 people */
{const bs=all('#sv button'),d=all('#sv .ppl i');const draw=b=>{press(bs,b);const n=Math.round(b.dataset.p*.76),t=b.querySelector('span').textContent;d.forEach((x,i)=>{x.style.transitionDelay=calm?'':i*8+'ms';x.classList.toggle('y',i<n)});$('svt').textContent=`About ${n} of 76 people ${t[0].toLowerCase()+t.slice(1)}.`};bs.forEach(b=>b.onclick=()=>draw(b));draw(bs[0])}
/* e-Turn: sort the affinity board */
{const bs=all('#sort button'),B=$('board'),N=all('#board>div');bs.forEach(b=>b.onclick=()=>{press(bs,b);const a=N.map(n=>n.getBoundingClientRect());B.classList.toggle('sorted',b.dataset.v==='call');if(calm)return;N.forEach((n,i)=>{const r=n.getBoundingClientRect();n.animate([{transform:`translate(${a[i].left-r.left}px,${a[i].top-r.top}px)`},{transform:'none'}],{duration:600,delay:i*35,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})})})}

/* PlayJags: find a match. Free days are sample data */
{const D=[['Carlos Miller',['Cricket','Tennis'],[1,3]],['Hugo Einar',['Cricket'],[2,6]],['Makana Malie',['Tennis'],[0,4]],['Malena Cruz',['Frisbee'],[3,5]],['Vasant Prem',['Cricket','Tennis'],[3,6]]],N=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
 const s=all('#ms button'),d=all('#md button'),is=b=>b.getAttribute('aria-pressed')==='true';
 const draw=()=>{const S=s.filter(is).map(b=>b.textContent),Y=d.filter(is).map(b=>+b.dataset.d);
  const L=D.map(([n,sp,dy])=>{const a=sp.filter(x=>S.includes(x)),c=dy.filter(x=>Y.includes(x));return{n,a,c,p:a.length&&Y.length?Math.round(c.length/Y.length*100):0}}),same=L.filter(x=>x.a.length),ok=same.filter(x=>x.p);
  $('mt').textContent=!S.length?'Pick a sport to start.':!Y.length?`${same.length} ${same.length===1?'person plays':'people play'} that. Now add when you are free.`:ok.length?`${same.length} play your sport. ${ok.length} ${ok.length===1?'is':'are'} free when you are.`:`${same.length} play your sport, and none of them are free when you are. A shared sport is not a match yet.`;
  $('ml').innerHTML=L.sort((x,y)=>y.p-x.p||y.a.length-x.a.length).map(x=>`<li class="${x.p||(!Y.length&&x.a.length)?'':'no'}"><i>${x.n[0]}</i><div><b>${x.n}</b><span>${x.a.length?x.a.join(', ')+(x.c.length?', '+x.c.map(i=>N[i]).join(' and '):''):'Plays something else'}</span></div><em>${x.p?x.p+'%':''}</em></li>`).join('')};
 [...s,...d].forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',!is(b));draw()});draw()}
/* PlayJags: sketch to screen */
{const bs=all('#skt button'),k=all('#sks .sk');bs.forEach((b,i)=>b.onclick=()=>{press(bs,b);k.forEach((x,j)=>x.hidden=j!==i)})}

/* Do Something: one layout, three widths */
{const r=$('rr'),f=$('rf'),im=all('img',f);const draw=()=>{const v=+r.value,max=f.parentNode.clientWidth-40,min=Math.min(290,max*.45),w=min+(max-min)*v/100,i=v<28?0:v<68?1:2;f.style.width=w+'px';im.forEach((x,j)=>x.classList.toggle('on',j===i));$('ro').textContent=['Phone','Tablet','Desktop'][i]};im.forEach(x=>x.loading='eager');r.oninput=draw;new ResizeObserver(draw).observe(f.parentNode)}

/* The EDMO case study is encrypted. These run once it is open. */
const edmo=()=>{
/* EDMO: compare two papers */
{const w=$('pz'),bs=all('.dk button',w),out=w.querySelector('.out'),re=w.querySelector('.tn'),T=JSON.parse(w.dataset.t),bad=T.bad;let sel=[],hit=new Set,n=0;
 const clear=()=>{sel=[];bs.forEach(b=>{b.setAttribute('aria-pressed',false);b.classList.remove('bad','ok')})};
 bs.forEach((b,i)=>b.onclick=()=>{if(sel.length>1)clear();if(sel.includes(i)){clear();return}sel.push(i);b.setAttribute('aria-pressed',true);if(sel.length<2){out.textContent=`${b.querySelector('b').textContent}, and what else?`;return}
  n++;const k=[...sel].sort().join('-'),m=bad[k];if(m)hit.add(k);sel.forEach(j=>bs[j].classList.add(m?'bad':'ok'));
  out.textContent=(m||T.no)+(hit.size>1?` That took ${n} ${T.end}`:` Found ${hit.size} of 2.`);re.hidden=hit.size<2});
 re.onclick=()=>{hit.clear();n=0;clear();out.textContent='Found 0 of 2.';re.hidden=true;bs[0].focus()}}
/* EDMO: the advisor's decision */
{const w=$('dm'),bs=all('.dbs button',w),dr=w.querySelector('.dr'),dw=w.querySelector('.dw'),fs=w.querySelector('fieldset'),rec=w.querySelector('.rec'),ol=w.querySelector('ol'),re=w.querySelector('.tn'),first=ol.innerHTML;let c=null,n=0;
 const name=b=>b.firstChild.textContent,say=JSON.parse(w.dataset.t);
 const ready=()=>rec.disabled=c.dataset.k==='over'&&!w.querySelector('input:checked');
 all('input',w).forEach(i=>i.onchange=ready);
 bs.forEach(b=>b.onclick=()=>{c=b;press(bs,b);all('input',w).forEach(i=>i.checked=false);dw.textContent=say[b.dataset.k];fs.hidden=b.dataset.k!=='over';rec.textContent=b.dataset.k==='move'?'Hand it over':b.dataset.k==='wait'?'Send the request':'Record this decision';dr.hidden=false;ready()});
 rec.onclick=()=>{const k=c.dataset.k,why=w.querySelector('input:checked'),li=document.createElement('li'),t=document.createElement('b'),d=document.createElement('span');
  t.textContent=k==='move'?say.esc:k==='wait'?'Information requested':`Decision ${n++?'added':'recorded'}: ${name(c)}`;
  d.textContent=k==='over'?`You, against the verdict. “${why.value}”`:k==='move'?'You. The decision is no longer yours.':k==='wait'?'You. No decision recorded.':'You. In line with the verdict.';
  li.append(t,d);li.className=k;ol.append(li);re.hidden=false;dr.hidden=true;press(bs,null);if(k==='move')bs.forEach(b=>b.disabled=true);
  const e=ol.children.length;w.querySelector('.db h3').textContent=k==='move'?say.gone:n>1?say.stay:k==='wait'?'Still yours to decide.':'Recorded. Change your mind?';(k==='move'?re:bs[0]).focus({preventScroll:true})};
 re.onclick=()=>{ol.innerHTML=first;n=0;c=null;bs.forEach(b=>b.disabled=false);press(bs,null);dr.hidden=true;re.hidden=true;w.querySelector('.db h3').textContent=say.q;bs[0].focus({preventScroll:true})}}
/* EDMO: where the verdict lines fall */
{const w=$('bd'),H=JSON.parse(w.dataset.h),bars=all('.bh i',w),a=$('b1'),b=$('b2'),S=H.reduce((x,y)=>x+y,0),T=1184,li=all('li b',w),see=w.querySelector('.see b'),ms=w.querySelector('.ms');let last=null;
 const cnt=(f,t)=>H.reduce((s,h,i)=>s+(i/2>=f&&i/2<t?h:0),0)*T/S,f=n=>n.toLocaleString('en-US');
 const draw=e=>{let r=+a.value,y=+b.value;if(y>=r){if(e===a){y=r-.5;b.value=y}else{r=y+.5;a.value=r}}
  a.nextElementSibling.textContent=r.toFixed(1);b.nextElementSibling.textContent=y.toFixed(1);
  bars.forEach((x,i)=>x.className=i/2>=r?'g':i/2>=y?'y':'r');
  const g=Math.round(cnt(r,99)),no=Math.round(cnt(0,y)),v=[g,T-g-no,no];v.forEach((x,i)=>li[i].textContent=f(x));
  const k=6.5>=r?['Recommend','g']:6.5>=y?['Borderline','y']:['Do not recommend','r'];see.textContent=k[0];see.className=k[1];
  if(last){const q=(i,[p,t])=>i/2>=p?2:i/2>=t?1:0,m=H.reduce((s,h,i)=>s+(q(i,[r,y])!==q(i,last)?h:0),0)*T/S;if(m>.5)ms.textContent=`${f(Math.round(m))} applications just changed label.`}last=[r,y]};
 a.oninput=()=>draw(a);b.oninput=()=>draw(b);draw()}
/* EDMO: pictures behind a set of buttons */
all('.swap').forEach(w=>{const bs=all('.seg button',w),im=all('.ss>div',w),tx=all('.st>div',w);bs.forEach((b,i)=>b.onclick=()=>{press(bs,b);im.forEach((x,j)=>x.classList.toggle('on',j===i));tx.forEach((x,j)=>x.hidden=j!==i)})});
};

/* full-screen images */
let boxes;
{const lb=$('lb'),box=lb.querySelector('div'),im=box.querySelector('img');boxes=r=>all('figure>img,.plate img',r).forEach(i=>{i.tabIndex=0;i.setAttribute('role','button');i.setAttribute('aria-label','Enlarge: '+i.alt);const f=()=>{im.src=i.src;im.alt=i.alt;box.classList.remove('big');lb.showModal()};i.onclick=f;i.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}}});boxes();
 box.onclick=()=>box.classList.toggle('big');lb.querySelector('button').onclick=()=>lb.close()}
/* the lock: the password makes the key, and the key opens the story, then its pictures */
{const F=$('lock'),A=F.closest('article'),I=$('lpw'),M=$('lms'),box=A.querySelector('.body'),S=JSON.parse($('sealed').textContent),C=self.crypto?.subtle,goB=F.querySelector('.op'),eye=F.querySelector('.ls');
 const raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),un=(k,s)=>{const b=raw(s);return C.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},k,b.subarray(12))};
 const keep=v=>{try{v?sessionStorage.edmo=v:sessionStorage.removeItem('edmo')}catch{}},kept=()=>{try{return sessionStorage.edmo}catch{}};
 let file;const get=()=>file??=fetch('screens.json').then(r=>{if(!r.ok)throw r.status;return r.json()}).catch(e=>{file=null;throw e});
 const pics=async k=>{const n=box.querySelector('.lw');try{const b=new Uint8Array(await un(k,(await get()).data)),L=JSON.parse(new TextDecoder().decode(b.subarray(0,4096)));let o=4096;
   for(const [f,z] of L){const u=URL.createObjectURL(new Blob([b.subarray(o,o+z)],{type:'image/jpeg'}));o+=z;all(`[data-x="${f}"]`,box).forEach(i=>i.src=u)}n.remove()}
  catch{n.textContent='The screens did not load. ';const t=document.createElement('button');t.type='button';t.textContent='Try again';t.onclick=()=>{n.textContent='Loading the screens…';pics(k)};n.append(t)}};
 const open=async(k,quiet)=>{const h=new TextDecoder().decode(await un(k,S.data));box.innerHTML='<p class="lw" role="status">Loading the screens…</p>'+h;F.remove();A.removeAttribute('data-locked');document.body.classList.remove('locked');
  nums(box);tours(box);cmps(box);edmo();boxes(box);if(cur===A){chaps(A);onScroll()}pics(k);
  if(!quiet){const t=A.querySelector('h1');t.tabIndex=-1;t.focus({preventScroll:true});scrollTo({top:box.getBoundingClientRect().top+scrollY-90,behavior:calm?'auto':'smooth'})}};
 const mk=async p=>C.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:raw(S.salt),iterations:S.n},await C.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},true,['decrypt']);
 const bad=t=>{M.textContent=t;I.setAttribute('aria-invalid','true');I.focus();I.select();if(!calm)F.querySelector('.lf').animate([{translate:'0'},{translate:'-7px'},{translate:'6px'},{translate:'-3px'},{translate:'0'}],{duration:320})};
 F.onsubmit=async e=>{e.preventDefault();const p=I.value.trim();if(goB.disabled)return;if(!p)return bad('Type the password first.');if(!C)return bad('This browser cannot open it. Try a current version of Chrome, Safari, Edge or Firefox.');
  goB.disabled=true;M.textContent='Opening…';let k;try{k=await mk(p);await un(k,S.data)}catch{goB.disabled=false;return bad('That is not the password. Check it and try again.')}
  goB.disabled=false;try{keep(btoa(String.fromCharCode(...new Uint8Array(await C.exportKey('raw',k)))))}catch{}open(k)};
 I.oninput=()=>{M.textContent='';I.removeAttribute('aria-invalid')};
 eye.onclick=()=>{const s=I.type==='password';I.type=s?'text':'password';eye.textContent=s?'Hide':'Show';eye.setAttribute('aria-pressed',s)};
 I.addEventListener('focus',()=>get().catch(()=>{}),{once:true});
 /* the tab remembers it until it is closed */
 const v=kept();if(v&&C)C.importKey('raw',raw(v),'AES-GCM',false,['decrypt']).then(k=>open(k,true)).catch(()=>keep(''))}

/* navbar: the current page, and a second click goes back to the top */
all('nav a[href^="#"],.brand,.fl a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{if(cur&&a.hash==='#'+cur.id){e.preventDefault();scrollTo({top:0,behavior:calm?'auto':'smooth'})}}));

/* a drag should never select the text around it */
all('.lt,.pc,.p4,#deck img').forEach(x=>x.addEventListener('mousedown',e=>e.preventDefault()));

/* eyes follow the pointer, and blink */
const eyes=all('.eye');let ex=0,ey=0,et=0;
const look=()=>{et=0;eyes.forEach(g=>{const m=g.getScreenCTM();if(!m||!g.getClientRects().length)return;const p=new DOMPoint(ex,ey).matrixTransform(m.inverse()),x=p.x-g.dataset.x,y=p.y-g.dataset.y,d=Math.hypot(x,y)||1,k=Math.min(+g.dataset.m,d*.3)/d;g.lastElementChild.setAttribute('transform',`translate(${x*k} ${y*k})`)})};
addEventListener('pointermove',e=>{ex=e.clientX;ey=e.clientY;if(!et)et=requestAnimationFrame(look)},{passive:true});
const wink=()=>eyes.forEach(g=>{g.classList.remove('wink');g.getBoundingClientRect();g.classList.add('wink')});
if(!calm)setInterval(()=>document.hidden||wink(),5200);

/* home: the logo as four blocks on springs */
{const S=$('big'),P=all('.pc',S).map(el=>({el,x:0,y:0,r:0,vx:0,vy:0,vr:0,b:null}));let run=0,held=null;
 P.forEach(p=>{const b=p.el.getBBox();p.cx=[4.5,41,54.5,18][P.indexOf(p)];p.cy=[15,20,20,10][P.indexOf(p)]});
 const put=p=>p.el.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${p.r} ${p.cx} ${p.cy})`);
 const step=()=>{let live=false;P.forEach(p=>{if(p===held){live=true;return put(p)}
   for(const [v,q,k] of [['vx','x',.09],['vy','y',.09],['vr','r',.07]]){p[v]=(p[v]-p[q]*k)*.86;p[q]+=p[v]}
   if(Math.abs(p.x)+Math.abs(p.y)+Math.abs(p.r)+Math.abs(p.vx)+Math.abs(p.vy)+Math.abs(p.vr)>.05)live=true;else p.x=p.y=p.r=p.vx=p.vy=p.vr=0;put(p)});
   run=live?requestAnimationFrame(step):0};
 const wake=()=>{if(!run)run=requestAnimationFrame(step)};
 P.forEach(p=>{let sx,sy,m;
  p.el.addEventListener('pointerdown',e=>{held=p;m=S.getScreenCTM().a;sx=e.clientX/m-p.x;sy=e.clientY/m-p.y;p.el.setPointerCapture(e.pointerId);p.el.classList.add('held');wake()});
  p.el.addEventListener('pointermove',e=>{if(held!==p)return;const x=e.clientX/m-sx;p.r=Math.max(-25,Math.min(25,p.r+(x-p.x)*.6));p.x=x;p.y=e.clientY/m-sy});
  const up=()=>{if(held!==p)return;held=null;p.el.classList.remove('held');if(Math.abs(p.x)+Math.abs(p.y)<1){p.vy=-3;p.vr=5;if(p===P[3])wink()}if(calm){p.x=p.y=p.r=p.vx=p.vy=p.vr=0;put(p)}wake()};
  p.el.addEventListener('pointerup',up);p.el.addEventListener('pointercancel',up)});
 const mix=k=>{P.forEach((p,i)=>{p.vx+=(Math.random()-.5)*k;p.vy-=Math.random()*k*.6;p.vr+=(Math.random()-.5)*k*3});wake()};
 $('mix').onclick=()=>calm?wink():mix(9);
 if(!calm)P.forEach((p,i)=>{p.y=-26-i*7;p.r=(i-1.5)*22;put(p)}),setTimeout(wake,200)}

/* home: one small choice per project */
['he','hz','hc'].forEach(id=>{const b=all('button',$(id)),r=$(id).parentNode.querySelector('.res');b.forEach(x=>x.onclick=()=>{press(b,x);r.textContent=x.dataset.t})});

/* about: four loose blocks that build the logo */
{const S=$('s4'),P=all('.p4',S),R=all('.r4'),G=[...S.querySelector('.gh').children],say=['Tap a block, or drag it into place.','One in. Three to go.','Halfway.','One more.','That is me, all four at once.'];
 const set=(k,on)=>{P.find(p=>p.dataset.k===k).classList.toggle('in',on);R.find(r=>r.dataset.k===k).setAttribute('aria-pressed',on);G[R.findIndex(r=>r.dataset.k===k)].style.opacity=on?0:1;const n=P.filter(p=>p.classList.contains('in')).length;$('t4').textContent=say[n];
  if(n===4&&!calm)setTimeout(()=>{wink();P.forEach((p,i)=>p.animate([{translate:'0 0'},{translate:'0 -3px'},{translate:'0 0'}],{duration:420,delay:i*70,easing:'ease-out'}))},480)};
 R.forEach(r=>r.onclick=()=>set(r.dataset.k,r.getAttribute('aria-pressed')!=='true'));
 P.forEach(p=>{let h=null;const isIn=()=>p.classList.contains('in');
  p.addEventListener('pointerdown',e=>{const m=new DOMMatrix(getComputedStyle(p).transform);h={m:S.getScreenCTM().a,x:e.clientX,y:e.clientY,bx:m.e,by:m.f,a:Math.atan2(m.b,m.a),dx:0,dy:0};p.setPointerCapture(e.pointerId);p.classList.add('held')});
  p.addEventListener('pointermove',e=>{if(!h)return;h.dx=(e.clientX-h.x)/h.m;h.dy=(e.clientY-h.y)/h.m;p.style.transform=`translate(${h.bx+h.dx}px,${h.by+h.dy}px) rotate(${h.a}rad)`});
  const up=c=>{if(!h)return;const d=Math.hypot(h.dx,h.dy),far=Math.hypot(h.bx+h.dx,h.by+h.dy);h=null;p.classList.remove('held');p.style.transform='';if(!c)set(p.dataset.k,d<1?!isIn():far<9)};
  p.addEventListener('pointerup',()=>up());p.addEventListener('pointercancel',()=>up(1))})}

/* about: a stack of prints */
{const D=$('deck');let q=all('img',D);const n=q.length,first=q[0],rot=[-2,4,-6,7];
 const lay=()=>{q.forEach((c,i)=>{c.style.zIndex=n-i;c.style.transform=`rotate(${rot[Math.min(i,3)]}deg) translate(${Math.min(i,3)*5}px,${Math.min(i,3)*-3}px)`;c.style.visibility=i>3?'hidden':'';c.setAttribute('aria-hidden',i>0)});$('dc').textContent=`${(n-q.indexOf(first))%n+1} of ${n}`};
 const next=(dx=1)=>{const c=q[0];if(calm){q.push(q.shift());return lay()}if(c.dataset.fly)return;c.dataset.fly=1;c.style.transform=`translate(${dx<0?-115:115}%,-8%) rotate(${dx<0?-24:24}deg)`;setTimeout(()=>{delete c.dataset.fly;q.push(q.shift());lay()},260)};
 q.forEach(c=>{let x0,y0,on=false,dx=0;c.addEventListener('pointerdown',e=>{if(c!==q[0]||c.dataset.fly)return;on=true;x0=e.clientX;y0=e.clientY;dx=0;c.setPointerCapture(e.pointerId);c.classList.add('held')});
  c.addEventListener('pointermove',e=>{if(!on)return;dx=e.clientX-x0;c.style.transform=`translate(${dx}px,${e.clientY-y0}px) rotate(${dx/14}deg)`});
  const up=()=>{if(!on)return;on=false;c.classList.remove('held');Math.abs(dx)>70||Math.abs(dx)<4?next(dx||1):lay()};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',()=>{on=false;c.classList.remove('held');lay()})});
 $('dn').onclick=()=>next();lay()}

/* about: five lights, then react */
{const b=$('f1b'),L=all('#lights i'),r=$('f1r');let st=0,t0=0,tm=[],best=1/0;
 const clear=()=>{tm.forEach(clearTimeout);tm=[]},off=()=>L.forEach(l=>l.classList.remove('on')),end=t=>{st=0;clear();off();b.textContent='Go again';r.textContent=t};
 const hit=()=>{if(st===0){st=1;b.textContent='Wait for it';r.textContent='Lights are coming on.';L.forEach((l,i)=>tm.push(setTimeout(()=>l.classList.add('on'),500+i*650)));tm.push(setTimeout(()=>{off();st=2;t0=performance.now();b.textContent='Go!'},3700+Math.random()*2200))}
  else if(st===1)end('Jump start. That is a penalty.');
  else{const ms=Math.round(performance.now()-t0),nb=ms<best;best=Math.min(best,ms);end(`${(ms/1000).toFixed(3)} seconds. ${ms<230?'Sign the contract.':ms<330?'Points finish.':'The car behind you is now in front of you.'}${nb?'':` Your best is ${(best/1000).toFixed(3)}.`}`)}};
 let kd=0;b.addEventListener('pointerdown',e=>{if(e.button===0){kd=performance.now();hit()}});b.addEventListener('click',()=>{if(performance.now()-kd>700)hit();kd=0})}

/* footer: my name in blocks. Matter.js runs only after a letter is picked up */
{const F=$('play'),N=all('.lt',F).map(el=>({el,c:el.dataset.c,w:+el.dataset.w,h:+el.dataset.h})),kn=$('kn');let u=0,H=0,W=0,E=null,M=null,raf=0,vis=false,drag=null,loading=null;
 const put=(l,x,y,a)=>{l.el.style.transform=`translate(${x}px,${y}px) rotate(${a}rad)`};
 const lay=()=>{const cs=F.parentNode.clientWidth,g=Math.max(16,Math.min(cs*.04,60));W=Math.min(cs,1480);const two=W<700,R=two?[N.slice(0,3),N.slice(3)]:[N],gap=.16,len=R.map(r=>r.reduce((s,l)=>s+l.w+gap,-gap));
  u=(W-g*2)/Math.max(...len);H=u*(two?5.75:3.7);F.style.height=H+'px';
  R.forEach((r,j)=>{let x=g;const base=H-(two&&!j?2.2*u:0);r.forEach(l=>{l.x=x;l.y=base-l.h*u;l.el.style.width=l.w*u+'px';l.el.style.height=l.h*u+'px';l.el.style.transformOrigin='0 0';if(!E)put(l,l.x,l.y,0);x+=(l.w+gap)*u})})};
 const shape=l=>{const {Bodies:B,Body,Vertices:V}=M,o={friction:.5,restitution:.25},X=l.x,Y=l.y,
  rc=(x,y,w,h)=>B.rectangle(X+(x+w/2)*u,Y+(y+h/2)*u,w*u,h*u,o),ci=(x,y,r)=>B.circle(X+x*u,Y+y*u,r*u,o),
  po=(...p)=>{const v=p.map(([x,y])=>({x:X+x*u,y:Y+y*u})),c=V.centre(v);return B.fromVertices(c.x,c.y,[v],o)},
  parts={P:()=>[rc(0,0,.9,3),ci(1.75,1,1)],r:()=>[rc(0,0,.9,2),po([.9,0],[1.9,0],[1.6,.7],[.9,1])],a:()=>[ci(1,1,1),rc(1.2,0,.9,2)],n:()=>[rc(0,1,.65,1),rc(1.35,1,.65,1),po([0,1],[.29,.29],[1,0],[1,.65],[.65,1]),po([1,0],[1.71,.29],[2,1],[1.35,1],[1,.65])],v:()=>[po([0,0],[2,0],[1,2])]}[l.c]();
  const b=parts.length>1?Body.create({parts,...o}):parts[0];l.b=b;l.ox=b.position.x-X;l.oy=b.position.y-Y;return b};
 const draw=()=>N.forEach(l=>{const {x,y}=l.b.position,a=l.b.angle,c=Math.cos(a),s=Math.sin(a);put(l,x-(l.ox*c-l.oy*s),y-(l.ox*s+l.oy*c),a)});
 const tick=()=>{if(!E||!vis){raf=0;return}M.Engine.update(E,1000/60);draw();raf=requestAnimationFrame(tick)};
 const load=()=>loading||=new Promise((ok,no)=>{if(self.Matter)return ok();const s=document.createElement('script');s.src='js/matter.min.js';s.onload=ok;s.onerror=()=>{loading=null;s.remove();no()};document.body.append(s)});
 const start=async()=>{await load();if(E)return;M=self.Matter;F.classList.remove('back');E=M.Engine.create({gravity:{y:1.1}});const w=(x,y,a,b)=>M.Bodies.rectangle(x,y,a,b,{isStatic:true,friction:.6});
  M.Composite.add(E.world,[w(W/2,H+100,W*3,200),w(-100,H/2,200,H*12),w(W+100,H/2,200,H*12),w(W/2,-H*2.2,W*3,200),...N.map(shape)]);kn.textContent='Put it back';if(!raf)raf=requestAnimationFrame(tick)};
 const reset=an=>{E=null;drag=null;F.classList.toggle('back',!!an&&!calm);N.forEach(l=>{put(l,l.x,l.y,0)});kn.textContent='Knock my name over'};
 kn.onclick=async()=>{if(E)return reset(true);if(calm)return wink();try{await start()}catch{return}N.forEach((l,i)=>{M.Body.setVelocity(l.b,{x:(Math.random()-.5)*16,y:-6-Math.random()*10});M.Body.setAngularVelocity(l.b,(Math.random()-.5)*.24)})};
 N.forEach(l=>{l.el.addEventListener('pointerdown',async e=>{if(e.button)return;e.preventDefault();const id=e.pointerId,r=F.getBoundingClientRect(),pt={x:e.clientX-r.left,y:e.clientY-r.top};try{l.el.setPointerCapture(id)}catch{}drag={l,pt};l.el.classList.add('held');try{await start()}catch{drag=null;return}
   if(!drag||drag.l!==l)return;const c=M.Constraint.create({pointA:drag.pt,bodyB:l.b,pointB:{x:pt.x-l.b.position.x,y:pt.y-l.b.position.y},length:0,stiffness:.12,damping:.08});drag.c=c;M.Composite.add(E.world,c)});
  l.el.addEventListener('pointermove',e=>{if(drag?.l!==l)return;const r=F.getBoundingClientRect();drag.pt.x=e.clientX-r.left;drag.pt.y=e.clientY-r.top;if(drag.c)drag.c.pointA=drag.pt});
  const up=()=>{l.el.classList.remove('held');if(drag?.l===l){if(drag.c&&E)M.Composite.remove(E.world,drag.c);drag=null}};l.el.addEventListener('pointerup',up);l.el.addEventListener('pointercancel',up)});
 seen(F,()=>{vis=true;load().catch(()=>{});if(E&&!raf)raf=requestAnimationFrame(tick)},()=>{vis=false},.01);
 let pw=0;new ResizeObserver(()=>{const w=F.parentNode.clientWidth;if(w===pw)return;pw=w;if(E)reset();lay()}).observe(F.parentNode)}

/* footer: copy the address */
$('cp').onclick=async()=>{try{await navigator.clipboard.writeText('pranavmirkad@gmail.com');$('cp').textContent='Copied'}catch{$('cp').textContent='Select it to copy'}setTimeout(()=>$('cp').textContent='Copy email',2200)};

go();
}

