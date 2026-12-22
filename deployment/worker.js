// Cloudflare Worker: ibrahim-butt
// Public site: https://ibrahim-butt.ibrah-pulse-duel.workers.dev/
// Update root-level site files on the portfolio-3d branch to publish content changes.
// Keep this repo public. Allow time for GitHub, edge and browser caches to refresh.
// Changes to this deployment script require a separate Worker deployment.
const origin="https://raw.githubusercontent.com/IbrahimBu11/Portfolio/portfolio-3d/";
const types={html:"text/html; charset=utf-8",js:"text/javascript; charset=utf-8",css:"text/css; charset=utf-8",webp:"image/webp",jpg:"image/jpeg",png:"image/png",woff2:"font/woff2",pdf:"application/pdf",txt:"text/plain; charset=utf-8"};
export default {
 async fetch(request,env,ctx){
  if(!["GET","HEAD"].includes(request.method))return new Response(null,{status:405,headers:{Allow:"GET, HEAD"}});
  const url=new URL(request.url);
  const name=url.pathname.slice(1)||"index.html";
  const ext=name.split(".").pop();
  if(!/^[A-Za-z0-9_-]+\.[a-z0-9]+$/.test(name)||!Object.hasOwn(types,ext))return new Response("Not found",{status:404});
  const cache=caches.default,key=new Request(url.origin+"/"+name);
  let response=await cache.match(key);
  if(!response){
   let upstream;
   try{upstream=await fetch(origin+name,{cf:{cacheEverything:true,cacheTtlByStatus:{"200":300,"400-599":0}}});}
   catch{console.error({event:"fetch-error",name});return new Response("Temporarily unavailable",{status:503});}
   if(upstream.status!==200){
    console.warn({event:"asset-miss",name,status:upstream.status});
    return new Response(null,{status:upstream.status===404?404:502});
   }
   response=new Response(upstream.body,{headers:{
    "Content-Type":types[ext],"Cache-Control":"public, max-age=300, stale-while-revalidate=60",
    "X-Content-Type-Options":"nosniff","Referrer-Policy":"strict-origin-when-cross-origin",
    "X-Frame-Options":"SAMEORIGIN"
   }});
   ctx.waitUntil(cache.put(key,response.clone()));
  }
  return request.method==="HEAD"?new Response(null,{headers:response.headers}):response;
 }
};