













(function(){
"use strict";

function tw(k,v){
if(typeof window !=="undefined"&&window.t)return window.t(k,v);
try{
var s=require("./i18n/vi.json")[k]||k;
return String(s).replace(/\{(\w+)\}/g,function(m,n){return(v&&v[n]!=null)?String(v[n]):m;});
}catch(e){return k;}
}
function esc(s){
return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
.replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}
function media(){
if(typeof window !=="undefined"&&window.JavisHtMedia)return window.JavisHtMedia;
try{return require("./ht-media.js");}catch(e){return null;}
}



function preview(p){
p=p||{};
var M=media();
var pt=M?M.phanTich(p,p.conversation_id):null;
if(pt&&pt.anh)return{icon:"image",text:tw("pin.photo")+(pt.chu?": " + oneLine(pt.chu):"")};
if(pt&&pt.file)return{icon:"paperclip",text:pt.file.ten};
var s=oneLine(M&&M.tomTat?M.tomTat(p.text||"",tw):p.text||"");
if(!s&&p.message_type&&p.message_type !=="text"){
return{icon:p.message_type==="audio"?"mic":"paperclip",text:p.message_type};
}
return{icon:"",text:s};
}
function oneLine(s){return String(s==null?"":s).replace(/\s+/g," ").trim();}



function plain(md){
var lines=String(md==null?"":md).replace(/```[\s\S]*?```/g," ").split(/\n/);
for(var i=0;i < lines.length;i++){
var s=lines[i].replace(/^\s{0,3}(#{1,6}\s+|>\s?|[-*+]\s+|\d+[.)]\s+)/,"")
.replace(/!?\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/(\*\*|__|\*|~~|`)/g,"").replace(/<[^>]+>/g,"");
s=oneLine(s);
if(s&&!/^[-=|:\s]+$/.test(s))return s;
}
return "";
}




function rowHtml(p,o){
var ic=o.ic||function(){return "";};
var pv=o.preview?o.preview(p):preview(p);
var who=o.who?o.who(p):(p.sender_name||"");
var mid=esc(p.message_id);
var line=(who?esc(who)+ ": ":"")+(pv.icon?'<span class="pb-mic">' + ic(pv.icon)+ "</span>":"")+ esc(pv.text);
var label=tw("pin.go",{text:(who?who + ": ":"")+ pv.text});
var menu=o.menu?'<div class="pb-menu" role="menu">' +
(o.first?"":'<button type="button" role="menuitem" class="pb-mi" data-pin-act="top" data-mid="' + mid + '">' +
esc(tw("pin.top"))+ "</button>")+
'<button type="button" role="menuitem" class="pb-mi danger" data-pin-act="unpin" data-mid="' + mid + '">' +
esc(tw("pin.unpin"))+ "</button></div>":"";
return '<div class="pb-row' +(p.gone?" gone":"")+(o.menu?" menu-on":"")+ '">' +
'<button type="button" class="pb-go" data-pin-go="' + mid + '" aria-label="' + esc(label)+ '" title="' +
esc(p.gone?tw("pin.gone"):label)+ '">' +
'<span class="pb-ic" aria-hidden="true">' + ic("message-circle")+ "</span>" +
'<span class="pb-t"><b>' + esc(tw("pin.kind"))+ '</b><span class="pb-line">' + line + "</span></span></button>" +
(o.more||"")+
'<button type="button" class="pb-dots" data-pin-menu="' + mid + '" aria-haspopup="menu" aria-expanded="' +
(o.menu?"true":"false")+ '" aria-label="' + esc(tw("pin.opts"))+ '" title="' + esc(tw("pin.opts"))+ '">' +
ic("ellipsis")+ "</button>" + menu + "</div>";
}


function barHtml(pins,o){
pins=pins||[];
o=o||{};
if(!pins.length)return "";
var ic=o.ic||function(){return "";};
var n=pins.length;
var more=n > 1?'<button type="button" class="pb-more" aria-expanded="' +(o.open?"true":"false")+ '">' +
esc(tw("pin.more",{n:n - 1}))+ ic("chevron-down")+ "</button>":"";
var row=function(p,i,extra){
return rowHtml(p,{ic:ic,who:o.who,preview:o.preview,menu:String(o.menu)===String(p.message_id),first:i===0,more:extra});
};
var bar='<div class="pb-bar">' + row(pins[0],0,more)+ "</div>";
if(!o.open||n < 2)return bar;
return bar + '<div class="pb-panel" role="region" aria-label="' + esc(tw("pin.title",{n:n}))+ '">' +
'<div class="pb-head"><b>' + esc(tw("pin.title",{n:n}))+ "</b>" +
'<button type="button" class="pb-less" aria-expanded="true">' + esc(tw("pin.less"))+ ic("chevron-up")+ "</button></div>" +
'<div class="pb-list">' + pins.map(function(p,i){return row(p,i,"");}).join("")+ "</div></div>";
}


function sig(pins){
return(pins||[]).map(function(p){return p.message_id + ":" +(p.gone?1:0)+ ":" +(p.sender_name||"")+ ":" + String(p.text||"").slice(0,80);}).join(",");
}

var api={preview:preview,plain:plain,rowHtml:rowHtml,barHtml:barHtml,sig:sig};
if(typeof window !=="undefined")window.JavisPinBar=api;
if(typeof module !=="undefined"&&module.exports)module.exports=api;
})();
