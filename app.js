/* Логика тренажёра ИЦБ */
{
const {TY, TH, CASES, CRIT} = D;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nl = s => esc(s).replace(/\n/g, "<br>");
const rnd = a => a[Math.floor(Math.random() * a.length)];
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const f = (x, d = 2) => Number(x).toLocaleString("ru-RU", {minimumFractionDigits: d, maximumFractionDigits: d});
const L = "abcde";
const plain = s => { const M = {cdot:" · ",sum:"Σ ",prod:"Π",sigma:"σ",beta:"β",pi:"π",approx:" ≈ ",qquad:"    ",quad:"  ",min:"min",left:"",right:"",Big:"",bar:""};
 let t = s.replace(/\\[%,]/g, m => m === "\\%" ? "%" : " ").replace(/\\(cdot|sum|prod|sigma|beta|pi|approx|qquad|quad|min|left|right|Big)(?![a-zA-Z])/g, (m, w) => M[w]);
 const g = x => /^[\wА-яЁё.]+$/.test(x) ? x : `(${x})`;
 for (let k = 0; k < 6; k++) t = t.replace(/\\text\{([^{}]*)\}/g, "$1").replace(/\\bar\{([^{}]*)\}/g, "$1").replace(/_\{([^{}]*)\}/g, "$1").replace(/\^\{([^{}]*)\}/g, "^$1").replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (m, x, y) => `${g(x)} / ${g(y)}`);
 return t.replace(/\\([a-zA-Z]+)/g, "$1").replace(/[{}_]/g, "").replace(/\s+/g, " ").trim(); };
const tex = s => { try { if (window.katex) return katex.renderToString(s, {throwOnError: false, displayMode: true}); } catch (e) {} return `<div class="plainf">${esc(plain(s))}</div>`; };

/* ---------- хранилище ---------- */
let store = {};
try { store = JSON.parse(localStorage.getItem("icb") || "{}"); } catch (e) {}
store.wrong = store.wrong || {}; store.stat = store.stat || {}; store.done = store.done || 0; store.right = store.right || 0;
const save = () => { try { localStorage.setItem("icb", JSON.stringify(store)); } catch (e) {} };

/* ---------- вопросы ---------- */
const BANK = D.BANK.map((x, i) => ({id: "b" + i, ty: x[0], t: TY[x[0]].n, q: x[1], o: x[2], e: x[3], h: x[4] || TY[x[0]].h, src: "тест"}));
const EXTRA = D.EXTRA.map(x => ({...x, src: "доп."}));
const CASEQ = CASES.flatMap((c, ci) => c.qs.map((x, i) => ({id: `c${ci}-${i}`, ty: "case", t: c.n, q: x[0], o: x[1], e: x[2], h: x[3], ci, src: "кейс"})));
const TQ = (D.TQ||[]).map((x, i) => ({id: "t" + i, ty: "tq:" + x[0], t: x[0], q: x[1], o: x[2], c: x[3], e: x[4], h: x[5], note: x[6], src: "тест · теория"}));
const ALL = [...BANK, ...TQ, ...EXTRA, ...CASEQ];
const TASKS = BANK.filter(q => q.ty !== "formula"), FORMQ = BANK.filter(q => q.ty === "formula");

/* ---------- генераторы задач (ключи = типы) ---------- */
const N = 100000;
const G = {
nkd(){const c=rnd([6,8,10,12,15]),a=rnd([20,30,40,45,60]),b=rnd([60,80,100,120]),k=rnd(["buy","hold","sell"]);
 const t={buy:a,hold:b,sell:a+b}[k],v=1000*c/100*t/364,all={buy:1000*c/100*a/364,hold:1000*c/100*b/364,sell:1000*c/100*(a+b)/364};
 const lab={buy:"на дату покупки",hold:"",sell:"на дату продажи"}[k];
 return{q:`Найти накопленный купонный доход инвестора${lab?" "+lab:""}: облигация номиналом 1000 тг с купоном ${c}% годовых, выплачиваемым 2 раза в год, куплена через ${a} дней после выплаты очередного купона и продана через ${b} дней (в году 364 дня).`,
 ans:v,w:[all.buy,all.hold,all.sell,1000*c/100/2*t/364,1000*c/100*t/365*1.05],
 e:`1) Период: ${k==="buy"?`на дату покупки прошло ${a} дней с купона`:k==="hold"?`инвестор владел облигацией ${b} дней`:`на дату продажи прошло ${a} + ${b} = ${a+b} дней с купона`}.\n2) НКД = 1000 × ${f(c/100)} × ${t} / 364 = ${f(1000*c/100)} × ${f(t/364,4)} = ${f(v)} тг.`}},
final(){const n=ri(2,5),c=rnd([80,100,110,120,150]),p1=rnd([1100,1150,1200,1300]);const d=p1-1000,v=n*c+d;
 return{d:0,q:`Найти конечный доход, если: ${n} — количество лет владения бумагой; ${c} тг — дивиденды или купоны за год; 1000 тг — цена приобретения; ${p1} тг — цена продажи (погашения).`,ans:v,w:[n*c,c+d,n*c-d,v+c,d*n],e:`1) Платежи за ${n} года: ${n} × ${c} = ${n*c}.\n2) Рост цены: ${p1} − 1000 = ${d}.\n3) Конечный доход = ${n*c} + ${d} = ${v} тг.`}},
fvs(){const pv=rnd([300,400,500,1000]),i=rnd([10,15,20,25]),n=ri(2,5);const v=pv*(1+i/100*n);
 return{q:`Инвестиции (PV) на ${n} года под ${i}% годовых составили ${pv} д.е. Каков FV? (простые проценты)`,ans:v,w:[pv*(1+i/100)**n,pv*i/100*n,pv*(1+i/100*(n-1)),v+pv*i/100],e:`Проценты за год: ${pv} × ${f(i/100)} = ${f(pv*i/100)}.\nFV = ${pv} × (1 + ${f(i/100)} × ${n}) = ${pv} × ${f(1+i/100*n)} = ${f(v)} д.е.`}},
fvc(){const pv=rnd([300,400,500,1000]),i=rnd([10,15,20,25]),n=ri(2,4);const v=pv*(1+i/100)**n;
 return{q:`Инвестиции (PV) на ${n} года под ${i}% годовых составили ${pv} д.е. Каков FV? (сложные проценты)`,ans:v,w:[pv*(1+i/100*n),pv*(1+i/100)**(n+1),pv*(1+i/100)**(n-1),v*1.02],e:`(1 + ${f(i/100)})^${n} = ${f((1+i/100)**n,4)}.\nFV = ${pv} × ${f((1+i/100)**n,4)} = ${f(v)} д.е.`}},
pv(){const fv=rnd([500,1000,1200,1500,2000]),i=rnd([10,12,15,20]),n=ri(2,4);const v=fv/(1+i/100)**n;
 return{q:`Сколько нужно сегодня инвестировать под ${i}% годовых, чтобы через ${n} года получить ${fv} д.е.? (сложные проценты)`,ans:v,w:[fv/(1+i/100*n),fv*(1-i/100)**n,fv/(1+i/100)**(n+1),fv/(1+i/100)],e:`(1 + ${f(i/100)})^${n} = ${f((1+i/100)**n,4)}.\nPV = ${fv} / ${f((1+i/100)**n,4)} = ${f(v)} д.е.\nПроверка: ${f(v)} × ${f((1+i/100)**n,4)} ≈ ${fv}.`}},
real(){const r=rnd([12,15,18,20,25]),p=rnd([5,6,8,10]);const v=((1+r/100)/(1+p/100)-1)*100;
 return{u:"%",q:`Номинальная доходность по инвестициям ${r}% годовых, годовая инфляция ${p}%. Чему равна реальная доходность?`,ans:v,w:[r-p,(r-p)/(1+r/100),v+1,r/p],e:`r реал = (1 + ${f(r/100)}) / (1 + ${f(p/100)}) − 1 = ${f(1+r/100)} / ${f(1+p/100)} − 1 = ${f(v)}%.\nПростое вычитание дало бы ${r-p}% — это неверно.`}},
gordon(){const d=rnd([200,300,400,500,600]),g=rnd([3,4,5,6]),r=rnd([10,12,13,15]);const d1=d*(1+g/100),v=d1/((r-g)/100);
 return{q:`Компания выплатила дивиденд ${d} тенге. Ожидается ежегодный рост дивидендов ${g}%. Требуемая доходность ${r}%. Определить стоимость акции.`,ans:v,w:[d/((r-g)/100),d1/(r/100),d/(r/100),v*1.05],e:`1) D₁ = ${d} × ${f(1+g/100)} = ${f(d1)}.\n2) r − g = ${f(r/100)} − ${f(g/100)} = ${f((r-g)/100)}.\n3) P = ${f(d1)} / ${f((r-g)/100)} = ${f(v)} тенге.`}},
pe(){const e=rnd([200,250,350,400,500]),pe=rnd([8,10,12,15,20]);const v=e*pe;
 return{d:0,q:`Компания имеет EPS = ${e} тенге. Средний P/E отрасли = ${pe}. Определить справедливую цену акции.`,ans:v,w:[e*(pe-1),e*(pe+1),e/pe*100,v-250],e:`P = EPS × P/E = ${e} × ${pe} = ${v} тенге.`}},
under(){const e=rnd([400,500,600]),pe=rnd([8,10,12]),p=rnd([0.6,0.7,0.75,0.8])*e*pe;const fair=e*pe,v=(fair-p)/p*100;
 return{u:"%",d:1,q:`Текущая цена акции ${f(p,0)} тенге. EPS ${e} тенге. Средний P/E отрасли ${pe}. Определите недооценённость акции.`,ans:v,w:[(fair-p)/fair*100,p/fair*100,fair/p*100,v/2],e:`1) Справедливая цена = ${e} × ${pe} = ${f(fair,0)}.\n2) Недооценка = (${f(fair,0)} − ${f(p,0)}) / ${f(p,0)} × 100% = ${f(v,1)}%.`}},
pot(){const p=rnd([2000,4000,5000,8000]),x=rnd([10,15,20,25,30]);const v=p*(1+x/100);
 return{u:"%",d:1,q:`Акция стоит на рынке ${f(p,0)} тенге. Расчётная стоимость ${f(v,0)} тенге. Определить потенциальный рост.`,ans:x,w:[(v-p)/v*100,v/p*100,x*2,100-x],e:`Рост = (${f(v,0)} − ${f(p,0)}) / ${f(p,0)} × 100% = ${f(x,1)}%.`}},
ret(){const p0=rnd([400,500,800,1000]),dp=rnd([20,30,50,80]),dv=rnd([10,20,30,40]);const v=(dp+dv)/p0*100;
 return{u:"%",q:`Чему равна доходность акции, если: цена покупки — ${p0} д.е., цена продажи — ${p0+dp} д.е., дивиденд — ${dv} д.е.?`,ans:v,w:[dp/p0*100,dv/p0*100,(dp+dv)/(p0+dp)*100,(dp-dv)/p0*100],e:`1) Доход = ${dv} + (${p0+dp} − ${p0}) = ${dv+dp} д.е.\n2) R = ${dv+dp} / ${p0} × 100% = ${f(v)}%.`}},
kurs(){const p0=rnd([500,800,1000,1500,15000]),r=rnd([5,8,10,20,25]);const p1=p0*(1+r/100);
 return{u:"%",q:`Акция куплена за ${f(p0,0)} д.е., а её цена выросла до ${f(p1,0)} д.е. Чему равна курсовая доходность?`,ans:r,w:[(p1-p0)/p1*100,p1/p0*100,r/2,r*10],e:`R курс = (${f(p1,0)} − ${f(p0,0)}) / ${f(p0,0)} × 100% = ${f(p1-p0,0)} / ${f(p0,0)} = ${f(r)}%.`}},
divy(){const p=rnd([1500,2000,2500,4000,13000]),dv=rnd([60,80,100,150,670]);const v=dv/p*100;
 return{u:"%",q:`Цена акции ${p} тенге, дивиденд за год ${dv} тенге. Какова дивидендная доходность?`,ans:v,w:[v/10,v*10,v*1.1,dv/(p+dv)*100*1.05],e:`d = ${dv} / ${p} × 100% = ${f(v)}%.`}},
tbill(){const p=rnd([990,992,995,997]),t=rnd([30,45,50,55,60,90]);const v=(1000-p)/1000*365/t*100;
 return{u:"%",q:`Рассчитать доходность приобретения казначейского обязательства, до погашения которого осталось ${t} дней, по цене ${p} тг (номинал 1000).`,ans:v,w:[(1000-p)/1000*100,v*360/365*1.08,(1000-p)/t*100,v*2],e:`1) Дисконт = 1000 − ${p} = ${1000-p}.\n2) r = ${1000-p} / 1000 × 365 / ${t} × 100% = ${f((1000-p)/1000,3)} × ${f(365/t,3)} × 100% = ${f(v)}%.`}},
bondp(){const c=rnd([8,10,12]),r=rnd([10,13,15].filter(x=>x!==c)),n=rnd([3,4,5]);const C=N*c/100;let s=[],v=0;
 for(let k=1;k<=n;k++){const pv=(C+(k===n?N:0))/(1+r/100)**k;v+=pv;s.push(`${k}-й год: ${f(C+(k===n?N:0),0)} / ${f(1+r/100)}^${k} = ${f(pv)}`)}
 return{q:`Облигация: номинал 100 000 тг; купонная ставка ${c}% годовых; срок до погашения ${n} года; купон раз в год; требуемая доходность ${r}%. Определите текущую стоимость облигации.`,ans:v,w:[N,N*c/r,N/(1+r/100)**n,N*(1+c/100*n)/(1+r/100)**n],e:`Купон C = 100 000 × ${f(c/100)} = ${f(C,0)}.\n${s.join("\n")}\nP = ${f(v)} тг.\n${r>c?"Требуемая доходность выше купона → цена ниже номинала.":"Требуемая доходность ниже купона → цена выше номинала."}`}},
ytm(){const p=rnd([92000,94000,96000,103000]),c=rnd([6000,8000,10000]),n=rnd([3,4,5]);const num=c+(N-p)/n,den=(N+p)/2,v=num/den*100;
 return{u:"%",q:`Облигация: номинал 100 000 тг; цена покупки ${f(p,0)} тг; купон ${f(c,0)} тг в год; срок до погашения ${n} года. Рассчитайте YTM по приближённой формуле.`,ans:v,w:[c/1000,c/p*100,(c+(N-p))/p*100,num/p*100*1.04],e:`1) Числитель: ${f(c,0)} + (100 000 − ${f(p,0)}) / ${n} = ${f(num)}.\n2) Знаменатель: (100 000 + ${f(p,0)}) / 2 = ${f(den,0)}.\n3) YTM = ${f(num)} / ${f(den,0)} = ${f(v)}%.`}},
cum(){const D=rnd([5,7]),k=ri(1,3),s=(D+1)*rnd([1000,1500,2000,2500]);const v=s*k/(D+1)+1;
 return{d:0,q:`Каким минимальным числом акций должен обладать акционер, чтобы обеспечить избрание ${k} своих кандидатов при ${D} директорах и общем количестве акций компании ${s} при кумулятивной системе голосования?`,ans:v,w:[v-1,s*k/D+1,s/2+1,v+1],e:`Q = ${s} × ${k} / (${D} + 1) + 1 = ${s*k} / ${D+1} + 1 = ${v}.`}},
wavg(){const ps=shuf([318,318.5,319,319.5,320,321]).slice(0,4),vs=ps.map(()=>rnd([5000,10000,15000,20000]));const sum=ps.reduce((a,p,i)=>a+p*vs[i],0),vol=vs.reduce((a,b)=>a+b,0),v=sum/vol;
 return{q:"Найти средневзвешенный курс покупки доллара США на бирже, если он покупался по следующим ценам и объёмам: "+ps.map((p,i)=>`${f(p)} (${vs[i]})`).join(", ")+" тг.",ans:v,w:[ps.reduce((a,b)=>a+b)/4,Math.max(...ps),Math.min(...ps),v+0.5],e:ps.map((p,i)=>`${f(p)} × ${vs[i]} = ${f(p*vs[i],0)}`).join("\n")+`\nСумма = ${f(sum,0)}; объём = ${vol}.\nКурс = ${f(sum,0)} / ${vol} = ${f(v)}.`}},
lev(){const ra=rnd([15,20,25,30]),rb=rnd([8,10,12]);const a=150*(1+ra/100),b=50*(1+rb/100),v=a-b-100;
 return{u:"%",q:`Инвестор приобретает рискованный актив A на 100 тыс. тг собственных средств, занимает 50 тыс. тг под ${rb}% и также вкладывает их в актив A. Ожидаемая доходность A — ${ra}%. Определить ожидаемую доходность портфеля.`,ans:v,w:[ra,ra*1.5,ra-rb/2,(a-100)/150*100],e:`1) Актив через год: 150 × ${f(1+ra/100)} = ${f(a)}.\n2) Долг с процентами: 50 × ${f(1+rb/100)} = ${f(b)}.\n3) Остаток: ${f(a)} − ${f(b)} = ${f(a-b)} на свои 100.\nДоходность = ${f(v)}%.`}},
nav(){const a=rnd([50,80,120,200]),l=rnd([5,10,20]),u=rnd([1,2,4]);const v=(a-l)/u;
 return{u:" ₸",q:`Активы фонда ${a} млн ₸, обязательства ${l} млн ₸, в обращении ${u} млн паёв. Стоимость одного пая:`,ans:v,w:[a/u,(a+l)/u,a-l,l/u],e:`1) СЧА = ${a} − ${l} = ${a-l} млн ₸.\n2) Пай = ${a-l} млн / ${u} млн = ${f(v)} ₸.`}}
};
const GK = Object.keys(G);
function makeGen(key){const k=key&&G[key]?key:rnd(GK);const g=G[k]();const d=g.d??2,u=g.u||"";
 const fm=x=>f(x,d)+u,opts=[fm(g.ans)];
 for(const w of g.w){const s=fm(w);if(isFinite(w)&&!opts.includes(s)&&opts.length<5)opts.push(s)}
 let m=1.1,it=0;while(opts.length<5&&it++<60){const s=fm(g.ans*m);if(!opts.includes(s))opts.push(s);m+=0.07}
 return{id:"g-"+k,ty:k,t:TY[k].n,q:g.q,o:opts,e:g.e,h:TY[k].h,src:"новые числа"}}

/* ---------- состояние ---------- */
const S={hist:[],qh:[],sel:[],view:"",filter:"all",topic:"",pool:[],i:0,cur:null,picked:null,hint:false,gkey:"",ti:0,show:false,ci:0,qi:0,write:{}};
let EX=null;try{EX=JSON.parse(localStorage.getItem("icb-exam")||"null")}catch(e){}
const saveEx=()=>{try{localStorage.setItem("icb-exam",JSON.stringify(EX))}catch(e){}};

const lab=x=>{const m=/^([^:]{3,40}):\s/.exec(x);return m?`<b>${esc(m[1])}:</b> ${esc(x.slice(m[0].length))}`:esc(x)};
const deal=q=>{const c=q.c||1,ord=shuf(q.o.map((_,i)=>i));const ok=ord.map((o,i)=>o<c?i:-1).filter(i=>i>=0);return{...q,o:ord.map(i=>q.o[i]),ok,a:ok[0],multi:c>1}};
const same=(q,p)=>q.multi?Array.isArray(p)&&p.length===q.ok.length&&q.ok.every(i=>p.includes(i)):p===q.a;
const part=(q,p)=>same(q,p)?1:q.multi&&Array.isArray(p)?Math.max(0,(p.filter(i=>q.ok.includes(i)).length-p.filter(i=>!q.ok.includes(i)).length)/q.ok.length):0;
const answered=p=>Array.isArray(p)?p.length>0:p!==undefined&&p!==null;
const rightText=q=>q.ok.map(i=>q.o[i]).join("; ");

/* ---------- общие блоки ---------- */
function formulaBox(ty){const T=TY[ty];if(!T||!T.f)return"";
 return `<div class="fbox"><div class="lbl">Формула</div>${tex(T.f)}<p class="vars">${esc(T.v)}</p></div>`}
const catMini=m=>`<svg class="cat-mini" viewBox="0 0 40 40" aria-hidden="true"><path d="M6 22 L7 4 L15 12 L25 12 L33 4 L34 22 C34 32 27 36 20 36 C13 36 6 32 6 22 Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>${m===2?'<path d="M11 21 q3 -4 6 0 M23 21 q3 -4 6 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M16 27 q4 4 8 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>':m===1?'<circle cx="14" cy="21" r="2.2" fill="currentColor"/><circle cx="26" cy="21" r="2.2" fill="currentColor"/><path d="M16 28 h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>':'<path d="M11 19 l5 2 M29 19 l-5 2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="14" cy="23" r="2" fill="currentColor"/><circle cx="26" cy="23" r="2" fill="currentColor"/><path d="M16 30 q4 -3 8 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
function solution(q,picked){const ok=same(q,picked),pp=part(q,picked),T=TY[q.ty]||{};
 return `<div class="sol ${ok?"good":"poor"}">
 <p class="verdict">${catMini(ok?2:pp>0?1:0)}${ok?"Верно":pp>0?"Частично верно":"Неверно"} — ${q.multi?"верные ответы":"правильный ответ"}: <b>${esc(rightText(q))}</b></p>
 ${formulaBox(q.ty)}
 <div class="lbl">Решение</div><p class="steps">${nl(q.e)}</p>
 ${T.trap?`<div class="lbl">Ловушка</div><p>${esc(T.trap)}</p>`:""}
 ${q.note?`<div class="lbl">Примечание</div><p class="note">${esc(q.note)}</p>`:""}
 ${q.th?`<p><a href="#theory" data-th="${q.th-1}">Теория: вопрос ${q.th} →</a></p>`:""}
 ${q.ci!==undefined?`<p><a href="#cases" data-case="${q.ci}">Полный разбор кейса →</a></p>`:""}
 </div>`}
function hintBox(q){if(!S.hint)return"";const T=TY[q.ty];
 return `<div class="hintbox"><div class="lbl">Подсказка</div><p>${esc(q.h||"")}</p>${T&&T.f?tex(T.f):""}</div>`}
function qCard(q,n,tot,opt={}){const done=S.picked!==null;
 return `<article class="card">
 <div class="qhead"><span class="tag">${esc(q.t)}</span><span class="src">${esc(q.src||"")}</span></div>
 ${tot?`<div class="prog" aria-label="Прогресс"><i style="width:${(n-1)/tot*100}%"></i></div><div class="meta">Вопрос ${n} из ${tot}</div>`:""}
 <p class="q">${esc(q.q)}</p>
 ${q.multi?`<p class="multi">Несколько верных ответов: отметь все и нажми «Проверить».</p>`:""}
 <div class="opts">${q.o.map((o,i)=>{const pk=Array.isArray(S.picked)?S.picked.includes(i):S.picked===i,isok=q.ok.includes(i);const cls=!done?(q.multi&&S.sel.includes(i)?" sel":""):isok?(pk||!q.multi?" ok":" miss"):pk?" bad":"";return `<button class="opt${q.multi?" box":""}${cls}" data-i="${i}" ${done?"disabled":""}><b>${q.multi?(cls===" sel"||(done&&pk)?"✓":""):L[i]}</b><span>${esc(o)}</span></button>`}).join("")}</div>
 ${q.multi&&!done?`<div class="row"><span></span><button class="btn" id="check" ${S.sel.length?"":"disabled"}>Проверить</button></div>`:""}
 ${done?solution(q,S.picked):hintBox(q)}
 ${!done&&!S.hint&&q.h?`<button class="link" id="hint">Показать подсказку</button>`:""}
 </article>`}
function blocks(b){return b.map(([k,v,r])=>k==="p"?`<p>${esc(v)}</p>`:k==="ul"?`<ul>${v.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:k==="f"?`<div class="fbox">${tex(v)}</div>`:k==="ex"?`<p class="ex"><b>Пример.</b> ${esc(v)}</p>`:k==="t"?`<div class="scroll"><table class="stack"><thead><tr>${v.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${r.map(row=>`<tr>${row.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:"").join("")}
function band(p){const c=CRIT.find(x=>p>=x[0]);return c}
function checklist(id,items,ticks){const n=ticks.filter(Boolean).length,p=Math.round(n/items.length*100),c=band(p);
 return `<div class="check"><div class="lbl">Отметь, что есть в твоём ответе</div>${items.map((x,i)=>`<label><input type="checkbox" data-ck="${id}" data-k="${i}" ${ticks[i]?"checked":""}><span>${esc(x)}</span></label>`).join("")}
 <p class="selfscore"><b>${p}</b> из 100 · ${esc(c[1])}: ${esc(c[2])}</p></div>`}

/* ---------- прогресс по темам ---------- */
function rec(q,ok){store.done++;if(ok)store.right++;const st=store.stat[q.ty]||(store.stat[q.ty]={n:0,ok:0});st.n++;if(ok)st.ok++;
 if(!String(q.id).startsWith("g-")){if(ok){if(store.wrong[q.id]&&!--store.wrong[q.id])delete store.wrong[q.id]}else store.wrong[q.id]=(store.wrong[q.id]||0)+1}save()}
const tyName=ty=>ty==="case"?"Кейсы":ty==="theory"?"Теория (доп.)":ty.startsWith("tq:")?"Тест: "+ty.slice(3).toLowerCase():TY[ty]?TY[ty].n:ty;
function weak(){const a=Object.entries(store.stat).filter(([,s])=>s.n>=2).map(([ty,s])=>[ty,s.ok/s.n,s.n]).sort((x,y)=>x[1]-y[1]).slice(0,4);
 if(!a.length)return"";return `<div class="weak"><div class="lbl">Слабые темы</div>${a.map(([ty,p,n])=>`<button class="wrow" data-train="${ty}"><span>${esc(tyName(ty))}</span><i><s style="width:${Math.round(p*100)}%"></s></i><em>${Math.round(p*100)}% · ${n}</em></button>`).join("")}</div>`}

/* ---------- виды ---------- */
function poolFor(){let p=ALL;const F=S.filter;
 if(F==="test")p=[...BANK,...TQ];else if(F==="task")p=TASKS;else if(F==="theory")p=[...FORMQ,...TQ,...EXTRA];else if(F==="case")p=CASEQ;else if(F==="wrong")p=ALL.filter(q=>store.wrong[q.id]);
 if(S.topic)p=p.filter(q=>q.ty===S.topic);return shuf(p)}
function vTest(){
 if(!S.pool.length&&S.cur===null){S.pool=poolFor();S.i=0;S.hist=[];S.cur=S.pool[0]?deal(S.pool[0]):false;S.picked=null;S.sel=[];S.hint=false}
 const F=[["all","Все"],["test","Из тестов"],["task","Задачи"],["theory","Теория"],["case","Кейсы"],["wrong",`Мои ошибки · ${Object.keys(store.wrong).length}`]];
 const topics=[...new Set(ALL.map(q=>q.ty))];
 return `<section class="tools"><div class="chips">${F.map(([k,l])=>`<button class="chip" data-f="${k}" aria-pressed="${S.filter===k}">${l}</button>`).join("")}</div>
 <label class="sel"><span>Тема</span><select id="topic"><option value="">Все темы</option>${topics.map(t=>`<option value="${t}" ${S.topic===t?"selected":""}>${esc(tyName(t))}</option>`).join("")}</select></label></section>
 <div class="grid"><div>${S.cur?qCard(S.cur,S.i+1,S.pool.length)+`<div class="row"><button class="btn alt" id="prev" ${S.i?"":"disabled"}>Назад</button><button class="btn alt" id="skip" ${S.picked===null?"":"hidden"}>Пропустить</button><button class="btn" id="next" ${S.picked===null?"disabled":""}>Дальше</button></div>`:`<article class="card"><p class="q">${S.filter==="wrong"?"Ошибок пока нет. Реши что-нибудь в других наборах.":"Вопросы в этом наборе закончились."}</p><button class="btn" id="restart">Начать заново</button></article>`}</div>
 <aside class="side"><div class="stats"><div><span>${store.done}</span>решено</div><div><span>${store.done?Math.round(store.right/store.done*100):0}%</span>верно</div></div>${weak()}<p class="meta">Статистика хранится только в этом браузере.</p></aside></div>`}

function vGen(){
 if(!S.cur||!String(S.cur.id).startsWith("g-")){S.cur=deal(makeGen(S.gkey));S.picked=null;S.sel=[];S.hint=false}
 return `<section class="tools"><label class="sel"><span>Тип задачи</span><select id="gk"><option value="">Случайный</option>${GK.map(k=>`<option value="${k}" ${S.gkey===k?"selected":""}>${esc(TY[k].n)}</option>`).join("")}</select></label></section>
 ${qCard(S.cur)}<div class="row"><span class="meta">Каждый раз новые числа: учишь формулу, а не ответ.</span><button class="btn" id="gnew">Новая задача</button></div>`}

function vFormulas(){return `<p class="lead">Все формулы для задач блока 2: обозначения, пример из теста и типичная ловушка. Нажми «Решить», чтобы потренировать тип с новыми числами.</p>
 <div class="fgrid">${Object.entries(TY).filter(([k])=>k!=="formula").map(([k,T])=>`<article class="card fcard"><h3>${esc(T.n)}</h3>${tex(T.f)}<p class="vars">${esc(T.v)}</p><p><b>Пример:</b> ${esc(T.ex)}</p><p class="trap"><b>Ловушка:</b> ${esc(T.trap)}</p><button class="btn alt" data-train="${k}">Решить</button></article>`).join("")}</div>
 <article class="card"><h3>Формулы из теоретических вопросов теста</h3>
 ${[["Ожидаемая доходность",String.raw`E(R)=\sum p_iR_i`],["Дисперсия",String.raw`\sigma^2=\sum p_i\,(R_i-E(R))^2`],["CAPM",String.raw`R_i=R_f+\beta_i\,(R_m-R_f)`],["Текущая доходность",String.raw`R_{\text{тек}}=\frac{C}{P_0}\cdot100\%`],["Общий доход",String.raw`D=C+(P_1-P_0)`],["Полная доходность",String.raw`R=\frac{C+(P_1-P_0)}{P_0}\cdot100\%`],["Бессрочная облигация",String.raw`P=\frac{C}{r}`],["Среднее геометрическое",String.raw`\bar{r}=\Big(\prod(1+r_i)\Big)^{1/n}-1`]].map(([n,t])=>`<div class="frow"><b>${n}</b>${tex(t)}</div>`).join("")}</article>`}

function writeArea(key,ph){return `<textarea id="w-${key}" data-w="${key}" rows="9" placeholder="${esc(ph)}">${esc(S.write[key]||"")}</textarea>`}
function vTheory(){const t=TH[S.ti],key="th"+S.ti;S.write.ck=S.write.ck||{};const ticks=S.write.ck[key]||[];
 return `<section class="tools"><label class="sel"><span>Вопрос</span><select id="ts">${TH.map((x,i)=>`<option value="${i}" ${i===S.ti?"selected":""}>${i+1}. ${esc(x.q)}</option>`).join("")}</select></label></section>
 <article class="card"><span class="tag">Блок 1 · вопрос ${S.ti+1} из ${TH.length}</span><h2>${esc(t.q)}</h2>
 <p class="crit"><b>Что проверяют:</b> ${esc(t.crit)}</p>
 <details ${S.wopen?"open":""} id="wd"><summary>Потренироваться письменно</summary>${writeArea(key,"Напиши ответ, как на экзамене, затем открой эталон и отметь, что упомянул.")}</details>
 ${S.show?`<div class="answer">${blocks(t.b)}</div>${checklist(key,t.k,ticks)}`:`<div class="plan"><div class="lbl">План ответа</div><ol>${t.k.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></div>`}
 </article>
 <div class="row"><button class="btn alt" id="tprev">Назад</button><button class="btn" id="tshow">${S.show?"Скрыть полный ответ":"Показать полный ответ"}</button><button class="btn alt" id="tnext">Дальше</button></div>`}

function vCases(){const c=CASES[S.ci],key="cs"+S.ci;S.write.ck=S.write.ck||{};const ticks=S.write.ck[key]||[];
 if(!S.cur||S.cur.ci!==S.ci){S.qi=S.qi||0;S.cur=deal(CASEQ.find(q=>q.id===`c${S.ci}-${S.qi}`));S.picked=null;S.sel=[];S.hint=false}
 return `<section class="tools"><label class="sel"><span>Кейс</span><select id="cs">${CASES.map((x,i)=>`<option value="${i}" ${i===S.ci?"selected":""}>${esc(x.n)}</option>`).join("")}</select></label></section>
 <article class="card"><span class="tag">Блок 3 · кейс</span><h2>${esc(c.n)}</h2><p>${esc(c.s)}</p>
 <div class="task"><b>Задание:</b> ${esc(c.w)}</div>
 <details ${S.wopen?"open":""} id="wd"><summary>Ответить письменно</summary>${writeArea(key,"Твой разбор кейса…")}</details>
 ${S.show?`<div class="answer"><div class="lbl">Эталонный разбор</div><ol>${c.full.map(x=>`<li>${lab(x)}</li>`).join("")}</ol></div>${checklist(key,c.k,ticks)}`:""}
 <div class="row"><span></span><button class="btn alt" id="cshow">${S.show?"Скрыть разбор":"Показать эталонный разбор"}</button></div></article>
 <h3 class="sub">Проверь себя</h3>
 ${qCard(S.cur,S.qi+1,c.qs.length)}<div class="row"><button class="btn alt" id="cprev" ${S.qi?"":"disabled"}>Назад</button><button class="btn" id="cnext" ${S.picked===null?"disabled":""}>${S.qi+1<c.qs.length?"Следующий вопрос":"Следующий кейс"}</button></div>`}

/* ---------- пробный экзамен ---------- */
function newExam(train){const tasks=shuf([...shuf(TASKS).slice(0,5),...Array.from({length:5},()=>makeGen())]);
 const th=shuf([...FORMQ,...TQ]).slice(0,10);const ci=ri(0,CASES.length-1);
 EX={train,start:Date.now(),stage:"b1",t1:ri(0,TH.length-1),w1:"",ci,b2:[...tasks,...th].map(deal),a2:[],h2:[],i2:0,b3q:CASES[ci].qs.map((x,i)=>deal(CASEQ.find(q=>q.id===`c${ci}-${i}`))),a3:[],w3:"",ck1:[],ck3:[],end:null};saveEx()}
const mmss=ms=>{const s=Math.floor(ms/1000);return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`};
const STAGES=[["b1","Блок 1. Теория"],["b2","Блок 2. Тесты"],["b3","Блок 3. Кейс"],["res","Результат"]];
function exHead(){const st=EX.stage==="b3w"?"b3":EX.stage;return `<div class="exhead"><ol class="steps3">${STAGES.map(([k,l])=>`<li class="${k===st?"on":""}">${l}</li>`).join("")}</ol><span class="clock" id="clock">${mmss((EX.end||Date.now())-EX.start)}</span></div>`}
function scores(){const b2=Math.round(EX.b2.reduce((t,q,i)=>t+part(q,EX.a2[i]),0)*10)/10;const s1=Math.round(EX.ck1.filter(Boolean).length/TH[EX.t1].k.length*100);
 const c=CASES[EX.ci],mcq=EX.b3q.filter((q,i)=>EX.a3[i]===q.a).length/EX.b3q.length,wr=EX.ck3.filter(Boolean).length/c.k.length,s3=Math.round((mcq*0.4+wr*0.6)*100),s2=Math.round(b2/EX.b2.length*100);
 return{b2,s1,s2,s3,tot:Math.round((s1+s2+s3)/3)}}
function vExam(){
 if(!EX)return `<article class="card"><h2>Пробный экзамен по всем трём блокам</h2>
 <ol class="plan3"><li><b>Блок 1 — теория.</b> Случайный вопрос из 23, пишешь развёрнутый ответ. В конце сравниваешь с эталоном и отмечаешь по чек-листу, что раскрыл.</li><li><b>Блок 2 — 20 тестов.</b> 10 задач (из тестов и с новыми числами) и 10 теоретических вопросов из тестов семестра, в том числе с несколькими верными ответами (за них дают частичный балл). Ответы покажутся только в конце.</li><li><b>Блок 3 — кейс.</b> Случайный кейс: 2 тестовых вопроса и письменный разбор с самопроверкой.</li></ol>
 <p class="meta">Итог — среднее трёх блоков по 100-балльной шкале (веса блоков условно равные). Текст ответов сохраняется в браузере, если страница перезагрузится.</p>
 <label class="toggle"><input type="checkbox" id="extrain"> <span>Режим тренировки: разрешить подсказки (на настоящем экзамене их нет)</span></label>
 <div class="row"><span></span><button class="btn" id="exstart">Начать экзамен</button></div></article>`;
 const st=EX.stage;
 if(st==="b1"){const t=TH[EX.t1];return exHead()+`<article class="card"><span class="tag">Блок 1 · письменный ответ</span><h2>${esc(t.q)}</h2><p class="crit"><b>Что проверяют:</b> ${esc(t.crit)}</p>
  ${EX.train?`<details><summary>Подсказка: план ответа</summary><ol>${t.k.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></details>`:""}
  <textarea id="exw1" data-ex="w1" rows="14" placeholder="Определение, классификация, сравнение, формулы, пример…">${esc(EX.w1)}</textarea>
  <div class="row"><button class="btn alt" id="exquit">Прервать экзамен</button><button class="btn" id="exnext1">Перейти к блоку 2</button></div></article>`}
 if(st==="b2"){const q=EX.b2[EX.i2];const hint=EX.h2[EX.i2];return exHead()+`<article class="card"><div class="qhead"><span class="tag">Блок 2 · ${esc(q.t)}</span><span class="src">${q.ty==="formula"||q.ty==="theory"?"теория":"задача"}</span></div><div class="prog"><i style="width:${EX.i2/EX.b2.length*100}%"></i></div><div class="meta">Вопрос ${EX.i2+1} из ${EX.b2.length}</div><div class="qnav" aria-label="Переход к вопросу">${EX.b2.map((_,k)=>`<button class="qn${k===EX.i2?" cur":answered(EX.a2[k])?" done":""}" data-go="${k}" aria-label="Вопрос ${k+1}">${k+1}</button>`).join("")}</div><p class="q">${esc(q.q)}</p>
  ${q.multi?`<p class="multi">Несколько верных ответов — отметь все.</p>`:""}<div class="opts">${q.o.map((o,i)=>{const v=EX.a2[EX.i2],on=Array.isArray(v)?v.includes(i):v===i;return `<button class="opt${q.multi?" box":""}${on?" sel":""}" data-x="${i}"><b>${q.multi?(on?"✓":""):L[i]}</b><span>${esc(o)}</span></button>`}).join("")}</div>
  ${EX.train?(hint?`<div class="hintbox"><div class="lbl">Подсказка</div><p>${esc(q.h||"")}</p>${TY[q.ty]&&TY[q.ty].f?tex(TY[q.ty].f):""}</div>`:`<button class="link" id="exhint">Показать подсказку</button>`):""}
  <div class="row"><button class="btn alt" id="exprev" ${EX.i2?"":"disabled"}>Назад</button><span class="meta">Отвечено ${EX.a2.filter(answered).length} из ${EX.b2.length}</span><button class="btn" id="exnext2">${EX.i2+1<EX.b2.length?"Дальше":"К блоку 3"}</button></div></article>`}
 if(st==="b3"||st==="b3w"){const c=CASES[EX.ci];return exHead()+`<article class="card"><span class="tag">Блок 3 · кейс</span><h2>${esc(c.n)}</h2><p>${esc(c.s)}</p></article>
  ${EX.b3q.map((q,qi)=>`<article class="card"><p class="q">${qi+1}. ${esc(q.q)}</p><div class="opts">${q.o.map((o,i)=>`<button class="opt${EX.a3[qi]===i?" sel":""}" data-y="${qi}-${i}"><b>${L[i]}</b><span>${esc(o)}</span></button>`).join("")}</div>${EX.train?`<p class="meta">Подсказка: ${esc(q.h)}</p>`:""}</article>`).join("")}
  <article class="card"><div class="task"><b>Письменное задание:</b> ${esc(c.w)}</div>${EX.train?`<details><summary>Подсказка: что раскрыть</summary><ol>${c.k.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></details>`:""}
  <textarea id="exw3" data-ex="w3" rows="12" placeholder="Клиент и его цель → решение → обоснование → цифры → риски">${esc(EX.w3)}</textarea>
  <div class="row"><button class="btn alt" id="exback3">Назад к блоку 2</button><button class="btn" id="exfinish" ${EX.a3.filter(x=>x!==undefined&&x!==null).length<EX.b3q.length?"disabled":""}>Завершить экзамен</button></div></article>`}
 /* результат */
 const s=scores(),t=TH[EX.t1],c=CASES[EX.ci],tb=band(s.tot);
 return exHead()+`<article class="card result"><h2>Итог: ${s.tot} из 100</h2><p>${esc(tb[1])} — ${esc(tb[2])}</p>
  <div class="bars">${[["Блок 1. Теория",s.s1],["Блок 2. Тесты",s.s2],["Блок 3. Кейс",s.s3]].map(([l,v])=>`<div class="brow"><span>${l}</span><i><s style="width:${v}%"></s></i><b>${v}</b></div>`).join("")}</div>
  <p class="meta">Время: ${mmss(EX.end-EX.start)}. Блоки 1 и 3 оцениваются по твоим отметкам в чек-листах ниже — будь честен.</p></article>
  <article class="card"><span class="tag">Блок 1</span><h3>${esc(t.q)}</h3><div class="lbl">Твой ответ</div><p class="yours">${EX.w1?nl(EX.w1):"<i>Ответа нет</i>"}</p>
  <details><summary>Эталонный ответ</summary><div class="answer">${blocks(t.b)}</div></details>${checklist("ex1",t.k,EX.ck1)}</article>
  <article class="card"><span class="tag">Блок 2 · ${s.b2} из ${EX.b2.length}</span><div class="res">${EX.b2.map((q,i)=>{const ok=same(q,EX.a2[i]),pp=part(q,EX.a2[i]);const yours=Array.isArray(EX.a2[i])?EX.a2[i].map(k=>q.o[k]).join("; "):q.o[EX.a2[i]];return `<details class="${ok?"v":"x"}"><summary><b>${i+1}.</b> ${esc(q.t)} — ${ok?"верно":pp>0?"частично ("+Math.round(pp*100)+"%)":"ошибка"}${EX.h2[i]?" · с подсказкой":""}</summary><p class="q small">${esc(q.q)}</p>${ok?"":`<p>Твой ответ: ${esc(yours??"—")}</p>`}${solution(q,EX.a2[i])}</details>`}).join("")}</div></article>
  <article class="card"><span class="tag">Блок 3</span><h3>${esc(c.n)}</h3>${EX.b3q.map((q,i)=>`<details class="${EX.a3[i]===q.a?"v":"x"}"><summary>${esc(q.q)} — ${EX.a3[i]===q.a?"верно":"ошибка"}</summary>${solution(q,EX.a3[i])}</details>`).join("")}
  <div class="lbl">Твой разбор</div><p class="yours">${EX.w3?nl(EX.w3):"<i>Ответа нет</i>"}</p><details><summary>Эталонный разбор</summary><ol>${c.full.map(x=>`<li>${lab(x)}</li>`).join("")}</ol></details>${checklist("ex3",c.k,EX.ck3)}</article>
  <div class="row"><span></span><button class="btn" id="exnew">Новый экзамен</button></div>`}

/* ---------- рендер и события ---------- */
const VIEWS={test:vTest,gen:vGen,exam:vExam,theory:vTheory,cases:vCases,formulas:vFormulas};
function render(){document.querySelectorAll("#nav a").forEach(a=>a.setAttribute("aria-current",a.hash==="#"+S.view?"page":"false"));$("#app").innerHTML=VIEWS[S.view]()}
const reset=()=>{S.hist=[];S.qh=[];S.sel=[];S.cur=null;S.picked=null;S.sel=[];S.hint=false;S.pool=[];S.show=false;S.wopen=false};

$("#app").addEventListener("click",e=>{
 const a=e.target.closest("a[data-th],a[data-case]");if(a){if(a.dataset.th)S.ti=+a.dataset.th;if(a.dataset.case){S.ci=+a.dataset.case;S.qi=0}return}
 const b=e.target.closest("button");if(!b)return;const id=b.id,ds=b.dataset;
 if(ds.i!==undefined&&S.picked===null){const i=+ds.i;if(S.cur.multi){S.sel=S.sel.includes(i)?S.sel.filter(x=>x!==i):[...S.sel,i];return render()}S.picked=i;rec(S.cur,same(S.cur,i));return render()}
 if(id==="check"&&S.sel.length){S.picked=[...S.sel];rec(S.cur,same(S.cur,S.picked));return render()}
 if(ds.f){S.filter=ds.f;S.topic="";reset();return render()}
 if(ds.train){if(G[ds.train]){S.gkey=ds.train;S.view="gen";reset();if(location.hash!=="#gen")location.hash="#gen"}else{S.filter="all";S.topic=ds.train;reset()}render();scrollTo({top:0});return}
 if(ds.go!==undefined){EX.i2=+ds.go;saveEx();return render()}
 if(ds.x!==undefined){const q=EX.b2[EX.i2],i=+ds.x;if(q.multi){const v=Array.isArray(EX.a2[EX.i2])?EX.a2[EX.i2]:[];EX.a2[EX.i2]=v.includes(i)?v.filter(x=>x!==i):[...v,i]}else EX.a2[EX.i2]=i;saveEx();return render()}
 if(ds.y){const[qi,i]=ds.y.split("-").map(Number);EX.a3[qi]=i;saveEx();return render()}
 switch(id){
 case"hint":S.hint=true;break;
 case"next":case"skip":case"prev":{S.hist[S.i]={cur:S.cur,picked:S.picked,sel:S.sel,hint:S.hint};S.i+=id==="prev"?-1:1;const h=S.hist[S.i];if(h){S.cur=h.cur;S.picked=h.picked;S.sel=h.sel;S.hint=h.hint}else{S.cur=S.pool[S.i]?deal(S.pool[S.i]):false;S.picked=null;S.sel=[];S.hint=false}break}
 case"restart":reset();break;
 case"gnew":S.cur=deal(makeGen(S.gkey));S.picked=null;S.sel=[];S.hint=false;break;
 case"tnext":S.ti=(S.ti+1)%TH.length;S.show=false;break;
 case"tprev":S.ti=(S.ti+TH.length-1)%TH.length;S.show=false;break;
 case"tshow":case"cshow":S.show=!S.show;break;
 case"cnext":case"cprev":{S.qh[S.ci+"-"+S.qi]={cur:S.cur,picked:S.picked,sel:S.sel,hint:S.hint};if(id==="cprev")S.qi--;else if(S.qi+1<CASES[S.ci].qs.length)S.qi++;else{S.ci=(S.ci+1)%CASES.length;S.qi=0;S.show=false}const h=S.qh[S.ci+"-"+S.qi];if(h){S.cur=h.cur;S.picked=h.picked;S.sel=h.sel;S.hint=h.hint}else S.cur=null;break}
 case"exstart":newExam($("#extrain").checked);break;
 case"exquit":case"exnew":EX=null;saveEx();break;
 case"exnext1":EX.stage="b2";saveEx();break;
 case"exhint":EX.h2[EX.i2]=true;saveEx();break;
 case"exprev":EX.i2--;saveEx();break;
 case"exnext2":if(EX.i2+1<EX.b2.length)EX.i2++;else{const miss=EX.b2.map((_,k)=>k).filter(k=>!answered(EX.a2[k]));if(miss.length&&!confirm(`Без ответа: ${miss.map(k=>k+1).join(", ")}. Перейти к блоку 3?`)){EX.i2=miss[0];saveEx();break}EX.stage="b3"}saveEx();break;
 case"exback3":EX.stage="b2";saveEx();break;
 case"exfinish":EX.stage="res";EX.end=Date.now();saveEx();break;
 default:return}
 render();if(/^ex(next|prev|finish|start|back)/.test(id))scrollTo({top:0})});

$("#app").addEventListener("change",e=>{const t=e.target;
 if(t.id==="topic"){S.topic=t.value;reset()}else if(t.id==="gk"){S.gkey=t.value;S.cur=null}else if(t.id==="ts"){S.ti=+t.value;S.show=false}else if(t.id==="cs"){S.ci=+t.value;S.qi=0;S.show=false;S.cur=null}
 else if(t.dataset.ck){const k=t.dataset.ck,i=+t.dataset.k;if(k==="ex1")EX.ck1[i]=t.checked;else if(k==="ex3")EX.ck3[i]=t.checked;else{(S.write.ck[k]=S.write.ck[k]||[])[i]=t.checked}if(k.startsWith("ex"))saveEx()}
 else return;render()});
$("#app").addEventListener("input",e=>{const t=e.target;if(t.dataset.ex){EX[t.dataset.ex]=t.value;saveEx()}else if(t.dataset.w){S.write[t.dataset.w]=t.value}});
$("#app").addEventListener("toggle",e=>{if(e.target.id==="wd")S.wopen=e.target.open},true);

setInterval(()=>{const c=$("#clock");if(c&&EX&&!EX.end)c.textContent=mmss(Date.now()-EX.start)},1000);
const route=()=>{const h=location.hash.slice(1);const v=VIEWS[h]?h:"test";if(v!==S.view){S.view=v;reset()}render()};
addEventListener("hashchange",route);
addEventListener("claude:export",e=>e.detail.setRows("#app",ALL.map(q=>({"Тема":q.t,"Вопрос":q.q,"Ответ":q.o.slice(0,q.c||1).join("; "),"Решение":q.e}))));
window.addEventListener("katex-ready",()=>render());
route();
window.__check={BANK,EXTRA,CASEQ,G,makeGen,TH,CASES,TY,S,get EX(){return EX}};
}
