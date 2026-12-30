












(function(){
"use strict";

function tw(khoa,bien){
if(typeof window !=="undefined"&&window.t)return window.t(khoa,bien);
try{
var s=require("./i18n/vi.json")[khoa]||khoa;
return String(s).replace(/\{(\w+)\}/g,function(m,ten){
return(bien&&bien[ten]!=null)?String(bien[ten]):m;
});
}catch(e){return khoa;}
}

function esc(t){
return String(t==null?"":t)
.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
.replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}



var EMOJI=[
{value:"like",emoji:"👍",key:"teams.react.like"},
{value:"love",emoji:"❤️",key:"teams.react.love"},
{value:"haha",emoji:"😂",key:"teams.react.haha"},
{value:"wow",emoji:"😮",key:"teams.react.wow"},
{value:"sad",emoji:"😢",key:"teams.react.sad"},
{value:"angry",emoji:"😡",key:"teams.react.angry"}
];

var REASONS=[
{value:"on_point",key:"teams.reason.on_point"},
{value:"wrong_facts",key:"teams.reason.wrong_facts"},
{value:"missing",key:"teams.reason.missing"},
{value:"too_long",key:"teams.reason.too_long"},
{value:"unclear",key:"teams.reason.unclear"},
{value:"off_topic",key:"teams.reason.off_topic"}
];

var AXES=[
{value:"should_speak",key:"react.axis.should_speak"},
{value:"should_silent",key:"react.axis.should_silent"}
];
var STATUS_KEY={received:"react.status.received",pending_review:"react.status.pending_review",
reviewing:"react.status.reviewing",adjusted:"react.status.adjusted",no_change:"react.status.no_change",
waiting_quota:"react.status.waiting_quota",stored_only:"react.status.stored_only"};
var COMMENT_MAX=500;
var LONG_PRESS_MS=500;

function find(list,value){
for(var i=0;i < list.length;i++)if(list[i].value===value)return list[i];
return null;
}
function emojiOf(value){return find(EMOJI,value);}


function nextReaction(cur,pick){
return cur===pick?"none":pick;
}

function pfx(opts){return(opts&&opts.prefix)||"jr";}


function payload(value,reasons,axis,comment,seenSha){
var v=value&&emojiOf(value)?value:"none";
var rs=[];
(reasons||[]).forEach(function(x){if(find(REASONS,x)&&rs.indexOf(x)< 0)rs.push(x);});
var body={value:v,reasons:rs,axis:find(AXES,axis)?axis:"",
comment:String(comment||"").trim().slice(0,COMMENT_MAX)};
if(seenSha)body.seen_sha=String(seenSha);
return body;
}

function newNonce(){
try{
if(typeof crypto !=="undefined"&&crypto.randomUUID)return crypto.randomUUID();
}catch(e){}
return "r" + Date.now().toString(36)+ Math.random().toString(36).slice(2,12);
}




function nonceKeeper(gen){
var pending={};
var make=gen||newNonce;
return{
take:function(key,body){
var sig=JSON.stringify(body||{});
var cur=pending[key];
if(cur&&cur.sig===sig)return cur.nonce;
pending[key]={sig:sig,nonce:make()};
return pending[key].nonce;
},
settle:function(key,code){
var c=Number(code)||0;
if(c===0||c >=500)return;
delete pending[key];
},
has:function(key){return !!pending[key];}
};
}






function barHtml(mid,cur,opts){
var p=pfx(opts),m=esc(mid);
return '<div class="' + p + '-rx-bar" role="toolbar" aria-label="' + esc(tw("teams.react"))+ '">' + EMOJI.map(function(r){
var on=cur===r.value;
return '<button type="button" class="' + p + '-rx-pick" data-react="' + r.value + '" data-mid="' + m + '" aria-pressed="' +
(on?"true":"false")+ '" aria-label="' + esc(tw(r.key))+ '" title="' + esc(tw(r.key))+ '">' + r.emoji + "</button>";
}).join("")+ "</div>";
}




function cornerHtml(mid,R,opts){
opts=opts||{};
var p=pfx(opts),m=esc(mid);
var cur=R&&R.value&&R.value !=="none"?R.value:"";
var e=cur?emojiOf(cur):null;
var label=e?tw("teams.react_remove",{what:tw(e.key)}):tw("teams.react.like");
return '<div class="' + p + '-rx' +(e?" has":"")+(opts.last?" is-last":"")+(opts.open?" is-open":"")+ '">' +
'<button type="button" class="' + p + '-rx-btn" data-rx-toggle="' + m + '" aria-label="' + esc(label)+ '" title="' +
esc(e?tw(e.key):tw("teams.react.like"))+ '">' +
(e?'<span class="' + p + '-rx-emoji">' + e.emoji + "</span>":(opts.icon||""))+ "</button>" +
barHtml(mid,cur,opts)+ "</div>";
}


function cornerToggle(R){
return R&&R.value&&R.value !=="none"?"none":"like";
}





function agentChipsHtml(list,opts){
var p=pfx(opts);
var rows=(list||[]).filter(function(a){
return a&&(emojiOf(a.value)||(a.reasons||[]).length||a.comment);
});
if(!rows.length)return "";
var count={},order=[];
rows.forEach(function(a){
var r=emojiOf(a.value);
if(!r)return;
if(!count[r.value]){count[r.value]=0;order.push(r);}
count[r.value]++;
});
var top=order.slice().sort(function(x,y){return count[y.value]- count[x.value];}).slice(0,3);
var labels=[];
var who=rows.map(function(a){
var r=emojiOf(a.value);
var name=a.name||a.agent_key||"?";
var what=[];
if(r)what.push(tw(r.key));
var extra=[];
(a.reasons||[]).forEach(function(x){var rr=find(REASONS,x);if(rr)extra.push(tw(rr.key));});
if(a.comment)extra.push(String(a.comment).slice(0,COMMENT_MAX));
labels.push(tw("react.agent_chip",{name:name,what:what.concat(extra).join(", ")}));
return '<span class="' + p + '-react-row">' +(r?'<span class="' + p + '-react-emoji">' + r.emoji + "</span>":"")+
'<span class="' + p + '-react-name">' + esc(name)+
(extra.length?'<span class="' + p + '-react-note">' + esc(extra.join(", "))+ "</span>":"")+ "</span></span>";
}).join("");


return '<div class="' + p + '-react-agents"><span class="' + p + '-react-agent" tabindex="0">' +
'<span class="' + p + '-react-pill" aria-hidden="true">' + top.map(function(r){
return '<span class="' + p + '-react-emoji">' + r.emoji + "</span>";
}).join("")+ '<span class="' + p + '-react-n">' + rows.length + "</span></span>" +
'<span class="' + p + '-react-who" aria-hidden="true">' + who + "</span>" +
'<span class="' + p + '-react-sr">' + esc(labels.join("; "))+ "</span></span></div>";
}



function bindLongPress(root,selector,onOpen){
if(!root||!root.addEventListener)return function(){};
var hold=null,hx=0,hy=0,held=false;
var stop=function(){clearTimeout(hold);hold=null;};
var down=function(e){

held=false;
if(e.pointerType==="mouse")return;
var el=e.target&&e.target.closest&&e.target.closest(selector);
if(!el||e.target.closest("button, a, input, textarea, select, label"))return;
stop();
hx=e.clientX;hy=e.clientY;
hold=setTimeout(function(){hold=null;held=true;onOpen(el,e);},LONG_PRESS_MS);
};
var move=function(e){
if(hold&&(Math.abs(e.clientX - hx)> 10||Math.abs(e.clientY - hy)> 10))stop();
};
var menu=function(e){if(held){e.preventDefault();held=false;}};
root.addEventListener("pointerdown",down);
root.addEventListener("pointermove",move);
root.addEventListener("contextmenu",menu);
["pointerup","pointercancel","pointerleave"].forEach(function(n){root.addEventListener(n,stop);});
return function(){
stop();
root.removeEventListener("pointerdown",down);
root.removeEventListener("pointermove",move);
root.removeEventListener("contextmenu",menu);
["pointerup","pointercancel","pointerleave"].forEach(function(n){root.removeEventListener(n,stop);});
};
}

var api={EMOJI:EMOJI,REASONS:REASONS,AXES:AXES,STATUS_KEY:STATUS_KEY,COMMENT_MAX:COMMENT_MAX,
LONG_PRESS_MS:LONG_PRESS_MS,emojiOf:emojiOf,nextReaction:nextReaction,payload:payload,newNonce:newNonce,
nonceKeeper:nonceKeeper,agentChipsHtml:agentChipsHtml,barHtml:barHtml,cornerHtml:cornerHtml,
cornerToggle:cornerToggle,bindLongPress:bindLongPress,esc:esc};
if(typeof window !=="undefined")window.JavisReactions=api;
if(typeof module !=="undefined"&&module.exports)module.exports=api;
})();
