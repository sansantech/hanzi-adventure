import {WORDS} from './words.js';
import * as THREE from './vendor/three.module.js';
// onTap receives the character whose gift was tapped, or null for Bao.
export function makeGarden(host,onTap){
let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch{return makeFallback(host,onTap)}
host.replaceChildren(renderer.domElement);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setClearColor(0xcee9e6,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,.1,70);camera.position.set(5.7,4.1,8.8);camera.lookAt(0,1.15,0);
scene.add(new THREE.HemisphereLight(0xffffff,0x799a82,2.2));let sun=new THREE.DirectionalLight(0xfff1d3,3);sun.position.set(-3,7,5);scene.add(sun);
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.86});
const M={grass:mat(0x8bc672),earth:mat(0xb48c63),white:mat(0xfffbef),black:mat(0x30383a),pink:mat(0xf2a995),leaf:mat(0x4c9e6d),leaf2:mat(0x79b86d),wood:mat(0x956749),stone:mat(0xa1b7a6)};
function mesh(geo,m,x,y,z,parent=scene){let o=new THREE.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o}
const sphere=(parent,m,x,y,z,sx,sy=sx,sz=sx)=>{let o=mesh(new THREE.SphereGeometry(1,24,16),m,x,y,z,parent);o.scale.set(sx,sy,sz);return o};
const island=new THREE.Group();scene.add(island);
mesh(new THREE.CylinderGeometry(2.62,2.2,.4,48),M.earth,0,-.26,0,island);
mesh(new THREE.CylinderGeometry(2.68,2.56,.2,48),M.grass,0,.02,0,island);
for(let i=0;i<9;i++){let a=i*2.399;let r=2.42+.08*Math.sin(i);sphere(island,M.stone,r*Math.cos(a),.05,r*Math.sin(a),.13,.07,.12)}
const bao=new THREE.Group();island.add(bao);bao.position.set(0,.10,0);
sphere(bao,M.white,0,.70,0,.72,.78,.60);
sphere(bao,M.black,-.59,.75,.08,.28,.49,.30).rotation.z=-.3;sphere(bao,M.black,.59,.75,.08,.28,.49,.30).rotation.z=.3;
sphere(bao,M.black,-.4,.23,.37,.34,.23,.42);sphere(bao,M.black,.4,.23,.37,.34,.23,.42);
let head=new THREE.Group();bao.add(head);head.position.set(0,1.46,0);
sphere(head,M.white,0,0,0,.79,.68,.65);
sphere(head,M.black,-.57,.47,-.04,.29,.30,.25);sphere(head,M.black,.57,.47,-.04,.29,.30,.25);
let p1=sphere(head,M.black,-.30,.015,.55,.21,.27,.11);p1.rotation.z=-.30;let p2=sphere(head,M.black,.30,.015,.55,.21,.27,.11);p2.rotation.z=.30;
sphere(head,M.white,-.29,.055,.64,.09,.105,.05);sphere(head,M.white,.29,.055,.64,.09,.105,.05);sphere(head,M.black,-.28,.045,.685,.048,.06,.025);sphere(head,M.black,.28,.045,.685,.048,.06,.025);
sphere(head,M.black,0,-.18,.64,.115,.075,.09);
sphere(head,M.pink,-.49,-.20,.50,.11,.065,.046);sphere(head,M.pink,.49,-.20,.50,.11,.065,.046);
let smile=new THREE.CatmullRomCurve3([new THREE.Vector3(-.13,-.28,.62),new THREE.Vector3(0,-.34,.65),new THREE.Vector3(.13,-.28,.62)]);mesh(new THREE.TubeGeometry(smile,16,.023,8,false),M.black,0,0,0,head);
// Places a gift as the camera sees it: right of Bao, and toward the viewer.
const place=(g,right,toward,y=.11)=>g.position.set(right*.84+toward*.54,y,-right*.54+toward*.84);
const cylinder=(g,m,x,y,z,top,bottom,h)=>mesh(new THREE.CylinderGeometry(top,bottom,h,16),m,x,y,z,g);
const cone=(g,m,x,y,z,r,h)=>mesh(new THREE.ConeGeometry(r,h,20),m,x,y,z,g);
const glow=c=>new THREE.MeshBasicMaterial({color:c});
const C={sun:glow(0xffc93c),moon:glow(0xfff0a8),water:mat(0x59b9e6),flame:glow(0xff8a2b),spark:glow(0xffd84d),grey:mat(0x9fb0c4),peak:mat(0x7d93a0),chick:mat(0xffd84f),beak:mat(0xf08a34),red:mat(0xe8584f),skin:mat(0xf4c7a1),blue:mat(0x4f8fd0)};
const petals=[0xf4b852,0xf2a8bc,0xaf9de1,0xf08080,0xffffff].map(mat);
function flower(g,x,z,s,i){let f=new THREE.Group();f.position.set(x,0,z);f.scale.setScalar(s);f.rotation.y=.57;g.add(f);cylinder(f,M.leaf,0,.2,0,.025,.03,.4);for(let j=0;j<5;j++){let b=j*Math.PI*2/5;sphere(f,petals[i%5],.12*Math.cos(b),.42+.12*Math.sin(b),0,.09,.09,.05)}sphere(f,C.sun,0,.42,.05,.07,.07,.05)}
const row=n=>g=>{for(let i=0;i<n;i++){let k=(i-(n-1)/2)*.36;flower(g,k*.84,-k*.54,1.1,i+n)}};
// Finishing a word adds its own gift, so the garden itself shows what each word means.
const GIFTS={
'一':g=>{place(g,-.95,1.95);row(1)(g)},
'二':g=>{place(g,-.2,1.8);row(2)(g)},
'三':g=>{place(g,-1.95,1.05);row(3)(g)},
'十':g=>{place(g,0,0);for(let i=0;i<10;i++){let a=i*Math.PI/5+.2;flower(g,Math.cos(a)*2.5,Math.sin(a)*2.5,.6,i)}},
'人':g=>{place(g,1.75,.05);cylinder(g,C.blue,-.08,.16,0,.06,.06,.32);cylinder(g,C.blue,.08,.16,0,.06,.06,.32);sphere(g,C.red,0,.46,0,.17,.22,.14);sphere(g,C.skin,0,.80,0,.17);sphere(g,M.wood,0,.88,-.04,.18,.13,.17)},
'大':g=>{place(g,-1.75,-.25);g.rotation.y=.35;sphere(g,C.grey,0,.62,0,.48,.44,.55);for(let x of[-.24,.24])for(let z of[-.28,.28])cylinder(g,C.grey,x,.2,z,.12,.13,.4);sphere(g,C.grey,0,.86,.58,.32,.33,.28);sphere(g,C.grey,-.36,.9,.5,.24,.28,.06);sphere(g,C.grey,.36,.9,.5,.24,.28,.06);for(let i=0;i<5;i++)sphere(g,C.grey,0,.74-i*.12,.86+Math.sin(i*.7)*.09,.1-.009*i);sphere(g,M.black,-.13,.95,.83,.04);sphere(g,M.black,.13,.95,.83,.04)},
'小':g=>{place(g,.75,1.65);g.rotation.y=.4;sphere(g,C.chick,0,.17,0,.17,.16,.19);sphere(g,C.chick,0,.38,.07,.13);cone(g,C.beak,0,.37,.22,.04,.1).rotation.x=Math.PI/2;sphere(g,M.black,-.06,.42,.17,.022);sphere(g,M.black,.06,.42,.17,.022)},
'口':g=>{head.add(g);g.position.set(0,-.27,.72);let b=cylinder(g,M.leaf2,.2,0,0,.05,.05,.75);b.rotation.z=1.35;sphere(g,M.leaf,.55,.17,0,.17,.05,.07);sphere(g,M.leaf,.6,.03,0,.15,.05,.06)},
'日':g=>{scene.add(g);place(g,-2.2,-1.5,3.5);sphere(g,C.sun,0,0,0,.42);for(let i=0;i<8;i++){let a=i*Math.PI/4,r=cone(g,C.sun,Math.sin(a)*.6*.84,Math.cos(a)*.6,-Math.sin(a)*.6*.54,.08,.2);r.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),r.position.clone().normalize())}},
'月':g=>{scene.add(g);place(g,2.3,-1.5,3.4);g.rotation.y=.57;let s=new THREE.Shape();s.absarc(0,0,.44,.9,5.4,false);s.absarc(.2,0,.36,5.15,1.13,true);mesh(new THREE.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false}),C.moon,0,0,0,g)},
'山':g=>{place(g,-1.05,-1.65);for(let [k,h,r] of[[-.55,1.2,.5],[0,2,.68],[.55,1.35,.5]]){cone(g,C.peak,k*.84,h/2,-k*.54,r,h);cone(g,M.white,k*.84,h*.86,-k*.54,r*.3,h*.3)}},
'水':g=>{place(g,-.95,1.25,.12);cylinder(g,M.stone,0,0,0,.55,.55,.03);cylinder(g,C.water,0,.02,0,.48,.48,.04)},
'火':g=>{place(g,1.75,1.05);for(let i=0;i<3;i++){let l=cylinder(g,M.wood,0,.07,0,.055,.055,.6);l.rotation.set(Math.PI/2,0,i*Math.PI/3)}cone(g,C.flame,0,.36,0,.2,.56);cone(g,C.spark,0,.27,.09,.11,.32)},
'木':g=>{place(g,1.45,-1.35);cylinder(g,M.wood,0,.5,0,.11,.15,1);sphere(g,M.leaf,0,1.35,0,.55,.65,.55);sphere(g,M.leaf2,-.32,1.15,.1,.35,.4,.35);sphere(g,M.leaf2,.32,1.2,0,.36,.42,.36)},
'土':g=>{place(g,1.15,.95);sphere(g,M.wood,0,0,0,.3,.13,.3);cylinder(g,M.leaf,0,.22,0,.025,.025,.25);sphere(g,M.leaf2,-.1,.37,0,.12,.05,.06).rotation.z=-.5;sphere(g,M.leaf2,.1,.37,0,.12,.05,.06).rotation.z=.5},
'中':g=>{bao.add(g);g.position.set(0,.78,.6);sphere(g,C.red,-.07,.05,0,.1,.1,.05);sphere(g,C.red,.07,.05,0,.1,.1,.05);let t=cone(g,C.red,0,-.06,0,.155,.2);t.rotation.z=Math.PI;t.scale.z=.32},
'上':g=>{place(g,1.05,-.5);let y=2.75;sphere(g,C.red,0,y,0,.3,.36,.3);cone(g,C.red,0,y-.38,0,.07,.1);cylinder(g,M.white,0,y/2-.15,0,.012,.012,y-.5)},
'下':g=>{place(g,1.5,1.75,-.25);cylinder(g,M.wood,0,-.12,0,.015,.015,.4);sphere(g,C.red,0,-.5,0,.27,.22,.27);cylinder(g,C.sun,0,-.28,0,.12,.12,.06);cylinder(g,C.sun,0,-.72,0,.12,.12,.06);cylinder(g,C.sun,0,-.84,0,.02,.04,.2)}};
const gifts=new Map();
function show(chars){
 const first=!gifts.size&&chars.length>1;
 for(const [c,g] of gifts)if(!chars.includes(c)){g.removeFromParent();gifts.delete(c)}
 for(const c of chars)if(!gifts.has(c)){const g=new THREE.Group();g.userData.char=c;island.add(g);GIFTS[c](g);g.userData.grown=first||reduced?1:0;g.scale.setScalar(g.userData.grown||.001);gifts.set(c,g)}
}
const ray=new THREE.Raycaster();
renderer.domElement.addEventListener('click',e=>{const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);
 let o=ray.intersectObjects([...gifts.values(),bao])[0]?.object;while(o&&o!==bao&&!o.userData.char)o=o.parent;if(o)onTap(o.userData.char??null)});
let clouds=[];for(let i=0;i<4;i++){const g=new THREE.Group();let cloud=mat(0xf6fbf7);sphere(g,cloud,0,0,0,.5,.22,.25);sphere(g,cloud,-.3,-.01,0,.32,.17,.2);sphere(g,cloud,.28,.04,0,.36,.22,.22);g.position.set((i-1.5)*2.9,2.9+(i%2)*.45,-3.5-(i%2));scene.add(g);clouds.push(g)}
let bounce=0,clock=new THREE.Clock();const resize=()=>{const r=host.getBoundingClientRect();if(!r.width||!r.height)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.position.set(5.7,4.25,8.8).multiplyScalar(Math.max(1.08,1.06/camera.aspect));camera.lookAt(0,1.03,0);camera.updateProjectionMatrix()};new ResizeObserver(resize).observe(host);resize();
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function animate(){const t=clock.getElapsedTime();for(const g of gifts.values())if(g.userData.grown<1){const k=g.userData.grown=Math.min(1,g.userData.grown+.02);g.scale.setScalar(Math.max(.001,1+2.7*(k-1)**3+1.7*(k-1)**2))}if(!reduced){island.position.y=Math.sin(t*1.3)*.055;island.rotation.y=Math.sin(t*.48)*.08;bao.position.y=.10+Math.sin(t*2)*.028+Math.max(0,Math.sin(bounce*Math.PI))*0.48;bao.rotation.z=Math.sin(t*1.7)*.025;head.rotation.y=Math.sin(t*.8)*.07;head.rotation.x=Math.sin(t*.9)*.035;clouds.forEach((g,i)=>g.position.x=(i-1.5)*2.9+Math.sin(t*.16+i)*.5);if(bounce>0)bounce=Math.max(0,bounce-.025)}renderer.render(scene,camera);requestAnimationFrame(animate)}animate();
return {show,bounce(){bounce=1}};
}
function makeFallback(host,onTap){
 const c=document.createElement('canvas'),g=c.getContext('2d');host.replaceChildren(c);let owned=[],hop=0,W=400,H=400;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const resize=()=>{let r=host.getBoundingClientRect();W=r.width;H=r.height;let d=Math.min(devicePixelRatio||1,2);c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0)};new ResizeObserver(resize).observe(host);resize();
 const ellipse=(x,y,rx,ry,color)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=color;g.fill()};
 const oval=(x,y,rx,ry,a,b)=>{let grad=g.createLinearGradient(x-rx,y-ry,x+rx,y+ry);grad.addColorStop(0,a);grad.addColorStop(1,b);ellipse(x,y,rx,ry,grad)};
 const line=(x,y,X,Y,color,w)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color;g.lineWidth=w;g.lineCap='round';g.stroke()};
 const cloud=(x,y,s)=>{ellipse(x,y,s*.62,s*.22,'#f4fbf8');ellipse(x-s*.28,y+s*.02,s*.44,s*.20,'#f4fbf8');ellipse(x+s*.08,y-s*.12,s*.35,s*.28,'#f4fbf8')};
 function draw(t){g.clearRect(0,0,W,H);let scale=Math.min(W/400,H/370),cx=W*.5,cy=H*.47;g.save();g.translate(cx,cy);g.scale(scale,scale);let bob=reduced?0:Math.sin(t/900)*3;g.translate(0,bob);
 cloud(-137,-143,51);cloud(137,-130,43);cloud(47,-170,37);
 ellipse(0,101,136,13,'#8ab9b336');oval(0,68,144,46,'#b6a27b','#927451');oval(0,47,152,43,'#e0ec9d','#78bd6e');ellipse(0,48,145,35,'#93ce78');
 g.save();g.translate(0,-(hop>0&&!reduced?Math.sin(hop*Math.PI)*32:0));if(hop>0)hop=Math.max(0,hop-.027);
 oval(-34,45,24,17,'#4b5655','#253136');oval(34,45,24,17,'#4b5655','#253136');oval(0,12,51,52,'#fffdf4','#e0e6d6');oval(-45,7,17,31,'#515c59','#253136');oval(45,7,17,31,'#515c59','#253136');
 oval(-42,-85,21,23,'#4b5655','#253136');oval(42,-85,21,23,'#4b5655','#253136');oval(0,-49,59,50,'#fffef7','#e6eade');
 g.save();g.translate(-22,-51);g.rotate(.28);oval(0,0,15,22,'#4d5554','#283236');g.restore();g.save();g.translate(22,-51);g.rotate(-.28);oval(0,0,15,22,'#4d5554','#283236');g.restore();
 ellipse(-21,-53,7,8,'#fff');ellipse(21,-53,7,8,'#fff');ellipse(-20,-52,3.6,4.8,'#263333');ellipse(20,-52,3.6,4.8,'#263333');ellipse(0,-34,9,6,'#30383a');ellipse(-38,-32,9,4,'#edb9ae');ellipse(38,-32,9,4,'#edb9ae');
 g.beginPath();g.moveTo(-11,-23);g.quadraticCurveTo(0,-12,11,-23);g.lineWidth=3;g.strokeStyle='#35413c';g.stroke();g.restore();
 g.font='26px sans-serif';g.textAlign='center';owned.forEach((c,i)=>{const a=i*Math.PI/9+.17;g.fillText(WORDS.find(w=>w.char===c).picture,Math.cos(a)*128,58+Math.sin(a)*34)});
 g.restore();requestAnimationFrame(draw)}
 requestAnimationFrame(draw);c.addEventListener('click',()=>onTap(null));return{show(v){owned=v},bounce(){hop=1}}
}
