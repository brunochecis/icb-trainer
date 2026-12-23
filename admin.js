/* Секретная панель админа Котоказино. Открытие: 5 быстрых нажатий на счётчик фишек в шапке или адрес #admin. */
(function(){
var HASH="6cd6d55d6111152bee47855bbc1217827986956679ff015a69b3bc7af9ec5375";
var ok=false;try{ok=sessionStorage.getItem("kf-admin")==="1"}catch(e){}
function sha(s){return crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)).then(function(b){return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,"0")}).join("")})}
var box=document.createElement("div");box.className="admin";box.hidden=true;box.setAttribute("role","dialog");box.setAttribute("aria-label","Панель админа");document.body.appendChild(box);
function fmt(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,"\u00a0")}
function draw(){if(!ok){box.innerHTML='<div class="admcard"><h3>🔐 Секретный вход</h3><p class="meta">Только для владельца Котоказино.</p><input type="password" id="admpw" placeholder="Кодовое слово" autocomplete="off"><p class="admerr" id="admerr"></p><div class="row"><button class="btn alt" data-adm="close">Закрыть</button><button class="btn" data-adm="login">Войти</button></div></div>';setTimeout(function(){var i=document.getElementById("admpw");i&&i.focus()},30);return}
 var K=window.KFC;box.innerHTML='<div class="admcard"><h3>😼 Панель админа</h3><p class="meta">Баланс: <b>🪙 '+fmt(K.get())+'</b> · заработано всего: '+fmt(K.earned())+'</p>'+
 '<div class="lbl">Напечатать фишки (QE от Нацбанка Котиков)</div><div class="chips">'+[100,1000,10000,100000].map(function(n){return '<button class="chip" data-adm="add" data-v="'+n+'">+'+fmt(n)+'</button>'}).join("")+'</div>'+
 '<div class="lbl">Точная сумма</div><div class="admrow"><input type="number" id="admset" min="0" placeholder="Сколько фишек"><button class="btn alt" data-adm="set">Установить</button></div>'+
 '<div class="lbl">Ранг</div><div class="chips">'+[["Бухгалтер",400],["Аналитик",1000],["CFO",2500],["Уоррен Котфетт",6000]].map(function(r){return '<button class="chip" data-adm="rank" data-v="'+r[1]+'">'+r[0]+'</button>'}).join("")+'</div>'+
 '<div class="lbl">Гардероб</div><div class="chips"><button class="chip" data-adm="unlock">Открыть все вещи</button><button class="chip" data-adm="reset">Сбросить котика и фишки</button></div>'+
 '<div class="row"><button class="link" data-adm="logout">Выйти из админки</button><button class="btn" data-adm="close">Готово</button></div></div>'}
function open(){draw();box.hidden=false}
function close(){box.hidden=true;if(location.hash==="#admin")history.replaceState(null,"","#casino");if(window.__kf){window.__kf.render()}}
box.addEventListener("click",function(e){if(e.target===box)return close();var b=e.target.closest("[data-adm]");if(!b)return;var a=b.dataset.adm,K=window.KFC;
 if(a==="close")return close();
 if(a==="login"){var v=(document.getElementById("admpw").value||"").trim().toLowerCase();sha(v).then(function(h){if(h===HASH){ok=true;try{sessionStorage.setItem("kf-admin","1")}catch(e){}draw()}else{document.getElementById("admerr").textContent="Неверно. Котик всё видит 👀"}});return}
 if(a==="logout"){ok=false;try{sessionStorage.removeItem("kf-admin")}catch(e){}return draw()}
 if(a==="add"){K.add(+b.dataset.v,"админ");return draw()}
 if(a==="set"){var n=+document.getElementById("admset").value;if(isFinite(n)&&n>=0){K.set(n);draw()}return}
 if(a==="rank"){K.setEarned(Math.max(K.earned(),+b.dataset.v));return draw()}
 if(a==="unlock"){K.unlockAll();b.textContent="Готово ✓";return}
 if(a==="reset"){if(confirm("Сбросить котика, вещи и фишки?"))K.reset();return}});
box.addEventListener("keydown",function(e){if(e.key==="Escape")close();if(e.key==="Enter"&&e.target.id==="admpw")box.querySelector('[data-adm="login"]').click()});
/* 5 быстрых нажатий по счётчику фишек */
var taps=[];document.addEventListener("click",function(e){var c=e.target.closest(".chipbadge");if(!c)return;var t=Date.now();taps=taps.filter(function(x){return t-x<1500});taps.push(t);if(taps.length>=5){e.preventDefault();taps=[];open()}},true);
function hc(){if(location.hash==="#admin")open()}addEventListener("hashchange",hc);hc();
})();
