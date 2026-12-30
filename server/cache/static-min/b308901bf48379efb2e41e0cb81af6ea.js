






(function(){
"use strict";

function tt(k,v){return window.t(k,v);}
function esc(s){
return String(s==null?"":s).replace(/[&<>"']/g,function(c){
return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
});
}
function noIcon(){return "";}


var WHO=["you","ai","owner","log"];
function whoLabel(who){return tt("ib.who_" +(WHO.indexOf(who)>=0?who:"log"));}


function whoSentence(c){
var x=c||{},code=String(x.who_code||"");
if(code==="pending")return tt("ib.wc_pending",{n:Number(x.ai_pending)||1});
if(code==="ai"&&x.chat_type==="group"&&x.reply_when)return tt("ib.wc_ai_group",{khi:tt("ib.khi_" + x.reply_when)});
var known=["draft_ready","waiting","waiting_you","bot_off_waiting","ai","draft_mode","you","not_allowed","no_bot",
"no_bot_wanted","bot_off"];
return tt("ib.wc_" +(known.indexOf(code)>=0?code:"not_allowed"));
}




var WHO_VIEWS=["you","ai","owner",""];
function whoCount(w,counts){
var n=counts||{};
if(w)return Number(n[w])||0;
return["you","ai","owner","log"].reduce(function(s,k){return s +(Number(n[k])||0);},0);
}
function whoMark(w,I){return w?'<span class="ib-dot w-' + w + '"></span>':I("inbox");}
function whoButtonHtml(current,counts,icon){
var I=icon||noIcon,w=WHO_VIEWS.indexOf(current||"")>=0?current||"":"";
return whoMark(w,I)+ '<span class="ib-who-t">' + esc(tt("ib.wq_" +(w||"all")))+ '</span>' +
(counts?'<span class="ib-qn' +(w==="you"?" you":"")+ '">' + whoCount(w,counts)+ '</span>':"")+ I("chevron-down");
}
function whoMenuHtml(current,counts,icon){
var I=icon||noIcon;
return WHO_VIEWS.map(function(w){
var on=(current||"")===w;
return '<button type="button" class="ib-wm-o' +(on?" on":"")+(w?"":" all")+ '" role="menuitemradio" aria-checked="' + on +
'" data-who="' + w + '">' + whoMark(w,I)+ '<span class="ib-wm-t"><b>' + esc(tt("ib.wq_" +(w||"all")))+ '</b><small>' +
esc(tt("ib.wq_" +(w||"all")+ "_d"))+ '</small></span>' +(counts?'<span class="ib-qn">' + whoCount(w,counts)+ '</span>':"")+
'<span class="ib-wm-ck">' +(on?I("check"):"")+ '</span></button>';
}).join("");
}





function pickerSummary(accounts,sel){
var picked=(accounts||[]).filter(function(a){return(sel||[]).indexOf(a.account_key)>=0;});
if(!picked.length)return{title:tt("ib.pk_all"),sub:tt("ib.pk_merge",{n:(accounts||[]).length}),channels:[]};
var chans=[];
picked.forEach(function(a){if(chans.indexOf(a.channel)< 0)chans.push(a.channel);});
if(picked.length===1)return{title:picked[0].label||"",sub:"",channels:chans,one:picked[0]};
return{title:tt("ib.pk_n",{n:picked.length}),sub:picked.map(function(a){return a.label;}).join(", "),channels:chans};
}

function pickerHtml(accounts,sel,you,q,logo,labelOf,icon){
var I=icon||noIcon,L=logo||noIcon,s=sel||[],y=you||{},qq=String(q||"").toLowerCase();
var total=Object.keys(y).reduce(function(n,k){return n +(Number(y[k])||0);},0);
var all=!s.length;
var h='<div class="ib-pk-search"><span class="ib-sicon">' + I("search")+ '</span><input type="search" class="ib-pk-q" placeholder="' +
esc(tt("ib.pk_search"))+ '" value="' + esc(q||"")+ '"></div>' +
'<label class="ib-pk-it' +(all?" on":"")+ '"><input type="checkbox" class="ib-pk-all"' +(all?" checked":"")+ '>' +
'<span class="ib-pk-logo">' + I("layers")+ '</span><span class="ib-pk-t"><b>' + esc(tt("ib.pk_all"))+ '</b><small>' +
esc(tt("ib.pk_all_sub"))+ '</small></span>' +(total?'<span class="ib-cnt">' + total + '</span>':"")+ '</label>';
var order=[];
(accounts||[]).forEach(function(a){if(order.indexOf(a.channel)< 0)order.push(a.channel);});
order.forEach(function(ch){
var ds=(accounts||[]).filter(function(a){
return a.channel===ch&&(!qq||String(a.label||"").toLowerCase().indexOf(qq)>=0||
String(a.bot_name||"").toLowerCase().indexOf(qq)>=0);
});
if(!ds.length)return;
var nOn=ds.filter(function(a){return s.indexOf(a.account_key)>=0;}).length;




var name=labelOf?labelOf(ch):ch;
h +='<label class="ib-pk-grp" title="' + esc(tt("ib.pk_grp_all",{channel:name}))+ '">' +
'<span class="ib-pk-glogo">' + L(ch)+ '</span><span class="ib-pk-gname">' + esc(name)+ '</span>' +
'<span class="ib-pk-gn">' + ds.length + '</span>' +
'<input type="checkbox" class="ib-pk-ch" aria-label="' + esc(tt("ib.pk_grp_all",{channel:name}))+ '" data-ch="' + esc(ch)+ '"' +
(nOn===ds.length?" checked":"")+(nOn&&nOn < ds.length?' data-half="1"':"")+ '></label>';
ds.forEach(function(a){
var on=s.indexOf(a.account_key)>=0,n=Number(y[a.account_key])||0;
h +='<label class="ib-pk-it' +(on?" on":"")+ '"><input type="checkbox" class="ib-pk-acc" data-k="' + esc(a.account_key)+ '"' +
(on?" checked":"")+ '><span class="ib-pk-logo">' + L(a.channel)+ '</span><span class="ib-pk-t"><b>' + esc(a.label)+ '</b><small>' +
esc(a.bot_name?tt("ib.pk_ai",{bot:a.bot_name}):tt("ib.pk_no_ai"))+ '</small></span>' +
(n?'<span class="ib-cnt">' + n + '</span>':"")+ '</label>';
});
});
return h + '<div class="ib-pk-foot"><button type="button" class="ib-link ib-pk-manage">' + I("plus")+ ' ' + esc(tt("ib.pk_manage"))+ '</button>' +
'<span class="ib-pk-acts">' +(s.length?'<button type="button" class="s-btn-ghost ib-pk-clear">' + esc(tt("ib.pk_clear"))+ '</button>':"")+
'<button type="button" class="s-btn ib-pk-done">' + esc(tt("ib.pk_done"))+(s.length?" (" + s.length + ")":"")+ '</button></span></div>';
}




function filterCats(st,facets){
var s=st||{},nets=(facets&&facets.networks)||{};
var cats=[
{id:"time",icon:"calendar",key:"ib.f_time",n:s.when?1:0},
{id:"tagsAny",icon:"tag",key:"ib.f_tags_any",n:(s.tagsAny||[]).length},
{id:"tagsNone",icon:"tag",key:"ib.f_tags_none",n:(s.tagsNone||[]).length},
{id:"type",icon:"users",key:"ib.f_type",n:s.type?1:0},
{id:"bot",icon:"headset",key:"ib.f_bot",n:s.bot?1:0},
{id:"status",icon:"mail",key:"ib.f_status",n:s.status?1:0},
{id:"last",icon:"message-circle",key:"ib.f_last",n:s.lastBy?1:0},

{id:"pinned",icon:"pin",key:"ib.f_pin",n:s.pinned?1:0},
];
if(s.network||Object.keys(nets).length)cats.push({id:"network",icon:"globe",key:"ib.f_network",n:s.network?1:0});
return cats;
}



var TT='d="M10.2 10.4v1.6a3 3 0 1 0 2.4 3V5.6h1.6c.2 1.6 1.4 2.9 3 3.1v1.7a5 5 0 0 1-3-1v5.6a4.6 4.6 0 1 1-4-4.6z"';
if(window.Icons&&window.Icons.learnChannels)window.Icons.learnChannels([
{id:"tiktok",nhan:"TikTok",mau:"#000000",logo_svg:'<rect width="24" height="24" rx="7" fill="#000"/>' +
'<path fill="#25F4EE" ' + TT + ' transform="translate(-.6 -.4)"/><path fill="#FE2C55" ' + TT +
' transform="translate(.6 .4)"/><path fill="#fff" ' + TT + '/>'},
{id:"linkedin",nhan:"LinkedIn",mau:"#0A66C2",logo_svg:'<rect width="24" height="24" rx="5" fill="#0A66C2"/>' +
'<rect x="5.6" y="9.6" width="2.8" height="8.4" fill="#fff"/><circle cx="7" cy="6.8" r="1.6" fill="#fff"/>' +
'<path fill="#fff" d="M10.6 9.6h2.7v1.2c.4-.8 1.4-1.4 2.8-1.4 2.6 0 3.3 1.6 3.3 3.9V18h-2.8v-4.2c0-1.1-.3-1.9-1.4' +
'-1.9s-1.8.8-1.8 1.9V18h-2.8z"/>'},
{id:"x",nhan:"X",mau:"#000000",logo_svg:'<rect width="24" height="24" rx="7" fill="#000"/>' +
'<path fill="#fff" d="M6 6h3.6l2.9 4 3.4-4h1.8l-4.4 5.1L18.2 18h-3.6l-3.1-4.3L7.8 18H6l4.6-5.3z"/>'},
{id:"youtube",nhan:"YouTube",mau:"#FF0000",logo_svg:'<rect x="1.5" y="5" width="21" height="14" rx="4.5" ' +
'fill="#FF0000"/><path fill="#fff" d="M10 8.8v6.4l5.6-3.2z"/>'}
]);


function networkName(n){
var I=window.Icons;
return(I&&I.kenhNhan&&I.kenhNhan(n))||(n?String(n).charAt(0).toUpperCase()+ String(n).slice(1):"");
}

function radio(name,value,cur,text){
var on=String(value)===String(cur||"");
return '<label class="ib-fm-o"><input type="radio" name="' + name + '" data-v="' + esc(value)+ '"' +(on?" checked":"")+ '> <span>' +
esc(text)+ '</span></label>';
}

function filterMenuHtml(st,cat,tags,facets,bots,icon,tagChip){
var I=icon||noIcon,s=st||{},f=facets||{},c=cat||"time";
var cats=filterCats(s,f).map(function(k){
return '<button type="button" class="ib-fm-cat' +(k.id===c?" on":"")+ '" data-cat="' + k.id + '">' + I(k.icon)+
'<span>' + esc(tt(k.key))+ '</span>' +(k.n?'<span class="ib-fm-n">' + k.n + '</span>':"")+ '</button>';
}).join("");
var o="";
if(c==="tagsAny"||c==="tagsNone"){
var on=s[c]||[];
o=(tags||[]).length?(tags||[]).map(function(g){
var y=on.indexOf(String(g.id))>=0;
return '<label class="ib-fm-o"><input type="checkbox" data-tag="' + esc(g.id)+ '"' +(y?" checked":"")+ '> ' +
(tagChip?tagChip(g):esc(g.name))+ '</label>';
}).join(""):'<div class="ib-fm-none">' + esc(tt("ib.f_no_tags"))+ '</div>';
}else if(c==="type"){
var t=f.type||{};
o=radio("ib-type","",s.type,tt("ht.f_type_all"))+ radio("ib-type","group",s.type,tt("ht.f_type_group",{n:Number(t.group)||0}))+
radio("ib-type","private",s.type,tt("ht.f_type_private",{n:Number(t.private)||0}));
}else if(c==="bot"){
o=radio("ib-bot","",s.bot,tt("ht.f_bot_all",{n:Number(f.tong)||0}));
(bots||[]).slice().sort(function(a,b){return String(a.name).localeCompare(String(b.name),"vi");}).forEach(function(b){
o +=radio("ib-bot",b.id,s.bot,b.name + " (" +(Number(b.tong)||0)+ ")");
});
var none=f.bots&&f.bots[""];
if(none)o +=radio("ib-bot","-",s.bot,tt("ht.f_bot_none",{n:Number(none.tong)||0}));
}else if(c==="status"){
var stt=f.status||{};
o=radio("ib-st","",s.status,tt("ht.f_st_all"))+ radio("ib-st","unread",s.status,tt("ht.f_st_unread",{n:Number(stt.unread)||0}))+
radio("ib-st","waiting",s.status,tt("ht.f_st_wait",{n:Number(stt.need_reply)||0}))+
radio("ib-st","hidden",s.status,tt("ht.f_st_hidden",{n:Number(stt.hidden)||0}));
}else if(c==="time"){

var DR=window.JavisDateRange,cur=s.when&&s.when.preset?s.when.preset:s.when?"custom":"";
o='<button type="button" class="s-btn-ghost ib-fm-cal' +(cur==="custom"?" on":"")+ '">' + I("calendar")+ ' ' +
esc(cur==="custom"&&DR?DR.label(s.when):tt("ib.f_time_pick"))+ '</button>' +
radio("ib-time","",cur,tt("dr.all"))+((DR&&DR.PRESETS)||[]).map(function(p){
return radio("ib-time",p,cur,DR.label({preset:p}));
}).join("");
}else if(c==="network"){
var nets=f.networks||{};
o=radio("ib-net","",s.network,tt("ib.f_network_all"));
Object.keys(nets).sort(function(a,b){return networkName(a).localeCompare(networkName(b));}).forEach(function(n){
o +=radio("ib-net",n,s.network,networkName(n)+ " (" +(Number(nets[n])||0)+ ")");
});
if(s.network&&!(s.network in nets))o +=radio("ib-net",s.network,s.network,networkName(s.network)+ " (0)");
}else if(c==="last"){
o=radio("ib-last","",s.lastBy,tt("ib.f_last_any"))+ radio("ib-last","customer",s.lastBy,tt("ib.f_last_customer"))+
radio("ib-last","ai",s.lastBy,tt("ib.f_last_ai"))+ radio("ib-last","human",s.lastBy,tt("ib.f_last_you"));
}else{
o='<label class="ib-fm-o"><input type="checkbox" class="ib-fm-pinned"' +(s.pinned?" checked":"")+ '> <span>' +
esc(tt("ib.f_pinned"))+ '</span></label>';
}
return '<div class="ib-fm-cats"><div class="ib-fm-h">' + esc(tt("ib.f_title"))+ '</div>' + cats + '</div>' +
'<div class="ib-fm-opts" data-cat="' + c + '">' + o + '</div>' +
'<div class="ib-fm-ft"><button type="button" class="ib-link ib-fm-clear">' + esc(tt("ib.f_clear"))+ '</button>' +
'<button type="button" class="s-btn ib-fm-done">' + esc(tt("ib.f_done"))+ '</button></div>';
}


function activeChips(st,tags,bots){
var s=st||{},out=[],DR=window.JavisDateRange;
if(s.when)out.push({k:"when",v:"",text:tt("ib.fc_time",{t:DR?DR.label(s.when):""})});
var name=function(id){var g=(tags||[]).filter(function(x){return String(x.id)===String(id);})[0];return g?g.name:"#" + id;};
(s.tagsAny||[]).forEach(function(id){out.push({k:"tagsAny",v:id,text:tt("ib.fc_tag",{t:name(id)})});});
(s.tagsNone||[]).forEach(function(id){out.push({k:"tagsNone",v:id,text:tt("ib.fc_notag",{t:name(id)})});});
if(s.type)out.push({k:"type",v:"",text:tt(s.type==="group"?"ib.fc_group":"ib.fc_private")});
if(s.bot){
var b=(bots||[]).filter(function(x){return x.id===s.bot;})[0];
out.push({k:"bot",v:"",text:s.bot==="-"?tt("ib.fc_nobot"):tt("ib.fc_bot",{bot:b?b.name:s.bot})});
}
if(s.status)out.push({k:"status",v:"",text:tt("ib.fc_st_" + s.status)});
var LAST={customer:"ib.fc_last_customer",ai:"ib.fc_last_ai",human:"ib.fc_last_human"};
if(LAST[s.lastBy])out.push({k:"lastBy",v:"",text:tt(LAST[s.lastBy])});
if(s.pinned)out.push({k:"pinned",v:"",text:tt("ib.fc_pinned")});
if(s.network)out.push({k:"network",v:"",text:tt("ib.fc_network",{n:networkName(s.network)})});
return out;
}







var KIND_OPTS=[["","ib.k_all"],["message","ib.k_msg"],["comment","ib.k_cmt"]];
function quickRowHtml(st,counts,icon){
var I=icon||noIcon,s=st||{},n=counts||null;
var kind=KIND_OPTS.some(function(k){return k[0]===s.kind;})?s.kind:"";
var num=function(v){return n?'<span class="ib-kn">' +(Number(v)||0)+ '</span>':"";};
var seg=KIND_OPTS.map(function(k){
var on=kind===k[0];
return '<button type="button" class="ib-kopt' +(on?" on":"")+ '" data-kind="' + k[0]+ '" aria-pressed="' + on + '">' +
'<span class="ib-kt">' + esc(tt(k[1]))+ '</span>' +(k[0]?num(n&&n[k[0]]):"")+ '</button>';
}).join("");
var phone=tt("ib.k_phone");
return '<span class="ib-kseg" role="group" aria-label="' + esc(tt("ib.k_aria"))+ '">' + seg + '</span>' +
'<button type="button" class="ib-kphone' +(s.phone?" on":"")+ '" aria-pressed="' + !!s.phone + '" title="' + esc(phone)+ '">' +
I("phone")+ '<span class="ib-kt">' + esc(phone)+ '</span>' + num(n&&n.phone)+ '</button>';
}



function modeBarHtml(c,icon){
var I=icon||noIcon,x=c||{};
if(x.ai_pending&&!x.ai_allowed&&x.bot_id){
return '<button type="button" class="s-btn ib-allow" data-on="1">' + I("check")+ ' ' + esc(tt("ib.allow"))+ '</button>' +
'<button type="button" class="s-btn-ghost ib-allow" data-on="0">' + esc(tt("ib.dismiss"))+ '</button>';
}
if(!x.bot_id)return x.who_code==="no_bot_wanted"?"":'<button type="button" class="s-btn-ghost ib-make-bot">' + I("plus")+ ' ' + esc(tt("ib.make_bot"))+ '</button>';
if(!x.ai_allowed)return '<button type="button" class="s-btn ib-allow" data-on="1">' + I("sparkles")+ ' ' + esc(tt("ib.allow_here"))+ '</button>';
var mode=x.mode==="human"?"human":x.mode==="draft"?"draft":"ai";
return '<span class="ib-mode-l">' + esc(tt("ib.ai_lbl"))+ '</span><span class="ib-mode" role="group" aria-label="' + esc(tt("ib.ai_lbl"))+ '">' +
modesFor(mode).map(function(m){
var on=m[0]===mode;
return '<button type="button" class="ib-m m-' + m[0]+(on?" on":"")+ '" data-m="' + m[0]+ '" aria-pressed="' + on + '">' + I(m[1])+
'<span class="ib-l-long">' + esc(tt("ib.m_" + m[0]))+ '</span><span class="ib-l-short">' + esc(tt("ib.m_" + m[0]+ "_s"))+ '</span></button>';
}).join("")+ '</span>';
}




var MODES=[["ai","sparkles"],["draft","pen-line"],["human","hand"]];


function modesFor(mode){
return MODES.filter(function(m){return m[0]!=="draft"||mode==="draft";});
}
function modeChipHtml(c,icon){
var I=icon||noIcon,x=c||{};
var mode=x.mode==="human"?"human":x.mode==="draft"?"draft":"ai";
var m=MODES.filter(function(k){return k[0]===mode;})[0];
return '<button type="button" class="ib-mchip m-' + mode + '" aria-haspopup="dialog" aria-label="' +
esc(tt("ib.mchip_aria",{mode:tt("ib.m_" + mode + "_s")}))+ '">' + I(m[1])+ '<span>' + esc(tt("ib.m_" + mode + "_s"))+ '</span>' +
I("chevron-down")+ '</button>';
}
function modeSheetHtml(c,icon){
var I=icon||noIcon,x=c||{};
var mode=x.mode==="human"?"human":x.mode==="draft"?"draft":"ai";
return '<div class="ib-msheet-bg" data-close="1"></div>' +
'<div class="ib-msheet-box" role="dialog" aria-modal="true" aria-labelledby="ibMsheetH"><span class="ib-msheet-grip" aria-hidden="true"></span>' +
'<h3 id="ibMsheetH">' + esc(tt("ib.msheet_h"))+ '</h3>' +
modesFor(mode).map(function(m){
var on=m[0]===mode;
return '<button type="button" class="ib-mso m-' + m[0]+(on?" on":"")+ '" role="menuitemradio" aria-checked="' + on + '" data-m="' +
m[0]+ '"><span class="ib-mso-ic">' + I(m[1])+ '</span><span class="ib-wm-t"><b>' + esc(tt("ib.m_" + m[0]+ "_s"))+ '</b><small>' +
esc(tt("ib.m_" + m[0]+ "_d"))+ '</small></span><span class="ib-wm-ck">' +(on?I("check"):"")+ '</span></button>';
}).join("")+
'<button type="button" class="ib-mso-info">' + I("info")+ '<span>' + esc(tt("ib.info_t"))+ '</span></button></div>';
}


function draftHtml(d,busy,icon){
var I=icon||noIcon,x=d||{};


var head=x.instruction?tt("ib.dr_cmd"):tt("ib.dr_ready");
var tip=x.instruction?' title="' + esc(x.instruction)+ '"':"";
return '<div class="ib-draft"><div class="ib-draft-h">' + I("sparkles")+ ' <span' + tip + '>' + esc(head)+ '</span></div>' +
'<textarea class="ib-draft-t" rows="3">' + esc(x.text||"")+ '</textarea>' +


'<div class="ib-draft-a"><label class="ib-dr-learn"' +(x.instruction?"":" hidden")+ ' title="' + esc(tt("ib.dr_learn_t"))+ '">' +
'<input type="checkbox" class="ib-dr-learn-c" checked> <span>' + esc(tt("ib.dr_learn"))+ '</span></label>' +
'<button type="button" class="s-btn-ghost ib-dr-drop"' +(busy?" disabled":"")+ '>' + I("x")+ ' ' + esc(tt("ib.dr_drop"))+ '</button>' +
'<button type="button" class="s-btn-ghost ib-dr-redo"' +(busy?" disabled":"")+ '>' + I(busy==="redo"?"loader":"rotate-cw")+ ' ' +
esc(tt(busy==="redo"?"ib.ai_busy":"ib.dr_redo"))+ '</button>' +
'<button type="button" class="s-btn ib-dr-send"' +(busy?" disabled":"")+ '>' +(busy==="send"?I("loader",{cls:"ic-spin"}):I("send"))+ ' ' + esc(tt("ib.dr_send"))+ '</button></div></div>';
}




function workingHtml(w,icon){
var I=icon||noIcon,x=w||{};
return '<div class="ib-draft ib-aiw"><div class="ib-draft-h"><span class="ib-aiw-ic">' + I("sparkles")+ '</span>' +
'<span class="ib-aiw-st" role="status" aria-live="polite">' + esc(x.stage||"")+ '</span>' +
'<span class="ib-aiw-s">' + esc(x.secs||"")+ '</span></div>' +
(x.order?'<div class="ib-aiw-o">' + esc(tt("ib.aiw_order",{lenh:x.order}))+ '</div>':"")+
'<div class="ib-aiw-lines" aria-hidden="true"><span></span><span></span><span></span></div>' +
'<div class="ib-aiw-slow"' +(x.slow?"":" hidden")+ '>' + esc(tt("ib.aiw_slow"))+ '</div></div>';
}

window.JavisInboxV5={
WHO:WHO,whoLabel:whoLabel,whoSentence:whoSentence,whoButtonHtml:whoButtonHtml,whoMenuHtml:whoMenuHtml,
pickerSummary:pickerSummary,pickerHtml:pickerHtml,filterCats:filterCats,filterMenuHtml:filterMenuHtml,activeChips:activeChips,
quickRowHtml:quickRowHtml,
modeBarHtml:modeBarHtml,modeChipHtml:modeChipHtml,modeSheetHtml:modeSheetHtml,draftHtml:draftHtml,workingHtml:workingHtml,
};
})();
