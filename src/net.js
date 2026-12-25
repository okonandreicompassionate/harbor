// Harbor City multiplayer: no login, no own server. Uses a free public MQTT relay.
const BROKER=window.HC_BROKER||'wss://broker.emqx.io:8084/mqtt';
const LIB=window.HC_MQTT||'https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js';
const clean=(v,n)=>String(v??'').replace(/[^\p{L}\p{N}_\- ]/gu,'').trim().slice(0,n);
const load=()=>window.mqtt?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIB;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch{return null}};

export function initNet(api){
  const id=Math.random().toString(36).slice(2,10),peers=new Map();
  let client=null,name='',base='',timer=0,to='';
  let friends=store('hc_friends')||[];
  const el=(tag,css,text,parent)=>{const e=document.createElement(tag);e.style.cssText=css||'';if(text)e.textContent=text;parent?.appendChild(e);return e};
  const BTN='padding:7px 10px;border-radius:8px;border:1px solid #fff3;background:#ffffff18;color:#fff;font:600 12px system-ui;cursor:pointer';
  const INP='width:100%;box-sizing:border-box;margin:4px 0;padding:8px;border-radius:8px;border:1px solid #fff3;background:#0006;color:#fff;font:14px system-ui';

  const open=el('button',BTN+';position:fixed;left:12px;top:86px;z-index:30;background:#000a','👥 Go online (O)',document.body);
  const box=el('div','position:fixed;left:12px;top:124px;width:min(290px,86vw);max-height:62vh;overflow:auto;padding:12px;border-radius:14px;background:#070a12ee;border:1px solid #fff2;color:#fff;font:13px system-ui;z-index:30;display:none;touch-action:pan-y','',document.body);
  const join=el('div','','',box),live=el('div','display:none','',box);
  const nameIn=el('input',INP,'',join);nameIn.placeholder='Username';nameIn.maxLength=16;nameIn.value=store('hc_name')||'';
  const roomIn=el('input',INP,'',join);roomIn.placeholder='Room code (same as your friends)';roomIn.maxLength=16;roomIn.value=store('hc_room')||'lagos';
  const go=el('button',BTN+';width:100%','Go online',join);
  el('div','opacity:.6;margin-top:6px','Public relay: don’t send private info.',join);
  const list=el('div','','',live),log=el('div','height:130px;overflow:auto;margin:8px 0;padding:6px;background:#0005;border-radius:8px;user-select:text','',live);
  const target=el('div','opacity:.7','To: everyone',live),msg=el('input',INP,'',live);msg.placeholder='Message, then Enter';msg.maxLength=160;
  const leave=el('button',BTN,'Go offline',live);

  const toggle=()=>{box.style.display=box.style.display==='none'?'block':'none'};
  open.onclick=toggle;
  // typing must never drive the car
  for(const t of['keydown','keyup','pointerdown'])box.addEventListener(t,e=>e.stopPropagation());
  addEventListener('keydown',e=>{if(e.code==='KeyO'&&!e.repeat)toggle()});

  const say=(who,text)=>{const d=el('div','margin:2px 0','',log);el('b','color:#7fd8ff',who+': ',d);d.append(text);log.scrollTop=log.scrollHeight;while(log.childNodes.length>60)log.firstChild.remove()};
  const send=(topic,data)=>client?.publish(base+topic,JSON.stringify({id,name,...data}));
  const setTo=p=>{to=p?p.id:'';target.textContent='To: '+(p?p.name+' (private)':'everyone');msg.focus()};

  function render(){
    list.textContent='';
    el('div','font-weight:700;margin-bottom:4px',`You: ${name} · ${peers.size+1} online`,list);
    for(const p of peers.values()){
      const row=el('div','display:flex;gap:6px;align-items:center;margin:3px 0','',list),fr=friends.includes(p.name);
      el('span','flex:1',(fr?'★ ':'')+p.name+(p.addedMe&&!fr?' (added you)':''),row);
      el('button',BTN,fr?'Unfriend':'Add',row).onclick=()=>{friends=fr?friends.filter(f=>f!==p.name):[...friends,p.name];store('hc_friends',friends);if(!fr)send('dm/'+p.id,{type:'friend'});render()};
      el('button',BTN,'Chat',row).onclick=()=>setTo(p);
    }
    const off=friends.filter(f=>![...peers.values()].some(p=>p.name===f));
    if(off.length)el('div','opacity:.55;margin-top:4px','Offline friends: '+off.join(', '),list);
    el('button',BTN+';margin-top:4px','Chat everyone',list).onclick=()=>setTo(null);
  }

  function drop(pid){const p=peers.get(pid);if(!p)return;if(p.obj)api.scene.remove(p.obj);api.scene.remove(p.tag);p.tag.material.map.dispose();p.tag.material.dispose();peers.delete(pid);if(to===pid)setTo(null);say('•',p.name+' left');render()}

  function receive(topic,raw){
    if(raw.length>800)return;let m;try{m=JSON.parse(raw)}catch{return}
    if(!m||typeof m.id!=='string'||m.id===id)return;
    const who=clean(m.name,16);if(!who)return;
    if(m.type==='bye')return drop(m.id);
    if(m.type==='chat')return say(who,String(m.text).slice(0,160));
    if(m.type==='dm'){say(who+' (private)',String(m.text).slice(0,160));return api.toast('MESSAGE','From '+who)}
    let p=peers.get(m.id);
    if(m.type==='friend'){if(p){p.addedMe=true;render()}return api.toast('FRIEND REQUEST',who+' added you')}
    if(![m.x,m.y,m.z,m.yaw].every(Number.isFinite))return;
    if(!p){if(peers.size>=16)return;p={id:m.id,name:who,x:m.x,y:m.y,z:m.z,yaw:m.yaw,obj:null,kind:'',tag:api.label((friends.includes(who)?'★ ':'')+who)};api.scene.add(p.tag);peers.set(m.id,p);
      say('•',who+' joined');if(friends.includes(who))api.toast('FRIEND ONLINE',who);render()}
    Object.assign(p,{tx:m.x,ty:m.y,tz:m.z,tyaw:m.yaw,seen:performance.now(),want:String(m.kind).slice(0,24)});
  }

  go.onclick=async()=>{
    name=clean(nameIn.value,16);const room=clean(roomIn.value,16).toLowerCase()||'lagos';
    if(!name)return nameIn.focus();
    go.textContent='Connecting…';go.disabled=true;
    const reset=()=>{go.textContent='Go online';go.disabled=false};
    try{await load()}catch{reset();return api.toast('OFFLINE','Could not load the chat library')}
    base=`harborcity/v1/${room}/`;
    client=window.mqtt.connect(BROKER,{clientId:'hc_'+id,connectTimeout:8000,will:{topic:base+'all',payload:JSON.stringify({id,name,type:'bye'})}});
    client.on('connect',()=>{client.subscribe([base+'all',base+'dm/'+id]);join.style.display='none';live.style.display='block';open.textContent='👥 Online (O)';store('hc_name',name);store('hc_room',room);reset();render()});
    client.on('message',(t,b)=>receive(t,b.toString()));
    client.on('error',()=>api.toast('CONNECTION PROBLEM','Retrying…'));
  };
  msg.addEventListener('keydown',e=>{
    if(e.key!=='Enter'||!msg.value.trim())return;
    const text=msg.value.trim();
    if(to){send('dm/'+to,{type:'dm',text});say('you → '+peers.get(to)?.name,text)}else{send('all',{type:'chat',text});say('you',text)}
    msg.value='';
  });
  leave.onclick=()=>{send('all',{type:'bye'});client.end();client=null;[...peers.keys()].forEach(drop);live.style.display='none';join.style.display='block';open.textContent='👥 Go online (O)'};
  addEventListener('pagehide',()=>send('all',{type:'bye'}));

  return{update(dt){
    if(!client)return;
    timer-=dt;if(timer<=0&&client.connected){timer=.12;send('all',api.me())}
    const k=1-Math.exp(-10*dt),now=performance.now();
    for(const p of peers.values()){
      if(now-p.seen>8000){drop(p.id);continue}
      if(p.want!==p.kind){if(p.obj)api.scene.remove(p.obj);p.kind=p.want;p.obj=api.make(p.kind);if(p.obj)api.scene.add(p.obj);else p.kind=''}
      p.x+=(p.tx-p.x)*k;p.y+=(p.ty-p.y)*k;p.z+=(p.tz-p.z)*k;p.yaw+=Math.atan2(Math.sin(p.tyaw-p.yaw),Math.cos(p.tyaw-p.yaw))*k;
      p.obj?.position.set(p.x,p.y,p.z);if(p.obj)p.obj.rotation.y=p.yaw;
      p.tag.position.set(p.x,p.y+(p.kind==='foot'?2.4:p.kind==='heli'?5:2.6),p.z);
    }
  }};
}
