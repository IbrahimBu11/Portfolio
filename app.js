const $=id=>document.getElementById(id)
const modal=document.querySelector('dialog')
const covers=[1,6,10,13,14,18,20,23]
const categories=[1,1,1,2,3,2,2,2]
const video=p=>p.galleryVideoUrl||p.videoUrl
function showGrid(filter=0){
 $('grid').replaceChildren()
 projects.forEach((p,i)=>{
  if(filter && categories[i]!==filter)return
  const card=document.createElement('button')
  card.className='card'
  card.innerHTML='<div class="cover"><img loading="lazy" alt="" src="'+covers[i]+'.webp"><small>'+(video(p)?'▶ Gameplay &nbsp; / &nbsp; ':'')+p.images.length+' images</small></div><h3><span>↗</span>'+p.title+'</h3><p>'+p.shortDesc+'</p>'
  card.onclick=()=>openProject(i,covers[i])
  const tile=document.createElement('article')
  tile.append(card)
  const main=card.querySelector('img')
  const strip=document.createElement('div')
  strip.className='strip'
  for(const item of [video(p)?'video':'slides',...p.images]){
   const btn=document.createElement('button')
   btn.innerHTML=item==='video'?'<em></em> Gameplay':item==='slides'?'<em></em> Slideshow':'<img loading="lazy" alt="" src="'+item+'.webp">'
   btn.ariaLabel=p.title+(item==='video'?' gameplay':item==='slides'?' slideshow':' image '+(1+p.images.indexOf(item)))
   if(typeof item==='number'){
    btn.onpointerenter=()=>main.src=item+'.webp'
    btn.onfocus=()=>main.src=item+'.webp'
   }
   btn.onclick=()=>openProject(i,item)
   strip.append(btn)
  }
  tile.append(strip)
  $('grid').append(tile)
 })
}
const filters=document.querySelectorAll('.filters button')
filters.forEach((btn,i)=>btn.onclick=()=>{
 filters.forEach(x=>x.classList.toggle('active',x===btn))
 showGrid(i)
})
showGrid()
let timer
function openProject(index,selected){
 const p=projects[index],url=video(p)
 $('title').textContent=p.title
 $('summary').textContent=p.summary
 $('links').replaceChildren()
 function link(href,label){
  if(!href)return
  let a=document.createElement('a')
  a.href=href;a.textContent=label+' ↗';a.target='_blank';a.rel='noopener'
  $('links').append(a)
 }
 if(url)link(url.replace('/embed/','/watch?v='),'Watch on YouTube')
 link(p.websiteUrl,'Project site')
 if(p.mediaLabel!=="YouTube")link(p.mediaUrl,p.mediaLabel==='Play'?'Play game':index===2?'App Store':'Google Play')
 const items=[url?'video':'slides',...p.images]
 const thumbs=$('thumbs')
 thumbs.replaceChildren()
 function show(item){
  clearInterval(timer)
  if(!url)thumbs.firstChild.innerHTML='<em></em>'
  if(item==='slides'){
   let i=0
   const advance=()=>{
    const shot=p.images[i++%p.images.length]
    $('media').innerHTML='<img src="'+shot+'.webp" alt="'+p.title+' screenshot '+(1+p.images.indexOf(shot))+'">'
    Array.from(thumbs.children).forEach((b,j)=>b.classList.toggle('active',items[j]===shot))
    selected=shot
   }
   thumbs.firstChild.textContent='Ⅱ'
   thumbs.firstChild.ariaLabel='Pause slideshow'
   advance()
   timer=setInterval(advance,2200)
   return
  }
  if(!url)thumbs.firstChild.ariaLabel='Start slideshow'
  selected=item
  $('media').innerHTML=item==='video'?'<iframe title="'+p.title+' gameplay" allow="autoplay; fullscreen" referrerpolicy="strict-origin-when-cross-origin" src="'+url+'?autoplay=1" allowfullscreen></iframe>':'<img src="'+item+'.webp" alt="'+p.title+' screenshot '+(p.images.indexOf(item)+1)+'">'
  Array.from(thumbs.children).forEach((button,i)=>button.classList.toggle('active',items[i]===item))
 }
 items.forEach(item=>{
  let btn=document.createElement('button')
  if(typeof item==='string')btn.innerHTML='<em></em>'
  else btn.style.backgroundImage='url('+item+'.webp)'
  btn.ariaLabel=item==='video'?'Play gameplay':item==='slides'?'Start slideshow':'Screenshot '+(p.images.indexOf(item)+1)
  btn.onclick=()=>show(item==='slides'&&btn.textContent==='Ⅱ'?selected:item)
  thumbs.append(btn)
 })
 modal.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key))show(items[(items.indexOf(selected)+(e.key==='ArrowLeft'?-1:1)+items.length)%items.length])
 }
 modal.showModal()
 modal.scrollTop=0
 show(selected)
}
$('exit').onclick=()=>modal.close()
modal.onclose=()=>{if(!modal.open)clearInterval(timer);if(!modal.open)$('media').replaceChildren()}
modal.onclick=e=>{
 const rect=modal.getBoundingClientRect()
 if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)modal.close()
}
