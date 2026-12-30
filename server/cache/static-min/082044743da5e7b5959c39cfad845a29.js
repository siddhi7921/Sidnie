














(function(){
"use strict";

var api=null;
var S={sid:null,pins:[],open:false,menu:"",seq:0,sig:null};

function tw(k,v){return window.t?window.t(k,v):k;}
function ic(n){return window.ic?window.ic(n):"";}
function host(){return window.JavisChatPinHost||null;}
function area(){return document.getElementById("chatArea");}
function bar(){var a=area();return a?a.querySelector(":scope > .chat-pinbar"):null;}


function who(p){
if(p.role==="user")return tw("ht.ban");
var W=window.JavisWorkspace;
var n=W&&W.currentName?W.currentName():"";
return n||"Javis";
}
function preview(p){return{icon:"",text:window.JavisPinBar?window.JavisPinBar.plain(p.text):String(p.text||"")};}

function sigNow(){
var P=window.JavisPinBar;
return(P?P.sig(S.pins):"")+ "|" +(S.open?1:0)+ "|" + S.menu + "|" + who({});
}


function draw(force){
var a=area(),P=window.JavisPinBar;
if(!a||!P)return;
var b=bar();
if(!S.pins.length){if(b)b.remove();S.sig=null;return;}
if(b&&!force&&S.sig===sigNow())return;
var atBottom=a.scrollHeight - a.scrollTop - a.clientHeight < 80;
if(!b){
b=document.createElement("div");
b.className="chat-pinbar";
b.addEventListener("click",onClick);
b.addEventListener("keydown",onKey);
a.insertBefore(b,a.firstChild);
}
S.sig=sigNow();
b.innerHTML=P.barHtml(S.pins,{open:S.open,menu:S.menu,ic:ic,who:who,preview:preview});
b.classList.toggle("open",S.open&&S.pins.length > 1);
if(atBottom)a.scrollTop=a.scrollHeight;
}


function load(){
var H=host();
var sid=H?H.sid():null;
var seq=++S.seq;
if(sid !==S.sid){S.open=false;S.menu="";}
S.sid=sid;
if(!sid){S.pins=[];draw();return Promise.resolve();}
return fetch("/sessions/" + encodeURIComponent(sid)+ "/pins").then(function(r){return r.ok?r.json():{pins:[]};})
.then(function(d){
if(seq !==S.seq)return;
S.pins=(d&&d.pins)||[];
if(S.pins.length < 2)S.open=false;
draw();
}).catch(function(){});
}

function post(mid,body){
return fetch("/sessions/" + encodeURIComponent(S.sid)+ "/messages/" + encodeURIComponent(mid)+ "/pin",{
method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})
.then(function(r){return r.json().catch(function(){return{};}).then(function(d){return r.ok&&d.ok?d:Promise.reject(d.error||r.status);});});
}

function act(mid,what){
var H=host();
S.menu="";
var body=what==="unpin"?{pinned:false}:{pinned:true,top:true};
post(mid,body).then(function(){
if(H&&what==="unpin")H.mark(mid,false);
return load();
},function(err){
draw(true);
try{alert(tw("pin.err",{err:String(err)}));}catch(e){}
});
}

function findMsg(mid){
var a=area();
if(!a)return null;
var ds=a.querySelectorAll(".msg[data-mid]");
for(var i=0;i < ds.length;i++)if(String(ds[i].dataset.mid)===String(mid))return ds[i];
return null;
}


function goTo(mid){
var H=host(),sid=S.sid,tries=0;
function step(){
if(S.sid !==sid)return;
var el=findMsg(mid);
if(el){
el.scrollIntoView({block:"center",behavior:"smooth"});
el.classList.remove("pin-flash");
void el.offsetWidth;
el.classList.add("pin-flash");
setTimeout(function(){el.classList.remove("pin-flash");},2000);
return;
}
if(!H||!H.hasOlder()||tries++ > 60)return;
var wait=H.busy()?new Promise(function(ok){setTimeout(ok,150);}):Promise.resolve(H.loadOlder());
wait.then(step,step);
}
step();
}

function onClick(e){
var t=e.target.closest&&e.target.closest("[data-pin-go],.pb-more,.pb-less,[data-pin-menu],[data-pin-act]");
if(!t)return;
e.preventDefault();
if(t.hasAttribute("data-pin-act"))return act(t.dataset.mid,t.dataset.pinAct);
if(t.hasAttribute("data-pin-menu")){
S.menu=S.menu===t.dataset.pinMenu?"":t.dataset.pinMenu;
draw(true);
var first=S.menu&&bar()&&bar().querySelector(".pb-menu .pb-mi");
if(first&&e.detail===0)first.focus();
return;
}
if(t.classList.contains("pb-more")){S.open=!S.open;S.menu="";draw(true);return;}
if(t.classList.contains("pb-less")){
S.open=false;S.menu="";draw(true);
var more=bar()&&bar().querySelector(".pb-more");
if(more)more.focus();
return;
}
var go=t.dataset.pinGo;
if(S.open||S.menu){S.open=false;S.menu="";draw(true);}
goTo(go);
}

function onKey(e){
if(e.key !=="Escape"||!(S.menu||S.open))return;
e.preventDefault();e.stopPropagation();
var back=S.menu;
S.menu="";
if(!back)S.open=false;
draw(true);
var f=back&&bar()&&bar().querySelector('[data-pin-menu="' + back + '"]');
if(f)f.focus();
}


function onOutside(ev){
if(!(S.menu||S.open))return;
var b=bar();
if(b&&b.contains(ev.target)){
if(S.menu&&!(ev.target.closest&&ev.target.closest(".pb-menu, [data-pin-menu]"))){S.menu="";draw(true);}
return;
}
S.menu="";S.open=false;draw(true);
}



var _t=null;
function onMutate(){
clearTimeout(_t);
_t=setTimeout(function(){
var H=host();
if((H?H.sid():null)!==S.sid)load();
else if(S.pins.length&&!bar())draw(true);
},120);
}

function start(){
var a=area();
if(!a||api)return;
api={load:load};
try{new MutationObserver(onMutate).observe(a,{childList:true});}catch(e){}
a.addEventListener("jv-pins-saved",function(){load();});
document.addEventListener("mousedown",onOutside,true);
load();
}

if(typeof document !=="undefined"){
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);
else start();
}
if(typeof window !=="undefined")window.JavisChatPins={reload:function(){return load();}};
})();
