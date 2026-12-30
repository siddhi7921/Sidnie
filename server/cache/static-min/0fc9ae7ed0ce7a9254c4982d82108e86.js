















(function(root){
"use strict";

var MIC_KEY="javis.mic",SPEAKER_KEY="javis.speaker";
var EVENT="javis:audio-devices";

var ALIASES={"default":true,communications:true};

function read(key){
try{return String((root.localStorage&&root.localStorage.getItem(key))||"");}catch(e){return "";}
}
function write(key,value){
try{
if(!root.localStorage)return;
if(value)root.localStorage.setItem(key,String(value));else root.localStorage.removeItem(key);
}catch(e){}
}


function micConstraints(base,deviceId){
var out={};
Object.keys(base||{}).forEach(function(k){out[k]=base[k];});
if(deviceId)out.deviceId={exact:deviceId};
return out;
}


function deviceGone(err){
var name=err&&err.name;
return name==="OverconstrainedError"||name==="NotFoundError"||name==="NotReadableError";
}


function getMic(base,media){
var md=media||(root.navigator&&root.navigator.mediaDevices);
var id=read(MIC_KEY);
if(!id)return md.getUserMedia({audio:micConstraints(base)});
return md.getUserMedia({audio:micConstraints(base,id)}).catch(function(e){
if(!deviceGone(e))throw e;
return md.getUserMedia({audio:micConstraints(base)});
});
}

function canPickSpeaker(){
var M=root.HTMLMediaElement;
return !!(M&&M.prototype&&typeof M.prototype.setSinkId==="function");
}



function applySpeaker(target){
if(!target||typeof target.setSinkId !=="function")return Promise.resolve(false);
var id=read(SPEAKER_KEY);
var current=typeof target.sinkId==="string"?target.sinkId:"";
if(current===id)return Promise.resolve(!!id);
function backToDefault(){
if(!current)return false;
try{return Promise.resolve(target.setSinkId("")).then(function(){return false;},function(){return false;});}
catch(e){return false;}
}
try{
return Promise.resolve(target.setSinkId(id)).then(function(){return !!id;},backToDefault);
}catch(e){return Promise.resolve(backToDefault());}
}



function options(devices,kind,saved,defaultLabel,unnamedLabel){
var list=[{value:"",label:defaultLabel}],n=0,seen={};
(devices||[]).forEach(function(d){
if(!d||d.kind !==kind||!d.deviceId||ALIASES[d.deviceId]||seen[d.deviceId])return;
seen[d.deviceId]=true;
n++;
list.push({value:d.deviceId,label:d.label||(unnamedLabel + " " + n)});
});
var found=!!saved&&list.some(function(o){return o.value===saved;});
list.forEach(function(o){o.selected=found?o.value===saved:o.value==="";});
return list;
}


function needsPermission(devices){
return !(devices||[]).some(function(d){return d&&d.kind==="audioinput"&&d.label;});
}

var api={
MIC_KEY:MIC_KEY,SPEAKER_KEY:SPEAKER_KEY,EVENT:EVENT,
micConstraints:micConstraints,deviceGone:deviceGone,getMic:getMic,canPickSpeaker:canPickSpeaker,
applySpeaker:applySpeaker,options:options,needsPermission:needsPermission,
mic:function(){return read(MIC_KEY);},speaker:function(){return read(SPEAKER_KEY);},
refresh:function(){return Promise.resolve();},
};
if(typeof module==="object"&&module.exports)module.exports=api;
root.JavisAudioDevices=api;
var doc=root.document;
if(!doc||!doc.getElementById)return;


var t=function(k,p){try{return root.t?root.t(k,p):k;}catch(e){return k;}};
function el(id){return doc.getElementById(id);}

function fill(sel,list){
var sig=JSON.stringify(list);
if(sel._devSig===sig)return;
sel._devSig=sig;
while(sel.firstChild)sel.removeChild(sel.firstChild);
list.forEach(function(o){
var op=doc.createElement("option");
op.value=o.value;
op.textContent=o.label;
op.selected=!!o.selected;
sel.appendChild(op);
});
}

function refresh(){
var md=root.navigator&&root.navigator.mediaDevices;
var mic=el("vcMicSel"),spk=el("vcSpkSel"),hint=el("vcDevHint");
if(!mic&&!spk)return Promise.resolve();
if(!md||typeof md.enumerateDevices !=="function"){
if(mic)mic.hidden=true;
if(spk)spk.hidden=true;
return Promise.resolve();
}
return md.enumerateDevices().then(function(devices){
if(mic)fill(mic,options(devices,"audioinput",read(MIC_KEY),t("settings.vc_dev_default"),t("settings.vc_dev_mic")));
if(spk){
spk.hidden=!canPickSpeaker();
if(!spk.hidden)fill(spk,options(devices,"audiooutput",read(SPEAKER_KEY),t("settings.vc_dev_default"),t("settings.vc_dev_spk")));
}
if(hint)hint.hidden=!needsPermission(devices);
},function(){});
}
api.refresh=refresh;

function announce(kind){
try{root.dispatchEvent(new root.CustomEvent(EVENT,{detail:{kind:kind}}));}catch(e){}
}

function wire(){
var mic=el("vcMicSel"),spk=el("vcSpkSel");
if(mic&&!mic._devWired){
mic._devWired=true;
mic.addEventListener("change",function(){write(MIC_KEY,mic.value);announce("mic");});
}
if(spk&&!spk._devWired){
spk._devWired=true;
spk.addEventListener("change",function(){write(SPEAKER_KEY,spk.value);announce("speaker");});
}
var md=root.navigator&&root.navigator.mediaDevices;
if(!api._watching){
api._watching=true;
if(md&&typeof md.addEventListener==="function")md.addEventListener("devicechange",refresh);

try{root.addEventListener("javis:i18n",refresh);}catch(e){}
}
refresh();
}
if(doc.readyState==="loading")doc.addEventListener("DOMContentLoaded",wire);else wire();
})(typeof window !=="undefined"?window:globalThis);
