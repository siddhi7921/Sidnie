

























(function(root){
"use strict";

var MEMBER_ROUTES=[

"GET /me/brains","GET /me/channel-links","POST /me/channel-link","POST /me/channel-links/remove",
"GET /me/prefs","POST /me/prefs","GET /me/teams","GET /me/teams/{team_id}/messages",
"POST /me/teams/{team_id}/messages","POST /me/teams/{team_id}/mute","POST /me/teams/{team_id}/read",
"GET /ui/plugin-menu","POST /upload","GET /upload/raw","GET /files/raw",
"GET /me/sessions","POST /me/sessions/new","GET /me/sessions/{session_id}","GET /me/sessions/{session_id}/messages",
"POST /me/sessions/{session_id}/rename","POST /me/sessions/{session_id}/delete","GET /me/inbox",
"POST /me/inbox/read","GET /app-version","GET /sw.js",
"POST /me/avatar","POST /me/avatar/remove","GET /accounts/{user_id}/avatar",
"POST /me/password","GET /me/background","POST /me/background/cancel","POST /me/background/switch",
"GET /me/customer-inbox","GET /me/customer-inbox/{conv_id}/messages","POST /me/customer-inbox/{conv_id}/reply",
"GET /me/ai-accounts","GET /me/models","POST /me/models","GET /plan-accounts/login-poll","POST /plan-accounts/login-cancel",
"POST /plan-accounts/login-code","POST /plan-accounts/login-start",
"GET /me/agents","POST /me/agents/delete","GET /me/channel-bots","POST /me/channel-bots/{bot_id}",

"GET /","GET /auth/status","POST /auth/logout","GET /brand-logo","GET /brand-icon","GET /brand-theme.css",
"GET /favicon.ico","GET /pet-icon","GET /health","GET /domain/auto",
];

var OPEN_PREFIXES=["/static/","/ext/","/.well-known/","/s/"];

function templateRe(tpl){
var src=String(tpl).replace(/[.*+?^$()|[\]\\]/g,"\\$&")
.replace(/\{[a-z_]+:path\}/g,".+")
.replace(/\{[a-z_]+\}/g,"[^/]+");
return new RegExp("^" + src + "$");
}
var COMPILED=MEMBER_ROUTES.map(function(k){
var i=k.indexOf(" ");
return{method:k.slice(0,i),re:templateRe(k.slice(i + 1))};
});


function routeOk(method,path){
var m=String(method||"GET").toUpperCase();
if(m==="HEAD")m="GET";
var p=String(path||"");
if(OPEN_PREFIXES.some(function(x){return p.indexOf(x)===0;}))return true;
return COMPILED.some(function(r){return r.method===m&&r.re.test(p);});
}

function modeOf(status){
var user=String((status&&status.user)||"");
var member=!!user&&user !=="owner"&&!!(status&&status.authed);
return{user:user,owner:!member,member:member};
}


function needsReload(hint,status){
return !!status&&typeof status==="object"&&modeOf(status).member !==!!hint;
}


function avatarUrl(u){
return typeof u==="string"&& /^\/accounts\/[a-z0-9][a-z0-9_-]{0,39}\/avatar\?v=[0-9a-f]{20}$/.test(u)?u:"";
}

var api={modeOf:modeOf,routeOk:routeOk,needsReload:needsReload,avatarUrl:avatarUrl,MEMBER_ROUTES:MEMBER_ROUTES,
OPEN_PREFIXES:OPEN_PREFIXES};
if(typeof module !=="undefined"&&module.exports)module.exports=api;
if(!root||typeof document==="undefined")return;

var hint=false,avatar="",fresh;
try{fresh=JSON.parse(document.getElementById("javis-fresh").textContent);hint=fresh.member===true;}catch(e){}
avatar=avatarUrl(fresh&&fresh.me_avatar);
var state={user:"",owner:!hint,member:hint};
var held=[];

function mark(){
try{document.documentElement.classList.toggle("is-member",state.member);}catch(e){}
}
function guardFetch(){
var real=root.fetch;
if(typeof real !=="function"||real.__memberGuard)return;
var guarded=function(input,init){
if(state.member){
try{
var url=new URL(typeof input==="string"?input:(input&&input.url)||String(input),location.href);
var method=(init&&init.method)||(input&&typeof input==="object"&&input.method)||"GET";
if(url.origin===location.origin&&!routeOk(method,url.pathname)){
if(held.length < 200)held.push(String(method).toUpperCase()+ " " + url.pathname);
return Promise.resolve(new Response(JSON.stringify({error:"forbidden",blocked:"access",need:"owner"}),
{status:403,headers:{"Content-Type":"application/json"}}));
}
}catch(e){}
}
return real.apply(this,arguments);
};
guarded.__memberGuard=true;
root.fetch=guarded;
}

api.avatar=function(){return avatar;};
api.setAvatar=function(u){avatar=avatarUrl(u);};
api.member=function(){return state.member;};
api.user=function(){return state.user;};

api.held=function(){return held.slice();};
if(hint){mark();guardFetch();}
var RELOAD_KEY="javis.account.reloaded";
function readStatus(){
return root.fetch?root.fetch("/auth/status",{credentials:"same-origin"})
.then(function(r){return r&&r.ok?r.json():null;})
.catch(function(){return null;}):Promise.resolve(null);
}

function reloadOnce(){
try{
var box=document.getElementById("chatInput");
if(box&&String(box.value||"").trim())return false;
var at=Number(sessionStorage.getItem(RELOAD_KEY)||0);
if(Date.now()- at < 60000)return false;
sessionStorage.setItem(RELOAD_KEY,String(Date.now()));
root.location.reload();
return true;
}catch(e){return false;}
}

function apply(s){
if(!s)return state;
if(needsReload(hint,s)&&reloadOnce())return state;
state=modeOf(s);
mark();
if(state.member)guardFetch();
return state;
}
function retry(n){
setTimeout(function(){
readStatus().then(function(s){if(s)apply(s);else if(n < 20)retry(n + 1);});
},Math.min(2000*Math.pow(2,n),30000));
}
api.ready=readStatus().then(function(s){
if(!s)retry(0);
return apply(s);
});
root.JavisAccount=api;
})(typeof window !=="undefined"?window:null);
