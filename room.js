(()=>{
const T=window.THREE,C=$('room'),scene=new T.Scene(),cam=new T.PerspectiveCamera(53,1,.04,55)
const renderer=new T.WebGLRenderer({canvas:C,antialias:devicePixelRatio*innerWidth<=1920})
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
// A bevel catches the light on larger pieces. Cache geometry by dimensions.
const edges=new Map()
function box(c,x,y,z,w,h,d,parent=scene){
 if(Math.min(w,h,d)<.075||Math.max(w,h,d)>7||w*h*d<.022)return mesh(cube,c,x,y,z,w,h,d,parent)
 const key=[w,h,d].join('/')
 if(!edges.has(key)){
  const b=new T.BoxGeometry(w,h,d,3,3,3),p=b.attributes.position,n=b.attributes.normal
  const half=[w/2,h/2,d/2],r=Math.min(.032,Math.min(...half)*.31)
  for(let i=0;i<p.count;i++){
   const a=[p.getX(i),p.getY(i),p.getZ(i)]
   const delta=a.map((v,j)=>Math.abs(v)>half[j]*.8?Math.sign(v):0)
   const normal=new T.Vector3(...delta).normalize()
   const q=a.map((v,j)=>Math.sign(v)*(half[j]-r)+normal.getComponent(j)*r)
   p.setXYZ(i,...q);n.setXYZ(i,normal.x,normal.y,normal.z)
  }
  edges.set(key,b)
 }
 return mesh(edges.get(key),c,x,y,z,1,1,1,parent)
}

const orb=(...a)=>mesh(ball,...a),tube=(...a)=>mesh(disc,...a)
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
const hemi=new T.HemisphereLight(0xffe6ed,0x7772a1,.56);scene.add(hemi)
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
const plaster=loader.load(window.offline?.['concrete_wall_004.jpg']||'concrete_wall_004.jpg',()=>dirty=true)
plaster.colorSpace=T.SRGBColorSpace
plaster.wrapS=plaster.wrapT=T.RepeatWrapping;plaster.repeat.set(3,1.5)
const wool=canvasMap(512,512,c=>{
 c.fillStyle='#d5d2cf';c.fillRect(0,0,512,512)
 for(let i=0;i<47000;i++){c.fillStyle=rand()>.5?'#ffffff62':'#27182835';c.fillRect(rand()*512,rand()*512,1+rand()*3,1)}
})
wool.wrapS=wool.wrapT=T.RepeatWrapping;wool.repeat.set(3,3)
const cloth=c=>new T.MeshLambertMaterial({color:c,map:wool})
const wallFinish=new T.MeshLambertMaterial({color:0x99a2b9,map:plaster})
const grain=canvasMap(512,512,c=>{
 c.fillStyle='#f4e9d3';c.fillRect(0,0,512,512)
 for(let n=0;n<3800;n++){
 c.strokeStyle=rand()>.5?'#ffffff3b':'#5c29161b';c.beginPath()
 let y=rand()*512;c.moveTo(0,y);c.bezierCurveTo(135,y-7,365,y+rand()*14,512,y);c.stroke()
 }
})
const timber=c=>new T.MeshLambertMaterial({color:c,map:grain})
mat.set(oak,timber('#b6784f'))
mat.set('#714633',timber('#714633'))
mat.set('#533421',timber('#613e2c'))
mat.set('#de8641',cloth('#ea934a'))
mat.set('#1c273b',cloth('#26374d'))
mat.set('#e92833',cloth('#de203a'))
mat.set('#ffda94',timber('#ffdfa8'))
mat.set('#da895d',cloth('#da895d'))
mat.set('#844232',cloth('#844232'))
mat.set('#363652',cloth('#474665'))
// A single fixed shadow map is reused for all camera positions.
const keyLight=new T.DirectionalLight(0xffd8ae,.68)
keyLight.position.set(-3.9,4.45,2.3)
keyLight.target.position.set(1,0,-3)
scene.add(keyLight,keyLight.target)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
keyLight.castShadow=true
Object.assign(keyLight.shadow.camera,{left:-7,right:7,top:6,bottom:-6,near:.1,far:16})
keyLight.shadow.camera.updateProjectionMatrix()
keyLight.shadow.mapSize.set(1024,1024);keyLight.shadow.normalBias=.012;keyLight.shadow.bias=-.00035

box(wallFinish,0,2.6,-4.1,12,5.2,.2)
box('#171e32',0,5.16,1,12,.16,11)
for(const s of [-1,1]){
 box(wallFinish,s*6,2.6,1,.18,5.2,11)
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
const city=loader.load(window.offline?.['dusk.jpg']||'dusk.jpg',()=>dirty=true)
city.colorSpace=T.SRGBColorSpace;city.anisotropy=4
for(const s of [-1,1]){
 picture(city,s*5.87,2.88,.3,6.5,3.32).rotation.y=-s*Math.PI/2
 for(let i=-2;i<=2;i++)box(ink,s*5.78,2.88,.3+i*1.6,.17,3.4,.088)
 for(let y of [1.2,4.56])box(black,s*5.76,y,.3,.39,.12,6.8)
}
// Desk, monitor, glass-sided PC and peripherals
const veneer=loader.load(window.offline?.['walnut.jpg']||'walnut.jpg',()=>dirty=true)
veneer.colorSpace=T.SRGBColorSpace;veneer.anisotropy=4
const furniture=new T.MeshStandardMaterial({map:veneer,roughness:.48,bumpMap:veneer,bumpScale:.004})
const brass=new T.MeshStandardMaterial({color:0xd8aa64,metalness:.4,roughness:.33})
const charcoal=new T.MeshStandardMaterial({color:0x252531,roughness:.46,metalness:.27})
mat.set(oak,furniture)
shade(-3,-2.9,6,3)
box(furniture,-3,1.114,-3,4.88,.12,1.48)
box(charcoal,-3,1.028,-3,4.75,.067,1.42)
box(blue,-3,1.05,-2.283,4.67,.012,.018)
for(const x of [-5.08,-.98]){
 for(const z of [-3.48,-2.49]){
  const side=x<-2?-1:1
  const leg=mesh(new T.CylinderGeometry(.091,.05,1.02,14),furniture,x,.539,z,1,1,1)
  leg.rotation.z=side*.155
  tube(brass,x+side*.075,.074,z,.055,.106,.055)
 }
 box(charcoal,x,.9,-2.99,.18,.14,1.21)
 box(brass,x,.28,-2.99,.048,.048,1.02)
}
box(furniture,-4.68,.799,-2.972,.93,.391,1.24)
box(charcoal,-4.68,.794,-2.34,.87,.335,.045)
box(furniture,-4.68,.794,-2.315,.84,.305,.035)
tube(brass,-4.68,.8,-2.266,.048,.062,.048).rotation.x=Math.PI/2
// Studio monitor stand, acoustic speaker and a small ceramic coffee cup.
box(charcoal,-3.28,1.203,-3.26,.85,.046,.41)
for(const y of [1.51,1.88]){
 if(y<1.6)box(charcoal,-4.91,1.606,-3.15,.487,.847,.466)
 tube(black,-4.91,y,-2.905,y>1.6?.081:.188,.033,y>1.6?.081:.188).rotation.x=Math.PI/2
 tube('#474959',-4.91,y,-2.883,y>1.6?.056:.146,.023,y>1.6?.056:.146).rotation.x=Math.PI/2
 orb(ink,-4.91,y,-2.859,.057,.057,.04)
}
const cupMat=new T.MeshStandardMaterial({color:0xc9d2cd,roughness:.25})
tube(cupMat,-4.52,1.324,-2.56,.136,.299,.136)
tube('#2e1d15',-4.52,1.475,-2.56,.124,.004,.124)
mesh(new T.TorusGeometry(.078,.019,7,22),cupMat,-4.665,1.337,-2.56,1,1.14,1)
shade(-4.51,-2.56,.65,.54,1.18)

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
// Media center
// Walnut cabinet, console and television. The cartridge labels use the project captures.
const cards=[],tvX=2.78
let chosen=-1,loaded=-1,sequence=null,shot=0
const walnut=furniture
box(walnut,tvX,.542,-3.26,5.47,.652,1.28)
for(const x of [.28,2.78,5.28])for(const z of [-2.81,-3.68]){
 mesh(new T.CylinderGeometry(.079,.049,.22,12),charcoal,x,.132,z,1,1,1)
 tube(brass,x,.049,z,.055,.058,.055)
}
for(let n=0;n<6;n++){
 const x=.53+n*.9
 box(black,x,.54,-2.605,.895,.6,.056)
 if(n===0||n===5||n===2||n===3){
  for(let k=0;k<14;k++)tube(walnut,x-.399+k*.0614,.54,-2.577,.027,.571,.031)
 }else box(walnut,x,.54,-2.578,.855,.573,.077)
 for(const d of [-1,1])tube(brass,x+d*.133,.635,-2.51,.018,.113,.018).rotation.x=Math.PI/2
 tube(brass,x,.635,-2.458,.015,.323,.015).rotation.z=Math.PI/2
}
box(walnut,tvX,.932,-3.19,5.6,.136,1.51)
box(gold,tvX,.843,-2.47,5.4,.016,.025)

shade(tvX,-2.76,7.2,2.38)
box(black,tvX,2.78,-3.805,4.03,2.32,.188)
box('#272937',tvX,2.78,-3.7,3.98,2.26,.034)
const standby=canvasMap(1280,720,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#11254d');g.addColorStop(1,'#251535')
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let j=0;j<220;j++){c.fillStyle='#ffeab574';c.fillRect(rand()*w,rand()*h,2,2)}
 for(let j=0;j<17;j++){
 c.strokeStyle='#f97c5860';c.beginPath();c.moveTo(0,480+j*17);c.bezierCurveTo(500,820+j*7,840,100+j*40,1280,390+j*16);c.stroke()
 }
 c.fillStyle='#ffb478';c.textAlign='center';c.font='bold 32px monospace';c.fillText('IB   /   GAME ARCHIVE',640,228)
 c.fillStyle='white';c.font='106px Anton, sans-serif';c.fillText('CHOOSE A CARTRIDGE',640,378)
 c.font='32px Inter, sans-serif';c.fillText('08  PROJECTS     •     PLAYER  01',640,465)
})
const tv=picture(standby,tvX,2.78,-3.675,3.9,2.19)
box(blue,tvX,1.649,-3.67,.072,.009,.01)
glow(tvX,2.74,-3.94,6.7,4.1,'#6ba6ff',.66)
box(ink,tvX,1.113,-2.96,1.34,.213,.77)
box(walnut,tvX,1.112,-2.565,1.33,.147,.049)
box('#292a33',tvX,1.254,-2.98,1.29,.116,.66)
for(let i=-8;i<=8;i++)box(black,tvX+i*.071,1.32,-2.85,.039,.018,.31)
box('#b6a889',tvX,1.329,-3.075,.626,.04,.167)
box(black,tvX,1.356,-3.075,.558,.036,.123)
box('!#ff5531',tvX-.54,1.12,-2.529,.045,.045,.02)
words('IB   /   CARTRIDGE SYSTEM',tvX,1.115,-2.532,.84,.126)
for(let i=0;i<8;i++){
 const group=new T.Group(),x=i<4?.39+i*.475:3.75+(i-4)*.475
 scene.add(group);group.position.set(x,1.29,-2.84)
 const add=m=>{group.add(m);return m}
 box(charcoal,0,0,0,.439,.581,.099,group)
 box('#424249',0,.262,.048,.439,.041,.033,group)
 for(let j=0;j<3;j++)box('#383848',0,-.208+j*.024,.05,.395,.012,.009,group)
 const face=add(picture(covers[i]+'.webp',0,.084,.054,.402,.293))
 face.material.map.repeat.x=.78;face.material.map.offset.x=.11
 add(words(projects[i].title.toUpperCase(),0,-.107,.056,.409,.087,'#ffebc7','#171519'))
 box('#c09856',0,-.296,0,.346,.032,.047,group)
 cards.push({group,origin:group.position.clone(),face})
}
const caption=picture(standby,tvX,1.91,-3.652,3.89,.43)
caption.visible=false
const photos=new Map()
function displayShot(n){
 const images=projects[loaded].images
 shot=(n+images.length)%images.length
 const file=images[shot]+'.webp'
 if(!photos.has(file)){
  const m=loader.load(window.offline?.[file]||file,()=>dirty=true)
  m.colorSpace=T.SRGBColorSpace;photos.set(file,m)
 }
 tv.material.map=photos.get(file)
 if(caption.material.map!==standby)caption.material.map.dispose()
 caption.material.map=canvasMap(1280,140,c=>{
  const p=projects[loaded];c.fillStyle='#08101ef5';c.fillRect(0,0,1280,140);c.fillStyle='#ffad66';c.fillRect(0,0,11,140)
  c.fillStyle='#fff';c.font='56px Anton, sans-serif';c.fillText(p.title.toUpperCase(),40,68,1020)
  c.fillStyle='#d9dfef';c.font='30px Inter, sans-serif';c.fillText(p.shortDesc,40,115,1180)
  c.fillStyle='#ffbe76';c.font='bold 33px monospace';c.fillText((shot+1)+' / '+images.length,1125,64)
 })
 caption.visible=true;dirty=true
}
function cue(kind,i){
 sequence={kind,i,t:performance.now(),eye:cam.position.clone(),target:focus.clone(),lens:cam.fov}
 markers.inert=true;markers.style.opacity=0;hint.textContent='';dirty=true
}
function choose(i){
 if(sequence||flight||chosen>=0)return
 if(loaded>=0)eject()
 chosen=i;cue('pick',i)
}
function insert(){
 if(sequence||chosen<0)return
 cue('insert',chosen)
}
function eject(){
 if(sequence)return
 const i=chosen>=0?chosen:loaded
 if(i>=0){cards[i].group.position.copy(cards[i].origin);cards[i].group.rotation.set(0,0,0)}
 dealer.visible=false;fill.intensity=0
 caption.visible=false;chosen=loaded=-1;tv.material.map=standby;dirty=true
}
function animateCard(t){
 const {i,kind,eye,target,lens}=sequence,{group:g,origin}=cards[i]
 const back=kind==='return',pick=kind!=='insert',portrait=mobile()
 const clamp=x=>Math.max(0,Math.min(1,x))
 const ease=x=>x*x*x*(10+x*(-15+6*x))
 const phase=calmMode()?1:clamp((t-sequence.t)/(back?1650:pick?2420:2460))
 const u=back?1-phase:phase
 const beat=(a,b)=>ease(clamp((u-a)/(b-a)))
 const hold=V(tvX-.035,1.93,-1.98),slot=V(tvX,1.51,-3.075)
 const close=V(tvX+.055,2.055,portrait?-.7:-.86)
 const aim=hold.clone().add(V(.025,-.033,0))
 const closeFov=portrait?72:46
 let grip,reach
 if(pick){
  const enter=beat(0,.48),lift=beat(.47,.73),slide=beat(.54,1)
  const [home,look,fov]=view('wall')
  const start=back?V(...home):eye
  const centre=V(origin.x+(tvX-origin.x)*.16,1.97,-1.14)
  cam.position.lerpVectors(start,centre,enter).lerp(close,slide)
  focus.lerpVectors(back?V(...look):target,origin,enter).lerp(aim,slide)
  focus.y+=(.49*lift)*(1-slide)
  cam.fov=T.MathUtils.lerp(back?fov:lens,portrait?69:43,enter)
  cam.fov=T.MathUtils.lerp(cam.fov,closeFov,slide)
  g.position.copy(origin)
  g.position.z+=.255*beat(.45,.64)
  g.position.y+=.622*lift
  g.position.lerp(hold,slide)
  g.rotation.set(-.095*lift,.17*slide,-.065*slide)
  grip=beat(.37,.49);reach=beat(.17,.419)
 }else{
  const travel=beat(.025,.61),seat=beat(.6,.8),follow=beat(0,.77)
  cam.position.lerpVectors(close,V(tvX-.38,2.15,portrait?-1.31:-1.63),follow)
  focus.lerpVectors(aim,V(tvX,1.62,-3.01),beat(.27,.84))
  cam.fov=T.MathUtils.lerp(closeFov,portrait?65:48,follow)
  g.position.copy(hold).lerp(V(slot.x,1.87,slot.z),travel)
  g.position.y+=.15*Math.sin(travel*Math.PI)
  g.position.lerp(slot,seat)
  g.rotation.set(-.095*(1-travel),.17*(1-travel),-.065*(1-travel))
  grip=1-beat(.79,.88);reach=1-beat(.841,.998)
 }
 cam.updateProjectionMatrix();cam.lookAt(focus)
 // Wrist and fingers share a contact frame with the upper-right cartridge corner.
 dealer.visible=reach>.001
 dealer.quaternion.copy(g.quaternion)
 dealer.position.copy(V(.219,.121,0).applyQuaternion(g.quaternion)).add(g.position)
 const retreat=1-reach
 dealer.position.addScaledVector(V(.76,-.46,1.18),retreat)
 dealer.position.y+=.135*Math.sin(Math.PI*reach)
 dealer.rotation.z+=.22*retreat
 squeeze(grip);fill.intensity=.61*reach
 dirty=true
 if(phase===1){
  sequence=null
  if(back){eject();ui()}
  else if(pick)ui()
  else{
   dealer.visible=false;loaded=i;chosen=-1;displayShot(projects[i].images.indexOf(covers[i]));walk('tv')
  }
 }
}

function calmMode(){return matchMedia('(prefers-reduced-motion:reduce)').matches}
// Framed résumé highlights, not facsimiles of issued documents.
const records=[['DEVSINC','Senior Software Engineer','February 2025 onwards'],['KATANA GAMES','Software Engineer','April 2022 – February 2024'],['UNITY','Junior Programmer','Certificate'],['RECOGNITION','Ace of Innovation','Hyper Helper   •   Best Performer']]
for(let i=0;i<4;i++){
 const x=i<2?.39:5.17,y=i%2?2.23:3.39
 box(walnut,x,y,-3.825,.716,.963,.108)
 box('#c8a269',x,y,-3.75,.657,.91,.055)
 const paper=canvasMap(420,584,(c,w,h)=>{
 c.fillStyle='#eadbbe';c.fillRect(0,0,w,h);c.strokeStyle='#997748';c.lineWidth=4;c.strokeRect(16,16,w-32,h-32)
 c.textAlign='center';c.fillStyle='#34313b';c.font='bold 25px Georgia';c.fillText('IBRAHIM BUTT',210,92)
 c.font='52px Anton, sans-serif';c.fillText(records[i][0],210,222,360)
 c.font='bold 30px Georgia';c.fillText(records[i][1],210,310,365)
 c.font='24px Georgia';c.fillText(records[i][2],210,370,360)
 c.fillStyle='#ad793f';c.beginPath();c.arc(210,475,39,0,7);c.fill();c.fillStyle='white';c.font='bold 27px Georgia';c.fillText('IB',210,484)
 })
 picture(paper,x,y,-3.716,.612,.855)
}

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
function cushion(x,y,z,rx,rz,h,color){
 const geo=new T.SphereGeometry(1,64,28),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),v=p.getY(i),w=p.getZ(i),a=Math.atan2(w,u)
  const radius=Math.sqrt(1-v*v)**.54*(1+.009*Math.sin(28*a)*(1-Math.abs(v)))
  const yy=Math.sign(v)*Math.abs(v)**.55*(1-.14*Math.exp(-6*(1-v*v)))
  p.setXYZ(i,Math.cos(a)*radius*rx,yy*h,Math.sin(a)*radius*rz)
 }
 geo.computeVertexNormals()
 mesh(geo,cloth(color),x,y,z,1,1,1)
 const seam=mesh(new T.TorusGeometry(1,.009,6,84),cloth('#ce875b'),x,y,z,rx,rz,1)
 seam.rotation.x=-Math.PI/2
}
cushion(.6,.26,.55,1.28,.88,.22,'#87422b')
cushion(.6,.472,.55,1.22,.83,.204,'#ce7851')

// Cat, anchored paws and moving head
const cat=new T.Group(),head=new T.Group(),tail=new T.Group()
scene.add(cat);cat.position.set(.54,.64,.59);cat.add(head,tail);head.position.set(-.21,.53,.19);tail.position.set(.47,.12,0)
const V=(...a)=>new T.Vector3(...a),ray=new T.Raycaster()
// Sculpted tabby. Bake the stripe field into the coat surfaces and grow
// tapered guard hairs in a single mesh per moving section.
const fur='#de8641',cream='#ffe2bb',stripe='#8e441c'
const eyes=[]
const coat=new T.MeshStandardMaterial({vertexColors:true,roughness:.91})
function pelt(group,kind,center,radii,hairs){
 const geo=new T.SphereGeometry(1,72,46),attr=geo.attributes.position
 const colors=[],vertices=[],fiberColors=[]
 const ginger=new T.Color('#d5894e'),dark=new T.Color('#793d24'),ivory=new T.Color('#fff1d4')
 function sample(x,y,z){
  const u=Math.abs(x),face=kind==='face'
  const mask=face?Math.max(0,Math.min(1,(-y-.26+.14*Math.cos(x*5))*7),Math.min(1,(.112-u-.11*y)*23)):kind==='paw'?.94:Math.min(1,Math.max(0,(-y-.22)*5))
  const wave=face?(y>.17?Math.cos(27*u-3*y+Math.sin(8*y)*.65):Math.cos(28*y+4*u)):Math.sin(x*25+3*y+Math.sin(9*y)*.7)
  const bars=Math.max(0,wave-.38)*(face?(y>.16?1.2:u>.55?1:0):1.32)
  const c=ginger.clone().lerp(dark,Math.min(1,bars)).lerp(ivory,mask)
  if(face&&z>.32)c.multiplyScalar(1-.67*Math.exp(-((u-.43)**2*32+(y-.06)**2*52)))
  c.multiplyScalar(.88+rand()*.23)
  return c
 }
 function point(x,y,z){
  let p=V(x*radii[0],y*radii[1],z*radii[2])
  if(kind==='face'){
   p.x*=1-.17*Math.abs(y)+.08*Math.exp(-((y+.21)**2)*19)
   p.z+=Math.max(0,z)*(.078*Math.exp(-(x*x*9+(y+.25)**2*12))-.035*Math.exp(-((Math.abs(x)-.42)**2*42+(y-.08)**2*46)))
  }
  if(kind==='body')p.y+=.05*x+.036*Math.sin(x*4)
  return p.add(center)
 }
 for(let i=0;i<attr.count;i++){
  const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i)
  const p=point(x,y,z);attr.setXYZ(i,p.x,p.y,p.z);colors.push(...sample(x,y,z).toArray())
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 group.add(new T.Mesh(geo,coat))
 for(let i=0;i<hairs;i++){
  const y=rand()*2-1,a=rand()*6.283,r=Math.sqrt(1-y*y),x=r*Math.sin(a),z=r*Math.cos(a)
  if(kind==='face'&&z>.68&&y<.32)continue
  const p=point(x,y,z),c=sample(x,y,z).multiplyScalar(.31+rand()*.21)
  const w=.0018+rand()*.0026,h=.007+rand()*.014
  vertices.push(p.x-w,p.y,p.z,p.x+w,p.y+.002,p.z,p.x+x*h,p.y+(y-.35)*h,p.z+z*h*.64)
  for(let j=0;j<3;j++)fiberColors.push(...c.toArray())
 }
 const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(vertices,3));f.setAttribute('color',new T.Float32BufferAttribute(fiberColors,3))
 const whisk=new T.Mesh(f,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.49,depthWrite:false}));group.add(whisk)
 return whisk
}
const fibers=[]
fibers.push(pelt(cat,'body',V(.154,.289,-.022),[.61,.339,.353],5200))
orb(cloth('#f5dbb9'),-.141,.279,.15,.289,.304,.211,cat)
fibers.push(pelt(head,'face',V(0,.02,0),[.334,.301,.272],8600))
for(const s of [-1,1]){
 const foot=s*.142-.167
 sweep(cat,cloth('#dc995f'),[[foot+.045,.326,.115,.09],[foot,.255,.174,.125],[foot,.142,.242,.105],[foot,.092,.31,.093],[foot,.074,.395,.072]],18,14)
 pelt(cat,'paw',V(foot,.071,.342),[.11,.088,.173],150)
 for(let j=-1;j<=1;j++)orb('#efd9bb',foot+j*.057,.061,.463,.047,.05,.062,cat)
 // Curved outer ear and inset, slanted away from the face.
 const ear=new T.Group();head.add(ear);ear.position.set(s*.189,.2,.005);ear.rotation.z=-s*.36;ear.rotation.y=-s*.26
 sweep(ear,cloth('#ae602e'),[[0,-.06,0,.077,.156],[0,.042,0,.067,.13],[0,.147,0,.045,.088],[0,.225,0,.029,.049],[0,.269,0,.004,.008]],18,24)
 sweep(ear,cloth('#d18b79'),[[0,.038,.057,.014,.09],[0,.106,.048,.016,.075],[0,.19,.038,.009,.036],[0,.238,.029,.002,.006]],16,16)
 for(let j=0;j<6;j++)sweep(ear,cream,[[s*.084,.066+j*.014,.064,.003],[s*.008,.113+j*.013,.08,.0002]],4,4)
 const eye=new T.Group();eye.position.set(s*.137,.04,.235);eye.rotation.y=s*.3;eye.rotation.z=s*.12;head.add(eye);eyes.push(eye)
 orb('#341d13',0,0,0,.069,.053,.029,eye)
 orb(new T.MeshStandardMaterial({color:'#a9ae62',roughness:.15}),0,-.002,.005,.061,.047,.032,eye)
 orb('!#0b0b08',0,0,.031,.021,.042,.009,eye)
 orb('!#fff9e1',-.019,.022,.042,.012,.009,.004,eye)
 orb('!#c2ebff',.025,.012,.036,.005,.005,.004,eye)
 orb(cloth('#ffeed6'),s*.065,-.094,.295,.097,.074,.071,head)
 for(let k=0;k<5;k++){
  const y=-.08-k*.015
  orb('#79543a',s*(.09+.021*(k%2)),y,.358,.004,.004,.006,head)
  sweep(head,'#fce9cf',[[s*.089,y,.349,.0026],[s*.237,y+.048-.015*k,.366,.0019],[s*(.455+.07*rand()),y+.02-.027*k,.232,.0004]],10,4)
 }
 sweep(head,'#713e30',[[0,-.117,.356,.004],[s*.04,-.15,.347,.003],[s*.083,-.144,.331,.001]],7,5)
}
orb(cream,0,-.169,.269,.093,.051,.06,head)
sweep(head,'#a45248',[[0,-.1,.367,.005,.003],[0,-.069,.363,.018,.043],[0,-.054,.359,.01,.046],[0,-.05,.359,.003,.025]],12,16)
for(const s of [-1,1])orb('#552622',s*.026,-.066,.378,.009,.006,.005,head)
const tailMap=canvasMap(64,512,(c,w,h)=>{
 c.fillStyle='#c4763c';c.fillRect(0,0,w,h)
 for(let i=0;i<8;i++){c.fillStyle='#753821';c.fillRect(0,i*71,w,24+i)}
})
sweep(tail,new T.MeshLambertMaterial({map:tailMap}),[[0,.05,0,.09],[.27,.016,.125,.094],[.49,.007,.4,.081],[.67,.027,.51,.067],[.86,.09,.49,.048],[.901,.115,.482,.003]],44,16)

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
 rig.position.lerpVectors(from,V(-.025,.018,-.78),alpha)
 rig.quaternion.slerpQuaternions(rot,pickup.dest,alpha)
 rig.scale.setScalar(1+(scale-1)*alpha)
 veil.material.opacity=.67*alpha
 fill.intensity=.49*alpha;poseHands()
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
// A supported inspection pose. The handle rolls in the grip while the wrist stays low.
const hand=new T.Group()
cam.add(hand);hand.visible=false
// Swept cross-sections define tapered limbs, knuckles, rolled cuffs and piping.
function sweep(parent,material,nodes,steps=24,sides=12){
 const curve=new T.CatmullRomCurve3(nodes.map(a=>new T.Vector3(...a.slice(0,3))),false,'catmullrom',.4)
 const pts=curve.getPoints(steps),vertices=[],indices=[],uv=[]
 let right=new T.Vector3(0,0,1)
 for(let i=0;i<=steps;i++){
  const t=i/steps,axis=curve.getTangent(t)
  if(Math.abs(axis.dot(right))>.995)right.set(0,1,0)
  right.addScaledVector(axis,-axis.dot(right)).normalize()
  const up=axis.clone().cross(right),f=t*(nodes.length-1),k=Math.min(nodes.length-2,Math.floor(f))
  const a=nodes[k],b=nodes[k+1],r=a[3]+(b[3]-a[3])*(f-k),h=(a[4]||a[3])+((b[4]||b[3])-(a[4]||a[3]))*(f-k)
  for(let j=0;j<=sides;j++){
   const theta=2*Math.PI*j/sides,p=pts[i].clone().addScaledVector(right,r*Math.cos(theta)).addScaledVector(up,h*Math.sin(theta))
   vertices.push(...p.toArray());uv.push(j/sides,t)
   if(i&&j){const d=i*(sides+1)+j;indices.push(d-sides-2,d-sides-1,d,d-sides-2,d,d-1)}
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals()
 return mesh(geo,material,0,0,0,1,1,1,parent)
}
const skin=new T.MeshStandardMaterial({color:0xad7256,roughness:.65,bumpMap:wool,bumpScale:.0006})
const nail=new T.MeshStandardMaterial({color:0xe6a889,roughness:.42})
const cuff=cloth('#354050'),sleeve=cloth('#202838')
function sleeveMesh(parent,reach){
 const r=reach?1.15:1
 sweep(parent,sleeve,[[.19,-.092,.042,.119],[.27,-.14,.09,.135],[.31,-.16,.115,.128],[.37,-.2,.16,.155],[.46,-.257,.22,.145],[.55,-.31,.31,.169],[.72,-.43,.47,.174],[1.07*r,-.69,.76,.21],[1.45*r,-.96,1.15,.233],[2.2,-1.5,2,.31]],42,18)
 sweep(parent,cuff,[[.153,-.069,.014,.099],[.157,-.071,.016,.118],[.195,-.093,.045,.126],[.226,-.113,.065,.131],[.235,-.12,.07,.111]],16,22)
 sweep(parent,skin,[[.24,-.119,.064,.091],[.17,-.08,.018,.098],[.119,-.049,-.01,.086,.102],[.062,0,-.018,.078,.138],[.011,.015,-.022,.059,.125],[-.025,.02,-.032,.024,.091]],22,20)
}
function fingers(parent,card){
 const digits=[]
 for(let i=0;i<4;i++){
  const y=.104-i*.062,r=.033-i*.0017,len=[.158,.176,.166,.127][i]
  const group=new T.Group();parent.add(group);group.position.set(.022,y,-.052);digits.push(group)
  const path=card?[[.04,0,.013,r*1.28],[0,0,-.01,r*1.15],[-.076,.007,-.03,r],[-len+.029,.016,-.028,r*.87],[-len,.016,-.025,r*.76],[-len-.015,.016,-.022,.001]]:
  [[.05,0,0,r*1.33],[0,0,-.017,r*1.16],[-.073,-.008,-.022,r],[-.114,-.012,.014,r*1.01],[-.12,-.006,.078,r*.95],[-.082,.004,.129,r*.91],[-.02-i*.01,.012,.143,r*.77],[-.008-i*.01,.012,.144,.001]]
  sweep(group,skin,path,28,12)
  if(!card)orb(nail,-.038-i*.01,.011,.164,.022,.018,.005,group).rotation.y=-.12
 }
 const thumb=new T.Group();parent.add(thumb);thumb.position.set(.083,.003,.034)
 orb(skin,.077,.023,.031,.075,.083,.059,parent)
 sweep(thumb,skin,[[.026,-.035,-.031,.048],[0,0,.008,.062],[-.033,.047,.048,.049],[-.074,.077,.052,.04],[-.113,.095,.047,.036],[-.139,.106,.044,.026],[-.15,.11,.044,.002]],24,16)
 orb(nail,-.117,.098,.078,.026,.019,.006,thumb).rotation.z=-.39
 return amount=>{
  thumb.rotation.y=.98*(1-amount)
  digits.forEach((g,j)=>{g.rotation.y=-.53*(1-amount);g.rotation.z=(j-1.5)*.109*(1-amount)})
 }
}
sleeveMesh(hand,false);fingers(hand,false)(1)
const dealer=new T.Group();scene.add(dealer);dealer.visible=false
sleeveMesh(dealer,true)
const squeeze=fingers(dealer,true)

function poseHands(){
 hand.visible=held!==null
 if(!hand.visible)return
 const q=rig.children[0]
 hand.position.copy(V(0,held?.621:-.328,0).applyMatrix4(q.matrix))
 hand.position.multiplyScalar(rig.scale.x).applyQuaternion(rig.quaternion).add(rig.position)
 hand.rotation.set(0,0,.12)
 hand.scale.setScalar(rig.scale.x*(held?1.12:1))
}

function inspect(i){
 held=i;gear[i].visible=false
 const model=gear[i].clone();model.visible=true;model.position.set(0,0,0);model.rotation.set(0,0,0)
 rig.add(model);rig.position.set(0,0,-.78)
 const h=.78*Math.tan(cam.fov*Math.PI/360)
 rig.scale.setScalar(h*(i?.82:1.25)*Math.min(1,cam.aspect*1.9))
 rig.rotation.set(-.09,-.12,i?Math.PI+.24:.22)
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
 gear[held].visible=true;held=null;rig.clear();hand.visible=false;fill.intensity=0;dirty=true;ui()
}
C.onpointerdown=e=>{
 if(flight||pickup||sequence||e.button!==0)return
 C.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,rot:(held===null?cam:rig.children[0]).rotation.clone().reorder('YXZ'),moved:false}
}
C.onpointermove=e=>{
 if(!drag||flight||chosen>=0)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<5)return
 drag.moved=true
 const scale=held===null?.004:.012
 const r=drag.rot,pitch=r.x+dy*scale
 const obj=held===null?cam:rig.children[0]
 obj.rotation.set(held===null?Math.max(-1.1,Math.min(.87,pitch)):Math.max(-.32,Math.min(.32,pitch)),r.y+dx*scale,r.z,'YXZ')
 if(held!==null){obj.updateMatrix();poseHands()}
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
 wall:[[2.78,2.48,m?2.38:1.95],[2.78,m?1.44:1.91,-3.6],m?93:52],
 tv:[[2.78,2.8,m?2.12:.22],[2.78,2.58,-3.7],m?82:50],
 records:[[2.78,2.6,m?2.34:1.48],[2.78,2.7,-3.6],m?93:49],
 pc:[[-3.28,2.15,m?.53:-1.23],[-3.28,2.15,-3.19],m?82:51],
 cat:[[cat.position.x,cat.position.y+.77,cat.position.z+(m?2.76:1.84)],[cat.position.x,cat.position.y+.47,cat.position.z+.21],m?74:54],
 window:[[2.94,1.85,1.08],[5.83,2.65,.06],65]
 }[id]
}
function resize(){
 cam.aspect=innerWidth/innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(1650000/(innerWidth*innerHeight)))*quality)
 renderer.setSize(innerWidth,innerHeight,false)
 if(!flight&&!sequence&&chosen<0&&!looked&&held===null){const [a,b,f]=view(mode);cam.position.set(...a);focus.set(...b);cam.fov=f;cam.lookAt(focus)}
 cam.updateProjectionMatrix();dirty=true
}
function walk(id,point){
 if(flight||held!==null||sequence)return
 if(chosen>=0)return cue('return',chosen)
 if(hop){hop=0;cat.position.copy(places[spot]);cat.rotation.z=0;cat.scale.y=1;contact.position.set(cat.position.x+.08,spot?.089:.662,cat.position.z)}
 if(id!=='tv'&&(chosen>=0||loaded>=0))eject()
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
 hemi.intensity=lights?.56:.27;warmth.visible=lights;dirty=true
}
function petCat(){pet=performance.now();hint.textContent='♥   Prrrr…';dirty=true}
function mark(label,pos,action){
 const b=document.createElement('button');b.textContent=label;b.onclick=action;b.point=V(...pos);markers.append(b)
}
function consoleUI(){
 const row=document.createElement('div');row.className='rack';markers.append(row)
 function control(title,action){
  const b=document.createElement('button');b.textContent=title;b.onclick=action;row.append(b);return b
 }
 if(mode==='records'){
  hint.textContent='Experience & recognition'
  for(const [name,role,date] of records)control(name,()=>{hint.textContent=role+' · '+date})
  control('Résumé ↗',()=>window.open('CV.pdf','_blank','noopener'))
 }else if(mode==='tv'){
  hint.textContent=projects[loaded].title+'   •   '+(shot+1)+' / '+projects[loaded].images.length
  control('←',()=>{displayShot(shot-1);ui()})
  control('Project details ↗',()=>openProject(loaded,projects[loaded].images[shot]))
  control('→',()=>{displayShot(shot+1);ui()})
  control('Eject',()=>{eject();walk('wall')})
 }else if(chosen>=0){
  hint.textContent=projects[chosen].title
  control('Insert cartridge ↓',insert)
  control('Put back',()=>cue('return',chosen))
 }else{
  row.classList.add('shelf')
  hint.textContent='Pick a cartridge'
  projects.slice(0,8).forEach((p,i)=>{
   const b=control(p.title,()=>choose(i))
   const img=new Image();img.src=covers[i]+'.webp';img.alt='';b.prepend(img)
  })
 }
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
 mark('Cartridges',[2.75,1.91,-3.0],()=>walk('wall'))
 mark('Experience',[3.75,4.11,-3.58],()=>walk('records'))
 mark('Meet the cat',[cat.position.x,cat.position.y+1.32,cat.position.z],()=>walk('cat'));markers.lastChild.dataset.cat='1'
 if(!mobile()&&cam.position.z>5.77)mark('Window',[5.7,2.35,.85],()=>walk('window'))
 }
 if(mode==='room'&&cam.position.z>5.7)mark('Sports',[3.23,.77,1.3],()=>walk('sports'))
 if(mode==='sports'){
  mark('Paddle',[2.88,.83,1.4],()=>inspect(0))
  mark('Cricket bat',[3.72,.83,1.4],()=>inspect(1))
 }
 if(['wall','tv','records'].includes(mode))consoleUI()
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
 if(!b.point)continue
 const p=b.point.clone().project(cam)
 let x=(p.x+1)*innerWidth/2,y=(1-p.y)*innerHeight/2
 if(b.className==='frame'){
 const r=innerHeight/(2*Math.tan(cam.fov*Math.PI/360)*(cam.position.z+(mode==='pc'?3.19:3.69)))
 b.style.width=r*(mode==='pc'?1.125:1.2)+'px';b.style.height=r*(mode==='pc'?1.04:1.25)+'px'
 }else{
 if(mobile()&&mode==='room'){
  if(b.dataset.cat)y=Math.max(innerHeight*.53,y)
  if(b.textContent==='Sports')y=innerHeight*.69
  if(b.textContent==='Cartridges')y=innerHeight*.45
  if(b.textContent==='Experience')y=innerHeight*.34
 }
 const half=b.offsetWidth/2+8;x=Math.max(half,Math.min(innerWidth-half,x))

 }
 b.style.left=x+'px';b.style.top=y+'px'
 }
}
function interact(e){
 if(flight||sequence)return
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 const hit=ray.intersectObjects(scene.children,true).find(h=>!h.object.material.transparent)
 if(!hit)return
 let o=hit.object
 while(o){if(gear.includes(o))return mode==='sports'?inspect(gear.indexOf(o)):walk('sports');if(o===cat)return mode==='cat'?petCat():walk('cat');o=o.parent}
 const p=hit.point
 if(chosen>=0)return insert()
 if(p.z>.65&&p.z<1.65&&p.x>2.29&&p.x<4.33&&p.y>.14)return mode==='sports'?inspect(p.x<3.32?0:1):walk('sports')
 if(mode==='pc'&&p.z<-3&&Math.abs(p.x+3.28)<1.26)return launchGame(p.x<-3.28?'groove':'race')
 if(mode==='wall'&&p.z<-2){
   const i=cards.findIndex(c=>Math.abs(p.x-c.origin.x)<.23&&Math.abs(p.y-1.29)<.36)
  if(i>=0)return choose(i)
 }
 if(mode==='tv'&&loaded>=0)return openProject(loaded,projects[loaded].images[shot])
 if(p.z<-3.6&&p.x>0&&(p.x<.75||p.x>4.79)&&p.y>1.7)return walk('records')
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
 if(!o.isMesh||o.material.transparent||(o.material.map&&o.material!==furniture))continue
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
scene.children.forEach(o=>{
 if(!o.isMesh||o.material.transparent||o.material.isMeshBasicMaterial)return
 o.receiveShadow=true
 o.castShadow=o.position.y<4.55&&o.position.y>0&&Math.abs(o.position.x)<5.8&&o.position.z>-3.9&&o.position.z<5.8
 if(o.isInstancedMesh)o.castShadow=false
})
// The cat hops between resting spots and stays put when approached.
const places=[V(.54,.64,.59),V(-1.55,.09,.73),V(-2.97,.06,-1.01),V(-1.43,.095,-.36)]
const contact=glow(0,0,0,2.05,1.02,'black',.94)
contact.material.blending=T.NormalBlending;contact.rotation.x=-Math.PI/2
let spot=0,nextHop=performance.now()+9500,hop=0
function catMotion(t){
 if(document.hidden||mode!=='room'||flight||calmMode()){nextHop=t+6200;return}
 if(t>=nextHop&&!hop)hop=t
 if(hop){
  const u=Math.min(1,(t-hop)/1050),k=u*u*(3-2*u),arc=Math.sin(Math.PI*k)
  cat.position.lerpVectors(places[spot],places[(spot+1)%places.length],k)
  cat.position.y+=arc*.56
  cat.rotation.z=.14*Math.sin(k*Math.PI*2)
  cat.scale.y=1-.12*Math.sin(u*Math.PI*3)
  if(u>=1){spot=(spot+1)%places.length;hop=0;nextHop=t+9200}
  const label=markers.querySelector('[data-cat]')
  if(label)label.point.copy(cat.position).y+=1.32
  dirty=true
 }
 contact.position.set(cat.position.x+.08,cat.position.y>.55&&cat.position.x>0?.662:.089,cat.position.z)
}

function frame(t){
 requestAnimationFrame(frame)
 if(document.hidden||modal.open||!$('screen').hidden||!$('library').hidden)return
 if(sequence)animateCard(t)
 if(pickup)animateGear(t)
 catMotion(t)
 const age=t-pet
 if(!dirty&&!sequence&&!flight&&!pickup&&age>1800&&((mode!=='cat'&&mode!=='room')||held!==null||t-rest<100))return
 if(flight||sequence){
 const dt=t-last
 slow=dt>32&&dt<180?slow+1:0
 if(slow>6&&quality>.73){quality-=.14;resize();slow=0}
 }
 if(flight){
 const a=flight
 const u=calmMode()?1:Math.min(1,Math.max(0,(t-a.t)/1650))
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
 for(const e of eyes)e.scale.y=1-.93*Math.max(happy,Math.max(0,1-Math.abs(t%4870-2230)/120))
 for(const f of fibers)f.visible=mode==='cat'||cam.position.distanceTo(cat.position)<3.6
 tail.rotation.y=.32*Math.sin(t*.002);tail.rotation.z=.11+.08*Math.sin(t*.003)+happy*.53
 if(mode==='cat'&&age>1750&&!looked)hint.textContent='Tap the cat to pet'
 renderer.render(scene,cam)
 if(dirty&&!flight)place()
 dirty=false;last=rest=t
}
requestAnimationFrame(frame)
})()



