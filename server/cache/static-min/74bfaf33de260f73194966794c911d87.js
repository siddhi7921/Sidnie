








(function(){
"use strict";

function esc(s){
return String(s==null?"":s).replace(/[&<>"']/g,function(c){
return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
});
}


function html(TS,t,mac){
var cur=TS.get();

var names={s:t("settings.textsize.s"),m:t("settings.textsize.m"),l:t("settings.textsize.l"),xl:t("settings.textsize.xl")};
var head='<div class="ts-head"><b>' + esc(t("settings.textsize.title"))+ '</b><small>' + esc(t("settings.textsize.sub"))+ '</small></div>';
if(!TS.touch()){
return head + '<p class="ts-hint">' + esc(t(mac?"settings.textsize.desktop_mac":"settings.textsize.desktop"))+ '</p>';
}


var capped=TS.scale("xl")===TS.scale("l");
return head +
'<div class="seg ts-seg" role="group" aria-label="' + esc(t("settings.textsize.title"))+ '">' +
TS.levels.map(function(v){
return '<button type="button" class="seg-btn' +(cur===v?" sel":"")+ '" data-text-size="' + v + '" aria-pressed="' +(cur===v)+ '">' +
'<span class="ts-a ts-a-' + v + '" aria-hidden="true">A</span><span class="seg-lb">' + esc(names[v])+ '</span></button>';
}).join("")+ '</div>' +
(capped?'<p class="ts-hint">' + esc(t("settings.textsize.capped"))+ '</p>':"");
}

if(typeof module !=="undefined"&&module.exports)module.exports={html:html};
if(typeof document==="undefined")return;

function render(box){
var TS=window.JavisTextSize;
if(!box||!TS)return;
box.innerHTML=html(TS,window.t, /Mac/.test(navigator.platform||""));
box.querySelectorAll("[data-text-size]").forEach(function(b){
b.onclick=function(){TS.set(b.getAttribute("data-text-size"));};
});
}

window.addEventListener("javis-text-size-change",function(){render(document.getElementById("vpTextSizeBox"));});

window.addEventListener("javis:i18n",function(){render(document.getElementById("vpTextSizeBox"));});

window.JavisTextSizeBox={render:render};
})();
