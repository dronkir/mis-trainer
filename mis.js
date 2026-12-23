// Общая основа новых блоков: подсказки, проверка с баллами и экраны этапов приёма.
// Сам блок (файл <id>.html) передаёт сюда только задания: Blok({id, memo, tasks}).
window.Blok=({id:ID,hello,memo,tasks:M})=>{
const {near,next:nextBlok,home,B,at}=KURS,ME=B[at(ID)],N=M.length;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const today=new Date(),dt=n=>{const d=new Date(today);d.setDate(d.getDate()+n);return new Intl.DateTimeFormat('ru',{day:'2-digit',month:'2-digit',year:'numeric'}).format(d)},D=dt(0),iso=n=>dt(n).split('.').reverse().join('-');
const longD=today.toLocaleDateString('ru',{day:'numeric',month:'long',year:'numeric'}).replace(/\s?г\.$/,'')+' г.';
const rub=n=>n.toLocaleString('ru',{minimumFractionDigits:2,maximumFractionDigits:2}),sum=n=>rub(n)+' ₽';
const PT={'К02.1':'Кариес дентина','К08.1':'Потеря зубов вследствие несчастного случая, удаления или локализованного пародонтита','К04.03':'Пульпит хронический','К04.5':'Хронический апикальный периодонтит','К00.09':'Адентия неуточненная','Z96.5':'Наличие имплантатов зубов и челюсти','Z01.2':'Стоматологическое обследование','К03.9':'Болезнь твёрдых тканей зубов неуточнённая','К01.0':'Ретенированные зубы'};
const SY={'К02.1':['С','#d14900'],'К04.03':['Р','#e41d61'],'К04.5':['Pt','#9c27b0'],'К08.1':['0','#747883']};
const ST=[['П','Пломба','#1b7ac6'],['К','Коронка','#9c27b0'],['В','Винир','#e41d61'],['И','Имплант','#ac6600'],['R','Корень','#795548'],['Рз','Разрушен','#d93c30'],['Нп','Не прорезался','#5e7b88'],['Вр','Временный','#008293'],['I','Подвижность I ст.','#ac6600'],['II','Подвижность II ст.','#b95e00'],['III','Подвижность III ст.','#d14900'],['А','Пародонтоз','#795548']];
// услуги, коды и цены вымышлены
const ADD={'Анестезия':[['AN-01','Анестезия аппликационная',350],['AN-02','Анестезия инфильтрационная',900]],'Диагностика':[['DG-01','Прицельный снимок',600],['DG-02','Консультация терапевта',1200]],'Терапия':[['TR-10','Наложение коффердама',700],['TR-31','Временная пломба',1200],['TR-50','Полировка пломбы',1800]],'Гигиена':[['HG-01','Профессиональная гигиена',5500],['HG-02','Обучение гигиене полости рта',800]]};
const AUTO={'К02.1':[['AN-02','Анестезия инфильтрационная',900],['TR-21','Лечение кариеса, пломба стандартная',5200]],'К04.03':[['AN-02','Анестезия инфильтрационная',900],['TR-30','Лечение корневых каналов',11500],['TR-31','Временная пломба',1200]],'К01.0':[['SG-01','Удаление зуба',6400]]};
const DOC={before:['Документация перед оказанием услуг по плану лечения','Фото протокола ДО лечения'],after:['Документация после оказания услуг по плану','Фото протокола ПОСЛЕ лечения']},OTH='Прочие мед. документы';
const SEC=['Жалобы','Анамнез','Объективный осмотр','Осмотр преддверия и полости рта','Прикус','Диагнозы','Данные обследования','Лечение','Рекомендации'],REQ=['Жалобы','Объективный осмотр','Диагнозы','Лечение'];
const NAV=[['diagnoses','Диагнозы'],['plans','Планы лечения'],['orders','Заказ-наряды'],['services','Услуги'],['before','','Документы до оказания услуг'],['completed','Выполнено'],['after','','Документы после оказания услуг'],['journal','Журнал приема'],['result','Результат']],ORD=NAV.map(n=>n[0]);
const KEY=ME.key;
let P={mode:'learn',m:0,res:[],learn:[],name:'',err:0,hint:0};
try{P={...P,...JSON.parse(localStorage.getItem(KEY)||'{}')};if(!M[P.m])P.m=0}catch{}
{const h=+location.hash.slice(1);if(M[h-1])P={...P,mode:'learn',m:h-1,err:0,hint:0}}
let S,lastT='';
const T=()=>M[P.m];
const fresh=()=>{const m=T(),s={stage:'diagnoses',z:[],dg:[],sv:[],orders:[],pick:[],add:[],files:{before:[],after:[]},cat:{before:DOC.before[1],after:DOC.after[1]},skip:[],done:[],tab:'common',fl:0,j:{},signed:false,noplan:false,notreat:false,first:1,
 sd:null,ask:null,menu:null,edit:null,ord:null,finOrd:0,seen:[],msg:'',show:false,win:false,fin:false,dlg:'intro',toast:'',er:'',...structuredClone(m.init())};
 s.sv=s.sv.map((v,i)=>({id:i+1,z:0,e:1,sp:'Терапия',q:1,d:0,lab:0,on:false,ex:false,was:false,...v}));s.p=`${m.who} (${iso(m.age||0)})`;
 s.done=s.done.length?s.done:ORD.slice(0,ORD.indexOf(s.stage)).filter(k=>!s.skip.includes(k));return s};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch{}};
const steps=()=>T().st.filter(x=>P.mode=='learn'?!x.x:!x.i&&!x.g);
const cur=()=>steps().findIndex((x,i)=>x.i?!S.seen.includes(i):!(S.fin||x.ok(S)));
const go=()=>{S=fresh();lastT='';save();draw()};
const bad=t=>{S.er='';if(P.mode=='learn'){shake();return}S.msg=t;P.err++;save()};
const score=r=>Math.max(0,100-15*r.err-10*r.hint),pct=()=>Math.round(P.res.reduce((s,r)=>s+(r?score(r):0),0)/N);
const many=n=>n%10==1&&n%100!=11?'задание':n%10>1&&n%10<5&&(n%100<10||n%100>20)?'задания':'заданий';
// ---------- полоса сверху, окна и подсказка
function bar(){const L=P.mode=='learn',m=T();
 return `<header class="bar">${L?`<p>${ME.t} <span>· ${P.m+1} из ${N}: ${ME.tasks[P.m]}</span></p>`:`<p>Проверка, ${P.m+1} из ${N}. <span>${m.intro} ${m.ask}</span></p>`}${L?'':S.win?'<button class="btn" data-a="next">Дальше</button>':'<button class="btn" data-a="hint">Подсказка</button>'}<button class="btn alt" data-a="menu">Все задания</button>${home()}${S.msg?`<p class="er" role="alert">${S.msg}</p>`:''}${S.win&&!L?'<p class="er ok">Верно.</p>':''}</header>`}
function dialog(){const L=P.mode=='learn',m=T(),d=S.dlg,box=h=>`<div class="box" role="dialog" aria-modal="true">${h}</div>`;if(!d)return'';
 if(d=='intro')return box(`${P.m==0&&L?`<h1>${hello}</h1><p>Перед вами копия экрана МИС. Нажимайте то, что подсвечено: подсказка рядом объяснит, что это и зачем.</p>`:`<h2>${L?ME.tasks[P.m]:'Проверка: '+ME.tasks[P.m].toLowerCase()}</h2>`}<p>${m.intro}</p>${L?'':`<p>${m.ask}</p><p>Теперь без подсветки. Подсказка снимает 10 баллов, ошибка 15.</p>`}<button class="btn" data-a="begin">Начать</button>`);
 if(d=='menu')return box(`<h2>${ME.t}: все задания</h2><ol>${ME.tasks.map((x,k)=>`<li><button data-a="m:${k}">${x}<span>${P.learn[k]?'пройдено':k==P.m&&L?'сейчас':''}</span></button></li>`).join('')}<li><button data-a="exam">Проверить себя без подсказок<span>${N} ${many(N)}</span></button></li></ol>
 <details><summary>Памятка врачу</summary>${memo.map(x=>`<p>${x}</p>`).join('')}</details><details><summary>О тренажёре</summary><p>Пациенты, услуги, коды и цены вымышлены, это не медицинские рекомендации. Экран воссоздан по страницам и коду МИС и упрощён. С рабочей системой тренажёр не связан.</p></details>${near(ID)}<button class="btn" data-a="shut">Вернуться</button>`);
 if(L)return box(`<h2>Блок «${ME.t}» пройден</h2><p>Можно идти дальше или попробовать те же задания без подсветки, с оценкой в конце.</p><div class="btns">${nextBlok(ID)}<button class="btn alt" data-a="exam">Проверить себя</button><button class="btn alt" data-a="m:0">Пройти ещё раз</button></div><p class="nxt"><a class="lnk" href="index.html" data-go="">Все блоки</a></p>`);
 return box(`<div class="big">${pct()}</div><p>баллов из 100. ${pct()>=80?'Проверка пройдена.':'Для зачёта нужно 80. Повторите задания, где были ошибки.'}</p><ol>${ME.tasks.map((x,k)=>{const q=P.res[k]||{err:0,hint:0};return `<li><div>${x}<span>${score(q)}${q.err||q.hint?` (ошибок ${q.err}, подсказок ${q.hint})`:''}</span></div></li>`}).join('')}</ol><label for="nm">Фамилия и имя</label><input id="nm" autocomplete="name" value="${esc(P.name)}"><div class="btns"><button class="btn" data-a="copy">Скопировать результат</button><button class="btn alt" data-a="exam">Ещё раз</button><button class="btn alt" data-a="menu">Все задания</button></div><p id="cp" role="status"></p>${near(ID)}`)}
document.body.innerHTML='<div id="app"></div><div id="spot" hidden></div><div id="tip" role="dialog" aria-live="polite" hidden></div><div id="dlg" hidden></div>';
const $=i=>document.getElementById(i),spot=$('spot'),tip=$('tip'),dlg=$('dlg');
const target=()=>{if(!S||S.dlg||P.mode=='exam'&&(S.win||!S.show))return null;const x=steps()[cur()];return x?{x,e:document.querySelector(`#app [data-t="${x.t}"]`)}:null};
const shake=()=>{tip.classList.remove('no');void tip.offsetWidth;tip.classList.add('no')};
const lock=()=>{const g=target(),L=P.mode=='learn';document.querySelectorAll('#app textarea').forEach(e=>e.readOnly=L&&!(g&&!g.x.i&&g.e&&g.e.contains(e)))};
function tour(){const g=target(),L=P.mode=='learn';lock();if(!g||!g.e){spot.hidden=tip.hidden=true;return}
 const {x,e}=g,i=cur(),n=steps().length,key=P.mode+P.m+':'+i;
 spot.hidden=tip.hidden=false;spot.className=L?'':'soft';
 if(key!=lastT){tip.classList.remove('no');
  tip.innerHTML=`<i></i><small>${L?`Шаг ${i+1} из ${n}`:'Подсказка'}</small><h2>${x.h}</h2><p>${x.w}</p>${L?`<div class="r">${x.i?`<button class="btn" data-a="seen">${i==n-1?(P.m<N-1?'Следующее задание':'Закончить'):'Дальше'}</button>`:(x.ready?'<button class="btn" data-a="ready">Готово</button>':'')+'<button class="lk" data-a="auto">Показать, как это сделать</button>'}</div>`:''}`;
  e.scrollIntoView({block:'center',inline:e.offsetWidth>innerWidth*.9?'start':'center'});lastT=key;
  if(L&&x.i)tip.querySelector('.btn').focus({preventScroll:true});const ta=L&&!x.i&&e.querySelector('textarea');if(ta)ta.focus({preventScroll:true})}
 place(e)}
function place(e){const r=e.getBoundingClientRect(),p=5,W=innerWidth,H=innerHeight,tw=tip.offsetWidth,th=tip.offsetHeight,gap=24,a=tip.querySelector('i');
 const sl=Math.max(7,r.left-p),sr=Math.min(W-7,r.right+p);Object.assign(spot.style,{left:sl+'px',top:r.top-p+'px',width:sr-sl+'px',height:r.height+2*p+'px'});
 const cl=(v,lo,hi)=>Math.max(lo,Math.min(v,hi)),cx=(sl+sr)/2,cy=r.top+r.height/2;let x,y,s;
 if(r.right+gap+tw<W-8)s='r';else if(r.left-gap-tw>8)s='l';else if(r.bottom+gap+th<H-8)s='b';else if(r.top-gap-th>8)s='t';else s=cy>H/2?'t':'b';
 if(s=='r'||s=='l'){x=s=='r'?r.right+gap:r.left-gap-tw;y=cl(cy-th/2,10,H-th-10)}else{x=cl(cx-tw/2,12,W-tw-12);y=cl(s=='b'?r.bottom+gap:r.top-gap-th,8,H-th-8)}
 tip.style.left=x+'px';tip.style.top=y+'px';a.style.cssText=s=='r'||s=='l'?`top:${cl(cy-y-10,14,th-34)}px;${s=='r'?'left':'right'}:-9px`:`left:${cl(cx-x-10,14,tw-34)}px;${s=='b'?'top':'bottom'}:-9px`}
const again=()=>{const g=target();g&&g.e&&place(g.e)};addEventListener('resize',again);addEventListener('scroll',again,true);
// ---------- экраны МИС
const IC={health:'M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zm-2-12V5h4v5h5v4h-5v5h-4v-5H5v-4h5z',doc:'M6 2c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-5.707-5.707A1 1 0 0 0 13.586 2H6zm8 7a1 1 0 0 1-1-1V3.5L18.5 9H14zm-7 4h10v2H7v-2zm6 3H7v2h6v-2z',left:'m6.407 8 4.297-4.297L9.29 2.289 3.579 8l5.71 5.711 1.415-1.414L6.407 8Z',right:'M9.594 8 5.297 3.703l1.414-1.414L12.423 8 6.71 13.711l-1.414-1.414L9.594 8Z',down:'M8 9.593 3.703 5.296 2.289 6.71 8 12.421l5.711-5.711-1.414-1.414L8 9.593Z',play:'M15 8 3 15V1l12 7Z',add:'M9 2H7v5H2v2h5v5h2V9h5V7H9V2z',check:'M6.799 10.417 3.124 7.08 1.779 8.56l5.215 4.737 7.739-9.223-1.532-1.286-6.402 7.63z',close:'m12 13.414 7.778 7.778 1.414-1.414L13.414 12l7.778-7.778-1.414-1.414L12 10.586 4.222 2.808 2.808 4.222 10.586 12l-7.778 7.778 1.414 1.414L12 13.414z',trash:'M6 1h4v1h4v2H2V2h4V1zM3 5h10l-.8 10H3.8L3 5zm3 2v6h1V7H6zm3 0v6h1V7H9z',ban:'M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zM2.500 8a5.500 5.500 0 0 1 8.900-4.300L3.700 11.400A5.500 5.500 0 0 1 2.500 8zm5.500 5.500a5.500 5.500 0 0 1-3.300-1.100l7.700-7.700A5.500 5.500 0 0 1 8 13.500z',print:'M4 1h8v3H4zM1 5h14v7h-3v3H4v-3H1zm5 5v3h4v-3z',load:'M7 1h2v7l3-3 1.400 1.400L8 11.800 2.600 6.400 4 5l3 3V1zM2 13h12v2H2z',tri:'M3.5 5 8 10l4.5-5h-9z',edit:'m11.5 1.5 3 3L5 14H2v-3l9.5-9.5z',rev:'M8 2a6 6 0 1 1-5.700 7.900l1.900-.6A4 4 0 1 0 5 5.300L7 7H2V2l1.600 1.800A6 6 0 0 1 8 2z'};
const ico=(n,w=16)=>`<svg class="i" width="${w}" height="${w}" viewBox="0 0 ${['health','doc','close'].includes(n)?'24 24':'16 16'}" fill-rule="evenodd" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const bt=(a,l,{t,c='',off,ti}={})=>`<button class="bt ${c} ${off?'gray':''}" ${t?`data-t="${t}"`:''} data-a="${off?'off:'+a:a}" ${off?'aria-disabled="true"':''} ${ti?`title="${esc(ti)}"`:''}>${l}</button>`;
const zubs=()=>[...new Set(S.dg.map(d=>d.z))];
function dgCards(jr){return zubs().map(z=>`<li><b>Зуб ${z}</b>${S.dg.map((d,i)=>{if(d.z!=z)return'';const on=jr?d.j:d.on;return `<p><button class="sw" role="switch" aria-checked="${!!on}" aria-label="${d.p} ${PT[d.p]}" data-t="${jr?'jd':'sw'}-${z}-${d.p}" data-a="${jr?'jdg':'don'}:${i}" ${jr&&d.tr?'title="Лечилась в приёме"':''}></button><span>${d.p}&ensp;${PT[d.p]}</span>${jr?'':`<button class="x" data-t="del-${z}-${d.p}" data-a="ddel:${i}" aria-label="Удалить">${ico('close',14)}</button>`}</p>`}).join('')}</li>`).join('')}
function diagnoses(){const R=a=>`<div>${a.map(n=>{const y=S.dg.filter(d=>d.z==n);return `<button data-t="z${n}" data-a="z:${n}" aria-label="Зуб ${n}" aria-pressed="${S.z.includes(n)}" class="${S.z.includes(n)?'on':y.length?'p':''}">${n}<small>${y.length?y.map(d=>`<s style="color:${(SY[d.p]||['','#747883'])[1]}">${(SY[d.p]||['•'])[0]}</s>`).join(','):'-'}</small></button>`}).join('')}</div>`,off=S.z.length?'':'disabled',n=S.dg.length;
 return `<div class="scr"><section class="big"><div class="tw"><div class="teeth" id="te">${R([18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28])}${R([48,47,46,45,44,43,42,41,31,32,33,34,35,36,37,38])}</div><div class="sws"><button class="sw" role="switch" aria-checked="false" data-a="out">Детская челюсть</button><button class="sw" role="switch" aria-checked="false" data-a="out">Сегменты</button></div></div><p class="leg">${[['—','Интактный','#2e7d32'],...ST.slice(0,4),['0','Отсутствует','#747883'],...ST.slice(4,8),['С','Кариес','#d14900'],['Р','Пульпит','#e41d61'],['Pt','Периодонтит','#9c27b0'],...ST.slice(8)].map(x=>`<span><b style="color:${x[2]}">${x[0]}</b> - ${x[1]}</span>`).join('')}</p><div class="sts">${ST.map(x=>`<button data-a="out" style="--c:${x[2]}" ${off}>${x[1]}</button>`).join('')}</div><h3>Патологии</h3><div class="pat">${Object.entries(PT).map(([c,t])=>`<button data-t="p-${c}" data-a="p:${c}" class="${S.z.length&&S.z.every(z=>S.dg.some(d=>d.z==z&&d.p==c))?'on':''}" ${off}>${c} ${t}</button>`).join('')}<button class="el" data-a="out" aria-label="Все патологии" ${off}>•••</button></div></section>
 <div class="hl"><section data-t="dgs"><div class="ct">Диагнозы${n?'<button class="lk2" data-a="dclr">Сбросить все</button>':''}</div><ul class="dl">${dgCards()||'<li class="empty" style="margin:0">Диагнозов пока нет</li>'}</ul></section><section class="ft">${bt('dnext',n?'Далее':'Продолжить без лечения',{t:'next'})}</section></div></div>`}
const HD=['Услуга','Артикул','Локализация','Этап','Специализация','Лаб','Дата','Стоимость, ₽','Кол-во','Скидка, %','Скидка, ₽','С учетом скидки, ₽','Итого, ₽','Статус'],WD=[250,110,110,70,130,60,110,120,80,100,100,150,110,218];
const net=v=>v.p-Math.round(v.p*v.d)/100,tot=l=>l.reduce((s,v)=>s+net(v)*v.q,0);
const stat=(ok,paid)=>`<span class="stt"><em style="color:${ok?'#1b8f57':'#c96a00'}">${ok?'Оказано':'Не оказано'}</em> / <em style="color:${paid?'#1b8f57':'#a64fc4'}">${paid?'Оплачено':'Не оплачено'}</em></span>`;
// chk: первая колонка с галочками; k: состояние галочки
function tbl(l,{chk,k,act,all,del,cls=''}={}){return `<div class="tb ${cls}" id="tb"><table><colgroup>${[...(chk?[56]:[]),...WD].map(w=>`<col style="width:${w}px">`).join('')}</colgroup><thead><tr>${chk?`<th>${all?`<button class="cb ${all.on?'on':''}" data-t="all" data-a="${all.a}" role="checkbox" aria-checked="${all.on}" aria-label="Выбрать все">${all.on?ico('check',12):''}</button>`:''}</th>`:''}${HD.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${l.map((v,i)=>{const on=k&&k(v),lk=v.was;return `<tr data-t="r${v.id}" style="${lk||(chk&&on)?'--rw:#eaf7f1':''}">${chk?`<td><button class="cb ${on||lk?'on':''}" data-t="c${v.id}" data-a="${act}:${v.id}" role="checkbox" aria-checked="${!!(on||lk)}" aria-label="Выбрать: ${v.n}" ${lk?'disabled':''}>${on||lk?ico('check',12):''}</button></td>`:''}${[v.n,v.c,v.z?'Зуб '+v.z:'-',v.e||'-',v.sp||'-',v.lab?'Да':'-',D,rub(v.p),v.q,v.d,rub(Math.round(v.p*v.d)/100),v.d?rub(net(v)):'-',rub(net(v)*v.q)].map((x,j)=>`<td ${j?'':`title="${v.n}"`}>${x}</td>`).join('')}<td>${stat(v.ex||lk,lk)}${del?`<span class="act show"><button data-t="ad${i}" data-a="adel:${i}" aria-label="Удалить" title="Удалить">${ico('trash')}</button></span>`:''}</td></tr>`}).join('')}</tbody></table></div>`}
const stagesRow=l=>`<div><span>Этапы</span>${[0,...new Set(l.map(v=>v.e))].map(e=>`<button class="fs ${S.fl==e?'on':''}" data-t="fl${e}" data-a="fl:${e}" aria-pressed="${S.fl==e}">${e||'Все'}</button>`).join('')}</div>`,flt=l=>l.filter(v=>!S.fl||v.e==S.fl);
function plans(){const l=S.dg.filter(d=>d.on).flatMap(d=>(AUTO[d.p]||[]).map(([c,n,p])=>({id:d.z+c,c,n,p,z:d.z,e:1,sp:'Терапия',q:1,d:0})));S.auto=l;
 return `<div class="wh" data-t="plan"><div class="hh"><h2>${S.p} <i class="bd2 dr">Черновик</i></h2></div>${tbl(l,{cls:'n1'})}<div class="pf"><div></div><div><strong>Итого: ${sum(tot(l))}</strong>${bt('out','Принять план и продолжить')}</div></div></div>`}
const lab=()=>S.sv.filter(v=>v.lab),inOrd=v=>S.orders.find(o=>o.it.includes(v.id));
function orders(){const dr=S.orders.filter(o=>o.st=='draft').length,k=S.pick.length;
 return `<section class="card" data-t="pool"><header><h2>Лабораторные работы</h2><p>Плана лечения «${S.p}»</p></header><div class="scx"><div class="lg lp hd1"><span></span><span>Зуб/челюсть</span><span>Услуга</span><span>Статус</span></div><div class="lg gr1">${'Другое'}</div>${lab().map(v=>{const o=inOrd(v);return `<div class="lg lp ${o?'mut':''}" data-t="l${v.id}"><span>${o?'':`<button class="cb ${S.pick.includes(v.id)?'on':''}" data-t="c${v.id}" data-a="pick:${v.id}" role="checkbox" aria-checked="${S.pick.includes(v.id)}" aria-label="Выбрать: ${v.n}">${S.pick.includes(v.id)?ico('check',12):''}</button>`}</span><span>Зуб ${v.z}</span><span>${v.n}</span><span><em class="tag ${o?'o':'r'}" ${o?`title="Наряд №${o.id} · ${o.st=='draft'?'Черновик':'Отправлен'}"`:''}>${o?'Заказан':'Не заказан'}</em></span></div>`}).join('')}</div><footer>${bt('mk',`Сформировать заказ-наряд${k?` (${k})`:''}`,{t:'mk',c:'s',off:!k})}</footer></section>
 <section class="card"><header><h2>Заказ-наряды</h2><p>Плана лечения «${S.p}»</p></header><div class="scx"><div class="lg lo hd1"><span>Тип</span><span>Создано</span><span>Плановая дата</span><span>Готово</span><span>Приём</span><span>Статус</span><span></span></div>${S.orders.map(o=>`<div class="lg lo row" data-t="o${o.id}" data-a="oopen:${o.id}" role="button" tabindex="0"><span>Другое</span><span>${D}</span><span>-</span><span>-</span><span>Этот приём</span><span><em class="tag ${o.st=='draft'?'s':'o'}">${o.st=='draft'?'Черновик':'Отправлен'}</em></span><button class="ibt" data-t="od${o.id}" data-a="${o.st=='draft'?'odel:'+o.id:'out'}" aria-label="${o.st=='draft'?'Удалить черновик':'Отменить заказ-наряд'}" title="${o.st=='draft'?'Удалить черновик':'Отменить заказ-наряд'}">${ico(o.st=='draft'?'trash':'ban',14)}</button></div>`).join('')||'<p class="nod">Заказ-нарядов пока нет. Сформируйте заказ-наряд, чтобы продолжить работу</p>'}</div><footer>${dr?`<p data-t="warn">${dr==1?'Есть неотправленный черновик заказ-наряда. Приём не завершится, пока он не отправлен или не удалён':`Неотправленных черновиков заказ-нарядов: ${dr}. Откройте и отправьте каждый — приём не завершится, пока есть черновик`}</p>`:''}${bt('onext','Далее',{t:'next',off:dr})}</footer></section>`}
function services(){const v=flt(S.sv),f=v.filter(x=>!x.was),on=!!f.length&&f.every(x=>x.on),any=S.sv.some(x=>x.on);
 return `<div class="wh"><div class="svh"><h2>Планирование услуг на прием по плану лечения «${S.p}»</h2><p>Услуги вне плана добавляются на этапе «Выполнено» → «Дополнительные услуги»</p></div>${tbl(v,{chk:1,k:x=>x.on,act:'son',all:{on,a:'sall'}})}<div class="pf">${stagesRow(S.sv)}<div><strong data-t="tot">Итого: ${sum(tot(v.filter(x=>x.on)))}</strong>${bt('snext',any?'Приступить к оказанию услуг':'Продолжить без лечения',{t:'next'})}</div></div></div>`}
const need=k=>!S.files[k].some(f=>f.c==DOC[k][1]);
function docs(k){const cats=[DOC[k][1],OTH],miss=need(k),L=(T().ids||['Согласие на медицинское вмешательство','Согласие на обработку персональных данных']);
 return `<div class="wh"><div class="hh"><h2>${DOC[k][0]} «${S.p}»</h2>${k=='before'?`<div class="ids">${bt('ids',`${ico('doc',20)}Согласия (${L.length})${ico('down',14)}`,{t:'ids',c:'p2',ti:'Скачать ИДС'})}${S.menu=='ids'?`<div class="dd">${L.map((n,i)=>`<div><span>${n}</span><button data-t="id${i}" data-a="idl:${i}" aria-label="Скачать ${n}">${ico('load')}</button></div>`).join('')}</div>`:''}</div>`:''}</div>
 <div class="dc"><div><h3>Необходимо загрузить</h3><span class="lb">Категория файла</span><div class="sl"><button data-t="cat" data-a="cat" aria-expanded="${S.menu=='cat'}">${S.cat[k]}</button>${ico('tri')}${S.menu=='cat'?`<div class="dd">${cats.map((c,i)=>`<button data-t="ct${i}" data-a="cts:${i}">${c}</button>`).join('')}</div>`:''}</div><div class="dz" data-t="dz"><p>Перетащите или <button data-a="up">загрузите</button> файлы по приему</p></div></div>
 <div data-t="ups"><h3>Загруженные файлы</h3>${cats.map((c,i)=>`<div class="up" data-t="up${i}"><p>${c} ${i?'':'<s>*</s>'}</p>${S.files[k].map((f,j)=>f.c!=c?'':`<div class="att"><i>${f.n.split('.').pop().toUpperCase()}</i><span>${f.n}<small>${f.s} МБ ${D}</small></span><button class="ibt" data-t="fd${j}" data-a="fdel:${j}" aria-label="Удалить файл" title="Удалить файл">${ico('trash')}</button></div>`).join('')||'-'}</div>`).join('')}</div></div>
 <div class="pf"><div></div><div>${bt('later','Загрузить позже',{t:'later',c:'p2'})}${bt('docnext','Далее',{t:'next',off:miss,ti:miss?`Не приложены обязательные документы: ${DOC[k][1]}`:''})}</div></div></div>`}
function completed(){const l=S.sv.filter(v=>v.on),w=flt(l),no=S.notreat,off=no?!S.add.length&&!S.dg.length&&!S.noserv:!l.some(v=>v.ex),A=S.tab=='add'||no;
 return `<div class="wh"><div class="tbs">${no?'':`<button class="${A?'':'on'}" data-t="tcommon" data-a="tab:common">Выполненные услуги</button>`}<button class="${A?'on':''}" data-t="tadd" data-a="tab:add">Дополнительные услуги</button></div>
 ${A?`<div style="padding:16px 20px">${bt('aopen',`${ico('add',12)}Добавить услугу`,{t:'aopen',c:'s i1'})}</div>${S.add.length?tbl(S.add.map((v,i)=>({...v,id:'a'+i,ex:1})),{del:1}):'<p class="nod">Дополнительных услуг пока нет</p>'}`:tbl(w,{chk:1,k:v=>v.ex,act:'cex',all:{on:!!w.length&&w.every(v=>v.ex),a:'call'}})}
 <div class="pf">${l.length?stagesRow(l):'<div></div>'}<div><strong data-t="tot">Итого: ${sum(tot(l.filter(v=>v.ex))+tot(S.add))}</strong>${bt('cnext','Далее',{t:'next',off,ti:off?(no?'Добавьте хотя бы одну услугу':'Отметьте оказанные услуги'):''})}</div></div></div>`}
const jtext=n=>n=='Диагнозы'?S.dg.filter(d=>d.j).map(d=>`${d.z} - ${d.p} ${PT[d.p]}`).join('\n'):S.j[n]||'';
function journal(){return `<div class="jr"><section><div class="jh"><nav><button class="on" data-a="out">Медкарта 043/у</button><button data-a="out">Ортодонтическая карта 043-1/у</button></nav><button class="sq" data-t="print" data-a="out" aria-label="Печать документа">${ico('print')}</button></div><button class="rg1" data-t="regen" data-a="out">${ico('rev',12)}Перегенерировать</button>
 ${SEC.map((n,i)=>{const t=jtext(n),d=n=='Диагнозы';return `<div class="sec" data-t="s${i}"><h3>${n}${REQ.includes(n)?'<s title="Обязательно для завершения журнала">*</s>':''}:${(S.edited||[]).includes(n)?`<em>${ico('edit',10).replace('class="i"','style="display:inline"')} Изменено</em>`:''}</h3>${S.edit&&S.edit.n==n?`<textarea id="ta" aria-label="${n}" rows="5">${esc(S.edit.v)}</textarea><div class="r1">${bt('jsave','Сохранить',{c:'s'})}${bt('jcancel','Отмена',{c:'p2 s'})}</div>`:d?`<p title="Заполняется по шаблону, изменять нельзя">${esc(t)||'Секция не заполнена'}</p>`:`<button class="${t?'':'e0'}" data-a="jedit:${i}">${esc(t)||'Секция не заполнена'}</button>`}</div>`}).join('')}
 <div class="pf" style="margin-top:auto"><div></div><div>${bt('jlater','Отложить',{t:'later',c:'p2'})}${bt('jsign','Подписать с ЭЦП',{t:'next',off:S.signed})}</div></div></section><section data-t="jdg"><ul class="dl">${dgCards(1)}</ul></section></div>`}
const miss=()=>['before','after','journal'].filter(k=>S.skip.includes(k)),BN={before:'Документы до оказания услуг',after:'Документы после оказания услуг',journal:'Журнал приёма'};
function result(){const l=[...S.sv.filter(v=>v.on&&v.ex),...S.add.map((v,i)=>({...v,id:'a'+i,ex:1}))],m=miss(),nl=lab().filter(v=>!inOrd(v)).length;
 return `<div class="wh"><div class="hh"><h2>Завершение приема${S.notreat?'':` по плану лечения «${S.p}»`}</h2>${bt('out','Записать на прием',{t:'book',c:'p2'})}</div>${m.length?`<div class="bdg1" data-t="bdg">${m.map(k=>`<span>${ico('close',18)}${BN[k]}</span>`).join('')}</div>`:''}${nl?`<p class="ntc" data-t="ntc">Не заказано лабораторных работ: ${nl}. Если они заказаны в 1С, ничего делать не нужно.</p>`:''}${tbl(l)}<div class="pf"><div></div><div><strong data-t="tot">Итого: ${sum(tot(l))}</strong>${m.length?bt('postpone','Отложить прием',{t:'end'}):bt('finish','Завершить прием',{t:'end'})}</div></div></div>`}
function homeS(){const f=S.closed,c=f?'#1b8f57':'#c96a00';return `<div class="hm"><div class="fl1"><span style="--c:#0011e4">По плану: 3</span><span style="--c:#c96a00">Отложен: ${f?0:1}</span><span style="--c:#1b8f57">Завершено: ${f?3:2}</span></div><article data-t="home" style="--c:${c}"><div><b>${T().fio}</b><small>${T().tm} · Терапевт</small></div><em class="tag ${f?'g':'o'}">${f?'Завершен':'Отложен'}</em></article></div>`}
const VIEW={diagnoses,plans,orders,services,before:()=>docs('before'),completed,after:()=>docs('after'),journal,result};
// этап открыт, если до него уже дошли
const open=k=>k==S.stage||S.done.includes(k)||S.skip.includes(k)||k=='result'&&(S.reached||S.stage=='result');
function treat(){const m=T(),ci=ORD.indexOf(S.stage);return `<div class="tr"><div class="h"><button class="sq cl" data-a="out" aria-label="К записи на приём">${ico('left')}</button>Прием № ${m.tid}, <span>${m.fio}</span></div><p>${longD} ${m.tm}</p><nav class="nv" id="nv">${NAV.map(([k,n,l],i)=>`<button data-t="n${k}" data-a="nav:${k}" class="${k==S.stage?'cur':S.skip.includes(k)?'skip':S.done.includes(k)?'dn1':open(k)?'av':'off'}" aria-label="${l||n}" title="${l||''}" aria-disabled="${!open(k)}">${n||ico('doc',22)}</button>`).join('')}</nav></div>${VIEW[S.stage]()}`}
function side(){const d=S.sd,l=d.c?ADD[d.c]:null;return `<aside class="sb" id="sb" role="dialog" aria-label="Добавление дополнительной услуги"><header><h2>Добавление дополнительной услуги</h2></header><ul id="sr" style="padding-top:12px">${l?`<li><button data-a="acat:">${ico('left',12)}<span>${d.c}</span></button></li>`+l.map(([c,n,p])=>{const ok=S.add.some(v=>v.c==c);return `<li><button class="${ok?'ok':''}" data-t="s-${c}" data-a="asvc:${c}"><span>${c} ${n}</span>${sum(p)}${ok?ico('check'):''}</button></li>`}).join(''):Object.keys(ADD).map(c=>`<li><button data-t="c-${c}" data-a="acat:${c}"><span>${c}</span>${ico('right',12)}</button></li>`).join('')}</ul><footer>${bt('aclose','Закрыть',{t:'aclose',c:'p2'})}</footer></aside>`}
function windows(){const a=S.ask,o=S.orders.find(o=>o.id==S.ord),W=(h,c='')=>`<div class="ov"><div class="am ${c}" role="dialog" aria-modal="true">${h}</div></div>`;
 if(a=='sign')return W(`<h2>Подписание документа</h2><p>Вы уверены, что хотите подписать документ с помощью ЭЦП?</p><div>${bt('noask','Отменить',{c:'p2'})}${bt('dosign','Подписать',{t:'yes'})}</div>`);
 if(a=='odel')return W(`<p>Удалить черновик заказ-наряда «Другое»? Его позиции вернутся в лабораторные работы плана.</p><div>${bt('noask','Отмена',{c:'p2'})}${bt('dodel','Удалить черновик',{t:'yes'})}</div>`);
 if(a=='file')return W(`<h2>Файлы на компьютере</h2><p>Так в тренажёре выглядит выбор файла. Настоящие файлы сюда не загружаются.</p><ul class="fl2">${T().pc.map((f,i)=>`<li><button data-t="f${i}" data-a="file:${i}">${ico('doc',20)}<span>${f.n}</span><small>${f.w}</small></button></li>`).join('')}</ul><div>${bt('noask','Отмена',{c:'p2'})}</div>`,'w');
 if(o)return W(`<button class="ibt x1" data-a="oclose" aria-label="Закрыть">${ico('close',18)}</button><h2>${o.st=='draft'?'Создание заказ-наряда':'Заказ-наряд'}</h2><h2 style="font-size:14px">Услуги наряда</h2><table><thead><tr><th>Зуб / челюсть</th><th>Услуга</th></tr></thead><tbody>${o.it.map(i=>S.sv.find(v=>v.id==i)).map(v=>`<tr><td>Зуб ${v.z}</td><td>${v.n}</td></tr>`).join('')}</tbody></table><div style="display:block;margin:0" data-t="note"><label for="ta">Комментарий</label><textarea id="ta" rows="4" placeholder="Введите текст" ${o.st=='draft'?'':'readonly'}>${esc(o.note)}</textarea></div>${o.st=='draft'?`<div>${bt('odel:'+o.id,'Удалить черновик',{c:'p2'})}${bt('osend','Отправить',{t:'send'})}</div>`:''}`,'w');return''}
function mis(){return `<div class="stage" id="stage"><div class="mis"><div class="side"><i>${ico('health',24)}</i></div><div class="main"><div class="hd"><strong>Лечение</strong><nav><button class="${S.stage=='home'?'on':''}" data-a="out">Приемы</button><button data-a="out">Пациенты</button><button data-a="out">Журнал записей</button></nav><button class="wk" data-a="out" style="background:rgba(0,66,105,.07);color:rgba(0,32,51,.3)">${ico('play')}Работаю${ico('down')}</button><div class="who"><u>ОЕ</u><div>Орлова Елена<small>Врач-терапевт</small></div>${ico('tri')}</div></div>
 <div class="con" id="con">${S.stage=='home'?homeS():treat()}</div></div></div>${S.sd?side():''}${windows()}${S.er?`<div class="er2" role="alert" data-t="err">${S.er}</div>`:''}${S.toast?`<div class="toast" role="status">${S.toast}</div>`:''}</div>`}
function draw(){const app=$('app'),ae=document.activeElement,fa=ae&&ae.dataset&&ae.dataset.a,sc={};['con','stage','tb','sr','te','nv'].forEach(i=>{const e=$(i);if(e)sc[i]=[e.scrollTop,e.scrollLeft]});
 if(P.mode=='exam'&&S.fin&&!S.win){S.win=true;S.show=false;P.res[P.m]={err:P.err,hint:P.hint};save()}
 app.innerHTML=bar()+mis();for(const i in sc){const e=$(i);if(e&&!(S.top&&(i=='con'||i=='stage'))){e.scrollTop=sc[i][0];e.scrollLeft=sc[i][1]}}S.top=0;
 const o=$('sb');if(o)o.style.top=app.firstChild.offsetHeight+(innerWidth>800?60:0)+'px';
 const h=dialog();dlg.hidden=!h;if(dlg.innerHTML!=h||!h)dlg.innerHTML=h;app.inert=!!h;
 if(h){if(!dlg.contains(document.activeElement))dlg.querySelector('.btn').focus({preventScroll:true})}
 else if(fa){const e=[...app.querySelectorAll('[data-a]')].find(e=>e.dataset.a==fa);e&&e.focus({preventScroll:true})}
 tour()}
let tt;const toast=t=>{S.toast=t;clearTimeout(tt);const s=S;tt=setTimeout(()=>{if(s==S&&S.toast){S.toast='';draw()}},4500)};
// ---------- действия
const to=(k,o={})=>{const w=S.stage;if(o.skip){if(!S.skip.includes(w))S.skip.push(w)}else{S.skip=S.skip.filter(x=>x!=w);if(!S.done.includes(w))S.done.push(w)}
 S.stage=k;S.fl=0;S.menu=null;S.top=1;if(k=='result')S.reached=1};
// завершающее действие: сначала сверка с заданием, потом переход
const end=(ev,f)=>{const r=T().on[ev],e=S.fin?'':typeof r=='function'?r(S):r===undefined?(GEN[ev]||'По заданию нужно другое действие.'):r;if(e){bad(e);return}f();if(!S.fin&&(T().end==ev))S.fin=true};
const GEN={later:'По заданию файлы загружают сейчас, а не позже.',jlater:'По заданию журнал нужно подписать сейчас.',postpone:'По заданию приём нужно завершить: сначала закройте пропущенные этапы.',notreat:'По заданию пациента сегодня нужно лечить.'};
const val=()=>{const t=$('ta');return t?t.value:''};
const keep=()=>{const o=S.orders.find(o=>o.id==S.ord),t=$('ta');if(!t)return;if(o)o.note=t.value;else if(S.edit)S.edit.v=t.value};
function act(s){const[c,v]=s.split(':'),m=T();keep();S.msg=S.toast='';if(c!='seen')S.er='';
 if(c=='begin'||c=='shut'){S.dlg=null;return draw()}
 if(c=='menu'){S.dlg='menu';return draw()}
 if(c=='m'){P={...P,mode:'learn',m:+v,err:0,hint:0};return go()}
 if(c=='exam'){P={...P,mode:'exam',res:[],m:0,err:0,hint:0};return go()}
 if(c=='seen'){const i=cur();if(i<steps().length-1){S.seen.push(i);return draw()}P.learn[P.m]=1;save();return act('next')}
 if(c=='auto'){const g=target();if(!g||!g.e)return;if(g.x.au){g.x.au(S);if(S.edit){(S.edited=S.edited||[]).push(S.edit.n);S.j[S.edit.n]=S.edit.v;S.edit=null}return draw()}const b=g.e.matches('[data-a]')?g.e:g.e.querySelector('[data-a]');return act(b.dataset.a)}
 if(c=='ready'){const g=target(),e=g&&g.x.ready(S);if(e){draw();shake();S.er=`<b>Проверьте текст</b>${e}`}return draw()}
 if(c=='next'){if(P.m<N-1){P.m++;P.err=P.hint=0;return go()}S.dlg='res';save();return draw()}
 if(c=='hint'){S.show=true;lastT='';P.hint++;save();draw();const g=target();if(g&&!g.e){S.msg=g.x.h+'.';draw()}return}
 if(c=='copy'){const a=pct(),t=`Тренажёр МИС, блок «${ME.t}», проверка. ${P.name||'Без имени'}, ${D}: ${a} из 100, ${a>=80?'зачёт':'не зачёт'}.\n`+ME.tasks.map((x,k)=>`${k+1}. ${x}: ${score(P.res[k]||{err:0,hint:0})}`).join('\n'),o=$('cp');
  return navigator.clipboard.writeText(t).then(()=>o.textContent='Скопировано.',()=>{o.style.whiteSpace='pre-line';o.textContent=t})}
 // задание выполнено: дальше экран только для просмотра
 if(S.fin){toast('Задание выполнено, переходите дальше.');return draw()}
 S.show=false;const sv=S.sv.find(x=>x.id==v),K=S.stage;
 if(c=='out')toast(`Эта часть системы в блок «${ME.t}» не входит.`);
 if(c=='off')toast(OFF[v]?OFF[v]():'Кнопка пока недоступна.');
 if(c=='nav'&&v!=K){if(!open(v))toast('Этап пока закрыт: сначала завершите предыдущие.');else if(S.skip.includes(v)||v=='result'){S.stage=v;S.top=1}else toast('Этап уже пройден. Чтобы его изменить, в МИС нужен карандаш рядом с названием, здесь он не понадобится.')}
 if(c=='z'){const z=+v;S.z=S.z.includes(z)?S.z.filter(x=>x!=z):[...S.z,z]}
 if(c=='p'){const has=S.z.filter(z=>S.dg.some(d=>d.z==z&&d.p==v));if(has.length)S.dg=S.dg.filter(d=>!(has.includes(d.z)&&d.p==v));else S.z.forEach(z=>S.dg.push({z,p:v,on:true}))}
 if(c=='don')S.dg[v].on=!S.dg[v].on;
 if(c=='ddel')S.dg.splice(v,1);
 if(c=='dclr'){S.dg=[];S.z=[];if(m.keepDg)bad('«Сбросить все» удаляет все диагнозы сразу, а лишним был только один.')}
 if(c=='dnext'){if(!S.dg.length)end('notreat',()=>{S.notreat=true;to('completed');S.done=['diagnoses']});else end('dnext',()=>to('plans'))}
 if(c=='pick'){const i=+v;S.pick=S.pick.includes(i)?S.pick.filter(x=>x!=i):[...S.pick,i]}
 if(c=='mk'){const e=!S.fin&&m.mk&&m.mk(S);if(e)bad(e);else{S.orders.push({id:541+S.orders.length+S.finOrd++,it:S.pick,st:'draft',note:''});S.pick=[]}}
 if(c=='oopen')S.ord=+v;
 if(c=='oclose')S.ord=null;
 if(c=='osend'){const o=S.orders.find(o=>o.id==S.ord),e=!S.fin&&m.send&&m.send(o);if(e)bad(e);else{o.st='sent';S.ord=null}}
 if(c=='odel'){S.delId=+v;S.ask='odel'}
 if(c=='dodel'){const e=m.odel&&m.odel(S.orders.find(o=>o.id==S.delId));if(e)bad(e);else{S.orders=S.orders.filter(o=>o.id!=S.delId);S.ord=null}S.ask=null}
 if(c=='onext')end('onext',()=>to('services'));
 if(c=='son')sv.on=!sv.on;
 if(c=='sall'){const f=flt(S.sv).filter(x=>!x.was),on=f.every(x=>x.on);f.forEach(x=>x.on=!on)}
 if(c=='snext'){if(S.sv.some(x=>x.on))end('snext',()=>to('before'));else end('notreat',()=>{S.notreat=S.noserv=true;to('completed')})}
 if(c=='fl')S.fl=+v;
 if(c=='ids'||c=='cat')S.menu=S.menu==c?null:c;
 if(c=='idl'){(S.ids=S.ids||[]).push(+v);S.menu=null;toast('Файл согласия скачан на компьютер.')}
 if(c=='cts'){S.cat[K]=+v?OTH:DOC[K][1];S.menu=null}
 if(c=='up')S.ask='file';
 if(c=='file'){const f=m.pc[v],e=!S.fin&&m.file&&m.file(f,S.cat[K],S);S.ask=null;if(e)bad(e);else S.files[K].push({n:f.n,s:f.s||'1.84',c:S.cat[K]})}
 if(c=='fdel'){const e=m.fdel&&m.fdel(S.files[K][v]);if(e)bad(e);else S.files[K].splice(v,1)}
 if(c=='later')end('later',()=>to(K=='before'?'completed':'journal',{skip:1}));
 if(c=='docnext')end('docnext',()=>to(K=='before'?'completed':'journal'));
 if(c=='tab')S.tab=v;
 if(c=='cex')sv.ex=!sv.ex;
 if(c=='call'){const f=flt(S.sv.filter(x=>x.on)),on=f.every(x=>x.ex);f.forEach(x=>x.ex=!on)}
 if(c=='aopen')S.sd={c:''};
 if(c=='acat')S.sd.c=v;
 if(c=='asvc'){const x=Object.values(ADD).flat().find(x=>x[0]==v);if(!S.add.some(a=>a.c==v))S.add.push({c:x[0],n:x[1],p:x[2],q:1,d:0})}
 if(c=='aclose')S.sd=null;
 if(c=='adel'){const e=m.adel&&m.adel(S.add[v]);if(e)bad(e);else S.add.splice(v,1)}
 if(c=='cnext')end('cnext',()=>{if(S.notreat){to('journal');if(!S.dg.length)S.dg=[]}else to('after')});
 if(c=='jedit'&&S.signed)toast('Журнал подписан, править его уже нельзя.');
 else if(c=='jedit')S.edit={n:SEC[v],v:S.j[SEC[v]]||''};
 if(c=='jcancel')S.edit=null;
 if(c=='jsave'){const n=S.edit.n,e=!S.fin&&m.sec&&m.sec(n,S.edit.v);if(e){bad(e);if(P.mode=='learn')S.er='<b>Проверьте текст</b>'+e}else{S.j[n]=S.edit.v.trim();(S.edited=S.edited||[]).push(n);S.edit=null}}
 if(c=='jdg'){const d=S.dg[v];if(d.tr)toast('Эту патологию лечили в приёме, убрать её из журнала нельзя.');else d.j=!d.j}
 if(c=='jlater')end('jlater',()=>to('result',{skip:1}));
 if(c=='jsign')S.ask='sign';
 if(c=='noask')S.ask=null;
 if(c=='dosign'){S.ask=null;const e=REQ.filter(n=>!jtext(n).trim());if(e.length){S.tried=1;S.er=`<b>Документ не прошёл проверку</b>${e.map(n=>`${n}: Секция "${n}" не заполнена`).join('<br>')}`;if(P.mode=='exam'&&!m.free)bad('Журнал не подписан: обязательная секция пустая.')}else end('dosign',()=>{S.signed=true;to('result')})}
 if(c=='finish')end('finish',()=>{S.closed=1;S.stage='home';S.top=1});
 if(c=='postpone')end('postpone',()=>{S.closed=0;S.stage='home';S.top=1});
 draw()}
const OFF={mk:()=>'Сначала отметьте работы галочками.',onext:()=>'Есть неотправленный черновик: отправьте или удалите его.',docnext:()=>`Подсказка МИС: «Не приложены обязательные документы: ${DOC[S.stage][1]}».`,cnext:()=>S.notreat?'Добавьте хотя бы одну услугу.':'Отметьте хотя бы одну оказанную услугу.'};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]'),L=P.mode=='learn'&&!S.dlg;
 // в обучении работает только подсвеченное место и сама подсказка
 if(L&&!e.target.closest('#tip,.bar')){const g=target();if(g&&(g.x.i||!g.e||!g.e.contains(e.target)))return shake();
  // внутри строки наряда корзина не должна срабатывать, если подсвечена вся строка
  if(g&&b&&g.x.only&&b!=g.e)return shake()}
 if(!b||b.disabled)return;act(b.dataset.a)});
document.addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target.matches&&e.target.matches('div[role=button]')){e.preventDefault();e.target.click()}
 if(e.key=='Escape'&&S&&P.mode=='exam'&&!S.dlg&&(S.sd||S.ask||S.ord||S.menu)){keep();S.sd=S.ask=S.ord=S.menu=null;draw()}});
document.addEventListener('input',e=>{if(e.target.id=='nm'){P.name=e.target.value;save()}if(e.target.id=='ta')keep()});
const hot=KURS.hot,start=d=>{if(d&&d.v==ID){P=d.P;S=d.S;S.toast='';draw()}else go()};
if(hot&&hot.snapshot)hot.snapshot(()=>({v:ID,P,S}));
hot&&hot.ready?hot.ready(start):start(hot&&hot.data);
};
// короткие записи шагов: info — прочитать, do_ — сделать
window.info=(t,h,w)=>({i:1,t,h,w});window.step=(t,h,w,ok,o)=>({t,h,w,ok,...o});
