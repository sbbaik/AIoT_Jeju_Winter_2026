/* 슬라이드 공통 동작 */
document.body.insertAdjacentHTML('beforeend','<div id="nav"><button id="prev" aria-label="이전">◀</button><span id="count"></span><button id="next" aria-label="다음">▶</button><button id="homeBtn" aria-label="목차" title="목차">☰</button><button id="notesBtn" aria-label="강사 노트" title="강사 노트 (N)">N</button><button id="fsBtn" aria-label="전체 화면" title="전체 화면 (F)">⛶</button></div><div id="help">←/→ 이동 · F 전체 화면 · N 강사 노트</div><div id="notes"><h4>강사 노트</h4><div id="notesText"></div></div>');
(function(){
  const deck=document.getElementById('deck'),slides=[...document.querySelectorAll('.slide')],total=slides.length;let cur=0;
  slides.forEach((s,i)=>{const f=document.createElement('div');f.className='footer';f.innerHTML='<span>'+document.body.dataset.foot+'</span><span class="fnum">'+(i+1)+' / '+total+'</span>';s.appendChild(f);});
  function fit(){deck.style.transform='scale('+Math.min(innerWidth/1280,innerHeight/720)*0.96+')';}
  function show(i){
    if(i>=total&&cur===total-1&&document.body.dataset.next){location.href=document.body.dataset.next;return;}
    cur=Math.max(0,Math.min(total-1,i));
    slides.forEach((s,k)=>s.classList.toggle('active',k===cur));
    document.getElementById('count').textContent=(cur+1)+' / '+total;
    document.getElementById('progress').style.width=((cur+1)/total*100)+'%';
    document.getElementById('notesText').textContent=slides[cur].dataset.notes||'(노트 없음)';
    if(location.hash!=='#'+(cur+1))history.replaceState(null,'','#'+(cur+1));
    dispatchEvent(new CustomEvent('slide',{detail:slides[cur]}));
  }
  const next=()=>show(cur+1),prev=()=>show(cur-1),$=i=>document.getElementById(i);
  $('next').onclick=next;$('prev').onclick=prev;$('homeBtn').onclick=()=>location.href='../../';
  const tn=()=>$('notes').classList.toggle('on'),fs=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();};
  $('notesBtn').onclick=tn;$('fsBtn').onclick=fs;
  document.addEventListener('click',e=>{const b=e.target.closest('button');if(b)b.blur();});
  document.addEventListener('change',e=>{if(e.target.type==='range')e.target.blur();});
  document.addEventListener('keydown',e=>{
    if(e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey||e.altKey)return;
    if(['ArrowRight','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();next();}
    else if(['ArrowLeft','PageUp','Backspace'].includes(e.key)){e.preventDefault();prev();}
    else if(e.key==='Home')show(0);else if(e.key==='End')show(total-1);
    else if(e.key==='f'||e.key==='F')fs();else if(e.key==='n'||e.key==='N')tn();
  });
  let tx=null;
  document.addEventListener('touchstart',e=>{tx=e.target.closest('input,button,.drag')?null:e.touches[0].clientX},{passive:true});
  document.addEventListener('touchend',e=>{if(tx===null)return;const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>50)(dx<0?next:prev)();tx=null;});
  addEventListener('resize',fit);
  addEventListener('hashchange',()=>{const n=parseInt(location.hash.slice(1));if(n&&n-1!==cur)show(n-1);});
  setTimeout(()=>$('help').classList.add('gone'),6000);
  fit();const h=parseInt(location.hash.slice(1));show(h?h-1:0);
})();
/* 도구 함수 */
const $=id=>document.getElementById(id);
const fx=(v,n=2)=>v.toFixed(n).replace('-','−');
const nf=(v,n=0)=>v.toLocaleString('ko-KR',{maximumFractionDigits:n});
const COL=['#e8772e','#2f6fde','#1f9d6b','#b07a00','#8a4fbf','#c2417a'];
function RND(){if(window.crypto&&crypto.getRandomValues){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296;}return Math.random();}
function softmax(a,T=1){const m=Math.max(...a),e=a.map(x=>Math.exp((x-m)/T)),s=e.reduce((x,y)=>x+y,0);return e.map(x=>x/s);}
function bars(l,w=120){return '<div class="bars">'+l.map(x=>'<div class="bar"><span class="lab" style="width:'+w+'px">'+x[0]+'</span><span class="trk"><span class="fil" style="width:'+Math.max(0,Math.min(100,x[1])).toFixed(1)+'%;background:'+(x[3]||'var(--accent)')+'"></span></span><span class="val">'+x[2]+'</span></div>').join('')+'</div>';}
function tbl(h,r,c='tight'){return '<table class="'+c+'"><tr>'+h.map((x,i)=>'<th'+(i?' class="num"':'')+'>'+x+'</th>').join('')+'</tr>'+r.map(x=>{const hi=x[0]==='*';if(hi)x=x.slice(1);return '<tr'+(hi?' class="hi"':'')+'>'+x.map((y,i)=>'<td'+(i?' class="num"':'')+'>'+y+'</td>').join('')+'</tr>';}).join('')+'</table>';}
function on(ids,f){ids.forEach(i=>$(i).addEventListener('input',f));f();}
/* 단계 재생기: frames = [html, 설명] 배열 */
const players=[];
function player(id,frames,o={}){
  const el=$(id);let k=o.start||0,t=null;
  el.innerHTML='<div class="pc" style="min-height:'+(o.h||0)+'px"></div><div class="pcap"></div><div class="btns pbtn" style="margin-top:10px"><button class="btn ghost">◀</button><button class="btn">다음 단계 ▶</button><button class="btn ghost">자동 재생</button><button class="btn ghost">처음</button><span class="pn"></span></div>';
  const [b0,b1,b2,b3]=el.querySelectorAll('button'),pc=el.querySelector('.pc');
  function draw(){const f=frames[k],a=Array.isArray(f)?f:[f,''];pc.innerHTML=typeof a[0]==='function'?a[0]():a[0];pc.style.animation='none';pc.offsetWidth;pc.style.animation='';el.querySelector('.pcap').innerHTML=a[1]||'';el.querySelector('.pn').textContent=(k+1)+' / '+frames.length;b0.disabled=k===0;b1.disabled=k===frames.length-1;}
  const stop=()=>{clearInterval(t);t=null;b2.textContent='자동 재생';};
  const go=n=>{k=Math.max(0,Math.min(frames.length-1,n));draw();if(k===frames.length-1)stop();};
  b0.onclick=()=>{stop();go(k-1)};b1.onclick=()=>{stop();go(k+1)};b3.onclick=()=>{stop();go(0)};
  b2.onclick=()=>{if(t){stop();return;}if(k===frames.length-1)go(0);b2.textContent='멈춤';t=setInterval(()=>go(k+1),o.ms||1100);};
  addEventListener('slide',e=>{if(!e.detail.contains(el))stop();});
  const p={go,last:()=>{if(o.all)el.innerHTML='<div class="pall" style="grid-template-columns:repeat('+o.all+',1fr)">'+frames.map(f=>'<div>'+f[0]+f[1].replace(/^시작:.*$/,'시작: 바이트')+'</div>').join('')+'</div>';else go(o.print??frames.length-1)}};players.push(p);draw();return p;
}
/* SVG 위 점 끌기 */
function drag(svg,cb){svg.classList.add('drag');svg.style.touchAction='none';let d=false;const pt=e=>{const r=svg.getBoundingClientRect(),v=svg.viewBox.baseVal;return [(e.clientX-r.left)/r.width*v.width,(e.clientY-r.top)/r.height*v.height];};
  svg.addEventListener('pointerdown',e=>{d=true;svg.setPointerCapture(e.pointerId);cb(...pt(e),true);});svg.addEventListener('pointermove',e=>{if(d)cb(...pt(e),false);});svg.addEventListener('pointerup',()=>d=false);}
