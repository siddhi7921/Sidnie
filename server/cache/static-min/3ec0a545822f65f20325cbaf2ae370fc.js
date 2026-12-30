









(function(){
"use strict";




function ic(ten,opt){return(window.ic?window.ic(ten,opt):"");}

const esc=(s)=>(s||"").toString()
.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
.replace(/"/g,"&quot;").replace(/'/g,"&#39;");





let _tuVi=null;
function tuDienVi(){
if(_tuVi)return _tuVi;
_tuVi={};
try{
const req=process.mainModule.require;
const p=req("path");
const goc=p.dirname(process.mainModule.filename);
[p.join(process.cwd(),"dashboard/i18n/vi.json"),
p.join(goc,"../../dashboard/i18n/vi.json"),
p.join(goc,"i18n/vi.json")].forEach((d)=>{
if(Object.keys(_tuVi).length)return;
try{_tuVi=req(d)||{};}catch(e){}
});
}catch(e){}
return _tuVi;
}




function tw(khoa,bien){
if(typeof window !=="undefined"&&window.t)return window.t(khoa,bien);
const s=tuDienVi()[khoa];
if(s==null)return khoa;
return String(s).replace(/\{(\w+)\}/g,(m,ten)=>
(bien&&bien[ten]!=null)?String(bien[ten]):m);
}

function infoBtn(){var J=typeof window !=="undefined"&&window.JavisInfo;return J?J.btn(tw("info.more")):"";}
function infoBody(html){
var J=typeof window !=="undefined"&&window.JavisInfo;
return J?J.body(html):'<div class="info-body">' + html + "</div>";
}


function nhanNhom(ten,translations){
const i=(typeof window !=="undefined")&&window.JavisI18n;
const label=i&&typeof i.catLabel==="function"?i.catLabel(ten):ten;
return label&&label !==ten?label:nn(translations,ten);
}



function nn(v,mac){
if(!v)return mac||"";
if(typeof v==="string")return v;




const lang=(window.JavisI18n&&JavisI18n.lang())||"vi";
return v[lang]||v.en||Object.values(v)[0]||mac||"";
}

function co(b){
b=Number(b||0);
if(!b)return "";
if(b < 1024)return b + " B";
if(b < 1024*1024)return Math.round(b / 1024)+ " KB";
return(b / 1024 / 1024).toFixed(1)+ " MB";
}

async function postJson(url,obj){
try{
const r=await fetch(url,{
method:"POST",headers:{"Content-Type":"application/json"},
body:JSON.stringify(obj||{})
});
return await r.json();
}catch(e){return{ok:false,error:String(e)};}
}




function modal(html,pkm){
let m=document.getElementById("packModal");
if(!m){
m=document.createElement("div");
m.id="packModal";
document.body.appendChild(m);
}


m.className="mp-overlay open" +(pkm?" pkm-lop":"");
m.innerHTML='<div class="mp-box' +(pkm?" pkm":"")+ '">'
+(pkm?'<div class="pkm-nam"></div>':"")+ html + '</div>';
m.querySelectorAll('[data-act="close"]').forEach(b=> b.onclick=dong);


m.onclick=(e)=>{if(e.target===m)dong();};
return m;
}
function dong(){
const m=document.getElementById("packModal");
if(m){m.classList.remove("open");m.onclick=null;}
}



function pkmDau(g,ten,phu){
return '<div class="pkm-dau">' +(g?veAvatar(g):"")
+ '<div class="pkm-chu"><div class="pkm-ten">' + ten + '</div>'
+(phu?'<div class="pkm-phu">' + phu + '</div>':"")+ '</div>'
+ '<button class="mp-x" data-act="close" title="' + esc(tw("common.close"))+ '">'
+ ic("x")+ '</button></div>';
}

function dangCho(ten,dong2){
modal(pkmDau(null,esc(ten),"")
+ '<div class="pkm-danh"><div class="pkm-quay"></div><div>' + esc(dong2)+ '</div></div>',true);
}



function manHinhLoi(ten,loi,buoc,lamLai){
modal(pkmDau(null,esc(ten),"")
+ '<div class="pkm-than"><div class="pkm-canh do">'
+ '<div class="pkm-canh-tieu">' + ic("triangle-alert")+ tw("store.err.title")+ '</div>'
+ '<div>' + esc(loi)+ '</div>'
+(buoc?'<div class="pkm-o-phu">' + tw("store.err.stage",{buoc:esc(buoc)})
+ '</div>':"")
+ '</div></div>'
+ '<div class="pkm-chan">'
+(lamLai?'<button class="mp-btn" id="pkLai">' + tw("store.pick_other_file")
+ '</button>':"")
+ '<button class="mp-btn primary" data-act="close">' + tw("common.close")
+ '</button></div>',true);
const b=document.getElementById("pkLai");
if(b)b.onclick=lamLai;
}







function hoi(o){
return new Promise(resolve=>{
let xong=false;
const tra=(v)=>{if(!xong){xong=true;resolve(v);}};
const m=modal(pkmDau(o.icon?{id:o.id||"",name:o.ten,icon:o.icon}:null,
esc(o.tieu),o.phu?esc(o.phu):"")
+ '<div class="pkm-than">'
+ '<div class="pkm-canh ' +(o.mau||"vang")+ '">'
+ '<div class="pkm-canh-tieu">' + ic(o.mau==="do"?"triangle-alert":"info")
+ esc(o.canhTieu||tw("store.confirm.title"))+ '</div>'
+ '<div>' +(o.than||"")+ '</div></div>'
+(o.themHtml||"")+ '</div>'
+ '<div class="pkm-chan">'
+ '<button class="mp-btn" id="pkHoiKhong">'
+ esc(o.khong||tw("common.cancel"))+ '</button>'
+ '<button class="mp-btn ' +(o.mau==="do"?"danger":"primary")+ '" id="pkHoiCo">'
+ esc(o.co||tw("store.confirm.yes"))+ '</button></div>',true);

const k=document.getElementById("pkHoiKhong");
k.focus();
k.onclick=()=>{dong();tra(false);};
document.getElementById("pkHoiCo").onclick=()=>{dong();tra(true);};
m.querySelectorAll('[data-act="close"]').forEach(b=> b.onclick=()=>{dong();tra(false);});
m.onclick=(e)=>{if(e.target===m){dong();tra(false);}};
});
}












const LOAI={
agent:{nhan:"store.kind.agent",icon:"bot",trang:"workspace"},
skill:{nhan:"store.kind.skill",icon:"puzzle",trang:"skills"},
workflow:{nhan:"store.kind.workflow",icon:"workflow",trang:"workspace"},
tool:{nhan:"store.kind.tool",icon:"toolbox",trang:"plugins"},
connector:{nhan:"store.kind.connector",icon:"plug",trang:"mcp"},
bundle:{nhan:"store.kind.bundle",icon:"package",trang:""},


repo:{nhan:"store.kind.repo",icon:"git-branch",trang:""},



all:{nhan:"store.kind.all",icon:"package",trang:""},
};
const THU_TU_LOAI=["agent","skill","workflow","tool","connector"];
const theoGoc=g=> !!(g&&g.upstream&&g.upstream.repo);
const trongTab=(g,loai)=> loai==="all"?true
:loai==="repo"?theoGoc(g):(g.kind||"bundle")===loai;


const tabKinds=ds=>["all"].concat(ds.some(theoGoc)?["repo"]:[],THU_TU_LOAI,
ds.some(g=> trongTab(g,"bundle"))?["bundle"]:[]);



let _maxMb=25;

let _thuMuc="";



let _loaiCho="";

let _timCho="";


let _openUpdatesNext=false;










let _veTrang=null;
let _veLuot=null;


function vaultTom(v){

const TEN={agents:"store.vault.agents",workflows:"store.vault.workflows",
skills:"store.vault.skills"};
return Object.keys(TEN)
.filter(k=>((v||{})[k]||[]).length)
.map(k=> tw(TEN[k],{count:v[k].length}));
}
















function manHinhDongY(d,el,tuTep,tuy){
tuy=tuy||{};
const coMa=d.tier==="code";
const py=(d.py_files||[]);
const kn=(d.connectors||[]);

const packChannels=(d.channels||[]).map(x=> String(x).replace(/^.*\//,"").replace(/\.py$/,""));
const vt=vaultTom(d.vault);


const o=(nhan,gt,phu,rong)=>
'<div class="pkm-o' +(rong?" rong":"")+ '"><div class="pkm-o-nhan">' + nhan + '</div>'
+ gt +(phu?'<div class="pkm-o-phu">' + phu + '</div>':"")+ '</div>';
const bang=[
o(tw("store.inspect.file"),'<div class="pkm-o-gt">'
+ esc(d.filename||tw("store.inspect.file_fallback"))
+ ' <span class="nhe">· ' + co(d.size)+ '</span></div>'),
o(tw("store.inspect.sha"),
'<div class="pkm-o-ma">' + esc((d.sha256||"").slice(0,20))+ '…</div>',
tw("store.inspect.sha_note")),
kn.length?o(tw("store.inspect.add_conn"),
'<div class="pkm-o-gt">' + tw("store.inspect.conn_count",{count:kn.length})+ ' '
+ kn.map(x=> '<code>' + esc(x)+ '</code>').join(", ")+ '</div>',
tw("store.inspect.conn_note"),true):"",

vt.length?o(tw("store.inspect.add_vault")+ infoBtn(),
'<div class="pkm-o-gt">' + vt.join(", ")+ '</div>'
+ infoBody(esc(tw("store.inspect.vault_note"))),"",true):"",
].filter(Boolean).join("");

modal(
pkmDau(d,esc(nn(d.name,d.id))
+(d.version?'<span class="pkm-ver">v' + esc(d.version)+ '</span>':""),
'<code>' + esc(d.id)+ '</code>'
+(d.author&&d.author.name
?' · ' + tw("store.inspect.author",{ten:esc(d.author.name)}):""))
+ '<div class="pkm-than">'
+(nn(d.description)?'<p class="pkm-mota">' + esc(nn(d.description))+ '</p>':"")
+ '<div class="pkm-bang">' + bang + '</div>'
+(d.da_cai
?'<div class="pkm-canh vang"><div class="pkm-canh-tieu">' + ic("info")
+ tw("store.inspect.already.title")+ '</div><div>'
+ tw("store.inspect.already.body",
{ver:'<b>' + esc(d.da_cai.version||"?")+ '</b>'})
+ '</div></div>':"")


+(Array.isArray(d.replaces)&&d.replaces.length
?'<div class="pkm-canh vang"><div class="pkm-canh-tieu">' + ic("info")
+ tw("store.inspect.replaces.title")+ '</div><div>'
+ tw("store.inspect.replaces.body",
{ids:d.replaces.map(function(x){return '<code>' + esc(x)+ '</code>';}).join(", ")})
+ '</div></div>':"")
+(d.warning
?'<div class="pkm-canh vang"><div class="pkm-canh-tieu">' + ic("info")
+ tw("store.inspect.skipped.title")+ '</div><div>' + esc(d.warning)
+ '</div></div>':"")




+((d.signature&&d.signature.state==="unverified")
?'<div class="pkm-canh vang"><div class="pkm-canh-tieu">' + ic("info")
+ tw("store.inspect.unverified.title")+ '</div><div>'
+ tw("store.inspect.unverified.body")+ '</div></div>':"")
+((d._tin&&d._tin.verified===false)
?'<div class="pkm-canh vang"><div class="pkm-canh-tieu">' + ic("info")
+ tw("store.inspect.community.title")+ '</div><div>'
+ tw("store.inspect.community.body")+ '</div></div>':"")


+(packChannels.length
?'<div class="pkm-canh vang"><div class="pkm-canh-tieu">' + ic("inbox")
+ tw("store.inspect.channel.title",{name:packChannels.map(x=> '<code>' + esc(x)+ '</code>').join(", ")})
+ '</div><ul class="pkm-ds">'
+[tw("store.inspect.channel.inbox"),tw("store.inspect.channel.customers"),
tw("store.inspect.channel.webhook"),tw("store.inspect.channel.code")]
.map(x=> '<li>' + x + '</li>').join("")
+ '</ul></div>':"")







+(coMa
?'<div class="pkm-canh do"><div class="pkm-canh-tieu">' + ic("triangle-alert")
+ tw("store.inspect.code.title")+ '</div>'
+ '<div>' + tw("store.inspect.code.body")+ '</div>'
+(py.length
?'<div class="pkm-o-phu">' + tw("store.inspect.code.files")+ ' '
+ py.slice(0,12).map(x=> '<code>' + esc(x)+ '</code>').join(", ")
+(py.length > 12
?" " + tw("store.inspect.code.more",{count:py.length - 12}):"")
+ '</div>':"")
+ '</div>':"")
+ '</div>'
+ '<div class="pkm-chan"><span class="mp-note" id="pkNote"></span>'
+ '<button class="mp-btn" ' +(tuTep?'id="pkKhac"':'data-act="close"')+ '>'
+(tuTep?tw("store.pick_other_file"):tw("common.cancel"))+ '</button>'
+ '<button class="mp-btn primary" id="pkCai">' + tw("store.inspect.install_btn")
+ '</button></div>',true);



const trai=document.querySelector("#packModal .pkm-chan .mp-btn");
if(trai)trai.focus();
const khac=document.getElementById("pkKhac");
if(khac)khac.onclick=tuTep;
const note=document.getElementById("pkNote");
document.getElementById("pkCai").onclick=async()=>{
note.textContent=tw("store.installing");
const r=await postJson("/packs/install",{
staging_id:d.staging_id,consent_sha256:d.sha256,
enable:true,
source:d.source||{kind:"zip"},


brain:(typeof currentBrainPath==="function"?currentBrainPath():"")||"brain",
});
if(!r||!r.ok){
note.textContent=(r&&r.error)||tw("store.install_failed");
return;
}
dong();
if(typeof tuy.sauKhiCai==="function")tuy.sauKhiCai(r);
else{

_openUpdatesNext=!!d._tin&&coBanMoi(d._tin)&&inUpdatesGroup();
veLai(el);
}
baoDoiTen(d,r);
};
}




function baoDoiTen(d,r){
const ds=((r&&r.vault)||{}).doi_ten||[];
if(!ds.length)return;
modal(pkmDau(d,esc(tw("store.installed_renamed.title")),esc(nn(d.name,d.id)))
+ '<div class="pkm-than"><p class="pkm-mota">' + esc(tw("store.installed_renamed.body"))+ '</p><ul>'
+ ds.map(x=> '<li>' + tw("store.installed_renamed.row",
{goc:'<code>' + esc(x.goc||"")+ '</code>',moi:'<code>' + esc(x.slug||"")+ '</code>'})+ '</li>').join("")
+ '</ul></div><div class="pkm-chan"><button class="mp-btn primary" data-act="close">'
+ tw("common.close")+ '</button></div>',true);
}

async function tuUrl(el,url,expect,tin,tuy){



dangCho(tw("store.downloading.title"),tw("store.downloading.body"));
const d=await postJson("/packs/install-url",{url:url,expect_sha256:expect||""});
if(d&&!d.ok&&d.license)return licenseError(tin,d);
if(!d||!d.ok){
manHinhLoi(tw("store.install_from_store"),
(d&&d.error)||tw("store.download_failed"),d&&d.stage);
return;
}
d._tin=tin||null;
manHinhDongY(d,el,null,tuy);
}









async function caiGoiKho(id,tuy){
tuy=tuy||{};
let ds;
try{ds=await(await fetch("/packs/store" + brainQuery("?"))).json();}catch(e){ds=null;}
if(ds&&ds.need_password)return "need_password";
const g=((ds&&ds.packs)||[]).find(x=> x&&x.id===id&&x.nguon !=="app");
if(!g||!g.download||!g.download.url)return "khong_co";
if(g.installed)return g.enabled===false?"da_tat":"da_cai";
const el=tuy.el||document.createElement("div");
await tuUrl(el,g.download.url,g.download.sha256,g,tuy);
return "mo";
}






















function updatePlan(packs){
return(packs||[]).filter(coBanMoi).map(g=>{
const dl=g.download||{};
return{id:String(g.id||""),name:nn(g.name,g.id),from:String(g.installed_version||""),
to:String(g.version||""),code:g.tier==="code",url:String(dl.url||""),
sha256:String(dl.sha256||""),enabled:g.enabled !==false,
replaces:String(g.replaces_installed||""),

channels:Array.isArray((g.provides||{}).channels)?g.provides.channels.map(String):null,
otherBrain:!!g.add_to_brain,brainName:String(g.items_brain||""),pack:g};
});
}



function updateGuard(item,d){
if(!item.url||!item.sha256)return "no_fingerprint";
if(item.otherBrain)return "other_brain";
if(!d)return "";
if(String(d.id||"")!==item.id)return "other_id";
if(String(d.sha256||"")!==item.sha256)return "other_file";
if(d.tier==="code"&&!item.code)return "runs_code";
if((d.replaces||[]).some(x=> x !==item.replaces))return "replaces_other";
const stem=x=> String(x).replace(/^.*\//,"").replace(/\.py$/,"");
const got=(d.channels||[]).map(stem);

if(got.length&&!item.channels)return "stale_catalog";
if(got.some(x=> !item.channels.includes(x)))return "adds_channel";
return "";
}


function updateSkipText(item,why){
if(why==="other_brain")return tw("store.update_all.other_brain",{brain:item.brainName||"?"});
if(why==="stale_catalog")return tw("store.update_all.stale_catalog");
return tw("store.update_all.needs_review");
}



async function freshForUpdateAll(packs){
if((packs||[]).every(g=> Array.isArray((g.provides||{}).channels)))return packs;
try{
const d=await(await fetch("/packs/store?refresh=1" + brainQuery("&"))).json();
if(d&&d.ok){markPaid(d);_kho.dl=d;return(d.packs||[]).filter(coBanMoi);}
}catch(e){}
return packs;
}



async function runUpdateAll(plan,onStep,post,brain){
const send=post||postJson;
const step=onStep||function(){};
const out=[];
for(let i=0;i < plan.length;i++){
const it=plan[i];
const fail=(error,review)=>{
const row={id:it.id,ok:false,error:error,review:!!review};
out.push(row);step(i,"fail",row);
};
const before=updateGuard(it,null);
if(before){fail(updateSkipText(it,before),true);continue;}
step(i,"run",null);
const d=await send("/packs/install-url",{url:it.url,expect_sha256:it.sha256});
if(!d||!d.ok){fail((d&&d.error)||tw("store.download_failed"));continue;}
const why=updateGuard(it,d);
if(why){fail(updateSkipText(it,why),true);continue;}
const r=await send("/packs/install",{
staging_id:d.staging_id,consent_sha256:d.sha256,
enable:it.replaces?false:it.enabled,
source:d.source||{kind:"zip"},brain:brain||"brain",
});
if(!r||!r.ok){fail((r&&r.error)||tw("store.install_failed"));continue;}
const row={id:it.id,ok:true,renamed:((r.vault||{}).doi_ten||[]),

off:it.enabled&&r.enabled===false,warning:String(d.warning||"")};
out.push(row);step(i,"done",row);
}
return out;
}


const UPDATE_STATE_KEY={run:"store.update_all.st.run",done:"store.update_all.st.done",
fail:"store.update_all.st.fail"};
function updateRowState(state){
const mark=(cls,inner)=> '<span class="' + cls + '" role="img" aria-label="'
+ esc(tw(UPDATE_STATE_KEY[state]))+ '">' + inner + '</span>';
if(state==="run")return mark("pkm-quay","");
if(state==="done")return mark("pkm-upd-ok",ic("check"));
if(state==="fail")return mark("pkm-upd-bad",ic("triangle-alert"));
return "";
}

function showUpdateAll(el,host,packs){
const plan=updatePlan(packs);
if(!plan.length)return;
const skip=plan.map(x=> updateGuard(x,null));
const nRun=skip.filter(x=> !x).length;
const nCode=plan.filter((x,i)=> x.code&&!skip[i]).length;
const hasChannel=plan.some((x,i)=>(x.channels||[]).length&&!skip[i]);
let running=false,finished=false;
const m=modal(pkmDau(null,esc(tw("store.update_all.btn")),
esc(tw("store.updates_count",{count:plan.length})+ " " + tw("store.updates_tail")))
+ '<div class="pkm-than">'
+ '<ul class="pkm-upd-list">' + plan.map((x,i)=>
'<li class="pkm-upd-row' +(skip[i]?" skip":"")+ '" data-upd-row="' + i + '">' + veAvatar(x.pack)
+ '<div class="pkm-upd-chu"><div class="pkm-upd-ten">' + esc(x.name)+ '</div>'

+ '<div class="pkm-upd-ver">' + esc(x.from)+ ' ' + ic("arrow-right")+ ' <b>' + esc(x.to)+ '</b>'
+(x.code?' <span class="kho-chip-ma">' + tw("store.tier.code")+ '</span>':"")
+((x.channels||[]).length?' <span class="kho-chip-ma">' + tw("store.update_all.channel")+ '</span>':"")
+ '</div>'


+(x.replaces&&!skip[i]
?'<div class="pkm-upd-info">' + tw("store.update_all.replaces",
{id:'<code>' + esc(x.replaces)+ '</code>'})+ '</div>':"")
+(skip[i]?'<div class="pkm-upd-info">' + esc(updateSkipText(x,skip[i]))+ '</div>':"")
+ '<div class="pkm-upd-note" data-upd-note></div></div>'
+ '<div class="pkm-upd-st" data-upd-st></div></li>').join("")+ '</ul>'
+(nCode
?'<div class="pkm-canh vang"><div class="pkm-canh-tieu">' + ic("triangle-alert")
+ esc(tw("store.update_all.code.title",{count:nCode}))+ infoBtn()+ '</div>'
+ infoBody(esc(tw("store.update_all.code.body"))
+(hasChannel?'<br><br>' + esc(tw("store.update_all.channel.body")):""))+ '</div>'
:"")
+ '<div class="pkm-upd-keep">' + esc(tw("store.update_all.keep_state"))+ '</div>'
+ '</div>'
+ '<div class="pkm-chan"><span class="mp-note" id="pkUpdNote"></span>'
+ '<button class="mp-btn" id="pkUpdAllCancel">' + tw("common.cancel")+ '</button>'
+(nRun?'<button class="mp-btn primary" id="pkUpdAllGo">'
+ esc(tw("store.update_all.go",{count:nRun}))+ '</button>':"")
+ '</div>',true);

const note=document.getElementById("pkUpdNote");
const go=document.getElementById("pkUpdAllGo");
const cancel=document.getElementById("pkUpdAllCancel");


const close=()=>{
if(running)return;
dong();
if(finished)redrawGrid(el,host);
};
m.querySelectorAll('[data-act="close"]').forEach(b=> b.onclick=close);
m.onclick=(e)=>{if(e.target===m)close();};
cancel.onclick=close;
cancel.focus();
if(!go)return;

go.onclick=async()=>{
if(running||finished)return;
running=true;
go.disabled=true;cancel.disabled=true;
m.querySelectorAll('[data-act="close"]').forEach(b=>{b.disabled=true;});
const row=i=> m.querySelector('[data-upd-row="' + i + '"]');
let nth=0;
const rows=await runUpdateAll(plan,(i,state,info)=>{
const li=row(i);
if(!li)return;
if(skip[i])return;
li.className="pkm-upd-row " + state;
li.querySelector("[data-upd-st]").innerHTML=updateRowState(state);
const nt=li.querySelector("[data-upd-note]");
if(state==="run"){
nth +=1;
note.textContent=tw("store.update_all.running",{i:nth,n:nRun});
if(li.scrollIntoView)li.scrollIntoView({block:"nearest"});
}else if(state==="fail")nt.textContent=info.error;
else if(state==="done"){
const said=[];
if(info.off)said.push(esc(tw("store.update_all.now_off")));
if(info.warning)said.push(esc(info.warning));
if(info.renamed.length)said.push(info.renamed.map(x=> tw("store.installed_renamed.row",
{goc:'<code>' + esc(x.goc||"")+ '</code>',moi:'<code>' + esc(x.slug||"")+ '</code>'})).join(", "));
nt.innerHTML=said.join("<br>");
}
},null,(typeof currentBrainPath==="function"?currentBrainPath():"")||"brain");
running=false;finished=true;
const ok=rows.filter(x=> x.ok).length;
note.textContent=ok===rows.length
?tw("store.update_all.result_ok",{count:ok})
:tw("store.update_all.result_mixed",{ok:ok,total:rows.length});
note.className="mp-note pkm-upd-done" +(ok===rows.length?"":" mixed");
m.querySelectorAll('[data-act="close"]').forEach(b=>{b.disabled=false;});
go.style.display="none";
cancel.disabled=false;
cancel.textContent=tw("common.close");
cancel.className="mp-btn primary";
cancel.focus();
};
}












async function goApp(ten,id){
const p=await postJson("/connect/core-toggle",{id:id,off:true,plan:true});
if(!p||!p.ok){
return{ok:false,error:(p&&p.error)||tw("store.conn.read_failed")};
}
const kn=p.connections||[];
const dongY=await hoi({
tieu:tw("store.conn.remove_title",{ten:ten}),
mau:"do",co:tw("proj.remove_short"),khong:tw("store.conn.keep"),
canhTieu:kn.length
?tw("store.conn.will_stop",{count:kn.length})
:tw("store.conn.sure"),
than:(kn.length
?tw("store.conn.stop_body",
{ten:"<b>" + kn.map(x=> esc(x.label)).join(", ")+ "</b>"})
:tw("store.conn.gone_body")),
});
if(!dongY)return{ok:false,huy:true};
const r=await postJson("/connect/core-toggle",{id:id,off:true,confirm:true});
return{ok:!!(r&&r.ok),error:(r&&r.error)||tw("store.conn.remove_failed")};
}




const MAU_AVATAR=["#2563eb","#e8590c","#0f766e","#16a34a","#7c3aed","#0891b2",
"#ca8a04","#dc2626","#0d9488","#db2777"];

function mauTheoId(id){
let h=0;
for(let i=0;i < String(id).length;i++)h=(h*31 + String(id).charCodeAt(i))>>> 0;
return MAU_AVATAR[h%MAU_AVATAR.length];
}

function veAvatar(g){












const src=String((g&&g.icon)||"");
if(/^(https?:|\/)/.test(src)){
return '<div class="kho-ava kho-ava-img"><img src="' + esc(src)
+ '" alt="" loading="lazy"></div>';
}
const kind=(g&&g.kind)||"bundle";
const A=typeof window !=="undefined"&&window.JavisAvatar;
if(kind==="agent"&&A&&A.html&&window.JavisPet){
try{return '<div class="kho-ava kho-ava-agent">' + A.html({slug:g.id||""},40)+ '</div>';}
catch(e){}
}
const coIcon=src&&window.Icons&&window.Icons.has&&window.Icons.has(src);
const ten=coIcon?src:(LOAI[kind]||LOAI.bundle).icon;
return '<div class="kho-ava kho-ava-ic" style="--kho-mau:' + mauTheoId(g.id)+ '">' + ic(ten)+ '</div>';
}



















function brainQuery(prefix){
const b=(typeof currentBrainPath==="function"?currentBrainPath():"")||"";
return b?prefix + "brain=" + encodeURIComponent(b):"";
}

function coBanMoi(g){
return !!(g&&g.nguon !=="app"&&g.installed&&g.installed_version&&g.version
&&g.installed_version !==g.version);
}

function nutThe(g){
const moi=coBanMoi(g);
if(g.nguon==="app"){
return g.installed
?{nhan:tw("store.btn.remove_from_javis"),lop:"kho-btn kho-btn-go",act:"coreoff"}
:{nhan:tw("store.btn.reinstall"),lop:"kho-btn kho-btn-chinh",act:"coreon"};
}
if(moi){

return{nhan:tw("store.btn.update_to",{ver:esc(g.version)}),short:tw("store.btn.update"),
lop:"kho-btn kho-btn-chinh",act:"cai"};
}

if(g.installed&&g.add_to_brain){
return{nhan:tw("store.btn.add_to_brain"),lop:"kho-btn kho-btn-chinh",act:"addbrain",bat:true};
}
if(g.installed){
return{nhan:tw("store.btn.uninstall"),lop:"kho-btn kho-btn-go",act:"go",bat:true};
}
return{nhan:tw("store.btn.install"),lop:"kho-btn kho-btn-chinh",act:"cai"};
}



function dongDaCai(g){


if(!g.installed){
return g.removed_from_brain
?'<div class="kho-daicai">' + ic("info")+ ' ' + tw("store.removed_from_brain")+ '</div>':"";
}
if(g.nguon==="app"||!g.installed_version){
return '<div class="kho-daicai">' + ic("check")+ ' ' + tw("store.installed_here")
+ '</div>' + dongBrainKhac(g);
}
if(coBanMoi(g)){
return '<div class="kho-daicai moi">' + ic("arrow-up")+ ' '
+ tw("store.running_store_has",
{cai:esc(g.installed_version),kho:esc(g.version)})+ '</div>' + dongBrainKhac(g);
}
return '<div class="kho-daicai">' + ic("check")+ ' '
+ tw("store.installed_latest",{ver:esc(g.installed_version)})+ '</div>' + dongBrainKhac(g);
}


function dongBrainKhac(g){
return g.items_brain
?'<div class="kho-daicai">' + ic("info")+ ' '
+ tw("store.items_other_brain",{brain:esc(g.items_brain)})+ '</div>':"";
}



function dongGoc(g){
if(!theoGoc(g))return "";
const u=g.upstream;
return '<div class="prov-meta kho-goc">' + ic("git-branch")+ ' ' + tw("store.upstream_follows")
+ ' <a href="https://github.com/' + esc(u.repo)+ '" target="_blank" rel="noopener noreferrer">'
+ esc(u.repo)+ '</a>'
+(u.synced?' · ' + esc(tw("store.upstream_synced",{ngay:u.synced})):"")+ '</div>';
}


function theKho(g,showKind){
const lo=LOAI[g.kind]||LOAI.bundle;
const paid=paidRows(g);




const meta=[g.id,g.installed?"":(g.version?"v" + g.version:""),
(g.author&&g.author.name)||""].filter(Boolean).map(esc).join(" · ");


const moTa=nn(g.description);
const dai=moTa.length > 90;
return '<div class="cat-card kho-the" data-loai="' + esc(g.kind||"bundle")+ '"'
+ ' data-nhom="' + esc(g.nhom||"")+ '" data-ng="' +(g.verified?"1":"0")+ '">'





+ '<div class="kho-dau">' + veAvatar(g)
+ '<span class="kho-chips">'
+(g.tier==="code"?'<span class="kho-chip-ma">' + tw("store.tier.code")+ '</span>':"")

+(showKind===true&&g.nhom?'<span class="kho-nhom">' + esc(tw(lo.nhan))+ '</span>':"")
+ '<span class="kho-nhom">' + esc(g.nhom?nhanNhom(g.nhom,g.category_label):tw(lo.nhan))+ '</span>'
+ '</span></div>'
+ '<div class="kho-ten">' + esc(nn(g.name,g.id))
+(dai?infoBtn():"")
+ '</div>'
+ '<div class="cat-desc kho-mo-ta">' + esc(moTa)+ '</div>'
+(dai?infoBody(esc(moTa)):"")
+ '<div class="prov-meta">' + meta + '</div>'
+ dongGoc(g)
+ dongDaCai(g)
+ paid.link
+ '<div class="kho-nut">' +(paid.locked?paid.main:mainButton(g))
+ '<button type="button" class="kho-btn kho-btn-phu" data-kho-act="details" data-kho-id="' + esc(g.id)+ '">'
+ esc(tw("store.btn.details"))+ '</button></div>'
+ '</div>';
}









const isOff=(g,n)=> !!(n.bat&&g.enabled===false);
function mainButton(g){
const n=nutThe(g);
if(isOff(g,n))return cardButton("kho-btn kho-btn-chinh","bat",g,tw("cb.bat"));
return cardButton(n.lop,n.act,g,n.short||n.nhan,n.short?n.nhan:"");
}
function cardButton(cls,act,g,label,title){
return '<button class="' + cls + '" data-kho-act="' + act + '" data-kho-id="' + esc(g.id)+ '"'
+(title?' title="' + title + '"':"")+ '>' + label + '</button>';
}






let _detailsTurn=0;
async function openDetails(g,wire,read){
const turn=++_detailsTurn;
const mine=()=> turn===_detailsTurn&&document.getElementById("pkDetails");
const name=esc(nn(g.name,g.id));

const ver=g.installed?"":g.version;
const actions=detailsFoot(g);
const m=modal(pkmDau(g,name +(ver?'<span class="pkm-ver">v' + esc(ver)+ '</span>':""),
[(g.author&&g.author.name)||"",g.nhom?nhanNhom(g.nhom,g.category_label):""].filter(Boolean).map(esc).join(" · "))
+ '<div class="pkm-than pkd" id="pkDetails"></div>'
+(actions?'<div class="pkm-chan">' + actions + '</div>':""),true);
const draw=(info)=>{
const box=mine();
if(!box)return;
box.innerHTML=detailsBody(g,info);
wire(box);
const again=box.querySelector("[data-details-retry]");
if(again)again.onclick=load;
};
const load=async()=>{
draw(null);
const r=await(read||getJson)("/packs/details?id=" + encodeURIComponent(g.replaces_installed||g.id)
+(g.nguon==="app"?"&app=1":""));


draw(r&&r.ok&&r.installed?r:{failed:true});
};
const foot=m.querySelector(".pkm-chan");
if(foot)wire(foot);

if(g.installed||g.nguon==="app")await load();
else draw(undefined);
}

function detailsBody(g,info){
const paid=paidRows(g);
return window.JavisPackDetails.body(g,info,{
esc:esc,tw:tw,ic:ic,nn:nn,infoBtn:infoBtn,infoBody:infoBody,
status:dongDaCai(g),upstream:dongGoc(g),rollback:rollbackButton(g),license:paid.code,codeSaved:paid.saved,
});
}



function detailsFoot(g){
const n=nutThe(g);
const paid=paidRows(g);
const btn=(cls,act,label)=> '<button type="button" class="mp-btn ' + cls + '" data-kho-act="' + act
+ '" data-kho-id="' + esc(g.id)+ '">' + label + '</button>';
const leave=n.act==="go"||n.act==="coreoff";
const main=paid.locked?paid.buy
:isOff(g,n)?btn("primary","bat",tw("cb.bat"))
:btn(leave?"danger":"primary",n.act,n.short||n.nhan);
const other=g.nguon !=="app"&&g.installed&&(isOff(g,n)||!leave)
?btn("danger","go",tw("store.btn.uninstall")):"";

const here=isOff(g,n)&&n.act==="addbrain"?btn("","addbrain",n.nhan):"";
return other + here + main;
}



function rollbackButton(g){
if(!g||g.nguon==="app"||!g.installed||!g.previous_version)return "";
return '<div class="kho-nut pkd-back">' + ic("history")+ '<span><b>' + esc(tw("store.details.previous"))+ '</b> v'
+ esc(g.previous_version)+ '</span><button type="button" class="kho-btn kho-btn-phu kho-btn-lui" data-kho-act="lui"'
+ ' data-kho-id="' + esc(g.id)+ '" aria-label="' + esc(tw("store.btn.rollback"))+ '">' + ic("undo-2")+ '<span>'
+ esc(tw("store.details.use_previous"))+ '</span></button></div>';
}



async function rollbackPack(g,post,ask){
const name=nn(g.name,g.id);
const yes=await(ask||hoi)({
id:g.id,ten:name,icon:g.icon,phu:name,
tieu:tw("store.rollback.title",{ver:g.previous_version||"?"}),
canhTieu:tw("store.btn.rollback"),
than:esc(tw("store.rollback.body",{cur:g.installed_version||"?"})),
co:tw("store.rollback.yes"),
});
if(!yes)return{ok:false,huy:true};
const r=await(post||postJson)("/packs/rollback",{id:g.replaces_installed||g.id});
return r&&r.ok?r:{ok:false,error:(r&&r.error)||tw("store.rollback_failed")};
}








const CODE_RE= /^JB-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const RENEW_URL="https://my.javisos.com/";
const isPaid=g=> !!(g&&g.nguon !=="app"&&g.paid&&g.paid.product);


function licenseCode(raw){
const s=String(raw==null?"":raw).replace(/\s+/g,"").toUpperCase();
return CODE_RE.test(s)?s:"";
}


function licenseFromHash(hash){
const m= /(?:^#|[#&])license-code=([^&#]*)/.exec(String(hash==null?"":hash));
if(!m)return "";
let v=m[1];
try{v=decodeURIComponent(v);}catch(e){return "";}
return licenseCode(v);
}


function storeReturnUrl(){
try{return location.origin + location.pathname + "#p=packs";}catch(e){return "";}
}




function buyHref(buyUrl,installId,returnUrl){
if(!/^[0-9a-f]{32}$/.test(String(installId||"")))return "";
let url;
try{url=new URL(String(buyUrl||""));}catch(e){return "";}
if(url.protocol !=="https:"||String(url.hostname).toLowerCase()!=="my.javisos.com"||url.username
||url.password||(url.port&&url.port !=="443")||url.hash)return "";
url.searchParams.delete("install");
url.searchParams.delete("return");
url.searchParams.set("install",String(installId));
if(returnUrl)url.searchParams.set("return",String(returnUrl));
return url.toString();
}





function paidRows(g){
if(!isPaid(g))return{locked:false,main:"",link:"",buy:"",code:"",saved:""};
const id=esc(g.id);
const signin=(cls)=> '<button class="' + cls + '" data-kho-act="signin" data-kho-id="' + id + '">'
+ ic("mail")+ '<span>' + esc(tw("store.signin.have_bought"))+ '</span></button>';
if(g.code_saved){
return{locked:false,main:"",link:"",buy:"",
saved:'<span class="kho-ma-dong">' + ic("check")+ '<span>' + esc(tw("store.paid.saved"))+ '</span></span>',
code:'<div class="kho-nut"><button class="kho-btn kho-btn-phu kho-btn-ma" data-kho-act="doima" data-kho-id="' + id + '">'
+ ic("refresh-cw")+ '<span>' + esc(tw("store.paid.change"))+ '</span></button>'
+ '<button class="kho-btn kho-btn-phu kho-btn-ma kho-btn-ma-xoa" data-kho-act="xoama" data-kho-id="' + id + '">'
+ ic("trash-2")+ '<span>' + esc(tw("store.paid.remove"))+ '</span></button></div>'};
}
const code='<div class="kho-nut">' + signin("kho-btn kho-btn-phu kho-btn-ma")+ '</div>';
if(g.installed)return{locked:false,main:"",link:"",buy:"",code:code,saved:""};
const href=buyHref(g.paid.buy_url,g.install_id,storeReturnUrl());
if(!href)return{locked:true,main:signin("kho-btn kho-btn-chinh kho-btn-ma"),link:"",buy:"",code:code,saved:""};
const named=esc(tw("store.signin.buy_named",{name:nn(g.name,g.id)}));
const buy=(cls,label)=> '<a class="' + cls + '" data-kho-buy="' + id + '" href="' + esc(href)
+ '" target="_blank" rel="noopener noreferrer" aria-label="' + named + '">' + ic("external-link")+ '<span>'
+ label + '</span></a>';
return{locked:true,main:buy("kho-btn kho-btn-chinh kho-btn-ma",esc(tw("store.paid.buy"))),
link:signin("kho-link"),buy:buy("mp-btn primary",named),code:code,saved:""};
}


async function saveLicenseCode(raw,post){
const s=String(raw==null?"":raw).trim();
const code=licenseCode(s);
if(s&&!code)return{ok:false,error:tw("store.paid.format")};
const r=await(post||postJson)("/packs/license-code",{code:code});
return r&&r.ok?r:{ok:false,error:(r&&r.error)||tw("store.paid.save_failed")};
}


let _storeView=null;
function redrawStore(){
if(_storeView&&_storeView.host&&_storeView.host.isConnected !==false){
redrawGrid(_storeView.el,_storeView.host);
}else if(window.Alpine&&Alpine.store("nav")){
Alpine.store("nav").go("packs");
}
}



function codeForm(g,post){
return new Promise(resolve=>{
let done=false;
const end=(v)=>{if(!done){done=true;resolve(v);}};
const name=g?nn(g.name,g.id):"";
const m=modal(pkmDau(g||null,esc(tw("store.paid.form_title"))+ infoBtn(),name?esc(name):"")
+ infoBody(esc(tw("store.paid.form_info")))
+ '<div class="pkm-than kho-ma-form">'
+ '<label class="kho-ma-nhan" for="pkMa">' + esc(tw("store.paid.form_label"))+ '</label>'
+ '<input class="js-input kho-ma-o" id="pkMa" placeholder="JB-XXXX-XXXX" autocomplete="off" autocapitalize="characters"'
+ ' spellcheck="false" maxlength="24" enterkeyhint="done">'
+ '<div class="kho-ma-loi" id="pkMaLoi" role="alert" hidden></div>'
+ '</div>'
+ '<div class="pkm-chan"><button class="mp-btn" id="pkMaHuy">' + esc(tw("common.cancel"))+ '</button>'
+ '<button class="mp-btn primary" id="pkMaLuu">' + esc(tw("store.paid.save"))+ '</button></div>',true);
const inp=document.getElementById("pkMa");
const err=document.getElementById("pkMaLoi");
const save=document.getElementById("pkMaLuu");
const close=()=>{dong();end(false);};
document.getElementById("pkMaHuy").onclick=close;
m.querySelectorAll('[data-act="close"]').forEach(b=> b.onclick=close);
m.onclick=(e)=>{if(e.target===m)close();};
const go=async()=>{
if(save.disabled)return;
err.hidden=true;
save.disabled=true;
const r=await saveLicenseCode(inp.value,post);
save.disabled=false;
if(!r.ok){err.textContent=r.error;err.hidden=false;inp.focus();return;}
dong();
end(true);
};
save.onclick=go;
inp.onkeydown=(e)=>{if(e.key==="Enter")go();};
inp.oninput=()=>{err.hidden=true;};
try{inp.focus();}catch(e){}
});
}





function licenseError(g,d,typed){
const kind=d.license;
const refused=kind==="refused";
modal(pkmDau(g||null,esc(g?nn(g.name,g.id):tw("store.install_from_store")),"")
+ '<div class="pkm-than"><div class="pkm-canh do kho-ma-canh"><div class="kho-ma-canh-chu">' + ic("triangle-alert")
+ '<span>' + esc(d.error||"")+ '</span></div></div></div>'
+ '<div class="pkm-chan">' +(refused&&typed
?'<button class="mp-btn" id="pkNhapLai">' + esc(tw("store.paid.change"))+ '</button>'
:'<button class="mp-btn" data-act="close">' + esc(tw("common.close"))+ '</button>')
+(refused
?'<a class="mp-btn primary" id="pkGiaHan" href="' + RENEW_URL + '" target="_blank" rel="noopener noreferrer">'
+ esc(tw("store.paid.open_shop"))+ '</a>'
:'<button class="mp-btn primary" id="pkNhapLai">' + esc(tw(kind==="missing"?"store.paid.enter":"store.paid.change"))
+ '</button>')
+ '</div>',true);
const b=document.getElementById("pkNhapLai");
if(b)b.onclick=()=> enterCode(g,typed);
}





function dropLicenseFragment(){
try{
if(/(?:^#|[#&])license-(?:code|handoff)=/.test(location.hash||"")){
history.replaceState(null,"",location.pathname + location.search);
}
}catch(e){}
}


async function codeSavedNow(){
if(_kho.dl&&_kho.dl.license)return !!_kho.dl.license.code_saved;
try{
const d=await(await fetch("/packs/store" + brainQuery("?"))).json();
return !!(d&&d.license&&d.license.code_saved);
}catch(e){return false;}
}

async function acceptLicenseLink(hash,deps){
deps=deps||{};
dropLicenseFragment();
const code=licenseFromHash(hash);
if(!code)return "none";
const saved=deps.saved !==undefined?!!deps.saved:await codeSavedNow();
const yes=await(deps.ask||hoi)({
tieu:tw("store.paid.link_title"),canhTieu:tw("store.paid.link_q"),
than:esc(tw("store.paid.link_body",{code:code.slice(0,8)+ "****"}))
+(saved?"<br>" + esc(tw("store.paid.link_replace")):""),
co:tw("store.paid.save"),
});
if(!yes)return "declined";
const r=await saveLicenseCode(code,deps.post);
if(!r.ok){
if(!deps.post)manHinhLoi(tw("store.paid.form_title"),r.error);
return "failed";
}
if(!deps.post)redrawStore();
if(!deps.post||deps.get)installByKey(null,deps);
return "saved";
}










const SIGNIN="/packs/license-signin/";

const SIGNIN_ERR={
bad_email:"store.signin.err.bad_email",bad_code:"store.signin.err.bad_code",bad_token:"store.signin.err.bad_token",
bad_request:"store.signin.err.bad_request",wrong_code:"store.signin.err.wrong_code",
code_expired:"store.signin.err.code_expired",too_many_tries:"store.signin.err.too_many_tries",
no_plan:"store.signin.err.no_plan",ended:"store.signin.err.ended",locked:"store.signin.err.locked",
move_limit:"store.signin.err.move_limit",link_expired:"store.signin.err.link_expired",
throttled:"store.signin.err.throttled",network:"store.signin.err.network",failed:"store.signin.err.failed",
not_listed:"store.signin.err.not_listed",
};
const SIGNIN_KINDS=Object.keys(SIGNIN_ERR);

const CODE_KINDS=["bad_code","wrong_code","code_expired","too_many_tries","throttled","network"];
const SHOP_KINDS=["no_plan","ended","locked"];
const RESEND_WAIT=60;
const STEPS=["account","download","open"];
const STEP_WORDS={account:"store.signin.step.account",download:"store.signin.step.download",open:"store.signin.step.open"};
const EMAIL_RE= /^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
const NONCE_RE= /^[A-Za-z0-9_-]{16,128}$/;


function emailShape(raw){
const s=String(raw==null?"":raw).trim().toLowerCase();
return s.length <=254&&EMAIL_RE.test(s)?s:"";
}


function handoffFromHash(hash){
const m= /(?:^#|[#&])license-handoff=([^&#]*)/.exec(String(hash==null?"":hash));
return m&&NONCE_RE.test(m[1])?m[1]:"";
}

function uiLang(){
try{return(window.JavisI18n&&JavisI18n.lang())||"vi";}catch(e){return "vi";}
}
function fmtDate(ts,withTime){
const n=Number(ts||0);
if(!n)return "";
const o={day:"2-digit",month:"2-digit",year:"numeric"};
if(withTime){o.hour="2-digit";o.minute="2-digit";}
try{return new Date(n*1000).toLocaleString(uiLang()==="vi"?"vi-VN":"en-GB",o);}catch(e){return "";}
}


function signinError(r){
r=r||{};
if(SIGNIN_KINDS.indexOf(r.kind)< 0){

return r.need_password !==undefined&&r.error?String(r.error):tw("store.signin.err.network");
}
if(r.kind==="move_limit"){
const date=fmtDate(r.next_move_at);
return date?tw("store.signin.err.move_limit",{date:date}):tw("store.signin.err.move_limit_nodate");
}
return tw(SIGNIN_ERR[r.kind]);
}

async function getJson(url){
try{return await(await fetch(url,{credentials:"same-origin"})).json();}catch(e){return null;}
}


let S=null;
function newSignin(g,deps){
if(S)stopResendTimer(S);
deps=deps||{};
S={g:g||null,email:"",sentAt:0,timer:null,closed:false,busy:false,plan:null,slot:"",menuId:"",
deps:{post:deps.post||postJson,get:deps.get||getJson,now:deps.now||(()=> Date.now()),
consent:deps.consent||manHinhDongY,wait:deps.wait||(ms=> new Promise(r=> setTimeout(r,ms))),
tries:deps.tries===undefined?20:deps.tries}};
return S;
}
const byId=(id)=> document.getElementById(id);
const gone=(s)=> s !==S||s.closed;
function focusEl(el){try{if(el&&el.focus)el.focus();}catch(e){}}
function stopResendTimer(s){if(s&&s.timer){clearInterval(s.timer);s.timer=null;}}
function signinName(){return S&&S.g?nn(S.g.name,S.g.id):"Javis Business";}
function signinClose(){
if(S){S.closed=true;stopResendTimer(S);}
dong();
}
const sgnBtn=(id,label,primary)=> '<button type="button" class="mp-btn sgn-btn' +(primary?" primary":"")+ '" id="' + id + '">'
+ esc(label)+ '</button>';
const sgnErrBox=(err)=> '<div class="sgn-error" id="sgnError" role="alert"' +(err?"":" hidden")+ '>' + esc(err||"")+ '</div>';



function sgnFrame(title,body,foot,infoHtml){
const m=modal(pkmDau(S.g,esc(title)+(infoHtml?infoBtn():""),"")
+(infoHtml||"")
+ '<div class="pkm-than sgn">' + body + '</div>'
+(foot?'<div class="pkm-chan sgn-foot">' + foot + '</div>':""),true);
if(m){
if(m.querySelectorAll)m.querySelectorAll('[data-act="close"]').forEach(b=> b.onclick=signinClose);
m.onclick=(e)=>{if(e.target===m)signinClose();};
}
}
function sgnShowErr(text){
const e=byId("sgnError");
if(e){e.textContent=text;e.hidden=false;}
}
function sgnHideErr(){const e=byId("sgnError");if(e)e.hidden=true;}


function sgnEmail(err){
stopResendTimer(S);
S.step="email";
sgnFrame(tw("store.signin.title",{name:signinName()}),
'<label class="sgn-label" for="sgnEmail">' + esc(tw("store.signin.email_label"))+ '</label>'
+ '<input class="js-input sgn-input" id="sgnEmail" type="email" inputmode="email" autocomplete="email" autocapitalize="off"'
+ ' spellcheck="false" maxlength="254" enterkeyhint="send" placeholder="' + esc(tw("store.signin.email_ph"))
+ '" value="' + esc(S.email)+ '">'
+ sgnErrBox(err)
+ '<button type="button" class="sgn-link" id="sgnKey">' + ic("key-round")+ '<span>' + esc(tw("store.signin.use_key"))
+ '</span></button>',
sgnBtn("sgnCancel",tw("common.cancel"))+ sgnBtn("sgnSend",tw("store.signin.send"),true),
infoBody(esc(tw("store.signin.email_info"))));
const mine=S;
const inp=byId("sgnEmail");
const send=byId("sgnSend");
byId("sgnCancel").onclick=signinClose;
byId("sgnKey").onclick=()=>{const g=mine.g;signinClose();return enterCode(g,mine.deps);};
const go=async()=>{
if(mine.busy)return;
const email=emailShape(inp.value);
if(!email){sgnShowErr(tw("store.signin.err.bad_email"));focusEl(inp);return;}
mine.busy=true;
send.disabled=true;
const r=await mine.deps.post(SIGNIN + "start",{email:email});
mine.busy=false;
if(gone(mine))return;
send.disabled=false;
if(!r||!r.ok){sgnShowErr(signinError(r));return;}
mine.email=email;
mine.sentAt=mine.deps.now();
sgnCode();
};
send.onclick=go;
inp.onkeydown=(e)=>{if(e.key==="Enter")go();};
inp.oninput=sgnHideErr;
focusEl(inp);
return mine;
}


function sgnCode(err){
S.step="code";
const mine=S;
let boxes="";
for(let i=0;i < 6;i++){
boxes +='<input class="sgn-digit" id="sgnC' + i + '" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6"'
+ ' autocomplete="' +(i?"off":"one-time-code")+ '" aria-label="' + esc(tw("store.signin.digit",{n:i + 1}))+ '">';
}
sgnFrame(tw("store.signin.code_title"),
'<div class="sgn-sent"><span>' + esc(tw("store.signin.sent_to",{email:mine.email}))+ '</span></div>'
+ '<div class="sgn-boxes">' + boxes + '</div>'
+ sgnErrBox(err)
+ '<button type="button" class="sgn-link" id="sgnChangeEmail">' + ic("mail")+ '<span>' + esc(tw("store.signin.change_email"))
+ '</span></button>',
sgnBtn("sgnCancel",tw("common.cancel"))+ sgnBtn("sgnRetry",tw("store.signin.resend")));
byId("sgnCancel").onclick=signinClose;
byId("sgnChangeEmail").onclick=()=>{if(!mine.busy)sgnEmail();};
const box=(i)=> byId("sgnC" + i);
const read=()=>{let s="";for(let i=0;i < 6;i++)s +=String(box(i).value||"");return s;};
const put=(from,digits)=>{
for(let k=0;k < digits.length&&from + k < 6;k++)box(from + k).value=digits[k];
focusEl(box(Math.min(5,from + digits.length)));
};
const submit=async()=>{
const code=read();
if(mine.busy||!/^[0-9]{6}$/.test(code))return;
mine.busy=true;
for(let i=0;i < 6;i++)box(i).disabled=true;
const r=await mine.deps.post(SIGNIN + "verify",{email:mine.email,code:code});
mine.busy=false;
if(gone(mine))return;
if(r&&!r.ok&&CODE_KINDS.indexOf(r.kind)>=0){sgnCode(signinError(r));return;}
await sgnResult(r);
};
for(let i=0;i < 6;i++){
const b=box(i);
b.oninput=()=>{
const digits=String(b.value||"").replace(/[^0-9]/g,"");
sgnHideErr();
if(digits.length > 1){b.value="";put(i,digits.slice(0,6 - i));}
else{b.value=digits;if(digits&&i < 5)focusEl(box(i + 1));}
submit();
};
b.onpaste=(e)=>{
const text=e&&e.clipboardData?e.clipboardData.getData("text"):"";
const digits=String(text||"").replace(/[^0-9]/g,"").slice(0,6 - i);
if(!digits)return;
if(e.preventDefault)e.preventDefault();
put(i,digits);
submit();
};
b.onkeydown=(e)=>{
if(e.key==="Backspace"&&!b.value&&i > 0){box(i - 1).value="";focusEl(box(i - 1));}
};
}
const again=byId("sgnRetry");
const tick=()=>{
const left=Math.ceil((mine.sentAt + RESEND_WAIT*1000 - mine.deps.now()) / 1000);
again.disabled=left > 0;
again.textContent=left > 0?tw("store.signin.resend_in",{s:left}):tw("store.signin.resend");
if(left <=0)stopResendTimer(mine);
};
mine.tick=tick;
again.onclick=async()=>{
if(again.disabled||mine.busy)return;
mine.busy=true;
again.disabled=true;
const r=await mine.deps.post(SIGNIN + "start",{email:mine.email});
mine.busy=false;
if(gone(mine))return;
if(!r||!r.ok){again.disabled=false;sgnShowErr(signinError(r));return;}
mine.sentAt=mine.deps.now();
sgnCode();
};
stopResendTimer(mine);
tick();
if(again.disabled&&typeof setInterval==="function")mine.timer=setInterval(tick,1000);
focusEl(box(0));
return mine;
}


async function sgnResult(r){
if(r&&r.ok){
S.plan={product:String(r.product||""),seats:Number(r.seats)||0,paid_until:Number(r.paid_until)||0};
return sgnInstall();
}
if(r&&r.kind==="other_machine")return sgnMove(r);
return sgnFail(r);
}


function sgnMove(r,err){
stopResendTimer(S);
S.step="move";
const mine=S;
const when=fmtDate(r.last_seen,true);
sgnFrame(tw("store.signin.move_title"),
'<p class="sgn-text">' + esc(when?tw("store.signin.move_body",{when:when}):tw("store.signin.move_body_nodate"))+ '</p>'
+ '<p class="sgn-text sgn-muted">' + esc(tw("store.signin.moves_left",{n:Number(r.moves_left)||0}))+ '</p>'
+ sgnErrBox(err),
sgnBtn("sgnCancel",tw("common.cancel"))+ sgnBtn("sgnMoveYes",tw("store.signin.move_yes"),true));
byId("sgnCancel").onclick=signinClose;
const yes=byId("sgnMoveYes");
yes.onclick=async()=>{
if(mine.busy)return;
mine.busy=true;
yes.disabled=true;
const a=await mine.deps.post(SIGNIN + "move",{move_token:String(r.move_token||"")});
mine.busy=false;
if(gone(mine))return;
if(a&&!a.ok&&(a.kind==="network"||a.kind==="throttled")){sgnMove(r,signinError(a));return;}
await sgnResult(a&&a.kind==="other_machine"?{ok:false,kind:"failed"}:a);
};
return mine;
}


function sgnFail(r){
stopResendTimer(S);
S.step="fail";
const kind=(r&&r.kind)||"";
const shop=SHOP_KINDS.indexOf(kind)>=0;
const again=!shop&&kind !=="move_limit";
sgnFrame(tw("store.signin.title",{name:signinName()}),
'<div class="pkm-canh do sgn-ask"><div class="sgn-ask-text">' + ic("triangle-alert")+ '<span>' + esc(signinError(r))
+ '</span></div></div>',
sgnBtn("sgnCloseBtn",tw("common.close"))
+(shop?'<a class="mp-btn sgn-btn primary" id="sgnShop" href="' + RENEW_URL + '" target="_blank" rel="noopener noreferrer">'
+ esc(tw("store.paid.open_shop"))+ '</a>':"")
+(again?sgnBtn("sgnStartOver",tw("store.signin.start_over"),true):""));
byId("sgnCloseBtn").onclick=signinClose;
const b=byId("sgnStartOver");
if(b)b.onclick=()=> sgnEmail();
return S;
}


function sgnSteps(st,err){
S.step="steps";
const mark={done:ic("circle-check"),doing:'<span class="pkm-quay"></span>',todo:ic("circle"),fail:ic("triangle-alert")};
const rows=STEPS.map(k=>{
const s=st[k]||"todo";
return '<li class="sgn-row ' + s + '" data-sgn-step="' + k + '" data-sgn-state="' + s + '"><span class="sgn-mark">' + mark[s]
+ '</span><span>' + esc(tw(k==="account"&&S.byKey?"store.paid.saved":STEP_WORDS[k],{name:signinName()}))+ '</span></li>';
}).join("");
sgnFrame(tw("store.signin.title",{name:signinName()}),
'<ul class="sgn-list">' + rows + '</ul>'
+(err?'<div class="pkm-canh do sgn-ask"><div class="sgn-ask-text">' + ic("triangle-alert")+ '<span>' + esc(err)
+ '</span></div></div>':""),
err?sgnBtn("sgnCloseBtn",tw("common.close"),true):"");
const b=byId("sgnCloseBtn");
if(b)b.onclick=signinClose;
}


function refreshCards(){
if(_storeView&&_storeView.host&&_storeView.host.isConnected===true){
redrawGrid(_storeView.el,_storeView.host);
}
}


async function lockedSlotOf(packId){
const d=await S.deps.get("/ui/plugin-menu");
const hit=((d&&d.locked)||[]).find(x=> x&&x.pack===packId);
return hit?String(hit.slot||""):"";
}



async function enterCode(g,deps){
if(!await codeForm(g,deps&&deps.post))return null;
return installByKey(g,deps);
}

function installByKey(g,deps){
const mine=newSignin(g,deps);
mine.byKey=true;
mine.plan={product:(isPaid(g)&&String(g.paid.product))||"",seats:0,paid_until:0};
return sgnInstall();
}


async function sgnInstall(){
const mine=S;
sgnSteps({account:"done",download:"doing",open:"todo"});
refreshCards();
const cat=await mine.deps.get("/packs/store?refresh=1" + brainQuery("&"));
if(gone(mine))return mine;
if(!cat){
sgnSteps({account:"done",download:"fail",open:"todo"},tw("store.signin.err.network"));
return mine;
}
markPaid(cat);
const packs=cat.packs||[];
const g=packs.find(x=> isPaid(x)&&x.paid.product===mine.plan.product)
||(mine.g?packs.find(x=> isPaid(x)&&x.id===mine.g.id):mine.plan.product?null:packs.find(isPaid));
if(!g||!g.download||!g.download.url){
sgnSteps({account:"done",download:"fail",open:"todo"},tw("store.signin.err.not_listed"));
return mine;
}
mine.g=g;
mine.slot=await lockedSlotOf(g.id);
if(gone(mine))return mine;
if(g.installed&&!mine.byKey)return sgnOpen(mine);
const d=await mine.deps.post("/packs/install-url",{url:g.download.url,expect_sha256:g.download.sha256||""});
if(gone(mine))return mine;
if(mine.byKey&&d&&!d.ok&&d.license){
signinClose();
licenseError(g,d,mine.deps);
return mine;
}
if(g.installed&&d&&d.ok){
signinClose();
refreshCards();
try{if(window.JavisToast)window.JavisToast(tw("store.paid.saved"));}catch(e){}
return mine;
}
if(!d||!d.ok){
sgnSteps({account:"done",download:"fail",open:"todo"},(d&&d.error)||tw("store.download_failed"));
return mine;
}
d._tin=g;

mine.step="consent";
mine.deps.consent(d,document.createElement("div"),null,{sauKhiCai:()=> sgnOpen(mine)});
return mine;
}


async function sgnOpen(mine){
if(gone(mine))return mine;
sgnSteps({account:"done",download:"done",open:"doing"});
if(mine.slot){
for(let i=0;i < mine.deps.tries;i++){
const d=await mine.deps.get("/ui/plugin-menu");
if(gone(mine))return mine;
const hit=((d&&d.items)||[]).find(x=> x&&x.unlocks===mine.slot);
if(hit){mine.menuId=String(hit.id||"");break;}
await mine.deps.wait(1000);
}
}
try{if(window.JavisReloadPluginMenu)window.JavisReloadPluginMenu();}catch(e){}
refreshCards();
if(gone(mine))return mine;
return sgnDone(mine);
}

function sgnDone(mine){
mine.step="done";
const p=mine.plan||{};
const date=fmtDate(p.paid_until);
const line=p.seats&&date?tw("store.signin.plan",{seats:p.seats,date:date})
:(date?tw("store.signin.plan_until",{date:date}):"");
const page=mine.slot?tw(`lock.${mine.slot}.label`):"";
sgnFrame(tw("store.signin.done_title",{name:signinName()}),
'<div class="sgn-done-line">' + ic("circle-check")+ '<span>' + esc(line||tw("store.signin.done_body"))+ '</span></div>',
page?sgnBtn("sgnOpenPage",tw("store.signin.open_page",{page:page}),true):sgnBtn("sgnCloseBtn",tw("common.close"),true));
const go=byId("sgnOpenPage");
if(go){
go.onclick=()=>{
const target=mine.menuId||("lock:" + mine.slot);
signinClose();
try{if(window.JavisNav)window.JavisNav.go(target);else Alpine.store("nav").go(target);}catch(e){}
};
}
const c=byId("sgnCloseBtn");
if(c)c.onclick=signinClose;
return mine;
}


function signIn(g,deps){
newSignin(g,deps);
return sgnEmail();
}


async function signInPack(packId,deps){
const d=await((deps&&deps.get)||getJson)("/packs/store" + brainQuery("?"));
if(d)markPaid(d);
const g=((d&&d.packs)||[]).find(x=> isPaid(x)&&x.id===packId)||null;
return signIn(g,deps);
}




async function acceptHandoffLink(hash,deps){
deps=deps||{};
dropLicenseFragment();
const nonce=handoffFromHash(hash);
if(!nonce)return "none";
const cat=await(deps.get||getJson)("/packs/store" + brainQuery("?"));
if(cat)markPaid(cat);
const g=((cat&&cat.packs)||[]).find(isPaid)||null;
const name=g?nn(g.name,g.id):"Javis Business";
const yes=await(deps.ask||hoi)({
tieu:tw("store.signin.title",{name:name}),canhTieu:tw("store.signin.handoff_q",{name:name}),

than:esc(tw("store.signin.handoff_body"))
+(cat&&cat.license&&cat.license.code_saved?"<br>" + esc(tw("store.signin.handoff_replace")):""),
co:tw("store.signin.handoff_yes"),
});
if(!yes)return "declined";
const mine=newSignin(g,deps);
sgnSteps({account:"doing",download:"todo",open:"todo"});
const r=await mine.deps.post(SIGNIN + "handoff",{nonce:nonce});
if(gone(mine))return "closed";
await sgnResult(r&&!r.ok&&r.kind==="failed"?{ok:false,kind:"link_expired"}:r);
return r&&r.ok?"signed_in":String((r&&r.kind)||"failed");
}




let _kho={dl:null,loai:"all",nhom:"Tất cả",trang:1,tim:"",sap:""};



const SAP={"de-xuat":"store.sort.recommended","moi":"store.sort.recent","ten":"store.sort.name"};
function docSap(){
try{const v=localStorage.getItem("javis.kho.sap");return SAP[v]?v:"de-xuat";}
catch(e){return "de-xuat";}
}


function sapXep(ds,kieu){
const co=ds.map((g,i)=>[g,i]);
const theoThu=(a,b)=> a[1]- b[1];
if(kieu==="moi"){
co.sort((a,b)=> String(b[0].updated||"").localeCompare(String(a[0].updated||""))||theoThu(a,b));
}else if(kieu==="ten"){
co.sort((a,b)=> nn(a[0].name,a[0].id).localeCompare(nn(b[0].name,b[0].id),"vi")||theoThu(a,b));
}else{
co.sort((a,b)=>(theoGoc(b[0])?1:0)-(theoGoc(a[0])?1:0)||theoThu(a,b));
}
return co.map(x=> x[0]);
}


const MOI_TRANG=18;

const CU_QUA=30*60;


function markPaid(d){
const saved=!!(d&&d.license&&d.license.code_saved);
((d&&d.packs)||[]).forEach(g=>{if(isPaid(g)){g.code_saved=saved;g.install_id=String(d.install_id||"");}});
return d;
}


const inUpdatesGroup=()=> _kho.nhom==="Có bản mới";




const redrawGrid=(el,host,refresh)=> veKho(el,host,!!refresh,_kho.loai,"",inUpdatesGroup());

async function veKho(el,host,lamMoi,loaiDau,timDau,onlyUpdates){
host.innerHTML='<div class="mp-empty">' + tw("store.catalog_loading")+ '</div>';
let d;
try{d=await(await fetch("/packs/store" +(lamMoi?"?refresh=1" + brainQuery("&"):brainQuery("?")))).json();}
catch(e){d={ok:false,error:String(e)};}
if(d&&d.need_password){
host.innerHTML='<div class="mp-empty">' + esc(d.error||"")+ '</div>';
showNeedPassword(host);
return;
}
if(!d||!d.ok){

host.innerHTML='<div class="mp-empty">'
+ tw("store.catalog_failed",{loi:esc((d&&d.error)||tw("store.catalog_failed_reason"))})
+ '<br>' + tw("store.catalog_failed_hint")+ '</div>';
return;
}
markPaid(d);
_kho.dl=d;
_storeView={el:el,host:host};
_kho.trang=1;
_kho.tim=timDau||"";
if(loaiDau&&LOAI[loaiDau])_kho.loai=loaiDau;

if(onlyUpdates)_kho.loai="all";
_kho.nhom=onlyUpdates?"Có bản mới":"Tất cả";
veLuoi(el,host);










const tuoi=d.fetched_at?(Date.now() / 1000 - Number(d.fetched_at)):0;
if(!lamMoi&&tuoi > CU_QUA){
fetch("/packs/store?refresh=1" + brainQuery("&"))
.then(r=> r.json())
.then(d2=>{
if(d2&&d2.ok&&_kho.dl===d){markPaid(d2);_kho.dl=d2;veLuoi(el,host);}
})
.catch(()=>{});
}
}






function ghiConTro(host){
const cu=host.querySelector?host.querySelector("#pkQ"):null;
if(!cu||document.activeElement !==cu)return null;
return{cu:cu,dau:cu.selectionStart,cuoi:cu.selectionEnd};
}

function traConTro(host,nho){
if(!nho)return;
const moi=host.querySelector?host.querySelector("#pkQ"):null;
if(!moi||moi===nho.cu)return;
try{moi.focus();}catch(e){}


try{
if(nho.dau !==null&&nho.dau !==undefined)moi.setSelectionRange(nho.dau,nho.cuoi);
}catch(e){}
}



function lenDauLuoi(host){
try{
const than=host.querySelector(".kho-than");
const thanh=host.querySelector(".kho-thanh");
let sc=than&&than.parentElement;
while(sc&&sc !==document.body&&!/(auto|scroll)/.test(getComputedStyle(sc).overflowY))sc=sc.parentElement;
if(!than||!sc)return;
const lech=than.getBoundingClientRect().top - sc.getBoundingClientRect().top
-(thanh?thanh.offsetHeight:0)- 8;
if(lech < 0)sc.scrollTop +=lech;
}catch(e){}
}

function veLuoi(el,host){
const d=_kho.dl||{packs:[]};
const ds=d.packs||[];
const dsLoai=tabKinds(ds);
if(!dsLoai.includes(_kho.loai))_kho.loai="skill";
const cungLoai=ds.filter(g=> trongTab(g,_kho.loai));
const daCai=cungLoai.filter(g=> g.installed);



const capNhat=ds.filter(coBanMoi);



const dem={};
const labels=new Map();
cungLoai.forEach(g=>{
const k=g.nhom||"Khác";
dem[k]=(dem[k]||0)+ 1;
if(!labels.has(k)||labels.get(k)===k)labels.set(k,nhanNhom(k,g.category_label));
});
const tenNhom=Object.keys(dem).sort((a,b)=> labels.get(a).localeCompare(labels.get(b)));




const congDong=cungLoai.filter(g=> !g.verified);
const laDaCai=_kho.nhom==="Đã cài";
const laCongDong=_kho.nhom==="Cộng đồng";
const showingUpdates=inUpdatesGroup();
const q=_kho.tim.trim().toLowerCase();
if(!SAP[_kho.sap])_kho.sap=docSap();
const matches=g=> !q||(nn(g.name,g.id)+ " " + nn(g.description)+ " " + g.id).toLowerCase().includes(q);
const hop=sapXep(cungLoai,_kho.sap).filter(g=>
(_kho.nhom==="Tất cả"
||(laDaCai?g.installed
:showingUpdates?coBanMoi(g)
:laCongDong?!g.verified
:(g.nhom||"Khác")===_kho.nhom))
&&matches(g));


const elsewhere=(q&&!hop.length&&_kho.loai !=="all")?ds.filter(matches).length:0;

let gioLay="";
try{
if(d.fetched_at){
gioLay=new Date(d.fetched_at*1000)
.toLocaleTimeString("vi-VN",{hour:"2-digit",minute:"2-digit"});
}
}catch(e){gioLay="";}

const soTrang=Math.max(1,Math.ceil(hop.length / MOI_TRANG));
const trang=Math.min(Math.max(1,_kho.trang),soTrang);
_kho.trang=trang;
const hienThi=hop.slice((trang - 1)*MOI_TRANG,trang*MOI_TRANG);



const chonLoai=dsLoai.map(k=>{
const trong=ds.filter(g=> trongTab(g,k));
const nMoi=trong.filter(coBanMoi).length;


return '<option value="' + k + '"' +(k===_kho.loai?" selected":"")+ '>'
+ esc(tw(k==="all"?"store.kind.all_kinds":LOAI[k].nhan))+ ' (' + trong.length + ')'
+(nMoi?' · ' + esc(tw("store.tab_new_count",{count:nMoi})):"")+ '</option>';
}).join("");
const tabLoai=dsLoai.map(k=>{
const on=k===_kho.loai;
const trong=ds.filter(g=> trongTab(g,k));
const nMoi=trong.filter(coBanMoi).length;
return '<button class="kho-tab' +(on?" on":"")+ '" data-kho-loai="' + k + '">'
+ esc(tw(LOAI[k].nhan))
+ ' <span class="kho-dem">' + trong.length + '</span>'


+(nMoi?' <span class="kho-dem moi">' + tw("store.tab_new_count",{count:nMoi})
+ '</span>':"")
+ '</button>';
}).join("");


const hangNhom=(ten,so,on,ngan,nhan,badge)=>
'<button class="kho-nav' +(on?" on":"")+(ngan?" ngan":"")+ '" data-kho-nhom="'
+ esc(ten)+ '"><span>' + esc(nhan||ten)+ '</span><span class="'
+(badge?"kho-dem moi":"kho-navdem")+ '">' + so + '</span></button>';




const bangMoi=capNhat.length
?'<div class="kho-bao-moi">' + ic("arrow-up")
+ '<span><b>' + tw("store.updates_count",{count:capNhat.length})+ '</b> '
+ tw("store.updates_tail")+ '</span>'
+ dsLoai.filter(k=> k !=="repo"&&capNhat.some(g=>(g.kind||"bundle")===k))
.map(k=> '<button class="kho-chip" data-kho-moi="' + k + '">'
+ esc(tw(LOAI[k].nhan))+ ' ('
+ capNhat.filter(g=>(g.kind||"bundle")===k).length + ')</button>').join("")


+(capNhat.length > 1
?'<button class="kho-btn kho-btn-chinh kho-update-all" data-kho-update-all>'
+ ic("download")+ esc(tw("store.update_all.btn"))+ '</button>'
:"")
+ '</div>'
:"";








const dueCount=showingUpdates?cungLoai.filter(coBanMoi).length:capNhat.length;
const dsNhom=[["Tất cả",cungLoai.length,tw("studio.all")],["Đã cài",daCai.length,tw("ol.installed")],
["Có bản mới",dueCount,tw("store.updates_group"),false,dueCount > 0]]
.concat(congDong.length?[["Cộng đồng",congDong.length,tw("store.community")]]:[])
.concat(tenNhom.map((t,i)=>[t,dem[t],labels.get(t),i===0]));
const chonNhom=dsNhom.map(([ten,so,nhan])=> '<option value="' + esc(ten)+ '"'
+(_kho.nhom===ten?" selected":"")+ '>' + esc(nhan)+ ' (' + so + ')</option>').join("");





const nutHd='<button class="mp-btn kho-hd-btn" data-kho-lammoi="1"'
+(gioLay?' title="' + esc(tw("store.catalog_at",{luc:gioLay}))+ '"':"")
+ ' aria-label="' + esc(tw("store.refresh"))+ '">'
+ ic("rotate-cw")+ '<span>' + tw("store.refresh")+ '</span></button>'
+ '<button class="mp-btn kho-hd-btn" data-kho-zip="1" aria-label="' + esc(tw("store.from_zip"))+ '">'
+ ic("upload-cloud")+ '<span>' + tw("store.from_zip")+ '</span></button>';

const nhoConTro=ghiConTro(host);
host.innerHTML=
(d.stale?'<div class="conn-guide" style="border-left:3px solid var(--warn,#e0a33e);padding-left:10px;margin-bottom:12px">' + tw("store.stale")+ '</div>':"")
+ bangMoi



+ '<div class="kho-thanh">'
+ '<div class="kho-tabs">' + tabLoai + '</div>'
+ '<select class="js-input kho-chon-loai" id="pkLoai" aria-label="' + esc(tw("store.kind_label"))+ '">'
+ chonLoai + '</select>'
+ '<select class="js-input kho-chon-nhom" id="pkNhom" aria-label="' + esc(tw("studio.groups"))+ '">'
+ chonNhom + '</select>'
+ '<div class="kho-hd">'
+ nutHd
+ '</div></div>'
+ '<div class="kho-than">'
+ '<div class="kho-chinh">'
+ '<div class="cat-tools kho-loc">'


+ '<input class="js-input kho-tim" id="pkQ" placeholder="'
+ esc(tw("store.search_ph",{loai:tw(LOAI[_kho.loai].nhan)}))
+ '" value="' + esc(_kho.tim)+ '">'
+ '<span class="kho-hd kho-hd-dt">' + nutHd + '</span>'
+ '<label class="kho-sap"><span>' + tw("store.sort_label")+ '</span>'
+ '<select class="js-input" id="pkSap">'
+ Object.keys(SAP).map(k=> '<option value="' + k + '"' +(k===_kho.sap?" selected":"")+ '>'
+ esc(tw(SAP[k]))+ '</option>').join("")
+ '</select></label>'
+ '<span class="prov-meta kho-so-muc">'
+(laDaCai?tw("store.count_installed",{count:hop.length})
:showingUpdates?tw("store.count_updates",{count:hop.length})
:laCongDong?tw("store.count_community",{count:hop.length})
:tw("store.count_items",{count:hop.length}))+ '</span>'
+ '</div>'
+ '<div class="cat-grid" id="pkGrid">' + hienThi.map(g=> theKho(g,_kho.loai==="all")).join("")+ '</div>'
+(hienThi.length?"":'<div class="mp-empty">'
+(laDaCai?tw("store.empty_installed",{loai:esc(tw(LOAI[_kho.loai].nhan))})

:(showingUpdates&&!q)
?(_kho.loai==="all"?tw("store.empty_updates_all")
:tw("store.empty_updates",{loai:esc(tw(LOAI[_kho.loai].nhan))}))
:tw("store.empty_filter"))
+(elsewhere
?'<div class="kho-search-all"><button class="kho-btn kho-btn-phu" data-kho-search-all="1">'
+ esc(tw("store.search_all",{count:elsewhere}))+ '</button></div>'
:"")
+ '</div>')
+(soTrang > 1
?'<div class="kho-trang"><span class="prov-meta">'
+ tw("store.paging",{tu:((trang - 1)*MOI_TRANG + 1),
den:Math.min(trang*MOI_TRANG,hop.length),
tong:hop.length})
+ '</span><span class="kho-trang-so">'
+ '<button class="kho-so" data-kho-trang="' +(trang - 1)+ '"' +(trang===1?" disabled":"")
+ ' aria-label="' + esc(tw("store.page_prev"))+ '">' + ic("chevron-left")+ '</button>'
+ Array.from({length:soTrang},(_,i)=>
'<button class="kho-so' +(i + 1===trang?" on":"")+ '" data-kho-trang="'
+(i + 1)+ '">' +(i + 1)+ '</button>').join("")
+ '<button class="kho-so" data-kho-trang="' +(trang + 1)+ '"' +(trang===soTrang?" disabled":"")
+ ' aria-label="' + esc(tw("store.page_next"))+ '">' + ic("chevron-right")+ '</button>'
+ '</span></div>'
:"")
+ '</div>'


+ '<div class="kho-cot">'
+ '<div class="kho-cot-tieu">' + tw("studio.groups")+ '</div>'
+ dsNhom.map(([ten,so,nhan,ngan,badge])=> hangNhom(ten,so,_kho.nhom===ten,!!ngan,nhan,badge)).join("")
+ '</div>'
+ '</div>';

traConTro(host,nhoConTro);

const lai=()=> veLuoi(el,host);
const doiLoai=(k,keepSearch)=>{
_kho.loai=k;_kho.nhom="Tất cả";_kho.trang=1;
if(keepSearch !==true)_kho.tim="";
lai();
};
host.querySelectorAll("[data-kho-loai]").forEach(b=> b.onclick=()=> doiLoai(b.dataset.khoLoai));
const sl=host.querySelector?host.querySelector("#pkLoai"):null;


const chooseGroup=(group)=>{
_kho.nhom=group;_kho.trang=1;
if(inUpdatesGroup()){_kho.loai="all";_kho.tim="";}
lai();
};
host.querySelectorAll("[data-kho-nhom]").forEach(b=> b.onclick=()=> chooseGroup(b.dataset.khoNhom));


if(sl)sl.onchange=()=>(sl.value==="all"&&inUpdatesGroup()?chooseGroup(_kho.nhom):doiLoai(sl.value));

host.querySelectorAll("[data-kho-moi]").forEach(b=> b.onclick=()=>{
_kho.loai=b.dataset.khoMoi;_kho.nhom="Có bản mới";
_kho.trang=1;_kho.tim="";lai();
});
host.querySelectorAll("[data-kho-update-all]").forEach(b=> b.onclick=()=>{
if(b.disabled)return;
b.disabled=true;
freshForUpdateAll(capNhat).then(list=>{
b.disabled=false;
if(host.isConnected===false)return;
if(list !==capNhat)lai();
showUpdateAll(el,host,list);
});
});

host.querySelectorAll("[data-kho-search-all]").forEach(b=> b.onclick=()=> doiLoai("all",true));
host.querySelectorAll("[data-kho-trang]").forEach(b=> b.onclick=()=>{
_kho.trang=Number(b.dataset.khoTrang);lai();lenDauLuoi(host);
});
const ss=host.querySelector?host.querySelector("#pkSap"):null;
if(ss)ss.onchange=()=>{
_kho.sap=SAP[ss.value]?ss.value:"de-xuat";_kho.trang=1;
try{localStorage.setItem("javis.kho.sap",_kho.sap);}catch(e){}
lai();
};
const sn=host.querySelector?host.querySelector("#pkNhom"):null;
if(sn)sn.onchange=()=> chooseGroup(sn.value);
const o=document.getElementById("pkQ");
if(o){
const loc=()=>{_kho.tim=o.value;_kho.trang=1;lai();};



o.oninput=(ev)=>{if(!(ev&&ev.isComposing))loc();};
o.oncompositionend=loc;
}
host.querySelectorAll("[data-kho-lammoi]").forEach(b=> b.onclick=()=> redrawGrid(el,host,true));
host.querySelectorAll("[data-kho-zip]").forEach(b=> b.onclick=()=> manHinhChon(el,_maxMb));



const tabOn=host.querySelector?host.querySelector(".kho-tab.on"):null;
const dai=tabOn&&tabOn.parentElement;
if(dai&&typeof requestAnimationFrame==="function")requestAnimationFrame(()=>{
if(dai.scrollWidth <=dai.clientWidth)return;
const t=tabOn.offsetLeft,w=tabOn.offsetWidth;
if(t < dai.scrollLeft)dai.scrollLeft=t;
else if(t + w > dai.scrollLeft + dai.clientWidth)dai.scrollLeft=t + w - dai.clientWidth;
});

const theo={};
ds.forEach(g=>{theo[g.id]=g;});

const wire=(root)=> root.querySelectorAll("[data-kho-act]").forEach(b=> b.onclick=()=>{
const g=theo[b.dataset.khoId];
if(!g)return;
const act=b.dataset.khoAct;
if(act==="details")return openDetails(g,wire);
if(root !==host)dong();
if(act==="nhapma"||act==="doima")return enterCode(g);
if(act==="signin")return signIn(g);
if(act==="xoama"){
return hoi({id:g.id,ten:nn(g.name,g.id),icon:g.icon,tieu:tw("store.paid.remove_title"),
canhTieu:tw("store.paid.remove"),than:esc(tw("store.paid.remove_body")),mau:"do",
co:tw("store.paid.remove")}).then(yes=>{
if(!yes)return;
return saveLicenseCode("").then(r=>{
if(r.ok)redrawGrid(el,host);
else alert(r.error);
});
});
}
if(act==="cai")return tuUrl(el,g.download.url,g.download.sha256,g);
if(act==="go")return hopGo(el,g.replaces_installed||g.id);
if(act==="lui"){
return rollbackPack(g).then(r=>{
if(r.ok)redrawGrid(el,host);
else if(!r.huy)alert(r.error);
});
}
if(act==="addbrain"){
b.disabled=true;
return postJson("/packs/add-to-brain",{
id:g.replaces_installed||g.id,
brain:(typeof currentBrainPath==="function"?currentBrainPath():"")||"brain",
}).then(r=>{
if(r&&r.ok)redrawGrid(el,host);
else{b.disabled=false;alert((r&&r.error)||tw("store.add_to_brain_failed"));}
});
}
if(act==="bat"){
return postJson("/packs/toggle",{id:g.id,enabled:true}).then(r=>{
if(r&&r.ok)redrawGrid(el,host);
else alert((r&&r.error)||tw("store.toggle_failed"));
});
}

if(act==="coreoff"){
return goApp(nn(g.name,g.id),g.id).then(r=>{
if(r.ok)redrawGrid(el,host);
else if(!r.huy)alert(r.error);
});
}
postJson("/connect/core-toggle",{id:g.id,off:false,confirm:true}).then(r=>{
if(r&&r.ok)redrawGrid(el,host);
else alert((r&&r.error)||tw("store.toggle_failed"));
});
});
wire(host);
}











function manHinhChon(el,maxMb,tuy){
tuy=tuy||{};
const m=modal(
pkmDau(null,(tuy.tieu||tw("store.from_zip"))+ infoBtn(),tuy.phu||tw("store.pick.body"))

+(tuy.tinHtml||infoBody(esc(tw("store.pick.trust"))
+(_thuMuc?"<br><br>" + tw("store.dir_note",{duong:"<code>" + esc(_thuMuc)+ "</code>"}):"")))
+ '<div class="pkm-than">'
+ '<label class="pkm-tha" id="pkTha">'
+ '<input type="file" accept=".zip" id="pkTepHop" style="display:none">'
+ '<span class="pkm-tha-ico">' + ic("upload-cloud")+ '</span>'
+ '<span class="pkm-tha-t">' + tw("store.pick.drop")+ '</span>'
+ '<span class="pkm-tha-s">' + tw("store.pick.or")+ ' <u>' + tw("store.pick.browse")
+ '</u></span>'
+ '<span class="pkm-tha-n">' +(tuy.gioiHan?tuy.gioiHan(maxMb||25)
:tw("store.pick.limit",{mb:(maxMb||25)}))+ '</span>'
+ '</label>'
+ '</div>'
+ '<div class="pkm-chan"><button class="mp-btn" data-act="close">'
+ tw("common.cancel")+ '</button></div>',true);

const tha=document.getElementById("pkTha");
const inp=document.getElementById("pkTepHop");
const chon=tuy.khiChon||((f)=> chonTep(el,f));
inp.onchange=()=>{if(inp.files&&inp.files[0])chon(inp.files[0]);};


["dragenter","dragover","drop"].forEach(ev=>
m.addEventListener(ev,e=> e.preventDefault()));
["dragenter","dragover"].forEach(ev=>
tha.addEventListener(ev,()=> tha.classList.add("dang-keo")));
["dragleave","drop"].forEach(ev=>
tha.addEventListener(ev,()=> tha.classList.remove("dang-keo")));
tha.addEventListener("drop",e=>{
const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];
if(f)chon(f);
});
}

async function chonTep(el,file){
const lai=()=> manHinhChon(el,_maxMb);

if(!/\.zip$/i.test(file.name||"")){
manHinhLoi(tw("store.from_zip"),tw("store.not_zip",{ten:(file.name||"?")}),"",lai);
return;
}
dangCho(tw("store.reading.title"),tw("store.reading.body"));
const fd=new FormData();
fd.append("file",file);
let d;
try{d=await(await fetch("/packs/inspect",{method:"POST",body:fd})).json();}
catch(e){d={ok:false,error:String(e)};}
if(!d||!d.ok){
manHinhLoi(tw("store.from_zip"),(d&&d.error)||tw("store.bad_zip"),d&&d.stage,lai);
return;
}
manHinhDongY(d,el,lai);
}







const MM_KEY={readonly:"cs.pl_mm_readonly",safe:"cs.pl_mm_safe",full:"cs.pl_mm_full"};
const PL_FILES_SHOWN=12;


function pluginZipView(d){
d=d||{};
const files=d.files||[];
const notes=["off"];
if(d.existing)notes.push("exists");
if(d.vault_shadow)notes.push("vault");
if(d.user_gate===false)notes.push("gate");
return{
tools:(d.tools||[]).map(x=>({name:String((x&&x.name)||""),
mm:MM_KEY[x&&x.min_mode]?x.min_mode:"readonly"})),
hooks:(d.hooks||[]).map(String),
files:files.slice(0,PL_FILES_SHOWN).map(f=> String(f.path||"")),
moreFiles:Math.max(0,(d.file_count||files.length)- PL_FILES_SHOWN),
needsReplace:!!d.existing,
zipAskedOn:!!d.enabled_in_zip,
notes:notes,
};
}


function caiPluginZip(o){
o=o||{};
const lai=()=> manHinhChon(null,o.maxMb||_maxMb,{
tieu:tw("plzip.pick_title"),phu:tw("plzip.pick_body"),
tinHtml:infoBody(esc(tw("plzip.pick_trust"))),
gioiHan:(mb)=> tw("plzip.pick_limit",{mb:mb}),
khiChon:(f)=> chonTepPlugin(f,o,lai),
});
lai();
}

async function chonTepPlugin(file,o,lai){
const tieu=tw("plzip.pick_title");
if(!/\.zip$/i.test(file.name||"")){
manHinhLoi(tieu,tw("store.not_zip",{ten:(file.name||"?")}),"",lai);
return;
}
dangCho(tieu,tw("plzip.reading"));
const fd=new FormData();
fd.append("file",file);
fd.append("brain",o.brain||"brain");
let d;
try{d=await(await fetch("/plugins/inspect",{method:"POST",body:fd})).json();}
catch(e){d={ok:false,error:String(e)};}
if(!d||!d.ok){
manHinhLoi(tieu,(d&&d.error)||tw("store.bad_zip"),d&&d.stage,lai);
return;
}
if(d.kind==="pack"){
manHinhDongY(d,document.createElement("div"),lai,{
sauKhiCai:(r)=>{if(typeof o.xong==="function")o.xong({kind:"pack",ok:!!(r&&r.ok),id:r&&r.id});},
});
return;
}
manHinhPlugin(d,o,lai);
}

function manHinhPlugin(d,o,lai){
const v=pluginZipView(d);
const oBang=(nhan,gt,phu,rong)=>
'<div class="pkm-o' +(rong?" rong":"")+ '"><div class="pkm-o-nhan">' + nhan + '</div>'
+ gt +(phu?'<div class="pkm-o-phu">' + phu + '</div>':"")+ '</div>';
const canh=(mau,icon,tieu,than)=> '<div class="pkm-canh ' + mau + '"><div class="pkm-canh-tieu">'
+ ic(icon)+ tieu + '</div><div>' + than + '</div></div>';
const bang=[
oBang(tw("store.inspect.file"),'<div class="pkm-o-gt">'
+ esc(d.filename||tw("store.inspect.file_fallback"))
+ ' <span class="nhe">· ' + co(d.size)+ '</span></div>'),
oBang(tw("store.inspect.sha"),
'<div class="pkm-o-ma">' + esc((d.sha256||"").slice(0,20))+ '…</div>',
tw("store.inspect.sha_note")),
oBang(tw("plzip.tools"),'<div class="pkm-o-gt">'
+(v.tools.length
?v.tools.map(x=> '<div><code>' + esc(x.name)+ '</code> <span class="pkm-nhe">· '
+ esc(tw("cs.pl_minmode",{muc:tw(MM_KEY[x.mm])}))+ '</span></div>').join("")
:esc(tw("plzip.no_tools")))
+ '</div>',v.tools.length?tw("plzip.tools_note"):"",true),
v.hooks.length?oBang(tw("plzip.hooks"),'<div class="pkm-o-gt">'
+ v.hooks.map(h=> '<code>' + esc(h)+ '</code>').join(", ")+ '</div>',"",true):"",
oBang(tw("plzip.files"),'<div class="pkm-o-gt">'
+ esc(tw("plzip.files_sum",{count:d.file_count||v.files.length,size:co(d.unpacked)||"0 B"}))
+ '</div>',v.files.map(f=> '<code>' + esc(f)+ '</code>').join(", ")
+(v.moreFiles?" " + esc(tw("plzip.files_more",{count:v.moreFiles})):""),true),
oBang(tw("plzip.target"),'<div class="pkm-o-ma">' + esc(d.target||"")+ '</div>',
tw("plzip.target_note"),true),
].filter(Boolean).join("");

const ghiChu=v.notes.map(k=>{
if(k==="off")return canh("tin","info",esc(tw("plzip.off_title")),
esc(tw("plzip.off_body"))+(v.zipAskedOn?" " + esc(tw("plzip.off_zip")):""));
if(k==="vault")return canh("vang","info",esc(tw("plzip.vault_title")),esc(tw("plzip.vault_body")));
if(k==="gate")return canh("vang","triangle-alert",esc(tw("plzip.gate_title")),
tw("plzip.gate_body",{bien:"<code>JAVIS_ENABLE_USER_PLUGINS=false</code>"}));
return "";
}).join("");



const thayHtml=v.needsReplace
?canh("vang","info",esc(tw("plzip.exists_title")),
esc(tw("plzip.exists_body",{ver:(d.existing&&d.existing.version)||"?"})))
+ '<button class="pkm-gat" id="pzThay" type="button" aria-pressed="false">'
+ '<span><span class="pkm-gat-t">' + esc(tw("plzip.replace"))+ '</span>'
+ '<span class="pkm-gat-s">' + esc(tw("plzip.replace_note"))+ '</span></span>'
+ '<span class="pkm-cong"><span></span></span></button>'
:"";

modal(
pkmDau({id:d.slug||"",name:d.name||d.slug||"",icon:"puzzle"},esc(d.name||d.slug)
+(d.version?'<span class="pkm-ver">v' + esc(d.version)+ '</span>':""),
'<code>' + esc(d.slug)+ '</code>'
+(d.author?' · ' + tw("store.inspect.author",{ten:esc(d.author)}):""))
+ '<div class="pkm-than">'
+(d.description?'<p class="pkm-mota">' + esc(d.description)+ '</p>':"")
+ thayHtml
+ '<div class="pkm-bang">' + bang + '</div>'

+ canh("do","triangle-alert",esc(tw("plzip.code_title")),esc(tw("plzip.code_body")))
+ ghiChu
+ '</div>'
+ '<div class="pkm-chan"><span class="mp-note" id="pzNote"></span>'
+ '<button class="mp-btn" id="pzKhac">' + tw("store.pick_other_file")+ '</button>'
+ '<button class="mp-btn primary" id="pzCai"' +(v.needsReplace?" disabled":"")+ '>'
+ esc(tw(v.needsReplace?"plzip.install_replace":"plzip.install"))+ '</button></div>',true);


const khac=document.getElementById("pzKhac");
if(khac){khac.focus();khac.onclick=lai;}
const nut=document.getElementById("pzCai");
const thay=document.getElementById("pzThay");
if(thay)thay.onclick=()=>{
const on=thay.getAttribute("aria-pressed")!=="true";
thay.setAttribute("aria-pressed",on?"true":"false");
nut.disabled=!on;
};
const note=document.getElementById("pzNote");
nut.onclick=async()=>{
const replace=!!(thay&&thay.getAttribute("aria-pressed")==="true");
if(v.needsReplace&&!replace)return;
nut.disabled=true;
note.textContent=tw("store.installing");
const r=await postJson("/plugins/install",{
staging_id:d.staging_id,consent_sha256:d.sha256,replace:replace,
brain:o.brain||"brain",
});
if(!r||!r.ok){
note.textContent=(r&&r.error)||tw("store.install_failed");
nut.disabled=false;
return;
}
dong();
if(typeof o.xong==="function")o.xong(Object.assign({kind:"plugin"},r));
};
}

async function hopGo(el,pid){
dangCho(tw("store.rm.title"),tw("store.rm.checking"));
let d;
try{
d=await(await fetch("/packs/uninstall-plan?id=" + encodeURIComponent(pid)+ brainQuery("&"))).json();
}catch(e){d={ok:false,error:String(e)};}
if(!d||!d.ok){
manHinhLoi(tw("store.rm.title"),(d&&d.error)||tw("store.rm.read_failed"),d&&d.stage);
return;
}
const kn=d.connections||[];
const xoa=(d.vault||{}).xoa||[];
const vaultBrain=String((d.vault||{}).brain_name||"");
const giu=(d.vault||{}).giu||[];
modal(pkmDau(d,tw("store.rm.heading",{ten:esc(nn(d.name,d.id))}),
'<code>' + esc(d.id)+ '</code>')
+ '<div class="pkm-than">'
+ '<div class="pkm-canh do"><div class="pkm-canh-tieu">' + ic("triangle-alert")
+ tw("store.rm.lose")+ '</div>'
+ '<ul class="pkm-mat">'
+ '<li>' + tw("store.rm.files")+ ' <span style="opacity:.65">(' + co(d.bytes)+ ')</span></li>'
+((d.connectors||[]).length
?'<li>' + tw("store.rm.services",{count:d.connectors.length})+ '</li>':"")


+(kn.length
?'<li><b>' + tw("store.rm.conns",{count:kn.length})+ '</b>: '
+ kn.map(x=> esc(x.label)).join(", ")
+ '<div class="pkm-o-phu">' + tw("store.rm.conns_note")+ '</div>'
+ '</li>':"")
+(xoa.length
?'<li>' +(vaultBrain?tw("store.rm.vault_in",{count:xoa.length,brain:esc(vaultBrain)})
:tw("store.rm.vault",{count:xoa.length}))
+ ' <span style="opacity:.65">('
+ xoa.map(x=> esc(x.slug)).join(", ")+ ')</span>'

+((d.vault||{}).other_brain
?'<div class="pkm-o-phu"><b>' + tw("store.rm.vault_other")+ '</b></div>':"")
+ '</li>':"")
+ '</ul></div>'

+(giu.length
?'<div class="pkm-canh tin"><div class="pkm-canh-tieu">' + ic("check")
+ tw("store.rm.kept")+ '</div><div>' + giu.map(x=> esc(x.slug)).join(", ")
+ '</div></div>':"")
+((d.plugin_data||[]).length
?'<button class="pkm-gat" id="pkData" type="button" aria-pressed="false">'
+ '<span><span class="pkm-gat-t">' + tw("store.rm.purge")+ '</span>'
+ '<span class="pkm-gat-s">' + tw("store.rm.purge_note")+ '</span></span>'
+ '<span class="pkm-cong"><span></span></span></button>':"")
+ '</div>'
+ '<div class="pkm-chan"><span class="mp-note" id="pkNote2"></span>'
+ '<button class="mp-btn" data-act="close">' + tw("common.cancel")+ '</button>'
+ '<button class="mp-btn danger" id="pkGoOk">' + tw("proj.remove_short")
+ '</button></div>',true);
const huy=document.querySelector("#packModal .pkm-chan .mp-btn");
if(huy)huy.focus();
const dl=document.getElementById("pkData");
if(dl)dl.onclick=()=> dl.setAttribute("aria-pressed",
dl.getAttribute("aria-pressed")==="true"?"false":"true");
const note=document.getElementById("pkNote2");
document.getElementById("pkGoOk").onclick=async()=>{
note.textContent=tw("store.rm.working");
const r=await postJson("/packs/uninstall",{
id:pid,purge_data:!!(dl&&dl.getAttribute("aria-pressed")==="true"),
});
if(!r||!r.ok){note.textContent=(r&&r.error)||tw("store.rm.failed");return;}
dong();
veLai(el);
};
}




function showNeedPassword(box){
const btn=document.createElement("button");
btn.className="mp-btn primary";
btn.type="button";
btn.id="pkSetPassword";
btn.style.marginTop="12px";
btn.textContent=tw("store.set_password");
btn.onclick=()=>{
const s=window.Alpine&&Alpine.store("nav");
if(s&&s.go)s.go("account");
};
const msg=box.firstElementChild||box;
msg.appendChild(document.createElement("br"));
msg.appendChild(btn);
}




async function render(el){
_veLuot=_veTrang;
_veTrang=null;
return veLai(el);
}

async function veLai(el){
el.innerHTML='<div class="pg-loading pg-page">' + esc(tw("sess.loading"))+ '</div>';
let d;
try{d=await(await fetch("/packs")).json();}
catch(e){
_openUpdatesNext=false;
el.innerHTML='<div class="cview-placeholder">' + tw("cs.cn_load_err")+ '</div>';
return;
}
if(d&&d.error){
_openUpdatesNext=false;
el.innerHTML='<div class="cview-placeholder">' + esc(d.error)+ '</div>';
if(d.need_password)showNeedPassword(el);
return;
}





const loaiDau=_loaiCho;
const timDau=_timCho;
const onlyUpdates=_openUpdatesNext;
const veTrang=_veLuot;
_loaiCho="";
_timCho="";
_openUpdatesNext=false;

el.innerHTML=


(veTrang
?'<button class="kho-quaylai" id="pkQuayLai">← '
+ tw("store.back_to",{trang:esc(veTrang.nhan)})+ '</button>'
:"")



+ '<div class="kho-khoi">'
+(d.disabled
?'<div class="conn-guide" style="border-left:3px solid var(--warn,#e0a33e);padding-left:10px;margin-bottom:12px">'
+ tw("store.disabled_env",{bien:'<code>JAVIS_DISABLE_PACKS</code>'})+ '</div>'
:"")
+ '<div id="pkKho"></div>'
+ '</div>';

_maxMb=d.max_mb||25;
_thuMuc=d.dir||"";
const nutVe=document.getElementById("pkQuayLai");
if(nutVe)nutVe.onclick=()=>{
const s=window.Alpine&&Alpine.store("nav");
if(s&&s.go)s.go(veTrang.id);
};
const hostKho=document.getElementById("pkKho");
if(hostKho)veKho(el,hostKho,false,loaiDau,timDau,onlyUpdates);
}









function moKho(loai,tuTrang,nhanTrang,tim,onlyUpdates){
_loaiCho=LOAI[loai]?loai:"";
_veTrang=tuTrang?{id:tuTrang,nhan:nhanTrang||tuTrang}:null;
_timCho=tim||"";
_openUpdatesNext=!!onlyUpdates;
if(window.Alpine&&Alpine.store("nav"))Alpine.store("nav").go("packs");
}






window.JavisPacks={render:render,moKho:moKho,LOAI:LOAI,goApp:goApp,hoi:hoi,
coBanMoi:coBanMoi,nutThe:nutThe,theKho:theKho,rollbackPack:rollbackPack,
ghiConTro:ghiConTro,traConTro:traConTro,veKho:veKho,
caiGoiKho:caiGoiKho,caiPluginZip:caiPluginZip,
showNeedPassword:showNeedPassword,
pluginZipView:pluginZipView,
updatePlan:updatePlan,updateGuard:updateGuard,runUpdateAll:runUpdateAll,
showUpdateAll:showUpdateAll,freshForUpdateAll:freshForUpdateAll,
licenseCode:licenseCode,licenseFromHash:licenseFromHash,buyHref:buyHref,
openDetails:openDetails,detailsBody:detailsBody,detailsFoot:detailsFoot,
paidRows:paidRows,markPaid:markPaid,saveLicenseCode:saveLicenseCode,
acceptLicenseLink:acceptLicenseLink,codeForm:codeForm,licenseError:licenseError,
emailShape:emailShape,handoffFromHash:handoffFromHash,signinError:signinError,
signIn:signIn,signInPack:signInPack,acceptHandoffLink:acceptHandoffLink,
signinState:()=> S};
})();
