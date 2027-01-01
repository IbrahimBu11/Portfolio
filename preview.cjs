const fs=require('node:fs'),path=require('node:path')
const dir=path.resolve(process.argv[2]||'studio-preview')
const groove=process.argv[3]
if(dir===__dirname)throw Error('Choose a separate output folder')
fs.mkdirSync(dir,{recursive:true})
const assets={}
for(const f of fs.readdirSync(__dirname)){
 if(f!=='walnut.jpg'&&f!=='dusk.jpg'&&f!=='concrete_wall_004.jpg'&&!/\.(webp|woff2|css|pdf|js|html|txt)$/i.test(f)||f==='street.js'||f==='offline.js')continue
 const src=path.join(__dirname,f)
 fs.copyFileSync(src,path.join(dir,f))
 if(/\.(webp|jpg)$/.test(f))assets[f]='data:image/'+(f.endsWith('jpg')?'jpeg':'webp')+';base64,'+fs.readFileSync(src).toString('base64')
}
if(groove){
 if(!fs.existsSync(path.join(groove,'index.html')))throw Error('Pass the folder containing Groovebot index.html')
 fs.cpSync(groove,path.join(dir,'groove'),{recursive:true})
}
fs.writeFileSync(path.join(dir,'offline.js'),'window.offline='+JSON.stringify(assets)+';window.localGroove='+Boolean(groove))



