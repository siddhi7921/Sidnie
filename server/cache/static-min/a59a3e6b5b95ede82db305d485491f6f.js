

















(function(){
"use strict";

var MAX_PAGES=40;
var EPS=0.0005;
var SKIP='button, script, style, svg, input, textarea, select, .code-head, [aria-hidden="true"]';
var FLASH_MS=2600;


function termOf(snippet,query){
var m= />>>([\s\S]*?)<<</.exec(String(snippet||""));
return((m&&m[1].trim())||String(query||"")).trim();
}




function pick(times,want){
if(!times.length)return -1;
var at=0;
for(var i=0;i < times.length;i++){
if(Math.abs(Number(times[i])- want)< 1e-6)return i;
if(Number(times[i])<=want + EPS)at=i;
}
return at;
}

function flash(el){
try{el.scrollIntoView({block:"center"});}catch(e){}
el.classList.remove("quote-flash");
void el.offsetWidth;
el.classList.add("quote-flash");
setTimeout(function(){el.classList.remove("quote-flash");},FLASH_MS);
}


async function openAt(id,hit,query){
var S=window.JavisSessions;
if(!S)return false;
await S.open(id);
var want=Number(hit&&hit.ts)||0;
var area=document.getElementById("chatArea");
if(!want||!area||S.current()!==id)return false;
if(S.hold)S.hold();
var drawn=function(){return Array.prototype.slice.call(area.querySelectorAll(".msg[data-ts]"));};
for(var i=0;i < MAX_PAGES&&S.older;i++){
var list=drawn();
if(list.length&&Number(list[0].dataset.ts)<=want + EPS)break;
if(!(await S.older())||S.current()!==id)break;
}
if(S.current()!==id)return false;
var msgs=drawn();
var at=pick(msgs.map(function(el){return el.dataset.ts;}),want);
if(at < 0)return false;
var target=msgs[at];
var J=window.JavisQuoteJump,term=termOf(hit&&hit.snippet,query);
if(J&&term){

var near=msgs.filter(function(el){return el !==target;}).sort(function(a,b){
return Math.abs(Number(a.dataset.ts)- want)- Math.abs(Number(b.dataset.ts)- want);
});
var cands=[target].concat(near.slice(0,2));
var rootsOf=function(el){return[el.querySelector(".bubble")||el];};
var found=null;
try{found=J.locate(cands,J.fold(J.visible(term)),rootsOf,SKIP);}catch(e){found=null;}

if(found&&await J.go({quote:term,candidates:function(){return cands;},roots:rootsOf,scroller:area,
beforeScroll:function(){if(S.hold)S.hold();},flashClass:"quote-flash"})){
return true;
}
}
flash(target);
return true;
}

var API={termOf:termOf,pick:pick,openAt:openAt,MAX_PAGES:MAX_PAGES};
if(typeof window !=="undefined")window.JavisChatJump=API;
if(typeof module !=="undefined"&&module.exports)module.exports=API;
})();
