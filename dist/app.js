import {DATA} from './characters.js';
const chars=Object.keys(DATA), $=id=>document.getElementById(id);
const tips=[
['1','One little line, from left to right.'],['2','Two lines. The bottom line is longer.'],['3','Three lines, like three steps.'],['10','Draw across, then down.'],
['🧍','Two strokes make a person standing.'],['🐘','A big person with arms stretched out.'],['🐥','Little strokes around a middle line.'],['👄','A mouth is like an open little box.'],
['☀️','The sun lights up our day.'],['🌙','The moon shines at night.'],['⛰️','Three peaks make a mountain.'],['💧','Water flows down and out.'],
['🔥','Fire flickers with four strokes.'],['🌳','A tree with a trunk and branches.'],['🌱','Plants grow in the soil.'],['🎯','A line goes through the middle.'],
['⬆️','Up is above the long bottom line.'],['⬇️','Down is below the long top line.']];
const theme=i=>i<4?'Numbers':i<8?'People & sizes':i<12?'Nature':i<16?'Everyday concepts':'Directions';
let done=new Set();let index=0;try{const saved=JSON.parse(localStorage.getItem('hanzi-adventure-v1')||'{}');done=new Set((saved.done||[]).filter(c=>chars.includes(c)));index=Math.min(chars.length-1,Math.max(0,Number(saved.index)||0))}catch{}
let current=0,accepted=[],drawing=null,complete=false,mode='trace',demoProgress=null,demoToken=0,sceneAPI=null;
const board=$('board'),ctx=board.getContext('2d');let dim=430;
function save(){try{localStorage.setItem('hanzi-adventure-v1',JSON.stringify({done:[...done],index}))}catch{}}
function points(path){
 let out=[],last=null;for(const item of path){const [op,...v]=item;if(op==='M'){last={x:v[0],y:v[1]};out.push(last);continue;}
 const start=last,end=op==='L'?{x:v[0],y:v[1]}:{x:v[4],y:v[5]};const steps=op==='L'?Math.max(2,Math.ceil(Math.hypot(end.x-start.x,end.y-start.y)/2.5)):20;
 for(let i=1;i<=steps;i++){const t=i/steps,u=1-t;out.push(op==='L'?{x:start.x+(end.x-start.x)*t,y:start.y+(end.y-start.y)*t}:{x:u*u*u*start.x+3*u*u*t*v[0]+3*u*t*t*v[2]+t*t*t*end.x,y:u*u*u*start.y+3*u*u*t*v[1]+3*u*t*t*v[3]+t*t*t*end.y});}last=end;
 }return out;
}
const tracks=chars.map(c=>DATA[c][2].map(points));
const scale=()=>dim/100;
function trace(pts,color,width,dashed=false){if(!pts?.length)return;ctx.beginPath();ctx.setLineDash(dashed?[4*scale(),3*scale()]:[]);ctx.lineWidth=width*scale();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=color;ctx.moveTo(pts[0].x*scale(),pts[0].y*scale());for(const p of pts.slice(1))ctx.lineTo(p.x*scale(),p.y*scale());if(pts.length===1)ctx.lineTo(pts[0].x*scale()+.1,pts[0].y*scale());ctx.stroke();ctx.setLineDash([]);}
function dot(p,r,color){ctx.beginPath();ctx.fillStyle=color;ctx.arc(p.x*scale(),p.y*scale(),r*scale(),0,Math.PI*2);ctx.fill();}
function render(){
 const s=scale();ctx.clearRect(0,0,dim,dim);ctx.fillStyle='#fffdf7';ctx.fillRect(0,0,dim,dim);
 ctx.lineWidth=1.15;ctx.strokeStyle='#dce5d6';ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(dim/2,0);ctx.lineTo(dim/2,dim);ctx.moveTo(0,dim/2);ctx.lineTo(dim,dim/2);ctx.stroke();ctx.setLineDash([]);
 const ps=tracks[index];
 if(mode==='trace'||demoProgress!==null){ps.forEach((p,i)=>{if(i>=current)trace(p,i===current?'#b4d7b0':'#e0e6dc',i===current?6:5.5);});}
 accepted.forEach(p=>trace(p,'#386b53',4.5));
 if(!complete&&current<ps.length){
 const p=ps[current];if(demoProgress!==null){let a=p.slice(0,Math.max(1,Math.floor(demoProgress*p.length)));trace(a,'#397f60',5);dot(a[a.length-1],2.6,'#f5ba42')}
 else if(mode==='trace'&&!drawing){const start=p[0],next=p[Math.min(Math.floor(p.length*.2),4)];dot(start,4.1,'#fff');dot(start,2.9,'#56ae72');ctx.beginPath();ctx.lineWidth=1.2*s;ctx.strokeStyle='#fff';ctx.moveTo(start.x*s,start.y*s);const dx=next.x-start.x,dy=next.y-start.y,l=Math.hypot(dx,dy)||1;ctx.lineTo((start.x+dx/l*1.8)*s,(start.y+dy/l*1.8)*s);ctx.stroke();}
 }
 if(drawing)trace(drawing,'#386b53',4.5);
}
function resize(){const box=board.getBoundingClientRect();dim=box.width;let dpr=Math.min(devicePixelRatio||1,2);board.width=Math.round(dim*dpr);board.height=Math.round(dim*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);render()}
new ResizeObserver(resize).observe(board);
function position(e){const r=board.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*100,y:(e.clientY-r.top)/r.height*100}}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function length(a){return a.slice(1).reduce((n,p,i)=>n+dist(a[i],p),0)}
function scoreStroke(attempt,target){
 if(attempt.length<2)return false;const tol=mode==='trace'?13:17, start=attempt[0],end=attempt.at(-1);if(dist(start,target[0])>tol||dist(end,target.at(-1))>tol)return false;
 const total=length(attempt),expected=length(target);if(total<expected*.55||total>expected*2.2)return false;
 let sample=[];for(let i=0;i<attempt.length-1;i++){let a=attempt[i],b=attempt[i+1],steps=Math.max(1,Math.ceil(dist(a,b)/3));for(let j=0;j<steps;j++){let t=j/steps;sample.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});}}sample.push(end);
 let covered=target.filter(p=>sample.some(q=>dist(p,q)<tol*.85)).length/target.length;
 let near=sample.filter(p=>target.some(q=>dist(p,q)<tol)).length/sample.length;
 return covered>=.76&&near>=.83;
}
board.addEventListener('pointerdown',e=>{if(complete||demoProgress!==null||drawing)return;e.preventDefault();board.setPointerCapture(e.pointerId);drawing=[position(e)];render()});
board.addEventListener('pointermove',e=>{if(!drawing)return;e.preventDefault();const p=position(e);if(dist(p,drawing.at(-1))>.4)drawing.push(p);render()});
board.addEventListener('pointerup',e=>{if(!drawing)return;drawing.push(position(e));const attempt=drawing;drawing=null;if(scoreStroke(attempt,tracks[index][current])){accepted.push(attempt);current++;if(current===tracks[index].length){finish()}else{feedback('Great stroke! Follow the next one.');sceneAPI?.bounce(false);updateStroke();} }else{feedback('Almost! Try again from the beginning of the stroke.');}render()});
board.addEventListener('pointercancel',()=>{drawing=null;render()});
function feedback(t){$('feedback').textContent=t}
function updateStroke(){const n=tracks[index].length;$('strokeMeter').replaceChildren(...Array.from({length:n},(_,i)=>{let s=document.createElement('span');s.className='step '+(i<current?'done':i===current?'active':'');return s}));$('strokeCounter').textContent=complete?'Finished!':`Stroke ${current+1} of ${n}`;$('next').disabled=!complete;$('demo').disabled=complete}
function progress(){ $('starCount').textContent=done.size;$('progressText').textContent=`${done.size} / ${chars.length}`;$('progressFill').style.width=(done.size/chars.length*100)+'%';$('gardenBadge').textContent=`🌱 ${done.size} ${done.size===1?'flower':'flowers'}`;sceneAPI?.flowers(done.size);trail()}
function trail(){let root=$('wordTrail');root.replaceChildren(...chars.map((c,i)=>{let b=document.createElement('button');b.className='word-tile'+(i===index?' active':'')+(done.has(c)?' finished':'');let han=document.createElement('span');han.className='hanzi';han.textContent=c;let pin=document.createElement('span');pin.className='tile-pinyin';pin.textContent=DATA[c][0];b.append(han,pin);b.setAttribute('aria-label',DATA[c][1]+(done.has(c)?', completed':''));if(i===index)b.setAttribute('aria-current','true');b.onclick=()=>load(i);return b}));}
function load(i,m='trace'){index=i;mode=m;current=0;accepted=[];drawing=null;complete=false;demoProgress=null;demoToken++;$('celebration').hidden=true;const c=chars[index],d=DATA[c];$('chapter').textContent=`${theme(index).toUpperCase()} · ${index+1} OF ${chars.length}`;$('symbol').textContent=c;$('pinyin').textContent=d[0];$('meaning').textContent=d[1];$('wordTitle').textContent=d[1][0].toUpperCase()+d[1].slice(1);$('wordIcon').textContent=tips[index][0];$('wordTip').textContent=tips[index][1];$('modeLabel').textContent=mode==='trace'?'TRACE':'MEMORY';$('taskTitle').textContent=mode==='trace'?'Trace the character':'Write from memory';$('instruction').textContent=mode==='trace'?'Start at the green dot. Follow the line.':'Try to remember the strokes in order.';$('baoTitle').textContent='You can do it!';$('baoWords').textContent='Take your time. Every stroke helps our garden grow.';$('memory').textContent=mode==='trace'?'✎ Try without guides':'✎ Return to tracing';$('next').textContent=index===chars.length-1?'Finish garden':'Next word';feedback(mode==='trace'?'Follow the little green starting dot.':'Write the first stroke in the empty square.');updateStroke();progress();save();render();requestAnimationFrame(()=>{let active=$('wordTrail').querySelector('.active');if(active){const a=active.offsetLeft,r=$('wordTrail');if(active.getBoundingClientRect().right>r.getBoundingClientRect().right||active.getBoundingClientRect().left<r.getBoundingClientRect().left)active.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});}})}
function finish(){complete=true;const earned=!done.has(chars[index]);done.add(chars[index]);save();progress();updateStroke();$('baoTitle').textContent=done.size===chars.length?'You filled the garden!':'Wonderful, San San!';$('baoWords').textContent=done.size===chars.length?'Every flower is blooming. You learned all 18 characters!':earned?'A new flower grew in our garden. Keep exploring!':'Practice makes you even better!';feedback('Amazing! You finished the character.');$('celebration').hidden=false;sceneAPI?.bounce(true);setTimeout(()=>{$('celebration').hidden=true},1100);}
$('clear').onclick=()=>load(index,mode);$('next').onclick=()=>{if(!complete)return;if(index===chars.length-1){let next=chars.findIndex(c=>!done.has(c));if(next!==-1)load(next);else{toast('You completed all 18 words! ★');load(0)}}else load(index+1)}
$('memory').onclick=()=>load(index,mode==='trace'?'memory':'trace');
$('demo').onclick=()=>{if(complete)return;const token=++demoToken;let begin=performance.now();const tick=t=>{if(token!==demoToken)return;demoProgress=Math.min(1,(t-begin)/1150);render();if(demoProgress<1)requestAnimationFrame(tick);else setTimeout(()=>{if(token===demoToken){demoProgress=null;render();feedback('Now your turn!');}},450)};requestAnimationFrame(tick);feedback('Watch how Bao writes this stroke.')};
$('speak').onclick=()=>{if(!('speechSynthesis'in window)){toast('This browser does not support speech.');return}let u=new SpeechSynthesisUtterance(chars[index]);u.lang='zh-CN';let voices=speechSynthesis.getVoices();let chinese=voices.find(v=>/^zh[-_]CN/i.test(v.lang))||voices.find(v=>v.lang.startsWith('zh'));if(chinese)u.voice=chinese;u.rate=.72;u.pitch=1.11;speechSynthesis.cancel();u.onerror=()=>toast('Chinese speech is unavailable on this device.');speechSynthesis.speak(u)};
$('resetProgress').onclick=()=>{if(confirm('Start a new garden? Your saved stars will be cleared.')){done.clear();load(0)}};
let toastTimer;function toast(s){$('toast').textContent=s;$('toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.display='none',3500)}
load(index);
import('./scene.js').then(m=>{sceneAPI=m.makeGarden($('scene'));sceneAPI?.flowers(done.size)}).catch(e=>console.warn('3D scene unavailable',e));
