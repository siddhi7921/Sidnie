












(function(){
"use strict";
var esc=function(s){
return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
.replace(/"/g,"&quot;").replace(/'/g,"&#39;");
};
var t=function(k,v){return window.t?window.t(k,v):k;};
var ic=function(n,o){return window.ic?window.ic(n,o):"";};
var warn=function(s){return window.Icons?window.Icons.warn(s):esc(s);};
var check=function(){return ic("check",{cls:"ic-ok"});};
var infoBtn=function(){return window.JavisInfo?window.JavisInfo.btn(t("info.more")):"";};
var infoBody=function(h){return window.JavisInfo?window.JavisInfo.body(h):'<div class="info-body" hidden>' + h + "</div>";};
var busy=function(x){return !!(x&&x.running);};


async function load(el,auto,redraw){
clearTimeout(el._cliUpdTimer);
var r;
try{r=await(await fetch("/cli/updates" +(auto?"?auto=1":""))).json();}
catch(e){r=null;}
if(!r||typeof r !=="object"){

if(el.isConnected&&el._ccDraw)el._ccDraw();
return;
}
if(!el.isConnected)return;
var was=el._cliUpd||{};
el._cliUpd=r;
if((busy(was.claude)&&!busy(r.claude))||(busy(was.codex)&&!busy(r.codex))){

redraw();
return;
}
drawCodex(el,redraw);
drawSelf(el,"grok",redraw);
drawSelf(el,"agy",redraw);
if(el._ccDraw)el._ccDraw();
if(busy(r.claude)||busy(r.codex))el._cliUpdTimer=setTimeout(function(){load(el,false,redraw);},4000);
}



function news(up){
if(up.running)return "<div>" + esc(t("models.cli_upd_auto_running",{v:up.latest||""}))+ "</div>";
if(up.newer)
return '<div class="cli-upd-new">' + ic("arrow-up")+ " <b>" + esc(t("models.cli_upd_newer",{v:up.latest}))+ "</b></div>";
return "";
}

async function saveSwitch(on,key){
var fd=new FormData(),patch={};
patch[key]=on;
fd.append("section","model");
fd.append("data",JSON.stringify(patch));
try{return await(await fetch("/settings",{method:"POST",body:fd})).json();}
catch(e){return{ok:false};}
}



function lastLine(last){
if(!last||!(last.ts||last.checked_ts))return "";
var quiet=last.ok !==false&&!last.changed;
var ts=quiet?Math.max(last.ts||0,last.checked_ts||0):last.ts;
if(last.ok !==false&&last.changed&&(last.checked_ts||0)>(last.ts||0)+ 60){
quiet=true;ts=last.checked_ts;
}
var d=new Date((ts||last.checked_ts)*1000),loc=(window.JavisI18n&&window.JavisI18n.locale())||"vi-VN";
var when=d.toLocaleString(loc,{hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit"});
if(last.ok===false)return "<div>" + warn(t("models.su_last_fail",{luc:when,loi:last.error||""}))+ "</div>";
if(!quiet)return '<div class="gcard-meta">' + check()+ " " + esc(t("models.su_last_changed",{luc:when,truoc:last.from||"?",sau:last.to||""}))+ "</div>";
return '<div class="gcard-meta">' + esc(t("models.su_last_same",{luc:when}))+ "</div>";
}







function frame(o){
var up=o.up||{};
var head='<div class="cli-upd-ver"><b>' + esc(t(o.k.ver,{v:o.ver||""}).trim())+ "</b>"
+(o.docker?infoBtn():"")+ "</div>";
if(o.docker)return head + infoBody(esc(t(o.docker)));
var label=up.newer?t("models.cli_upd_to",{v:up.latest}):t(o.k.btn);
return head + lastLine(o.last)+ news(up)+(o.extra||"")
+ '<div class="cc-auto-row" style="display:flex;align-items:center;gap:10px;margin-top:8px;font-size:16px">'
+ '<label for="' + o.swId + '" style="flex:1;cursor:pointer">' + esc(t(o.k.label))+ infoBtn()+ "</label>"
+ '<label class="toggle"><input type="checkbox" id="' + o.swId + '"' +(o.autoOn?" checked":"")+(o.envOff?" disabled":"")
+ "><span></span></label></div>"
+ infoBody(esc(t(o.k.info)))
+(o.envOff?"<div>" + esc(t(o.k.envOff))+ "</div>":"")
+ '<div class="prov-action"><button class="gcard-btn' +(up.newer?"":" ghost")+ '" id="' + o.btnId + '"'
+(up.running?" disabled":"")+ ">" + esc(label)+ "</button></div>"
+ '<div id="' + o.msgId + '" class="prov-msg"></div>';
}



function fold(box,ver,auto,up,last){
var d=box.closest&&box.closest(".ord-upd");
if(!d)return;
d.hidden=!ver;
d.querySelector(".ord-upd-s").textContent=last&&last.ok===false?t("models.cli_upd_failed")
:up&&up.newer?t("models.cli_upd_newer",{v:up.latest})
:(ver||"")+(auto?" · " + t("models.upd_auto"):"");
}


function wireSwitch(sw,msg,save,done){
if(!sw)return;
sw.onchange=async function(){
var want=!!sw.checked;
sw.disabled=true;
var r=await save(want);
sw.disabled=false;
if(!r||r.ok===false){
sw.checked=!want;
msg.innerHTML=warn(t("models.cc_auto_save_fail"));
return;
}
if(done)done(want);
msg.textContent=t(want?"models.cc_auto_on_done":"models.cc_auto_off_done");
};
}



function wireButton(btn,msg,url,c,el,redraw){
btn.onclick=async function(){
btn.disabled=true;
msg.textContent=t("models.cc_upd_running");
var r;
try{r=await(await fetch(url,{method:"POST"})).json();}
catch(e){btn.disabled=false;msg.textContent=t("common.net_err");return;}
btn.disabled=false;
if(r&&r.running){msg.textContent=r.error||"";return;}
if(!r||!r.ok){msg.innerHTML=warn(t("models.cc_upd_fail")+ " " +((r&&r.error)||""));return;}
if(!r.changed){msg.textContent=t("models.cc_upd_same",{v:r.to||""});return;}
var newModels=(r.new_models||[]).join(", ");
msg.innerHTML=check()+ " " + esc(t("models.cc_upd_done",{truoc:r.from||"?",sau:r.to})
+(newModels?" " + t("models.cc_upd_new",{ds:newModels}):""));
c.installed=r.to;c.newer=false;

setTimeout(function(){if(el.isConnected)redraw();},2500);
};
}



var CLIS={
codex:{box:"#codexUpd",url:"/codex/update",setting:"codex_auto_update",swId:"codexAutoUpd",
btnId:"codexUpdBtn",msgId:"codexUpdMsg",
k:{ver:"models.cx_upd_ver",btn:"models.cx_upd_btn",label:"models.cx_auto_label",
info:"models.cx_auto_info",envOff:"models.cx_auto_env_off"}},
grok:{box:"#grokUpd",url:"/grok/update",setting:"grok_auto_update",swId:"grokAutoUpd",
btnId:"grokUpdBtn",msgId:"grokUpdMsg",
k:{ver:"models.gk_upd_ver",btn:"models.gk_upd_btn",label:"models.gk_auto_label",
info:"models.gk_auto_info",envOff:"models.gk_auto_env_off"}},
agy:{box:"#agyUpd",url:"/antigravity/update",setting:"agy_auto_update",swId:"agyAutoUpd",
btnId:"agyUpdBtn",msgId:"agyUpdMsg",
k:{ver:"models.ag_upd_ver",btn:"models.ag_upd_btn",label:"models.ag_auto_label",
info:"models.ag_auto_info",envOff:"models.ag_auto_env_off"}}
};

function drawCli(el,name,redraw){
var k=CLIS[name],box=el.querySelector(k.box);
if(!box)return;
var c=(el._cliUpd&&el._cliUpd[name])||{};
if(!c.found){box.style.display="none";box.innerHTML="";fold(box,"");return;}
box.style.display="";
var envOff=!!c.auto_env_off;
fold(box,c.installed||"?",c.auto !==false&&!envOff,c,c.last);
box.innerHTML=frame({k:k.k,ver:c.installed,last:c.last,up:c,swId:k.swId,autoOn:c.auto !==false&&!envOff,
envOff:envOff,btnId:k.btnId,msgId:k.msgId});
var msg=box.querySelector("#" + k.msgId);
wireSwitch(box.querySelector("#" + k.swId),msg,function(want){return saveSwitch(want,k.setting);},
function(want){c.auto=want;});
wireButton(box.querySelector("#" + k.btnId),msg,k.url,c,el,redraw);
}
function drawCodex(el,redraw){drawCli(el,"codex",redraw);}
function drawSelf(el,name,redraw){drawCli(el,name,redraw);}

window.JavisCliUpdates={load:load,news:news,frame:frame,fold:fold,wireSwitch:wireSwitch,drawCodex:drawCodex,drawSelf:drawSelf};
})();
