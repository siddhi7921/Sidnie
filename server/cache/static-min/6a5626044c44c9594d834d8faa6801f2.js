



















(function(){
"use strict";

var POLL_MS=500;
var CAP_MS=10*60*1000;
var IOS_MS=4000;
var ASK_ABOVE_MB=200;
var measuring=false;
var watch=null;

function newToken(){return(Math.random().toString(36)+ "00000000").slice(2,10);}
function cookieName(token){return "jvdl_" + token;}
function hasCookie(all,token){return("; " + String(all||"")).indexOf("; " + cookieName(token)+ "=")>=0;}
function megabytes(bytes){var mb=(Number(bytes)||0) / 1048576;return mb < 10?mb.toFixed(1):mb.toFixed(0);}
function isIOS(nav){
nav=nav||{};
return /iP(hone|ad|od)/.test(nav.userAgent||"")||(nav.platform==="MacIntel"&&nav.maxTouchPoints > 1);
}

function note(doc,text){
var n=doc.getElementById("dlNote");
if(!n){
n=doc.createElement("div");
n.id="dlNote";
n.className="mp-toast dl-note";
n.setAttribute("role","status");
doc.body.appendChild(n);
}
n.textContent=text;
return n;
}



async function start(o){
var win=o.win||window,doc=o.doc||document,t=win.t;
if(measuring)return "busy";
if(watch)watch();
measuring=true;
var n=note(doc,t("cs.fm_zipping"));
var drop=function(){measuring=false;if(n.parentNode)n.parentNode.removeChild(n);};
var d={};
try{
var r=await win.fetch(o.url + "&probe=1");
d=await r.json().catch(function(){return{};});
}catch(e){drop();win.alert(t("cs.dl_read_err")+ e.message);return "error";}
if(d.error){drop();win.alert(d.error);return "error";}
if(!d.files){drop();win.alert(t("cs.dl_empty",{ten:o.name}));return "empty";}
var mb=megabytes(d.bytes);
if((d.bytes||0) / 1048576 > ASK_ABOVE_MB&&!win.confirm(t("cs.dl_confirm",{ten:o.name,so:d.files,mb:mb}))){
drop();return "declined";
}
measuring=false;
n.textContent=t("cs.dl_zipping",{ten:o.name,so:d.files,mb:mb});
var token=newToken(),since=Date.now(),cap=isIOS(win.navigator)?IOS_MS:CAP_MS,timer=0;
var total=Number(d.bytes)||0,shown=-1,asking=false,num=null,bar=null,fill=null;

var show=function(done){
var pct=Math.max(shown,Math.min(100,Math.floor(done*100 / total)));
if(pct===shown)return;
shown=pct;
if(!bar){
var line=doc.createElement("span");
line.className="dl-prog";
num=doc.createElement("b");
num.className="dl-pct";
num.setAttribute("aria-hidden","true");
bar=doc.createElement("span");
bar.className="dl-bar";
bar.setAttribute("role","progressbar");
bar.setAttribute("aria-valuemin","0");
bar.setAttribute("aria-valuemax","100");
fill=doc.createElement("i");
bar.appendChild(fill);
line.appendChild(bar);
line.appendChild(num);
n.appendChild(line);
}
num.textContent=pct + "%";
bar.setAttribute("aria-valuenow",String(pct));
fill.style.width=pct + "%";
};
var ask=function(){
if(asking||!total)return;
asking=true;

win.fetch(o.url + "&progress=1&t=" + token,{cache:"no-store"})
.then(function(r){return r.json();})
.then(function(p){if(watch===stop&&p&&typeof p.done==="number")show(p.done);})
.catch(function(){})
.then(function(){asking=false;});
};
var stop=function(){
if(watch !==stop)return;
watch=null;
win.clearInterval(timer);
if(n.parentNode)n.parentNode.removeChild(n);
doc.cookie=cookieName(token)+ "=; Max-Age=0; path=/";
};
watch=stop;
n.onclick=stop;
o.go(o.url + "&t=" + token);
timer=win.setInterval(function(){
if(hasCookie(doc.cookie,token)||Date.now()- since > cap)stop();
else ask();
},POLL_MS);
return "started";
}

var api={start:start,hasCookie:hasCookie,cookieName:cookieName,megabytes:megabytes,isIOS:isIOS,newToken:newToken};
if(typeof window !=="undefined")window.JavisFolderDownload=api;
if(typeof module !=="undefined"&&module.exports)module.exports=api;
})();
