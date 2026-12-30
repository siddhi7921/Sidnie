














(function(){
"use strict";

const ESC={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};
const esc=(s)=> String(s==null?"":s).replace(/[&<>"']/g,(c)=> ESC[c]);
const t=(key,vars)=> window.t(key,vars);
const lang=()=> document.documentElement.getAttribute("lang")||"";

const REASON_TEXT={old_format:"dv.err_old_format",locked_or_old:"dv.err_locked_or_old",locked:"dv.err_locked",
too_big:"dv.err_too_big",unreadable:"dv.err_unreadable",empty:"dv.err_empty",unsupported:"dv.err_unsupported",
network:"dv.err_network",no_pdf_reader:"dv.err_no_pdf_reader"};
const SAFE_LINK= /^(https?:\/\/|mailto:)/i;

async function load(o,extra){
const q=new URLSearchParams({brain:o.brain,path:o.rel,lang:lang()});
Object.keys(extra||{}).forEach((k)=> q.set(k,extra[k]));
let resp;
try{resp=await fetch("/files/view?" + q.toString());}catch(e){return{error:"network"};}
const d=await resp.json().catch(()=>({}));
if(resp.status===404)return{missing:true};
if(!resp.ok)return{error:"unreadable"};
return d;
}

function fail(host,o,code){
const reason=REASON_TEXT[code]||REASON_TEXT.unreadable;
host.className="dv dv-fail";
host.innerHTML=`<div class="dv-fail-ico">${o.icon||""}</div>`
+ `<div><b>${esc(o.name||"")}</b><br>${esc(t(reason))}</div>`
+ `<div class="dv-fail-links"><a href="${esc(o.dlUrl)}">${esc(t("cs.ne_dl_link"))}</a>`
+ `<a href="${esc(o.rawUrl)}" target="_blank" rel="noopener">${esc(t("cs.ne_open_tab"))}</a></div>`;
}


function watchFoot(root,foot,more){
if(!("IntersectionObserver" in window))return null;
const io=new IntersectionObserver((entries)=>{
if(!foot.isConnected){io.disconnect();return;}
if(entries.some((e)=> e.isIntersecting))more();
},{root,rootMargin:"400px 0px"});
io.observe(foot);
return io;
}



function columnName(i){
let s="";
for(let n=i + 1;n > 0;n=Math.floor((n - 1) / 26))s=String.fromCharCode(65 +(n - 1)%26)+ s;
return s;
}

function rowsHtml(d){
let h="";
d.rows.forEach((row,k)=>{
const at=d.offset + k;
const numeric=row.n?new Set(row.n):null;
h +=(at < d.frozen?`<tr class="dv-fz" style="--dv-i:${at}">`:"<tr>")+ `<th class="dv-rn" scope="row">${row.r}</th>`;
for(let c=0;c < d.cols;c++){
const v=row.c[c];
h +=v?`<td${numeric&&numeric.has(c)?' class="dv-num"':""}>${esc(v)}</td>`:"<td></td>";
}
h +="</tr>";
});
return h;
}

function drawGrid(host,o,d){
const box=host.querySelector(".dv-scroll");
const bar=host.querySelector(".dv-cellbar");
const state={sheet:d.sheet,loaded:d.offset + d.rows.length,total:d.total,busy:false};
host._dvState=state;
bar.hidden=true;
if(!d.rows.length){
box.innerHTML=`<div class="dv-empty">${esc(t("dv.sheet_empty"))}</div>`;
return;
}
let head='<tr><th class="dv-corner"></th>';
for(let c=0;c < d.cols;c++)head +=`<th scope="col">${columnName(c)}</th>`;
box.innerHTML=`<table class="dv-grid"><thead>${head}</tr></thead><tbody>${rowsHtml(d)}</tbody></table>`
+ '<div class="dv-foot"></div>';
box.scrollTop=0;box.scrollLeft=0;
const foot=box.querySelector(".dv-foot");
const body=box.querySelector("tbody");
const drawFoot=()=>{
const left=state.loaded < state.total;
foot.innerHTML=`<span>${esc(t("dv.row_count",{a:state.loaded,b:state.total}))}</span>`
+(left?`<button type="button" class="dv-more">${esc(t("dv.more_rows"))}</button>`:"")
+(!left&&d.rows_cut?`<span class="dv-warn">${esc(t("dv.rows_cut",{n:state.total}))}</span>`:"")
+(d.cols_cut?`<span class="dv-warn">${esc(t("dv.cols_cut",{n:d.cols}))}</span>`:"");
const btn=foot.querySelector(".dv-more");
if(btn)btn.onclick=more;
};
async function more(){
if(state.busy||state.loaded >=state.total||host._dvState !==state)return;
state.busy=true;
const next=await load(o,{sheet:state.sheet,offset:state.loaded});
state.busy=false;
if(host._dvState !==state||!body.isConnected)return;
if(next.error||next.missing||!next.rows||!next.rows.length){state.total=state.loaded;drawFoot();return;}
next.frozen=d.frozen;next.cols=d.cols;
body.insertAdjacentHTML("beforeend",rowsHtml(next));
state.loaded=next.offset + next.rows.length;
drawFoot();
}
drawFoot();
watchFoot(box,foot,more);
}

function sheet(host,o,d){
host.className="dv dv-sheet";
const tabs=d.sheets.length > 1
?`<div class="dv-tabs" role="tablist">${d.sheets.map((s)=> `<button type="button" role="tab" class="dv-tab`
+ `${s.id===d.sheet?" on":""}" data-id="${s.id}" aria-selected="${s.id===d.sheet}">${esc(s.name)}</button>`).join("")}</div>`
:"";
host.innerHTML='<div class="dv-cellbar" hidden><b class="dv-ref"></b><div class="dv-val"></div></div>'
+ `<div class="dv-scroll" tabindex="0"></div>${tabs}`;
const box=host.querySelector(".dv-scroll");
const bar=host.querySelector(".dv-cellbar");

box.addEventListener("click",(e)=>{
const td=e.target.closest?e.target.closest("td"):null;
const old=box.querySelector(".dv-sel");
if(old)old.classList.remove("dv-sel");
if(!td||!td.textContent){bar.hidden=true;return;}
td.classList.add("dv-sel");
bar.querySelector(".dv-ref").textContent=columnName(td.cellIndex - 1)+ td.parentNode.firstChild.textContent;
bar.querySelector(".dv-val").textContent=td.textContent;
bar.hidden=false;
});
host.querySelectorAll(".dv-tab").forEach((btn)=>{
btn.onclick=async()=>{
if(btn.classList.contains("on"))return;
host.querySelectorAll(".dv-tab").forEach((x)=>{x.classList.toggle("on",x===btn);x.setAttribute("aria-selected",x===btn);});
const wanted={};
host._dvState=wanted;
box.innerHTML=`<div class="dv-empty">${esc(t("cs.ne_opening"))}</div>`;
const next=await load(o,{sheet:btn.dataset.id});
if(host._dvState !==wanted||!host.isConnected)return;
if(next.kind !=="sheet"){box.innerHTML=`<div class="dv-empty">${esc(t("dv.err_unreadable"))}</div>`;return;}
drawGrid(host,o,next);
};
});
drawGrid(host,o,d);
}



function runsHtml(runs){
return(runs||[]).map((r)=>{
if(r.img)return `<span class="dv-img">${esc(t("dv.img"))}</span>`;
let h=esc(r.s);
if(r.b)h=`<b>${h}</b>`;
if(r.i)h=`<i>${h}</i>`;
if(r.u)h=`<u>${h}</u>`;
if(r.x)h=`<s>${h}</s>`;
if(r.href&&SAFE_LINK.test(r.href))h=`<a href="${esc(r.href)}" target="_blank" rel="noopener noreferrer">${h}</a>`;
return h;
}).join("");
}

function blockHtml(b){
if(b.t==="h"){
const level=Math.min(4,Math.max(1,b.level||1));
return `<h${level} class="dv-h">${runsHtml(b.runs)}</h${level}>`;
}
if(b.t==="li"){
return `<div class="dv-li" style="--dv-lv:${Math.min(6,b.level||0)}"><span class="dv-mark">${esc(b.mark||"•")}</span>`
+ `<div>${runsHtml(b.runs)}</div></div>`;
}
if(b.t==="table"){
const rows=(b.rows||[]).map((row)=> "<tr>" + row.map((c)=> `<td${c.span?` colspan="${c.span}"`:""}`
+ `${c.b?' class="dv-th"':""}>${esc(c.s)}</td>`).join("")+ "</tr>").join("");
return `<div class="dv-tblwrap"><table class="dv-tbl">${rows}</table></div>`;
}
const align=b.align==="center"||b.align==="right"?` style="text-align:${b.align}"`:"";
return `<p${align}>${runsHtml(b.runs)}</p>`;
}

function doc(host,o,d){
host.className="dv dv-doc";
const blocks=d.blocks||[];
host.innerHTML='<div class="dv-scroll" tabindex="0"><article class="dv-page">'
+(blocks.length?blocks.map(blockHtml).join(""):`<div class="dv-empty">${esc(t("dv.doc_empty"))}</div>`)
+(d.cut?`<div class="dv-foot"><span class="dv-warn">${esc(t("dv.doc_cut"))}</span></div>`:"")
+ "</article></div>";
}



function pageHtml(p,total){
const text=p.text?`<div class="dv-pgt">${esc(p.text)}</div>`:"";
const note=p.image_only?`<div class="dv-pgimg">${esc(t("dv.page_image"))}</div>`:"";
return `<section class="dv-pg"><div class="dv-pgn">${esc(t("dv.page_of",{a:p.n,b:total}))}</div>${text}${note}</section>`;
}

function pages(host,o,d){
host.className="dv dv-pdf";
const scanned=d.pages.length > 0&&d.pages.every((p)=> p.image_only&&!p.text);
host.innerHTML='<div class="dv-scroll" tabindex="0"><article class="dv-page">'
+ `<div class="dv-pdfnote"><span>${esc(t(scanned?"dv.pdf_scan":"dv.pdf_note"))}</span>`
+ `<button type="button" class="dv-orig">${esc(t("dv.pdf_open"))}</button></div>`
+ `<div class="dv-pgs">${d.pages.map((p)=> pageHtml(p,d.total)).join("")}</div><div class="dv-foot"></div></article></div>`;
host.querySelector(".dv-orig").onclick=()=>{
if(o.openOriginal)o.openOriginal();
else window.open(o.rawUrl,"_blank");
};
const box=host.querySelector(".dv-scroll");
const list=host.querySelector(".dv-pgs");
const foot=host.querySelector(".dv-foot");
const state={loaded:d.offset + d.pages.length,total:d.total,busy:false};
const drawFoot=()=>{
foot.innerHTML=state.loaded < state.total?`<button type="button" class="dv-more">${esc(t("dv.more_pages"))}</button>`:"";
const btn=foot.querySelector(".dv-more");
if(btn)btn.onclick=more;
};
async function more(){
if(state.busy||state.loaded >=state.total)return;
state.busy=true;
const next=await load(o,{offset:state.loaded});
state.busy=false;
if(!list.isConnected)return;
if(next.error||next.missing||!next.pages||!next.pages.length){state.total=state.loaded;drawFoot();return;}
list.insertAdjacentHTML("beforeend",next.pages.map((p)=> pageHtml(p,d.total)).join(""));
state.loaded=next.offset + next.pages.length;
drawFoot();
}
drawFoot();
watchFoot(box,foot,more);
}

async function mount(host,o){
host.className="dv";
host.innerHTML=`<div class="dv-empty">${esc(t("cs.ne_opening"))}</div>`;
const d=await load(o);
if(!host.isConnected)return "gone";
if(d.missing)return "missing";
if(d.kind==="sheet")sheet(host,o,d);
else if(d.kind==="doc")doc(host,o,d);
else if(d.kind==="pages")pages(host,o,d);
else{fail(host,o,d.error);return "failed";}
return "ok";
}



const pdfInline=()=> navigator.pdfViewerEnabled !==false;



function modeSwitch(c,frame){
const seg=document.createElement("span");
seg.className="ne-seg eb-desk";
[["dv.mode_original","frame"],["dv.mode_reading","reading"]].forEach(([key,mode])=>{
const b=document.createElement("button");
b.type="button";b.textContent=t(key);
b.classList.toggle("active",(mode==="frame")===frame);
b.onclick=()=>{if((mode==="frame")!==frame)c.draw(mode);};
seg.appendChild(b);
});
return seg;
}





function open(c){
const pdf=c.ext===".pdf";
const frame=pdf&&pdfInline()&&c.mode !=="reading";
if(pdf&&pdfInline())c.actions.insertBefore(modeSwitch(c,frame),c.actions.firstChild);
if(frame){
const label=esc(t("cs.ne_close"));
c.body.innerHTML=`<div class="ne-pdf"><iframe class="ne-frame" src="${esc(c.rawUrl)}"></iframe></div>`
+ `<button type="button" class="pdf-float-close" title="${label}" aria-label="${label}">${c.closeIcon}</button>`;
c.body.querySelector(".pdf-float-close").onclick=c.close;
return null;
}
const o=Object.assign({},c);
if(pdf)o.openOriginal=()=>{if(pdfInline())c.draw("frame");else window.open(c.rawUrl,"_blank");};
return mount(c.host,o).then((res)=>{if(res==="missing"&&c.host.isConnected)c.missing();});
}

const api={mount,open,pdfInline,columnName,rowsHtml,blockHtml,pageHtml};
if(typeof window !=="undefined")window.JavisDocView=api;
if(typeof module !=="undefined"&&module.exports)module.exports=api;
})();
