













(function(){
function t(k,v){return typeof window.t==="function"?window.t(k,v):k;}
function escLocal(s){
return String(s==null?"":s).replace(/[&<>"']/g,function(c){
return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
});
}

var KINDS={openapi3:"OpenAPI 3",swagger2:"Swagger 2",postman:"Postman"};
var REASONS={several:"cs.api_map_auth_several",pack:"cs.api_map_auth_pack",
unsupported:"cs.api_map_auth_unsupported"};

function html(con){
if(!con||!con.api_gateway)return "";
var icon=typeof window.ic==="function"?window.ic("refresh-cw"):"";
var info=window.JavisInfo
?window.JavisInfo.btn(t("info.more"))
:"";

var body=window.JavisInfo
?window.JavisInfo.body(escLocal(t("cs.api_map_info")))
:'<div class="info-body">' + escLocal(t("cs.api_map_info"))+ "</div>";
return '<div class="conn-apimap"><div class="mp-note" id="cmMap">…</div>' + info + "</div>" + body
+ '<button class="conn-menu-btn" data-m="apimap">' + icon + " " + escLocal(t("cs.api_map_refresh"))+ "</button>";
}




function lines(s,esc){
var out=[];
if(s.exists&&s.operations){
out.push(esc(t("cs.api_map_count",{n:s.operations,kind:KINDS[s.kind]||s.kind||"?",v:s.verified||0})));
}else{
out.push(esc(t("cs.api_map_none")));
}
var second=[];
if(s.host)second.push(esc(t("cs.api_map_key_to",{host:s.host})));
if(s.auth_owner){
second.push(esc(t("cs.api_map_auth_owner")));
}else if(s.auth_style){
second.push(esc(t(s.auth_applied?"cs.api_map_auth":"cs.api_map_auth_hint",{style:s.auth_style})));
}else if(REASONS[s.auth_reason]){

second.push(esc(t(REASONS[s.auth_reason])));
}
if(second.length)out.push(second.join(" · "));
return out.join("<br>");
}

function wire(modal,c,deps){
var box=modal&&modal.querySelector("#cmMap");
if(!box||!c)return;
var note=modal.querySelector("#cmNote");
var btn=modal.querySelector('[data-m="apimap"]');
var esc=(deps&&deps.esc)||escLocal;
var warn=(deps&&deps.WARN_ICON)||"";

function fail(r){
return warn + " " + esc((r&&r.error)||t("app.err_cap"));
}

Promise.resolve()
.then(function(){return fetch("/connect/api-map?id=" + encodeURIComponent(c.id));})
.then(function(r){return r.json();})
.then(function(s){box.innerHTML=s&&s.ok !==false?lines(s,esc):fail(s);})
.catch(function(){box.innerHTML="";});

if(btn){
btn.onclick=async function(){
btn.disabled=true;
if(note)note.textContent=t("cs.api_map_refreshing");
try{
var r=await deps.postJson("/connect/api-map/refresh",{id:c.id});
if(r&&r.ok){
box.innerHTML=lines(r,esc);
if(note)note.textContent="";
}else if(note){
note.innerHTML=fail(r);
}
}catch(e){
if(note)note.innerHTML=fail(null);
}finally{
btn.disabled=false;
}
};
}
}

window.JavisApiMap={html:html,wire:wire};
})();
