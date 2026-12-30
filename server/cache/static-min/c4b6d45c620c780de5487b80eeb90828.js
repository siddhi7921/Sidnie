



























(function(){
"use strict";



function joinText(base,spoken){
base=String(base==null?"":base);
spoken=String(spoken==null?"":spoken).trim();
if(!spoken)return base;
if(!base)return spoken;
return base +(/\s$/.test(base)?"":" ")+ spoken;
}


function wordsOf(s){
return String(s==null?"":s).toLowerCase().replace(/[.,!?;:\u2026"\u201c\u201d]/g," ").replace(/\s+/g," ").trim();
}




function buildRun(results,android){
var out=[];
var n=results&&results.length?results.length:0;
for(var i=0;i < n;i++){
var r=results[i];
var t=String((r&&r[0]&&r[0].transcript)||"").trim();
if(!t)continue;
if(android&&out.length){
var prev=wordsOf(out[out.length - 1]),cur=wordsOf(t);
if(cur===prev)continue;
if(prev&&cur.indexOf(prev + " ")===0){out[out.length - 1]=t;continue;}
}
out.push(t);
}
return out.reduce(joinText,"");
}



function debugOn(){
try{return typeof localStorage !=="undefined"&&localStorage.getItem("javis.debug.dictate")==="1";}
catch(e){return false;}
}

function langTag(){
try{
var l=(document.documentElement.getAttribute("lang")||"").toLowerCase();
if(l.indexOf("en")===0)return "en-US";
}catch(e){}
return "vi-VN";
}

function pageHidden(){
try{return typeof document !=="undefined"&&!!document.hidden;}catch(e){return false;}
}



var MAX_RESTARTS=200;
var MAX_RUSHED=5;



var END_WAIT_MS=1500;
var STT_WAIT_MS=45000;

var RETRY_MS=[1000,4000];
var TAIL_MS=250;

var EAR_REST_MS=300000;
function wait(ms){return new Promise(function(done){setTimeout(done,ms);});}





var SPEECH_BITRATE=32000;
function recorderOptions(MR,nav){
MR=MR||(typeof MediaRecorder !=="undefined"?MediaRecorder:null);
try{
if(!MR||isIOS(nav)||typeof MR.isTypeSupported !=="function")return undefined;
if(!MR.isTypeSupported("audio/webm;codecs=opus"))return undefined;
return{mimeType:"audio/webm;codecs=opus",audioBitsPerSecond:SPEECH_BITRATE};
}catch(e){return undefined;}
}


var EAR_KEY="javis.dictate.ear";
function storedEar(){
try{
var v=typeof localStorage !=="undefined"?localStorage.getItem(EAR_KEY):null;
return v==="upload"||v===""?v:null;
}catch(e){return null;}
}
function storeEar(v){
try{if(typeof localStorage !=="undefined")localStorage.setItem(EAR_KEY,v);}catch(e){}
}

var earKind=storedEar();
var earAt=0;
var earDownAt=0;
function askEar(){
var fresh=earKind !==null&&earAt > 0&&Date.now()- earAt < 60000;
if(fresh||typeof fetch !=="function")return Promise.resolve(earKind||"");
return fetch("/voice/ear",{credentials:"same-origin"}).then(function(r){return r.json();})
.then(function(j){
earKind=j&&j.kind==="upload"?"upload":"";earAt=Date.now();storeEar(earKind);return earKind;
},

function(){if(earKind===null)earKind="";earAt=Date.now();return earKind;});
}



function warmEar(){try{askEar();}catch(e){}}
if(typeof document !=="undefined"&&typeof window !=="undefined"&&window.addEventListener){
setTimeout(warmEar,0);
window.addEventListener("load",function(){setTimeout(warmEar,1500);});
document.addEventListener("visibilitychange",function(){if(!document.hidden)warmEar();});
}

function recognizer(){
return(typeof window !=="undefined"&&(window.SpeechRecognition||window.webkitSpeechRecognition))||null;
}


function isIOS(nav){
nav=nav||(typeof navigator !=="undefined"?navigator:{});
var ua=String(nav.userAgent||"");
return /iP(hone|ad|od)/.test(ua)||(nav.platform==="MacIntel"&&(nav.maxTouchPoints||0)> 1);
}
function isAndroid(nav){
nav=nav||(typeof navigator !=="undefined"?navigator:{});
return /Android/i.test(String(nav.userAgent||""));
}
function isPhone(nav){
nav=nav||(typeof navigator !=="undefined"?navigator:{});
return isIOS(nav)|| /Android/i.test(String(nav.userAgent||""));
}



function plan(o){
var canRecord=!!(o.ear==="upload"&&o.mediaRecorder);
if(!o.phone)return{speech:!!o.speech,record:canRecord,meter:!!o.wantMeter};
if(canRecord)return{speech:false,record:true,meter:!!o.wantMeter};
return{speech:!!o.speech,record:false,meter:false};
}



var hintEl=null,hintBox=null,hintHost=null,hintWho=null;
function hint(box,st,who){
if(hintWho !==who&&(hintWho?st !=="opening":st==="idle"))return;
if(hintEl)hintEl.remove();
if(hintBox)hintBox.classList.remove("dict-blank");
if(hintHost)hintHost.style.position="";
hintEl=hintBox=hintHost=hintWho=null;
if(!box||!box.parentNode||st==="idle"||box.value)return;
var host=box.parentNode,cs=getComputedStyle(box),key="dict.hint_" + st;

if(getComputedStyle(host).position==="static"){host.style.position="relative";hintHost=host;}
hintEl=document.createElement("div");
hintEl.className="dict-hint";
hintEl.setAttribute("role","status");
hintEl.textContent=window.t?window.t(key):key;
["font","padding","lineHeight","textAlign"].forEach(function(p){hintEl.style[p]=cs[p];});
hintEl.style.top=(box.offsetTop + box.clientTop)+ "px";
hintEl.style.left=(box.offsetLeft + box.clientLeft)+ "px";
hintEl.style.width=box.clientWidth + "px";
hintBox=box;
hintWho=who;
box.classList.add("dict-blank");
host.insertBefore(hintEl,box.nextSibling);
}









function create(opts){
opts=opts||{};
var rec=null,media=null,stream=null,chunks=[],on=false,spoken="",cancelled=false;
var finishing=false;



var early=null,busyShown=false,stopAt=0,closing=false;

var segments=[],parked=false,SRnow=null,planNow=null,mime="audio/webm";
var opened=false,recAt=0,dataAt=0;
var said="idle";
var show=function(s){said=s;try{if(opts.box)hint(opts.box(),s,opts);}catch(e){}};
var state=function(s){opened=s==="listening";if(opts.onState)opts.onState(s);show(s);};
var reported=false;
var deaf=false;
var rushed=0;

var recording=function(){return !!(planNow&&planNow.record&&media);};
var err=function(c){
if(c==="nothing"&&reported)return;
reported=true;
if(opts.onError)opts.onError(c);
};

function stopStream(){
if(stream){
try{stream.getTracks().forEach(function(t){t.stop();});}catch(e){}
if(opts.onStream)opts.onStream(null);
}
stream=null;
}



function hear(){
var m=media,ms=m&&m.state==="recording"?api.tailMs:0;
if(!ms)return stopRecorder().then(uploadAll);
return wait(ms).then(function(){return media===m?stopRecorder().then(uploadAll):{};});
}

function uploadAll(segs){
var out={text:"",other:"",lost:false};

var draft=deaf||segs.length > 1?"":spoken;
return segs.reduce(function(p,seg){
return p.then(function(){return upload(seg,draft,0);}).then(function(r){
out.text=joinText(out.text,r.text);
out.other=joinText(out.other,r.other);
out.lost=out.lost||!!r.lost;
});
},Promise.resolve()).then(function(){return out;});
}

function upload(seg,draft,tried){
var blob=seg.blob;
if(blob.size < 2000||cancelled)return Promise.resolve({});
var fd=new FormData();
var ext= /mp4/.test(blob.type)?"m4a": /ogg/.test(blob.type)?"ogg":"webm";
fd.append("file",blob,"voice." + ext);
fd.append("lang","auto");
fd.append("draft",draft);
fd.append("seconds",String(Math.round(seg.seconds)));

var sid=chatId();
if(sid)fd.append("session",sid);
var ctl=typeof AbortController !=="undefined"?new AbortController():null,late=false;
var t=ctl?setTimeout(function(){late=true;try{ctl.abort();}catch(e){}},STT_WAIT_MS):0;
return fetch("/stt",{method:"POST",body:fd,credentials:"same-origin",signal:ctl?ctl.signal:undefined})
.then(function(r){return r.json();})
.then(function(d){return d||{};},function(){return{ly_do:late?"late":"loi"};})
.then(function(d){
clearTimeout(t);
var why=d.ly_do||"loi";
if(d.ok)return{text:String(d.text||"").trim()};
if(why==="khong_nghe_ro"||why==="rong")return{};
if(why==="lech_ban_nhap")return{other:String(d.other||"")};
if(why !=="loi"||cancelled||tried >=(draft?1:RETRY_MS.length))return{lost:true};
return wait(RETRY_MS[tried]).then(function(){return upload(seg,draft,tried + 1);});
});
}


function openMic(record,noMeter,quiet){
if(typeof navigator==="undefined"||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
return Promise.resolve(false);
}
if(record&&typeof MediaRecorder==="undefined")record=false;
var meter=!!opts.onStream&&!noMeter;
if(!record&&!meter)return Promise.resolve(false);
return navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){
stream=s;chunks=[];
if(meter)opts.onStream(s);
if(record){
var ro=recorderOptions();

try{media=ro?new MediaRecorder(s,ro):new MediaRecorder(s);}
catch(e){media=new MediaRecorder(s);}
mime=media.mimeType||mime;
media.ondataavailable=function(e){if(e.data&&e.data.size){chunks.push(e.data);dataAt=Date.now();}};
media.start();
recAt=Date.now();
}
return true;
},function(){if(record&&!quiet)err("denied");return false;});
}


function bank(m){
if(chunks.length)segments.push({blob:new Blob(chunks,{type:(m&&m.mimeType)||mime}),
seconds:Math.max(0,dataAt - recAt) / 1000});
chunks=[];
}



function stopRecorder(){
return new Promise(function(resolve){
var all=function(){var s=segments;segments=[];return s;};
if(!media||media.state==="inactive"){bank(media);media=null;stopStream();resolve(all());return;}
var m=media,done=false;
var end=function(){
if(done)return;
done=true;
stopStream();
bank(m);
resolve(all());
media=null;
};
m.onstop=end;

setTimeout(end,END_WAIT_MS);
try{m.stop();}catch(e){end();}
});
}

function chatId(){
try{return String(opts.session()||"");}catch(e){return "";}
}




function polish(text,quick,other){
if(!text||opts.polish===false)return Promise.resolve(text);
var ctx=[];
try{ctx=typeof opts.context==="function"?(opts.context()||[]):[];}catch(e){ctx=[];}
return polishText(text,ctx,quick?QUICK_POLISH_WAIT_MS:0,quick,other,chatId());
}

function heard(kind){
if(!opts.onHeard)return;
try{opts.onHeard(kind);}catch(e){}
}

function finish(){
if(finishing)return;
closing=false;
parked=false;
if(typeof document !=="undefined"&&document.removeEventListener){
document.removeEventListener("visibilitychange",onVisible);
}
var sent=early;
early=null;
var hadRecorder=!!sent||!!media||segments.length > 0||chunks.length > 0;
on=false;
if(cancelled||(!hadRecorder&&!spoken)){
stopRecorder();

if(!cancelled){err("nothing");earDownAt=0;}
state("idle");
return;
}
finishing=true;
if(!busyShown)state("transcribing");
busyShown=true;
if(!stopAt)stopAt=Date.now();

var heard=sent||(hadRecorder?hear():Promise.resolve({}));
heard.then(function(h){
if(debugOn()){try{console.debug("[dictate] heard after " +(Date.now()- stopAt)+ " ms");}catch(x){}}
if(cancelled)return "";

var draft=deaf?"":spoken,byEar=!!h.text&&!(h.lost&&draft);
var text=byEar?h.text:spoken;
if(h.lost){
if(!text)err("ear");else if(!draft)err("ear_part");
if(!h.text)earDownAt=Date.now();
}
if(!text)return "";
return polish(text,byEar,byEar?spoken:h.text||h.other);
}).then(function(text){
finishing=false;
if(debugOn()){try{console.debug("[dictate] ready after " +(Date.now()- stopAt)+ " ms");}catch(x){}}
if(cancelled)return;
if(text)opts.onText&&opts.onText(text,true);
else err("nothing");
state("idle");
});
}



function runRecognizer(SR,kept,restarts){
var r=new SR();
rec=r;
r.lang=langTag();

r.continuous=!isIOS();
r.interimResults=true;
var fatal=false,android=isAndroid(),startedAt=Date.now(),interrupted=false,quiet=false;
r.onresult=function(e){
if(cancelled||rec !==r)return;
if(debugOn()){
try{
var shape=[];
for(var k=0;k < e.results.length;k++)shape.push([e.results[k][0].transcript,!!e.results[k].isFinal]);
console.debug("[dictate] resultIndex=" + e.resultIndex,JSON.stringify(shape));
}catch(x){}
}

spoken=joinText(kept,buildRun(e.results,android));
heard("result");
if(opts.onText)opts.onText(spoken,false);
show(on?"listening":said);
};

r.onsoundstart=r.onspeechstart=function(){if(rec===r&&!cancelled)heard("sound");};
r.onsoundend=r.onspeechend=function(){if(rec===r&&!cancelled)heard("silence");};
r.onerror=function(e){

var why=e&&e.error;
if(pageHidden()&&why !=="service-not-allowed"){interrupted=true;return;}
if(!why||why==="no-speech"||why==="aborted")return;
fatal=true;

if(recording()&&why !=="not-allowed")quiet=deaf=true;
else err(why==="service-not-allowed"?"service":why==="not-allowed"?"denied":"failed");
};
r.onend=function(){
if(rec !==r)return;
rec=null;
if(quiet&&on&&!cancelled)return;
if(on&&!cancelled&&!fatal){

if(pageHidden()&&(interrupted||Date.now()- startedAt < 1000)){parked=true;return;}
rushed=Date.now()- startedAt < 500?rushed + 1:0;
if(restarts < MAX_RESTARTS&&!(rushed >=MAX_RUSHED&&recording())){
try{runRecognizer(SR,spoken,restarts + 1);return;}
catch(x){rec=null;if(pageHidden()){parked=true;return;}}
}


if(recording()){deaf=true;return;}
if(rushed >=MAX_RUSHED&&!spoken)err("unsupported");
}
finish();
};
r.start();
}

function start(){
if(on||finishing||closing)return;
on=true;spoken="";cancelled=false;reported=false;deaf=false;rushed=0;
segments=[];parked=false;planNow=null;
early=null;busyShown=false;stopAt=0;closing=false;opened=false;
var SR=recognizer();
SRnow=SR;
if(typeof document !=="undefined"&&document.addEventListener){
document.removeEventListener("visibilitychange",onVisible);
document.addEventListener("visibilitychange",onVisible);
}



show("opening");
go(SR&&isPhone()&&Date.now()- earDownAt < EAR_REST_MS?"":earKind||"");
warmEar();

function go(ear){
if(!on)return;
var p=plan({phone:isPhone(),ear:ear,speech:!!SR,wantMeter:!!opts.onStream,
mediaRecorder:typeof MediaRecorder !=="undefined"});
planNow=p;
if(!p.speech&&!p.record){on=false;err("unsupported");state("idle");return;}

if(!p.record&&!p.meter){
try{runRecognizer(SR,"",0);state("listening");}
catch(x){rec=null;on=false;err("failed");state("idle");}
return;
}
var micUp=openMic(p.record,!p.meter);
micUp.then(function(){
if(!on){stopRecorder();return;}
if(!p.speech){
if(!media){on=false;stopRecorder();state("idle");return;}
state("listening");return;
}
try{runRecognizer(SR,"",0);state("listening");}
catch(x){rec=null;on=false;stopRecorder();err("failed");state("idle");}
});
}
}

function streamLive(){
try{
return !!stream&&stream.getTracks().some(function(t){return t.readyState !=="ended";});
}catch(e){return false;}
}



function resumeRecorder(){
if(!planNow||!planNow.record||finishing)return;
if(media&&media.state !=="inactive"&&streamLive())return;
var old=media;
media=null;

new Promise(function(done){
if(!old||old.state==="inactive"){done();return;}
old.onstop=done;
setTimeout(done,END_WAIT_MS);
try{old.stop();}catch(e){done();}
}).then(function(){
bank(old);
if(!on||cancelled||finishing)return;
stopStream();
return openMic(true,!planNow.meter,true).then(function(){if(!on||cancelled)stopRecorder();});
});
}


function onVisible(){
if(pageHidden()||!on||cancelled||finishing)return;
resumeRecorder();
if(parked&&SRnow&&!rec){
parked=false;
try{runRecognizer(SRnow,spoken,0);}catch(x){rec=null;on=false;finish();}
}
}


function stop(){
if(!on){
if(rec&&!finishing){var r0=rec;rec=null;r0.onend=null;try{r0.abort();}catch(e){}finish();}
return;
}
if(!opened){cancel();return;}
on=false;
stopAt=Date.now();
if(!rec){finish();return;}
var r=rec;
try{r.stop();}catch(e){rec=null;finish();return;}



busyShown=true;
closing=true;
state("transcribing");
if(media||segments.length > 0||chunks.length > 0)early=hear();

setTimeout(function(){
if(rec !==r)return;
rec=null;r.onend=null;
try{r.abort();}catch(e){}
finish();
},END_WAIT_MS);
}


function cancel(){
if(!on&&!finishing&&!rec)return;
cancelled=true;
on=false;

if(finishing){state("idle");return;}
var r=rec;
rec=null;
if(r){r.onend=null;try{r.abort();}catch(e){}}
finish();
}

return{start:start,stop:stop,cancel:cancel,active:function(){return on;},
busy:function(){return finishing||closing;},

hint:function(){show(said);}};
}



function isPhoneUA(nav){
nav=nav||(typeof navigator !=="undefined"?navigator:{});
return /iPhone|iPod|Android.*Mobile/i.test(String(nav.userAgent||""));
}



var POLISH_WAIT_MS=25000;

var QUICK_POLISH_WAIT_MS=12000;




function polishText(text,context,waitMs,quick,other,session){
var raw=String(text==null?"":text);
if(!raw.trim()||typeof fetch !=="function")return Promise.resolve(raw);
var ctl=typeof AbortController !=="undefined"?new AbortController():null;
var timer=0,gaveUp=false;
var late=new Promise(function(resolve){
timer=setTimeout(function(){gaveUp=true;try{if(ctl)ctl.abort();}catch(e){}resolve(raw);},
waitMs||POLISH_WAIT_MS);
});
var req;
try{
req=fetch("/stt/fix",{method:"POST",credentials:"same-origin",signal:ctl?ctl.signal:undefined,
headers:{"Content-Type":"application/json"},
body:JSON.stringify({text:raw,final:true,quick:!!quick,other:other||undefined,session:session||undefined,
context:(context||[]).slice(-6)})});
}catch(e){clearTimeout(timer);return Promise.resolve(raw);}
var asked=Promise.resolve(req).then(function(r){return r.json();})
.then(function(d){clearTimeout(timer);return !gaveUp&&d&&d.ok&&d.text?String(d.text):raw;},
function(){clearTimeout(timer);return raw;});
return Promise.race([asked,late]);
}



function recentMessages(root,selector,n){
var out=[];
try{
if(!root||!root.querySelectorAll)return out;
var nodes=root.querySelectorAll(selector);
for(var i=Math.max(0,nodes.length -(n||4));i < nodes.length;i++){
var t=String(nodes[i].innerText||nodes[i].textContent||"").replace(/\s+/g," ").trim();
if(t)out.push(t.length > 300?t.slice(0,300)+ "...":t);
}
}catch(e){return out;}
return out;
}




function nothingKey(nav,ear){
ear=ear===undefined?earKind:ear;
return isPhone(nav)&&ear !=="upload"?"dict.nothing_phone":"dict.nothing";
}



function errorKey(code){
var ios=isIOS()?"_ios":"";
return code==="denied"||code==="service"?"dict." + code + ios:code==="nothing"?nothingKey()
: /^(unsupported|ear|ear_part)$/.test(code)?"dict." + code:"dict.failed";
}


var api={create:create,joinText:joinText,buildRun:buildRun,polishText:polishText,
recentMessages:recentMessages,isPhoneUA:isPhoneUA,plan:plan,isPhone:isPhone,isIOS:isIOS,
isAndroid:isAndroid,recorderOptions:recorderOptions,nothingKey:nothingKey,
errorKey:errorKey,tailMs:TAIL_MS,retryMs:RETRY_MS,
ear:function(){return earKind;},warm:askEar};
if(typeof window !=="undefined")window.JavisDictate=api;
if(typeof module !=="undefined"&&module.exports)module.exports=api;
})();
