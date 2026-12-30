
















const KHO="javis-khung-v2";
const tam=(s)=> s===502||s===503||s===504||(s >=520&&s <=530);

function khoaKhung(req){
if(req.method !=="GET")return "";
const u=new URL(req.url);
if(u.origin !==self.location.origin)return "";
if(req.mode==="navigate"&&u.pathname==="/")return u.origin + "/";
if(/^\/static\/i18n\/[a-z]{2,3}\.json$/.test(u.pathname))return u.origin + u.pathname;
return "";
}





function keepable(key,r){
if(!r.ok||r.redirected)return false;
const member=key.slice(-1)==="/"&&!!(r.headers&&r.headers.get)&&r.headers.get("X-Javis-Member")==="1";
return !member;
}

self.addEventListener("install",(e)=> self.skipWaiting());
self.addEventListener("activate",(e)=> e.waitUntil((async()=>{

for(const k of await caches.keys())if(k.indexOf("javis-khung-")===0&&k !==KHO)await caches.delete(k);
await self.clients.claim();
})()));

self.addEventListener("fetch",(event)=>{
const khoa=khoaKhung(event.request);
if(!khoa)return;
event.respondWith((async()=>{
try{
const r=await fetch(event.request);
if(keepable(khoa,r)){
const kho=await caches.open(KHO);
await kho.put(khoa,r.clone()).catch(()=>{});
return r;
}
if(r.ok)return r;
if(tam(r.status)){const cu=await caches.match(khoa);if(cu)return cu;}
return r;
}catch(loi){
const cu=await caches.match(khoa);
if(cu)return cu;
throw loi;
}
})());
});


function askSession(client){
return new Promise((resolve)=>{
let done=false;
const ch=new MessageChannel();
const finish=(v)=>{if(!done){done=true;resolve(v);}};
ch.port1.onmessage=(ev)=> finish(String((ev.data&&ev.data.session_id)||""));
setTimeout(()=> finish(null),600);
try{client.postMessage({type:"javis-which-session"},[ch.port2]);}catch(e){finish(null);}
});
}

self.addEventListener("push",(event)=>{
let d={};
try{d=event.data?event.data.json():{};}catch(e){d={body:(event.data&&event.data.text())||""};}
const title=d.title||"Javis";
const opts={
body:d.body||"",
icon:"/static/icon-192.png",
badge:"/static/icon-192.png",


tag:d.tag||"javis",
data:{url:d.url||"/",nid:d.nid||""},
renotify:true,
};
event.waitUntil((async()=>{


if(d.quiet_if_visible){
const list=await self.clients.matchAll({type:"window",includeUncontrolled:true});
const front=list.filter((c)=> c.visibilityState==="visible"&&c.focused);
if(front.length){


if(!d.session_id)return;
const shown=await Promise.all(front.map(askSession));
if(shown.some((sid)=> sid===null||sid===d.session_id))return;
}
}
await self.registration.showNotification(title,opts);
})());
});



function engage(notification,ev){
const nid=notification&&notification.data&&notification.data.nid;
if(!nid)return Promise.resolve();
return fetch("/push/engage",{method:"POST",headers:{"Content-Type":"application/json"},
body:JSON.stringify({nid:nid,ev:ev})}).catch(()=>{});
}

self.addEventListener("notificationclose",(event)=>{
event.waitUntil(engage(event.notification,"close"));
});

self.addEventListener("notificationclick",(event)=>{
event.notification.close();
const url=(event.notification.data&&event.notification.data.url)||"/";
event.waitUntil((async()=>{
await engage(event.notification,"open");
const list=await self.clients.matchAll({type:"window",includeUncontrolled:true});



for(const c of list){
if(c.url&&new URL(c.url).origin===self.location.origin){
try{c.postMessage({type:"javis-open-inbox",url:url});}catch(e){}
return c.focus();
}
}
return self.clients.openWindow(url);
})());
});
