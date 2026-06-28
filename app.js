/* Meetwoyou shared client app — pure HTML/CSS/JS, localStorage backed */
(function(){
'use strict';
const LS = {
  get(k, d){ try{ const v = localStorage.getItem(k); return v==null?d:JSON.parse(v); }catch(e){return d;} },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} },
  del(k){ localStorage.removeItem(k); }
};
const uid = () => 'id_' + Math.random().toString(36).slice(2,10) + Date.now().toString(36);
const now = () => Date.now();
const COUNTRIES = ['Bangladesh','India','Pakistan','United States','United Kingdom','Canada','Australia','Germany','France','Brazil','Indonesia','Japan','UAE','Saudi Arabia','Turkey','Nigeria','Egypt','South Africa','Mexico','Italy'];
const CITIES = {
  'Bangladesh':['Dhaka','Chattogram','Sylhet','Khulna','Rajshahi','Barishal'],
  'India':['Mumbai','Delhi','Bengaluru','Kolkata','Chennai','Hyderabad'],
  'Pakistan':['Karachi','Lahore','Islamabad','Faisalabad'],
  'United States':['New York','Los Angeles','Chicago','Houston','Miami','Seattle'],
  'United Kingdom':['London','Manchester','Birmingham','Leeds'],
  'Canada':['Toronto','Vancouver','Montreal','Calgary'],
  'Australia':['Sydney','Melbourne','Brisbane','Perth'],
  'Germany':['Berlin','Munich','Hamburg'], 'France':['Paris','Marseille','Lyon'],
  'Brazil':['São Paulo','Rio de Janeiro','Brasília'], 'Indonesia':['Jakarta','Surabaya','Bandung'],
  'Japan':['Tokyo','Osaka','Kyoto'], 'UAE':['Dubai','Abu Dhabi','Sharjah'],
  'Saudi Arabia':['Riyadh','Jeddah','Mecca'], 'Turkey':['Istanbul','Ankara','Izmir'],
  'Nigeria':['Lagos','Abuja','Kano'], 'Egypt':['Cairo','Alexandria','Giza'],
  'South Africa':['Johannesburg','Cape Town','Durban'], 'Mexico':['Mexico City','Guadalajara','Monterrey'],
  'Italy':['Rome','Milan','Naples']
};
function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function rint(a,b){ return a + Math.floor(Math.random()*(b-a+1)); }

const Store = {
  users(){ return LS.get('mw_users', []); },
  saveUsers(u){ LS.set('mw_users', u); },
  current(){ const id = LS.get('mw_currentUserId', null); if(!id) return null; return this.users().find(u=>u.id===id) || null; },
  setCurrent(id){ LS.set('mw_currentUserId', id); },
  logout(){ LS.del('mw_currentUserId'); location.href='index.html'; },
  updateUser(patch){
    const users = this.users(); const cur = this.current(); if(!cur) return;
    Object.assign(cur, patch);
    const i = users.findIndex(u=>u.id===cur.id); users[i] = cur;
    this.saveUsers(users);
  },
  posts(){ return LS.get('mw_posts', []); },
  savePosts(p){ LS.set('mw_posts', p); },
  reels(){ return LS.get('mw_reels', []); },
  saveReels(r){ LS.set('mw_reels', r); },
  messages(){ return LS.get('mw_messages', {}); }, // {threadId: [msg]}
  saveMessages(m){ LS.set('mw_messages', m); },
  notifs(){ return LS.get('mw_notifs', []); },
  saveNotifs(n){ LS.set('mw_notifs', n); },
};

// Seed demo data once
function seedDemo(){
  if(LS.get('mw_seeded', false)) return;
  const demoUsers = [
    { id:'u_aria', name:'Aria Khan', username:'aria', email:'aria@demo.com', pass:'demo', gender:'female', age:24, country:'Bangladesh', city:'Dhaka', bio:'Designer ✦ coffee lover', avatar:'', verified:true, followers:[], following:[], createdAt: now()-86400000*30 },
    { id:'u_rakib', name:'Rakib Hasan', username:'rakib', email:'rakib@demo.com', pass:'demo', gender:'male', age:28, country:'Bangladesh', city:'Chattogram', bio:'Developer building cool things', avatar:'', verified:false, followers:[], following:[], createdAt: now()-86400000*20 },
    { id:'u_maya', name:'Maya Singh', username:'maya', email:'maya@demo.com', pass:'demo', gender:'female', age:22, country:'India', city:'Mumbai', bio:'Travel & photos ✈️', avatar:'', verified:true, followers:[], following:[], createdAt: now()-86400000*40 },
  ];
  Store.saveUsers(demoUsers);
  const posts = [
    { id:uid(), userId:'u_aria', text:'Just launched my new portfolio! ✨', image:'', likes:[], comments:[], views: genViews(820), createdAt: now()-3600000*2 },
    { id:uid(), userId:'u_rakib', text:'Building something exciting with vanilla JS today. Less is more.', image:'', likes:[], comments:[], views: genViews(430), createdAt: now()-3600000*8 },
    { id:uid(), userId:'u_maya', text:'Sunset at Marine Drive 🌅', image:'', likes:[], comments:[], views: genViews(1240), createdAt: now()-86400000 },
  ];
  Store.savePosts(posts);
  LS.set('mw_seeded', true);
}
function genViews(n){
  const out = [];
  for(let i=0;i<n;i++){
    const c = pick(COUNTRIES); const ct = pick(CITIES[c]||['—']);
    out.push({ country:c, city:ct, gender: Math.random()<.52?'male':(Math.random()<.95?'female':'other'), age: rint(16,55), at: now() - rint(0, 86400000*30) });
  }
  return out;
}

// Auth helpers
function requireAuth(){ const u = Store.current(); if(!u){ location.href='index.html'; return null;} return u; }
function hashPass(p){ let h=0; for(let i=0;i<p.length;i++){ h=(h<<5)-h+p.charCodeAt(i); h|=0;} return String(h); }

// UI helpers
function toast(msg){
  const t = document.createElement('div'); t.className='toast'; t.textContent=msg; document.body.appendChild(t);
  setTimeout(()=>t.remove(), 2200);
}
function fmtTime(ts){
  const d = (now()-ts)/1000;
  if(d<60) return 'now';
  if(d<3600) return Math.floor(d/60)+'m';
  if(d<86400) return Math.floor(d/3600)+'h';
  if(d<86400*7) return Math.floor(d/86400)+'d';
  return new Date(ts).toLocaleDateString();
}
function escapeHtml(s){ return (s||'').replace(/[&<>"']/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function avatarHTML(u, size=40){
  const initials = (u && u.name) ? u.name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase() : '?';
  if(u && u.avatar) return `<img src="${u.avatar}" alt="" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover">`;
  const bg = `hsl(${Math.abs((u?.id||'x').split('').reduce((a,c)=>a+c.charCodeAt(0),0))%360} 70% 45%)`;
  return `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${bg};display:inline-flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:${size*0.4}px">${initials}</div>`;
}

// Service worker register
function registerSW(){
  if('serviceWorker' in navigator && location.protocol.startsWith('http')){
    window.addEventListener('load', ()=>{
      navigator.serviceWorker.register('./sw.js').catch(()=>{});
    });
  }
}

// Notifications permission
async function ensureNotificationPerm(){
  if(!('Notification' in window)) return false;
  if(Notification.permission==='granted') return true;
  if(Notification.permission==='denied') return false;
  try{ const p = await Notification.requestPermission(); return p==='granted'; }catch(_){ return false; }
}
function pushLocalNotif(title, body){
  Store.saveNotifs([{ id:uid(), title, body, at: now(), read:false }, ...Store.notifs()].slice(0,200));
  if('Notification' in window && Notification.permission==='granted'){
    try{ new Notification(title, { body, icon:'./web-app-manifest-192x192.png' }); }catch(_){}
  }
}

window.MW = { LS, Store, uid, now, COUNTRIES, CITIES, seedDemo, toast, requireAuth, hashPass, fmtTime, escapeHtml, avatarHTML, registerSW, ensureNotificationPerm, pushLocalNotif, genViews, pick, rint };
seedDemo();
registerSW();
})();
