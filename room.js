(()=>{
const T=window.THREE,C=$('room'),scene=new T.Scene(),cam=new T.PerspectiveCamera(53,1,.04,55)
const renderer=new T.WebGLRenderer({canvas:C,antialias:false})
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,24,16),disc=new T.CylinderGeometry(1,1,1,28),flat=new T.PlaneGeometry(),loader=new T.TextureLoader()
let dirty=true,seed=41
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const mat=new Map()
function surface(color){
 if(typeof color==='object')return color
 if(!mat.has(color))mat.set(color,color[0]==='!'?new T.MeshBasicMaterial({color:color.slice(1)}):new T.MeshLambertMaterial({color}))
 return mat.get(color)
}
function mesh(geo,c,x,y,z,w,h,d,parent=scene){
 const m=new T.Mesh(geo,surface(c));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
}
const box=(...a)=>mesh(cube,...a),orb=(...a)=>mesh(ball,...a),tube=(...a)=>mesh(disc,...a)
function canvasMap(w,h,paint){
 const a=document.createElement('canvas');a.width=w;a.height=h;paint(a.getContext('2d'),w,h)
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;return map
}
function picture(map,x,y,z,w,h){
 if(typeof map==='string'){map=loader.load(window.offline?.[map]||map,()=>dirty=true);map.colorSpace=T.SRGBColorSpace}
 return mesh(flat,new T.MeshBasicMaterial({map}),x,y,z,w,h,1)
}
function words(txt,x,y,z,w,h,color='#ffe6bf',bg='#101628'){
 return picture(canvasMap(1024,160,c=>{c.fillStyle=bg;c.fillRect(0,0,1024,160);c.fillStyle=color;c.textAlign='center';c.font='110px Anton, sans-serif';c.fillText(txt,512,126,940)}),x,y,z,w,h)
}
const halo=canvasMap(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.32,'#ffffff60');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
function glow(x,y,z,w,h,c,opacity=.45){
 const a=mesh(flat,new T.MeshBasicMaterial({map:halo,color:c,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}),x,y,z,w,h,1);return a
}
function shade(x,z,w,d,y=.009){
 const a=glow(x,y,z,w,d,'#000',.95);a.rotation.x=-Math.PI/2;a.material.blending=T.NormalBlending
}
const ink='#121827',black='#090e18',oak='#ad6d46',gold='!#ffce83',blue='!#81edff',white='#f3e3c9'
const hemi=new T.HemisphereLight(0xffe6ed,0x7772a1,.72);scene.add(hemi)
function lamp(c,x,y,z,p,r){const l=new T.PointLight(c,p,r);l.position.set(x,y,z);scene.add(l);return l}
const deskLight=lamp(0x44baff,-3.5,2.1,-2.4,14,6),sun=lamp(0xffa054,2.4,3.7,-1.8,22,7)
lamp(0xffaa66,-.4,1.6,-1,9,4);lamp(0x9894ff,4.7,2.8,3,18,7)
const wood=canvasMap(1024,1024,c=>{
 for(let y=0;y<1024;y+=64)for(let x=-Math.floor(rand()*300);x<1024;x+=360){
 c.fillStyle='hsl(23,35%,'+(22+rand()*12)+'%)';c.fillRect(x,y,360,64)
 for(let k=0;k<390;k++){c.fillStyle=rand()<.5?'#ffcb9312':'#120f1c22';c.fillRect(x+rand()*320,y+rand()*64,rand()*64,1)}
 c.strokeStyle='#160f15';c.strokeRect(x,y,360,64)
 }
})
wood.wrapS=wood.wrapT=T.RepeatWrapping;wood.repeat.set(2,2)
box(new T.MeshLambertMaterial({map:wood}),0,-.06,1,12,.12,11)
box('#30394a',0,2.6,-4.1,12,5.2,.2)
box('#171e32',0,5.16,1,12,.16,11)
for(const s of [-1,1]){
 box('#21283c',s*6,2.6,1,.18,5.2,11)
 box(ink,s*3,4.85,-3.8,5.98,.36,.4)
 box(gold,s*3,4.63,-3.76,5.98,.028,.06)
 glow(s*3,4.57,-3.87,8,1.3,'#ffa14b',.42)
}
box(ink,0,2.6,6.4,12,5.2,.1)
for(let i=0;i<19;i++)box(i%2?'#3d394a':'#2e2b40',-5.6+i*.62,2.46,6.27,.565,4.62,.095)
box(gold,0,4.6,6.18,11.7,.035,.05)
box(oak,0,1.21,6.1,11.8,.1,.42)
picture(cityMap(),0,2.97,6.15,6,2.89).rotation.y=Math.PI
function cityMap(){
 return canvasMap(1200,560,(c,w,h)=>{
 const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#16172f');grad.addColorStop(1,'#ef7958');c.fillStyle=grad;c.fillRect(0,0,w,h)
 c.fillStyle='#ffcd89';c.beginPath();c.arc(770,228,110,0,7);c.fill()
 for(let k=0;k<4;k++){
 c.fillStyle=['#8c4355','#633955','#302442','#151424'][k]
 c.beginPath();c.moveTo(0,h)
 for(let x=0;x<=w;x+=20)c.lineTo(x,300+k*63+Math.sin(x*.016+k)*42-rand()*42)
 c.lineTo(w,h);c.fill()
 }
 })
}
box(black,0,.11,-3.94,12,.22,.12)
for(let i=0;i<40;i++)box(i%2?oak:'#714633',-5.85+i*.145,2.33,-3.94,.095,4.66,.11)
for(let i=0;i<7;i++)box(ink,-5.6+i*1.82,5,1,.13,.2,11)
const city=canvasMap(1024,512,c=>{
 let g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#101635');g.addColorStop(.6,'#78477e');g.addColorStop(1,'#ffab80');c.fillStyle=g;c.fillRect(0,0,1024,512)
 for(let i=0;i<46;i++){let x=rand()*1024,y=80+rand()*340;c.fillStyle=i<23?'#30304f':'#161b34';c.fillRect(x,y,80,500);for(let a=5;a<75;a+=9)for(let b=y+10;b<510;b+=14)if(rand()>.58){c.fillStyle=rand()<.5?'#ffba72':'#7687c4';c.fillRect(x+a,b,4,6)}}
})
for(const s of [-1,1]){
 picture(city,s*5.87,2.88,.3,6.5,3.32).rotation.y=-s*Math.PI/2
 for(let i=-2;i<=2;i++)box(ink,s*5.78,2.88,.3+i*1.6,.17,3.4,.088)
 for(let y of [1.2,4.56])box(black,s*5.76,y,.3,.39,.12,6.8)
}
// Desk, monitor, glass-sided PC and peripherals
shade(-3,-2.9,6,3)
box(oak,-3,1.1,-3,4.82,.14,1.48)
box(blue,-3,1.035,-2.25,4.78,.02,.02)
for(let x of [-5.1,-.96])box(ink,x,.53,-3,.44,1.06,1.21)
box(black,-3.28,1.55,-3.35,.15,.78,.22)
box(black,-3.28,2.15,-3.27,2.64,1.55,.14)
// Artwork for the two games lives on the actual display.
const desktop=canvasMap(1536,864,(c,w,h)=>{
 const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#222044');bg.addColorStop(1,'#070d1c')
 c.fillStyle=bg;c.fillRect(0,0,w,h)
 c.fillStyle='#fff';c.font='bold 44px Arial';c.fillText('IB    /    GAME LIBRARY',70,94)
 c.fillStyle='#8cffe4';c.font='32px Arial';c.fillText('●   READY',1240,88)
 for(let i=0;i<2;i++){
 c.save();c.translate(66+720*i,156)
 c.beginPath();c.roundRect(0,0,682,630,32);c.clip()
 c.fillStyle='#12192c';c.fillRect(0,0,682,630)
 const g=c.createLinearGradient(0,0,640,460)
 g.addColorStop(0,i?'#043542':'#6021a6');g.addColorStop(1,i?'#198989':'#ff527f');c.fillStyle=g;c.fillRect(0,0,682,464);c.beginPath();c.rect(0,0,682,464);c.clip()
 if(!i){
 for(let k=0;k<28;k++){c.fillStyle='#ffe688';c.fillRect(rand()*680,rand()*460,6,6)}
 for(let k=0;k<3;k++){c.strokeStyle='#ffffff55';c.lineWidth=5;c.beginPath();c.arc(340,230,185+k*38,0,7);c.stroke()}
 c.translate(340,233);c.rotate(-.16)
 const rect=(x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 rect(-192,-55,384,110,42,'#ffd563');rect(-158,-119,316,238,90,'#fff');rect(-137,-90,274,175,74,'#180f3b')
 for(const x of [-69,69])rect(x-18,-46,36,83,18,'#70fffc')
 }else{
 c.translate(340,220);c.rotate(-.52)
 for(const [width,col] of [[324,'#fcc484'],[299,'#26344c'],[7,'white']]){
 c.lineWidth=width;c.strokeStyle=col;c.beginPath();c.moveTo(0,640);c.bezierCurveTo(-455,-180,484,218,-37,-580);c.stroke()}
 c.rotate(.42)
 for(const [x,y,col] of [[-106,85,'#61faff'],[108,-92,'#ff563e']]){
 c.fillStyle=col;c.fillRect(x-41,y-90,82,180);c.fillStyle='#11182b';c.fillRect(x-36,y-50,72,80);c.fillStyle='white';c.fillRect(x-35,y-85,70,9)}
 }
 c.restore()
 c.fillStyle='white';c.font='66px Anton, sans-serif';c.fillText(i?'GRIDLINE':'GROOVEBOT',100+i*720,701)
 c.font='29px Arial';c.fillStyle='#c3cbde';c.fillText(i?'Circuit racing   /   Demo':'Rhythm   /   Arcade',100+i*720,753)
 c.fillStyle='#8cffe4';c.font='55px Arial';c.fillText('▶',635+i*720,722)
 }
})
picture(desktop,-3.28,2.15,-3.19,2.53,1.425)

glow(-3.3,2.23,-3.75,5.4,3.9,'#24b8ff',.83)
box(ink,-1.34,1.98,-3,.79,1.61,1.1)
for(let k=0;k<3;k++){
 const y=1.5+k*.49
 mesh(new T.TorusGeometry(.196,.023,8,36),k===1?'!#bf82ff':blue,-1.34,y,-2.427,1,1,1)
 for(let a=0;a<7;a++)box('#6278a4',-1.34+.09*Math.sin(a*.898),y+.09*Math.cos(a*.898),-2.428,.056,.15,.015).rotation.z=-a*.898+.48
 glow(-1.34,y,-2.39,.64,.64,'#77dcff')
}
box(black,-3,1.18,-2.68,2.22,.025,.7)
for(let j=0;j<5;j++)for(let i=0;i<15;i++)box(j===4&&i===0?blue:ink,-3.93+i*.087,1.24,-2.87+j*.089,.078,.075,.077)
orb(white,-2.35,1.24,-2.68,.12,.092,.19)
for(let y of [2,3.18]){
 box(oak,-5.08,y,-3.55,1.03,.08,.58)
 for(let i=0;i<6;i++)box([ink,oak,'#c84538',white][i%4],-5.49+i*.14,y+.27,-3.51,.123,.45+rand()*.16,.29)
}
words('IBRAHIM  /  STUDIO',-3.05,3.72,-3.82,3.38,.55,'#a4efff','#121b2a')
// Eight framed covers
// Real hanging wires, pins, wood moulding and engraved title plates.
const art=[]
function rod(a,b,r,color){
 const v=b.clone().sub(a),mid=a.clone().lerp(b,.5)
 const m=tube(color,mid.x,mid.y,mid.z,r,v.length(),r)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
}
box(oak,2.78,4.22,-3.87,5.6,.08,.13)
for(let i=0;i<8;i++){
 const x=.78+i%4*1.34,y=(i<4?3.21:1.53)+[.07,-.09,.035,-.045][i%4]
 const pin=new T.Vector3(x,y+.88,-3.72)
 orb('#ffc07c',x,y+.88,-3.72,.045,.045,.045)
 for(const sign of [-1,1]){
 rod(pin,new T.Vector3(x+sign*.51,y+.565,-3.72),.013,ink)
 box('#bc854c',x+sign*.573,y,-3.693,.048,1.21,.1)
 box('#e6ab68',x,y+sign*.58,-3.693,1.19,.054,.1)
 }
 box(black,x,y,-3.84,1.18,1.2,.21)
 const m=picture(covers[i]+'.webp',x,y+.072,-3.719,1.1,.938)
 m.material.map.repeat.x=.665;m.material.map.offset.x=.167
 words(projects[i].title.toUpperCase(),x,y-.467,-3.68,1.1,.201,'#ffe1ab','#261910')
 art.push([x,y,-3.69])
}

box(oak,2.77,.72,-3.61,5.46,.095,.59)
box(gold,2.77,.66,-3.32,5.37,.024,.04)
glow(2.76,.57,-3.79,7,1,'#ff9855',.62)
// Reading lamp, foliage and woven rug
tube(ink,-.27,1.14,-2.55,.036,2.28,.036)
tube(ink,-.27,.055,-2.55,.34,.1,.34)
mesh(new T.CylinderGeometry(.27,.45,.56,32),gold,-.27,2.29,-2.55,1,1,1)
const warmth=glow(-.27,2.3,-2.03,2.4,2.4,'#ff9944',.65)
for(const [x,z] of [[5.35,-.58],[-5,.36]]){
 shade(x,z,2,1.7);tube('#b36c4e',x,.45,z,.41,.9,.41)
 for(let n=0;n<18;n++){
 const a=n*2.4,r=.15+rand()*.46
 const l=orb(n%2?'#38785a':'#619456',x+Math.sin(a)*r,1.29+rand()*.78,z+Math.cos(a)*r,.15,.74,.068)
 l.rotation.set(Math.cos(a)*r*1.6,a,-Math.sin(a)*r)
 }
}
for(let i=0;i<5;i++)tube(['#181831','#c07d59','#242a4d','#ad7251','#363652'][i],0,.012+i*.007,.5,3.7-i*.12,.014,2-i*.061)
shade(.6,.53,3.5,2,.06)
orb('#844232',.6,.29,.55,1.28,.32,.88)
orb('#da895d',.6,.435,.55,1.19,.22,.81)
// Cat, anchored paws and moving head
const cat=new T.Group(),head=new T.Group(),tail=new T.Group()
scene.add(cat);cat.position.set(.54,.64,.59);cat.add(head,tail);head.position.set(-.21,.53,.19);tail.position.set(.47,.12,0)
const fur='#de8641',cream='#ffe2bb',stripe='#8e441c'
orb(fur,.13,.27,0,.55,.38,.36,cat)
orb(cream,-.07,.25,.18,.33,.32,.23,cat)
for(let i=0;i<11;i++)orb(i%3?fur:stripe,.1*i,.06*Math.sin(i*.5),.035*i,.116,.086,.086,tail)
orb(fur,0,0,0,.396,.354,.33,head)
const eyes=[]
for(const s of [-1,1]){
 orb(cream,s*.19-.12,.05,.36,.14,.092,.147,cat)
 for(let i=0;i<2;i++){
 const e=mesh(new T.ConeGeometry(1,1,4),i?'#ea987f':fur,s*.248,.31,i?.135:.058,i?.086:.162,i?.215:.365,i?.06:.175,head);e.rotation.z=-s*.26
 }
 orb(cream,s*.082,-.093,.292,.118,.092,.065,head)
 eyes.push(orb(black,s*.155,.036,.307,.047,.063,.027,head))
 orb('!#fff5dd',s*.155-.009,.055,.333,.011,.013,.01,head)
 for(let k=0;k<3;k++)box(cream,s*.27,-.098-k*.03,.32,.26,.006,.006,head).rotation.z=s*(.12-k*.12)
}
for(let k=-1;k<=1;k++)orb(stripe,k*.093,.226,.24,.027,.099,.024,head).rotation.x=-.7
orb('#8e453d',0,-.056,.365,.047,.031,.023,head)
const V=(...a)=>new T.Vector3(...a),ray=new T.Raycaster()
let mode='room',flight,pet=-5000,lights=true,rest=0,quality=1,last=0,slow=0
const focus=V(0,2,-3),markers=$('markers'),hint=$('hint')
const mobile=()=>innerWidth/innerHeight<1.04
// Sports stand and first-person inspection rig.
const gear=[],rig=new T.Group()
scene.add(cam);cam.add(rig)
const fill=new T.PointLight(0xffdfbc,0,2.2)
cam.add(fill);fill.position.set(-.24,.34,-.12)
let held=null,drag=null,looked=false,pickup=null
const veil=mesh(flat,new T.MeshBasicMaterial({color:0x070913,transparent:true,opacity:0,depthWrite:false}),0,0,-1.44,10,10,1,cam)
veil.visible=false
// Inspection starts at the stand and eases into the foreground.
function animateGear(t){
 const {start,reverse,from,rot,scale}=pickup
 const u=matchMedia('(prefers-reduced-motion:reduce)').matches?1:Math.max(0,Math.min(1,(t-start)/480)),k=u*u*(3-2*u)
 const alpha=reverse?1-k:k
 rig.position.lerpVectors(from,V(0,0,-.78),alpha)
 rig.quaternion.slerpQuaternions(rot,pickup.dest,alpha)
 rig.scale.setScalar(1+(scale-1)*alpha)
 veil.material.opacity=.67*alpha
 fill.intensity=1.45*alpha
 if(u>=1){pickup=null;if(reverse)release()}
 dirty=true
}
const leather='#962832',maple='#ffda94'
box('#533421',3.32,.29,1.13,1.86,.58,.82)
box(oak,3.32,.61,1.13,1.96,.08,.89)
shade(3.32,1.13,3,1.9)
for(let i=0;i<2;i++){
 const g=new T.Group();gear.push(g);scene.add(g)
 const x=2.88+i*.84
 g.position.set(x,i?1.48:1.22,1.25);g.rotation.y=-.35;g.rotation.z=i?-.095:.12
 const part=(c,x,y,z,w,h,d)=>box(c,x,y,z,w,h,d,g)
 const grip=(c,y,r,h)=>tube(c,0,y,0,r,h,r,g)
 if(!i){
 for(const [z,col] of [[0,maple],[.033,'#e92833'],[-.033,black]]){
 const side=tube(col,0,.198,z,.317,z===0?.055:.018,.35,g);side.rotation.x=Math.PI/2
 }
 part(oak,0,-.289,0,.134,.5,.095)
 for(const s of [-1,1])part('#1a2d53',0,-.308,s*.049,.057,.437,.011)
 part(maple,0,-.538,0,.15,.027,.108)
 part(maple,0,-.076,0,.167,.035,.102)
 }else{
 part(maple,0,-.236,0,.332,1.167,.117)
 for(let j=-5;j<=5;j++)part('#eaba75',j*.027,-.25,.06,.002,1.106,.003)
 for(const s of [-1,1]){
 part(maple,s*.067,.328,0,.15,.116,.111).rotation.z=-s*.48
 part('#14314a',0,.064,s*.065,.304,.4,.01)
 for(let k=0;k<3;k++)part(k===2?'#ff803c':'#acf6df',0,.176-k*.086,s*.074,.24,.041,.01).rotation.z=.23
 }
 grip('#142844',.61,.057,.527)
 for(let n=0;n<22;n++)grip(n%5?'#284c63':'#ff7941',.37+n*.023,.06,.01)
 grip(maple,.885,.07,.035)
 }
 box(ink,x,.701,1.22,.44,.095,.36)
 box(ink,x,1.01,1.07,.066,.66,.065)
}
orb(white,2.59,.733,1.39,.082,.082,.082)
orb(leather,4.08,.777,1.34,.128,.128,.128)
mesh(new T.TorusGeometry(.128,.007,6,28),cream,4.08,.777,1.34,1,1,1).rotation.y=1.2
function inspect(i){
 held=i;gear[i].visible=false
 const model=gear[i].clone();model.visible=true;model.position.set(0,0,0);model.rotation.set(0,0,0)
 rig.add(model);rig.position.set(0,0,-.78)
 const h=.78*Math.tan(cam.fov*Math.PI/360)
 rig.scale.setScalar(h*(i?.82:1.25)*Math.min(1,cam.aspect*1.9))
 rig.rotation.set(-.09,-.24,i?-.24:.22)
 veil.visible=true
 pickup={start:performance.now(),from:cam.worldToLocal(gear[i].position.clone()),rot:cam.quaternion.clone().invert().multiply(gear[i].quaternion),dest:rig.quaternion.clone(),scale:rig.scale.x}
 dirty=true;ui()
}
function putBack(){
 if(held===null||pickup)return
 pickup={start:performance.now(),reverse:true,from:cam.worldToLocal(gear[held].position.clone()),rot:cam.quaternion.clone().invert().multiply(gear[held].quaternion),dest:rig.quaternion.clone(),scale:rig.scale.x}
 dirty=true
}
function release(){
 veil.visible=false
 if(held===null)return
 gear[held].visible=true;held=null;rig.clear();fill.intensity=0;dirty=true;ui()
}
C.onpointerdown=e=>{
 if(flight||pickup||e.button!==0)return
 C.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,rot:(held===null?cam:rig).rotation.clone().reorder('YXZ'),moved:false}
}
C.onpointermove=e=>{
 if(!drag||flight)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<5)return
 drag.moved=true
 const scale=held===null?.004:.012
 const r=drag.rot,pitch=r.x+dy*scale
 const obj=held===null?cam:rig
 obj.rotation.set(held===null?Math.max(-1.1,Math.min(.87,pitch)):pitch,r.y+dx*scale,r.z,'YXZ')
 if(held===null){
 looked=true
 cam.getWorldDirection(focus);focus.multiplyScalar(3).add(cam.position)
 markers.replaceChildren();$('return').style.visibility='visible';hint.textContent='Tap to walk · Drag to look'
 }
 dirty=true
}
C.onpointercancel=()=>drag=null
C.onpointerup=e=>{
 if(!drag)return
 const tap=!drag.moved;drag=null
 if(tap&&held===null)interact(e)
}

function view(id){
 const m=mobile()
 return {
 room:[[0,2.04,5.78],[0,1.8,-3.1],m?90:59],
 sports:[[3.3,1.59,m?4.35:3.57],[3.3,1.51,1.16],m?84:56],
 wall:[[2.79,2.33,m?4.3:1.13],[2.79,2.33,-3.81],m?80:49],
 pc:[[-3.28,2.15,m?.53:-1.23],[-3.28,2.15,-3.19],m?82:51],
 cat:[[.56,1.41,m?3.35:2.43],[.59,1.11,.8],m?74:54],
 window:[[2.94,1.85,1.08],[5.83,2.65,.06],65]
 }[id]
}
function resize(){
 cam.aspect=innerWidth/innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(1650000/(innerWidth*innerHeight)))*quality)
 renderer.setSize(innerWidth,innerHeight,false)
 if(!flight&&!looked&&held===null){const [a,b,f]=view(mode);cam.position.set(...a);focus.set(...b);cam.fov=f;cam.lookAt(focus)}
 cam.updateProjectionMatrix();dirty=true
}
function walk(id,point){
 if(flight||held!==null)return
 looked=false
 const [a,b,f]=view(id)
 if(point){a[0]=point.x;a[2]=point.z;b[0]=point.x*.6}
 const end=new T.PerspectiveCamera();end.position.set(...a);end.lookAt(V(...b))
 flight={free:!!point,q:cam.quaternion.clone(),end:end.quaternion,t:performance.now(),id,from:cam.position.clone(),to:V(...a),aim:focus.clone(),target:V(...b),fov:cam.fov,f}
 markers.style.opacity=0;markers.inert=true;hint.textContent=''
 dirty=true
}
function library(id){
 $('library').hidden=false;$(id).scrollIntoView({behavior:'instant'})
}
$('dismiss').onclick=()=>$('library').hidden=true
$('info').onclick=()=>library('about')
$('return').onclick=()=>held===null?walk('room'):putBack()
$('light').onclick=()=>{
 lights=!lights;sun.intensity=lights?22:1;deskLight.color.setHex(lights?0x44baff:0x8952ff)
 hemi.intensity=lights?.72:.37;warmth.visible=lights;dirty=true
}
function petCat(){pet=performance.now();hint.textContent='♥   Prrrr…';dirty=true}
function mark(label,pos,action){
 const b=document.createElement('button');b.textContent=label;b.onclick=action;b.point=V(...pos);markers.append(b)
}
function ui(){
 markers.replaceChildren();markers.inert=false;markers.style.opacity=1
 $('return').textContent=held===null?'← Room':'Put back'
 if(held!==null){
  $('return').style.visibility='visible'
  hint.textContent=(held?'Cricket bat':'Table tennis paddle')+' · Drag to turn'
  return
 }
 $('return').style.visibility=mode==='room'&&cam.position.z>5.77?'hidden':'visible'
 hint.textContent={room:'Tap to walk · Drag to look',wall:'Choose a project',pc:'Choose a game',cat:'Tap the cat to pet',window:'City view',sports:'Pick up an item'}[mode]
 if(looked){$('return').style.visibility='visible';hint.textContent='Tap to walk · Drag to look';return}
 if(mode==='room'){
 mark('Gaming PC',[-3.15,2.87,-3.12],()=>walk('pc'))
 mark('Portfolio',[2.75,2.31,-3.62],()=>walk('wall'))
 mark('Meet the cat',[.54,1.96,.6],()=>walk('cat'))
 if(!mobile()&&cam.position.z>5.77)mark('Window',[5.7,2.35,.85],()=>walk('window'))
 }
 if(mode==='room'&&cam.position.z>5.7)mark('Sports',[3.23,.77,1.3],()=>walk('sports'))
 if(mode==='sports'){
  mark('Paddle',[2.88,.83,1.4],()=>inspect(0))
  mark('Cricket bat',[3.72,.83,1.4],()=>inspect(1))
 }
 if(mode==='wall')art.forEach((v,i)=>{mark(String(i+1),v,()=>openProject(i,covers[i]));const btn=markers.lastChild;btn.title=projects[i].title;btn.ariaLabel=projects[i].title;btn.className='frame'})
 if(mode==='pc'){
  for(let i=0;i<2;i++){
   const title=i?'Gridline demo':'Groovebot'
   mark(title,[-3.28+(i?.592:-.592),2.085,-3.19],()=>launchGame(i?'race':'groove'))
   const tile=markers.lastChild;tile.className='frame';tile.ariaLabel=title
  }
 }
 if(mode==='window')mark('Visit desk',[5.6,2,.3],()=>walk('pc'))
}
function place(){
 for(const b of markers.children){
 const p=b.point.clone().project(cam)
 let x=(p.x+1)*innerWidth/2,y=(1-p.y)*innerHeight/2
 if(b.className==='frame'){
 const r=innerHeight/(2*Math.tan(cam.fov*Math.PI/360)*(cam.position.z+(mode==='pc'?3.19:3.69)))
 b.style.width=r*(mode==='pc'?1.125:1.2)+'px';b.style.height=r*(mode==='pc'?1.04:1.25)+'px'
 }else{
 const half=b.offsetWidth/2+8;x=Math.max(half,Math.min(innerWidth-half,x))

 }
 b.style.left=x+'px';b.style.top=y+'px'
 }
}
function interact(e){
 if(flight)return
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 const hit=ray.intersectObjects(scene.children,true).find(h=>!h.object.material.transparent)
 if(!hit)return
 let o=hit.object
 while(o){if(gear.includes(o))return mode==='sports'?inspect(gear.indexOf(o)):walk('sports');if(o===cat)return mode==='cat'?petCat():walk('cat');o=o.parent}
 const p=hit.point
 if(p.z>.65&&p.z<1.65&&p.x>2.29&&p.x<4.33&&p.y>.14)return mode==='sports'?inspect(p.x<3.32?0:1):walk('sports')
 if(mode==='pc'&&p.z<-3&&Math.abs(p.x+3.28)<1.26)return launchGame(p.x<-3.28?'groove':'race')
 if(mode==='wall'&&p.z<-3){
  const i=art.findIndex(([x,y])=>Math.abs(p.x-x)<.61&&Math.abs(p.y-y)<.62)
  if(i>=0)return openProject(i,covers[i])
 }
 if(p.y<.12){
 p.x=Math.max(-3.4,Math.min(3.4,p.x));p.z=Math.max(p.x>2.25?2.95:Math.abs(p.x-.54)<1.25?1.92:-.8,Math.min(5.78,p.z));return walk('room',p)
 }
 if(p.z<-3&&p.x<-4.52)return library('about')
 if(p.z<-2&&p.x<-.65)return walk('pc')
 if(p.z<-2&&p.x>.08)return walk('wall')
 if(Math.abs(p.x)>5.5)return walk('window')
 if(mode!=='room')walk('room')
 else $('light').click()
}
addEventListener('keydown',e=>{
 if(e.key!=='Escape'||modal.open)return
 if(held!==null)return putBack()
 if(!$('screen').hidden)return $('quit').click()
 if(!$('library').hidden)return $('dismiss').click()
 walk('room')
})
addEventListener('resize',()=>{resize();ui()})
resize();ui()
// Batch repeated static shapes. Keep the cat and interactive light separate.
const groups=new Map()
for(const o of scene.children){
 if(!o.isMesh||o.material.transparent||o.material.map)continue
 const key=o.geometry.uuid+o.material.uuid
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(o)
}
for(const list of groups.values()){
 if(list.length<3)continue
 const inst=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
 list.forEach((o,i)=>{o.updateMatrix();inst.setMatrixAt(i,o.matrix);scene.remove(o)})
 scene.add(inst)
}
function frame(t){
 requestAnimationFrame(frame)
 if(document.hidden||modal.open||!$('screen').hidden||!$('library').hidden)return
 if(pickup)animateGear(t)
 const age=t-pet
 if(!dirty&&!flight&&!pickup&&age>1800&&(mode==='pc'||mode==='wall'||mode==='window'||t-rest<100))return
 if(flight){
 const a=flight,dt=t-last
 slow=dt>32&&dt<180?slow+1:0
 if(slow>6&&quality>.73){quality-=.14;resize();slow=0}
 const u=matchMedia('(prefers-reduced-motion:reduce)').matches?1:Math.min(1,Math.max(0,(t-a.t)/1650))
 const k=u*u*u*(10+u*(-15+6*u))
 cam.position.lerpVectors(a.from,a.to,k);focus.lerpVectors(a.aim,a.target,k)
 cam.position.z+=Math.sin(k*Math.PI)*.18;cam.position.y+=Math.sin(k*Math.PI)*.07+.018*Math.sin(k*Math.PI*6)*Math.sin(k*Math.PI)
 cam.fov=a.fov+(a.f-a.fov)*k;cam.updateProjectionMatrix();cam.quaternion.slerpQuaternions(a.q,a.end,k)
 if(u===1){mode=a.id;looked=a.free;flight=null;ui()}
 dirty=true
 }
 const happy=age<1750?Math.sin(Math.PI*age/1750):0
 head.rotation.z=.035*Math.sin(t*.002)+happy*.31
 head.position.y=.53+.012*Math.sin(t*.003)+happy*.06
 for(const e of eyes)e.scale.y=.063*(1-.9*happy)
 tail.rotation.y=.32*Math.sin(t*.002);tail.rotation.z=.11+.08*Math.sin(t*.003)+happy*.53
 if(mode==='cat'&&age>1750&&!looked)hint.textContent='Tap the cat to pet'
 renderer.render(scene,cam)
 if(dirty&&!flight)place()
 dirty=false;last=rest=t
}
requestAnimationFrame(frame)
})()


