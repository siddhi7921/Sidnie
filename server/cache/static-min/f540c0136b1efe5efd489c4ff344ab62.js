


(function(){
var READ_KEY="javis.notifications.read";
var INIT_KEY="javis.notifications.initialized";


var HIDE_KEY="javis.notifications.hidden";


var state={items:[],read:new Set(),loadedAt:0,loading:false,
thu:[],f:"all",view:"list",menu:false,pop:null,note:{},policy:null,


xemDaDoc:false,an:new Set(),flash:""};


var FILTER_KEY="javis.notifications.filter";
function icon(n){return typeof window.ic==="function"?window.ic(n):"";}

function member(){return !!(window.JavisAccount&&window.JavisAccount.member());}
function loadAn(){
try{state.an=new Set(JSON.parse(localStorage.getItem(HIDE_KEY)||"[]").map(String));}catch(e){state.an=new Set();}
}
function saveAn(){

try{localStorage.setItem(HIDE_KEY,JSON.stringify(Array.from(state.an).slice(-300)));}catch(e){}
}

function LOC(){return(window.JavisI18n&&JavisI18n.locale())||"vi-VN";}

function byId(id){return document.getElementById(id);}
function esc(value){
return String(value==null?"":value)
.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
.replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}
function safeUrl(value){
var url=String(value||"").trim();
return /^https?:\/\//i.test(url)?url:"";
}
function loadRead(){
try{
var raw=JSON.parse(localStorage.getItem(READ_KEY)||"[]");
state.read=new Set(Array.isArray(raw)?raw.map(String):[]);
}catch(e){state.read=new Set();}
}
function saveRead(moi){
try{localStorage.setItem(READ_KEY,JSON.stringify(Array.from(state.read).slice(-300)));}catch(e){}

if(moi&&moi.length)guiDaDoc({ids:moi});
}
function guiDaDoc(body){
try{
return fetch("/notifications/read",{method:"POST",headers:{"Content-Type":"application/json"},
body:JSON.stringify(body)}).then(function(r){return r.json();}).catch(function(){});
}catch(e){return Promise.resolve();}
}

var daDocTuServer=null;
function taiDaDoc(){
if(daDocTuServer)return daDocTuServer;
daDocTuServer=fetch("/notifications/read",{cache:"no-store"}).then(function(r){return r.json();})
.then(function(d){
var sv=new Set(((d&&d.read)||[]).map(String));
var chiMayNay=Array.from(state.read).filter(function(x){return !sv.has(x);});
sv.forEach(function(x){state.read.add(x);});
state.serverInit=!!(d&&d.initialized);
if(chiMayNay.length||(!state.serverInit&&localStorage.getItem(INIT_KEY)==="1")){
state.serverInit=true;
guiDaDoc({ids:chiMayNay,initialized:true});
}
}).catch(function(){});
return daDocTuServer;
}
function firstRun(items){
try{
if(state.serverInit||localStorage.getItem(INIT_KEY)==="1")return;

items.forEach(function(item){
var important=item.priority==="high"&&
(item.kind !=="update"||item.is_current||item.update_available);
if(!important)state.read.add(String(item.id));
});
localStorage.setItem(INIT_KEY,"1");
state.serverInit=true;
saveRead();
guiDaDoc({ids:Array.from(state.read),initialized:true});
}catch(e){}
}


function chuaDoc(item){
if(item.kind==="update"&&item.installed)return false;
return !state.read.has(String(item.id));
}
function unreadItems(){
return state.items.filter(chuaDoc);
}
function markRead(id){
var moi=!state.read.has(String(id));
state.read.add(String(id));
saveRead(moi?[String(id)]:null);
render();
}

function markAll(){
state.xemDaDoc=false;
var f=state.f,n=unreadOf(f);
if(f==="all"){
var ids=noteRead(state.thu);
if(ids.length)docThu({all:true},ids);
}else readItems(state.thu.filter(function(x){return !x.filtered&&catOf(x)===f;}));
if((f==="all"||f==="news")&&unreadItems().length){
state.items.forEach(function(item){state.read.add(String(item.id));});
saveRead();
guiDaDoc({all:true});
}
state.flash=window.t("noti.read_done",{count:n});
render();
}

var NEED={question:1,chatbot:1,connection:1,incident:1,cost:1};
function catOf(x){
if(x.source==="mytask"||x.source==="habit"||x.group==="reminder")return "remind";
if(NEED[x.group]||x.level==="urgent")return "need";
if(x.channel==="store:updates"||x.group==="update")return "news";
return "done";
}

function unreadInbox(){return state.thu.filter(function(x){return !x.read;});}

function unreadOf(f){
var news=f==="all"||f==="news"?unreadItems().length:0;
if(f==="all")return news + unreadInbox().length;
return news + unreadInbox().filter(function(x){return !x.filtered&&catOf(x)===f;}).length;
}




var readHere=new Set(),lostReads=new Set(),goneHere=new Set();

function noteRead(items){
var ids=[];
items.forEach(function(x){
if(x.read)return;
x.read=true;
readHere.add(String(x.id));
ids.push(x.id);
});
return ids;
}
function readItems(items){
var ids=noteRead(items);
if(!ids.length)return;
render();
docThu({ids:ids},ids);
}
function readInboxItem(item){readItems([item]);}

function sameTarget(item){
var ch=String(item.channel||"");
if(!/^(?:chatbot-chat|me-inbox):[1-9]/.test(ch))return[item];
return[item].concat(state.thu.filter(function(x){return x !==item&&x.channel===ch;}));
}
function openUpdates(){
closePanel();
try{
if(window.Alpine&&Alpine.store("nav"))Alpine.store("nav").go("logs");
}catch(e){}
}
function openItem(item){
markRead(item.id);
var action=item.action||(item.cta&&item.cta.action);
var url=safeUrl(item.cta&&item.cta.url);
if(url){
window.open(url,"_blank","noopener");
return;
}
if(item.kind==="update"||action==="changelog")openUpdates();
}

function thoiGian(ts){
var d=new Date((Number(ts)||0)*1000);
if(!ts||isNaN(d.getTime()))return "";
var cach=(Date.now()- d.getTime()) / 1000;
if(cach < 60)return window.t("noti.ago_now");
if(cach < 3600)return window.t("noti.ago_min",{count:Math.floor(cach / 60)});
if(cach < 86400)return window.t("noti.ago_hour",{count:Math.floor(cach / 3600)});
return d.toLocaleDateString(LOC(),{day:"2-digit",month:"2-digit"})+ " " +
d.toLocaleTimeString(LOC(),{hour:"2-digit",minute:"2-digit"});
}

function coThuChuaDocCua(sid){
return !state.thuTai||unreadInbox().some(function(x){return x.session_id===sid;});
}
async function docThu(body,ids){
ids=(ids||[]).map(String);
try{
var opts={method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)};
var r=await(window.JavisAccount&&window.JavisAccount.member()?fetch("/me/inbox/read",opts):fetch("/inbox/read",opts));
if(r.ok===false)throw new Error("HTTP " + r.status);
ids.forEach(function(id){lostReads.delete(id);});
}catch(e){ids.forEach(function(id){lostReads.add(id);});}
}

function congSuCuaThu(item){
var m= /^(agent|workflow):(.+)$/.exec(String((item&&item.channel)||""));
return m?{loai:m[1],slug:m[2]}:null;
}




function chuyenBrainNeuCan(item){
var gs=(typeof document !=="undefined"&&document.getElementById)?document.getElementById("graphSource"):null;
var v=item&&item.brain_ui;
if(!gs||!v||gs.value===v)return false;
if(!Array.prototype.some.call(gs.options||[],function(o){return o.value===v;}))return false;
gs.value=v;
gs.dispatchEvent(new Event("change"));
return true;
}
function moThu(item){
readItems(sameTarget(item));

var mMine= /^me-inbox:([1-9][0-9]{0,11})$/.exec(String(item.channel||""));
if(mMine&&window.Alpine){
closePanel();
var want=+mMine[1];
var nap=window.JavisNapCham;
var open=function(){if(window.JavisMemberInbox)window.JavisMemberInbox.openId(want);};
if(window.JavisMemberInbox)open();
else if(nap&&nap.goi){try{Promise.resolve(nap.goi("memberinbox",open)).catch(function(){});}catch(e){}}
try{Alpine.store("nav").go("conversations");}catch(e){}
return;
}
if(window.JavisAccount&&window.JavisAccount.member()){

closePanel();
if(item.session_id)moPhien(item.session_id);
return;
}



if(item.channel==="store:updates"&&(window.JavisPacks||window.JavisNapCham)){
closePanel();


var moStore=function(){if(window.JavisPacks&&window.JavisPacks.moKho)window.JavisPacks.moKho("all","","","",true);};
if(window.JavisNapCham)window.JavisNapCham.goi("packs",moStore);else moStore();
return;
}


var mLock= /^locked:([a-z][a-z0-9_]{0,31})$/.exec(String(item.channel||""));
if(mLock&&window.Alpine){
closePanel();
try{Alpine.store("nav").go("lock:" + mLock[1]);}catch(e){}
return;
}

var mExt= /^ext:\/ext\/([a-z0-9][a-z0-9._-]{0,63})\/[^\s#]*(#[^\s]{0,300})?$/.exec(String(item.channel||""));
if(mExt&&window.Alpine){
closePanel();
window.JavisExtHash={id:"ext:" + mExt[1],hash:mExt[2]||""};
try{Alpine.store("nav").go("ext:" + mExt[1]);}catch(e){}
return;
}

var mChat= /^chatbot-chat:([1-9][0-9]{0,11})$/.exec(String(item.channel||""));
if(mChat&&window.JavisOpenConv){closePanel();window.JavisOpenConv(+mChat[1]);return;}

var my=myTaskRef(item);
if(my){
closePanel();
if(chuyenBrainNeuCan(item)){setTimeout(function(){openMyTask(my);},450);return;}
openMyTask(my);
return;
}
if(!item.session_id){closePanel();hoiCore("inbox",item.id);return;}
closePanel();
if(chuyenBrainNeuCan(item)){setTimeout(function(){moThuTiep(item);},450);return;}
moThuTiep(item);
}

function myTaskRef(item){
if(!item||(item.source !=="mytask"&&item.source !=="habit"))return null;
var m= /^(?:appt|task|habit):([\w.-]{1,80}):/.exec(String(item.dedup||""));
return{id:m?"m:" + m[1]:""};
}
function openMyTask(ref){
try{Alpine.store("nav").go("tasks");}catch(e){return;}
if(!ref||!ref.id)return;
var tries=0;
(function wait(){
var nv=window.JavisTasks;
if(nv&&typeof nv.ready==="function"&&nv.ready()&&typeof nv.openItem==="function"){
try{nv.openItem(ref.id);}catch(e){}
return;
}
if(++tries < 150)setTimeout(wait,100);
})();
}
function moThuTiep(item){


var mNhom= /^team:(.+)$/.exec(String(item.channel||""));

if(mNhom&&!window.JavisTeams&&window.JavisNapCham){
var nhomCho=mNhom[1];
window.JavisNapCham.goi(["congviec","teams"],function(){
if(window.JavisTeams&&window.JavisTeams.open)window.JavisTeams.open(nhomCho);
});
return;
}
if(mNhom&&window.JavisTeams&&window.JavisTeams.open){
var nhom=mNhom[1];
try{window.JavisTeams.open(nhom);return;}catch(e){}
}
var cs=congSuCuaThu(item);


var openInChat=function(){
try{
if(window.Alpine&&Alpine.store("nav")&&Alpine.store("nav").active !=="home"
&&Alpine.store("nav").active !=="chat")Alpine.store("nav").go("home");
}catch(e){}
try{if(window.JavisSessions)window.JavisSessions.open(item.session_id);}catch(e){}
};
if(cs&&(window.JavisWorkspace||window.JavisNapCham)){
var openPartner=function(){
try{
if(window.JavisWorkspace&&window.JavisWorkspace.openCommand){
window.JavisWorkspace.openCommand(cs.loai,cs.slug,item.session_id);
return;
}
}catch(e){}
openInChat();
};
if(window.JavisNapCham)window.JavisNapCham.goi("congviec",openPartner);else openPartner();
return;
}
openInChat();
}


async function hoiCore(src,id){
var brain="brain";
try{if(window.JavisSessions&&window.JavisSessions.brain)brain=window.JavisSessions.brain()||"brain";}catch(e){}
try{
var r=await(await fetch("/javis-core/cite",{method:"POST",headers:{"Content-Type":"application/json"},
body:JSON.stringify({source:src,id:id,brain:brain})})).json();
if(!r||!r.id)return;
closePanel();
var openCore=function(){
if(window.JavisWorkspace&&window.JavisWorkspace.openCommand)window.JavisWorkspace.openCommand("agent","javis-core",r.id);
};
if(window.JavisNapCham)window.JavisNapCham.goi("congviec",openCore);else openCore();
}catch(e){}
}
async function guiPhanHoi(item,axis){
var re=item.reaction||{};
var body={id:item.id,value:"",axis:axis};
if(re.axis===axis)body.axis="";
try{
var r=await(await fetch("/inbox/react",{method:"POST",headers:{"Content-Type":"application/json"},
body:JSON.stringify(body)})).json();
if(!r||!r.ok){state.note[item.id]=(r&&r.error)||window.t("noti.react_err");render();return;}
item.reaction=r.reaction||null;
state.note[item.id]=[window.t("noti.react_saved")].concat(r.messages||[]).join(" ");
state.policy=null;


if(body.axis==="not_needed"){
state.flash=state.note[item.id];
delete state.note[item.id];
readItems([item]);
}
render();
}catch(e){state.note[item.id]=window.t("noti.react_err");render();}
}




function plainLinks(s){
return String(s||"").replace(/!?\[([^\]\n]+)\]\((?:[^)\s]*\)|[^)\s]*$)/g,"$1");
}



function dongPhu(item){
var delivery=(item.delivery||{}).external;
if(delivery==="pending")return window.t("noti.delivery_pending");
if(delivery==="failed"||delivery==="unconfirmed")return window.t("noti.delivery_failed");


function gon(s){return plainLinks(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,"");}
var tieuDe=gon(item.title);
function trung(dong){
var d=gon(dong);
return !!d&&!!tieuDe&&(d.indexOf(tieuDe)===0||tieuDe.indexOf(d)===0);
}
if(item.summary)return trung(item.summary)?"":plainLinks(item.summary);
var than=String(item.body||"").trim();


var xuong=than.indexOf("\n");
var dau=xuong < 0?than:than.slice(0,xuong);
if(trung(dau))than=xuong < 0?"":than.slice(xuong + 1).trim();
return plainLinks(than.replace(/\*\*|__|`/g,""));
}


async function xoaThu(item){
goneHere.add(String(item.id));
state.thu=state.thu.filter(function(x){return x !==item;});
render();
try{
var r=await fetch("/inbox/delete",{method:"POST",headers:{"Content-Type":"application/json"},
body:JSON.stringify({id:item.id})});
if(r.ok===false)throw new Error("HTTP " + r.status);
}catch(e){goneHere.delete(String(item.id));taiThu();}
}

function anTin(id){
id=String(id);
var moi=!state.read.has(id);
state.read.add(id);
state.an.add(id);
saveAn();
saveRead(moi?[id]:null);
render();
}
function setFilter(f){
state.f=f==="need"||f==="done"||f==="remind"||f==="news"?f:"all";
state.view="list";state.menu=false;state.pop=null;state.xemDaDoc=false;state.flash="";state.limit=0;
try{localStorage.setItem(FILTER_KEY,state.f);}catch(e){}
render();
}
function setView(v){state.view=v;state.menu=false;state.pop=null;state.xemDaDoc=false;state.limit=0;render();}


var PANEL={state:state,esc:esc,thoiGian:thoiGian,plainLinks:plainLinks,dongPhu:dongPhu,chuaDoc:chuaDoc,
catOf:catOf,unreadOf:unreadOf,moThu:moThu,openItem:openItem,readInboxItem:readInboxItem,markRead:markRead,anTin:anTin,
xoaThu:xoaThu,guiPhanHoi:guiPhanHoi,setFilter:setFilter,setView:setView,openUpdates:openUpdates,
member:member,render:function(){render();}};

function render(){
var trigger=byId("notificationTrigger");
var badge=byId("notificationBadge");
if(!trigger||!badge)return;
var unread=unreadItems();

var tong=unread.length + unreadInbox().length;
trigger.classList.toggle("has-unread",tong > 0);
badge.hidden=tong===0;
badge.textContent=tong > 99?"99+":String(tong);
var count=byId("notificationCount");
if(count){count.hidden=tong===0;count.textContent=tong > 99?"99+":String(tong);}
if(window.JavisStatusLine)window.JavisStatusLine.sync();
var panel=byId("notificationPanel");
if(!panel||panel.hidden)return;
if(window.JavisBellPanel){window.JavisBellPanel.draw(PANEL);return;}
if(window.JavisNapCham)window.JavisNapCham.cho("bellpanel").then(function(){
if(window.JavisBellPanel){render();return;}
var l=byId("notificationList");
if(l)l.innerHTML='<div class="noti-empty">' + esc(window.t("noti.load_fail"))+ "</div>";
});
}

async function taiThu(){
try{
var d=await(await(window.JavisAccount&&window.JavisAccount.member()?fetch("/me/inbox?limit=40",{cache:"no-store"})
:fetch("/inbox?limit=40",{cache:"no-store"}))).json();
var again=[];
state.thu=(Array.isArray(d.items)?d.items:[]).filter(function(x){return !goneHere.has(String(x.id));});
state.thu.forEach(function(x){
if(x.read||!readHere.has(String(x.id)))return;
x.read=true;
if(lostReads.has(String(x.id)))again.push(x.id);
});
state.thuTai=true;
if(again.length)docThu({ids:again},again);
render();

if(window.JavisNapCham)window.JavisNapCham.cho("statusline");
try{window.dispatchEvent(new CustomEvent("javis:inbox",{detail:{items:state.thu}}));}catch(e){}
}catch(e){}
}

async function load(force){
taiThu();
if((window.JavisAccount&&window.JavisAccount.member())||state.loading||(!force&&Date.now()- state.loadedAt < 300000))return;
state.loading=true;
try{
var response=await fetch("/notifications",{cache:"no-store"});
if(!response.ok)throw new Error("HTTP " + response.status);
var data=await response.json();
state.items=Array.isArray(data.items)?data.items:[];
state.loadedAt=Date.now();
await taiDaDoc();
firstRun(state.items);
render();
}catch(e){

}finally{state.loading=false;}
}
function openPanel(){
var panel=byId("notificationPanel"),shade=byId("notificationShade"),trigger=byId("notificationTrigger");
if(!panel||!trigger)return;
panel.hidden=false;panel.setAttribute("aria-hidden","false");
if(shade)shade.hidden=false;
trigger.setAttribute("aria-expanded","true");
render();
load(false);
if(!(window.JavisAccount&&window.JavisAccount.member()))veNutPush();
}
function closePanel(){
state.flash="";state.menu=false;state.pop=null;state.xemDaDoc=false;state.limit=0;
var panel=byId("notificationPanel"),shade=byId("notificationShade"),trigger=byId("notificationTrigger");
if(panel){panel.hidden=true;panel.setAttribute("aria-hidden","true");}
if(shade)shade.hidden=true;
if(trigger)trigger.setAttribute("aria-expanded","false");
}





async function veNutPush(loi){
var hop=byId("notificationPush"),nut=byId("notificationPushToggle"),ghi=byId("notificationPushNote");
if(!hop||!nut||!window.JavisPush)return;
hop.hidden=false;
if(!JavisPush.batDuoc()){
nut.hidden=true;
if(ghi)ghi.textContent=loi||JavisPush.lyDo();
return;
}
nut.hidden=false;
var on=await JavisPush.dangBat();
nut.setAttribute("aria-checked",on?"true":"false");
nut.title=window.t(on?"noti.push_off":"noti.push_on");
if(ghi)ghi.textContent=loi||window.t(on?"noti.push_on_here":"noti.push_note");
if(ghi)ghi.classList.toggle("loi",!!loi);
if(loi||!on)return;
var tb=await JavisPush.thietBi();
if(!ghi||!tb.length)return;
var hong=tb.filter(function(x){return x.lan_cuoi&&!x.ok_lan_cuoi;});
ghi.textContent=hong.length?window.t("noti.push_dev_err",{count:tb.length,dv:hong[0].dich_vu,
loi:String(hong[0].loi_lan_cuoi||"").slice(0,80)}):window.t("noti.push_dev_ok",{count:tb.length});
ghi.classList.toggle("loi",!!hong.length);
}
function gaNutPush(){
var nut=byId("notificationPushToggle");
if(nut)nut.addEventListener("click",async function(){
if(!window.JavisPush)return;
nut.disabled=true;
var dangBat=await JavisPush.dangBat();
var r=dangBat?await JavisPush.tat():await JavisPush.bat();
nut.disabled=false;
await veNutPush(r.ok?"":(r.error||window.t("noti.push_err")));
});
}

function init(){
var trigger=byId("notificationTrigger");
if(!trigger)return;
var me=!!(window.JavisAccount&&window.JavisAccount.member());
loadRead();
loadAn();
if(!me)taiDaDoc().then(render);
try{state.f=localStorage.getItem(FILTER_KEY)||"all";}catch(e){}
trigger.addEventListener("click",function(){
byId("notificationPanel").hidden?openPanel():closePanel();
});
byId("notificationClose").addEventListener("click",closePanel);
byId("notificationShade").addEventListener("click",closePanel);
byId("notificationReadAll").addEventListener("click",markAll);
var rf=byId("notificationRefresh");
if(rf)rf.addEventListener("click",function(){load(true);});
if(!me){gaNutPush();veNutPush();}
document.addEventListener("keydown",function(event){if(event.key==="Escape")closePanel();});
document.addEventListener("visibilitychange",function(){if(!document.hidden)load(false);});
load(true);


try{
var phienTu=new URLSearchParams(location.search).get("mo_phien");
if(phienTu){
history.replaceState(null,"",location.pathname);
setTimeout(function(){moPhien(phienTu);},1200);
}
var idTu=new URLSearchParams(location.search).get("mo_thu");
if(idTu){
history.replaceState(null,"",location.pathname);
setTimeout(function(){moTheoId(idTu);},1200);
}
}catch(e){}
}


function moPhien(sid){
var lan=0;
(function thu(){
if(window.JavisSessions&&window.JavisSessions.open){
try{window.JavisSessions.open(sid);}catch(e){}
return;
}
if(++lan < 40)setTimeout(thu,250);
})();
}

async function moTheoId(id){
await taiThu();
var it=state.thu.find(function(x){return String(x.id)===String(id);});
if(it)moThu(it);else openPanel();
}



window.JavisInbox={
refresh:function(){taiThu();},

docPhien:function(sid){
if(!sid)return;


if(!coThuChuaDocCua(sid))return;
var ids=noteRead(state.thu.filter(function(x){return x&&x.session_id===sid;}));
if(ids.length)render();
docThu({session_id:sid},ids).then(function(){taiThu();});
},


seen:function(id){
var it=state.thu.filter(function(x){return String(x.id)===String(id);});
if(it.length){readItems(it);return;}
readHere.add(String(id));
docThu({ids:[id]},[id]);
},

open:function(){state.f="all";state.view="list";openPanel();},
items:function(){return state.thuTai?state.thu:null;},
isOpen:function(){var p=byId("notificationPanel");return !!(p&&!p.hidden);},
openItem:function(id){moTheoId(id);},

inBrain:function(brainUi,then){if(chuyenBrainNeuCan({brain_ui:brainUi}))setTimeout(then,450);else then();},
openTask:function(id,brainUi){
var ref={id:id?"m:" + id:""};
if(chuyenBrainNeuCan({brain_ui:brainUi})){setTimeout(function(){openMyTask(ref);},450);return;}
openMyTask(ref);
},
lines:function(item){return{title:plainLinks(item&&item.title)||window.t("noti.msg_title"),sub:item?dongPhu(item):""};},
moTu:function(url){
var id="",phien="";
try{id=new URL(url,location.origin).searchParams.get("mo_thu")||"";}catch(e){}
try{phien=new URL(url,location.origin).searchParams.get("mo_phien")||"";}catch(e){}
if(phien){moPhien(phien);return;}
if(id&&id !=="test")moTheoId(id);else openPanel();
},
};


window.addEventListener("javis:i18n",function(){
render();
var hop=byId("notificationPush");
if(hop&&!hop.hidden)veNutPush();
});

if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
else init();
})();
