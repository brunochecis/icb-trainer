/* Котоказино: фишки за правильные ответы, игры, персонаж и гардероб. Всё игрушечное. */
(function(){
var LS={get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var fmt=function(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,"\u00a0")};
var C=LS.get("kf-chips",null);
if(!C)C={chips:200,earned:200,owned:{fur_gray:1,bg_none:1},wear:{fur:"fur_gray",bg:"bg_none",hat:"",eyes:"",neck:""},name:"Котик",div:"",stats:{won:0,lost:0,games:0,best:0}};
var save=function(){LS.set("kf-chips",C);badge()};

/* ---------- гардероб ---------- */
var FUR={fur_gray:["Серый","#6b6f80"],fur_ginger:["Рыжий","#e8913a"],fur_black:["Чёрный","#2b2b33"],fur_white:["Белый","#eceef3"],fur_cream:["Сиамский","#d9b98c"],fur_gold:["Золотой","#e7b416"]};
var ITEMS=[
/* id, слот, название, цена, svg */
["fur_ginger","fur","Рыжая шёрстка",150],["fur_black","fur","Чёрная шёрстка",150],["fur_white","fur","Белая шёрстка",200],["fur_cream","fur","Сиамская шёрстка",250],["fur_gold","fur","Золотая шёрстка",3000],
["hat_santa","hat","Шапка Деда Мороза",120,'<path d="M50 60 C58 26 96 10 132 16 C156 20 168 32 164 48 C156 38 146 34 136 38 L150 60 Z" fill="#d7263d"/><rect x="44" y="52" width="112" height="16" rx="8" fill="#fff"/><circle cx="165" cy="48" r="10" fill="#fff"/>'],
["hat_cap","hat","Кепка",100,'<path d="M54 60 C56 24 144 24 146 60 Z" fill="#1d2bd8"/><ellipse cx="150" cy="60" rx="32" ry="7" fill="#141a8a"/><circle cx="100" cy="30" r="5" fill="#141a8a"/>'],
["hat_ushanka","hat","Ушанка",180,'<path d="M50 64 C50 18 150 18 150 64 Z" fill="#8d6e63"/><path d="M50 52 C34 60 34 96 46 104 L58 100 L56 60 Z M150 52 C166 60 166 96 154 104 L142 100 L144 60 Z" fill="#a1887f"/><rect x="46" y="50" width="108" height="16" rx="8" fill="#bcaaa4"/>'],
["hat_cowboy","hat","Ковбойская шляпа",250,'<ellipse cx="100" cy="58" rx="78" ry="11" fill="#7b4a26"/><path d="M68 58 C66 18 134 18 132 58 Z" fill="#8d5a2e"/><rect x="68" y="44" width="64" height="8" fill="#3e2412"/>'],
["hat_grad","hat","Шапочка выпускника",300,'<rect x="70" y="40" width="60" height="18" rx="4" fill="#1b1b24"/><polygon points="100,18 168,36 100,54 32,36" fill="#24243a"/><path d="M100 36 L150 40 L150 76" fill="none" stroke="#ffd166" stroke-width="3"/><circle cx="150" cy="78" r="5" fill="#ffd166"/>'],
["hat_top","hat","Цилиндр миллионера",500,'<rect x="70" y="4" width="60" height="50" rx="4" fill="#15151d"/><rect x="70" y="40" width="60" height="9" fill="#c1121f"/><rect x="52" y="50" width="96" height="11" rx="5" fill="#15151d"/>'],
["hat_crown","hat","Корона",1200,'<path d="M58 60 L64 20 L84 42 L100 12 L116 42 L136 20 L142 60 Z" fill="#f4c430" stroke="#b8860b" stroke-width="2"/><circle cx="100" cy="46" r="5" fill="#d7263d"/><circle cx="78" cy="50" r="4" fill="#4cc9f0"/><circle cx="122" cy="50" r="4" fill="#06d6a0"/>'],
["eyes_sun","eyes","Солнечные очки",80,'<rect x="62" y="78" width="34" height="20" rx="8" fill="#111"/><rect x="104" y="78" width="34" height="20" rx="8" fill="#111"/><path d="M96 84 L104 84" stroke="#111" stroke-width="3"/><path d="M68 82 L78 82" stroke="#fff" stroke-width="2" opacity=".5"/>'],
["eyes_nerd","eyes","Очки отличника",100,'<circle cx="82" cy="88" r="14" fill="#fff" fill-opacity=".25" stroke="#222" stroke-width="4"/><circle cx="118" cy="88" r="14" fill="#fff" fill-opacity=".25" stroke="#222" stroke-width="4"/><path d="M96 88 L104 88" stroke="#222" stroke-width="4"/>'],
["eyes_heart","eyes","Очки-сердечки",150,'<path d="M82 100 L68 86 C62 78 72 70 82 78 C92 70 102 78 96 86 Z" fill="#ff4d8d"/><path d="M118 100 L104 86 C98 78 108 70 118 78 C128 70 138 78 132 86 Z" fill="#ff4d8d"/><path d="M96 86 L104 86" stroke="#c9184a" stroke-width="3"/>'],
["eyes_mono","eyes","Монокль",400,'<circle cx="118" cy="88" r="13" fill="#fff" fill-opacity=".2" stroke="#d4a017" stroke-width="3"/><path d="M130 94 C138 110 134 124 126 134" fill="none" stroke="#d4a017" stroke-width="2"/>'],
["neck_bow","neck","Бабочка",90,'<path d="M100 124 L78 112 L78 136 Z M100 124 L122 112 L122 136 Z" fill="#7b2cbf"/><circle cx="100" cy="124" r="5" fill="#5a189a"/>'],
["neck_tie","neck","Галстук финансиста",150,'<path d="M93 118 L107 118 L104 128 L96 128 Z" fill="#a4161a"/><path d="M96 128 L104 128 L111 168 L100 180 L89 168 Z" fill="#d7263d"/>'],
["neck_scarf","neck","Новогодний шарф",160,'<rect x="60" y="112" width="80" height="16" rx="8" fill="#d7263d"/><path d="M70 112 L70 128 M86 112 L86 128 M102 112 L102 128 M118 112 L118 128 M134 112 L134 128" stroke="#fff" stroke-width="4"/><rect x="112" y="122" width="16" height="44" rx="4" fill="#d7263d"/><path d="M112 140 L128 140 M112 152 L128 152" stroke="#fff" stroke-width="4"/>'],
["neck_sweater","neck","Свитер с оленями",350,'<path d="M62 196 C58 146 76 124 100 124 C124 124 142 146 138 196 Z" fill="#2d6a4f"/><path d="M66 150 L74 142 L82 150 L90 142 L98 150 L106 142 L114 150 L122 142 L130 150 L136 144" fill="none" stroke="#fff" stroke-width="3"/><text x="100" y="180" text-anchor="middle" font-size="18">🦌</text>'],
["neck_suit","neck","Деловой костюм",700,'<path d="M62 196 C58 146 76 124 100 124 C124 124 142 146 138 196 Z" fill="#1b263b"/><path d="M88 124 L100 160 L112 124 Z" fill="#fff"/><path d="M96 128 L104 128 L106 160 L100 166 L94 160 Z" fill="#c1121f"/><path d="M88 124 L80 150 L98 158 Z M112 124 L120 150 L102 158 Z" fill="#0d1b2a"/>'],
["neck_chain","neck","Золотая цепь",900,'<path d="M72 120 Q100 168 128 120" fill="none" stroke="#f4c430" stroke-width="5" stroke-dasharray="5 2"/><circle cx="100" cy="146" r="12" fill="#f4c430" stroke="#b8860b" stroke-width="2"/><text x="100" y="152" text-anchor="middle" font-size="15" font-weight="700" fill="#7a5c00">₸</text>'],
["bg_office","bg","Офис финдиректора",150],["bg_mountains","bg","Горы Алматы",200],["bg_space","bg","Космос",250],["bg_newyear","bg","Новогодняя ночь",200],["bg_casino","bg","Казино",400]];
var IT={};ITEMS.forEach(function(x){IT[x[0]]=x});
var BG={bg_none:'<rect width="200" height="200" fill="var(--soft)"/>',
bg_office:'<rect width="200" height="200" fill="#e9edf5"/><rect x="0" y="150" width="200" height="50" fill="#a47148"/><rect x="14" y="20" width="62" height="44" rx="4" fill="#fff" stroke="#bbb"/><polyline points="20,56 34,46 46,50 58,34 70,28" fill="none" stroke="#06d6a0" stroke-width="3"/><text x="150" y="44" font-size="26">📈</text>',
bg_mountains:'<rect width="200" height="200" fill="#8ecae6"/><path d="M0 150 L40 80 L70 120 L110 60 L150 120 L175 95 L200 130 L200 200 L0 200 Z" fill="#3d5a80"/><path d="M40 80 L52 100 L30 98 Z M110 60 L126 88 L96 86 Z" fill="#fff"/><rect x="0" y="170" width="200" height="30" fill="#52796f"/>',
bg_space:'<rect width="200" height="200" fill="#0b0c2a"/><g fill="#fff"><circle cx="20" cy="30" r="1.5"/><circle cx="60" cy="14" r="1"/><circle cx="170" cy="40" r="1.6"/><circle cx="150" cy="160" r="1.2"/><circle cx="30" cy="140" r="1"/><circle cx="185" cy="110" r="1"/></g><circle cx="168" cy="160" r="16" fill="#f77f00"/><ellipse cx="168" cy="160" rx="26" ry="5" fill="none" stroke="#fcbf49" stroke-width="2"/>',
bg_newyear:'<rect width="200" height="200" fill="#14213d"/><path d="M20 190 L40 130 L60 190 Z" fill="#2d6a4f"/><path d="M160 190 L180 120 L200 190 Z" fill="#2d6a4f"/><g fill="#fff" opacity=".8"><circle cx="30" cy="30" r="2"/><circle cx="90" cy="20" r="1.5"/><circle cx="150" cy="40" r="2"/><circle cx="180" cy="80" r="1.5"/><circle cx="12" cy="90" r="1.5"/></g><text x="152" y="30" font-size="20">⭐</text>',
bg_casino:'<rect width="200" height="200" fill="#0b6e4f"/><circle cx="100" cy="100" r="90" fill="none" stroke="#f4c430" stroke-width="2" opacity=".5"/><text x="12" y="36" font-size="22">🎰</text><text x="160" y="36" font-size="22">🃏</text><text x="14" y="190" font-size="20">🪙</text><text x="164" y="190" font-size="20">🎲</text>'};
function avatar(w,size){w=w||C.wear;var f=FUR[w.fur||"fur_gray"][1],dark=w.fur==="fur_white"||w.fur==="fur_cream"||w.fur==="fur_gold",ink=dark?"#2b2b33":"#fff",eye=dark?"#2b2b33":"#fffbe6";
 var hat=w.hat&&IT[w.hat]?IT[w.hat][4]:"",eyes=w.eyes&&IT[w.eyes]?IT[w.eyes][4]:"",neck=w.neck&&IT[w.neck]?IT[w.neck][4]:"";
 return '<svg class="ava" viewBox="0 0 200 200" width="'+(size||200)+'" height="'+(size||200)+'" role="img" aria-label="Персонаж '+esc(C.name)+'">'+(BG[w.bg]||BG.bg_none)+
 '<path d="M138 176 C182 172 186 128 162 116" fill="none" stroke="'+f+'" stroke-width="11" stroke-linecap="round"/>'+
 '<path d="M60 196 C55 142 75 118 100 118 C125 118 145 142 140 196 Z" fill="'+f+'"/>'+neck+
 '<path d="M52 88 L56 30 L80 54 L120 54 L144 30 L148 88 C148 118 126 132 100 132 C74 132 52 118 52 88 Z" fill="'+f+'"/>'+
 '<path d="M60 40 L62 58 L76 54 Z M140 40 L138 58 L124 54 Z" fill="#ff9db0" opacity=".8"/>'+
 '<ellipse cx="82" cy="88" rx="6" ry="8" fill="'+eye+'"/><ellipse cx="118" cy="88" rx="6" ry="8" fill="'+eye+'"/><circle cx="83" cy="90" r="3.4" fill="#111"/><circle cx="119" cy="90" r="3.4" fill="#111"/>'+
 '<path d="M95 101 L105 101 L100 107 Z" fill="#ff7a9a"/><path d="M100 107 Q94 114 88 111 M100 107 Q106 114 112 111" fill="none" stroke="'+ink+'" stroke-width="2" stroke-linecap="round"/>'+
 '<path d="M66 102 L44 98 M66 108 L44 112 M134 102 L156 98 M134 108 L156 112" stroke="'+ink+'" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>'+eyes+hat+'</svg>'}
function rank(e){var R=[[0,"Первокурсник"],[400,"Бухгалтер-стажёр"],[1000,"Финансовый аналитик"],[2500,"Финансовый директор (CFO)"],[6000,"Уоррен Котфетт"]];var r=R[0],nx=null;for(var i=0;i<R.length;i++){if(e>=R[i][0])r=R[i];else{nx=R[i];break}}return{n:r[1],next:nx}}

/* ---------- фишки ---------- */
var badgeEl=null;
function badge(){if(!badgeEl){badgeEl=document.createElement("a");badgeEl.href="#casino";badgeEl.className="chipbadge";badgeEl.title="Твои фишки — Котоказино";var w=document.querySelector("header .wrap");if(w)w.appendChild(badgeEl)}badgeEl.textContent="🪙 "+fmt(C.chips)}
function fly(n,why){var d=document.createElement("div");d.className="chipfly"+(n<0?" neg":"");d.textContent=(n>0?"+":"")+fmt(n)+" 🪙"+(why?" · "+why:"");document.body.appendChild(d);setTimeout(function(){d.remove()},1900)}
var KFC=window.KFC={add:function(n,why){if(!n)return;C.chips+=n;if(n>0)C.earned+=n;save();fly(n,why)},get:function(){return C.chips},set:function(n){C.chips=Math.max(0,Math.round(n));save()},setEarned:function(n){C.earned=Math.max(0,Math.round(n));save()},earned:function(){return C.earned},unlockAll:function(){ITEMS.forEach(function(x){C.owned[x[0]]=1});save()},reset:function(){localStorage.removeItem("kf-chips");location.reload()},avatar:avatar,
 homeCard:function(){var r=rank(C.earned);return '<section class="card cz-home"><div class="cz-homerow">'+avatar(null,96)+'<div><h3>'+esc(C.name)+' · '+r.n+'</h3><p class="meta">🪙 '+fmt(C.chips)+' фишек. За каждый правильный ответ — фишки, а в Котоказино их можно проиграть в рулетку или потратить на шмотки для котика.</p><a class="btn alt" href="#casino">В Котоказино 🎰</a></div></div></section>'}};
/* ежедневные дивиденды */
(function(){var d=new Date().toISOString().slice(0,10);if(C.div!==d){var first=!C.div;C.div=d;save();if(!first)setTimeout(function(){KFC.add(50,"ежедневные дивиденды")},2500)}else badge()})();

/* ---------- состояние игр ---------- */
var G={tab:"cat",bet:25,rl:{pick:"red",num:7,res:null,spinning:false,deg:0},bj:null,sl:{reels:["🐱","🐟","🧶"],spinning:false,msg:""},shop:"hat"};
var RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
var WHEEL=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
var col=function(n){return n===0?"green":RED.indexOf(n)>=0?"red":"black"};
function betBar(){var opts=[10,25,50,100,250];return '<div class="cz-bet"><span class="meta">Ставка:</span>'+opts.map(function(o){return '<button class="chip" data-cz="bet" data-v="'+o+'" aria-pressed="'+(G.bet===o)+'" '+(C.chips<o?"disabled":"")+'>'+o+'</button>'}).join("")+'<button class="chip" data-cz="bet" data-v="all" aria-pressed="false" '+(C.chips<1?"disabled":"")+'>Ва-банк</button></div>'}
function broke(){return C.chips<10?'<div class="cz-broke"><b>Банкротство! 😿</b> Неплатёжеспособность по фишкам. Запущена реабилитационная процедура: реши правильно любую задачу или тест — и котик снова при деньгах. <a href="#tasks">К задачам →</a></div>':""}
function edge(t){return '<p class="cz-edge">📉 <b>Финансовая мораль:</b> '+t+'</p>'}

function vCat(){var r=rank(C.earned);var slots=[["fur","Шёрстка"],["hat","Голова"],["eyes","Глаза"],["neck","Шея и одежда"],["bg","Фон"]];
 return '<div class="cz-cat"><div class="cz-avabox">'+avatar(null,220)+'<input class="cz-name" data-cz="name" value="'+esc(C.name)+'" maxlength="24" aria-label="Имя персонажа"><p class="cz-rank">'+r.n+'</p>'+(r.next?'<div class="prog"><i style="width:'+Math.min(100,C.earned/r.next[0]*100)+'%"></i></div><p class="meta">До «'+r.next[1]+'»: '+fmt(r.next[0]-C.earned)+' заработанных фишек</p>':'<p class="meta">Максимальный ранг. Котик — легенда фондового рынка.</p>')+'</div>'+
 '<div><h3>Надето</h3>'+slots.map(function(s){var own=Object.keys(C.owned).filter(function(id){return id.indexOf(s[0]+"_")===0});var cur=C.wear[s[0]]||"";
  return '<div class="lbl">'+s[1]+'</div><div class="chips">'+(s[0]==="fur"||s[0]==="bg"?"":'<button class="chip" data-cz="wear" data-s="'+s[0]+'" data-v="" aria-pressed="'+(!cur)+'">Ничего</button>')+own.map(function(id){var nm=s[0]==="fur"?FUR[id][0]:id==="bg_none"?"Без фона":IT[id][2];return '<button class="chip" data-cz="wear" data-s="'+s[0]+'" data-v="'+id+'" aria-pressed="'+(cur===id)+'">'+esc(nm)+'</button>'}).join("")+'</div>'}).join("")+
 '<p class="meta" style="margin-top:14px">Новые вещи — во вкладке «Магазин». Заработано за всё время: '+fmt(C.earned)+' 🪙 · сыграно игр: '+C.stats.games+' · крупнейший выигрыш: '+fmt(C.stats.best)+' 🪙</p></div></div>'}

function vShop(){var S=[["hat","Головные уборы"],["eyes","Очки"],["neck","Одежда"],["fur","Шёрстка"],["bg","Фоны"]];
 return '<div class="chips">'+S.map(function(s){return '<button class="chip" data-cz="shop" data-v="'+s[0]+'" aria-pressed="'+(G.shop===s[0])+'">'+s[1]+'</button>'}).join("")+'</div><div class="cz-shop">'+ITEMS.filter(function(x){return x[1]===G.shop}).map(function(x){var own=C.owned[x[0]],w={};for(var k in C.wear)w[k]=C.wear[k];w[x[1]]=x[0];
  return '<div class="cz-item">'+avatar(w,120)+'<p><b>'+esc(x[2])+'</b></p>'+(own?'<button class="btn alt" data-cz="wear" data-s="'+x[1]+'" data-v="'+x[0]+'">'+(C.wear[x[1]]===x[0]?"Надето ✓":"Надеть")+'</button>':'<button class="btn" data-cz="buy" data-v="'+x[0]+'" '+(C.chips<x[3]?"disabled":"")+'>Купить · '+fmt(x[3])+' 🪙</button>')+'</div>'}).join("")+'</div>'}

function vRoul(){var R=G.rl;var picks=[["red","🔴 Красное","×2"],["black","⚫ Чёрное","×2"],["even","Чётное","×2"],["odd","Нечётное","×2"],["d1","1–12","×3"],["d2","13–24","×3"],["d3","25–36","×3"],["num","Число","×36"]];
 var seg=360/37,grad=WHEEL.map(function(n,i){var c=col(n)==="red"?"#c1121f":col(n)==="black"?"#1b1b24":"#0b8a4f";return c+" "+(i*seg).toFixed(3)+"deg "+((i+1)*seg).toFixed(3)+"deg"}).join(",");
 return betBar()+broke()+'<div class="cz-rl"><div class="cz-wheelbox"><div class="cz-pointer">▼</div><div class="cz-wheel" id="czwheel" style="background:conic-gradient('+grad+');transform:rotate('+R.deg+'deg)"></div><div class="cz-hub">'+(R.spinning?"🐱":R.res==null?"🐱":R.res)+'</div></div>'+
 '<div><div class="lbl">На что ставим</div><div class="chips">'+picks.map(function(p){return '<button class="chip" data-cz="rlpick" data-v="'+p[0]+'" aria-pressed="'+(R.pick===p[0])+'">'+p[1]+' <small>'+p[2]+'</small></button>'}).join("")+'</div>'+(R.pick==="num"?'<label class="sel" style="margin-top:8px"><span>Число 0–36</span><input type="number" min="0" max="36" data-cz="rlnum" value="'+R.num+'" class="cz-num"></label>':"")+
 '<div class="row" style="justify-content:flex-start"><button class="btn" data-cz="spin" '+(R.spinning||C.chips<1?"disabled":"")+'>Крутить · '+fmt(betAmt())+' 🪙</button></div><p class="cz-msg" id="czmsg">'+(R.msg||"")+'</p></div></div>'+
 edge("ставка на цвет выигрывает с вероятностью 18/37. Ожидаемая доходность: 18/37 × (+1) + 19/37 × (−1) = −2,7% за ставку. Это как проект с NPV < 0 — в реальной жизни такой отклоняют 😼")}

/* блэкджек */
function deck(){var s=["♠","♥","♦","♣"],r=["A","2","3","4","5","6","7","8","9","10","J","Q","K"],d=[];for(var k=0;k<2;k++)s.forEach(function(x){r.forEach(function(y){d.push(y+x)})});for(var i=d.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=d[i];d[i]=d[j];d[j]=t}return d}
function val(h){var v=0,a=0;h.forEach(function(c){var r=c.slice(0,-1);if(r==="A"){a++;v+=11}else v+=(r==="J"||r==="Q"||r==="K")?10:+r});while(v>21&&a){v-=10;a--}return v}
function card(c,hid){if(hid)return '<span class="cz-card back">🐾</span>';var red=/[♥♦]/.test(c);return '<span class="cz-card'+(red?" red":"")+'">'+c+'</span>'}
function vBJ(){var B=G.bj;var head=betBar()+broke();
 if(!B||B.done&&B.ack)return head+'<div class="cz-bj"><p class="meta">Набери больше дилера, но не больше 21. Дилер добирает до 17. Блэкджек платит 3:2.</p><div class="row" style="justify-content:flex-start"><button class="btn" data-cz="bjdeal" '+(C.chips<1?"disabled":"")+'>Раздать · '+fmt(betAmt())+' 🪙</button></div>'+(B&&B.msg?'<p class="cz-msg">'+B.msg+'</p>':"")+'</div>'+edge("преимущество казино в блэкджеке — около 0,5–2%, в зависимости от игры. Финансовый директор так деньги компании не размещает 😉");
 return head+'<div class="cz-bj"><div class="lbl">Дилер '+(B.done?"· "+val(B.d):"")+'</div><div class="cz-hand">'+B.d.map(function(c,i){return card(c,i===1&&!B.done)}).join("")+'</div><div class="lbl">Ты · '+val(B.p)+'</div><div class="cz-hand">'+B.p.map(function(c){return card(c)}).join("")+'</div>'+
 (B.done?'<p class="cz-msg">'+B.msg+'</p><div class="row" style="justify-content:flex-start"><button class="btn" data-cz="bjnext">Ещё раздача</button></div>':'<div class="row" style="justify-content:flex-start"><button class="btn" data-cz="bjhit">Ещё карту</button><button class="btn alt" data-cz="bjstand">Хватит</button>'+(B.p.length===2&&C.chips>=B.bet?'<button class="btn alt" data-cz="bjdbl">Удвоить</button>':"")+'</div>')+'</div>'}
function bjEnd(B,msg,mult){B.done=true;B.ack=false;var win=Math.round(B.bet*mult);if(win>0){C.chips+=win;C.stats.won+=win-B.bet;C.stats.best=Math.max(C.stats.best,win-B.bet)}else C.stats.lost+=B.bet;C.stats.games++;save();B.msg=msg+(mult>1?" +"+fmt(win-B.bet)+" 🪙":mult===1?" Ставка возвращена.":" −"+fmt(B.bet)+" 🪙")}
function dealerPlay(B){while(val(B.d)<17)B.d.push(B.deck.pop());var p=val(B.p),d=val(B.d);if(d>21)bjEnd(B,"Дилер перебрал! Победа 🎉",2);else if(p>d)bjEnd(B,"Победа! 🎉",2);else if(p===d)bjEnd(B,"Ничья.",1);else bjEnd(B,"Дилер выиграл 😿",0)}

/* слоты */
var SYM=["🐱","🐟","🧶","🎄","⭐","💰"],W8=[30,26,22,12,7,3],PAY={"🐱":5,"🐟":5,"🧶":8,"🎄":12,"⭐":20,"💰":50};
function rsym(){var t=0,r=Math.random()*100;for(var i=0;i<SYM.length;i++){t+=W8[i];if(r<t)return SYM[i]}return SYM[0]}
function vSlots(){var L=G.sl;return betBar()+broke()+'<div class="cz-slots"><div class="cz-reels">'+L.reels.map(function(s,i){return '<span class="cz-reel" id="czr'+i+'">'+s+'</span>'}).join("")+'</div><div class="row" style="justify-content:center"><button class="btn" data-cz="slot" '+(L.spinning||C.chips<1?"disabled":"")+'>Крутить · '+fmt(betAmt())+' 🪙</button></div><p class="cz-msg" id="czmsg">'+(L.msg||"")+'</p>'+
 '<div class="cz-pay">'+SYM.map(function(s){return '<span>'+s+s+s+' ×'+PAY[s]+'</span>'}).join("")+'<span>любые два одинаковых ×1,5</span></div></div>'+edge("однорукий бандит возвращает игрокам в среднем 85–95% ставок. То есть доходность от −5% до −15% — хуже любого депозита в КФГД-банке.")}

function betAmt(){return G.bet==="all"?C.chips:Math.min(G.bet,C.chips)}
KF.casinoView=function(){var T=[["cat","🐱 Мой котик"],["shop","🛍 Магазин"],["roul","🎡 Рулетка"],["bj","🃏 Блэкджек"],["slots","🎰 Слоты"]];
 return '<section class="card cz"><div class="exhead"><div><h2>Котоказино 🎰</h2><p class="meta">Фишки игрушечные: +20 за верную задачу, +5 за верный ответ в тесте, +30 за самооценку теории, баллы пробного экзамена — в фишки, плюс 50 «ежедневных дивидендов».</p></div><div class="cz-bal">🪙 '+fmt(C.chips)+'</div></div><div class="chips cz-tabs">'+T.map(function(t){return '<button class="chip" data-cz="tab" data-v="'+t[0]+'" aria-pressed="'+(G.tab===t[0])+'">'+t[1]+'</button>'}).join("")+'</div></section><section class="card">'+(G.tab==="shop"?vShop():G.tab==="roul"?vRoul():G.tab==="bj"?vBJ():G.tab==="slots"?vSlots():vCat())+'</section>'};

var rr=function(){var y=scrollY;window.__kf.render();scrollTo(0,y)};
var app=document.getElementById("app");
app.addEventListener("click",function(e){var b=e.target.closest("[data-cz]");if(!b||b.tagName==="INPUT")return;var a=b.dataset.cz,v=b.dataset.v;
 if(a==="tab"){G.tab=v;return rr()}
 if(a==="bet"){G.bet=v==="all"?"all":+v;return rr()}
 if(a==="shop"){G.shop=v;return rr()}
 if(a==="wear"){C.wear[b.dataset.s]=v;save();return rr()}
 if(a==="buy"){var it=IT[v];if(C.chips<it[3])return;C.chips-=it[3];C.owned[v]=1;C.wear[it[1]]=v;save();fly(-it[3],it[2]);return rr()}
 if(a==="rlpick"){G.rl.pick=v;return rr()}
 if(a==="spin"){var R=G.rl,bet=betAmt();if(R.spinning||bet<1)return;C.chips-=bet;save();R.spinning=true;R.msg="";var n=Math.random()*37|0,idx=WHEEL.indexOf(n),seg=360/37;
  var target=360-(idx*seg+seg/2),from=R.deg;R.deg=from-(from%360)+360*5+target;var to=R.deg;R.deg=from;rr();R.deg=to;var wh=document.getElementById("czwheel");if(wh){void wh.offsetWidth;wh.style.transition=reduceM()?"none":"transform 3s cubic-bezier(.17,.67,.2,1)";wh.style.transform="rotate("+to+"deg)"}
  setTimeout(function(){R.spinning=false;R.res=n;var p=R.pick,w=0;
   if(p==="red"&&col(n)==="red"||p==="black"&&col(n)==="black"||p==="even"&&n&&n%2===0||p==="odd"&&n%2===1)w=2;
   else if(p==="d1"&&n>=1&&n<=12||p==="d2"&&n>=13&&n<=24||p==="d3"&&n>=25)w=3;else if(p==="num"&&n===+R.num)w=36;
   C.stats.games++;if(w){C.chips+=bet*w;C.stats.won+=bet*(w-1);C.stats.best=Math.max(C.stats.best,bet*(w-1));R.msg="Выпало "+n+" "+(col(n)==="red"?"🔴":col(n)==="black"?"⚫":"🟢")+" — выигрыш +"+fmt(bet*(w-1))+" 🪙 🎉"}else{C.stats.lost+=bet;R.msg="Выпало "+n+" "+(col(n)==="red"?"🔴":col(n)==="black"?"⚫":"🟢")+" — мимо. −"+fmt(bet)+" 🪙"}save();rr()},reduceM()?50:3200);return}
 if(a==="bjdeal"||a==="bjnext"){if(a==="bjnext"){G.bj.ack=true;return rr()}var bet=betAmt();if(bet<1)return;C.chips-=bet;save();var d=deck();var B=G.bj={deck:d,bet:bet,p:[d.pop(),d.pop()],d:[d.pop(),d.pop()],done:false};
  if(val(B.p)===21){B.done=true;if(val(B.d)===21)bjEnd(B,"Оба блэкджека — ничья.",1);else bjEnd(B,"БЛЭКДЖЕК! 🃏🔥",2.5)}return rr()}
 if(a==="bjhit"){var B2=G.bj;B2.p.push(B2.deck.pop());if(val(B2.p)>21)bjEnd(B2,"Перебор 😿",0);else if(val(B2.p)===21)dealerPlay(B2);return rr()}
 if(a==="bjstand"){dealerPlay(G.bj);return rr()}
 if(a==="bjdbl"){var B3=G.bj;C.chips-=B3.bet;B3.bet*=2;save();B3.p.push(B3.deck.pop());if(val(B3.p)>21)bjEnd(B3,"Перебор после удвоения 😿",0);else dealerPlay(B3);return rr()}
 if(a==="slot"){var L=G.sl,bet2=betAmt();if(L.spinning||bet2<1)return;C.chips-=bet2;save();L.spinning=true;L.msg="";rr();var fin=[rsym(),rsym(),rsym()],ticks=0;
  var iv=setInterval(function(){ticks++;for(var i=0;i<3;i++){var el=document.getElementById("czr"+i);if(!el)continue;if(ticks<8+i*5)el.textContent=SYM[Math.random()*SYM.length|0];else el.textContent=fin[i]}
   if(ticks>=18||reduceM()){clearInterval(iv);L.reels=fin;L.spinning=false;var m=0;if(fin[0]===fin[1]&&fin[1]===fin[2])m=PAY[fin[0]];else if(fin[0]===fin[1]||fin[1]===fin[2]||fin[0]===fin[2])m=1.5;
    C.stats.games++;if(m){var win=Math.round(bet2*m);C.chips+=win;C.stats.won+=win-bet2;C.stats.best=Math.max(C.stats.best,win-bet2);L.msg=(m>=5?"ДЖЕКПОТ! ":"")+"+"+fmt(win-bet2)+" 🪙"+(m>=5?" 🎉🎉":"")}else{C.stats.lost+=bet2;L.msg="Не повезло. −"+fmt(bet2)+" 🪙"}save();rr()}},110);return}
});
app.addEventListener("change",function(e){var t=e.target;if(t.dataset.cz==="name"){C.name=t.value.trim()||"Котик";save();rr()}if(t.dataset.cz==="rlnum"){G.rl.num=Math.max(0,Math.min(36,+t.value|0));rr()}});
function reduceM(){return matchMedia("(prefers-reduced-motion: reduce)").matches}
badge();
})();
