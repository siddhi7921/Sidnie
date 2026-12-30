

(function(){
"use strict";
let next=0;
function ready(fn){
window.JavisNapCham.goi("visuals",()=>{
const api=window.JavisCard;
if(api&&api !==stub)fn(api);
});
}
const stub={
onSend(root,send){
let off,cancelled=false;
ready(api=>{if(!cancelled)off=api.onSend(root,send);});
return()=>{cancelled=true;if(off)off();};
},
replaceIn(raw,put,ctx){

if(/^[ \t>]*[-*+][ \t]+\[[ xX]\][ \t]+/m.test(raw))window.JavisNapCham.cho("visuals");
return raw.replace(/<!--\s*JAVIS_CARD:\s*([\s\S]*?)\s*-->/g,block=>{
const id="vc-wait-" +(++next);
ready(()=>{
const node=document.getElementById(id);
if(node)node.outerHTML=window.mdToHtml(block,ctx.brain,{chat:!!ctx.chat});
});
return "\n" + put('<span id="' + id + '" hidden></span>')+ "\n";
});
}
};
if(!window.JavisCard)window.JavisCard=stub;
})();
