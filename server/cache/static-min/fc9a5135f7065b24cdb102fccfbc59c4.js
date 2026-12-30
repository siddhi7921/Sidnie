





(function(){
"use strict";




const LOC=()=>(window.JavisI18n&&JavisI18n.locale())||"vi-VN";


const _taiLaiKhiSan=()=>(window.JavisReloadWhenReady?window.JavisReloadWhenReady():location.reload());


const APP_VERSION="0.4.3";








const VIEW_ICON={


home:"neural-net",
chat:"message-circle",
settings:"settings",
workspace:"bot",

teams:"users",
chatbots:"headset",
conversations:"messages-square",
skills:"puzzle",
files:"folder-tree",
selfimprove:"repeat",

webhooks:"webhook",

learn:"brain-cog",
kanban:"square-kanban",

tasks:"list-checks",
terminal:"terminal",

browser:"globe",


coding:"code-xml",
models:"cpu",
resources:"gauge",
channels:"send",

mcp:"layout-grid",
plugins:"toolbox",
packs:"package",
logs:"scroll-text",
account:"circle-user",
usage:"chart-column",



pet:"javis-pet",


share:"share-2",

logins:"cookie",
};


const ICON=Object.fromEntries(
Object.entries(VIEW_ICON).map(([id,name])=>[id,ic(name)])
);



const GICON_NAME={
bo_nao:"brain",
nang_luc:"lightbulb",
viec:"clipboard-check",
ket_noi:"link",
he_thong:"sliders-horizontal",
};
const GICON=Object.fromEntries(Object.entries(GICON_NAME).map(([id,name])=>[id,ic(name)]));

const COLLAPSE_ICON=ic("panel-left");








const WARN_ICON=ic("triangle-alert",{cls:"ic-warn"});





const UPD_WAIT_MS=10*60*1000;
const UPD_LONG_MS=45*1000;
const OK_ICON=ic("circle-check",{cls:"ic-ok"});
const CHECK_ICON=ic("check",{cls:"ic-ok"});
const SAVE_ICON=ic("save");
const X_ICON=ic("x");



const RAIL_ITEMS=[
"home","chat","settings","workspace","teams","skills","chatbots","conversations","files",
"terminal","coding","browser","tasks","webhooks","learn","models","resources","channels","mcp","plugins",
"packs","logs","account","usage","logins","pet","share",
].map(id=>({id,icon:ICON[id],get label(){return t(`page.${id}.label`);}}));




const RAIL_GROUPS=[

{id:"viec",get label(){return t("nav.group.viec");},icon:GICON.viec,ids:["tasks","workspace","teams","conversations","share"]},


{id:"bo_nao",get label(){return t("nav.group.bo_nao");},icon:GICON.bo_nao,ids:["home","files","learn"]},



{id:"nang_luc",get label(){return t("nav.group.nang_luc");},icon:GICON.nang_luc,ids:["skills","plugins","terminal","browser"]},
{id:"ket_noi",get label(){return t("nav.group.ket_noi");},icon:GICON.ket_noi,ids:["mcp","packs","channels","logins","webhooks"]},
{id:"he_thong",get label(){return t("nav.group.he_thong");},icon:GICON.he_thong,ids:["models","resources","settings","account"],foot:true},
];



const RAIL_OPEN_KEY="javis_rail_open_one";
const RAIL_OPEN_DEFAULT="viec";
function railOpenSaved(){
try{
const v=localStorage.getItem(RAIL_OPEN_KEY);
if(v===null)return RAIL_OPEN_DEFAULT;
return RAIL_GROUPS.some(g=> g.id===v)?v:"";
}catch(e){return RAIL_OPEN_DEFAULT;}
}
const railGroupByLabel=(label)=> RAIL_GROUPS.find(g=> g.label===label);
const RAIL_BY_ID=Object.fromEntries(RAIL_ITEMS.map(i=>[i.id,i]));

Object.defineProperty(RAIL_BY_ID.account,"icon",{get(){
const u=typeof window !=="undefined"&&window.JavisAccount?window.JavisAccount.avatar():"";
return u?'<img class="rail-av" src="' + esc(u)+ '" alt="">':ICON.account;
}});



const RAIL_TOP=["chat"];


const RAIL_AN=new Set(["chatbots","usage","pet","logs","coding"]);



let _railPlugins=[];
const _pluginRailItems={};


let _railLocked=[];
const _lockRailItems={};
function railItem(id){
if(RAIL_BY_ID[id])return RAIL_BY_ID[id];
const l=_railLocked.find(x=> x.id===id);
if(l){
if(!_lockRailItems[id]||_lockRailItems[id].src !==l){
_lockRailItems[id]={id,src:l,locked:true,icon:ic(l.icon),get label(){return t(`lock.${this.src.slot}.label`);}};
}
return _lockRailItems[id];
}
const p=_railPlugins.find(x=> x.id===id);
if(!p)return null;
if(!_pluginRailItems[id]||_pluginRailItems[id].src !==p){
_pluginRailItems[id]={
id,src:p,plugin:true,path:p.path,icon:ic(p.icon),
get label(){
const k=this.src.labelKey;
const s=k?t(k):"";
return s&&s !==k?s:this.src.label;
},
};
}
return _pluginRailItems[id];
}


let _menuOrder=null;


const isMember=()=> !!(typeof window !=="undefined"&&window.JavisAccount&&window.JavisAccount.member());
function pageOpen(id){
if(!isMember())return true;
const L=window.JavisRailLayout;
return L?L.memberPage(id):id==="chat"||id==="account";
}
function railGroupIds(useOrder=true){
const L=typeof window !=="undefined"?window.JavisRailLayout:null;
if(!L)return RAIL_GROUPS.map(g=>({id:g.id,ids:(g.ids||[]).filter(pageOpen)}));
const base=L.groupIds(RAIL_GROUPS,_railPlugins,isMember()?[]:_railLocked);
const out=useOrder&&_menuOrder?L.applyOrder(base,_menuOrder):base;
return isMember()?L.memberGroups(out):out;
}
function _railTick(){try{const s=Alpine.store("nav");s.i18nTick++;}catch(e){}}
async function loadMenuOrder(){
const who=window.JavisAccount?await window.JavisAccount.ready:null;
if(!who||!who.member)return;
let me=null;
try{
const r=await fetch("/me/prefs",{credentials:"same-origin"});
me=r.ok?await r.json():null;
const order=((me||{}).prefs||{}).menu_order;
_menuOrder=Array.isArray(order)&&order.length?order:null;
}catch(e){return;}
_railTick();
memberLang(me);
}


function memberLang(me){
const I=window.JavisI18n,langs=(me&&me.ui_langs)||[];
const mine=String(((me||{}).prefs||{}).ui_lang||(me||{}).default_language||"");
if(I&&mine&&langs.some(l=> l.ma===mine)&&mine !==I.lang())I.init(mine);
const wrap=document.getElementById("railLangWrap"),sel=document.getElementById("railLang");
if(!wrap||!sel||langs.length < 2)return;
const cur=mine||(I&&I.lang())||"vi";
sel.innerHTML=langs.map(l=> `<option value="${esc(l.ma)}"${l.ma===cur?" selected":""}>${esc(l.ten)}</option>`).join("");
sel.onchange=async()=>{
const pick=sel.value;
try{if(I)await I.init(pick);}catch(e){}

fetch("/me/prefs",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},
body:JSON.stringify({ui_lang:pick})}).catch(()=>{});
};
wrap.hidden=false;
}


function openMenuOrder(){
const R=window.JavisReorder,L=window.JavisRailLayout;
if(!R||!L)return;
const toBox=(gs)=> gs.map(g=>{
const def=RAIL_GROUPS.find(x=> x.id===g.id)||{};
const items=g.ids.filter(id=> !RAIL_AN.has(id)).map(railItem).filter(Boolean)
.map(it=>({id:it.id,label:it.label,icon:it.plugin?it.src.icon:(VIEW_ICON[it.id]||"")}));
return{id:g.id,label:def.label||g.id,icon:GICON_NAME[g.id]||"",items};
}).filter(g=> g.items.length);
const info="<ul><li>" + esc(t("menu_order.tip_1"))+ "</li><li>" + esc(t("menu_order.tip_2"))+ "</li><li>" +
esc(t("menu_order.tip_3"))+ "</li></ul>";
R.open({
title:t("menu_order.title"),info,
groups:toBox(railGroupIds()),defaults:toBox(railGroupIds(false)),
fixed:RAIL_TOP.map(id=>({label:t(`page.${id}.label`),icon:VIEW_ICON[id]||""})),
fixedLabel:t("menu_order.always_first"),
save:async(ids,groups)=>{
const mine=groups.map(g=>({id:g.id,ids:g.items.map(x=> x.id)}));

const shown=railGroupIds(false).map(g=>({id:g.id,ids:g.ids.filter(id=> !RAIL_AN.has(id))}));
const order=L.orderToSave(mine,shown);
try{
const r=await fetch("/me/prefs",{method:"POST",credentials:"same-origin",
headers:{"Content-Type":"application/json"},body:JSON.stringify({menu_order:order.length?order:null})});
const d=await r.json().catch(()=>({}));
if(!r.ok||!d.ok)return d.error||t("reorder.save_err");
}catch(e){return t("reorder.save_err");}
_menuOrder=order.length?order:null;
_railTick();
toast(t("menu_order.saved"));
return "";
},
});
}

const _memberHas={};

let _memberRead=false,_refusedPage="",_railFell="";
async function loadMemberPages(){
const L=window.JavisRailLayout,who=window.JavisAccount&&await window.JavisAccount.ready;
if(!who||!who.member||!L)return;
const ask=async(id,url,has)=>{
try{
const r=await fetch(url,{credentials:"same-origin"});
if(r.ok||r.status===403)_memberHas[id]=r.ok&&has(await r.json());
}catch(e){}
};
const had=_memberHas.tasks,first=!_memberRead;
await Promise.all([
ask("conversations","/me/customer-inbox?limit=1",d=>(d.accounts||[]).length > 0),
ask("workspace","/me/agents?brain=*&first=1",d=>(d.agents||[]).length +(d.workflows||[]).length > 0),
ask("tasks","/me/background?menu=1",d=> !!d.shown),ask("models","/me/ai-accounts",d=> !!d.on)]);
L.setMemberExtra(Object.keys(_memberHas).filter(id=> _memberHas[id]));
_memberRead=true;
const nav=Alpine.store("nav"),want=railOpenSaved(),ids=g=> railGroupIds().find(x=> x.id===g)?.ids||[];

if(_railFell&&nav.opened===_railFell&&ids(want)[0]&&!ids(_railFell).includes(nav.active))nav.opened=want;
_railTick();
if(nav.active===OWNER_ONLY_PAGE){
if(pageOpen(_refusedPage))nav.go(_refusedPage);else if(first)renderOwnerOnly(body());
}else if(nav.active==="tasks"&&had !==_memberHas.tasks){
if(had)window.JavisMemberBackground?.refresh();else renderPage("tasks");
}
}

let _memberAsked=Date.now();
function memberMenuAgain(){
if(!isMember()||document.hidden||Date.now()- _memberAsked < 30000)return;
_memberAsked=Date.now();
loadPluginMenu();loadMemberPages();
}
let _pluginMenuP=null;
function loadPluginMenu(){return(_pluginMenuP=_loadPluginMenu());}

if(typeof window !=="undefined")window.JavisReloadPluginMenu=()=>{if(!isMember())loadPluginMenu();};
async function _loadPluginMenu(){
const L=window.JavisRailLayout;
if(!L)return;
let raw=[],locked=[];
try{
const r=await fetch("/ui/plugin-menu",{credentials:"same-origin"});
if(!r.ok)return;
const d=(await r.json())||{};
raw=d.items||[];
locked=d.locked||[];
}catch(e){return;}
_railPlugins=L.pluginItems(raw);
_railLocked=isMember()?[]:L.lockedItems(locked,_railPlugins);
_railPlugins.forEach(p=>{try{if(window.JavisI18n&&JavisI18n.addStrings)JavisI18n.addStrings(p.strings);}catch(e){}});
try{const s=Alpine.store("nav");s.i18nTick++;}catch(e){}
}

function railGroups(){
const seen=new Set(RAIL_TOP);
const top=RAIL_TOP.filter(pageOpen).map(id=> RAIL_BY_ID[id]).filter(Boolean);
const idsOf=Object.fromEntries(railGroupIds().map(g=>[g.id,g.ids]));
const groups=RAIL_GROUPS.map(g=>{
const items=(idsOf[g.id]||g.ids||[])
.map(id=>{seen.add(id);return RAIL_AN.has(id)?null:railItem(id);})
.filter(Boolean);
return{label:g.label,icon:g.icon||"",foot:!!g.foot,items};
}).filter(g=> g.items.length);





const rest=RAIL_ITEMS.filter(i=> !seen.has(i.id)&&!RAIL_AN.has(i.id)).filter(i=> pageOpen(i.id));
if(rest.length){
const foot=groups.find(g=> g.foot);
if(foot)foot.items.push(...rest);else groups.push({label:t("nav.group.khac"),foot:false,items:rest});
}

if(top.length)groups.unshift({label:"solo:" + RAIL_TOP.join(","),icon:"",foot:false,solo:true,items:top});
return groups;
}

function groupLabelOf(id){
if(RAIL_TOP.includes(id))return "";
if(["pet","usage","logs","runtime"].includes(id))id="settings";
const p=_railPlugins.find(x=> x.id===id)||_railLocked.find(x=> x.id===id);
const g=RAIL_GROUPS.find(gr=>(p?gr.id===p.group:(gr.ids||[]).includes(id)));
return g?g.label:(RAIL_GROUPS.find(gr=> gr.id==="bo_nao")||RAIL_GROUPS[0]||{}).label||"";
}








const VIEW_META=Object.fromEntries(["home","chat","settings","workspace","teams","skills","files","terminal","coding","browser","tasks","webhooks","chatbots","conversations","learn","models","resources","channels","mcp","plugins","packs","logs","account","usage","pet","share","logins"].map(id=>[id,{
icon:VIEW_ICON[id],
get label(){
const rieng=t(`page.${id}.title`);
return rieng===`page.${id}.title`?t(`page.${id}.label`):rieng;
},
}]));




function renderPluginPage(el,id){
const item=railItem(id);
el.classList.add("cview-flush");
_pageLeave=()=>{el.classList.remove("cview-flush");};
if(!item){
el.innerHTML='<div class="plugin-gone">' + esc(window.t("rail.plugin_gone"))+ "</div>";
return;
}

const want=window.JavisExtHash&&window.JavisExtHash.id===id?String(window.JavisExtHash.hash||""):"";
window.JavisExtHash=null;

const frag= /^#[^\s"'<>]{0,300}$/.test(want)&&String(item.path||"").indexOf("#")< 0?want:"";
el.innerHTML='<iframe class="plugin-frame" src="' + esc(item.path)+ esc(frag)+ '" title="' + esc(item.label)+ '"></iframe>';
const frame=el.querySelector("iframe");
const passTheme=()=>{
try{
const doc=frame.contentDocument;
if(doc&&doc.documentElement){
doc.documentElement.setAttribute("data-theme",
document.documentElement.getAttribute("data-theme")==="light"?"light":"dark");
}
}catch(e){}
};


frame.addEventListener("load",()=>{
let own=false;
try{own=!!(frame.contentDocument&&frame.contentDocument.location.pathname.indexOf("/ext/")===0);}catch(e){}
if(own||el.querySelector(".plugin-gone"))return;
el.insertAdjacentHTML("afterbegin",'<div class="plugin-gone">' + esc(window.t("rail.plugin_no_frame"))+
' <a href="' + esc(item.path)+ '" target="_blank" rel="noopener">' + esc(window.t("rail.plugin_open_tab"))+ "</a></div>");
});
window.addEventListener("javis-theme-change",passTheme);
_pageLeave=()=>{window.removeEventListener("javis-theme-change",passTheme);el.classList.remove("cview-flush");};
}




async function renderLockPage(el,id){
const gen=_renderGen;
el.innerHTML=`<div class="pg-loading pg-page">${esc(window.t("common.loading"))}</div>`;


if(_pluginMenuP){try{await _pluginMenuP;}catch(e){}}
try{await _loadPluginMenu();}catch(e){}
if(!window.JavisLockedPage&&window.JavisNapCham){try{await window.JavisNapCham.cho(["locked"]);}catch(e){}}
if(gen !==_renderGen)return;
const slot=String(id).slice(5);
const opener=_railPlugins.find(p=> p.unlocks===slot);
if(opener){Alpine.store("nav").go(opener.id);return;}
const item=_railLocked.find(x=> x.id===id);
if(!item||!window.JavisLockedPage){
el.innerHTML='<div class="plugin-gone">' + esc(window.t("lock.gone"))+ "</div>";
return;
}
window.JavisLockedPage.render(el,item,{
back:()=> Alpine.store("nav").go(_pagePrev&&_pagePrev !==id&&_pagePrev !==OWNER_ONLY_PAGE?_pagePrev:"chat"),
packs:()=> Alpine.store("nav").go("packs"),

store:(pack,label)=>{
const open=()=>{if(window.JavisPacks&&window.JavisPacks.moKho)window.JavisPacks.moKho("all",id,label||id,pack);};
if(window.JavisNapCham&&!window.JavisPacks)window.JavisNapCham.goi("packs",open);else open();
},

signin:(pack)=>{
const open=()=>{if(window.JavisPacks&&window.JavisPacks.signInPack)window.JavisPacks.signInPack(pack);};
if(window.JavisNapCham&&!window.JavisPacks)window.JavisNapCham.goi("packs",open);else open();
},
});
}
let _pagePrev="";


const STUDIO_PAGES=["skills"];

let _settings=null;
let _renderGen=0;
let _fmPending=null;
let _fmSauKhiDong=null;
let graphEnabled=true;
const isNarrow=()=> window.matchMedia("(max-width: 860px)").matches;




const liteMode=()=> !graphEnabled;

const SECRET_ATTRS='type="text" data-secret autocomplete="off" autocapitalize="off" spellcheck="false"';
const esc=(s)=>(s||"").toString().replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");


const _updCause=(st)=>(st&&st.cause?" " + esc(window.t("cs.upd_rb_cause"))+ " <code>" + esc(st.cause)+ "</code>.":"");


const _infoLabel=()=>(typeof window.t==="function"?window.t("info.more"):"i");
function infoBtn(){const J=typeof window !=="undefined"&&window.JavisInfo;return J?J.btn(_infoLabel()):"";}
function infoBody(html){
const J=typeof window !=="undefined"&&window.JavisInfo;
return J?J.body(html):'<div class="info-body">' + html + "</div>";
}
function infoPair(html){
const J=typeof window !=="undefined"&&window.JavisInfo;
return J?J.pair(html,_infoLabel()):'<div class="info-body">' + html + "</div>";
}










const safeHref=(u)=>{
const s=(u||"").toString().trim();
if(/^https?:\/\//i.test(s))return s;
if(/^\/(?!\/)/.test(s))return s;
return "#";
};
const _shield=(on)=> on
?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V5l8-3z"/><path d="M9 12l2 2 4-4"/></svg>'
:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V5l8-3z"/></svg>';
const body=()=> document.getElementById("cviewBody");






















function pager(box,items,perPage,renderPage,emptyHtml,opts){
if(!box)return;
const all=items||[];
if(!all.length){box.innerHTML=emptyHtml||`<div class="dim" style="color:var(--text3)">${window.t("common.none")}</div>`;return;}
const pages=Math.max(1,Math.ceil(all.length / perPage));
let page=(opts&&opts.page)||0;
const draw=()=>{
page=Math.min(Math.max(0,page),pages - 1);
if(opts&&typeof opts.onPage==="function")opts.onPage(page);
const nav=pages > 1?`<div class="jv-pager">
          <button class="s-btn-ghost" data-pg="prev"${page===0?" disabled":""}>← ${window.t("cs.pager_prev")}</button>
          <span class="jv-pager-n">${window.t("cs.pager_info",{trang:page + 1,tong:pages,so:all.length})}</span>
          <button class="s-btn-ghost" data-pg="next"${page >=pages - 1?" disabled":""}>${window.t("cs.pager_next")} →</button>
        </div>`:"";
const ruot=renderPage(all.slice(page*perPage,page*perPage + perPage));
if(ruot&&ruot.nodeType){
box.innerHTML="";
box.appendChild(ruot);
if(nav)box.insertAdjacentHTML("beforeend",nav);
}else{
box.innerHTML=(ruot||"")+ nav;
}
const p=box.querySelector('[data-pg="prev"]'),n=box.querySelector('[data-pg="next"]');
if(p)p.onclick=()=>{page--;draw();};
if(n)n.onclick=()=>{page++;draw();};
};
draw();
}


window.JavisPager=pager;


function recomputeGraph(){



const active=window.Alpine?Alpine.store("nav").active:"home";
if(active==="home"){try{if(window.JavisCockpit)window.JavisCockpit.veManChinh();}catch(e){}}
const g=window.__javisGraph;
if(!g)return;
const studioOpen=!!document.getElementById("studio")?.classList.contains("open");
const shouldRun=!liteMode()&&active==="home"&&!studioOpen;
if(shouldRun)g.wake();else g.pause();
}
window.JavisRecomputeGraph=recomputeGraph;




let _pageLeave=null;



let _leaveGuard=null;
function _leaveOk(){
let msg="";
try{msg=_leaveGuard?_leaveGuard():"";}catch(e){msg="";}
if(!msg)return true;
if(!confirm(msg))return false;
_leaveGuard=null;
return true;
}
if(typeof window !=="undefined"){
window.JavisLeaveGuard={
set(fn){_leaveGuard=typeof fn==="function"?fn:null;},
clear(fn){if(!fn||_leaveGuard===fn)_leaveGuard=null;},
ok:_leaveOk,
};
window.addEventListener("beforeunload",(e)=>{
let msg="";
try{msg=_leaveGuard?_leaveGuard():"";}catch(er){msg="";}
if(msg){e.preventDefault();e.returnValue=msg;}
});
}






const TRANG_GOP={runtime:"usage",agents:"workspace",workflows:"workspace",kanban:"tasks",selfimprove:"tasks"};



function deepLinkPage(hash){
const m= /^#p=([A-Za-z0-9_-]+)$/.exec(String(hash==null?"":hash));
if(!m)return "";
const id=m[1].toLowerCase();
const has=(o)=> Object.prototype.hasOwnProperty.call(o,id);
return has(RAIL_BY_ID)||has(TRANG_GOP)?id:"";
}


function deepLinkTask(hash){
const m= /^#task=([kmr]:[\w.-]{1,80})$/.exec(String(hash==null?"":hash));
return m?m[1]:"";
}


function deepLinkConv(hash){
const m= /^#ht=([1-9][0-9]{0,11})$/.exec(String(hash==null?"":hash));
return m?parseInt(m[1],10):0;
}




const LICENSE_FRAGMENT= /(?:^#|[#&])license-(?:code|handoff)=/;
function dropLicenseFragment(){
try{
if(LICENSE_FRAGMENT.test(location.hash||""))history.replaceState(null,"",location.pathname + location.search);
}catch(e){}
}

async function openConvLink(id){
Alpine.store("nav").go("conversations");
if(isMember())return false;
for(let i=0;i < 150;i++){
const C=window.JavisConversations;
if(C&&typeof C.mo==="function"){C.mo({tab:"inbox",conv:id});return true;}
await new Promise(r=> setTimeout(r,100));
}
return false;
}


async function openTaskLink(id){
Alpine.store("nav").go("tasks");
if(isMember())return false;
for(let i=0;i < 150;i++){
const nv=window.JavisTasks;
if(nv&&typeof nv.ready==="function"&&nv.ready()&&typeof nv.openItem==="function"){
let shown=false;
try{shown=await nv.openItem(id);}catch(e){}
if(!shown)toast(t("nv.link_missing"),true);
return shown;
}
await new Promise(r=> setTimeout(r,100));
}
return false;
}
const TRANG_CUOI_KEY="javis_last_page";

const OWNER_ONLY_PAGE="owner-only";
function renderOwnerOnly(el){
const k=_memberRead?"rail.owner_only":"common.loading";

el.innerHTML='<div class="owner-only"><p data-i18n="' + k + '">' + esc(window.t(k))+ '</p>' +
'<button type="button" class="owner-only-back">' + ic("message-circle")+ ' <span data-i18n="rail.back_to_chat">' +
esc(window.t("rail.back_to_chat"))+ "</span></button></div>";
const b=el.querySelector(".owner-only-back");
if(b)b.onclick=()=> Alpine.store("nav").go("chat");
}
function khoiPhucTrang(){
let id=isMember()?"chat":"home";
try{
const saved=localStorage.getItem(TRANG_CUOI_KEY);
const resolved=TRANG_GOP[saved]||saved;

if((resolved==="chat"||resolved==="workspace")&&pageOpen(resolved))id=resolved;
}catch(e){}
const store=Alpine.store("nav");

const landGroup=groupLabelOf(id);if(landGroup)store.openGroup=landGroup;
navigateTo(id);
}


const navigationSamples=[];
window.JavisPagePerformance={samples:()=> navigationSamples.map(x=>({...x}))};

const viewports=new Map();
function saveViewport(id,view){
if(!view||!["mcp","share","learn","models","plugins","skills"].includes(id))return;
viewports.delete(id);
if(view.scrollTop > 0)viewports.set(id,view.scrollTop);
if(viewports.size > 4)viewports.delete(viewports.keys().next().value);
}
function restoreViewport(id,view){
if(view&&viewports.has(id)&&!view.scrollTop)view.scrollTop=viewports.get(id);
}
function trackNavigation(id,start,rendered){
if(!Object.prototype.hasOwnProperty.call(RAIL_BY_ID,id)||document.hidden)return;
const gen=_renderGen;
Promise.resolve(rendered).then(()=> requestAnimationFrame(()=>{
if(gen !==_renderGen||document.hidden||Alpine.store("nav").active !==id)return;
if(!_pageTouched)restoreViewport(id,body());
navigationSamples.push({page:id,ms:Math.round(performance.now()- start)});
if(navigationSamples.length > 80)navigationSamples.shift();
})).catch(()=>{});
}
function navigateTo(id){

if(id==="chatbots"){
if(window.JavisConversations&&window.JavisConversations.chonTab)window.JavisConversations.chonTab("bot",true);
else _tabHoiThoaiCho="bot";
id="conversations";
}
if(id==="selfimprove"){try{localStorage.setItem("javis.nv.view","rep");}catch(e){}}
id=TRANG_GOP[id]||id;
const store=Alpine.store("nav");
const oldTab={pet:"pet",usage:"usage",logs:"updates"}[id];
let tab=oldTab||(id==="settings"?arguments[2]||"general":null);
if(tab&&!["general","voice","pet","usage","updates"].includes(tab))tab="general";
if(oldTab)id="settings";

if(!pageOpen(id)){
_refusedPage=id;
if(MEMBER_VIEWS[id])loadMemberPages();
id=OWNER_ONLY_PAGE;tab=null;
}
if(store.active===id&&(!tab||store.settingsTab===tab))return;

if(window.JavisLeaveGuard&&!window.JavisLeaveGuard.ok())return;
const start=window.performance?.now();
const swap=()=>{
const leave=_pageLeave;_pageLeave=null;
if(start !=null)saveViewport(store.active,body());
if(leave){try{leave();}catch(e){}}
if(store.active !==id)_pagePrev=store.active;


store.active=id;
if(tab)store.settingsTab=tab;


if(id==="chat"||id==="workspace"){
try{localStorage.setItem(TRANG_CUOI_KEY,id);}catch(e){}
}


if(id==="home"||id==="chat")refreshModelUi();

document.body.classList.toggle("in-console",id !=="home");

if(id !=="settings")parkQuickSet(true);
if(id !=="home"){
const rendered=renderPage(id);
if(start !=null)trackNavigation(id,start,rendered);
}
recomputeGraph();
};





swap();
}


const LINE_SUFFIX_RE= /#L\d+(?:C\d+)?(?:-L?\d+(?:C\d+)?)?$/i;




function openFilesAt(fullPath){
const raw=String(fullPath==null?"":fullPath);
const clean=raw.replace(/^\.?\//,"").replace(/\/+$/,"");
const i=clean.lastIndexOf("/");
const base=i >=0?clean.slice(i + 1):clean;
const parent=i >=0?clean.slice(0,i):"";
const isDir= /\/$/.test(raw)||(base !==""&&base.indexOf(".")< 0);
_fmPending=isDir?{dir:clean,file:""}:{dir:parent,file:base};
const active=window.Alpine?Alpine.store("nav").active:"";
if(active==="files")renderPage("files");
else navigateTo("files");
}
if(typeof window !=="undefined")window.JavisOpenFiles=openFilesAt;





function _neCanDock(){
let active="home";
try{active=(window.Alpine&&Alpine.store("nav").active)||"home";}catch(e){}
if(active==="home")return true;
const cls=document.body.classList;
if(cls.contains("on-files"))return !!document.getElementById("fmEdit");
return(cls.contains("on-chat")||cls.contains("on-teams"))&&!!document.querySelector("[data-ne-host]");
}








function openVaultPath(fullPath){
fullPath=_goFileUri(fullPath);


if(fullPath !=null)fullPath=String(fullPath).replace(LINE_SUFFIX_RE,"");
const raw=String(fullPath==null?"":fullPath);
const clean=raw.replace(/^\.?\//,"").replace(/\/+$/,"");
const base=clean.split("/").pop();

const laThuMuc= /\/$/.test(raw)||!base||base.indexOf(".")< 0;
const duoi=base.indexOf(".")>=0?"." + base.split(".").pop().toLowerCase():"";
if(!laThuMuc&&(VT_TEXT_EXTS.includes(duoi)||VT_VIDEO_EXTS.includes(duoi))){



if(!isNarrow()&&_neCanDock()&&typeof window.JavisOpenNote==="function"){
window.JavisOpenNote(clean);return;
}
if(typeof window.JavisEditFile==="function"){window.JavisEditFile(clean);return;}
}





if(!laThuMuc&&VT_IMG_EXTS.includes(duoi)&&window.JavisLightbox){
window.JavisLightbox.open(_vtRaw(clean),base);return;
}
openFilesAt(fullPath);
}
if(typeof window !=="undefined")window.JavisOpenVaultPath=openVaultPath;



function moCongSu(spec){
const m= /^(agent|workflow):([^:]+)(?::(.+))?$/.exec(String(spec==null?"":spec).trim());

if(!m||!(window.JavisWorkspace||window.JavisNapCham))return false;
_goiNhom("congviec",()=>{
if(!window.JavisWorkspace)return;
window.JavisWorkspace.openCommand(m[1],m[2]).then((ok)=>{
if(ok&&m[3]&&window.JavisSessions)window.JavisSessions.open(m[3]);
});
});
return true;
}
if(typeof window !=="undefined")window.JavisOpenCongSu=moCongSu;
if(typeof window !=="undefined")window.JavisOpenConv=openConvLink;
if(typeof window !=="undefined")window.JavisOpenTask=openTaskLink;







function _goFileUri(p){
const s=String(p==null?"":p);
if(!/^file:/i.test(s))return p;
if(typeof window.JavisFileRef==="function"){
const r=window.JavisFileRef(s);
if(r&&r.path)return r.path;
}
return s.replace(/^file:(?:\/\/[^/\\]*)?/i,"").replace(/^\/+/,"");
}
if(typeof window !=="undefined")window.JavisOpenNote=function(brainRel){
brainRel=_goFileUri(brainRel);
if(!brainRel)return;



if(isNarrow()){
toast(window.t("cs.note_mobile_off"));
return;
}
const ceilingRel=_vtHome?_vtHome + "/" + brainRel:brainRel;
const name=brainRel.split("/").pop();
const ext=name.includes(".")?"." + name.split(".").pop().toLowerCase():".md";
openNote(ceilingRel,{name:name,ext:ext,type:"file"});




try{_vtRevealInTree(ceilingRel);}catch(e){}
};




if(typeof window !=="undefined")window.JavisOpenNoteAt=function(ceilRel,name){
if(!ceilRel)return false;


if(isNarrow())return false;
const ed=document.getElementById("noteEditor");
if(!ed)return false;


if(!ed.hidden&&_neOpenRel&&_neOpenRel===ceilRel){
if(document.body.classList.contains("on-chat"))_borrowNoteEditor();
try{ed.scrollIntoView({block:"nearest"});}catch(e){}
try{(document.getElementById("neWys")||document.getElementById("neText")).focus();}catch(e){}
return true;
}


const fileName=String(ceilRel).split("/").pop();
const ext=fileName.includes(".")?"." + fileName.split(".").pop().toLowerCase():".md";
openNote(ceilRel,{name:name||fileName,ext:ext,type:"file"});
try{_vtRevealInTree(ceilRel);}catch(e){}
return true;
};


if(typeof window !=="undefined")window.JavisRevealInTree=(path)=> _vtRevealInTree(path);





const NHOM_TRANG={
workspace:["congviec"],teams:["congviec","teams"],packs:["packs"],plugins:["packs"],mcp:["packs","apps"],
conversations:["hoithoai"],chatbots:["hoithoai"],usage:["usage","settings"],webhooks:["webhooks"],
tasks:["nhiemvu"],

skills:["congviec"],
browser:["browser"],



logins:["logins"],terminal:["terminal"],learn:["learn"],

settings:["settings"],pet:["settings"],logs:["settings"],

models:["models"],
resources:["resources"],
share:["share"],
};

const MEMBER_VIEWS={conversations:["memberinbox","hoithoai","JavisMemberInbox"],
workspace:["account","congviec","JavisMemberAgents"],tasks:["account","nhiemvu","JavisMemberBackground"],
models:["membermodels","models","JavisMemberModels"]};
for(const id in MEMBER_VIEWS)Object.defineProperty(NHOM_TRANG,id,{enumerable:true,get:()=>[MEMBER_VIEWS[id][isMember()?0:1]]});

const pageGroupsOf=(id)=> NHOM_TRANG[id]||(String(id).indexOf("lock:")===0&&!isMember()?["locked"]:null);


document.addEventListener("pointerover",(e)=>{
const b=e.target&&e.target.closest?e.target.closest(".rail-item[data-page]"):null;
const nhom=b&&pageGroupsOf(b.dataset.page);
if(nhom&&window.JavisNapCham&&!window.JavisNapCham.daXong(nhom))window.JavisNapCham.cho(nhom);
},{passive:true});

let _tabHoiThoaiCho="";

const _goiNhom=(nhom,fn)=>(window.JavisNapCham?window.JavisNapCham.goi(nhom,fn):Promise.resolve(fn()));




const REDRAW_PAGES=new Set(["learn","skills","plugins","mcp","packs","channels","logins","models","resources","settings",
"usage","share","account","webhooks"]);
let _pageTouched=false,_redrawTimer=0;
["click","keydown","input","change"].forEach((ev)=> document.addEventListener(ev,(e)=>{
const cv=document.getElementById("cview");
if(cv&&e.target&&cv.contains(e.target))_pageTouched=true;
},true));
window.addEventListener("javis:page-data",(e)=>{
const id=e&&e.detail&&e.detail.page;
if(!id||!REDRAW_PAGES.has(id)||!window.Alpine||Alpine.store("nav").active !==id)return;
clearTimeout(_redrawTimer);
_redrawTimer=setTimeout(()=>{
const cv=document.getElementById("cview"),focused=document.activeElement;
if(Alpine.store("nav").active !==id||_pageTouched)return;
if(cv&&focused&&cv.contains(focused)&& /^(INPUT|TEXTAREA|SELECT)$/.test(focused.tagName))return;
const top=body()?body().scrollTop:0;
const leave=_pageLeave;_pageLeave=null;
if(leave){try{leave();}catch(err){}}
Promise.resolve(renderPage(id)).then(()=>{const b=body();if(b&&top)b.scrollTop=top;}).catch(()=>{});
},120);
});





async function _fileOpError(url,fd){
try{
const r=await fetch(url,{method:"POST",body:fd});
const d=await r.json().catch(()=>({}));
return(r.ok&&!d.error)?"":(d.error||window.t("app.err_net"));
}catch(e){return window.t("app.err_net");}
}


async function _askFileName(o,send){
const TE=window.JavisTextEdit;
if(TE&&TE.open){
return TE.open({title:o.title,value:o.value||"",placeholder:o.placeholder||"",saveLabel:o.saveLabel,
singleLine:true,max:200,save:(name)=> send(name)});
}
const typed=(prompt(o.title,o.value||"")||"").trim();
if(!typed||typed===(o.value||""))return false;
const error=await send(typed);
if(error){alert(error);return false;}
return true;
}
function _newFileForm(path){
const fd=new FormData();
fd.append("brain",fbrain());fd.append("path",path);fd.append("content","");fd.append("create","1");
return fd;
}

async function renderPage(id){
let el=body();
if(!el)return;

try{if(window.JavisFetchGop&&window.JavisFetchGop.pageStart)window.JavisFetchGop.pageStart(id);}catch(e){}
_pageTouched=false;

parkQuickSet();





if(id==="files"){
if(document.getElementById("fmEdit"))_fmRoiTrang();
}
const fresh=el.cloneNode(false);el.parentNode.replaceChild(fresh,el);el=fresh;



el.removeAttribute("data-localdrop");


const cv=document.getElementById("cview");
if(cv)cv.classList.toggle("cview-hoi-thoai",id==="conversations"||id==="chatbots");

if(cv)cv.classList.toggle("cview-nv",id==="tasks"&&!isMember());

if(cv)cv.classList.toggle("cview-pl",id==="plugins");


if(cv)cv.classList.toggle("cview-tk",id==="account"||id==="webhooks");


if(cv)cv.classList.toggle("cview-brw",id==="browser");
_renderGen++;


const nhomCan=NHOM_TRANG[id];
if(nhomCan&&window.JavisNapCham){
const gen=_renderGen;


el.innerHTML=`<div class="pg-loading pg-page">${esc(window.t("common.loading"))}</div>`;
if(window.JavisNapCham.remember&&!isMember())window.JavisNapCham.remember(nhomCan);
await window.JavisNapCham.cho(nhomCan);
if(gen !==_renderGen)return;
el.innerHTML="";
if(id==="conversations"&&_tabHoiThoaiCho){
try{if(window.JavisConversations&&window.JavisConversations.chonTab)window.JavisConversations.chonTab(_tabHoiThoaiCho,true);}catch(e){}
}
_tabHoiThoaiCho="";
}
if(id===OWNER_ONLY_PAGE||!pageOpen(id))return renderOwnerOnly(el);
if(MEMBER_VIEWS[id]&&isMember())return window[MEMBER_VIEWS[id][2]]?.render(el);
if(id==="chat")return renderChat(el);
if(String(id).indexOf("ext:")===0)return renderPluginPage(el,id);
if(String(id).indexOf("lock:")===0)return renderLockPage(el,id);
if(id==="resources"){
if(!window.JavisResources){
el.innerHTML=placeholder(id,window.t("res.error"));
return;
}
_pageLeave=window.JavisResources.mount(el);
return;
}
if(id==="workspace")return renderWorkspace(el);
if(STUDIO_PAGES.includes(id))return renderStudioPage(el,id);

const CS=window.JavisConsoleSettings;
if(id==="settings"||id==="pet"||id==="logs"||id==="usage"){
if(!CS){el.innerHTML=placeholder(id,window.t("cs.mod_not_ready",{ten:"console-settings.js"}));return;}
if(id==="settings")return CS.renderSettingsPage(el);
if(id==="pet")return CS.renderPetPage(el);
if(id==="logs")return CS.renderLogs(el);
return CS.renderUsage(el);
}
if(id==="share"){
if(window.JavisSharePage)return window.JavisSharePage.render(el);
el.innerHTML=placeholder("share",window.t("cs.mod_not_ready",{ten:"share-page.js"}));
return;
}


if(id==="models"||id==="mcp"){
const P=id==="models"?window.JavisConsoleModels:window.JavisConsoleApps;
if(!P){el.innerHTML=placeholder(id,window.t("cs.mod_not_ready",{ten:id==="models"?"console-models.js":"console-apps.js"}));return;}
return id==="models"?P.renderModels(el):P.renderConnect(el);
}
if(id==="plugins")return renderPlugins(el);


if(id==="packs"){
if(window.JavisPacks)return window.JavisPacks.render(el);
el.innerHTML=placeholder("packs",window.t("cs.mod_not_ready",{ten:"packs.js"}));
return;
}
if(id==="channels")return renderChannels(el);
if(id==="account")return renderAccount(el);
if(id==="files")return renderFiles(el);
if(id==="coding")return renderCoding(el);
if(CODE_PAGES.includes(id))return renderCode(el,id);
if(id==="tasks"){

if(!window.JavisTasks){
el.innerHTML=placeholder("tasks",window.t("cs.mod_not_ready",{ten:"tasks.js"}));
return;
}
_pageLeave=()=>{try{window.JavisTasks.unmount();}catch(e){}};
return window.JavisTasks.mount(el);
}
if(id==="webhooks")return renderWebhooks(el);
if(id==="logins"){

if(window.JavisLoginVault)return window.JavisLoginVault.mount(el);
el.innerHTML=placeholder("logins",window.t("cs.mod_not_ready",{ten:"login-vault.js"}));
return;
}
if(id==="chatbots")return renderChatbots(el);
if(id==="teams"){



if(!window.JavisTeams){
el.innerHTML=placeholder("teams",window.t("cs.mod_not_ready",{ten:"teams.js"}));
return;
}
el.classList.add("cview-flush");
document.body.classList.add("on-teams");



_returnNoteEditor();
_pageLeave=()=>{
el.classList.remove("cview-flush");
document.body.classList.remove("on-teams");
_returnNoteEditor();
try{if(window.JavisTeams.leave)window.JavisTeams.leave();}catch(e){}
};
return window.JavisTeams.render(el);
}
if(id==="conversations")return renderConversations(el);
if(id==="browser"){


if(!window.JavisBrowser){
el.innerHTML=placeholder("browser",window.t("cs.mod_not_ready",{ten:"browser-panel.js"}));
return;
}
el.classList.add("cview-flush");
_pageLeave=()=>{
el.classList.remove("cview-flush");
try{window.JavisBrowser.leave();}catch(e){}
};
return window.JavisBrowser.render(el);
}
if(id==="learn")return renderLearn(el);
el.innerHTML=placeholder(id);
}



const LOAI_KHO={skills:"skill",plugins:"tool",mcp:"connector"};
const TEN_CUA_BAN={get skills(){return window.t("store.tab_skills");},
get plugins(){return window.t("store.tab_plugins");},
get mcp(){return window.t("store.tab_mcp");}};









function hangTabKho(id,cucBo){
const kind=LOAI_KHO[id];
if(!kind)return null;
const row=document.createElement("div");
row.className="cat-filter";
row.style.margin="0 0 14px";
const ds=(cucBo&&cucBo.length)?cucBo
:[{nhan:TEN_CUA_BAN[id]||window.t("store.tab_mine"),chon:true}];







row.innerHTML=ds.map((x,i)=>
`<button class="tab-kho${x.chon?" on":""}" data-tab-cb="${i}">${esc(x.nhan)}</button>`).join("")
+ `<button class="tab-kho" data-mo-kho="${kind}">${ic("package")} Javis Store</button>`;
row.querySelectorAll("[data-tab-cb]").forEach(b=> b.onclick=()=>{
const f=ds[Number(b.dataset.tabCb)];
if(f&&f.bam)f.bam();
});
const nut=row.querySelector("[data-mo-kho]");



nut.onclick=()=> _goiNhom("packs",()=>{
if(window.JavisPacks&&window.JavisPacks.moKho){
window.JavisPacks.moKho(kind,id,VIEW_META[id]?VIEW_META[id].label:id);
}else{const s=window.Alpine&&Alpine.store("nav");if(s&&s.go)s.go("packs");}
});
return row;
}


function renderStudioPage(el,id){
el.innerHTML=`<div class="stab-panel" id="panel-${id}"></div>`;
const tab=hangTabKho(id);
if(tab)el.insertBefore(tab,el.firstChild);
const fn=window.JavisStudio&&window.JavisStudio[id];
if(fn){try{fn();}catch(e){el.innerHTML=placeholder(id,window.t("cs.err_load")+ e.message);}}
else el.innerHTML=placeholder(id,window.t("cs.mod_not_ready",{ten:"studio.js"}));
}



const CODE_PAGES=["terminal"];









function renderCode(el,id){
const fn=window.JavisCode&&window.JavisCode.render;
if(!fn){el.innerHTML=placeholder(id,window.t("cs.mod_not_ready",{ten:"code-term.js"}));return;}
_pageLeave=()=>{
el.classList.remove("cview-flush");
try{window.JavisCode.roi();}catch(e){}
};
try{fn(el,id);}catch(e){el.innerHTML=placeholder(id,window.t("cs.err_load")+ e.message);}
}



function renderChatbots(el){
const fn=window.JavisChatbots&&window.JavisChatbots.render;
if(fn){try{fn(el);}catch(e){el.innerHTML=placeholder("chatbots",window.t("cs.err_load")+ e.message);}}
else el.innerHTML=placeholder("chatbots",window.t("cs.mod_not_ready",{ten:"chatbots.js"}));
}


function renderConversations(el){
const fn=window.JavisConversations&&window.JavisConversations.render;
if(fn){try{fn(el);}catch(e){el.innerHTML=placeholder("conversations",window.t("cs.err_load")+ e.message);}}
else el.innerHTML=placeholder("conversations",window.t("cs.mod_not_ready",{ten:"conversations.js"}));
}







function renderCoding(el){
if(!window.JavisCoding){el.innerHTML=placeholder("coding",window.t("cs.mod_not_ready",{ten:"coding.js"}));return;}
_injectChatCss();
if(_chatSlots.length)_returnChatNodes();
document.body.classList.add("on-chat");
window.JavisCoding.render(el,{borrow:_borrowChatNodes});


_pageLeave=()=>{
try{if(window.JavisCoding.roi)window.JavisCoding.roi();}catch(e){}
_returnChatNodes();
};
}


function renderWorkspace(el){
if(!window.JavisWorkspace){el.innerHTML=placeholder("workspace",window.t("cs.mod_not_ready",{ten:"workspace.js"}));return;}
_injectChatCss();
if(_chatSlots.length)_returnChatNodes();
document.body.classList.add("on-chat");
window.JavisWorkspace.render(el,{borrow:_borrowChatNodes});



_pageLeave=()=>{
try{if(window.JavisWorkspace.roi)window.JavisWorkspace.roi();}catch(e){}
_returnChatNodes();
};
}

function placeholder(id,note){
const m=VIEW_META[id]||{};
return `<div class="cview-placeholder">
      <div class="ph-ico">${ic(m.icon||"sparkles",{cls:"ic-xl"})}</div>
      <div><b>${esc(m.label||id)}</b> - ${window.t("cs.ph_dev")}</div>
      <div style="max-width:380px;font-size:14px;opacity:.7">${esc(note||window.t("cs.ph_note"))}</div>
    </div>`;
}



const fbrain=()=>(window.currentBrainPath?currentBrainPath():"brain");






function _dlGo(url){
const a=document.createElement("a");
a.href=url;a.rel="noopener";a.style.display="none";
document.body.appendChild(a);a.click();
setTimeout(()=> a.remove(),0);
}
const _dlFileUrl=(rel)=> `/files/raw?brain=${encodeURIComponent(fbrain())}&path=${encodeURIComponent(rel)}&dl=1`;
const _dlZipUrl=(rel)=> `/files/zip?brain=${encodeURIComponent(fbrain())}&path=${encodeURIComponent(rel)}`;
const _dlFile=(rel)=> _dlGo(_dlFileUrl(rel));


const _dlFolder=(rel,name)=> _goiNhom("folderdl",()=> window.JavisFolderDownload.start({url:_dlZipUrl(rel),name,go:_dlGo}));




function _humanSize(n){if(n < 1024)return n + " B";if(n < 1048576)return(n / 1024).toFixed(1)+ " KB";return(n / 1048576).toFixed(1)+ " MB";}
function _fileIcon(ext){
return ic(_fileIconName(ext));
}
function _fileIconName(ext){
if([".md",".txt"].includes(ext))return "file-text";
if([".png",".jpg",".jpeg",".gif",".webp",".svg",".bmp"].includes(ext))return "image";
if([".json",".yaml",".yml",".toml",".ini",".env"].includes(ext))return "settings";
if([".js",".ts",".py",".sh",".bat",".css",".html"].includes(ext))return "file-code";
if([".mp3",".wav",".ogg"].includes(ext))return "file-audio";
if(ext===".pdf")return "file-type";
return "file";
}
let _fmCss=false;
function _injectExtraCss(){
if(_fmCss)return;_fmCss=true;
const css=`
    .fm-uplabel{cursor:pointer}
    .fm-list{display:flex;flex-direction:column;border:1px solid var(--hairline);border-radius:10px;overflow:hidden}
    .fm-row{display:flex;align-items:center;gap:10px;padding:9px 12px;border-bottom:1px solid var(--surface-2);cursor:default}
    .fm-row:last-child{border-bottom:none} .fm-row:hover{background:rgba(120,180,255,.06)}
    .fm-ico{flex:none} .fm-name{flex:1;color:var(--text);font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .fm-row.is-dir .fm-ico,.fm-row.is-dir .fm-name{cursor:pointer}
    .fm-row.fm-target{box-shadow:inset 3px 0 0 var(--link-ink);background:rgba(120,180,255,.10);animation:fmFlash 1.7s ease}
    @keyframes fmFlash{0%,45%{background:rgba(120,180,255,.42)}100%{background:rgba(120,180,255,.10)}}
    .fm-size{color:var(--text3);font-size:13px;min-width:60px;text-align:right}
    /* Mở file trong trang Tệp tin: trình sửa DÍNH vào đúng khung của trang, không popup nữa.
       Cùng một node #noteEditor mà trang Trò chuyện vẫn mượn - một trình sửa, một trải nghiệm. */
    .fm-edit{display:none;position:relative;min-height:0}
    .fm-page.edit-on{display:flex;flex-direction:column;height:100%}
    .fm-page.edit-on>.fm-browse{display:none}
    .fm-page.edit-on>.fm-edit{display:flex;flex:1 1 auto}
    .fm-edit>.note-editor:not(.ne-full){position:static;inset:auto;z-index:auto;flex:1 1 auto;min-height:0;border:1px solid var(--hairline);border-radius:12px;overflow:hidden}
    .fm-miss{margin-bottom:12px;padding:11px 13px;border:1px solid rgba(224,160,74,.45);border-radius:10px;background:rgba(224,160,74,.08);color:var(--warn-ink);font-size:13px;line-height:1.55}
    .fm-miss b{color:var(--text)}
    .fm-miss-hits{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
    .fm-miss-hits button{background:var(--surface-2);border:1px solid var(--hairline);color:var(--text2);cursor:pointer;font-size:12.5px;padding:4px 9px;border-radius:6px}
    .fm-miss-hits button:hover{color:var(--text-hi);border-color:var(--link-ink)}
    .fm-fix{margin-bottom:12px;padding:12px 14px;border:1px solid rgba(224,160,74,.45);border-radius:10px;background:rgba(224,160,74,.08);color:var(--text2);font-size:13px;line-height:1.6}
    .fm-fix.xong{border-color:rgba(63,220,134,.45);background:rgba(63,220,134,.08)}
    .fm-fix b{color:var(--text)}
    .fm-fix code{background:var(--surface-2);border-radius:4px;padding:1px 5px;font-size:12px}
    .fm-fix-list{margin:9px 0 2px;max-height:190px;overflow:auto;border:1px solid var(--hairline);border-radius:8px}
    .fm-fix-row{display:flex;align-items:center;gap:8px;padding:5px 10px;border-bottom:1px solid var(--surface-2);font-size:12.5px;color:var(--text3)}
    .fm-fix-row:last-child{border-bottom:none}
    .fm-fix-row span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text2)}
    .fm-fix-row em{flex:none;font-style:normal;font-size:11.5px;opacity:.8}
    .fm-fix-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
    @media(max-width:700px){.fm-fix-row em{display:none}}
    .si-grid{display:flex;flex-direction:column;gap:14px;max-width:640px}
    .si-field label{display:block;font-size:14px;color:var(--text3);margin-bottom:5px}
    .si-field select,.si-field input,.si-field textarea{width:100%;padding:8px 10px;border-radius:8px;border:1px solid var(--hairline);background:var(--field-bg);color:var(--text);font-size:15px;outline:none}
    .si-field textarea{min-height:80px;resize:vertical;font-family:inherit}
    .si-row{display:flex;gap:10px;flex-wrap:wrap}
    .si-chip{padding:7px 14px;border-radius:20px;border:1px solid var(--hairline);background:var(--surface-2);color:var(--text);cursor:pointer;font-size:14px}
    .si-chip.sel{border-color:var(--accent);background:rgba(255,138,60,.15);color:var(--accent-ink)}
    .si-level-note{flex-basis:100%;margin-top:6px;font-size:14px;line-height:1.45;color:var(--text2)}
    .si-level-note.is-full{color:var(--warn-ink, var(--text))}
    @media (pointer:coarse){.si-level-note{font-size:16px}}
    .si-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:4px}
    .si-status{margin-top:16px;padding:12px 14px;border-radius:10px;background:var(--surface-1);border:1px solid rgba(255,255,255,.07);font-size:15px;color:var(--text)}
    .si-log{margin-top:16px} .si-log .le{padding:10px 12px;border-left:2px solid rgba(120,180,255,.4);background:rgba(255,255,255,.02);margin-bottom:8px;border-radius:0 8px 8px 0;font-size:14px;white-space:pre-wrap;color:var(--text2)}
    .kn-health{display:grid;grid-template-columns:repeat(4,minmax(130px,1fr));gap:10px;margin:16px 0}
    .kn-kpi{padding:13px 14px;border:1px solid var(--hairline);border-radius:11px;background:var(--surface-1)}
    .kn-kpi b{display:block;font-size:22px;color:var(--text);margin-top:4px}.kn-kpi span{font-size:12px;color:var(--text3)}
    /* MỘT cột. Trước đây là lưới 2 cột, và nó chống lại chính thứ nó bày ra: khu Cần bạn xử
       lý nằm cột phải bị bóp còn ~1/3 bề ngang, nên mỗi việc kẹt phải cuộn trong một ô hẹp để
       đọc hết lý do - trong khi hai khu bên trái thường trống trơn. Xếp dọc thì mọi khu đều
       được cả bề ngang, và thứ tự đọc đúng thứ tự cần làm. */
    .kn-layout{display:flex;flex-direction:column;gap:14px;align-items:stretch}
    .kn-panel{border:1px solid var(--hairline);border-radius:12px;background:rgba(255,255,255,.018);overflow:hidden}
    .kn-panel-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-bottom:1px solid rgba(255,255,255,.07)}
    .kn-panel-head b{font-size:14px;color:var(--text)}.kn-panel-head span{font-size:12px;color:var(--text3)}
    .kn-panel-head .kn-head-right{display:flex;align-items:center;gap:10px}
    .kn-wipe{background:none;border:none;padding:2px 4px;font:inherit;font-size:12px;color:var(--text3);
      cursor:pointer;border-radius:6px;text-decoration:underline;text-underline-offset:2px}
    .kn-wipe:hover{color:var(--red)}.kn-wipe[disabled]{opacity:.45;cursor:default;text-decoration:none}
    .kn-list{max-height:440px;overflow:auto}.kn-empty{padding:22px;text-align:center;color:var(--text3);font-size:13px}
    .kn-task{padding:12px 14px;border-bottom:1px solid rgba(255,255,255,.055);cursor:pointer;transition:.15s}
    .kn-task:last-child{border-bottom:none}.kn-task:hover{background:rgba(127,176,255,.055)}
    .kn-task-top{display:flex;gap:9px;align-items:flex-start}.kn-task-title{flex:1;color:var(--text);font-size:14px;font-weight:600;line-height:1.35}
    .kn-pill{flex:none;border-radius:99px;padding:2px 7px;font-size:10px;border:1px solid var(--hairline);color:var(--text3)}
    .kn-task-meta{display:flex;gap:7px;flex-wrap:wrap;margin-top:5px;color:var(--text3);font-size:11px}
    .kn-ask{margin-top:8px;padding:9px 10px;border:1px solid rgba(127,176,255,.35);border-radius:10px;background:rgba(127,176,255,.06);cursor:default}
    .kn-ask-q{color:var(--text);font-size:14px;line-height:1.45;white-space:pre-wrap}
    .kn-ask-row{display:flex;gap:6px;align-items:flex-end;margin-top:8px}
    .kn-ask-input{flex:1;min-width:0;resize:vertical;min-height:40px;padding:8px 10px;border-radius:8px;border:1px solid var(--hairline);background:var(--surface-1);color:var(--text);font:inherit;font-size:16px;line-height:1.4}
    .kn-ask-send{flex:none;padding:9px 12px;border-radius:8px;border:1px solid var(--link-ink);background:rgba(127,176,255,.14);color:var(--text-hi);font-size:14px;cursor:pointer}
    .kn-ask-send[disabled]{opacity:.5;cursor:default}
    .kn-qa{padding:8px 0;border-bottom:1px solid var(--surface-2)}.kn-qa b{color:var(--text)}
    .kn-badge{border-radius:99px;padding:1px 7px;border:1px solid var(--hairline);color:var(--text2)}
    .kn-badge.ok{border-color:rgba(63,220,134,.45);color:var(--green)}.kn-badge.warn{border-color:rgba(224,160,74,.5);color:var(--warn-ink)}
    .kn-hint{margin:0 0 12px;padding:11px 13px;border:1px solid rgba(127,176,255,.35);border-radius:10px;background:rgba(127,176,255,.06);color:var(--text);font-size:14px;line-height:1.5}
    .kn-more{display:block;margin:6px auto 10px;background:none;border:none;padding:4px 8px;font:inherit;font-size:13px;color:var(--link-ink);cursor:pointer;text-decoration:underline;text-underline-offset:2px}.kn-more[hidden]{display:none}
    .kn-follow-note{margin-top:6px;font-size:13px}
    .kn-task-calm{color:var(--text2);font-size:13px}.kn-tech{margin-top:8px;font-size:12px}.kn-tech summary{cursor:pointer;color:var(--text3)}
    .kn-task-result{margin-top:6px;color:var(--text3);font-size:12px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    .kn-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.kn-actions button{padding:3px 8px;border-radius:6px;border:1px solid var(--hairline);background:var(--surface-1);color:var(--text2);font-size:11px;cursor:pointer}.kn-actions button:hover{border-color:var(--link-ink);color:var(--text-hi)}.kn-actions button.danger{color:var(--red)}.kn-actions button.danger:hover{border-color:var(--red);color:var(--red)}
    .kn-dot{width:8px;height:8px;border-radius:50%;display:inline-block;margin-right:6px}.kn-dot.live{background:var(--green);box-shadow:0 0 0 4px rgba(63,220,134,.12)}.kn-dot.off{background:var(--text3)}
    .kn-drawer-backdrop{position:fixed;z-index:10000;inset:0;background:rgba(3,7,16,.58);backdrop-filter:blur(2px);opacity:0;pointer-events:none;transition:opacity .2s}.kn-drawer-backdrop.open{opacity:1;pointer-events:auto}
    .kn-drawer{position:fixed;z-index:10001;top:0;right:0;width:min(520px,94vw);height:100vh;height:100dvh;background:var(--bg2);border-left:1px solid rgba(127,176,255,.25);box-shadow:-20px 0 60px rgba(0,0,0,.45);transform:translateX(105%);transition:transform .2s;display:flex;flex-direction:column}
    .kn-drawer.open{transform:translateX(0)}.kn-drawer-head{position:sticky;top:0;z-index:2;padding:12px 12px 12px 17px;border-bottom:1px solid var(--hairline);background:var(--bg2);display:flex;align-items:center;gap:10px}.kn-drawer-head b{flex:1;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.kn-drawer-head button{width:36px;height:36px;display:grid;place-items:center;background:rgba(255,255,255,.035);border:1px solid var(--hairline);border-radius:8px;color:var(--text2);font-size:22px;line-height:1;cursor:pointer}.kn-drawer-head button:hover{border-color:var(--link-ink);color:var(--text-hi)}
    .kn-drawer-body{padding:16px 17px;overflow:auto;color:var(--text2);font-size:13px;line-height:1.5}.kn-detail-block{margin-top:16px}.kn-detail-block h4{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--text3);margin:0 0 7px}.kn-event{padding:8px 0;border-bottom:1px solid var(--surface-2)}
    @media(max-width:850px){.fm-search-tools{align-items:stretch}.fm-search{flex-basis:100%;max-width:none}.fm-search-meta{width:100%;min-width:0}.fm-search-kind{display:none}.kn-health{grid-template-columns:repeat(2,1fr)}.kn-list{max-height:none}}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
}



let disposeFileList=null;
function _fmRoiTrang(){
if(disposeFileList)disposeFileList();
disposeFileList=null;
_neHideLocationSide();
document.body.classList.remove("on-files");
_fmSauKhiDong=null;
_returnNoteEditor();
}



function folderWindow(view,list,items,build){
const top=document.createElement("div"),bottom=document.createElement("div");
const rows=new Map();
let frame=0,first=-1,last=-1,height=0,target=-1;
list.classList.add("fm-window");
list.replaceChildren(top,bottom);
function draw(at){
frame=0;
if(!list.isConnected||!view.clientHeight)return;
const size=parseFloat(getComputedStyle(list).getPropertyValue("--fm-slot"))||52;
const offset=view.getBoundingClientRect().top - list.getBoundingClientRect().top;
const start=Math.floor(offset / size);
const visible=Math.ceil(view.clientHeight / size)+ 1;
const anchor=at==null?start:at - Math.floor(visible / 2);
const lo=Math.max(0,Math.min(items.length - visible,anchor)- 8);
const hi=Math.min(items.length,Math.max(0,anchor)+ visible + 8);
if(lo===first&&hi===last&&height===size)return;
first=lo;last=hi;height=size;
top.style.height=lo*size + "px";
bottom.style.height=(items.length - hi)*size + "px";
rows.forEach((node,i)=>{
if(i < lo||i >=hi){node.remove();rows.delete(i);}
});
let next=bottom;
for(let i=hi - 1;i >=lo;i--){
if(!rows.has(i)){
const node=build(items[i]);
if(i===target)node.classList.add("fm-target");
list.insertBefore(node,next);
rows.set(i,node);
}
next=rows.get(i);
}
}
function schedule(){if(!frame)frame=requestAnimationFrame(()=> draw());}
view.addEventListener("scroll",schedule,{passive:true});
const resize=window.ResizeObserver&&new ResizeObserver(schedule);
if(resize)resize.observe(view);
draw();
return{
reveal(name){
target=items.findIndex(item=> item.name===name);
if(target >=0)draw(target);
},
stop(){
if(frame)cancelAnimationFrame(frame);
if(resize)resize.disconnect();
view.removeEventListener("scroll",schedule);
list.classList.remove("fm-window");
}
};
}

async function renderFiles(el){
_injectExtraCss();
let cur="";
document.body.classList.add("on-files");
let folder=null;
function stopFolder(){
if(folder)folder.stop();
folder=null;
}
let searchMode="name",searchTimer=null,searchSeq=0;
disposeFileList=()=>{stopFolder();clearTimeout(searchTimer);searchSeq++;};
_pageLeave=_fmRoiTrang;
const more=`<button class="s-btn-ghost fm-more" aria-label="${window.t("cs.vt_more")}">⋯</button>`;
el.innerHTML=`<div class="fm-page">
      <div class="cview-section fm-browse">
      <div class="fm-search-tools">
        <div class="vault-search fm-search">
          <span class="vs-ico">${ic("search")}</span>
          <input id="fmSearch" type="search" placeholder="${window.t("cs.fm_search_ph")}" spellcheck="false" autocomplete="off">
          <button class="vs-clear" id="fmSearchClear" title="${window.t("cs.fm_search_clear")}" hidden>${X_ICON}</button>
        </div>
        <div class="vault-modes fm-search-modes" aria-label="${window.t("cs.fm_search_scope")}">
          <button class="vs-chip active" id="fmSearchName" data-mode="name" title="${window.t("cs.fm_search_by_name")}">${window.t("vault.mode_name")}</button>
          <button class="vs-chip" id="fmSearchContent" data-mode="content" title="${window.t("cs.fm_search_in_content")}">${window.t("vault.mode_content")}</button>
        </div>
        <div class="fm-search-meta" id="fmSearchMeta">${window.t("cs.fm_meta_all")}</div>
      </div>
      <div class="fm-bar">
        <div class="fm-crumb" id="fmCrumb"></div>
        <div class="fm-actions">
          <button class="s-btn-ghost" id="fmUp">↑ ${window.t("cs.fm_up")}</button>
          <span class="fm-grp">
          <button class="s-btn-ghost" id="fmNewDir">+ ${window.t("cs.fm_new_dir")}</button>
          <button class="s-btn-ghost" id="fmNewFile">+ File</button>
          <label class="s-btn-ghost fm-uplabel">⤒ ${window.t("cs.fm_upload")}<input type="file" id="fmUpload" hidden multiple></label>
          </span><button class="s-btn-ghost fm-more" aria-label="${window.t("ws.new_item")}">+</button>
          <span class="fm-grp">
          <button class="s-btn-ghost" id="fmHome" title="${window.t("cs.fm_home_title")}">${ic("house")} Brain</button>
          <button class="s-btn-ghost" id="fmZipCur" title="${window.t("cs.fm_zip_title")}">⤓ ${window.t("cs.fm_zip_btn")}</button>
          <button class="s-btn-ghost" id="fmRefresh">↻<i> ${window.t("store.refresh")}</i></button>
          </span>${more}
        </div>
      </div>
      <div id="fmFix"></div>
      <div id="fmMiss"></div>
      <div id="fmList" class="fm-list"><div class="pg-loading">${esc(window.t("common.loading"))}</div></div>
      </div>
      <div class="fm-edit" id="fmEdit"></div>
    </div>`;
const listEl=el.querySelector("#fmList"),crumbEl=el.querySelector("#fmCrumb");


const FM_ICON={fmNewDir:"folder-plus",fmNewFile:"file-text",fmHome:"house",fmZipCur:"download",fmRefresh:"refresh-cw",
edit:"square-pen",view:"eye",open:"external-link",ren:"pencil",dl:"download",zip:"download",del:"trash-2",loc:"folder-open"};
el.firstChild.onclick=(e)=>{
const b=e.target.closest(".fm-more");
if(b)_vtMenu(b,[...b.previousElementSibling.querySelectorAll("button,label")].map(x=>({
icon:FM_ICON[x.id||x.dataset.act]||"file-up",label:x.textContent.replace(/^[^\p{L}]+/u,"").trim(),
danger:x.classList.contains("danger"),run:()=> x.click()})));
};
const searchInput=el.querySelector("#fmSearch"),searchClear=el.querySelector("#fmSearchClear");
const searchMeta=el.querySelector("#fmSearchMeta"),missEl=el.querySelector("#fmMiss");
const fixEl=el.querySelector("#fmFix");
const TEXT_EDIT_EXTS=VT_TEXT_EXTS;
const isViewable=(ext)=>[VT_IMG_EXTS,VT_FRAME_EXTS,VT_DOC_EXTS,VT_VIDEO_EXTS].some(l=> l.includes(ext));

const rawUrl=(rel,dl)=> `/files/raw?brain=${encodeURIComponent(fbrain())}&path=${encodeURIComponent(rel)}${dl?"&dl=1":""}`;
let homeRel="";

function resetSearchUi(){
if(searchTimer)clearTimeout(searchTimer);
searchTimer=null;searchSeq++;
searchInput.value="";
searchClear.hidden=true;
searchMeta.textContent=searchMode==="content"?window.t("cs.fm_meta_scan"):window.t("cs.fm_meta_all");
}


let upTarget=null;
async function load(path){

resetSearchUi();
const seq=searchSeq;
stopFolder();
missEl.innerHTML="";
listEl.innerHTML=`<div class="pg-loading">${esc(window.t("common.loading"))}</div>`;
const qp=(path===undefined||path===null)?"":`&path=${encodeURIComponent(path)}`;
let resp,d;
try{resp=await fetch(`/files/list?brain=${encodeURIComponent(fbrain())}${qp}`);d=await resp.json().catch(()=>({}));}
catch(e){
if(seq !==searchSeq||!el.isConnected)return null;
listEl.innerHTML=`<div class="empty" style="padding:20px;color:var(--red)">${window.t("cs.fm_conn_err")} ${esc(e.message)}</div>`;
return null;
}
if(seq !==searchSeq||!el.isConnected)return null;
if(!resp.ok||d.error){
const msg=d.error||(resp.status===404
?window.t("cs.fm_err_404")
:resp.status===401?window.t("cs.fm_err_401")
:window.t("cs.fm_err_server",{ma:resp.status}));
listEl.innerHTML=`<div class="empty" style="padding:20px;color:var(--red)">${WARN_ICON} ${esc(msg)}</div>`;


const lui=String(path||"");
if(resp.status===400&&lui.includes("/")){
const ten=lui.split("/").pop();
const d2=await load(lui.slice(0,lui.lastIndexOf("/")));
if(d2)revealFile(ten);
return d2;
}
return null;
}
cur=d.path||"";upTarget=d.parent;homeRel=d.home||homeRel;
const upBtn=el.querySelector("#fmUp");if(upBtn)upBtn.style.display=(upTarget===null||upTarget===undefined)?"none":"";
crumb(d.root);
const items=d.items||[];
if(!items.length)listEl.innerHTML=`<div class="empty" style="padding:20px;text-align:center;color:var(--text3)">${window.t("cs.fm_empty_dir")}</div>`;
else if(items.length > 120)folder=folderWindow(el,listEl,items,row);
else listEl.replaceChildren(...items.map(row));


if(d.missing)khongThayFile(d.missing,d.home);
return d;
}



const trongBrain=(p,home)=>{
const h=String(home||"").replace(/\/+$/,"");
const s=String(p||"");
return h&&s.indexOf(h + "/")===0?s.slice(h.length + 1):s;
};
async function khongThayFile(missing,home){
const ten=String(missing).split("/").pop()||missing;
missEl.innerHTML=`<div class="fm-miss">${WARN_ICON} ${window.t("cs.fm_miss_a")} <b>${esc(trongBrain(missing,home))}</b> ${window.t("cs.fm_miss_b")}
        <span id="fmMissWait">${window.t("cs.fm_miss_wait")}</span>
        <div class="fm-miss-hits" id="fmMissHits"></div></div>`;
let items=[];
try{
const r=await fetch(`/files/search?brain=${encodeURIComponent(fbrain())}&q=${encodeURIComponent(ten)}&mode=name&limit=8`);
items=((await r.json())||{}).items||[];
}catch(e){}
const wait=missEl.querySelector("#fmMissWait"),hits=missEl.querySelector("#fmMissHits");
if(!wait||!hits)return;
if(!items.length){wait.textContent=window.t("cs.fm_miss_none");return;}
wait.textContent=items.length===1?window.t("cs.fm_miss_one"):window.t("cs.fm_miss_many");
items.forEach(it=>{
const b=document.createElement("button");
b.innerHTML=`${_fileIcon(it.ext||"")} ${esc(trongBrain(it.path,home)||it.name)}`;
b.onclick=()=> moTrongTrang(it.path,{name:it.name,ext:it.ext||"",type:"file"});
hits.appendChild(b);
});
}





async function soiMdHong(){
let items=[];
try{
const r=await fetch(`/files/md-hong?brain=${encodeURIComponent(fbrain())}`);
if(!r.ok)return;
items=((await r.json())||{}).items||[];
}catch(e){return;}
if(!items.length||!fixEl.isConnected)return;
veBangSua(items);
}
function veBangSua(items){
const n=items.length;
fixEl.innerHTML=`<div class="fm-fix">${WARN_ICON}
        <b>${window.t("cs.fm_fix_head",{so:n})}</b>${infoBtn()}
        ${infoBody(`${window.t("cs.fm_fix_why_a")} <code>---</code> ${window.t("cs.fm_fix_why_b")}
        <code>* * *</code> ${window.t("cs.fm_fix_why_c")}`)}
        <div class="fm-fix-list" id="fmFixList"></div>
        <div class="fm-fix-act">
          <button class="s-btn" id="fmFixGo">${window.t("cs.fm_fix_go",{so:n})}</button>
          <button class="s-btn-ghost" id="fmFixNo">${window.t("cs.fm_fix_later")}</button>
        </div></div>`;
const ds=fixEl.querySelector("#fmFixList");
items.slice(0,12).forEach(it=>{
const d=document.createElement("div");
d.className="fm-fix-row";
d.innerHTML=`${_fileIcon(".md")} <span>${esc(trongBrain(it.path,homeRel))}</span><em>${esc(it.mo_ta||"")}</em>`;
ds.appendChild(d);
});
if(n > 12){
const d=document.createElement("div");
d.className="fm-fix-row";d.textContent=window.t("cs.fm_fix_more",{so:n - 12});
ds.appendChild(d);
}
fixEl.querySelector("#fmFixNo").onclick=()=>{fixEl.innerHTML="";};
fixEl.querySelector("#fmFixGo").onclick=async(ev)=>{
const b=ev.currentTarget;b.disabled=true;b.textContent=window.t("cs.fm_fixing");
let d={};
try{
const fd=new FormData();
fd.append("brain",fbrain());
fd.append("paths",JSON.stringify(items.map(x=> x.path)));
d=await(await fetch("/files/md-hong/sua",{method:"POST",body:fd})).json();
}catch(e){d={error:e.message};}
const xong=(d.da_sua||[]).length,hong=(d.loi||[]).length;


fixEl.innerHTML=`<div class="fm-fix${hong||d.error?"":" xong"}">${hong||d.error?WARN_ICON:CHECK_ICON}
          ${d.error?`${window.t("cs.fm_fix_err")} ${esc(d.error)}`
:`${window.t("cs.fm_fix_done_a")} <b>${xong} file</b>.${hong?` ${window.t("cs.fm_fix_done_b")} <b>${hong} file</b> ${window.t("cs.fm_fix_done_c")}`:" " + window.t("cs.fm_fix_done_d")}`}
        </div>`;
if(xong)load(cur);
};
}
function crumb(rootName){
const parts=cur?cur.split("/"):[];let acc="";
let html=`<a data-p="">${ic("house")} ${esc(rootName||"brain")}</a>`;
parts.forEach(p=>{acc=acc?acc + "/" + p:p;html +=` / <a data-p="${esc(acc)}">${esc(p)}</a>`;});
crumbEl.innerHTML=html;
crumbEl.querySelectorAll("a").forEach(a=> a.onclick=()=> load(a.dataset.p));
crumbEl.scrollLeft=9e9;
crumbEl.classList.toggle("cut",crumbEl.scrollLeft > 0);
}
function setSearchMode(mode){
if(searchTimer)clearTimeout(searchTimer);
searchTimer=null;
searchMode=mode==="content"?"content":"name";
el.querySelector("#fmSearchName").classList.toggle("active",searchMode==="name");
el.querySelector("#fmSearchContent").classList.toggle("active",searchMode==="content");
searchInput.placeholder=searchMode==="content"
?window.t("cs.fm_ph_content")
:window.t("cs.fm_ph_name");
if(searchInput.value.trim())runSearch();
else searchMeta.textContent=searchMode==="content"?window.t("cs.fm_meta_scan"):window.t("cs.fm_meta_all");
searchInput.focus();
}
async function runSearch(){
stopFolder();
searchTimer=null;
const q=searchInput.value.trim();
searchClear.hidden=!q;
if(!q){await load(cur);return;}
if(searchMode==="content"&&q.length < 2){
searchSeq++;
listEl.innerHTML=`<div class="empty" style="padding:20px;text-align:center;color:var(--text3)">${window.t("cs.fm_min2")}</div>`;
searchMeta.textContent=window.t("cs.fm_min2_meta");
return;
}
const seq=++searchSeq;
listEl.innerHTML=`<div class="empty" style="padding:20px;text-align:center;color:var(--text3)">${window.t("cs.fm_searching")}</div>`;
searchMeta.textContent=searchMode==="content"?window.t("cs.fm_scanning"):window.t("cs.fm_by_name");
let resp,d;
try{
resp=await fetch(`/files/search?brain=${encodeURIComponent(fbrain())}&q=${encodeURIComponent(q)}&mode=${searchMode}&limit=100`);
d=await resp.json().catch(()=>({}));
}catch(e){
if(seq !==searchSeq)return;
listEl.innerHTML=`<div class="empty" style="padding:20px;color:var(--red)">${window.t("cs.fm_search_err")} ${esc(e.message)}</div>`;
searchMeta.textContent=window.t("cs.fm_search_failed");
return;
}
if(seq !==searchSeq)return;
if(!resp.ok||d.error){
listEl.innerHTML=`<div class="empty" style="padding:20px;color:var(--red)">${WARN_ICON} ${esc(d.error||window.t("cs.fm_search_cant"))}</div>`;
searchMeta.textContent=window.t("cs.fm_search_failed");
return;
}
const items=d.items||[];
searchMeta.textContent=window.t("cs.fm_results",{so:items.length,kieu:searchMode==="content"?window.t("cs.fm_kind_content"):window.t("cs.fm_kind_name")});
if(!items.length){
listEl.innerHTML=`<div class="empty" style="padding:24px;text-align:center;color:var(--text3)">${window.t("cs.fm_no_match",{q:esc(q)})}</div>`;
return;
}
listEl.innerHTML="";
items.forEach(it=> listEl.appendChild(searchRow(it)));
}
function searchRow(it){
const div=document.createElement("div");div.className="fm-row fm-search-row";
const target={name:it.name,ext:it.ext||"",type:"file",size:0};
const editable=TEXT_EDIT_EXTS.includes(target.ext);
const viewable=isViewable(target.ext);
const match=it.match==="content"
?`${window.t("cs.fm_in_content")}${it.line?" · " + window.t("cs.fm_line",{so:it.line}):""}`
:window.t("cs.fm_match_name");
div.innerHTML=`<span class="fm-ico">${_fileIcon(target.ext)}</span>
        <span class="fm-search-main">
          <span class="fm-search-name">${esc(it.name)}</span>
          <span class="fm-search-path">${esc(it.path||"")}</span>
          ${it.snippet?`<span class="fm-search-snip">${esc(it.snippet)}</span>`:""}
        </span>
        <span class="fm-search-kind">${esc(match)}</span>
        <span class="fm-row-act"><button data-act="open">${window.t("cs.fm_open")}</button><button data-act="dl" title="${window.t("cs.fm_dl_title")}">⤓ ${window.t("cs.fm_dl")}</button><button data-act="loc">${window.t("cs.fm_loc")}</button></span>${more}`;
const openHit=()=>{
if(editable||viewable)moTrongTrang(it.path,target);
else window.open(rawUrl(it.path),"_blank");
};
div.querySelector(".fm-search-main").onclick=openHit;
div.querySelector(".fm-ico").onclick=openHit;
div.querySelector('[data-act="open"]').onclick=(e)=>{e.stopPropagation();openHit();};
div.querySelector('[data-act="dl"]').onclick=(e)=>{e.stopPropagation();_dlFile(it.path);};
div.querySelector('[data-act="loc"]').onclick=async(e)=>{
e.stopPropagation();
const parts=String(it.path||"").split("/");
const name=parts.pop()||it.name;
await load(parts.join("/"));
revealFile(name);
};
return div;
}
function row(it){
const div=document.createElement("div");div.className="fm-row" +(it.type==="dir"?" is-dir":"");
const rel=cur?cur + "/" + it.name:it.name;
const editable=it.type==="file"&&TEXT_EDIT_EXTS.includes(it.ext);
const viewable=it.type==="file"&&isViewable(it.ext);
let acts="";
if(editable)acts +=`<button data-act="edit" title="${window.t("cs.fm_edit_title")}">${window.t("common.edit")}</button>`;
else if(viewable)acts +=`<button data-act="view" title="${window.t("cs.fm_view_title")}">${window.t("cs.fm_view")}</button>`;
else if(it.type==="file")acts +=`<button data-act="open" title="${window.t("cs.fm_open_tab_title")}">${window.t("cs.fm_open")}</button>`;
acts +=`<button data-act="ren" title="${window.t("cs.fm_rename_title")}">${window.t("cs.fm_rename")}</button>`;

acts +=it.type==="dir"
?`<button data-act="zip" title="${window.t("cs.fm_zipfolder_title")}">⤓ Zip</button>`
:`<button data-act="dl" title="${window.t("cs.fm_dl_title")}">⤓ ${window.t("cs.fm_dl")}</button>`;
acts +=`<button data-act="del" class="danger" title="${window.t("common.delete")}">${window.t("common.delete")}</button>`;
div.innerHTML=`<span class="fm-ico">${it.type==="dir"?ic("folder"):_fileIcon(it.ext)}</span>
        <span class="fm-name">${esc(it.name)}</span>
        <span class="fm-size">${it.type==="dir"?"":_humanSize(it.size)}</span>
        <span class="fm-row-act">${acts}</span>${more}`;

const nameGo=it.type==="dir"?()=> load(rel)
:(editable||viewable)?()=> moTrongTrang(rel,it)
:()=> window.open(rawUrl(rel),"_blank");
div.querySelector(".fm-name").onclick=nameGo;div.querySelector(".fm-ico").onclick=nameGo;
div.querySelectorAll("[data-act]").forEach(b=> b.onclick=(e)=>{
e.stopPropagation();const a=b.dataset.act;
if(a==="edit"||a==="view")moTrongTrang(rel,it);
else if(a==="open")window.open(rawUrl(rel),"_blank");
else if(a==="dl")_dlFile(rel);
else if(a==="zip")_dlFolder(rel,it.name);
else if(a==="ren")doRename(rel,it.name);
else if(a==="del")doDelete(rel,it.name);
});
return div;
}






function moTrongTrang(rel,it){
const slot=el.querySelector("#fmEdit");
if(!slot){window.open(rawUrl(rel),"_blank");return;}
const ten=(it&&it.name)||String(rel).split("/").pop();


const duoi=(it&&it.ext)||(ten.includes(".")?"." + ten.split(".").pop().toLowerCase():"");
_fmSauKhiDong=()=>{load(cur);};
_borrowNoteEditor(slot);
openNote(rel,{name:ten,ext:duoi,type:"file"});
}
async function doRename(rel,oldname){
const done=await _askFileName({title:window.t("cs.fm_rename_title"),value:oldname,saveLabel:window.t("cs.fm_rename_do")},(nn)=>{
const fd=new FormData();fd.append("brain",fbrain());fd.append("path",rel);fd.append("newname",nn);
return _fileOpError("/files/rename",fd);
});
if(done)load(cur);
}
async function doDelete(rel,name){
if(!confirm(window.t("cs.fm_del_confirm",{ten:name})))return;
const fd=new FormData();fd.append("brain",fbrain());fd.append("path",rel);
await fetch("/files/delete",{method:"POST",body:fd});load(cur);
}
searchInput.oninput=()=>{
searchClear.hidden=!searchInput.value;
if(searchTimer)clearTimeout(searchTimer);
searchTimer=setTimeout(runSearch,260);
};
searchInput.onkeydown=(e)=>{
if(e.key==="Enter"){e.preventDefault();if(searchTimer)clearTimeout(searchTimer);runSearch();}
else if(e.key==="Escape"&&searchInput.value){e.stopPropagation();load(cur);}
};
searchClear.onclick=()=> load(cur);
el.querySelector("#fmSearchName").onclick=()=> setSearchMode("name");
el.querySelector("#fmSearchContent").onclick=()=> setSearchMode("content");
el.querySelector("#fmUp").onclick=()=>{if(upTarget !==null&&upTarget !==undefined)load(upTarget);};
el.querySelector("#fmHome").onclick=()=> load(undefined);
el.querySelector("#fmRefresh").onclick=()=> load(cur);
el.querySelector("#fmZipCur").onclick=()=> _dlFolder(cur,cur.split("/").pop()||"brain");
el.querySelector("#fmNewDir").onclick=async()=>{
const done=await _askFileName({title:window.t("cs.fm_new_dir_title"),saveLabel:window.t("cs.fm_create_do")},(n)=>{
const fd=new FormData();fd.append("brain",fbrain());fd.append("path",cur);fd.append("name",n);
return _fileOpError("/files/mkdir",fd);
});
if(done)load(cur);
};
el.querySelector("#fmNewFile").onclick=async()=>{
const done=await _askFileName(
{title:window.t("cs.fm_new_file_title"),placeholder:window.t("cs.fm_new_file_ph"),saveLabel:window.t("cs.fm_create_do")},
(n)=> _fileOpError("/files/write",_newFileForm((cur?cur + "/":"")+ n)));
if(done)load(cur);
};
el.querySelector("#fmUpload").onchange=async(e)=>{
for(const f of e.target.files){
const fd=new FormData();fd.append("file",f);fd.append("brain",fbrain());fd.append("path",cur);
await fetch("/files/upload",{method:"POST",body:fd});
}
load(cur);
};

function revealFile(name){
if(folder)folder.reveal(name);
let hit=null;
listEl.querySelectorAll(".fm-row").forEach(r=>{
r.classList.remove("fm-target");
const nm=r.querySelector(".fm-name");
if(nm&&nm.textContent===name)hit=r;
});
if(!hit)return;
hit.classList.add("fm-target");
try{hit.scrollIntoView({block:"center",behavior:folder?"instant":"smooth"});}catch(e){}
}


async function openVaultTarget(brainRelDir,fileName){
let home="";
try{const d=await(await fetch(`/files/list?brain=${encodeURIComponent(fbrain())}`)).json();home=d.home||"";}
catch(e){}
const full=brainRelDir?(home?home + "/" + brainRelDir:brainRelDir):(home||undefined);
const d=await load(full);



if(d&&d.focus){revealFile(d.focus);moTrongTrang(cur?cur + "/" + d.focus:d.focus,{name:d.focus});return;}
if(!fileName)return;
revealFile(fileName);

if(!listEl.querySelector(".fm-row.fm-target"))khongThayFile(brainRelDir?brainRelDir + "/" + fileName:fileName);
}
const pend=_fmPending;_fmPending=null;
if(pend)openVaultTarget(pend.dir,pend.file);
else load();
soiMdHong();
}











let _plView="all";

let _ctTimer=null;
function _injectPluginCss(){
if(document.getElementById("pl-css"))return;
const css=`
    .pl-root{position:relative;font-size:16px}
    .pl-root .ic{width:18px;height:18px;flex:none}
    .pl-desk{display:grid;grid-template-columns:240px minmax(0,1fr);gap:24px;align-items:start}
    .pl-side{position:sticky;top:0;display:flex;flex-direction:column;gap:2px;padding-bottom:12px}
    .pl-title{font-size:22px;font-weight:700;margin:4px 10px 10px}
    .pl-li{display:flex;align-items:center;gap:10px;width:100%;min-height:40px;padding:0 10px;border:0;border-radius:10px;background:none;color:var(--text);font:inherit;font-size:16px;text-align:left;cursor:pointer}
    .pl-li:hover{background:var(--surface-2)}
    .pl-li[aria-current="true"]{background:var(--surface-3);font-weight:600}
    .pl-li .ic{color:var(--text3)}
    .pl-li[aria-current="true"] .ic{color:var(--accent)}
    .pl-li.err,.pl-li.err .ic{color:var(--red)}
    .pl-lbl{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .pl-n{color:var(--text3);font-size:14px;font-variant-numeric:tabular-nums}
    .pl-sec{margin:16px 10px 6px;font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--text3)}
    .pl-sfoot{margin-top:14px;padding-top:12px;border-top:1px solid var(--hairline)}
    .pl-main{min-width:0;padding-bottom:calc(96px + env(safe-area-inset-bottom,0px))}
    .pl-top{position:sticky;top:-24px;z-index:3;margin-top:-24px;padding:24px 0 12px;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
    .pl-head{display:flex;align-items:center;gap:10px;margin-bottom:12px}
    .pl-head h2{flex:1;min-width:0;margin:0;font-size:21px}
    .pl-head h2 small{margin-left:8px;color:var(--text3);font-weight:500;font-size:16px;font-variant-numeric:tabular-nums}
    .pl-search{display:flex;align-items:center;gap:10px;padding:0 8px 0 14px;border:1px solid var(--hairline);border-radius:12px;background:var(--surface-1);color:var(--text3)}
    .pl-search:focus-within{border-color:var(--accent-line)}
    .pl-search input{flex:1;min-width:0;min-height:44px;border:0;outline:0;background:none;color:var(--text);font:inherit;font-size:16px}
    .pl-search input::-webkit-search-cancel-button{display:none}
    .pl-clear{flex:none;width:32px;height:32px;border:0;border-radius:8px;background:none;color:var(--text3);cursor:pointer;display:grid;place-items:center}
    .pl-clear:hover{background:var(--surface-2)}
    .pl-clear[hidden],.pl-search[hidden]{display:none}
    .pl-chips{display:none}
    .pl-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:40px;padding:0 14px;border-radius:10px;border:1px solid var(--hairline);background:var(--surface-2);color:var(--text);font:inherit;font-weight:600;cursor:pointer;white-space:nowrap;text-decoration:none}
    .pl-btn:hover{background:var(--surface-3)}
    .pl-btn.sm{min-height:34px;padding:0 12px;font-size:14.5px}
    .pl-btn.pri{background:var(--accent-solid);border-color:var(--accent-solid);color:var(--on-accent)}
    .pl-btn.ghost{background:none}
    .pl-btn.danger{color:var(--red)}
    .pl-btn:disabled{opacity:.5;cursor:default}
    .pl-btn .ic{width:17px;height:17px}
    .pl-gate{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 12px;padding:10px 12px;border:1px solid var(--warn-line);border-radius:12px;background:var(--warn-wash);color:var(--warn-ink);font-size:15px}
    .pl-list{background:var(--surface-1);border:1px solid var(--hairline);border-radius:16px;overflow:hidden}
    .pl-row{display:flex;align-items:center;gap:6px;padding-right:6px;border-bottom:1px solid var(--hairline)}
    .pl-row:last-child{border-bottom:0}
    .pl-row:hover{background:var(--surface-1)}
    .pl-rmain{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;padding:13px 6px 13px 16px;border:0;background:none;color:var(--text);font:inherit;text-align:left;cursor:pointer}
    .pl-nm{font-weight:600;font-size:16.5px;overflow-wrap:anywhere}
    .pl-row.off .pl-nm{color:var(--text3)}
    .pl-ds{color:var(--text2);font-size:14.5px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
    .pl-ds.two{-webkit-line-clamp:2}
    .pl-meta{display:flex;flex-wrap:wrap;align-items:center;gap:2px 12px;margin-top:1px;color:var(--text3);font-size:13.5px}
    .pl-meta > span{display:inline-flex;align-items:center;gap:6px}
    .pl-dot{width:8px;height:8px;border-radius:50%;display:inline-block;flex:none;background:currentColor}
    .p-readonly{color:var(--green)} .p-safe{color:var(--link-ink)} .p-full{color:var(--accent-ink)}
    .pl-tag{padding:1px 8px;border-radius:999px;font-weight:600;font-size:12.5px;background:var(--surface-2);color:var(--text2)}
    .pl-tag.mine{background:var(--accent-wash-2);color:var(--accent-ink)}
    .pl-tag.pack{background:var(--info-wash);color:var(--link-ink)}
    .pl-st{padding:1px 8px;border-radius:999px;font-weight:600;font-size:12.5px}
    .pl-st.warn{background:var(--warn-wash);color:var(--warn-ink)}
    .pl-st.bad{background:var(--danger-wash);color:var(--red)}
    .pl-sw{flex:none;display:flex;align-items:center;justify-content:center;width:56px;height:44px;padding:0;border:0;background:transparent;cursor:pointer}
    .pl-sw:focus-visible{outline:2px solid var(--accent-solid);outline-offset:2px;border-radius:8px}
    .pl-tr{position:relative;display:block;width:44px;height:26px;border-radius:999px;background:var(--surface-3);transition:background .15s}
    .pl-kn{position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(28,26,36,.3);transition:left .15s}
    .pl-sw[aria-checked="true"] .pl-tr{background:var(--accent-solid)}
    .pl-sw[aria-checked="true"] .pl-kn{left:21px}
    .pl-sw:disabled{opacity:.5;cursor:wait}
    .pl-bypack{flex:none;display:inline-flex;align-items:center;gap:2px;min-height:44px;padding:0 6px 0 10px;border:0;border-radius:10px;background:none;color:var(--text3);font:inherit;font-size:14px;cursor:pointer;white-space:nowrap}
    .pl-bypack:hover{background:var(--surface-2);color:var(--text)}
    .pl-bypack .ic{width:15px;height:15px}
    .pl-empty{padding:28px 16px;text-align:center;color:var(--text3)}
    .pl-empty .pl-btn{margin-top:10px}
    .pl-fold{display:flex;align-items:center;gap:8px;min-height:44px;margin:16px 4px 4px;border:0;background:none;color:var(--text3);font:inherit;font-size:15px;cursor:pointer}
    .pl-fold .ic{transition:transform .15s}
    .pl-fold[aria-expanded="true"] .ic{transform:rotate(90deg)}
    .pl-intro{margin:2px 4px 14px;max-width:640px;color:var(--text2);font-size:15px}
    .pl-mrow{display:flex;align-items:center;gap:14px;padding:14px 14px 14px 16px;border-bottom:1px solid var(--hairline)}
    .pl-mrow:last-child{border-bottom:0}
    .pl-mic{width:40px;height:40px;flex:none;border-radius:12px;background:var(--surface-2);color:var(--text2);display:grid;place-items:center}
    .pl-mic .ic{width:20px;height:20px}
    .pl-mbody{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
    .pl-mbody .pl-nm{display:flex;align-items:center;gap:6px}
    .pl-mst{display:inline-flex;align-items:center;gap:6px;font-size:13.5px}
    .pl-mst.ok{color:var(--green)} .pl-mst.busy{color:var(--info-ink)} .pl-mst.none{color:var(--text3)}
    .pl-why{color:var(--text3);font-size:13.5px;overflow-wrap:anywhere}
    .pl-why.busy{color:var(--info-ink)} .pl-why.bad{color:var(--red)}
    .pl-fab{display:none}
    .pl-scrim{position:fixed;inset:0;z-index:60;background:var(--scrim)}
    .pl-drawer{position:fixed;top:0;right:0;bottom:0;z-index:61;width:min(440px,100vw);overflow-y:auto;background:var(--panel-solid);border-left:1px solid var(--hairline);box-shadow:var(--shadow-3);padding:16px 22px calc(28px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:16px;font-size:16px;color:var(--text)}
    .pl-dh{display:flex;align-items:center;justify-content:space-between;gap:10px;color:var(--text3);font-size:14px}
    .pl-dh > span{display:inline-flex;align-items:center;gap:8px}
    .pl-x{width:40px;height:40px;flex:none;border:0;border-radius:10px;background:none;color:var(--text2);cursor:pointer;display:grid;place-items:center}
    .pl-x:hover{background:var(--surface-2)}
    .pl-dtitle{display:flex;align-items:flex-start;gap:12px}
    .pl-dtitle h3{flex:1;min-width:0;margin:6px 0 0;font-size:21px;line-height:1.3;overflow-wrap:anywhere}
    .pl-ddesc{margin:0;color:var(--text2);line-height:1.55;overflow-wrap:anywhere}
    .pl-note{padding:10px 12px;border-radius:12px;background:var(--surface-2);color:var(--text2);font-size:15px}
    .pl-note.bad{background:var(--danger-wash);color:var(--red);overflow-wrap:anywhere}
    .pl-blk{display:flex;flex-direction:column;gap:8px;padding-top:14px;border-top:1px solid var(--hairline)}
    .pl-cap{font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--text3)}
    .pl-permbox{display:flex;align-items:flex-start;gap:10px}
    .pl-permbox .ic{margin-top:3px}
    .pl-permbox b{display:block}
    .pl-permbox p{margin:2px 0 0;color:var(--text2);font-size:15px}
    .pl-cmds{display:flex;flex-wrap:wrap;gap:6px}
    .pl-cmd{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:8px;background:var(--surface-2);color:var(--text2);font-family:var(--mono);font-size:13px;overflow-wrap:anywhere}
    .pl-cmd .ic{width:13px;height:13px}
    .pl-kv{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:32px;font-size:15px}
    .pl-kv > span:first-child{flex:none;color:var(--text3)}
    .pl-kv > span:last-child{min-width:0;text-align:right;overflow-wrap:anywhere}
    .pl-kv code{font-family:var(--mono);font-size:13px}
    .pl-acts{display:flex;flex-wrap:wrap;gap:8px}
    .pl-sheet{position:fixed;z-index:61;left:50%;top:50%;transform:translate(-50%,-50%);width:min(420px,calc(100vw - 32px));max-height:86vh;overflow-y:auto;background:var(--panel-solid);border:1px solid var(--hairline);border-radius:18px;box-shadow:var(--shadow-3);padding:14px;font-size:16px;color:var(--text)}
    .pl-sheet-h{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 2px 0 6px}
    .pl-sheet-h b{font-size:18px;overflow-wrap:anywhere}
    .pl-opt{display:flex;align-items:flex-start;gap:14px;width:100%;padding:12px;border:0;border-radius:12px;background:none;color:var(--text);font:inherit;text-align:left;cursor:pointer}
    .pl-opt:hover{background:var(--surface-2)}
    .pl-opt .pl-mic{width:42px;height:42px}
    .pl-opt.first .pl-mic{background:var(--accent-wash-2);color:var(--accent)}
    .pl-opt b{display:block;font-size:16px}
    .pl-opt span span{color:var(--text3);font-size:14.5px}
    .pl-sheet-foot{display:flex;padding:8px 12px 2px;color:var(--text3);font-size:14px}
    .pl-confirm p{margin:6px 6px 14px;color:var(--text2)}
    .pl-confirm .pl-acts{justify-content:flex-end}
    .pl-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:80;max-width:calc(100vw - 32px);padding:12px 16px;border-radius:12px;background:var(--text);color:var(--bg);font-size:15px;box-shadow:var(--shadow-2);display:flex;align-items:center;gap:14px}
    .pl-toast[hidden]{display:none}
    .pl-toast button{border:0;background:none;color:var(--accent);font:inherit;font-weight:700;cursor:pointer;padding:4px}
    @media (max-width: 860px){
      .pl-desk{display:block}
      .pl-side{display:none}
      .pl-top{top:-16px;margin-top:-16px;padding-top:12px}
      .pl-head h2{font-size:22px}
      .pl-head .pl-addbtn{display:none}
      .pl-head .pl-btn{min-height:40px;padding:0 12px;font-size:15px}
      .pl-chips{display:flex;gap:8px;overflow-x:auto;margin:12px -14px 0;padding:0 14px 2px;scrollbar-width:none}
      .pl-chips::-webkit-scrollbar{display:none}
      .pl-chipf{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border:1px solid var(--hairline);border-radius:999px;background:var(--surface-1);color:var(--text2);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
      .pl-chipf[aria-pressed="true"]{background:var(--text);border-color:var(--text);color:var(--bg)}
      .pl-chipf[aria-pressed="true"] .pl-n{color:inherit;opacity:.7}
      .pl-nm{font-size:17px}
      .pl-ds{font-size:15px;-webkit-line-clamp:2}
      .pl-rmain{padding:14px 4px 14px 14px}
      .pl-mrow{flex-wrap:wrap}
      .pl-mrow > .pl-btn{margin-left:54px}
      .pl-fab{display:grid;place-items:center;position:fixed;right:max(18px,env(safe-area-inset-right,0px));bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:20;width:56px;height:56px;border-radius:50%;border:0;background:var(--accent-solid);color:var(--on-accent);cursor:pointer;box-shadow:var(--shadow-2)}
      .pl-fab .ic{width:26px;height:26px}
      .pl-drawer{top:auto;left:0;width:100vw;max-height:88vh;border-left:0;border-top:1px solid var(--hairline);border-radius:20px 20px 0 0;padding-top:10px}
      .pl-toast{bottom:calc(90px + env(safe-area-inset-bottom,0px))}
    }
    @media (prefers-reduced-motion: reduce){.pl-tr,.pl-kn,.pl-fold .ic{transition:none}}`;
const st=document.createElement("style");st.id="pl-css";st.textContent=css;document.head.appendChild(st);
}

async function renderPlugins(el){
_injectExtraCss();
_injectPluginCss();
const myGen=_renderGen;
el.innerHTML=`<div class="empty pg-loading">${esc(t("common.loading"))}</div>`;
const tt=(k,o)=> window.t(k,o);

const PERM={
readonly:{label:"cs.pl_perm_readonly",long:"cs.pl_perm_readonly_long",icon:"eye"},
safe:{label:"cs.pl_perm_safe",long:"cs.pl_perm_safe_long",icon:"pencil"},
full:{label:"cs.pl_perm_full",long:"cs.pl_perm_full_long",icon:"send"},
};
const permOf=(p)=>(PERM[p.min_mode]?p.min_mode:"readonly");

const srcOf=(p)=> p.source==="bundled"?"bundled":p.source==="pack"?"pack":"mine";
const stateOf=(p)=> p.error?"err":p.enabled?"on":"off";
const VIEWS=[
{k:"all",label:"cs.pl_f_all",icon:"layers"},
{k:"on",label:"cs.pl_f_on",icon:"circle-check"},
{k:"off",label:"cs.pl_f_off",icon:"circle"},
{k:"err",label:"cs.pl_f_err",icon:"triangle-alert"},
{k:"mine",label:"cs.pl_grp_mine",icon:"user",sec:"cs.pl_sec_source"},
{k:"pack",label:"cs.pl_grp_pack",icon:"package"},
{k:"bundled",label:"cs.pl_v_bundled",title:"cs.pl_grp_bundled",icon:"sparkle"},
{k:"machine",label:"cs.pl_v_machine",chip:"cs.pl_v_machine_short",icon:"cpu",sec:"cs.pl_sec_machine"},
];
const SRC_ICON={mine:"user",pack:"package",bundled:"sparkle"};

const MIXED=new Set(["all","on","off","err"]);
const ui={q:"",data:null,tools:[],refocus:"",rmOpen:false,openSlug:""};


const haystack=(p)=> _vtNoAccent([p.name,p.slug,p.description,p.author,
(p.tools||[]).join(" "),(p.hooks||[]).join(" ")].join(" "));
const matches=(p,words)=>{const h=haystack(p);return words.every(w=> h.includes(w));};
const typed=()=> _vtNoAccent(ui.q).split(/\s+/).filter(Boolean);
const plugins=()=>(ui.data&&ui.data.plugins)||[];
const findP=(slug)=> plugins().find(p=> p.slug===slug);
const inView=(p,k)=>(MIXED.has(k)?(k==="all"||stateOf(p)===k):srcOf(p)===k);
const count=(k)=> k==="machine"?ui.tools.length:plugins().filter(p=> !p.removed&&inView(p,k)).length;


let layer=null,lastFocus=null,toastEl=null,toastTimer=0;
function closeLayer(quiet){
if(!layer)return;
layer.remove();layer=null;ui.openSlug="";
if(!quiet&&lastFocus&&lastFocus.isConnected){try{lastFocus.focus({preventScroll:true});}catch(e){}}
}
function openLayer(html){
const keep=layer?lastFocus:document.activeElement;
closeLayer(true);
lastFocus=keep;
layer=document.createElement("div");
layer.className="pl-layer";
layer.innerHTML=`<div class="pl-scrim" data-close></div>${html}`;
layer.addEventListener("click",onClick);
document.body.appendChild(layer);
const f=layer.querySelector("[data-autofocus]")||layer.querySelector(".pl-x")||layer.querySelector("button");
if(f){try{f.focus({preventScroll:true});}catch(e){}}
}
function toast(msg,undo){
if(!toastEl||!toastEl.isConnected){
toastEl=document.createElement("div");
toastEl.className="pl-toast";toastEl.setAttribute("role","status");
document.body.appendChild(toastEl);
}
toastEl.innerHTML=`<span>${esc(msg)}</span>` +(undo?`<button type="button">${esc(tt("cs.pl_undo"))}</button>`:"");
toastEl.hidden=false;
const b=toastEl.querySelector("button");
if(b)b.onclick=()=>{toastEl.hidden=true;undo();};
clearTimeout(toastTimer);
toastTimer=setTimeout(()=>{if(toastEl)toastEl.hidden=true;},5000);
}
const onKey=(e)=>{
if(e.key !=="Escape")return;
if(layer){e.preventDefault();closeLayer();}
};
document.addEventListener("keydown",onKey);
_pageLeave=()=>{
closeLayer(true);
document.removeEventListener("keydown",onKey);
clearTimeout(_ctTimer);_ctTimer=null;
if(toastEl)toastEl.remove();
};


const swHtml=(p)=> `<button type="button" class="pl-sw" role="switch" aria-checked="${p.enabled?"true":"false"}" data-sw="${esc(p.slug)}" title="${esc(tt(p.enabled?"studio.tog_on":"studio.tog_off"))}" aria-label="${esc(tt("cs.pl_sw_aria",{ten:p.name}))}"><span class="pl-tr"><span class="pl-kn"></span></span></button>`;
function tagHtml(p){
if(p.source==="vault")return `<span class="pl-tag mine">${esc(tt("cs.pl_src_vault"))}</span>`;
if(!MIXED.has(_plView))return "";
if(srcOf(p)==="mine")return `<span class="pl-tag mine">${esc(tt("cs.pl_tag_mine"))}</span>`;
if(srcOf(p)==="pack")return `<span class="pl-tag pack">${esc(tt("cs.pl_tag_pack"))}</span>`;
return "";
}
function rowHtml(p){
const pk=permOf(p);
const state=stateOf(p);
const st=p.error?`<span class="pl-st bad">${esc(tt("cs.pl_st_err"))}</span>`
:p.gated?`<span class="pl-st warn">${esc(tt("cs.pl_st_gated"))}</span>`
:(p.enabled&&!p.loaded)?`<span class="pl-st warn">${esc(tt("cs.pl_st_idle"))}</span>`:"";
const n=(p.tools||[]).length;


const right=p.removed
?`<button type="button" class="pl-btn sm ghost" data-restore="${esc(p.slug)}">${ic("undo-2")}${esc(tt("store.reinstall"))}</button>`
:p.source==="pack"
?`<button type="button" class="pl-bypack" data-open="${esc(p.slug)}">${esc(tt("cs.pl_by_pack"))}${ic("chevron-right")}</button>`
:swHtml(p);
return `<div class="pl-row${state==="off"?" off":""}" data-slug="${esc(p.slug)}">`
+ `<button type="button" class="pl-rmain" data-open="${esc(p.slug)}">`
+ `<span class="pl-nm">${esc(p.name)}</span>`
+(p.description?`<span class="pl-ds">${esc(p.description)}</span>`:"")
+ `<span class="pl-meta"><span class="p-${pk}"><i class="pl-dot"></i>${esc(tt(PERM[pk].label))}</span>`
+ `<span>${esc(tt("cs.pl_n_cmds",{count:n}))}${(p.hooks||[]).length?" · " + esc(tt("cs.pl_has_hook")):""}</span>`
+ st + tagHtml(p)+ `</span></button>${right}</div>`;
}


function drawNav(){
const side=el.querySelector("#plSide"),chips=el.querySelector("#plChips");
if(!side||!chips)return;
const views=VIEWS.filter(v=> !((v.k==="err"||v.k==="machine")&&!count(v.k)));
if(!views.some(v=> v.k===_plView))_plView="all";
let h=`<div class="pl-title">${esc(tt("page.plugins.label"))}</div>`;
views.forEach(v=>{
if(v.sec)h +=`<div class="pl-sec">${esc(tt(v.sec))}</div>`;
h +=`<button type="button" class="pl-li${v.k==="err"?" err":""}" data-view="${v.k}" aria-current="${_plView===v.k}">${ic(v.icon)}<span class="pl-lbl">${esc(tt(v.label))}</span><span class="pl-n">${count(v.k)}</span></button>`;
});
h +=`<div class="pl-sfoot"><button type="button" class="pl-li" data-store>${ic("package")}<span class="pl-lbl">${esc(tt("cs.pl_open_store"))}</span>${ic("chevron-right")}</button></div>`;
side.innerHTML=h;
chips.innerHTML=views.map(v=> `<button type="button" class="pl-chipf" data-view="${v.k}" aria-pressed="${_plView===v.k}">${esc(tt(v.chip||v.label))}<span class="pl-n">${count(v.k)}</span></button>`).join("");
}


function drawMachine(host){
const ST={san_sang:["ok","cs.ct_san_sang"],dang_cai:["busy","cs.ct_dang_cai"],chua_cai:["none","cs.ct_chua_cai"]};
const ICON={browser:"globe",browser_full:"puzzle",local_ear:"mic"};
host.innerHTML=`<p class="pl-intro">${esc(tt("cs.ct_intro"))}</p><div class="pl-list">` + ui.tools.map(ct=>{
const s=ST[ct.trang_thai]||ST.chua_cai;
const size=ct.dung_luong||(ct.trang_thai==="chua_cai"?ct.dung_luong_uoc:"")||"";

const longD=(ct.mo_ta||"").length > 100;
const btn=ct.trang_thai==="dang_cai"
?`<button type="button" class="pl-btn sm ghost" disabled>${esc(tt("cs.ct_dang_cai"))}</button>`
:ct.go_duoc?`<button type="button" class="pl-btn sm ghost" data-mrm="${esc(ct.id)}">${esc(tt("cs.ct_go"))}</button>`
:ct.trang_thai==="chua_cai"?`<button type="button" class="pl-btn sm pri" data-minst="${esc(ct.id)}">${esc(tt(ct.loi?"cs.ct_cai_lai":"cs.ct_cai"))}</button>`:"";
return `<div class="pl-mrow"><span class="pl-mic">${ic(ICON[ct.id]||"cpu")}</span><div class="pl-mbody">`
+ `<span class="pl-nm">${esc(ct.ten)}${longD?infoBtn():""}</span>${longD?infoBody(esc(ct.mo_ta)):""}`
+(ct.mo_ta?`<span class="pl-ds two">${esc(ct.mo_ta)}</span>`:"")
+ `<span class="pl-mst ${s[0]}"><i class="pl-dot"></i>${esc(tt(s[1]))}${size?" · " + esc(size):""}</span>`
+(ct.ly_do?`<span class="pl-why">${esc(ct.ly_do)}</span>`:"")
+(ct.tien_do&&ct.trang_thai==="dang_cai"?`<span class="pl-why busy">${esc(ct.tien_do)}</span>`:"")
+(ct.loi?`<span class="pl-why bad">${esc(ct.loi)}</span>`:"")
+ `</div>${btn}</div>`;
}).join("")+ `</div>`;
}



function drawList(){
const host=el.querySelector("#plCards");
if(!host||!ui.data)return;
drawNav();
const title=el.querySelector("#plTitle"),rm=el.querySelector("#plRemoved");
const machine=_plView==="machine";
el.querySelector("#plSearchBox").hidden=machine;
if(machine){
title.textContent=tt("cs.pl_v_machine");
rm.innerHTML="";
drawMachine(host);
return;
}
const words=typed();
const all=plugins().slice().sort((a,b)=>(a.name||"").localeCompare(b.name||"",LOC()));
const shown=all.filter(p=> !p.removed&&inView(p,_plView)&&(!words.length||matches(p,words)));
const v=VIEWS.find(x=> x.k===_plView)||VIEWS[0];
title.innerHTML=`${esc(tt(v.title||v.label))}<small>${shown.length}</small>`;
if(!all.some(p=> !p.removed)){
host.innerHTML=`<div class="pl-empty">${esc(tt("cs.pl_empty_a"))} ${esc(ui.data.global_dir||tt("cs.pl_dir_fallback"))} ${esc(tt("cs.pl_empty_b"))}</div>`;
}else if(!shown.length){
host.innerHTML=words.length
?`<div class="pl-empty">${esc(tt("cs.pl_no_match",{q:ui.q.trim()}))}<br><button type="button" class="pl-btn sm" data-clear>${esc(tt("cs.pl_clear"))}</button></div>`
:_plView==="mine"
?`<div class="pl-empty">${esc(tt("cs.pl_empty_mine"))}<br><button type="button" class="pl-btn sm" data-ask-chat>${ic("message-circle")}${esc(tt("cs.pl_empty_mine_btn"))}</button></div>`
:_plView==="pack"
?`<div class="pl-empty">${esc(tt("cs.pl_no_match_f"))}<br><button type="button" class="pl-btn sm" data-store>${ic("package")}${esc(tt("cs.pl_open_store"))}</button></div>`
:`<div class="pl-empty">${esc(tt("cs.pl_no_match_f"))}</div>`;
}else{
host.innerHTML=`<div class="pl-list">${shown.map(rowHtml).join("")}</div>`;
}

const gone=all.filter(p=> p.removed&&(!words.length||matches(p,words)));
rm.innerHTML=!gone.length?""
:`<button type="button" class="pl-fold" data-fold aria-expanded="${ui.rmOpen}">${ic("chevron-right")}${esc(tt("cs.pl_removed_head"))} (${gone.length})</button>`
+(ui.rmOpen?`<div class="pl-list">${gone.map(rowHtml).join("")}</div>`:"");
if(ui.refocus){
const sw=el.querySelector(`.pl-row[data-slug="${CSS.escape(ui.refocus)}"] .pl-sw`);
ui.refocus="";
if(sw)sw.focus({preventScroll:true});
}
}

function setQuery(q){
ui.q=q;
const inp=el.querySelector("#plSearch");
if(inp&&inp.value !==q)inp.value=q;
const x=el.querySelector("#plClear");
if(x)x.hidden=!q;
drawList();
}


function openDetail(p){
const pk=permOf(p),src=srcOf(p);
const head=p.source==="vault"?tt("cs.pl_src_vault"):tt(src==="mine"?"cs.pl_grp_mine":src==="pack"?"cs.pl_grp_pack":"cs.pl_grp_bundled");
const cmds=(p.tools||[]).map(x=> `<span class="pl-cmd">${ic("wrench")}${esc(x)}</span>`).join("")
+(p.hooks||[]).map(x=> `<span class="pl-cmd">${ic("webhook")}${esc(x)}</span>`).join("");
const nCmds=(p.tools||[]).length +(p.hooks||[]).length;
const notes=(p.source==="pack"?`<div class="pl-note">${esc(tt("cs.pl_d_pack_note"))}</div>`:"")
+(src==="mine"&&!p.enabled&&!p.removed?`<div class="pl-note">${esc(tt("cs.pl_d_off_note"))}</div>`:"")
+(p.gated?`<div class="pl-note">${esc(tt("cs.pl_gate_head"))}</div>`:"")
+(p.error?`<div class="pl-note bad">${esc(p.error)}</div>`:"");
const kv=(k,v)=> `<div class="pl-kv"><span>${esc(tt(k))}</span><span>${v}</span></div>`;
const facts=kv("cs.pl_d_slug",`<code>${esc(p.slug)}</code>`)
+(p.version?kv("cs.pl_d_version",esc(p.version)):"")
+(p.author?kv("cs.pl_d_author",esc(p.author)):"")
+(src==="mine"&&p.dir?kv("cs.pl_d_dir",`<code>${esc(p.dir)}</code>`):"");
const acts=(p.page?`<a class="pl-btn" href="${esc(safeHref(p.page))}" target="_blank" rel="noopener">${ic("external-link")}${esc(tt("cs.pl_open_page"))}</a>`:"")
+(p.source==="pack"?`<button type="button" class="pl-btn" data-store>${ic("package")}${esc(tt("cs.pl_manage_store"))}</button>`:"")
+(p.removed?`<button type="button" class="pl-btn" data-restore="${esc(p.slug)}">${ic("undo-2")}${esc(tt("store.reinstall"))}</button>`:"");

const danger=p.source==="pack"||p.removed?""
:`<div class="pl-blk"><div class="pl-acts"><button type="button" class="pl-btn ghost danger" data-rm="${esc(p.slug)}">${ic("trash-2")}${esc(tt("cs.pl_d_remove"))}</button></div></div>`;
openLayer(`<aside class="pl-drawer" role="dialog" aria-modal="true" aria-label="${esc(p.name)}">`
+ `<div class="pl-dh"><span>${ic(SRC_ICON[src])}${esc(head)}</span><button type="button" class="pl-x" data-close aria-label="${esc(tt("common.close"))}">${ic("x")}</button></div>`
+ `<div class="pl-dtitle"><h3>${esc(p.name)}</h3>${p.source==="pack"||p.removed?"":swHtml(p)}</div>`
+ notes
+(p.description?`<p class="pl-ddesc">${esc(p.description)}</p>`:"")
+ `<div class="pl-blk"><span class="pl-cap">${esc(tt("cs.pl_d_perm"))}</span><div class="pl-permbox p-${pk}">${ic(PERM[pk].icon)}<div><b>${esc(tt(PERM[pk].label))}</b><p>${esc(tt(PERM[pk].long))}</p></div></div></div>`
+(nCmds?`<div class="pl-blk"><span class="pl-cap">${esc(tt("cs.pl_d_cmds",{count:nCmds}))}</span><div class="pl-cmds">${cmds}</div></div>`:"")
+ `<div class="pl-blk">${facts}</div>`
+(acts?`<div class="pl-acts">${acts}</div>`:"")
+ danger + `</aside>`);
ui.openSlug=p.slug;
}

function openAdd(){
const dir=esc((ui.data&&ui.data.global_dir)||"");
openLayer(`<div class="pl-sheet" role="dialog" aria-modal="true" aria-label="${esc(tt("cs.pl_add"))}">`
+ `<div class="pl-sheet-h"><b>${esc(tt("cs.pl_add"))}</b><button type="button" class="pl-x" data-close aria-label="${esc(tt("common.close"))}">${ic("x")}</button></div>`
+ `<button type="button" class="pl-opt first" data-store data-autofocus><span class="pl-mic">${ic("package")}</span><span><b>${esc(tt("cs.pl_add_store_t"))}</b><span>${esc(tt("cs.pl_add_store_d"))}</span></span></button>`
+ `<button type="button" class="pl-opt" data-ask-chat><span class="pl-mic">${ic("message-circle")}</span><span><b>${esc(tt("cs.pl_add_chat_t"))}</b><span>${esc(tt("cs.pl_add_chat_d"))}</span></span></button>`
+ `<button type="button" class="pl-opt" data-zip><span class="pl-mic">${ic("file-up")}</span><span><b>${esc(tt("plzip.btn"))}</b><span>${esc(tt("cs.pl_add_zip_d"))}</span></span></button>`
+ `<div class="pl-sheet-foot">${infoPair(`${esc(tt("cs.pl_dir_a"))} <code>${dir}</code> ${esc(tt("cs.pl_dir_b"))} <code>plugin.yaml</code> + <code>plugin.py</code>${esc(tt("cs.pl_dir_c"))}<br>${esc(tt("cs.pl_intro_a"))} <b>tool</b> ${esc(tt("cs.pl_intro_b"))} <b>hook</b> ${esc(tt("cs.pl_intro_c"))}<br><br>${esc(tt("plzip.btn_info"))}`)}</div></div>`);
}

function confirmSheet(title,body,yesAttr,yesLabel){
openLayer(`<div class="pl-sheet pl-confirm" role="alertdialog" aria-modal="true" aria-label="${esc(title)}">`
+ `<div class="pl-sheet-h"><b>${esc(title)}</b></div><p>${esc(body)}</p>`
+ `<div class="pl-acts"><button type="button" class="pl-btn ghost" data-close data-autofocus>${esc(tt("common.cancel"))}</button>`
+ `<button type="button" class="pl-btn danger" ${yesAttr}>${ic("trash-2")}${esc(yesLabel)}</button></div></div>`);
}


const post=async(url,fields)=>{
const fd=new FormData();
Object.entries(fields).forEach(([k,v])=> fd.append(k,v));
fd.append("brain",fbrain());
try{return await(await fetch(url,{method:"POST",body:fd})).json();}catch(e){return{error:e.message};}
};
async function toggle(p,btn){
if(btn)btn.disabled=true;
ui.refocus=p.slug;
const r=await post("/plugins/toggle",{slug:p.slug,enabled:p.enabled?"0":"1"});
if(r&&r.error)alert(r.error);
else if(r&&r.note)alert(r.note);
else toast(tt(p.enabled?"cs.pl_t_off":"cs.pl_t_on",{ten:p.name}));
await load();
}


async function setRemoved(p,removed){
const r=await post("/plugins/remove",{slug:p.slug,removed:removed?"1":"0"});
if(r&&r.error){alert(r.error);return load();}
if(removed)toast(tt("cs.pl_t_removed",{ten:p.name}),()=> setRemoved(p,false));
else toast(tt("cs.pl_t_restored",{ten:p.name}));
await load();
}
async function machineAction(id,what){
try{
await fetch(`/tools/optional/${what}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id})});
}catch(e){}
await loadTools();
}
function pickZip(){


if(!window.JavisPacks||!window.JavisPacks.caiPluginZip)return;
window.JavisPacks.caiPluginZip({
brain:fbrain(),maxMb:(ui.data&&ui.data.zip_max_mb)||25,

xong:(r)=>{
_plView="all";
setQuery("");
if(r&&r.kind==="plugin"&&r.slug)ui.refocus=r.slug;
load();
},
});
}
const goStore=()=> _goiNhom("packs",()=>{

if(window.JavisPacks&&window.JavisPacks.moKho)window.JavisPacks.moKho("tool","plugins",VIEW_META.plugins?VIEW_META.plugins.label:"plugins");
else{const s=window.Alpine&&Alpine.store("nav");if(s&&s.go)s.go("packs");}
});

function askInChat(){
const s=window.Alpine&&Alpine.store("nav");
if(s&&s.go)s.go("chat");
setTimeout(()=>{
const inp=document.getElementById("chatInput");
if(!inp)return;
if(!inp.value.trim()){inp.value=tt("cs.pl_chat_prompt");inp.dispatchEvent(new Event("input",{bubbles:true}));}
try{inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length);}catch(e){}
},150);
}


function onClick(e){
const b=e.target.closest("button, [data-close]");
if(!b)return;
const d=b.dataset;
if(d.view){
_plView=d.view;
setQuery("");
el.scrollTop=0;
return;
}
if(d.sw){const p=findP(d.sw);if(p)toggle(p,b);return;}
if(d.open){const p=findP(d.open);if(p)openDetail(p);return;}
if(d.add !==undefined){openAdd();return;}
if(d.close !==undefined){closeLayer();return;}
if(d.zip !==undefined){closeLayer(true);pickZip();return;}
if(d.store !==undefined){closeLayer(true);goStore();return;}
if(d.askChat !==undefined){closeLayer(true);askInChat();return;}
if(d.rm){
const p=findP(d.rm);
if(p)confirmSheet(tt("cs.pl_rm_q",{ten:p.name}),tt("cs.pl_rm_body"),`data-rm-yes="${esc(p.slug)}"`,tt("cs.ct_go"));
return;
}
if(d.rmYes){const p=findP(d.rmYes);closeLayer(true);if(p)setRemoved(p,true);return;}
if(d.restore){const p=findP(d.restore);closeLayer(true);if(p)setRemoved(p,false);return;}
if(d.fold !==undefined){ui.rmOpen=!ui.rmOpen;drawList();const f=el.querySelector("[data-fold]");if(f)f.focus();return;}
if(d.clear !==undefined){setQuery("");return;}
if(d.mrm){
const ct=ui.tools.find(x=> x.id===d.mrm);
if(ct)confirmSheet(tt("cs.ct_rm_q",{ten:ct.ten}),tt("cs.ct_rm_body"),`data-mrm-yes="${esc(ct.id)}"`,tt("cs.ct_go"));
return;
}
if(d.mrmYes){closeLayer(true);machineAction(d.mrmYes,"remove");return;}
if(d.minst){b.disabled=true;b.textContent=tt("cs.ct_dang_cai");machineAction(d.minst,"install");return;}
}


function buildShell(){
const ph=esc(tt("cs.pl_search_ph"));
el.innerHTML=`<div class="pl-root"><div class="pl-desk">`
+ `<nav class="pl-side" id="plSide" aria-label="${esc(tt("cs.pl_filter_aria"))}"></nav>`
+ `<div class="pl-main"><div class="pl-top">`
+ `<div class="pl-head"><h2 id="plTitle"></h2>`
+ `<button type="button" class="pl-btn" data-zip>${ic("file-up")}<span>${esc(tt("plzip.btn"))}</span></button>`
+ `<button type="button" class="pl-btn pri pl-addbtn" data-add>${ic("plus")}<span>${esc(tt("cs.pl_add"))}</span></button></div>`
+ `<label class="pl-search" id="plSearchBox">${ic("search")}<input type="search" id="plSearch" autocomplete="off" spellcheck="false" placeholder="${ph}" aria-label="${ph}">`
+ `<button type="button" class="pl-clear" id="plClear" aria-label="${esc(tt("cs.pl_clear"))}" title="${esc(tt("cs.pl_clear"))}" hidden>${ic("x")}</button></label>`
+ `<div class="pl-chips" id="plChips" role="group" aria-label="${esc(tt("cs.pl_filter_aria"))}"></div>`
+ `</div><div id="plGate"></div><div id="plCards"></div><div id="plRemoved"></div></div></div>`
+ `<button type="button" class="pl-fab" data-add aria-label="${esc(tt("cs.pl_add"))}">${ic("plus")}</button></div>`;
el.addEventListener("click",onClick);
const inp=el.querySelector("#plSearch");
inp.addEventListener("input",()=> setQuery(inp.value));
inp.addEventListener("keydown",(e)=>{if(e.key==="Escape"&&inp.value){e.preventDefault();e.stopPropagation();setQuery("");}});
el.querySelector("#plClear").onclick=(e)=>{e.stopPropagation();setQuery("");inp.focus();};
}

async function loadTools(){
clearTimeout(_ctTimer);_ctTimer=null;
let d=null;
try{d=await(await fetch("/tools/optional")).json();}catch(e){}
if(myGen !==_renderGen)return;
ui.tools=(d&&d.ok&&d.tools)||[];
const installing=ui.tools.some(x=> x.trang_thai==="dang_cai");

if(installing)_ctTimer=setTimeout(loadTools,2000);
drawList();
}

async function load(){
if(myGen !==_renderGen)return;
let d={plugins:[]};
try{d=await(await fetch(`/plugins?brain=${encodeURIComponent(fbrain())}`)).json();}catch(e){}
if(myGen !==_renderGen)return;
const first=!ui.data;
ui.data=d;
if(first||!document.getElementById("plCards"))buildShell();
const gate=el.querySelector("#plGate");
if(gate)gate.innerHTML=(!d.user_gate)?`<div class="pl-gate">${WARN_ICON}<b>${esc(tt("cs.pl_gate_head"))}</b>${infoBtn()}${infoBody(`${esc(tt("cs.pl_gate_a"))} <code>JAVIS_ENABLE_USER_PLUGINS=false</code> ${esc(tt("cs.pl_gate_b"))}`)}</div>`:"";
drawList();

if(ui.openSlug&&layer&&layer.querySelector(".pl-drawer")){
const p=findP(ui.openSlug);
if(p&&!p.removed){
openDetail(p);
const sw=layer&&layer.querySelector(".pl-sw");
if(sw)sw.focus({preventScroll:true});
}else closeLayer(true);
}
}
load();
loadTools();
}






const WH_TAB_KEY="javis.webhooks.tab";
async function renderWebhooks(el){
_injectExtraCss();
const myGen=_renderGen;
if(!window.JavisWebhooks){
el.innerHTML=placeholder("webhooks",window.t("cs.mod_not_ready",{ten:"webhooks.js"}));
return;
}

let whTab="hooks";
try{if(localStorage.getItem(WH_TAB_KEY)==="tokens")whTab="tokens";}catch(e){}
el.innerHTML=`
      <div class="wh-tabs-page">
        <div class="ach-tabs tabs-top" role="tablist" aria-label="${esc(t("page.webhooks.label"))}">
          <button type="button" role="tab" data-wh-tab="hooks" aria-controls="whPanelHooks" aria-selected="${whTab==="hooks"}" tabindex="${whTab==="hooks"?0:-1}">${ic("webhook")}<span>Webhook</span></button>
          <button type="button" role="tab" data-wh-tab="tokens" aria-controls="whPanelTokens" aria-selected="${whTab==="tokens"}" tabindex="${whTab==="tokens"?0:-1}">${ic("key-round")}<span>${esc(t("cs.ac_tk_head"))}</span></button>
        </div>
        <div id="whPanelHooks" role="tabpanel" ${whTab==="hooks"?"":"hidden"}><div class="cview-section"><div id="whSection"></div></div></div>
        <div id="whPanelTokens" role="tabpanel" ${whTab==="tokens"?"":"hidden"}></div>
      </div>`;
let tokensDrawn=false;
const showWhTab=(key)=>{
try{localStorage.setItem(WH_TAB_KEY,key);}catch(e){}
el.querySelectorAll("[data-wh-tab]").forEach(b=>{
const on=b.dataset.whTab===key;
b.setAttribute("aria-selected",String(on));
b.tabIndex=on?0:-1;
});
el.querySelector("#whPanelHooks").hidden=key !=="hooks";
el.querySelector("#whPanelTokens").hidden=key !=="tokens";
if(key==="tokens"&&!tokensDrawn){tokensDrawn=true;renderTokenPanel(el.querySelector("#whPanelTokens"));}
};
el.querySelectorAll("[data-wh-tab]").forEach(b=>{b.onclick=()=> showWhTab(b.dataset.whTab);});
showWhTab(whTab);
let brains=[];
try{
const d=await(await fetch("/brains")).json();
brains=(d.brains||[]).map(b=>({name:b.label||b.name,path:b.path,is_default:b.is_default}));
}catch(e){}
if(myGen !==_renderGen)return;

_pageLeave=()=>{try{window.JavisWebhooks.unmount();}catch(e){}};
window.JavisWebhooks.mount(el.querySelector("#whSection"),{brains:()=> brains,current:()=> fbrain()});
}




async function renderLearn(el){
_injectExtraCss();
el.innerHTML=`<div class="cview-section"><div class="empty pg-loading">${esc(t("common.loading"))}</div></div>`;
let cfg={};
try{cfg=await(await fetch("/learn/config")).json();}catch(e){}
const caps=cfg.capabilities||{};
const MODES=[
["dry-run",window.t("cs.ln_mode_dry"),window.t("cs.ln_mode_dry_desc")],
["suggest",window.t("cs.ln_mode_suggest"),window.t("cs.ln_mode_suggest_desc")],
["auto",window.t("cs.ln_mode_auto"),window.t("cs.ln_mode_auto_desc")],
];
const modeChips=MODES.map(([v,l])=> `<button class="si-chip ${cfg.mode===v?"sel":""}" data-mode="${v}">${l}</button>`).join("");
const modeDesc=(MODES.find(m=> m[0]===cfg.mode)||MODES[0])[2];
const capRow=[["memory",window.t("cs.ln_cap_memory")],["wiki",window.t("cs.ln_cap_wiki")],["skill",window.t("cs.ln_cap_skill")],
["agent",window.t("cs.ln_cap_agent")],["workflow",window.t("cs.ln_cap_workflow")],["task",window.t("cs.ln_cap_task")]]
.map(([k,l])=> `<button class="si-chip ${caps[k]?"sel":""}" data-cap="${k}">${caps[k]?"● ":"○ "}${l}</button>`).join("");
const gitWarn=cfg.git_available?"":`<div class="dim" style="color:var(--text3);font-size:13px;margin-top:6px">ℹ ${esc(window.t("cs.ln_gitwarn_a"))} <code>git</code>${infoBtn()}</div>${infoBody(esc(window.t("cs.ln_gitwarn_b")))}`;

el.innerHTML=`<div class="cview-section">
      <div class="si-grid">
        <div class="si-field"><label for="lnEnableNote">${esc(window.t("cs.ln_enable_label"))}${infoBtn()}</label>${infoBody(`${esc(window.t("cs.ln_intro_a"))} <b>${esc(window.t("cs.ln_intro_b"))}</b>${esc(window.t("cs.ln_intro_c"))} <b>${esc(window.t("cs.ln_intro_d"))}</b>, <b>${esc(window.t("cs.ln_intro_f"))}</b>, <b>${esc(window.t("cs.ln_intro_g"))}</b>, <b>${esc(window.t("cs.ln_intro_h"))}</b> ${esc(window.t("cs.ln_intro_i"))} <b>${esc(window.t("cs.ln_intro_j"))}</b> ${esc(window.t("cs.ln_intro_k"))} <b>${esc(window.t("cs.ln_intro_l"))}</b> ${esc(window.t("cs.ln_intro_m"))} <b>${esc(window.t("cs.ln_intro_n"))}</b>${esc(window.t("cs.ln_intro_o"))} <b>${esc(window.t("cs.ln_intro_p"))}</b>.`)}
          <button class="si-chip ${cfg.enabled?"sel":""}" id="lnEnabled">${cfg.enabled?"● " + esc(window.t("cs.ln_on")):"○ " + esc(window.t("cs.ln_off"))}</button>
          <div class="dim" id="lnEnableNote" style="font-size:13px;margin-top:6px;color:var(--text3)">${esc(window.t("cs.ln_enable_note"))}</div></div>
        <div class="si-field"><label>${esc(window.t("cs.ln_mode_label"))}</label><div class="si-row" id="lnModes">${modeChips}</div>
          <div class="dim" id="lnModeDesc" style="font-size:14px;margin-top:6px;color:var(--text3)">${esc(modeDesc)}</div>${gitWarn}</div>
        <div class="si-field"><label for="lnCaps">${esc(window.t("cs.ln_caps_label"))}${infoBtn()}</label><div class="si-row" id="lnCaps">${capRow}</div>
          ${infoBody(esc(window.t("cs.ln_caps_note")))}</div>
        <div class="si-field"><label>${esc(window.t("cs.ln_curator_label"))}</label>
          <button class="si-chip ${(cfg.curator||{}).enabled?"sel":""}" id="lnCurator">${(cfg.curator||{}).enabled?"● " + esc(window.t("settings.tag_on")):"○ " + esc(window.t("settings.tag_off"))}</button>
          <div class="dim" style="font-size:13px;margin-top:6px;color:var(--text3)">${esc(window.t("cs.ln_curator_note"))}</div></div>
        <div class="si-actions">
          <button class="s-btn" id="lnSave">${SAVE_ICON} ${esc(window.t("cs.ln_save_cfg"))}</button>
          <button class="s-btn-ghost" id="lnRun">▶ ${esc(window.t("cs.ln_run_now"))}</button>
          <button class="s-btn-ghost" id="lnCuratorRun">${ic("brush-cleaning")} ${esc(window.t("cs.ln_curator_now"))}</button>
          <button class="s-btn-ghost" id="lnStop">■ ${esc(window.t("cs.ln_stop"))}</button>
          <button class="s-btn-ghost" id="lnUndo" style="color:var(--warn-ink)">↶ ${esc(window.t("cs.ln_undo"))}</button>
        </div>
      </div>
      <div class="si-status" id="lnMetrics"></div>

      <div class="si-log" id="lnBackupBox">
        <h3 style="font-size:15px;color:var(--text)">⇅ ${esc(window.t("cs.bk_head"))}${infoBtn()}</h3>
        ${infoBody(`<p style="margin:0 0 8px">${esc(window.t("bl.info_fast"))}</p><p style="margin:0 0 8px">${esc(window.t("cs.bk_p_a"))} <b>${esc(window.t("cs.bk_p_b"))}</b> ${esc(window.t("cs.bk_p_c"))} <b>${esc(window.t("cs.bk_p_d"))}</b>${esc(window.t("cs.bk_p_e"))} <code>.conflict-*</code> ${esc(window.t("cs.bk_p_f"))} <a href="https://git.javisos.com/javis-os/blob/docs/18-sao-luu-github.md" target="_blank" style="color:var(--link-ink)">docs/18-sao-luu-github.md</a>.</p>
        <ol style="line-height:1.7;margin:0;padding-left:20px">
          <li>${esc(window.t("cs.bk_li1_a"))} <b>Private</b> ${esc(window.t("cs.bk_li1_b"))} <code>javis-brain-backup</code>.</li>
          <li>${esc(window.t("cs.bk_li2_a"))} <b>Fine-grained tokens</b> ${esc(window.t("cs.bk_li2_b"))} <b>Contents: Read and write</b> ${esc(window.t("cs.bk_li2_c"))} <code>github_pat_...</code>).</li>
          <li>${esc(window.t("cs.bk_li3_a"))} <b>${esc(window.t("cs.bk_test_short"))}</b>${esc(window.t("cs.bk_li3_b"))} <b>${esc(window.t("cs.bk_sync_now"))}</b>${esc(window.t("cs.bk_li3_c"))}</li>
        </ol>`)}
        <div style="max-width:680px;margin:0 0 12px;color:var(--text3);font-size:13.5px;line-height:1.6">
          <b style="color:var(--text)">${esc(window.t("cs.bk_media_head"))}</b>${infoBtn()}</div>
        ${infoBody(`${esc(window.t("cs.bk_media_a"))} (<code>.md .txt .html .csv .json .canvas .py</code>…). <b>${esc(window.t("cs.bk_media_b"))}</b>; ${esc(window.t("cs.bk_media_c"))}<p>${esc(window.t("cs.bk_media_d"))} <b>${esc(window.t("cs.bk_media_e"))}</b>${esc(window.t("cs.bk_media_f"))}</p><p>${esc(window.t("cs.bk_media_g"))} <b>${esc(window.t("cs.bk_media_h"))}</b> ${esc(window.t("cs.bk_media_i"))}</p>`)}
        <div class="bl-host" id="bkLink"><div class="pg-loading">${esc(window.t("common.loading"))}</div></div>
        <div class="si-grid" id="bkManual" hidden>
          <div class="si-field"><label for="bkRepo">${esc(window.t("cs.bk_repo_label"))}</label><input id="bkRepo" placeholder="${esc(window.t("cs.bk_repo_ph"))}">
            <div class="dim" id="bkWarn" style="font-size:16px;margin-top:6px;color:var(--warn-ink)">${WARN_ICON} ${esc(window.t("cs.bk_warn"))}</div></div>
          <div class="si-field"><label>${esc(window.t("cs.bk_token_label"))}</label><input id="bkToken" ${SECRET_ATTRS} placeholder="${esc(window.t("cs.bk_token_ph"))}"></div>
          <div class="si-field"><label>${esc(window.t("cs.bk_branch"))}</label><input id="bkBranch" value="main" style="max-width:120px"></div>
          <div class="si-actions">
            <button class="s-btn" id="bkSave">${SAVE_ICON} ${esc(window.t("cs.ln_save_cfg"))}</button>
            <button class="s-btn-ghost" id="bkTest">${ic("plug")} ${esc(window.t("cs.bk_test_conn"))}</button>
            <button class="s-btn-ghost" id="bkManualClose">${esc(window.t("gh.cancel"))}</button>
          </div>
        </div>
        <div class="si-grid" id="bkCfg" hidden>
          <div class="si-row" style="gap:14px;flex-wrap:wrap">
            <div class="si-field"><label>${esc(window.t("cs.bk_auto"))}</label><button class="si-chip" id="bkAuto">○ ${esc(window.t("settings.tag_off"))}</button></div>
            <div class="si-field"><label>${esc(window.t("cs.bk_interval"))}</label><input type="number" id="bkInterval" min="1" value="6" style="max-width:120px"></div>
            <div class="si-field"><label for="bkAnhRow">${esc(window.t("cs.bk_images"))}${infoBtn()}</label><button class="si-chip" id="bkAnh">○ ${esc(window.t("settings.tag_off"))}</button></div>
          </div>
          ${infoBody(`${esc(window.t("cs.bk_img_a"))} <b>${esc(window.t("cs.bk_img_b"))}</b> ${esc(window.t("cs.bk_img_c"))} <b>${esc(window.t("cs.bk_img_d"))}</b>${esc(window.t("cs.bk_img_e"))} <b>${esc(window.t("cs.bk_img_f"))}</b> ${esc(window.t("cs.bk_img_g"))}`)}
          <div class="si-actions">
            <button class="s-btn" id="bkNow">⇅ ${esc(window.t("cs.bk_sync_now"))}</button>
          </div>
        </div>
        <div class="dim" id="bkStatus" style="font-size:14px;color:var(--text3);margin-top:8px"></div>
      </div>

      <div class="si-log"><h3 style="font-size:15px;color:var(--text)">${esc(window.t("improve.auto_title"))}${infoBtn()}</h3>${infoBody(esc(window.t("cs.ln_chat_note")))}<div id="lnChat"><div class="pg-loading">${esc(window.t("common.loading"))}</div></div></div>
      <div class="si-log"><h3 style="font-size:15px;color:var(--text)">${esc(window.t("cs.ln_review_head"))}</h3><div id="lnReview"><div class="pg-loading">${esc(window.t("common.loading"))}</div></div></div>
      <div class="si-log"><h3 style="font-size:15px;color:var(--text)">${esc(window.t("cs.ln_log_head"))}</h3><div id="lnLog"><div class="pg-loading">${esc(window.t("common.loading"))}</div></div></div>
    </div>`;

let cur={enabled:!!cfg.enabled,mode:cfg.mode||"dry-run",
caps:{memory:!!caps.memory,wiki:!!caps.wiki,skill:!!caps.skill,
agent:!!caps.agent,workflow:!!caps.workflow,task:!!caps.task},
curator:!!(cfg.curator||{}).enabled};
const modeDescEl=el.querySelector("#lnModeDesc");
el.querySelectorAll("#lnModes .si-chip").forEach(c=> c.onclick=()=>{
cur.mode=c.dataset.mode;
el.querySelectorAll("#lnModes .si-chip").forEach(x=> x.classList.toggle("sel",x===c));
modeDescEl.textContent=(MODES.find(m=> m[0]===cur.mode)||MODES[0])[2];
});
el.querySelectorAll("#lnCaps .si-chip").forEach(c=> c.onclick=()=>{
const k=c.dataset.cap;cur.caps[k]=!cur.caps[k];
c.classList.toggle("sel",cur.caps[k]);
c.textContent=(cur.caps[k]?"● ":"○ ")+ c.textContent.slice(2);
});
const curBtn=el.querySelector("#lnCurator");
curBtn.onclick=()=>{cur.curator=!cur.curator;curBtn.classList.toggle("sel",cur.curator);curBtn.textContent=cur.curator?"● " + window.t("settings.tag_on"):"○ " + window.t("settings.tag_off");};
const enBtn=el.querySelector("#lnEnabled");
enBtn.onclick=async()=>{
if(!cur.enabled){
enBtn.textContent=window.t("cs.ln_gitinit");
let r={};try{r=await(await fetch("/learn/enable",{method:"POST",body:(()=>{const f=new FormData();f.append("brain",fbrain());return f;})()})).json();}catch(e){}
cur.enabled=true;el.querySelector("#lnEnableNote").textContent=r.note||window.t("cs.ln_enabled_ok");
}else{
cur.enabled=false;
const f=new FormData();f.append("enabled","0");f.append("brain",fbrain());
await fetch("/learn/config",{method:"POST",body:f});
}
enBtn.classList.toggle("sel",cur.enabled);enBtn.textContent=cur.enabled?"● " + window.t("cs.ln_on"):"○ " + window.t("cs.ln_off");
};

async function save(){
const f=new FormData();
f.append("enabled",cur.enabled?"1":"0");f.append("mode",cur.mode);
f.append("cap_memory",cur.caps.memory?"1":"0");
f.append("cap_wiki",cur.caps.wiki?"1":"0");
f.append("cap_skill",cur.caps.skill?"1":"0");
f.append("cap_agent",cur.caps.agent?"1":"0");
f.append("cap_workflow",cur.caps.workflow?"1":"0");
f.append("cap_task",cur.caps.task?"1":"0");
f.append("curator_enabled",cur.curator?"1":"0");
f.append("brain",fbrain());
return(await fetch("/learn/config",{method:"POST",body:f})).json();
}
el.querySelector("#lnSave").onclick=async()=>{const b=el.querySelector("#lnSave");b.textContent=window.t("settings.saving");await save();b.innerHTML=CHECK_ICON + " " + window.t("proj.instr_saved");setTimeout(()=> b.innerHTML=SAVE_ICON + " " + window.t("cs.ln_save_cfg"),1500);};
const brainForm=()=>{const f=new FormData();f.append("brain",fbrain());return f;};
el.querySelector("#lnRun").onclick=async()=>{
const b=el.querySelector("#lnRun");b.disabled=true;b.textContent=window.t("cs.ln_learning");
await save();await fetch("/learn/run-now",{method:"POST",body:brainForm()});
setTimeout(()=>{b.disabled=false;b.textContent="▶ " + window.t("cs.ln_run_now");loadAll();},2500);
};
el.querySelector("#lnCuratorRun").onclick=async()=>{
const b=el.querySelector("#lnCuratorRun");b.disabled=true;b.textContent=window.t("cs.ln_cleaning");
await fetch("/learn/curator-now",{method:"POST",body:brainForm()});
setTimeout(()=>{b.disabled=false;b.innerHTML=ic("brush-cleaning")+ " " + window.t("cs.ln_curator_now");loadAll();},2500);
};
el.querySelector("#lnStop").onclick=async()=>{await fetch("/learn/stop",{method:"POST"});};
el.querySelector("#lnUndo").onclick=async()=>{
if(!confirm(window.t("cs.ln_undo_confirm")))return;
const b=el.querySelector("#lnUndo");b.disabled=true;b.textContent=window.t("cs.ln_undoing");
let r={};try{r=await(await fetch("/learn/undo",{method:"POST",body:brainForm()})).json();}catch(e){r={error:e.message};}
b.disabled=false;b.textContent="↶ " + window.t("cs.ln_undo");
alert(r.ok?(window.t("cs.ln_undo_ok")+(r.subject||r.reverted)):(window.t("cs.ln_undo_err")+(r.error||"?")));
loadAll();
};


async function loadChat(){
const box=el.querySelector("#lnChat");
let d={};try{d=await(await fetch(`/auto-learning?brain=${encodeURIComponent(fbrain())}`)).json();}catch(e){}
if(!d.ok){box.innerHTML="";return;}
const st=d.stats||{},open=Object.values(st.mistakes||{}).reduce((a,b)=> a + b,0);
const head=`<div class="dim" style="color:var(--text3)">${esc(window.t("improve.auto_stats").replace("{p}",st.pending||0).replace("{m}",open))}</div>`;
const rows=(d.history||[]).slice(0,10);
if(!rows.length){box.innerHTML=head + `<div class="dim" style="color:var(--text3)">${esc(window.t("improve.auto_empty"))}</div>`;return;}
const KIND={skill:window.t("improve.auto_kind_skill"),agent:window.t("improve.auto_kind_agent"),
workflow:window.t("improve.auto_kind_workflow")};
const STATE={undone:window.t("improve.auto_undone"),applied:window.t("improve.auto_applied"),
proposed:window.t("improve.auto_proposed"),running:window.t("improve.auto_running"),
failed:window.t("improve.auto_failed"),skipped:window.t("improve.auto_skipped"),
kept:window.t("improve.auto_kept")};
box.innerHTML=head + rows.map(r=>{
const what=(KIND[r.kind]||r.kind)+ " " + r.slug +(r.kind==="workflow"?" #" +(r.step + 1):"");
const state=r.undone_at?"undone":r.applied?"applied":r.proposed?"proposed":r.state==="running"?"running"
:r.state==="failed"?"failed":r.state==="skipped"?"skipped":"kept";
const act=r.proposed?`<button class="s-btn-ghost" data-al-apply="${esc(r.id)}">${esc(window.t("improve.auto_apply"))}</button>`
:(r.applied&&!r.undone_at)?`<button class="s-btn-ghost" data-al-undo="${esc(r.id)}">${esc(window.t("improve.auto_undo"))}</button>`:"";
return `<div class="le">${esc(new Date(r.started_at*1000).toLocaleString())} · <b>${esc(what)}</b> · ${esc(STATE[state])} ${act}</div>`;
}).join("");
const post=async(id,verb)=>{
await fetch(`/auto-learning/${encodeURIComponent(id)}/${verb}?brain=${encodeURIComponent(fbrain())}`,{method:"POST",
headers:{"Content-Type":"application/json"},body:JSON.stringify({event_key:`ln-${verb}-${id}`})});
loadChat();
};
box.querySelectorAll("[data-al-apply]").forEach(b=> b.onclick=()=> post(b.dataset.alApply,"apply"));
box.querySelectorAll("[data-al-undo]").forEach(b=> b.onclick=()=> post(b.dataset.alUndo,"undo"));
}
async function loadMetrics(){
let m={};try{m=await(await fetch(`/learn/metrics?brain=${encodeURIComponent(fbrain())}`)).json();}catch(e){}
el.querySelector("#lnMetrics").innerHTML=
`<b>${esc(window.t("cs.ln_m_head"))}</b> · ${esc(window.t("cs.ln_m_facts"))}: <b>${m.facts??"?"}</b> · Wiki: <b>${m.wiki??"?"}</b> · MEMORY.md: ${(m.memory_bytes||0)}B` +
` · ${esc(window.t("cs.ln_m_fork"))}: ${m.fork_today??0} · ${esc(window.t("cs.ln_m_token"))}: ${m.token_today??0} · ${esc(window.t("cs.ln_m_commit"))}: ${m.learn_commits??0}`;
}


async function loadReview(){
let d={commits:[]};try{d=await(await fetch(`/learn/review?brain=${encodeURIComponent(fbrain())}&limit=60`)).json();}catch(e){}
const box=el.querySelector("#lnReview");
if(!d.git_repo){box.innerHTML=`<div class="dim" style="color:var(--warn-ink)">${esc(window.t("cs.ln_no_git"))}</div>`;return;}
pager(box,d.commits||[],6,(rows)=> rows.map(c=>{
const when=c.ts?new Date(c.ts*1000).toLocaleString():"";
const files=(c.files||[]).slice(0,6).map(f=> `<code style="font-size:11px">${esc(f)}</code>`).join(" ");
return `<div class="le"><b>${esc(c.subject)}</b> <span class="dim" style="color:var(--text3)">${esc(c.hash)} · ${esc(when)}</span><br>${files}</div>`;
}).join(""),`<div class="dim" style="color:var(--text3)">${esc(window.t("cs.ln_no_commit"))}</div>`);
}
async function loadLog(){
let d={entries:[]};try{d=await(await fetch(`/learn/log?brain=${encodeURIComponent(fbrain())}&limit=200`)).json();}catch(e){}
pager(el.querySelector("#lnLog"),d.entries||[],10,
(rows)=> rows.map(e=> `<div class="le">${esc(e)}</div>`).join(""),
`<div class="dim" style="color:var(--text3)">${esc(window.t("cs.ln_no_learn_log"))}</div>`);
}



let bkAutoOn=false,bkAnhOn=false,bkManualOpen=false;
const chipText=(on)=> on?"● " + window.t("settings.tag_on"):"○ " + window.t("settings.tag_off");
const bkAutoBtn=el.querySelector("#bkAuto");
const bkAnhBtn=el.querySelector("#bkAnh");

bkAutoBtn.onclick=async()=>{bkAutoOn=!bkAutoOn;bkAutoBtn.classList.toggle("sel",bkAutoOn);bkAutoBtn.textContent=chipText(bkAutoOn);await bkSaveCfg();};
bkAnhBtn.onclick=async()=>{bkAnhOn=!bkAnhOn;bkAnhBtn.classList.toggle("sel",bkAnhOn);bkAnhBtn.textContent=chipText(bkAnhOn);await bkSaveCfg();};
el.querySelector("#bkInterval").onchange=()=> bkSaveCfg();
function bkShowManual(on){
bkManualOpen=!!on;
el.querySelector("#bkManual").hidden=!bkManualOpen;
if(bkManualOpen)el.querySelector("#bkRepo").focus();
}
el.querySelector("#bkManualClose").onclick=()=> bkShowManual(false);
async function bkSaveCfg(){
const f=new FormData();
f.append("repo_url",el.querySelector("#bkRepo").value.trim());
const tk=el.querySelector("#bkToken").value.trim();
if(tk&&!tk.startsWith("••••"))f.append("token",tk);
f.append("branch",el.querySelector("#bkBranch").value.trim()||"main");
f.append("interval_hours",el.querySelector("#bkInterval").value||"6");
f.append("enabled",bkAutoOn?"1":"0");
f.append("sync_images",bkAnhOn?"1":"0");
return(await fetch("/backup/config",{method:"POST",body:f})).json();
}
el.querySelector("#bkSave").onclick=async()=>{
const b=el.querySelector("#bkSave");b.textContent=window.t("settings.saving");

if(el.querySelector("#bkRepo").value.trim())bkAutoOn=true;
await bkSaveCfg();el.querySelector("#bkToken").value="";
b.innerHTML=SAVE_ICON + " " + window.t("cs.ln_save_cfg");bkShowManual(false);loadBackup();
};
el.querySelector("#bkTest").onclick=async()=>{
const b=el.querySelector("#bkTest");b.disabled=true;b.textContent=window.t("cs.bk_checking");await bkSaveCfg();
let r={};try{r=await(await fetch("/backup/test",{method:"POST"})).json();}catch(e){r={error:e.message};}
b.disabled=false;b.innerHTML=ic("plug")+ " " + window.t("cs.bk_test_conn");
el.querySelector("#bkStatus").innerHTML=r.ok?`<span style="color:var(--green)">${CHECK_ICON} ${esc(window.t("cs.bk_test_ok"))}</span>`:`<span style="color:var(--red)">${ic("circle-x")} ${esc(r.error||window.t("cs.bk_conn_err"))}</span>`;
};
async function bkSyncNow(){
const b=el.querySelector("#bkNow");b.disabled=true;b.textContent=window.t("cs.bk_syncing");
el.querySelector("#bkStatus").textContent=window.t("cs.bk_syncing");
let r={};try{r=await(await fetch("/backup/now",{method:"POST",body:brainForm()})).json();}catch(e){r={error:e.message};}
b.disabled=false;b.textContent="⇅ " + window.t("cs.bk_sync_now");
if(r.ok){
const bits=[];
if(r.applied)bits.push(window.t("cs.bk_applied",{so:r.applied}));
if(r.deleted)bits.push(window.t("cs.bk_deleted",{so:r.deleted}));
if(r.pushed)bits.push(window.t("cs.bk_pushed"));
if(r.restored)bits.push(window.t("cs.bk_restored"));
const cf=(r.conflicts||[]).length
?` · <span style="color:var(--warn-ink)">${WARN_ICON} ${esc(window.t("cs.bk_conflicts",{so:r.conflicts.length}))} (${esc(window.t("cs.bk_see"))} ${esc(r.conflicts.slice(0,3).map(c=> c.path).join(", "))}${r.conflicts.length > 3?"...":""})</span>`:"";


const mq=r.media_bo_qua
?`<div style="color:var(--text3);font-size:12.5px;margin-top:3px">${esc(window.t("cs.bk_skipped",{so:r.media_bo_qua}))}${r.media_bytes?" (" + _humanSize(r.media_bytes)+ ")":""} ${esc(bkAnhOn?window.t("cs.bk_skip_why_img"):window.t("cs.bk_skip_why_txt"))}${esc(window.t("cs.bk_skip_tail"))}</div>`:"";

const tm=r.text_skipped_sample||[];
const tq=r.text_skipped
?`<div style="color:var(--text3);font-size:12.5px;margin-top:3px">${esc(window.t("cs.bk_text_skipped",{so:r.text_skipped,mb:r.text_max_mb||50}))}${tm.length?": " + esc(tm.slice(0,3).join(", "))+(r.text_skipped > 3?"...":""):""}</div>`:"";
const uw=(r.oversized_dropped||[]).length
?`<div style="color:var(--text3);font-size:12.5px;margin-top:3px">${esc(window.t("cs.bk_unwedged",{so:r.oversized_dropped.length}))}</div>`:"";
el.querySelector("#bkStatus").innerHTML=`<span style="color:var(--green)">${CHECK_ICON} ${esc(window.t("cs.bk_sync_done"))}${bits.length?" - " + esc(bits.join(", ")):" - " + esc(window.t("cs.bk_synced_same"))}.</span>${cf}${mq}${tq}${uw}`;
}else{
el.querySelector("#bkStatus").innerHTML=`<span style="color:var(--red)">${ic("circle-x")} ${esc(r.error||window.t("app.err_low"))}</span>`;
}
}
el.querySelector("#bkNow").onclick=async()=>{await bkSaveCfg();await bkSyncNow();};
async function loadBackup(then){
let s={},gh={};
try{
[s,gh]=await Promise.all([
fetch(`/backup/status?brain=${encodeURIComponent(fbrain())}`).then(r=> r.json()),
fetch("/github/status").then(r=> r.json()).catch(()=>({})),
]);
}catch(e){return;}
if(!el.isConnected)return;
el.querySelector("#bkRepo").value=s.repo_url||"";
el.querySelector("#bkBranch").value=s.branch||"main";
el.querySelector("#bkInterval").value=s.interval_hours||6;
if(s.token_set&&!el.querySelector("#bkToken").value)el.querySelector("#bkToken").placeholder=window.t("cs.bk_token_saved_ph");
bkAutoOn=!!s.enabled;bkAutoBtn.classList.toggle("sel",bkAutoOn);bkAutoBtn.textContent=chipText(bkAutoOn);
bkAnhOn=!!s.sync_images;bkAnhBtn.classList.toggle("sel",bkAnhOn);bkAnhBtn.textContent=chipText(bkAnhOn);
el.querySelector("#bkCfg").hidden=!s.ready;

if(s.repo_url&&s.token_source==="token"&&!gh.connected)bkManualOpen=true;
el.querySelector("#bkManual").hidden=!bkManualOpen;
if(window.JavisBackupLink){
window.JavisBackupLink.mount(el.querySelector("#bkLink"),s,gh,{
showManual:bkShowManual,
onChange:()=> loadBackup(),

onLinked:()=>{bkShowManual(false);loadBackup(()=> bkSyncNow());},
});
}
const when=s.last_backup?new Date(s.last_backup*1000).toLocaleString():window.t("cs.bk_never");
const gitNote=s.has_git?"":" · " + WARN_ICON + " " + window.t("cs.bk_no_git");
const brainsNote=s.brains_count !=null?` · ${window.t("cs.bk_brains_count",{so:s.brains_count})}`:"";
el.querySelector("#bkStatus").innerHTML=s.repo_url||!s.has_git
?`${esc(window.t("cs.bk_last"))} ${esc(when)}${s.last_status?" · " + esc(s.last_status):""}${brainsNote}${gitNote}`:"";
if(typeof then==="function")then();
}

const bkOnGh=()=>{if(el.isConnected)loadBackup();else window.removeEventListener("javis:github-connected",bkOnGh);};
window.addEventListener("javis:github-connected",bkOnGh);

function loadAll(){loadMetrics();loadChat();loadReview();loadLog();loadBackup();}
loadAll();
}

async function freshSettings(){


try{
const ctrl=new AbortController();
const t=setTimeout(()=> ctrl.abort(),6000);
const r=await fetch("/settings",{signal:ctrl.signal});
clearTimeout(t);
_settings=await r.json();
}catch(e){}
return _settings||{};
}


async function renderOverview(el){
el.innerHTML=`<div class="pg-loading pg-page">${esc(t("common.loading"))}</div>`;
const s=await freshSettings();
const m=s.model||{};



const _mainP=(m.providers||[]).find(p=> p.id===(m.main||{}).provider)||{};
const eng=(_mainP.label||(m.main||{}).provider||"-")
+(_mainP.kind==="api"?" " + window.t("cs.ov_eng_api"):_mainP.kind?" " + window.t("cs.ov_eng_cli"):"");
const curModel=(m.main||{}).model||window.t("cs.ov_model_default");
const tg=s.telegram||{};
const dash=s.dashboard||{};
const gOn=dash.graph_enabled !==false;
el.innerHTML=`
      <div class="cview-section">
        <h3>${esc(window.t("cs.ov_version"))}</h3>
        <div class="gcard" style="max-width:640px">
          <div class="gcard-top"><span class="gcard-name">Javis OS</span><span class="gcard-tag" id="ovVerTag">…</span></div>
          <div class="gcard-meta" id="ovVerMeta">${esc(window.t("cs.ov_checking"))}</div>
          <div id="ovVerChangelog" style="display:none;margin:8px 0;padding:8px 10px;border-left:3px solid var(--accent,var(--accent));background:rgba(120,140,160,.08);border-radius:6px;font-size:13px;line-height:1.6"></div>
          <div class="js-actions">
            <button class="gcard-btn ghost" id="ovVerCheck">${esc(window.t("cs.ov_recheck"))}</button>
            <button class="gcard-btn" id="ovVerUpdate" style="display:none">${ic("upload-cloud")} ${esc(window.t("cs.ov_update_now"))}</button>
          </div>
          <div id="ovVerProgress" style="display:none;margin-top:10px"></div>
          <div class="gcard-meta" id="ovVerStatus"></div>
          <div id="ovVerRollback" style="display:none;margin-top:10px;padding:10px;border:1px solid var(--red);border-radius:8px;background:rgba(200,80,80,.08);font-size:13px;line-height:1.6"></div>
        </div>
      </div>
      <div class="cview-section">
        <h3>${esc(window.t("nav.group.he_thong"))}</h3>
        <div class="cgrid">
          <div class="gcard"><div class="gcard-top"><span class="gcard-name">Engine</span></div><div class="gcard-meta">${esc(eng)}</div></div>
          <div class="gcard"><div class="gcard-top"><span class="gcard-name">Model</span></div><div class="gcard-meta">${esc(curModel)}</div></div>
          <div class="gcard"><div class="gcard-top"><span class="gcard-name">Workspace</span></div><div class="gcard-meta">${esc(s.workspace_name||"Javis OS")}</div></div>
          <div class="gcard"><div class="gcard-top"><span class="gcard-name">Telegram</span></div><div class="gcard-meta">${tg.enabled?"● " + esc(window.t("settings.tag_on")):"○ " + esc(window.t("settings.tag_off"))}${tg.chat_id?" · " + esc(tg.chat_id):""}</div></div>
        </div>
      </div>
      <div class="cview-section">
        <h3>${esc(window.t("cs.ov_perf"))}</h3>
        <div class="cgrid">
          <div class="gcard">
            <div class="gcard-top"><span class="gcard-name">${esc(window.t("cs.ov_graph"))}</span><span class="gcard-tag">${gOn?esc(window.t("cs.st_on_low")):esc(window.t("cs.st_off_low"))}</span></div>
            <div class="gcard-meta">${esc(window.t("cs.ov_graph_desc"))}</div>
            <div class="js-actions">
              <button class="gcard-btn ${gOn?"ghost":""}" id="ovGraphToggle">${gOn?esc(window.t("cs.ov_graph_off")):esc(window.t("cs.ov_graph_on"))}</button>
            </div>
          </div>
        </div>
      </div>
      <div class="cview-section" id="ovAutostartSec" style="display:none">
        <h3>${esc(window.t("cs.ov_autostart"))}</h3>
        <div class="cgrid">
          <div class="gcard">
            <div class="gcard-top"><span class="gcard-name">${esc(window.t("cs.ov_autostart_name"))}</span><span class="gcard-tag" id="ovAutoTag">…</span></div>
            <div class="gcard-meta" id="ovAutoMeta">${esc(window.t("cs.ov_checking2"))}</div>
            <button class="gcard-btn" id="ovAutoToggle" style="display:none"></button>
            <div class="gcard-meta" id="ovAutoStatus" style="margin-top:8px"></div>
          </div>
        </div>
      </div>
      <div class="cview-section">
        <h3>${esc(window.t("cs.ov_struct"))}</h3>
        <div class="cgrid">
          <div class="gcard">
            <div class="gcard-top"><span class="gcard-name">${esc(window.t("cs.ov_migrate_name"))}</span></div>
            <div class="gcard-meta">${esc(window.t("cs.ov_migrate_desc_a"))} <code>agents/ workflows/ memory/ skills/</code> ${esc(window.t("cs.ov_migrate_desc_b"))}</div>
            <button class="gcard-btn" id="ovMigrate">${esc(window.t("cs.ov_migrate_btn"))}</button>
            <div class="gcard-meta" id="ovMigrateResult" style="margin-top:8px"></div>
          </div>
        </div>
      </div>`;

const modeLbl=(j)=> j.mode==="docker"?"Docker / VPS"
:j.mode==="windows"?"Windows"
:(j.platform==="mac"?"macOS":"Linux");
const UPD_STEPS=[
{key:"preparing",label:window.t("cs.upd_step_prepare")},
{key:"pulling",label:window.t("cs.upd_step_pull")},
{key:"installing",label:window.t("cs.upd_step_install")},
{key:"restarting",label:window.t("cs.upd_step_restart")},
{key:"health_check",label:window.t("cs.upd_step_health")},
{key:"done",label:window.t("cs.upd_step_done")},
];
function updStepIndex(phase){
if(phase==="rolling_back")return 4;
const i=UPD_STEPS.findIndex(s=> s.key===phase);
return i < 0?0:i;
}
function renderProgress(phase,extra){
const box=document.getElementById("ovVerProgress");
if(!box)return;
box.style.display="";
const at=updStepIndex(phase);
const dots=UPD_STEPS.map((s,i)=>{
const mark=i < at?OK_ICON:(i===at?ic("loader",{cls:"ic-spin"}):ic("circle",{cls:"ic-dim"}));
const w=i===at?"font-weight:600":"opacity:.7";
return `<span style="${w}">${mark} ${esc(s.label)}</span>`;
}).join('<span style="opacity:.4"> → </span>');
box.innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:13px">${dots}</div>`
+(phase==="rolling_back"?`<div style="margin-top:6px;color:var(--red)">↩ ${esc(window.t("cs.upd_rolling"))}</div>`:"")
+(extra?`<div style="margin-top:6px;opacity:.85">${esc(extra)}</div>`:"");
}
async function ovLoadVersion(){
const tag=document.getElementById("ovVerTag");
const meta=document.getElementById("ovVerMeta");
const upd=document.getElementById("ovVerUpdate");
const cl=document.getElementById("ovVerChangelog");
if(!tag)return;
meta.textContent=window.t("cs.upd_checking");
let j={};
try{j=await(await fetch("/version",{cache:"no-store"})).json();}
catch(e){meta.innerHTML=WARN_ICON + " " + esc(window.t("cs.ov_check_net"));return;}
tag.textContent="v" +(j.current||"?");
window._ovVerCur=j.current||"";
window._ovVerPrev=j.previous_version||"";
window._ovVerMode=j.mode||"";
const ml=modeLbl(j)||j.mode||"";
if(cl){cl.style.display="none";cl.innerHTML="";}
if(j.update_available){
const base="🆕 " + esc(window.t("cs.upd_have_new"))+ " <b>v" + esc(j.latest)+ "</b> " + esc(window.t("cs.upd_running",{ver:j.current}))+ " · " + esc(ml);
if(j.can_self_update){
meta.innerHTML=base;
upd.style.display="";
ovLoadChangelogSnippet(j.current);
}else{
meta.innerHTML=base + '<div style="margin-top:8px;line-height:1.55">↻ ' + esc(window.t("cs.ov_rd_a"))+ ' <b>Redeploy</b>' + esc(window.t("cs.ov_rd_b"))+ ' <b>Redeploy</b> ' + esc(window.t("cs.ov_rd_c"))+ ' <code>docker compose up -d --pull always</code>. ' + esc(window.t("cs.ov_rd_d"))+ ' <code>:' + esc(j.previous_version||window.t("cs.ov_rd_oldver"))+ '</code> ' + esc(window.t("cs.ov_rd_e"))+ '</div>';
upd.style.display="none";
ovLoadChangelogSnippet(j.current);
}
}else if(j.latest){
meta.innerHTML=OK_ICON + " " + esc(window.t("cs.upd_latest",{ver:j.current}))+ " · " + esc(ml);
upd.style.display="none";
}else{
meta.innerHTML="v" + esc(j.current)+ " · " + esc(ml)+(j.error?" · " + esc(window.t("cs.upd_nocompare")):"");
upd.style.display="none";
}

if(j.image_move&&j.image_move.to){
const mv=j.image_move;
meta.innerHTML +='<div class="ov-ghcr-move" style="margin-top:10px;line-height:1.55">' + WARN_ICON + " " +
esc(window.t("cs.ov_ghcr_move",{to:mv.to}))+
(window.JavisInfo?window.JavisInfo.pair(esc(window.t("cs.ov_ghcr_move_info",{from:mv.from||"",to:mv.to})),window.t("info.more")):"")+
'<div style="margin-top:6px">' + esc(window.t("cs.ov_ghcr_move_vps"))+ "</div>" +
'<div style="margin-top:4px"><code>sed -i "s#' + esc(mv.from||"")+ "#" + esc(mv.to)+ '#" docker-compose.yml && docker compose up -d</code></div>' +
'<div style="margin-top:6px">' + esc(window.t("cs.ov_ghcr_move_hpanel",{to:mv.to}))+ "</div></div>";
}
}
async function ovLoadChangelogSnippet(current){
const cl=document.getElementById("ovVerChangelog");
if(!cl)return;
let d={};
try{d=await(await fetch("/changelog",{cache:"no-store"})).json();}
catch(e){return;}
const fresh=(d.releases||[]).filter(r=> !r.installed).slice(0,3);
if(!fresh.length)return;
cl.style.display="";
cl.innerHTML="<b>" + esc(window.t("cs.upd_whatsnew"))+ "</b><br>" + fresh.map(r=>{
const items=(r.sections||[]).flatMap(s=> s.items||[]).slice(0,4);
return "<div style='margin-top:4px'>v" + esc(r.version)+(r.date?" · " + esc(r.date):"")+ "</div>"
+ "<ul style='margin:2px 0 0 16px;padding:0'>" + items.map(it=> "<li>" + esc(it)+ "</li>").join("")+ "</ul>";
}).join("");
}
const verCheck=document.getElementById("ovVerCheck");
if(verCheck)verCheck.onclick=ovLoadVersion;
const verUpd=document.getElementById("ovVerUpdate");
if(verUpd)verUpd.onclick=async()=>{
if(!confirm(window.t("cs.ov_upd_confirm")))return;
const st=document.getElementById("ovVerStatus");
const rb=document.getElementById("ovVerRollback");
const oldCur=window._ovVerCur||"";
verUpd.disabled=true;
if(rb){rb.style.display="none";rb.innerHTML="";}
renderProgress("preparing",window.t("cs.upd_preparing"));
st.textContent="";

const post=(b)=> fetch("/update",{method:"POST",body:b&&JSON.stringify(b)})
.then((r)=> r.json()).catch(()=>({ok:true,_dropped:true}));
let resp=await post();
if(resp&&resp.packs_conflict&&confirm(resp.error + "\n\n" + window.t("cs.upd_packs_anyway")))resp=await post({accept_packs:true});
if(resp&&resp.ok===false){
verUpd.disabled=false;
renderProgress("preparing","");
document.getElementById("ovVerProgress").style.display="none";
st.innerHTML=WARN_ICON + " " + esc(resp.error||window.t("cs.upd_failed"))+(resp.manual?" " + esc(window.t("cs.upd_run"))+ " <code>" + esc(resp.manual)+ "</code>":"");
return;
}
st.innerHTML=ic("loader",{cls:"ic-spin"})+ " " + esc(window.t("cs.upd_running_now"));
window.__javisUpdating=true;
const t0=Date.now();
let longNote=false;
const poll=setInterval(async()=>{
const waited=Date.now()- t0;
if(waited >=UPD_LONG_MS&&!longNote){
longNote=true;
st.innerHTML=ic("loader",{cls:"ic-spin"})+ " " + esc(window.t("cs.upd_pulling_long"));
}

let s=null;
try{s=await(await fetch("/update/status",{cache:"no-store"})).json();}catch(e){s=null;}
if(s&&s.state&&s.state.phase){
const ph=s.state.phase,res=s.state.result;
const stashNote=s.state.stashed?ic("package")+ " " + window.t("cs.ov_stashed"):"";
renderProgress(ph,stashNote);
if(res==="success"){clearInterval(poll);st.innerHTML=OK_ICON + " " + esc(window.t("cs.upd_done_reload"));setTimeout(_taiLaiKhiSan,1500);return;}
if(res==="rolled_back"){clearInterval(poll);window.__javisUpdating=false;renderProgress("done",stashNote);st.innerHTML="↩ " + esc(window.t("cs.upd_rb_a"))+ " <b>" + esc(window.t("cs.upd_rb_b"))+ "</b>." + _updCause(s.state)+ " " + esc(window.t("cs.upd_see"))+ " <code>update.log</code>.";verUpd.disabled=false;return;}
if(res==="pull_failed"||res==="rollback_failed"||res==="error"){
clearInterval(poll);window.__javisUpdating=false;
const pb=document.getElementById("ovVerProgress");if(pb)pb.style.display="none";
st.innerHTML=WARN_ICON + " " + esc(s.state.error||window.t("cs.upd_err"))+ " " + esc(window.t("cs.upd_see"))+ " <code>update.log</code>.";
verUpd.disabled=false;return;
}
}

try{
const v=await(await fetch("/version",{cache:"no-store"})).json();
const flipOk=(window._ovVerMode==="docker")||!(s&&s.state&&s.state.phase);
if(flipOk&&v&&v.update_available===false&&v.current&&v.current !==oldCur){
clearInterval(poll);st.innerHTML=OK_ICON + " " + esc(window.t("cs.upd_done_reload"));setTimeout(_taiLaiKhiSan,1500);return;
}
}catch(e){}
if(waited >=UPD_WAIT_MS){
clearInterval(poll);window.__javisUpdating=false;
st.innerHTML=WARN_ICON + " " + esc(window.t("cs.upd_timeout"));
if(rb&&window._ovVerMode==="docker"){
const prev=window._ovVerPrev||"";
rb.style.display="";
rb.innerHTML="<b>" + esc(window.t("cs.ov_rb_head"))+ "</b><br>" + esc(window.t("cs.ov_rb_pin"))
+ "<br><code>docker compose pull && docker compose up -d</code>"
+(prev?"<br>" + esc(window.t("cs.ov_rb_img"))+ " <code>git.javisos.com/javis-os:" + esc(prev)+ "</code> " + esc(window.t("cs.upd_pin_b")):"");
}
verUpd.disabled=false;
}
},3000);
};
ovLoadVersion();


async function ovLoadAutostart(){
const sec=document.getElementById("ovAutostartSec");
if(!sec)return;
let j={};
try{j=await(await fetch("/autostart",{cache:"no-store"})).json();}
catch(e){sec.style.display="none";return;}
if(!j.supported){sec.style.display="none";return;}
sec.style.display="";
const on=!!j.enabled;


document.getElementById("ovAutoTag").textContent=
on?(j.ly_do?window.t("cs.ov_auto_broken"):window.t("cs.ov_auto_on")):window.t("cs.ov_auto_off");
const meta=document.getElementById("ovAutoMeta");
meta.innerHTML=on
?esc(window.t("cs.ov_auto_meta_on_a"))+ " <code>localhost:7777</code> " + esc(window.t("cs.ov_auto_meta_on_b"))
:esc(window.t("cs.ov_auto_meta_off"));
if(j.ly_do)meta.innerHTML +='<br><span class="dim">' + WARN_ICON + " " + esc(j.ly_do)+ "</span>";
const btn=document.getElementById("ovAutoToggle");
btn.style.display="";
btn.disabled=false;




const hong=on&&!!j.ly_do;
btn.textContent=window.t(hong?"cs.ov_auto_btn_fix":on?"cs.ov_auto_btn_off":"cs.ov_auto_btn_on");
btn.onclick=async()=>{
btn.disabled=true;
const st=document.getElementById("ovAutoStatus");
st.textContent=window.t("settings.saving");
const fd=new FormData();fd.append("enabled",(on&&!hong)?"0":"1");
let r={};
try{r=await(await fetch("/autostart",{method:"POST",body:fd})).json();}
catch(e){r={ok:false,error:e.message};}
if(r.ok){st.textContent="";ovLoadAutostart();}
else{st.innerHTML=Icons.warn(r.error||window.t("app.err_cap"));btn.disabled=false;}
};
}
ovLoadAutostart();

const btn=document.getElementById("ovGraphToggle");
if(btn)btn.onclick=async()=>{
btn.disabled=true;
const next=!(s.dashboard&&s.dashboard.graph_enabled !==false);
await saveSetting("dashboard",{graph_enabled:next});
graphEnabled=next;
recomputeGraph();
renderOverview(el);
};
const mig=document.getElementById("ovMigrate");
if(mig)mig.onclick=async()=>{
const brain=(window.currentBrainPath?currentBrainPath():"brain");
if(!confirm(window.t("cs.ov_mig_confirm")))return;
mig.disabled=true;mig.textContent=window.t("cs.ov_mig_running");
const fd=new FormData();fd.append("brain",brain);
let r={};
try{r=await(await fetch("/brain/migrate",{method:"POST",body:fd})).json();}catch(e){r={ok:false,error:e.message};}
const res=document.getElementById("ovMigrateResult");
if(r.ok)res.innerHTML=`${OK_ICON} ${(r.moved||[]).length?esc(window.t("cs.ov_mig_moved"))+ " " + esc(r.moved.join(", ")):esc(window.t("cs.ov_mig_nothing"))}` +((r.skipped||[]).length?`<br><span class="dim">${esc(window.t("cs.ov_mig_skipped"))} ${esc(r.skipped.join("; "))}</span>`:"");
else res.innerHTML=WARN_ICON + " " + esc(window.t("app.err_cap"))+ ": " + esc(r.error||window.t("cs.ov_unknown"));
mig.disabled=false;mig.textContent=window.t("cs.ov_migrate_btn");
};
}






const PERM_META={
readonly:{key:"cs.cn_perm_readonly",color:"var(--link-ink)"},
safe:{key:"cs.cn_perm_safe",color:"var(--warn-ink)"},
full:{key:"cs.cn_perm_full",color:"var(--red)"},
};
function iconInner(con){






const src=(con&&con.icon)||"plug";
if(/^(https?:|\/)/.test(src)){
return '<img class="ico-img" src="' + esc(src)+ '" alt="" loading="lazy">';
}
return Icons.has(src)?ic(src):esc(src);
}
async function postJson(url,obj,timeoutMs){


const ctl=timeoutMs?new AbortController():null;
const timer=ctl?setTimeout(()=> ctl.abort(),timeoutMs):null;
try{
const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},
body:JSON.stringify(obj||{}),signal:ctl?ctl.signal:undefined});
return await r.json();
}catch(e){
return{ok:false,error:(ctl&&e&&e.name==="AbortError")
?t("common.timeout",{s:Math.round(timeoutMs / 1000)})
:String(e)};
}finally{if(timer)clearTimeout(timer);}
}
let _connPoll=null;
let _qrCancel=null;
function closeConnModal(){
const m=document.getElementById("connectModal");


if(m){m.classList.remove("open");m.onclick=null;}
if(_connPoll){clearInterval(_connPoll);_connPoll=null;}

if(_qrCancel){const stop=_qrCancel;_qrCancel=null;try{stop();}catch(e){}}
}




function connModal(html,maxw,pkm){
let m=document.getElementById("connectModal");
if(!m){m=document.createElement("div");m.id="connectModal";document.body.appendChild(m);}


m.className="mp-overlay open" +(pkm?" pkm-lop":"");



m.innerHTML='<div class="mp-box' +(pkm?" pkm":"")

+(pkm?'"':'" style="max-width:min(' +(maxw||520)+ 'px, 94vw)"')+ '>'
+(pkm?'<div class="pkm-nam"></div>':"")+ html + '</div>';
m.querySelectorAll('[data-act="close"]').forEach(b=> b.onclick=closeConnModal);





m.onclick=pkm?(e)=>{if(e.target===m)closeConnModal();}:null;
return m;
}
function mHead(title){
return '<div class="mp-head"><div class="mp-title">' + title + '</div><button class="mp-x" data-act="close">' + X_ICON + '</button></div>';
}


window.JavisConnModal={open:connModal,head:mHead,close:closeConnModal};








const ADMIN_CH=[
{key:"telegram",set:"telegram",api:"/telegram",title:"Telegram",
fields:[["token",true,"123456:ABC..."]],allowKey:"chat_id",queue:true},
{key:"zalo",set:"zalo_bot",api:"/zalo-bot",title:"Zalo",
fields:[["token",true,"123456789:abc-xyz"]],allowKey:"chat_id",queue:true},
{key:"lark",set:"lark",api:"/lark",title:"Lark / Feishu",tab:"Lark",guide:"lark",
fields:[["domain","select",["lark","feishu"]],["app_id",false,"cli_a1b2c3..."],["app_secret",true,""]],
allowKey:"allow",queue:true},
{key:"discord",set:"discord",api:"/discord",title:"Discord",guide:"discord",
fields:[["bot_token",true,"MTIz..."]],allowKey:"allow",queue:true},
{key:"slack",set:"slack",api:"/slack",title:"Slack",guide:"slack",
fields:[["bot_token",true,"xoxb-..."],["app_token",true,"xapp-..."]],allowKey:"allow",queue:true},
{key:"whatsapp",set:"whatsapp",api:"/whatsapp",title:"WhatsApp",guide:"whatsapp",
fields:[["phone_number_id",false,"123456789012345"],["access_token",true,"EAA..."],["app_secret",true,""]],
allowKey:"allow",queue:true,webhook:true},
];

const DOC_GUIDE={slack:"29-slack-whatsapp.md",whatsapp:"29-slack-whatsapp.md",
discord:"30-discord-lark.md",lark:"30-discord-lark.md"};
const docGuideUrl=(k)=> "https://git.javisos.com/javis-os/blob/docs/"
+((window.JavisI18n&&window.JavisI18n.lang()==="vi")?"":"en/")+ DOC_GUIDE[k];
const ACH_TAB_KEY="javis.adminChannelTab";

const ACH_PILL={setup:"ach.pill_setup",off:"ach.pill_off",run:"ach.pill_run",
start:"ach.pill_start",err:"ach.pill_err",stop:"ach.pill_stop"};


function achState(def,d){
d=d||{};
const configured=(def.key==="telegram"||def.key==="zalo")?!!d.token_set:!!d.configured;
let state="stop";
if(!configured)state="setup";
else if(!d.enabled)state="off";
else if(d.status==="polling")state="run";
else if(d.status==="starting")state="start";
else if(d.status==="error"||d.status==="conflict")state="err";
return{state,configured,on:!!d.enabled,ids:d.chat_ids||d.allow_ids||[],d};
}


function achLine(def,st){
const d=st.d;
const tr=(k,p)=> esc(window.t(k,p));
let line;
if(st.state==="setup")line=ic("circle",{cls:"ic-dim"})+ " " + tr("ach.st_setup_line");
else if(st.state==="off")line=ic("circle",{cls:"ic-dim"})+ " " + tr("ach.st_off_line");
else if(st.state==="start")line=ic("loader",{cls:"ic-spin"})+ " " + tr("cs.ch_st_starting");
else if(st.state==="err"){
line=WARN_ICON + " " +(d.status==="conflict"
?"409: " + esc(d.last_error||window.t("cs.ch_tg_st_conflict"))+ " " + tr("cs.ch_tg_st_conflict2")
:tr("cs.ch_st_boterr")+ " " + esc(d.last_error||""));
}else if(st.state==="run"){
const n=st.ids.length;

const who=n?tr("cs.ch_n_ids",{count:n}):tr("cs.ch_zl_st_noallow");
line=ic("circle",{cls:"ic-fill ic-ok"})+ " " + tr("ach.st_run_line")
+(d.bot_name?" (" + esc(d.bot_name)+ ")":"")+ " - " + who + ".";
}else line=ic("circle",{cls:"ic-dim"})+ " " + tr("cs.ch_st_stopped");

if(d.loi_danh_tinh&&d.loi_danh_tinh !==d.last_error)line +="<br>" + WARN_ICON + " " + esc(d.loi_danh_tinh);
else if(st.state !=="err"&&d.last_error&&st.on)line +="<br>" + WARN_ICON + " " + esc(d.last_error);
return line;
}

async function achFetch(def){
try{return await(await fetch(def.api + "/status")).json();}catch(e){return null;}
}

async function renderChannels(el){
el.innerHTML=`<div class="pg-loading pg-page">${esc(t("common.loading"))}</div>`;
let cur="";
try{cur=localStorage.getItem(ACH_TAB_KEY)||"";}catch(e){}
const state={},reads={};
const settings=freshSettings();
for(const def of ADMIN_CH){
reads[def.key]=achFetch(def).then(data=>{
const status=state[def.key]=achState(def,data);
const dot=el.querySelector(`#ach-tab-${def.key} .ach-dot`);
if(dot)dot.className="ach-dot st-" + status.state;
});
}
const saved=ADMIN_CH.some(c=> c.key===cur);
const[s]=await Promise.all([settings,saved?reads[cur]:Promise.all(Object.values(reads))]);
if(!el.isConnected)return;
if(!saved){

const live=ADMIN_CH.find(c=>["run","err","start"].includes(state[c.key].state));
cur=live?live.key:"telegram";
}
el.innerHTML=`
      <div class="ach">
        <div class="ach-intro">${infoPair(`${esc(window.t("ach.intro"))} <a href="#" data-ach-go="chatbots">${esc(window.t("ach.intro_link"))} →</a>`)}</div>
        <div class="ach-tabs" role="tablist" aria-label="${esc(t("page.channels.title"))}">
          ${ADMIN_CH.map(c=> `<button type="button" role="tab" id="ach-tab-${c.key}" data-ach-tab="${c.key}"
            aria-controls="ach-panel" aria-selected="${c.key===cur}" tabindex="${c.key===cur?0:-1}">
            ${Icons.kenh(c.key,{size:"18px"})}<span>${esc(c.tab||c.title)}</span><i class="ach-dot st-${state[c.key]?.state||"pending"}" aria-hidden="true"></i></button>`).join("")}
        </div>
        <section id="ach-panel" class="ach-panel" role="tabpanel" tabindex="0"></section>
        <div class="ach-opt"><label for="achTrace"><input type="checkbox" id="achTrace"${(s.chat||{}).tool_trace===true?" checked":""}> ${esc(t("ach.tool_trace"))}</label>${infoBtn()}</div>
        ${infoBody(esc(t("ach.tool_trace_h")))}
      </div>`;
el.querySelector("#achTrace").onchange=async(e)=>{
const c=e.target,ok=(await saveSetting("chat",{tool_trace:c.checked})).ok;
if(!ok)c.checked=!c.checked;
toast(t(ok?"ach.tool_trace_saved":"ach.tool_trace_fail"),!ok);
};
const go=el.querySelector("[data-ach-go]");
if(go)go.onclick=(e)=>{e.preventDefault();navigateTo("chatbots");};
const keys=ADMIN_CH.map(c=> c.key);
const panel=el.querySelector("#ach-panel");
const select=(key,focus)=>{
cur=key;
try{localStorage.setItem(ACH_TAB_KEY,key);}catch(e){}
el.querySelectorAll("[data-ach-tab]").forEach(b=>{
const on=b.dataset.achTab===key;
b.setAttribute("aria-selected",String(on));
b.tabIndex=on?0:-1;
if(on&&focus){b.focus({preventScroll:true});b.scrollIntoView({block:"nearest",inline:"nearest"});}




if(on&&!focus){
const bar=b.parentElement;
const reveal=()=>{
if(!bar.clientWidth)return false;
const off=b.getBoundingClientRect().left - bar.getBoundingClientRect().left;
if(off < 0||off + b.offsetWidth > bar.clientWidth)bar.scrollLeft +=off - 12;
return true;
};
if(!reveal()&&window.ResizeObserver){
const ro=new ResizeObserver(()=>{if(reveal())ro.disconnect();});
ro.observe(bar);
}
}
});
panel.setAttribute("aria-labelledby","ach-tab-" + key);
const draw=()=> achPanel(panel,ADMIN_CH.find(c=> c.key===key),s,state,el);
if(state[key])draw();
else{
panel.textContent=t("common.loading");
reads[key].then(()=>{if(cur===key&&el.isConnected)draw();});
}
};
el.querySelectorAll("[data-ach-tab]").forEach(btn=>{
btn.onclick=()=> select(btn.dataset.achTab,true);
btn.onkeydown=e=>{
const i=keys.indexOf(btn.dataset.achTab);
const next=e.key==="ArrowRight"?(i + 1)%keys.length
:e.key==="ArrowLeft"?(i + keys.length - 1)%keys.length
:e.key==="Home"?0:e.key==="End"?keys.length - 1:-1;
if(next >=0){e.preventDefault();select(keys[next],true);}
};
});
select(cur,false);
}

function achPanel(panel,def,s,stateMap,root){
const c=s[def.set]||{};
const st=stateMap[def.key];
const id=(f)=> `ach_${def.key}_${f}`;
const tr=(k,p)=> esc(window.t(k,p));
const lbl=(f)=> window.t(`ach.${def.key}_${f}`);
const fields=def.fields.map(([f,kind,ph])=>{
if(kind==="select"){
const v=c[f]||ph[0];
return `<label class="js-lbl" for="${id(f)}">${esc(lbl(f))}</label>
          <select class="js-input" id="${id(f)}">${ph.map(o=> `<option value="${o}" ${o===v?"selected":""}>${esc(window.t(`ach.${def.key}_${f}_${o}`))}</option>`).join("")}</select>`;
}
const secret=kind===true;
const isSet=secret&&!!(c[f + "_set"]||(f==="token"&&c.token_set));
const val=secret?"":esc(c[f]||"");
const pholder=esc(isSet?window.t("ach.secret_keep"):ph);
return `<label class="js-lbl" for="${id(f)}">${esc(lbl(f))}${isSet?' <span class="ach-saved">' + ic("check")+ " " + tr("ach.saved_badge")+ "</span>":""}</label>
        <input class="js-input" id="${id(f)}" ${secret?SECRET_ATTRS:'type="text" autocomplete="off" spellcheck="false"'} value="${val}" placeholder="${pholder}">`;
}).join("");
const guideLink=DOC_GUIDE[def.guide]
?` <a href="${docGuideUrl(def.guide)}" target="_blank" rel="noopener">${tr("cs.oc_guide_link")} ↗</a>`:"";
const allowVal=def.allowKey==="chat_id"?(c.chat_id||""):(c.allow||"");
panel.innerHTML=`
      <div class="ach-card">
        <div class="ach-head">
          <div class="ach-name">${Icons.kenh(def.key,{size:"26px"})}<b>${esc(def.title)}</b>${infoBtn()}
            <span class="ach-pill st-${st.state}" id="${id("pill")}">${esc(window.t(ACH_PILL[st.state]))}</span></div>
          <label class="ach-switch" title="${tr("ach.switch_title")}">
            <input type="checkbox" role="switch" id="${id("on")}" ${st.on?"checked":""}>
            <span class="ach-track" aria-hidden="true"></span>
            <span class="ach-sw-lbl">${tr("ach.switch_label")}</span>
          </label>
        </div>
        <div class="ach-status" id="${id("status")}" role="status">${achLine(def,st)}</div>
        ${infoBody(tr(`ach.${def.key}_intro`))}

        <div class="ach-step">
          <h4><span class="ach-num">1</span>${tr("ach.step_connect")}${infoBtn()}</h4>
          ${infoBody(tr(`ach.${def.key}_guide`)+ guideLink)}
          ${fields}
          ${def.webhook?`<div class="ach-hook" id="${id("hook")}"></div>`:""}
        </div>

        <div class="ach-step">
          <h4><span class="ach-num">2</span>${tr("ach.step_who")}${infoBtn()}</h4>
          ${infoBody(tr(`ach.${def.key}_who`))}
          <label class="js-lbl" for="${id("allow")}">${esc(lbl("allow"))}</label>
          <input class="js-input" id="${id("allow")}" value="${esc(allowVal)}" placeholder="${esc(window.t(`ach.${def.key}_allow_ph`))}" autocomplete="off" spellcheck="false">
          ${def.key==="telegram"?`<label class="js-lbl" for="${id("owner")}">${tr("ach.telegram_owner")}${infoBtn()}</label>
          <select class="js-input" id="${id("owner")}">${[""].concat(String(allowVal||"").split(/[\s,]+/).filter(Boolean)).map(v=>
`<option value="${esc(v)}" ${v===(c.owner_chat_id||"")?"selected":""}>${esc(v||window.t("ach.telegram_owner_auto"))}</option>`).join("")}</select>
          ${infoBody(tr("ach.telegram_owner_hint"))}`:""}
          <div id="${id("cho")}"></div>
        </div>

        <div class="ach-actions">
          <button class="gcard-btn ghost" id="${id("test")}">${tr("cs.ch_send_test")}</button>
          <button class="gcard-btn ach-primary" id="${id("save")}">${tr(st.on?"ach.save_on":"ach.save_off")}</button>
        </div>
        <div class="ach-msg" id="${id("msg")}" role="status"></div>
      </div>`;

const $id=(f)=> document.getElementById(id(f));
const msg=$id("msg");
const sw=$id("on");

function paint(stNew){
stateMap[def.key]=stNew;
const pill=$id("pill");
if(!pill)return;
pill.className="ach-pill st-" + stNew.state;
pill.textContent=window.t(ACH_PILL[stNew.state]);
$id("status").innerHTML=achLine(def,stNew);
sw.checked=stNew.on;
$id("save").textContent=window.t(stNew.on?"ach.save_on":"ach.save_off");

const test=$id("test");
test.disabled=stNew.state !=="run";
test.title=test.disabled?window.t("ach.test_need_run"):"";
const dot=root.querySelector(`#ach-tab-${def.key} .ach-dot`);
if(dot)dot.className="ach-dot st-" + stNew.state;

const cho=$id("cho");
const q=(def.queue&&stNew.d.cho)||[];
cho.innerHTML=q.length
?'<div class="ach-queue"><b>' + tr("cs.ch_zl_wait_head")+ "</b>" +
q.map(g=> `<div class="zl-cho" data-cid="${esc(g.chat_id)}">
              <div><b>${esc(g.ten||g.chat_id)}</b> <span class="dim">${tr("cs.ch_zl_code")} ${esc(g.ma)}</span></div>
              <div class="dim">${tr("cs.ch_zl_sent_n",{count:Number(g.lan)||1})} ${tr("cs.ch_zl_verify")}</div>
              <div class="js-actions"><button class="gcard-btn zl-ok">${tr("cs.ch_zl_allow")}</button><button class="gcard-btn ghost zl-bo">${tr("cs.ch_zl_skip")}</button></div>
            </div>`).join("")+ "</div>"
:"";
cho.querySelectorAll(".zl-cho").forEach(n=>{
const cid=n.dataset.cid;
const send=async(on)=>{
const f=new FormData();f.append("chat_id",cid);f.append("on",on?"1":"0");
try{await fetch(def.api + "/allow",{method:"POST",body:f});}catch(e){}
const inp=$id("allow");
if(on&&inp)inp.value=inp.value?inp.value + ", " + cid:cid;
refresh();
};
n.querySelector(".zl-ok").onclick=()=> send(true);
n.querySelector(".zl-bo").onclick=()=> send(false);
});
const hook=$id("hook");
const d=stNew.d;
if(hook&&d.webhook_url){
hook.innerHTML=`<b>${tr("cs.oc_wa_hook_url")}</b> <code>${esc(d.webhook_url)}</code><br>`
+ `<b>${tr("cs.oc_wa_hook_token")}</b> <code>${esc(d.verify_token||"")}</code><br>`
+ tr("cs.oc_wa_hook_field")
+(d.https?"":"<br>" + WARN_ICON + " " + tr("cs.oc_wa_need_https"));
}
}

async function refresh(){
const d=await achFetch(def);
if(!d)return;
const stNew=achState(def,d);
paint(stNew);


if(msg.dataset.cho==="1"&&stNew.state !=="start"){msg.textContent="";msg.dataset.cho="";}
}
paint(st);


function collect(){
const data={};
def.fields.forEach(([f,kind])=>{
const v=$id(f).value.trim();
if(v||kind !==true)data[f]=v;
});
data[def.allowKey]=$id("allow").value.trim();

if(def.key==="telegram"&&$id("owner"))data.owner_chat_id=$id("owner").value.trim();
return data;
}

function missingField(data){
for(const[f,kind]of def.fields){
if(kind==="select")continue;
const saved=kind===true&&!!(c[f + "_set"]||(f==="token"&&c.token_set));
if(!data[f]&&!saved&&!(kind===false&&c[f]))return f;
}
return "";
}

$id("save").onclick=async()=>{
const data=collect();
const miss=missingField(data);
if(miss){
msg.innerHTML=WARN_ICON + " " + tr("ach.need_field",{field:lbl(miss)});
$id(miss).focus();
return;
}
data.enabled=true;
msg.textContent=window.t("settings.saving");
const r=await saveSetting(def.set,data);
if(!r.ok){msg.innerHTML=WARN_ICON + " " + tr("cs.ch_save_err");return;}

def.fields.forEach(([f,kind])=>{if(kind===true&&data[f]){c[f + "_set"]=true;if(f==="token")c.token_set=true;$id(f).value="";$id(f).placeholder=window.t("ach.secret_keep");}});
msg.innerHTML=OK_ICON + " " + tr("cs.ch_saved_starting");
msg.dataset.cho="1";
paint(achState(def,Object.assign({},stateMap[def.key].d,{enabled:true,status:"starting",
token_set:true,configured:true})));
setTimeout(refresh,1800);
setTimeout(refresh,5000);
};

sw.onchange=async()=>{
const want=sw.checked;
if(want&&!stateMap[def.key].configured){
sw.checked=false;
msg.innerHTML=WARN_ICON + " " + tr("ach.need_connect_first");
const first=def.fields.find(([,k])=> k !=="select");
if(first)$id(first[0]).focus();
return;
}
sw.disabled=true;
msg.textContent=window.t("settings.saving");
const r=await saveSetting(def.set,{enabled:want});
sw.disabled=false;
if(!r.ok){sw.checked=!want;msg.innerHTML=WARN_ICON + " " + tr("cs.ch_save_err");return;}
msg.innerHTML=OK_ICON + " " + tr(want?"ach.turned_on":"ach.turned_off");
msg.dataset.cho=want?"1":"";
paint(achState(def,Object.assign({},stateMap[def.key].d,{enabled:want,status:want?"starting":"stopped"})));
setTimeout(refresh,1800);
};

$id("test").onclick=async()=>{
msg.textContent=window.t("cs.ch_sending_test");
try{
const r=await(await fetch(def.api + "/test",{method:"POST"})).json();
msg.innerHTML=r.ok
?(r.total > 1?`${OK_ICON} ${tr("cs.ch_test_sent_n",{sent:Number(r.sent)||0,tong:Number(r.total)||0})}` +(r.error?" " + tr("app.err_cap")+ ": " + esc(r.error):""):OK_ICON + " " + tr("cs.ch_test_sent"))
:Icons.warn(r.error||window.t("cs.ch_no_bot_cfg"));
}catch(e){msg.innerHTML=WARN_ICON + " " + tr("cs.ch_net_err");}
};
}





async function renderForgot(box){
if(!box)return;
let h={};
try{h=await(await fetch("/auth/reset-help")).json();}catch(e){h={};}
if(!document.body.contains(box))return;
const label=t("cs.ac_forgot");
const file=h.file||"";
const J=window.JavisInfo||{pair:(html)=> '<div class="info-body">' + html + "</div>"};
const li=(k,p)=> "<li>" + esc(t(k,p))+ "</li>";
if(h.can_open){
box.innerHTML=`<div class="ac-forgot-row"><button type="button" class="ac-forgot-btn" id="acForgotOpen">${ic("folder-open")}<span>${esc(label)}</span></button>${infoBtn()}</div>`
+ infoBody("<ol class=\"ac-forgot-steps\">" + li("cs.ac_forgot_desk1",{file})+ li("cs.ac_forgot_desk2")+ li("cs.ac_forgot_desk3")+ "</ol>")
+ '<div class="gcard-meta" id="acForgotStatus" role="status"></div>';
const st=document.getElementById("acForgotStatus");
document.getElementById("acForgotOpen").onclick=async()=>{
st.textContent=t("common.loading");
try{
const r=await(await fetch("/auth/reset-help/open",{method:"POST"})).json();
st.innerHTML=r.ok?OK_ICON + " " + esc(t("cs.ac_forgot_opened",{file:r.file||file}))
:Icons.warn(r.error||t("cs.ac_err_dot"));
}catch(e){st.innerHTML=WARN_ICON + " " + esc(t("cs.ch_net_err"));}
};
return;
}
const steps=h.kind==="docker"
?J.pair("<ol class=\"ac-forgot-steps\">" + li("cs.ac_forgot_docker1")+ li("cs.ac_forgot_docker2")+ li("cs.ac_forgot_docker3")+ "</ol>",label)
:h.kind==="linux"
?J.pair("<ol class=\"ac-forgot-steps\">" + li("cs.ac_forgot_linux1")+ li("cs.ac_forgot_linux2")+ li("cs.ac_forgot_linux3")+ "</ol>",label)
:J.pair("<ol class=\"ac-forgot-steps\">" + li("cs.ac_forgot_far1",{file})+ li("cs.ac_forgot_desk2")+ li("cs.ac_forgot_desk3")+ "</ol>",label);
box.innerHTML='<div class="ac-forgot-row">' + steps + "</div>";
}


async function renderAccount(el){
el.innerHTML=`<div class="pg-loading pg-page">${esc(t("common.loading"))}</div>`;


const who=window.JavisAccount?await window.JavisAccount.ready:null;
if(who&&who.member){
const gen=_renderGen;
if(window.JavisNapCham)await window.JavisNapCham.cho("account");
if(gen !==_renderGen)return;
if(window.JavisMemberAccount){

window.JavisMemberAccount.addRow({
id:"menu-order",onClick:openMenuOrder,
html:()=> '<span class="ma-ico">' + ic("menu")+ '</span><span class="ma-t">' + esc(t("menu_order.title"))+
'</span><span class="ma-chev">' + ic("chevron-right")+ "</span>",
});
return window.JavisMemberAccount.render(el);
}
el.innerHTML=placeholder("account",window.t("cs.mod_not_ready",{ten:"member-account.js"}));
return;
}
const s=await freshSettings();
const auth=s.auth||{};

let acTab="account";
try{if(localStorage.getItem(AC_TAB_KEY)==="security")acTab="security";}catch(e){}
el.innerHTML=`
      <div class="ach ac-page">
      <div class="ach-tabs tabs-top" role="tablist" aria-label="${esc(t("page.account.label"))}">
        <button type="button" role="tab" data-ac-tab="account" aria-controls="acPanelAccount" aria-selected="${acTab==="account"}" tabindex="${acTab==="account"?0:-1}">${ic("user")}<span>${esc(t("sec.tab_account"))}</span></button>
        <button type="button" role="tab" data-ac-tab="security" aria-controls="acPanelSecurity" aria-selected="${acTab==="security"}" tabindex="${acTab==="security"?0:-1}">${ic("shield")}<span>${esc(t("sec.tab_security"))}</span><i class="ach-dot" id="secTabDot" aria-hidden="true"></i></button>
      </div>
      <div id="acPanelAccount" role="tabpanel" ${acTab==="account"?"":"hidden"}>
      <div class="cview-section"><div class="ac-pp" id="acProfile"></div></div>
      <div class="cview-section">
        <h3>Workspace</h3>
        <div class="gcard" style="max-width:560px">
          <label class="js-lbl">${esc(window.t("cs.ac_ws_name"))}</label>
          <input class="js-input" id="acWs" value="${esc(s.workspace_name||"Javis OS")}">
          <button class="gcard-btn" id="acWsSave">${esc(window.t("common.save"))}</button>
          <div class="gcard-meta" id="acWsStatus"></div>
        </div>
      </div>
      <div class="cview-section">
        <h3>${esc(window.t("cs.ac_login_head"))}</h3>
        <div class="gcard" style="max-width:560px">
          <div class="gcard-meta" id="acAuthMeta">${auth.has_password?ic("lock")+ " " + esc(window.t("cs.ac_pw_set"))+ " <b>" + esc(auth.username||"admin")+ "</b>":esc(window.t("cs.ac_pw_none"))}</div>
          <form class="cred-form" onsubmit="return false">
          <label class="js-lbl">${esc(window.t("common.account"))}</label><input class="js-input" id="acUser" value="${esc(auth.username||"")}" placeholder="${esc(window.t("cs.ac_user_ph"))}" autocomplete="username">
          ${auth.has_password?'<label class="js-lbl">' + esc(window.t("cs.ac_cur_pw"))+ '</label><input class="js-input" id="acCur" type="password" placeholder="' + esc(window.t("cs.ac_cur_pw_ph"))+ '" autocomplete="current-password">':""}
          <label class="js-lbl">${esc(window.t(auth.has_password?"cs.ac_new_pw":"cs.ac_pw"))}</label><input class="js-input" id="acPass" type="password" autocomplete="new-password" placeholder="${esc(window.t(auth.has_password?"cs.ac_new_pw_ph":"cs.ac_pw_ph"))}">
          <label class="js-lbl">${esc(window.t(auth.has_password?"cs.ac_new_pw2":"cs.ac_pw2"))}</label><input class="js-input" id="acPass2" type="password" autocomplete="new-password" placeholder="${esc(window.t("cs.ac_pw2_ph"))}">
          </form>
          <div class="js-actions">
            <button class="gcard-btn" id="acSave">${esc(window.t(auth.has_password?"cs.ac_change_pw":"cs.ac_set_pw"))}</button>
            ${auth.has_password?'<button class="gcard-btn ghost" id="acLogout">' + esc(window.t("cs.ac_logout"))+ '</button><button class="gcard-btn ghost" id="acDisable">' + esc(window.t("cs.ac_disable"))+ '</button>':""}
          </div>
          <div class="gcard-meta" id="acStatus"></div>
          ${auth.has_password?'<div class="ac-forgot" id="acForgot"></div>':""}
        </div>
      </div>
      </div>
      <div id="acPanelSecurity" role="tabpanel" ${acTab==="security"?"":"hidden"}>
        <div class="cview-section">
          <div class="gcard sec-card" style="max-width:560px" id="secOverview"><div class="gcard-meta pg-loading">${esc(t("common.loading"))}</div></div>
        </div>
        ${auth.has_password?`
        <div class="cview-section">
          <h3>${esc(window.t("cs.ac_2fa_head"))} <span style="opacity:.5">${esc(window.t("cs.ac_2fa_sub"))}</span></h3>
          <div class="gcard tfa-card" style="max-width:560px" id="tfaCard">
            <div class="gcard-meta" id="tfaHead">${esc(window.t("settings.checking"))}</div>
            <div id="tfaBody"></div>
            <div class="gcard-meta" id="tfaStatus"></div>
          </div>
        </div>`:""}
        <div class="cview-section">
          <h3 id="secDevHead">${esc(t("sec.devices_head"))}${infoBtn()}</h3>
          ${infoBody(esc(t("sec.devices_info")))}
          <div class="gcard" style="max-width:560px">
            <div id="secSessions" class="sec-list"></div>
            <div class="js-actions"><button class="gcard-btn ghost" id="secRevokeOthers">${esc(t("sec.revoke_others"))}</button></div>
            <div class="gcard-meta" id="secSessStatus"></div>
          </div>
        </div>
        <div class="cview-section">
          <h3>${esc(t("sec.log_head"))}${infoBtn()}</h3>
          ${infoBody(esc(t("sec.log_info")))}
          <div class="gcard" style="max-width:560px">
            <div class="sec-filters" role="group" aria-label="${esc(t("sec.log_head"))}">
              ${[["all",t("sec.filter_all")],["login",t("sec.filter_login")],["change",t("sec.filter_change")],["warn",t("sec.filter_warn")]].map(([f,label])=> `<button type="button" class="sec-chip" data-sec-filter="${f}" aria-pressed="${f==="all"}">${esc(label)}</button>`).join("")}
            </div>
            <div id="secLog" class="sec-list"></div>
          </div>
        </div>
      </div>
      </div>`;
el.querySelectorAll("[data-ac-tab]").forEach(b=>{
b.onclick=()=>{
const key=b.dataset.acTab;
try{localStorage.setItem(AC_TAB_KEY,key);}catch(e){}
el.querySelectorAll("[data-ac-tab]").forEach(x=>{
const on=x.dataset.acTab===key;
x.setAttribute("aria-selected",String(on));
x.tabIndex=on?0:-1;
});
document.getElementById("acPanelAccount").hidden=key !=="account";
document.getElementById("acPanelSecurity").hidden=key !=="security";
if(key==="security")renderSecurity();
};
});
renderSecurity();
renderForgot(document.getElementById("acForgot"));

if(window.JavisNapCham)window.JavisNapCham.goi("account",()=> window.JavisProfilePicture.render(
document.getElementById("acProfile"),{name:auth.username||s.workspace_name||"",role:t("pp.role_owner"),fresh:true})).catch(()=>{});
const wsStatus=document.getElementById("acWsStatus");
document.getElementById("acWsSave").onclick=async()=>{
wsStatus.textContent=window.t("settings.saving");
const r=await saveSetting("general",{workspace_name:document.getElementById("acWs").value.trim()});
wsStatus.innerHTML=r.ok?OK_ICON + " " + esc(window.t("cs.ac_saved")):WARN_ICON + " " + esc(window.t("cs.ac_err_dot"));
const wn=document.getElementById("workspaceName");if(wn)wn.textContent=document.getElementById("acWs").value.trim()||"Javis OS";
};
const acStatus=document.getElementById("acStatus");



document.getElementById("acSave").onclick=async()=>{
const user=document.getElementById("acUser").value.trim()||"admin";
const pass=document.getElementById("acPass").value;

const pass2=document.getElementById("acPass2").value;
const curEl=document.getElementById("acCur");
if(auth.has_password){
const cur=curEl?curEl.value:"";
if(!cur){acStatus.innerHTML=WARN_ICON + " " + esc(window.t("cs.ac_need_cur"));return;}
if(pass&&pass.length < 8){acStatus.innerHTML=WARN_ICON + " " + esc(window.t("cs.ac_pw_min_new"));return;}
if(pass !==pass2){acStatus.innerHTML=WARN_ICON + " " + esc(window.t("cs.ac_pw_mismatch"));return;}
if(!pass&&user===(auth.username||"")){acStatus.innerHTML=WARN_ICON + " " + esc(window.t("cs.ac_nochange"));return;}
acStatus.textContent=window.t("settings.saving");
const fd=new FormData();
fd.append("current_password",cur);fd.append("username",user);
if(pass)fd.append("password",pass);
try{
const r=await(await fetch("/auth/password",{method:"POST",body:fd})).json();
if(!r.ok){acStatus.innerHTML=Icons.warn(r.error||window.t("cs.ac_err_dot"));return;}


auth.username=r.username||user;
if(curEl)curEl.value="";
document.getElementById("acPass").value="";
document.getElementById("acPass2").value="";
document.getElementById("acUser").value=auth.username;
const meta=document.getElementById("acAuthMeta");
if(meta)meta.innerHTML=ic("lock")+ " " + esc(window.t("cs.ac_pw_set"))+ " <b>" + esc(auth.username)+ "</b>";
acStatus.innerHTML=OK_ICON + " " + esc(window.t(pass?"cs.ac_pw_changed":"cs.ac_user_changed"));
}catch(e){acStatus.innerHTML=WARN_ICON + " " + esc(window.t("cs.ch_net_err"));}
return;
}
if(!pass||pass.length < 8){acStatus.innerHTML=WARN_ICON + " " + esc(window.t("cs.ac_pw_min"));return;}
if(pass !==pass2){acStatus.innerHTML=WARN_ICON + " " + esc(window.t("cs.ac_pw_mismatch"));return;}
acStatus.textContent=window.t("settings.saving");

const fd=new FormData();fd.append("username",user);fd.append("password",pass);
try{const r=await(await fetch("/auth/setup",{method:"POST",body:fd})).json();acStatus.innerHTML=r.ok?OK_ICON + " " + esc(window.t("cs.ac_saved_acc")):Icons.warn(r.error||window.t("cs.ac_err_dot"));if(r.ok)renderAccount(el);}
catch(e){acStatus.innerHTML=WARN_ICON + " " + esc(window.t("cs.ch_net_err"));}
};
const lo=document.getElementById("acLogout");
if(lo)lo.onclick=async()=>{
await fetch("/auth/logout",{method:"POST"});


try{const kept=window.JavisChatCache;if(kept)await(kept.leave?kept.leave():kept.clear());}catch(e){}
location.reload();
};
const dis=document.getElementById("acDisable");


if(dis){
fetch("/auth/status").then(r=> r.json()).then(a=>{if(a.require_login)dis.hidden=true;}).catch(()=>{});
dis.onclick=async()=>{
const curEl=document.getElementById("acCur");
if(!window.__javisDisableLogin){acStatus.innerHTML=Icons.warn(window.t("cs.ac_err_dot"));return;}
const r=await window.__javisDisableLogin(curEl?curEl.value:"");
if(r.ok){renderAccount(el);return;}
if(r.error)acStatus.innerHTML=Icons.warn(r.error);
};
}
renderTfa(el);
}




const AC_TAB_KEY="javis.account.tab";
const SEC_EVENT_GROUP={
login_ok:"login",login_new_network:"login",login_fail:"login",login_2fa_fail:"login",
login_recovery_code:"login",login_locked:"login",login_rush:"login",logout:"login",sessions_revoked:"login",
setup:"change",username_changed:"change",password_changed:"change","2fa_enabled":"change",
"2fa_disabled":"change","2fa_recovery_regenerated":"change",token_created:"change",token_revoked:"change",
login_disabled:"change",env_account_created:"change",env_account_reset:"change",env_2fa_reset:"change",
auth_changed_outside:"change",agent_secret_blocked:"change",setup_blocked:"change",
account_clear_blocked:"change",github_connected:"change",github_changed:"change",github_disconnected:"change",
};
let _secFilter="all";

function secDevice(ua){
ua=String(ua||"");
if(!ua)return t("sec.dev_unknown");
const has=(k)=> ua.toLowerCase().includes(k.toLowerCase());
const br=[["Edg/","Edge"],["OPR/","Opera"],["Zalo","Zalo"],["Chrome/","Chrome"],["Firefox/","Firefox"],
["Safari/","Safari"],["curl/","curl"],["python","Python"]].find(([k])=> has(k));
const os=[["iPhone","iPhone"],["iPad","iPad"],["Android","Android"],["Windows","Windows"],
["Mac OS","macOS"],["Linux","Linux"]].find(([k])=> ua.includes(k));
return[br&&br[1],os&&os[1]].filter(Boolean).join(" · ")||ua.slice(0,40);
}
const secWhen=(ts)=>{
if(!(Number(ts)> 0))return "";
const d=new Date(Number(ts)*1000);
const other=d.getFullYear()!==new Date().getFullYear();
if(String(LOC()).startsWith("vi")){
const p2=(n)=> String(n).padStart(2,"0");
return `${p2(d.getHours())}:${p2(d.getMinutes())} ${p2(d.getDate())}/${p2(d.getMonth()+ 1)}${other?"/" + d.getFullYear():""}`;
}
const o={day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"};
if(other)o.year="numeric";
return d.toLocaleString(LOC(),o);
};

const SEC_DETAIL={
"unknown username":"sec.d_unknown_user","wrong password":"sec.d_wrong_pw","password":"sec.d_pw",
"password+2fa":"sec.d_pw_2fa","setup":"sec.d_setup",
};
const secDetail=(v)=>(SEC_DETAIL[v]?t(SEC_DETAIL[v]):(v||""));

async function renderSecurity(){
const box=document.getElementById("secOverview");
if(!box)return;
let d;
try{d=await(await fetch("/auth/security")).json();}
catch(e){box.innerHTML=`<div class="gcard-meta">${WARN_ICON} ${esc(t("cs.ch_net_err"))}</div>`;return;}
if(!d||!d.ok){box.innerHTML=`<div class="gcard-meta">${WARN_ICON} ${esc((d&&d.error)||t("sec.read_err"))}</div>`;return;}
const rows=[];
const row=(ok,label,value)=> rows.push(`<div class="sec-row ${ok===false?"sec-bad":ok===null?"sec-warn":""}">
      <span class="sec-ico">${ok===false?WARN_ICON:ok===null?ic("triangle-alert"):OK_ICON}</span>
      <span class="sec-lbl">${esc(label)}</span><span class="sec-val">${value}</span></div>`);
if(d.outside_change)row(false,t("sec.ov_outside"),esc(secWhen(d.outside_change.ts)));
if(!d.has_password)row(false,t("sec.ov_password"),esc(t("sec.ov_password_none")));
row(d.totp_broken?false:d.totp_enabled?true:(d.public?false:null),t("sec.ov_2fa"),
esc(t(d.totp_broken?"sec.ov_2fa_broken":d.totp_enabled?"sec.ov_on":"sec.ov_off")));
const ss=d.sessions||[];
row(true,t("sec.ov_devices"),`<b>${ss.length}</b>`);
const last=d.last_login;
row(true,t("sec.ov_last"),last?esc([secWhen(last.ts),last.ip,secDevice(last.ua)].filter(Boolean).join(" · ")):esc(t("sec.none")));
row(d.fails_7d > 0?null:true,t("sec.ov_fails"),`<b>${Number(d.fails_7d||0)}</b>`);
row(true,t("sec.ov_tokens"),`<b>${Number(d.tokens||0)}</b>`);
if(d.env_password_set)row(null,t("sec.ov_env_pw"),esc(t("sec.ov_env_pw_v")));
if(d.reset_2fa_env_set)row(null,t("sec.ov_env_reset"),esc(t("sec.ov_env_reset_v")));
box.innerHTML=rows.join("")+ `<div class="gcard-meta">${infoPair(esc(t("sec.ov_info")))}</div>`;
const dot=document.getElementById("secTabDot");
const bad=!!d.outside_change||d.totp_broken||(d.public&&!d.totp_enabled);
if(dot)dot.className="ach-dot " +(bad?"st-err":d.totp_enabled?"st-run":"st-start");


const sb=document.getElementById("secSessions");
if(sb){
sb.innerHTML=ss.length?ss.map(x=> `<div class="sec-item">
          <div class="sec-item-main"><b>${esc(secDevice(x.ua))}</b>${x.current?` <span class="sec-tag">${esc(t("sec.this_device"))}</span>`:""}${x.remember===false?` <span class="sec-tag">${esc(t("sec.not_remembered"))}</span>`:""}
            <span class="sec-meta">${esc([x.last_ip||x.ip,t("sec.last_active")+ " " + secWhen(x.last),t("sec.signed_in")+ " " + secWhen(x.created)].filter(Boolean).join(" · "))}</span></div>
          ${x.current?"":`<button class="gcard-btn ghost sec-end" data-id="${esc(x.id)}">${esc(t("sec.end_one"))}</button>`}
        </div>`).join(""):`<div class="gcard-meta">${esc(t("sec.no_devices"))}</div>`;
sb.querySelectorAll(".sec-end").forEach(b=>{
b.onclick=async()=>{
const fd=new FormData();fd.append("id",b.dataset.id||"");
try{await fetch("/auth/sessions/revoke",{method:"POST",body:fd});}catch(e){}
renderSecurity();
};
});
}
const ro=document.getElementById("secRevokeOthers");
if(ro){
ro.disabled=ss.filter(x=> !x.current).length===0;
ro.onclick=async()=>{
if(!confirm(t("sec.revoke_others_confirm")))return;
const st=document.getElementById("secSessStatus");
const fd=new FormData();fd.append("others","1");
try{
const r=await(await fetch("/auth/sessions/revoke",{method:"POST",body:fd})).json();
if(st)st.innerHTML=r.ok?OK_ICON + " " + esc(t("sec.revoked_n",{n:Number(r.ended||0)})):Icons.warn(r.error||t("cs.ac_err_dot"));
}catch(e){if(st)st.innerHTML=WARN_ICON + " " + esc(t("cs.ch_net_err"));}
renderSecurity();
};
}


const paintLog=()=>{
const lb=document.getElementById("secLog");
if(!lb)return;
const evs=(d.events||[]).filter(e=> _secFilter==="all"
||(_secFilter==="warn"?e.level !=="info":SEC_EVENT_GROUP[e.event]===_secFilter));
lb.innerHTML=evs.length?evs.slice(0,100).map(e=>{
const key="sec.ev." + e.event;
const name=t(key)===key?e.event:t(key);
const meta=[secWhen(e.ts),e.ip,e.ua?secDevice(e.ua):"",e.user,secDetail(e.detail)].filter(Boolean).join(" · ");
return `<div class="sec-item sec-lv-${esc(e.level||"info")}">
          <div class="sec-item-main"><b>${e.level==="info"?"":WARN_ICON + " "}${esc(name)}</b><span class="sec-meta">${esc(meta)}</span></div></div>`;
}).join(""):`<div class="gcard-meta">${esc(t("sec.log_empty"))}</div>`;
};
document.querySelectorAll("[data-sec-filter]").forEach(b=>{
b.setAttribute("aria-pressed",String(b.dataset.secFilter===_secFilter));
b.onclick=()=>{
_secFilter=b.dataset.secFilter;
document.querySelectorAll("[data-sec-filter]").forEach(x=> x.setAttribute("aria-pressed",String(x===b)));
paintLog();
};
});
paintLog();
}





async function renderTfa(rootEl){
const head=document.getElementById("tfaHead");
const body=document.getElementById("tfaBody");
const st=document.getElementById("tfaStatus");
if(!head||!body)return;
let a={};
try{a=await(await fetch("/auth/status")).json();}catch(e){
head.innerHTML=WARN_ICON + " " + esc(window.t("cs.tfa_read_err"));return;
}
const bao=(m,loi)=>{if(st)st.innerHTML=(loi?WARN_ICON:OK_ICON)+ " " + esc(m);};





if(a.totp_broken){
head.innerHTML=WARN_ICON + " <b>" + esc(window.t("cs.tfa_broken_a"))+ "</b> " + esc(window.t("cs.tfa_broken_b"))
+ " <code>.secret_key</code> " + esc(window.t("cs.tfa_broken_c"))
+ " <b>" + esc(window.t("cs.tfa_broken_d"))+ "</b>. "
+ esc(window.t("cs.tfa_broken_e"));
body.innerHTML=`<div class="js-actions"><button class="gcard-btn" id="tfaOn">${esc(window.t("cs.tfa_reenable"))}</button></div>`;
const nutBatLai=document.getElementById("tfaOn");
if(nutBatLai)nutBatLai.onclick=async()=>{
const r=await(await fetch("/auth/2fa/start",{method:"POST"})).json();
if(!r.ok){bao(r.error||window.t("cs.tfa_start_err"),true);return;}
batLuong2Fa(body,r,bao,rootEl);
};
return;
}

if(a.totp_enabled){
const con=Number(a.totp_recovery_left||0);
head.innerHTML=ic("shield")+ " <b>" + esc(window.t("cs.tfa_on_a"))+ "</b> " + esc(window.t("cs.tfa_on_b"))
+ ` ${esc(window.t("cs.tfa_rec_pre"))} <b>${con}</b> ${esc(window.t("cs.tfa_rec_left"))}`
+(con <=2?' <span class="tfa-warn">' + esc(window.t("cs.tfa_rec_low"))+ '</span>':"");
body.innerHTML=`
        <label class="js-lbl">${esc(window.t("cs.tfa_pw_lbl"))}</label>
        <form class="cred-form" onsubmit="return false">
        <input class="js-input" id="tfaPw" type="password" placeholder="${esc(window.t("cs.ac_cur_pw_ph"))}">
        <label class="js-lbl">${esc(window.t("cs.tfa_code_lbl"))}</label>
        <input class="js-input" id="tfaCode" inputmode="numeric" placeholder="${esc(window.t("cs.tfa_code_ph"))}">
        </form>
        <div class="js-actions">
          <button class="gcard-btn" id="tfaRegen">${esc(window.t("cs.tfa_regen"))}</button>
          <button class="gcard-btn ghost" id="tfaOff">${esc(window.t("cs.tfa_off"))}</button>
        </div>`;
document.getElementById("tfaRegen").onclick=async()=>{
const pw=document.getElementById("tfaPw").value;
if(!pw){bao(window.t("cs.tfa_need_pw"),true);return;}
const fd=new FormData();fd.append("password",pw);
const r=await(await fetch("/auth/2fa/recovery",{method:"POST",body:fd})).json();
if(!r.ok){bao(r.error||window.t("cs.ac_err_dot"),true);return;}
hienMaKhoiPhuc(body,r.recovery,window.t("cs.tfa_regen_note"));
bao(window.t("cs.tfa_regen_ok"));
};
document.getElementById("tfaOff").onclick=async()=>{
if(!confirm(window.t("cs.tfa_off_confirm")))return;
const fd=new FormData();
fd.append("password",document.getElementById("tfaPw").value);
fd.append("code",document.getElementById("tfaCode").value.trim());
const r=await(await fetch("/auth/2fa/disable",{method:"POST",body:fd})).json();
if(!r.ok){bao(r.error||window.t("cs.ac_err_dot"),true);return;}
renderTfa(rootEl);
};
return;
}



head.innerHTML=a.totp_suggested
?ic("shield")+ " <b>" + esc(window.t("cs.tfa_sug_a"))+ "</b> " + esc(window.t("cs.tfa_sug_b"))
:ic("shield")+ " " + esc(window.t("cs.tfa_off_note"));
body.innerHTML=`<div class="js-actions"><button class="gcard-btn" id="tfaOn">${esc(window.t("cs.tfa_on_btn"))}</button></div>`;
document.getElementById("tfaOn").onclick=async()=>{
const r=await(await fetch("/auth/2fa/start",{method:"POST"})).json();
if(!r.ok){bao(r.error||window.t("cs.tfa_start_err"),true);return;}
batLuong2Fa(body,r,bao,rootEl);
};
}



function batLuong2Fa(body,r,bao,rootEl){
body.innerHTML=`
      <div class="tfa-steps">
        <div class="tfa-step"><b>1.</b> ${esc(window.t("cs.tfa_s1"))}</div>
        <div class="tfa-qr">${r.qr_svg||'<div class="gcard-meta">' + esc(window.t("cs.tfa_no_qr"))+ '</div>'}</div>
        <div class="tfa-step"><b>2.</b> ${esc(window.t("cs.tfa_s2"))}
          <code class="tfa-secret">${esc(r.secret)}</code></div>
        <div class="tfa-step"><b>3.</b> ${esc(window.t("cs.tfa_s3"))}</div>
        <input class="js-input" id="tfaVerify" inputmode="numeric" placeholder="${esc(window.t("cs.tfa_code6_ph"))}">
        <div class="js-actions">
          <button class="gcard-btn" id="tfaConfirm">${esc(window.t("cs.tfa_confirm"))}</button>
          <button class="gcard-btn ghost" id="tfaCancel">${esc(window.t("common.cancel"))}</button>
        </div>
      </div>`;
const inp=document.getElementById("tfaVerify");
inp.focus();
const xacNhan=async()=>{
const fd=new FormData();fd.append("code",inp.value.trim());
const d=await(await fetch("/auth/2fa/enable",{method:"POST",body:fd})).json();
if(!d.ok){bao(d.error||window.t("cs.tfa_bad_code"),true);inp.select();return;}

hienMaKhoiPhuc(body,d.recovery,window.t("cs.tfa_saved_note"));
bao(window.t("cs.tfa_enabled_ok"));
};
document.getElementById("tfaConfirm").onclick=xacNhan;
inp.addEventListener("keydown",(e)=>{if(e.key==="Enter")xacNhan();});
document.getElementById("tfaCancel").onclick=()=> renderTfa(rootEl);
}

function hienMaKhoiPhuc(body,ds,loiNhan){
body.innerHTML=`
      <div class="tfa-rec">
        <div class="tfa-rec-note">${esc(loiNhan)}</div>
        <div class="tfa-rec-grid">${(ds||[]).map(m=> `<code>${esc(m)}</code>`).join("")}</div>
        <div class="js-actions">
          <button class="gcard-btn" id="tfaCopy">${esc(window.t("cs.tfa_copy_all"))}</button>
          <button class="gcard-btn ghost" id="tfaDone">${esc(window.t("cs.tfa_done"))}</button>
        </div>
      </div>`;
document.getElementById("tfaCopy").onclick=async()=>{
try{await navigator.clipboard.writeText((ds||[]).join("\n"));}catch(e){}
document.getElementById("tfaCopy").textContent=window.t("cs.ac_copied");
};
document.getElementById("tfaDone").onclick=()=> location.reload();
}




function renderTokenPanel(box){
if(!box)return;
box.innerHTML=`
      <div class="cview-section">
        <div class="gcard-meta tk-intro">${infoPair(`${esc(window.t("cs.ac_tk_intro_a"))} <b>Javis CLI</b> ${esc(window.t("cs.ac_tk_intro_b"))}`)}</div>
        <div class="gcard" style="max-width:560px">
          <label class="js-lbl">${esc(window.t("cs.ac_tk_name"))}</label>
          <input class="js-input" id="tkName" placeholder="${esc(window.t("cs.ac_tk_name_ph"))}">
          <label class="js-lbl">${esc(window.t("cs.ac_tk_scope"))}</label>
          <select class="js-input" id="tkScope">
            <option value="chat">${esc(window.t("cs.ac_tk_scope_chat"))}</option>
            <option value="full">${esc(window.t("cs.ac_tk_scope_full"))}</option>
          </select>
          <div class="js-actions"><button class="gcard-btn" id="tkCreate">${esc(window.t("cs.ac_tk_create"))}</button></div>
          <div class="gcard-meta" id="tkStatus"></div>
          <div id="tkNew"></div>
          <div id="tkList" class="tk-list"></div>
          <div class="tk-docs">
            <a href="https://git.javisos.com/javis-os/blob/docs/24-cli-terminal.md" target="_blank" rel="noopener">${esc(window.t("cs.ac_doc_cli"))} ↗</a>
            <a href="https://git.javisos.com/javis-os/blob/docs/14-bao-mat-tai-khoan.md" target="_blank" rel="noopener">${esc(window.t("cs.ac_doc_sec"))} ↗</a>
          </div>
        </div>
      </div>
`;
renderTokens();
document.getElementById("tkCreate").onclick=async()=>{
const st=document.getElementById("tkStatus");
st.textContent=window.t("cs.ac_creating");
const fd=new FormData();
fd.append("name",document.getElementById("tkName").value.trim());
fd.append("scope",document.getElementById("tkScope").value);
let r;
try{r=await(await fetch("/auth/tokens",{method:"POST",body:fd})).json();}
catch(e){st.innerHTML=WARN_ICON + " " + esc(window.t("cs.ch_net_err"));return;}
if(!r.ok){st.innerHTML=Icons.warn(r.error||window.t("cs.ac_tk_fail"));return;}
st.textContent="";
document.getElementById("tkName").value="";


document.getElementById("tkNew").innerHTML=`
        <div class="tk-new">
          <div class="tk-new-hd">${OK_ICON} ${esc(window.t("cs.ac_tk_new_hd"))}</div>
          <code class="tk-code" id="tkRaw">${esc(r.token||"")}</code>
          <div class="js-actions">
            <button class="gcard-btn" id="tkCopy">Copy</button>
            <button class="gcard-btn ghost" id="tkHide">${esc(window.t("cs.ac_tk_hide"))}</button>
          </div>
          <div class="gcard-meta">${esc(window.t("cs.ac_tk_paste"))} <code>javis login ${esc(location.origin)} --token &lt;token&gt;</code></div>
          <div class="gcard-meta">${esc(window.t("cs.ac_tk_nocli"))} <code>pip install javis-cli</code> · <a class="tk-doclink" href="https://git.javisos.com/javis-os/blob/docs/24-cli-terminal.md" target="_blank" rel="noopener">${esc(window.t("cs.ac_tk_seedoc"))} ↗</a></div>
        </div>`;
document.getElementById("tkCopy").onclick=()=>{
const c=document.getElementById("tkCopy");
try{navigator.clipboard.writeText(r.token||"");c.textContent=window.t("cs.ac_copied");}
catch(e){c.textContent=window.t("cs.ac_copy_manual");}
};
document.getElementById("tkHide").onclick=()=>{document.getElementById("tkNew").innerHTML="";};
renderTokens();
};
}



async function renderTokens(){
const box=document.getElementById("tkList");
if(!box)return;
let d;
try{d=await(await fetch("/auth/tokens")).json();}
catch(e){box.innerHTML=`<div class="gcard-meta">${WARN_ICON} ${esc(window.t("cs.tk_read_err"))}</div>`;return;}
const ds=d.tokens||[];
if(!ds.length){box.innerHTML='<div class="gcard-meta">' + esc(window.t("cs.tk_empty"))+ '</div>';return;}
box.innerHTML=ds.map(t=>{
const dung=Number(t.last_used_at)> 0
?window.t("cs.tk_last_used")+ " " + new Date(Number(t.last_used_at)*1000).toLocaleString(LOC())
:window.t("cs.tk_never_used");
const pv=window.t(t.scope==="chat"?"cs.tk_scope_chat":t.scope==="sync"?"cs.tk_scope_sync":"cs.tk_scope_full");
return `<div class="tk-row">
        <div class="tk-info">
          <b>${esc(t.name||window.t("cs.tk_noname"))}</b>
          <span class="tk-meta"><code>${esc(t.prefix||"")}…</code> · ${esc(pv)} · ${esc(dung)}</span>
        </div>
        <button class="gcard-btn ghost tk-del" data-id="${esc(t.id||"")}">${esc(window.t("cs.tk_revoke"))}</button>
      </div>`;
}).join("");
box.querySelectorAll(".tk-del").forEach(b=>{
b.onclick=async()=>{
if(!confirm(window.t("cs.tk_revoke_confirm")))return;
const fd=new FormData();fd.append("id",b.dataset.id||"");
try{await fetch("/auth/tokens/revoke",{method:"POST",body:fd});}catch(e){}
renderTokens();
};
});
}





let _toastTimer=0;
function toast(text,isError){
const old=document.getElementById("csToast");
if(old)old.remove();
clearTimeout(_toastTimer);
const n=document.createElement("div"),words=String(text||"");
n.id="csToast";
n.className="mp-toast" +(isError?" is-error":"");
n.setAttribute("role",isError?"alert":"status");
if(isError){


const part=(tag,cls,html)=>{const e=document.createElement(tag);e.className=cls;if(html)e.innerHTML=html;return n.appendChild(e);};
part("span","mp-toast-ico",WARN_ICON);
part("span","mp-toast-text").textContent=words;
const x=part("button","mp-toast-x",X_ICON);
x.type="button";
x.setAttribute("aria-label",window.t("common.close"));
x.onclick=()=> n.remove();
}else n.textContent=words;


const box=document.getElementById("hudVoice"),r=box&&box.getClientRects().length?box.getBoundingClientRect():null;
if(r&&r.top > window.innerHeight / 2&&r.bottom > window.innerHeight - 160){
n.style.bottom=Math.round(window.innerHeight - r.top + 10)+ "px";
n.style.left=Math.round(r.left + r.width / 2)+ "px";
}
document.body.appendChild(n);


if(!isError&&document.createRange){
const range=document.createRange();
range.selectNodeContents(n);
const lines=Array.from(range.getClientRects());
if(lines.length > 1)n.style.width=Math.ceil(Math.max.apply(null,lines.map(q=> q.width)))+ 36 + "px";
}

_toastTimer=setTimeout(()=> n.remove(),Math.min(9000,Math.max(isError?5000:2500,words.length*60)));
}


window.JavisToast=toast;

async function saveSetting(section,dataObj){
const fd=new FormData();
fd.append("section",section);
fd.append("data",JSON.stringify(dataObj));
let res;
try{res=await(await fetch("/settings",{method:"POST",body:fd})).json();}
catch(e){res={ok:false};}



if(section==="model"){forgetModelLists();refreshModelUi();}
return res;
}




function forgetModelLists(){
try{if(window.JavisModelList)window.JavisModelList.clearCache();}catch(e){}
}



function refreshModelUi(){
try{if(window.initModelBar)window.initModelBar();}catch(e){}


try{if(window.JavisStudio&&window.JavisStudio.quenForm)window.JavisStudio.quenForm();}catch(e){}
}
if(typeof window !=="undefined")window.JavisRefreshModelUi=refreshModelUi;



function parkQuickSet(resetDrafts=false){
const qs=document.getElementById("quickSet");
const holder=document.getElementById("quickSetHolder");
if(qs&&resetDrafts){
delete qs.dataset.generalReady;
qs.querySelectorAll("[data-settings-ready]").forEach(node=> delete node.dataset.settingsReady);
}
if(qs&&holder&&qs.parentNode !==holder)holder.appendChild(qs);
}








function uiLangChoices(s){
return(s&&(s.ui_lang_list||s.lang_list))||[];
}




function uiLangForServer(ma,s){
const full=(s&&s.lang_list)||[];
if(full.some(l=> l.ma===ma))return ma;
return full.some(l=> l.ma==="en")?"en":ma;
}









const CHAT_NODE_IDS=["callBar","chatArea","goalBar","modelBar","hudVoice"];
let _chatSlots=[];

function _injectChatCss(){
if(document.getElementById("cp-css"))return;
const css=`
    body.on-chat .cview-body{ padding:0; overflow:hidden; }
    /* Ẩn hẳn THÂN HUD (metrics/graph/panels) khi ở tab chat. cview fade-in 200ms của Alpine
       + canvas WebGL bị đẩy lớp compositing có thể để lộ HUD phía sau (loé orb) lúc mở tab. Giữ
       .hud-top (thanh trên toàn cục) hiển thị. Rời tab (bỏ .on-chat) HUD tự hiện lại + graph thức. */
    body.on-chat .hud-body{ visibility:hidden; }
    .chatpage{ display:flex; height:100%; min-height:0; position:relative; }
    .chatpage-side{ width:var(--cp-side-w, 280px); flex:none; display:flex; flex-direction:column; gap:10px;
      min-height:0; padding:14px 12px; border-right:1px solid var(--glass-brd); background:var(--surface-1); }
    .chatpage-main{ flex:1 1 auto; min-width:0; display:flex; flex-direction:column; min-height:0; padding:14px 20px 8px; }
    .chatpage-bar{ display:flex; align-items:center; gap:10px; padding:0 4px 10px; flex:none; }
    /* Chip project lùi hẳn về mép phải, để chip dính ngay sau tên cuộc chat thì nó trông như
       một nút chứ không phải nhãn của cuộc chat. */
    .chatpage-bar .proj-chip-host{ margin-left:auto; }
    .cp-ico-btn{ background:none; border:1px solid var(--border); color:var(--text2); border-radius:8px;
      padding:4px 10px; cursor:pointer; font-size:14px; line-height:1; }
    .cp-ico-btn:hover{ color:var(--accent); border-color:var(--accent); }
    .cp-ico-btn .ic{ vertical-align:-2px; }
    /* Thu gọn cột Hội thoại/Thư mục như sidebar (chủ yêu cầu 27/08): desktop thu về dải
       hẹp chỉ còn nút mở lại (.side-thu, có nhớ), màn hẹp giữ drawer như cũ. Nút thu nằm
       ngay góc panel (cùng icon panel-left với nút thu rail).
       0.243.0: the clock button on the title bar duplicated that corner button, so on a
       computer it is gone; on a phone the title bar keeps a panel-left button that opens the
       drawer, and the same corner button closes it. */
    .cp-side-toggle{ display:none; }
    .cside-thu-btn, .cside-expand{ display:none; }
    .chatpage-side .cside-tabs{ padding-right:34px; }
    .cside-thu-btn{ display:flex; align-items:center; justify-content:center;
      position:absolute; top:16px; right:10px; width:27px; height:27px; border-radius:7px;
      border:1px solid var(--border); background:none; color:var(--text3); cursor:pointer; }
    .cside-thu-btn:hover{ color:var(--accent); border-color:var(--accent); }
    @media (min-width:861px){
      .chatpage-side{ position:relative; }
      .chatpage.side-thu .chatpage-side{ width:46px; padding:14px 8px; align-items:center; overflow:hidden; }
      .chatpage.side-thu .chatpage-side > :not(.cside-expand){ display:none; }
      .chatpage.side-thu .chatpage-side > .cside-expand{ display:flex; align-items:center;
        justify-content:center; width:30px; height:30px; flex:none; border-radius:8px;
        border:1px solid var(--border); background:none; color:var(--text2); cursor:pointer; }
      .chatpage.side-thu .chatpage-side > .cside-expand:hover{ color:var(--accent); border-color:var(--accent); }
    }
    /* 0.251.0: conversation name at the start of the bar (beside the drawer button on a phone). Quiet by default (no border, a hairline
       divider in front) so it reads as the page's heading rather than a third button. It shrinks
       before the chips on the right do. Hover shows a soft background and the pencil that says a
       click renames it. Long names end in an ellipsis. */
    .cp-conv-host{ flex:0 100 auto; min-width:0; display:flex; align-items:center; gap:8px; }
    .cp-conv-host:empty{ display:none; }
    .cp-conv-host::before{ content:""; flex:none; width:1px; height:18px; background:var(--border); }
    .cp-conv{ display:inline-flex; align-items:center; gap:6px; min-width:0; max-width:100%;
      background:none; border:0; border-radius:8px; padding:4px 8px; margin-left:-4px; cursor:pointer;
      color:var(--text); font:500 16px/1.3 var(--font); transition:background .15s ease;
      animation:cpConvIn .22s ease; }
    .cp-conv-t{ overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .cp-conv .ic{ flex:none; color:var(--text3); opacity:0; transition:opacity .15s ease; }
    .cp-conv:hover{ background:var(--surface-1); }
    .cp-conv:hover .ic, .cp-conv:focus-visible .ic{ opacity:1; }
    .cp-conv.is-new{ color:var(--text3); font-weight:400; cursor:default; }
    .cp-conv.is-new:hover{ background:none; }
    @keyframes cpConvIn{ from{ opacity:0; transform:translateY(2px); } to{ opacity:1; transform:none; } }
    @media (prefers-reduced-motion:reduce){ .cp-conv{ animation:none; } }
    .chatpage-slot{ flex:1 1 auto; min-height:0; display:flex; flex-direction:column; gap:10px; }
    /* Mở file từ tab Thư mục (desktop): trình sửa bên TRÁI, khung chat co thành CỘT PHẢI
       y như màn Javis - hội thoại ở trên, ô nhập dưới đáy cột (chủ chỉnh 27/08: bản xếp
       chồng dọc trước đó để chat nằm TRÊN trình sửa theo thứ tự DOM, nhìn ngược). Grid
       đặt chỗ theo ô nên thứ tự DOM không còn quyết định vị trí. Màn hẹp giữ lối cũ:
       trình sửa chiếm chỗ (luật display:none nằm trong khối @media 860px bên dưới),
       node chat còn nguyên nên đóng trình sửa là chat về đủ. */
    /* flex-direction COLUMN chứ không để mặc định row: trình sửa là MỘT khối xếp dọc trong
       khung này. Để row thì nó thành item của một hàng ngang, và item hàng ngang có
       min-width:auto = min-content -> nó TỪ CHỐI co lại, tràn sang phải đè lên cột hội thoại
       (lỗi chủ repo báo 27/08: chữ bên phải bị cắt mất mép trái). min-width:0 ở cả hai tầng
       là chốt thật của chuyện đó. */
    .chatpage-edit{ display:none; position:relative; flex:1 1 auto; min-height:0;
      flex-direction:column; min-width:0; }
    .chatpage-main.edit-on > .chatpage-edit{ display:flex; }
    .cedit-thu-btn, .cedit-expand{ display:none; }
    /* Icon panel-left lật gương = panel-right: bộ icon chưa đóng gói panel-right, và thêm
       icon mới cần chạy gen_icons (tải mạng) - lật CSS rẻ hơn mà cùng nghĩa. */
    .cedit-thu-btn svg, .cedit-expand svg{ transform:scaleX(-1); }
    @media (min-width:861px){
      /* Bản 0.47.5 nhét CẢ cụm nhập (file chip + thanh model + ô nhập) vào cột phải 340px
         nên chật cứng - chủ chỉnh lại: y như màn Javis, các thanh đó phải TRẢI DÀI TOÀN BỀ
         RỘNG dưới cùng (ở màn Javis chúng nằm NGOÀI .hud-body, vắt ngang đáy), chỉ có
         HỘI THOẠI đứng cột phải. Slot tan vào lưới bằng display:contents để từng con của
         nó tự nhận ô grid riêng. */
      .chatpage-main.edit-on{ display:grid; column-gap:14px;
        grid-template-columns:minmax(0,1fr) 340px;
        grid-template-rows:auto minmax(0,1fr) auto auto auto auto; }
      .chatpage-main.edit-on > .chatpage-bar{ grid-row:1; grid-column:1 / -1; }
      .chatpage-main.edit-on > .chatpage-edit{ grid-row:2; grid-column:1; min-width:0; }
      .chatpage-main.edit-on > .chatpage-slot{ display:contents; }
      .chatpage-main.edit-on > .chatpage-slot > *{ max-width:none; }
      .chatpage-main.edit-on > .chatpage-slot > .transcript{ grid-row:2; grid-column:2;
        min-height:0; overflow-y:auto; border-left:1px solid var(--border); padding-left:12px; }
      .chatpage-main.edit-on > .chatpage-slot > .attach-bar{ grid-row:4; grid-column:1 / -1; }
      .chatpage-main.edit-on > .chatpage-slot > .model-bar{ grid-row:5; grid-column:1 / -1; }
      .chatpage-main.edit-on > .chatpage-slot > .hud-voice{ grid-row:6; grid-column:1 / -1; }
      /* Nút thu khung hội thoại phải - đè lên góc trên-phải cột hội thoại (grid cho phép
         hai item cùng ô; slot display:contents nên không dùng position:absolute được). */
      /* z-index 6, above the chat outline strip (#chatMarks, z-index 4, chat-marks.js): that strip runs the full height of
         the right edge, so at 3 it covered this button, a hover opened the outline and a click never reached the button. */
      .chatpage-main.edit-on > .chatpage-slot > .cedit-thu-btn{ display:flex; grid-row:2;
        grid-column:2; justify-self:end; align-self:start; z-index:6; margin:2px 2px 0 0;
        align-items:center; justify-content:center; width:26px; height:26px; border-radius:7px;
        border:1px solid var(--border); background:var(--bg2); color:var(--text3); cursor:pointer; }
      .chatpage-main.edit-on > .chatpage-slot > .cedit-thu-btn:hover{ color:var(--accent); border-color:var(--accent); }
      /* Thu: chỉ CỘT HỘI THOẠI co vào phải - ô nhập vẫn trải dài dưới cùng. */
      .chatpage-main.edit-on.echat-thu{ grid-template-columns:minmax(0,1fr) 44px; }
      .chatpage-main.edit-on.echat-thu > .chatpage-slot > .transcript,
      .chatpage-main.edit-on.echat-thu > .chatpage-slot > .cedit-thu-btn{ display:none; }
      .chatpage-main.edit-on.echat-thu > .chatpage-slot > .cedit-expand{ display:flex; grid-row:2;
        grid-column:2; justify-self:center; align-self:start; align-items:center;
        justify-content:center; width:30px; height:30px; border-radius:8px;
        border:1px solid var(--border); background:none; color:var(--text2); cursor:pointer; }
      .chatpage-main.edit-on.echat-thu > .chatpage-slot > .cedit-expand:hover{ color:var(--accent); border-color:var(--accent); }
    }
    /* Trình sửa vốn là lớp nổi neo trong .hud-center; ở đây nó là một khối bình thường của
       cột chat, nên gỡ inset/z-index đi kẻo nó bung ra ngoài khung. TRỪ khi đang phóng to
       (.ne-full) - lúc đó nó cố ý phủ kín màn hình, và :not() giữ cho khối CSS này không
       vô hiệu hoá nút phóng to (hai selector cùng độ ưu tiên, khối này nạp sau nên thắng). */
    .chatpage-edit > .note-editor:not(.ne-full){ position:static; inset:auto; z-index:auto;
      flex:1 1 auto; min-height:0; min-width:0; border-radius:12px; }
    .chatpage-slot > *{ width:100%; max-width:900px; margin-left:auto; margin-right:auto; }
    .chatpage-slot .transcript{ flex:1 1 auto; min-height:0; max-height:none; background:transparent; }
    /* Khung nhập giữ NGUYÊN bộ mặt của thanh nhập ở màn Javis (--bg2 + bo 18px). Trước đây
       gõ cứng rgba(24,24,34,.6) nên tông sáng lòi ra một dải xám đen giữa nền giấy. */
    .chatpage-slot .hud-voice{ background:var(--bg2); border:1px solid var(--border); border-radius:24px; }
    .chatpage-slot .attach-bar{ flex:none; }
    /* 2026-12-27: on a phone the bar is two rows, the buttons and then the name: console.css "Phone chat top bar". */
    @media (max-width:860px){
      /* Màn hẹp không đủ chỗ xếp chồng trình sửa + chat → trình sửa chiếm chỗ như cũ. */
      .chatpage-main.edit-on > .chatpage-slot{ display:none; }
      .chatpage-bar{ gap:6px; min-width:0; }
      .cp-side-toggle{ display:inline-flex; align-items:center; padding:4px 8px; }
      .cside-thu-btn{ width:34px; height:34px; top:12px; }
      .chatpage-side .cside-tabs{ padding-right:42px; }
      .chatpage-side{ position:absolute; left:0; top:0; bottom:0; z-index:6; width:min(84vw,300px);
        transform:translateX(-105%); transition:transform .2s ease; box-shadow:10px 0 40px var(--shadow-veil); background:var(--bg); }
      .chatpage.side-open .chatpage-side{ transform:none; }
      /* NỀN MỜ. Ngăn kéo này trước đây mở ra mà không có nền, và đóng lại được đúng ba đường -
         cả ba đều TẮT khi mở một file để sửa: nút bật/tắt nằm trên thanh tiêu đề thì bị chính
         ngăn kéo (84vw) che, chạm vào khung chat thì khung chat đang bị ẩn nhường chỗ cho
         trình sửa, còn chạm một dòng hội thoại thì đang ở tab Thư mục làm gì có dòng nào.
         Kết quả: ngăn kéo dính cứng giữa màn hình, không cách nào đóng (chủ repo báo 01/09).
         Nền mờ vừa nói cho mắt biết "chạm ra ngoài là đóng", vừa là chỗ hứng cú chạm đó.
         z-index 5: trên nội dung, dưới chính ngăn kéo (6). */
      .chatpage.side-open::before{ content:""; position:absolute; inset:0; z-index:5;
        background:var(--scrim); }
      .chatpage-main{ padding:10px 12px 12px; }
    }`;
const st=document.createElement("style");st.id="cp-css";st.textContent=css;document.head.appendChild(st);
}










function _neoCuon(){
const ca=document.getElementById("chatArea");
if(!ca)return null;


if(ca.scrollHeight - ca.scrollTop - ca.clientHeight < 90)return{day:true};
const tren=ca.getBoundingClientRect().top;
for(let i=0;i < ca.children.length;i++){
const n=ca.children[i],r=n.getBoundingClientRect();
if(r.bottom > tren)return{day:false,node:n,lech:r.top - tren};
}
return{day:true};
}
function _thaCuon(neo){
if(!neo)return;
const dat=()=>{
const ca=document.getElementById("chatArea");
if(!ca)return;
if(neo.day||!neo.node||!neo.node.isConnected){ca.scrollTop=ca.scrollHeight;return;}
ca.scrollTop +=neo.node.getBoundingClientRect().top - ca.getBoundingClientRect().top - neo.lech;
};
dat();


try{requestAnimationFrame(dat);}catch(e){}
}

function _borrowChatNodes(into){
const neo=_neoCuon();
_chatSlots=[];
CHAT_NODE_IDS.forEach(id=>{
const n=document.getElementById(id);
if(!n)return;
_chatSlots.push({node:n,parent:n.parentNode,next:n.nextSibling});
into.appendChild(n);
});
_thaCuon(neo);
}












let _neSlot=null;


















let _narrowWatchOn=false;
function _watchNarrowOnce(){
if(_narrowWatchOn)return;
_narrowWatchOn=true;
try{
window.matchMedia("(max-width: 860px)").addEventListener("change",(e)=>{
if(e.matches)return;
document.querySelectorAll('[data-cot-trai-da-neo="1"].side-open').forEach((p)=> p.classList.remove("side-open"));
});
}catch(e){}
}
function _neoCotTrai(page,sideEl,slot){
if(!page||page.dataset.cotTraiDaNeo==="1")return function(){};
page.dataset.cotTraiDaNeo="1";
const hep=()=> window.matchMedia("(max-width: 860px)").matches;
const dong=()=>{if(hep())page.classList.remove("side-open");};



if(slot)slot.addEventListener("click",dong);
page.addEventListener("click",(e)=>{if(e.target===page)dong();});
if(sideEl)sideEl.addEventListener("click",(e)=>{if(e.target.closest(".cside-item"))dong();});
_watchNarrowOnce();
return function bat(){
if(hep()){page.classList.toggle("side-open");return;}
const thu=!page.classList.contains("side-thu");
page.classList.toggle("side-thu",thu);
try{localStorage.setItem("javis_chatside_thu",thu?"1":"0");}catch(e){}
};
}
if(typeof window !=="undefined")window.JavisNeoCotTrai=_neoCotTrai;







function _setSideFolded(page,folded){
page.classList.toggle("side-thu",folded);
try{localStorage.setItem("javis_chatside_thu",folded?"1":"0");}catch(e){}
}
function _addSideFoldButtons(page,sideEl){
if(!page||!sideEl)return;
sideEl.querySelectorAll(":scope > .cside-thu-btn, :scope > .cside-expand").forEach((n)=> n.remove());
const narrow=()=> window.matchMedia("(max-width: 860px)").matches;
const foldBtn=document.createElement("button");
foldBtn.className="cside-thu-btn";foldBtn.type="button";
foldBtn.title=window.t("cs.cp_side_collapse");foldBtn.dataset.i18nTitle="cs.cp_side_collapse";
foldBtn.setAttribute("aria-label",foldBtn.title);foldBtn.dataset.i18nAria="cs.cp_side_collapse";
foldBtn.innerHTML=ic("panel-left");
foldBtn.onclick=()=>{
if(narrow())page.classList.remove("side-open");
else _setSideFolded(page,true);
};
const openBtn=document.createElement("button");
openBtn.className="cside-expand";openBtn.type="button";
openBtn.title=window.t("cs.cp_side_expand");openBtn.dataset.i18nTitle="cs.cp_side_expand";
openBtn.setAttribute("aria-label",openBtn.title);openBtn.dataset.i18nAria="cs.cp_side_expand";
openBtn.innerHTML=ic("panel-left");
openBtn.onclick=()=> _setSideFolded(page,false);
sideEl.appendChild(foldBtn);sideEl.appendChild(openBtn);
}
if(typeof window !=="undefined")window.JavisSideFoldButtons=_addSideFoldButtons;

function _borrowNoteEditor(into){
const ed=document.getElementById("noteEditor");











into=into||document.querySelector("[data-ne-host]");
if(!ed||!into)return false;
if(!_neSlot)_neSlot={node:ed,parent:ed.parentNode,next:ed.nextSibling};
into.appendChild(ed);
const main=into.parentNode;
if(main&&main.classList)main.classList.add("edit-on");



try{
const _cp=document.getElementById("chatPage");
if(_cp&&window.matchMedia("(max-width: 860px)").matches)_cp.classList.remove("side-open");
}catch(e){}
return true;
}
function _returnNoteEditor(){
const s=_neSlot;if(!s||!s.parent)return;


const into=s.node.parentNode;
const main=into&&into.parentNode;
if(main&&main.classList)main.classList.remove("edit-on");
if(s.next&&s.next.parentNode===s.parent)s.parent.insertBefore(s.node,s.next);
else s.parent.appendChild(s.node);
_neSlot=null;


_neSyncFull();
}

let _vaultSlot=null;
function _borrowVaultPanel(into){
const n=document.querySelector(".hud-left");
if(!n||!into)return false;
if(_vaultSlot&&_vaultSlot.node===n){into.appendChild(n);return true;}
_vaultSlot={node:n,parent:n.parentNode,next:n.nextSibling};
into.appendChild(n);
try{renderVaultTree();}catch(e){}
return true;
}
function _returnVaultPanel(){
const s=_vaultSlot;if(!s||!s.parent)return;
if(s.next&&s.next.parentNode===s.parent)s.parent.insertBefore(s.node,s.next);
else s.parent.appendChild(s.node);
_vaultSlot=null;
}
if(typeof window !=="undefined"){
window.JavisSetupConnect=(provider,panel,done)=>{
const complete=()=>{if(panel.isConnected)done();};
const message=panel.appendChild(document.createElement("div"));
if(provider==="openai-oauth"){
message.id="oauthMsg";
return _goiNhom("models",()=> window.JavisConsoleModels.startOauthLogin(panel,complete));
}
message.id="cliTokMsg";
return _goiNhom("models",()=> window.JavisConsoleModels.startClaudeToken(panel,panel,"signin","",complete));
};
window.JavisVaultPanel={borrow:_borrowVaultPanel,giveBack:_returnVaultPanel};






function _navStore(){
try{return window.Alpine&&window.Alpine.store("nav");}catch(e){return null;}
}
window.JavisNav={

iconName(id){return VIEW_ICON[id]||"";},
has(id){return Object.prototype.hasOwnProperty.call(VIEW_META,id);},
go(id){const s=_navStore();if(s&&typeof s.go==="function")s.go(id);else navigateTo(id);},

openGroup(groupId){
const g=RAIL_GROUPS.find(gr=> gr.id===groupId);
const s=_navStore();
if(!g||!s)return false;
s.toggleGroup(g.label,true);
if(s.collapsed)s.toggleCollapsed();
return true;
},
setCollapsed(thu){
const s=_navStore();
if(!s)return false;
if(!!s.collapsed !==!!thu)s.toggleCollapsed();
return true;
},
groupIds(){return RAIL_GROUPS.map(g=> g.id).filter(Boolean);},


active(){const s=_navStore();return(s&&s.active)||"home";},



giuKhungChat(){return _chatSlots.length > 0&&TRANG_GIU_CHAT.includes(this.active());},
};
}



const TRANG_GIU_CHAT=["workspace","coding"];

function _returnChatNodes(){



_returnNoteEditor();
_returnVaultPanel();
const neo=_neoCuon();
for(let i=_chatSlots.length - 1;i >=0;i--){
const s=_chatSlots[i];
if(!s.parent)continue;
if(s.next&&s.next.parentNode===s.parent)s.parent.insertBefore(s.node,s.next);
else s.parent.appendChild(s.node);
}
_chatSlots=[];
document.body.classList.remove("on-chat");
_thaCuon(neo);
}

function renderChat(el){
_injectChatCss();


if(_chatSlots.length)_returnChatNodes();
document.body.classList.add("on-chat");
el.innerHTML=
'<div class="chatpage" id="chatPage">' +
'<aside class="chatpage-side" id="chatPageSide"></aside>' +
'<div class="chatpage-main">' +
'<div class="chatpage-bar">' +

'<button class="cp-ico-btn cp-side-toggle" type="button" data-i18n-title="cs.cp_side_open" data-i18n-aria="cs.cp_side_open" ' +
'title="' + esc(window.t("cs.cp_side_open"))+ '" aria-label="' + esc(window.t("cs.cp_side_open"))+ '">' + ic("panel-left")+ '</button>' +



'<span class="cp-conv-host"></span>' +



'<span class="proj-chip-host"></span>' +
'</div>' +

'<div class="chatpage-slot" id="chatPageSlot"><div class="chat-hello" id="chatHello"><img src="/static/logo.svg" alt="">' +
'<b data-i18n="chat.hello_title">' + esc(window.t("chat.hello_title"))+ '</b>' +
'<span data-i18n="chat.hello_sub">' + esc(window.t("chat.hello_sub"))+ '</span></div></div>' +

'<div class="chatpage-edit" id="chatPageEdit" data-ne-host></div>' +
'</div>' +
'</div>';
const page=el.querySelector("#chatPage");
const slot=el.querySelector("#chatPageSlot");
_borrowChatNodes(slot);


try{if(window.JavisChatSide)window.JavisChatSide.mount(el.querySelector("#chatPageSide"));}catch(e){}

try{if(window.JavisChatSide)window.JavisChatSide.chip();}catch(e){}




const sideEl=el.querySelector("#chatPageSide");
const datSideThu=(thu)=> _setSideFolded(page,thu);
try{if(localStorage.getItem("javis_chatside_thu")==="1")page.classList.add("side-thu");}catch(e){}
_addSideFoldButtons(page,sideEl);

if(sideEl&&window.JavisColResize){

const oSide={host:page,varName:"--cp-side-w",key:"javis_cp_side_w",min:220,max:560,edge:"right",
label:"common.resize_chatside",keep:420,total:()=> page.clientWidth,
collapse:{below:window.JavisColResize.FOLD_AT(220),run:()=> datSideThu(true)}};
window.JavisColResize.apply(oSide);
window.JavisColResize.attach(sideEl,oSide);
}
el.querySelector(".cp-side-toggle").onclick=_neoCotTrai(page,sideEl,slot);


const mainEl=el.querySelector(".chatpage-main");
if(mainEl&&slot){
const datEditThu=(thu)=>{
mainEl.classList.toggle("echat-thu",thu);
try{localStorage.setItem("javis_editchat_thu",thu?"1":"0");}catch(e){}
};
try{if(localStorage.getItem("javis_editchat_thu")==="1")mainEl.classList.add("echat-thu");}catch(e){}
const et=document.createElement("button");
et.className="cedit-thu-btn";et.type="button";
et.title=window.t("cs.cp_chat_collapse");et.dataset.i18nTitle="cs.cp_chat_collapse";et.innerHTML=ic("panel-left");
et.onclick=()=> datEditThu(true);
const em=document.createElement("button");
em.className="cedit-expand";em.type="button";
em.title=window.t("cs.cp_chat_expand");em.dataset.i18nTitle="cs.cp_chat_expand";em.innerHTML=ic("panel-left");
em.onclick=()=> datEditThu(false);
slot.appendChild(et);slot.appendChild(em);
}

const ca=document.getElementById("chatArea");if(ca)ca.scrollTop=ca.scrollHeight;
const ci=document.getElementById("chatInput");if(ci){try{ci.focus();}catch(e){}}

_pageLeave=_returnChatNodes;
}




document.addEventListener("alpine:init",()=>{
Alpine.store("nav",{
active:"home",
items:RAIL_ITEMS,
opened:railOpenSaved(),

get openGroup(){return "";},
set openGroup(label){const g=railGroupByLabel(label);if(g&&this.opened !==g.id)this.setOpen(g.id);},
collapsed:(()=>{try{return localStorage.getItem("javis_rail_collapsed")==="1";}catch(e){return false;}})(),
collapseIcon:COLLAPSE_ICON,
lockIcon:ic("lock"),



i18nTick:0,



unread:{},
groupUnread(g){return !!(g&&g.items&&g.items.some(it=> this.unread[it.id]));},
get groups(){void this.i18nTick;return railGroups();},
get meta(){void this.i18nTick;return VIEW_META[this.active]||VIEW_META.home;},
isOpen(label){
const g=railGroupByLabel(label);
return !!g&&this.opened===g.id;
},
toggleGroup(label,force){
const g=railGroupByLabel(label);
if(!g)return;
const open=force===undefined?!this.isOpen(label):!!force;
if(open){if(this.opened !==g.id)this.setOpen(g.id);}
else if(this.opened===g.id)this.setOpen("");
},
setOpen(id){
this.opened=id;
try{localStorage.setItem(RAIL_OPEN_KEY,id);}catch(e){}
},
toggleCollapsed(){
this.collapsed=!this.collapsed;
try{localStorage.setItem("javis_rail_collapsed",this.collapsed?"1":"0");}catch(e){}
},
go(id){
const item=railItem(id);
if(item&&item.launch){item.launch();recomputeGraph();return;}
const gl=groupLabelOf(id);if(gl)this.openGroup=gl;
navigateTo(id);
},
});
});






const VT_IMG_EXTS=[".png",".jpg",".jpeg",".gif",".webp",".bmp",".ico"];
const VT_FRAME_EXTS=[".pdf"];
const VT_VIDEO_EXTS=[".mp4",".webm",".mov",".m4v"];

const VT_DOC_EXTS=[".xlsx",".xlsm",".docx"];
const VT_TEXT_EXTS=[".md",".txt",".json",".yaml",".yml",".csv",".js",".ts",".py",
".html",".css",".toml",".ini",".log",".sh",".bat",".xml",".svg",".env"];
let _vtHome="";
let _vtCache=new Map();
let _vtActivePath=null;
let _vtWired=false;
let _vtIndex=null;
let _neSaveFn=null;
let _nePz=null;
function _neDropPz(){if(_nePz){try{_nePz.destroy();}catch(e){}_nePz=null;}}
let _neOpenRel="";
let _neLayNoiDung=null;
let _neGocText=null;

let _neAuto=null;
let _neMic=null;

let _neTitleCtl=null;
let _neTyping=null;


function _neDropAssist(discard){
const auto=_neAuto,mic=_neMic,typing=_neTyping;
_neAuto=null;_neMic=null;_neTyping=null;
if(typing){try{typing.destroy();}catch(e){}}
try{if(window.JavisEditorBar){window.JavisEditorBar.closeMenu();window.JavisEditorBar.hideSelectionBar();}}catch(e){}
if(mic){try{mic.destroy();}catch(e){}}
return auto?auto.close(discard):Promise.resolve(true);
}



let _neLichSu=[];
let _neViTri=-1;
let _neDangDiLichSu=false;
const NE_LICH_SU_MAX=50;
const _vtRaw=(rel,dl)=> `/files/raw?brain=${encodeURIComponent(fbrain())}&path=${encodeURIComponent(rel)}${dl?"&dl=1":""}`;
const _vtNoAccent=(s)=>(s||"").toString().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[đĐ]/g,"d").toLowerCase();

async function _vtList(path){
const key=(path==null)?"\0home":path;
if(_vtCache.has(key))return _vtCache.get(key);
const qp=(path==null)?"":`&path=${encodeURIComponent(path)}`;
let items=[];
try{
const d=await(await fetch(`/files/list?brain=${encodeURIComponent(fbrain())}${qp}`)).json();
if(d&&!d.error){items=d.items||[];if(path==null&&d.home !=null)_vtHome=d.home;}
}catch(e){}
_vtCache.set(key,items);
return items;
}





async function _vtRebuildReExpand(revealDir,keepCache){
const tree=document.getElementById("vaultTree");if(!tree)return;


const wanted=new Map();
const want=(rel,pin)=>{const key=(pin==null?"":pin?"p:":"t:")+ rel;if(!wanted.has(key))wanted.set(key,{rel,pin});};
tree.querySelectorAll(".vt-branch > .vt-children:not(.vt-hidden)").forEach(box=>{
const node=box.previousElementSibling;
if(node&&node.dataset&&node.dataset.rel)want(node.dataset.rel,!!node.closest(".vt-pins"));
});
const fresh=!tree.querySelector(".vt-node");

if(revealDir !=null&&revealDir !==""){
let inner;
if(_vtHome&&revealDir.indexOf(_vtHome + "/")===0)inner=revealDir.slice(_vtHome.length + 1);
else if(!_vtHome)inner=revealDir;
else inner=(revealDir===_vtHome?"":revealDir);

const pins=window.JavisVaultPins;
pins.chain(inner,pins.current(fbrain()),_vtHome||"").forEach(rel=> want(rel,null));
}

if(!keepCache){_vtCache.clear();_vtIndex=null;}
await renderVaultTree({keepState:!fresh});
await _vtOpenPaths([...wanted.values()].sort((a,b)=> a.rel.split("/").length - b.rel.split("/").length));
}




async function _vtOpenPaths(list){
const tree=document.getElementById("vaultTree");if(!tree)return;
const escSel=(s)=>(window.CSS&&CSS.escape)?CSS.escape(s):s.replace(/"/g,'\\"');
for(const entry of list){
const rel=typeof entry==="string"?entry:entry.rel;
const pin=typeof entry==="string"?null:entry.pin;
const nodes=[...tree.querySelectorAll(`.vt-node[data-rel="${escSel(rel)}"]`)];
const node=(pin==null?null:nodes.find(n=> !!n.closest(".vt-pins")===pin))||nodes[0];
if(!node)continue;
const box=node.parentElement&&node.parentElement.querySelector(":scope > .vt-children");
if(box&&box.classList.contains("vt-hidden")){
node.click();
for(let i=0;i < 25&&(box.classList.contains("vt-hidden")||!box.children.length);i++)await new Promise(r=> setTimeout(r,30));
}
}
}

function _vtCreateMenu(button,rel,isDir){
_vtMenu(button,[
{icon:"file-text",label:window.t("cs.vt_create_file"),run:()=> _vtAddFile(rel,isDir)},
{icon:"folder",label:window.t("cs.vt_create_dir"),run:()=> _vtAddFolder(rel,isDir)},
]);
}





function _vtRowMenu(button,rel,it,isDir){
_vtMenu(button,[
{icon:"file-text",label:window.t(isDir?"cs.vt_create_file":"cs.vt_create_file_here"),run:()=> _vtAddFile(rel,isDir)},
{icon:"folder-plus",label:window.t(isDir?"cs.vt_create_dir":"cs.vt_create_dir_here"),run:()=> _vtAddFolder(rel,isDir)},
..._vtPinItems(rel,isDir),
{sep:true},
{icon:"download",label:window.t(isDir?"cs.fm_zip_btn":"common.download"),run:()=>{if(isDir)_dlFolder(rel,it.name);else _dlFile(rel);}},
{icon:"pencil",label:window.t("cs.fm_rename"),run:()=> _vtRename(rel,it.name)},
{icon:"trash-2",label:window.t("common.delete"),danger:true,run:()=> _vtDelete(rel,it.name,isDir)},
]);
}



function _vtPinItems(rel,isDir){
const pins=window.JavisVaultPins;
const path=isDir?pins.toBrain(rel,_vtHome||""):null;if(!path)return[];
const prefs=pins.current(fbrain());
const pinned=pins.has(prefs.pinned,path),keptOpen=pins.has(prefs.open,path);
return[
{sep:true},
{icon:pinned?"pin-off":"pin",label:window.t(pinned?"cs.vt_unpin":"cs.vt_pin"),run:()=> _vtTogglePref(rel,path,"pinned")},
{icon:keptOpen?"folder":"folder-open",label:window.t(keptOpen?"cs.vt_open_off":"cs.vt_open_on"),run:()=> _vtTogglePref(rel,path,"open")},
];
}

async function _vtTogglePref(rel,path,field){
const pins=window.JavisVaultPins,brain=fbrain();
const next=pins.toggled(pins.current(brain),field,path);
const turnedOn=pins.has(next[field],path);
const saving=pins.save(brain,next);
await _vtRebuildReExpand(field==="open"&&turnedOn?rel:null,true);
const tree=document.getElementById("vaultTree");
if(tree&&field==="pinned"&&turnedOn)tree.scrollTop=0;
if(!(await saving)){
alert(window.t("app.err_net"));
await _vtRebuildReExpand(null,true);
}
}



function _vtMenu(button,items){
document.getElementById("vtCreateMenu")?.remove();
const menu=document.createElement("div");
menu.id="vtCreateMenu";menu.className="vt-create-menu";
menu.setAttribute("popover","auto");
menu.setAttribute("role","menu");
menu.innerHTML=items.map((item,index)=> item.sep?'<hr>'
:`<button type="button" role="menuitem" data-i="${index}"${item.danger?' class="danger"':""}>${ic(item.icon)} ${esc(item.label)}</button>`).join("");
menu.querySelectorAll("button").forEach(item=>{
item.onclick=()=>{menu.remove();items[Number(item.dataset.i)].run();};
});
document.body.appendChild(menu);
menu.showPopover();
const rect=button.getBoundingClientRect(),w=menu.offsetWidth,h=menu.offsetHeight;
const below=rect.bottom + 4;
const top=below + h <=window.innerHeight - 8?below:rect.top - h - 4;
menu.style.left=Math.max(8,Math.min(rect.left,window.innerWidth - w - 8))+ "px";
menu.style.top=Math.max(8,Math.min(top,window.innerHeight - h - 8))+ "px";
menu.querySelector("button").focus();
menu.addEventListener("toggle",()=>{if(!menu.matches(":popover-open"))menu.remove();});
}

async function _vtAddFolder(rel,isDir){
const dir=isDir?rel:(rel.includes("/")?rel.slice(0,rel.lastIndexOf("/")):"");
let name="";
const done=await _askFileName({title:window.t("cs.fm_new_dir_title"),saveLabel:window.t("cs.fm_create_do")},(typed)=>{
name=typed;
const fd=new FormData();fd.append("brain",fbrain());fd.append("path",dir);fd.append("name",name);
return _fileOpError("/files/mkdir",fd);
});
if(done)await _vtRevealInTree(dir?dir + "/" + name:name,true);
}

async function _vtAddFile(rel,isDir){

const dir=isDir?rel:(rel.includes("/")?rel.slice(0,rel.lastIndexOf("/")):"");
let n="",path="";
const done=await _askFileName(
{title:window.t("cs.fm_new_file_title"),placeholder:window.t("cs.vt_new_file_ph"),saveLabel:window.t("cs.fm_create_do")},
(typed)=>{
n= /\.[a-z0-9]+$/i.test(typed)?typed:typed + ".md";
path=dir?dir + "/" + n:n;
return _fileOpError("/files/write",_newFileForm(path));
});
if(!done)return;
await _vtRebuildReExpand(dir);
const ext="." + n.split(".").pop().toLowerCase();
openNote(path,{name:n,ext:ext,type:"file"});
}

async function _vtRename(rel,oldname){
const done=await _askFileName({title:window.t("cs.fm_rename_title"),value:oldname,saveLabel:window.t("cs.fm_rename_do")},(nn)=>{
const fd=new FormData();fd.append("brain",fbrain());fd.append("path",rel);fd.append("newname",nn);
return _fileOpError("/files/rename",fd);
});
if(!done)return;
await _vtReloadPins();
await _vtRebuildReExpand(null);
}
async function _vtDelete(rel,name,isDir){
if(!confirm(window.t(isDir?"cs.vt_del_dir":"cs.vt_del_file",{ten:name})))return;
if(_vtActivePath===rel||(_neOpenRel&&(_neOpenRel===rel||_neOpenRel.startsWith(rel + "/"))))await _neDropAssist(true);
const fd=new FormData();fd.append("brain",fbrain());fd.append("path",rel);
try{await fetch("/files/delete",{method:"POST",body:fd});}catch(e){}
if(_vtActivePath===rel)closeNote();
await _vtReloadPins();
await _vtRebuildReExpand(null);
}


async function _vtReloadPins(){
const pins=window.JavisVaultPins,prefs=pins.current(fbrain());
if(prefs.pinned.length||prefs.open.length)await pins.load(fbrain(),true);
}



function _vtRowEl(it,parentPath,depth,pinnedFrom){
const rel=parentPath?parentPath + "/" + it.name:it.name;
const isDir=it.type==="dir";
const pins=window.JavisVaultPins;
const brainPath=isDir?pins.toBrain(rel,_vtHome||""):null;
const pinned=!!brainPath&&pins.has(pins.current(fbrain()).pinned,brainPath);
const wrap=document.createElement("div");wrap.className="vt-branch";
const node=document.createElement("div");
node.className="vt-node";node.dataset.rel=rel;node.dataset.name=it.name;
node.style.paddingLeft=(6 + depth*13)+ "px";
node.innerHTML=`<span class="vt-chev ${isDir?"":"leaf"}">▸</span>`
+ `<span class="vt-ico">${isDir?ic("folder"):_fileIcon(it.ext)}</span>`
+ `<span class="vt-name">${esc(it.name)}${pinnedFrom?` <span class="vt-from">${esc(pinnedFrom)}</span>`:""}</span>`
+(pinned?`<span class="vt-pinmark" title="${esc(window.t("cs.vt_pinned"))}">${ic("pin")}</span>`:"")
+ `<span class="vt-act"><button type="button" data-a="more" aria-haspopup="menu" title="${esc(window.t("cs.vt_more"))}" aria-label="${esc(window.t("cs.vt_more"))}">${ic("ellipsis")}</button></span>`;
if(!isDir&&rel===_vtActivePath)node.classList.add("active");
const more=node.querySelector('.vt-act button[data-a="more"]');
more.onclick=(e)=>{e.stopPropagation();_vtRowMenu(more,rel,it,isDir);};
wrap.appendChild(node);
if(isDir){
const childBox=document.createElement("div");childBox.className="vt-children vt-hidden";
wrap.appendChild(childBox);
let loaded=false;
node.onclick=async()=>{
const chev=node.querySelector(".vt-chev");
const willOpen=childBox.classList.contains("vt-hidden");
childBox.classList.toggle("vt-hidden",!willOpen);
chev.classList.toggle("open",willOpen);
if(willOpen&&!loaded){
loaded=true;
const kids=await _vtList(rel);
if(!kids.length)childBox.innerHTML=`<div class="vt-info" style="padding-left:${18 + depth*13}px">${esc(window.t("cs.vt_empty_dir"))}</div>`;
else kids.forEach(k=> childBox.appendChild(_vtRowEl(k,rel,depth + 1)));
}
};
}else{
node.onclick=()=> openNote(rel,it);
}
return wrap;
}



async function _vtBuildIndex(){
if(_vtIndex)return _vtIndex;
const SKIP=new Set([".git","node_modules","__pycache__",".obsidian",".trash",".venv"]);
if(!_vtHome&&!_vtCache.has(" home"))await _vtList(null);
const out=[];const queue=[_vtHome||""];let guard=0;
while(queue.length&&out.length < 3000&&guard < 600){
guard++;
const dir=queue.shift();
const items=await _vtList(dir);
for(const it of items){
const rel=dir?dir + "/" + it.name:it.name;
if(it.type==="dir"){
if(!it.name.startsWith(".")&&!SKIP.has(it.name)){
out.push({name:it.name,type:"dir",ext:"",path:rel,dir:dir});
queue.push(rel);
}
}
else out.push({name:it.name,ext:it.ext,path:rel,dir:dir});
}
}
_vtIndex=out;
return out;
}

function _vtRelHome(dir){
if(!dir)return "";
if(_vtHome&&dir===_vtHome)return "";
if(_vtHome&&dir.indexOf(_vtHome + "/")===0)return dir.slice(_vtHome.length + 1);
return dir;
}








async function _vtRevealInTree(path,isDir=false){
const p=String(path||"");
const dir=isDir?p:(p.includes("/")?p.slice(0,p.lastIndexOf("/")):(_vtHome||""));
const input=document.getElementById("vaultSearch");
if(input)input.value="";
const results=document.getElementById("vaultResults");if(results)results.hidden=true;
const clearBtn=document.getElementById("vaultSearchClear");if(clearBtn)clearBtn.hidden=true;
const tree=document.getElementById("vaultTree");if(tree)tree.hidden=false;
await _vtRebuildReExpand(dir);
_vtMarkActive(p);
const sel=(window.CSS&&CSS.escape)?CSS.escape(p):p.replace(/"/g,'\\"');
const node=tree&&tree.querySelector(`.vt-node[data-rel="${sel}"]`);
if(node&&node.scrollIntoView)node.scrollIntoView({block:"center"});
}

function _vtRenderResults(box,list,withSnippet){
box.innerHTML="";
list.forEach(it=>{
const el=document.createElement("div");el.className="vr-item";
const isDir=it.type==="dir";
const sub=withSnippet?(it.snippet||""):_vtRelHome(it.dir);
el.innerHTML=`<div class="vr-name"><span class="vt-ico">${isDir?ic("folder"):_fileIcon(it.ext)}</span><span class="vr-label" title="${esc(it.name)}">${esc(it.name)}</span>`
+ `<button class="vr-loc" type="button" title="${esc(window.t("cs.vt_loc_title"))}">${esc(window.t("cs.fm_loc"))}</button></div>`
+(sub?`<div class="vr-snip">${esc(sub)}</div>`:"");
el.onclick=()=> isDir?_vtRevealInTree(it.path,true):openNote(it.path,{name:it.name,ext:it.ext,type:"file"});
el.querySelector(".vr-loc").onclick=(e)=>{e.stopPropagation();_vtRevealInTree(it.path,isDir);};
box.appendChild(el);
});
}











async function _vtNameSearch(q){
const box=document.getElementById("vaultResults");if(!box)return;
box.innerHTML=`<div class="vr-empty">${esc(window.t("cs.vt_searching"))}</div>`;
let hits=null;
try{
const r=await fetch(`/files/search?brain=${encodeURIComponent(fbrain())}`
+ `&q=${encodeURIComponent(q)}&mode=name&include_dirs=true&limit=120`);
if(r.ok){
const d=await r.json().catch(()=>({}));


if(d&&!d.error)hits=(d.items||[]).map(it=>({
name:it.name,ext:it.ext,path:it.path,type:it.type||"file",
dir:String(it.path||"").includes("/")
?it.path.slice(0,it.path.lastIndexOf("/")):"",
}));
}
}catch(e){}
if(hits===null){
const idx=await _vtBuildIndex();
const nq=_vtNoAccent(q);
hits=idx.filter(f=> _vtNoAccent(f.name).includes(nq)).slice(0,120);
}
if(!hits.length){box.innerHTML=`<div class="vr-empty">${esc(window.t("cs.vt_no_name",{q:q}))}</div>`;return;}
_vtRenderResults(box,hits,false);
}

async function _vtSearchContent(q){
const box=document.getElementById("vaultResults");if(!box)return;
box.innerHTML=`<div class="vr-empty">${esc(window.t("cs.vt_searching"))}</div>`;
let resp,d={};
try{resp=await fetch(`/files/search?brain=${encodeURIComponent(fbrain())}&q=${encodeURIComponent(q)}&limit=60`);d=await resp.json().catch(()=>({}));}
catch(e){resp=null;}
if(!resp||resp.status===404){
box.innerHTML=`<div class="vr-empty">${esc(window.t("cs.vt_need_restart_a"))} <b>${esc(window.t("cs.vt_need_restart_b"))}</b> ${esc(window.t("cs.vt_need_restart_c"))} <b>${esc(window.t("cs.vt_need_restart_d"))}</b>.</div>`;
return;
}
if(!resp.ok){box.innerHTML=`<div class="vr-empty">${esc(window.t("cs.vt_search_err",{ma:resp.status}))}</div>`;return;}
const items=(d&&d.items)||[];
if(!items.length){box.innerHTML=`<div class="vr-empty">${esc(window.t("cs.vt_no_content",{q:q}))}</div>`;return;}
_vtRenderResults(box,items,true);
}





const _VT_DAILY_RE= /^(\d+\s*[-_.]\s*)?daily(\s*log)?$/i;

function _vtTodayDate(d){
d=d||new Date();
const p=(n)=> String(n).padStart(2,"0");
return d.getFullYear()+ "-" + p(d.getMonth()+ 1)+ "-" + p(d.getDate());
}
function _vtDailyFolder(items){
const found=(items||[]).find(it=> it&&it.type==="dir"&&_VT_DAILY_RE.test(String(it.name||"").trim()));
return found?found.name:"01 - Daily Log";
}
function _vtDailyTemplate(date){
const[y,m,d]=date.split("-").map(Number);
let weekday="";
try{weekday=new Date(y,m - 1,d).toLocaleDateString(LOC(),{weekday:"long"});}catch(e){}
weekday=weekday?weekday.charAt(0).toUpperCase()+ weekday.slice(1):"";
return "---\ntype: daily\ndate: " + date + "\ntags: [daily]\n---\n\n"
+ "# " + date +(weekday?" - " + weekday:"")+ "\n\n"
+ "## " + window.t("cs.vt_daily_tasks")+ "\n\n- [ ] \n\n"
+ "## " + window.t("cs.vt_daily_notes")+ "\n\n";
}



let _vtDailyOpening=false;
async function _vtOpenTodayNote(){
if(_vtDailyOpening)return;
_vtDailyOpening=true;
try{
const rootItems=await _vtList(null);
const folder=_vtDailyFolder(rootItems);
const date=_vtTodayDate();
const rel=(_vtHome?_vtHome + "/":"")+ folder + "/" + date + ".md";


let exists;
try{
const r=await fetch(`/files/read?brain=${encodeURIComponent(fbrain())}&path=${encodeURIComponent(rel)}`);
exists=r.status !==404;
}catch(e){alert(window.t("cs.vt_daily_fail"));return;}
if(!exists){
const fd=new FormData();
fd.append("brain",fbrain());fd.append("path",rel);fd.append("content",_vtDailyTemplate(date));
fd.append("create","1");
let ok=false;
try{const w=await fetch("/files/write",{method:"POST",body:fd});ok=w.ok||w.status===409;}catch(e){}
if(!ok){alert(window.t("cs.vt_daily_fail"));return;}
_vtCache.clear();_vtIndex=null;
try{await _vtRebuildReExpand((_vtHome?_vtHome + "/":"")+ folder);}catch(e){}
}
openNote(rel,{name:date + ".md",ext:".md",type:"file"},{inPlace:true});
try{_vtRevealInTree(rel);}catch(e){}
}finally{_vtDailyOpening=false;}
}


function _vtDailyKey(e){
const mac= /Mac|iPhone|iPad/.test(navigator.platform||"");
if(!(mac?e.metaKey:e.ctrlKey)||e.shiftKey||e.altKey||e.code !=="KeyD")return;
if(!(e.target&&e.target.closest&&e.target.closest("#noteEditor, .hud-left")))return;
e.preventDefault();
if(e.repeat)return;
_vtOpenTodayNote();
}
document.addEventListener("keydown",_vtDailyKey);

function _vtWire(){
if(_vtWired)return;_vtWired=true;
const input=document.getElementById("vaultSearch");
const clearBtn=document.getElementById("vaultSearchClear");
const chipName=document.getElementById("vsModeName");
const chipContent=document.getElementById("vsModeContent");
const tree=document.getElementById("vaultTree");
const results=document.getElementById("vaultResults");
if(!input||!tree)return;
let mode="name",t=null;
const apply=()=>{
const q=input.value.trim();
if(clearBtn)clearBtn.hidden=!q;
if(!q){results.hidden=true;tree.hidden=false;return;}
tree.hidden=true;results.hidden=false;
if(mode==="name")_vtNameSearch(q);else _vtSearchContent(q);
};
const deb=()=>{clearTimeout(t);t=setTimeout(apply,mode==="name"?150:280);};
input.addEventListener("input",deb);
input.addEventListener("keydown",(e)=>{
if(e.key==="Enter"){clearTimeout(t);apply();}
else if(e.key==="Escape"){input.value="";apply();}
});
if(clearBtn)clearBtn.onclick=()=>{input.value="";apply();input.focus();};
const setMode=(m)=>{mode=m;chipName.classList.toggle("active",m==="name");chipContent.classList.toggle("active",m==="content");apply();};
chipName.onclick=()=> setMode("name");
chipContent.onclick=()=> setMode("content");
const nf=document.getElementById("vtNewFile"),nd=document.getElementById("vtNewDir"),rf=document.getElementById("vtRefresh");
const dn=document.getElementById("vtDaily");
if(dn)dn.onclick=()=> _vtOpenTodayNote();
if(rf)rf.onclick=()=>{_vtCache.clear();_vtIndex=null;renderVaultTree();};
if(nf)nf.onclick=()=> _vtCreateMenu(nf,_vtHome||"",true);
if(nd)nd.onclick=async()=>{
const done=await _askFileName({title:window.t("cs.fm_new_dir_title"),saveLabel:window.t("cs.fm_create_do")},(n)=>{
const fd=new FormData();fd.append("brain",fbrain());fd.append("path",_vtHome||"");fd.append("name",n);
return _fileOpError("/files/mkdir",fd);
});
if(done){_vtCache.clear();renderVaultTree();}
};



const vc=document.getElementById("vtCollapse"),ve=document.getElementById("vtExpand");
const datVaultThu=(thu)=>{
document.body.classList.toggle("vault-thu",thu);
try{localStorage.setItem("javis_vault_thu",thu?"1":"0");}catch(e){}
};
if(vc)vc.onclick=()=> datVaultThu(true);
if(ve)ve.onclick=()=> datVaultThu(false);
}






async function renderVaultTree(opts){
const tree=document.getElementById("vaultTree");if(!tree)return;
_vtWire();
tree.hidden=false;
const results=document.getElementById("vaultResults");if(results)results.hidden=true;
tree.innerHTML=`<div class="vt-info pg-loading">${esc(window.t("common.loading"))}</div>`;
const pins=window.JavisVaultPins,fresh=!(opts&&opts.keepState);
const[items,prefs]=await Promise.all([_vtList(null),pins.load(fbrain(),fresh)]);
tree.innerHTML="";
if(!items.length){tree.innerHTML=`<div class="vt-info">${esc(window.t("cs.vt_vault_empty"))}</div>`;return;}
const home=_vtHome||"";
const parts=pins.splitRoot(items,prefs,home);
if(parts.pinned.length){
const zone=document.createElement("div");zone.className="vt-pins";
parts.pinned.forEach(p=> zone.appendChild(_vtRowEl(p.item,p.parent,0,pins.toBrain(p.parent,home)||"")));
tree.appendChild(zone);
}
parts.rest.forEach(it=> tree.appendChild(_vtRowEl(it,home,0)));
if(fresh)await _vtOpenPaths(pins.openPlan(prefs,home));
}

function _vtMarkActive(rel){
_vtActivePath=rel;
const tree=document.getElementById("vaultTree");if(!tree)return;
tree.querySelectorAll(".vt-node.active").forEach(n=> n.classList.remove("active"));
if(rel){
const sel=(window.CSS&&CSS.escape)?CSS.escape(rel):rel.replace(/"/g,'\\"');
tree.querySelectorAll(`.vt-node[data-rel="${sel}"]`).forEach(n=> n.classList.add("active"));
}
}

function _neKeyHandler(e){
const ed=document.getElementById("noteEditor");if(!ed||ed.hidden)return;
if((e.ctrlKey||e.metaKey)&&(e.key==="s"||e.key==="S")){e.preventDefault();if(_neSaveFn)_neSaveFn();}



else if(e.altKey&&e.key==="ArrowLeft"){e.preventDefault();_neDiLichSu(-1);}
else if(e.altKey&&e.key==="ArrowRight"){e.preventDefault();_neDiLichSu(1);}




else if(e.key==="Escape"){
if(_neBarKeepsEsc(e.target))return;
if(_neOTextNgoai(e.target))return;
e.preventDefault();e.stopPropagation();closeNote();
}
}






function _neOTextNgoai(el){
if(!el||_neTrongEditor(el))return false;
return !!(el.hasAttribute&&el.hasAttribute("data-esc"));
}


function _neBarKeepsEsc(el){
if(window.JavisEditorBar&&window.JavisEditorBar.isMenuOpen())return true;
return !!(el&&el.classList&&el.classList.contains("eb-rename"));
}



function _neTrongEditor(target){
const ed=document.getElementById("noteEditor");
return !!(ed&&!ed.hidden&&ed.contains(target));
}
document.addEventListener("mousedown",(e)=>{
if((e.button===3||e.button===4)&&_neTrongEditor(e.target))e.preventDefault();
});
document.addEventListener("auxclick",(e)=>{
if(!_neTrongEditor(e.target))return;
if(e.button===3){e.preventDefault();_neDiLichSu(-1);}
else if(e.button===4){e.preventDefault();_neDiLichSu(1);}
});




function _neSyncFull(){
const ed=document.getElementById("noteEditor");
document.body.classList.toggle("ne-full-on",
!!(ed&&!ed.hidden&&ed.classList.contains("ne-full")));
}

function closeNote(){
_neHideLocationSide();
const ed=document.getElementById("noteEditor");if(!ed)return;
_neDropPz();
ed.hidden=true;ed.classList.remove("ne-full");_neSyncFull();


_returnNoteEditor();
_neDropAssist();
document.getElementById("neBody").innerHTML="";document.getElementById("neActions").innerHTML="";

const _neSh=document.getElementById("neShare");
if(_neSh){_neSh.innerHTML="";_neSh.hidden=true;}
_neSaveFn=null;
_neOpenRel="";
_neLayNoiDung=null;_neGocText=null;


document.removeEventListener("keydown",_neKeyHandler,true);
_vtMarkActive(null);


if(typeof _fmSauKhiDong==="function"){const f=_fmSauKhiDong;_fmSauKhiDong=null;try{f();}catch(e){}}
try{recomputeGraph();}catch(e){}
}


if(typeof window !=="undefined")window.JavisCloseNote=closeNote;

async function _neRenameCur(rel,it,newName){
const oldname=(it&&it.name)||rel.split("/").pop();

const EB=window.JavisEditorBar;
if(newName===undefined&&EB&&_neTitleCtl&&EB.renameInline(_neTitleCtl,oldname,(v)=> _neRenameCur(rel,it,v)))return;
const nn=newName===undefined?prompt(window.t("cs.fm_new_name"),oldname):newName;
if(!nn||nn===oldname)return;
if(_neSaveFn){try{await _neSaveFn();}catch(e){}}
const fd=new FormData();fd.append("brain",fbrain());fd.append("path",rel);fd.append("newname",nn);


const renameError=await _fileOpError("/files/rename",fd);
if(renameError){toast(renameError,true);return;}
await _vtRebuildReExpand(null);
const dir=rel.includes("/")?rel.slice(0,rel.lastIndexOf("/")):"";
const newRel=dir?dir + "/" + nn:nn;
const ext=nn.includes(".")?"." + nn.split(".").pop().toLowerCase():".md";


_neLichSu.forEach(n=>{if(n.rel===rel){n.rel=newRel;n.name=nn;n.ext=ext;}});
openNote(newRel,{name:nn,ext:ext,type:"file"});
}
async function _neDeleteCur(rel,it,confirmed){
const name=(it&&it.name)||rel.split("/").pop();

if(!confirmed&&!confirm(window.t("cs.vt_del_file",{ten:name})))return;
await _neDropAssist(true);
const fd=new FormData();fd.append("brain",fbrain());fd.append("path",rel);
try{await fetch("/files/delete",{method:"POST",body:fd});}catch(e){}

try{
const p=window.JavisPin&&window.JavisPin.get();
if(p&&p.rel===rel)window.JavisPin.clear();
}catch(e){}

const truoc=_neLichSu.slice(0,_neViTri + 1).filter(n=> n.rel !==rel).length;
_neLichSu=_neLichSu.filter(n=> n.rel !==rel);
_neViTri=Math.min(truoc - 1,_neLichSu.length - 1);
closeNote();
await _vtRebuildReExpand(null);
}
function _neHideLocationSide(){
const side=document.getElementById("neLocationSide");
if(side){_returnVaultPanel();side.remove();}
}

async function _neShowLocation(rel){
const editor=document.getElementById("noteEditor");
if(editor){editor.classList.remove("ne-full");_neSyncFull();}
const workspace=document.getElementById("wsPage");
const chat=document.getElementById("chatPage");
const files=document.getElementById("fmEdit");
if(workspace){


if(window.JavisNav&&window.JavisNav.go){
window.JavisNav.go("files");
await new Promise((r)=> setTimeout(r,350));
}
document.body.classList.remove("vault-thu");
}else if(chat){
window.JavisChatSide?.tab("files");
chat.classList.remove("side-thu");
chat.classList.add("side-open");
}else if(files){
let side=document.getElementById("neLocationSide");
if(!side){
side=document.createElement("aside");side.id="neLocationSide";
side.className="ne-location-side cside-pane";
const close=document.createElement("button");close.type="button";
close.className="ws-ico";close.innerHTML=X_ICON;
close.setAttribute("aria-label",window.t("common.close"));
close.onclick=_neHideLocationSide;
side.appendChild(close);files.prepend(side);
_borrowVaultPanel(side);
}
}else{
document.body.classList.remove("vault-thu");
}
await _vtRevealInTree(rel);
}



function _neShownPath(rel){
const home=typeof _vtHome==="string"?_vtHome:"";
return home&&String(rel).indexOf(home + "/")===0?String(rel).slice(home.length + 1):rel;
}
function _neCommonBtns(actions,rel,it){





const mk=(label,title,fn,cls)=>{
const b=document.createElement("button");b.type="button";b.innerHTML=label;
if(title){b.title=title;b.setAttribute("aria-label",title);}
if(cls)b.className=cls;
b.onclick=fn;return b;
};
const ed=document.getElementById("noteEditor");
const EB=window.JavisEditorBar;




let share=null;
if(window.JavisShareBtn){
const hop=document.getElementById("neShare");
if(hop){hop.innerHTML="";hop.hidden=true;}
share=window.JavisShareBtn(fbrain(),rel,hop,"eb-ib eb-wide");
actions.appendChild(share);
}
if(EB){
const name=(it&&it.name)||rel.split("/").pop();
const shown=(el)=> !!(el&&el.getClientRects&&el.getClientRects().length);


const items=()=>{
const count=_neTitleCtl&&_neTitleCtl.countEl;
const fwd=document.querySelector("#neNav button:last-child");
return[
{header:{icon:_fileIcon(it&&it.ext),title:name,sub:_neShownPath(rel),meta:(count&&count.dataset.full)||""}},
actions.querySelector(".ne-seg")?{modes:actions.querySelector(".ne-seg")}:null,
share&&!shown(share)?{icon:"share-2",label:window.t("fedit.share_title"),short:window.t("ebar.share"),tile:true,run:()=> share.click()}:null,
{icon:"copy",label:window.t("common.copy_path"),tile:true,run:()=>{if(window.JavisCopy)window.JavisCopy(rel,more);}},
{icon:"folder",label:window.t("cs.ne_file_location"),run:()=> _neShowLocation(rel)},
{icon:"external-link",label:window.t("cs.ne_open_tab"),tile:true,run:()=> window.open(_vtRaw(rel),"_blank")},
{icon:"download",label:window.t("cs.ne_dl_link"),tile:true,run:()=> _dlFile(rel)},
fwd&&!shown(fwd)?{icon:"chevron-right",label:window.t("cs.ne_fwd"),disabled:fwd.disabled,run:()=> fwd.click()}:null,
{sep:true},
{icon:"pencil",label:window.t("cs.ne_rename_file"),run:()=> _neRenameCur(rel,it)},
{sep:true},
{icon:"trash-2",label:window.t("cs.ne_del_file"),danger:true,confirm:window.t("cs.vt_del_file",{ten:name}),
run:()=> _neDeleteCur(rel,it,true)},
];
};
const more=EB.menuButton("ellipsis",window.t("ebar.more"),items);
actions.appendChild(more);
}else{

const name=(it&&it.name)||rel.split("/").pop();
[["copy",window.t("common.copy_path"),(b)=>{if(window.JavisCopy)window.JavisCopy(rel,b);}],
["folder",window.t("cs.ne_file_location"),()=> _neShowLocation(rel)],
["pencil",window.t("cs.ne_rename_file"),()=> _neRenameCur(rel,it)],
["trash-2",window.t("cs.ne_del_file")+ ": " + name,()=> _neDeleteCur(rel,it)],
["external-link",window.t("cs.ne_open_tab"),()=> window.open(_vtRaw(rel),"_blank")],
["download",window.t("cs.fm_dl_title"),()=> _dlFile(rel)]].forEach(([icon,label,run])=>{
const b=mk(ic(icon),label,()=> run(b));
actions.appendChild(b);
});
}
actions.appendChild(mk(ic("maximize"),window.t("cs.ne_zoom"),()=>{ed.classList.toggle("ne-full");_neSyncFull();},"eb-desk"));
actions.appendChild(mk(X_ICON,window.t("cs.ne_close"),closeNote));
}
function _neRenderDownload(body,actions,rel,it){
body.className="ne-body";
body.innerHTML=`<div class="ne-dl"><div class="ne-dl-ico">${_fileIcon(it.ext)}</div>`
+ `<div>${esc(window.t("cs.ne_dl_note"))}<br><b>${esc(it.name)}</b></div>`
+ `<div><a href="${_vtRaw(rel,1)}">⤓ ${esc(window.t("cs.ne_dl_link"))}</a> &nbsp;·&nbsp; <a href="${_vtRaw(rel)}" target="_blank">↗ ${esc(window.t("cs.ne_open_tab"))}</a></div></div>`;
_neCommonBtns(actions,rel,it);
}





function _neRenderMissing(body,actions,rel,it,loi){
body.className="ne-body";
body.innerHTML=`<div class="ne-dl"><div class="ne-dl-ico">${_fileIcon(it.ext)}</div>`
+ `<div><b>${esc(loi||window.t("cs.ne_notfound"))}</b><br>`
+ `${esc(window.t("cs.ne_miss_a"))} <code>${esc(rel)}</code> ${esc(window.t("cs.ne_miss_b"))}<br>`
+ `${esc(window.t("cs.ne_miss_c"))}</div>`
+ `<div class="ne-hits" id="neMissHits"><span class="dim">${esc(window.t("cs.ne_miss_wait"))}</span></div></div>`;
const ed=document.getElementById("noteEditor");
actions.innerHTML="";
const b=document.createElement("button");
b.innerHTML=X_ICON;b.title=window.t("cs.ne_close");b.onclick=closeNote;
actions.appendChild(b);
if(ed)ed.classList.remove("ne-full");
_neSyncFull();
_neTimFileGan(String(rel).split("/").pop(),body.querySelector("#neMissHits"));
}



async function _neTimFileGan(ten,host){
if(!host||!ten)return;
let items=[];
try{
const r=await fetch(`/files/search?brain=${encodeURIComponent(fbrain())}&q=${encodeURIComponent(ten)}&mode=name&limit=8`);
items=((await r.json())||{}).items||[];
}catch(e){}
if(!host.isConnected)return;
if(!items.length){host.innerHTML=`<span class="dim">${esc(window.t("cs.ne_miss_none"))}</span>`;return;}
host.innerHTML=`<span class="dim">${esc(window.t(items.length===1?"cs.fm_miss_one":"cs.fm_miss_many"))}</span>`;
items.forEach(hit=>{
const b=document.createElement("button");
b.type="button";


const nhan=(_vtHome&&String(hit.path||"").indexOf(_vtHome + "/")===0)
?hit.path.slice(_vtHome.length + 1):(hit.path||hit.name);
b.innerHTML=`${_fileIcon(hit.ext||"")} ${esc(nhan)}`;
b.onclick=()=>{
openNote(hit.path,{name:hit.name,ext:hit.ext||"",type:"file"});
try{_vtRevealInTree(hit.path);}catch(e){}
};
host.appendChild(b);
});
}


let _tdPromise=null,_td=null;
function _ensureTurndown(){
if(window.TurndownService)return Promise.resolve();
if(_tdPromise)return _tdPromise;
const load=(src)=> new Promise((res)=>{const s=document.createElement("script");s.src=src;s.onload=res;s.onerror=res;document.head.appendChild(s);});
_tdPromise=load("https://unpkg.com/turndown@7.2.0/dist/turndown.js")
.then(()=> load("https://unpkg.com/turndown-plugin-gfm@1.0.2/dist/turndown-plugin-gfm.js"));
return _tdPromise;
}

function _mdFromHtml(html){
if(!window.TurndownService)return null;
if(!_td){
_td=new window.TurndownService({headingStyle:"atx",bulletListMarker:"-",codeBlockStyle:"fenced",emDelimiter:"*"});
try{if(window.turndownPluginGfm)_td.use(window.turndownPluginGfm.gfm);}catch(e){}
_td.addRule("wikilink",{filter:(n)=> n.nodeName==="A"&&n.getAttribute("data-vault-path")!=null,
replacement:(c,n)=>{
const p=n.getAttribute("data-vault-path");
const cls=n.getAttribute("class")||"";
if(n.querySelector&&n.querySelector("img"))return c;
if(cls.indexOf("jv-fcode")>=0)return c;
if(cls.indexOf("jv-wikilink")>=0){
const alias=n.getAttribute("data-wiki-alias");
return "[[" + p +(alias?"|" + alias:"")+ "]]";
}

return "[" +(c||p)+ "](" + p +(n.getAttribute("data-vault-line")||"")+ ")";
}});



_td.addRule("wikiimg",{filter:(n)=> n.nodeName==="IMG"&&n.getAttribute("data-vault-path")!=null,
replacement:(c,n)=>{
const p=n.getAttribute("data-vault-path");
const size=n.getAttribute("data-img-size");
const alias=n.getAttribute("data-img-alias");
if(size)return "![[" + p + "|" + size + "]]";
if(n.getAttribute("data-img-wiki")==="1")return "![[" + p +(alias?"|" + alias:"")+ "]]";

return "![" +(n.getAttribute("alt")||"")+ "](" + p.replace(/ /g,"%20")+ ")";
}});




_td.addRule("jvfrontmatter",{filter:(n)=> n.nodeName==="DIV"&&n.classList.contains("jv-fm"),
replacement:(c,n)=>{
let t=n.getAttribute("data-fm")||"";
try{t=decodeURIComponent(t);}catch(e){}
return t.replace(/\s+$/,"");
}});
_td.addRule("jvdataview",{filter:(n)=> n.nodeName==="DIV"&&n.classList.contains("jv-dataview"),
replacement:(c,n)=>{
let q=n.getAttribute("data-dv-q")||"";
try{q=decodeURIComponent(q);}catch(e){}
return "\n\n```" +(n.getAttribute("data-dv-lang")||"dataview")+ "\n" + q + "\n```\n\n";
}});
_td.addRule("jvcodewrap",{filter:(n)=> n.nodeName==="DIV"&&n.classList.contains("code-wrap"),
replacement:(c,n)=>{
const pre=n.querySelector("pre.code-block");
let lang=(n.querySelector(".code-lang")||{textContent:""}).textContent.trim();
if(lang==="text")lang="";
return "\n\n```" + lang + "\n" +(pre?pre.textContent:"")+ "\n```\n\n";
}});
_td.addRule("jvartifact",{filter:(n)=> n.nodeName==="DIV"&&n.classList.contains("jv-art"),
replacement:(c,n)=>{
const art=window.JavisArtifacts&&window.JavisArtifacts.get&&window.JavisArtifacts.get(n.getAttribute("data-art"));
if(!art)return c;
return "\n\n```" +(art.lang||(art.type==="code"?"":art.type))+ "\n" + art.code + "\n```\n\n";
}});
}
try{return _td.turndown(html);}catch(e){return null;}
}








function _neBuildToolbar(host,ctx,opts){
if(!host)return null;
const EC=window.JavisEditorCmds;
if(!EC){host.innerHTML="";return null;}
if(window.JavisEditorBar){
const bar=window.JavisEditorBar.formatBar(host,ctx,opts);
if(ctx.wys)window.JavisEditorBar.selectionBar(ctx.wys,ctx);
return bar;
}
host.innerHTML="";
EC.CMDS.forEach((c)=>{
const b=document.createElement("button");b.type="button";
b.title=EC.btnTitle(c);



b.innerHTML=EC.btnHtml(c);
if(c.btn.style)b.style.cssText +=c.btn.style;
b.onmousedown=(e)=> e.preventDefault();

b.onclick=()=>{EC.run(c.id,ctx);if(ctx.onChange)ctx.onChange();};
host.appendChild(b);
});
}







function _neGanDemTu(host,doc,nguon){
if(!host||!window.JavisWordCount)return()=>{};
const inLine=!!(host.classList&&host.classList.contains("ne-count"));
const el=inLine?host:document.createElement("span");
el.className="ne-count";
let lg="vi";
try{lg=window.JavisI18n.lang();}catch(e){}
const loc=lg==="en"?"en-US":"vi-VN";
const so=(n)=> Number(n||0).toLocaleString(loc);
const ve=()=>{
let r;
try{const d=doc();r=window.JavisWordCount.dem(d.text,{md:d.md});}catch(e){return;}
const full=window.t("cs.ne_count",{words:so(r.words),chars:so(r.chars)});
const noSpace=window.t("cs.ne_count_title",{nospace:so(r.charsNoSpace)});
el.textContent=inLine?window.t("cs.ne_count_words",{words:so(r.words)}):full;
el.title=inLine?full + ". " + noSpace:noSpace;
if(el.dataset)el.dataset.full=full;
};
let timer=null;
const hen=()=>{clearTimeout(timer);timer=setTimeout(ve,250);};
(nguon||[]).forEach((n)=>{if(n)n.addEventListener("input",hen);});
if(!inLine)host.appendChild(el);
ve();
return hen;
}



if(typeof window !=="undefined"){
window.JavisNoteEditor={
ensureTurndown:_ensureTurndown,
mdFromHtml:_mdFromHtml,
buildToolbar:_neBuildToolbar,
ganDemTu:_neGanDemTu,
};
}

















function _neVetMoi(lichSu,viTri,nut,max){
if(!nut||!nut.rel)return{lichSu,viTri};

if(viTri >=0&&lichSu[viTri]&&lichSu[viTri].rel===nut.rel){
const ra=lichSu.slice();ra[viTri]=nut;
return{lichSu:ra,viTri};
}


const ra=lichSu.slice(0,viTri + 1);
ra.push(nut);

while(ra.length > max)ra.shift();
return{lichSu:ra,viTri:ra.length - 1};
}

function _neDayLichSu(rel,it){
const nut={rel:rel||"",name:(it&&it.name)||String(rel||"").split("/").pop(),
ext:(it&&it.ext)||""};
const kq=_neVetMoi(_neLichSu,_neViTri,nut,NE_LICH_SU_MAX);
_neLichSu=kq.lichSu;_neViTri=kq.viTri;
}





function _neCoSuaChua(){
if(!_neSaveFn||!_neLayNoiDung||_neGocText==null)return false;
try{return _neLayNoiDung()!==_neGocText;}catch(e){return false;}
}

function _neVeNutLui(){
const host=document.getElementById("neNav");
if(!host)return;
const truoc=_neViTri > 0?_neLichSu[_neViTri - 1]:null;
const sau=_neViTri >=0&&_neViTri < _neLichSu.length - 1?_neLichSu[_neViTri + 1]:null;
host.innerHTML="";
[[truoc,-1,"chevron-left",window.t("cs.ne_back"),window.t("cs.ne_back_none"),"Alt+←"],
[sau,1,"chevron-right",window.t("cs.ne_fwd"),window.t("cs.ne_fwd_none"),"Alt+→"]]
.forEach(([dich,buoc,icon,nhan,khiTrong,phim])=>{
const b=document.createElement("button");
b.type="button";
b.innerHTML=ic(icon);
b.disabled=!dich;
b.title=dich?`${nhan}: ${dich.name} (${phim})`:`${khiTrong} (${phim})`;
b.setAttribute("aria-label",b.title);
b.onclick=()=> _neDiLichSu(buoc);

if(buoc > 0)b.className="eb-wide eb-desk";
host.appendChild(b);
});
}

async function _neDiLichSu(buoc){
const dich=_neLichSu[_neViTri + buoc];
if(!dich)return;


if(_neCoSuaChua()&&(await _neSaveFn())===false)return;
_neViTri +=buoc;
_neDangDiLichSu=true;
openNote(dich.rel,{name:dich.name,ext:dich.ext,type:"file"});
try{_vtRevealInTree(dich.rel);}catch(e){}
}

async function openNote(rel,it,opts){
const ed=document.getElementById("noteEditor");if(!ed)return;


if(!window.JavisEditorBar&&window.JavisNapCham){try{await window.JavisNapCham.cho("editor");}catch(e){}}
it=it||{};const ext=(it.ext||"").toLowerCase();



if(_neOpenRel&&_neOpenRel !==(rel||"")&&_neCoSuaChua()){
if((await _neSaveFn())===false)return;
}

await _neDropAssist();
const laLichSu=_neDangDiLichSu;
_neDangDiLichSu=false;
if(!laLichSu)_neDayLichSu(rel,it);
_neVeNutLui();






const daMo=!ed.hidden;
ed.hidden=false;
if(opts&&opts.full)ed.classList.add("ne-full");
else if(!daMo||(opts&&opts.inPlace))ed.classList.remove("ne-full");
_neSyncFull();
_neOpenRel=rel||"";
_neLayNoiDung=null;_neGocText=null;



if(document.body.classList.contains("on-chat")||document.body.classList.contains("on-teams"))_borrowNoteEditor();
else if(document.body.classList.contains("on-files"))_borrowNoteEditor(document.getElementById("fmEdit"));
document.removeEventListener("keydown",_neKeyHandler,true);
document.addEventListener("keydown",_neKeyHandler,true);
try{if(window.__javisGraph&&window.__javisGraph.pause)window.__javisGraph.pause();}catch(e){}

const titleEl=document.getElementById("neTitle");
_neTitleCtl=window.JavisEditorBar
?window.JavisEditorBar.title(titleEl,{icon:_fileIcon(ext),name:it.name||rel,
path:_neShownPath(rel)})
:null;
if(!_neTitleCtl)titleEl.innerHTML=`<span class="vt-ico">${_fileIcon(ext)}</span>${esc(it.name||rel)}`;
const actions=document.getElementById("neActions");const body=document.getElementById("neBody");
_neDropPz();
actions.innerHTML="";body.innerHTML="";body.className="ne-body";_neSaveFn=null;

if(VT_IMG_EXTS.includes(ext)){
body.innerHTML=`<div class="ne-img"><img src="${_vtRaw(rel)}" alt="${esc(it.name||"")}" draggable="false"></div>`;

const pic=body.querySelector(".ne-img img");
pic.onload=()=>{
if(!window.JavisPanZoom||!pic.isConnected||!pic.naturalWidth)return;
_nePz=window.JavisPanZoom.attach(pic.parentNode,pic,{w:pic.naturalWidth,h:pic.naturalHeight});
};
_neCommonBtns(actions,rel,it);_vtMarkActive(null);return;
}
if(VT_VIDEO_EXTS.includes(ext)){
body.innerHTML=`<div class="ne-img"><video src="${_vtRaw(rel)}" controls playsinline preload="metadata"></video></div>`;

const clip=body.querySelector("video");
clip.onerror=()=>{
if(!clip.isConnected)return;
actions.innerHTML="";_neRenderDownload(body,actions,rel,it);
};
_neCommonBtns(actions,rel,it);_vtMarkActive(null);return;
}







if(VT_DOC_EXTS.includes(ext)||VT_FRAME_EXTS.includes(ext)){
const draw=(mode)=>{
actions.innerHTML="";body.className="ne-body";
body.innerHTML=`<div class="dv"><div class="vt-info" style="padding:16px">${esc(window.t("cs.ne_opening"))}</div></div>`;
const host=body.firstChild;
_neCommonBtns(actions,rel,it);_vtMarkActive(null);
_goiNhom("docview",()=> host.isConnected&&window.JavisDocView.open({host,body,actions,mode,draw,rel,ext,
brain:fbrain(),name:it.name||rel,icon:_fileIcon(ext),rawUrl:_vtRaw(rel),dlUrl:_vtRaw(rel,1),
close:closeNote,closeIcon:X_ICON,missing:()=> _neRenderMissing(body,actions,rel,it)}))
.catch(()=>{if(host.isConnected){actions.innerHTML="";_neRenderDownload(body,actions,rel,it);}});
};
draw("");return;
}
if(VT_TEXT_EXTS.includes(ext)){
body.innerHTML=`<div class="vt-info" style="padding:16px">${esc(window.t("cs.ne_opening"))}</div>`;
let resp,d={};
try{resp=await fetch(`/files/read?brain=${encodeURIComponent(fbrain())}&path=${encodeURIComponent(rel)}`);d=await resp.json().catch(()=>({}));}
catch(e){_neRenderDownload(body,actions,rel,it);return;}


if(resp.status===404){_neRenderMissing(body,actions,rel,it,d.error);return;}
if(!resp.ok||d.error||d.content==null){_neRenderDownload(body,actions,rel,it);return;}



try{if(window.JavisPin&&d.abs)window.JavisPin.set({name:d.name||it.name||rel,rel,abs:d.abs});}catch(e){}
const isMd=ext===".md";
if(isMd){try{await _ensureTurndown();}catch(e){}}
const wysOk=isMd&&!!window.TurndownService;
body.className="ne-body" +(isMd?(wysOk?" ne-md mode-wys":" ne-md mode-source"):" mode-source");
body.innerHTML=isMd
?`<div class="ne-fmt"></div><div class="ne-panes"><div class="ne-prev ne-wys" id="neWys" contenteditable="true" spellcheck="false"></div><div class="ne-src"><textarea id="neText" spellcheck="false"></textarea></div></div>`
:`<div class="ne-src"><textarea id="neText" spellcheck="false"></textarea></div>`;
const ta=document.getElementById("neText");ta.value=d.content||"";
let mdGetter=null;
let auto=null;
const pokeAuto=()=>{if(auto)auto.poke();};
let applyText=(txt)=>{ta.value=txt;};
let micTarget=()=>({kind:"ta",el:ta});
let fmtBar=null;
let typingAreas=[ta];
if(isMd){
const wys=document.getElementById("neWys");


const neThuMuc=rel.includes("/")?rel.slice(0,rel.lastIndexOf("/")):"";


wys.innerHTML=window.mdToHtml?window.mdToHtml(ta.value,null,{trinhSua:true,thuMuc:neThuMuc}):esc(ta.value);
let curMode=wysOk?"wys":"source";

wys.addEventListener("jv-task-toggle",()=>{if(_neSaveFn)_neSaveFn();});
const wysToSrc=()=>{const md=_mdFromHtml(wys.innerHTML);if(md !=null)ta.value=md;};
const srcToWys=()=>{wys.innerHTML=window.mdToHtml?window.mdToHtml(ta.value,null,{trinhSua:true,thuMuc:neThuMuc}):esc(ta.value);};
applyText=(txt)=>{ta.value=txt;srcToWys();if(demLai)demLai();};
micTarget=()=>(curMode==="wys"?{kind:"wys",el:wys}:{kind:"ta",el:ta});
let demLai=null;

fmtBar=_neBuildToolbar(body.querySelector(".ne-fmt"),{mode:()=> curMode,ta,wys,
onChange:()=>{if(demLai)demLai();pokeAuto();}},
{onDone:()=>{if(_neSaveFn)_neSaveFn();}});
typingAreas=[wys,ta];


demLai=_neGanDemTu(_neTitleCtl?_neTitleCtl.countEl:body.querySelector(".ne-fmt"),
()=>(curMode==="wys"?{text:wys.innerText,md:false}:{text:ta.value,md:true}),[ta,wys]);
mdGetter=()=>(curMode==="wys"?(_mdFromHtml(wys.innerHTML)!=null?_mdFromHtml(wys.innerHTML):ta.value):ta.value);

const seg=document.createElement("span");seg.className="ne-seg eb-desk";
[[window.t("common.edit"),"mode-wys"],[window.t("cs.ne_source"),"mode-source"]].forEach(([lbl,cls])=>{
const b=document.createElement("button");b.type="button";b.textContent=lbl;b.classList.toggle("active",cls===(curMode==="wys"?"mode-wys":"mode-source"));
b.onclick=()=>{
const toSrc=cls==="mode-source";
if(toSrc&&curMode==="wys")wysToSrc();
else if(!toSrc&&curMode==="source")srcToWys();
curMode=toSrc?"source":"wys";
body.className="ne-body ne-md " + cls;
if(demLai)demLai();
if(fmtBar&&fmtBar.refresh)fmtBar.refresh();
try{if(window.JavisEditorBar)window.JavisEditorBar.hideSelectionBar();}catch(e){}
seg.querySelectorAll("button").forEach(x=> x.classList.remove("active"));b.classList.add("active");
};
seg.appendChild(b);
});
actions.appendChild(seg);
}else{



try{
const hlLang=window.JavisCodeHL?window.JavisCodeHL.langFromPath(rel):"";
if(hlLang)window.JavisCodeHL.attach(ta,hlLang);
}catch(e){}


_neGanDemTu(_neTitleCtl?_neTitleCtl.countEl:actions,()=>({text:ta.value,md:false}),[ta]);

if(window.JavisHtmlPreview&&window.JavisHtmlPreview.isHtmlPath(rel))_neHtmlTabs(body,actions,ta,rel);
}


const getter=()=>(mdGetter?mdGetter():ta.value);
_neLayNoiDung=getter;
try{_neGocText=_neLayNoiDung();}catch(e){_neGocText=null;}


const write=async(content,o)=>{
const fd=new FormData();fd.append("brain",fbrain());fd.append("path",rel);fd.append("content",content);
try{
const r=await(await fetch("/files/write",{method:"POST",body:fd,keepalive:!!(o&&o.keepalive)})).json();
if(r.ok){
if(_neLayNoiDung===getter)_neGocText=content;
return true;
}
}catch(e){}
return false;
};



const titleCtl=_neTitleCtl;
let saveBtn=null;
if(!titleCtl){
saveBtn=document.createElement("button");saveBtn.type="button";
saveBtn.innerHTML=SAVE_ICON + " " + esc(window.t("common.save"));saveBtn.title=window.t("cs.ne_save_title");
}
const paintSave=(st)=>{
if(titleCtl){titleCtl.save(st);return;}
saveBtn.innerHTML=st==="saved"?CHECK_ICON + " " + esc(window.t("cs.ne_saved"))
:st==="saving"?SAVE_ICON + " " + esc(window.t("cs.ne_saving"))
:st==="error"?WARN_ICON + " " + esc(window.t("cs.ne_save_err"))
:SAVE_ICON + " " + esc(window.t("common.save"));
saveBtn.title=window.t(st==="error"?"cs.ne_save_err_title":"cs.ne_save_title");
};
if(window.JavisAutosave){
auto=window.JavisAutosave.attach({
key:fbrain()+ "::" + rel,
original:d.content||"",
get:getter,
baseline:_neGocText,
save:write,
sources:[ta,document.getElementById("neWys")],
apply:applyText,
onStatus:paintSave,
onRestored:()=>{try{toast(window.t("cs.ne_draft_restored"));}catch(e){}},
});
_neAuto=auto;
_neSaveFn=()=> auto.flush();
}else{
_neSaveFn=async()=>{const ok=await write(getter());paintSave(ok?"saved":"error");return ok;};
}
if(titleCtl){titleCtl.save("idle");titleCtl.onRetry(()=> _neSaveFn&&_neSaveFn());}
else{saveBtn.onclick=()=> _neSaveFn();actions.appendChild(saveBtn);}



if(window.JavisEditorDictate&&(isMd||ext===".txt")){
_neMic=window.JavisEditorDictate.attach({
host:(fmtBar&&fmtBar.micSlot)||body.querySelector(".ne-fmt")||actions,
target:micTarget,
onChange:pokeAuto,
});
if(fmtBar)_neMic.button.classList.add("eb-ib");
else if(saveBtn&&!body.querySelector(".ne-fmt"))actions.insertBefore(_neMic.button,saveBtn);
}
_neCommonBtns(actions,rel,it);

if(window.JavisEditorBar){
_neTyping=window.JavisEditorBar.typing(document.getElementById("noteEditor"),typingAreas,
{onDone:()=>{if(_neSaveFn)_neSaveFn();},dockHost:isMd?null:document.getElementById("noteEditor")});
}
_vtMarkActive(isMd?rel:null);

const phone=!!(window.JavisEditorBar&&window.JavisEditorBar.isPhone());
if(!body.classList.contains("mode-preview")&&!phone)ta.focus();
return;
}
_neRenderDownload(body,actions,rel,it);_vtMarkActive(null);
}



function _neHtmlTabs(body,actions,ta,rel){
const HP=window.JavisHtmlPreview;
const prev=document.createElement("div");
prev.className="ne-prev ne-html-prev";
body.appendChild(prev);
body.className="ne-body mode-preview";
let shown=null;
const draw=()=>{
if(shown===ta.value)return;
shown=ta.value;
HP.render(prev,ta.value,rel,(p)=> _vtRaw(p));
};

const seg=document.createElement("span");seg.className="ne-seg eb-desk";
[["preview",window.t("crender.ap_preview")],["source",window.t("crender.ap_source")]].forEach(([mode,lbl])=>{
const b=document.createElement("button");b.type="button";b.textContent=lbl;
b.classList.toggle("active",mode==="preview");
b.onclick=()=>{
body.className="ne-body mode-" + mode;
seg.querySelectorAll("button").forEach(x=> x.classList.toggle("active",x===b));
if(mode==="preview")draw();else ta.focus();
};
seg.appendChild(b);
});
actions.insertBefore(seg,actions.firstChild);
draw();
}




window.addEventListener("javis:i18n",()=>{
try{
const st=window.Alpine&&Alpine.store("nav");
if(st)st.i18nTick++;
}catch(e){}




try{
const st=window.Alpine&&Alpine.store("nav");
if(st&&st.active==="workspace"&&window.JavisWorkspace
&&window.JavisWorkspace.dungKhiChuaCoTuDien&&window.JavisWorkspace.dungKhiChuaCoTuDien()){
renderPage("workspace");
}
}catch(e){}
try{window.JavisI18n&&JavisI18n.applyDom();}catch(e){}


try{
for(const id of["railLang","vpUiLang"]){
const sel=document.getElementById(id);
if(sel&&window.JavisI18n&&sel.value !==JavisI18n.lang())sel.value=JavisI18n.lang();
}
}catch(e){}
});

function initRailTooltip(){
const nav=document.querySelector(".rail-nav");if(!nav)return;
let tip=document.getElementById("railTip");
if(!tip){tip=document.createElement("div");tip.id="railTip";tip.className="rail-tip";document.body.appendChild(tip);}
let timer=null,cur=null;
const collapsed=()=> document.body.classList.contains("rail-collapsed");
nav.addEventListener("mouseover",(e)=>{
const btn=e.target.closest(".rail-item");if(!btn||!collapsed()||btn===cur)return;
cur=btn;
if(btn.hasAttribute("title")){btn.dataset.tip=btn.getAttribute("title");btn.removeAttribute("title");}
clearTimeout(timer);
timer=setTimeout(()=>{
const label=btn.dataset.tip||"";if(!label)return;
const r=btn.getBoundingClientRect();
tip.textContent=label;
tip.style.top=(r.top + r.height / 2)+ "px";
tip.style.left=(r.right + 8)+ "px";
tip.classList.add("show");
},90);
});
nav.addEventListener("mouseout",(e)=>{
const btn=e.target.closest(".rail-item");if(!btn)return;
if(e.relatedTarget&&btn.contains(e.relatedTarget))return;
clearTimeout(timer);tip.classList.remove("show");
if(btn.dataset.tip&&!btn.hasAttribute("title"))btn.setAttribute("title",btn.dataset.tip);
if(btn===cur)cur=null;
});
}









let _engineDead=[];


async function refreshEngineBanner(shared){
const b=document.getElementById("engineBanner");

if(!b||(window.JavisAccount&&window.JavisAccount.member()))return;
let d;
try{
const r=await fetch("/connect/health",shared===true?undefined:{cache:"no-store"});
if(!r.ok)return;
d=await r.json();
}catch(e){return;}
_engineDead=Object.entries(d.engines||{}).filter(([,rec])=> rec&&rec.ok===false);
drawEngineBanner();
}




function drawEngineBanner(){
const b=document.getElementById("engineBanner");
if(!b)return;
const dead=_engineDead;
if(!dead.length){b.hidden=true;return;}
b.innerHTML=WARN_ICON + " " + esc(window.t("cs.eng_nomodel"));


const[name,rec]=dead[0];
b.title=window.t("cs.eng_dead",{ten:name,loi:rec.message||window.t("cs.eng_noresp")})
+ " " + window.t("cs.eng_gotomodels");
b.hidden=false;
}
window.addEventListener("javis:i18n",drawEngineBanner);

function boot(){
document.body.classList.add("has-rail");
loadPluginMenu();
loadMenuOrder();
loadMemberPages();
["pointerdown","visibilitychange"].forEach(n=> document.addEventListener(n,memberMenuAgain,{passive:true}));


try{if(localStorage.getItem("javis_vault_thu")==="1")document.body.classList.add("vault-thu");}catch(e){}


const cct=document.getElementById("chatColThu"),ccm=document.getElementById("chatColMo");
const datChatColThu=(thu)=>{
document.body.classList.toggle("chatcol-thu",thu);
try{localStorage.setItem("javis_chatcol_thu",thu?"1":"0");}catch(e){}
};
if(cct)cct.onclick=()=> datChatColThu(true);
if(ccm)ccm.onclick=()=> datChatColThu(false);
try{if(localStorage.getItem("javis_chatcol_thu")==="1")document.body.classList.add("chatcol-thu");}catch(e){}


const member=isMember();
refreshEngineBanner(true);
setInterval(refreshEngineBanner,90000);

const _eb=document.getElementById("engineBanner");
if(_eb)_eb.addEventListener("click",()=> navigateTo("models"));
const ver=document.getElementById("railVersion");
if(ver){


let verTam=APP_VERSION;
try{verTam=JSON.parse(document.getElementById("javis-fresh").textContent).version||APP_VERSION;}catch(e){}
ver.textContent="v" + verTam;
if(!member)fetch("/version").then(r=> r.json()).then(d=>{if(d&&d.current)ver.textContent="v" + d.current;}).catch(()=>{});
}

const st=document.getElementById("studio");
if(st)new MutationObserver(recomputeGraph).observe(st,{attributes:true,attributeFilter:["class"]});


window.matchMedia("(max-width: 860px)").addEventListener("change",recomputeGraph);

const gs=document.getElementById("graphSource");
if(gs)gs.addEventListener("change",()=>{
viewports.clear();
if(window.JavisFetchGop&&window.JavisFetchGop.forget)window.JavisFetchGop.forget();
const active=Alpine.store("nav").active;
if(active !=="home")renderPage(active);
if(isMember())return;

_vtCache.clear();_vtIndex=null;_vtActivePath=null;renderVaultTree();

try{if(window.JavisPin)window.JavisPin.clear();}catch(e){}

_neLichSu=[];_neViTri=-1;_neVeNutLui();
});


if(!member)renderVaultTree();
initRailTooltip();


khoiPhucTrang();

try{if(window.JavisBoot)window.JavisBoot.pageStarted();}catch(e){}


try{if(window.JavisCockpit&&window.JavisCockpit.firstPage)window.JavisCockpit.firstPage(Alpine.store("nav").active);}catch(e){}






let deepHashDone=null;
const runDeepLink=()=>{
const h=location.hash||"";
if(h===deepHashDone)return;
deepHashDone=h;




if(/(?:^#|[#&])license-(?:code|handoff)=/.test(h)){
dropLicenseFragment();
if(isMember())return;
try{
Alpine.store("nav").go("packs");
const handoff= /(?:^#|[#&])license-handoff=/.test(h);
const accept=()=>{
const P=window.JavisPacks;
if(P&&handoff&&P.acceptHandoffLink)P.acceptHandoffLink(h);
else if(P&&!handoff&&P.acceptLicenseLink)P.acceptLicenseLink(h);
};
if(window.JavisNapCham&&!window.JavisPacks)window.JavisNapCham.goi("packs",accept);else accept();
}catch(e){}
return;
}


try{
const m= /^#open=(.+)$/.exec(h);
if(m)openVaultPath(decodeURIComponent(m[1]));
const c= /^#cs=(.+)$/.exec(h);
if(c)moCongSu(decodeURIComponent(c[1]));
const p=deepLinkPage(h);
if(p)Alpine.store("nav").go(p);
const tk=deepLinkTask(h);
if(tk)openTaskLink(tk);
const cv=deepLinkConv(h);
if(cv)openConvLink(cv);
}catch(e){}
};
window.addEventListener("hashchange",runDeepLink);

if(member){

try{
const nav=Alpine.store("nav"),mine=railGroupIds().filter(g=> g.ids.length).map(g=> g.id),was=nav.opened;
if(nav.opened&&mine.indexOf(nav.opened)< 0)nav.opened=mine[0]||"";
if(nav.opened !==was)_railFell=nav.opened;
}catch(e){}
graphEnabled=false;
recomputeGraph();
runDeepLink();
return;
}
freshSettings().then(async s=>{





try{
const I=window.JavisI18n;
const langs0=s.lang_list||[];
const srv=String((s.locale&&s.locale.ui_lang)||"");



const srvChon=srv&&(s.locale&&s.locale.ui_lang_nguon)!=="tu_dong";
if(I&&!I.daChon()){
if(srvChon&&langs0.some(l=> l.ma===srv)){
if(srv !==I.lang())await I.setLang(srv);
}else if(!srv&&uiLangChoices(s).some(l=> l.ma===I.lang())){



saveSetting("locale",{ui_lang:uiLangForServer(I.lang(),s),tu_dong:true});
}
}
}catch(e){}



try{
const wrap=document.getElementById("railLangWrap");
const sel=document.getElementById("railLang");
const langs=uiLangChoices(s);
if(wrap&&sel&&langs.length > 1){
const cur=(window.JavisI18n&&JavisI18n.lang())||"vi";
sel.innerHTML=langs.map(l=>
`<option value="${esc(l.ma)}"${l.ma===cur?" selected":""}>${esc(l.ten)}</option>`).join("");
sel.onchange=async()=>{


try{await JavisI18n.setLang(sel.value);}catch(e){}
saveSetting("locale",{ui_lang:uiLangForServer(sel.value,s)});
};
wrap.hidden=false;
}
}catch(e){}
graphEnabled=!(s.dashboard&&s.dashboard.graph_enabled===false);
recomputeGraph();

runDeepLink();
});
}




window.JavisConsoleKit={
esc,infoBtn,infoBody,WARN_ICON,OK_ICON,SAVE_ICON,UPD_WAIT_MS,UPD_LONG_MS,AC_TAB_KEY,
toast,saveSetting,navigateTo,freshSettings,parkQuickSet,recomputeGraph,renderPage,fbrain,
uiLangChoices,uiLangForServer,_taiLaiKhiSan,_updCause,_goiNhom,_injectExtraCss,

X_ICON,PERM_META,iconInner,safeHref,connModal,mHead,closeConnModal,postJson,
renderGen:()=> _renderGen,
setSettings:(v)=>{_settings=v;},
setGraphEnabled:(v)=>{graphEnabled=v;},

CHECK_ICON,LOC,SECRET_ATTRS,VIEW_META,_shield,hangTabKho,placeholder,forgetModelLists,


get connPoll(){return _connPoll;},set connPoll(v){_connPoll=v;},
get qrCancel(){return _qrCancel;},set qrCancel(v){_qrCancel=v;},
set plView(v){_plView=v;},
};

if(window.Alpine&&Alpine.version)boot();
else document.addEventListener("alpine:initialized",boot);
})();
