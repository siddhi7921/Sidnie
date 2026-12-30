




















(function(){
"use strict";

var MAX_SECONDS=300;

function fmtTime(sec){
sec=Math.max(0,Math.floor(Number(sec)||0));
var s=sec%60;
return Math.floor(sec / 60)+ ":" +(s < 10?"0":"")+ s;
}



function levelOf(bytes){
if(!bytes||!bytes.length)return 0;
var sum=0;
for(var i=0;i < bytes.length;i++){var x=(bytes[i]- 128) / 128;sum +=x*x;}
var v=Math.sqrt(Math.sqrt(sum / bytes.length))*1.6 - 0.12;
return v < 0?0:v > 1?1:v;
}



function enterSendsFrom(target,els,card){
if(!target||target===els.input)return true;
if(target===els.cancel||target===els.stop)return false;
var tag=String(target.tagName||"").toUpperCase();
if(tag==="BODY"||tag==="HTML")return true;
return !!(card&&card.contains&&card.contains(target));
}




function waveLevel(voice,since,now){
var on=voice||(since >=0&&since < 700);
if(!on)return 0;
var wobble=Math.abs(Math.sin(now / 97))*0.45 + Math.abs(Math.sin(now / 41))*0.25;
return Math.min(1,0.3 + wobble);
}

var pure={fmtTime:fmtTime,levelOf:levelOf,waveLevel:waveLevel,enterSendsFrom:enterSendsFrom,
MAX_SECONDS:MAX_SECONDS};
if(typeof module !=="undefined"&&module.exports)module.exports=pure;
if(typeof document==="undefined")return;
window.JavisComposerDictate=pure;

function tw(k){return window.t?window.t(k):k;}

function touch(){
try{return !!(window.matchMedia&&window.matchMedia("(pointer: coarse)").matches);}catch(e){return false;}
}

function letGo(inp){
if(inp&&touch()&&document.activeElement===inp){try{inp.blur();}catch(e){}}
}
function $(id){return document.getElementById(id);}

function shown(el){return !!el&&(!el.getClientRects||el.getClientRects().length > 0);}

var audio=null;
var current=null;



function wakeAudio(){
try{
var AC=window.AudioContext||window.webkitAudioContext;
if(AC&&!audio)audio=new AC();
if(audio&&audio.state !=="running"&&audio.resume)audio.resume();
}catch(e){}
}















function attach(o){

var S={dict:null,state:"idle",key:"",base:"",heard:"",sendAfter:false,dropped:false,bar:null,
startedAt:0,clock:null,src:null,analyser:null,buf:null,raf:0,levels:[],lastPush:0,voice:false,
resultAt:0};
var me={on:on,start:start,stop:stop,toggle:toggle,
sendNow:sendNow,cancel:cancel,drop:drop,redraw:redraw,onKey:onKey,input:input};


function on(key){return S.state !=="idle"&&(key===undefined||key===S.key);}
function input(){return o.input(S.key);}
function part(name){return S.bar&&S.bar.querySelector(".dict-" + name);}

function write(value){
var inp=input();
if(!inp){if(o.keep)o.keep(value,S.key);return;}
inp.value=value;

inp.dispatchEvent(new Event("input",{bubbles:true}));
inp.scrollTop=inp.scrollHeight;
}



function onStream(stream){
stopMeter();
if(!stream)return;
try{
wakeAudio();
if(!audio)return;
S.src=audio.createMediaStreamSource(stream);
S.analyser=audio.createAnalyser();
S.analyser.fftSize=512;
S.buf=new Uint8Array(S.analyser.fftSize);
S.src.connect(S.analyser);
}catch(e){S.src=null;S.analyser=null;}
}

function stopMeter(){
try{if(S.src)S.src.disconnect();}catch(e){}
S.src=null;S.analyser=null;
}

function draw(now){
S.raf=0;
if(S.state !=="listening")return;
var cv=part("wave");
if(cv&&cv.clientWidth){
if(now - S.lastPush > 70){
if(S.analyser){
S.analyser.getByteTimeDomainData(S.buf);
S.levels.push(levelOf(S.buf));
}else{

S.levels.push(waveLevel(S.voice,S.resultAt?Date.now()- S.resultAt:-1,now));
}
S.lastPush=now;
}
var dpr=window.devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight||28;
if(cv.width !==Math.round(w*dpr)||cv.height !==Math.round(h*dpr)){
cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
}
var g=cv.getContext("2d");
g.setTransform(dpr,0,0,dpr,0,0);
g.clearRect(0,0,w,h);
g.fillStyle=getComputedStyle(cv).color;
var step=5,slots=Math.floor(w / step);
if(S.levels.length > slots)S.levels.splice(0,S.levels.length - slots);
var empty=slots - S.levels.length;
for(var i=0;i < slots;i++){
var lv=i < empty?0:S.levels[i - empty];
var bh=Math.max(2,lv*(h - 2));
g.globalAlpha=lv > 0?1:0.45;
g.fillRect(i*step + 1.5,(h - bh) / 2,2,bh);
}
g.globalAlpha=1;
}
S.raf=requestAnimationFrame(draw);
}



function tick(){
var sec=(Date.now()- S.startedAt) / 1000;
var el=part("time");
if(el)el.textContent=fmtTime(sec);

var host=o.host(S.key);
if(S.dict&&S.state==="listening"&&(sec >=MAX_SECONDS||!host||host.isConnected===false))S.dict.stop();
}

function stopClock(){
if(S.clock)clearInterval(S.clock);
S.clock=null;
if(S.raf)cancelAnimationFrame(S.raf);
S.raf=0;
}



function makeBar(){
var page=$("dictBar");
var bar=o.bar?o.bar():page&&page.cloneNode(true);
if(!bar||S.bar===bar)return;
if(!o.bar){
[bar].concat([].slice.call(bar.querySelectorAll("[id]"))).forEach(function(el){el.removeAttribute("id");});
}
S.bar=bar;
part("cancel").addEventListener("click",cancel);
part("stop").addEventListener("click",stop);
}


function drawState(st){
var host=o.host(S.key),inp=input(),busy=part("busy"),stopB=part("stop"),on=st !=="idle";
if(host){
if(on&&!o.bar&&S.bar&&S.bar.parentNode !==host)host.insertBefore(S.bar,host.querySelector(o.sendBtn));
host.classList.toggle("dictating",on);
host.classList.toggle("dict-opening",st==="opening");
host.classList.toggle("dict-busy-on",st==="transcribing");
var mic=host.querySelector(o.mic);
if(mic)mic.setAttribute("aria-pressed",on?"true":"false");
}
if(busy)busy.hidden=st !=="transcribing";
if(stopB)stopB.disabled=st==="transcribing";

if(inp)inp.readOnly=on;
if(st==="listening"&&!S.clock){
S.startedAt=Date.now();
tick();
S.clock=setInterval(tick,250);
if(!S.raf)S.raf=requestAnimationFrame(draw);
}
if(st !=="listening")stopClock();
if(!on){
stopMeter();
if(!o.bar&&S.bar){S.bar.remove();S.bar=null;}
}
if(o.changed)o.changed(S.key);
}

function redraw(){
if(!on())return;
drawState(S.state);
if(S.dict&&S.dict.hint)S.dict.hint();
}

function finished(){
var send=S.sendAfter,D=window.JavisDictate;
S.dict=null;
S.sendAfter=false;

var words=S.heard;
S.heard="";
if(words&&D)write(D.joinText(S.base,words));
var newest=current===me;
if(newest)current=null;
var inp=input();
if(!inp||S.dropped)return;
if(send&&inp.value.trim()&&o.send(S.key,S.sentFrom)!==false)return;


if(touch()||!newest)return;
try{inp.focus();var n=inp.value.length;inp.setSelectionRange(n,n);}catch(e){}
}

function start(){
var D=window.JavisDictate;
if(!D){o.note("dict.unsupported");return;}
if(on())return;
var why=o.busy?o.busy():"";
if(why){o.note(why);return;}
if(current)current.stop();
current=me;
S.key=o.key?o.key():"";
var inp=input();
letGo(inp);
S.base=inp?inp.value:"";
S.heard="";
S.sendAfter=S.dropped=false;
S.levels=[];
S.voice=false;
S.resultAt=0;
var live=!(D.isPhoneUA&&D.isPhoneUA());
S.dict=D.create({

onText:function(text,final){
if(S.state==="idle")return;
S.heard=String(text||"");
if(!final&&live&&S.state==="listening")write(D.joinText(S.base,S.heard));
},
context:o.context,
box:function(){return input();},
onHeard:function(kind){
if(kind==="result")S.resultAt=Date.now();
else S.voice=kind==="sound";
},
session:o.session,
onState:function(st){
var was=S.state;
S.state=st;
drawState(st);
if(st==="idle"&&was !=="idle")finished();
},
onError:function(code){

S.sendAfter=false;
o.note(D.errorKey(code));
},
onStream:onStream
});
wakeAudio();
makeBar();

S.state="opening";
drawState("opening");
S.dict.start();
}


function toggle(){
if(S.state==="transcribing")o.note("dict.busy");
else if(on())stop();
else start();
}


function stop(){if(S.dict&&S.state !=="transcribing")S.dict.stop();}

function sendNow(){
if(!S.dict)return;
S.sendAfter=true;
S.sentFrom=o.key?o.key():"";
stop();
}


function cancel(){
if(!S.dict)return;
var base=S.base;
S.sendAfter=false;
S.heard="";
write(base);
S.dict.cancel();
write(base);
}



function drop(){
if(!S.dict)return;
S.sendAfter=false;
S.heard="";
S.dropped=true;
S.dict.cancel();
}



function onKey(e){
var host=o.host(S.key);
if(!shown(host))return;
if(e.key==="Escape"){e.preventDefault();e.stopPropagation();cancel();return;}

var sends=window.JavisActs?window.JavisActs.enterSends(e,false):e.key==="Enter"&&!e.shiftKey;

if(sends&&enterSendsFrom(e.target,{input:input(),cancel:part("cancel"),stop:part("stop")},host)){
e.preventDefault();e.stopPropagation();sendNow();
}
}

return me;
}
pure.attach=attach;

window.addEventListener("keydown",function(e){if(current)current.onKey(e);},true);

document.addEventListener("focusin",function(e){if(current&&current.on()&&e.target===current.input())letGo(e.target);});


document.addEventListener("visibilitychange",function(){if(!document.hidden&&current)wakeAudio();});



function initMain(){
var card=$("hudVoice"),btn=$("dictBtn");
if(!card||!btn)return;
var sid=function(){return(window.JavisChatApi&&window.JavisChatApi.sid&&window.JavisChatApi.sid())||"";};
var main=attach({
key:sid,
host:function(){return card;},
input:function(){return $("chatInput");},
bar:function(){return $("dictBar");},
sendBtn:"#sendBtn",mic:"#dictBtn",
note:function(key){try{if(window.JavisNoteFlash)window.JavisNoteFlash(tw(key));}catch(e){}},

context:function(){
var D=window.JavisDictate;
return D&&D.recentMessages?D.recentMessages($("chatArea"),".msg-user:not(.msg-nhap-giong) .utext, .msg-javis > .bubble",4):[];
},

session:function(){return sid()||"on:" + window.JavisModelBar.selection().provider;},
busy:function(){
var v=$("voiceBtn");
return v&&(v.classList.contains("handsfree")||v.classList.contains("in-call"))?"dict.in_call":"";
},

send:function(key,from){
var b=$("sendBtn");
if(!b||b.disabled||from !==sid())return false;
b.click();
}
});
btn.addEventListener("click",main.toggle);


card.addEventListener("click",function(e){
if(!main.on()||!(e.target&&e.target.closest&&e.target.closest("#sendBtn")))return;
e.preventDefault();e.stopPropagation();
main.sendNow();
},true);
}

if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initMain);
else initMain();
})();
