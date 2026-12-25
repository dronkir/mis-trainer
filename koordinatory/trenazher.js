// Тренажёр: показывает записанные экраны МИС по шагам, ведёт подсказками или проверяет.
{
const $=i=>document.getElementById(i),esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),W=1600,H=860,PASS=80;
const key=b=>'mis-koord-'+b.id,load=b=>{try{return JSON.parse(localStorage.getItem(key(b)))||{}}catch{return{}}},save=(b,p)=>{try{localStorage.setItem(key(b),JSON.stringify(p))}catch{}};
const pts=r=>Math.max(0,100-15*r.err-10*r.hint);
const prog=b=>{const p=load(b),n=b.tasks.length,l=b.tasks.map((_,k)=>!!(p.learn||[])[k]),r=(p.res||[]).filter(Boolean);return{l,n,done:l.filter(Boolean).length,score:r.length>=n?Math.round(r.reduce((s,x)=>s+pts(x),0)/n):null}};
const word=n=>n==1?'задание':n<5?'задания':'заданий';

/* страница выбора */
function hub(){const R=B.map(prog),all=R.reduce((s,r)=>s+r.n,0),dn=R.reduce((s,r)=>s+r.done,0),i=R.findIndex(r=>r.done<r.n),b=B[i<0?0:i],k=R[i<0?0:i].l.indexOf(false);
 $('go').innerHTML=`<small>${dn==0?'Начните с первого блока':i<0?'Все блоки пройдены':'Продолжить обучение'}</small><b>${b.t}</b><a class="btn" href="#${b.id}-${k+1||1}">${dn==0?'Начать':i<0?'Повторить':'Продолжить'}</a><div class="pr"><i style="width:${dn/all*100}%"></i></div><small>Пройдено заданий: ${dn} из ${all}</small>`;
 $('ls').innerHTML=G.map((g,gi)=>`<section><h2>${g}</h2><div class="gr">${B.map((b,i)=>{if(b.g!=gi)return'';const r=R[i],ok=r.done==r.n;return`<article><a href="#${b.id}"><img class="im" src="img/${b.id}.jpg" alt="" width="640" height="400"><h3>${b.t}</h3></a><p>${b.d}</p><p class="st ${ok?'ok':''}">${ok?'Блок пройден':r.done?`Пройдено ${r.done} из ${r.n}`:`${r.n} ${word(r.n)}`}${r.score!=null?`, проверка: ${r.score} из 100`:''}</p><details><summary>Выбрать задание</summary><ol>${list(b,r)}</ol></details></article>`}).join('')}</div></section>`).join('')}
const list=(b,r)=>b.tasks.map((t,k)=>`<li><a href="#${b.id}-${k+1}">${t[0]}${r.l[k]?'<small>пройдено</small>':''}</a></li>`).join('')+`<li><a href="#${b.id}-test">Проверка без подсказок${r.score!=null?`<small>${r.score} из 100</small>`:''}</a></li>`;

/* экраны */
const cv=$('cv'),sh=cv.attachShadow({mode:'open'});
sh.innerHTML=`<style>:host{all:initial}.bd{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:#fff;font-family:Inter,Arial,sans-serif;color:#002033}.bd *,.bd *::before,.bd *::after{animation:none!important;transition:none!important}.bd #root,.bd .root{height:100%}[data-t]{cursor:pointer}.bd :focus-visible{outline:3px solid #2bb673;outline-offset:2px}</style><link rel="stylesheet" href="mis.css?v=${VER}"><div class="bd"></div>`;
const bd=sh.querySelector('.bd'),css=sh.querySelector('link'),ready=new Promise(r=>{css.onload=css.onerror=r});
const data=id=>new Promise((ok,no)=>{if((window.EKRANY||{})[id])return ok(EKRANY[id]);const s=document.createElement('script');s.src=`data/${id}.js?v=${VER}`;s.onload=()=>{let p='';for(const t of EKRANY[id])for(const x of t.steps)p=x.html=p.slice(0,x.html[0])+x.html[2]+(x.html[1]?p.slice(-x.html[1]):'');ok(EKRANY[id])};s.onerror=no;document.head.append(s)});

let b,bi,k,i,steps,exam=false,err=0,hint=0,peek=false,subst=[],timer,hidT,res=[],scale=1;
// отключённая кнопка браузера не сообщает о нажатии, поэтому серый вид держим на своём признаке
const dis=e=>{if(e.disabled){e.disabled=false;e.dataset.dis=''}};
// фокус ставим на цель только тем, кто идёт с клавиатуры: иначе рамка выдавала бы ответ
let kb=false;addEventListener('keydown',()=>kb=true,true);addEventListener('pointerdown',()=>kb=false,true);
const cur=()=>steps[i],tgt=()=>bd.querySelector('[data-t="t"]'),fld=n=>bd.querySelector(`[data-t="f${n}"]`);
const near=()=>`<p class="nxt">${B[bi-1]?`<a href="#${B[bi-1].id}">Предыдущий блок: ${B[bi-1].t}</a>`:''}${B[bi+1]?`<a href="#${B[bi+1].id}">Следующий блок: ${B[bi+1].t}</a>`:''}<a href="#">Все блоки</a></p>`;
function dlg(h){$('dlg').innerHTML=`<div class="box">${h}</div>`;$('dlg').hidden=false;$('spot').hidden=$('tip').hidden=true;$('dlg').querySelector('.btn,a')?.focus()}
function toast(t){clearTimeout(hidT);$('toast').textContent=t;$('toast').hidden=false;hidT=setTimeout(()=>$('toast').hidden=true,3500)}

async function open(id,n){clearTimeout(timer);bi=B.findIndex(x=>x.id==id);b=B[bi];exam=n=='test';$('hub').hidden=true;$('tr').hidden=false;$('dlg').hidden=true;$('toast').hidden=true;document.title=b.t+' — обучение координаторов';
 let d;try{[d]=await Promise.all([data(id),ready])}catch{dlg('<h2>Экраны не загрузились</h2><p>Проверьте интернет и обновите страницу.</p>');return}
 if(b.id!=id)return;b.scr=d;res=[];if(exam){dlg(`<h2>Проверка: ${b.t}</h2><p>Подсказок не будет. Условие задания видно вверху экрана. За лишнее нажатие снимается 15 баллов, за подсказку 10. Для зачёта нужно ${PASS} из 100.</p><div class="r"><button class="btn" data-a="go">Начать проверку</button></div>`);start(0,true)}else start((n||1)-1)}
function start(n,wait){k=n;i=0;err=hint=0;peek=false;subst=[];steps=b.scr[k].steps;$('bn').textContent=`Блок ${bi+1} из ${B.length}: ${b.t}`;$('tn').textContent=b.tasks[k][0];$('goal').textContent=b.tasks[k][1];$('mode').textContent=exam?'К обучению':'Проверка';$('hint').hidden=!exam;if(!wait)$('dlg').hidden=true;show()}
function show(){clearTimeout(timer);if(exam)while(cur().do=='read')i++;const s=cur();if(s.do=='end')return finish();
 let h=s.html;for(const[a,c]of subst)h=h.split(esc(a)).join(esc(c));
 bd.innerHTML=h;bd.querySelectorAll('input,textarea').forEach(e=>{e.tabIndex=-1;if(!/checkbox|radio/.test(e.type))e.readOnly=true});bd.querySelectorAll('button,a,[tabindex]').forEach(e=>{e.tabIndex=-1;dis(e)});
 (s.f||[]).forEach((f,n)=>{const e=fld(n);e.readOnly=false;e.tabIndex=0});bd.querySelectorAll('[data-sc]').forEach(e=>{[e.scrollTop,e.scrollLeft]=e.dataset.sc.split(',').map(Number)});
 const t=tgt();if(t&&s.do!='read'){t.tabIndex=0;if(!s.f&&kb&&!exam)t.focus({preventScroll:true})}if(s.f)fld(0).focus({preventScroll:true});
 peek=false;$('st').scrollTo(0,0);$('cnt').textContent=exam?`Задание ${k+1} из ${b.tasks.length}, ошибок: ${err}`:`Шаг ${i+1} из ${steps.length-1}`;place()}
const next=()=>{const s=cur();if(s.f)s.f.forEach((f,n)=>{const v=fld(n)?.value.trim();if(f.free&&v&&v!=f.v)subst.push([f.v,v])});i++;
 // в проверке список остаётся там, куда его прокрутили: строка не должна уезжать из-под курсора
 const keep=exam&&s.do=='hover'?[...bd.querySelectorAll('*')].filter(e=>e.scrollTop||e.dataset.sc).map(e=>[e.className,e.scrollTop]):[];show();if(keep.length&&cur().do!='end')bd.querySelectorAll('*').forEach(e=>{const k=keep.find(k=>k[0]===e.className);if(k)e.scrollTop=k[1]})};

/* поля */
const okF=(f,n)=>{const v=fld(n).value.trim();return f.re?new RegExp(f.re,'i').test(v):f.free?v.length>2:v==f.v},bad=()=>(cur().f||[]).filter((f,n)=>!okF(f,n));
function mask(e,f){if(!/^[\d.:]+$/.test(f.v)||f.free)return;const c=f.v.includes(':')?':':'.',max=f.v.length;let d=e.value.replace(/\D/g,'');e.value=(c==':'?[d.slice(0,2),d.slice(2,4)]:[d.slice(0,2),d.slice(2,4),d.slice(4,8)]).filter(Boolean).join(c).slice(0,max)}
let was='';
function onInput(e){const s=cur();if(!s.f)return;const n=s.f.findIndex((f,n)=>fld(n)==e.target);if(n<0)return;if(e.inputType!='deleteContentBackward')mask(e.target,s.f[n]);const v=/^\d\d\.(\d\d)\.(\d{4})$/.exec(e.target.value);if(v&&v[1]>0&&v[1]<13)mon=[v[1]-1,+v[2]];drawPop();refresh()}
function refresh(){const s=cur(),t=tgt();if(s.do=='search'){clearTimeout(timer);if(!bad().length)timer=setTimeout(next,500);return}
 if(s.btn&&t){const good=!bad().length;if(good&&!t.dataset.on){was=t.outerHTML;t.outerHTML=s.btn;const x=tgt();dis(x);x.dataset.on=1;x.tabIndex=0}else if(!good&&t.dataset.on)t.outerHTML=was}}
const fill=()=>{closePop();cur().f.forEach((f,n)=>{if(!okF(f,n))fld(n).value=f.v});refresh();if(cur().do!='search')tgt().focus({preventScroll:true})};

/* календарь и часы: разметка записана с МИС, дни и выбор рисуем сами */
const pop=()=>bd.querySelector('.DatePickerDropdown[data-f]'),MES='январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь'.split(' ');let mon;
const two=n=>String(n).padStart(2,'0');
function closePop(){const e=pop();if(!e)return;fld(e.dataset.f)?.closest('.TextField-InputContainer')?.classList.remove('TextField-InputContainer_focus');e.remove();place()}
function openPop(n){const f=cur().f[n];if(!f?.pop||pop()?.dataset.f==n)return;closePop();bd.insertAdjacentHTML('beforeend',f.pop);const e=bd.lastElementChild;e.dataset.f=n;fld(n).closest('.TextField-InputContainer')?.classList.add('TextField-InputContainer_focus');
 const m=e.querySelector('.DateTimeToggler-Label');if(m){const[a,y]=m.textContent.trim().split(' '),v=/^\d\d\.(\d\d)\.(\d{4})$/.exec(fld(n).value);e.now=[MES.indexOf(a.toLowerCase()),+y];e.today=e.querySelector('.DateTimeItem_current');e.td=e.today?.textContent;e.cl=e.today?.className;mon=v?[v[1]-1,+v[2]]:[...e.now]}drawPop();place()}
function drawPop(){const e=pop();if(!e)return;const v=fld(e.dataset.f).value,g=e.querySelector('.DateTimeMonth');
 if(g){const[m,y]=mon,first=(new Date(y,m,1).getDay()+6)%7,len=new Date(y,m+1,0).getDate(),n=Math.ceil((first+len)/7)*7;e.querySelector('.DateTimeToggler-Label').textContent=MES[m]+' '+y;
  g.innerHTML=[...g.children].slice(0,7).map(c=>c.outerHTML).join('')+Array.from({length:n},(_,i)=>{const d=new Date(y,m,i-first+1),out=d.getMonth()!=m,k=[two(d.getDate()),two(d.getMonth()+1),d.getFullYear()].join('.'),now=!out&&m==e.now[0]&&y==e.now[1]&&d.getDate()==e.td;return`<div class="DateTimeCell"><button type="button" tabindex="-1" data-d="${k}" class="${now?e.cl:'DateTimeItem MixFocus'}${out?' DateTimeItem_disabled':''}${k==v?' DateTimeItem_selected':''}">${d.getDate()}</button></div>`}).join('');return}
 const t=/^(\d\d):(\d\d)$/.exec(v);e.querySelector('.DateTimeTypeTime-Label').textContent=t?v+':00':'--:--:--';
 e.querySelectorAll('.DateTimeTimeColumn').forEach((c,x)=>{const b=[...c.querySelectorAll('button')];b.forEach(q=>{q.tabIndex=-1;q.dataset.h=x;q.classList.toggle('DateTimeItem_selected',!!t&&q.textContent==t[x+1])});const q=t&&b.find(q=>q.textContent==t[x+1]);if(q){const w=c.querySelector('.DateTimeTimeColumn-ScrollWrapper'),r=w.getBoundingClientRect(),z=q.getBoundingClientRect();w.scrollTop+=(z.top-b[0].getBoundingClientRect().top)/scale-w.scrollTop}})}
function pickPop(el){const e=pop(),n=+e.dataset.f,i=fld(n),a=el.closest('button');if(!a)return;
 if(a.matches('.DateTimeToggler-Button')){const d=new Date(mon[1],mon[0]+(a.matches('[class*=direction_next]')?1:-1),1);mon=[d.getMonth(),d.getFullYear()];return drawPop()}
 if(a.dataset.d){if(a.matches('.DateTimeItem_disabled'))return;i.value=a.dataset.d;closePop();return refresh()}
 if(a.dataset.h){const t=/^(\d\d):(\d\d)$/.exec(i.value)||[0,'00','00'];t[+a.dataset.h+1]=a.textContent;i.value=t[1]+':'+t[2];drawPop();refresh()}}

/* нажатия */
const sigs=()=>steps.slice(i+1).map(s=>s.sig).filter(s=>s&&s.length>1);
// метку и поиск можно пропустить: нажали сразу на нужную строку, значит, засчитываем и идём дальше
function ahead(el){let n=i+1;while(steps[n].do=='read')n++;const g=steps[n].sig;if(steps[n].do!='click'||!g||g.length<2)return false;for(let a=el;a&&a!==bd;a=a.parentElement)if((a.innerText||'').trim().replace(/\s+/g,' ').slice(0,80)==g){clearTimeout(timer);i=n;next();return true}return false}
function act(e){const s=cur();if(!s||s.do=='end'||!$('dlg').hidden)return;const el=e.composedPath()[0],t=tgt(),on=t&&t.contains(el);e.preventDefault();
 if(pop()?.contains(el))return pickPop(el);
 const fi=(s.f||[]).findIndex((f,n)=>f.pop&&fld(n).closest('.TextField').contains(el));if(fi>=0){fld(fi).focus({preventScroll:true});return openPop(fi)}closePop();
 if(s.do=='read')return shake();
 if((s.do=='search'&&!on||s.do=='hover'&&(exam||!on))&&ahead(el))return;
 if(s.f&&(s.do=='search'||!on)){if(el.closest('.TextField,textarea,input'))return}
 if(on){if(s.do!='form')return s.do=='search'||next();const m=bad();if(!m.length)return next();if(exam&&m.some((f)=>fld(s.f.indexOf(f)).value))miss();return toast('Проверьте поля: '+m.map(f=>f.n).join(', ')+(m.some(f=>!f.free)?'. Нужные значения есть в условии.':'.'))}
 if(!exam)return shake();
 const a=el.closest('button,a,[role=button],[role=option],tr,label,input,textarea,.Select-Control,[class*=Chip],[class*=clickable i]');if(!a)return;
 const x=(a.innerText||'').trim().replace(/\s+/g,' ').slice(0,80);if(x&&sigs().includes(x))return toast('Это понадобится чуть позже.');if(/^(Зубная формула|Комментарии|Планы лечения|Информация|История|Приёмы|Развернуть|Задачи$)/.test(x))return toast('Этот раздел сейчас не понадобится.');miss();toast('Не то действие. Перечитайте условие вверху экрана.')}
function miss(){err++;$('cnt').textContent=`Задание ${k+1} из ${b.tasks.length}, ошибок: ${err}`}
function shake(){const t=$('tip');t.classList.remove('no');void t.offsetWidth;t.classList.add('no')}
bd.addEventListener('click',act);bd.addEventListener('input',onInput);bd.addEventListener('submit',e=>e.preventDefault());
// нажатие началось: экран не меняем, иначе браузер потеряет щелчок
bd.addEventListener('pointerdown',()=>{if(steps&&cur().do=='hover')clearTimeout(timer)});
bd.addEventListener('mouseover',e=>{const s=steps&&cur();if(s&&s.do=='hover'&&$('dlg').hidden&&tgt()?.contains(e.target)){clearTimeout(timer);timer=setTimeout(next,350)}});
bd.addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target==tgt()&&!/BUTTON|A/.test(e.target.tagName)){e.preventDefault();e.target.click()}});

/* размер экрана, рамка и подсказка */
// видимая часть элемента: строка таблицы шире окна и обрезана прокруткой
const seen=e=>{const r=e.getBoundingClientRect();let l=r.left,t=r.top,R=r.right,b=r.bottom;for(let a=e.parentElement;a;a=a.parentElement)if(a==bd||/auto|scroll|hidden/.test(getComputedStyle(a).overflowX)){const q=a.getBoundingClientRect();if(q.right-q.left<2||q.right<=l||q.left>=R)continue;l=Math.max(l,q.left);R=Math.min(R,q.right)}return{left:l,top:t,right:R,bottom:b}};
const box=()=>{const L=cur().f&&cur().do=='form'?[tgt(),...cur().f.map((_,n)=>fld(n).closest('.TextField')||fld(n))]:[tgt()];if(pop())L.push(pop());const r=L.filter(Boolean).map(seen);if(!r.length)return null;return{l:Math.min(...r.map(x=>x.left)),t:Math.min(...r.map(x=>x.top)),r:Math.max(...r.map(x=>x.right)),b:Math.max(...r.map(x=>x.bottom))}};
function place(){if($('tr').hidden||!steps||cur().do=='end')return;const S=$('st').getBoundingClientRect(),small=S.width<900;
 scale=Math.min(S.width/W,S.height/H);if(small)scale=Math.max(scale,.62);let x=Math.max(0,(S.width-W*scale)/2),y=0;cv.style.transform=`translate(${x}px,${y}px) scale(${scale})`;
 let q=box();if(small&&q){const cw=S.width,ch=S.height,mx=(q.l+q.r)/2-S.left,wide=q.r-q.l>cw;x=Math.min(0,Math.max(cw-W*scale,wide?cw/2-mx+((q.r-q.l)-cw)/2+12:cw/2-mx));y=Math.min(0,Math.max(150-H*scale,(q.b-q.t>120?14:80)-q.t+S.top));cv.style.transform=`translate(${x}px,${y}px) scale(${scale})`;q=box()}
 const s=cur(),on=(!exam||peek)&&$('dlg').hidden,sp=$('spot'),t=$('tip');sp.hidden=t.hidden=!on||!q;if(!on)return;if(!q){t.hidden=false}
 const vw=innerWidth,vh=innerHeight;if(q){q={l:Math.max(q.l,S.left+4),t:Math.max(q.t,S.top+4),r:Math.min(q.r,vw-4),b:Math.min(q.b,vh-4)};Object.assign(sp.style,{left:q.l-4+'px',top:q.t-4+'px',width:q.r-q.l+8+'px',height:q.b-q.t+8+'px'})}
 const ex=s.f&&!exam;t.innerHTML=`<small>${exam?'Подсказка':`Шаг ${i+1} из ${steps.length-1}`}</small><h2>${esc(s.h)}</h2>${small&&pop()?'':`<p>${esc(s.p)}</p>`}${s.f&&!small&&s.f.some(f=>f.free)?`<p>Например: ${esc(s.f.find(f=>f.free).v)}</p>`:''}<div class="r">${s.do=='read'?'<button class="btn" data-a="next">Дальше</button>':''}${ex?'<button class="lk" data-a="fill">Подставить пример</button>':''}${!exam&&s.do!='read'?'<button class="lk" data-a="do">Сделать за меня</button>':''}${!exam&&i?'<button class="lk" data-a="back">Назад</button>':''}</div><i></i>`;
 const tw=t.offsetWidth,th=t.offsetHeight,g=22,cl=(v,a,z)=>Math.max(a,Math.min(v,z)),ar=t.querySelector('i');if(!q){Object.assign(t.style,{left:vw-tw-16+'px',top:S.top+16+'px'});ar.hidden=true;return}
 const cx=(q.l+q.r)/2,cy=(q.t+q.b)/2;let L,T,A;const top=S.top+6;
 if(vw-q.r>tw+g+8){L=q.r+g;T=cl(cy-60,top,vh-th-10);A=[-9,cl(cy-T-10,10,th-30)]}
 else if(q.l>tw+g+8){L=q.l-tw-g;T=cl(cy-60,top,vh-th-10);A=[tw-11,cl(cy-T-10,10,th-30)]}
 else if(vh-q.b>th+g+8){T=q.b+g;L=cl(cx-tw/2,12,vw-tw-12);A=[cl(cx-L-10,10,tw-30),-9]}
 else if(q.t-top>th+g){T=q.t-th-g;L=cl(cx-tw/2,12,vw-tw-12);A=[cl(cx-L-10,10,tw-30),th-11]}
 else if(q.t-8>th+g){T=q.t-th-g;L=cl(cx-tw/2,12,vw-tw-12);A=[cl(cx-L-10,10,tw-30),th-11]}
 else{L=cl(q.r-tw-16,12,vw-tw-12);T=vh-th-12;A=null}
 Object.assign(t.style,{left:L+'px',top:T+'px'});ar.hidden=!A;if(A)Object.assign(ar.style,{left:A[0]+'px',top:A[1]+'px'})}
addEventListener('resize',place);

/* конец задания */
function finish(){const s=steps[i];let h=s.html;for(const[a,c]of subst)h=h.split(esc(a)).join(esc(c));bd.innerHTML=h;bd.querySelectorAll('button').forEach(dis);bd.querySelectorAll('[data-sc]').forEach(e=>{[e.scrollTop,e.scrollLeft]=e.dataset.sc.split(',').map(Number)});$('cnt').textContent='';const p=load(b),n=b.tasks.length;
 if(exam){res[k]={err,hint};if(k<n-1){dlg(`<h2>Задание выполнено</h2><p>${pts(res[k])} из 100. Ошибок: ${err}, подсказок: ${hint}.</p><p><b>Дальше: ${b.tasks[k+1][0]}</b></p><div class="r"><button class="btn" data-a="nt">Следующее задание</button></div>`);return}
  p.res=res;save(b,p);const v=prog(b).score;dlg(`<h2>${v>=PASS?'Проверка пройдена':'Пока не зачтено'}: ${v} из 100</h2><p>${v>=PASS?'Блок усвоен, можно идти дальше.':`Нужно ${PASS}. Повторите задания с подсказками и попробуйте ещё раз.`}</p><ol>${b.tasks.map((t,x)=>`<li><a href="#${b.id}-${x+1}">${t[0]}<small>${pts(res[x])} из 100</small></a></li>`).join('')}</ol><div class="r">${v>=PASS&&B[bi+1]?`<a class="btn" href="#${B[bi+1].id}">Следующий блок</a>`:''}<button class="${v>=PASS?'lk':'btn'}" data-a="again">Пройти ещё раз</button></div>${near()}`);return}
 (p.learn??=[])[k]=true;save(b,p);dlg(k<n-1?`<h2>Готово</h2><p>Задание «${b.tasks[k][0]}» пройдено.</p><div class="r"><a class="btn" href="#${b.id}-${k+2}">Дальше: ${b.tasks[k+1][0]}</a><button class="lk" data-a="rep">Повторить</button></div>${near()}`:`<h2>Последнее задание блока пройдено</h2><p>Проверьте себя без подсказок или переходите дальше.</p><div class="r"><a class="btn" href="#${b.id}-test">Пройти проверку</a><button class="lk" data-a="rep">Повторить</button></div>${near()}`)}
$('tr').addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;
 if(a=='next')next();if(a=='do'){if(cur().f)fill();if(cur().do!='search')next()}if(a=='fill')fill();if(a=='back'){i--;show()}if(a=='go'){$('dlg').hidden=true;place()}if(a=='rep')start(k);if(a=='nt')start(k+1);if(a=='again'){res=[];start(0)}if(a=='x'){$('dlg').hidden=true;steps[i].do=='end'?finish():place()}});
$('hint').onclick=()=>{if(!peek&&$('dlg').hidden&&cur().do!='end'){hint++;peek=true;place()}};
$('mode').onclick=()=>location.hash=exam?`${b.id}-${k+1}`:b.id+'-test';
$('all').onclick=()=>dlg(`<h2>${b.t}</h2><ol>${list(b,prog(b))}</ol><div class="r"><button class="btn" data-a="x">Вернуться к заданию</button></div>${near()}`);
addEventListener('keydown',e=>{if(e.key=='Escape'&&pop())return closePop();if(e.key=='Escape'&&!$('dlg').hidden)$('dlg').querySelector('[data-a=x]')?.click()});

/* свежая версия: браузер хранит страницу до десяти минут, поэтому сверяем номер и перезагружаемся сами */
async function fresh(){try{const{v}=await(await fetch('version.json?t='+Date.now(),{cache:'no-store'})).json();if(!v||v==VER||sessionStorage.getItem('mis-koord-v')==v)return;sessionStorage.setItem('mis-koord-v',v);await fetch(location.pathname,{cache:'reload'});location.reload()}catch{}}

/* адрес: #блок, #блок-номер, #блок-test */
let y=0,shown=false;
function route(){fresh();const m=/^#([a-z-]+?)(?:-(\d|test))?$/.exec(location.hash),x=m&&B.find(b=>b.id==m[1]);
 if(!x||(+m[2]>x.tasks.length)){clearTimeout(timer);$('tr').hidden=true;$('hub').hidden=false;document.title='Обучение координаторов работе в МИС';hub();if(shown)scrollTo(0,y);shown=false;return}
 if(!shown)y=scrollY;shown=true;open(x.id,m[2])}
addEventListener('hashchange',route);
$('tr').addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash&&a.hash==location.hash)route()});
route();
}
