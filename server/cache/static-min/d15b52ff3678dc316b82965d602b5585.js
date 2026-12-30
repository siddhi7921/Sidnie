









(function(){
"use strict";
const K=window.JavisConsoleKit;
const{
esc,infoBtn,infoBody,WARN_ICON,OK_ICON,CHECK_ICON,X_ICON,LOC,SECRET_ATTRS,
saveSetting,freshSettings,forgetModelLists,safeHref,postJson,toast,
}=K;







let _modelTab="cloud";

async function renderModels(el){
const tab=(k,ico,nhan)=>
`<button class="mtab${_modelTab===k?" act":""}" data-mtab="${k}" type="button">` +
ic(ico)+ " " + esc(nhan)+ "</button>";
el.innerHTML=
'<div class="mtabs">' +
tab("cloud","globe",t("models.tab_cloud"))+
tab("local","cpu",t("models.tab_local"))+
'</div><div class="mtab-pane" id="mTabPane"></div>';
el.querySelectorAll(".mtab").forEach((b)=>{
b.onclick=()=>{_modelTab=b.dataset.mtab;renderModels(el);};
});
const pane=el.querySelector("#mTabPane");
if(_modelTab==="local")await renderModelsLocalTab(pane);
else await renderModelsCloudTab(pane);
}






const OL_LENH={
linux:"curl -fsSL https://ollama.com/install.sh | sh",
mac:"brew install ollama",
windows:"winget install Ollama.Ollama",
};


function olLenhCai(st){
const lenh=OL_LENH[st.host_platform]||OL_LENH.linux;
return st.host_platform==="mac"?lenh + "   # " + t("ol.mac_hint"):lenh;
}











function olListenCommand(st){
const host=(st&&st.docker_gateway?st.docker_gateway:"0.0.0.0")+ ":11434";
return "sudo mkdir -p /etc/systemd/system/ollama.service.d\n" +
"printf '[Service]\\nEnvironment=\"OLLAMA_HOST=" + host + "\"\\n' | sudo tee /etc/systemd/system/ollama.service.d/override.conf\n" +
"sudo systemctl daemon-reload && sudo systemctl restart ollama";
}





const OL_LENH_TIM_CONG="docker exec javis ip route | grep default";

function olGb(n){return(Math.round((n||0)*10) / 10)+ " GB";}

async function renderModelsLocalTab(el){
el.innerHTML=`<div class="pg-loading pg-page">${esc(t("common.loading"))}</div>`;
let st={};
try{st=await(await fetch("/ollama-local/status")).json();}catch(e){st={};}
if(!st.reachable)return olDrawNotConnected(el,st);
return olDrawConnected(el,st);
}

function olDrawNotConnected(el,st){
const lenh=olLenhCai(st);


const xa=st.deploy_mode==="docker";
const listenCmd=olListenCommand(st);
el.innerHTML=
'<div class="gcard ol-empty">' +
'<div class="ol-empty-ico">' + ic("cpu",{cls:"ic-xl"})+ "</div>" +

'<div class="ol-empty-title">' + esc(t("ol.title"))+ infoBtn()+ "</div>" +
infoBody('<div class="ol-empty-desc">' + esc(t("ol.desc"))+ "</div>" +
(xa?'<div class="ol-note">' + ic("info")+ "<span>" + esc(t("ol.note_docker"))+ "</span></div>" +
'<div class="ol-note ol-warn">' + ic("triangle-alert")+ "<span>" + esc(t("ol.dk_cham"))+ "</span></div>"
:""))+
(xa?"":'<div class="ol-note">' + ic("info")+ "<span>" + esc(t("ol.note_native"))+ "</span></div>")+
(xa

?'<div class="ol-step">' + esc(t("ol.dk_title"))+ "</div>" +
'<div class="ol-buoc">1. ' + esc(t("ol.dk_b1"))+ "</div>" +
'<div class="ol-buoc">2. ' + esc(t("ol.dk_b2"))+ "</div>" +
'<div class="ol-cmd"><code>' + esc(lenh)+ "</code>" +
'<button class="gcard-btn ol-copy" type="button">' + ic("copy")+ " " + esc(t("common.copy"))+ "</button></div>" +
'<div class="ol-buoc">3. ' + esc(t("ol.dk_b3"))+ "</div>" +
'<div class="ol-cmd"><code>' + esc(listenCmd)+ "</code>" +
'<button class="gcard-btn ol-copy2" type="button">' + ic("copy")+ " " + esc(t("common.copy"))+ "</button>" + infoBtn()+ "</div>" +

infoBody('<div class="ol-note ol-warn">' + ic("shield")+ "<span>" + esc(t("ol.dk_canh_bao"))+ "</span></div>")+
'<div class="ol-step">' + esc(t("ol.dk_b4"))+ "</div>"
:'<div class="ol-step">1. ' + esc(t("ol.step_install"))+ "</div>" +
'<div class="ol-cmd"><code>' + esc(lenh)+ "</code>" +
'<button class="gcard-btn ol-copy" type="button">' + ic("copy")+ " " + esc(t("common.copy"))+ "</button></div>" +
'<div class="ol-step">2. ' + esc(t("ol.step_endpoint"))+ "</div>")+




'<div class="ol-row">' +
'<input class="ol-in ol-ep" placeholder="' + esc(window.t("cs.ol_ep_ph"))+ '"' +
(st.goi_y_endpoint?' value="' + esc(st.goi_y_endpoint)+ '"':"")+ ">" +
'<button class="gcard-btn primary ol-noi" type="button">' + esc(t("ol.connect"))+ "</button>" +
"</div>" +



(xa&&!st.goi_y_endpoint
?'<div class="ol-note ol-warn">' + ic("triangle-alert")+ "<span>" +
esc(t("ol.dk_khong_do_duoc"))+ "</span></div>" +
'<div class="ol-cmd"><code>' + esc(OL_LENH_TIM_CONG)+ "</code>" +
'<button class="gcard-btn ol-copy3" type="button">' + ic("copy")+ " " +
esc(t("common.copy"))+ "</button></div>"
:"")+
(st.error?'<div class="ol-err">' + ic("triangle-alert")+ "<span>" + esc(st.error)+ "</span>" +(xa?infoBtn():"")+ "</div>":"")+



(st.error&&xa?infoBody('<div class="ol-note">' + ic("terminal")+ "<span>" + esc(t("ol.dk_chan_doan"))+ "</span></div>"):"")+
"</div>";
const cop3=el.querySelector(".ol-copy3");
if(cop3)cop3.onclick=()=>{
try{navigator.clipboard.writeText(OL_LENH_TIM_CONG);}catch(e){}
};
const cop=el.querySelector(".ol-copy2");
if(cop)cop.onclick=()=>{
try{navigator.clipboard.writeText(listenCmd);}catch(e){}
};
const inp=el.querySelector(".ol-ep");
const tryConnect=async()=>{
const v=(inp.value||inp.placeholder||"").trim();
if(!v)return;
const b=el.querySelector(".ol-noi");
b.disabled=true;b.textContent=t("ol.connecting");
const fd=new FormData();fd.append("endpoint",v);
let r={};
try{r=await(await fetch("/ollama-local/endpoint",{method:"POST",body:fd})).json();}
catch(e){r={error:String(e)};}
if(r.reachable){



if(r.canh_bao_cong_khai)alert(t("ol.canh_bao_cong_khai"));
return renderModelsLocalTab(el);
}
b.disabled=false;b.textContent=t("ol.connect");
alert((r.error||t("ol.err_connect")));

renderModelsLocalTab(el);
};
el.querySelector(".ol-noi").onclick=tryConnect;
inp.onkeydown=(e)=>{if(e.key==="Enter"){e.preventDefault();tryConnect();}};
el.querySelector(".ol-copy").onclick=()=>{
try{navigator.clipboard.writeText(lenh);}catch(e){}
};
}

async function olDrawConnected(el,st){
el.innerHTML=
'<div class="gcard ol-conn">' +
'<span class="ol-dot on"></span>' +
'<div class="grow"><div class="ol-conn-name">' + esc(t("ol.connected"))+ "</div>" +
'<div class="ol-conn-ep">' + esc(st.endpoint)+ "</div></div>" +
'<button class="gcard-btn ol-doi" type="button">' + esc(t("ol.change_ep"))+ "</button>" +
"</div>" +
'<div class="ol-sect" id="olSpecs"></div>' +
'<div class="ol-sect" id="olRec"></div>' +
'<div class="ol-sect" id="olInst"></div>' +
'<div class="ol-sect" id="olSearch"></div>';
el.querySelector(".ol-doi").onclick=async()=>{
if(!confirm(t("ol.confirm_change")))return;
const fd=new FormData();fd.append("endpoint","");
try{await fetch("/ollama-local/endpoint",{method:"POST",body:fd});}catch(e){}
renderModelsLocalTab(el);
};
await Promise.all([olDrawSpecs(el),olDrawSuggestions(el),olDrawInstalled(el)]);
olDrawSearch(el);
}

async function olDrawSpecs(el){
const host=el.querySelector("#olSpecs");
let d={};
try{d=await(await fetch("/ollama-local/specs")).json();}catch(e){return;}
const sp=d.specs||{};
const isAuto=sp.source==="auto";
const chip=(ico,nhan)=> '<span class="ol-chip">' + ic(ico)+ esc(nhan)+ "</span>";
let than="";
if(sp.source==="unknown"){


than=infoBody('<div class="ol-note">' + ic("triangle-alert")+ "<span>" + esc(t("ol.specs_unknown"))+ "</span></div>");
}else{
than='<div class="ol-chips">' +
chip("cpu",t("ol.ram")+ ": " + olGb(sp.ram_gb))+
(sp.has_gpu?chip("zap",sp.vram_gb?"GPU " + olGb(sp.vram_gb):(sp.gpu_name||"GPU"))
:chip("circle",t("ol.no_gpu")))+
chip(isAuto?"circle-check":"pencil",isAuto?t("ol.specs_auto"):t("ol.specs_manual"))+
"</div>";
}
host.innerHTML='<h3 class="ol-h">' + ic("cpu")+ " " + esc(t("ol.specs_title"))+(sp.source==="unknown"?infoBtn():"")+ "</h3>" + than +
'<div class="ol-row ol-specs-form">' +
'<input class="ol-in ol-ram" type="number" min="0" step="1" placeholder="' + esc(t("ol.ram_ph"))+ '" value="' +(sp.ram_gb||"")+ '">' +
'<input class="ol-in ol-vram" type="number" min="0" step="1" placeholder="' + esc(t("ol.vram_ph"))+ '" value="' +(sp.vram_gb||"")+ '">' +
'<button class="gcard-btn ol-luu-specs" type="button">' + esc(t("ol.save_specs"))+ "</button>" +
"</div>" +
'<div class="ol-hint">' + esc(t("ol.specs_hint"))+ "</div>";
host.querySelector(".ol-luu-specs").onclick=async()=>{
const ram=parseFloat(host.querySelector(".ol-ram").value||"0");
const vram=parseFloat(host.querySelector(".ol-vram").value||"0");
const fd=new FormData();
fd.append("ram_gb",ram);fd.append("vram_gb",vram);
fd.append("has_gpu",vram > 0?"1":"0");
try{await fetch("/ollama-local/specs",{method:"POST",body:fd});}catch(e){}
await olDrawSpecs(el);
await olDrawSuggestions(el);
};
}

function olTheModel(m,ctx){
const actionBtn=m.installed
?'<span class="ol-done">' + ic("circle-check")+ " " + esc(t("ol.installed"))+ "</span>"
:'<button class="gcard-btn primary ol-tai" type="button" data-model="' + esc(m.name)+ '">' +
ic("download")+ " " + esc(t("ol.pull"))+ "</button>";
return '<div class="ol-card" data-model="' + esc(m.name)+ '">' +
'<div class="ol-card-top"><span class="ol-card-name">' + esc(m.name)+ "</span>" +
'<span class="ol-card-size">' + olGb(m.size_gb)+ "</span></div>" +
'<div class="ol-card-desc">' + esc(m.description||"")+ "</div>" +
(m.note?'<div class="ol-card-note">' + esc(m.note)+ "</div>":"")+
'<div class="ol-tags">' +(m.tags||[]).map(x=> '<span class="ol-tag">' + esc(x)+ "</span>").join("")+ "</div>" +
'<div class="ol-card-act">' + actionBtn + "</div>" +
"</div>";
}

function olWirePullButtons(host,xong){
host.querySelectorAll(".ol-tai").forEach((b)=>{
b.onclick=()=> olPull(b,xong);
});
}



function olPull(btn,xong){
const the=btn.closest(".ol-card")||btn.parentElement;
const model=btn.dataset.model;
const act=btn.parentElement;
act.innerHTML=
'<div class="ol-prog"><div class="ol-prog-track"><div class="ol-prog-fill"></div></div>' +
'<div class="ol-prog-lbl"><span class="ol-prog-txt">' + esc(t("ol.pulling"))+ "</span>" +
'<button class="gcard-btn ol-huy" type="button">' + esc(t("ol.cancel"))+ "</button></div></div>";
const fill=act.querySelector(".ol-prog-fill");
const txt=act.querySelector(".ol-prog-txt");
const ctrl=new AbortController();
act.querySelector(".ol-huy").onclick=()=>{ctrl.abort();};

const fd=new FormData();fd.append("model",model);
fetch("/ollama-local/pull",{method:"POST",body:fd,signal:ctrl.signal})
.then(async(r)=>{
const reader=r.body.getReader();
const dec=new TextDecoder();
let dem="";
for(;;){
const{done,value}=await reader.read();
if(done)break;
dem +=dec.decode(value,{stream:true});
const logLines=dem.split("\n");
dem=logLines.pop();
for(const d of logLines){
if(!d.startsWith("data: "))continue;
let mo={};
try{mo=JSON.parse(d.slice(6));}catch(e){continue;}
if(mo.status==="__done__")continue;
if(mo.status==="error"){txt.textContent=mo.error||t("ol.err_pull");continue;}
if(mo.total){
const pc=Math.round((mo.completed||0) / mo.total*100);
fill.style.width=pc + "%";
txt.textContent=t("ol.pulling")+ " " + pc + "%";
}else if(mo.status){
txt.textContent=mo.status;
}
}
}
if(typeof xong==="function")xong();
})
.catch(()=>{


act.innerHTML='<button class="gcard-btn primary ol-tai" type="button" data-model="' +
esc(model)+ '">' + ic("download")+ " " + esc(t("ol.pull"))+ "</button>";
olWirePullButtons(act,xong);
});
}

async function olDrawSuggestions(el){
const host=el.querySelector("#olRec");
if(!host)return;
let d={};
try{d=await(await fetch("/ollama-local/recommended")).json();}catch(e){return;}
const ds=d.models||[];
host.innerHTML='<h3 class="ol-h">' + ic("sparkles")+ " " + esc(t("ol.rec_title"))+
'<span class="ol-h-sub">' + esc(t("ol.rec_sub"))+ "</span></h3>" +
(ds.length?'<div class="ol-grid">' + ds.map(m=> olTheModel(m)).join("")+ "</div>"
:'<div class="ol-empty-line">' + esc(t("ol.rec_none"))+ "</div>")+
(d.catalog_source==="builtin"
?'<div class="ol-hint">' + esc(t("ol.catalog_builtin"))+ "</div>":"");
olWirePullButtons(host,()=>{olDrawSuggestions(el);olDrawInstalled(el);});
}

async function olDrawInstalled(el,vuaDat){
const host=el.querySelector("#olInst");
if(!host)return;
let d={};
try{d=await(await fetch("/ollama-local/installed")).json();}catch(e){return;}
const ds=d.models||[];


let main={};
try{main=((await freshSettings()).model||{}).main||{};}catch(e){}
const isMainModel=(ten)=> main.provider==="ollama-local"&&main.model===ten;




const canChat=(m)=>(m&&typeof m.chat_duoc==="boolean")
?m.chat_duoc:!/embed/i.test((m&&m.name)||"");
host.innerHTML='<h3 class="ol-h">' + ic("database")+ " " + esc(t("ol.inst_title"))+
'<span class="ol-h-sub">' + ds.length + "</span></h3>" +
(vuaDat?'<div class="ol-hint ol-ok">' + esc(t("ol.set_main_ok",{ten:vuaDat}))+ "</div>":"")+
(ds.length?'<div class="ol-list">' + ds.map(m=>
'<div class="ol-row-item">' +
'<span class="ol-row-ico">' + ic("cpu")+ "</span>" +
'<span class="grow"><span class="ol-row-name">' + esc(m.name)+
(isMainModel(m.name)?'<span class="ol-badge ol-badge-main">' + esc(t("ol.is_main"))+ "</span>":"")+
(m.loaded?'<span class="ol-badge">' + esc(t("ol.loaded"))+ "</span>":"")+ "</span>" +
'<span class="ol-row-meta">' + olGb(m.size_gb)+ "</span></span>" +


(!canChat(m)
?'<span class="ol-row-note">' + ic("info")+ " " + esc(t("ol.embed_note"))+ "</span>"
:(isMainModel(m.name)?""
:'<button class="gcard-btn primary ol-main" type="button" data-model="' + esc(m.name)+ '">' +
ic("star")+ " " + esc(t("ol.use_main"))+ "</button>"))+
'<button class="gcard-btn ol-go" type="button" data-model="' + esc(m.name)+ '">' +
ic("trash-2")+ " " + esc(t("ol.remove"))+ "</button>" +
"</div>").join("")+ "</div>"
:'<div class="ol-empty-line">' + esc(t("ol.inst_none"))+ "</div>");
host.querySelectorAll(".ol-main").forEach((b)=>{
b.onclick=async()=>{
b.disabled=true;
await saveSetting("model",{main:{provider:"ollama-local",model:b.dataset.model}});
olDrawInstalled(el,b.dataset.model);
};
});
host.querySelectorAll(".ol-go").forEach((b)=>{
b.onclick=async()=>{
if(!confirm(t("ol.confirm_remove",{ten:b.dataset.model})))return;
const fd=new FormData();fd.append("model",b.dataset.model);
try{await fetch("/ollama-local/delete",{method:"POST",body:fd});}catch(e){}
olDrawInstalled(el);olDrawSuggestions(el);
};
});
}

function olDrawSearch(el){
const host=el.querySelector("#olSearch");
if(!host)return;
const chip=(k,nhan)=> '<button class="ol-fchip" data-cap="' + k + '" type="button">' + esc(nhan)+ "</button>";
host.innerHTML='<h3 class="ol-h">' + ic("search")+ " " + esc(t("ol.find_title"))+ "</h3>" +
'<div class="ol-row"><input class="ol-in ol-q" placeholder="' + esc(t("ol.find_ph"))+ '"></div>' +
'<div class="ol-chips ol-filters">' + chip("",t("ol.cap_all"))+ chip("tools","tools")+
chip("thinking","thinking")+ chip("vision","vision")+ chip("embedding","embedding")+ "</div>" +
'<div class="ol-grid ol-kq"></div>';
const kq=host.querySelector(".ol-kq");
const o=host.querySelector(".ol-q");
let cap="";
let timer=null;
const runSearch=async()=>{
const p=new URLSearchParams({q:o.value.trim(),capability:cap});
let d={};
try{d=await(await fetch("/ollama-local/search?" + p)).json();}catch(e){return;}
const ds=d.models||[];
kq.innerHTML=ds.length?ds.map(m=> olTheModel(m)).join("")
:'<div class="ol-empty-line">' + esc(t("ol.find_none"))+ "</div>";
olWirePullButtons(kq,()=>{olDrawInstalled(el);runSearch();});
};
o.oninput=()=>{clearTimeout(timer);timer=setTimeout(runSearch,300);};
host.querySelectorAll(".ol-fchip").forEach((b)=>{
b.onclick=()=>{
cap=b.dataset.cap;
host.querySelectorAll(".ol-fchip").forEach(x=> x.classList.toggle("on",x===b));
runSearch();
};
});
host.querySelector('.ol-fchip[data-cap=""]').classList.add("on");
runSearch();
}




const GW_CARDS=["openai-compat","anthropic-compat"];
const GW_TEXT={
"openai-compat":{add:"models.adv_add_note",base:"models.oc_base_ph",key:"models.oc_key_ph",needKey:false},
"anthropic-compat":{add:"models.ac_add_note",base:"models.ac_base_ph",key:"models.ac_key_ph",needKey:true},
};
const isGw=(pid)=> GW_CARDS.indexOf(pid)>=0;

async function renderModelsCloudTab(el){


if(!el._ordDrawn)el.innerHTML=`<div class="pg-loading pg-page">${esc(t("common.loading"))}</div>`;
const seq=el._ordSeq=(el._ordSeq||0)+ 1;
const s=await freshSettings();
const m=s.model||{};
const providers=m.providers||[];


















let claudeSt=null;
try{
const ac=new AbortController();
const hen=setTimeout(()=> ac.abort(),2500);
try{claudeSt=await(await fetch("/claude/status",{signal:ac.signal})).json();}
finally{clearTimeout(hen);}
}catch(e){}
if(seq !==el._ordSeq)return;
const claudeOn=!!(claudeSt&&claudeSt.connected);


const provOn=(p)=>(p.id==="anthropic-cli"?claudeOn:!!p.configured);
const provList=providers.map((p,i)=>({p,i}))
.sort((a,b)=>(provOn(b.p)- provOn(a.p))||(a.i - b.i))
.map(x=> x.p);




const R=m.routing||{};
MODEL_DEFAULTS=R.defaults||{};
const pById=(id)=> providers.find(p=> p.id===id);
const claudeP=pById("anthropic-cli")||{};
const claudeOut=!!(claudeSt&&!claudeSt.connected&&!claudeSt.unknown&&!claudeSt.cli_missing
&&!(claudeP.auth_mode==="api_key"&&claudeP.auth_api_key_set));
const order=(R.order||[]).filter(id=> pById(id)&&!(id==="anthropic-cli"&&claudeOut));
const connList=order.map(pById);
const offList=provList.filter(p=> order.indexOf(p.id)< 0);
const prof=(id)=>(R.profiles||{})[id]||{model:"",reasoning:"high"};
const multiKey=R.multi_key||[];
const accts=m.accounts||{};
ACCT_NAMES={};
ACCT_ITEMS={};
ACCT_KEYED={"anthropic-cli":claudeP.auth_mode==="api_key"};
TAG_PLAN={};
PLAN_CLI.forEach(pid=>{const pp=pById(pid);if(pp&&pp.plan&&!ACCT_KEYED[pid])TAG_PLAN[pid]=pp.plan;});
PLAN_CLI.forEach(pid=>{
const l=accts[pid]||[];
ACCT_ITEMS[pid]=l;
const a=l.find(x=> x.main||x.id==="main");
if(a&&a.label)ACCT_NAMES[pid]=a.label;
});
const bgCfg=R.background||{provider:"anthropic-cli",model:"",reasoning:"high"};
const bgP=pById(bgCfg.provider)||{};
const bgUse=R.bg_in_use||null;
const ui=el._ordUi||(el._ordUi={showOff:false,set:false});


const showOff=ui.set?ui.showOff:!connList.length;

const KEYFIELD={"openrouter":"openrouter_key","anthropic-api":"anthropic_api_key","openai":"openai_api_key","gemini":"gemini_api_key","groq":"groq_api_key","deepseek":"deepseek_api_key","ollama":"ollama_key","openai-compat":"openai_compat_key","anthropic-compat":"anthropic_compat_key"};

const effName=(v)=> t((window.JavisEffortSlider&&window.JavisEffortSlider.LABEL_KEY[v])||"eff.off");
const FAST_BOLT='<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/></svg>';
const chatLive=(p,ord)=> !!ord&&ord.idx > 0&&R.chat_in_use===p.id;


const isBg=(p)=> bgCfg.provider===p.id;
const ordBadges=(p,ord)=> `<div class="ord-badges-m">${ord.idx===0
?`<span class="prov-badge">${ic("star")}MAIN</span>`
:`<span class="ord-pos">${esc(t("models.ord_backup",{n:ord.idx}))}</span>`}${chatLive(p,ord)
?`<span class="prov-badge ord-live">${ic("zap")}${esc(t("models.ord_live"))}</span>`:""}${isBg(p)
?`<span class="prov-badge ord-bgb">${ic("workflow")}${esc(t("models.badge_bg"))}</span>`:""}</div>`;


const fastOk=(pid,model)=> !!(window.JavisModelBar&&window.JavisModelBar.fastNote
&&window.JavisModelBar.fastNote(pid,model).supported);
const effChip=(pid,level)=>{
const model=pid==="__bg"?bgCfg.model:prof(pid).model;
const prov=pid==="__bg"?bgCfg.provider:pid;
return `<button type="button" class="cp-eff ord-echip" data-ordpop="eff" aria-expanded="false" title="${esc(t("eff.head"))}"><span class="ord-etxt">${esc(effName(level))}</span><span class="cp-eff-fast ord-fast" data-ok="${fastOk(prov,model)?1:0}"${m.fast===true&&fastOk(prov,model)?"":" hidden"}>${FAST_BOLT}</span><span class="mb-caret">▾</span></button>`;
};
const ordChips=(p)=>{
const pr=prof(p.id);
return `<div class="ord-chips" data-p="${esc(p.id)}">
          <button type="button" class="mb-chip ord-mchip" data-ordpop="model" aria-expanded="false" title="${esc(t("models.change_model"))}">${ic("cpu")}<span class="ord-mtxt">${esc(pr.model||defName(p.id))}</span>${ic("chevron-up",{cls:"ord-up"})}</button>
          ${p.id==="muse"?"":effChip(p.id,pr.reasoning)}
        </div>`;
};


const limitedAt=R.limited||{};
const clock=(ts)=>{
const d=new Date(ts*1000);
const o={hour:"2-digit",minute:"2-digit"};
return d.toDateString()===new Date().toDateString()?d.toLocaleTimeString([],o)
:d.toLocaleString([],Object.assign({day:"2-digit",month:"2-digit"},o));
};
const cardOpen=(p)=> `<div class="prov-card${p.is_main?" main":""}" data-offp="${esc(p.id)}">`;

const nowS=Date.now() / 1000;
const acctReady=(a)=> a.enabled&&!(a.resting_until > nowS);
const ST_IC={ready:"circle-check",rest:"clock",off:"pause"};
const multiPlan=R.multi_plan||[];
const planReady=(a)=> a.enabled&&a.signed_in&&!(a.resting_until > nowS);
const byKey=(p)=> p.id==="anthropic-cli"&&p.auth_mode==="api_key";
const hasRows=(p)=> isGw(p.id)||p.id==="muse"||multiKey.indexOf(p.id)>=0
||(PLAN_CLI.indexOf(p.id)>=0&&!byKey(p)&&(accts[p.id]||[]).length > 0);
const{arrows,acctRow,cardName}=window.JavisModelsPanel;
const acctList=(p)=>{
const list=accts[p.id]||[];
const cur=list.find(acctReady);
const useChat=R.chat_in_use===p.id,useBg=!!bgUse&&bgUse.provider===p.id;
return list.map((a,i)=>{
const isCur=!!cur&&cur.id===a.id;
const cls=!a.enabled?"off":a.resting_until > nowS?"rest":"ready";
const st=cls==="off"?t("models.acct_off"):cls==="rest"?t("models.acct_rest",{gio:clock(a.resting_until)})
:t("models.acct_ready");
return acctRow({dnd:"acct:" + p.id,id:a.id,name:a.label,icon:"key-round",cls,st:(a.key?a.key + " · ":"")+ st,
off:!a.enabled,chat:isCur&&useChat,bg:isCur&&useBg,menu:'data-acct-menu="1"',i,n:list.length});
}).join("");
};


const RING={"anthropic-cli":1,"openai-oauth":1};
const planAccts=(p)=>{
const list=accts[p.id]||[];
const cur=list.find(planReady);
const useChat=R.chat_in_use===p.id,useBg=!!bgUse&&bgUse.provider===p.id;
return list.map((a,i)=>{
const isCur=!!cur&&cur.id===a.id;
const cls=!a.enabled||a.locked||!a.signed_in?"off":a.resting_until > nowS||a.token_expired?"rest":"ready";


const tokEnd=a.signed_in&&a.token_expires_at&&(a.token_expired||(a.token_days_left||0)<=14)
?" · " + tokenEnd(a):"";
const st=cls==="rest"&&a.token_expired?tokenEnd(a)
:(!a.enabled?t("models.acct_off"):a.locked?t("models.pacct_lock"):!a.signed_in?t("models.pacct_out")
:cls==="rest"?t("models.acct_rest",{gio:clock(a.resting_until)}):t("models.acct_ready"))+ tokEnd;
return acctRow({dnd:"pacct:" + p.id,id:a.id,name:planAcctName(a,i),icon:"user",ring:RING[p.id]?p.id:"",cls,st,
off:!a.enabled,chat:isCur&&useChat,bg:isCur&&useBg,menu:'data-acct-menu="1"',i,n:list.length});
}).join("");
};





const logoTile=(p,on,resting)=>{
const L=window.JavisProviderLogos,svg=L?L.svg(p.id):"";
return `<span class="prov-logo${svg?"":" ic-tile"}">${svg||ic("key-round")}<span class="prov-dot${limitedAt[p.id]||resting?" rest":on?" on":""}"></span></span>`;
};

const PLAN_TAG={"openai-oauth":"models.tag_chatgpt","grok-cli":"models.tag_xai","antigravity-cli":"models.tag_google",
"anthropic-cli":"models.tag_claude"};
const kindTag=(p)=>{
if(p.id==="muse")return t("models.tag_muse");
if(p.id==="anthropic-cli"&&p.auth_mode==="api_key")return t("models.tag_api");
if(PLAN_TAG[p.id])return p.plan?t("models.tag_plan",{goi:p.plan}):t(PLAN_TAG[p.id]);
if(isGw(p.id))return t("models.tag_keys",{n:(accts[p.id]||[]).length||(p.configured?1:0)});
return t(p.id==="ollama-local"?"models.tag_addr":"models.tag_api");
};
const statusIc=(on)=> on?ic("circle-check"):"";

const provHead=(p,on,statusText,withInfo)=> `
        <div class="prov-head">
          ${logoTile(p,on)}
          <div class="prov-info">
            <div class="prov-name">${esc(p.label)} <span class="prov-kind">${esc(kindTag(p))}</span>${withInfo?infoBtn():""}</div>
            <div class="prov-status ${on?"on":""}">${statusIc(on)}<span>${on?bare(statusText):statusText}</span></div>
          </div>
        </div>`;



const cliSetup=(p,ten)=>{
if(p.cli_found)return "";
if(p.tu_cai==="installing"){
return `<div class="prov-steps"><div>${ic("loader",{cls:"ic-spin"})} ${esc(t("models.cli_auto_installing",{ten}))}</div></div>`;
}
const head=p.tu_cai==="failed"?t("models.cli_auto_failed",{ten}):t("models.cli_install");
return `<div class="prov-steps"><div>${esc(head)}<br><code>${esc(p.cai_lenh||"")}</code></div></div>`;
};


const MUSE_IC={ready:"circle-check",rest:"circle-alert",off:"pause"};


const museGuide=()=> `<a class="prov-doc" href="https://git.javisos.com/javis-os/blob/docs/${
(window.JavisI18n&&window.JavisI18n.lang()==="vi")?"":"en/"}37-muse.md" target="_blank" rel="noopener">${
ic("book-open")}${esc(t("models.muse_guide"))} ↗</a>`;
const museRows=(p)=>((p.muse||{}).accounts||[]).map(a=>{
const cls=!a.enabled?"off":(a.error&&!a.online)?"rest":"ready";
const st=cls==="off"?t("models.acct_off"):cls==="rest"?t("models.muse_acct_err"):t("models.acct_ready");
return acctRow({id:a.id,name:a.label||t("models.muse_acct_n"),icon:"user",ics:MUSE_IC,cls,st,off:!a.enabled,
menu:`data-muse-menu="${esc(a.id)}"`});
}).join("");
const museDown=(mu)=> mu.ok===false?`<div class="prov-note warn"><div>${WARN_ICON} <b>${esc(t("models.muse_gw_down"))}</b></div><div>${esc(mu.error||"")}</div><div>${museGuide()}</div></div>`:"";
const museForm=(p,mu)=> `<div class="prov-action muse-form" style="flex-wrap:wrap">
          <input class="js-input prov-acname" data-muse-f="label" maxlength="60" autocomplete="off" spellcheck="false" placeholder="${esc(t("models.acname_ph"))}">
          <textarea class="js-input muse-cookie" data-muse-f="cookie" rows="3" autocomplete="off" spellcheck="false" placeholder="${esc(t("models.muse_cookie_ph"))}"></textarea>
          <button class="gcard-btn" data-muse-connect="1">${esc(t("models.muse_connect"))}</button>
          <span id="museMsg" class="gcard-meta" style="flex:1;min-width:200px"></span>
        </div>
        <details class="prov-help"><summary>${esc(t("models.muse_cookie_q"))}</summary>
          <ol class="muse-steps"><li>${esc(t("models.muse_step1"))}</li><li>${esc(t("models.muse_step2"))}</li>
            <li>${esc(t("models.muse_step3"))}</li><li>${esc(t("models.muse_step4"))}</li></ol></details>
        <details class="prov-help"${mu.ok===false?" open":""}><summary>${esc(t("models.muse_gw_q"))}</summary>
          <div class="muse-gw">
            <input class="js-input" data-muse-f="base" inputmode="url" autocomplete="off" spellcheck="false" placeholder="${esc(t("models.muse_base_ph"))}" value="${esc(p.muse_base||"")}">
            <input class="js-input" data-muse-f="key" ${SECRET_ATTRS} placeholder="${esc(t(mu.key_from==="page"?"models.muse_key_keep":"models.muse_key_ph"))}">
            <div class="gcard-meta">${esc(t("models.muse_gw_note"))}</div>
          </div></details>
        ${museGuide()}`;
const museCard=(p)=>{
const mu=p.muse||{};
return `${cardOpen(p)}
          ${provHead(p,!!p.configured,p.configured?t("models.st_connected"):t("models.st_not_connected"),true)}
          ${infoBody(esc(t("models.muse_note"))+ " " + museGuide())}
          ${museDown(mu)}
          ${museForm(p,mu)}
        </div>`;
};






const cliWarn=(p,ten)=>{
if(p.cli_found !==false)return "";
const signedIn=p.configured&&p.kind==="oauth";

const firstKey=signedIn?"models.cliw_on"
:(p.auth_mode==="api_key"?"models.cliw_off_key":"models.cliw_off");
const how=p.docker
?`<div>${esc(t("models.cliw_docker"))}</div>`
:`<div>${esc(t("models.cliw_manual"))}</div>
             <div class="prov-cmd"><code>${esc(p.cai_lenh||"")}</code></div>
             <div>${esc(t(p.kind==="cli"?"models.cliw_after":"models.cliw_after_plain"))}</div>
             <details class="prov-help"><summary>${esc(t("models.cliw_help_q"))}</summary>
               <div>${esc(t("models.cliw_help",{env:p.cli_env||""}))}</div></details>`;
return `<div class="prov-note warn" id="cliWarn-${ten}">
            <div>${WARN_ICON} <b>${esc(t("models.cli_missing"))} <code>${ten}</code></b></div>
            <div>${esc(t(firstKey))}</div>
            ${how}
          </div>`;
};

const claudeAuth=(p)=> byKey(p)?`<div class="prov-auth">
            <div class="prov-auth-title">${esc(t("models.auth_title"))}${infoBtn()}</div>
            ${infoBody(`<div class="prov-auth-note"><b>${esc(t("models.auth_key"))}</b> ${esc(t("models.auth_key_d"))}</div>
              <div class="prov-auth-note">${esc(t("models.auth_key_gone"))}</div>`)}
            <label class="prov-auth-opt"><input type="radio" name="claudeAuth" value="subscription">
              <span><b>${esc(t("models.auth_sub"))}</b> ${esc(t("models.auth_sub_d"))}</span></label>
            <label class="prov-auth-opt"><input type="radio" name="claudeAuth" value="api_key" checked>
              <span><b>${esc(t("models.auth_key"))}</b>
              ${p.auth_api_key_set?"":` <i>${esc(t("models.auth_key_none"))}</i>`}</span></label>
          </div>`:p.auth_warning?`<div class="prov-auth">
            <div class="prov-auth-warn">${WARN_ICON} ${esc(t("models.auth_warn_short"))}${infoBtn()}</div>
            ${infoBody(`<div class="prov-auth-warn">${WARN_ICON} ${esc(p.auth_warning)}</div>`)}
          </div>`:"";

const provCard=(p)=>{
if(p.id==="muse")return museCard(p);
const on=p.configured;
if(p.kind==="oauth"){
const st=on
?t("models.st_connected")+ esc(acctLine(p.id,[p.plan]))+ " · " + p.models.length + " model"
:t("models.st_not_connected")+ " · " + p.models.length + " model";
return `${cardOpen(p)}
          ${provHead(p,on,st,false)}
          ${cliWarn(p,"codex")}
          ${p.cli_found===false?"":`<div class="prov-note" id="codexUpd" style="display:none"></div>`}
          <div class="prov-action" style="flex-wrap:wrap">
            ${on
?`<button class="gcard-btn ghost" data-oauth-disc="1">${esc(t("models.disconnect"))}</button>`
:`${acctNameField(p.id)}<button class="gcard-btn" data-oauth-login="1">${esc(t("models.login_gpt"))}</button>
                 <button class="gcard-btn ghost" data-oauth-browser="1">${esc(t("models.via_browser"))}</button>`}
            <span id="oauthMsg" class="gcard-meta" style="margin-left:10px;flex:1;min-width:220px"></span>
          </div>
        </div>`;
}
if(p.id==="grok-cli"){




const dn=p.dang_nhap||{};
const st=on
?t("models.st_logged_in")+ esc(acctLine(p.id,[p.account,p.plan]))+ " · " + p.models.length + " model"
:(p.cli_found?t("models.st_cli_no_login"):t("models.st_no_cli",{ten:"Grok Build CLI"}));
return `${cardOpen(p)}
          ${provHead(p,on,st,true)}
          ${infoBody(esc(t("models.grok_note")))}
          ${cliSetup(p,"Grok Build")}
          <div id="grokBox" class="prov-steps" style="display:none"></div>
          ${on&&p.cli_found?`<div class="prov-note" id="grokUpd" style="display:none"></div>`:""}
          <div class="prov-action" style="flex-wrap:wrap">
            ${on
?`<button class="gcard-btn ghost" data-grokcheck="1">${esc(t("qs.recheck"))}</button>
                 <button class="gcard-btn ghost" data-grokdisc="1">${esc(t("models.disconnect"))}</button>`
:`${acctNameField(p.id)}<button class="gcard-btn" data-groklogin="1">${esc(t("auth.submit"))}</button>
                 <button class="gcard-btn ghost" data-grokcheck="1">${esc(t("qs.recheck"))}</button>`}
            <span id="grokMsg" class="gcard-meta" style="margin-left:10px;flex:1;min-width:200px">${on?"":esc(p.auth_error||"")}</span>
          </div>
        </div>`;
}
if(p.id==="antigravity-cli"){








const dn=p.dang_nhap||{};
const off=!!p.javis_off;
const st=on
?t("models.st_logged_in")+ esc(acctNameTag(p.id))+(p.auth_method?" · " + esc(p.auth_method):"")
+ " · " + p.models.length + " model"
:off?t("models.agy_off")
:(p.cli_found?t("models.st_cli_no_login"):t("models.st_no_cli",{ten:"Antigravity CLI"}));
return `${cardOpen(p)}
          ${provHead(p,on,st,true)}
          ${infoBody(esc(t("models.agy_note")))}
          ${cliSetup(p,"Antigravity CLI")}
          ${on||off?"":`<div class="prov-steps">
            <div><b>${esc(t("models.agy_login"))}</b> <code>${esc(dn.dang_nhap||"agy")}</code>${dn.ghi_chu||dn.cuu_ho?infoBtn():""}</div>
            ${dn.ghi_chu||dn.cuu_ho?infoBody(esc(dn.ghi_chu||"")+(dn.cuu_ho?`<div>${esc(dn.cuu_ho)}</div>`:"")):""}
            <div>${esc(t("models.agy_done"))}</div>
          </div>`}
          ${off?`<div class="ord-offnote">${ic("info")}<span>${esc(t("models.agy_off_note"))}</span></div>`:""}
          ${on&&p.cli_found?`<div class="prov-note" id="agyUpd" style="display:none"></div>`:""}
          <div class="prov-action" style="flex-wrap:wrap">
            ${off
?`<button class="gcard-btn" data-agyon="1">${ic("plug-zap")} ${esc(t("models.reconnect"))}</button>`
:`${on?"":acctNameField(p.id)}<button class="gcard-btn ghost" data-agycheck="1">${esc(t("qs.recheck"))}</button>
                 ${on?`<button class="gcard-btn ghost" data-agydisc="1">${esc(t("models.disconnect"))}</button>`:""}`}
            <span id="agyMsg" class="gcard-meta" style="margin-left:10px;flex:1;min-width:200px">${on||off?"":esc(p.auth_error||"")}</span>
          </div>
        </div>`;
}
if(p.kind==="cli"){







return `${cardOpen(p)}
          <div class="prov-head">
            ${logoTile(p,p.cli_found !==false)}
            <div class="prov-info">
              <div class="prov-name">${esc(p.label)} <span class="prov-kind">${esc(kindTag(p))}</span></div>
              <div class="prov-status" id="cliStatus">${esc(p.cli_found===false
?t("models.st_no_cli",{ten:"Claude Code"}):t("models.checking"))}</div>
            </div>
          </div>
          ${cliWarn(p,"claude")}
          <div id="cliAction"></div>
          <div class="prov-note" id="cliUpd"></div>
          ${claudeAuth(p)}
        </div>`;
}
const masked=(m[KEYFIELD[p.id]]||"").slice(-4);
if(p.id==="openai-compat"){



return `${cardOpen(p)}
          ${provHead(p,on,(on?t("models.st_connected"):t("models.st_not_connected"))+ " · " + p.models.length + " model",true)}
          ${infoBody(esc(t("models.oc_note")))}
          <div class="prov-action" style="flex-wrap:wrap">
            <input class="js-input" id="ocLabel" spellcheck="false" style="flex:1 1 100%" placeholder="${esc(t("models.adv_label_ph"))}">
            <input class="js-input" id="ocBase" inputmode="url" spellcheck="false" style="flex:1 1 100%" value="${esc(m.openai_compat_base||"")}" placeholder="${esc(t("models.oc_base_ph"))}">
            <input class="js-input" id="ocModels" spellcheck="false" autocomplete="off" style="flex:1 1 100%;display:none" placeholder="${esc(t("models.adv_models_ph"))}">
            <input class="js-input" id="ocKey" ${SECRET_ATTRS} style="flex:1" placeholder="${on&&masked?esc(t("models.key_change_ph",{duoi:masked})):esc(t("models.oc_key_ph"))}">
            <button class="gcard-btn" id="ocSave">${on?esc(t("common.save")):esc(t("models.connect"))}</button>
            ${on?`<button class="gcard-btn ghost" data-disc="${p.id}">${esc(t("models.disconnect"))}</button>`:""}
            <span id="ocMsg" class="gcard-meta" style="flex:1 1 100%"></span>
          </div>
        </div>`;
}
if(p.id==="anthropic-compat"){


const typed=(m.anthropic_compat_models||[]).join(", ");
return `${cardOpen(p)}
          ${provHead(p,on,(on?t("models.st_connected"):t("models.st_not_connected"))+ " · " + p.models.length + " model",true)}
          ${infoBody(esc(t("models.ac_note")))}
          <div class="prov-action" style="flex-wrap:wrap">
            <input class="js-input" id="acLabel" spellcheck="false" style="flex:1 1 100%" placeholder="${esc(t("models.adv_label_ph"))}">
            <input class="js-input" id="acBase" inputmode="url" spellcheck="false" style="flex:1 1 100%" value="${esc(m.anthropic_compat_base||"")}" placeholder="${esc(t("models.ac_base_ph"))}">
            <input class="js-input" id="acModels" list="acModelSug" spellcheck="false" autocomplete="off" style="flex:1 1 100%${typed?"":";display:none"}" value="${esc(typed)}" placeholder="${esc(t("models.ac_models_ph"))}">
            <datalist id="acModelSug"></datalist>
            <input class="js-input" id="acKey" ${SECRET_ATTRS} style="flex:1" placeholder="${on&&masked?esc(t("models.key_change_ph",{duoi:masked})):esc(t("models.ac_key_ph"))}">
            <button class="gcard-btn" id="acSave">${on?esc(t("common.save")):esc(t("models.connect"))}</button>
            ${on?`<button class="gcard-btn ghost" data-disc="${p.id}">${esc(t("models.disconnect"))}</button>`:""}
            <span id="acMsg" class="gcard-meta" style="flex:1 1 100%"></span>
          </div>
        </div>`;
}
return `${cardOpen(p)}
        ${provHead(p,on,(on?t("models.st_connected"):t("models.st_not_connected"))+ " · " + p.models.length + " model",false)}
        ${p.needs_key
?`<div class="prov-action">${!on&&multiKey.indexOf(p.id)>=0?acctNameField(p.id):""}<input class="js-input" id="pk-${p.id}" ${SECRET_ATTRS} placeholder="${on?esc(t("models.key_change_ph",{duoi:masked})):esc(t("models.key_ph"))}"><button class="gcard-btn" data-pk="${p.id}">${on?esc(t("models.key_change")):esc(t("models.connect"))}</button>${on?`<button class="gcard-btn ghost" data-disc="${p.id}">${esc(t("models.disconnect"))}</button>`:""}</div>`
:`<div class="prov-note">${esc(t("models.no_key_note"))}</div>`}
      </div>`;
};




const cardState=(p,cc)=>{
const look=(k)=>[t(k),t("models.cs_see"),`data-panel-open="${esc(p.id)}"`];
if(limitedAt[p.id]){
const next=R.chat_in_use&&R.chat_in_use !==p.id&&order[0]===p.id;
return{cls:"rest",text:t("models.cs_rest",{gio:clock(limitedAt[p.id])}),
alert:[t(next?"models.cs_next":"models.cs_quota"),t("models.retry_now"),`data-retry="${esc(p.id)}"`]};
}
const gone=(cc&&cc.cli_missing)||p.cli_found===false;
if(gone)return{cls:"off",text:bare(t("models.st_no_cli",{ten:p.id==="openai-oauth"?"Codex":cardName(p)})),alert:look("models.cs_nocli")};
if(p.id==="muse"&&(p.muse||{}).ok===false)return{cls:"off",text:t("models.muse_gw_down"),alert:look("models.cs_gw")};
if(p.id==="muse"&&(p.muse||{}).checking)return{cls:"rest",text:t("models.checking")};
if(p.id==="anthropic-cli"&&cc&&!byKey(p)){
const login=`data-panel-open="${esc(p.id)}" data-part="login"`,tk=cc.auth_token||{};
if(cc.unknown&&!cc.connected)return{cls:"off",text:bare(t("models.st_unknown"))};
if(!cc.connected&&!(cc.auth_mode==="token"&&tk.set&&!tk.expired)){
return tk.expired?{cls:"rest",text:t("models.cs_tok_out"),alert:[t("models.cs_tok_out_d"),t("models.tok_new"),login]}
:{cls:"off",text:bare(t("models.st_no_login")),alert:[t("models.cs_login"),t("models.cs_see"),login]};
}
if(tk.set&&tk.expires_at&&(tk.expired||(tk.days_left||0)<=14)){
return{cls:"on",text:readyText(p),alert:[tk.expired?t("models.cs_tok_out_d")
:t("models.cs_tok_left",{n:Math.max(0,tk.days_left||0)}),t("models.tok_new"),login]};
}
}
if(!byKey(p)&&(accts[p.id]||[]).some(a=> a.locked))return{cls:"rest",text:readyText(p),alert:look("models.cs_locked")};
const some=!hasRows(p)||readyOf(p).ok > 0;
return{cls:some?"on":"rest",text:readyText(p),alert:some?null:look("models.cs_none")};
};
const readyOf=(p)=>{
const l=p.id==="muse"?(p.muse||{}).accounts||[]:accts[p.id]||[];
const good=p.id==="muse"?(a)=> a.enabled&&!(a.error&&!a.online)
:PLAN_CLI.indexOf(p.id)>=0?planReady:acctReady;
return{n:l.length,ok:l.filter(good).length,key:!(p.id==="muse"||PLAN_CLI.indexOf(p.id)>=0)};
};
const readyText=(p)=>{
if(!hasRows(p))return t("models.acct_ready");
const c=readyOf(p);
if(!c.n)return t("models.acct_ready");
if(c.ok < c.n)return t(c.key?"models.cs_part_key":"models.cs_part_acct",{ok:c.ok,n:c.n});
return t("models.acct_ready")+ " · " + t((c.key?"models.cs_key":"models.cs_acct")+(c.n===1?"1":""),{n:c.n});
};
const alertHtml=(a)=> a?`<div class="ord-alert">${WARN_ICON}<span>${esc(a[0])}</span><button type="button" class="ord-act" ${a[2]}>${esc(a[1])}</button></div>`:"";
const ordCard=(p,ord)=>{
const st=cardState(p,p.id==="anthropic-cli"?claudeSt:null);
return `<div class="prov-card ord-card${ord.idx===0?" main":""}${chatLive(p,ord)?" ord-inuse":""}" data-dnd="prov" data-p="${esc(p.id)}">
          <div class="ord-head">
            ${logoTile(p,st.cls==="on",st.cls==="rest")}
            <div class="ord-tx">
              <button type="button" class="ord-open" aria-haspopup="dialog"><span>${esc(cardName(p))}</span>${ic("chevron-right")}</button>
              <div class="ord-st ${st.cls}" data-ord-st>${esc(st.text)}</div>
            </div>
            ${arrows("prov",p.id,cardName(p),ord.idx,connList.length)}
          </div>
          ${ordBadges(p,ord)}
          <div data-ord-alert>${alertHtml(st.alert)}</div>
        </div>`;
};

const sec=(id,title,html,info)=> `<section class="ord-sec" data-sec="${id}">
          <div class="ord-sec-h"><h4>${esc(title)}</h4>${info?infoBtn():""}</div>${info?infoBody(info):""}${html}</section>`;
const bgRow=(p,ord)=>{
const on=isBg(p),lock=on&&ord.idx===0;
const note=on?t(lock?(bgCfg.auto?"models.bg_sw_auto":"models.bg_sw_main"):"models.bg_sw_off"):"";
return `<label class="ord-swrow"><span>${esc(t("models.bg_sw"))}${note?`<small>${esc(note)}</small>`:""}</span>
          <span class="toggle"><input type="checkbox" role="switch" data-bgsw="${esc(p.id)}"${on?" checked":""}${lock?" disabled":""}><span></span></span></label>`;
};
const btn=(attr,icon,text)=> `<button type="button" class="ord-act" ${attr}>${ic(icon)}<span>${esc(text)}</span></button>`;
const updFold=(id)=> `<details class="ord-upd" hidden><summary><b>${esc(t("models.sec_upd"))}</b><small class="ord-upd-s"></small>${ic("chevron-down")}</summary><div class="prov-note" id="${id}" style="display:none"></div></details>`;
const PANEL_CHECK={"anthropic-cli":"data-cccheck","grok-cli":"data-grokcheck","antigravity-cli":"data-agycheck"};
const PANEL_NOTE={"grok-cli":"models.grok_note","antigravity-cli":"models.agy_note","openai-compat":"models.adv_note",
"anthropic-compat":"models.adv_note"};
const gwRows=(p)=>{
const gws=accts[p.id]||[],live=gws.find(acctReady);
return gws.map((g,i)=>{
const cls=!g.enabled?"off":g.resting_until > nowS?"rest":"ready";
const st=cls==="off"?t("models.acct_off"):cls==="rest"?t("models.acct_rest",{gio:clock(g.resting_until)})
:t("models.acct_ready");
return acctRow({dnd:"adv:" + p.id,id:g.id,name:g.label,icon:"key-round",cls,off:!g.enabled,
st:g.host +(g.key?" · " + g.key:"")+ " · " + st,chat:!!live&&live.id===g.id&&R.chat_in_use===p.id,
bg:!!live&&live.id===g.id&&!!bgUse&&bgUse.provider===p.id,
menu:'data-adv-menu="1"',i,n:gws.length});
}).join("");
};
const ordPanel=(p,ord)=>{
const plan=PLAN_CLI.indexOf(p.id)>=0&&!byKey(p),isKey=multiKey.indexOf(p.id)>=0,claude=p.id==="anthropic-cli";
const muse=p.id==="muse",gw=isGw(p.id);
const rows=muse?museRows(p):gw?gwRows(p):isKey?acctList(p):plan?planAccts(p):"";
const check=PANEL_CHECK[p.id]?btn(PANEL_CHECK[p.id]+ '="1"',"refresh-cw",t("models.check_short")):"";
const msg={"openai-oauth":"oauthMsg","grok-cli":"grokMsg","antigravity-cli":"agyMsg"}[p.id];
const tail=(p.id==="grok-cli"?`<div id="grokBox" class="prov-steps" style="display:none"></div>`:"")
+(msg?`<div id="${msg}" class="gcard-meta ord-pmsg"></div>`:"");

const hasAcc=!!rows||muse;
const accSec=hasAcc?sec("acc",t(gw||isKey?"models.sec_keys":"models.pacct_h"),`${rows?`<ol class="ord-accts" data-p="${esc(p.id)}">${rows}</ol>`:""}
          <div class="ord-alert" data-share-warn hidden></div>
          <div class="ord-acts">${plan&&multiPlan.indexOf(p.id)>=0?btn(`data-addacc="${esc(p.id)}"`,"user-plus",t("models.pacct_add")):""}${
gw||isKey?btn(`data-addkey="${esc(p.id)}"`,"plus",t("models.acct_add")):""}${
muse?btn('data-museadd="1"',"user-plus",t("models.pacct_add"))+ btn('data-musegw="1"',"plug-zap",t("models.muse_gw_t")):""}${check}</div>
          <div data-share-form></div>${tail}`,
plan?esc(t(p.id==="antigravity-cli"?"models.agy_pacct_note":"models.pacct_note")):""):"";
const key=p.needs_key&&KEYFIELD[p.id]&&!hasAcc?`<div class="prov-action"><input class="js-input" id="pk-${esc(p.id)}" ${SECRET_ATTRS} placeholder="${esc(t("models.key_change_ph",{duoi:(m[KEYFIELD[p.id]]||"").slice(-4)}))}"><button class="gcard-btn" data-pk="${esc(p.id)}">${esc(t("models.key_change"))}</button></div>`:"";
const login=(claude?`<div id="cliAction"></div>${claudeAuth(p)}`:key)+(hasAcc?"":(check?`<div class="ord-acts">${check}</div>`:"")+ tail);
const st=claude?(p.cli_found===false?bare(t("models.st_no_cli",{ten:"Claude Code"})):t("models.checking"))
:p.id==="openai-oauth"?bare(t("models.st_connected"))+ acctLine(p.id,[p.plan])
:p.id==="grok-cli"?bare(t("models.st_logged_in"))+ acctLine(p.id,[p.account,p.plan])
:p.id==="antigravity-cli"?bare(t("models.st_logged_in"))+ acctNameTag(p.id)+(p.auth_method?" · " + p.auth_method:"")
:muse&&(p.muse||{}).ok===false?t("models.muse_gw_down"):bare(t("models.st_connected"));
const models=!claude&&(p.models||[]).length?" · " + p.models.length + " model":"";
const note=PANEL_NOTE[p.id]?infoBody(esc(t(PANEL_NOTE[p.id]))):muse?infoBody(esc(t("models.muse_note"))+ " " + museGuide()):"";
return `<div class="ord-panel" data-panel="${esc(p.id)}" hidden><div class="ord-panel-box" role="dialog" aria-modal="true" aria-label="${esc(cardName(p))}" tabindex="-1">
          <div class="ord-ph">${logoTile(p,p.cli_found !==false)}
            <div class="ord-ph-t"><b>${esc(cardName(p))}</b><small>${esc(kindTag(p))} · <span${claude?' id="cliStatus"':""}>${esc(st + models)}</span></small></div>
            ${note?infoBtn():""}<button type="button" class="ord-sheet-x ord-panel-x" aria-label="${esc(t("common.close"))}">${X_ICON}</button></div>
          ${note}
          ${limitedAt[p.id]?alertHtml([t("models.cs_rest",{gio:clock(limitedAt[p.id])}),t("models.retry_now"),`data-retry="${esc(p.id)}"`]):""}
          ${claude?cliWarn(p,"claude"):p.id==="openai-oauth"?cliWarn(p,"codex"):p.id==="grok-cli"?cliSetup(p,"Grok Build")
:p.id==="antigravity-cli"?cliSetup(p,"Antigravity CLI"):muse?museDown(p.muse||{}):""}
          ${sec("bg",t("models.sec_bg"),bgRow(p,ord))}
          ${sec("model",t("models.sec_model"),ordChips(p))}
          ${accSec}
          ${login?sec("login",t("models.sec_login"),login):""}
          ${claude?updFold("cliUpd"):p.id==="openai-oauth"?updFold("codexUpd"):p.id==="grok-cli"?updFold("grokUpd")
:p.id==="antigravity-cli"?updFold("agyUpd"):""}
          ${byKey(p)?"":`<button type="button" class="ord-disc" data-disccard="${esc(p.id)}">${esc(t("models.disc_card",{ten:cardName(p)}))}</button>`}
        </div></div>`;
};

const bgName=bgCfg.model||defName(bgCfg.provider);

const bgAuto=!!bgCfg.auto;
const bgAutoSub=bgAuto?t("models.bg_auto_sub",{nha:bgP.label||bgCfg.provider,
nhe:bgCfg.light||defName(bgCfg.provider),giua:bgName}):"";
const useP=bgUse?(pById(bgUse.provider)||{}):{};
const bgLine=!bgUse?`<div class="aux-note warn">${WARN_ICON} ${esc(t("models.bg_none"))}</div>`
:bgUse.step !=="background"?`<div class="aux-note">${esc(t("models.bg_using",{bg:bgName,
dung:(useP.label||bgUse.provider)+ " · " +(bgUse.model||defName(bgUse.provider))}))}</div>`:"";
const moreHtml=offList.length?`<div class="cview-section${connList.length?"":" ord-first"}">
        ${connList.length?"":`<div class="prov-note warn">${WARN_ICON} ${esc(t("models.ord_empty"))}</div>`}
        <button type="button" class="ord-more" id="ordMore" aria-controls="ordOff" aria-expanded="${showOff?"true":"false"}">
          <span class="ord-stack">${offList.filter(p=> window.JavisProviderLogos&&window.JavisProviderLogos.has(p.id)).slice(0,3)
.map(p=> `<span class="prov-logo mini">${window.JavisProviderLogos.svg(p.id)}</span>`).join("")||`<span class="prov-logo mini ic-tile">${ic("plug")}</span>`}</span>
          <span class="ord-more-t"><b>${esc(t("models.connect_more"))}</b><span>${esc(offList.slice(0,4).map(p=> p.label).join(", ")
+(offList.length > 4?" " + t("models.connect_more_n",{n:offList.length - 4}):""))}</span></span>
          ${ic("chevron-down",{cls:"ord-more-c"})}
        </button>
        <div class="prov-list ord-off" id="ordOff" ${showOff?"":"hidden"}>${offList.map(p=> provCard(p)).join("")}</div>
      </div>`:"";
const MP=window.JavisModelsPanel;
MP.remember(el);
el._ordDrawn=true;
el.innerHTML=`<div class="ord-page">
      ${connList.length?"":moreHtml}
      ${connList.length?`<div class="cview-section">
        <h3>◆ ${esc(t("models.h_order"))} <span style="opacity:.5">${esc(t("models.h_order_sub"))}</span>${infoBtn()}</h3>
        ${infoBody(esc(t("models.order_note")))}
        <div class="prov-list ord-list">${connList.map((p,i)=> ordCard(p,{idx:i})).join("")}</div>
      </div>`:""}
      <div class="cview-section">
        <h3>◆ ${esc(t("models.h_aux"))} <span style="opacity:.5">${esc(t("models.h_aux_sub"))}</span>${infoBtn()}</h3>
        ${infoBody(esc(t("models.bg_note")))}
        <div class="gcard aux-card">
          <div class="aux-now">
            <span class="prov-logo ic-tile aux-ic">${ic("cpu")}</span>
            <div class="aux-now-txt">
              <div class="aux-now-model">${esc(bgAuto?t("models.bg_auto"):bgName)}</div>
              <div class="aux-now-prov">${esc(bgAuto?bgAutoSub:(bgP.label||bgCfg.provider))}</div>
            </div>
            <div class="aux-now-act ord-chips" data-p="__bg">
              ${bgCfg.provider==="muse"?"":effChip("__bg",bgCfg.reasoning)}
              <button type="button" class="gcard-btn" id="auxChange" aria-expanded="false">${esc(t("models.change_model"))}</button>
            </div>
          </div>
          ${order.indexOf(bgCfg.provider)< 0?`<div class="aux-note warn">${WARN_ICON} ${esc(t("models.bg_not_conn"))}</div>`:""}
          ${bgLine}
        </div>
      </div>
      ${connList.length?moreHtml:""}</div>
      ${connList.map((p,i)=> ordPanel(p,{idx:i})).join("")}`;


el._ordClaude=(cc)=>{
const card=el.querySelector('.ord-card[data-p="anthropic-cli"]');
if(!card)return;
const st=cardState(claudeP,cc),line=card.querySelector("[data-ord-st]"),box=card.querySelector("[data-ord-alert]");
line.className="ord-st " + st.cls;
card.querySelector(".prov-dot").className="prov-dot " +(st.cls==="off"?"":st.cls);
line.textContent=st.text;
box.innerHTML=alertHtml(st.alert);
const b=box.querySelector("[data-panel-open]");
if(b)b.onclick=()=> MP.open(el,b.dataset.panelOpen,b.dataset.part||"");
const rt=box.querySelector("[data-retry]");
if(rt)rt.onclick=()=> el._ordRetry(rt);

const row=!byKey(claudeP)&&st.cls==="off"&&!cc.unknown&&el.querySelector('.ord-panel[data-panel="anthropic-cli"] li[data-id="main"] .ord-ast');
if(row&&!row.classList.contains("off")){
row.className="ord-ast off";
row.innerHTML=`${ic(ST_IC.off)}<span>${esc(t("models.pacct_out"))}<span data-share-sub></span></span>`;
}
};
el._ordNoModels=(pid)=>{
const box=el.querySelector(`.ord-card[data-p="${pid}"] [data-ord-alert]`);
if(!box||box.firstChild)return;
box.innerHTML=alertHtml([t("models.cs_nomodel"),t("models.cs_see"),`data-panel-open="${esc(pid)}" data-part="acc"`]);
box.querySelector("[data-panel-open]").onclick=()=> MP.open(el,pid,"acc");
};
bindOrderCards(el,{order,connList,offList,prof,accts,bgCfg,effName,limited:limitedAt,fast:m.fast===true,
again:()=> renderModelsCloudTab(el)});
MP.restore(el);


if(window.JavisAiSlot)window.JavisAiSlot.mountCards(el,()=> renderModelsCloudTab(el));


el.querySelectorAll('input[name="claudeAuth"]').forEach((r)=>{
r.onchange=async()=>{
if(!r.checked)return;
await saveSetting("model",{claude_auth:r.value});
renderModelsCloudTab(el);
};
});

el.querySelectorAll(".gcard-btn[data-pk]").forEach(b=>{
b.onclick=async()=>{
const pid=b.dataset.pk;
const inp=document.getElementById("pk-" + pid);
const val=(inp&&inp.value||"").trim();
const name=takeAcctName(el,pid);
if(name===null)return;
if(!val){if(inp)inp.focus();return;}
b.disabled=true;b.textContent=t("settings.saving");
await saveSetting("model",name?{[KEYFIELD[pid]]:val,key_label:name}:{[KEYFIELD[pid]]:val});
renderModelsCloudTab(el);
};
});
JavisNapCham.goi("models",()=> JavisPresets.mount(el,providers));
const ocSave=document.getElementById("ocSave");
if(ocSave)ocSave.onclick=async()=>{
const base=(document.getElementById("ocBase").value||"").trim();
const key=(document.getElementById("ocKey").value||"").trim();
const msg=document.getElementById("ocMsg");
if(!/^https?:\/\//i.test(base)){msg.textContent=t("models.oc_need_base");document.getElementById("ocBase").focus();return;}
ocSave.disabled=true;ocSave.textContent=t("settings.checking");


let r;
const lab=((document.getElementById("ocLabel")||{}).value||"").trim();
const models=((document.getElementById("ocModels")||{}).value||"").trim();
try{r=await postJson("/provider/openai-compat/connect",{base:base,key:key,models:models,label:lab},60000);}catch(e){r={ok:false,error:String(e)};}
if(!r||!r.ok){
ocSave.disabled=false;ocSave.textContent=t("models.connect");
msg.innerHTML=WARN_ICON + " " + esc((r&&r.error)||t("app.err_cap"));
if(r&&r.need_models){
const box=document.getElementById("ocModels");
if(box){box.style.display="";box.focus();}
}
return;
}
forgetModelLists();
await freshSettings();
renderModelsCloudTab(el);
};
const acSave=document.getElementById("acSave");
if(acSave)acSave.onclick=async()=>{
const base=(document.getElementById("acBase").value||"").trim();
const key=(document.getElementById("acKey").value||"").trim();
const models=(document.getElementById("acModels").value||"").trim();
const msg=document.getElementById("acMsg");
if(!/^https?:\/\//i.test(base)){msg.textContent=t("models.oc_need_base");document.getElementById("acBase").focus();return;}
acSave.disabled=true;acSave.textContent=t("settings.checking");

let r;
const lab=((document.getElementById("acLabel")||{}).value||"").trim();
try{r=await postJson("/provider/anthropic-compat/connect",{base:base,key:key,models:models,label:lab},60000);}catch(e){r={ok:false,error:String(e)};}
if(!r||!r.ok){
acSave.disabled=false;acSave.textContent=t("models.connect");
msg.innerHTML=WARN_ICON + " " + esc((r&&r.error)||t("app.err_cap"));


if(r&&r.need_models){
const box=document.getElementById("acModels"),dl=document.getElementById("acModelSug");
if(dl)dl.innerHTML=(r.suggest||[]).map(x=> `<option value="${esc(x)}"></option>`).join("");
if(box){box.style.display="";box.focus();}
}
return;
}
forgetModelLists();
await freshSettings();
renderModelsCloudTab(el);
};
el.querySelectorAll(".gcard-btn[data-disc]").forEach(b=>{
b.onclick=async()=>{
b.disabled=true;b.textContent=t("models.disconnecting");
await saveSetting("model",{clear_key:b.dataset.disc});
renderModelsCloudTab(el);
};
});
const ol=el.querySelector("[data-oauth-login]");

const named=(pid,go)=> async()=>{
const name=takeAcctName(el,pid);
if(name===null)return;
try{await savePlanName(pid,name);}catch(e){}
go();
};
if(ol)ol.onclick=named("openai-oauth",()=> startOauthLogin(el));
const ob=el.querySelector("[data-oauth-browser]");
if(ob)ob.onclick=named("openai-oauth",()=> startOauthBrowser(el));
const agk=el.querySelector("[data-agycheck]");
if(agk)agk.onclick=async()=>{
const msg=el.querySelector("#agyMsg");

const name=takeAcctName(el,"antigravity-cli");
if(name===null)return;
try{await savePlanName("antigravity-cli",name);}catch(e){}
const agT=agk.querySelector("span")||agk;
agk.disabled=true;const cu2=agT.textContent;agT.textContent=t("models.trying");
if(msg)msg.textContent=t("models.testing");
let r=null;


const _br=window.currentBrainPath?currentBrainPath():"brain";
try{r=await(await fetch(`/antigravity/check?brain=${encodeURIComponent(_br)}`,
{method:"POST"})).json();}
catch(e){r={ok:false,error:t("common.net_err")};}
agk.disabled=false;agT.textContent=cu2;



const mcpTxt=(r&&r.mcp)
?(r.mcp.ok?" · " + esc(t("models.mcp_ok"))
:(r.mcp.hub_bat===false?" · " + esc(t("models.mcp_off"))
:" · <b>" + esc(t("models.mcp_fail"))+ "</b>"))
:"";
if(r&&r.ok){
if(msg)msg.innerHTML=OK_ICON + " " + esc(t("models.works"))+ mcpTxt;
_askedModels.delete("antigravity-cli");
setTimeout(()=> renderModelsCloudTab(el),700);
}else if(msg)msg.innerHTML=Icons.warn((r&&r.error)||t("models.not_works"))+ mcpTxt;
};
const agd=el.querySelector("[data-agydisc]");
if(agd)agd.onclick=()=> disconnectCard(el,"antigravity-cli",agd);
const agon=el.querySelector("[data-agyon]");
if(agon)agon.onclick=async()=>{
const msg=el.querySelector("#agyMsg");
agon.disabled=true;agon.textContent=t("models.trying");
let r=null;
try{r=await(await fetch("/antigravity/reconnect",{method:"POST"})).json();}
catch(e){r={ok:false,error:t("common.net_err")};}
_askedModels.delete("antigravity-cli");
if(r&&r.connected){renderModelsCloudTab(el);return;}
agon.disabled=false;agon.textContent=t("models.reconnect");
if(msg)msg.innerHTML=Icons.warn((r&&r.error)||t("models.not_works"));
setTimeout(()=> renderModelsCloudTab(el),1500);
};

const mcn=el.querySelector("[data-muse-connect]");
if(mcn)mcn.onclick=async()=>{
const box=(k)=> el.querySelector(`[data-muse-f="${k}"]`);
const val=(k)=>((box(k)||{}).value||"").trim();
const msg=el.querySelector("#museMsg");
const muP=providers.find(p=> p.id==="muse")||{};
if(!val("cookie")&&!((muP.muse||{}).accounts||[]).length){
if(box("cookie"))box("cookie").focus();
if(msg)msg.innerHTML=Icons.warn(t("models.muse_need_cookie"));
return;
}
mcn.disabled=true;const cu=mcn.textContent;mcn.textContent=t("models.trying");
if(msg)msg.textContent=t("models.muse_testing");
const r=await postJson("/provider/muse/connect",{label:val("label"),cookie:val("cookie"),
base:val("base"),key:val("key")},180000);
mcn.disabled=false;mcn.textContent=cu;
if(!r||!r.ok){if(msg)msg.innerHTML=Icons.warn((r&&r.error)||t("app.err_cap"));return;}
_askedModels.delete("muse");
if(r.warn)toast(r.warn,true);
renderModelsCloudTab(el);
};

const museP=providers.find(p=> p.id==="muse");
if(museP&&museP.muse&&museP.muse.checking&&!el._museAsked){
el._museAsked=true;
fetch("/provider/muse/status").then(r=> r.json()).then(()=> redrawWhenIdle(el))
.catch(()=>{});
}else if(museP&&museP.muse&&!museP.muse.checking)el._museAsked=false;

const gkl=el.querySelector("[data-groklogin]");
if(gkl)gkl.onclick=async()=>{
const msg=el.querySelector("#grokMsg"),box=el.querySelector("#grokBox");
const name=takeAcctName(el,"grok-cli");
if(name===null)return;
try{await savePlanName("grok-cli",name);}catch(e){}
gkl.disabled=true;const cu=gkl.textContent;gkl.textContent=t("models.opening");
if(msg)msg.textContent=t("models.grok_ask");
let r=null;
try{r=await(await fetch("/grok/login-start",{method:"POST"})).json();}
catch(e){r={ok:false,error:t("common.net_err")};}
gkl.disabled=false;gkl.textContent=cu;
if(!r||!r.ok){

const tail=(r&&Array.isArray(r.nhat_ky))?r.nhat_ky.slice(-8):[];
if(msg)msg.innerHTML=Icons.warn((r&&r.error)||t("models.cant_open"))
+(tail.length?`<br>${esc(t("models.diag_last"))}<br><code style="white-space:pre-wrap">${esc(tail.join("\n"))}</code>`:"");
return;
}
if(r.xong){renderModelsCloudTab(el);return;}


if(box){
box.style.display="";
box.innerHTML=`<div>${esc(t("models.grok_open"))}<br><a href="${esc(safeHref(r.url))}" target="_blank" rel="noopener">${esc(r.url)}</a></div>`
+(r.code?`<div>${esc(t("models.grok_code"))} <code>${esc(r.code)}</code></div>`:"")
+ `<div>${esc(t("models.grok_back"))}</div>`;
}
if(msg)msg.textContent=t("models.wait_browser");



const drawLog=(d,xong)=>{
if(!box||!d||!d.nhat_ky||!d.nhat_ky.length)return;
const logLines=d.nhat_ky.filter(x=> !/^\[/.test(x));
const lastLine=logLines.length?logLines[logLines.length - 1]:"";
let h=box.querySelector("#grokLog");
if(!h){
h=document.createElement("div");
h.id="grokLog";h.className="gcard-meta";h.style.marginTop="6px";
box.appendChild(h);
}
h.innerHTML=xong
?`${esc(t("models.grok_log"))}<br><code style="white-space:pre-wrap">${esc(d.nhat_ky.slice(-8).join("\n"))}</code>`
:(lastLine?`Grok CLI: <code>${esc(lastLine.slice(0,160))}</code>`:"");
};


const han=Date.now()+ 300000;
const quay=async()=>{
let d=null;
try{d=await(await fetch("/grok/login-poll")).json();}catch(e){}
if(d&&d.connected){_askedModels.delete("grok-cli");renderModelsCloudTab(el);return;}
if(Date.now()> han){
if(msg)msg.innerHTML=Icons.warn(t("models.timeout_login"));
drawLog(d,true);
return;
}
if(d&&!d.dang_cho){
if(msg)msg.innerHTML=Icons.warn(d.error||t("models.login_incomplete"));
drawLog(d,true);
return;
}
drawLog(d,false);
setTimeout(quay,2000);
};
setTimeout(quay,2000);
};
const gkd=el.querySelector("[data-grokdisc]");
if(gkd)gkd.onclick=async()=>{
gkd.disabled=true;gkd.textContent=t("models.disconnecting");
try{await fetch("/grok/logout",{method:"POST"});}catch(e){}
_askedModels.delete("grok-cli");
renderModelsCloudTab(el);
};
const gkc=el.querySelector("[data-grokcheck]");
if(gkc)gkc.onclick=async()=>{
const msg=el.querySelector("#grokMsg");
const gkT=gkc.querySelector("span")||gkc;
gkc.disabled=true;const cu3=gkT.textContent;gkT.textContent=t("models.trying");
if(msg)msg.textContent=t("models.testing");
let r=null;


const _br2=window.currentBrainPath?currentBrainPath():"brain";
try{r=await(await fetch(`/grok/check?brain=${encodeURIComponent(_br2)}`,
{method:"POST"})).json();}
catch(e){r={ok:false,error:t("common.net_err")};}
gkc.disabled=false;gkT.textContent=cu3;


const mcpTxt2=(r&&r.mcp)
?(r.mcp.co_javis?" · " + esc(t("models.mcp_ok"))
:(r.mcp.hub_bat===false?" · " + esc(t("models.mcp_off"))
:" · <b>" + esc(t("models.mcp_fail"))+ "</b>"))
:"";
if(r&&r.ok){
if(msg)msg.innerHTML=OK_ICON + " " + esc(t("models.works"))+ mcpTxt2;
_askedModels.delete("grok-cli");
setTimeout(()=> renderModelsCloudTab(el),700);
}else if(msg){
msg.innerHTML=Icons.warn((r&&r.error)||t("models.not_works"))+ mcpTxt2;


const cd=r&&r.chan_doan,box2=el.querySelector("#grokBox");
if(cd&&box2){
box2.style.display="";
const fs=(cd.files||[]).map(x=> x.ten).join(", ")||t("models.diag_empty");
box2.innerHTML=`<div class="gcard-meta">${esc(t("models.diag_intro"))}<br>`
+ `binary <code>${esc(cd.cli_path||t("models.diag_missing"))}</code><br>`
+ `${esc(t("models.diag_dir"))} <code>${esc(cd.home||"")}</code> - ${esc(cd.home_ton_tai?t("models.diag_yes"):t("models.diag_no_have"))}<br>`
+ `${esc(t("models.diag_files"))} <code>${esc(fs)}</code><br>`
+ `${esc(t("models.diag_token"))} <b>${esc(cd.co_token?t("models.diag_yes"):t("models.diag_no"))}</b>`
+(cd.khoa_cap_cao&&cd.khoa_cap_cao.length
?`<br>${esc(t("models.diag_keys"))} <code>${esc(cd.khoa_cap_cao.slice(0,20).join(", "))}</code>`:"")
+(cd.nhat_ky&&cd.nhat_ky.length
?`<br>${esc(t("models.diag_last"))}<br><code style="white-space:pre-wrap">${esc(cd.nhat_ky.slice(-8).join("\n"))}</code>`:"")
+ `</div>`;
}
}
};
const od=el.querySelector("[data-oauth-disc]");
if(od)od.onclick=async()=>{
od.disabled=true;od.textContent=t("models.disconnecting");
try{await fetch("/oauth/openai/disconnect",{method:"POST"});}catch(e){}
_askedModels.delete("openai-oauth");
renderModelsCloudTab(el);
};
refreshClaudeCard(el);
paintRings(el,(pid)=> prof(pid).model||"");
askMissingModels(el,provList);
JavisNapCham.goi("models",()=> JavisCliUpdates.load(el,true,()=>{
["openai-oauth","grok-cli","antigravity-cli"].forEach(pid=> _askedModels.delete(pid));
redrawWhenIdle(el);
}));
}







async function paintRings(el,modelOf){
const PL=window.JavisPlanLimit,MP=window.JavisModelsPanel,rings=el.querySelectorAll(".ord-ring[data-ring]");
if(!rings.length||!PL||!MP)return;
let r=el._ordRings||null;
const dataOf=(b)=>{
const pid=b.dataset.ring,d=r&&((r.accounts||{})[pid]||{})[b.dataset.ringId];

const all=PL.data&&PL.data(),brain=PL.brainOf(pid,all&&all.plan),li=b.closest(".ord-acct");
const het=all&&brain&&all[brain]&&all[brain].het;
const mine=het&&(li.classList.contains("inuse")||li.classList.contains("inuse-bg"));
return{brain,d:mine?Object.assign({},d||{},{het}):d||null};
};
const paint=()=> rings.forEach((b)=>{
const{d}=dataOf(b),pid=b.dataset.ring;
const hit=d&&d.het&&PL.hetApplies(d.het,modelOf(pid));
const w=hit?{max:100,muc:"bad"}:d&&(d.five_hour||d.seven_day)?d:null;
b.innerHTML=MP.ringSvg(w);
const a=(ACCT_ITEMS[pid]||[]).find(x=> x.id===b.dataset.ringId)||{};
const name=planAcctName(a,(ACCT_ITEMS[pid]||[]).indexOf(a));
b.title=w?t("lim.used",{n:Math.round(w.max)}):t("models.ring_none");
b.setAttribute("aria-label",t("models.ring_open",{ten:name})+ ", " + b.title);
b.onclick=()=>{
const x=dataOf(b),plan=(x.d&&x.d.goi)||a.plan||"";
MP.openMeters(el,b,MP.meterHtml(x.brain,x.d,r&&r.nguong,modelOf(pid),name +(plan?" · " + plan:"")),
t("models.ring_open",{ten:name}));
};
});
paint();
const got=await Promise.all([
fetch("/plan-limits/accounts").then(x=> x.json()).catch(()=> null),
PL.load?PL.load().catch(()=> null):null,
]);
if(got[0]&&got[0].ok)r=el._ordRings=got[0];
if(el.isConnected&&rings[0].isConnected)paint();
}








const _askedModels=new Set();
const _modelsErr={};
async function askMissingModels(el,provList){
const say=(p)=>{
const box=el.querySelector("#oauthMsg");
if(box&&!box.textContent.trim())box.innerHTML=Icons.warn(_modelsErr[p.id]);
if(el._ordNoModels)el._ordNoModels(p.id);
};
(provList||[]).forEach(p=>{if(_modelsErr[p.id]&&p.configured&&!(p.models||[]).length)say(p);});
const rong=(provList||[]).filter(p=> p.configured&&!(p.models||[]).length
&&!_askedModels.has(p.id));
if(!rong.length)return;
let gotMore=false;
for(const p of rong){
_askedModels.add(p.id);
try{
const r=await(await fetch("/provider/models?provider=" + encodeURIComponent(p.id)+ "&refresh=1")).json();

if(r&&r.live&&r.models&&r.models.length){gotMore=true;delete _modelsErr[p.id];}
else if(r&&r.error&&p.kind==="oauth"){_modelsErr[p.id]=r.error;say(p);}
}catch(e){}
}
if(gotMore)redrawWhenIdle(el);
}



function redrawWhenIdle(el){
clearTimeout(el._ordIdle);
if(!el.isConnected)return;
const typing=Array.prototype.some.call(el.querySelectorAll("input:not([type=checkbox]):not([type=radio]), textarea"),
(x)=> x===document.activeElement||x.value !==x.defaultValue);
if(el._ordPop||typing||document.querySelector(".jb-layer")){el._ordIdle=setTimeout(()=> redrawWhenIdle(el),1500);return;}
renderModelsCloudTab(el);
}





let MODEL_DEFAULTS={};


let ACCT_NAMES={};
let ACCT_ITEMS={};
let ACCT_KEYED={};
let TAG_PLAN={};
const acctNameField=(pid)=> `<input class="js-input prov-acname" data-acname="${esc(pid)}" maxlength="60" autocomplete="off"
    spellcheck="false" placeholder="${esc(t("models.acname_ph"))}" value="${esc(ACCT_NAMES[pid]||"")}">`;

function takeAcctName(el,pid){
const inp=el.querySelector(`[data-acname="${pid}"]`);
if(!inp)return "";
const v=inp.value.trim();
if(!v){
inp.classList.add("need");
inp.placeholder=t("models.acname_need");
inp.focus();
return null;
}
inp.classList.remove("need");
return v;
}
async function savePlanName(pid,name){
if(!name||name===ACCT_NAMES[pid])return;
const items=(ACCT_ITEMS[pid]&&ACCT_ITEMS[pid].length?ACCT_ITEMS[pid]:[{id:"main",label:"",enabled:true}])
.map(a=>({id:a.id,label:a.id==="main"?name:(a.label||""),enabled:a.enabled !==false}));
ACCT_NAMES[pid]=name;
await saveSetting("model",{accounts:{provider:pid,items:items}});
}

const acctNameTag=(pid)=> ACCT_NAMES[pid]?" · " + ACCT_NAMES[pid]:"";



const acctInUse=(pid)=>{
const nowS=Date.now() / 1000;
const l=ACCT_KEYED[pid]?[]:(ACCT_ITEMS[pid]||[]);
const cur=l.length > 1?l.find(a=> a.enabled&&a.signed_in&&!(a.resting_until > nowS)):null;
return cur&&!(cur.main||cur.id==="main")?cur:null;
};



const acctLine=(pid,own)=>{
const cur=acctInUse(pid);
const parts=!cur?[ACCT_NAMES[pid]].concat(own||[])
:[cur.label||t("models.pacct_n",{n:(ACCT_ITEMS[pid]||[]).indexOf(cur)+ 1}),cur.email,cur.plan];
const seen=new Set([String(TAG_PLAN[pid]||"").trim().toLowerCase()]);
return parts.filter((x)=>{
const k=String(x||"").trim().toLowerCase();
if(!k||seen.has(k))return false;
seen.add(k);
return true;
}).map(x=> " · " + x).join("");
};

const planAcctName=(a,i)=> a.held?t("models.pacct_held"):a.label||(a.main?t("models.pacct_main"):t("models.pacct_n",{n:i + 1}));
const tokenEnd=(a)=> a.token_expired?t("models.tok_expired")
:t("models.tok_until",{ngay:new Date(a.token_expires_at*1000).toLocaleDateString(LOC(),{dateStyle:"medium"}),
n:Math.max(0,a.token_days_left||0)});

const bare=(st)=> String(st).replace(/^[●○◐]\s*/,"");

const PLAN_CLI=["anthropic-cli","openai-oauth","grok-cli","antigravity-cli"];
const defName=(pid)=> MODEL_DEFAULTS[pid]?t("models.mp_default_is",{m:MODEL_DEFAULTS[pid]})
:PLAN_CLI.indexOf(pid)>=0?t("models.mp_default_cli"):t("models.mp_default");

function bindOrderCards(el,c){
const MO=window.JavisModelsOrder;
const save=async(patch)=>{await saveSetting("model",patch);c.again();};
const items=(pid)=>(c.accts[pid]||[]).map(a=>({id:a.id,label:a.label,enabled:!!a.enabled}));

const saveAcc=(pid,list,removed)=> save({accounts:{provider:pid,items:list,removed:removed||[]}});


const moveItem=(key,from,to)=>{
const pid=key.slice(key.indexOf(":")+ 1);
if(key==="prov")return save({order:MO.move(c.order,from,to)});
const l=MO.move(items(pid),from,to);
return key.indexOf("adv:")===0?save({adv_keys:{provider:pid,items:l}}):saveAcc(pid,l);
};
el.querySelectorAll("[data-mv]").forEach(b=> b.onclick=()=>{
const key=b.dataset.mv,id=b.dataset.mvId,d=Number(b.dataset.d);
const ids=key==="prov"?c.order:items(key.slice(key.indexOf(":")+ 1)).map(a=> a.id);
const i=ids.indexOf(id);
if(i < 0||i + d < 0||i + d >=ids.length)return;

el.querySelectorAll("[data-mv]").forEach(x=>{x.disabled=true;});
el._ordUi.refocus=`[data-mv="${key}"][data-mv-id="${id}"][data-d="${d}"]`;
moveItem(key,i,i + d);
});
MO.bindDrag(el,{onDrop:moveItem});








const{closePop,phone,shell,opened,menuSheet,confirmSheet,modelSheet}=window.JavisModelsPanel.sheets(el);
const cardOf=(pid)=> c.connList.concat(c.offList||[]).find(p=> p.id===pid)||{id:pid,label:pid};
const logoOf=(pid)=>{
const L=window.JavisProviderLogos,s=L?L.svg(pid):"";
return `<span class="prov-logo sm${s?"":" ic-tile"}">${s||ic("key-round")}</span>`;
};



const formSheet=(btn,title,sub,fields,okLabel,onSave,note)=>{
closePop();
const sh=shell(null,"ord-msheet",title,sub);
sh.pop.setAttribute("role","dialog");
sh.pop.setAttribute("aria-label",title);
sh.body.innerHTML=`<div class="ord-sform">${fields.map(x=> `<input class="js-input" data-f="${x.f}"${x.secret?" " + SECRET_ATTRS:""}${x.mode?` inputmode="${x.mode}" spellcheck="false"`:""} placeholder="${esc(x.ph)}" value="${esc(x.value||"")}">`).join("")}
        ${note?`<div class="ord-offnote">${ic("info")}<span>${esc(note)}</span></div>`:""}
        <div class="ord-sfmsg gcard-meta"></div>
        <div class="ord-btns"><button type="button" class="ord-btn" data-sf="cancel">${esc(t("common.cancel"))}</button>
          <button type="button" class="ord-btn pri" data-sf="save">${ic("check")}${esc(okLabel)}</button></div></div>`;
const box=(f)=> sh.body.querySelector(`[data-f="${f}"]`);
const val=(f)=>((box(f)||{}).value||"").trim();
sh.body.onclick=async(e)=>{
const b=e.target.closest("[data-sf]");
if(!b)return;
if(b.dataset.sf==="cancel"){closePop();return;}
b.disabled=true;
const err=await onSave(val,box);
if(err){
b.disabled=false;
if(err !==true)sh.body.querySelector(".ord-sfmsg").innerHTML=WARN_ICON + " " + esc(err);
return;
}
closePop();
};
opened(btn,sh);
if(!phone()){const f=sh.body.querySelector("input");if(f)f.focus();}
return sh;
};
const need=(box,f)=>{const x=box(f);if(x)x.focus();return true;};


const addKeySheet=(btn,pid)=> formSheet(btn,t("models.acct_add"),cardOf(pid).label,[
{f:"label",ph:t("models.acct_label_ph")},
{f:"key",ph:t("models.acct_key_ph"),secret:1},
],t("common.save"),(v,box)=>{
if(!v("key"))return need(box,"key");
const l=items(pid);
l.push({label:v("label")||t("models.acct_n",{n:l.length + 1}),enabled:true,key:v("key")});
saveAcc(pid,l);
},t("models.acct_add_note"));
el.querySelectorAll("[data-addkey]").forEach(b=> b.onclick=()=>(isGw(b.dataset.addkey)
?advSheet(b,null,b.dataset.addkey):addKeySheet(b,b.dataset.addkey)));


const museInfo=()=> cardOf("muse").muse||{};
const musePost=(url,body)=> postJson(url,body,180000);
const museAddSheet=(btn)=> formSheet(btn,t("models.pacct_add"),"Muse",[
{f:"label",ph:t("models.acname_ph")},
{f:"cookie",ph:t("models.muse_cookie_ph"),secret:1},
],t("models.muse_connect_short"),async(v,box)=>{
if(!v("cookie"))return need(box,"cookie");
const r=await musePost("/provider/muse/account",{op:"add",label:v("label"),cookie:v("cookie")});
if(!r||!r.ok)return(r&&r.error)||t("app.err_cap");
setTimeout(c.again,0);
return r.warn||undefined;
},t("models.muse_add_note"));
const museGwSheet=(btn)=> formSheet(btn,t("models.muse_gw_t"),museInfo().base||"",[
{f:"base",ph:t("models.muse_base_ph"),mode:"url",value:cardOf("muse").muse_base||""},
{f:"key",ph:t(museInfo().key_from==="page"?"models.muse_key_keep":"models.muse_key_ph"),secret:1},
{f:"models",ph:t("models.muse_models_ph"),value:(cardOf("muse").muse_models||[]).join(", ")},
],t("common.save"),async(v)=>{
const r=await musePost("/provider/muse/gateway",{base:v("base"),key:v("key"),models:v("models")});
if(!r||!r.ok)return(r&&r.error)||t("app.err_cap");
forgetModelLists();
try{await fetch("/provider/models?provider=muse&refresh=1");}catch(e){}
setTimeout(c.again,0);
},t("models.muse_gw_note"));
const museCookieSheet=(btn,a)=> formSheet(btn,t("models.muse_recookie"),a.label||"Muse",[
{f:"cookie",ph:t("models.muse_cookie_ph"),secret:1},
],t("common.save"),async(v,box)=>{
if(!v("cookie"))return need(box,"cookie");
const r=await musePost("/provider/muse/account",{op:"cookie",id:a.id,cookie:v("cookie")});
if(!r||!r.ok)return(r&&r.error)||t("app.err_cap");
setTimeout(c.again,0);
return r.warn||undefined;
});
el.querySelectorAll("[data-museadd]").forEach(b=> b.onclick=()=> museAddSheet(b));
el.querySelectorAll("[data-musegw]").forEach(b=> b.onclick=()=> museGwSheet(b));
el.querySelectorAll("[data-muse-menu]").forEach(b=> b.onclick=()=>{
const list=museInfo().accounts||[];
const a=list.find(x=> x.id===b.dataset.museMenu)||{id:b.dataset.museMenu};
const name=a.label||t("models.muse_acct_n");
const act=async(body)=>{
const r=await musePost("/provider/muse/account",Object.assign({id:a.id},body));
if(!r||!r.ok)toast((r&&r.error)||t("app.err_cap"),true);
c.again();
};
menuSheet(b,name,[[
{ic:a.enabled?"pause":"play",label:t(a.enabled?"models.acct_disable":"models.acct_enable"),
sub:a.enabled?t("models.muse_off_d"):"",run:()=> act({op:a.enabled?"off":"on"})},
{ic:"cookie",label:t("models.muse_recookie"),sub:a.error||t("models.muse_recookie_d"),run:()=> museCookieSheet(b,a)},
],[
{ic:"trash-2",label:t("models.acct_rm"),danger:true,run:()=> confirmSheet(b,t("models.rm_t",{ten:name}),
t(list.length > 1?"models.muse_rm_q":"models.muse_rm_last_q",{ten:name}),t("models.acct_rm"),"trash-2",
()=> act({op:"remove"}))},
]],a.error||"");
});




const advSheet=(btn,g,ADV)=> formSheet(btn,t(g?"models.adv_edit":"models.acct_add"),g?g.label:cardOf(ADV).label,[
{f:"label",ph:t("models.adv_label_ph"),value:g?g.label:""},
{f:"base",ph:t(GW_TEXT[ADV].base),mode:"url",value:g?g.base:""},
{f:"key",ph:g&&g.key?t("models.key_change_ph",{duoi:g.key.slice(-4)}):t(GW_TEXT[ADV].key),secret:1},
{f:"models",ph:t("models.adv_models_ph"),value:g?(g.models||[]).join(", "):""},
],t(g?"common.save":"models.connect"),async(v,box)=>{
if(!/^https?:\/\//i.test(v("base"))){box("base").focus();return t("models.oc_need_base");}
if(!g&&GW_TEXT[ADV].needKey&&!v("key"))return need(box,"key");
let r;
try{
r=await postJson("/provider/" + ADV + "/connect",{id:g?g.id:"",add:!g,label:v("label"),
base:v("base"),key:v("key"),models:v("models")},60000);
}catch(e){r={ok:false,error:String(e)};}
if(!r||!r.ok){
if(r&&r.need_models)box("models").focus();
return(r&&r.error)||t("app.err_cap");
}
forgetModelLists();
setTimeout(c.again,0);
},t(GW_TEXT[ADV].add));
el.querySelectorAll('.ord-acct[data-dnd^="adv:"]').forEach(li=>{
const id=li.dataset.id,ADV=li.dataset.dnd.slice(4);
const idx=()=> items(ADV).findIndex(a=> a.id===id);
li.querySelector("[data-adv-menu]").onclick=(ev)=>{
const btn=ev.currentTarget,g=(c.accts[ADV]||[]).find(x=> x.id===id)||{};
const i=idx(),n=items(ADV).length;
const saveAdv=(list,removed)=> save({adv_keys:{provider:ADV,items:list,removed:removed||[]}});
menuSheet(btn,g.label||id,[[
{ic:g.enabled?"pause":"play",label:t(g.enabled?"models.acct_disable":"models.acct_enable"),
sub:g.enabled?t("models.acct_disable_d"):"",run:()=>{
const l=items(ADV);
l[idx()].enabled=!l[idx()].enabled;
saveAdv(l);
}},
{ic:"pencil",label:t("models.adv_edit"),sub:t("models.adv_edit_d"),run:()=> advSheet(btn,g,ADV)},
i > 0&&{ic:"arrow-up",label:t("models.move_up"),run:()=> saveAdv(MO.move(items(ADV),idx(),idx()- 1))},
i < n - 1&&{ic:"arrow-down",label:t("models.move_down"),run:()=> saveAdv(MO.move(items(ADV),idx(),idx()+ 1))},
],li._shareMenu,[
{ic:"trash-2",label:t("models.acct_rm"),danger:true,run:()=> confirmSheet(btn,t("models.rm_t",{ten:g.label}),
t(n > 1?"models.acct_rm_q":"models.acct_rm_last_q",{ten:g.label}),t("models.acct_rm"),"trash-2",()=>{
if(n > 1){const l=items(ADV);l.splice(idx(),1);saveAdv(l,[id]);}
else disconnectCard(el,ADV,null,cardOf(ADV).label,true);
})},
]],g.host);
};
});
el.querySelectorAll('.ord-acct[data-dnd^="acct:"]').forEach(li=>{
const pid=li.dataset.dnd.slice(5),id=li.dataset.id;
const idx=()=> items(pid).findIndex(a=> a.id===id);
li.querySelector("[data-acct-menu]").onclick=(ev)=>{
const btn=ev.currentTarget,a=items(pid)[idx()]||{},i=idx(),n=items(pid).length;
const name=a.label||t("models.acct_n",{n:i + 1});
menuSheet(btn,name,[[
{ic:a.enabled?"pause":"play",label:t(a.enabled?"models.acct_disable":"models.acct_enable"),
sub:a.enabled?t("models.acct_disable_d"):"",run:()=>{
const l=items(pid);
l[idx()].enabled=!l[idx()].enabled;
saveAcc(pid,l);
}},
{ic:"pencil",label:t("models.acct_rename"),run:()=> formSheet(btn,t("models.acct_rename"),name,
[{f:"label",ph:t("models.acct_label_ph"),value:a.label}],t("common.save"),(v,box)=>{
if(!v("label"))return need(box,"label");
const l=items(pid);
l[idx()].label=v("label");
saveAcc(pid,l);
})},
{ic:"key-round",label:t("models.acct_rekey"),sub:t("models.acct_rekey_d"),run:()=> formSheet(btn,
t("models.acct_rekey"),name,[{f:"key",ph:t("models.acct_key_ph"),secret:1}],t("common.save"),(v,box)=>{
if(!v("key"))return need(box,"key");
const l=items(pid);
l[idx()].key=v("key");
saveAcc(pid,l);
})},
i > 0&&{ic:"arrow-up",label:t("models.move_up"),run:()=> saveAcc(pid,MO.move(items(pid),idx(),idx()- 1))},
i < n - 1&&{ic:"arrow-down",label:t("models.move_down"),run:()=> saveAcc(pid,MO.move(items(pid),idx(),idx()+ 1))},
],li._shareMenu,[
{ic:"trash-2",label:t("models.acct_rm"),danger:true,run:()=> confirmSheet(btn,t("models.rm_t",{ten:name}),
t(n > 1?"models.acct_rm_q":"models.acct_rm_last_q",{ten:name}),t("models.acct_rm"),"trash-2",()=>{
const l=items(pid);
l.splice(idx(),1);
saveAcc(pid,l);
})},
]],cardOf(pid).label);
};
});



const needLabel=(box)=>{
const inp=box.querySelector('[data-f="label"]');
if(!inp||inp.value.trim())return true;
inp.classList.add("need");
inp.placeholder=t("models.acname_need");
inp.focus();
return false;
};

const renamePlan=(btn,pid,id,name,label)=> formSheet(btn,t("models.acct_rename"),name,
[{f:"label",ph:t("models.pacct_label_ph"),value:label||""}],t("common.save"),(v,box)=>{
if(!v("label"))return need(box,"label");
const l=items(pid),x=l.find(a=> a.id===id);
if(x)x.label=v("label");
saveAcc(pid,l);
});
async function planLogin(pid,box){
const msg=box.querySelector(".ord-addmsg"),step=box.querySelector(".ord-pstep");
const go=box.querySelector("[data-pacct-go]");

const done=()=>{delete box.dataset.acc;closePop();c.again();};
if(!box.dataset.re&&!needLabel(box))return;
go.disabled=true;
msg.textContent=t("models.opening");
let r;
const tUpd=Date.now();
for(;;){
try{
r=await postJson("/plan-accounts/login-start",{provider:pid,account_id:box.dataset.re||"",
label:box.querySelector('[data-f="label"]').value.trim()},60000);
}catch(e){r={ok:false,error:String(e)};}

if(!(r&&r.updating)||!box.isConnected||Date.now()- tUpd > 8*60*1000)break;
msg.textContent=r.error||t("models.opening");
await new Promise((res)=> setTimeout(res,4000));
}
go.disabled=false;
msg.textContent="";
if(!r||!r.ok){msg.innerHTML=WARN_ICON + " " + esc((r&&r.error)||t("app.err_cap"));return;}
if(r.connected){done();return;}
box.dataset.acc=r.account_id;
go.hidden=true;
step.innerHTML=`<div>${esc(t("models.pacct_open"))}</div>
        <div class="ord-plink"><a href="${esc(safeHref(r.url))}" target="_blank" rel="noopener">${esc(r.url)}</a></div>`
+(r.code?`<div>${esc(t("models.pacct_code"))} <code class="ord-pcode">${esc(r.code)}</code></div>`:"")
+(r.needs_code
?`<div class="prov-action" style="margin-top:0"><input class="js-input" data-f="code" autocomplete="off" placeholder="${esc(t("models.pacct_paste"))}">
              <button type="button" class="gcard-btn" data-pacct-code="1">${esc(t("models.pacct_confirm"))}</button></div>`
:`<div class="gcard-meta">${ic("loader",{cls:"ic-spin"})} ${esc(t("models.pacct_wait"))}</div>`);
if(r.needs_code){
const btn=step.querySelector("[data-pacct-code]");
btn.onclick=async()=>{
const code=step.querySelector('[data-f="code"]').value.trim();
if(!code){step.querySelector('[data-f="code"]').focus();return;}
btn.disabled=true;
let d;
try{d=await postJson("/plan-accounts/login-code",{provider:pid,account_id:r.account_id,code:code},60000);}
catch(e){d={ok:false,error:String(e)};}
btn.disabled=false;
if(d&&d.ok){done();return;}
msg.innerHTML=WARN_ICON + " " + esc((d&&d.error)||t("app.err_cap"));
};


if(pid !=="anthropic-cli")return;
}

const han=Date.now()+ 15*60*1000;
const tick=async()=>{
if(!box.isConnected||box.dataset.acc !==r.account_id)return;
let d=null;
try{
d=await(await fetch("/plan-accounts/login-poll?provider=" + encodeURIComponent(pid)
+ "&account_id=" + encodeURIComponent(r.account_id))).json();
}catch(e){}
if(d&&d.connected){done();return;}
if(d&&d.ok===false&&d.error){msg.innerHTML=WARN_ICON + " " + esc(d.error);return;}
if(Date.now()< han)setTimeout(tick,3000);
else msg.innerHTML=WARN_ICON + " " + esc(t("models.timeout_login"));
};
setTimeout(tick,3000);
}

const planSheet=(btn,pid,reId,reLabel)=>{
if(pid==="antigravity-cli")return agySheet(btn,reId,reLabel);
closePop();
const sh=shell(null,"ord-msheet",t(reId?"models.pacct_relogin":"models.pacct_add"),cardOf(pid).label,logoOf(pid));
sh.pop.setAttribute("role","dialog");
sh.body.innerHTML=`<div class="ord-addbox ord-sform" data-pacct-box="${esc(pid)}">
          <input class="js-input" data-f="label" placeholder="${esc(t("models.pacct_label_ph"))}" value="${esc(reLabel||"")}">
          <div class="ord-offnote">${ic("info")}<span>${esc(t("models.pacct_warn"))} ${esc(t("models.pacct_warn2"))}</span></div>
          <div class="ord-pstep"></div>
          <span class="gcard-meta ord-addmsg"></span>
          <div class="ord-btns"><button type="button" class="ord-btn" data-pacct-cancel="1">${esc(t("common.cancel"))}</button>
            <button type="button" class="ord-btn pri" data-pacct-go="${esc(pid)}">${ic("external-link")}${esc(t("models.pacct_get_link"))}</button></div>
        </div>`;
const box=sh.body.querySelector(".ord-addbox");
if(reId)box.dataset.re=reId;
box.querySelector("[data-pacct-go]").onclick=()=> planLogin(pid,box);
box.querySelector("[data-pacct-cancel]").onclick=()=> closePop();
opened(btn,sh,null,()=>{
if(box.dataset.acc)postJson("/plan-accounts/login-cancel",{provider:pid,account_id:box.dataset.acc}).catch(()=>{});
});
if(reId)planLogin(pid,box);
};


const agySheet=(btn,reId,reLabel)=>{
const pid="antigravity-cli";
closePop();
const sh=shell(null,"ord-msheet",t(reId?"models.pacct_relogin":"models.agy_acc_add"),cardOf(pid).label,logoOf(pid));
sh.pop.setAttribute("role","dialog");
sh.body.innerHTML=`<div class="ord-addbox ord-sform" data-pacct-box="${pid}">
          <input class="js-input" data-f="label" placeholder="${esc(t("models.agy_acc_label_ph"))}" value="${esc(reLabel||"")}">
          <div class="ord-offnote">${ic("triangle-alert")}<span>${esc(t("models.agy_acc_warn"))}</span></div>
          <div class="ord-mgrp ord-steps">
            <div class="ord-mi"><span class="ord-mic">${ic("terminal")}</span><span class="ord-mt">${esc(t("models.agy_step1"))}<span class="ord-ms">${esc(t("models.agy_step1_d"))}</span></span></div>
            <div class="ord-mi"><span class="ord-mic">${ic("log-in")}</span><span class="ord-mt">${esc(t("models.agy_step2"))}<span class="ord-ms">${esc(t("models.agy_step2_d"))}</span></span></div>
            <div class="ord-mi"><span class="ord-mic">${ic("circle-check")}</span><span class="ord-mt">${esc(t("models.agy_step3"))}<span class="ord-ms">${esc(t("models.agy_step3_d"))}</span></span></div>
          </div>
          <div class="ord-pstep"></div>
          <div class="ord-offnote">${ic("info")}<span>${esc(t("models.agy_acc_note"))}</span></div>
          <span class="gcard-meta ord-addmsg"></span>
          <div class="ord-btns"><button type="button" class="ord-btn" data-pacct-cancel="1">${esc(t("common.cancel"))}</button>
            <button type="button" class="ord-btn pri" data-pacct-go="${pid}">${ic("terminal")}${esc(t("models.agy_open_term"))}</button></div>
        </div>`;
const box=sh.body.querySelector(".ord-addbox");
if(reId)box.dataset.re=reId;
const msg=box.querySelector(".ord-addmsg"),step=box.querySelector(".ord-pstep");
box.querySelector("[data-pacct-cancel]").onclick=()=> closePop();
box.querySelector("[data-pacct-go]").onclick=async(ev)=>{
const go=ev.currentTarget;
if(!box.dataset.re&&!needLabel(box))return;
go.disabled=true;
let r;
try{
r=await postJson("/plan-accounts/login-start",{provider:pid,account_id:box.dataset.re||"",
label:box.querySelector('[data-f="label"]').value.trim()},30000);
}catch(e){r={ok:false,error:String(e)};}
go.disabled=false;
if(!r||!r.ok||!r.terminal){msg.innerHTML=WARN_ICON + " " + esc((r&&r.error)||t("app.err_cap"));return;}
box.dataset.acc=r.account_id;
let copied=false;
try{await navigator.clipboard.writeText(r.terminal);copied=true;}catch(e){}
step.innerHTML=`<div>${esc(t(copied?"models.agy_copied":"models.agy_copy_this"))}</div><code class="ord-cmd">${esc(r.terminal)}</code>`;
go.hidden=true;

const job={live:true};
const han=Date.now()+ 15*60*1000;
const tick=async()=>{
if(!job.live)return;
let d=null;
try{
d=await(await fetch("/plan-accounts/login-poll?provider=" + pid + "&account_id=" + encodeURIComponent(r.account_id))).json();
}catch(e){}
if(d&&d.connected){
job.live=false;
delete box.dataset.acc;
if(box.isConnected)closePop();
if(el.isConnected)c.again();
return;
}
if(Date.now()< han)setTimeout(tick,3000);
else{job.live=false;if(box.isConnected)msg.innerHTML=WARN_ICON + " " + esc(t("models.timeout_login"));}
};
setTimeout(tick,3000);
box._job=job;


step.insertAdjacentHTML("beforeend",`<button type="button" class="ord-btn pri" data-open-term="1">${ic("terminal")}${esc(t("models.agy_open_term"))}</button>`);
step.querySelector("[data-open-term]").onclick=()=>{
delete box.dataset.acc;
closePop();
try{window.JavisNav.go("terminal");}catch(e){}
};
};
opened(btn,sh,null,()=>{
if(!box.dataset.acc)return;
if(box._job)box._job.live=false;
postJson("/plan-accounts/login-cancel",{provider:pid,account_id:box.dataset.acc}).catch(()=>{});
});
};
el.querySelectorAll("[data-addacc]").forEach(b=> b.onclick=()=> planSheet(b,b.dataset.addacc));
el.querySelectorAll('.ord-acct[data-dnd^="pacct:"]').forEach(li=>{
const pid=li.dataset.dnd.slice(6),id=li.dataset.id;
const idx=()=> items(pid).findIndex(a=> a.id===id);
li.querySelector("[data-acct-menu]").onclick=(ev)=>{
const btn=ev.currentTarget,a=(c.accts[pid]||[]).find(x=> x.id===id)||{};
const i0=idx(),n=items(pid).length;
const name=planAcctName(a,i0);
const rows=[{ic:a.enabled?"pause":"play",label:t(a.enabled?"models.acct_disable":"models.acct_enable"),
sub:a.enabled?t("models.acct_disable_d"):"",run:()=>{
const l=items(pid);
l[idx()].enabled=!l[idx()].enabled;
saveAcc(pid,l);
}}];


if(!a.held)rows.push({ic:"pencil",label:t("models.acct_rename"),run:()=> renamePlan(btn,pid,id,name,a.label)});
if(!a.main&&!a.held)rows.push({ic:"log-in",label:t("models.pacct_relogin"),run:()=> planSheet(btn,pid,id,a.label||"")});
if(i0 > 0)rows.push({ic:"arrow-up",label:t("models.move_up"),run:()=> saveAcc(pid,MO.move(items(pid),idx(),idx()- 1))});
if(i0 < n - 1)rows.push({ic:"arrow-down",label:t("models.move_down"),run:()=> saveAcc(pid,MO.move(items(pid),idx(),idx()+ 1))});
menuSheet(btn,name,[rows,li._shareMenu,a.main||a.held?[]:[{ic:"trash-2",label:t("models.acct_rm"),danger:true,run:()=>
confirmSheet(btn,t("models.rm_t",{ten:name}),t("models.pacct_rm_q",{ten:name}),t("models.acct_rm"),"trash-2",()=>{
const l=items(pid),i=idx();
const gone=l.splice(i,1)[0];
saveAcc(pid,l,[gone.id]);
})}]],[cardOf(pid).label,a.email !==a.label?a.email:"",a.plan,a.signed_in&&a.token_expires_at?tokenEnd(a):""]
.filter(Boolean).join(" · "));
};
});



const more=el.querySelector("#ordMore");
const showOff=(open)=>{
const box=el.querySelector("#ordOff");
if(!box)return null;
box.hidden=!open;
el._ordUi.showOff=open;
el._ordUi.set=true;
if(more)more.setAttribute("aria-expanded",String(open));
return box;
};
if(more)more.onclick=()=>{
const box=showOff(el.querySelector("#ordOff").hidden);
if(box&&!box.hidden)more.scrollIntoView({block:"start",behavior:"smooth"});
};

el.querySelectorAll("[data-ordpop]").forEach(btn=> btn.onclick=()=>{
const was=!!el._ordPop&&el._ordPop.btn===btn;
closePop();
if(was)return;
const wrap=btn.closest(".ord-chips"),pid=wrap.dataset.p,isBg=pid==="__bg";
const cur=isBg?c.bgCfg:c.prof(pid);
const curProv=isBg?c.bgCfg.provider:pid;
if(btn.dataset.ordpop==="eff"){
const S=window.JavisEffortSlider;
const label=isBg?t("models.h_aux"):((c.connList.find(p=> p.id===pid)||{}).label||pid);
const sh=shell(wrap,"eff-pop",t("models.eff_title"),label);
sh.pop.setAttribute("role","dialog");
sh.pop.setAttribute("aria-label",t("eff.head"));
const locked=S.isLocked(curProv,cur.model);
let tm=0;


const fn=(window.JavisModelBar&&window.JavisModelBar.fastNote)?window.JavisModelBar.fastNote(curProv,cur.model)
:{supported:false,note:"fast.none"};
const slider=S.mount(sh.body,{value:cur.reasoning,locked:locked,lockedValue:locked?S.lockedLevel(cur.model):"",
fast:{supported:fn.supported,on:c.fast,title:()=> "Fast mode\n" + t(fn.note),onToggle:async(on)=>{
c.fast=on;
el.querySelectorAll(".ord-echip .ord-fast").forEach(x=>{x.hidden=!(on&&x.dataset.ok==="1");});
await saveSetting("model",{fast:on});
window.dispatchEvent(new CustomEvent("javis:fast-changed",{detail:{on:on}}));
}},
onChange:(v)=>{
cur.reasoning=v;
btn.querySelector(".ord-etxt").textContent=c.effName(v);
clearTimeout(tm);
tm=setTimeout(()=> saveSetting("model",isBg?{auxiliary:{reasoning:v}}
:{profile:{provider:pid,reasoning:v}}),300);
}});
opened(btn,sh,slider);
if(slider.focus&&!phone())slider.focus();
return;
}
modelSheet(btn,{title:(c.connList.find(p=> p.id===pid)||{}).label||pid,now:cur.model||"",none:defName(pid),
source:window.JavisModelList&&{peek:()=> window.JavisModelList.peek(pid),refresh:()=> window.JavisModelList.refresh(pid)},
pick:(mid)=>{
btn.querySelector(".ord-mtxt").textContent=mid||defName(pid);
save({profile:{provider:pid,model:mid}});
}});
});



const auxChg=el.querySelector("#auxChange");
if(auxChg)auxChg.onclick=()=>{
if(!window.JavisModelList){
closePop();
openModelPicker(c.connList,{provider:c.bgCfg.provider,model:c.bgCfg.model},c.again,{
title:t("models.aux_title"),
note:t("models.aux_note2"),
save:(prov,mod)=> saveSetting("model",{auxiliary:{provider:prov,model:mod}}),
});
return;
}
const was=!!el._ordPop&&el._ordPop.btn===auxChg;
closePop();
if(was)return;
const sh=shell(auxChg.closest(".ord-chips"),"mb-pop ord-bgpop",t("models.h_aux"));
const pop=sh.pop;
pop.setAttribute("role","listbox");
pop.setAttribute("aria-label",t("models.h_aux"));
opened(auxChg,sh);
const st={expanded:c.bgCfg.provider,filter:""};
const draw=async()=>{
const o={providers:c.connList,connectedOnly:true,expanded:st.expanded,filter:st.filter,noWait:true,
selected:c.bgCfg.auto?{provider:"",model:""}:{provider:c.bgCfg.provider,model:c.bgCfg.model},
searchId:"ordBgSearch"};
const html=await window.JavisModelList.render(o);
if(!el._ordPop||el._ordPop.el !==pop)return;
const typing=document.activeElement&&document.activeElement.id==="ordBgSearch";

const autoRow=`<div class="mb-item ${c.bgCfg.auto?"cur":""}" data-bgauto="1" role="option"><span class="tick">`
+ `${c.bgCfg.auto?ic("check",{cls:"ic-ok"}):""}</span><span>${esc(t("models.bg_auto_pick"))}</span></div>`;
sh.body.innerHTML=autoRow + html;
const inp=sh.body.querySelector("#ordBgSearch");
if(inp){
inp.oninput=()=>{st.filter=inp.value;draw();};
if(typing){inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length);}
}
if(o.cho.length)Promise.all(o.cho).then(()=>{if(el._ordPop&&el._ordPop.el===pop)draw();});
};
sh.body.onclick=(e)=>{
if(e.target.closest("[data-goto]")){closePop();return;}
if(e.target.closest("[data-bgauto]")){closePop();save({auxiliary:{auto:true}});return;}
const it=e.target.closest(".mb-item[data-model]");
if(it){closePop();save({auxiliary:{provider:it.dataset.prov,model:it.dataset.model}});return;}
const h=e.target.closest(".mb-prov[data-prov]");
if(h&&h.dataset.prov){st.expanded=st.expanded===h.dataset.prov?"":h.dataset.prov;draw();}
};
draw();
};


const retry=async(pid)=>{
const fd=new FormData();
fd.append("provider",pid);
try{await fetch("/routing/retry",{method:"POST",body:fd});}catch(e){}
c.again();
};
el._ordRetry=(b)=>{b.disabled=true;retry(b.dataset.retry);};
el.querySelectorAll("[data-retry]").forEach(b=> b.onclick=()=> el._ordRetry(b));


el.querySelectorAll("[data-bgsw]").forEach(b=> b.onchange=()=>{
b.disabled=true;
save({auxiliary:b.checked?{provider:b.dataset.bgsw,model:c.prof(b.dataset.bgsw).model||""}:{auto:true}});
});
el.querySelectorAll("[data-cccheck]").forEach(b=> b.onclick=()=> refreshClaudeCard(el,true));


const discSheet=(btn,pid)=>{
const p=cardOf(pid);
const q=pid==="anthropic-cli"?t("models.cc_logout_confirm")
:t(pid==="antigravity-cli"?"models.agy_disc_q":"models.disc_q",{ten:p.label});
confirmSheet(btn,t("models.disc_t",{ten:p.label}),q,t("models.disconnect"),"log-out",
()=> disconnectCard(el,pid,btn,p.label,true));
};
el.querySelectorAll("[data-disccard]").forEach(b=> b.onclick=()=> discSheet(b,b.dataset.disccard));
}





const DISC_URL={"anthropic-cli":"/claude/logout","openai-oauth":"/oauth/openai/disconnect",
"grok-cli":"/grok/logout","antigravity-cli":"/antigravity/logout"};

async function disconnectCard(el,pid,btn,label,sure){
const q=pid==="anthropic-cli"?t("models.cc_logout_confirm")
:t(pid==="antigravity-cli"?"models.agy_disc_q":"models.disc_q",{ten:label||pid});
if(!sure&&!window.confirm(q))return;
if(btn){btn.disabled=true;btn.textContent=t("models.disconnecting");}
try{
if(DISC_URL[pid])await fetch(DISC_URL[pid],{method:"POST"});
else if(pid==="ollama-local"){
const fd=new FormData();
fd.append("endpoint","");
await fetch("/ollama-local/endpoint",{method:"POST",body:fd});
}else await saveSetting("model",{clear_key:pid});
}catch(e){}
_askedModels.delete(pid);
if(el.isConnected)renderModelsCloudTab(el);
}

async function refreshClaudeCard(el,ep){
const st=el.querySelector("#cliStatus"),act=el.querySelector("#cliAction");
if(!st||!act){el._cliRedrawn=false;return;}
const inOrd=!!(act.closest&&act.closest(".ord-panel"));
const say=(text,on)=>{
if(!inOrd)st.className="prov-status" +(on?" on":"");
st.textContent=inOrd?bare(text):text;
};
let d;
try{d=await(await fetch("/claude/status" +(ep?"?refresh=1":""))).json();}
catch(e){el._cliRedrawn=false;st.textContent=t("models.cant_check");return;}
drawClaudeUpdate(el,d);
if(el._ordClaude)el._ordClaude(d);



const hasBox=!!el.querySelector("#cliWarn-claude");
if(hasBox !==!!d.cli_missing&&!el._cliRedrawn){
el._cliRedrawn=true;
renderModelsCloudTab(el);
return;
}
el._cliRedrawn=false;
if(d.cli_missing){


say(t("models.st_no_cli",{ten:"Claude Code"}));
act.innerHTML=`<div class="prov-action">
          <button class="gcard-btn ghost" id="cliRecheck">${esc(t("models.recheck"))}</button></div>`;
el.querySelector("#cliRecheck").onclick=()=> refreshClaudeCard(el,true);
return;
}
const box=(mode)=>{
act.innerHTML=`<div class="prov-tok" id="cliTok">${claudeTokenBox(d,mode,inOrd)}</div>`;
bindClaudeToken(el,d,mode);
};

if(d.auth_mode==="api_key"){
say(d.connected?t("models.st_connected")+ " · " + t("models.auth_key"):t("models.st_no_login"),d.connected);
act.innerHTML="";
return;
}
if(d.auth_mode==="token"&&d.auth_token&&d.auth_token.set){



say(d.auth_token.expired?t("models.tok_expired"):t("models.st_connected")
+ acctLine("anthropic-cli",d.auth_runs_on==="login"?[d.email,d.plan]:[]),!d.auth_token.expired);
box("saved");
return;
}




if(!d.connected&&d.unknown){
say(t("models.st_unknown"));
box("gate");
act.insertAdjacentHTML("beforeend",`<div class="prov-steps">
          ${esc(t("models.cli_unk1"))} <b>${esc(t("models.cli_unk2"))}</b>
          ${esc(t("models.cli_unk3"))}
        </div>`);
return;
}
if(d.connected){

say(t("models.st_connected")+ acctLine("anthropic-cli",[d.email,d.plan])
+(d.stale?" · " + t("models.st_stale"):""),true);
box("switch");
return;
}


say(t("models.st_no_login"));
box("gate");
}




function drawClaudeUpdate(el,d){
const box=el.querySelector("#cliUpd");
if(!box)return;
el._ccDraw=()=> drawClaudeUpdate(el,d);

box.style.display=d.cli_missing?"none":"";
const U=globalThis.JavisCliUpdates;
if(d.cli_missing){box.innerHTML="";if(U)U.fold(box,"");return;}
if(!U)return;
const cn=d.cap_nhat||{};
const up=(el._cliUpd||{}).claude||{};
const ver=up.installed||cn.sau;
const K={ver:"models.cc_upd_ver",btn:"models.cc_upd_btn",label:"models.cc_auto_label",
info:"models.cc_auto_info",envOff:"models.cc_auto_env_off"};
U.fold(box,ver||d.version||"?",!d.cap_nhat_docker&&!d.auto_update_env_off&&d.auto_update !==false,up,d.cap_nhat);

if(d.cap_nhat_docker){box.innerHTML=U.frame({k:K,ver,docker:"models.cc_upd_docker"});return;}

const envOff=!!d.auto_update_env_off,autoOn=d.auto_update !==false&&!envOff;


const sdk=d.sdk||{};
const sdkRun=sdk.loaded||sdk.installed;
const extra=(sdkRun?`<div class="gcard-meta">${esc(t("models.cc_sdk_ver",{v:sdkRun}))}</div>`:"")
+(sdk.restart_needed&&sdk.installed?`<div>${esc(t("models.cc_sdk_restart",{v:sdk.installed}))}</div>`:"");
const last=cn.ts?{ok:cn.ok !==false,from:cn.truoc,to:cn.sau,changed:!!cn.doi,ts:cn.ts,error:cn.error}:null;
box.innerHTML=U.frame({k:K,ver,last,up,extra,swId:"cliAutoUpd",autoOn,envOff,
btnId:"cliUpdBtn",msgId:"cliUpdMsg"});
const btn=box.querySelector("#cliUpdBtn"),msg=box.querySelector("#cliUpdMsg");
U.wireSwitch(box.querySelector("#cliAutoUpd"),msg,want=> saveSetting("model",{claude_auto_update:want}));
btn.onclick=async()=>{
btn.disabled=true;
msg.textContent=t("models.cc_upd_running");
let r;
try{r=await(await fetch("/claude/update",{method:"POST"})).json();}
catch(e){btn.disabled=false;msg.textContent=t("common.net_err");return;}
btn.disabled=false;

const sk=r.sdk||{};
const sdkNote=sk.changed?" " + t("models.cc_sdk_done",{truoc:sk.from||"?",sau:sk.to||""})
:(sk.ok===false&&!sk.docker&&sk.error?" " + t("models.cc_sdk_fail")+ " " + sk.error:"");
if(!r.ok){msg.innerHTML=Icons.warn(t("models.cc_upd_fail")+ " " +(r.error||"")+ sdkNote);return;}
if(!r.doi){msg.textContent=t("models.cc_upd_same",{v:r.sau||""})+ sdkNote;return;}
const newModels=(r.model_moi||[]).join(", ");
msg.innerHTML=CHECK_ICON + " " + esc(t("models.cc_upd_done",{truoc:r.truoc||"?",sau:r.sau})
+(newModels?" " + t("models.cc_upd_new",{ds:newModels}):"")+ sdkNote);
};
}




function claudeTokenBox(d,mode,inOrd){
const tk=d.auth_token||{};
const auto=d.auth_token_auto !==false;

const first=d.auth_login_first===true;


const help=infoBody(`${esc(t(!auto?(mode==="gate"?"models.tok_info_manual":"models.tok_info_manual_on")
:mode==="switch"?(first?"models.tok_backup_info":"models.tok_switch_info")
:first&&mode==="gate"?"models.tok_first_info":"models.tok_info"))}
      <div class="prov-cmd"><code>claude setup-token</code></div>
      <div>${esc(t("models.tok_info_plan"))}</div>`);
const paste=`<div class="prov-action prov-code" id="cliTokPaste" hidden>
        <input class="js-input" id="cliTokIn" ${SECRET_ATTRS} placeholder="${esc(t("models.tok_ph"))}"
          autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done">
        <button class="gcard-btn ghost" type="button" data-tok-save="1">${esc(t("models.tok_save"))}</button>
      </div>`;
const disc=inOrd?"":`<button class="gcard-btn ghost danger" type="button" id="cliLogout">${esc(t("models.disconnect"))}</button>`;
const pasteBtn=`<button class="gcard-btn ghost" type="button" data-tok-paste="1">${esc(t("models.tok_paste"))}</button>`;
if(mode==="saved"){



const day=tk.expires_at?new Date(tk.expires_at*1000).toLocaleDateString(LOC(),{dateStyle:"medium"}):"";
const warn=!!tk.expires_at&&(tk.expired||(tk.days_left||0)<=14);
const when=!tk.expires_at?"":tk.expired?t("models.tok_expired")
:t("models.tok_until",{ngay:day,n:Math.max(0,tk.days_left||0)});

const conn=d.auth_connectors===true;
const connRow=d.auth_connectors===undefined?"":`<div class="prov-tok-row${conn?"":" warn"}">${ic(conn?"plug":"unplug")}
          <span>${esc(t(conn?"models.conn_on":"models.conn_off"))}</span></div>`;


const who=conn?[d.email,d.plan].filter(Boolean).join(" · "):"";
const whoRow=who?`<div class="prov-tok-row">${ic("user")}<span>${esc(t("models.conn_who",{who}))}</span></div>`:"";
return `<div class="prov-tok-row${warn?" warn":""}">${ic(warn?"triangle-alert":"key-round")}
          <span>${esc(t("models.tok_saved",{tail:tk.tail||""}))}${when?" · " + esc(when):""}</span>${infoBtn()}</div>
        ${connRow}
        ${whoRow}
        ${help}
        <div class="prov-action">
          ${conn||d.auth_connectors===undefined?"":`<button class="gcard-btn" type="button" data-conn-login="1">${esc(t("models.conn_btn"))}</button>`}
          ${conn?`<button class="gcard-btn ghost" type="button" data-conn-switch="1">${esc(t("models.conn_switch"))}</button>`:""}
          ${auto?`<button class="gcard-btn${warn?"":" ghost"}" type="button" data-tok-get="1">${esc(t("models.tok_new"))}</button>`:""}
          ${pasteBtn}${disc}
        </div>
        ${paste}
        <div id="cliTokMsg" class="prov-msg"></div>`;
}
if(mode==="switch"){



const noBackup=first||!auto;
return `${noBackup?`<div class="prov-tok-row warn">${ic("triangle-alert")}<span>${esc(t("models.tok_backup_off"))}</span>${infoBtn()}</div>`:""}
        <div class="prov-action">
          ${auto?`<button class="gcard-btn${first?"":" ghost"}" type="button" data-tok-get="1">${esc(t(first?"models.tok_backup_btn":"models.tok_switch"))}</button>`:pasteBtn}
          ${first?pasteBtn:noBackup?"":infoBtn()}${disc}
        </div>
        ${help}
        ${paste}
        <div id="cliTokMsg" class="prov-msg"></div>`;
}

const oldRow=d.cli_outdated?`<div class="prov-tok-row warn">${ic("triangle-alert")}
        <span>${esc(t("models.cc_old",{v:d.cli_version||"?"}))}</span></div>`:"";
return `${oldRow}<div class="prov-action">
        ${acctNameField("anthropic-cli")}<button class="gcard-btn" type="button" data-tok-get="1">${esc(t("models.tok_connect"))}</button>
        ${pasteBtn}
        <button class="gcard-btn ghost" type="button" id="cliRecheck">${esc(t("models.recheck"))}</button>${infoBtn()}
      </div>
      ${help}
      ${paste}
      <div id="cliTokMsg" class="prov-msg">${d.error?Icons.warn(d.error):""}</div>`;
}

function bindClaudeToken(el,d,mode){
const box=el.querySelector("#cliTok");
if(!box)return;
const msg=()=> box.querySelector("#cliTokMsg");
const done=()=>{renderModelsCloudTab(el);};
const pasteBtn=box.querySelector("[data-tok-paste]");
if(pasteBtn)pasteBtn.onclick=()=>{
const row=box.querySelector("#cliTokPaste");
if(!row)return;
row.hidden=false;
const inp=row.querySelector("#cliTokIn");
if(inp)inp.focus();
};
const inp=box.querySelector("#cliTokIn");
const saveBtn=box.querySelector("[data-tok-save]");
if(inp&&saveBtn)inp.addEventListener("keydown",(e)=>{if(e.key==="Enter"){e.preventDefault();saveBtn.click();}});
if(saveBtn)saveBtn.onclick=async()=>{
const val=((inp&&inp.value)||"").replace(/\s+/g,"");
if(!val){if(inp)inp.focus();return;}
saveBtn.disabled=true;
const fd=new FormData();fd.append("token",val);
let r;
try{r=await(await fetch("/claude/token",{method:"POST",body:fd})).json();}
catch(e){saveBtn.disabled=false;const m=msg();if(m)m.textContent=t("common.net_err");return;}
saveBtn.disabled=false;
if(r&&r.ok){done();return;}
const m=msg();if(m)m.innerHTML=Icons.warn((r&&r.error)||t("models.tok_bad"));
};
const discBtn=box.querySelector("#cliLogout");
if(discBtn)discBtn.onclick=async()=>{

if(!confirm(t("models.cc_logout_confirm")))return;
discBtn.disabled=true;discBtn.textContent=t("models.disconnecting");
try{await fetch("/claude/logout",{method:"POST"});}catch(e){}
done();
};
const re=box.querySelector("#cliRecheck");
if(re)re.onclick=()=> refreshClaudeCard(el,true);
const getBtn=box.querySelector("[data-tok-get]");
if(getBtn)getBtn.onclick=async()=>{
const name=takeAcctName(el,"anthropic-cli");
if(name===null)return;
try{await savePlanName("anthropic-cli",name);}catch(e){}


const auto=d.auth_token_auto !==false;
const flow=mode==="gate"&&d.auth_login_first===true?"first":auto?"token":"signin";
startClaudeToken(el,box,flow,d.cli_outdated?(d.cli_version||"?"):"");
};
const connBtn=box.querySelector("[data-conn-login]");
if(connBtn)connBtn.onclick=()=> startClaudeToken(el,box,"login");
const swBtn=box.querySelector("[data-conn-switch]");
if(swBtn)swBtn.onclick=()=> startClaudeToken(el,box,"relogin");
}


const CLAUDE_FLOWS={
token:{start:"/claude/token/start",poll:"/claude/token/poll",code:"/claude/token/code",s1:"models.tok_s1",
done:(d)=> !!(d&&d.token)},
login:{start:"/claude/login-start",poll:"/claude/login-poll",code:"/claude/login-code",s1:"models.conn_s1",
done:(d)=> !!(d&&d.connected)},
};

CLAUDE_FLOWS.first={...CLAUDE_FLOWS.login,s1:"models.conn_s1_first",step:"models.tok_step1",next:"backup"};
CLAUDE_FLOWS.backup={...CLAUDE_FLOWS.token,s1:"models.tok_s1_backup",step:"models.tok_step2",later:true};

CLAUDE_FLOWS.signin={...CLAUDE_FLOWS.login,s1:"models.conn_s1_first"};

CLAUDE_FLOWS.relogin={...CLAUDE_FLOWS.login,s1:"models.conn_s1_switch"};


async function startClaudeToken(el,box,flow,oldVer,onConnected){
const F=CLAUDE_FLOWS[flow]||CLAUDE_FLOWS.token;
const m0=box.querySelector("#cliTokMsg")||box.querySelector("#cliTokMsg2");
if(m0)m0.textContent=oldVer?t("models.cc_upd_first",{v:oldVer}):t("models.getting_link");


let halt=null;
const skipTo=(m)=>{
if(!m||flow !=="first")return;
m.insertAdjacentHTML("beforeend",`<div class="prov-action"><button class="gcard-btn ghost" type="button" data-tok-skip="1">${esc(t("models.tok_skip"))}</button></div>`);
const b=m.querySelector("[data-tok-skip]");
if(b)b.onclick=()=>{if(halt)halt();startClaudeToken(el,box,"token");};
};


let r;
const tUpd=Date.now();
for(;;){
try{r=await(await fetch(F.start,{method:"POST"})).json();}
catch(e){if(m0)m0.textContent=t("common.net_err");return;}
if(!(r&&r.updating)||!el.isConnected||Date.now()- tUpd > 8*60*1000)break;
if(m0)m0.textContent=t("models.cc_upd_first",{v:r.version||oldVer||"?"});
await new Promise((res)=> setTimeout(res,4000));
}
if(!r||!r.ok){
const err=(r&&r.error)||t("models.cant_start");
if(m0&&F.later){



m0.innerHTML=Icons.warn(t("models.tok_backup_fail",{err}))
+ `<div class="prov-action"><button class="gcard-btn" type="button" data-tok-retry="1">${esc(t("models.tok_again"))}</button>`
+ `<button class="gcard-btn ghost" type="button" data-tok-done="1">${esc(t("models.tok_later"))}</button></div>`;
const again=m0.querySelector("[data-tok-retry]"),done=m0.querySelector("[data-tok-done]");
if(again)again.onclick=()=> startClaudeToken(el,box,flow,"",onConnected);
if(done)done.onclick=()=> renderModelsCloudTab(el);
return;
}
if(m0){m0.innerHTML=Icons.warn(err);skipTo(m0);}
return;
}
box.innerHTML=`
      <div class="prov-note" style="line-height:1.7">
        ${r.cli_updated?`<div class="prov-tok-row">${ic("circle-check")}<span>${esc(t("models.cc_upd_signin",{truoc:r.cli_updated.from||"?",sau:r.cli_updated.to||""}))}</span></div>`:""}
        ${F.step?`<b>${esc(t(F.step))}</b><br>`:""}
        <b>1)</b> ${esc(t(F.s1))}<br>
        <a href="${esc(safeHref(r.url))}" target="_blank" rel="noopener" style="color:var(--link-ink);word-break:break-all">${esc(r.url||t("models.no_link"))}</a><br>
        <b>2)</b> ${esc(t("models.cli_s2"))}
        <div class="gcard-meta">${esc(t("models.cli_s2_nocode"))}</div>
        <div class="prov-action prov-code">
          <input class="js-input" id="cliTokCode" placeholder="${esc(t("models.code_ph"))}"
            autocomplete="one-time-code" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done">
          <button class="gcard-btn" type="button" id="cliTokCodeBtn">${esc(t("models.code_send"))}</button>
          ${F.later?`<button class="gcard-btn ghost" type="button" id="cliTokLater">${esc(t("models.tok_later"))}</button>`:""}
        </div>
        <span id="cliTokMsg2" class="gcard-meta"></span>
      </div>`;
const m2=box.querySelector("#cliTokMsg2");
const ci=box.querySelector("#cliTokCode"),cb=box.querySelector("#cliTokCodeBtn");
let stopped=false,busy=false,timer=0;
const t0=Date.now();
const finish=()=>{if(F.next)startClaudeToken(el,box,F.next);else if(onConnected)onConnected();else renderModelsCloudTab(el);};


const stop=()=>{
stopped=true;clearTimeout(timer);
window.removeEventListener("focus",now);document.removeEventListener("visibilitychange",now);
};
halt=stop;
const poll=async()=>{
if(stopped||busy)return;
clearTimeout(timer);
if(!el.isConnected||Date.now()- t0 > 15*60*1000){stop();return;}
busy=true;
let d=null;try{d=await(await fetch(F.poll)).json();}catch(e){}
busy=false;
if(stopped)return;
if(F.done(d)){stop();finish();return;}
if(d&&d.ended){stop();if(m2){m2.innerHTML=Icons.warn(d.error||t("models.login_incomplete"));skipTo(m2);}return;}
timer=setTimeout(poll,2500);
};
const now=()=>{if(!document.hidden)poll();};
window.addEventListener("focus",now);
document.addEventListener("visibilitychange",now);
timer=setTimeout(poll,2500);
const link=box.querySelector("a[href]");
if(link&&ci)link.addEventListener("click",()=> setTimeout(()=> ci.focus(),300));
const later=box.querySelector("#cliTokLater");
if(later)later.onclick=()=>{stop();renderModelsCloudTab(el);};
if(ci&&cb)ci.addEventListener("keydown",(e)=>{if(e.key==="Enter"){e.preventDefault();cb.click();}});
if(cb)cb.onclick=async()=>{
const code=((ci&&ci.value)||"").replace(/\s+/g,"");
if(!code){if(m2)m2.textContent=t("models.code_empty");if(ci)ci.focus();return;}
if(ci)ci.value=code;
if(m2)m2.textContent=t("models.confirming");
cb.disabled=true;
const fd=new FormData();fd.append("code",code);
let rr;
try{rr=await(await fetch(F.code,{method:"POST",body:fd})).json();}
catch(e){cb.disabled=false;if(m2)m2.textContent=t("common.net_err");return;}
cb.disabled=false;
if(rr&&rr.ok){stop();finish();return;}

if(m2){
m2.innerHTML=Icons.warn((rr&&rr.error)||t("models.code_wrong"))
+ `<div class="prov-action"><button class="gcard-btn ghost" type="button" data-tok-again="1">${esc(t("models.tok_again"))}</button></div>`;
const again=m2.querySelector("[data-tok-again]");
if(again)again.onclick=()=>{stop();startClaudeToken(el,box,flow,"",onConnected);};
skipTo(m2);
}
};
}


async function startOauthLogin(el,onConnected){
const msg=el.querySelector("#oauthMsg");
if(msg)msg.textContent=t("models.initing");
let d;
try{d=await(await fetch("/oauth/openai/start",{method:"POST"})).json();}
catch(e){if(msg)msg.textContent=t("models.server_err");return;}
if(!el.isConnected)return;
if(d.error){if(msg)msg.textContent=t("models.err")+ " " + d.error;return;}
try{window.open(d.verification_uri,"_blank");}catch(e){}
if(msg)msg.innerHTML=`${esc(t("models.oauth_open"))} <a href="${esc(safeHref(d.verification_uri))}" target="_blank">${esc(d.verification_uri)}</a> ${esc(t("models.oauth_enter"))} <b style="font-size:1.15em;letter-spacing:1px">${esc(d.user_code)}</b> <span style="opacity:.6">${esc(t("models.oauth_wait"))}</span>`;
const iv=Math.max(2,(d.interval||5))*1000;
const t0=Date.now();
const poll=async()=>{
if(!el.isConnected)return;
if(Date.now()- t0 > 16*60*1000){if(msg)msg.textContent=t("models.expired");return;}
let p;
try{p=await(await fetch("/oauth/openai/poll",{method:"POST"})).json();}
catch(e){setTimeout(poll,iv);return;}
if(p.status==="connected"){
if(msg)msg.innerHTML=CHECK_ICON + " " + esc(t("models.oauth_done"));
_askedModels.delete("openai-oauth");
if(onConnected)onConnected();else renderModelsCloudTab(el);
return;
}
if(p.status==="error"){if(msg)msg.textContent=t("models.err")+ " " +(p.error||"");return;}
setTimeout(poll,iv);
};
setTimeout(poll,iv);
}


async function startOauthBrowser(el){
const msg=el.querySelector("#oauthMsg");
if(msg)msg.textContent=t("models.initing");
let d;
try{d=await(await fetch("/oauth/openai/browser/start",{method:"POST"})).json();}
catch(e){if(msg)msg.textContent=t("models.server_err");return;}
if(d.error){if(msg)msg.textContent=t("models.err")+ " " + d.error;return;}
if(!d.authorize_url){if(msg)msg.textContent=t("models.no_feature");return;}
try{window.open(d.authorize_url,"_blank");}catch(e){}
if(msg)msg.innerHTML=
`${esc(t("models.br_1"))} <a href="${esc(safeHref(d.authorize_url))}" target="_blank">${esc(t("models.br_link"))}</a>. `
+ `${esc(t("models.br_2"))}`
+ `<div style="display:flex;gap:6px;margin-top:6px">`
+ `<input id="oauthCb" class="js-input" placeholder="${esc(t("models.cb_ph"))}" style="flex:1;min-width:180px">`
+ `<button class="gcard-btn" id="oauthCbBtn">${esc(t("models.confirm"))}</button></div>`
+ `<div id="oauthCbMsg" class="gcard-meta" style="margin-top:4px;opacity:.75"></div>`;
const btn=el.querySelector("#oauthCbBtn");
if(btn)btn.onclick=async()=>{
const cb=(el.querySelector("#oauthCb").value||"").trim();
const m2=el.querySelector("#oauthCbMsg");
if(!cb){if(m2)m2.textContent=t("models.cb_first");return;}
btn.disabled=true;if(m2)m2.textContent=t("models.confirming");
let p;
try{
p=await(await fetch("/oauth/openai/browser/finish",{
method:"POST",headers:{"Content-Type":"application/json"},
body:JSON.stringify({callback:cb}),
})).json();
}catch(e){if(m2)m2.textContent=t("common.net_err");btn.disabled=false;return;}
if(p.status==="connected"){
if(msg)msg.innerHTML=CHECK_ICON + " " + esc(t("models.oauth_done"));
_askedModels.delete("openai-oauth");
renderModelsCloudTab(el);return;
}
if(m2)m2.innerHTML=Icons.warn(p.error||t("models.not_yet"));
btn.disabled=false;
};
}


function openModelPicker(providers,main,onDone,opts){


opts=opts||{};
const SAVE=opts.save||((prov,mod)=> saveSetting("model",{main:{provider:prov,model:mod}}));
let filterQ="";
let modal=document.getElementById("modelPicker");
if(!modal){modal=document.createElement("div");modal.id="modelPicker";modal.className="mp-overlay";document.body.appendChild(modal);}
let selProv=main.provider||(providers[0]&&providers[0].id);


let selModel=(selProv===main.provider)?(main.model||null):null;
const liveCache={};
let loadingProv=null;

const modelsFor=(pid)=>(liveCache[pid]&&liveCache[pid].models)||(providers.find(x=> x.id===pid)||{}).models||[];
const tagFor=(pid)=>{
if(loadingProv===pid&&!liveCache[pid])return " · " + t("models.mp_loading_tag");
if(!liveCache[pid])return "";
return liveCache[pid].live?" · live":" · catalog";
};

async function ensureModels(pid){
if(liveCache[pid]){draw();return;}
loadingProv=pid;draw();
let res=null;
try{
const force=pid==="openai-oauth"?"&refresh=1":"";
res=await(await fetch("/provider/models?provider=" + encodeURIComponent(pid)+ force)).json();
}catch(e){}
const stat=(providers.find(x=> x.id===pid)||{}).models||[];
liveCache[pid]=(res&&res.models&&res.models.length)
?{models:res.models,live:!!res.live}


:{models:stat,live:false,error:(res&&res.error)||""};
if(loadingProv===pid)loadingProv=null;
if(pid===selProv){
const ms=liveCache[pid].models;
if(!selModel||ms.indexOf(selModel)< 0)
selModel=(pid===main.provider&&ms.indexOf(main.model)>=0)?main.model:(ms[0]||null);
}
draw();
}

const draw=()=>{
const models=modelsFor(selProv);
modal.innerHTML=`
        <div class="mp-box">
          <div class="mp-head">
            <div><div class="mp-title">${esc(opts.title||"SET MAIN MODEL")}</div><div class="mp-sub">${esc(t("models.mp_current"))} ${esc(main.model||defName(main.provider))} · ${esc(main.provider||"")}</div></div>
            <button class="mp-x" data-act="close">${X_ICON}</button>
          </div>
          <input class="mp-filter" placeholder="${esc(t("models.mp_filter"))}" value="${esc(filterQ)}">
          <div class="mp-body">
            <div class="mp-provs">${providers.map(p=> `
              <button class="mp-prov ${p.id===selProv?"active":""}" data-prov="${p.id}">
                <div class="mp-prov-l">${esc(p.label)}</div>
                <div class="mp-prov-c">${esc(p.id)}${p.id===main.provider?" · " + esc(t("models.mp_using")):""}${esc(tagFor(p.id))}${p.configured?"":" · " + WARN_ICON + " " + esc(t("models.mp_need_conn"))}</div>
              </button>`).join("")}</div>
            <div class="mp-models">${models.length?models.map(mod=> `
              <button class="mp-model ${mod===selModel?"sel":""}" data-mod="${esc(mod)}">${esc(mod)}${(selProv===main.provider&&mod===main.model)?` <span class="mp-cur">${esc(t("models.mp_using"))}</span>`:""}</button>`).join("")
:(loadingProv===selProv?'<div class="mp-empty">' + esc(t("models.mp_loading"))+ '</div>'
:'<div class="mp-empty">' + esc((liveCache[selProv]&&liveCache[selProv].error)
||t("models.mp_empty"))+ '</div>')}</div>
          </div>
          <div class="mp-foot">
            <span class="mp-note">${esc(opts.note||t("models.mp_note"))}</span>
            <div><button class="mp-btn" data-act="close">${esc(t("common.cancel"))}</button><button class="mp-btn primary" data-act="switch" ${selModel?"":"disabled"}>${esc(opts.title?t("models.mp_pick"):"Switch")}</button></div>
          </div>
        </div>`;
modal.querySelectorAll(".mp-prov").forEach(b=> b.onclick=()=>{
selProv=b.dataset.prov;
const ms=modelsFor(selProv);
selModel=(selProv===main.provider&&ms.indexOf(main.model)>=0)?main.model:(liveCache[selProv]?(ms[0]||null):null);
ensureModels(selProv);
});
modal.querySelectorAll(".mp-model").forEach(b=> b.onclick=()=>{selModel=b.dataset.mod;draw();});
modal.querySelectorAll('[data-act="close"]').forEach(b=> b.onclick=()=> modal.classList.remove("open"));
const applyFilter=()=>{
const q=filterQ.toLowerCase();
modal.querySelectorAll(".mp-prov,.mp-model").forEach(x=>{x.style.display=(!q||x.textContent.toLowerCase().includes(q))?"":"none";});
};
modal.querySelector(".mp-filter").oninput=(e)=>{filterQ=e.target.value||"";applyFilter();};
applyFilter();
const sw=modal.querySelector('[data-act="switch"]');
if(sw)sw.onclick=async()=>{
if(!selModel)return;
sw.disabled=true;sw.textContent=t("settings.saving");
await SAVE(selProv,selModel);
modal.classList.remove("open");
if(onDone)onDone();
};
};
ensureModels(selProv);
modal.classList.add("open");
}

window.JavisConsoleModels={renderModels,startOauthLogin,startClaudeToken};
})();
