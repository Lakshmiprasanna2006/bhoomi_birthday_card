const $=id=>document.getElementById(id),pages=[...document.querySelectorAll('.page')],names=['welcome','countdown','wish','memories','letter','secret'];
let index=0;
/* photos: try images/… first, fall back to a tap-to-add frame */
const db=new Promise(r=>{try{const q=indexedDB.open('bhoomi',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}});
const keep=(i,bl)=>db.then(d=>{try{d&&d.transaction('p','readwrite').objectStore('p').put(bl,i)}catch(e){}});
const recall=(i,cb)=>db.then(d=>{try{if(!d)return;const q=d.transaction('p').objectStore('p').get(i);q.onsuccess=()=>q.result&&cb(q.result)}catch(e){}});
const caps=['Our little selfie','A closer little moment','A lovely day outdoors','A candid memory','A smile to remember','Together with our people'],rots=[-3,2,-1,3,-2,1];
caps.forEach((c,i)=>{const b=document.createElement('button');b.className='polaroid';b.style.setProperty('--rot',rots[i]+'deg');if(i%3==1)b.style.marginTop='22px';
b.innerHTML='<div class="pic">＋<img alt="Memory '+(i+1)+'" src="images/bhoomi_memory_'+(i+1)+'.jpg"></div><span>'+c+'</span>';
const img=b.querySelector('img'),f=document.createElement('input');f.type='file';f.accept='image/*';f.hidden=true;b.append(f);
img.onerror=()=>img.style.display='none';img.onload=()=>img.style.display='block';
b.onclick=()=>f.click();const setPic=bl=>{img.style.display='block';img.src=URL.createObjectURL(bl)};
f.onchange=()=>{if(f.files[0]){setPic(f.files[0]);keep(i,f.files[0])}};recall(i,setPic);
$('photoGrid').append(b)});
/* letter stagger + dots */
document.querySelectorAll('.letter-paper>*').forEach((e,i)=>e.style.setProperty('--i',i));
pages.forEach((p,i)=>{const b=document.createElement('button');b.setAttribute('aria-label','Go to page '+(i+1));b.onclick=()=>show(i);$('dots').append(b)});
function show(n,fromHash){if(n<0||n>=pages.length||n===index&&$('dots').children[n].classList.contains('on'))return;
const old=pages[index];old.classList.remove('active');old.classList.add('exit');setTimeout(()=>old.classList.remove('exit'),320);
index=n;pages[n].classList.add('active');pages[n].scrollTop=0;if(!fromHash){const hd=pages[n].querySelector('h1,h2');hd&&hd.focus({preventScroll:true})}
$('counter').textContent=String(n+1).padStart(2,'0')+' / 06';$('progress').style.width=((n+1)/6*100)+'%';
$('back').disabled=n===0;$('next').textContent=n===5?'Read again ↺':'Next →';
[...$('dots').children].forEach((d,i)=>d.classList.toggle('on',i===n));
if(!fromHash)try{history.replaceState(null,'','#'+names[n])}catch(e){}
if(n===5||n===1&&$('days').textContent==='🎉')burst()}
const go=d=>index===5&&d===1?show(0):show(index+d);
$('back').onclick=()=>go(-1);$('next').onclick=()=>go(1);
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||document.body.classList.contains('locked'))return;if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)});
let sx=null;addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});
addEventListener('touchend',e=>{if(sx===null||document.body.classList.contains('locked'))return;const d=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(d)>70&&e.target.tagName!=='INPUT')go(d<0?1:-1)},{passive:true});
addEventListener('hashchange',()=>{const n=names.indexOf(location.hash.slice(1));if(n>=0)show(n,true)});
/* sparkle on tap */
addEventListener('pointerdown',e=>{if(e.target.closest('button,input'))return;const s=document.createElement('span');s.className='spark';s.textContent='♡';s.style.left=e.clientX-8+'px';s.style.top=e.clientY-8+'px';document.body.append(s);setTimeout(()=>s.remove(),1100)});
/* countdown: always aims at the next January 27 */
function target(){const n=new Date();let t=new Date(n.getFullYear(),0,27);if(n-t>=86400000)t=new Date(n.getFullYear()+1,0,27);return t}
function tick(){const t=target(),n=new Date(),x=t-n,isToday=n.getMonth()==0&&n.getDate()==27;
$('dateLabel').textContent='January 27 · '+t.getFullYear();
if(isToday||x<=0){$('days').textContent='🎉';['hours','mins','secs'].forEach(k=>$(k).textContent='00');$('countMsg').textContent='It’s today! Happy Birthday, Bhoomi! 🎂💗';return}
const dd=Math.floor(x/864e5);$('countMsg').textContent=dd>30?'A whole day dedicated to celebrating the lovely human you are. I can’t wait to celebrate you! 💗':dd<=1?'Almost here — the big day is nearly tomorrow! 🎀':'Only '+dd+' sleeps to go… I can’t wait to celebrate you! 💗';$('days').textContent=dd;$('hours').textContent=String(Math.floor(x%864e5/36e5)).padStart(2,'0');$('mins').textContent=String(Math.floor(x%36e5/6e4)).padStart(2,'0');$('secs').textContent=String(Math.floor(x%6e4/1e3)).padStart(2,'0')}
tick();setInterval(tick,1000);
/* cake */
function blow(){const sc=$('cakeScene');if(sc.classList.contains('blown'))return;sc.classList.add('blown');
const w=$('wish').value.trim();$('cakeText').textContent=w?'Your wish — “'+w+'” — is on its way, Bhoomi. May it come true. ✨':'Your wish is on its way, Bhoomi. May it come true. ✨';
$('blowBtn').textContent='Wish sent with love ♡';$('blowBtn').disabled=true;$('micBtn').style.display='none';
if(w){const s=document.createElement('div');s.className='wishfloat';s.textContent=w;sc.append(s)}burst()}
$('blowBtn').onclick=blow;$('cakeScene').onclick=blow;
$('micBtn').onclick=async()=>{try{const s=await navigator.mediaDevices.getUserMedia({audio:true}),c=new(window.AudioContext||window.webkitAudioContext)(),a=c.createAnalyser();c.createMediaStreamSource(s).connect(a);a.fftSize=512;const d=new Uint8Array(a.fftSize);$('micBtn').textContent='🎤 Listening… blow!';(function l(){if($('cakeScene').classList.contains('blown')){s.getTracks().forEach(t=>t.stop());c.close();return}a.getByteTimeDomainData(d);let m=0;d.forEach(v=>m=Math.max(m,Math.abs(v-128)));if(m>70)blow();else requestAnimationFrame(l)})()}catch(e){$('micBtn').textContent='Mic unavailable — just tap ♡'}};
$('envelope').onclick=function(){if(this.classList.contains('open'))return;this.classList.add('open');setTimeout(()=>{$('secretCopy').classList.add('show');typeSecret();burst()},650)};
/* drifting petals */
{const pw=document.createElement('div');pw.className='petals';for(let i=0;i<14;i++){const p=document.createElement('span');p.className='petal';p.textContent=['✿','♡','❀'][i%3];p.style.cssText='left:'+Math.random()*100+'%;font-size:'+(12+Math.random()*16)+'px;animation-duration:'+(12+Math.random()*12)+'s;animation-delay:-'+Math.random()*20+'s';pw.append(p)}document.body.prepend(pw)}
/* typewriter for the secret */
const sp=$('secretCopy').querySelector('p'),sfull=sp.textContent;sp.style.minHeight=sp.offsetHeight+'px';
function typeSecret(){let i=0;sp.textContent='';(function t(){sp.textContent=sfull.slice(0,++i);if(i<sfull.length)setTimeout(t,24)})()}
/* confetti */
const cv=$('confetti'),cx=cv.getContext('2d');let ps=[],run=false;
const fit=()=>{cv.width=innerWidth;cv.height=innerHeight};addEventListener('resize',fit);fit();
function burst(){for(let i=0;i<150;i++)ps.push({x:Math.random()*cv.width,y:-20-Math.random()*cv.height*.35,w:4+Math.random()*7,h:7+Math.random()*9,vy:2+Math.random()*4,r:Math.random()*6,s:(Math.random()-.5)*.16,c:['#d75e8c','#f3a4bd','#e9dff2','#f3d7a2','#fff'][i%5]});if(!run){run=true;draw()}}
function draw(){cx.clearRect(0,0,cv.width,cv.height);ps.forEach(p=>{p.y+=p.vy;p.x+=Math.sin(p.y/24);p.r+=p.s;cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.w/2,-p.h/2,p.w,p.h);cx.restore()});ps=ps.filter(p=>p.y<cv.height+20);if(ps.length)requestAnimationFrame(draw);else run=false}
/* music box: “Happy Birthday” melody, soft and looping */
let ac=null,on=false,mi=0,timer=null;
const mel=[[523.25,.75],[523.25,.25],[587.33,1],[523.25,1],[698.46,1],[659.25,2],[523.25,.75],[523.25,.25],[587.33,1],[523.25,1],[783.99,1],[698.46,2],[523.25,.75],[523.25,.25],[1046.5,1],[880,1],[698.46,1],[659.25,1],[587.33,2],[932.33,.75],[932.33,.25],[880,1],[698.46,1],[783.99,1],[698.46,2]];
function play(){if(!on)return;const[f,b]=mel[mi++%mel.length],t=ac.currentTime;showLyric((mi-1)%mel.length);
[[f,.05,'sine'],[f/2,.02,'triangle']].forEach(([fr,v,ty])=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.value=fr;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+b*.5+.5);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+b*.5+.55)});
timer=setTimeout(play,b*480+(mi%mel.length===0?900:0))}
$('musicBtn').onclick=()=>{const b=$('musicBtn');if(on){on=false;clearTimeout(timer);$('lyric').innerHTML='';b.textContent='♫ Play a melody';return}
ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();on=true;b.textContent='♫ Pause melody';play()};
/* gate: tap and hold */
{const g=$('gate'),hb=$('holdBtn'),ring=$('ring'),hint=$('holdHint'),HOLD=1400;let t0=0,raf=0,done=false;
const set=p=>ring.style.strokeDashoffset=327*(1-p);
function step(){const p=Math.min((performance.now()-t0)/HOLD,1);set(p);if(p>=1)unlock();else raf=requestAnimationFrame(step)}
function start(e){if(done||raf&&hb.classList.contains('holding'))return;e.preventDefault();t0=performance.now();hb.classList.add('holding');raf=requestAnimationFrame(step)}
function stop(){if(done||!hb.classList.contains('holding'))return;cancelAnimationFrame(raf);raf=0;hb.classList.remove('holding');set(0);hint.textContent='Almost! Hold a little longer ♡'}
function unlock(){done=true;document.body.classList.remove('locked');g.classList.add('gone');burst();try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}setTimeout(()=>g.remove(),950)}
hb.addEventListener('pointerdown',start);['pointerup','pointercancel','pointerleave'].forEach(n=>hb.addEventListener(n,stop));
hb.addEventListener('contextmenu',e=>e.preventDefault());
hb.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)start(e)});hb.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')stop()})}
/* extras */
const syl=['Hap-','py ','birth-','day ','to ','you','Hap-','py ','birth-','day ','to ','you','Hap-','py ','birth-','day ','dear ','Bhoo-','mi','Hap-','py ','birth-','day ','to ','you'],bounds=[[0,6],[6,12],[12,19],[19,25]];
function showLyric(k){const r=bounds.find(r=>k>=r[0]&&k<r[1]);$('lyric').innerHTML='<span class="line">'+syl.slice(r[0],r[1]).map((s,j)=>j+r[0]===k?'<b>'+s+'</b>':s).join('')+'</span>'}
document.querySelectorAll('h1,h2').forEach(h=>h.tabIndex=-1);
$('themeBtn').onclick=()=>{const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;r.dataset.theme=dark?'light':'dark'};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&on)$('musicBtn').click()});
let lt=0;addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||Date.now()-lt<110||matchMedia('(prefers-reduced-motion: reduce)').matches)return;lt=Date.now();const s=document.createElement('span');s.className='spark';s.textContent='✧';s.style.cssText='font-size:12px;left:'+(e.clientX+6)+'px;top:'+(e.clientY+6)+'px';document.body.append(s);setTimeout(()=>s.remove(),1100)});
$('shareBtn').onclick=async()=>{const b=$('shareBtn'),u=location.href.split('#')[0],d={title:'A birthday card for Bhoomi',text:'Open this little birthday surprise ♡',url:u};try{if(navigator.share){await navigator.share(d)}else{await navigator.clipboard.writeText(u);b.textContent='Link copied ♡'}}catch(e){b.textContent='Copy the address bar link ♡'}};
/* init */
const h=names.indexOf(location.hash.slice(1));$('dots').children[0].classList.add('on');$('progress').style.width='16.66%';if(h>0){index=0;pages[0].classList.remove('active');pages[0].classList.add('active');show(h,true)}
