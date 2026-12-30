




(function(){
"use strict";
const t=(k)=> window.t?window.t(k):k;
const esc=(s)=> String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);

const isStoredImage=(v)=> typeof v==="string"&& /^[0-9a-f]{20}\.(png|jpg|webp|gif)$/.test(v);


function decodeImage(file){
return new Promise((ok,fail)=>{
const url=URL.createObjectURL(file),img=new Image();
img.onload=()=>{
URL.revokeObjectURL(url);
if(!img.naturalWidth||!img.naturalHeight){fail(new Error("decode"));return;}
ok(img);
};
img.onerror=()=>{URL.revokeObjectURL(url);fail(new Error("decode"));};
img.src=url;
});
}




function squareCanvas(img,frame){
const w=img.naturalWidth,h=img.naturalHeight;
const f=frame||{sx:(w - Math.min(w,h)) / 2,sy:(h - Math.min(w,h)) / 2,size:Math.min(w,h)};
const n=Math.max(1,Math.round(Math.min(256,f.size))),c=document.createElement("canvas");
c.width=c.height=n;
c.getContext("2d").drawImage(img,f.sx,f.sy,f.size,f.size,0,0,n,n);
return c;
}
function squareThumb(img,frame){
return new Promise((ok,fail)=>{
const c=squareCanvas(img,frame);

c.toBlob(b=> b?ok(b):fail(new Error("encode")),"image/webp",0.9);
});
}



const FULL_EDGE=2048;
function fullCopy(img){
return new Promise(ok=>{
try{
const w=img.naturalWidth,h=img.naturalHeight,k=Math.min(1,FULL_EDGE / Math.max(w,h));
const c=document.createElement("canvas");
c.width=Math.max(1,Math.round(w*k));
c.height=Math.max(1,Math.round(h*k));
const g=c.getContext("2d");
g.drawImage(img,0,0,c.width,c.height);
c.toBlob(b=>{
if(b&&b.type==="image/webp"){ok(b);return;}
g.globalCompositeOperation="destination-over";
g.fillStyle="#fff";
g.fillRect(0,0,c.width,c.height);
c.toBlob(j=> ok(j||null),"image/jpeg",0.9);
},"image/webp",0.9);
}catch(e){ok(null);}
});
}


async function uploadImage(file,onUploading){
const img=await decodeImage(file);
const frame=await chooseFrame(img);
if(typeof onUploading==="function")onUploading();
const blob=await squareThumb(img,frame);
const big=await fullCopy(img);
const fd=new FormData();
fd.append("file",blob,"avatar.webp");
if(big)fd.append("full",big,big.type==="image/webp"?"full.webp":"full.jpg");
const r=await fetch("/avatars/upload",{method:"POST",body:fd});
const j=await r.json().catch(()=>({}));
if(!r.ok||!j.ok||!isStoredImage(j.image))throw new Error(j.error||t("ws.avatar_upload_fail"));
return j.image;
}







const ZOOM_MAX=5;
const PREVIEW_EDGE=1600;
function frameMath(w,h,stage,st){
const short=Math.min(w,h),z=Math.min(ZOOM_MAX,Math.max(1,st.z));
const k=stage / short*z,v=short / z;
const cx=Math.min(w - v / 2,Math.max(v / 2,st.cx)),cy=Math.min(h - v / 2,Math.max(v / 2,st.cy));
return{z,k,v,cx,cy,x:stage / 2 - cx*k,y:stage / 2 - cy*k};
}
function chooseFrame(img){
return new Promise((ok,fail)=>{
const w=img.naturalWidth,h=img.naturalHeight;
const icon=(n)=> typeof window.ic==="function"?window.ic(n):(n==="plus"?"+":"-");
const box=document.createElement("div");
box.className="aa-crop";
box.setAttribute("role","dialog");
box.setAttribute("aria-modal","true");
box.setAttribute("aria-label",t("ws.crop_title"));
box.innerHTML=
'<div class="aa-crop-card" tabindex="-1">' +
'<div class="aa-crop-title">' + esc(t("ws.crop_title"))+ '</div>' +
'<div class="aa-crop-stage" tabindex="0" aria-label="' + esc(t("ws.crop_hint"))+ '"><span class="aa-crop-ring"></span></div>' +
'<p class="aa-crop-hint">' + esc(t("ws.crop_hint"))+ '</p>' +
'<div class="aa-crop-zoom">' +
'<button type="button" class="ws-btn" data-crop="out" title="' + esc(t("ws.crop_zoom_out"))+ '" aria-label="' +
esc(t("ws.crop_zoom_out"))+ '">' + icon("minus")+ '</button>' +
'<input type="range" min="1" max="' + ZOOM_MAX + '" step="0.01" value="1" aria-label="' + esc(t("ws.crop_zoom"))+ '">' +
'<button type="button" class="ws-btn" data-crop="in" title="' + esc(t("ws.crop_zoom_in"))+ '" aria-label="' +
esc(t("ws.crop_zoom_in"))+ '">' + icon("plus")+ '</button>' +
'</div>' +
'<div class="aa-crop-acts">' +
'<button type="button" class="ws-btn" data-crop="cancel">' + esc(t("common.cancel"))+ '</button>' +
'<button type="button" class="ws-btn primary" data-crop="ok">' + esc(t("ws.crop_ok"))+ '</button>' +
'</div>' +
'</div>';
const stageEl=box.querySelector(".aa-crop-stage"),range=box.querySelector('input[type="range"]');


const pk=Math.min(1,PREVIEW_EDGE / Math.max(w,h)),pv=document.createElement("canvas");
pv.width=Math.max(1,Math.round(w*pk));
pv.height=Math.max(1,Math.round(h*pk));
pv.getContext("2d").drawImage(img,0,0,pv.width,pv.height);
stageEl.insertBefore(pv,stageEl.firstChild);
let st={z:1,cx:w / 2,cy:h / 2};
const size=()=> stageEl.clientWidth||300;
function draw(){
const m=frameMath(w,h,size(),st);
st={z:m.z,cx:m.cx,cy:m.cy};
pv.style.width=(w*m.k)+ "px";
pv.style.height=(h*m.k)+ "px";
pv.style.transform="translate(" + m.x + "px," + m.y + "px)";
range.value=String(m.z);
}
function moveBy(dx,dy){
const m=frameMath(w,h,size(),st);
st={z:m.z,cx:m.cx - dx / m.k,cy:m.cy - dy / m.k};
draw();
}

function zoomTo(z,px,py){
const S=size(),m=frameMath(w,h,S,st);
const ox=(px===undefined?S / 2:px)- S / 2,oy=(py===undefined?S / 2:py)- S / 2;
const ax=m.cx + ox / m.k,ay=m.cy + oy / m.k;
const n=frameMath(w,h,S,{z,cx:m.cx,cy:m.cy});
st={z:n.z,cx:ax - ox / n.k,cy:ay - oy / n.k};
draw();
}
const local=(e)=>{const r=stageEl.getBoundingClientRect();return{x:e.clientX - r.left,y:e.clientY - r.top};};
const pts=new Map();
let prev=null;
const pair=()=>{
const[a,b]=Array.from(pts.values());
return{d:Math.hypot(a.x - b.x,a.y - b.y),x:(a.x + b.x) / 2,y:(a.y + b.y) / 2};
};
stageEl.addEventListener("pointerdown",(e)=>{
pts.set(e.pointerId,local(e));
try{stageEl.setPointerCapture(e.pointerId);}catch(x){}
prev=pts.size===2?pair():null;
e.preventDefault();
});
stageEl.addEventListener("pointermove",(e)=>{
if(!pts.has(e.pointerId))return;
const was=pts.get(e.pointerId),now=local(e);
pts.set(e.pointerId,now);
if(pts.size===1){moveBy(now.x - was.x,now.y - was.y);return;}
if(pts.size===2){
const p=pair();
if(prev&&prev.d > 0){zoomTo(st.z*p.d / prev.d,p.x,p.y);moveBy(p.x - prev.x,p.y - prev.y);}
prev=p;
}
});
const lift=(e)=>{pts.delete(e.pointerId);prev=pts.size===2?pair():null;};
stageEl.addEventListener("pointerup",lift);
stageEl.addEventListener("pointercancel",lift);
stageEl.addEventListener("wheel",(e)=>{
e.preventDefault();
const p=local(e);
zoomTo(st.z*Math.exp(-e.deltaY*0.002),p.x,p.y);
},{passive:false});
range.addEventListener("input",()=> zoomTo(Number(range.value)));
const back=document.activeElement;
const onResize=()=> draw();

let stepped=false;
const onBack=()=>{stepped=false;close(null);};
function close(result){
window.removeEventListener("resize",onResize);
window.removeEventListener("popstate",onBack);
document.removeEventListener("keydown",onKey,true);
if(stepped){stepped=false;try{history.back();}catch(x){}}
box.remove();
document.body.classList.remove("aa-crop-open");
try{if(back&&back.focus)back.focus();}catch(x){}
if(result)ok(result);else fail(new Error("cancel"));
}
const keep=()=>{
const m=frameMath(w,h,size(),st);
close({sx:m.cx - m.v / 2,sy:m.cy - m.v / 2,size:m.v});
};
box.addEventListener("click",(e)=>{
const b=e.target.closest&&e.target.closest("[data-crop]");

if(!b)return;
const a=b.getAttribute("data-crop");
if(a==="in")zoomTo(st.z*1.25);
else if(a==="out")zoomTo(st.z / 1.25);
else if(a==="ok")keep();
else close(null);
});


function onKey(e){

if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close(null);return;}
if(e.key==="Tab"){
e.stopPropagation();
const all=[stageEl].concat(Array.from(box.querySelectorAll("button, input")));
const i=all.indexOf(document.activeElement);
const next=e.shiftKey?(i <=0?all.length - 1:i - 1):(i < 0||i===all.length - 1?0:i + 1);
e.preventDefault();
all[next].focus();
return;
}
if(e.target===range)return;
const step=e.shiftKey?40:10;
const moves={ArrowLeft:[step,0],ArrowRight:[-step,0],ArrowUp:[0,step],ArrowDown:[0,-step]};
if(e.target===stageEl&&moves[e.key]){e.preventDefault();moveBy(moves[e.key][0],moves[e.key][1]);}
else if(e.target===stageEl&&(e.key==="+"||e.key==="=")){e.preventDefault();zoomTo(st.z*1.25);}
else if(e.target===stageEl&&e.key==="-"){e.preventDefault();zoomTo(st.z / 1.25);}
else if(e.target===stageEl&&e.key==="Enter"){e.preventDefault();keep();}
}
document.addEventListener("keydown",onKey,true);
window.addEventListener("resize",onResize);
try{history.pushState({aacrop:1},"");stepped=true;}catch(x){}
window.addEventListener("popstate",onBack);
document.body.appendChild(box);
document.body.classList.add("aa-crop-open");
draw();
stageEl.focus();
});
}




function zoom(image,title){
if(!isStoredImage(image)||!window.JavisLightbox)return;
const big="/avatars/full/" + image,probe=new Image();
probe.onload=()=> window.JavisLightbox.open(big,title||"",null,0);
probe.onerror=()=> window.JavisLightbox.open("/avatars/" + image,title||"",null,0,{note:t("ws.avatar_zoom_small")});
probe.src=big;
}
window.JavisAvatarUpload={upload:uploadImage,chooseFrame,frameMath,zoom,decode:decodeImage,squareCanvas};
})();
