{
const TH=KF.TH, TK=KF.TASKS, QZ=KF.QUIZ, fx=KF.fx;
const $=s=>document.querySelector(s), app=$("#app");
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const nl=s=>esc(s).replace(/\n/g,"<br>");
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const R={pick:a=>a[Math.random()*a.length|0]};
const plain=s=>{const M={cdot:" · ",sum:"Σ ",sigma:"σ",alpha:"α",delta:"δ",beta:"β",approx:" ≈ ",qquad:"    ",quad:"  ",Rightarrow:" ⇒ ",left:"",right:"",bar:""};
 let t=s.replace(/\\[%,;]/g," ").replace(/\\(cdot|sum|sigma|alpha|delta|beta|approx|qquad|quad|Rightarrow|left|right)(?![a-zA-Z])/g,(m,w)=>M[w]);
 const g=x=>/^[\wА-яЁё.]+$/.test(x)?x:`(${x})`;
 for(let k=0;k<6;k++)t=t.replace(/\\text\{([^{}]*)\}/g,"$1").replace(/\\bar\{([^{}]*)\}/g,"$1").replace(/\\sqrt\{([^{}]*)\}/g,"√($1)").replace(/_\{([^{}]*)\}/g,"$1").replace(/\^\{([^{}]*)\}/g,"^$1").replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,(m,x,y)=>`${g(x)} / ${g(y)}`);
 return t.replace(/\\([a-zA-Z]+)/g,"$1").replace(/[{}_]/g,"").replace(/\s+/g," ").trim()};
const tex=s=>{try{if(window.katex)return katex.renderToString(s,{throwOnError:false,displayMode:true,strict:false})}catch(e){}return `<div class="plainf">${esc(plain(s))}</div>`};

/* хранилище */
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let ST=LS.get("kf",{task:{},quiz:{},th:{},notes:{},exams:[]});
const save=()=>LS.set("kf",ST);

/* числа */
const parseNum=s=>{if(s==null)return NaN;let t=String(s).trim().replace(/[\s\u00a0]/g,"").replace(/[$%]|тг|д\.е\.|млн|тыс\.?|ед\.?/gi,"");if(/,/.test(t)&&/\./.test(t))t=t.replace(/,/g,"");t=t.replace(",",".").replace("−","-");return t===""?NaN:Number(t)};
const okNum=(u,a)=>{if(!isFinite(u))return false;const tol=Math.max(Math.abs(a.v)*0.01,0.6*10**-a.d);if(Math.abs(u-a.v)<=tol)return true;if(a.u==="%"&&Math.abs(u*100-a.v)<=tol)return true;return false};

/* задачи */
const mkTask=t=>{let v=t.gen(R);if(t.init)v=t.init(v,R);const b=t.build(v);return{id:t.id,t,v,...b}};
const TBYID=Object.fromEntries(TK.map(t=>[t.id,t]));
const GROUPS=[
["Проценты, наращение и дисконтирование",["fv_quarter","fv_disc_quarter","pv_comp_disc","bill","bond_income","loan_equal"]],
["Эквивалентность ставок",["eq_simple_disc","eq_simple_comp"]],
["Инфляция и реальные ставки",["real_compound","disc_infl","fisher"]],
["Амортизация",["am_line","am_dbl","am_prod"]],
["Директ-костинг и маржинальный доход",["cvp_qty","cvp_price","cvp_var","md_fc"]],
["Стоимость капитала и ССК",["ke_new","ke_retained","kp_pref","kd_credit","kd_discbond","kd_sez","wacc_shares","wacc_bal"]],
["Дивиденды",["div_share"]],
["Риск",["sigma","cv"]],
["Инвестиционные проекты",["npv"]]];

/* состояние */
const S={view:"home",th:0,thShow:false,tk:null,tkIn:[],tkChecked:false,tkHint:false,tkSol:false,tkExp:"",tkSel:"",
 qz:{f:"all",pool:[],i:0,hist:[]}};
const crumbs={casino:"Котоказино",home:"Главная",theory:"Теория",tasks:"Задачи",formulas:"Формулы",quiz:"Тест по теории",exam:"Пробный экзамен"};

/* теория: блоки */
function blocks(b){return b.map(x=>{const [k,a,c]=x;
 if(k==="p")return `<p>${a}</p>`;
 if(k==="ul")return `<ul>${a.map(i=>`<li>${i}</li>`).join("")}</ul>`;
 if(k==="ol")return `<ol>${a.map(i=>`<li>${i}</li>`).join("")}</ol>`;
 if(k==="f")return `<div class="fbox">${tex(a)}</div>`;
 if(k==="ex")return `<p class="ex">${a}</p>`;
 if(k==="note")return `<p class="note">${a}</p>`;
 if(k==="t")return `<div class="scroll"><table class="stack"><thead><tr>${a.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${c.map(r=>`<tr>${r.map(d=>`<td>${esc(d)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
 return ""}).join("")}

const CRIT=[["Уровень понимания темы","Раскрыта суть понятия, причинно-следственные связи, нет ошибок"],["Критическое мышление","Сравнение подходов, плюсы и минусы, своё обоснование"],["Полнота теоретических сведений","Все элементы плана: определение, виды, формулы, пример"],["Культура речи, применение терминов","Точные термины, логичная структура, грамотность"],["Уровень формирования выводов","Чёткий вывод, связь с практикой компании"]];
const first=p=>{const m=p.match(/^.+?[.!?](?=\s|$)/);return m?m[0]:p};
const essay=i=>(KF.ES&&KF.ES[i]||[]).map(p=>`<p>${esc(p)}</p>`).join("");
const BAND=s=>s>=90?"Отлично":s>=70?"Хорошо":s>=50?"Удовлетворительно":"Неудовлетворительно";

function critForm(key,vals){vals=vals||[];return `<div class="critform" data-cf="${key}">${CRIT.map((c,i)=>`<label class="crow"><span><b>${i+1}. ${c[0]}</b><small>${c[1]}</small></span><select data-crit="${key}" data-ci="${i}" aria-label="${c[0]}"><option value="">—</option>${[20,18,16,14,12,10,8,5,0].map(n=>`<option ${vals[i]==n&&vals[i]!==""&&vals[i]!=null?"selected":""}>${n}</option>`).join("")}</select></label>`).join("")}
 <p class="selfscore">Итог: <b>${vals.filter(x=>x!==""&&x!=null).length?vals.reduce((s,x)=>s+(+x||0),0):"—"}</b> / 100 ${vals.filter(x=>x!==""&&x!=null).length===5?"· "+BAND(vals.reduce((s,x)=>s+(+x||0),0)):""}</p></div>`}

/* ---------- ГЛАВНАЯ ---------- */
function vHome(){const nT=Object.values(ST.task).filter(x=>x.ok).length,nQ=Object.values(ST.quiz).filter(x=>x.ok).length,nTh=Object.keys(ST.th).length;const last=ST.exams.slice(-1)[0];
return `<section class="card"><h2>Экзамен по корпоративным финансам</h2>
<p class="lead">Билет состоит из <b>одного теоретического вопроса</b> (из 30) и <b>одной задачи</b> (из ~30 типов). Максимум — 100 баллов.</p>
<div class="stats big"><div><span>40</span>баллов — теория</div><div><span>60</span>баллов — задача</div></div>
<div class="row" style="justify-content:flex-start"><a class="btn" href="#exam">Пробный экзамен</a><a class="btn alt" href="#tasks">Решать задачи</a><a class="btn alt" href="#theory">Учить теорию</a></div></section>
${window.KFC?KFC.homeCard():""}<section class="card"><h3>Как оценивают</h3>
<div class="lbl">Теоретический вопрос — 5 критериев по 20 баллов</div>
<div class="scroll"><table class="stack"><thead><tr><th>Критерий</th><th>Отлично</th><th>Хорошо</th><th>Удовл.</th><th>Неуд.</th></tr></thead><tbody>${CRIT.map(c=>`<tr><td>${c[0]}</td><td>18–20</td><td>14–17</td><td>10–13</td><td>0–9</td></tr>`).join("")}<tr><td><b>Итого</b></td><td><b>90–100</b></td><td><b>70–89</b></td><td><b>50–69</b></td><td><b>0–49</b></td></tr></tbody></table></div>
<div class="lbl">Задача — 100 баллов</div>
<ul><li><b>80 баллов</b> — правильное решение (формула, подстановка, ответ с единицами)</li><li><b>20 баллов</b> — обоснованный вывод и пояснение (в каждой задаче есть вопрос «Пояснить…» — его нельзя пропускать)</li></ul>
<p class="note">Итог экзамена: теория × 0,4 + задача × 0,6.</p></section>
<section class="card"><h3>Как отвечать на билет</h3>
<ol class="plan3"><li><b>Теория:</b> определение → классификация / состав → формулы → пример с цифрами → плюсы и минусы → вывод. Так закрываются все 5 критериев.</li><li><b>Задача:</b> «Дано» → формула → подстановка → ответ с единицами → пояснение теми словами, о которых спрашивают в условии.</li><li>Ответ в задаче округляй до 2 знаков, ставки пиши в %.</li></ol></section>
<section class="card"><h3>Твой прогресс</h3><div class="stats"><div><span>${nTh}/30</span>теория (самооценка)</div><div><span>${nT}/${TK.length}</span>типов задач решено</div><div><span>${nQ}</span>тест: верных</div><div><span>${last?last.total:"—"}</span>последний пробный</div></div>
<button class="link" id="reset">Сбросить прогресс</button></section>`}

/* ---------- ТЕОРИЯ ---------- */
function vTheory(){const i=S.th,t=TH[i],my=ST.th[i]||{};return `<section class="card"><div class="tools"><div class="sel"><span>Вопрос</span><select id="thsel" aria-label="Вопрос">${TH.map((x,k)=>`<option value="${k}" ${k===i?"selected":""}>${k+1}. ${esc(x.q.slice(0,70))}${x.q.length>70?"…":""}</option>`).join("")}</select></div><span class="meta">${i+1} из 30</span></div>
<h2 style="margin-top:14px">${i+1}. ${esc(t.q)}</h2>
<p class="crit"><b>Суть в одной фразе:</b> ${esc(t.gist)}</p>
<div class="lbl">План ответа (чек-лист)</div>
<div class="check">${t.k.map((x,k)=>`<label><input type="checkbox" data-thk="${k}" ${my.k&&my.k[k]?"checked":""}> <span>${esc(x)}</span></label>`).join("")}</div>
<details ${S.thShow?"open":""} id="thfull"><summary>Развёрнутый ответ — как писать на экзамене</summary><div class="answer essay">${essay(i)}</div></details>
<details id="thkey"><summary>Опорные фразы для запоминания</summary><p class="meta">Выучи первую фразу каждого абзаца — остальное легко развернуть своими словами.</p><ol class="keyph">${(KF.ES&&KF.ES[i]||[]).map(p=>`<li>${esc(first(p))}</li>`).join("")}</ol></details>
<details id="thconsp"><summary>Конспект: таблицы, схемы и формулы</summary><div class="answer">${blocks(t.b)}<p class="ex"><b>Вывод.</b> ${esc(t.concl)}</p><p class="meta">Ключевые термины: ${t.terms.map(x=>`<span class="term">${esc(x)}</span>`).join(" ")}</p></div></details>
<div class="row"><button class="btn alt" data-th="${i-1}" ${i?"":"disabled"}>← Назад</button><button class="btn alt" data-th="${i+1}" ${i<29?"":"disabled"}>Дальше →</button></div></section>
<section class="card"><h3>Напиши ответ сам</h3><p class="meta">Закрой полный ответ, напиши по плану, потом сравни и оцени себя по критериям экзамена.</p>
<textarea id="thnote" rows="9" placeholder="Определение… Виды… Формулы… Пример… Вывод…">${esc(ST.notes[i]||"")}</textarea>
<div class="lbl">Самооценка по критериям</div>${critForm("th"+i,my.c)}</section>`}

/* ---------- ЗАДАЧИ ---------- */
function taskCard(T,opt){opt=opt||{};const ch=opt.checked,ins=opt.inputs||[];const res=T.ans.map((a,k)=>okNum(parseNum(ins[k]),a));const allOk=res.every(Boolean);
return `<div class="task"><p class="q" style="margin:0">${esc(T.cond)}</p>${T.choice?`<p class="meta" style="margin:6px 0 0">Кроме чисел, в ответе нужен вывод: какой вариант выбрать.</p>`:""}</div>
<div class="ansgrid">${T.ans.map((a,k)=>`<label class="ansf ${ch?(res[k]?"good":"wrong"):""}"><span>${esc(a.l)}${a.u?`, ${esc(a.u)}`:""}</span><input inputmode="decimal" autocomplete="off" data-in="${k}" value="${esc(ins[k]??"")}" ${ch?"readonly":""} placeholder="ответ">${ch?`<em>${res[k]?"✓":"✗ "+fx(a.v,a.d)}</em>`:""}</label>`).join("")}</div>
${opt.exam?"":`<label class="lbl" for="tkexp">Пояснение (на экзамене — 20 баллов)</label><textarea id="tkexp" rows="3" placeholder="Что означает показатель, как называется действие, вывод…">${esc(opt.exp||"")}</textarea>`}
${opt.hint&&!ch?`<div class="hintbox"><p class="lbl">Подсказка — формула</p>${tex(T.f)}</div>`:""}
${ch?solution(T,allOk,res):""}`}
function solution(T,ok,res){const n=res.filter(Boolean).length;return `<div class="sol ${ok?"":"poor"}"><p class="verdict">${ok?"Верно":n?"Частично верно":"Неверно"} — ${T.ans.map(a=>`${esc(a.l)}: <b>${fx(a.v,a.d)}${a.u?" "+esc(a.u):""}</b>`).join("; ")}${T.choice?`; вывод: <b>${esc(T.choice)}</b>`:""}</p>
<div class="lbl">Формула</div><div class="fbox">${tex(T.f)}</div>
<div class="lbl">Решение по шагам</div><ol class="steps">${T.steps.map(s=>`<li>${esc(s)}</li>`).join("")}</ol>
<div class="lbl">Пояснение и вывод (20 баллов)</div><p>${esc(T.t.exp)}</p>
<div class="lbl">Что обязательно сказать</div><ul>${T.t.ek.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
<p class="meta">Тема для повторения: <button class="link" data-goth="${T.t.th-1}">вопрос ${T.t.th}. ${esc(TH[T.t.th-1].q.slice(0,60))}…</button></p></div>`}
function vTasks(){if(!S.tk)S.tk=mkTask(TK[0]);const T=S.tk;const st=ST.task;
return `<div class="grid"><section class="card"><div class="tools"><div class="sel"><span>Тип задачи</span><select id="tksel" aria-label="Тип задачи">${GROUPS.map(g=>`<optgroup label="${esc(g[0])}">${g[1].map(id=>`<option value="${id}" ${id===T.id?"selected":""}>${st[id]&&st[id].ok?"✓ ":""}${esc(TBYID[id].n)}</option>`).join("")}</optgroup>`).join("")}</select></div><button class="btn alt" id="tkrand">🎲 Случайная</button></div>
<p class="tag" style="margin-top:12px">${esc(T.t.n)}</p>
${taskCard(T,{checked:S.tkChecked,inputs:S.tkIn,hint:S.tkHint,exp:S.tkExp})}
<div class="row">${S.tkChecked?`<button class="btn alt" id="tkagain">Те же числа заново</button><button class="btn" id="tknew">Новые числа →</button>`:`<button class="btn alt" id="tkhint">${S.tkHint?"Скрыть формулу":"Подсказка"}</button><button class="btn alt" id="tkgive">Показать решение</button><button class="btn" id="tkcheck">Проверить</button>`}</div>
<p class="meta">Числа каждый раз новые — условие то же, что в экзаменационном списке. Ответы принимаются с точностью ±1%; можно писать «12,5», «12.5» или «12,5%».</p></section>
<aside class="side"><section class="card"><h3>Все типы задач</h3>${GROUPS.map(g=>`<div class="lbl">${esc(g[0])}</div>${g[1].map(id=>`<button class="wrow" data-tk="${id}"><span>${st[id]&&st[id].ok?"✓ ":""}${esc(TBYID[id].n)}</span></button>`).join("")}`).join("")}</section></aside></div>`}

/* ---------- ФОРМУЛЫ ---------- */
const EXTRA_F=[["Операционный анализ",[["Точка безубыточности, шт.",String.raw`Q^*=\frac{FC}{p-v}`],["Сила операционного рычага",String.raw`СОР=\frac{МД}{Прибыль}`],["Запас прочности",String.raw`ЗП=\frac{Выручка-Порог}{Выручка}`]]],
["Эффективность ресурсов",[["Фондоотдача",String.raw`ФО=\frac{Выручка}{ОФ_{ср}}`],["Оборачиваемость ОК",String.raw`К_{об}=\frac{Выручка}{ОК_{ср}};\;Д=\frac{360}{К_{об}}`],["ROE (Дюпон)",String.raw`ROE=\frac{ЧП}{В}\cdot\frac{В}{А}\cdot\frac{А}{СК}`]]],
["Финансовая устойчивость",[["Коэффициент автономии",String.raw`К_а=\frac{СК}{Валюта\ баланса}\ge 0{,}5`],["СОС",String.raw`СОС=СК-ВА`],["Финансовый рычаг",String.raw`ЭФР=(1-T)(ROA-i)\frac{ЗК}{СК}`]]],
["Риск и доходность",[["CAPM",String.raw`k=R_f+\beta(R_m-R_f)`],["Эффективная ставка",String.raw`i_{эф}=\left(1+\frac{j}{m}\right)^m-1`]]]];
function vFormulas(){return `<section class="card"><h2>Шпаргалка формул</h2><p class="lead">Все формулы для экзаменационных задач, сгруппированы по темам. Нажми «Решить», чтобы потренировать задачу с новыми числами.</p></section>
${GROUPS.map(g=>`<section class="card"><h3>${esc(g[0])}</h3><div class="fgrid">${g[1].map(id=>{const t=TBYID[id];const T=mkTask(t);return `<div class="fcard"><p><b>${esc(t.n)}</b></p>${tex(T.f)}<button class="btn alt" data-tk="${id}">Решить</button></div>`}).join("")}</div></section>`).join("")}
${EXTRA_F.map(g=>`<section class="card"><h3>${esc(g[0])} <span class="meta">(для теории)</span></h3><div class="fgrid">${g[1].map(f=>`<div class="fcard"><p><b>${esc(f[0])}</b></p>${tex(f[1])}</div>`).join("")}</div></section>`).join("")}`}

/* ---------- ТЕСТ ПО ТЕОРИИ ---------- */
const deal=q=>{const ord=shuf(q[2].map((_,i)=>i));return{th:q[0],q:q[1],o:ord.map(i=>q[2][i]),a:ord.indexOf(0),e:q[3],key:q[1]}};
function qzPool(){const f=S.qz.f;let p=QZ;if(f==="wrong")p=QZ.filter(q=>ST.quiz[q[1]]&&!ST.quiz[q[1]].ok);else if(f!=="all"){const [a,b]=f.split("-").map(Number);p=QZ.filter(q=>q[0]>=a&&q[0]<=b)}return shuf(p).map(deal)}
function vQuiz(){const Q=S.qz;if(!Q.pool.length&&!Q.empty){Q.pool=qzPool();Q.i=0;Q.hist=[];Q.empty=!Q.pool.length}
const F=[["all","Все"],["1-6","Вопросы 1–6"],["7-15","7–15"],["16-23","16–23"],["24-30","24–30"],["wrong","Мои ошибки"]];
const head=`<section class="card"><div class="chips">${F.map(f=>`<button class="chip" data-qf="${f[0]}" aria-pressed="${Q.f===f[0]}">${f[1]}</button>`).join("")}</div></section>`;
if(Q.empty)return head+`<section class="card"><p>Здесь пока пусто${Q.f==="wrong"?" — ошибок нет 🎉":""}.</p></section>`;
if(Q.i>=Q.pool.length){const ok=Q.hist.filter(h=>h&&h.p===h.q.a).length;return head+`<section class="card result"><h2>${ok} из ${Q.pool.length}</h2><p class="lead">Тест пройден. Ошибки попадут в фильтр «Мои ошибки».</p><div class="row" style="justify-content:flex-start"><button class="btn" id="qzrestart">Ещё раз</button></div></section>`}
const h=Q.hist[Q.i]||(Q.hist[Q.i]={q:Q.pool[Q.i],p:null});const q=h.q,done=h.p!==null;
return head+`<section class="card"><div class="qhead"><span class="tag">Вопрос программы №${q.th}</span><span class="meta">${Q.i+1} из ${Q.pool.length}</span></div><div class="prog"><i style="width:${(Q.i)/Q.pool.length*100}%"></i></div>
<p class="q">${esc(q.q)}</p><div class="opts">${q.o.map((o,k)=>`<button class="opt${done?(k===q.a?" ok":k===h.p?" bad":""):""}" data-qo="${k}" ${done?"disabled":""}><b>${"АБВГД"[k]}</b><span>${esc(o)}</span></button>`).join("")}</div>
${done?`<div class="sol ${h.p===q.a?"":"poor"}"><p class="verdict">${h.p===q.a?"Верно":"Неверно"} — ${esc(q.o[q.a])}</p><p>${esc(q.e)}</p><button class="link" data-goth="${q.th-1}">Открыть вопрос ${q.th} в теории</button></div>`:""}
<div class="row"><button class="btn alt" id="qzprev" ${Q.i?"":"disabled"}>← Назад</button><button class="btn" id="qznext" ${done?"":"disabled"}>${Q.i+1<Q.pool.length?"Дальше →":"Итог"}</button></div></section>`}

/* ---------- ПРОБНЫЙ ЭКЗАМЕН ---------- */
let EX=LS.get("kf-exam",null);const saveEx=()=>LS.set("kf-exam",EX);
const exTask=()=>{if(!EX.task)return null;const t=TBYID[EX.task.id];const b=t.build(EX.task.v);return{id:t.id,t,v:EX.task.v,...b}};
function startExam(){const t=R.pick(TK);const T=mkTask(t);EX={stage:"go",th:Math.random()*30|0,task:{id:t.id,v:T.v},thText:"",tkIn:[],tkExp:"",start:Date.now(),mins:EX&&EX.mins||90,thCrit:[],ek:[]};saveEx()}
function clock(){if(!EX||!EX.start||EX.stage==="res"||EX.stage==="grade")return"";const left=EX.mins*60-((Date.now()-EX.start)/1000|0);const m=Math.max(0,left)/60|0,s=Math.max(0,left)%60;return `<span class="clock" id="clock">${left<=0?"Время вышло":`${m}:${String(s).padStart(2,"0")}`}</span>`}
function vExam(){if(!EX||!EX.stage||EX.stage==="intro")return `<section class="card"><h2>Пробный экзамен</h2><p class="lead">Как на настоящем экзамене: случайный теоретический вопрос из 30 и случайная задача. Пишешь ответы, затем проверка: задача проверяется автоматически, теорию оцениваешь сам по 5 критериям, сравнивая с эталоном.</p>
<ul><li>Теория — 40% итоговой оценки, задача — 60%.</li><li>Подсказок нет. Таймер можно выбрать.</li><li>Прогресс сохраняется, можно закрыть страницу и вернуться.</li></ul>
<div class="sel"><span>Время</span><select id="exmins">${[45,60,90,120].map(m=>`<option ${m===(EX&&EX.mins||90)?"selected":""} value="${m}">${m} минут</option>`).join("")}</select></div>
<div class="row" style="justify-content:flex-start"><button class="btn" id="exstart">Начать экзамен</button></div></section>`;
const T=exTask(),th=TH[EX.th];
const steps=`<ul class="steps3">${[["go","Ответы"],["grade","Проверка"],["res","Результат"]].map(s=>`<li class="${EX.stage===s[0]?"on":""}">${s[1]}</li>`).join("")}</ul>`;
if(EX.stage==="go")return `<section class="card"><div class="exhead">${steps}${clock()}</div></section>
<section class="card"><p class="tag">Вопрос 1 · Теория · 40 баллов</p><h3>${esc(th.q)}</h3><textarea id="exth" rows="12" placeholder="Пиши развёрнуто: определение, виды, формулы, пример, вывод">${esc(EX.thText)}</textarea><p class="meta">${(EX.thText||"").trim().split(/\s+/).filter(Boolean).length} слов</p></section>
<section class="card"><p class="tag">Вопрос 2 · Задача · 60 баллов</p>${taskCard(T,{exam:true,inputs:EX.tkIn})}<label class="lbl" for="exexp">Пояснение и вывод (20 баллов из 100 за задачу)</label><textarea id="exexp" rows="4" placeholder="Ответь на вопрос «Пояснить…» из условия">${esc(EX.tkExp)}</textarea>
<div class="row"><button class="link" id="exquit">Прервать экзамен</button><button class="btn" id="exfinish">Сдать работу</button></div></section>`;
const res=T.ans.map((a,k)=>okNum(parseNum(EX.tkIn[k]),a)),sol=Math.round(80*res.filter(Boolean).length/res.length),ekS=Math.round(20*EX.ek.filter(Boolean).length/T.t.ek.length);
const crit=EX.thCrit,thS=crit.filter(x=>x!==""&&x!=null).length===5?crit.reduce((s,x)=>s+(+x),0):null,tkS=sol+ekS;
if(EX.stage==="grade")return `<section class="card"><div class="exhead">${steps}</div></section>
<section class="card"><p class="tag">Задача · проверка</p>${taskCard(T,{exam:true,checked:true,inputs:EX.tkIn})}
<div class="lbl">Твоё пояснение</div><p class="crit">${nl(EX.tkExp)||"— (пусто)"}</p>
<div class="lbl">Отметь, что из обязательного есть в твоём пояснении (20 баллов)</div><div class="check">${T.t.ek.map((x,k)=>`<label><input type="checkbox" data-ek="${k}" ${EX.ek[k]?"checked":""}> <span>${esc(x)}</span></label>`).join("")}</div>
<p class="selfscore">Задача: решение <b>${sol}</b>/80 + пояснение <b>${ekS}</b>/20 = <b>${tkS}</b>/100</p></section>
<section class="card"><p class="tag">Теория · самооценка</p><h3>${esc(th.q)}</h3><div class="lbl">Твой ответ</div><p class="crit">${nl(EX.thText)||"— (пусто)"}</p>
<details><summary>Эталонный ответ (текст)</summary><div class="answer essay">${essay(EX.th)}</div></details><details><summary>Конспект с таблицами и формулами</summary><div class="answer">${blocks(th.b)}<p class="ex"><b>Вывод.</b> ${esc(th.concl)}</p></div></details>
<div class="lbl">Чек-лист эталона</div><ul>${th.k.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
<div class="lbl">Поставь баллы по каждому критерию (честно 🙂)</div>${critForm("ex",crit)}
<div class="row"><span></span><button class="btn" id="exres" ${thS===null?"disabled":""}>Показать итог</button></div></section>`;
const total=Math.round(thS*0.4+tkS*0.6);
return `<section class="card result"><div class="exhead">${steps}</div><h2>${total} / 100 · ${BAND(total)}</h2>
<div class="bars"><div class="brow"><span>Теория (×0,4)</span><i><s style="width:${thS}%"></s></i><b>${thS}</b></div><div class="brow"><span>Задача (×0,6)</span><i><s style="width:${tkS}%"></s></i><b>${tkS}</b></div></div>
<p class="meta">Задача: решение ${sol}/80, пояснение ${ekS}/20. ${sol<80?`Разбери тип «${esc(T.t.n)}» во вкладке «Задачи».`:""} ${thS<70?`Повтори вопрос ${EX.th+1} в «Теории».`:""}</p>
<div class="row" style="justify-content:flex-start"><button class="btn" id="exnew">Новый билет</button><button class="btn alt" data-goth="${EX.th}">Вопрос в теории</button><button class="btn alt" data-tk="${T.id}">Задача в тренажёре</button></div>
${ST.exams.length>1?`<div class="lbl">История попыток</div><p class="meta">${ST.exams.slice(-8).map(e=>e.total).join(" · ")}</p>`:""}</section>`}

/* ---------- РЕНДЕР ---------- */
function render(){const v=S.view;document.querySelectorAll("#nav a").forEach(a=>a.setAttribute("aria-current",a.getAttribute("href")==="#"+v?"page":"false"));
app.innerHTML=v==="casino"&&KF.casinoView?KF.casinoView():v==="theory"?vTheory():v==="tasks"?vTasks():v==="formulas"?vFormulas():v==="quiz"?vQuiz():v==="exam"?vExam():vHome();
document.title=(crumbs[v]||"Главная")+" · Тренажёр КФ"}
function route(){const h=location.hash.slice(1)||"home";S.view=crumbs[h]?h:"home";render();window.scrollTo(0,0)}
addEventListener("hashchange",route);
const go=v=>{if(location.hash==="#"+v){S.view=v;render();scrollTo(0,0)}else location.hash=v};
const setTask=id=>{S.tk=mkTask(TBYID[id]);S.tkIn=[];S.tkChecked=false;S.tkHint=false;S.tkExp=""};
const readIns=()=>[...app.querySelectorAll("[data-in]")].map(e=>e.value);

app.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const id=b.id,ds=b.dataset;
 if(id==="reset"){if(confirm("Сбросить весь прогресс?")){ST={task:{},quiz:{},th:{},notes:{},exams:[]};save();render()}return}
 if(ds.th!==undefined){S.th=+ds.th;S.thShow=false;render();scrollTo(0,0);return}
 if(ds.goth!==undefined){S.th=+ds.goth;S.thShow=true;go("theory");return}
 if(ds.tk){setTask(ds.tk);go("tasks");return}
 if(id==="tkrand"){setTask(R.pick(TK).id);return render()}
 if(id==="tkhint"){S.tkIn=readIns();S.tkHint=!S.tkHint;return render()}
 if(id==="tkcheck"||id==="tkgive"){S.tkIn=readIns();S.tkExp=($("#tkexp")||{}).value||S.tkExp;S.tkChecked=true;const ok=S.tk.ans.every((a,k)=>okNum(parseNum(S.tkIn[k]),a));if(id==="tkcheck"){ST.task[S.tk.id]=ST.task[S.tk.id]||{n:0,ok:0};ST.task[S.tk.id].n++;if(ok)ST.task[S.tk.id].ok++;save();const part=S.tk.ans.some((a,k)=>okNum(parseNum(S.tkIn[k]),a));if(window.KFC)KFC.add(ok?20:part?5:0,ok?"верная задача":"частично")}return render()}
 if(id==="tknew"){setTask(S.tk.id);return render()}
 if(id==="tkagain"){S.tkIn=[];S.tkChecked=false;S.tkHint=false;return render()}
 if(ds.qf){S.qz={f:ds.qf,pool:[],i:0,hist:[]};return render()}
 if(ds.qo!==undefined){const h=S.qz.hist[S.qz.i];if(h.p!==null)return;h.p=+ds.qo;ST.quiz[h.q.key]={ok:h.p===h.q.a};save();if(h.p===h.q.a&&window.KFC)KFC.add(5,"тест");return render()}
 if(id==="qznext"){S.qz.i++;return render()}
 if(id==="qzprev"){S.qz.i--;return render()}
 if(id==="qzrestart"){S.qz={f:S.qz.f,pool:[],i:0,hist:[]};return render()}
 if(id==="exstart"){const m=+($("#exmins")||{}).value||90;EX={mins:m};startExam();EX.mins=m;saveEx();return render()}
 if(id==="exquit"){if(confirm("Прервать экзамен? Ответы не сохранятся.")){EX={stage:"intro",mins:EX.mins};saveEx();render()}return}
 if(id==="exfinish"){EX.thText=$("#exth").value;EX.tkExp=$("#exexp").value;EX.tkIn=readIns();const empty=!EX.thText.trim()||EX.tkIn.some(x=>!String(x).trim());if(empty&&!confirm("Не все поля заполнены. Сдать работу?"))return;EX.stage="grade";EX.ek=[];EX.thCrit=[];saveEx();render();scrollTo(0,0);return}
 if(id==="exres"){const T=exTask();const res=T.ans.map((a,k)=>okNum(parseNum(EX.tkIn[k]),a));const sol=Math.round(80*res.filter(Boolean).length/res.length),ekS=Math.round(20*EX.ek.filter(Boolean).length/T.t.ek.length),thS=EX.thCrit.reduce((s,x)=>s+(+x),0);EX.stage="res";const tot=Math.round(thS*0.4+(sol+ekS)*0.6);ST.exams.push({total:tot,th:EX.th,task:EX.task.id,d:Date.now()});save();if(window.KFC)KFC.add(tot,"пробный экзамен");saveEx();render();scrollTo(0,0);return}
 if(id==="exnew"){const m=EX.mins;startExam();EX.mins=m;saveEx();render();scrollTo(0,0);return}
});
app.addEventListener("change",e=>{const t=e.target;
 if(t.id==="thsel"){S.th=+t.value;S.thShow=false;return render()}
 if(t.id==="tksel"){setTask(t.value);return render()}
 if(t.dataset.thk!==undefined){const m=ST.th[S.th]=ST.th[S.th]||{};m.k=m.k||[];m.k[+t.dataset.thk]=t.checked;save();return}
 if(t.dataset.crit){const key=t.dataset.crit,ci=+t.dataset.ci;if(key==="ex"){EX.thCrit[ci]=t.value;saveEx()}else{const i=+key.slice(2);const m=ST.th[i]=ST.th[i]||{};m.c=m.c||[];m.c[ci]=t.value;if(!m.paid&&m.c.filter(x=>x!==""&&x!=null).length===5){m.paid=1;if(window.KFC)KFC.add(30,"теория")}save()}const scroll=scrollY;render();scrollTo(0,scroll);return}
 if(t.dataset.ek!==undefined){EX.ek[+t.dataset.ek]=t.checked;saveEx();const scroll=scrollY;render();scrollTo(0,scroll);return}
});
app.addEventListener("input",e=>{const t=e.target;
 if(t.id==="thnote"){ST.notes[S.th]=t.value;save()}
 if(t.id==="tkexp")S.tkExp=t.value;
 if(EX&&EX.stage==="go"){if(t.id==="exth"){EX.thText=t.value;const m=t.nextElementSibling;if(m)m.textContent=t.value.trim().split(/\s+/).filter(Boolean).length+" слов"}if(t.id==="exexp")EX.tkExp=t.value;if(t.dataset.in!==undefined){EX.tkIn=readIns()}saveEx()}
});
app.addEventListener("toggle",e=>{if(e.target.id==="thfull")S.thShow=e.target.open},true);
setInterval(()=>{const c=$("#clock");if(c)c.outerHTML=clock()},1000);
addEventListener("katex-ready",()=>{const y=scrollY;render();scrollTo(0,y)});
window.__kf={S,TK,TH,QZ,mkTask,okNum,parseNum,render};
route();
}
