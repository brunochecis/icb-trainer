/* Котик-поддержка: реакции, серии, ачивки, котик-таймер, факты, конфетти из лапок */
(function(){
var H=document.documentElement,B=document.getElementById("buddy"),say=B.querySelector(".say"),app=document.getElementById("app"),t;
var off=function(){return H.classList.contains("nocats")};
var pick=function(a){return a[Math.random()*a.length|0]};
var LS={get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

var GOOD=["красава 🔥","мур, верно","летник отменяется","препод в шоке","голова!","так держать, бро","вот это уровень","+1 к стипендии"];
var BAD=["мяу. не то","ничего, разбери решение","посмотри формулу и попробуй ещё","ошибка — это тоже опыт","бро, спокойно, ещё раз"];
var IDLE=["я слежу 👀","одну задачку, а?","мяу","пояснение = 20 баллов, помни","решай давай","я в тебя верю"];
var SUPPORT=["Ты уже сделал больше, чем вчера. Это и есть прогресс.","Не надо знать всё. Надо знать план ответа и формулу — остальное додумаешь.","Даже если сейчас не получается — через пару задач щёлкнет. Проверено котиками.","Выдохни. 10 минут фокуса лучше часа паники.","Ты справишься. А если нет — я всё равно буду рядом и мурчать.","Каждая решённая задача — минус одна причина волноваться на экзамене.","Сделай перерыв, попей воды, погладь кота (меня можно).","Помни: на экзамене одна задача и один вопрос. Это не страшно.","Ты умнее, чем думаешь в 2 часа ночи.","Маленькими шагами. Одна формула за раз."];
var FACTS=["Реальная ставка: (1 + i)/(1 + α) − 1 — формула Фишера.","Номинальная ставка под инфляцию: (1 + i)(1 + α) − 1.","ССК = доля СК × цена СК + доля ЗК × цена ЗК.","Цена кредита = проценты × (1 − T) / (кредит − расходы).","В СЭЗ нет КПН → нет налогового щита → (1 − T) не умножаем.","Модель Гордона: k = D₁/P + g, где D₁ = D₀ × индекс роста.","Новые акции: k = D₁ / (цена за вычетом затрат на эмиссию) + g.","Маржинальный доход = выручка − переменные затраты.","Прибыль = МД − постоянные затраты.","Точка безубыточности = постоянные / (цена − переменные на ед.).","Равномерная амортизация: (C₀ − L) / n, в месяц — делим на 12.","Уменьшающийся остаток: норма × остаточная стоимость.","Производственный метод: (C₀ − L) / общий пробег × фактический пробег.","Ежеквартально: S = P(1 + j/4)^(4n) — больше, чем ежегодно.","Учётная ставка: P = S(1 − d)ⁿ — это дисконтирование.","Простая ↔ учётная: i = d / (1 − n·d).","CV = σ / доходность. Меньше CV — лучше бумага.","σ = √Σp(r − r̄)². Чем больше σ, тем выше риск.","NPV > 0 — проект принимаем.","Вексель: дисконт = S × d × t / K, владелец получает S − D.","Равные доли: срочная уплата = D/n + проценты на остаток.","Коэффициент автономии ≥ 0,5 — компания устойчива.","Признак банкротства в РК: неплатёжеспособность более 3 месяцев.","Пояснение в задаче стоит 20 баллов — не пропускай «Пояснить…»."];
var NIGHT=["уже ночь, бро. Сон — тоже подготовка 😴","мозг ночью запоминает хуже, иди поспи","последняя задача и спать, договорились?"];

function talk(s,ms){if(off())return;say.textContent=s;B.classList.add("talk");clearTimeout(t);t=setTimeout(function(){B.classList.remove("talk")},ms||3000)}

/* меню котика */
var menu=document.createElement("div");menu.className="catmenu";menu.hidden=true;menu.innerHTML='<button data-cm="sup">💛 Поддержи меня</button><button data-cm="fact">📌 Подкинь формулу</button><button data-cm="timer">⏱ Котик-таймер 25 мин</button><button data-cm="ach">🏆 Мои ачивки</button>';
B.appendChild(menu);
B.querySelector("svg").onclick=function(e){e.stopPropagation();menu.hidden=!menu.hidden;B.classList.remove("talk")};
say.onclick=function(){B.classList.remove("talk")};
document.addEventListener("click",function(e){if(!B.contains(e.target))menu.hidden=true});
menu.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;menu.hidden=true;var c=b.dataset.cm;
 if(c==="sup")talk(pick(SUPPORT),6000);
 if(c==="fact")talk(pick(FACTS),7000);
 if(c==="timer")startTimer();
 if(c==="ach")showAch()});

/* серии ответов */
var streak=0,miss=0,lastKey="";
new MutationObserver(function(){if(off())return;var inExam=location.hash.indexOf("exam")>=0;
 var v=!inExam&&document.querySelector("#app .verdict");
 if(v&&!v.dataset.seen){v.dataset.seen=1;var tx=v.textContent.trim();var q=document.querySelector("#app .q");var key=tx+"|"+(q?q.textContent.slice(0,120):"");if(key===lastKey)return;lastKey=key;
  if(/^Верно/.test(tx)){streak++;miss=0;
   if(streak===3)talk("3 подряд! 🔥 ты в потоке",3500);
   else if(streak===5){talk("5 подряд!! котик аплодирует 👏",4000);paws(24)}
   else if(streak===10){talk("10 ПОДРЯД. ты вообще человек? 🏆",5000);paws(40)}
   else talk(pick(GOOD));}
  else if(/^Неверно|^Частично/.test(tx)){streak=0;miss++;
   talk(miss>=3?"Три мимо — это нормально. Открой шаги решения, потом «Те же числа заново» 💛":pick(BAD),miss>=3?6000:3000);if(miss>=3)miss=0}}
 var r=document.querySelector("#app .result h2");
 if(r&&!r.dataset.seen&&inExam){r.dataset.seen=1;var rk=r.textContent+(LS.get("kf",{exams:[]}).exams||[]).length;if(rk===lastKey)return;lastKey=rk;var n=parseInt(r.textContent,10);
  if(n>=90){talk("ОТЛИЧНО! котик гордится тобой 🎉",6000);paws(60)}
  else if(n>=70){talk("Хорошо! Ещё чуть-чуть до отлично 💪",5000);paws(20)}
  else if(n>=50)talk("Сдал бы! Посмотри, где потерял баллы, и ещё билет",5000);
  else talk("Ничего страшного, это тренировка. Разбери ошибки — и ещё раз 💛",6000)}
 checkAch()}).observe(app,{childList:true,subtree:true});

/* лапки-конфетти */
function paws(n){if(off()||matchMedia("(prefers-reduced-motion: reduce)").matches)return;var box=document.createElement("div");box.className="paws";for(var i=0;i<n;i++){var p=document.createElement("span");p.textContent=pick(["🐾","🐾","🐾","⭐","💛"]);p.style.left=Math.random()*100+"vw";p.style.animationDelay=(Math.random()*.8).toFixed(2)+"s";p.style.fontSize=(16+Math.random()*18|0)+"px";p.style.setProperty("--x",(Math.random()*80-40|0)+"px");box.appendChild(p)}document.body.appendChild(box);setTimeout(function(){box.remove()},3200)}

/* ачивки */
var ACH=[["first","Первая решённая задача","🐣"],["t10","10 типов задач решены","🧮"],["tall","Все 30 типов задач","🏅"],["q20","20 верных ответов в тесте","📚"],["th10","10 вопросов теории с самооценкой","🎓"],["thall","Вся теория (30 вопросов)","🧠"],["ex1","Первый пробный экзамен","📝"],["ex90","Пробный экзамен на 90+","🏆"],["night","Учёба после полуночи","🌙"],["timer","Завершён котик-таймер","⏱"]];
var got=LS.get("kf-ach",{});
function stats(){var s=LS.get("kf",{task:{},quiz:{},th:{},exams:[]});var tk=0,q=0,th=0;for(var k in s.task)if(s.task[k].ok)tk++;for(var k2 in s.quiz)if(s.quiz[k2].ok)q++;for(var k3 in s.th){var c=s.th[k3].c||[];if(c.filter(function(x){return x!==""&&x!=null}).length===5)th++}var ex=s.exams||[];return{tk:tk,q:q,th:th,ex:ex.length,best:ex.reduce(function(m,e){return Math.max(m,e.total)},0)}}
function unlock(id){if(got[id])return;got[id]=Date.now();LS.set("kf-ach",got);var a=ACH.find(function(x){return x[0]===id});toast(a[2]+" Ачивка: "+a[1]);paws(14)}
function checkAch(){var s=stats();if(s.tk>=1)unlock("first");if(s.tk>=10)unlock("t10");if(s.tk>=30)unlock("tall");if(s.q>=20)unlock("q20");if(s.th>=10)unlock("th10");if(s.th>=30)unlock("thall");if(s.ex>=1)unlock("ex1");if(s.best>=90)unlock("ex90");var h=new Date().getHours();if(h<5&&(s.tk||s.q))unlock("night")}
function toast(s){if(off())return;var d=document.createElement("div");d.className="cattoast";d.setAttribute("role","status");d.textContent=s;document.body.appendChild(d);setTimeout(function(){d.classList.add("gone")},3200);setTimeout(function(){d.remove()},3800)}
function showAch(){var n=ACH.filter(function(a){return got[a[0]]}).length;talk("🏆 "+n+" из "+ACH.length+": "+ACH.map(function(a){return(got[a[0]]?a[2]:"▫️")}).join(" "),7000)}

/* котик-таймер 25 + 5 */
var pill=document.createElement("button");pill.className="catpill";pill.hidden=true;pill.title="Остановить таймер";B.parentNode.insertBefore(pill,B.nextSibling);var tm=null;
function startTimer(){var end=Date.now()+25*60000,phase="focus";clearInterval(tm);talk("25 минут фокуса. Телефон в сторону, я посторожу 🐾",4500);pill.hidden=false;
 tm=setInterval(function(){var left=Math.max(0,end-Date.now()),m=left/60000|0,s=(left/1000|0)%60;pill.textContent=(phase==="focus"?"🎯 ":"☕ ")+m+":"+(s<10?"0":"")+s;
  if(!left){if(phase==="focus"){phase="break";end=Date.now()+5*60000;talk("Время! Перерыв 5 минут: вода, потянуться, погладить кота ☕",8000);paws(20);unlock("timer");try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}}else{clearInterval(tm);pill.hidden=true;talk("Перерыв окончен. Ещё один заход? Нажми на меня 🐾",6000)}}},1000)}
pill.onclick=function(){clearInterval(tm);pill.hidden=true;talk("Таймер остановлен. Отдыхай 💛")};

/* приветствие */
setTimeout(function(){var h=new Date().getHours();talk(h<5?pick(NIGHT):h<11?"доброе утро! с чего начнём? 🐾":pick(IDLE),4000);checkAch()},3500);
setInterval(function(){if(Math.random()<.3&&menu.hidden){var h=new Date().getHours();talk(h<5?pick(NIGHT):Math.random()<.5?pick(FACTS):pick(IDLE),5000)}},60000);
})();
