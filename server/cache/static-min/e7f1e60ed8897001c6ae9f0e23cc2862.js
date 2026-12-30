









(function(){
"use strict";


function esc(s){
return String(s==null?"":s).replace(/[&<>"']/g,function(c){
return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
});
}


function cardHtml(state,h){
var tr=h.tr;
var st=state||{};
var open=st.page
?'<a class="gate-open" href="' + esc(st.page)+ '" target="_blank" rel="noopener" aria-label="' +
esc(tr("gate.open_page"))+ '" title="' + esc(tr("gate.open_page"))+ '">' + h.ic("external-link")+ "</a>"
:"";


var target=st.brain
?'<span class="gate-brain-name">' + h.ic("star",{cls:"ic-fill"})+ "<span>" + esc(st.brain.name||st.brain.folder)+
"</span></span>"
:'<span class="gate-brain-name off">' + esc(tr("gate.brain_none"))+ "</span>";
return '<div class="prov-card conn-card gate-card">' +
'<div class="prov-head"><span class="conn-ico">' + h.ic("log-in")+ "</span>" +
'<div class="prov-info"><div class="prov-name">Javis Gate</div>' +
'<div class="prov-status j-clamp2">' + esc(tr("gate.card_desc"))+ "</div></div>" + open + "</div>" +
'<div class="gate-brain-row"><span class="gate-brain-lbl">' + esc(tr("gate.writes_to"))+ "</span>" + target +
h.infoBtn()+ "</div>" +
h.infoBody(esc(tr("gate.brain_info")))+ "</div>";
}

var pure={cardHtml:cardHtml};
if(typeof module !=="undefined"&&module.exports)module.exports=pure;
if(typeof document==="undefined")return;

function tw(k,v){return window.t?window.t(k,v):k;}
function ic(n,o){return typeof window.ic==="function"?window.ic(n,o):"";}
function infoBtn(){return window.JavisInfo?window.JavisInfo.btn(tw("info.more")):"";}
function infoBody(html){return window.JavisInfo?window.JavisInfo.body(html):'<div class="info-body">' + html + "</div>";}
var HELPERS={tr:tw,ic:ic,infoBtn:infoBtn,infoBody:infoBody};

var host=null;

function load(){
if(!host)return;
var el=host;
fetch("/gate/brains",{credentials:"same-origin"})
.then(function(r){return r.json();})
.then(function(st){if(host===el)draw(st);})
.catch(function(){if(host===el)el.innerHTML="";});
}

function draw(st){

if(!st||!st.ok||!st.installed){host.innerHTML="";return;}
host.innerHTML=cardHtml(st,HELPERS);
}

function mount(el){
host=el||null;
if(host)load();
}

window.JavisGateBrain={mount:mount};
})();
