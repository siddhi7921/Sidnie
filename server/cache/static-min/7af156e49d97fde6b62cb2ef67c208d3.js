


(function(){
"use strict";

var THU_KEY=["cact.thu_cn","cact.thu_2","cact.thu_3","cact.thu_4","cact.thu_5",
"cact.thu_6","cact.thu_7"];


var ic=(typeof window !=="undefined"&&window.ic)?window.ic:function(){return "";};


function tw(khoa){
if(typeof window !=="undefined"&&window.t)return window.t(khoa);
try{return require("./i18n/vi.json")[khoa]||khoa;}catch(e){return khoa;}
}

function esc(s){
return String(s==null?"":s)
.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
.replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}

function pad2(n){return(n < 10?"0":"")+ n;}


function toDate(ts){
if(!ts)return null;
var d=new Date(ts);
return isNaN(d.getTime())?null:d;
}

function fmtTime(ts){
var d=toDate(ts);
return d?pad2(d.getHours())+ ":" + pad2(d.getMinutes()):"";
}

function fmtDay(d){return pad2(d.getDate())+ "/" + pad2(d.getMonth()+ 1)+ "/" + d.getFullYear();}



function fmtWhen(ts,now){
var d=toDate(ts);
if(!d)return "";
var today=fmtDay(now===undefined?new Date():new Date(now))===fmtDay(d);
return fmtTime(ts)+(today?"":" · " + fmtDay(d));
}



function timeHtml(ts,cls,now){
var d=toDate(ts);
return d?'<span class="' + cls + '" data-when="' + d.getTime()+ '" title="' + esc(fmtTimeFull(ts))+ '">' +
esc(fmtWhen(ts,now))+ "</span>":"";
}


function refreshTimes(root,now){
var els=root&&root.querySelectorAll?root.querySelectorAll("[data-when]"):[];
for(var i=0;i < els.length;i++){
var label=fmtWhen(Number(els[i].getAttribute("data-when")),now);
if(label&&els[i].textContent !==label)els[i].textContent=label;
}
}

function fmtTimeFull(ts){
var d=toDate(ts);
return d?tw(THU_KEY[d.getDay()])+ ", " + fmtDay(d)+ " " + fmtTime(ts):"";
}




function actsHtml(role,ts,canResend){
var time=timeHtml(ts,"msg-time");

var send="";
if(canResend !==false&&role==="user"){
send='<button class="msg-act" type="button" data-act="rewind" title="' + esc(tw("cact.rewind"))+ '">↺</button>';
}

var quote=(role==="user"&&canResend===false)?"":
'<button class="msg-act" type="button" data-act="quote" title="' + esc(tw("cact.quote"))+ '">' + ic("quote")+ '</button>';

var them=role==="javis"
?'<button class="msg-act" type="button" data-act="pin" title="' + esc(tw("cact.pin"))+ '">' + ic("pin")+ '</button>' +
'<button class="msg-act" type="button" data-act="speak" title="' + esc(tw("cact.speak"))+ '">' + ic("volume-2")+ '</button>'
:"";
return '<div class="msg-acts">' + time + send + quote +
'<button class="msg-act" type="button" data-act="copy" title="' + esc(tw("cact.copy"))+ '">⧉</button>' +
them + "</div>";
}

function isUserMsg(el){
return !!(el&&el.classList&&el.classList.contains("msg-user"));
}





function copy(text,env){
env=env||{};
var doc=env.doc||(typeof document !=="undefined"?document:null);
var nav=env.nav||(typeof navigator !=="undefined"?navigator:null);
var win=env.win||(typeof window !=="undefined"?window:{});
var s=String(text==null?"":text);
function fallback(){
if(!doc||!doc.body)return false;
var ok=false;
var ta=doc.createElement("textarea");
ta.value=s;ta.style.cssText="position:fixed;opacity:0";
doc.body.appendChild(ta);ta.select();
try{ok=doc.execCommand("copy")!==false;}catch(e){ok=false;}
ta.remove();
return ok;
}
try{
if(nav&&nav.clipboard&&nav.clipboard.writeText&&win.isSecureContext){
return Promise.resolve(nav.clipboard.writeText(s)).then(function(){return true;},fallback);
}
}catch(e){}
return Promise.resolve().then(fallback);
}











function touchMain(win){
win=win||(typeof window !=="undefined"?window:null);
try{return !!(win&&win.matchMedia&&win.matchMedia("(pointer: coarse)").matches);}catch(e){return false;}
}
function enterSends(e,composing,win){
if(!e||composing||e.isComposing||e.keyCode===229)return false;
if(e.key !=="Enter"||e.shiftKey)return false;
if(e.metaKey||e.ctrlKey)return true;
return !touchMain(win)||hardwareKeyboard(win);
}




var HW_ONLY_KEYS={Shift:1,Control:1,Alt:1,Meta:1,Tab:1,Escape:1,CapsLock:1};
var SOFT_KB_MIN_PX=150;
var kb={hwKey:false,tallest:{}};
function noteKey(e){
if(e&&(HW_ONLY_KEYS[e.key]||e.metaKey||e.ctrlKey||e.altKey))kb.hwKey=true;
}
function viewportHeight(win){
var vv=win&&win.visualViewport;
return vv&&vv.height?vv.height*(vv.scale||1):0;
}
function noteViewport(win){
win=win||(typeof window !=="undefined"?window:null);
var h=viewportHeight(win),w=String(Math.round((win&&win.innerWidth)||0));
if(h&&!(kb.tallest[w]>=h))kb.tallest[w]=h;
return{h:h,tallest:kb.tallest[w]||0};
}
function softKeyboardUp(win){
var m=noteViewport(win);
return !!m.h&&m.tallest - m.h > SOFT_KB_MIN_PX;
}
function anyFinePointer(win){
try{return !!(win&&win.matchMedia&&win.matchMedia("(any-pointer: fine)").matches);}catch(e){return false;}
}
function hardwareKeyboard(win){
win=win||(typeof window !=="undefined"?window:null);
return(kb.hwKey||anyFinePointer(win))&&!softKeyboardUp(win);
}
if(typeof document !=="undefined"&&document.addEventListener){
document.addEventListener("keydown",noteKey,true);
var vvNow=typeof window !=="undefined"&&window.visualViewport;
noteViewport();
if(vvNow&&vvNow.addEventListener)vvNow.addEventListener("resize",function(){noteViewport();});
}



function trackComposition(root){
var on=false;
if(root&&root.addEventListener){
root.addEventListener("compositionstart",function(){on=true;});
root.addEventListener("compositionend",function(){on=false;});
}
return function(){return on;};
}



function selectedIn(el,win){
win=win||(typeof window !=="undefined"?window:null);
try{
var sel=win&&win.getSelection&&win.getSelection();
if(el&&sel&&!sel.isCollapsed&&sel.rangeCount&&el.contains(sel.getRangeAt(0).commonAncestorContainer)){
return String(sel.toString()||"").trim();
}
}catch(e){}
return "";
}




var CLAMP_LINES=10,CLAMP_CHARS=900;
function isLongText(text){
var s=String(text==null?"":text);
return !!s&&(s.split("\n").length > CLAMP_LINES||s.length > CLAMP_CHARS);
}
function clampButtonHtml(open){
return '<button class="clamp-more" type="button">' + esc(tw(open?"app.show_less":"app.show_more"))+ "</button>";
}

function toggleClamp(btn){
var host=(btn.closest&&btn.closest(".bubble, .tm-bubble"))||btn.parentNode;
var u=host&&host.querySelector(".utext");
if(!u)return false;
u.classList.toggle("clamped");
var open=!u.classList.contains("clamped");
btn.textContent=tw(open?"app.show_less":"app.show_more");
return open;
}
if(typeof document !=="undefined"&&document.addEventListener){
document.addEventListener("click",function(e){
var t=e.target;
if(t&&t.classList&&t.classList.contains("clamp-more"))toggleClamp(t);
});
}


if(typeof document !=="undefined"&&document.addEventListener){
(function atMidnight(){
var n=new Date(),next=new Date(n.getFullYear(),n.getMonth(),n.getDate()+ 1,0,0,1);
var timer=setTimeout(function(){refreshTimes(document);atMidnight();},next - n);
if(timer&&timer.unref)timer.unref();
})();
document.addEventListener("visibilitychange",function(){if(!document.hidden)refreshTimes(document);});
}

var API={
copy:copy,
isLongText:isLongText,
clampButtonHtml:clampButtonHtml,
toggleClamp:toggleClamp,
selectedIn:selectedIn,
enterSends:enterSends,
touchMain:touchMain,
hardwareKeyboard:hardwareKeyboard,
noteKey:noteKey,
noteViewport:noteViewport,
_resetKeyboard:function(){kb.hwKey=false;kb.tallest={};},
trackComposition:trackComposition,
fmtTime:fmtTime,
fmtTimeFull:fmtTimeFull,
fmtWhen:fmtWhen,
timeHtml:timeHtml,
refreshTimes:refreshTimes,
actsHtml:actsHtml,
isUserMsg:isUserMsg,
};

if(typeof window !=="undefined")window.JavisActs=API;
if(typeof module !=="undefined"&&module.exports)module.exports=API;
})();
