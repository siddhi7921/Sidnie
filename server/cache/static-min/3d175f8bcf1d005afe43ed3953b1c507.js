


(function(){
"use strict";



const EFFORT=[["off","models.r_off"],["low","models.r_low"],["medium","models.r_med"],
["high","models.r_high"],["xhigh","models.r_xhigh"],["ultra","models.r_ultra"]];

const EFF_KEY={off:"eff.off",low:"eff.low",medium:"eff.medium",high:"eff.high",xhigh:"eff.xhigh",ultra:"eff.ultra"};



function fastNote(provider,model){
const m=String(model||"").toLowerCase();


const opusOk=!m||m==="opus"|| /opus-(?:5-5|4-8|5)(?=$|-\d{8}(?!\d)|[^-\d.])/.test(m);
if(provider==="anthropic-cli")return opusOk?{supported:true,note:"fast.claude"}:{supported:false,note:"fast.model_none"};
if(provider==="anthropic-api")return opusOk?{supported:true,note:"fast.api"}:{supported:false,note:"fast.model_none"};
if(provider==="openai-oauth")return{supported:true,note:"fast.codex"};
if(provider==="openai"||provider==="openrouter"||provider==="gemini")return{supported:true,note:"fast.api"};
return{supported:false,note:"fast.none"};
}

let state={providers:[],main:{provider:"",model:""},reasoning:"high",fast:false,defaults:{}};
let agentEff=null;
let sessionPin=null;
let pinBroken=false;
let pinLimited=0;
let pinSid=null;

let pinSource="";
let pinRevision=0;
const pinWrites=new Map();
let routePreview=null;
let pendingBrain="";
let pendingPin=null;

let sessionEff=null;
let pendingEff=null;

let route=null;
let routeTimer=null;
const lastRoute={};
let expanded=null;
let filter="";

const short=(m)=>(m||"").split("/").pop().replace(/^(claude-|gpt-)/,"").slice(0,26)||window.t("models.mp_default");
const provShort=(lbl)=>(lbl||"").split(" ")[0];



const chipLabel=(eff,p)=>(eff.model?prettyModel(eff.model)
:(state.defaults||{})[eff.provider]?prettyModel(state.defaults[eff.provider]):(p?provShort(p.label):"Model"));
const defText=(pid)=>(state.defaults||{})[pid]?window.t("models.mp_default_is",{m:state.defaults[pid]})
:["anthropic-cli","openai-oauth","grok-cli","antigravity-cli"].indexOf(pid)>=0
?window.t("models.mp_default_cli"):window.t("models.mp_default");


function prettyModel(id){
let n=String(id||"").split("/").pop().replace(/[-@]\d{8}$/,"").replace(/^claude-/,"");
const fam= /^(opus|sonnet|haiku|fable)((?:-\d{1,2})*)(.*)$/i.exec(n);
if(fam){
const ver=fam[2]?" " + fam[2].slice(1).split("-").join("."):"";
return(fam[1][0].toUpperCase()+ fam[1].slice(1).toLowerCase()+ ver + fam[3].replace(/-/g," ")).trim();
}
if(/^gpt-/i.test(n))return("GPT-" + n.slice(4)).replace(/-(?=[a-z])/g," ").replace(/^GPT /,"GPT-");
n=n.replace(/-/g," ").replace(/:/g," ");
return n?n[0].toUpperCase()+ n.slice(1):n;
}
const $=(id)=> document.getElementById(id);
const curSid=()=>{try{return(window.JavisSessions&&window.JavisSessions.current())||null;}catch(e){return null;}};
const curBrain=()=>{try{return(window.JavisSessions&&window.JavisSessions.brain())||"";}catch(e){return "";}};

const effective=()=> sessionPin||pendingPin||state.main;



const shown=()=>(route&&route.fallback?{provider:route.provider,model:route.model||""}:effective());


const onFallback=()=> !!(route&&route.fallback&&route.reasoning);

const shownEffort=()=>(onFallback()?route.reasoning:sessionEff||pendingEff
||(agentEff?agentEff.level:state.reasoning));

async function saveModel(patch){
const fd=new FormData();
fd.append("section","model");
fd.append("data",JSON.stringify(patch));
try{await fetch("/settings",{method:"POST",body:fd});}catch(e){}
}

async function pinEffort(sid,level){
const fd=new FormData();
fd.append("level",level||"");
fd.append("brain",curBrain());
try{await fetch(`/sessions/${encodeURIComponent(sid)}/reasoning`,{method:"POST",body:fd});}catch(e){}
}

function pinToSession(sid,prov,model,automatic,preview){
const fd=new FormData();
fd.append("brain",curBrain());
if(automatic)fd.append("automatic","1");

const save=async()=>{
try{
if(preview){
const suggestion=await preview;
if(!suggestion||!suggestion.preferred)return true;
prov=suggestion.provider;
model=suggestion.model;
if(curSid()===sid&&pinWrites.get(sid)===write){
sessionPin={provider:prov,model};
pinSid=sid;
setRoute(suggestion);
renderBar();
}
}
fd.append("provider",prov);
fd.append("model",model||"");
const r=await fetch(`/sessions/${encodeURIComponent(sid)}/model`,{method:"POST",body:fd});
return r.ok;
}catch(e){return false;}
};
const previous=pinWrites.get(sid);
const write=previous?previous.then(save):save();
pinWrites.set(sid,write);
write.then(()=>{if(pinWrites.get(sid)===write)pinWrites.delete(sid);});
return write;
}



const CORE_EVENT="javis:core-model";
function coreChanged(){
if(!(agentEff&&agentEff.slug==="javis-core"))return;
try{window.dispatchEvent(new CustomEvent(CORE_EVENT,{detail:{from:"chat"}}));}catch(e){}
}

async function loadState(){
try{
const s=await(await fetch("/settings")).json();
const m=s.model||{};
state.providers=m.providers||[];
state.main=m.main||{provider:"anthropic-cli",model:""};
state.reasoning=m.reasoning||"high";
state.fast=m.fast===true;
state.defaults=(m.routing||{}).defaults||{};
}catch(e){}
}

async function loadSessionPin(){
const sid=curSid();
const revision=++pinRevision;
pinSid=sid;
if(!sid){
if(pendingBrain !==curBrain()){pendingPin=null;pendingEff=null;}
pendingBrain=curBrain();
sessionPin=null;pinBroken=false;pinLimited=0;agentEff=null;pinSource="";sessionEff=null;
await refreshRoute();
return;
}
pendingPin=null;pendingEff=null;
try{
if(pinWrites.has(sid))await pinWrites.get(sid);
if(revision !==pinRevision||sid !==curSid())return;
const r=await fetch(`/sessions/${encodeURIComponent(sid)}/meta`);
const d=r.ok?await r.json():null;
if(pinSid !==sid||revision !==pinRevision||curSid()!==sid)return;
setRoute((d&&d.route)||null);


pinBroken=!!(d&&d.pinned_provider&&d.pin_ok===false);
pinLimited=(d&&d.pin_limited_until)||0;


agentEff=d&&d.agent_slug?{slug:d.agent_slug,level:d.agent_reasoning||"medium",
pinned:!!d.agent_reasoning_pinned}:null;
pinSource=(d&&d.pin_source)||"";
sessionEff=(d&&d.pinned_reasoning)||null;
sessionPin=(d&&d.pinned_provider&&!pinBroken)
?{provider:d.pinned_provider,model:d.pinned_model||""}:null;
}catch(e){if(pinSid===sid&&revision===pinRevision){sessionPin=null;pinBroken=false;pinLimited=0;agentEff=null;pinSource="";sessionEff=null;setRoute(null);}}
}




function setRoute(r){
route=r&&r.provider?r:null;
if(routeTimer){clearTimeout(routeTimer);routeTimer=null;}
const until=route&&route.fallback?Number(route.until||0):0;
const wait=until?until*1000 - Date.now()+ 5000:0;
if(wait > 0&&wait < 6*3600*1000){
routeTimer=setTimeout(async()=>{routeTimer=null;await refreshRoute();renderBar();},wait);
}
}


async function refreshRoute(){
const sid=curSid(),brain=curBrain(),revision=pinRevision;
if(sid&&pinWrites.has(sid))return;
if(!sid&&pendingPin&&!pendingPin.automatic)return;
try{
const url=sid?`/sessions/${encodeURIComponent(sid)}/meta`:"/chat/route" +(brain?"?brain=" + encodeURIComponent(brain):"");
const read=fetch(url).then(r=> r.ok?r.json():null).catch(()=> null);
if(!sid)routePreview={brain,read};
const d=await read;
if(routePreview&&routePreview.read===read)routePreview=null;
if(curSid()!==sid||brain !==curBrain()||revision !==pinRevision)return;
if(!sid){
pendingPin=d&&d.preferred?{provider:d.provider,model:d.model||"",automatic:true}:null;
pendingBrain=brain;
}
setRoute(sid?(d&&d.route):d);
}catch(e){}
}

function hhmm(epoch){
const d=new Date(Number(epoch)*1000);
if(isNaN(d.getTime()))return "";
const p2=(n)=> String(n).padStart(2,"0");
const t=p2(d.getHours())+ ":" + p2(d.getMinutes());
return d.toDateString()===new Date().toDateString()?t:p2(d.getDate())+ "/" + p2(d.getMonth()+ 1)+ " " + t;
}

function fallbackTitle(r,selP,runP){
const why=r.reason==="quota"
?(r.until?window.t("mpick.route_quota_until",{time:hhmm(r.until)}):window.t("mpick.route_quota"))
:r.reason==="signin"?window.t("mpick.route_signin"):window.t("mpick.route_unavailable");
const sel=(selP?selP.label:r.selected_name||r.selected_provider)+ " · "
+(r.selected_model||defText(r.selected_provider));
const run=(runP?runP.label:r.name||r.provider)+ " · " +(r.model||defText(r.provider));
return window.t("mpick.route_chosen",{model:sel,why:why})+ "\n" + window.t("mpick.route_running",{model:run});
}


function routeLine(sid,d){
const prev=lastRoute[sid];
lastRoute[sid]={provider:d.provider,fallback:!!d.fallback};
if(d.rerouted)return "";
if(d.fallback)return prev&&prev.fallback&&prev.provider===d.provider?"":(d.content||"");
return prev&&prev.fallback?window.t("mpick.route_back",{nha:d.name||d.provider}):"";
}


function routeTags(pid){
let h="";
if(route&&route.limited&&route.limited[pid]){
h +=' <span class="mb-tag is-limited" title="' + escAttr(route.limited[pid]?window.t("mpick.route_quota_until",
{time:hhmm(route.limited[pid])}):"")+ '">' + escAttr(window.t("mpick.tag_limited"))+ "</span>";
}

if(route&&Array.isArray(route.signed_out)&&route.signed_out.indexOf(pid)>=0){
h +=' <span class="mb-tag is-limited" title="' + escAttr(window.t("mpick.tag_signed_out_tip"))+ '">'
+ escAttr(window.t("mpick.tag_signed_out"))+ "</span>";
}
if(route&&route.fallback&&route.provider===pid){
h +=' <span class="mb-tag is-running">' + escAttr(window.t("mpick.tag_running"))+ "</span>";
}
return h;
}
const escAttr=(s)=> String(s==null?"":s).replace(/[&<>"']/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);


function renderBar(){
window.JavisExecution?.check();
const eff=effective();
const p=state.providers.find((x)=> x.id===eff.provider);
const mt=$("mbModelTxt");


const fb=route&&route.fallback?route:null;
const runP=fb?state.providers.find((x)=> x.id===fb.provider):null;
if(mt){


mt.textContent=fb?chipLabel({provider:fb.provider,model:fb.model},runP):chipLabel(eff,p);
mt.title=fb?fallbackTitle(fb,state.providers.find((x)=> x.id===fb.selected_provider),runP)
:(p?p.label + " · " +(eff.model||defText(eff.provider))+ "\n":"")+(sessionPin
?window.t(agentEff&&agentEff.slug==="javis-core"?"mpick.core_pin_title"
:agentEff&&pinSource==="agent_chat"?"mpick.agent_chat_pin_title"
:agentEff&&pinSource==="agent"?"mpick.agent_model_title":"mpick.pin_title")
:pendingPin?window.t(pendingPin.automatic?"mpick.frequent":"mpick.pin_title")
:pinBroken
?window.t(pinLimited?"mpick.pin_limited_title":"mpick.pin_broken_title")
:window.t("mpick.follow_default"));


const chip=$("mbOpen");
if(chip){
chip.classList.toggle("is-pinned",!!sessionPin);
chip.classList.toggle("is-pin-broken",pinBroken&&!fb);
chip.classList.toggle("is-fallback",!!fb);
let pin=chip.querySelector(".mb-pin");
if(!pin){
pin=document.createElement("span");
pin.className="mb-pin";
pin.setAttribute("aria-hidden","true");
pin.innerHTML=typeof ic==="function"?ic("pin"):"";
chip.insertBefore(pin,chip.querySelector(".mb-caret"));
}
pin.hidden=!(sessionPin||pinBroken);
chip.setAttribute("aria-label",mt.textContent
+(fb?", " + window.t("mpick.fallback_aria",{nha:fb.selected_name||fb.selected_provider}):"")
+(sessionPin?", " + window.t("mpick.pin"):pinBroken?", " + window.t("mpick.pin_broken"):""));
}
}
const eb=$("effTxt");
if(eb){

const effM=shown();
const own=window.JavisEffortSlider&&window.JavisEffortSlider.isLocked(effM.provider,effM.model)
?window.JavisEffortSlider.lockedLevel(effM.model):"";
const lvl=shownEffort();
eb.textContent=window.t(EFF_KEY[own||(EFFORT.find((e)=> e[0]===lvl)||EFFORT[0])[0]]);
const effB=$("effBtn");
if(effB)effB.title=agentEff?window.t("mpick.eff_agent")
:onFallback()?window.t("mpick.eff_fallback",{nha:route.name||route.provider}):"";
}
renderFast();
}



function fastTitle(on){
const eff=shown();
const n=fastNote(eff.provider,eff.model);

const st=fastStates[eff.provider];
const key=n.supported&&on?fastStateKey(st):"";
return "Fast mode\n" + window.t(n.note)+(key?"\n" + window.t(key,{reason:(st&&st.reason)||""}):"");
}
function renderFast(){
const eff=shown();
const on=fastNote(eff.provider,eff.model).supported&&state.fast;
const fi=$("effFast");
if(fi)fi.hidden=!on;
if(effSlider&&effSlider.refreshFast)effSlider.refreshFast();
try{if(window.JavisPlanLimit)window.JavisPlanLimit.setProvider(eff.provider,eff.model);}catch(e){}
}


function fastStateKey(st){
const s=st&&st.state;
if(s==="cooldown")return "fast.state_cooldown";
if(s==="fallback")return "fast.state_fallback";

if(s==="off"&&st.reason)return st.reason==="out_of_credits"?"fast.state_credits":"fast.state_off";
return "";
}

let fastStates={};

async function refreshFastState(){
try{
const r=await fetch("/model/fast-state");
const d=r.ok?await r.json():null;
fastStates=(d&&d.states)||{};
}catch(e){}
renderFast();
}


const camUng=()=>{try{return window.matchMedia("(pointer: coarse)").matches;}catch(e){return false;}};
let luotVe=0;

async function renderPop(){
const pop=$("mbPop");
if(!pop)return;
if(expanded==null)expanded=shown().provider||state.main.provider||"anthropic-cli";
const luot=++luotVe;


const o={


providers:state.providers,
expanded,filter,
selected:shown(),
searchId:"mbSearch",
short,
mark:(p)=>(p.is_main?" " + ic("check",{cls:"ic-ok"}):"")+ routeTags(p.id),
noWait:true,
connectedOnly:true,
};
let html=await window.JavisModelList.render(o);
if(luot !==luotVe||pop.hidden)return;


if(agentEff&&(pinBroken||(agentEff.slug==="javis-core"?sessionPin
:(sessionPin&&(pinSource==="window"||pinSource==="agent_chat"))||sessionEff||agentEff.pinned))){
html='<button type="button" class="mb-follow">' +(typeof ic==="function"?ic("rotate-cw"):"")+ " " +
window.t(agentEff.slug==="javis-core"?"mpick.follow_main":"mpick.follow_agent")+ "</button>" + html;
}



const dangGo=document.activeElement&&document.activeElement.id==="mbSearch";
pop.innerHTML=html;
const se=$("mbSearch");
if(se){
se.oninput=()=>{filter=se.value;renderPop();};
if(dangGo||!camUng()){se.focus();se.selectionStart=se.selectionEnd=se.value.length;}
}
if(o.cho.length){
await Promise.all(o.cho);
if(luot===luotVe&&!pop.hidden)renderPop();
}
}


function dropKeyboard(){
if(!camUng())return;
const a=document.activeElement;
if(a&&a !==document.body&&typeof a.blur==="function")a.blur();
}
function open(){
const pop=$("mbPop");
if(!pop)return;
if(sheetMode()){sheetOpen("model");return;}
effClose();closePlus();closeLimit();
dropKeyboard();
pop.hidden=false;renderPop();


const btn=$("mbOpen"),card=pop.offsetParent;
const maxLeft=card?Math.max(8,card.clientWidth - pop.offsetWidth - 8):8;
pop.style.left=(btn?Math.min(btn.offsetLeft,maxLeft):8)+ "px";
}
function close(){
if(sheetIsOpen()){sheetClose();return;}
const pop=$("mbPop");if(pop)pop.hidden=true;
}
function isOpen(){const pop=$("mbPop");return pop&&!pop.hidden;}



async function saveEffort(v){
if(onFallback()){
const pid=route.provider;
route.reasoning=v;renderBar();
await saveModel({profile:{provider:pid,reasoning:v}});
await loadState();renderBar();
return;
}

const sid=curSid();
if(sid){sessionEff=v;pendingEff=null;renderBar();await pinEffort(sid,v);}
else{pendingEff=v;renderBar();}
}


let effSlider=null;

function effMount(){
const pop=$("effPop"),btn=$("effBtn");
if(!pop||!window.JavisEffortSlider)return false;
if(effSlider){effSlider.destroy();effSlider=null;}
const eff=shown();
pop.hidden=false;
pop.style.left="";
const locked=window.JavisEffortSlider.isLocked(eff.provider,eff.model);
if(btn)btn.setAttribute("aria-expanded","true");
const fn=fastNote(eff.provider,eff.model);
effSlider=window.JavisEffortSlider.mount(pop,{
value:shownEffort(),
fast:{
supported:fn.supported,on:state.fast,title:fastTitle,
onHover:()=>{if(state.fast)refreshFastState();},
onToggle:async(on)=>{state.fast=on;renderFast();await saveModel({fast:state.fast});},
},
locked:locked,
lockedValue:locked?window.JavisEffortSlider.lockedLevel(eff.model):"",
onChange:saveEffort,
});
return true;
}
function effOpen(){
const pop=$("effPop"),btn=$("effBtn");
if(sheetMode()){sheetOpen("eff");return;}
close();closePlus();closeLimit();
if(!effMount())return;


const card=pop.offsetParent;
const maxLeft=card?Math.max(8,card.clientWidth - pop.offsetWidth - 8):8;
pop.style.left=(btn?Math.min(btn.offsetLeft,maxLeft):8)+ "px";
if(effSlider.focus)effSlider.focus();
}
function effUnmount(){
const pop=$("effPop"),btn=$("effBtn");
if(effSlider){effSlider.destroy();effSlider=null;}
if(pop)pop.hidden=true;
if(btn)btn.setAttribute("aria-expanded","false");
}
function effClose(){
if(sheetIsOpen()){sheetClose();return;}
effUnmount();
}
function effIsOpen(){const pop=$("effPop");return pop&&!pop.hidden;}






const sheetMq=(()=>{try{return window.matchMedia("(max-width: 860px)");}catch(e){return null;}})();
const sheetMode=()=> !!(sheetMq&&sheetMq.matches&&$("cpSheet"));
const sheetIsOpen=()=>{const s=$("cpSheet");return !!(s&&s.classList.contains("is-open"));};
const SHEET_CHIPS=["mbOpen","effBtn","limitBtn"];
let sheetHome=null;


const SHEET_TITLE={model:"cps.model",eff:"eff.title",limit:"lim.title"};
let sheetPart="";
function sheetOpen(part){
const s=$("cpSheet"),pop=$("mbPop"),card=$("cpSheetCard");
if(!s||!pop||sheetIsOpen())return;
part=SHEET_TITLE[part]?part:"model";
closePlus();
dropKeyboard();


sheetHome={parent:s.parentNode,next:s.nextSibling};
document.body.appendChild(s);
s.classList.add("is-open");
s.dataset.part=part;
sheetPart=part;
const ttl=$("cpSheetTitle");

let ttlKey=SHEET_TITLE[part];
try{if(part==="limit"&&window.JavisPlanLimit&&window.JavisPlanLimit.titleKey)ttlKey=window.JavisPlanLimit.titleKey();}catch(e){}
if(ttl)ttl.textContent=window.t(ttlKey);
if(card){
card.setAttribute("role","dialog");
card.setAttribute("aria-modal","true");
card.setAttribute("aria-labelledby","cpSheetTitle");
card.style.transform="";
}
if(part==="model"){
pop.hidden=false;

renderPop().then(()=>{
const cur=sheetIsOpen()&&pop.querySelector(".mb-item.cur");
if(cur)pop.scrollTop=Math.max(0,cur.offsetTop - pop.offsetTop -(pop.clientHeight - cur.offsetHeight) / 2);
}).catch(()=>{});
}else if(part==="eff")effMount();
else{try{if(window.JavisPlanLimit&&window.JavisPlanLimit.showInSheet)window.JavisPlanLimit.showInSheet();}catch(e){}}
const chip=$(SHEET_CHIPS[["model","eff","limit"].indexOf(part)]);
if(chip)chip.setAttribute("aria-expanded","true");
const x=$("cpSheetClose");
if(x&&!camUng()){try{x.focus({preventScroll:true});}catch(e){}}
}
function sheetClose(){
const s=$("cpSheet"),pop=$("mbPop"),card=$("cpSheetCard");
if(!s||!sheetIsOpen())return;
s.classList.remove("is-open");
if(pop)pop.hidden=true;
effUnmount();
closeLimit();
if(card){["role","aria-modal","aria-labelledby"].forEach((a)=> card.removeAttribute(a));card.style.transform="";}
SHEET_CHIPS.forEach((id)=>{const b=$(id);if(b)b.setAttribute("aria-expanded","false");});
if(sheetHome&&sheetHome.parent){
const next=sheetHome.next&&sheetHome.next.parentNode===sheetHome.parent?sheetHome.next:null;
sheetHome.parent.insertBefore(s,next);
}
sheetHome=null;
sheetPart="";
delete s.dataset.part;
filter="";
}

if(sheetMq){
const onMq=()=>{if(sheetIsOpen()&&!sheetMq.matches)sheetClose();};
if(sheetMq.addEventListener)sheetMq.addEventListener("change",onMq);else if(sheetMq.addListener)sheetMq.addListener(onMq);
}

(function(){
let y0=null,dy=0;
const end=(shut)=>{
const card=$("cpSheetCard");
y0=null;
if(card){card.classList.remove("is-dragging");card.style.transform="";}
if(shut)sheetClose();
};
document.addEventListener("pointerdown",(e)=>{
if(!sheetIsOpen()||!e.target.closest||!e.target.closest("#cpSheetHead")||e.target.closest("#cpSheetClose"))return;
y0=e.clientY;dy=0;
const card=$("cpSheetCard");if(card)card.classList.add("is-dragging");
});
document.addEventListener("pointermove",(e)=>{
if(y0==null)return;
dy=Math.max(0,e.clientY - y0);
const card=$("cpSheetCard");if(card)card.style.transform="translateY(" + dy + "px)";
});
document.addEventListener("pointerup",()=>{if(y0 !=null)end(dy > 70);});
document.addEventListener("pointercancel",()=>{if(y0 !=null)end(false);});
})();









const ANCHORED_POPS=["mbPop","effPop","limitPop","plusMenu"];
const POP_GAP=6;
const POP_MIN=160;




function placePops(){
const card=$("hudVoice"),row=$("cpRight"),under=$("cpUnder");
if(!card||!row||row.offsetParent !==card)return;
card.style.setProperty("--cp-pop-bottom",Math.max(POP_GAP,card.clientHeight - row.offsetTop + POP_GAP)+ "px");
const chips=under&&under.offsetParent===card?under:row;


let top=0;
const head=document.querySelector(".hud-top");
if(head){const r=head.getBoundingClientRect();if(r.height)top=r.bottom;}
for(let el=card.parentElement;el&&el !==document.body;el=el.parentElement){
const cs=getComputedStyle(el);
if(cs.overflowX !=="visible"||cs.overflowY !=="visible")top=Math.max(top,el.getBoundingClientRect().top);
}
const room=Math.floor(row.getBoundingClientRect().top - POP_GAP - top - 8);
card.style.setProperty("--cp-pop-room",Math.max(POP_MIN,room)+ "px");
card.style.setProperty("--cp-chip-pop-bottom",(card.clientHeight - chips.offsetTop + POP_GAP)+ "px");
const chipRoom=Math.floor(chips.getBoundingClientRect().top - POP_GAP - top - 8);
card.style.setProperty("--cp-chip-pop-room",Math.max(POP_MIN,chipRoom)+ "px");
}
const anyPopOpen=()=> ANCHORED_POPS.some((id)=>{const p=$(id);return !!(p&&!p.hidden);});
function watchPops(){
const card=$("hudVoice");
if(!card)return;

const mo=new MutationObserver(()=>{if(anyPopOpen())placePops();});
ANCHORED_POPS.forEach((id)=>{const p=$(id);if(p)mo.observe(p,{attributes:true,attributeFilter:["hidden"]});});

if(window.ResizeObserver)new ResizeObserver(()=>{if(anyPopOpen())placePops();}).observe(card);
window.addEventListener("resize",()=>{if(anyPopOpen())placePops();});
}
if(document.readyState !=="loading")watchPops();
else document.addEventListener("DOMContentLoaded",watchPops);


function closeLimit(){try{if(window.JavisPlanLimit)window.JavisPlanLimit.close();}catch(e){}}
function closePlus(){try{if(window.JavisComposerMenu)window.JavisComposerMenu.close();}catch(e){}}


async function chonModel(prov,model){
if(window.JavisExecution?.guard())return;
const sid=curSid();
++pinRevision;
setRoute(null);
if(sid){
sessionPin={provider:prov,model:model};
pinBroken=false;
pinSid=sid;

if(agentEff&&agentEff.slug !=="javis-core")pinSource="window";
renderBar();
const saved=await pinToSession(sid,prov,model);
if(sid !==curSid())return;
if(!saved){
await loadSessionPin();renderBar();
if(window.JavisAttach)window.JavisAttach.note(window.t("mpick.save_failed"));
return;
}
coreChanged();
}else{


pendingBrain=curBrain();
pendingPin={provider:prov,model:model};
sessionPin=null;
renderBar();
return;
}
await loadState();await refreshRoute();renderBar();

try{if(window.JavisPlanLimit)window.JavisPlanLimit.refresh();}catch(e){}

if(sheetIsOpen()&&sheetPart==="eff")effMount();
else if(effIsOpen()){effClose();effOpen();}
}




async function timModel(query){
const q=String(query||"").trim().toLowerCase();
if(!q)return{kind:"none"};
const nhaOk=state.providers.filter((p)=> p.configured);
const dem=await Promise.all(nhaOk.map(async(p)=>{
let ids=[];
try{ids=(window.JavisModelList?await window.JavisModelList.models(p.id):p.models)||[];}
catch(e){ids=p.models||[];}
return{p,ids:ids.map((m)=>(typeof m==="string"?m:(m&&(m.id||m.name))||"")).filter(Boolean)};
}));
const dung=[],gan=[];
dem.forEach(({p,ids})=> ids.forEach((id)=>{
const k=id.toLowerCase();
if(k===q)dung.push({prov:p.id,model:id,label:p.label});
else if(k.includes(q))gan.push({prov:p.id,model:id,label:p.label});
}));
const kq=dung.length?dung:gan;
if(kq.length===1)return{kind:"one",prov:kq[0].prov,model:kq[0].model,label:kq[0].label};
if(kq.length > 1)return{kind:"many",ds:kq.slice(0,6).map((x)=>(provShort(x.label)+ " " + x.model))};
return{kind:"none"};
}

document.addEventListener("click",async(e)=>{
if(sheetMode()||sheetIsOpen()){

const up=sheetIsOpen();
const chip=e.target.closest("#mbOpen, #effBtn, #limitBtn");
if(chip){up?sheetClose():sheetOpen(chip.id==="effBtn"?"eff":chip.id==="limitBtn"?"limit":"model");return;}
if(!up)return;
if(e.target.closest("#cpSheetClose")||!e.target.closest("#cpSheetCard")){sheetClose();return;}
if(!e.target.closest("#mbPop"))return;
}else{
if(e.target.closest("#mbOpen")){isOpen()?close():open();return;}
if(e.target.closest("#effBtn")){effIsOpen()?effClose():effOpen();return;}
if(!e.target.closest("#effPop")&&effIsOpen())effClose();
if(!e.target.closest("#mbPop")&&!e.target.closest("#mbOpen")){if(isOpen())close();return;}
}

const goto=e.target.closest("[data-goto]");
if(goto){
close();
try{if(window.Alpine)Alpine.store("nav").go(goto.dataset.goto);}catch(er){}
return;
}
if(e.target.closest(".mb-follow")){
const sid=curSid();
if(sid)await pinToSession(sid,"","");
coreChanged();
sessionPin=null;pinBroken=false;pinLimited=0;pendingPin=null;pinSource="";

await loadState();await loadSessionPin();renderBar();close();
return;
}
const item=e.target.closest(".mb-item");
if(item){
await chonModel(item.dataset.prov,item.dataset.model);
close();
return;
}
const prov=e.target.closest(".mb-prov");


if(prov&&prov.dataset.prov){
expanded=expanded===prov.dataset.prov?"":prov.dataset.prov;
renderPop();return;
}
});

document.addEventListener("keydown",(e)=>{
if(e.key !=="Escape")return;
if(sheetIsOpen()){
const m=$(SHEET_CHIPS[["model","eff","limit"].indexOf(sheetPart)]||"mbOpen");
sheetClose();if(m)m.focus();return;
}
if(isOpen())close();
if(effIsOpen()){effClose();const b=$("effBtn");if(b)b.focus();}
});

window.initModelBar=async function(){
await loadState();await loadSessionPin();renderBar();

try{const pid=state.main.provider;if(pid&&window.JavisModelList)window.JavisModelList.models(pid);}catch(e){}
};

window.JavisModelBar={
selection:()=>({...effective()}),
claimPending:function(sid){
const preview=routePreview&&routePreview.brain===curBrain()&&routePreview.read;
if(!sid||pendingBrain !==curBrain()||!(pendingPin||pendingEff||preview))return;
routePreview=null;
++pinRevision;
let saving=null;
if(pendingPin){
sessionPin=pendingPin;pinSid=sid;
saving=pinToSession(sid,pendingPin.provider,pendingPin.model,pendingPin.automatic);
pendingPin=null;
}else if(preview){
saving=pinToSession(sid,"","",true,preview);
}
if(pendingEff){sessionEff=pendingEff;pinEffort(sid,pendingEff);pendingEff=null;}
renderBar();
return saving;
},
pendingSave:sid=> pinWrites.get(sid),


open:function(){if(!$("mbPop"))return false;open();return true;},
chon:async function(query){
const r=await timModel(query);
if(r.kind==="one"){await chonModel(r.prov,r.model);return{kind:"one",label:provShort(r.label),model:r.model};}
return r;
},
fastNote:fastNote,
prettyModel:prettyModel,


noteRoute:function(sid,d){
if(!sid||!d||!d.provider)return "";
const line=routeLine(sid,d);
if(sid===curSid()){setRoute(d);renderBar();if(isOpen())renderPop();}
return line;
},
closeAll:function(){close();effClose();closePlus();},

sheetOwns:function(){return sheetMode()||sheetIsOpen();},
hienTai:function(){
const eff=shown();
const p=state.providers.find((x)=> x.id===eff.provider);
return{label:p?provShort(p.label):eff.provider,model:eff.model||""};
},

noteStamped:function(sid){
if(!sid||(sessionPin&&pinSid===sid))return;

if(agentEff&&agentEff.slug==="javis-core"&&pinSid===sid)return;
if(pendingPin)return;
sessionPin={provider:state.main.provider,model:state.main.model};
pinBroken=false;pinSid=sid;
renderBar();
},
};


window.addEventListener("javis:sessions-changed",async(e)=>{
if(e&&e.detail&&e.detail.reason==="new"){pendingPin=null;pendingEff=null;}
await loadSessionPin();renderBar();
});

window.addEventListener("javis:fast-changed",(e)=>{state.fast=!!(e.detail&&e.detail.on);renderFast();});

window.addEventListener(CORE_EVENT,async(e)=>{
if((e.detail||{}).from==="chat"||!(agentEff&&agentEff.slug==="javis-core"))return;
await loadSessionPin();renderBar();
});


window.addEventListener("javis:i18n",()=>{
renderBar();
if(isOpen())renderPop();
});

if(document.readyState !=="loading")window.initModelBar();
else document.addEventListener("DOMContentLoaded",()=> window.initModelBar());
})();
