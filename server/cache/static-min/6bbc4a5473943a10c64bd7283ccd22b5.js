


























(function(){
"use strict";

var HOLD_MS=8000;
var HOLD_PHONE_MS=6000;
var GATHER_MS=600;
var GROUP_AT=3;
var NEXT_GAP_MS=550;
var APPT_POLL_MS=60000;
var APPT_TICK_MS=15000;




function pickNew(items,seen,viewingSid){
var out=[];
(items||[]).forEach(function(x){
if(!x||x.id==null)return;
var id=String(x.id);
if(seen.has(id))return;
seen.add(id);
if(x.read||x.filtered||x.hidden)return;
if(viewingSid&&x.session_id&&String(x.session_id)===String(viewingSid))return;
out.push(x);
});
return out;
}



function latestUnread(items,sinceTs,viewingSid){
var best=null;
(items||[]).forEach(function(x){
if(!x||x.id==null||x.read||x.filtered||x.hidden)return;
if(viewingSid&&x.session_id&&String(x.session_id)===String(viewingSid))return;
var ts=Number(x.ts)||0;
if(ts <=(Number(sinceTs)||0))return;
if(!best||ts >(Number(best.ts)||0))best=x;
});
return best;
}


function plan(queue){
if(!queue||!queue.length)return null;
if(queue.length >=GROUP_AT)return{kind:"group",items:queue.splice(0,queue.length)};
return{kind:"one",items:[queue.shift()]};
}


function minutesLeft(startTs,nowMs){
return Math.max(0,Math.ceil((Number(startTs)*1000 - nowMs) / 60000));
}


function nextAppt(items,nowMs){
var list=(items||[]).filter(function(x){return x&&Number(x.start_ts)*1000 > nowMs;});
list.sort(function(a,b){return a.start_ts - b.start_ts;});
return list[0]||null;
}

if(typeof module !=="undefined"&&module.exports){
module.exports={pickNew:pickNew,latestUnread:latestUnread,plan:plan,minutesLeft:minutesLeft,nextAppt:nextAppt,
GROUP_AT:GROUP_AT};
}
if(typeof document==="undefined")return;

function t(key,vars){return window.t?window.t(key,vars):key;}
function byId(id){return document.getElementById(id);}
function esc(v){
return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
.replace(/"/g,"&quot;");
}
function phone(){return !!(window.matchMedia&&window.matchMedia("(max-width: 860px)").matches);}


function viewingSid(){
if(document.hidden)return "";
try{
var nav=window.Alpine&&window.Alpine.store("nav");
if(nav&&nav.active&&nav.active !=="home"&&nav.active !=="chat")return "";
}catch(e){}
try{return(window.JavisSessions&&window.JavisSessions.current())||"";}catch(e){return "";}
}


function away(){
if(document.hidden)return true;
try{return typeof document.hasFocus==="function"&&!document.hasFocus();}catch(e){return false;}
}



var SEEN_KEY="javis.statusLine.seenTs";
var seenTs=0;
try{seenTs=Number(localStorage.getItem(SEEN_KEY))||0;}catch(e){}
function markSeen(items){
var m=seenTs;
(items||[]).forEach(function(x){var ts=Number(x&&x.ts)||0;if(ts > m)m=ts;});
if(m <=seenTs)return;
seenTs=m;
try{localStorage.setItem(SEEN_KEY,String(m));}catch(e){}
}
function wasSeen(x){var ts=Number(x&&x.ts)||0;return ts > 0&&ts <=seenTs;}

var seen=new Set(),primed=false,queue=[],gatherTimer=null;
var showing=null,holdTimer=null,holdLeft=0,holdStart=0,hideTimer=null,running=false;
var holdBy={hover:false,focus:false};

function bellOpen(){return !!(window.JavisInbox&&window.JavisInbox.isOpen&&window.JavisInbox.isOpen());}

function onInbox(ev){
var items=(ev&&ev.detail&&ev.detail.items)||[];
if(!primed){

items.forEach(function(x){if(x&&x.id !=null)seen.add(String(x.id));});
primed=true;
var last=bellOpen()?null:latestUnread(items,seenTs,viewingSid());
if(last)show({kind:"one",items:[last],pinned:true});
return;
}
sync();
var fresh=pickNew(items,seen,viewingSid());
if(fresh.some(function(x){return x.source==="mytask";}))pollAppt();
if(!fresh.length)return;

if(bellOpen()){markSeen(fresh);return;}

fresh.sort(function(a,b){return(a.ts||0)-(b.ts||0);});
queue=queue.concat(fresh);
clearTimeout(gatherTimer);
gatherTimer=setTimeout(pump,GATHER_MS);
}



function sync(){
if(bellOpen())markSeen((window.JavisInbox&&window.JavisInbox.items&&window.JavisInbox.items())||[]);
if(!showing||!showing.pinned)return;
var id=String(showing.items[0].id);
var have=(window.JavisInbox&&window.JavisInbox.items&&window.JavisInbox.items())||[];
var now=have.filter(function(y){return String(y.id)===id;})[0];
if(!now||now.read||now.filtered||now.hidden)hide(true);
}

function pump(){

if((showing&&!showing.pinned)||away())return;


var vs=viewingSid(),have=(window.JavisInbox&&window.JavisInbox.items&&window.JavisInbox.items())||[];
queue=queue.filter(function(x){
var now=have.filter(function(y){return String(y.id)===String(x.id);})[0];
return !(now&&now.read)&&!wasSeen(x)&&!(vs&&x.session_id&&String(x.session_id)===String(vs));
});
var p=plan(queue);
if(!p)return;
show(p);
}

function noticeHtml(p){
var x='<button type="button" class="stl-x" data-stl-x aria-label="' + esc(t("sl.hide"))+ '" title="' +
esc(t("sl.hide"))+ '">&times;</button><span class="stl-bar" aria-hidden="true"></span>';
if(p.kind==="group"){
var titles=p.items.map(function(it){return lines(it).title;}).join(" · ");
return '<span class="stl-count">' + esc(t("sl.more",{count:p.items.length}))+ '</span>' +
'<span class="stl-txt" title="' + esc(titles)+ '">' + esc(titles)+ "</span>" + x;
}
var l=lines(p.items[0]);
return '<span class="stl-txt" title="' + esc(l.title +(l.sub?". " + l.sub:""))+ '"><b>' + esc(l.title)+ "</b>" +
(l.sub?"&nbsp;&nbsp;" + esc(l.sub):"")+ "</span>" + x;
}
function lines(item){
if(window.JavisInbox&&window.JavisInbox.lines)return window.JavisInbox.lines(item);
return{title:String((item&&item.title)||""),sub:String((item&&item.summary)||"")};
}

function show(p){
var n=byId("statusNotice");
if(!n)return;
clearTimeout(hideTimer);
clearTimeout(holdTimer);
running=false;
showing=p;
n.innerHTML=noticeHtml(p);
n.hidden=false;
n.tabIndex=0;
n.classList.remove("show","paused","pinned");
if(p.pinned)n.classList.add("pinned");
holdLeft=phone()?HOLD_PHONE_MS:HOLD_MS;
n.style.setProperty("--stl-hold",holdLeft + "ms");
void n.offsetWidth;
n.classList.add("show");
tick();
}



function tick(){
if(!showing||showing.seen)return;
var n=byId("statusNotice");
if(holdBy.hover||holdBy.focus||away()){
if(running){clearTimeout(holdTimer);holdLeft=Math.max(500,holdLeft -(Date.now()- holdStart));running=false;}
if(n)n.classList.add("paused");
return;
}
if(n)n.classList.remove("paused");
if(!running){running=true;holdStart=Date.now();holdTimer=setTimeout(timeUp,holdLeft);}
}
function timeUp(){
running=false;
var p=showing;
if(!p)return;
markSeen(p.items);
if(p.pinned){p.seen=true;return;}
hide();
}
function holdOn(why,on){holdBy[why]=on;tick();}
function hide(quiet){
clearTimeout(holdTimer);
running=false;
if(!showing)return;
showing=null;
var n=byId("statusNotice");
if(n){
n.classList.remove("show","paused");
hideTimer=setTimeout(function(){if(!showing){n.hidden=true;n.innerHTML="";n.classList.remove("pinned");}},420);
}
if(!quiet)bumpBell();
setTimeout(pump,NEXT_GAP_MS);
}

function close(){
if(showing)markSeen(showing.items);
hide();
}
function bumpBell(){
var b=byId("notificationBadge");
if(!b||b.hidden)return;
b.classList.remove("bump");
void b.offsetWidth;
b.classList.add("bump");
}
function openShowing(){
var p=showing;
if(!p)return;
markSeen(p.items);
hide(true);
var inbox=window.JavisInbox;
if(!inbox)return;
if(p.kind==="group"){if(inbox.open)inbox.open();return;}
if(inbox.openItem)inbox.openItem(p.items[0].id);
}


var appts=[];
function pollAppt(){

if(window.JavisAccount&&window.JavisAccount.member())return;
fetch("/my-tasks/next",{cache:"no-store",credentials:"same-origin"})
.then(function(r){return r.json();})
.then(function(d){appts=(d&&d.ok&&Array.isArray(d.items))?d.items:[];drawAppt();})
.catch(function(){});
}
var CLOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
function drawAppt(){
var el=byId("statusAppt"),line=byId("statusLine");
if(!el||!line)return;
var now=Date.now(),a=nextAppt(appts,now);
if(!a){
if(!el.hidden){el.hidden=true;el.innerHTML="";}
line.classList.remove("has-appt");
return;
}
var left=minutesLeft(a.start_ts,now);
el.hidden=false;
el.title=t("sl.appt_hint");
el.dataset.id=a.id||"";
el.dataset.brain=a.brain_ui||"";
el.innerHTML=CLOCK + '<span class="sa-title">' + esc(a.title)+ '</span><span class="sa-at">' + esc(a.time)+
'</span><span class="sa-left">' + esc(left > 0?t("sl.left_min",{n:left}):t("sl.left_now"))+ "</span>";
line.classList.add("has-appt");
}

function init(){
var n=byId("statusNotice"),a=byId("statusAppt");
if(!n)return;

var have=window.JavisInbox&&window.JavisInbox.items&&window.JavisInbox.items();
if(have)onInbox({detail:{items:have}});
window.addEventListener("javis:inbox",onInbox);
n.addEventListener("click",function(e){
e.stopPropagation();
if(e.target&&e.target.closest&&e.target.closest("[data-stl-x]")){close();return;}
openShowing();
});
n.addEventListener("keydown",function(e){
if(e.target !==n)return;
if(e.key==="Enter"||e.key===" "){e.preventDefault();openShowing();}
if(e.key==="Escape")close();
});
n.addEventListener("mouseenter",function(){holdOn("hover",true);});
n.addEventListener("mouseleave",function(){holdOn("hover",false);});
n.addEventListener("focusin",function(){holdOn("focus",true);});
n.addEventListener("focusout",function(){holdOn("focus",false);});
if(a)a.addEventListener("click",function(){
if(window.JavisInbox&&window.JavisInbox.openTask)window.JavisInbox.openTask(a.dataset.id,a.dataset.brain);
});

function presence(){
tick();
if(away())return;
clearTimeout(gatherTimer);
gatherTimer=setTimeout(pump,GATHER_MS);
}
document.addEventListener("visibilitychange",function(){if(!document.hidden)pollAppt();presence();});
window.addEventListener("focus",presence);

window.addEventListener("blur",function(){setTimeout(presence,0);});
window.addEventListener("javis:i18n",drawAppt);
pollAppt();
setInterval(function(){if(!document.hidden)pollAppt();},APPT_POLL_MS);
setInterval(drawAppt,APPT_TICK_MS);
}

window.JavisStatusLine={hide:hide,sync:sync,refreshAppt:pollAppt};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
else init();
})();
