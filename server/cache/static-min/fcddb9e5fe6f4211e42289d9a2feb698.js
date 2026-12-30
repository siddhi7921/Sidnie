

(function(){
"use strict";




var ZALO_STYLE="\\{(red|orange|yellow|green|big|small):([^{}\\n]+?)\\}";
function zaloStyleHtml(html){
var out=String(html||""),before,n=0;
do{
before=out;
out=out.replace(new RegExp("<pre[\\s\\S]*?<\\/pre>|<code[\\s\\S]*?<\\/code>|<[^>]*>|" + ZALO_STYLE,"g"),
function(m,name,body){return name?'<span class="zs-' + name + '">' + body + "</span>":m;});
}while(out !==before&&++n < 3);
return out;
}
function zaloStylePlain(text){
var out=String(text||""),before,n=0;
do{before=out;out=out.replace(new RegExp(ZALO_STYLE,"g"),"$2");}while(out !==before&&++n < 3);
return out;
}

var api={html:zaloStyleHtml,plain:zaloStylePlain};
if(typeof window !=="undefined")window.JavisZaloStyle=api;
if(typeof module !=="undefined"&&module.exports)module.exports=api;
})();
