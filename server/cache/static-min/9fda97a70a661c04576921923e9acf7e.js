














(function(){
"use strict";

var STALL_MS=30000;
var SERVER_WAIT_MS=90000;
var RETRIES=2;

function send(fd,onProgress,opt){
opt=opt||{};
var XHR=opt.XHR||XMLHttpRequest;


var clock=opt.clock||{
now:function(){return Date.now();},
setInterval:function(fn,ms){return setInterval(fn,ms);},
clearInterval:function(id){clearInterval(id);}
};
var stallMs=opt.stallMs||STALL_MS,waitMs=opt.waitMs||SERVER_WAIT_MS;
return new Promise(function(resolve,reject){
var xhr=new XHR();
var mark=clock.now(),sent=false,done=false,why=null;
var cut=function(kind){if(done)return;why=kind;try{xhr.abort();}catch(e){}};
var watch=clock.setInterval(function(){
var idle=clock.now()- mark;
if(!sent&&idle > stallMs)cut("stall");
else if(sent&&idle > waitMs)cut("server");
},2000);
var finish=function(fn,v){if(done)return;done=true;clock.clearInterval(watch);fn(v);};
var fail=function(kind){var e=new Error(kind);e.kind=kind;return e;};
xhr.upload.onprogress=function(e){
mark=clock.now();
if(onProgress&&e.lengthComputable)onProgress(e.loaded,e.total);
};
xhr.upload.onload=function(){sent=true;mark=clock.now();if(onProgress)onProgress(-1,-1);};
xhr.onload=function(){finish(resolve,{status:xhr.status,text:xhr.responseText});};
xhr.onerror=function(){finish(reject,fail("net"));};
xhr.onabort=function(){finish(reject,fail(why||"net"));};
try{
xhr.open("POST",opt.url||"/upload");
xhr.send(fd);
}catch(e){
var err=fail("client");
err.detail=(e&&e.message)||String(e);
finish(reject,err);
}
});
}



var PICTURE= /^image\/(jpe?g|pjpeg|png|bmp|avif|hei[cf])$/i,NAME= /\.(jpe?g|png|bmp|avif|hei[cf])$/i;
var SHRINK_WAIT_MS=20000;

function picture(fn,a,b){
return window.JavisNapCham.goi("picture",function(){return window.JavisPicture[fn](a,b);});
}

async function shrink(file,name,waitMs){
var same={file:file,name:name},timer;
if(!(file.type?PICTURE.test(file.type):NAME.test(name)))return same;
try{
return await Promise.race([picture("shrink",file,name),
new Promise(function(done){timer=setTimeout(done,waitMs||SHRINK_WAIT_MS);})])||same;
}catch(e){
return same;
}finally{
clearTimeout(timer);
}
}

function fit(atts,brain){
return picture("fit",atts,brain).catch(function(){return atts.map(function(a){return a.name;});});
}

var API={send:send,shrink:shrink,fit:fit,STALL_MS:STALL_MS,SERVER_WAIT_MS:SERVER_WAIT_MS,RETRIES:RETRIES};
if(typeof window !=="undefined")window.JavisUpload=API;
if(typeof module !=="undefined"&&module.exports)module.exports=API;
})();
