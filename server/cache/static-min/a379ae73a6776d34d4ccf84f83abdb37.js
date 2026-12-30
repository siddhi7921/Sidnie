











(function(){
"use strict";

var DUOI_ANH= /\.(png|jpe?g|gif|webp|bmp|heic)$/i;


var TAI_VE= /\[[^\]\n]*?(?:\u0111\u00e3 t\u1ea3i v\u1ec1|downloaded to):\s*([^\]\n]+)\]/gi;

function downloads(text){
return Array.from(text.matchAll(TAI_VE),function(match){return match[1].trim();});
}



function recordingLabel(text){
if(/^\s*\[(?:Tin THO\u1ea0I qua .+?\. Javis |Ng\u01b0\u1eddi d\u00f9ng (?:v\u1eeba )?g\u1eedi (?:m\u1ed9t )?tin tho\u1ea1i(?:\. Javis| nh\u01b0ng Javis| qu\u00e1 d\u00e0i))/i.test(text))return "ht.voice";
if(/^\s*\[(?:The user sent a video on|Ng\u01b0\u1eddi d\u00f9ng g\u1eedi m\u1ed9t video qua) Messenger: https:\/\//i.test(text))return "ht.video";
return "";
}


function eventLabel(text){
if(/^\s*\[(?:chat\.)?sticker\s*[:\]]/i.test(text))return "ht.sticker";
if(/^\s*\[chat\.(?:contact|businesscard|namecard|card)\s*[:\]]/i.test(text)||
(/^\s*(?:\[(?:chat\.recommended|other):\s*)?\{/i.test(text)&&
/"(?:qrCodeUrl|gUid)"\s*:|recommen(?:d)?ed\.user/i.test(text)))return "ht.contact";
return "";
}

function laHttps(u){return /^https:\/\/\S+$/i.test(String(u||"").trim());}

function tenFile(p){
var s=String(p||"").replace(/[\\/]+$/,"");
return s.split(/[\\/]/).pop()||s;
}

function coDungLuong(n){
n=Number(n);
if(!isFinite(n)||n <=0)return "";
if(n < 1024)return n + " B";
if(n < 1048576)return Math.round(n / 1024)+ " KB";
return(n / 1048576).toFixed(1)+ " MB";
}



function chuThich(text){
var s=String(text||"").replace(TAI_VE,"").trim();
if(!s)return "";
if(laHttps(s)|| /^\[[^\]\n]*\]$/.test(s))return "";
return s;
}



function phanTich(t,cid){
t=t||{};
var md=t.metadata||{};
var loai=String(t.message_type||"");
var text=String(t.text||"");
var paths=downloads(text);
var duong=paths[0]||"";
var quaMay=function(p,taiVe){
return "/conversations/" + encodeURIComponent(String(cid||t.conversation_id||""))+
"/media?p=" + encodeURIComponent(p)+(taiVe?"&dl=1":"");
};
var ra={anh:"",file:null,chu:chuThich(text)};
if(Array.isArray(md.recordings)){
var players=md.recordings.filter(function(r){
return r&&r.p&&(r.kind==="audio"||r.kind==="video");
}).map(function(r){return{kind:r.kind,src:quaMay(r.p,false),download:quaMay(r.p,true)};});
if(players.length){
if(paths.length){
var rest=phanTich(Object.assign({},t,{metadata:Object.assign({},md,{recordings:null})}),cid);
players=players.concat(rest.items||[rest]);
}
ra.items=players;
return ra;
}
}
if(loai==="audio"||loai==="video"||paths.length){
var remaining=text.replace(TAI_VE,"").split(/\r?\n/);
var recording=remaining.map(recordingLabel).find(Boolean);
if(recording){
ra.chu=remaining.filter(function(line){return !recordingLabel(line);}).join("\n").trim();
if(!paths.length){
ra.label=recording;
return ra;
}
}
}
var label=loai==="sticker"?"ht.sticker":(loai==="other"?eventLabel(text):"");
if(label){
ra.label=label;
ra.chu="";
if(label==="ht.sticker"&&laHttps(md.sticker_url||md.image_url))ra.anh=md.sticker_url||md.image_url;
return ra;
}

var sent=md.sent_file&&typeof md.sent_file==="object"&&md.sent_file.p?md.sent_file:null;
if(sent){
var sentName=String(sent.name||tenFile(sent.p));
if(DUOI_ANH.test(sentName))ra.anh=quaMay(String(sent.p),false);
else ra.file={href:quaMay(String(sent.p),true),ten:sentName,coDung:coDungLuong(sent.size)};
return ra;
}
if(paths.length > 1){
var items=paths.map(function(path){
return DUOI_ANH.test(path)?{anh:quaMay(path,false)}:
{file:{href:quaMay(path,true),ten:tenFile(path),coDung:""}};
});

return Object.assign(ra,items[0],{items:items});
}
if(loai==="image"||(duong&&DUOI_ANH.test(duong))){
if(laHttps(md.image_url))ra.anh=String(md.image_url).trim();
else if(duong)ra.anh=quaMay(duong,false);
else if(laHttps(text.trim()))ra.anh=text.trim();
if(ra.anh)return ra;
}
var att=md.attachment&&typeof md.attachment==="object"?md.attachment:null;
if(att&&laHttps(att.url)){
ra.file={href:String(att.url).trim(),ten:String(att.name||tenFile(att.url)),coDung:coDungLuong(att.size)};
}else if(duong){
ra.file={href:quaMay(duong,true),ten:tenFile(duong),coDung:""};
}
if(ra.file&&ra.chu===ra.file.ten)ra.chu="";
return ra;
}


function html(pt,esc,ic,tw){
if(pt.items)return pt.items.map(function(item){return html(item,esc,ic,tw);}).join("");
if(pt.kind==="audio"||pt.kind==="video"){
return "<" + pt.kind + ' controls playsinline preload="none" style="display:block;width:100%;max-width:100%;max-height:60vh" src="' +
esc(pt.src)+ '"></' + pt.kind + '><a href="' + esc(pt.download)+ '" download>' + esc(tw("ht.tai_ve"))+ '</a>';
}
if(pt.label&&!pt.anh)return esc(tw(pt.label));
if(pt.anh){
var src=esc(pt.anh);
return '<a class="ht-anh" href="' + src + '" target="_blank" rel="noopener noreferrer">' +
'<img src="' + src + '" alt="" loading="lazy" referrerpolicy="no-referrer"' +
' onerror="this.parentNode.classList.add(\'hong\')">' +
'<span class="ht-anh-hong">' + ic("image")+ " " + esc(tw(pt.label||"ht.anh_hong"))+ "</span></a>";
}
if(pt.file){
return '<a class="ht-file" href="' + esc(pt.file.href)+ '" target="_blank" rel="noopener noreferrer" download>' +
'<span class="ht-file-ico">' + ic("paperclip")+ "</span>" +
'<span class="ht-file-info"><span class="ht-file-ten">' + esc(pt.file.ten)+ "</span>" +
'<span class="ht-file-meta">' +(pt.file.coDung?esc(pt.file.coDung)+ " · ":"")+ esc(tw("ht.tai_ve"))+ "</span></span>" +
'<span class="ht-file-dl">' + ic("download")+ "</span></a>";
}
return "";
}



function tomTat(text,tw){
var s=String(text||"");
var label=eventLabel(s)||recordingLabel(s);
if(label)return tw(label);

var paths=downloads(s);

if(paths.length&&recordingLabel(s.replace(TAI_VE,"").trim()))return tw(paths.length > 1?"ht.photos":"ht.anh");
s=s.replace(/\[[^\[\]\n]*(?:\u0111\u00e3 t\u1ea3i v\u1ec1|downloaded to):[^\]\n]*$/i,"").trim();
if(paths.length > 1){
var summary=paths.every(function(path){return DUOI_ANH.test(path);})?"ht.photos":"ht.files";
var caption=chuThich(s);
return tw(summary)+(caption?": " + caption:"");
}
var cap=chuThich(s);
if(paths.length){
var ten=tenFile(paths[0]);
return(DUOI_ANH.test(ten)?tw("ht.anh"):ten)+(cap?": " + cap:"");
}
if(laHttps(s.trim())&&(DUOI_ANH.test(s.trim())|| /zdn\.vn\//i.test(s)))return tw("ht.anh");
var bracket= /^\[([^\]\n]+)\]$/.exec(s.trim());
if(bracket&&DUOI_ANH.test(bracket[1]))return tw("ht.anh");
return s;
}


function tenAnh(href){
try{
var u=new URL(href,"http://x/");
var p=u.searchParams.get("p")||u.pathname;
return tenFile(p);
}catch(e){return "";}
}




if(typeof document !=="undefined"){
document.addEventListener("click",function(e){
var a=e.target&&e.target.closest?e.target.closest("a.ht-anh"):null;
if(!a||a.classList.contains("hong")||!window.JavisLightbox)return;
if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button > 0)return;
e.preventDefault();
e.stopPropagation();

if(window.JavisLightbox.openFrom){window.JavisLightbox.openFrom(a);return;}
var href=a.getAttribute("href")||"";
window.JavisLightbox.open(href,tenAnh(href));
},true);
}

var API={phanTich:phanTich,html:html,chuThich:chuThich,coDungLuong:coDungLuong,tomTat:tomTat,tenAnh:tenAnh};
if(typeof window !=="undefined")window.JavisHtMedia=API;
if(typeof module !=="undefined"&&module.exports)module.exports=API;
})();
