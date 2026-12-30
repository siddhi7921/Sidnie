


















(function(root){
"use strict";

var MIN=8;
var INVITE="/invite";

function modeOf(pathname){
return String(pathname||"").replace(/\/+$/,"")===INVITE?"invite":"first";
}

function tokenOf(hash){
var h=String(hash||"").replace(/^#/,"");
return /^[A-Za-z0-9_-]{43}$/.test(h)?h:"";
}



function problem(current,pass,again,mode){
var asks=current !==null&&current !==undefined;
if(asks&&!String(current).trim())return mode==="change"?"macc.pw_err_current":"pw1.err_current";
var p=String(pass||"").trim();
if(!p)return "pw1.err_empty";
if(p.length < MIN)return "pw1.err_short";
if(p !==String(again||"").trim())return "pw1.err_mismatch";
if(asks&&mode !=="change"&&p===String(current).trim())return "pw1.err_same";
return "";
}

var api={modeOf:modeOf,tokenOf:tokenOf,problem:problem,MIN:MIN};
if(typeof module !=="undefined"&&module.exports)module.exports=api;
if(!root||typeof document==="undefined")return;

function t(key){return root.t?root.t(key):key;}




var STAMP="";
try{STAMP=(document.currentScript.src.match(/\?v=[\w.]+$/)||[""])[0];}catch(e){}
function leaveChats(){
if(root.JavisChatCache&&root.JavisChatCache.leave)return root.JavisChatCache.leave();
return new Promise(function(done){
var s=document.createElement("script");
s.src="/static/chat-cache.js" + STAMP;
s.onload=function(){
var kept=root.JavisChatCache;
Promise.resolve(kept&&kept.leave?kept.leave():null).then(done,done);
};
s.onerror=done;
document.head.appendChild(s);
});
}

var EYE='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
+ 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 '
+ '10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>';
var seq=0;
function el(tag,attrs,kids){
var n=document.createElement(tag);
Object.keys(attrs||{}).forEach(function(k){
if(k==="text")n.textContent=attrs[k];
else if(k==="i18n")n.setAttribute("data-i18n",attrs[k]);
else n.setAttribute(k,attrs[k]);
});
(kids||[]).forEach(function(c){if(c)n.appendChild(c);});
return n;
}
function field(id,labelKey,auto){
var input=el("input",{id:id,type:"password",autocomplete:auto,minlength:String(MIN),spellcheck:"false"});
return{wrap:el("label",{class:"sp-field",for:id},[el("span",{class:"sp-label",i18n:labelKey,text:t(labelKey)}),input]),
input:input};
}



function mount(host,opts){
opts=opts||{};
var loc=root.location||{};
var mode=opts.mode||modeOf(loc.pathname);
var token=opts.token||(mode==="invite"?tokenOf(loc.hash):"");



function cleanAddress(sent){
if(sent !==token||!root.history||!root.history.replaceState)return;
try{root.history.replaceState(null,"","/");}catch(e){}
}
var known=typeof opts.current==="string"&&opts.current?opts.current:null;
var askCurrent=(mode==="first"&&known===null)||mode==="change";
var change=mode==="change";
var n=++seq;
host.textContent="";
var cur=askCurrent?field("spCurrent" + n,change?"macc.pw_current":"pw1.current","current-password"):null;
var pass=field("spPass" + n,"pw1.new","new-password");
var again=field("spAgain" + n,"pw1.again","new-password");
var eye=el("button",{type:"button",class:"sp-eye","aria-pressed":"false","data-i18n-aria":"pw1.show",
"aria-label":t("pw1.show"),title:t("pw1.show"),"data-i18n-title":"pw1.show"});
eye.innerHTML=EYE;
pass.wrap.appendChild(eye);
var err=el("div",{class:"sp-err",role:"alert","aria-live":"polite"});

function say(key){
if(key)err.setAttribute("data-i18n",key);else err.removeAttribute("data-i18n");
err.textContent=key?t(key):"";
}
function sayText(text){err.removeAttribute("data-i18n");err.textContent=text||"";}
var submitKey=change?"macc.pw_title":mode==="invite"?"pw1.save":"pw1.submit";
var btn=el("button",{type:"submit",class:"sp-btn",i18n:submitKey,text:t(submitKey)});
var form=el("form",{class:"sp-card" +(change?" sp-compact":""),novalidate:""},[
change?null:el("div",{class:"sp-brand"},[el("img",{src:"/brand-logo",alt:""}),el("span",{text:"Javis"})]),
change?null:el("h1",{class:"sp-title",i18n:"pw1.title",text:t("pw1.title")}),
change?null:el("p",{class:"sp-lead",i18n:mode==="invite"?"pw1.lead_invite":"pw1.lead_first",
text:t(mode==="invite"?"pw1.lead_invite":"pw1.lead_first")}),
cur&&cur.wrap,pass.wrap,again.wrap,err,btn,
mode==="first"?el("button",{type:"button",class:"sp-out",i18n:"pw1.sign_out",text:t("pw1.sign_out")}):null,

mode==="invite"?el("a",{href:"/",class:"sp-out",i18n:"pw1.sign_in",text:t("pw1.sign_in")}):null,
]);
host.appendChild(form);
eye.addEventListener("mousedown",function(e){e.preventDefault();});
eye.addEventListener("click",function(){
var show=pass.input.type==="password";
[pass.input,again.input].forEach(function(i){i.type=show?"text":"password";});
eye.setAttribute("aria-pressed",show?"true":"false");
});
var out=mode==="first"&&form.querySelector(".sp-out");
if(out)out.addEventListener("click",function(){
fetch("/auth/logout",{method:"POST",credentials:"same-origin"}).catch(function(){})
.then(leaveChats).catch(function(){})
.then(function(){root.location.replace("/");});
});
form.addEventListener("input",function(){if(!form.classList.contains("sp-paused")&&usable())say("");});
function ready(text){
btn.disabled=false;
btn.textContent=t(submitKey);
if(text !==undefined)sayText(text);
}
function usable(){return mode !=="invite"||!!token;}

function drawLink(){
[pass.input,again.input,btn].forEach(function(x){x.disabled=!usable();});
say(usable()?"":"pw1.err_no_token");
}

function showName(user){
var go=el("a",{href:"/",class:"sp-btn",i18n:"pw1.enter",text:t("pw1.enter")});
go.addEventListener("click",function(e){e.preventDefault();root.location.replace("/");});
var done=el("div",{class:"sp-card"},[
el("div",{class:"sp-brand"},[el("img",{src:"/brand-logo",alt:""}),el("span",{text:"Javis"})]),
el("h1",{class:"sp-title",tabindex:"-1",i18n:"pw1.done_t",text:t("pw1.done_t")}),
el("p",{class:"sp-lead",i18n:"pw1.done_d",text:t("pw1.done_d")}),
el("dl",{class:"sp-know"},[
el("dt",{i18n:"pw1.done_name",text:t("pw1.done_name")}),el("dd",{text:user}),
el("dt",{i18n:"pw1.done_at",text:t("pw1.done_at")}),el("dd",{text:loc.host})]),
go]);
host.textContent="";
host.appendChild(done);
try{done.querySelector(".sp-title").focus();}catch(e){}
}
form.addEventListener("submit",function(e){
e.preventDefault();
if(form.classList.contains("sp-paused"))return;


if(mode==="invite"&&!token){say("pw1.err_no_token");return;}
var current=cur?cur.input.value:known;
var bad=problem(mode==="invite"?null:current,pass.input.value,again.input.value,mode);
if(bad){say(bad);return;}
btn.disabled=true;
btn.textContent=t("pw1.saving");
var sent=token;
var url=mode==="invite"?"/invite/redeem":"/me/password";
var body=mode==="invite"?{token:token,password:pass.input.value}
:{current_password:current,password:pass.input.value};
fetch(url,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},
body:JSON.stringify(body)})
.then(function(r){

return r.json().catch(function(){return{};}).then(function(d){
return r.status===401&&mode==="first"&&d&&d.auth_required?{error:t("app.login_cookie_lost")}:d;
});
})
.then(function(d){
if(d&&d.ok){
known=null;
if(mode==="invite")cleanAddress(sent);
if(mode==="invite"&&d.user)showName(d.user);
else if(opts.onDone){
[cur,pass,again].forEach(function(f){if(f)f.input.value="";});
ready();
opts.onDone();
}else root.location.replace("/");
return;
}
if(sent !==token)return;
if(d&&d.paused){

if(mode==="invite")cleanAddress(sent);
form.classList.add("sp-paused");
form.querySelectorAll("input, .sp-btn, .sp-eye").forEach(function(x){x.disabled=true;});
btn.textContent=t(submitKey);
sayText(d.error);
return;
}
ready((d&&d.error)||t(mode==="invite"?"pw1.err_link":"pw1.err_net"));
})
.catch(function(){if(sent===token)ready(t("pw1.err_net"));});
});
if(mode==="invite"){
drawLink();
if(opts.token===undefined)root.addEventListener("hashchange",function(){


if(!form.isConnected||form.classList.contains("sp-paused")){root.location.reload();return;}
token=tokenOf(root.location.hash);
ready();
drawLink();
});
}
if(!change)root.setTimeout(function(){try{(cur||pass).input.focus();}catch(e){}},0);
return form;
}



function showFirst(current){
var layer=document.getElementById("spLayer");
if(!layer){
layer=el("div",{id:"spLayer",class:"sp-page sp-layer"});
document.body.appendChild(layer);
}
mount(layer,{mode:"first",current:current,onDone:function(){root.location.reload();}});
return layer;
}

api.mount=mount;
api.showFirst=showFirst;
root.JavisSetPassword=api;


var host=document.getElementById("spHost");
if(host)mount(host,{});
})(typeof window !=="undefined"?window:null);
