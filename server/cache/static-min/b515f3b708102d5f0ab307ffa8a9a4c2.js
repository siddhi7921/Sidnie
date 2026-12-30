








(function(root){
"use strict";

var SRC= /^\/ext\/[A-Za-z0-9._-]{1,64}\/[A-Za-z0-9._\/-]{1,200}\.js$/;
function safeSrc(src){return typeof src==="string"&&SRC.test(src)&&src.indexOf("..")< 0&&src.indexOf("//")< 0;}

var api={safeSrc:safeSrc};
if(typeof module !=="undefined"&&module.exports)module.exports=api;
if(!root||typeof document==="undefined")return;

var fns={};
var loading=null;
var loaded={};

function member(){try{return !!(root.JavisAccount&&root.JavisAccount.member());}catch(e){return false;}}
function load(){
if(loading)return loading;
if(member()){loading=Promise.resolve([]);return loading;}
loading=fetch("/ui/page-slots",{credentials:"same-origin"})
.then(function(r){return r.ok?r.json():{};})
.then(function(d){
var list=(d&&d.slots)||[];
return Promise.all(list.filter(function(x){return x&&safeSrc(x.src)&&!loaded[x.src];}).map(function(x){
loaded[x.src]=true;
return new Promise(function(done){
var s=document.createElement("script");
s.src=x.src;
s.async=true;
s.onload=s.onerror=function(){done();};
document.head.appendChild(s);
});
})).then(function(){return list;});
})
.catch(function(){return[];});
return loading;
}
function draw(slot,el,data){
(fns[slot]||[]).forEach(function(fn){
var part=document.createElement("div");
part.className="page-slot-part";
el.appendChild(part);
try{fn(part,data);}catch(e){try{console.warn("[page slot " + slot + "]",e);}catch(e2){}}
});
}

root.JavisPageSlots={
register:function(slot,fn){
if(typeof fn !=="function")return;
(fns[slot]=fns[slot]||[]).push(fn);
},

fill:function(slot,el,data){
if(!el)return;
load().then(function(){
if(!el.isConnected)return;
el.innerHTML="";
draw(slot,el,data||{});
});
},
};
})(typeof window !=="undefined"?window:null);
