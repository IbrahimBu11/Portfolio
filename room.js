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
picture('1.webp',-3.28,2.15,-3.19,2.53,1.425)
words('IB   /   ARCADE',-3.28,1.62,-3.177,2.53,.32,'#8ceaff')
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
const art=[]
words('SELECTED    WORK',2.77,4.02,-3.91,2.78,.46)
for(let i=0;i<8;i++){
 const x=.78+i%4*1.34,y=i<4?3.03:1.58
 box(black,x,y,-3.86,1.24,1.3,.16)
 box('#ab8460',x,y,-3.77,1.165,1.215,.03)
 const m=picture(covers[i]+'.webp',x,y+.1,-3.74,1.095,.926)
 m.material.map.repeat.x=.665;m.material.map.offset.x=.167
 words(projects[i].title.toUpperCase(),x,y-.461,-3.736,1.1,.193)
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
function view(id){
 const m=mobile()
 return {
 room:[[0,2.28,5.78],[0,1.96,-3.1],m?82:53],
 wall:[[2.79,2.33,m?4.3:.58],[2.79,2.33,-3.81],m?80:49],
 pc:[[-2.94,1.88,m?1.17:-.27],[-3.11,2.01,-3.21],m?83:49],
 cat:[[.56,1.41,m?3.35:2.43],[.59,1.11,.8],m?74:54],
 window:[[2.94,1.85,1.08],[5.83,2.65,.06],65]
 }[id]
}
function resize(){
 cam.aspect=innerWidth/innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(1650000/(innerWidth*innerHeight)))*quality)
 renderer.setSize(innerWidth,innerHeight,false)
 if(!flight){const [a,b,f]=view(mode);cam.position.set(...a);focus.set(...b);cam.fov=f;cam.lookAt(focus)}
 cam.updateProjectionMatrix();dirty=true
}
function walk(id,point){
 if(flight)return
 const [a,b,f]=view(id)
 if(point){a[0]=point.x;a[2]=point.z; b[0]=point.x*.6}
 flight={t:performance.now(),id,from:cam.position.clone(),to:V(...a),aim:focus.clone(),target:V(...b),fov:cam.fov,f}
 markers.style.opacity=0;markers.inert=true;hint.textContent=''
 dirty=true
}
function library(id){
 $('library').hidden=false;$(id).scrollIntoView({behavior:'instant'})
}
$('dismiss').onclick=()=>$('library').hidden=true
$('info').onclick=()=>library('about')
$('return').onclick=()=>walk('room')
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
 $('return').style.visibility=mode==='room'&&cam.position.z>5.77?'hidden':'visible'
 hint.textContent={room:'Tap the floor to walk or choose a spot',wall:'Choose a project',pc:'Choose a game',cat:'Tap the cat to pet',window:'City view'}[mode]
 if(mode==='room'){
 mark('Gaming PC',[-3.15,2.87,-3.12],()=>walk('pc'))
 mark('Portfolio',[2.75,2.31,-3.62],()=>walk('wall'))
 mark('Meet the cat',[.54,1.96,.6],()=>walk('cat'))
 if(!mobile()&&cam.position.z>5.77)mark('Window',[5.7,2.35,.85],()=>walk('window'))
 }
 if(mode==='wall')art.forEach((v,i)=>{mark(String(i+1),v,()=>openProject(i,covers[i]));const btn=markers.lastChild;btn.title=projects[i].title;btn.ariaLabel=projects[i].title;btn.className='frame'})
 if(mode==='pc'){
 mark(window.localGroove?'▶   Groovebot':'Groovebot · Local build',[-3.27,2.48,-3.17],()=>launchGame('groove'))
 mark('Gridline · Demo',[-3.27,2.11,-3.17],()=>launchGame('race'))
 mark('Wisp Rush · Missing build',[-3.27,1.75,-3.17],()=>hint.textContent='Wisp Rush needs its original build')
 }
 if(mode==='window')mark('Visit desk',[5.6,2,.3],()=>walk('pc'))
}
function place(){
 for(const b of markers.children){
 const p=b.point.clone().project(cam)
 let x=(p.x+1)*innerWidth/2,y=(1-p.y)*innerHeight/2
 if(b.className==='frame'){
 const r=innerHeight/(2*Math.tan(cam.fov*Math.PI/360)*(cam.position.z+3.69))
 b.style.width=r*1.2+'px';b.style.height=r*1.25+'px'
 }else{
 const half=b.offsetWidth/2+8;x=Math.max(half,Math.min(innerWidth-half,x))
 if(mode==='pc')y=innerHeight/2+([...markers.children].indexOf(b)-1)*Math.max(50,innerHeight*.076)
 }
 b.style.left=x+'px';b.style.top=y+'px'
 }
}
C.onclick=e=>{
 if(flight)return
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 const hit=ray.intersectObjects(scene.children,true).find(h=>!h.object.material.transparent)
 if(!hit)return
 let o=hit.object
 while(o){if(o===cat)return mode==='cat'?petCat():walk('cat');o=o.parent}
 const p=hit.point
 if(mode==='pc'&&p.y>1&&p.z<-2)return launchGame('groove')
 if(p.y<.12&&mode==='room'){
 p.x=Math.max(-3.4,Math.min(3.4,p.x));p.z=Math.max(1.95,Math.min(5.78,p.z));return walk('room',p)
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
 const age=t-pet
 if(!dirty&&!flight&&age>1800&&(mode==='pc'||mode==='wall'||mode==='window'||t-rest<100))return
 if(flight){
 const a=flight,dt=t-last
 slow=dt>32&&dt<180?slow+1:0
 if(slow>6&&quality>.73){quality-=.14;resize();slow=0}
 const u=matchMedia('(prefers-reduced-motion:reduce)').matches?1:Math.min(1,Math.max(0,(t-a.t)/1650))
 const k=u*u*u*(10+u*(-15+6*u))
 cam.position.lerpVectors(a.from,a.to,k);focus.lerpVectors(a.aim,a.target,k)
 cam.position.z+=Math.sin(k*Math.PI)*.38;cam.position.y+=Math.sin(k*Math.PI)*.16
 cam.fov=a.fov+(a.f-a.fov)*k;cam.updateProjectionMatrix();cam.lookAt(focus)
 if(u===1){mode=a.id;flight=null;ui()}
 dirty=true
 }
 const happy=age<1750?Math.sin(Math.PI*age/1750):0
 head.rotation.z=.035*Math.sin(t*.002)+happy*.31
 head.position.y=.53+.012*Math.sin(t*.003)+happy*.06
 for(const e of eyes)e.scale.y=.063*(1-.9*happy)
 tail.rotation.y=.32*Math.sin(t*.002);tail.rotation.z=.11+.08*Math.sin(t*.003)+happy*.53
 if(mode==='cat'&&age>1750)hint.textContent='Tap the cat to pet'
 renderer.render(scene,cam)
 if(dirty&&!flight)place()
 dirty=false;last=rest=t
}
requestAnimationFrame(frame)
})()


