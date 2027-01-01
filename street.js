const tour=$('tour'),home=$('home'),intro=document.querySelector('.intro')
let calm=matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
let current=0,progress=0,draw,dirty=true
function go(n){
 if(n>7||calm)return $('work').scrollIntoView()
 scrollTo({top:n<0?0:(n+0.86)*(tour.offsetHeight-home.offsetHeight)/8,behavior:'smooth'})
}
$('walk').onclick=()=>go(0)
$('next').onclick=()=>go(progress<.55?0:current+1)
$('back').onclick=()=>go(progress<.55?7:current-1)
$('watch').onclick=()=>openProject(0,'video')
$('feature').onclick=$('details').onclick=()=>openProject(current,covers[current])
const route=document.createElement('div')
route.className='route'
route.setAttribute('role','group')
route.setAttribute('aria-label','Jump to project')
const stops=projects.slice(0,8).map((project,i)=>{
 const button=document.createElement('button')
 button.title=project.title
 button.setAttribute('aria-label',project.title)
 button.textContent='0'+(i+1)
 button.onclick=()=>go(i)
 route.append(button)
 return button
})
home.append(route)
let shown=-2
function sync(){
 const raw=Math.max(0,scrollY)/Math.max(1,tour.offsetHeight-home.offsetHeight)*8
 const n=Math.min(7,Math.floor(raw)),part=raw-n
 progress=calm?0:n+smooth(part/.72)
 const start=progress<.5
 current=Math.max(0,Math.round(progress)-1)
 const selected=start?-1:current
 if(shown!==selected){
  shown=selected
  stops.forEach((button,i)=>button.setAttribute('aria-current',String(i===selected)))
 }
 const p=projects[current]
 intro.hidden=!start
 intro.style.opacity=1-smooth(progress*2)
 $('stop').hidden=start
 $('stop').style.opacity=smooth((Math.abs(progress-Math.round(progress))-.48)/-.34)
 home.classList.toggle('left',current%2===1)
 $('number').textContent='Project 0'+(current+1)
 $('game').textContent=$('feature').textContent=p.title
 $('genre').textContent=p.shortDesc
 $('count').innerHTML='<b>0'+(current+1)+'</b> / 08'
 if(!draw)$('scene').style.backgroundImage='url('+covers[current]+'.webp)'
 dirty=true
}
addEventListener('scroll',sync,{passive:true})
addEventListener('resize',sync)
sync()
function buildStreet(T){
 const compact=matchMedia('(max-width: 850px), (pointer: coarse)').matches
 const canvas=$('world'),r=new T.WebGLRenderer({canvas,antialias:!compact && screen.width*screen.height*devicePixelRatio**2<3000000,powerPreference:'default'})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.08,54)
 const fog=0x243849
 scene.background=new T.Color(fog)
 scene.fog=new T.FogExp2(fog,.034)
 const loader=new T.TextureLoader(),cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
 let seed=145
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 function texture(name){
  const t=loader.load(window.offline?.[name]||window.offline?.[parseInt(name)]||name,invalidate)
  t.colorSpace=T.SRGBColorSpace
  t.anisotropy=4
  return t
 }
 const basic=(color,map=null)=>new T.MeshBasicMaterial({color,map})
 const steel=new T.MeshLambertMaterial({color:0x27313e})
 const dark=basic(0x090f18),red=basic(0xff2838),warm=basic(0xffdda6),ice=basic(0xdafaff)
 function surface(name,x,y,color){
  const map=texture(name+'.jpg')
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(x,y)
  return new T.MeshLambertMaterial({map,color})
 }
 const brick=surface('red_brick_03',3,3,0x9998ab),cement=surface('concrete_wall_004',3,3,0x838995),rust=surface('rusty_metal_02',1,1,0x817574)
 function put(parent,geo,m,x,y,z,w,h,d=1){
  const obj=new T.Mesh(geo,m)
  obj.position.set(x,y,z);obj.scale.set(w,h,d);parent.add(obj);return obj
 }
 const box=(...args)=>put(args[0],cube,...args.slice(1))
 const block=(...args)=>box(scene,...args)
 const light=(color,power,range,x,y,z)=>{
  const l=new T.PointLight(color,power,range);l.position.set(x,y,z);scene.add(l);return l
 }
 scene.add(new T.HemisphereLight(0xaecffa,0x39465b,1.04))
 const moon=new T.DirectionalLight(0xc3ddff,1.3);moon.position.set(5,10,-4);scene.add(moon)
 function paint(w,h,fn){
  const c=document.createElement('canvas');c.width=w;c.height=h
  fn(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map
 }
 const halo=paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'white');g.addColorStop(.18,'#ffffff60');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 function glow(parent,x,y,z,color,w,h=w){
  const s=new T.Sprite(new T.SpriteMaterial({map:halo,color,blending:T.AdditiveBlending,depthWrite:false}))
  s.scale.set(w,h,1);s.position.set(x,y,z);parent.add(s);return s
 }
 const windows=basic(0xffffff,paint(256,512,c=>{
  c.fillStyle='#0c1420';c.fillRect(0,0,256,512)
  for(let x=4;x<250;x+=16)for(let y=4;y<505;y+=23){
   c.fillStyle=rand()<.12?(rand()<.4?'#fdb77c':'#8eaccd'):'#192534';c.fillRect(x,y,10,13)
  }
 }))
 const panels=[],fires=[],lamps=[]
 const titanium=steel
 const graphite=dark
 const screenEdge=ice
 const skyline=paint(768,512,c=>{
  const grad=c.createLinearGradient(0,0,0,512)
  grad.addColorStop(0,'#030914');grad.addColorStop(.8,'#314964');grad.addColorStop(1,'#586781')
  c.fillStyle=grad;c.fillRect(0,0,768,512)
  for(let i=0;i<36;i++){
   let x=i*23,w=16+rand()*39,h=20+rand()*167
   c.fillStyle=i%2?'#263952':'#1e3247';c.fillRect(x,512-h,w,h)
   for(let a=3;a<w;a+=5)for(let b=5;b<h;b+=7)if(rand()>.62){
    c.fillStyle=rand()<.16?'#ab8271':'#536e87';c.fillRect(x+a,512-b,2.4,2.8)
   }
   if(i%4===0){c.fillStyle='#182b3e';c.fillRect(x+8,482-h,1,32);c.fillStyle='#ff505a';c.fillRect(x+7,480-h,3,3)}
  }
  const fogLayer=c.createLinearGradient(0,280,0,478)
  fogLayer.addColorStop(0,'#24384930');fogLayer.addColorStop(.6,'#243849aa');fogLayer.addColorStop(1,'#243849')
  c.fillStyle=fogLayer;c.fillRect(0,0,768,512)

 })
 const sky=put(scene,plane,new T.MeshBasicMaterial({map:skyline,fog:false}),0,20,0,104,52)
 

 function wire(a,b,depth){
  const mid=a.clone().lerp(b,.5);mid.y-=depth
  const line=new T.QuadraticBezierCurve3(a,mid,b)
  scene.add(new T.Mesh(new T.TubeGeometry(line,10,.021,3),dark))
 }
 const drum=new T.CylinderGeometry(.41,.41,1,14)
 for(let j=-1;j<=8;j++){
  const z=-j*22,s=j%2?-1:1
  for(const side of [-1,1]){
   for(let k=0;k<2;k++){
    const h=7+rand()*10,at=z+k*11-5
    block(rand()<.6?brick:cement,side*11,h/2,at,7,h,10.95)
    block(windows,side*(16+rand()*7),13,at,9,22+rand()*22,10)
    for(let y=4.4;y<h;y+=3.2){
     block(steel,side*7.42,y-.18,at,.38,.2,11)
     for(let q=-4;q<=4;q+=2){
      block(dark,side*7.46,y+1.1,at+q,.14,1.94,1.36)
      if(rand()<.35)block(rand()<.5?warm:ice,side*7.37,y+1.2,at+q,.04,1.5,1.08)
      block(steel,side*7.31,y+1.2,at+q,.09,1.66,.07)
     }
    }
    block(rust,side*7.38,1.85,at,.3,3.7,6)
    for(let l=0;l<22;l++)block(steel,side*7.19,.18+l*.16,at,.09,.045,6)
    for(let q=0;q<3;q++)block(steel,side*7.12,h/2,at+3.4+q*.34,.24,h,.24)
   }
   block(cement,side*6.46,.05,z,2.3,.24,22)
   block(steel,side*5.18,3.62,z+6,.16,7.24,.16)
   block(steel,side*4.36,6.25,z+6,1.8,.1,.13)
   block(ice,side*3.58,6.17,z+6,.69,.1,.28)
   glow(scene,side*3.58,6.1,z+6,0x92cbff,3.5)
   for(let k=0;k<3;k++)wire(new T.Vector3(side*5.16,7-k*.22,z+6),new T.Vector3(side*5.16,7-k*.22,z-16),1.9+k*.3)
  }
  for(let k=0;k<3;k++)wire(new T.Vector3(-7.4,8+k*.24,z+3+k*.26),new T.Vector3(7.4,9,z+5),2.3+k*.4)
  if(j<0||j>7)continue
  const g=new T.Group();g.position.set(s*4.65,3.43,z);g.rotation.y=-s*.69;scene.add(g)
  // Freestanding LED cabinet with a vented service base and brushed edge trim.
  box(g,graphite,0,-.68,-.26,6.86,5.49,.52)
  box(g,steel,0,-2.7,-.018,6.72,1.33,.1)
  box(g,titanium,0,-3.24,.02,6.98,.28,.34)
  box(g,dark,0,-3.4,.04,7.06,.11,.42)
  for(let k=0;k<12;k++)box(g,graphite,0,-2.24-k*.066,.06,6.6,.037,.085)
  for(const x of [-3.34,-1.24,1.24,3.34])box(g,titanium,x,-2.64,.095,.08,1.02,.095)
  box(g,dark,0,0,.02,6.71,3.99,.08)
  box(g,red,0,-2.04,.095,6.69,.033,.04)
  box(g,screenEdge,0,1.99,.09,6.64,.019,.018)
  box(g,steel,0,2.09,-.03,6.98,.14,.83)
  for(let k=0;k<3;k++)box(g,k?red:ice,2.92+k*.1,-3.17,.206,.056,.026,.02)
  const badge=paint(512,128,c=>{
   c.fillStyle='#0b131f';c.fillRect(0,0,512,128)
   c.fillStyle='#f02d40';c.fillRect(0,0,11,128)
   c.fillStyle='#d8eaf7';c.font='bold 50px monospace';c.fillText('PROJECT  /  0'+(j+1),43,82)
  })
  put(g,plane,basic(0xffffff,badge),0,-2.61,.128,2.18,.545)

  for(const side of [-1,1]){
   box(g,titanium,side*3.38,-.5,.04,.08,5.06,.12)
   box(g,red,side*3.29,0,.089,.027,4.05,.022)
   glow(g,side*3.29,-1.98,.16,0xff1a34,1.06)
   box(g,ice,side*1.73,2,.32,2.98,.055,.06)
   glow(g,side*1.73,1.99,.35,0x93caff,3.6,.4)
  }
  const panel=put(g,plane,basic(0xffffff,texture(covers[j]+'.webp')),0,0,.084,6.46,3.64)
  panel.userData.id=j;panels.push(panel)
  const caption=paint(1024,576,c=>{
   const grad=c.createLinearGradient(0,290,0,576);grad.addColorStop(0,'transparent');grad.addColorStop(1,'#03060bf7')
   c.fillStyle=grad;c.fillRect(0,0,1024,576)
   c.fillStyle='#ff303b';c.fillRect(42,439,10,96)
   c.fillStyle='white';c.font='86px Anton, Impact';c.fillText(projects[j].title.toUpperCase(),76,525,905)
  })
  const mat=basic(0xffffff,caption);mat.transparent=true
  put(g,plane,mat,0,0,.101,6.46,3.64)
  const bx=s*5.03,bz=z+3.65
  put(scene,drum,rust,bx,.55,bz,1,1.1,1)
  for(const y of [.14,.78,1.09])put(scene,drum,steel,bx,y,bz,1.04,.06,1.04)
  const fire=new T.Group();scene.add(fire);fire.position.set(bx,1.11,bz)
  fire.userData.fire=true
  glow(fire,0,.28,0,0xff5208,3.1)
  const flame=new T.ShaderMaterial({
   uniforms:{clock:{value:j*7}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 v;uniform float clock;
   float hash(vec2 p){return fract(sin(dot(p,vec2(43.54,91.7)))*15637.21);}
   float noise(vec2 p){vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),mix(hash(q+vec2(0,1)),hash(q+1.),f.x),f.y);}
   void main(){
    vec2 p=vec2(v.x*2.-1.,v.y);
    float n=noise(vec2(p.x*3.,p.y*4.-clock*3.));
    p.x+=p.y*(n-.5)*.76;
    float f=.69-abs(p.x)-p.y*.92+(n-.5)*.63+.25*noise(p*12.-vec2(0.,clock*5.));
    float a=smoothstep(.01,.24,f)*(1.-smoothstep(.72,1.,p.y));
    gl_FragColor=vec4(1.,.18+.82*smoothstep(.08,.61,f),.04+.39*smoothstep(.29,.7,f),a);
   }`
  })
  const sheet=put(fire,plane,flame,0,.47,0,1.08,1.02)
  const points=[]
  for(let k=0;k<18;k++)points.push(rand()*.64-.32,rand()*1.98,rand()*.42)
  const sparks=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)),new T.PointsMaterial({color:0xffcc76,size:.026}))
  fire.add(sparks)
  fire.userData.animate=(t,angle)=>{
   sheet.rotation.y=angle
   flame.uniforms.clock.value=t*.001+j*7
   sparks.position.y=.32+.24*Math.sin(t*.004+j)
   sparks.rotation.y=t*.00038
  }
  fires.push(fire)
  for(let k=0;k<6;k++){
   const x=-s*4.82,zz=z-1.8*k
   put(scene,drum,graphite,x,.48,zz,.28,.96,.28)
   put(scene,drum,titanium,x,.94,zz,.29,.09,.29)
   put(scene,drum,ice,x,.82,zz,.29,.06,.29)
  }
 }
 for(let k=0;k<3;k++)lamps.push([light(0xff500c,28,7,0,0,0),light(0x9fcfff,59,12,0,0,0),light(0xff1628,22,6,0,0,0)])
 // Combine static meshes by material and street section. Distant sections
 // can be skipped in both camera passes without changing the nearby geometry.
 scene.updateMatrixWorld(true)
 const groups=new Map()
 scene.traverse(mesh=>{
  if(!mesh.isMesh||mesh.geometry===plane||mesh.parent.userData.fire)return
  const key=mesh.material.uuid+':'+Math.round(mesh.matrixWorld.elements[14]/55)
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(mesh)
 })
 for(const items of groups.values()){
  const attributes={position:[],normal:[],uv:[]},indices=[]
  for(const obj of items){
   const geo=obj.geometry.clone().applyMatrix4(obj.matrixWorld)
   const start=attributes.position.length/3
   for(const name in attributes)attributes[name].push(...geo.attributes[name].array)
   for(const index of geo.index.array)indices.push(start+index)
   obj.removeFromParent()
   geo.dispose()
  }
  const merged=new T.BufferGeometry()
  for(const name in attributes)merged.setAttribute(name,new T.Float32BufferAttribute(attributes[name],name==='uv'?2:3))
  merged.setIndex(indices)
  scene.add(new T.Mesh(merged,items[0].material))
 }
 const asphalt=texture('asphalt_02.jpg')
 asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping
 const mirror=new T.WebGLRenderTarget(512,512),size=new T.Vector2()
 const wet=new T.ShaderMaterial({
  uniforms:{reflection:{value:mirror.texture},road:{value:asphalt},size:{value:size}},
  vertexShader:'varying vec3 pos;void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}',
  fragmentShader:`varying vec3 pos;uniform sampler2D reflection,road;uniform vec2 size;
  void main(){
   vec2 uv=gl_FragCoord.xy/size;
   float grain=texture2D(road,pos.xz*.22).r;
   float puddle=texture2D(road,pos.xz*.049).r;
   vec2 p=vec2(uv.x,1.-uv.y)+vec2(grain-.12,puddle+grain-.24)*vec2(.044,.16);
   vec3 col=texture2D(reflection,p).rgb;
   col+=texture2D(reflection,p+vec2(.003,.009)).rgb+texture2D(reflection,p-vec2(.003,.009)).rgb;
   float depth=length(cameraPosition-pos);
   float edge=(1.-smoothstep(.03,.06,abs(abs(pos.x)-4.82)))*smoothstep(.05,.16,grain);
   col+=edge*vec3(.62,.38,.12);
   gl_FragColor=vec4(mix(col*(.055+.12*smoothstep(.03,.22,puddle))+vec3(.12,.18,.28)*grain,vec3(.034,.064,.13),smoothstep(8.,42.,depth)),1.);
   #include <colorspace_fragment>
  }`
 })
 const ground=put(scene,plane,wet,0,0,-82,20,220);ground.rotation.x=-Math.PI/2
 const ray=new T.Raycaster()
 function hit(e){
  const rect=canvas.getBoundingClientRect()
  ray.setFromCamera({x:e.clientX/rect.width*2-1,y:1-(e.clientY-rect.top)/rect.height*2},cam)
  return ray.intersectObjects(panels,false)[0]?.object
 }
 canvas.onclick=e=>{const id=hit(e)?.userData.id;if(id!=null)openProject(id,covers[id])}
 canvas.onpointermove=e=>canvas.style.cursor=hit(e)?'pointer':''
 let quality=1,slow=0,fast=0
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  r.setPixelRatio(Math.min(devicePixelRatio,compact?1.35:1.5,Math.sqrt((compact?780000:1650000)/(w*h)))*quality);r.setSize(w,h,false);r.getDrawingBufferSize(size)
  const ratio=Math.min(compact?.28:.38,512/w,360/h)*quality
  mirror.setSize(Math.ceil(w*ratio),Math.ceil(h*ratio))
  cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true
 }
 resize();addEventListener('resize',resize)
 let last=-100,travel=progress,active=false,previousMoving=false
 function render(time){
  if(scrollY>=tour.offsetHeight||modal.open||document.hidden){
   active=false
   previousMoving=false
   return
  }
  if(!dirty && (calm||compact||quality<.8||time-last<115)){
   previousMoving=false
   if(calm||compact||quality<.8){active=false;return}
   // Only animate distant fire at low frequency while the camera rests.
   active=false
   clearTimeout(idle)
   idle=setTimeout(wake,120)
   return
  }
  const moving=dirty,elapsed=time-last
  if(previousMoving&&moving&&elapsed>0&&elapsed<500){
   slow=elapsed>28?slow+1:0;fast=elapsed<21?fast+1:0
   if(slow>=8&&quality>.7){quality=Math.max(.7,quality-.15);slow=0;resize()}
   if(fast>=150&&quality<1){quality=Math.min(1,quality+.15);fast=0;resize()}
  }
  previousMoving=moving;last=time;dirty=false
  travel+=Math.abs(progress-travel)>1?progress-travel:.27*(progress-travel)
  if(Math.abs(progress-travel)>.003)dirty=true;else travel=progress
  const small=canvas.clientWidth<=900,far=small?Math.max(8,6.9/cam.aspect):Math.max(7.35,11.4/cam.aspect)
  const i=Math.min(7,Math.floor(travel)),u=travel-i,s=i%2?-1:1
  const heading=small?Math.atan2(4.65,far):.29
  const a=i?-s*heading:(small?Math.atan2(4.65,far+2):.06)
  const yaw=a+(s*heading-a)*u
  const z=far-22*(travel-1)-(i===0?(1-u)*(22-(small?2:4.6)):0)
  cam.position.set(-s*Math.sin(u*Math.PI)*1.17,1.68,z)
  const pitch=small?-.14:.088
  cam.rotation.set(pitch,-yaw,0,'YXZ')
  sky.position.set(0,23,z-51)
  for(let k=0;k<8;k++){
   const fire=fires[k],d=Math.abs(z-fire.position.z)
   fire.visible=d<32
   if(fire.visible)fire.userData.animate(time,-yaw)
   fire.scale.y=.93+.11*Math.sin(time*.012+k)+.08*Math.cos(time*.033)
   if(k>=Math.min(6,Math.max(1,current))-1&&k<=Math.min(6,Math.max(1,current))+1){
    const [flame,lamp,neon]=lamps[k-Math.min(6,Math.max(1,current))+1]
    flame.position.copy(fire.position);flame.intensity=32*fire.scale.y
    lamp.position.set(k%2?3.6:-3.6,5.9,6-22*k)
    neon.position.set(k%2?-4:4,1.55,1-22*k)
   }
  }
  if(moving){
  ground.visible=false;cam.position.y*=-1;cam.rotation.x=-pitch
  r.setRenderTarget(mirror);r.render(scene,cam)
  ground.visible=true;cam.position.y*=-1;cam.rotation.x=pitch
  r.setRenderTarget(null)
  }
  r.render(scene,cam)
  requestAnimationFrame(render)
 }
 let idle
 function wake(){
  clearTimeout(idle)
  if(!active){active=true;requestAnimationFrame(render)}
 }
 function invalidate(){dirty=true;wake()}
 for(const event of ['scroll','resize','pageshow'])addEventListener(event,wake,{passive:true})
 document.addEventListener('visibilitychange',invalidate)
 modal.addEventListener('close',invalidate)
 wake()
 return true
}
document.fonts.ready.then(()=>{
 try{draw=buildStreet(THREE)}catch(error){console.warn(error);$('world').hidden=true;sync()}
})





