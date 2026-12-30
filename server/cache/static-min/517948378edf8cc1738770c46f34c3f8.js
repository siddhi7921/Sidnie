










(function(){
"use strict";



var BRAIN={"anthropic-cli":"claude","openai-oauth":"codex","grok-cli":"grok","antigravity-cli":"agy"};
var BRAND={claude:"Claude",codex:"ChatGPT",grok:"Grok",agy:"Antigravity"};

var NONE_KEY={claude:"lim.none_claude",codex:"lim.none_codex",grok:"lim.none_grok",agy:"lim.none_agy"};

var API={"openrouter":"OpenRouter","anthropic-api":"Anthropic","openai":"OpenAI","gemini":"Google",
"groq":"Groq","deepseek":"DeepSeek","ollama":"Ollama"};
var WARN=50,BAD=80;

function brainOf(provider,plan){
var b=BRAIN[provider];
if(!b)return "";
return plan&&plan[provider]===false?"":b;
}
function level(pct,warn,bad){
var p=Number(pct)||0;
return p >=(bad||BAD)?"bad":p >=(warn||WARN)?"warn":"ok";
}

function resetParts(resetsAt,now){
var s=Math.max(0,Math.round(Number(resetsAt)- now));
if(!resetsAt||!s)return null;
var h=Math.floor(s / 3600),m=Math.floor((s%3600) / 60);
if(h >=24)return{key:"lim.reset_at",when:resetsAt};
if(h >=1)return{key:"lim.reset_hm",vars:{h:h,m:m}};
return{key:"lim.reset_m",vars:{m:Math.max(1,m)}};
}



function modelKey(m){
var k=String(m||"").trim().toLowerCase().split("/").pop().replace(/\[[^\]]*\]$/,"").replace(/[-@]\d{8}$/,"");
return k.indexOf("claude-")===0?k.slice(7):k;
}
function sameModel(a,b){
var ka=modelKey(a),kb=modelKey(b);
if(!ka||!kb||ka===kb)return true;
var s=ka.length < kb.length?ka:kb,l=s===ka?kb:ka;
return s.indexOf("-")< 0&&l.indexOf(s + "-")===0;
}



function hetApplies(het,model){
if(!het)return false;
if(het.scoped)return !!(het.model&&model&&sameModel(het.model,model));
return sameModel(het.model||"",model||"");
}


function whoText(brain,plan){
var b=BRAND[brain]||"";
return plan?b + " · " + plan:b;
}

function isApi(p){return Object.prototype.hasOwnProperty.call(API,p||"");}

function keyMeter(b){
if(!b||!b.limit||b.limit_used==null)return null;
return{pct:Math.max(0,Math.min(100,Math.round(b.limit_used / b.limit*100))),used:b.limit_used,limit:b.limit};
}

var api={brainOf:brainOf,isApi:isApi,keyMeter:keyMeter,API:API,level:level,resetParts:resetParts,whoText:whoText,NONE_KEY:NONE_KEY,
sameModel:sameModel,hetApplies:hetApplies};
if(typeof module !=="undefined"&&module.exports)module.exports=api;
if(typeof document==="undefined")return;

var $=function(id){return document.getElementById(id);};
var tw=function(k,v){return window.t?window.t(k,v):k;};
var LOC=function(){return(window.JavisI18n&&window.JavisI18n.locale())||"vi-VN";};
var data=null,provider="",model="",busy=null,lastFetch=0,names={};

var acct=null,acctAt=0,acctBusy=null;

function cur(){
var b=brainOf(provider,data&&data.plan);
var d=b&&data?data[b]:null;
return{brain:b,d:d,het:!!(d&&hetApplies(d.het,model))};
}
function resetText(w){
var r=resetParts(w&&w.resets_at,Date.now() / 1000);
if(!r)return w&&w.moi?tw("lim.fresh"):"";
if(r.key==="lim.reset_at"){
var d=new Date(r.when*1000);
return tw("lim.reset_at",{when:d.toLocaleDateString(LOC(),{weekday:"short"})+ " " +
d.toLocaleTimeString(LOC(),{hour:"2-digit",minute:"2-digit"})});
}
return tw(r.key,r.vars);
}

function acctNow(){return acct&&acct.provider===provider?acct:null;}

function apiOn(){
var a=acctNow();
return !brainOf(provider,data&&data.plan)&&isApi(provider)&&!!(a&&a.kind==="api"&&a.accounts&&a.accounts.length);
}
function paintApiRing(btn){
var b=(acctNow()||{}).balance||{},km=keyMeter(b),n=data&&data.nguong;
var lv=b.empty||(b.remaining !=null&&b.remaining <=0&&!b.free_tier)?"bad"
:km?level(km.pct,n&&n.canh_bao,n&&n.sat):"none";
btn.dataset.muc=lv;
var fg=btn.querySelector(".lim-fg");
if(fg)fg.setAttribute("stroke-dasharray",(km?Math.max(3,km.pct):lv==="bad"?100:0)+ " 100");
btn.title=tw("lim.title_api");
btn.setAttribute("aria-label",btn.title);
}

function paintRing(){
var btn=$("limitBtn");
if(!btn)return;
var c=cur(),on=!!c.brain||apiOn();
btn.hidden=!on;


if(btn.parentElement)btn.parentElement.classList.toggle("has-ring",on);
if(!on){closePop();return;}
if(!c.brain){paintApiRing(btn);if(popOpen())paintPop();return;}
var n=data&&data.nguong,d=c.d;

var own=d&&d.het&&!c.het&&d.meter_muc;
var pct=d?(own?d.meter_max:d.max):0;
var lv=d?((own?d.meter_muc:d.muc)||level(pct,n&&n.canh_bao,n&&n.sat)):"none";
btn.dataset.muc=lv;
var fg=btn.querySelector(".lim-fg");
if(fg)fg.setAttribute("stroke-dasharray",Math.max(d?3:0,Math.min(100,pct))+ " 100");
var lines=[tw("lim.title")];
if(c.het)lines.push(tw("lim.het_short"));
if(d&&d.five_hour)lines.push(tw("lim.session")+ ": " + d.five_hour.pct + "%");
if(d&&d.seven_day)lines.push(tw("lim.week")+ ": " + d.seven_day.pct + "%");
if(!d)lines.push(tw(c.brain==="grok"||c.brain==="agy"?"lim.no_meter":"lim.none_short"));
btn.title=lines.join("\n");
btn.setAttribute("aria-label",lines.join(", "));
if(popOpen())paintPop();
}

function row(w,n){
if(!w)return "";
var lv=level(w.pct,n&&n.canh_bao,n&&n.sat);
var rs=resetText(w);
return '<div class="lim-row"><div class="lim-row-h"><span class="lim-name"></span>' +
'<span class="lim-pct lim-' + lv + '"></span></div>' +
'<div class="lim-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + w.pct + '">' +
'<i class="lim-' + lv + '" style="width:' + Math.min(100,w.pct)+ '%"></i></div>' +
(rs?'<div class="lim-reset"></div>':"")+ "</div>";
}

function ctx(){
return{provider:provider,acct:acctNow(),nguong:data&&data.nguong,API:API,tw:tw,
level:level,keyMeter:keyMeter,popOpen:popOpen,repaint:paintPop,close:closePop,

reload:function(){return fetchAcct(true).then(function(){return BRAIN[provider]?refresh(true,true):null;});}};
}
function loadAccountPart(){
if(!window.JavisNapCham)return;
window.JavisNapCham.cho("planacct").then(function(){if(window.JavisPlanAccount&&popOpen())paintPop();});
}
function paintPop(){
var pop=$("limitPop");
if(!pop)return;
var PA=window.JavisPlanAccount;
if(!PA)loadAccountPart();
if(cur().brain)paintPlan(pop);
else if(PA)PA.paintApi(pop,ctx());
else pop.innerHTML="";
if(PA)PA.mount(pop,ctx());
}
function paintPlan(pop){
var c=cur(),d=c.d,n=data&&data.nguong;
var meter=d&&(d.five_hour||d.seven_day);
pop.innerHTML='<div class="lim-head"><span class="lim-h"></span><span class="lim-who"></span></div>' +
(c.het?'<div class="lim-het"><p class="lim-het-h"></p><p class="lim-het-r"></p></div>':"")+
(d&&d.het&&!c.het?'<p class="lim-het-o"></p>':"")+
(meter?row(d.five_hour,n)+ row(d.seven_day,n)+ '<p class="lim-at"></p>':"")+
(!meter?'<p class="lim-none"></p>':"");
pop.querySelector(".lim-h").textContent=tw("lim.title");
pop.querySelector(".lim-who").textContent=whoText(c.brain,names[c.brain]||"");
if(d&&d.het){
var hAt=new Date(d.het.at*1000).toLocaleTimeString(LOC(),{hour:"2-digit",minute:"2-digit"});
if(c.het){
pop.querySelector(".lim-het-h").textContent=tw("lim.het",{time:hAt});
pop.querySelector(".lim-het-r").textContent=d.het.reset?resetText({resets_at:d.het.reset})
:tw("lim.het_no_reset",{brand:BRAND[c.brain]});
}else{
pop.querySelector(".lim-het-o").textContent=tw("lim.het_other",{model:d.het.model,time:hAt});
}
}
if(!meter){

pop.querySelector(".lim-none").textContent=tw(NONE_KEY[c.brain]);
return;
}
var rows=pop.querySelectorAll(".lim-row"),ws=[],labels=[];
if(d.five_hour){ws.push(d.five_hour);labels.push(tw("lim.session"));}
if(d.seven_day){ws.push(d.seven_day);labels.push(tw("lim.week"));}


var inSheet=!!(pop.closest&&pop.closest(".cp-sheet.is-open"));
rows.forEach(function(r,i){
r.querySelector(".lim-name").textContent=labels[i];
var pctEl=r.querySelector(".lim-pct"),used=tw("lim.used",{n:ws[i].pct});
pctEl.textContent=inSheet?ws[i].pct + "%":used;
if(inSheet){pctEl.title=used;pctEl.setAttribute("aria-label",used);}
var rs=r.querySelector(".lim-reset");
if(rs)rs.textContent=resetText(ws[i]);
});
var at=new Date((d.at||0)*1000);
pop.querySelector(".lim-at").textContent=tw("lim.at",{time:at.toLocaleTimeString(LOC(),{hour:"2-digit",minute:"2-digit"})+
(Date.now()- at.getTime()> 86400000?" " + at.toLocaleDateString(LOC()):"")});
}

function fetchAcct(force){
var p=provider;
if(!p||!(BRAIN[p]||isApi(p)))return Promise.resolve(null);

if(acctBusy)return force?acctBusy.then(function(){return fetchAcct(true);}):acctBusy;
if(!force&&acct&&acct.provider===p&&Date.now()- acctAt < 15000)return Promise.resolve(acct);
acctBusy=fetch("/plan-limits/account?provider=" + encodeURIComponent(p)).then(function(r){
return r.ok?r.json():null;
}).then(function(d){
if(d&&d.ok){acct=d;acctAt=Date.now();}
return acct;
}).catch(function(){return acct;}).then(function(d){
acctBusy=null;
if(provider !==p)return fetchAcct(true);
paintRing();
return d;
});
return acctBusy;
}

function onAcctClick(e){var PA=window.JavisPlanAccount;return !!(PA&&PA.click(e,ctx()));}
function resetAcct(){var PA=window.JavisPlanAccount;if(PA)PA.reset();}

function popOpen(){var p=$("limitPop");return !!(p&&!p.hidden);}
function closePop(){
var p=$("limitPop"),b=$("limitBtn");
resetAcct();
if(p)p.hidden=true;
if(b)b.setAttribute("aria-expanded","false");
}
function openPop(){
var p=$("limitPop"),b=$("limitBtn");
if(!p||!b)return;
try{if(window.JavisModelBar&&window.JavisModelBar.closeAll)window.JavisModelBar.closeAll();}catch(e){}
p.hidden=false;
b.setAttribute("aria-expanded","true");
paintPop();
fetchAcct(true);
var card=p.offsetParent;
var maxLeft=card?Math.max(8,card.clientWidth - p.offsetWidth - 8):8;
p.style.left=Math.min(b.offsetLeft,maxLeft)+ "px";
refresh(true,true);
}


function showInSheet(){
var p=$("limitPop"),b=$("limitBtn");
if(!p||!(cur().brain||apiOn()))return false;
p.hidden=false;
p.style.left="";
if(b)b.setAttribute("aria-expanded","true");
paintPop();
refresh(true,true);
fetchAcct(true);
return true;
}

function sheetOwns(){
try{return !!(window.JavisModelBar&&window.JavisModelBar.sheetOwns&&window.JavisModelBar.sheetOwns());}catch(e){return false;}
}


function refresh(force,withNames){
if(busy)return busy;
if(!force&&Date.now()- lastFetch < 15000)return Promise.resolve(data);
busy=fetch("/plan-limits" +(withNames?"?goi=1":"")).then(function(r){return r.ok?r.json():null;}).then(function(d){
if(d)data=d;
if(d&&d.ten_goi)Object.keys(d.ten_goi).forEach(function(k){if(d.ten_goi[k])names[k]=d.ten_goi[k];});
lastFetch=Date.now();
paintRing();
return data;
}).catch(function(){return data;}).then(function(d){busy=null;return d;});
return busy;
}


function setProvider(p,m){
var changed=(p||"")!==provider||(m||"")!==model;
provider=p||"";
model=m||"";
if(changed)resetAcct();
paintRing();
if(BRAIN[provider]&&(!data||changed))refresh(true);
if(BRAIN[provider]||isApi(provider))fetchAcct(changed);
}

document.addEventListener("click",function(e){
if(popOpen()&&onAcctClick(e))return;
if(sheetOwns())return;
if(e.target.closest&&e.target.closest("#limitBtn")){popOpen()?closePop():openPop();return;}
if(popOpen()&&!(e.target.closest&&e.target.closest("#limitPop")))closePop();
});
document.addEventListener("keydown",function(e){
if(e.key==="Escape"&&popOpen()&&!sheetOwns()){closePop();var b=$("limitBtn");if(b)b.focus();}
});

window.addEventListener("javis:i18n",paintRing);

api.setProvider=setProvider;
api.refresh=function(){return refresh(true);};
api.close=closePop;
api.showInSheet=showInSheet;

api.titleKey=function(){return cur().brain?"lim.title":"lim.title_api";};

api.load=function(){return refresh(false);};
api.data=function(){return data;};
api.resetText=resetText;
api.BRAND=BRAND;
window.JavisPlanLimit=api;
})();
