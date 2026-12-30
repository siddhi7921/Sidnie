
















(function(root){
"use strict";

var GROUPS=["viec","bo_nao","nang_luc","ket_noi","he_thong"];
var DEFAULT_GROUP="he_thong";
var ID_RE= /^ext:([a-z0-9][a-z0-9._-]{0,63})$/;
var ICON_RE= /^[a-z0-9][a-z0-9-]{0,39}$/;
var PAGE_RE= /^[A-Za-z0-9._~-]+(\/[A-Za-z0-9._~-]+)*$/;
var LOCK_RE= /^lock:([a-z][a-z0-9_]{0,31})$/;
var SLOT_RE= /^[a-z][a-z0-9_]{0,31}$/;
var AFTER_RE= /^[a-z][a-z0-9_-]{0,39}$/;

function pluginItems(raw){
var out=[],seen={};
(Array.isArray(raw)?raw:[]).forEach(function(x){
if(!x||typeof x !=="object")return;
var m=ID_RE.exec(String(x.id||""));
if(!m||seen[x.id])return;
var slug=m[1],path=String(x.path||""),base="/ext/" + slug + "/";
if(path.indexOf(base)!==0)return;
var page=path.slice(base.length);
if(page&&(!PAGE_RE.test(page)||page.split("/").some(function(p){return p==="."||p==="..";})))return;
var label=String(x.label||"").trim();
if(!label||label.length > 40)return;
seen[x.id]=true;
var item={
id:x.id,slug:slug,path:path,label:label,
labelKey: /^plugin\.[a-z0-9._-]+$/.test(String(x.label_key||""))?String(x.label_key):"",
icon:ICON_RE.test(String(x.icon||""))?String(x.icon):"puzzle",
group:GROUPS.indexOf(x.group)>=0?x.group:DEFAULT_GROUP,
strings:x.strings&&typeof x.strings==="object"?x.strings:{},
};

if(SLOT_RE.test(String(x.unlocks||""))){
item.unlocks=String(x.unlocks);
item.after=AFTER_RE.test(String(x.after||""))?String(x.after):"";
}
out.push(item);
});
return out.sort(function(a,b){return a.slug < b.slug?-1:a.slug > b.slug?1:0;});
}



function lockedItems(raw,plugins){
var out=[],seen={},done={};
(plugins||[]).forEach(function(p){if(p&&p.unlocks)done[p.unlocks]=true;});
(Array.isArray(raw)?raw:[]).forEach(function(x){
if(!x||typeof x !=="object")return;
var m=LOCK_RE.exec(String(x.id||""));
if(!m||seen[x.id]||done[m[1]]||GROUPS.indexOf(x.group)< 0)return;
seen[x.id]=true;
out.push({
id:x.id,slot:m[1],group:x.group,
after:AFTER_RE.test(String(x.after||""))?String(x.after):"",
icon:ICON_RE.test(String(x.icon||""))?String(x.icon):"lock",
state:x.state==="upgrade"?"upgrade":"soon",
upgradeUrl: /^https:\/\/[^\s"'<>\\`]+$/.test(String(x.upgrade_url||""))?String(x.upgrade_url):"",

store:x.store===true,
pack: /^[a-z0-9][a-z0-9._-]{0,63}$/.test(String(x.pack||""))?String(x.pack):"",
notify:x.notify===true,
});
});
return out;
}


function placeAfter(ids,id,after){
var at=after?ids.indexOf(after):-1;
if(at < 0)ids.push(id);else ids.splice(at + 1,0,id);
}



function groupIds(groups,plugins,locked){
return(groups||[]).map(function(g){
var ids=(g.ids||[]).slice();
(locked||[]).forEach(function(l){if(l.group===g.id&&ids.indexOf(l.id)< 0)placeAfter(ids,l.id,l.after);});
(plugins||[]).forEach(function(p){
if(p.group !==g.id||ids.indexOf(p.id)>=0)return;
if(p.unlocks)placeAfter(ids,p.id,p.after);else ids.push(p.id);
});
return{id:g.id,ids:ids};
});
}





function applyOrder(groups,order){
if(!Array.isArray(order)||!order.length)return groups;
var pos={};
order.forEach(function(id,i){if(typeof id==="string"&&!Object.prototype.hasOwnProperty.call(pos,id))pos[id]=i;});
return(groups||[]).map(function(g){
var ids=(g.ids||[]).map(function(id,i){return{id:id,i:i};});
ids.sort(function(a,b){
var ha=Object.prototype.hasOwnProperty.call(pos,a.id),hb=Object.prototype.hasOwnProperty.call(pos,b.id);
if(ha&&hb)return pos[a.id]- pos[b.id];
if(ha !==hb)return ha?-1:1;
return a.i - b.i;
});
return{id:g.id,ids:ids.map(function(x){return x.id;})};
});
}


function orderToSave(groups,defaults){
var flat=function(gs){return(gs||[]).reduce(function(a,g){return a.concat(g.ids||[]);},[]);};
var mine=flat(groups),base=flat(defaults);
var same=mine.length===base.length&&mine.every(function(id,i){return id===base[i];});
return same?[]:mine;
}







var MEMBER_PAGES=["chat","account"];


var MEMBER_OPTIONAL=["conversations","workspace","tasks","models"];
var memberExtra=[];
function setMemberExtra(ids){
memberExtra=(ids||[]).filter(function(x){return MEMBER_OPTIONAL.indexOf(x)>=0;});
}
function memberPage(id){
var s=String(id||"");
return MEMBER_PAGES.indexOf(s)>=0||memberExtra.indexOf(s)>=0||ID_RE.test(s);
}

function memberGroups(groups){
return(groups||[]).map(function(g){return{id:g.id,ids:(g.ids||[]).filter(memberPage)};});
}

var api={GROUPS:GROUPS,pluginItems:pluginItems,lockedItems:lockedItems,groupIds:groupIds,applyOrder:applyOrder,orderToSave:orderToSave,
MEMBER_PAGES:MEMBER_PAGES,memberPage:memberPage,memberGroups:memberGroups,setMemberExtra:setMemberExtra};
if(typeof module !=="undefined"&&module.exports)module.exports=api;
if(root)root.JavisRailLayout=api;
})(typeof window !=="undefined"?window:null);
