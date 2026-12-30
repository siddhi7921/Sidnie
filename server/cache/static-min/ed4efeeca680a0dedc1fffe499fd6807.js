








(function(){
"use strict";

var NI=window.JavisNoteImages;
var storableExt=NI.storableExt,skipCompress=NI.skipCompress,isHeic=NI.isHeic,fitBox=NI.fitBox;
var extForType=NI.extForType,pickSmaller=NI.pickSmaller,MAX_EDGE=NI.MAX_EDGE;
var QUALITY=0.82;
var CLAUDE_IMAGES=3000000;
var EDGES=[1920,1440,1080,720];

function decodeImage(file){
if(window.createImageBitmap){




var open=function(options){
return window.createImageBitmap(file,options).then(function(bm){
return{source:bm,w:bm.width,h:bm.height,close:function(){try{bm.close();}catch(e){}}};
});
};
return open({imageOrientation:"from-image"}).catch(function(){return open();})
.catch(function(){return decodeWithTag(file);});
}
return decodeWithTag(file);
}

function decodeWithTag(file){
return new Promise(function(res,rej){
var url=URL.createObjectURL(file);
var im=new Image();
im.onload=function(){
res({source:im,w:im.naturalWidth,h:im.naturalHeight,
close:function(){URL.revokeObjectURL(url);}});
};
im.onerror=function(){URL.revokeObjectURL(url);rej(new Error("decode"));};
im.src=url;
});
}
function canvasToBlob(canvas,type,quality){
return new Promise(function(res){
if(canvas.toBlob)canvas.toBlob(function(b){res(b);},type,quality);
else res(null);
});
}


function encode(canvas,opaque){
return canvasToBlob(canvas,"image/webp",QUALITY).then(function(b){
if(!opaque||(b&&b.type==="image/webp"))return b;
return canvasToBlob(canvas,"image/jpeg",QUALITY).then(function(j){return j&&j.type==="image/jpeg"?j:b;});
});
}


function compress(file,opt){
opt=opt||{};

var origExt=storableExt(file.type,file.name);
if(skipCompress(file.type,file.name)){
return Promise.resolve({blob:file,ext:".gif",original:true});
}
return decodeImage(file).then(function(a){
var k=fitBox(a.w,a.h,opt.max||MAX_EDGE);
var cv=document.createElement("canvas");
cv.width=k.w;cv.height=k.h;
var ct=cv.getContext("2d");
if(opt.flat){ct.fillStyle="#fff";ct.fillRect(0,0,k.w,k.h);}
ct.drawImage(a.source,0,0,k.w,k.h);
a.close();
var opaque=opt.flat||isHeic(file.type,file.name)||origExt===".jpg";
return encode(cv,opaque).then(function(b){
if(!b)return origExt?{blob:file,ext:origExt,original:true}:{unsupported:true};


var ext=extForType(b.type,"")||".webp";

if(origExt&&pickSmaller(file.size,b.size,k.resized)==="original"){
return{blob:file,ext:origExt,original:true};
}
return{blob:b,ext:ext,original:false};
});
}).catch(function(){


if(isHeic(file.type,file.name))return{heic:true};
if(!origExt)return{unsupported:true};
return{blob:file,ext:origExt,original:true};
});
}


async function shrink(file,name){
var r=await compress(file);

if(!r.blob||r.original||(!isHeic(file.type,name)&&r.blob.size >=file.size))return null;
return{file:r.blob,name:name.replace(/\.[^.]*$/,"")+ r.ext};
}



async function fit(atts,brain){
var names=atts.map(function(a){return a.name;});
var left=CLAUDE_IMAGES;
var pics=atts.map(function(a,i){return{a:a,i:i,size:a.size||0};})
.filter(function(p){return p.a.kind==="image";})
.sort(function(x,y){return x.size - y.size;});
if(pics.reduce(function(n,p){return n + p.size;},0)<=left)return names;
for(var n=0;n < pics.length;n++){
var p=pics[n],room=Math.floor(left / (pics.length - n));
if(p.size > room){
try{
var file=p.a.file||await(await fetch(p.a.url)).blob(),best=null;
for(var e=0;e < EDGES.length&&!(best&&best.blob.size <=room);e++){
var r=await compress(file,{max:EDGES[e],flat:true});
if(r.blob&&(!best||r.blob.size < best.blob.size))best=r;
}
if(best){
var fd=new FormData();
fd.append("file",best.blob,p.a.name.replace(/\.[^.]*$/,"")+ best.ext);
fd.append("brain",brain);
var up=JSON.parse((await window.JavisUpload.send(fd)).text);
if(up.ok){names[p.i]=up.name;p.size=best.blob.size;}
}
}catch(err){}
}
left -=p.size;
}
return names;
}

window.JavisPicture={compress:compress,shrink:shrink,fit:fit,CLAUDE_IMAGES:CLAUDE_IMAGES};
})();
