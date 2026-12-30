








(function(){
var timer=null;
var busy=false;

function brain(){
try{return(window.JavisSessions&&window.JavisSessions.brain())||"brain";}catch(e){return "brain";}
}
function nav(){
try{return(window.Alpine&&window.Alpine.store&&window.Alpine.store("nav"))||null;}catch(e){return null;}
}
function getJson(url){
return fetch(url,{cache:"no-store"}).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;});
}

function refresh(){

if(busy||(window.JavisAccount&&window.JavisAccount.member()))return;
var st=nav();
if(!st)return;
busy=true;
var b=encodeURIComponent(brain());

var skip="";
try{skip=(window.JavisChatSide&&window.JavisChatSide.unreadSkipQuery&&window.JavisChatSide.unreadSkipQuery())||"";}
catch(e){skip="";}
getJson("/rail/summary?brain=" + b + skip).then(function(d){
busy=false;


if(!d)return;
var has=function(k){return d[k]!==undefined&&d[k]!==null;};
var cur=st.unread||{};
var next={chat:has("chat")?Number(d.chat)> 0:!!cur.chat,
workspace:has("workspace")?Number(d.workspace)> 0:!!cur.workspace,
teams:has("teams")?Number(d.teams)> 0:!!cur.teams};

if(document.visibilityState==="visible"&&st.active&&next[st.active]&&st.active !=="workspace"&&
st.active !=="teams")next[st.active]=false;
if(!!cur.chat !==next.chat||!!cur.workspace !==next.workspace||!!cur.teams !==next.teams)st.unread=next;
});
}


function soon(ms){
clearTimeout(timer);
timer=setTimeout(refresh,ms==null?600:ms);
}

["javis:session-read","javis:agent-read","javis:team-event","javis:chat-activity"].forEach(function(name){
window.addEventListener(name,function(){soon();});
});


var lastRunning="";
window.addEventListener("javis:chat-turn",function(){
var now="";
try{now=window.JavisRunning?Array.from(window.JavisRunning).sort().join(","):"";}catch(e){now="";}
if(now !==lastRunning){lastRunning=now;soon();}
});
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")soon(200);});
document.addEventListener("change",function(e){if(e.target&&e.target.id==="graphSource")soon(800);});
document.addEventListener("alpine:initialized",function(){soon(300);});
setInterval(function(){if(document.visibilityState==="visible")refresh();},60000);
soon(1500);

window.JavisRailUnread={refresh:refresh};
})();
