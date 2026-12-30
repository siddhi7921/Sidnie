
















(function(root){
"use strict";




function rowsOf(data){
data=data||{};
var out=[];
function add(what){
return function(x){
out.push({what:what,slug:x.slug,name:x.name||x.slug,role:x.role||"",del:!!x["delete"],
pending:!!x.pending,brain:x.brain_path||"",where:x.brain_name||""});
};
}
(data.agents||[]).forEach(add("agent"));
(data.workflows||[]).forEach(add("workflow"));
var many=out.some(function(r){return r.brain !==out[0].brain;});
if(!many)out.forEach(function(r){r.where="";});
return out;
}

function accountsLine(bot){
return((bot&&bot.accounts)||[]).map(function(a){return a.label||a.id;}).filter(Boolean).join(", ");
}

function agentChoices(bot){
var list=((bot&&bot.agents)||[]).map(function(a){return{slug:a.slug,name:a.name||a.slug};});
var cur=String((bot&&bot.agent_slug)||"");
if(cur&&!list.some(function(a){return a.slug===cur;}))list.unshift({slug:cur,name:cur,locked:true});
return list;
}

var api={rowsOf:rowsOf,accountsLine:accountsLine,agentChoices:agentChoices};
if(typeof module !=="undefined"&&module.exports)module.exports=api;
if(!root||typeof document==="undefined")return;

function t(key,vars){return root.t?root.t(key,vars):key;}
function esc(s){
return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
.replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}
function ic(name){try{return root.ic?root.ic(name):"";}catch(e){return "";}}
function toast(msg,bad){try{if(root.JavisToast)root.JavisToast(msg,bad);}catch(e){}}
async function call(url,body){
try{
var r=await fetch(url,body?{method:"POST",credentials:"same-origin",
headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{credentials:"same-origin"});
var d=await r.json().catch(function(){return{};});
return{ok:r.ok&&d&&d.ok !==false,status:r.status,data:d||{}};
}catch(e){return{ok:false,data:{}};}
}

function infoBody(text){
var I=root.JavisInfo;
return I?I.body(esc(text)):"";
}

function cardHead(icon,title,body){
var I=root.JavisInfo;
return '<div class="ma-card-h">' + ic(icon)+ '<div class="ma-nm">' + esc(title)+ "</div>" +
(I?I.btn(t("info.more")):"")+ "</div>" + body;
}


var A={host:null,rows:[],asking:"",busy:"",got:false,failed:false};

function agentRow(r,i){
var k=String(i),off=A.busy?" disabled":"";
var ask=A.asking===k
?'<div class="ma-pair mb-ask"><button type="button" class="ma-btn ghost" data-ano="1">' + esc(t("macc.cancel"))+
'</button><button type="button" class="ma-btn dan" data-ago="' + esc(k)+ '"' + off + ">" +
esc(t(r.what==="agent"?"mag.del_agent":"mag.del_workflow"))+ "</button></div>":"";
var chat=r.what==="agent"&&A.asking !==k
?'<button type="button" class="ma-btn ghost sm" data-achat="' + k + '" aria-label="' + esc(t("mag.chat"))+
'"' + off + ">" + ic("message-circle")+
"<span>" + esc(t("mag.chat"))+ "</span></button>":"";
var x=r.del&&A.asking !==k
?'<button type="button" class="mb-x" aria-label="' + esc(t(r.what==="agent"?"mag.del_agent":"mag.del_workflow"))+
'" data-ax="' + esc(k)+ '"' + off + ">" + ic("x")+ "</button>":"";
return '<div class="ma-row mb-row"><span class="mb-ic">' + ic(r.what==="agent"?"bot":"workflow")+
'</span><div class="ma-tx"><b>' + esc(r.name)+ "</b>" +(r.role?"<small>" + esc(r.role)+ "</small>":"")+
(r.where?"<small>Brain " + esc(r.where)+ "</small>":"")+(r.pending?'<small class="mg-wait">' + esc(t("mag.pending"))+ "</small>":"")+
"</div>" + chat + x + "</div>" + ask;
}
function drawAgents(){
if(!A.host)return;
if(!A.rows.length){
A.host.innerHTML='<section class="ma-card mg-card"><p class="ma-muted">' +
esc(t(A.got?"mag.none":A.failed?"mag.err":"common.loading"))+ "</p></section>";
return;
}
A.host.innerHTML='<section class="ma-card mb-card mg-card">' + cardHead("users",t("mag.title"),infoBody(t("mag.info")))+
'<div class="ma-rows">' + A.rows.map(agentRow).join("")+ "</div></section>";
}
async function loadAgents(){
var r=await call("/me/agents?brain=*");
if(r.ok||r.status===403){A.rows=r.ok?rowsOf(r.data):[];A.asking="";A.got=true;}
A.failed=!A.got;
drawAgents();
}
async function openChat(row){
A.busy="1";drawAgents();
var r=await call("/me/sessions/new",{brain:row.brain,agent:row.slug});
A.busy="";drawAgents();
if(!r.ok||!r.data.id){toast(r.data.error||t("mag.err"),true);return loadAgents();}
try{if(root.JavisNav)root.JavisNav.go("chat");}catch(e){}
try{if(root.JavisSessions)await root.JavisSessions.open(r.data.id);}catch(e){}
}
function onAgentClick(e){
var b=e.target.closest("button[data-achat], button[data-ax], button[data-ago], button[data-ano]");
if(!b||!A.host.contains(b)||b.disabled)return;
if(b.dataset.ano){A.asking="";return drawAgents();}
if(b.dataset.ax){A.asking=b.dataset.ax;return drawAgents();}
if(b.dataset.achat)return openChat(A.rows[+b.dataset.achat]);
if(b.dataset.ago){
var row=A.rows[+b.dataset.ago];
A.busy="1";drawAgents();
call("/me/agents/delete",{brain:row.brain,what:row.what,slug:row.slug}).then(function(r){
A.busy="";A.asking="";
if(!r.ok)toast(r.data.error||t("mag.err"),true);
return loadAgents();
});
}
}


var B={host:null,bots:[],busy:""};

function botRow(bot){
var off=B.busy===bot.id?" disabled":"";
var choices=agentChoices(bot);
var pick=choices.length
?'<label class="mg-pick"><span>' + esc(t("mag.answers"))+ '</span><select data-bagent="' + esc(bot.id)+ '"' + off + ">" +
choices.map(function(a){
return '<option value="' + esc(a.slug)+ '"' +(a.slug===bot.agent_slug?" selected":"")+
(a.locked?" disabled":"")+ ">" + esc(a.name)+ "</option>";
}).join("")+ "</select></label>":"";
return '<div class="mg-bot"><div class="ma-row mb-row"><span class="mb-ic">' + ic("bot")+ '</span><div class="ma-tx"><b>' +
esc(bot.name||bot.id)+ "</b><small>" + esc(accountsLine(bot))+ "</small></div>" +
'<button type="button" class="mb-sw" role="switch" aria-checked="' + !!bot.enabled + '" aria-label="' +
esc(bot.enabled?t("mag.bot_off"):t("mag.bot_on"))+ '" data-bsw="' + esc(bot.id)+ '"' + off + "><span></span></button>" +
"</div>" + pick + "</div>";
}
function drawBots(){
if(!B.host)return;
if(!B.bots.length){B.host.innerHTML="";return;}
B.host.innerHTML='<section class="ma-card mb-card mg-card">' + cardHead("messages-square",t("mag.bots_title"),infoBody(t("mag.bots_info")))+
'<div class="ma-rows">' + B.bots.map(botRow).join("")+ "</div></section>";
}
async function loadBots(){
var r=await call("/me/channel-bots");
if(r.ok)B.bots=r.data.bots||[];
drawBots();
}
async function saveBot(id,patch){
B.busy=id;drawBots();
var r=await call("/me/channel-bots/" + encodeURIComponent(id),patch);
B.busy="";
if(!r.ok)toast(r.data.error||t("mag.err"),true);else toast(t("mag.saved"));
await loadBots();
}
function onBotClick(e){
var b=e.target.closest("button[data-bsw]");
if(!b||!B.host.contains(b)||b.disabled)return;
var bot=B.bots.filter(function(x){return x.id===b.dataset.bsw;})[0];
if(bot)saveBot(bot.id,{enabled:!bot.enabled});
}
function onBotChange(e){
var s=e.target.closest("select[data-bagent]");
if(s&&B.host.contains(s))saveBot(s.dataset.bagent,{agent_slug:s.value});
}


if(root.addEventListener)root.addEventListener("javis:i18n",function(){drawAgents();drawBots();});

function mountAgents(el){
A.host=el;
A.asking="";
el.addEventListener("click",onAgentClick);
drawAgents();
return loadAgents();
}
root.JavisMemberAgents={
mount:mountAgents,
render:function(el){
el.innerHTML='<div class="ma-page"><div></div></div>';
mountAgents(el.querySelector(".ma-page > div"));
},
refresh:loadAgents,
};
root.JavisMemberBots={
mount:function(el){
if(B.host===el)return;
B.host=el;
el.addEventListener("click",onBotClick);
el.addEventListener("change",onBotChange);
drawBots();
loadBots();
},
refresh:loadBots,
};
})(typeof window !=="undefined"?window:null);
