














(function(){
"use strict";

var NHOM=null;
var daNap={};
var dangNhom={};
var xongNhom={};

function bang(){
if(NHOM)return NHOM;
try{NHOM=JSON.parse(document.getElementById("javis-lazy").textContent||"{}");}catch(e){NHOM={};}
return NHOM;
}


function napFile(url){
if(daNap[url])return daNap[url];
daNap[url]=new Promise(function(xong){
var laCss= /\.css(\?|$)/.test(url);
var s=document.createElement(laCss?"link":"script");
if(laCss){s.rel="stylesheet";s.href=url;}else{s.src=url;s.async=false;}
s.onload=function(){
xong(true);
if(window.JavisCheckLazyAsset)window.JavisCheckLazyAsset(url);
};
s.onerror=function(){delete daNap[url];xong(false);};
(laCss?document.head:document.body).appendChild(s);
});
return daNap[url];
}






function cho(ten){
if(Array.isArray(ten))return Promise.all(ten.map(cho));
var ds=bang()[ten];
if(!ds)return Promise.resolve(false);
if(dangNhom[ten])return dangNhom[ten];
var p=Promise.all(ds.map(napFile));
dangNhom[ten]=p.then(function(results){
if(results.includes(false)){delete dangNhom[ten];return false;}
xongNhom[ten]=true;
return true;
});
return dangNhom[ten];
}

function daXong(ten){
return Array.isArray(ten)?ten.every(daXong):!!xongNhom[ten]||!bang()[ten];
}



function goi(ten,fn){
if(daXong(ten)){try{return Promise.resolve(fn());}catch(e){return Promise.reject(e);}}
return cho(ten).then(function(){return fn();});
}



var UU_TIEN=["congviec","teams","nhiemvu","editor","hoithoai"];
var historyKey="javis.recentModules";
function recent(){
try{
return JSON.parse(localStorage.getItem(historyKey)||"[]")
.filter(function(k){return typeof k==="string"&&Array.isArray(bang()[k]);}).slice(0,4);
}catch(e){return[];}
}
function remember(groups){

var list=Array.from(new Set(groups.concat(recent()))).slice(0,4);
try{localStorage.setItem(historyKey,JSON.stringify(list));}catch(e){}
}
function idle(fn){
if(window.requestIdleCallback)window.requestIdleCallback(fn,{timeout:4000});
else setTimeout(fn,50);
}
function napNen(){
var nav=window.navigator||{},link=nav.connection||{};
var small=nav.deviceMemory&&nav.deviceMemory <=2||link.effectiveType==="3g";
var member=window.JavisAccount&&window.JavisAccount.member();
var plan=member?["teams","editor"]:recent().concat(UU_TIEN,["packs","apps","settings"]);
var queue=Array.from(new Set(plan)).slice(0,small?2:8);
function next(){
if(document.hidden||link.saveData|| /2g$/.test(link.effectiveType))return;
while(queue.length&&daXong(queue[0]))queue.shift();
if(queue.length)cho(queue.shift()).then(function(){if(queue.length)idle(next);});
}
next();
}
function henNen(){
function start(){setTimeout(function(){idle(napNen);},600);}
if(document.readyState==="complete")start();else window.addEventListener("load",start);
}

window.JavisNapCham={cho:cho,goi:goi,daXong:daXong,remember:remember,nhom:function(){return bang();}};




if(typeof window.JavisEditFile !=="function"){
var editFile=function(rel){cho("editor").then(function(){if(window.JavisEditFile !==editFile)window.JavisEditFile(rel);});};
var fileEditor={
open:editFile,
openPdf:function(url,name){
cho("editor").then(function(){if(window.JavisFileEditor !==fileEditor)window.JavisFileEditor.openPdf(url,name);});
},
close:function(){},
};
window.JavisEditFile=editFile;
window.JavisFileEditor=fileEditor;
}
henNen();
})();
