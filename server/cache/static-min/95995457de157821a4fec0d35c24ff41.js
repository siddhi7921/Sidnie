










(function(){
"use strict";


function shortName(full,max){
var s=String(full||"").split("/").pop();
return s.length <=max?s:s.slice(0,max - 1)+ "…";
}

function chipText(names,max){
var list=(names||[]).filter(Boolean);
if(!list.length)return "";
return shortName(list[0],max)+(list.length > 1?" +" +(list.length - 1):"");
}



function addReposUrl(st){return st&&st.source==="app"&&st.install_url?String(st.install_url):"";}
var pure={shortName:shortName,chipText:chipText,addReposUrl:addReposUrl};
if(typeof module !=="undefined"&&module.exports)module.exports=pure;
if(typeof document==="undefined")return;

function tw(k,v){return window.t?window.t(k,v):k;}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function q(s){return encodeURIComponent(s==null?"":String(s));}
function api(url,body){
var opt={credentials:"same-origin"};
if(body){
var fd=new FormData();
Object.keys(body).forEach(function(k){fd.append(k,body[k]==null?"":body[k]);});
opt.method="POST";opt.body=fd;
}
return fetch(url,opt).then(function(r){return r.json().catch(function(){return{ok:false};});})
.catch(function(){return{ok:false,error:tw("gh.err_net")};});
}


function load(sid,brain){
if(!sid)return Promise.resolve({repos:[]});
return api("/github/session/" + q(sid)+ "?brain=" + q(brain)).then(function(d){
return d&&d.ok !==false?{repos:d.repos||[],icon:d.icon||null}:null;
});
}


function add(sid,brain,name){
return api("/github/session/" + q(sid)+ "/repos",{brain:brain,add:name});
}
function detach(sid,brain,name,force){
return api("/github/session/" + q(sid)+ "/detach",{brain:brain,full_name:name,force:force?"1":""});
}









function panel(box,opts,fresh){
box.innerHTML='<div class="cp-empty pg-loading">' + esc(tw("gh.loading"))+ "</div>";
api(fresh?"/github/status?refresh=1":"/github/status").then(function(st){
if(!box.isConnected)return;
var G=window.JavisGithubRepos;
var state=G&&G.statusState?G.statusState(st):"unknown";
if(state==="unknown"){
box.innerHTML='<div class="cp-empty">' + esc(tw("gh.panel_unknown"))+ "<br>" +
esc(G&&G.whyText?G.whyText(st):tw("gh.err_net"))+ "</div>" +
'<button type="button" class="cp-mi" data-tg-retry="1"><span class="cp-mi-lbl">' + esc(tw("common.retry"))+ "</span></button>";
box.querySelector("[data-tg-retry]").onclick=function(){panel(box,opts,true);};
return;
}
if(state==="off"){
box.innerHTML='<div class="cp-empty">' + esc(tw("gh.panel_not_connected"))+ "</div>" +
'<button type="button" class="cp-mi" data-tg-conn="1"><span class="cp-mi-lbl">' + esc(tw("gh.open_connections"))+ "</span></button>";
box.querySelector("[data-tg-conn]").onclick=function(){opts.close();if(opts.connections)opts.connections();};
return;
}
list(box,opts,addReposUrl(st));
});
}

function list(box,opts,addUrl){
var G=window.JavisGithubRepos;
if(!G||!G.list){box.innerHTML='<div class="cp-empty">' + esc(tw("gh.err_net"))+ "</div>";return;}
function names(){return(opts.current()||[]).slice();}

function saveList(next){
return Promise.resolve(opts.save(next)).then(function(d){
if(d&&d.ok !==false&&opts.changed)opts.changed({repos:d.repos||[],icon:d.icon||null});
return d||{ok:false};
});
}

function chat(call){
var sid=opts.sid();
if(!sid)return Promise.resolve({ok:false});
return call(sid).then(function(d){
if(!d||d.ok===false)return d||{ok:false};
return load(sid,opts.brain()).then(function(v){
if(v&&opts.changed)opts.changed(v);
return{ok:true};
});
});
}
G.list(box,{
brain:opts.brain,current:names,addUrl:addUrl,ask:opts.ask||null,
add:function(name){
if(opts.save)return saveList(names().concat(names().indexOf(name)< 0?[name]:[]));
return chat(function(sid){return add(sid,opts.brain(),name);});
},
remove:function(name,force){
if(opts.save)return saveList(names().filter(function(x){return x !==name;}));
return chat(function(sid){return detach(sid,opts.brain(),name,force);});
},
connections:function(){opts.close();if(opts.connections)opts.connections();}
});
}


function openStatus(sid){
if(window.JavisGithubRepos&&window.JavisGithubRepos.openDetail)window.JavisGithubRepos.openDetail(sid);
}

window.JavisTeamGithub={load:load,panel:panel,detach:detach,openStatus:openStatus,chipText:chipText,shortName:shortName};
})();
