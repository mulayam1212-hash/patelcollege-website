'use strict';
{
const $=i=>document.getElementById(i),all=(s,r)=>Array.from((r||document).querySelectorAll(s));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Heights of the pinned header and the pinned phone bar, for the hero, scroll offsets, the stall and the folder */
const pinned=e=>{const s=getComputedStyle(e);return s.position==='sticky'&&s.display!=='none'?e.getBoundingClientRect().height:0};
const sign=document.querySelector('.sign'),quick=document.querySelector('.quick'),stall=document.querySelector('.stall');
const measure=()=>{const r=document.documentElement.style,hd=pinned(sign),qb=pinned(quick);r.setProperty('--hd',hd+'px');r.setProperty('--qb',qb+'px');
  /* On phones the sun rises from the roofline, so it needs to know where the building starts */
  r.setProperty('--bt',document.querySelector('.bld').offsetTop+'px');
  /* The stall picture stays pinned only while the whole billing program still fits under it; --sh keeps keyboard focus clear of it */
  const sh=stall.getBoundingClientRect().height;stall.classList.toggle('free',innerHeight-hd-qb-sh<270);
  r.setProperty('--sh',(pinned(stall)&&sh)+'px')};
measure();addEventListener('resize',measure);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measure);
if(self.ResizeObserver)new ResizeObserver(measure).observe(document.querySelector('.hero .say'));

/* Hero: time of day. Each stop is hour, sky top, sky bottom, building shade, night. */
const sky=[[6,[246,178,132],[255,228,190],.22,0],[8,[150,203,240],[255,238,206],.04,0],[14,[134,196,240],[226,241,250],0,0],[17.2,[244,176,104],[255,224,168],.14,0],[18.42,[238,146,92],[250,196,140],.3,0],[18.5,[52,44,104],[176,74,104],.55,.4],[21,[12,18,58],[40,48,112],.72,1]];
/* The slider counts five-minute steps from 6 am to 9 pm. Day turns to night between two steps, so the headline is never dark on dark. */
const DUSK=18.45;
/* The four corners of every window in the photograph, on a 2000 by 1500 grid */
const W=['74,394 158,390 128,484 46,486','216,392 286,392 260,484 188,484','484,390 572,386 554,484 464,484','642,386 726,386 714,482 630,482','760,362 1018,362 1014,496 754,498','1134,378 1226,374 1232,472 1134,474','1302,372 1398,370 1404,468 1308,470','1596,364 1692,362 1708,462 1616,464','1770,358 1870,356 1894,458 1794,458',
'0,594 88,592 48,710 0,712','152,592 226,592 192,710 118,710','438,590 536,590 516,706 416,706','612,592 698,592 686,708 598,708','728,646 1012,646 1012,808 714,808','1136,586 1236,584 1240,704 1136,704','1316,584 1422,582 1436,702 1328,704','1638,576 1738,576 1760,702 1656,702','1826,576 1940,574 1966,702 1858,700',
'70,830 156,830 114,968 38,968','384,830 488,830 460,970 352,968','572,832 668,832 654,970 554,970','1140,832 1252,834 1262,976 1144,970','1340,832 1456,834 1474,980 1352,974','1688,834 1804,836 1832,988 1704,986','1898,834 1998,836 1998,988 1936,986'];
const H=$('hero'),time=$('time'),lamp=$('lamp'),clock=$('clock');
/* Each window is a lit pane plus the bars of its frame; the two glass fronts of the tower get more panes */
const part=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
$('win').insertAdjacentHTML('beforeend',W.map((s,n)=>{const q=s.split(' ').map(p=>p.split(',').map(Number)),cols=n===4||n===13?4:2;let d='';
  for(let c=1;c<cols;c++)d+=`M${part(q[0],q[1],c/cols)}L${part(q[3],q[2],c/cols)}`;
  return `<g><polygon fill="url(#lit)" points="${s}"/><path d="${d}M${part(q[0],q[3],.5)}L${part(q[1],q[2],.5)}"/></g>`}).join(''));
const panes=all('#win g'),byHand=new Map();
/* T is the hour shown. sw is the Lights switch: true lights every window, false darkens them all, null leaves them to the hour.
   The switch shows on while most windows are lit, however they came to be lit, and a press does the opposite to all of them. */
let T=9.5,sw=null,run=true;
function lights(){let lit=0;panes.forEach((p,n)=>{const on=byHand.has(n)?byHand.get(n):sw!==null?sw:T>17.6+((n*7)%25)/10&&n%6!==5;p.classList.toggle('on',on);lit+=on});lamp.setAttribute('aria-pressed',lit*2>panes.length)}
panes.forEach((p,n)=>p.addEventListener('click',()=>{byHand.set(n,!p.classList.contains('on'));lights()}));
lamp.addEventListener('click',()=>{sw=lamp.getAttribute('aria-pressed')!=='true';byHand.clear();lights()});
function day(t){T=t;
  const i=Math.max(0,sky.findIndex((s,n)=>n&&t<=s[0])-1),a=sky[i],b=sky[i+1],k=(t-a[0])/(b[0]-a[0]);
  const mix=(x,y)=>`rgb(${x.map((v,n)=>Math.round(v+(y[n]-v)*k))})`,num=n=>a[n]+(b[n]-a[n])*k,set=(n,v)=>H.style.setProperty(n,v);
  set('--s1',mix(a[1],b[1]));set('--s2',mix(a[2],b[2]));set('--sd',num(3));set('--night',num(4));
  const dark=t>DUSK,u=dark?(t-DUSK)/(42-2*DUSK):(t-6)/(DUSK-6);
  set('--ht',dark?'#fff':'#141c40');set('--ox',(dark?5+u*50:4+u*92)+'%');set('--oy',46-Math.sin(u*Math.PI)*38+'%');set('--up',Math.sin(u*Math.PI).toFixed(3));set('--oc',dark?'#eef1ff':t>16.5||t<7?'#ffdf8a':'#fff6cf');
  const m=Math.round(t*12)*5,h=Math.floor(m/60);
  clock.textContent=`${(h+11)%12+1}:${String(m%60).padStart(2,'0')} ${h<12?'am':'pm'}`;time.setAttribute('aria-valuetext',clock.textContent);
  lights();
}
/* Moving the sun hands every window back to the hour */
time.addEventListener('input',()=>{run=false;byHand.clear();sw=null;day(time.value/12)});
day(9.5);
if(!still){const t0=performance.now();time.value=72;day(6);
  requestAnimationFrame(function f(n){if(!run)return;const k=Math.min(1,Math.max(0,(n-t0)/2600)),t=6+3.5*(1-Math.pow(1-k,3));time.value=Math.round(t*12);day(t);if(k<1)requestAnimationFrame(f);else run=false})}

/* Programmes: one tea stall seen three ways */
const C={BCA:'#1c2a6b',BBA:'#b01a2a',MBA:'#861a63'};
const M={
General:['The stall is full every evening. What next?',['Open a second stall','two','More sales, but you cannot stand at both. You must trust someone with the money.'],['Hire a helper','help','Quicker service at the same stall, and one more wage to pay every day.']],
HR:['Your only helper keeps arriving late. What do you do?',['Ask why, then agree a time','','Often there is a reason you can fix, and talking costs nothing.'],['Hire a second helper','help','The morning is covered, but the first problem is still there.']],
Finance:['A faster stove costs ₹12,000. How do you pay?',['Take a loan','stove','Faster tea from today, and an instalment to pay every month.'],['Save up first','','You pay no interest. But the evening queue stays long until you have saved the money.']],
'Hospitality Management':['A family of six arrives together. What do they need?',['Somewhere to sit','bench','They stay longer, order again and remember the place.'],['Tea to take away','','The counter clears quickly, but they may not come back.']],
Marketing:['A new stall opens across the road. How do you answer?',['Put up a bigger sign','sign','People who never noticed you now do. The tea still has to be good.'],['Cut the price','','The queue returns, but you earn less on every glass.']]};
const st={cups:6,price:10,day:120,sell:10,cost:6,spec:'General',pick:0};
const lab=$('lab'),rs=n=>'₹'+n.toLocaleString('en-IN');
/* Brings a result into view when a small screen has pushed it below the fold */
const reveal=e=>e.scrollIntoView({block:'nearest',behavior:still?'auto':'smooth'});
const show=id=>all('.prop').forEach(p=>p.classList.toggle('on',p.id==='p-'+id));
const cups=n=>{$('cups').innerHTML=Array.from({length:Math.max(0,Math.min(8,n))},(_,i)=>`<path d="M${308+i*17} 178h12l-2 22h-8z" fill="#b4692f"/><path d="M${308+i*17} 178h12l-.5 5h-11z" fill="#f2d3a4"/>`).join('')};
const whole=v=>Math.max(1,Math.min(99,Math.floor(+v)||1));
let job=0;
const labs={
BCA(){
  const tip='Orders of 10 cups or more get one cup free. Try one and watch which lines run.',idle='The output appears here.';
  lab.innerHTML=`<p><b>Write the billing program.</b> Change the two white boxes, then run it.</p><div class="code" role="group" aria-label="Billing program"><div>cups = <input id="c-n" type="number" inputmode="numeric" min="1" max="99" value="${st.cups}" autocomplete="off" aria-label="Number of cups"></div><div>price = <input id="c-p" type="number" inputmode="numeric" min="1" max="99" value="${st.price}" autocomplete="off" aria-label="Price of one cup in rupees"></div><div>total = cups * price</div><div>if cups &gt;= 10:</div><div>    total = total - price</div><div>print("Please pay", total)</div></div><div class="runrow"><button class="btn" id="c-run" type="button">Run the program</button><output class="out idle" id="c-out">${idle}</output></div><p class="note" id="c-note" aria-live="polite">${tip}</p>`;
  const box=[['cups',$('c-n')],['price',$('c-p')]],out=$('c-out'),note=$('c-note'),code=lab.querySelector('.code'),L=all('div',code);
  /* Before the lines light up, the program is brought out from under the pinned picture or the header */
  const clear=()=>{const c=code.getBoundingClientRect().top,f=(pinned(stall)?stall.getBoundingClientRect().bottom:pinned(sign))+8;if(c<f)scrollBy({top:c-f,behavior:still?'auto':'smooth'});return c<f&&!still?400:0};
  /* Reads both boxes. With fix, a number the program cannot use is corrected in the box, and the note says so until that box is edited again. */
  const said=new Map(),tell=()=>{const t=said.size?`The program takes whole numbers from 1 to 99, so ${[...said].map(([k,v])=>`${k} became ${v}`).join(' and ')}.`:tip;if(note.textContent!==t)note.textContent=t};
  const read=fix=>{for(const[k,e]of box){const v=whole(e.value);if(fix&&e.value.trim()!==String(v)){e.value=v;said.set(k,v)}st[k]=v}cups(st.cups);tell()};
  const reset=()=>{job++;L.forEach(x=>x.classList.remove('now'));show('');out.textContent=idle;out.classList.add('idle')};
  for(const[k,e]of box){e.addEventListener('input',()=>{reset();said.delete(k);read(false)});e.addEventListener('change',()=>read(true))}
  $('c-run').addEventListener('click',async()=>{reset();const me=job;read(true);let hold=clear();const big=st.cups>=10,total=st.cups*st.price-(big?st.price:0);
    for(const i of big?[0,1,2,3,4,5]:[0,1,2,3,5]){if(me!==job)return;L.forEach((x,n)=>x.classList.toggle('now',n===i));await new Promise(r=>setTimeout(r,still?0:420+hold));hold=0}
    if(me!==job)return;L.forEach(x=>x.classList.remove('now'));
    out.textContent='Please pay '+total;out.classList.remove('idle');reveal(out);
    const slip=$('slip');slip.textContent='₹'+total;slip.setAttribute('font-size',total>999?34:46);show('slip')});
  read(false);show('');
},
BBA(){
  const s=(id,l,a,b,v)=>`<div class="sl"><label for="${id}">${l}</label><input type="range" id="${id}" min="${a}" max="${b}" value="${v}"><b id="${id}-o"></b></div>`;
  lab.innerHTML=`<p><b>Keep the stall in profit.</b> Rent is ₹300 a day.</p>${s('b-d','Cups a day',10,300,st.day)}${s('b-p','Price a cup',5,20,st.sell)}${s('b-c','Cost a cup',3,12,st.cost)}<div class="bar"><span>Money in</span><i id="b-i"></i><b id="b-ia"></b></div><div class="bar"><span>Money out</span><i id="b-x"></i><b id="b-xa"></b></div><p class="res" id="b-r" aria-live="polite"></p><p id="b-e"></p>`;
  const D=$('b-d'),Pr=$('b-p'),Co=$('b-c');
  const go=()=>{st.day=+D.value;st.sell=+Pr.value;st.cost=+Co.value;
    $('b-d-o').textContent=st.day;$('b-p-o').textContent='₹'+st.sell;$('b-c-o').textContent='₹'+st.cost;
    D.setAttribute('aria-valuetext',st.day+' cups a day');Pr.setAttribute('aria-valuetext',st.sell+' rupees a cup');Co.setAttribute('aria-valuetext',st.cost+' rupees a cup');
    const a=st.day*st.sell,b=st.day*st.cost+300,m=Math.max(a,b),r=a-b,g=st.sell-st.cost;
    $('b-i').style.width=a/m*100+'%';$('b-x').style.width=b/m*100+'%';$('b-ia').textContent=rs(a);$('b-xa').textContent=rs(b);
    $('b-r').textContent=r>0?`Profit of ${rs(r)} a day`:r?`Loss of ${rs(-r)} a day`:'No profit, no loss';
    $('b-e').textContent=g>0?`At this price you need to sell ${Math.ceil(300/g)} cups a day to cover the rent.`:'You earn nothing on each cup, so selling more will not help.';
    cups(Math.round(st.day/38))};
  for(const e of[D,Pr,Co])e.addEventListener('input',go);
  show('');go();
},
MBA(){
  lab.innerHTML=`<p><b>Take the manager’s decision.</b> Choose a specialisation.</p><div class="chips" role="group" aria-label="Specialisation">${Object.keys(M).map(k=>`<button type="button">${k}</button>`).join('')}</div><h3 id="m-q"></h3><div class="pick" role="group" aria-labelledby="m-q"><button type="button"></button><button type="button"></button></div><p class="say2" id="m-say" aria-live="polite"></p>`;
  const chips=all('.chips button',lab),picks=all('.pick button',lab);
  /* The panel is built once and only its words change, so the answer is read out and focus stays put */
  const draw=()=>{const q=M[st.spec];
    chips.forEach(b=>b.setAttribute('aria-pressed',b.textContent===st.spec));$('m-q').textContent=q[0];
    picks.forEach((b,i)=>{b.textContent=q[i+1][0];b.setAttribute('aria-pressed',st.pick===i+1)});
    $('m-say').textContent=st.pick?q[st.pick][2]:'Pick one and see what happens.';
    cups(4);show(st.pick?q[st.pick][1]:'')};
  chips.forEach(b=>b.addEventListener('click',()=>{st.spec=b.textContent;st.pick=0;draw()}));
  picks.forEach((b,i)=>b.addEventListener('click',()=>{st.pick=i+1;draw();reveal($('m-say'))}));
  draw();
}};
const tabs=all('.tabs button');
let cur='';
function openProg(k){job++;cur=k;
  document.querySelector('.prog').style.setProperty('--pc',C[k]);
  tabs.forEach(b=>{const on=b.id==='t-'+k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
  $('pane').setAttribute('aria-labelledby','t-'+k);
  all('.info').forEach(e=>e.classList.toggle('on',e.id==='i-'+k));
  labs[k]();
}
/* A programme opened anywhere above the checklist is also the one the checklist and the letter are about */
const pick=k=>{if(k!==cur)openProg(k);choose(k)};
tabs.forEach((b,i)=>{b.addEventListener('click',()=>pick(b.id.slice(2)));
  b.addEventListener('keydown',e=>{const to={ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[e.key];if(to===undefined)return;e.preventDefault();tabs[to].focus();pick(tabs[to].id.slice(2))})});
all('[data-ask]').forEach(a=>a.addEventListener('click',()=>choose(a.dataset.ask)));
/* Opens a programme and goes there */
const visit=k=>{pick(k);$('programmes').scrollIntoView();$('t-'+k).focus({preventScroll:true})};
all('[data-open]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();visit(a.dataset.open)}));

/* Finder */
const marks=()=>all('.opts input').forEach(i=>i.parentElement.classList.toggle('on',i.checked));
let sug='BCA';
function suggest(){const f=$('finder').elements,grad=f.lvl.value==='g';$('like').hidden=grad;
  sug=grad?'MBA':f.like.value==='c'?'BCA':'BBA';
  $('a-code').textContent=sug;$('a-go').textContent='See '+sug;
  $('a-why').textContent={BCA:'Three years of computer applications, after Class 12.',BBA:'Three years of business administration, after Class 12.',MBA:'Two years after graduation, with a choice of five specialisations.'}[sug]}
$('finder').addEventListener('change',()=>{marks();suggest();pick(sug)});$('finder').addEventListener('submit',e=>e.preventDefault());
$('a-go').addEventListener('click',()=>visit(sug));

/* Document folder. The ticks and the programme are kept on this device only. */
const KEY='pc-docs-v1',boxes=all('#d-list input'),tilt=[-.8,.5,-.4,.8,-.6,.4,-.3,.6];
let have=[],kept='BCA';
try{const v=JSON.parse(localStorage.getItem(KEY)),a=Array.isArray(v)?v:v&&v.have;if(Array.isArray(a))have=a.filter(x=>typeof x==='string');if(v&&['BCA','BBA','MBA'].includes(v.p))kept=v.p}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({p:prog(),have}))}catch(e){}};
$('papers').innerHTML=boxes.map((b,i)=>`<div class="paper" id="d-${b.value}" style="--r:${tilt[i%8]}deg">${b.dataset.t}</div>`).join('');
const prog=()=>document.querySelector('[name=dp]:checked').value;
function pack(){const p=prog(),on=[];let need=0;
  boxes.forEach(b=>{const use=!b.dataset.only||b.dataset.only===p;b.closest('li').hidden=!use;b.checked=have.includes(b.value);
    /* A paper marked data-opt, the caste or residence certificate, counts only once it is ticked */
    if(use&&(b.checked||!('opt' in b.dataset))){need++;if(b.checked)on.push(b)}});
  boxes.forEach(b=>{const e=$('d-'+b.value),n=on.indexOf(b);e.classList.toggle('on',n>=0);if(n>=0){e.style.setProperty('--i',on.length-1-n);e.style.zIndex=n+1}});
  const left=need-on.length;
  $('d-n').textContent=on.length;$('d-of').textContent=`of ${need} papers packed`;
  $('d-msg').textContent=left?`${left} still to find.`:'All papers ticked. Your folder is ready.'}
$('d-list').addEventListener('change',e=>{const v=e.target.value;have=have.filter(x=>x!==v);if(e.target.checked)have.push(v);save();pack()});
$('d-prog').addEventListener('change',()=>choose(prog()));
/* One programme choice drives the checklist and the letter together, and is remembered with the ticks */
function choose(k){document.querySelector(`[name=dp][value=${k}]`).checked=true;marks();pack();$('l-prog').value=k;write();save()}

/* Letter */
const today=new Date().toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});$('date').textContent=today;
const nameEl=$('l-name'),telEl=$('l-tel'),progEl=$('l-prog'),msg=$('msg'),plain=$('l-plain');
const nm=()=>nameEl.value.trim().replace(/\s+/g,' '),ph=()=>telEl.value.trim().replace(/\s+/g,' ');
/* An Indian mobile number: ten digits starting 6 to 9, with or without +91 or a leading 0 */
const mobile=()=>{let d=ph().replace(/[^\d+]/g,'').replace(/^(\+91|0091)/,'').replace(/\D/g,'');
  if(d.length===12&&d.slice(0,2)==='91')d=d.slice(2);else if(d.length===11&&d[0]==='0')d=d.slice(1);
  return /^[6-9]\d{9}$/.test(d)};
const text=()=>{const p=progEl.value;return `To,\nThe Principal,\nPatel College of Computer and Management Education,\nSukulchak, Karouna, Jehanabad, Bihar 804417\n\nDate: ${today}\n\nSubject: Enquiry about admission to ${p}\n\nRespected Sir/Madam,\n\nI am ${nm()} and I would like to take admission in the ${p} programme at your college. Kindly let me know the next steps, the documents required and a convenient day to visit the campus for counselling.\n\nMy phone number is ${ph()}.\n\nYours faithfully,\n${nm()}`};
function write(){const p=progEl.value;$('l-p2').textContent=p;$('l-sg').textContent=nm()||'your name';
  $('mail').href=`mailto:patelcollegejehanabad@gmail.com?subject=${encodeURIComponent('Enquiry about admission to '+p)}&body=${encodeURIComponent(text())}`;
  $('sms').href=`sms:+917488816782?body=${encodeURIComponent(`Respected Sir/Madam, I am ${nm()} and I would like to take admission in ${p} at Patel College. Kindly guide me about the next steps. My phone: ${ph()}`)}`;
  if(!plain.hidden)plain.value=text()}
const fields=[[nameEl,$('e-name'),()=>!!nm(),'Write your name in the yellow blank just below.'],[telEl,$('e-tel'),mobile,'Add your 10-digit mobile number just below, so the college can call you back.']];
const flag=(el,err,bad,why)=>{if(bad){err.textContent=why;err.hidden=false;el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',err.id)}else{err.hidden=true;el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')}};
/* Shows what is missing beside the blank itself, and takes the reader there */
function ready(){let first=null;
  for(const[el,err,ok,why]of fields){const bad=!ok();flag(el,err,bad,why);if(bad&&!first)first=[el,err]}
  if(!first)return true;
  msg.textContent='';first[0].focus({preventScroll:true});first[1].scrollIntoView({block:'center',behavior:still?'auto':'smooth'});return false}
$('sheet').addEventListener('input',()=>{msg.textContent='';for(const[el,err,ok,why]of fields)if(el.hasAttribute('aria-invalid')&&ok())flag(el,err,false,why);write()});
$('sheet').addEventListener('submit',e=>e.preventDefault());
progEl.addEventListener('change',()=>choose(progEl.value));
$('mail').addEventListener('click',e=>{if(!ready())return e.preventDefault();write();msg.textContent='Your email app should open with the letter ready. If nothing opens, copy the letter and send it to patelcollegejehanabad@gmail.com.'});
$('sms').addEventListener('click',e=>{if(!ready())return e.preventDefault();write();msg.textContent='Your messages app should open with a short note ready. If nothing opens, copy the letter and send it to 74888 16782.'});
$('copy').addEventListener('click',async()=>{if(!ready())return;const t=text();let ok=false;
  try{await navigator.clipboard.writeText(t);ok=true}catch(e){}
  if(!ok){const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';
    document.body.appendChild(a);a.select();a.setSelectionRange(0,t.length);try{ok=document.execCommand('copy')}catch(e){}a.remove();$('copy').focus({preventScroll:true})}
  if(ok){plain.hidden=true;msg.textContent='Letter copied. Paste it into any message to the college.'}
  else{plain.value=t;plain.hidden=false;msg.textContent='This browser does not allow copying here. The full letter is in the box below: select it and copy it by hand.';plain.focus();plain.select()}});

marks();suggest();pick(kept);
/* After Back or a restored tab the browser refills the fields without telling the page, so everything is read again from what they hold */
addEventListener('pageshow',()=>{measure();suggest();choose(progEl.value)});
/* Keeps what was typed in the letter when this page is updated while it is open */
const hot=self.claude&&self.claude.hot;
if(hot){$('sheet').addEventListener('input',()=>hot.snapshot(()=>({n:nameEl.value,t:telEl.value,p:progEl.value})));
  hot.ready(d=>{if(d&&d.p){nameEl.value=d.n||'';telEl.value=d.t||'';choose(d.p)}})}
}
