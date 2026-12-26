import * as THREE from './vendor/three.module.js';
export function makeGarden(host){
let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch{return makeFallback(host)}
host.replaceChildren(renderer.domElement);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setClearColor(0xcee9e6,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,.1,70);camera.position.set(5.7,4.1,8.8);camera.lookAt(0,1.15,0);
scene.add(new THREE.HemisphereLight(0xffffff,0x799a82,2.2));let sun=new THREE.DirectionalLight(0xfff1d3,3);sun.position.set(-3,7,5);scene.add(sun);
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.86});
const M={grass:mat(0x8bc672),earth:mat(0xb48c63),white:mat(0xfffbef),black:mat(0x30383a),pink:mat(0xf2a995),leaf:mat(0x4c9e6d),leaf2:mat(0x79b86d),wood:mat(0x956749),stone:mat(0xa1b7a6)};
function mesh(geo,m,x,y,z,parent=scene){let o=new THREE.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o}
const sphere=(parent,m,x,y,z,sx,sy=sx,sz=sx)=>{let o=mesh(new THREE.SphereGeometry(1,24,16),m,x,y,z,parent);o.scale.set(sx,sy,sz);return o};
const island=new THREE.Group();scene.add(island);
mesh(new THREE.CylinderGeometry(2.12,1.8,.4,48),M.earth,0,-.26,0,island);
mesh(new THREE.CylinderGeometry(2.18,2.07,.2,48),M.grass,0,.02,0,island);
for(let i=0;i<9;i++){let a=i*2.399;let r=1.68+.15*Math.sin(i);sphere(island,M.stone,r*Math.cos(a),.05,r*Math.sin(a),.13,.07,.12)}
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
function tree(x,z,s){let g=new THREE.Group();g.position.set(x,.09,z);g.scale.setScalar(s);island.add(g);mesh(new THREE.CylinderGeometry(.09,.12,.82,9),M.wood,0,.4,0,g);sphere(g,M.leaf,0,1.04,0,.42,.55,.42);sphere(g,M.leaf2,-.22,.89,0,.28,.35,.28);sphere(g,M.leaf2,.23,.95,-.05,.3,.35,.3)}
tree(-1.52,-.74,.96);tree(1.34,-1.03,.88);tree(-1.0,-1.55,.65);
const flowerColors=[0xf4b852,0xf2a8bc,0xf4e3a0,0xaf9de1,0xf5cbca];let flowers=[];
for(let i=0;i<18;i++){let a=(i/18)*Math.PI*2,r=1.54+.19*Math.cos(i*2.3),g=new THREE.Group();g.position.set(Math.cos(a)*r,.10,Math.sin(a)*r);island.add(g);let height=.26+.12*(i%3);mesh(new THREE.CylinderGeometry(.023,.028,height,8),M.leaf,0,height/2,0,g);sphere(g,M.leaf,.06,height*.47,0,.085,.035,.04);let petal=mat(flowerColors[i%flowerColors.length]);for(let j=0;j<5;j++){let b=j*Math.PI*2/5;sphere(g,petal,.105*Math.cos(b),height+.105*Math.sin(b),.013,.075,.075,.05)}sphere(g,mat(0xffd676),0,height,.06,.07,.07,.05);g.visible=false;flowers.push(g)}
let clouds=[];for(let i=0;i<4;i++){const g=new THREE.Group();let cloud=mat(0xf6fbf7);sphere(g,cloud,0,0,0,.5,.22,.25);sphere(g,cloud,-.3,-.01,0,.32,.17,.2);sphere(g,cloud,.28,.04,0,.36,.22,.22);g.position.set((i-1.5)*2.9,2.9+(i%2)*.45,-3.5-(i%2));scene.add(g);clouds.push(g)}
let bounce=0,clock=new THREE.Clock();const resize=()=>{const r=host.getBoundingClientRect();if(!r.width||!r.height)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.position.set(5.7,4.25,8.8);if(r.width/r.height<.88){camera.position.multiplyScalar(1.17)}camera.lookAt(0,1.03,0);camera.updateProjectionMatrix()};new ResizeObserver(resize).observe(host);resize();
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function animate(){const t=clock.getElapsedTime();if(!reduced){island.position.y=Math.sin(t*1.3)*.055;island.rotation.y=Math.sin(t*.48)*.08;bao.position.y=.10+Math.sin(t*2)*.028+Math.max(0,Math.sin(bounce*Math.PI))*0.48;bao.rotation.z=Math.sin(t*1.7)*.025;head.rotation.y=Math.sin(t*.8)*.07;head.rotation.x=Math.sin(t*.9)*.035;clouds.forEach((g,i)=>g.position.x=(i-1.5)*2.9+Math.sin(t*.16+i)*.5);if(bounce>0)bounce=Math.max(0,bounce-.025)}renderer.render(scene,camera);requestAnimationFrame(animate)}animate();
return {flowers(n){flowers.forEach((g,i)=>{g.visible=i<n})},bounce(){bounce=1}};
}
function makeFallback(host){
 const c=document.createElement('canvas'),g=c.getContext('2d');host.replaceChildren(c);let n=0,hop=0,W=400,H=400;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const resize=()=>{let r=host.getBoundingClientRect();W=r.width;H=r.height;let d=Math.min(devicePixelRatio||1,2);c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0)};new ResizeObserver(resize).observe(host);resize();
 const ellipse=(x,y,rx,ry,color)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=color;g.fill()};
 const oval=(x,y,rx,ry,a,b)=>{let grad=g.createLinearGradient(x-rx,y-ry,x+rx,y+ry);grad.addColorStop(0,a);grad.addColorStop(1,b);ellipse(x,y,rx,ry,grad)};
 const line=(x,y,X,Y,color,w)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color;g.lineWidth=w;g.lineCap='round';g.stroke()};
 const cloud=(x,y,s)=>{ellipse(x,y,s*.62,s*.22,'#f4fbf8');ellipse(x-s*.28,y+s*.02,s*.44,s*.20,'#f4fbf8');ellipse(x+s*.08,y-s*.12,s*.35,s*.28,'#f4fbf8')};
 const tree=(x,y,s)=>{line(x,y,x,y-s*.85,'#a57b4f',s*.10);oval(x,y-s*.85,s*.32,s*.42,'#9ad293','#4b9b6c');oval(x-s*.21,y-s*.72,s*.22,s*.28,'#b1dc95','#64ae73');oval(x+s*.22,y-s*.76,s*.24,s*.3,'#b4dc8f','#6fb277')};
 function draw(t){g.clearRect(0,0,W,H);let scale=Math.min(W/400,H/370),cx=W*.5,cy=H*.47;g.save();g.translate(cx,cy);g.scale(scale,scale);let bob=reduced?0:Math.sin(t/900)*3;g.translate(0,bob);
 cloud(-137,-143,51);cloud(137,-130,43);cloud(47,-170,37);
 ellipse(0,101,136,13,'#8ab9b336');oval(0,68,144,46,'#b6a27b','#927451');oval(0,47,152,43,'#e0ec9d','#78bd6e');ellipse(0,48,145,35,'#93ce78');
 tree(-107,32,66);tree(111,28,60);tree(83,21,43);
 for(let i=0;i<n;i++){let a=i*2.399,r=44+(i%4)*23;let x=Math.cos(a)*r,y=51+Math.sin(a)*r*.25;line(x,y,x,y-15,'#518b54',3);const co=['#f3b654','#f4aeb9','#e8d1ff','#fff0aa'][i%4];for(let j=0;j<5;j++){let q=j*2*Math.PI/5;ellipse(x+7*Math.cos(q),y-16+7*Math.sin(q),5,5,co)}ellipse(x,y-16,4,4,'#f4cc5c')}
 g.save();g.translate(0,-(hop>0&&!reduced?Math.sin(hop*Math.PI)*32:0));if(hop>0)hop=Math.max(0,hop-.027);
 oval(-34,45,24,17,'#4b5655','#253136');oval(34,45,24,17,'#4b5655','#253136');oval(0,12,51,52,'#fffdf4','#e0e6d6');oval(-45,7,17,31,'#515c59','#253136');oval(45,7,17,31,'#515c59','#253136');
 oval(-42,-85,21,23,'#4b5655','#253136');oval(42,-85,21,23,'#4b5655','#253136');oval(0,-49,59,50,'#fffef7','#e6eade');
 g.save();g.translate(-22,-51);g.rotate(.28);oval(0,0,15,22,'#4d5554','#283236');g.restore();g.save();g.translate(22,-51);g.rotate(-.28);oval(0,0,15,22,'#4d5554','#283236');g.restore();
 ellipse(-21,-53,7,8,'#fff');ellipse(21,-53,7,8,'#fff');ellipse(-20,-52,3.6,4.8,'#263333');ellipse(20,-52,3.6,4.8,'#263333');ellipse(0,-34,9,6,'#30383a');ellipse(-38,-32,9,4,'#edb9ae');ellipse(38,-32,9,4,'#edb9ae');
 g.beginPath();g.moveTo(-11,-23);g.quadraticCurveTo(0,-12,11,-23);g.lineWidth=3;g.strokeStyle='#35413c';g.stroke();g.restore();
 g.restore();requestAnimationFrame(draw)}
 requestAnimationFrame(draw);return{flowers(v){n=v},bounce(){hop=1}}
}
