












(function(){
"use strict";
var CARDS={"openai-compat":"oc","anthropic-compat":"ac"};
var esc=function(s){
return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
.replace(/"/g,"&quot;").replace(/'/g,"&#39;");
};
var t=function(k,v){return window.t?window.t(k,v):k;};
var ic=function(n){return window.ic?window.ic(n):"";};
var host=function(u){try{return new URL(u).host;}catch(e){return u||"";}};

function picker(presets){
var opt=function(x){return '<option value="' + esc(x.id)+ '">' + esc(x.name)+ "</option>";};
var group=function(label,list){
return list.length?'<optgroup label="' + esc(label)+ '">' + list.map(opt).join("")+ "</optgroup>":"";
};
return '<select class="js-input" data-preset aria-label="' + esc(t("models.preset_aria"))+ '" style="flex:1 1 100%">'
+ '<option value="">' + esc(t("models.preset_custom"))+ "</option>"
+ group(t("models.preset_plan"),presets.filter(function(x){return x.plan;}))
+ group(t("models.preset_paid"),presets.filter(function(x){return !x.plan;}))
+ '</select><span class="gcard-meta" data-preset-key style="flex:1 1 100%;display:none"></span>';
}



function attach(labelBox,baseBox,keyBox,presets){
if(!labelBox||!baseBox||!presets||!presets.length)return;
var form=labelBox.parentElement;
if(!form||form.querySelector("[data-preset]"))return;
labelBox.insertAdjacentHTML("beforebegin",picker(presets));
var sel=form.querySelector("[data-preset]");
var note=form.querySelector("[data-preset-key]");
var showKey=function(x){
note.innerHTML=ic("key-round")+ ' <a href="' + esc(x.console)+ '" target="_blank" rel="noopener noreferrer">'
+ esc(t("models.preset_get_key",{host:host(x.console)}))+ "</a>";
note.style.display="";
};
var chosen=function(){return presets.find(function(p){return p.id===sel.value;});};
sel.onchange=function(){
var x=chosen();
if(!x){note.style.display="none";return;}
baseBox.value=x.base;
if(!labelBox.value.trim()||labelBox.dataset.auto==="1"){
labelBox.value=x.name;
labelBox.dataset.auto="1";
}
showKey(x);
if(keyBox)keyBox.focus();
};

var norm=function(u){return String(u||"").trim().replace(/\/+$/,"").toLowerCase();};
var saved=presets.find(function(p){return norm(p.base)===norm(baseBox.value);});
if(saved){sel.value=saved.id;showKey(saved);}
labelBox.addEventListener("input",function(){labelBox.dataset.auto="";});
baseBox.addEventListener("input",function(){
var x=chosen();
if(x&&baseBox.value.trim()!==x.base){sel.value="";note.style.display="none";}
});
}





var byLabel={};
var watching=false;
function onSheet(node){
if(!node.classList||!node.classList.contains("ord-msheet"))return;
var sub=node.querySelector(".ord-sheet-head small");
var presets=sub&&byLabel[sub.textContent.trim()];
var form=node.querySelector(".ord-sform");
if(!presets||!form)return;
var f=function(k){return form.querySelector('[data-f="' + k + '"]');};
if(!f("models")||!f("base")||f("base").value.trim())return;
attach(f("label"),f("base"),f("key"),presets);
}
function watchSheets(){
if(watching||!window.MutationObserver||!document.body)return;
watching=true;
new MutationObserver(function(list){
list.forEach(function(m){Array.prototype.forEach.call(m.addedNodes,onSheet);});
}).observe(document.body,{childList:true});
}


function mount(root,providers){
if(!root||!providers)return;
Object.keys(CARDS).forEach(function(pid){
var card=providers.find(function(p){return p.id===pid;});
var presets=(card&&card.presets)||[];
if(!presets.length)return;
if(card.label)byLabel[card.label]=presets;
var k=CARDS[pid];
attach(root.querySelector("#" + k + "Label"),root.querySelector("#" + k + "Base"),root.querySelector("#" + k + "Key"),presets);
});
watchSheets();
}

window.JavisPresets={mount:mount,picker:picker};
})();
