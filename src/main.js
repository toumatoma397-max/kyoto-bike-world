import * as pc from 'https://cdn.jsdelivr.net/npm/playcanvas@2.7.4/build/playcanvas.mjs';

const canvas = document.createElement('canvas');
canvas.id='game'; canvas.style.cssText='position:fixed;inset:0;z-index:0;display:block;width:100%;height:100%'; document.body.prepend(canvas);
const app = new pc.Application(canvas,{graphicsDeviceOptions:{alpha:false,antialias:true,powerPreference:'high-performance'},mouse:new pc.Mouse(canvas),touch:new pc.TouchDevice(canvas)});
app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW); app.setCanvasResolution(pc.RESOLUTION_AUTO); app.scene.ambientLight=new pc.Color(.58,.62,.68);
app.start();
const mat=(color,opts={})=>{const m=new pc.StandardMaterial();m.diffuse=new pc.Color(...color);m.shininess=opts.shine??18;m.metalness=opts.metal??0;m.useMetalness=!!opts.metal;m.update();return m};
const M={road:mat([.105,.12,.13]),line:mat([.82,.82,.76]),grass:mat([.22,.34,.19]),field:mat([.35,.43,.22]),trunk:mat([.22,.14,.09]),leaf:mat([.12,.27,.12]),wall:mat([.68,.62,.5]),roof:mat([.22,.18,.16]),black:mat([.018,.024,.03],{shine:95,metal:.6}),rubber:mat([.012,.014,.016]),metal:mat([.38,.42,.45],{shine:100,metal:.8}),gold:mat([.72,.48,.12],{metal:.7}),glass:mat([.12,.25,.29],{metal:.3}),red:mat([.72,.025,.018]),white:mat([.85,.88,.9])};
function box(name,pos,scale,material,parent=app.root){const e=new pc.Entity(name);e.addComponent('render',{type:'box',material});e.setLocalPosition(...pos);e.setLocalScale(...scale);parent.addChild(e);return e}
function cylinder(name,pos,scale,material,parent=app.root,axis='z'){const e=new pc.Entity(name);e.addComponent('render',{type:'cylinder',material});e.setLocalPosition(...pos);e.setLocalScale(...scale);if(axis==='z')e.setLocalEulerAngles(90,0,0);parent.addChild(e);return e}
function road(x,z,w,l,rot=0){const e=box('asphalt',[x,.035,z],[w,.08,l],M.road);e.setEulerAngles(0,rot,0);const count=Math.max(2,Math.floor(l/16));for(let i=0;i<count;i++){const d=-l/2+(i+.5)*l/count;const p=box('dash',[x,.082,z+d],[.16,.012,Math.min(3,l/count*.55)],M.line);p.setEulerAngles(0,rot,0)}return e}
// Kameoka-inspired procedural basin, hills and a compact road network.
box('ground',[0,-1.0,0],[1800,2,1800],M.grass);
for(let i=0;i<26;i++){const a=i/26*Math.PI*2,r=650+(i%4)*48,h=90+(i%5)*22;const hill=new pc.Entity('mountain');hill.addComponent('render',{type:'cone',material:mat([.18+(i%3)*.025,.27+(i%4)*.018,.16])});hill.setLocalPosition(Math.cos(a)*r,h/2-4,Math.sin(a)*r);hill.setLocalScale(240,h,240);app.root.addChild(hill)}
// Main road with gentle bends and branching streets.
const segments=[[-240,0,0,180],[-60,0,0,180],[120,0,0,180],[300,0,0,180],[480,0,0,180],[660,0,0,180],[840,0,0,180]];
segments.forEach(([x,z,r,l])=>road(x,z,13,l,r));
road(180,110,9,210,90);road(180,-110,9,210,90);road(-180,115,8,190,90);road(480,115,8,190,90);road(660,-120,8,220,90);
// Buildings arranged along the streets.
for(let i=0;i<110;i++){const side=i%2?1:-1, row=Math.floor(i/2), x=-330+row*21, z=side*(30+(row%3)*9);const w=9+(i%4)*2,d=8+(i%3)*2,h=6+(i%6)*2.3;box('house',[x,h/2,z],[w,h,d],i%5===0?M.wall:mat([.48+(i%3)*.04,.43+(i%4)*.025,.34+(i%2)*.04]));const roof=box('roof',[x,h+.6,z],[w+1,1.2,d+1],M.roof);}
// Trees, fields and a river strip.
for(let i=0;i<170;i++){const x=((i*73)%1100)-550,z=((i*137)%760)-380;if(Math.abs(z)<27||Math.abs(z-160)<14)continue;const s=1+(i%4)*.3;cylinder('trunk',[x,1.5*s,z],[.8*s,3*s,.8*s],M.trunk);const crown=new pc.Entity('crown');crown.addComponent('render',{type:'sphere',material:M.leaf});crown.setLocalPosition(x,4*s,z);crown.setLocalScale(4*s,5*s,4*s);app.root.addChild(crown)}
box('river',[260,-.04,300],[18,.08,900],mat([.08,.25,.32],{metal:.35}));
// Bike: recognizable sport-bike silhouette, front points toward -Z.
const bike=new pc.Entity('Ninja-style sport bike');app.root.addChild(bike);
box('rear tyre',[0,.63,.83],[.42,.92,.92],M.rubber,bike).setLocalEulerAngles(90,0,0);
box('front tyre',[0,.63,-1.18],[.38,.88,.88],M.rubber,bike).setLocalEulerAngles(90,0,0);
// Wheels, hubs and discs
for(const z of [.83,-1.18]){cylinder('wheel',[0,.63,z],[.58,.58,.12],M.metal,bike,'z');cylinder('disc',[0,.63,z-.08],[.43,.43,.035],M.metal,bike,'z')}
box('engine',[0,.78,-.05],[.72,.65,.85],mat([.12,.14,.15],{metal:.7}),bike);
box('fuel tank',[0,1.25,-.35],[.82,.5,.9],M.black,bike).setLocalEulerAngles(-8,0,0);
box('seat',[0,1.2,.48],[.7,.22,.85],M.rubber,bike);
box('tail',[0,1.3,.95],[.58,.3,.62],M.black,bike).setLocalEulerAngles(-12,0,0);
box('front fairing',[0,1.18,-.93],[.88,.62,.52],M.black,bike).setLocalEulerAngles(10,0,0);
box('windscreen',[0,1.58,-.82],[.55,.38,.16],M.glass,bike).setLocalEulerAngles(-22,0,0);
box('headlight',[0,1.22,-1.205],[.48,.16,.045],M.white,bike);
box('handlebar',[0,1.42,-.55],[1.12,.07,.08],M.metal,bike);
for(const x of [-.42,.42]){cylinder('fork',[x,.94,-1.0],[.09,.85,.09],M.gold,bike);box('mirror-stem',[x*1.3,1.6,-.55],[.035,.3,.035],M.metal,bike);box('mirror',[x*1.3,1.77,-.56],[.22,.08,.14],M.black,bike)}
// Rider silhouette
const rider=box('rider torso',[0,1.78,.05],[.62,.72,.48],M.rubber,bike);rider.setLocalEulerAngles(-18,0,0);
const helmet=new pc.Entity('helmet');helmet.addComponent('render',{type:'sphere',material:M.black});helmet.setLocalPosition(0,2.23,-.28);helmet.setLocalScale(.38,.42,.38);bike.addChild(helmet);
// Camera and lighting
const light=new pc.Entity('sun');light.addComponent('light',{type:'directional',color:new pc.Color(1,.91,.77),intensity:1.35,castShadows:true,shadowResolution:1024});light.setEulerAngles(48,32,0);app.root.addChild(light);
const fill=new pc.Entity('fill');fill.addComponent('light',{type:'directional',color:new pc.Color(.5,.65,1),intensity:.32});fill.setEulerAngles(20,-145,0);app.root.addChild(fill);
const camera=new pc.Entity('camera');camera.addComponent('camera',{clearColor:new pc.Color(.48,.69,.82),fov:66,nearClip:.1,farClip:1800});app.root.addChild(camera);
let camMode=0;
const keys={left:false,right:false,gas:false,brake:false};let speed=0,heading=0,lean=0,gear=1;
let px=0,pz=-40;bike.setPosition(px,0,pz);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function hold(el,key){const down=e=>{e.preventDefault();keys[key]=true;el.classList.add('active')},up=e=>{e.preventDefault();keys[key]=false;el.classList.remove('active')};el.addEventListener('pointerdown',down);['pointerup','pointercancel','pointerleave'].forEach(t=>el.addEventListener(t,up))}
document.querySelectorAll('[data-control]').forEach(el=>hold(el,el.dataset.control));
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='arrowleft'||k==='a')keys.left=true;if(k==='arrowright'||k==='d')keys.right=true;if(k==='arrowup'||k==='w')keys.gas=true;if(k==='arrowdown'||k==='s'||k===' ')keys.brake=true});
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='arrowleft'||k==='a')keys.left=false;if(k==='arrowright'||k==='d')keys.right=false;if(k==='arrowup'||k==='w')keys.gas=false;if(k==='arrowdown'||k==='s'||k===' ')keys.brake=false});
document.getElementById('cam').addEventListener('click',()=>camMode=(camMode+1)%3);
function updateMap(){const c=document.getElementById('map'),ctx=c.getContext('2d');ctx.clearRect(0,0,220,220);ctx.fillStyle='#263d32';ctx.fillRect(0,0,220,220);ctx.strokeStyle='#687a68';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(110,0);ctx.lineTo(110,220);ctx.moveTo(0,110);ctx.lineTo(220,110);ctx.stroke();ctx.strokeStyle='#a5aa92';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,48);ctx.lineTo(220,48);ctx.moveTo(0,174);ctx.lineTo(220,174);ctx.stroke();ctx.fillStyle='#f0e6c8';ctx.beginPath();ctx.arc(110,110,6,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e1f1ec';ctx.font='12px sans-serif';ctx.fillText('N',105,17)}
updateMap();
app.on('update',dt=>{dt=Math.min(dt,.04);const accel=keys.gas?26:0,brake=keys.brake?48:0;speed=clamp(speed+(accel-brake-speed*.7)*dt,0,180);if(!keys.gas&&!keys.brake)speed=Math.max(0,speed-3*dt);const steer=(keys.right?1:0)-(keys.left?1:0);const turnRate=(.15+speed/120)*steer;heading+=turnRate*dt*(speed/55);lean+=( -steer*clamp(speed/100,0,.42)-lean)*Math.min(1,dt*5);const rad=heading*Math.PI/180;px+=Math.sin(rad)*speed/3.6*dt;pz-=Math.cos(rad)*speed/3.6*dt;bike.setPosition(px,Math.sin(app.time*7)*.012,pz);bike.setEulerAngles(0,heading,lean*45);const target=new pc.Vec3(px,1.2,pz);let camPos;if(camMode===0)camPos=new pc.Vec3(px+Math.sin(rad)*5,4.0,pz+Math.cos(rad)*7.5);else if(camMode===1)camPos=new pc.Vec3(px-Math.sin(rad)*.05,2.15,pz-Math.cos(rad)*.05);else camPos=new pc.Vec3(px+Math.sin(rad)*9,7,pz+Math.cos(rad)*11);camera.setPosition(camPos);camera.lookAt(target);document.getElementById('speed').textContent=Math.round(speed);gear=speed<2?1:Math.min(6,Math.floor(speed/27)+1);document.getElementById('gear').textContent=`GEAR ${speed<2?'N':gear} · RPM ${Math.round(1200+speed*72).toLocaleString()}`;if(app.time<9)document.getElementById('hint').style.opacity=String(1-app.time/9)});
window.addEventListener('resize',()=>app.resizeCanvas());document.getElementById('status').textContent='WORLD READY · KAMEOKA TEST AREA';
