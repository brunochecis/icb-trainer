/* Новогодний режим: снег, гирлянда, шапки на котиках */
(function(){
var H=document.documentElement;
try{if(localStorage.getItem("kf-winter")==="off")H.classList.add("nowinter")}catch(e){}
var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* шапки */
var NS="http://www.w3.org/2000/svg";
function hat(parent,d){var g=document.createElementNS(NS,"g");g.setAttribute("class","santa");g.innerHTML=d;parent.appendChild(g)}
var head=document.querySelector(".cat-top .head");
if(head)hat(head,'<path d="M29 31 C33 14 52 4 70 8 C80 10 84 16 82 24 C78 18 72 16 66 18 L71 31 Z" fill="#d7263d"/><path d="M66 18 C72 16 78 18 82 24" fill="none" stroke="#a51d2d" stroke-width="1.2"/><rect x="25" y="27" width="50" height="9" rx="4.5" fill="#fff"/><circle cx="82" cy="25" r="6" fill="#fff"/>');
var bud=document.querySelector("#buddy svg");
if(bud)hat(bud,'<path d="M15 20 C17 9 28 2 40 4 C47 5 51 9 50 14 C47 10 43 9 39 10 L46 20 Z" fill="#d7263d"/><rect x="12" y="17.5" width="38" height="6.5" rx="3.2" fill="#fff"/><circle cx="50.5" cy="14.5" r="4" fill="#fff"/>');

/* гирлянда */
var hdr=document.querySelector("header"),gar=document.createElement("div");gar.className="garland";gar.setAttribute("aria-hidden","true");hdr.insertBefore(gar,hdr.firstChild);
var COL=["#ff4d6d","#ffd166","#06d6a0","#4cc9f0","#f72585","#ffbe0b"];
function drawG(){var w=hdr.clientWidth,step=w<600?34:44,n=Math.ceil(w/step)+1,h=30,p="M0 4",b="";
 for(var i=0;i<n;i++){var x=i*step;p+=" Q"+(x+step/2)+" 22 "+(x+step)+" 4";var bx=x+step/2,by=13;b+='<g class="bulb" style="animation-delay:'+(-(i%6)*0.45).toFixed(2)+'s"><rect x="'+(bx-2.5)+'" y="'+(by-1)+'" width="5" height="4" rx="1" fill="#2b2d42"/><ellipse cx="'+bx+'" cy="'+(by+9)+'" rx="5" ry="7.5" fill="'+COL[i%COL.length]+'"/><ellipse cx="'+(bx-1.6)+'" cy="'+(by+6.5)+'" rx="1.4" ry="2.4" fill="#fff" opacity=".55"/></g>'}
 gar.innerHTML='<svg width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><path d="'+p+'" fill="none" stroke="#1b1f3b" stroke-width="1.6" opacity=".7"/>'+b+'</svg>'}
drawG();var rt;addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(drawG,150)});

/* снег */
var cv=document.createElement("canvas");cv.id="snow";cv.setAttribute("aria-hidden","true");document.body.appendChild(cv);
var ctx=cv.getContext&&cv.getContext("2d"),fl=[],W=0,Ht=0,dpr=1,raf=null;
function size(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;Ht=innerHeight;cv.width=W*dpr;cv.height=Ht*dpr;cv.style.width=W+"px";cv.style.height=Ht+"px";if(ctx)ctx.setTransform(dpr,0,0,dpr,0,0);
 var n=Math.round(Math.min(90,W*Ht/16000));while(fl.length<n)fl.push(mk(true));fl.length=n}
function mk(any){return{x:Math.random()*W,y:any?Math.random()*Ht:-8,r:Math.random()*2.2+0.8,v:Math.random()*0.5+0.25,s:Math.random()*0.6+0.2,ph:Math.random()*6.28,a:Math.random()*0.35+0.25}}
function tick(t){if(!ctx)return;ctx.clearRect(0,0,W,Ht);var dark=matchMedia("(prefers-color-scheme: dark)").matches&&H.dataset.theme!=="light"||H.dataset.theme==="dark";
 for(var i=0;i<fl.length;i++){var f=fl[i];f.y+=f.v;f.x+=Math.sin(t/1600+f.ph)*f.s*0.35;if(f.y>Ht+8){fl[i]=mk(false);continue}
  ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,6.283);ctx.fillStyle=dark?"rgba(255,255,255,"+f.a+")":"rgba(150,170,215,"+f.a+")";ctx.fill()}
 raf=requestAnimationFrame(tick)}
function start(){if(reduce||H.classList.contains("nowinter")||raf||!ctx)return;size();raf=requestAnimationFrame(tick)}
function stop(){if(raf)cancelAnimationFrame(raf);raf=null;if(ctx)ctx.clearRect(0,0,W,Ht)}
addEventListener("resize",function(){if(raf)size()});
document.addEventListener("visibilitychange",function(){document.hidden?stop():start()});
start();

/* переключатель в подвале */
var fw=document.querySelector("footer .wrap");if(fw){var b=document.createElement("button");b.className="catbtn";b.style.marginLeft="8px";
 var lab=function(){b.textContent=H.classList.contains("nowinter")?"❄️ Включить новогодний режим":"❄️ Выключить снег и гирлянду"};lab();
 b.onclick=function(){var off=H.classList.toggle("nowinter");try{localStorage.setItem("kf-winter",off?"off":"on")}catch(e){}off?stop():start();lab()};fw.appendChild(b)}
})();
