const THEME_KEY='noxtez:theme:v2';
function applyTheme(theme){
  const root=document.documentElement;
  root.dataset.theme=theme==='dark'?'dark':'light';
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content',root.dataset.theme==='dark'?'dark':'only light');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',getComputedStyle(root).getPropertyValue('--bg').trim());
}
try{applyTheme(localStorage.getItem(THEME_KEY))}catch(e){}
const BASE=new URL('.',document.currentScript.src).pathname.replace(/\/$/,'');
if(location.search.startsWith('?/')){const d=location.search.slice(2).split('&').map(x=>x.replace(/~and~/g,'&')).join('?');history.replaceState(null,'',location.pathname+d+location.hash)}
const $=s=>document.querySelector(s),KEY='fieldnotes:v1';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>crypto.randomUUID();
const slugify=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'post';
function shortPostSlug(title){
  const words=slugify(title).split('-');
  const meaningful=words.filter(word=>!['a','an','the','and','or','of','on','to','in','for','with','by','is','are'].includes(word));
  return (meaningful.length?meaningful:words).slice(0,5).join('-').slice(0,48).replace(/-\w*$/,(tail,offset,slug)=>slug.length===48? '':tail)||'post';
}
const D0=d=>Date.now()-d*864e5;
const fmt=t=>new Date(t).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});
const PAL=[['#4F46E5','#0EA5E9','#1E2A44'],['#0F766E','#6366F1','#14213D'],['#334155','#6366F1','#0F172A'],['#1D4ED8','#7C3AED','#111827'],['#0369A1','#14B8A6','#0B1B2B'],['#4338CA','#334155','#1E1B4B']];
const cov=p=>p.img?`url(${p.img}) center/cover`:`radial-gradient(circle at 18% 22%,${PAL[p.cover%6][0]},transparent 55%),radial-gradient(circle at 82% 75%,${PAL[p.cover%6][1]},transparent 52%),${PAL[p.cover%6][2]}`;
const SB_URL='https://gnbvapfiazopgdzwranq.supabase.co',SB_KEY='sb_publishable_2t8e_jFhYjc4P9LgBxRZjQ_MSswV_-h';
const sb=supabase.createClient(SB_URL,SB_KEY,{global:{fetch:(input,options)=>fetch(input,{...options,cache:'no-store'})}});
let S={set:{title:'Noxtez',tagline:'',author:'Rux',bio:'',adsense:'',moderate:true,ph:false},cats:[],posts:[],comments:[],ads:[],pages:[],deals:[]},ADMIN=false,SNAP=null,SYNC=Promise.resolve();
const PCOLS='id,title,slug,excerpt,category,tags,status,published_at,featured,cover,cover_url,meta,views,likes,read_min';
const fromPost=r=>({id:r.id,title:r.title,slug:r.slug,excerpt:r.excerpt,body:r.body,cat:r.category||'',tags:r.tags||[],status:r.status,date:new Date(r.published_at).getTime(),featured:r.featured,cover:r.cover,img:r.cover_url||'',meta:r.meta||'',views:r.views,likes:r.likes,mins:r.read_min});
const toPost=p=>({id:p.id,title:p.title,slug:p.slug,excerpt:p.excerpt,body:p.body,category:p.cat||null,tags:p.tags,status:p.status,published_at:new Date(p.date).toISOString(),featured:!!p.featured,cover:p.cover||0,cover_url:p.img||null,meta:p.meta||''});
const fromAd=r=>({id:r.id,slot:r.slot,type:r.kind,title:r.title,text:r.blurb,link:r.link,img:r.image_url||'',unit:r.unit,on:r.active,cover:parseInt(r.id.slice(0,2),16)%6,video:r.video_url,label:r.label});
const toAd=a=>{const o={id:a.id,slot:a.slot,kind:a.type==='google'?'google':'own',title:a.title||'',blurb:a.text||'',link:a.link||'',image_url:a.img||null,unit:a.unit||'',active:!!a.on};if(a.video!==undefined)o.video_url=a.video||null;if(a.label!==undefined)o.label=a.label==null?'Advertisement':a.label;return o};
const fromCom=r=>({id:r.id,post:r.post_id,name:r.name,text:r.body,date:new Date(r.created_at).getTime(),ok:r.approved,avatar:safeAvatar(r.avatar),parent:r.parent_id||null});
// Older settings rows store the logo URL directly. Store independent app icons in the same text field.
function readBranding(value){
  if(typeof value==='string'&&value.startsWith('{')){
    try{
      const {logo,icons}=JSON.parse(value);
      const valid=[192,512].every(size=>httpUrl(icons?.[size]));
      return {logo:httpUrl(logo)?.href||'',icons:valid?icons:null};
    }catch(e){}
  }
  return {logo:httpUrl(value)?.href||'',icons:null};
}
function saveBranding(settings){
  return settings.icons?JSON.stringify({logo:settings.logo||'',icons:settings.icons}):settings.logo||null;
}
const toSet=()=>{const o={title:S.set.title,tagline:S.set.tagline,author:S.set.author,bio:S.set.bio,adsense:S.set.adsense||'',moderate:!!S.set.moderate,placeholders:!!S.set.ph};if(S.set.logo!==undefined||S.set.icons)o.logo_url=saveBranding(S.set);if(S.set.currency!==undefined)o.currency=S.set.currency||'$';if(S.set.carousel!==undefined)o.carousel_enabled=S.set.carousel;return o};
const fromSet=r=>{const o={title:r.title,tagline:r.tagline,author:r.author,bio:r.bio,adsense:r.adsense,moderate:r.moderate,ph:r.placeholders};if(r.logo_url!==undefined)Object.assign(o,readBranding(r.logo_url));if(r.currency!==undefined)o.currency=r.currency;if(r.carousel_enabled!==undefined)o.carousel=r.carousel_enabled;return o};
const dbq=async p=>{const {data,error}=await p;if(error)throw error;return data};
async function loadPublic(){const [s,c,a,p,pg,dl]=await Promise.all([dbq(sb.from('settings').select('*').eq('id',1).maybeSingle()),dbq(sb.from('categories').select('name').order('created_at').order('name')),dbq(sb.from('ads').select('*').eq('active',true)),dbq(sb.from('posts').select(PCOLS).order('published_at',{ascending:false}).limit(200)),dbq(sb.from('pages').select('*').order('created_at')).catch(()=>[]),dbq(sb.from('deals').select('*').eq('active',true).order('created_at',{ascending:false})).catch(()=>[])]);
if(s)S.set=fromSet(s);S.cats=c.map(x=>x.name);S.ads=a.map(fromAd);S.posts=p.map(fromPost);S.pages=pg.map(fromPage);S.deals=dl.map(fromDeal);
try{
  sessionStorage.setItem('noxtez:public-feed',JSON.stringify({savedAt:Date.now(),set:S.set,cats:S.cats,ads:S.ads,posts:vis(),pages:S.pages.filter(page=>page.pub),deals:S.deals}));
}catch(e){}
}
async function loadAll(){const [s,c,a,p,m,pg,dl]=await Promise.all([dbq(sb.from('settings').select('*').eq('id',1).maybeSingle()),dbq(sb.from('categories').select('name').order('created_at').order('name')),dbq(sb.from('ads').select('*').order('created_at')),dbq(sb.from('posts').select('*').order('published_at',{ascending:false}).limit(1000)),dbq(sb.from('comments').select('*').order('created_at',{ascending:false}).limit(2000)),dbq(sb.from('pages').select('*').order('created_at')).catch(()=>[]),dbq(sb.from('deals').select('*').order('created_at',{ascending:false})).catch(()=>[])]);
if(s)S.set=fromSet(s);S.cats=c.map(x=>x.name);S.ads=a.map(fromAd);S.posts=p.map(fromPost);S.comments=m.map(fromCom);S.pages=pg.map(fromPage);S.deals=dl.map(fromDeal)}
async function fetchPost(slug){
  const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),8000);
  try{
    const d=await dbq(sb.from('posts').select('*').eq('slug',slug).abortSignal(controller.signal).maybeSingle());
    if(!d)return null;
    const p=fromPost(d), index=S.posts.findIndex(x=>x.id===p.id);
    if(index<0)S.posts.push(p);else S.posts[index]=p;
    return p;
  }finally{clearTimeout(timer)}
}
async function loadComments(id){try{const d=await dbq(sb.from('comments').select('*').eq('post_id',id).order('created_at'));S.comments=S.comments.filter(c=>c.post!==id).concat(d.map(fromCom))}catch(e){}}
const isAdmin=async()=>{try{return(await dbq(sb.rpc('is_admin')))===true}catch(e){return false}};
const snapOf=()=>({posts:Object.fromEntries(S.posts.map(p=>[p.id,JSON.stringify(toPost(p))])),ads:Object.fromEntries(S.ads.map(a=>[a.id,JSON.stringify(toAd(a))])),com:Object.fromEntries(S.comments.map(c=>[c.id,c.ok])),pages:Object.fromEntries(S.pages.map(p=>[p.id,JSON.stringify(toPage(p))])),deals:Object.fromEntries(S.deals.map(d=>[d.id,JSON.stringify(toDeal(d))])),cats:[...S.cats],set:JSON.stringify(toSet())});
function serializeWrite(write){
  const result=SYNC.then(write);
  SYNC=result.catch(()=>{});
  return result;
}
function queueSave(){
  clearTimeout(save.t);
  if(!ADMIN||!SNAP)return Promise.resolve();
  return serializeWrite(sync);
}
function save(){if(!ADMIN||!SNAP)return;clearTimeout(save.t);save.t=setTimeout(()=>queueSave().catch(e=>toast('Save failed: '+(e.message||e))),350)}
async function sync(){const N=snapOf(),W=SNAP;
const existingDeals=new Set(S.deals.map(deal=>deal.id));
const deleted=Object.keys(W.deals).filter(id=>!existingDeals.has(id));
if(deleted.length){
  await dbq(sb.from('deals').delete().in('id',deleted));
  deleted.forEach(id=>delete W.deals[id]);
}
const pending=S.deals.filter(deal=>dealReady(deal)&&W.deals[deal.id]!==N.deals[deal.id]);
try{
  if(pending.length)await dbq(sb.from('deals').upsert(pending.map(deal=>JSON.parse(N.deals[deal.id]))));
  for(const deal of pending){W.deals[deal.id]=N.deals[deal.id];showDealSave(deal)}
}catch(e){
  for(const deal of pending)showDealSave(deal,'Could not save: '+e.message);
  throw e;
}
N.deals={...W.deals};
if(pending.length||deleted.length)try{sessionStorage.removeItem('noxtez:public-feed')}catch(e){}
for(const c of S.cats)if(!W.cats.includes(c))await dbq(sb.from('categories').insert({name:c}));
const up=S.posts.filter(p=>W.posts[p.id]!==N.posts[p.id]).map(toPost);if(up.length){await dbq(sb.from('posts').upsert(up));invalidatePublicFeed()}
const dp=Object.keys(W.posts).filter(id=>!(id in N.posts));if(dp.length)await dbq(sb.from('posts').delete().in('id',dp));
const dc=W.cats.filter(c=>!S.cats.includes(c));if(dc.length)await dbq(sb.from('categories').delete().in('name',dc));
const ua=S.ads.filter(a=>W.ads[a.id]!==N.ads[a.id]).map(toAd);if(ua.length)await dbq(sb.from('ads').upsert(ua));
const da=Object.keys(W.ads).filter(id=>!(id in N.ads));if(da.length)await dbq(sb.from('ads').delete().in('id',da));
for(const c of S.comments)if(c.id in W.com&&W.com[c.id]!==c.ok)await dbq(sb.from('comments').update({approved:c.ok}).eq('id',c.id));
const dm=Object.keys(W.com).filter(id=>!(id in N.com));if(dm.length)await dbq(sb.from('comments').delete().in('id',dm));
const upg=S.pages.filter(p=>W.pages[p.id]!==N.pages[p.id]).map(toPage);if(upg.length)await dbq(sb.from('pages').upsert(upg));
const dpg=Object.keys(W.pages).filter(id=>!(id in N.pages));if(dpg.length)await dbq(sb.from('pages').delete().in('id',dpg));

if(W.set!==N.set)await dbq(sb.from('settings').update(toSet()).eq('id',1));
SNAP=N}
function invalidatePublicFeed(){
  try{sessionStorage.removeItem('noxtez:public-feed')}catch(e){}
}
function persistEditorPost(d,post){
  return serializeWrite(async()=>{
    const id=d.id||(d.pendingId??=uid()),row=toPost({...post,id});
    const table=sb.from('posts');
    const query=d.id?table.update(row).eq('id',id):table.upsert(row,{onConflict:'id'});
    const saved=fromPost(await dbq(query.select('*').single()));
    const index=S.posts.findIndex(item=>item.id===id);
    if(index===-1)S.posts.push(saved);else S.posts[index]=saved;
    if(SNAP)SNAP.posts[id]=JSON.stringify(toPost(saved));
    invalidatePublicFeed();
    let featureError=false;
    if(saved.featured){
      const previous=S.posts.filter(item=>item.id!==id&&item.featured);
      if(previous.length)try{
        const updated=await dbq(sb.from('posts').update({featured:false}).in('id',previous.map(item=>item.id)).select('id'));
        for(const item of previous.filter(item=>updated.some(result=>result.id===item.id))){
          item.featured=false;
          if(SNAP)SNAP.posts[item.id]=JSON.stringify(toPost(item));
        }
        featureError=updated.length!==previous.length;
      }catch(e){featureError=true}
    }
    return {featureError};
  });
}
async function upImg(file){const im=await createImageBitmap(file),k=Math.min(1,1400/im.width),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const blob=await new Promise(r=>c.toBlob(r,'image/webp',.82)),name=crypto.randomUUID()+'.webp';const {error}=await sb.storage.from('media').upload(name,blob,{contentType:'image/webp',cacheControl:'31536000'});if(error)throw error;return sb.storage.from('media').getPublicUrl(name).data.publicUrl}
const go=p=>{if(location.pathname!==BASE+p){history.pushState({},'',BASE+p);route()}else scrollTo(0,0)};
async function uploadAppIcons(file){
  const bitmap=await createImageBitmap(file),bucket=sb.storage.from('media'),prefix='app-icon-'+crypto.randomUUID();
  try{
    const icons=await Promise.all([192,512].map(async size=>{
      const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
      const ctx=canvas.getContext('2d'),scale=size/Math.max(bitmap.width,bitmap.height);
      const width=bitmap.width*scale,height=bitmap.height*scale;
      ctx.drawImage(bitmap,(size-width)/2,(size-height)/2,width,height);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if(!blob)throw Error('Could not resize image');
      const key=prefix+'-'+size+'.png';
      const {error}=await bucket.upload(key,blob,{contentType:'image/png',cacheControl:'31536000'});
      if(error)throw error;
      return [size,bucket.getPublicUrl(key).data.publicUrl];
    }));
    return Object.fromEntries(icons);
  }finally{bitmap.close()}
}
function seo(t,d,img){document.title=t;const set=(sel,attr,val,mk)=>{let m=document.querySelector(sel);if(!m){m=document.createElement(mk[0]);m.setAttribute(mk[1],mk[2]);document.head.appendChild(m)}m.setAttribute(attr,val)};
set('meta[name=description]','content',d,['meta','name','description']);set('meta[property="og:title"]','content',t,['meta','property','og:title']);set('meta[property="og:description"]','content',d,['meta','property','og:description']);set('meta[property="og:image"]','content',img||S.set.logo||location.origin+BASE+'/icon-512.png',['meta','property','og:image']);set('link[rel=canonical]','href',location.origin+location.pathname.replace(/\/?$/,'/'),['link','rel','canonical']);set('meta[property="og:url"]','content',location.origin+location.pathname.replace(/\/?$/,'/'),['meta','property','og:url']);set('meta[name="twitter:card"]','content','summary_large_image',['meta','name','twitter:card']);set('meta[name="twitter:title"]','content',t,['meta','name','twitter:title']);set('meta[name="twitter:description"]','content',d,['meta','name','twitter:description']);set('meta[name="twitter:image"]','content',img||S.set.logo||location.origin+BASE+'/icon-512.png',['meta','name','twitter:image'])}
function ld(o){let e=document.getElementById('ld');if(!e){e=document.createElement('script');e.type='application/ld+json';e.id='ld';document.head.appendChild(e)}e.textContent=JSON.stringify(o)}
const admin=()=>ADMIN?adm():loginView();
function loginView(){app.innerHTML=head()+`<main class="wrap"><div class="art" style="max-width:420px;margin:0 auto"><h1>Admin</h1><form class="fm" data-form="login"><label>Email<input name="e" type="email" required autocomplete="username"></label><label>Password<input name="p" type="password" required autocomplete="current-password"></label><button class="btn pri">Sign in</button></form></div></main>`+foot();sb.auth.getSession().then(({data})=>{if(data&&data.session)mfaGate()})}
function privacy(){app.innerHTML=head()+`<main class="wrap"><div class="art"><h1>Privacy Policy</h1><div class="prose"><p>This policy explains how ${esc(S.set.title)} handles information.</p><p><b>Comments.</b> If you leave a comment we store the name, message and any profile photo you submit. We do not ask for your email address.</p><p><b>Advertising and cookies.</b> We may show ads from Google AdSense and from sponsors. Google and its partners use cookies to show ads based on your visits to this and other websites. You can manage personalised ads at <a href="https://adssettings.google.com" target="_blank" rel="noopener">adssettings.google.com</a>.</p><p><b>Visit statistics.</b> We count visits with a random anonymous ID kept in your browser, together with the page, how long you read, where you came from and your approximate country (looked up from your IP address by a third-party service, which we do not store). We do not collect your name or email for statistics, and we respect your browser's Do Not Track setting.</p><p><b>Your device.</b> Your browser stores your likes and saved posts on your own device.</p><p><b>Hosting.</b> Our hosting providers may keep standard server logs, such as IP address and browser type, for security.</p></div></div>${adHtml('bottom')}</main>`+foot()}
async function boot(){
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register(BASE+'/sw.js').catch(()=>{});
    navigator.serviceWorker.addEventListener('controllerchange',()=>{manifestBrand='';applyLogo()});
  }
  const initialPath=routePath();
  if(initialPath.startsWith('/post/')){
    const slug=initialPath.slice(6);
    const result=fetchPost(slug).then(post=>({post}),error=>({error}));
    prefetchedArticle={slug,result};
  }else if(initialPath==='/'){
    const firstPaint=$('#noxtez-initial-feed');
    if(firstPaint){
      try{
        const data=JSON.parse(firstPaint.textContent);
        if(data.settings)S.set=fromSet(data.settings);
        S.posts=data.posts.map(fromPost);
        S.cats=data.categories;
        S.deals=data.deals.map(fromDeal);
        S.pages=data.pages.map(fromPage);
        home();
      }catch(error){console.warn('Could not read initial feed')}
    }else if(!app.hasAttribute('data-pre')){
    let cached;
    try{cached=JSON.parse(sessionStorage.getItem('noxtez:public-feed')||'null')}catch(e){}
    if(cached&&Date.now()-cached.savedAt<120000&&Array.isArray(cached.posts)&&cached.posts.length){
      const {set,cats,ads,posts,pages,deals}=cached;
      Object.assign(S,{set,cats,ads,posts,pages,deals});
      home();
    }
    }
  }
const init=(async()=>{const {data:{session}}=await sb.auth.getSession();if(session&&await isAdmin())ADMIN=true;await(ADMIN?loadAll():loadPublic());SNAP=snapOf()})(),t0=Date.now();
await Promise.race([init.catch(()=>{}),new Promise(r=>setTimeout(r,6000))]);
route();init.then(()=>{if(Date.now()-t0>=6000&&!routePath().startsWith('/post/'))route()},()=>toast('Could not load the site'));
if(S.set.adsense&&!ADMIN)loadG().catch(()=>{});
  checkPostAlerts();
  setInterval(checkPostAlerts,30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkPostAlerts()});
}
const lk=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'[]');localStorage.setItem(k,JSON.stringify(v))}catch(e){return[]}};
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,2200)}
async function copySiteLink(url,message){
  try{await navigator.clipboard.writeText(url);toast(message)}catch(e){
    modal(`<p>Copy this link</p><input aria-label="Link to copy" value="${esc(url)}" readonly><button type="button" class="btn" data-act="close">Close</button>`);
    const input=$('#modal input');input?.focus();input?.select();
  }
}
function modal(h,kind=''){const o=document.createElement('div');o.className='ov';o.id='modal';o.innerHTML=`<div class="md ${kind}" role="dialog" aria-modal="true">${h}</div>`;o.onclick=e=>{if(e.target===o)o.remove()};document.body.appendChild(o);return o}
let ASK;function ask(msg,fn,label){ASK=fn;modal(`<p>${esc(msg)}</p><div class="row"><button class="btn bad" data-act="yes">${label||'Delete'}</button><button class="btn" data-act="close">Cancel</button></div>`)}
function httpUrl(value){
  try{const url=new URL(value);return /^https?:$/.test(url.protocol)&&!url.username&&!url.password?url:null}catch(e){return null}
}
function linkAnchor(href,label){
  const url=httpUrl(href);
  return url?'<a href="'+esc(url.href)+'" target="_blank" rel="noopener">'+esc(label||url.href)+'</a>':esc(label||href);
}
function linkCard(card){
  const url=httpUrl(card.url);
  if(!url)return '';
  const image=httpUrl(card.image),video=httpUrl(card.video);
  const media=video&&/\.(mp4|webm)(?:$|\?)/i.test(video.href)
    ?'<video controls playsinline preload="none" src="'+esc(video.href)+'"'+(image?' poster="'+esc(image.href)+'"':'')+'></video>'
    :image?'<img src="'+esc(image.href)+'" alt="" loading="lazy" decoding="async">':'';
  return '<div class="link-preview">'+media+'<a href="'+esc(url.href)+'" target="_blank" rel="noopener"><small>'+esc(url.hostname)+'</small><strong>'+esc(card.title||url.href)+'</strong>'+(card.description?'<span>'+esc(card.description)+'</span>':'')+'</a></div>';
}
function inl(text){
  const pattern=/(!?)\[([^\]\n]*)\]\((https?:\/\/(?:[^\s()]|\([^\s()]*\))+)\)|\x60([^\x60]+)\x60|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|(https?:\/\/[^\s<>"'\x60]+)/gi;
  let out='',end=0;
  for(const token of text.matchAll(pattern)){
    out+=esc(text.slice(end,token.index));
    const [raw,img,label,href,code,bold,italic,bare]=token;
    if(href&&img&&httpUrl(href))out+='<img src="'+esc(href)+'" alt="'+esc(label)+'" loading="lazy" decoding="async">';
    else if(href)out+=linkAnchor(href,label);
    else if(code!==undefined)out+='<code>'+esc(code)+'</code>';
    else if(bold!==undefined)out+='<b>'+inl(bold)+'</b>';
    else if(italic!==undefined)out+='<i>'+inl(italic)+'</i>';
    else if(bare){
      let url=bare.replace(/[.,!?;:]+$/,'');
      while(url.endsWith(')')&&(url.match(/\)/g)||[]).length>(url.match(/\(/g)||[]).length)url=url.slice(0,-1);
      out+=linkAnchor(url)+esc(bare.slice(url.length));
    }
    end=token.index+raw.length;
  }
  return out+esc(text.slice(end));
}
function md0(t){
  const source=String(t??'').replace(/\r\n/g,'\n');
  return source.split(/(^\x60{3}[^\n]*\n[\s\S]*?^\x60{3}[ \t]*$)/gm).map((chunk,index)=>{
    if(index%2)return '<pre><code>'+esc(chunk.replace(/^\x60{3}[^\n]*\n|\n\x60{3}\s*$/g,''))+'</code></pre>';
    return chunk.replace(/\[\]\(https?:\/\/\)(https?:\/\/[^\s]+)/gi,'$1').split(/\n{2,}/).map(block=>{
      const b=block.trim();
      if(!b)return '';
      if(/^\[\[deal:[a-z0-9-]+\]\]$/.test(b))return dealCard(b.slice(7,-2));
      if(/^\[\[link:[^\]\n]+\]\]$/.test(b)){try{return linkCard(JSON.parse(decodeURIComponent(b.slice(7,-2))))}catch(e){}}
      if(/^https?:\/\/\S+$/.test(b)&&httpUrl(b))return linkCard({url:b});
      const title=b.match(/^(#{1,3}) (.+)$/s);
      if(title){const n=title[1].length+1;return '<h'+n+'>'+inl(title[2])+'</h'+n+'>'}
      if(/^> /.test(b))return '<blockquote>'+inl(b.replace(/^> ?/gm,'')).replace(/\n/g,'<br>')+'</blockquote>';
      if(/^[-*] /.test(b))return '<ul>'+b.split('\n').map(l=>'<li>'+inl(l.replace(/^[-*] /,''))+'</li>').join('')+'</ul>';
      if(/^\d+\. /.test(b))return '<ol>'+b.split('\n').map(l=>'<li>'+inl(l.replace(/^\d+\. /,''))+'</li>').join('')+'</ol>';
      if(/^---$/.test(b))return '<hr>';
      return '<p>'+inl(b).replace(/\n/g,'<br>')+'</p>';
    }).join('');
  }).join('');
}
const rt=p=>p.body!==undefined?Math.max(1,Math.ceil(p.body.trim().split(/\s+/).length/200)):(p.mins||1);
const vis=()=>S.posts.filter(p=>p.status==='published'||(p.status==='scheduled'&&p.date<=Date.now())).sort((a,b)=>b.date-a.date);
const cmts=id=>S.comments.filter(c=>c.post===id&&c.ok).sort((a,b)=>a.date-b.date);
let H={q:'',cat:new URLSearchParams(location.search).get('category')||'',tag:'',sort:'new',saved:false},A={tab:'dash',edit:null,d:null,pq:'',pf:'',prev:false};
const app=$('#app');
const accent=()=>{};
const SV=(d,f)=>`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" ${f?'fill="currentColor"':'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'}><path d="${d}"/></svg>`;
const IC={heart:SV('M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z'),mark:SV('M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z'),link:SV('M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71'),share:SV('M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13'),
wa:SV('M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z',1),
tg:SV('M11.944 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0a12 12 0 00-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 01.171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z',1),
fb:SV('M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',1),
x:SV('M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',1),
li:SV('M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',1)};
const ib=(a,v,id,l,ic,c)=>`<button type="button" class="btn ib ${c||''}" data-act="${a}"${v?` data-v="${v}"`:''}${id?` data-id="${id}"`:''} aria-label="${l}" title="${l}">${IC[ic]}</button>`;
let installPrompt, appInstalled=false;
try{appInstalled=localStorage.getItem('noxtez:installed')==='yes'}catch(e){}
function rememberInstallation(value){
  appInstalled=value;
  try{if(value)localStorage.setItem('noxtez:installed','yes');else localStorage.removeItem('noxtez:installed')}catch(e){}
}
const appMode=matchMedia('(display-mode: standalone), (display-mode: window-controls-overlay)');
const appleMobile=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const canOfferInstall=()=>!appInstalled&&!appMode.matches&&!navigator.standalone;
function refreshInstall(){document.querySelectorAll('[data-act=install]').forEach(button=>button.hidden=!canOfferInstall())}
addEventListener('beforeinstallprompt', event=>{
  event.preventDefault();
  rememberInstallation(false);
  installPrompt=event;
  refreshInstall();
});
addEventListener('appinstalled', ()=>{rememberInstallation(true);installPrompt=null;refreshInstall()});
appMode.addEventListener?.('change',refreshInstall);
const ALERT_KEY='noxtez:post-alerts';
function canPostAlerts(){return 'Notification' in window&&'serviceWorker' in navigator}
function postAlertsEnabled(){
  try{return canPostAlerts()&&Notification.permission==='granted'&&localStorage.getItem(ALERT_KEY)!==null}catch(e){return false}
}
const alertsBell='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>';
const alertsLabel=()=>postAlertsEnabled()?'Turn off post notifications':'Turn on post notifications';
function refreshPostAlerts(){
  document.querySelectorAll('[data-act=postalerts]').forEach(button=>{
    button.setAttribute('aria-label',alertsLabel());
    button.title=alertsLabel();
    button.setAttribute('aria-pressed',String(postAlertsEnabled()));
  });
}
async function publishedPostsForAlerts(){
  const items=await dbq(sb.from('posts').select('id,title,slug,status,published_at,excerpt,cover_url').in('status',['published','scheduled']).order('published_at',{ascending:false}).limit(200));
  return items.filter(item=>item.status==='published'||Date.parse(item.published_at)<=Date.now());
}
let checkingAlerts=false;
async function checkPostAlerts(){
  if(checkingAlerts||!postAlertsEnabled())return;
  checkingAlerts=true;
  try{
    const items=await publishedPostsForAlerts();
    if(!postAlertsEnabled())return;
    const previous=JSON.parse(localStorage.getItem(ALERT_KEY));
    const seen=new Set(previous);
    const worker=await navigator.serviceWorker.getRegistration();
    if(!worker?.active||!postAlertsEnabled())return;
    const fresh=items.filter(item=>!seen.has(item.id));
    for(const post of fresh.slice().reverse()){
      if(!postAlertsEnabled())return;
      await worker.showNotification(post.title,{body:post.excerpt?.trim().slice(0,140)||'New on '+S.set.title,...(/^https:\/\//i.test(post.cover_url||'')?{image:post.cover_url}:{}),tag:'noxtez-post-'+post.id,icon:S.set.icons?.[192]||BASE+'/icon-192.png',data:{url:BASE+'/post/'+encodeURIComponent(post.slug)+'/'}});
      seen.add(post.id);
      localStorage.setItem(ALERT_KEY,JSON.stringify([...seen].slice(-600)));
    }
  }catch(e){}finally{checkingAlerts=false}
}
async function togglePostAlerts(){
  if(!canPostAlerts())return;
  if(postAlertsEnabled()){
    localStorage.removeItem(ALERT_KEY);
    refreshPostAlerts();toast('Post alerts are off');return;
  }
  try{
    if(await Notification.requestPermission()!=='granted')return toast('Allow notifications in your browser to get post alerts');
    const baseline=await publishedPostsForAlerts();
    localStorage.setItem(ALERT_KEY,JSON.stringify(baseline.map(post=>post.id)));
    refreshPostAlerts();toast('Post alerts are on while Noxtez is open');
  }catch(e){toast('Could not turn on post alerts')}
}
async function installApp(){
  if(!canOfferInstall())return;
  if(installPrompt){
    const prompt=installPrompt;
    try{
      await prompt.prompt();
      const choice=await prompt.userChoice;
      if(choice?.outcome==='accepted')rememberInstallation(true);
      if(installPrompt===prompt)installPrompt=null;
      refreshInstall();
      return;
    }catch(e){if(installPrompt===prompt)installPrompt=null}
  }
  const instructions=appleMobile?'Open the Share menu and choose Add to Home Screen.':/Android/.test(navigator.userAgent)?'Open your browser’s ⋮ menu and choose Install app or Add to Home screen.':'Use the install icon in your browser’s address bar or choose Install Noxtez from its menu. In Safari on Mac, use File → Add to Dock.';
  modal(`<h2>Install Noxtez</h2><p>${instructions}</p><button type="button" class="btn" data-act="close">Done</button>`);
}
function head(s){return`<header class="top${s?' has-search':''}"><div class="wrap reader-head${s?' head-row':''}"><button class="logo" data-act="nav" data-v="home">${S.set.logo?`<img class="site-brand" src="${esc(S.set.logo)}" alt="${esc(S.set.title)}">`:wm(S.set.title)}</button>${s?`<div class="sr"><input id="q" type="search" placeholder="Search posts" aria-label="Search posts" value="${esc(H.q)}"></div>`:''}<nav aria-label="Site navigation"><button type="button" class="reader-home" data-act="nav" data-v="home" aria-label="Home" title="Home"${routePath()==='/'?' aria-current="page"':''}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg></button><button data-act="nav" data-v="about"${routePath()==='/about'?' aria-current="page"':''}>About</button><button data-act="nav" data-v="deals"${routePath()==='/deals'?' aria-current="page"':''}>Deals</button><button data-act="install" ${canOfferInstall()?'':'hidden'} aria-label="Install app" title="Install app">${IC.dl}</button><button data-act="theme" aria-label="Switch light or dark mode" title="Switch light or dark mode"></button>${profileButton(s)}</nav></div></header>`}
const foot=()=>`<footer><div class="wrap site-footer">
  <span class="footer-copy"><span data-act="secret">©</span> ${new Date().getFullYear()} ${esc(S.set.title)}</span>
  <nav class="footer-links" aria-label="Footer"><button type="button" data-act="nav" data-v="privacy">Privacy</button>${footLinks()}</nav>
  ${canPostAlerts()?`<button type="button" class="footer-alerts" data-act="postalerts" aria-label="${alertsLabel()}" title="${alertsLabel()}" aria-pressed="${postAlertsEnabled()}">${alertsBell}</button>`:''}
</div></footer>`;
const BREAKING_TAG='noxtez:breaking';
const ARTICLE_FONTS={jakarta:'Plus Jakarta Sans',serif:'Newsreader',system:'System sans'};
const FONT_TAG='noxtez:font:';
const articleFont=p=>Object.keys(ARTICLE_FONTS).find(font=>p?.tags?.includes(FONT_TAG+font))||'jakarta';
const publicTag=t=>t!==BREAKING_TAG&&!t.startsWith(FONT_TAG);
const isBreaking=post=>post.tags?.includes(BREAKING_TAG);
const breakingBadge=post=>isBreaking(post)?'<span class="breaking-badge">Breaking news</span>':'';
function card(p,lazyCover=false){return`<article class="card" data-go="${p.slug}">${lazyCover===true&&p.img?`<img class="cover reading-cover" src="${esc(p.img)}" alt="" loading="lazy" decoding="async">`:`<div class="cover" role="img" aria-label="${esc(p.title)}" style="background:${cov(p)}"></div>`}<div class="meta" style="margin-top:12px">${p.cat?`<span>${esc(p.cat)}</span>`:''}<span>${fmt(p.date)}</span><span>${rt(p)} min read</span></div>${breakingBadge(p)}<h3><a class="tl" href="${BASE}/post/${p.slug}/">${esc(p.title)}</a></h3><p>${esc(String(p.excerpt||'').slice(0,600))}</p></article>`}
const allowedAdPlacement=(type,slot)=>slot==='article'?type==='google':slot==='carousel'?type!=='google':true;
function eligibleAds(slot){
  return S.ads.filter(ad=>ad.slot===slot&&ad.on&&allowedAdPlacement(ad.type,slot)&&(ad.type==='google'
    ?/^\d+$/.test(ad.unit)&&/^ca-pub-\d+$/.test(S.set.adsense)
    :ad.title||ad.img));
}
function emptyAd(cls){
  return S.set.ph===false?'':`<div class="ad ${cls||''}" style="cursor:default"><small>Advertisement</small><b>Your ad here</b><span class="meta" style="justify-content:center">This spot is free. Add an ad in Admin → Ads.</span></div>`;
}
function renderAd(ad,slot,cls){
  if(ad.type==='google')return `<div class="ad google-ad ${cls||''}" data-adid="${esc(ad.id)}" data-slot="${esc(slot)}" style="cursor:default"><small>Advertisements</small><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(S.set.adsense)}" data-ad-slot="${esc(ad.unit)}" data-ad-format="auto" data-full-width-responsive="true"></ins></div>`;
  return `<button type="button" class="ad sponsor-ad ${cls||''}" data-ad="${esc(ad.id)}" data-slot="${esc(slot)}"><small>Advertisement</small><span class="sponsor-ad-body">${ad.img?`<img src="${esc(ad.img)}" alt="${ad.title?'':'Sponsor image'}" loading="lazy" decoding="async">`:''}${ad.title||ad.text?`<span class="sponsor-ad-copy">${ad.title?`<b>${esc(ad.title)}</b>`:''}${ad.text?`<span class="meta">${esc(ad.text)}</span>`:''}</span>`:''}</span></button>`;
}
function adHtml(slot,cls){
  const available=eligibleAds(slot);
  return available.length?renderAd(available[Math.floor(Math.random()*available.length)],slot,cls):emptyAd(cls);
}
function articleAds(post){
  const words=String(post.body||'').replace(/\[\[(?:link|deal):[^\]]+\]\]|!\[[^\]]*\]\([^\s)]+\)|https?:\/\/\S+/g,' ').match(/[\p{L}\p{N}]+/gu)?.length||0;
  const limit=words>=1000?3:words>=500?2:1;
  const ads=eligibleAds('article'),seen=new Set(),selected=[];
  // Rotate configured placements between articles without duplicating a unit within a rail.
  const offset=ads.length?[...String(post.id)].reduce((sum,char)=>sum+char.charCodeAt(0),0)%ads.length:0;
  for(let index=0;index<ads.length&&selected.length<limit;index++){
    const ad=ads[(index+offset)%ads.length],key=ad.unit;
    if(seen.has(key))continue;
    seen.add(key);selected.push(ad);
  }
  return selected.map(ad=>renderAd(ad,'article')).join('');
}
let GS;const loadG=()=>GS=GS||new Promise((ok,no)=>{if(!S.set.adsense)return no();const s=document.createElement('script');s.async=true;s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+encodeURIComponent(S.set.adsense);s.onload=ok;s.onerror=no;document.head.appendChild(s)});
function initG(){initDealImages();const mn=document.querySelector('main');if(mn){mn.id='main';mn.tabIndex=-1}trackAds();const n=[...document.querySelectorAll('ins.adsbygoogle:not([data-d])')];if(!n.length)return;n.forEach(i=>{
  i.dataset.d=1;
  const wrapper=i.closest('.google-ad');
  if(wrapper){
    const update=()=>wrapper.classList.toggle('ad-unfilled',i.dataset.adStatus==='unfilled');
    update();
    new MutationObserver(update).observe(i,{attributes:true,attributeFilter:['data-ad-status']});
  }
});loadG().then(()=>n.forEach(()=>{try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}}),()=>n.forEach(i=>i.closest('.ad')?.remove()))}
function slides(){const v=vis().slice(0,8).map(p=>({t:'p',p}));S.ads.filter(a=>a.slot==='carousel'&&a.on&&allowedAdPlacement(a.type,'carousel')&&(a.title||a.img||a.video)).forEach((a,i)=>v.splice(Math.min(v.length,2+i*3),0,{t:'a',a}));for(let i=v.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [v[i],v[j]]=[v[j],v[i]];
}return v}
function slide(i){const t=$('#trk');if(!t)return;CS.i=(i+CS.n)%CS.n;t.style.transform=`translateX(-${CS.i*100}%)`;document.querySelectorAll('.dots button').forEach((d,k)=>d.setAttribute('aria-current',String(k===CS.i)));document.querySelectorAll('.sl').forEach((el,k)=>{const v=el.querySelector('video');if(v){if(k===CS.i){try{v.currentTime=0}catch(e){}v.muted=!CS.sound;const p=v.play();if(p&&p.catch)p.catch(()=>{if(CS.sound){CS.sound=false;v.muted=true;v.play().catch(()=>{});muteUI()}})}else v.pause()}});const mt=document.querySelector('.mt');if(mt)mt.style.display=document.querySelectorAll('.sl')[CS.i]?.querySelector('video')?'grid':'none';slideAd()}
function play(){clearInterval(CS.t);if(CS.n<2||matchMedia('(prefers-reduced-motion:reduce)').matches)return;CS.t=setInterval(()=>{if(!$('#trk'))return clearInterval(CS.t);if(!document.hidden&&!$('#car').matches(':focus-within'))slide(CS.i+1)},4000)}
function car(){const c=$('#car');if(!c||S.set.carousel===false)return;const L=slides();if(!L.length){c.innerHTML='<div class="empty"><h3>No posts yet</h3><p>Published posts appear here.</p></div>';return}
c.innerHTML=`<div class="car" role="region" aria-roledescription="carousel" aria-label="Latest posts"><div class="trk" id="trk">${L.map(s=>s.t==='p'?`<div class="sl post-slide" data-go="${s.p.slug}" style="--slide-cover:${cov(s.p)}"><div class="tx"><div class="meta" style="color:#fffc">${s.p.cat?`<span>${esc(s.p.cat)}</span>`:''}<span>${rt(s.p)} min read</span></div>${breakingBadge(s.p)}<h2>${esc(s.p.title)}</h2><p>${esc(String(s.p.excerpt||'').slice(0,360))}</p></div></div>`:`<div class="sl" data-ad="${s.a.id}" style="background:${s.a.img?`url(${s.a.img}) center/cover`:cov({cover:s.a.cover||0})}">${s.a.video?`<video src="${esc(s.a.video)}" muted playsinline preload="metadata" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video>`:''}<div class="tx">${(s.a.label==null?'Advertisement':s.a.label)?`<span class="adtag">${esc(s.a.label==null?'Advertisement':s.a.label)}</span>`:''}<h2>${esc(s.a.title)}</h2><p>${esc(s.a.text)}</p></div></div>`).join('')}</div><button type="button" class="mt" data-act="mute" aria-label="Turn sound on" title="Sound">${IC.mute}</button><div class="dots">${L.map((_,i)=>`<button type="button" data-act="cd" data-v="${i}" aria-label="Show slide ${i+1}"></button>`).join('')}</div></div>`;
CS.i=0;CS.n=L.length;slide(0);play();const el=c.firstChild;let x0=null;el.onmouseenter=()=>clearInterval(CS.t);el.onmouseleave=play;
el.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;clearInterval(CS.t)},{passive:true});el.addEventListener('touchend',e=>{if(x0!==null){const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)slide(CS.i+(dx<0?1:-1));x0=null}play()})}
function home(){app.innerHTML=head(true)+`<main class="wrap home-feed"><h1 class="vh">${esc(S.set.title)}${S.set.tagline?' — '+esc(S.set.tagline):''}</h1><div id="car"></div>${dealStrip()}<div class="bar" id="chips"></div><div id="list"></div>${adHtml('bottom')}</main>`+foot();car();chips();list()}
function storeCategory(){
  const url=new URL(location.href);
  if(H.cat)url.searchParams.set('category',H.cat);else url.searchParams.delete('category');
  history.replaceState(history.state,'',url);
}
function chips(){const c=$('#chips');if(!c)return;c.innerHTML=`<button class="chip ${!H.cat&&!H.saved&&!H.tag?'on':''}" data-act="cat" data-v="">All</button>`+S.cats.map(x=>`<button class="chip ${H.cat===x?'on':''}" data-act="cat" data-v="${esc(x)}">${esc(x)}</button>`).join('')+`<button class="chip ${H.saved?'on':''}" data-act="saved">Saved</button>`+(H.tag?`<button class="chip on" data-act="cat" data-v="">#${esc(H.tag)} ×</button>`:'')+`<select id="sort" aria-label="Sort posts" style="margin-left:auto">${[['new','Newest'],['old','Oldest'],['pop','Most viewed'],['like','Most liked']].map(([k,l])=>`<option value="${k}" ${H.sort===k?'selected':''}>${l}</option>`).join('')}</select>`}
function feedAdAfter(count,shown,total,wideColumns){
  if(wideColumns)return count%(wideColumns*2)===0&&count<total;
  return count<shown&&(count%3===0||(shown<=3&&count===1&&shown>1));
}
function list(){const sv=lk('fieldnotes:saved'),q=H.q.toLowerCase();let v=vis().filter(p=>(!H.cat||p.cat===H.cat)&&(!H.tag||p.tags.includes(H.tag))&&(!H.saved||sv.includes(p.id))&&(!q||(p.title+' '+p.excerpt+' '+(p.body||'')+' '+p.tags.join(' ')).toLowerCase().includes(q)));
v.sort((a,b)=>H.sort==='old'?a.date-b.date:H.sort==='pop'?b.views-a.views:H.sort==='like'?b.likes-a.likes:b.date-a.date);
const feed=$('#list');
if(!v.length){
  feed.innerHTML='<div class="empty"><h3>No posts found</h3><p>Try another search or clear the filters.</p></div>';
  initG();return;
}
feed.innerHTML='<div class="grid"></div>';
const grid=feed.firstElementChild,shown=v.length;
const wide=matchMedia('(min-width:1050px) and (pointer:fine)').matches;
const columns=wide?(getComputedStyle(grid).gridTemplateColumns.match(/[\d.]+px/g)||[]).length:0;
grid.innerHTML=v.map((p,i)=>card(p,i>=6)+(feedAdAfter(i+1,shown,v.length,columns)?adHtml('feed','span'):'')).join('');
initG()}
let articleRequest=0,prefetchedArticle;
function routePath(){
  const pathname=location.pathname;
  const raw=BASE&&(pathname===BASE||pathname.startsWith(BASE+'/'))?pathname.slice(BASE.length):pathname;
  let path=raw;
  try{path=decodeURIComponent(raw)}catch(e){}
  return path.replace(/\/index\.html$/, '').replace(/\/+$/, '')||'/';
}
const articleViewRequests=new Set();
async function countArticleView(post){
  if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true||articleViewRequests.has(post.id))return;
  const seen=()=>{try{return JSON.parse(sessionStorage.getItem('v')||'[]')}catch{return []}};
  if(seen().includes(post.id))return;
  articleViewRequests.add(post.id);
  try{
    await dbq(sb.rpc('add_view',{p_id:post.id}));
    post.views=(Number(post.views)||0)+1;
    try{sessionStorage.setItem('v',JSON.stringify([...new Set([...seen(),post.id])]))}catch{}
    const label=$('[data-article-views]');
    if(label?.dataset.articleViews===post.id)label.textContent=post.views+' views';
  }catch(error){
    articleViewRequests.delete(post.id);
    console.warn('Article view was not saved',error?.code||error?.name);
  }
}
async function post(slug){
  const request=++articleRequest, expected='/post/'+slug, isPreview=A.preview;
  const isCurrent=()=>request===articleRequest&&routePath()===expected;
  let p=S.posts.find(x=>x.slug===slug&&x.body!=null);
  const fallback=(title,body)=>head()+`<main class="wrap"><div class="art reading font-${articleFont(p)}"><h1>${title}</h1>${body}<p><button class="btn" data-act="nav" data-v="home">All posts</button></p></div></main>`+foot();
  if(!p){
    try{
      if(prefetchedArticle?.slug===slug){
        const pending=prefetchedArticle.result;
        prefetchedArticle=null;
        const {post,error}=await pending;
        if(error)throw error;
        p=post;
        if(p&&!S.posts.some(item=>item.id===p.id))S.posts.push(p);
      }else p=await fetchPost(slug);
    }catch(e){
      if(isCurrent()&&!app.hasAttribute('data-pre'))app.innerHTML=fallback('Could not load this post','<p>Check your connection and try again.</p><button class="btn pri" data-act="postretry">Try again</button>');
      return;
    }
  }
  if(!isCurrent())return;
  if(p){const index=S.posts.findIndex(item=>item.id===p.id);if(index>=0)S.posts[index]=p}
  if(!p||!(p.status==='published'||(p.status==='scheduled'&&p.date<=Date.now())||isPreview)){
    app.removeAttribute('data-pre');
    app.innerHTML=fallback('Post not found','');
    return;
  }
  app.removeAttribute('data-pre');
if(!isPreview)countArticleView(p);
const liked=lk('fieldnotes:liked').includes(p.id),sv=lk('fieldnotes:saved').includes(p.id);
seo(p.title+' — '+S.set.title,(p.meta||p.excerpt||'').slice(0,160),p.img);ld({'@context':'https://schema.org','@type':'BlogPosting',headline:p.title,description:(p.meta||p.excerpt||'').slice(0,160),image:p.img?[p.img]:undefined,datePublished:new Date(p.date).toISOString(),author:{'@type':'Person',name:S.set.author},publisher:{'@type':'Organization',name:S.set.title,logo:S.set.logo?{'@type':'ImageObject',url:S.set.logo}:undefined},mainEntityOfPage:location.origin+location.pathname.replace(/\/?$/,'/'),keywords:(p.tags||[]).join(', ')});
const articleAd=articleAds(p);
app.innerHTML=`<div id="prog"></div>`+head()+`<main class="wrap"><div class="article-layout"><article class="art reading"><button class="btn back sm" data-act="nav" data-v="home">← All posts</button><div class="meta" style="margin-top:14px">${p.cat?`<span>${esc(p.cat)}</span>`:''}<span>${fmt(p.date)}</span><span>${rt(p)} min read</span><span data-article-views="${esc(p.id)}">${p.views||0} views</span></div>${breakingBadge(p)}<h1>${esc(p.title)}</h1><div class="meta">By ${esc(S.set.author)}</div><div class="cover" role="img" aria-label="${esc(p.title)}" style="background:${cov(p)}"></div><div class="prose">${md(p.body)}</div><div style="margin-top:24px">${p.tags.filter(publicTag).map(t=>`<span class="tag" data-act="tag" data-v="${esc(t)}">#${esc(t)}</span>`).join('')}</div>
<div class="acts"><button type="button" class="btn ${liked?'pri':''}" data-act="like" data-id="${p.id}" aria-label="Like">${IC.heart}<span>${p.likes}</span></button>${ib('save','',p.id,'Save for later','mark',sv?'pri':'')}${ib('copy','','','Copy link','link')}${navigator.share?ib('sh','native',p.id,'Share','share'):''}${ib('sh','wa',p.id,'Share on WhatsApp','wa','wa')}${ib('sh','tg',p.id,'Share on Telegram','tg','tg')}${ib('sh','fb',p.id,'Share on Facebook','fb','fb')}${ib('sh','x',p.id,'Share on X','x')}${ib('sh','li',p.id,'Share on LinkedIn','li','li')}</div>
<section id="comments" class="discussion" aria-labelledby="comments-title">${commentSection(p)}</section>
</article>${articleAd? `<aside class="article-rail" aria-label="Advertisements">${articleAd}</aside>`:''}</div>${keepReading(p.id)}${adHtml('bottom')}</main>`+foot();scrollTo(0,0);pv({post_id:p.id});readStart(p.id);initG();startKeepReading();loadComments(p.id).then(()=>{
  const section=$('#comments');
  if(isCurrent()&&section)renderThreads(section,p);
})}
function keepReading(currentId){
  const posts=vis().filter(post=>post.id!==currentId);
  if(!posts.length)return '';
  const controls=posts.length>1?`<div class="reading-controls"><span class="meta" data-reading-position>1 of ${posts.length}</span></div>`:'';
  return `<section class="keep-reading" aria-labelledby="keep-reading-title"><div class="reading-heading"><h2 id="keep-reading-title">Keep reading</h2>${controls}</div><div class="reading-track" ${controls?'tabindex="0" aria-label="Latest posts. Scroll sideways to browse."':''}>${posts.map(post=>card(post,true)).join('')}</div></section>`;
}
let stopKeepReading=()=>{};
function startKeepReading(){
  stopKeepReading();
  const section=$('.keep-reading'),track=section?.querySelector('.reading-track'),status=section?.querySelector('[data-reading-position]');
  if(!track||!status)return;
  const count=track.children.length;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false,timer,frame=0,touching=false;
  const getIndex=()=>Math.max(0,Math.min(count-1,Math.round(track.scrollLeft/Math.max(1,track.clientWidth))));
  const update=()=>{status.textContent=(getIndex()+1)+' of '+count};
  const reset=()=>{
    clearInterval(timer);
    if(!visible||motion.matches)return;
    timer=setInterval(()=>{
      if(document.hidden||touching||track.matches(':focus-within'))return;
      const next=(getIndex()+1)%count;
      if(!next){track.scrollLeft=0;return}
      const start=track.scrollLeft,distance=next*track.clientWidth-start,started=performance.now();
      track.classList.add('moving');
      const move=now=>{
        const t=Math.min(1,(now-started)/850);
        track.scrollLeft=start+distance*(t*t*(3-2*t));
        if(t<1)frame=requestAnimationFrame(move);
        else track.classList.remove('moving');
      };
      frame=requestAnimationFrame(move);
    },4000);
  };
  const stopMotion=()=>{cancelAnimationFrame(frame);track.classList.remove('moving')};
  track.addEventListener('pointerdown',()=>{touching=true;stopMotion()},{passive:true});
  const release=()=>{touching=false;reset()};
  track.addEventListener('pointercancel',release,{passive:true});
  track.addEventListener('scroll',update,{passive:true});
  addEventListener('pointerup',release,{passive:true});
  const observer=new IntersectionObserver(entries=>{visible=entries.some(entry=>entry.isIntersecting);reset()},{threshold:.25});
  observer.observe(section);
  stopKeepReading=()=>{observer.disconnect();removeEventListener('pointerup',release);clearInterval(timer);stopMotion();stopKeepReading=()=>{}};
}
function about(){app.innerHTML=head()+`<main class="wrap"><div class="art"><h1>About</h1><div class="cover" style="background:${cov({cover:0})};aspect-ratio:21/9"></div><div class="prose"><p><b>${esc(S.set.author)}</b></p><p>${esc(S.set.bio)}</p><p>${esc(S.set.tagline)}</p></div></div></main>`+foot()}
/* ADMIN */
const pend=()=>S.comments.filter(c=>!c.ok).length;
function adm(){const previousScroll=$('.adm .side')?.scrollLeft||0;const T=[['dash','Dashboard'],['posts','Posts'],['edit','Write'],['com','Comments'],['cats','Categories'],['ads','Ads'],['deals','Deals'],['pages','Pages'],['set','Settings']];
app.innerHTML=`<header class="top"><div class="wrap"><span class="logo">Admin</span><nav><button data-act="nav" data-v="home">View site</button><button data-act="logout">Sign out</button><button data-act="theme" aria-label="Switch light or dark mode" title="Switch light or dark mode"></button></nav></div></header><main class="wrap adm"><aside class="side" aria-label="Admin sections">${T.map(([k,l])=>`<button class="${A.tab===k?'on':''}" ${A.tab===k?'aria-current="true"':''} data-act="tab" data-v="${k}">${l}${k==='com'&&pend()?`<span class="badge">${pend()}</span>`:''}</button>`).join('')}</aside><section>${A.tab==='dash'?dash():A.tab==='posts'?posts():A.tab==='edit'?editor():A.tab==='com'?coms():A.tab==='cats'?cats():A.tab==='ads'?ads():A.tab==='deals'?dealsAdm():A.tab==='pages'?pagesAdm():sets()}</section></main>`;
const tabs=$('.adm .side'),selected=tabs.querySelector('.on');
tabs.scrollLeft=previousScroll;
if(selected&&tabs.scrollWidth>tabs.clientWidth){
  const area=tabs.getBoundingClientRect(),item=selected.getBoundingClientRect();
  if(item.right>area.right)tabs.scrollLeft+=item.right-area.right;
  else if(item.left<area.left)tabs.scrollLeft-=area.left-item.left;
}
if(A.tab==='posts'){ptable();refreshAdminViews()}}
function dash(){setTimeout(loadDash,0);const P=S.posts;return`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Dashboard</h2><div class="row">${[7,30,90].map(n=>`<button class="chip ${(H.dp||30)===n?'on':''}" data-act="dp" data-v="${n}">${n} days</button>`).join('')}</div></div><p class="meta mini">${[[P.length,'posts'],[P.filter(p=>p.status==='published').length,'published'],[P.filter(p=>p.status==='draft').length,'drafts'],[S.comments.length,'comments'],[S.ads.filter(a=>a.on).length,'live ads'],[S.deals.reduce((n,d)=>n+(d.clicks||0),0),'deal clicks']].map(([n,l])=>`<b>${n}</b> ${l}`).join(' · ')}</p><div id="dash"><p class="meta">Loading numbers…</p></div>`}
function posts(){return`<div class="row" style="justify-content:space-between"><h2>Posts</h2><button class="btn pri" data-act="new">New post</button></div><div class="row"><input id="pq" placeholder="Search posts" value="${esc(A.pq)}" style="flex:1;min-width:160px" aria-label="Search posts"><select id="pf" aria-label="Status"><option value="">All statuses</option><option>published</option><option>draft</option><option>scheduled</option></select></div><div class="panel tw" style="margin-top:14px" id="pt"></div>`}
function ptable(){$('#pf').value=A.pf;const q=A.pq.toLowerCase(),v=S.posts.filter(p=>(!A.pf||p.status===A.pf)&&(!q||p.title.toLowerCase().includes(q))).sort((a,b)=>b.date-a.date);
$('#pt').innerHTML=v.length?`<table class="post-table"><thead><tr><th scope="col">Title</th><th scope="col">Status</th><th scope="col">Category</th><th scope="col">Views</th><th scope="col">Date</th><th scope="col">Actions</th></tr></thead><tbody>${v.map(p=>`<tr><td class="post-title"><b>${p.featured?'★ ':''}${esc(p.title)}</b></td><td class="post-status"><span class="st ${p.status}">${p.status}</span></td><td><span class="post-field">Category</span>${esc(p.cat||'Uncategorized')}</td><td><span class="post-field">Views</span>${p.views}</td><td><span class="post-field">Date</span>${fmt(p.date)}</td><td class="post-actions"><div class="row"><button class="btn sm" data-act="ed" data-id="${p.id}">Edit</button><button class="btn sm" data-act="vw" data-id="${p.id}">View</button><button class="btn sm" data-act="ft" data-id="${p.id}">${p.featured?'Unfeature':'Feature'}</button><button class="btn sm" data-act="pub" data-id="${p.id}">${p.status==='published'?'Unpublish':'Publish'}</button><button class="btn sm" data-act="dup" data-id="${p.id}">Duplicate</button><button class="btn sm bad" data-act="del" data-id="${p.id}">Delete</button></div></td></tr>`).join('')}</tbody></table>`:'<p class="empty">No posts match. Create one with New post.</p>'}
const dl=ms=>new Date(ms-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16);
function blank(){return{id:null,title:'',slug:'',excerpt:'',body:'',cat:S.cats[0]||'',tags:'',date:dl(Date.now()),featured:false,cover:0,img:'',meta:''}}
function bodyPlacement(){
  const field=$('#body');
  return field&&{draft:A.d,source:field.value,start:field.selectionStart,end:field.selectionEnd};
}
function editBody(text,block=false,placement=bodyPlacement()){
  if(!placement||A.d!==placement.draft)return;
  const field=$('#body'),draft=placement.draft;
  const unchanged=draft.body===placement.source;
  const start=unchanged?placement.start:field?.selectionStart??draft.body.length;
  const end=unchanged?placement.end:field?.selectionEnd??start;
  if(block)text='\n\n'+text+'\n\n';
  draft.body=draft.body.slice(0,start)+text+draft.body.slice(end);
  if(field){field.value=draft.body;field.focus();field.setSelectionRange(start+text.length,start+text.length)}
}
async function fetchLinkPreview(url,label){
  const card={url:url.href,title:label};
  const request=new AbortController(),timeout=setTimeout(()=>request.abort(),4500);
  try{
    const response=await fetch('https://api.microlink.io/?url='+encodeURIComponent(url.href),{signal:request.signal});
    if(response.ok){
      const {data}=await response.json();
      if(data)Object.assign(card,{title:label||String(data.title||'').slice(0,180),description:String(data.description||'').slice(0,250),image:httpUrl(data.image?.url)?.href,video:httpUrl(data.video?.url)?.href});
    }
  }catch(e){}finally{clearTimeout(timeout)}
  return card;
}
const previewMarkdown=card=>'[[link:'+encodeURIComponent(JSON.stringify(card))+']]';
async function insertLinkPreview(url,label){
  const placement=bodyPlacement();if(!placement)return;
  toast('Fetching link preview…');
  editBody(previewMarkdown(await fetchLinkPreview(url,label)),true,placement);
}
document.addEventListener('paste',event=>{
  if(!event.target.matches('#body[data-f=body]'))return;
  const text=event.clipboardData?.getData('text/plain').trim();
  const url=text&&!/\s/.test(text)?httpUrl(text):null;
  if(!url)return;
  const placement=bodyPlacement();
  const {source,start,end,draft}=placement;
  const before=source.slice(0,start),after=source.slice(end);
  if((before.split('\n').pop()||'').trim()||(after.split('\n')[0]||'').trim())return;
  event.preventDefault();
  editBody(url.href,true,placement);
  const pasted=draft.body;
  fetchLinkPreview(url,'').then(card=>{
    if(A.d!==draft||draft.body!==pasted||!(card.title||card.image||card.video))return;
    const replacement='\n\n'+previewMarkdown(card)+'\n\n';
    draft.body=before+replacement+after;
    const field=$('#body');
    if(!field)return;
    const insertionEnd=start+url.href.length+4,delta=replacement.length-(insertionEnd-start);
    const adjust=offset=>offset>=insertionEnd?offset+delta:offset>start?start+replacement.length:offset;
    const from=adjust(field.selectionStart),to=adjust(field.selectionEnd);
    field.value=draft.body;field.setSelectionRange(from,to);
  });
});
function editor(){const d=A.d||(A.d=blank());
const tb=[['B','**|**'],['I','*|*'],['H2','\n## |'],['H3','\n### |'],['Quote','\n> |'],['List','\n- |'],['Code','`|`'],['Rule','\n---\n|'],['Deal','\n[[deal:|]]\n']];
return`<div class="row" style="justify-content:space-between"><h2>${d.id?'Edit post':'Write a post'}</h2><div class="row"><button class="btn" data-act="prev">${A.prev?'Edit':'Preview'}</button><button class="btn" data-act="sv" data-v="draft">Save draft</button><button class="btn pri" data-act="sv" data-v="published">${d.id?'Update & publish':'Publish'}</button></div></div>
<div class="fm"><p class="meta post-save-status" role="status" data-post-save-status></p><label>Title<input data-f="title" value="${esc(d.title)}" placeholder="A clear, specific title"></label><div class="row"><label style="flex:1;min-width:200px">URL slug<input data-f="slug" value="${esc(d.slug)}" placeholder="auto-from-title"></label><label>Category<select data-f="cat">${S.cats.map(c=>`<option ${c===d.cat?'selected':''}>${esc(c)}</option>`).join('')}</select></label><label>Publish date<input type="datetime-local" data-f="date" value="${d.date}"></label></div>
<label>Article font<select data-f="font">${Object.entries(ARTICLE_FONTS).map(([key,label])=>`<option value="${key}" ${(d.font||'jakarta')===key?'selected':''}>${label}</option>`).join('')}</select></label><label>Excerpt<textarea data-f="excerpt" rows="2">${esc(d.excerpt)}</textarea></label>
${A.prev?`<div class="panel prose font-${d.font||'jakarta'}">${md(d.body)||'Nothing to preview yet.'}</div>`:`<div><label>Content (Markdown)</label><div class="tb">${tb.map(([l,v])=>`<button class="btn sm" data-act="mdb" data-v="${esc(v)}">${l}</button>`).join('')}<label class="btn sm editor-upload">Insert image<input type="file" accept="image/*" data-bodyimg hidden></label><button class="btn sm" type="button" data-act="addlink">Add link</button></div><textarea id="body" data-f="body" rows="16">${esc(d.body)}</textarea></div>`}
<label>Tags (comma separated)<input data-f="tags" value="${esc(d.tags)}"></label><label>SEO description<input data-f="meta" maxlength="160" value="${esc(d.meta)}"></label>
<div><label>Cover image <span class="meta">(optional)</span></label><div class="sw"><label class="btn sm editor-upload">${d.img?'Replace image':'Upload image'}<input type="file" accept="image/*" data-up hidden></label>${d.img?`<img class="editor-cover-preview" src="${esc(d.img)}" alt="Current cover image"><button type="button" class="btn sm" data-act="cvx">Remove image</button>`:''}</div></div>
<label class="row"><input type="checkbox" style="width:auto" data-f="featured" ${d.featured?'checked':''}> Feature on home page</label><label class="row"><input type="checkbox" style="width:auto" data-f="breaking" ${d.breaking?'checked':''}> Breaking news <small class="meta">Use for urgent, time-sensitive posts.</small></label></div>`}
function coms(){const L=[...S.comments].sort((a,b)=>b.date-a.date);return`<h2>Comments</h2><div class="panel">${L.map(c=>`<div class="cm"><b>${esc(c.name)}</b> on ${esc(S.posts.find(p=>p.id===c.post)?.title||'deleted post')} · <span class="st ${c.ok?'published':''}">${c.ok?'approved':'pending'}</span><div>${esc(c.text)}</div><div class="row" style="margin-top:8px">${c.ok?'':`<button class="btn sm" data-act="ap" data-id="${c.id}">Approve</button>`}<button class="btn sm bad" data-act="dc" data-id="${c.id}">Delete</button></div></div>`).join('')||'<p class="empty">No comments yet.</p>'}</div>`}
function cats(){return`<h2>Categories</h2><form class="row" data-form="cat"><input name="c" required placeholder="New category" style="max-width:260px"><button class="btn pri">Add</button></form><div class="panel" style="margin-top:14px">${S.cats.map((c,i)=>`<div class="row cm" style="justify-content:space-between"><span><b>${esc(c)}</b> <span class="meta" style="display:inline">${S.posts.filter(p=>p.cat===c).length} posts</span></span><span class="row"><button class="btn sm" data-act="rc" data-v="${i}">Rename</button><button class="btn sm bad" data-act="dcat" data-v="${i}">Delete</button></span></div>`).join('')}</div>`}
function ads(){const sl=[['carousel','Carousel slide'],['feed','Between posts'],['article','Article sidebar (AdSense only)'],['bottom','Page bottom (home, posts and About)']];return`<div class="row" style="justify-content:space-between"><h2>Ads</h2><span class="row"><button class="btn" data-act="adadd">Add ad</button><button class="btn pri" data-act="adadd" data-v="article">Add sidebar AdSense ad</button></span></div><p class="meta">Use responsive Google display units in the Article sidebar. Short posts allow one unit and longer posts allow up to three. The sidebar sits beside the article on desktop and below it on narrower screens. Carousel slides are for direct ads.</p>${S.ads.map(a=>`<div class="panel fm" style="margin-bottom:14px"><div class="row" style="justify-content:space-between"><label class="row"><input type="checkbox" style="width:auto" data-af="on" data-id="${a.id}" ${a.on?'checked':''}> Show this ad</label><button class="btn sm bad" data-act="addel" data-id="${a.id}">Delete</button></div><label>Placement<select data-af="slot" data-id="${a.id}" style="width:100%">${sl.filter(([key])=>allowedAdPlacement(a.type,key)||a.slot===key).map(([k,l])=>`<option value="${k}" ${a.slot===k?'selected':''}${allowedAdPlacement(a.type,k)?'':' disabled'}>${l}${allowedAdPlacement(a.type,k)?'':' — unavailable for this ad type'}</option>`).join('')}</select></label>${allowedAdPlacement(a.type,a.slot)?'':'<p class="meta" role="status">This ad is hidden from visitors. Choose a placement supported by its type to display it.</p>'}<label>Type<select data-af="type" data-id="${a.id}" style="width:100%"><option value="own" ${a.type!=='google'?'selected':''}>Own sponsor ad</option><option value="google" ${a.type==='google'?'selected':''}>Google AdSense unit</option></select></label>${a.type==='google'?`<label>AdSense ad unit ID (numbers only)<input data-af="unit" data-id="${a.id}" value="${esc(a.unit||'')}" placeholder="1234567890"></label><p class="meta">Add your publisher ID in Settings and use an approved AdSense site.</p>`:''}<div class="fm" style="margin:0;display:${a.type==='google'?'none':'grid'}"><label>Headline<input data-af="title" data-id="${a.id}" value="${esc(a.title)}"></label><label>Text<input data-af="text" data-id="${a.id}" value="${esc(a.text)}"></label><label>Link<input data-af="link" data-id="${a.id}" value="${esc(a.link)}" placeholder="https://"></label><div class="row"><label class="btn sm" style="cursor:pointer">${a.img?'Replace image':'Upload banner image'}<input type="file" accept="image/*" data-aup="${a.id}" hidden></label>${a.img?`<button class="btn sm" data-act="adrm" data-id="${a.id}">Remove image</button>`:''}</div>${a.slot==='carousel'?`<div class="row"><label class="btn sm" style="cursor:pointer">${a.video?'Replace video':'Upload video'}<input type="file" accept="video/mp4,video/webm" data-vup="${a.id}" hidden></label>${a.video?`<button class="btn sm" data-act="vrm" data-id="${a.id}">Remove video</button>`:''}<small class="meta">MP4 or WebM, up to 50 MB. Short clips load fastest.</small></div><label>Slide label (leave empty for none)<input data-af="label" data-id="${a.id}" value="${esc(a.label==null?'Advertisement':a.label)}"></label>`:''}</div></div>`).join('')||'<p class="empty">No ads yet. Add one.</p>'}`}
function sets(){const s=S.set;setTimeout(loadMfa,0);return`<h2>Settings</h2><div class="panel fm"><label>Site title<input data-s="title" value="${esc(s.title)}"></label><label>Tagline<input data-s="tagline" value="${esc(s.tagline)}"></label><label>Author name<input data-s="author" value="${esc(s.author)}"></label><label>Author bio<textarea data-s="bio" rows="3">${esc(s.bio)}</textarea></label><label>Google AdSense publisher ID<input data-s="adsense" value="${esc(s.adsense||'')}" placeholder="ca-pub-1234567890123456"></label><label class="row"><input type="checkbox" style="width:auto" data-s="ph" ${s.ph===false?'':'checked'}> Show “Your ad here” in empty ad spots</label><label class="row"><input type="checkbox" style="width:auto" data-s="carousel" ${s.carousel===false?'':'checked'}> Show homepage carousel</label></div>
<div class="panel fm" id="mfa" style="margin-top:14px"><label>Two-step login</label><p class="meta">Loading…</p></div>
<div class="panel fm branding-panel">
  <h3>Site logo</h3><p class="meta">Shown in the site header and when people share the homepage.</p>
  <div class="row">${s.logo?`<img class="site-brand" src="${esc(s.logo)}" alt="Current site logo">`:''}<label class="btn sm editor-upload">Upload logo<input type="file" accept="image/*" data-lup hidden></label>${s.logo?'<button class="btn sm" data-act="lrm">Reset logo</button>':''}</div>
  <h3>App icon</h3><p class="meta">Used in the browser tab and for new installations. A square image works best.</p>
  <div class="row">${s.icons?`<img class="icon-preview" src="${esc(s.icons[192])}" alt="Current app icon">`:''}<label class="btn sm editor-upload">Upload app icon<input type="file" accept="image/*" data-iconup hidden></label>${s.icons?'<button class="btn sm" data-act="iconreset">Use default icon</button>':''}</div>
</div><div class="panel row" style="margin-top:14px"><button class="btn" data-act="logout">Sign out</button></div><p class="meta">Everything you change here is saved to your database.</p>`}
/* ROUTER */
let CS={};function route(){stopKeepReading();clearInterval(CS.t);readEnd();ADSEEN.clear();const h=routePath();if(!h.startsWith('/post/')){articleRequest++;app.removeAttribute('data-pre')}seo(S.set.tagline?S.set.title+' — '+S.set.tagline.slice(0,60):S.set.title,S.set.tagline||'',null);ld({'@context':'https://schema.org','@type':'WebSite',name:S.set.title,url:location.origin+BASE+'/',description:S.set.tagline||''});applyLogo();
const pg=S.pages.find(p=>'/'+p.slug===h&&(p.pub||ADMIN));if(h==='/admin')admin();else if(h==='/deals')dealsView();else if(pg)pageView(pg);else if(h==='/about')about();else if(h==='/privacy')privacy();else if(h.startsWith('/post/'))post(h.slice(6));else home();A.preview=false;if(h!=='/admin'&&!h.startsWith('/post/'))pv({});initG()}
addEventListener('popstate',route);
addEventListener('scroll',()=>{const b=$('#prog');if(b){const m=document.documentElement.scrollHeight-innerHeight;b.style.width=(m>0?scrollY/m*100:0)+'%'}});
/* EVENTS */
document.addEventListener('input',e=>{const t=e.target;
if(t.id==='q'){H.q=t.value;list()}else if(t.id==='pq'){A.pq=t.value;ptable()}
else if(t.dataset.f&&A.d){A.d[t.dataset.f]=t.type==='checkbox'?t.checked:t.value;if(t.dataset.f==='title'&&!A.d.id&&!A.d.slugEdited){A.d.slug=shortPostSlug(t.value);const s=$('[data-f=slug]');if(s)s.value=A.d.slug}if(t.dataset.f==='slug')A.d.slugEdited=true}
else if(t.dataset.s){S.set[t.dataset.s]=t.type==='checkbox'?t.checked:t.value;save()}
else if(t.dataset.pf||t.dataset.df){const isP=!!t.dataset.pf,k=t.dataset.pf||t.dataset.df,o=(isP?S.pages:S.deals).find(x=>x.id===t.dataset.id);if(o){const old=o.title,previousLink=o.link;o[k]=t.type==='checkbox'?t.checked:t.value;if(k==='title'&&o.title.trim()&&(!o.slug||o.slug===slugify(old)||o.slug.startsWith(isP?'new-page':'new-deal-'))){const candidate=slugify(o.title);if(isP||!S.deals.some(deal=>deal!==o&&deal.slug===candidate))o.slug=candidate;const si=document.querySelector((isP?'[data-pf=slug]':'[data-df=slug]')+'[data-id="'+o.id+'"]');if(si)si.value=o.slug}
if(!isP&&k==='link'){
  if(o.img&&importedDealImage(o.img)&&!o.imageLink)o.imageLink=httpUrl(previousLink)?.href;
  clearTimeout(dealImageTimers.get(o.id));
  dealImageTimers.set(o.id,setTimeout(()=>dealMeta(o.id,t.value),700));
}
if(!isP)showDealSave(o);save()}}
else if(t.dataset.af){const a=S.ads.find(x=>x.id===t.dataset.id);a[t.dataset.af]=t.type==='checkbox'?t.checked:t.value;save();if(t.dataset.af==='type'||t.dataset.af==='slot')adm()}});
document.addEventListener('change',e=>{const t=e.target;
if(t.id==='sort'){H.sort=t.value;list()}else if(t.id==='pf'){A.pf=t.value;ptable()}
else if(t.dataset.df==='link'){clearTimeout(dealImageTimers.get(t.dataset.id));dealMeta(t.dataset.id,t.value)}
else if(t.dataset.pimg&&t.files[0]){const id=t.dataset.pimg;toast('Uploading…');upImg(t.files[0]).then(u=>{const p=S.pages.find(x=>x.id===id);p.body=(p.body||'')+'\n\n![]('+u+')\n';save();adm()}).catch(()=>toast('Upload failed'))}
else if(t.dataset.vup&&t.files[0]){const id=t.dataset.vup;toast('Uploading video…');upVideo(t.files[0]).then(u=>{S.ads.find(x=>x.id===id).video=u;save();adm()}).catch(e=>toast(e.message==='big'?'That video is over 50 MB':'Video upload failed'))}
else if('bodyimg' in t.dataset&&t.files[0]){
  const file=t.files[0],placement=bodyPlacement();t.value='';if(!placement)return;
  toast('Uploading image…');upImg(file).then(url=>{
    const alt=file.name.replace(/\.[^.]+$/,'').replace(/[\[\]\r\n]/g,' ');
    editBody('!['+alt+']('+url+')',true,placement);
  }).catch(()=>toast('Could not upload image'));
}
else if('iconup' in t.dataset&&t.files[0]){
  const input=t;input.disabled=true;toast('Uploading app icon…');
  uploadAppIcons(t.files[0]).then(icons=>{S.set.icons=icons;save();applyLogo();adm()}).catch(()=>toast('Could not upload app icon')).finally(()=>input.disabled=false);
}
else if('lup' in t.dataset&&t.files[0]){toast('Uploading…');upImg(t.files[0]).then(u=>{S.set.logo=u;save();adm()}).catch(()=>toast('Upload failed'))}
else if(t.dataset.dfile&&t.files[0]){
  const id=t.dataset.dfile,d=S.deals.find(item=>item.id===id);if(!d)return;
  clearTimeout(dealImageTimers.get(id));
  const ticket=beginDealImage(d,'Uploading image…'),file=t.files[0];d.imageUploading=ticket;t.value='';
  upImg(file).then(url=>{
    if(!currentDealImage(d,ticket))return;
    d.img=url;save();updateDealImage(d,'Uploaded image');
  }).catch(()=>{if(currentDealImage(d,ticket))updateDealImage(d,'Upload failed. Please try again.')}).finally(()=>{if(d.imageUploading===ticket)d.imageUploading=null});
}
else if(t.dataset.aup&&t.files[0]){const id=t.dataset.aup;toast('Uploading…');upImg(t.files[0]).then(u=>{S.ads.find(x=>x.id===id).img=u;save();adm()}).catch(()=>toast('Upload failed'))}
else if('up' in t.dataset&&t.files[0]){toast('Uploading…');upImg(t.files[0]).then(u=>{A.d.img=u;adm()}).catch(()=>toast('Upload failed'))}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,k=f.dataset.form,v=n=>f.elements[n]?.value.trim();
if(k==='login'){const b=f.querySelector('button');b.disabled=true;sb.auth.signInWithPassword({email:f.elements.e.value.trim(),password:f.elements.p.value}).then(async({error})=>{if(error){b.disabled=false;return toast('Wrong email or password')}if(!(await mfaGate())){b.disabled=false;return}if(!(await isAdmin())){await sb.auth.signOut();b.disabled=false;return toast('This account is not an admin')}ADMIN=true;await loadAll();SNAP=snapOf();adm()})}
if(k==='mfa'){const b=f.querySelector('button');b.disabled=true;(async()=>{try{const fl=await dbq(sb.auth.mfa.listFactors()),fac=(fl.totp||[]).find(x=>x.status==='verified');const {error}=await sb.auth.mfa.challengeAndVerify({factorId:fac.id,code:f.elements.c.value.trim()});if(error){b.disabled=false;return toast('That code did not work')}if(!(await isAdmin())){await sb.auth.signOut();return toast('This account is not an admin')}ADMIN=true;await loadAll();SNAP=snapOf();adm()}catch(e){b.disabled=false;toast('Could not verify the code')}})()}
if(k==='mfaenroll'){(async()=>{const {error}=await sb.auth.mfa.challengeAndVerify({factorId:f.dataset.fid,code:f.elements.c.value.trim()});if(error)return toast('That code did not work');toast('Two-step login is on');loadMfa()})()}
if(k==='dealimageurl'){
  const deal=S.deals.find(item=>item.id===f.dataset.id);
  const url=httpUrl(v('url'));
  if(!deal||!url||url.protocol!=='https:')return toast('Enter a direct HTTPS image URL');
  const button=f.querySelector('[type=submit]');button.disabled=true;
  const ticket=beginDealImage(deal,'Checking image address…');
  checkDirectDealImage(url.href).then(()=>{
    if(!currentDealImage(deal,ticket)||!f.isConnected)return;
    url.hash='noxtez-manual-image';
    deal.img=url.href;save();updateDealImage(deal,'Image saved from the direct URL');
    f.closest('#modal')?.remove();
  }).catch(()=>{if(currentDealImage(deal,ticket)){updateDealImage(deal,'The image URL did not load');if(f.isConnected)toast('That address did not load an image')}})
  .finally(()=>button.disabled=false);
}
if(k==='editorlink'){
  const url=httpUrl(v('url'));if(!url)return toast('Add a full http or https URL');
  const label=v('label');
  const preview=f.elements.preview.checked;
  $('#modal')?.remove();
  if(preview)insertLinkPreview(url,label);
  else editBody('['+(label||url.hostname).replace(/[\[\]\r\n]/g,' ')+']('+url.href+')');
}
if(k==='reader-profile'){saveReaderProfile(f);return}
if(k==='cm'){
  if(v('contact_field')||commentSubmitting)return;
  const b=f.querySelector('[type=submit]'),id=f.dataset.id,row={post_id:id,name:commentName(),body:v('t')};
  if(!row.name){showProfile();return}
  if(!row.body||row.body.length>800)return;
  const status=f.querySelector('[data-comment-status]');
  status.textContent='';
  if(f.dataset.parent)row.parent_id=f.dataset.parent;
  b.disabled=true;commentSubmitting=true;
  submitComment(row,readProfile().avatar).then(async()=>{
    toast(S.set.moderate?'Comment submitted for review':'Comment posted');
    if(!f.isConnected)return;
    const section=f.closest('#comments');
    if(row.parent_id){
      let parent=S.comments.find(c=>c.id===row.parent_id);
      for(let i=0;parent?.parent&&i<100;i++){
        const ancestor=S.comments.find(c=>c.id===parent.parent);
        if(!ancestor)break;
        parent=ancestor;
      }
      H.open=parent?.id||row.parent_id;
    }else{f.reset();f.querySelector('.compose-fields').hidden=true}
    const reply=f.closest('.reply-editor');
    if(reply)reply.replaceChildren();
    await loadComments(id);
    const p=S.posts.find(x=>x.id===id);
    if(section.isConnected&&p)renderThreads(section,p);
  }).catch(error=>{
    console.warn('Comment submission failed', error?.code||error?.name);
    status.textContent=error?.code==='username_taken'?error.message:'Your comment wasn’t saved. Please try again. Your draft is still here.';
  }).finally(()=>{b.disabled=false;commentSubmitting=false});
}
if(k==='cat'){const c=v('c');if(S.cats.includes(c))return toast('That category already exists');S.cats.push(c);save();adm()}});
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();go('/post/'+g.dataset.go);return}
const ad=e.target.closest('[data-ad]');if(ad){const a=S.ads.find(x=>x.id===ad.dataset.ad);track('ad_click',{ref_id:ad.dataset.ad,slot:ad.dataset.slot||'carousel'});flush();if(a&&/^https?:\/\//.test(a.link))window.open(a.link,'_blank','noopener');return}
const el=e.target.closest('[data-act]');if(!el)return;const a=el.dataset.act,v=el.dataset.v,id=el.dataset.id,P=()=>S.posts.find(p=>p.id===id);
const X={
profile(){showProfile()},
commentprofile(){const c=S.comments.find(comment=>String(comment.id)===id&&comment.ok);if(c)viewProfilePhoto(c)},
clearavatar(){const form=$('[data-form=reader-profile]');if(form){form.elements.avatar.value='';form.dataset.avatar='';form.querySelector('[type=submit]').disabled=false;refreshProfilePhoto(form)}},
pickavatar(){$('[data-form=reader-profile] input[name=avatar]')?.click()},
postretry(){route()},
commentcancel(){const form=el.closest('form');const reply=form.closest('.reply-editor');if(reply){reply.replaceChildren();return}form.reset();form.querySelector('.compose-fields').hidden=true;form.querySelector('textarea').blur()},
async nav(){
if(ADMIN&&routePath()==='/admin'&&A.tab==='deals'){try{await queueSave()}catch(e){return toast('Save failed: '+(e.message||e))}}
if(v==='deals')H.dcat='';
if(v==='home'){Object.assign(H,{q:'',cat:'',tag:'',saved:false});if(routePath()==='/')storeCategory();if(location.pathname===BASE+'/'){home();scrollTo(0,0);return}}go(v==='home'?'/':'/'+v)},
secret(){window.sn=(window.sn||0)+1;clearTimeout(window.st);window.st=setTimeout(()=>window.sn=0,2000);if(window.sn>=5){window.sn=0;go('/admin')}},
cd(){slide(+v);play()},
adadd(){
  const sidebar=v==='article';
  const ad={id:uid(),type:sidebar?'google':'own',slot:sidebar?'article':'feed',title:'',text:'',link:'',img:'',on:true,cover:0};
  S.ads.unshift(ad);save();adm();
  document.querySelector('[data-af="'+(sidebar?'unit':'title')+'"][data-id="'+ad.id+'"]')?.focus();
},
addel(){ask('Delete this ad?',()=>{S.ads=S.ads.filter(a=>a.id!==id);save();adm()})},
adreset(){S.ads=seed().ads;save();adm();toast('Sample ads restored')},
adrm(){S.ads.find(a=>a.id===id).img='';save();adm()},
lrm(){S.set.logo='';save();applyLogo();adm()},
iconreset(){S.set.icons=null;save();applyLogo();adm()},
dp(){H.dp=+v;adm()},
async mfaon(){const box=document.getElementById('mfa');try{const old=((await dbq(sb.auth.mfa.listFactors())).all||[]).filter(x=>x.status!=='verified');for(const o of old)await sb.auth.mfa.unenroll({factorId:o.id});const e=await dbq(sb.auth.mfa.enroll({factorType:'totp',friendlyName:'Noxtez admin'}));box.innerHTML=`<label>Scan this with your authenticator app</label><img src="${esc(e.totp.qr_code)}" alt="QR code" style="width:180px;height:180px;background:#fff;padding:8px;border-radius:10px"><p class="meta">Or type this key: <b>${esc(e.totp.secret)}</b></p><form class="row" data-form="mfaenroll" data-fid="${e.id}"><input name="c" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" placeholder="6-digit code" required style="max-width:160px"><button class="btn pri sm">Confirm</button></form>`}catch(x){toast('Could not start the setup')}},
mfaoff(){ask('Turn off two-step login?',async()=>{const {error}=await sb.auth.mfa.unenroll({factorId:id});toast(error?'Could not turn it off':'Two-step login is off');loadMfa()},'Turn off')},
async install(){await installApp()},
async postalerts(){await togglePostAlerts()},
mute(){CS.sound=!CS.sound;const v=document.querySelectorAll('.sl')[CS.i]?.querySelector('video');if(v){v.muted=!CS.sound;v.play().catch(()=>{CS.sound=false;v.muted=true;muteUI()})}muteUI()},
tr(){const b=document.getElementById('rp-'+id);if(!b)return;b.hidden=!b.hidden;el.setAttribute('aria-expanded',String(!b.hidden));const n=Number(el.dataset.count);el.textContent=(b.hidden?'View ':'Hide ')+n+' repl'+(n>1?'ies':'y')},
vrm(){S.ads.find(a=>a.id===id).video='';save();adm()},
dlfind(){const d=S.deals.find(x=>x.id===id);dealMeta(id,d&&d.link,true)},
dlimageurl(){
  const deal=S.deals.find(item=>item.id===id);if(!deal)return;
  modal(`<h2>Use image URL</h2><form class="fm" data-form="dealimageurl" data-id="${esc(id)}"><label>Direct product image address<input name="url" type="url" placeholder="https://…" required></label><p class="meta">Use the address of the photo itself, rather than the product page.</p><div class="row"><button type="submit" class="btn pri">Save image</button><button type="button" class="btn" data-act="close">Cancel</button></div></form>`);
},
reply(){const c=S.comments.find(x=>x.id===id),box=document.getElementById('rf-'+id);if(!c||!box)return;
  if(box.firstChild){box.replaceChildren();return}
  box.innerHTML=commentForm(c.post,c);
  box.querySelector('textarea').focus();
},
async dealshare(){
  const deal=S.deals.find(item=>item.id===id),raw=deal?.link?.trim(),valid=dealLink(raw);
  if(!valid)return;
  const url=httpUrl(raw)?raw:valid.href;
  if(navigator.share){
    try{await navigator.share({title:deal.title,url});return}catch(error){if(error.name==='AbortError')return}
  }
  await copySiteLink(url,'Affiliate link copied');
},
deal(){const d=S.deals.find(x=>x.id===id);if(!d)return;track('deal_click',{ref_id:id});flush();sb.rpc('add_click',{p_id:id}).then(()=>{});const url=dealLink(d.link);if(url)window.open(url.href,'_blank','noopener,noreferrer')},
dealcat(){H.dcat=v;dealsView()},
pgadd(){S.pages.push({id:uid(),title:'New page',slug:'new-page-'+Math.random().toString(36).slice(2,5),body:'',foot:true,pub:true});save();adm()},
pgtpl(){const t=PT[v];if(S.pages.some(p=>p.slug===v))return toast('That page already exists');S.pages.push({id:uid(),title:t[0],slug:v,body:t[1],foot:true,pub:true});save();adm()},
pgdel(){ask('Delete this page?',()=>{S.pages=S.pages.filter(p=>p.id!==id);save();adm()})},
dladd(){const id=uid();S.deals.unshift({id,title:'',slug:'new-deal-'+id.slice(0,8),blurb:'',img:'',price:'',old:'',store:'',link:'',badge:'',cat:'',featured:false,on:true,clicks:0,cover:0});adm();document.querySelector('[data-df=title][data-id="'+id+'"]')?.focus()},
dldel(){ask('Delete this deal?',async()=>{
  const removed=S.deals.find(d=>d.id===id);
  S.deals=S.deals.filter(d=>d.id!==id);adm();
  try{await queueSave()}catch(e){
    if(removed&&SNAP?.deals[id]){S.deals.unshift(removed);if(routePath()==='/admin')adm()}
    toast('Could not save deals: '+e.message);
  }
})},
async dlsave(){
  const deal=S.deals.find(item=>item.id===id);if(!deal)return;
  if(!dealReady(deal)){showDealSave(deal);return toast('Enter a product name and a valid affiliate link')}
  el.disabled=true;showDealSave(deal,'Saving…');
  try{await queueSave();showDealSave(deal);toast(deal.on?'Deal published':'Deal saved')}
  catch(e){showDealSave(deal,'Could not save: '+e.message);toast('Could not save deal')}
  finally{el.disabled=false}
},
dlrm(){const d=S.deals.find(item=>item.id===id);if(!d)return;beginDealImage(d,'Image removed');d.img='';save();updateDealImage(d,'Image removed')},
async logout(){await sb.auth.signOut();location.href=BASE+'/'},
theme(){const next=document.documentElement.dataset.theme==='dark'?'light':'dark';applyTheme(next);try{localStorage.setItem(THEME_KEY,next)}catch(e){}},
cat(){H.cat=v;H.tag='';H.saved=false;storeCategory();chips();list()},saved(){H.saved=!H.saved;H.cat='';H.tag='';storeCategory();chips();list()},
tag(){H.tag=v;H.cat='';H.saved=false;go('/')},
like(){const L=lk('fieldnotes:liked'),p=P(),i=L.indexOf(id);if(i<0){L.push(id);p.likes++}else{L.splice(i,1);p.likes--}lk('fieldnotes:liked',L);sb.rpc('add_like',{p_id:id,p_delta:i<0?1:-1}).then(()=>{});el.querySelector('span').textContent=p.likes;el.classList.toggle('pri',i<0)},
save(){const L=lk('fieldnotes:saved'),i=L.indexOf(id);i<0?L.push(id):L.splice(i,1);lk('fieldnotes:saved',L);el.classList.toggle('pri',i<0);toast(i<0?'Saved for later':'Removed from saved')},
async copy(){await copySiteLink(location.href,'Link copied')},
sh(){const p=P(),u=encodeURIComponent(location.href),t=encodeURIComponent(p.title),L={wa:'https://wa.me/?text='+t+'%20'+u,tg:'https://t.me/share/url?url='+u+'&text='+t,fb:'https://www.facebook.com/sharer/sharer.php?u='+u,x:'https://twitter.com/intent/tweet?text='+t+'&url='+u,li:'https://www.linkedin.com/sharing/share-offsite/?url='+u};if(v==='native'){navigator.share({title:p.title,url:location.href}).catch(()=>{})}else window.open(L[v],'_blank','noopener')},
close(){$('#modal')?.remove()},yes(){$('#modal')?.remove();ASK&&ASK()},
tab(){A.tab=v;if(v!=='edit'){A.d=null;A.prev=false}adm()},new(){A.d=blank();A.prev=false;A.tab='edit';adm()},
ed(){const p=P();A.d={...p,tags:p.tags.filter(publicTag).join(', '),breaking:isBreaking(p),font:articleFont(p),date:dl(p.date),meta:p.meta||'',slugEdited:true};A.prev=false;A.tab='edit';adm()},
vw(){A.preview=true;go('/post/'+P().slug)},
ft(){const p=P();p.featured=!p.featured;if(p.featured)S.posts.forEach(x=>{if(x!==p)x.featured=false});save();adm();toast(p.featured?'Featured':'Unfeatured')},
pub(){const p=P();p.status=p.status==='published'?'draft':'published';save();adm();toast(p.status==='published'?'Published':'Unpublished')},
dup(){const p=P();S.posts.push({...p,id:uid(),title:p.title+' (copy)',slug:slugify(p.slug+'-copy-'+uid().slice(0,3)),status:'draft',featured:false,views:0,likes:0,date:Date.now()});save();adm();toast('Duplicated as draft')},
del(){ask('Delete this post and its comments? This cannot be undone.',()=>{S.posts=S.posts.filter(p=>p.id!==id);S.comments=S.comments.filter(c=>c.post!==id);save();adm();toast('Deleted')})},
prev(){A.prev=!A.prev;adm()},cvx(){A.d.img='';adm()},
addlink(){const t=$('#body');if(!t)return;const selection=t.value.slice(t.selectionStart,t.selectionEnd);modal(`<h2>Add link</h2><form class="fm" data-form="editorlink"><label>URL<input name="url" type="url" placeholder="https://…" required></label><label>Link text<input name="label" value="${esc(selection)}"></label><label><input name="preview" type="checkbox" checked> Show a preview card</label><div class="row"><button type="submit" class="btn pri">Insert link</button><button type="button" class="btn" data-act="close">Cancel</button></div></form>`);$('#modal [name=url]')?.focus()},
mdb(){const t=$('#body'),[a,b]=v.split('|'),s=t.selectionStart,e2=t.selectionEnd,sel=t.value.slice(s,e2);t.setRangeText(a+sel+b,s,e2,'end');A.d.body=t.value;t.focus()},
async sv(){const d=A.d;if(!d||d.saving)return;const t=(d.title||'').trim();if(!t)return toast('Add a title first');const baseSlug=slugify(d.slug||shortPostSlug(t));let slug=baseSlug;
if(!d.id&&!d.slugEdited){for(let suffix=2;S.posts.some(p=>p.slug===slug);suffix++)slug=baseSlug+'-'+suffix}
if(S.posts.some(p=>p.slug===slug&&p.id!==d.id))return toast('That URL slug is already used');
let date=new Date(d.date).getTime()||Date.now(),st=v;if(v==='published'&&date>Date.now()+6e4)st='scheduled';
const o={title:t,slug,excerpt:(d.excerpt||'').trim()||d.body.replace(/\[\[(?:link|deal):[^\]]+\]\]|!\[[^\]]*\]\([^\s)]+\)/g,'').trim().slice(0,140),body:d.body,cat:d.cat,tags:[...new Set(String(d.tags).split(',').map(x=>x.trim()).filter(x=>x&&publicTag(x)).concat(d.breaking?[BREAKING_TAG]:[], d.font&&d.font!=='jakarta'&&Object.hasOwn(ARTICLE_FONTS,d.font)?[FONT_TAG+d.font]:[]))],status:st,date,featured:d.featured,cover:d.cover,img:d.img,meta:d.meta};
const status=$('[data-post-save-status]');
d.saving=true;
const buttons=[...document.querySelectorAll('[data-act=sv]')];
buttons.forEach(button=>button.disabled=true);
if(status)status.textContent='Saving…';
try{
  const result=await persistEditorPost(d,o);
  if(A.d!==d)return;
  A.d=null;A.tab='posts';adm();
  toast(result.featureError?'Post saved. Previous featured posts could not be cleared.':st==='scheduled'?'Scheduled':st==='published'?'Published':'Draft saved');
}catch(error){
  const message='Post could not be saved. '+(error.message||'Please try again.');
  if(status?.isConnected)status.textContent=message;
  else toast(message);
}finally{
  d.saving=false;
  buttons.forEach(button=>button.disabled=false);
}},
ap(){S.comments.find(c=>c.id===id).ok=true;save();adm()},dc(){ask('Delete this comment?',()=>{S.comments=S.comments.filter(c=>c.id!==id);save();adm()})},
rc(){const o=S.cats[v];modal(`<p>Rename “${esc(o)}”</p><input id="rn" value="${esc(o)}"><div class="row" style="margin-top:12px"><button class="btn pri" data-act="rcs" data-v="${v}">Save</button><button class="btn" data-act="close">Cancel</button></div>`)},
rcs(){const n=$('#rn').value.trim(),o=S.cats[v];if(!n)return;S.posts.forEach(p=>{if(p.cat===o)p.cat=n});S.cats[v]=n;save();$('#modal').remove();adm()},
dcat(){const o=S.cats[v];ask(`Delete “${o}”? Its posts move to the first remaining category.`,()=>{S.cats.splice(v,1);const f=S.cats[0]||'Uncategorized';if(!S.cats.length)S.cats.push(f);S.posts.forEach(p=>{if(p.cat===o)p.cat=f});save();adm()})},
ds(){S.subs=S.subs.filter(s=>s.id!==id);save();adm()},
exs(){modal(`<h3>Subscribers CSV</h3><textarea readonly onfocus="this.select()">${esc('email,date\n'+S.subs.map(s=>s.email+','+new Date(s.date).toISOString()).join('\n'))}</textarea><p class="meta">Select all and copy.</p><button class="btn" data-act="close">Done</button>`)},
exj(){modal(`<h3>Backup</h3><textarea readonly onfocus="this.select()">${esc(JSON.stringify(S))}</textarea><p class="meta">Select all and copy to keep a backup.</p><button class="btn" data-act="close">Done</button>`)},
imj(){modal(`<h3>Import backup</h3><textarea id="imp" placeholder="Paste backup JSON"></textarea><div class="row" style="margin-top:12px"><button class="btn pri" data-act="imp">Import</button><button class="btn" data-act="close">Cancel</button></div>`)},
imp(){try{const j=JSON.parse($('#imp').value);if(!j.posts||!j.set)throw 0;S=j;S.ads=S.ads||[];save();$('#modal').remove();adm();toast('Imported')}catch(x){toast('That is not a valid backup')}},
rst(){ask('Replace everything with the demo content?',()=>{S=seed();save();adm();toast('Reset')})}};
X[a]&&X[a]()});

/* ===== logo, pages, deals ===== */
let manifestBrand='';
function applyLogo(){
  const icons=S.set.icons;
  document.querySelectorAll('link[rel=icon],link[rel=apple-touch-icon]').forEach(link=>{
    link.dataset.default=link.dataset.default||link.getAttribute('href');
    link.href=icons?.[192]||S.set.logo||link.dataset.default;
  });
  const manifest=document.querySelector('link[rel=manifest]'),worker=navigator.serviceWorker?.controller;
  if(!manifest)return;
  if(!icons){if(manifestBrand)manifest.href=BASE+'/manifest.webmanifest';manifestBrand='';return}
  if(!worker||manifestBrand===icons[192]||(!manifestBrand&&manifest.dataset.icon===icons[192]))return;
  const channel=new MessageChannel(),id=icons[192].split('/').pop();
  channel.port1.onmessage=event=>{
    channel.port1.close();
    if(event.data==='ready'&&S.set.icons?.[192]===icons[192]){
      manifest.href=BASE+'/manifest.webmanifest?brand='+encodeURIComponent(id);
      manifestBrand=icons[192];
    }
  };
  worker.postMessage({type:'branding',id,icons},[channel.port2]);
}
const fromPage=r=>({id:r.id,title:r.title,slug:r.slug,body:r.body,foot:r.in_footer,pub:r.published});
const RES=['admin','post','deals','deal'];
const pslug=p=>{const x=slugify(p.slug||p.title);return RES.includes(x)?'p-'+x:x};
const toPage=p=>({id:p.id,title:p.title||'Untitled',slug:pslug(p),body:p.body||'',in_footer:!!p.foot,published:!!p.pub});
const fromDeal=r=>({id:r.id,title:!r.link&&r.slug?.startsWith('new-deal-')&&['New deal','Untitled'].includes(r.title)?'':r.title,slug:r.slug,blurb:r.blurb,img:r.image_url||'',price:r.price,old:r.old_price,store:r.store,link:r.link,badge:r.badge,cat:r.category,featured:r.featured,on:r.active,clicks:r.clicks,cover:parseInt(r.id.slice(0,2),16)%6});
const toDeal=d=>({id:d.id,title:d.title?.trim()||'',slug:slugify(d.slug||d.title)||d.id.slice(0,8),blurb:d.blurb||'',image_url:d.img||null,price:d.price||'',old_price:d.old||'',store:d.store||'',link:dealLink(d.link)?.href||String(d.link||'').trim(),badge:d.badge||'',category:d.cat||'',featured:!!d.featured,active:!!d.on});
const DISC='Some links here are affiliate links. If you buy through them we may earn a commission at no extra cost to you.';
const PT={about:['About','## About me\n\nTell visitors who you are. Add a photo with the Add image button, and links like [My channel](https://example.com).'],contact:['Contact Us','## Get in touch\n\nWe would love to hear from you.\n\n**Email:** add-your-email@example.com\n\nWe usually reply within 2 to 3 days.'],terms:['Terms of Service','## Terms\n\nBy using this site you agree to these terms.\n\nContent is for general information only. We are not responsible for third-party sites we link to.'],'affiliate-disclosure':['Affiliate Disclosure','## Affiliate disclosure\n\nSome links on this site are affiliate links. If you buy through them we may earn a commission at no extra cost to you. This never changes our opinion or our recommendations.']};
const footLinks=()=>S.pages.filter(p=>p.foot&&p.pub&&p.slug!=='privacy').map(p=>`<button type="button" data-act="nav" data-v="${esc(p.slug)}">${esc(p.title)}</button>`).join('');
function pageView(p){seo(p.title+' — '+S.set.title,(p.body||'').replace(/[#*>`\[\]]/g,'').slice(0,150),null);app.innerHTML=head()+`<main class="wrap"><div class="art"><h1>${esc(p.title)}</h1><div class="prose">${md(p.body||'')}</div></div>${p.slug==='about'?'':adHtml('bottom')}</main>`+foot();scrollTo(0,0);initG()}
const inrPrice=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2});
function dealPrice(value,link){
  const price=String(value??'').trim(),host=dealLink(link)?.hostname||'';
  const indianStore=/(^|\.)(amazon\.in|amzn\.in|flipkart\.com|myntra\.com|ajio\.com|meesho\.com|jiomart\.com|croma\.com|reliancedigital\.in)$/i.test(host);
  const rupees=/^(?:₹|INR\s*)/i.test(price);
  if(!indianStore&&!rupees)return price;
  const number=price.replace(/^(?:₹|INR\s*)/i,'').trim().replaceAll(',','');
  if(!/^\d+(?:\.\d{1,2})?$/.test(number)||!Number.isFinite(Number(number)))return price;
  return inrPrice.format(Number(number));
}
const dealHtml=(d,inline)=>`<div class="deal${inline?' inline':''}" data-act="deal" data-id="${d.id}">${dealPicture(d)}<div class="dbody">${d.badge?`<span class="dbadge">${esc(d.badge)}</span>`:''}<b>${esc(d.title)}</b><span class="meta">${esc(d.blurb)}</span><div class="row"><span class="price">${esc(dealPrice(d.price,d.link))}</span>${d.old?`<s class="meta">${esc(dealPrice(d.old,d.link))}</s>`:''}${d.store?`<span class="meta">at ${esc(d.store)}</span>`:''}</div><div class="row"><button type="button" class="btn pri sm" data-act="deal" data-id="${d.id}">Get this deal</button><button type="button" class="btn sm" data-act="dealshare" data-id="${d.id}" aria-label="Share ${esc(d.title)}">Share</button></div></div></div>`;
const dealCard=slug=>{const d=S.deals.find(x=>x.slug===slug&&live(x));return d?dealHtml(d,true):''};
function md(t){const r=md0(t);return r.includes('class="deal inline"')?`<p class="meta">Affiliate disclosure: ${DISC}</p>`+r:r}
function dealStrip(){const L=S.deals.filter(d=>live(d)&&d.featured).slice(0,4);if(!L.length)return'';return`<section style="margin:26px 0"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Top picks</h3><button class="btn sm" data-act="nav" data-v="deals">All deals</button></div><p class="meta" style="margin:4px 0 12px">${DISC}</p><div class="deals">${L.map(d=>dealHtml(d)).join('')}</div></section>`}
function dealsView(){seo('Deals and picks — '+S.set.title,DISC,null);const L=S.deals.filter(live),cs=[...new Set(L.map(d=>d.cat).filter(Boolean))],c=cs.includes(H.dcat)?H.dcat:'';H.dcat=c;
app.innerHTML=head()+`<main class="wrap deals-page"><div class="art" style="padding-bottom:8px"><h1>Deals and picks</h1><p class="meta">${DISC}</p></div>${cs.length?`<div class="bar"><button class="chip ${!c?'on':''}" data-act="dealcat" data-v="">All</button>${cs.map(x=>`<button class="chip ${c===x?'on':''}" data-act="dealcat" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`:''}<div class="deals">${L.filter(d=>!c||d.cat===c).map(d=>dealHtml(d)).join('')||'<p class="empty">No deals yet.</p>'}</div>${adHtml('bottom')}</main>`+foot();scrollTo(0,0);initG()}
function pagesAdm(){return`<div class="row" style="justify-content:space-between"><h2>Pages</h2><button class="btn pri" data-act="pgadd">Add page</button></div><p class="meta">Pages such as Contact Us or Terms. Tick “Show in footer” to add a link next to Privacy. A page with the address “privacy” or “about” replaces the built-in one.</p><div class="row" style="margin-bottom:12px">${Object.keys(PT).map(k=>`<button class="btn sm" data-act="pgtpl" data-v="${k}">+ ${PT[k][0]}</button>`).join('')}</div>${S.pages.map(p=>`<div class="panel fm" style="margin-bottom:14px"><div class="row" style="justify-content:space-between"><span class="meta">/${esc(p.slug)}</span><button class="btn sm bad" data-act="pgdel" data-id="${p.id}">Delete</button></div><label>Title<input data-pf="title" data-id="${p.id}" value="${esc(p.title)}"></label><label>Address (slug)<input data-pf="slug" data-id="${p.id}" value="${esc(p.slug)}"></label><label>Content (Markdown)<textarea data-pf="body" data-id="${p.id}" rows="8">${esc(p.body)}</textarea></label><div class="row"><label class="btn sm" style="cursor:pointer">Add image<input type="file" accept="image/*" data-pimg="${p.id}" hidden></label><small class="meta">Adds the picture to the end of the text. Make links like [name](https://…)</small></div><div class="row"><label class="row"><input type="checkbox" style="width:auto" data-pf="foot" data-id="${p.id}" ${p.foot?'checked':''}> Show in footer</label><label class="row"><input type="checkbox" style="width:auto" data-pf="pub" data-id="${p.id}" ${p.pub?'checked':''}> Published</label></div></div>`).join('')||'<p class="empty">No pages yet.</p>'}`}
function dealsAdm(){const f=(d,k,l,ph)=>`<label>${l}<input data-df="${k}" data-id="${d.id}" value="${esc(d[k]||'')}" placeholder="${ph||''}"></label>`;
return`<div class="row" style="justify-content:space-between"><h2>Deals (affiliate)</h2><button class="btn pri" data-act="dladd">Add deal</button></div><p class="meta">Affiliate products. Enter a product name and affiliate link, leave Active checked, and select Save deal. Featured deals also appear in “Top picks” on the home page.</p>${S.deals.map(d=>`<div class="panel fm" style="margin-bottom:14px"><div class="row" style="justify-content:space-between"><span class="meta">${d.clicks||0} clicks · shortcode <b>[[deal:${esc(d.slug)}]]</b></span><button class="btn sm bad" data-act="dldel" data-id="${d.id}">Delete</button></div>${f(d,'title','Product name','Enter product name')}${f(d,'slug','Short name for the shortcode')}${f(d,'link','Affiliate link','https://')}<div class="row">${f(d,'price','Price','$29')}${f(d,'old','Old price (optional)','$49')}${f(d,'store','Store','Amazon')}</div><div class="row">${f(d,'badge','Badge (optional)','Best value')}${f(d,'cat','Category','Gear')}</div><label>Short description<textarea data-df="blurb" data-id="${d.id}" rows="2">${esc(d.blurb)}</textarea></label><div class="row">${dealImageFields(d)}</div><div class="row"><label class="row"><input type="checkbox" style="width:auto" data-df="featured" data-id="${d.id}" ${d.featured?'checked':''}> Show in “Top picks” on home</label><label class="row"><input type="checkbox" style="width:auto" data-df="on" data-id="${d.id}" ${d.on?'checked':''}> Active</label></div><div class="row"><button type="button" class="btn pri sm" data-act="dlsave" data-id="${d.id}">Save deal</button><span class="meta" role="status" data-deal-save-state="${d.id}">${esc(dealSaveState(d))}</span></div></div>`).join('')||'<p class="empty">No deals yet. Tap Add deal.</p>'}`}


/* ===== replies, video slides, auto product image ===== */
const PROFILE_KEY='noxtez:profile:v1',NAME_INTERVAL=7*24*60*60*1000;
const safeAvatar=value=>typeof value==='string'&&value.length<40000&&/^data:image\/(?:webp|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(value)?value:'';
function readProfile(){
  try{
    const value=JSON.parse(localStorage.getItem(PROFILE_KEY)||'null');
    if(value&&typeof value.name==='string'){
      return {name:value.name.trim().slice(0,40),changed:Number(value.changed)||0,avatar:safeAvatar(value.avatar)};
    }
    return {name:(localStorage.getItem('noxtez:comment-name')||'').trim().slice(0,40),changed:0,avatar:''};
  }catch(e){return {name:'',changed:0,avatar:''}}
}
const commentName=()=>readProfile().name;
let conflictingUsername='';
async function claimReaderUsername(name){
  const key='noxtez:reader-username-owner';
  let token=localStorage.getItem(key);
  if(!token){
    token=crypto.randomUUID();
    localStorage.setItem(key,token);
  }
  const {error}=await sb.rpc('claim_reader_username',{p_name:name,p_token:token});
  if(error?.code==='23505'){
    if(name===commentName())conflictingUsername=name;
    throw Object.assign(new Error('That username is taken. Choose another in your profile.'),{code:'username_taken'});
  }
  if(error?.code==='P0001')throw Error('You can change your username once every seven days.');
  if(error)throw Error('Could not verify your username. Please try again.');
  conflictingUsername='';
}
function profileAvatar(value){
  return value.avatar?'<img class="profile-avatar" src="'+value.avatar+'" alt="">':'<span class="profile-avatar" aria-hidden="true">'+esc(Array.from(value.name||'?')[0].toUpperCase())+'</span>';
}
function profileButton(full){
  const value=readProfile();
  const empty=!value.name&&!value.avatar;
  const avatar=empty?'<span class="profile-avatar" aria-hidden="true"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="3.25"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/></svg></span>':profileAvatar(value);
  return '<button type="button" class="profile-button'+(full?' profile-summary':'')+(empty?' profile-empty':'')+'" data-act="profile" aria-label="Profile">'+avatar+(full&&value.name?'<span>'+esc(value.name)+'</span>':'')+'</button>';
}
async function makeProfileAvatar(file){
  if(!/^image\/(?:png|jpeg|webp|gif|avif)$/.test(file.type)||file.size>8*1024*1024)throw Error('Choose a supported image under 8 MB');
  const bitmap=await createImageBitmap(file);
  try{
    const canvas=document.createElement('canvas'),side=Math.min(bitmap.width,bitmap.height);
    for(const maxSize of [320,256,192]){
      const size=Math.min(side,maxSize);
      canvas.width=canvas.height=size;
      canvas.getContext('2d').drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,size,size);
      for(const quality of [.9,.78,.64]){
        const value=safeAvatar(canvas.toDataURL('image/webp',quality))||safeAvatar(canvas.toDataURL('image/jpeg',quality));
        if(value)return value;
      }
    }
    throw Error('Could not resize the avatar');
  }finally{bitmap.close()}
}
function viewProfilePhoto(value){
  if($('#modal'))return;
  const card=modal('<div class="profile-card-photo">'+profileAvatar(value)+'</div><h2>'+esc(value.name)+'</h2><button class="btn" type="button" data-act="close">Close</button>','reader-profile-card');
  card.querySelector('button').focus();
}
function refreshProfilePhoto(form){
  const avatar=form.dataset.avatar||'';
  form.querySelector('[data-profile-preview]').innerHTML=profileAvatar({name:form.elements.username.value,avatar});
  form.querySelector('[data-act=clearavatar]').hidden=!avatar;
}
document.addEventListener('change',async e=>{
  if(!e.target.matches('[data-form=reader-profile] input[name=avatar]'))return;
  const input=e.target,form=input.form,file=input.files[0],submit=form.querySelector('[type=submit]');
  if(!file)return;
  submit.disabled=true;
  try{
    const avatar=await makeProfileAvatar(file);
    if(input.files[0]!==file)return;
    form.dataset.avatar=avatar;
    refreshProfilePhoto(form);
    form.querySelector('[data-profile-status]').textContent='Save your profile to keep this photo.';
  }catch(error){if(input.files[0]===file)form.querySelector('[data-profile-status]').textContent=error.message}
  finally{if(input.files[0]===file)submit.disabled=false}
});
function showProfile(){
  if($('#modal'))return;
  const value=readProfile(),unlock=value.changed+NAME_INTERVAL,locked=Boolean(value.name&&value.name!==conflictingUsername&&Date.now()<unlock);
  modal('<h2>Profile</h2><form class="fm" data-form="reader-profile">'+
    '<div class="profile-editor-identity"><span data-profile-preview>'+profileAvatar(value)+'</span><div><strong>'+esc(value.name||'Set up profile')+'</strong><small>Reader profile</small></div></div>'+
    '<label>Username<input name="username" required minlength="2" maxlength="40" autocomplete="nickname" value="'+esc(value.name)+'"'+(locked?' readonly':'')+'></label>'+
    '<p class="meta">'+(locked?'Username can be changed on '+esc(new Date(unlock).toLocaleDateString())+'.':'You can change your username once every seven days.')+'</p>'+
    '<input hidden name="avatar" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif"><div class="row"><button type="button" class="btn avatar-upload" data-act="pickavatar"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/></svg> Upload photo</button><button type="button" class="btn bad" data-act="clearavatar"'+(value.avatar?'':' hidden')+'>Remove photo</button></div>'+
    '<p class="meta" data-profile-status>Your profile is saved in this browser. A photo you attach to a comment is public.</p><div class="row"><button type="submit" class="btn pri">Save profile</button><button class="btn" type="button" data-act="close">Cancel</button></div></form>','reader-profile-editor');
  const form=$('[data-form=reader-profile]');
  form.dataset.avatar=value.avatar;
  form.closest('.md').querySelector('[data-act=pickavatar]').focus({preventScroll:true});
}
async function saveReaderProfile(form){
  const name=form.elements.username.value.trim(),value=readProfile(),changed=name!==value.name;
  const status=form.querySelector('[data-profile-status]'),submit=form.querySelector('[type=submit]');
  if(!/^[\p{L}\p{N}][\p{L}\p{N} _.-]{1,39}$/u.test(name)){status.textContent='Use 2–40 letters, numbers, spaces, dots, hyphens or underscores.';return}
  if(value.name&&value.name!==conflictingUsername&&changed&&Date.now()<value.changed+NAME_INTERVAL){status.textContent='You can change your username once every seven days.';return}
  submit.disabled=true;
  try{
    const avatar=safeAvatar(form.dataset.avatar);
    if(!form.isConnected)return;
    const current=readProfile();
    if(name!==current.name&&current.name&&current.name!==conflictingUsername&&Date.now()<current.changed+NAME_INTERVAL)throw Error('Your username was updated in another tab. Try again in seven days.');
    await claimReaderUsername(name);
    localStorage.setItem(PROFILE_KEY,JSON.stringify({name,avatar,changed:name!==current.name?Date.now():current.changed}));
    form.closest('#modal')?.remove();
    document.querySelectorAll('.top [data-act=profile]').forEach(button=>{
      button.outerHTML=profileButton(button.classList.contains('profile-summary'));
    });
    document.querySelectorAll('.comment-editor .compose-avatar').forEach(avatarEl=>{avatarEl.innerHTML=profileAvatar(readProfile())});
    toast('Profile saved');
  }catch(e){status.textContent=e.message||'Could not save this profile in your browser.'}
  finally{submit.disabled=false}
}
let commentSubmitting=false;
async function submitComment(row,avatar){
  await claimReaderUsername(row.name);
  const insert=payload=>sb.from('comments').insert(payload);
  let result=await insert(avatar?{...row,avatar}:row);
  if(avatar&&['PGRST204','42703'].includes(result.error?.code)&&/\bavatar\b/i.test(result.error.message||'')){
    result=await insert(row);
  }
  if(result.error)throw result.error;
}
function commentTag(name){return '@'+String(name||'').trim().replace(/^@+/,'').replace(/\s+/g,'_')}
function commentForm(postId,reply){
  return `<form class="comment-editor" data-form="cm" data-id="${postId}" ${reply?`data-parent="${reply.id}"`:''}>
    ${reply?'':`<span class="comment-avatar compose-avatar" aria-hidden="true">${profileAvatar(readProfile())}</span>`}<input type="text" hidden name="contact_field" tabindex="-1" autocomplete="off">
    <div class="compose-body"><textarea name="t" rows="1" required maxlength="800" placeholder="${reply?`Reply to ${esc(commentTag(reply.name))}…`:'Add a comment…'}" aria-label="${reply?'Reply':'Comment'}"></textarea>
    <div class="compose-fields" ${reply?'':'hidden'}><div class="compose-actions"><button type="button" class="comment-action" data-act="commentcancel">Cancel</button><button type="submit" class="btn pri sm">${reply?'Reply':'Comment'}</button></div></div><p class="meta comment-status" role="status" data-comment-status></p></div>
  </form>`;
}
document.addEventListener('focusin', e=>{
  if(e.target.matches('.comment-editor textarea'))e.target.closest('form').querySelector('.compose-fields').hidden=false;
});
function commentSection(p){return `<h2 id="comments-title">Comments <span data-comment-count>${cmts(p.id).length}</span></h2>${commentForm(p.id)}<div data-comment-threads>${threads(p)}</div>`}
function renderThreads(section,p){
  section.querySelector('[data-comment-count]').textContent=cmts(p.id).length;
  const container=section.querySelector('[data-comment-threads]');
  if(!container.querySelector('form'))container.innerHTML=threads(p);
}
function threads(p){
  const comments=cmts(p.id), byId=new Map(comments.map(c=>[c.id,c])), replies=new Map();
  const roots=[];
  for(const c of comments){
    if(!c.parent||!byId.has(c.parent)){roots.push(c);continue}
    if(!replies.has(c.parent))replies.set(c.parent,[]);
    replies.get(c.parent).push(c);
  }
  function thread(c,depth=0){
    const children=replies.get(c.id)||[], open=H.open===c.id||depth>0;
    const parent=byId.get(c.parent);
    return `<div class="thread ${depth?'thread-sub':''}${depth>=2?' thread-flat':''}"><div class="comment-entry">
      <button type="button" class="comment-avatar comment-profile" data-act="commentprofile" data-id="${esc(c.id)}" aria-label="View profile for ${esc(c.name)}">${profileAvatar(c)}</button>
      <div class="comment-content"><div class="comment-by"><button type="button" class="comment-profile-name" data-act="commentprofile" data-id="${esc(c.id)}">${esc(c.name)}</button><span>${fmt(c.date)}</span></div>
      <p>${parent?`<span class="comment-mention">${esc(commentTag(parent.name))}</span> `:''}${esc(c.text)}</p><button type="button" class="comment-action" data-act="reply" data-id="${c.id}">Reply</button><div class="reply-editor" id="rf-${c.id}"></div></div>
    </div>${children.length?`<div class="thread-branch"><button type="button" class="comment-action thread-toggle" aria-expanded="${open}" aria-controls="rp-${c.id}" data-act="tr" data-id="${c.id}" data-count="${children.length}">${open?'Hide':'View'} ${children.length} repl${children.length===1?'y':'ies'}</button><div class="thread-children" id="rp-${c.id}" ${open?'':'hidden'}>${children.map(x=>thread(x,depth+1)).join('')}</div></div>`:''}</div>`;
  }
  return roots.length?roots.reverse().map(c=>thread(c)).join(''):'<p class="comment-empty">No comments yet.</p>';
}
function dealLink(value){
  const text=String(value||'').trim();
  if(!text||/\s/.test(text))return null;
  if(/^https?:\/\//i.test(text))return httpUrl(text);
  return /^(?:www\.)?[\w-]+(?:\.[\w-]+)+(?:[/?#]|$)/i.test(text)?httpUrl('https://'+text):null;
}
const dealReady=d=>Boolean(d.title?.trim()&&dealLink(d.link));
const live=d=>d.on&&dealReady(d);
function dealSaveState(deal){
  if(!dealReady(deal))return 'Enter a product name and a valid affiliate link.';
  if(SNAP?.deals[deal.id]!==JSON.stringify(toDeal(deal)))return 'Unsaved changes';
  return deal.on?'Published on the Deals page':'Saved as inactive';
}
function showDealSave(deal,message=dealSaveState(deal)){
  const label=[...document.querySelectorAll('[data-deal-save-state]')].find(el=>el.dataset.dealSaveState===deal.id);
  if(label)label.textContent=message;
}
async function upVideo(file){if(file.size>50*1024*1024)throw new Error('big');const ext=file.type==='video/webm'?'webm':'mp4',name=crypto.randomUUID()+'.'+ext;const {error}=await sb.storage.from('videos').upload(name,file,{contentType:file.type||'video/mp4',cacheControl:'31536000'});if(error)throw error;return sb.storage.from('videos').getPublicUrl(name).data.publicUrl}
const dealImageTimers=new Map(),dealImageEdits=new Map(),dealImageRequests=new Map();
let previewBackendAvailable=true,dealPreviewCooldown=0;
function dealPicture(deal){
  const image=httpUrl(deal.img);
  return '<div class="dimg" data-deal-picture="'+esc(deal.id)+'">'+
    (image?'<img src="'+esc(image.href)+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">':'<span class="deal-image-empty">Product image unavailable</span>')+'</div>';
}
function dealImageFields(deal){
  const image=httpUrl(deal.img),id=esc(deal.id);
  return '<div class="deal-image-fields" data-deal-image-editor="'+id+'"><div class="row">'+
    '<img alt="" class="deal-admin-image" '+(image?'src="'+esc(image.href)+'"':'hidden')+'>'+
    '<label class="btn sm editor-upload"><span data-upload-label>'+(image?'Replace image':'Upload product image')+'</span><input type="file" accept="image/*" data-dfile="'+id+'" hidden></label>'+
    '<button type="button" class="btn sm" data-act="dlfind" data-id="'+id+'">Find image from link</button>'+
    '<button type="button" class="btn sm" data-act="dlimageurl" data-id="'+id+'">Use image URL</button>'+
    '<button type="button" class="btn sm" data-act="dlrm" data-id="'+id+'" '+(image?'':'hidden')+'>Remove image</button></div>'+
    '<p class="meta" role="status" data-deal-image-status>Paste a product link to look for its image automatically.</p></div>';
}
function updateDealImage(deal,message){
  const editor=[...document.querySelectorAll('[data-deal-image-editor]')].find(el=>el.dataset.dealImageEditor===deal.id);
  if(!editor)return;
  const preview=editor.querySelector('img'),image=httpUrl(deal.img);
  preview.hidden=!image;
  if(image)preview.src=image.href;else preview.removeAttribute('src');
  editor.querySelector('[data-upload-label]').textContent=image?'Replace image':'Upload product image';
  editor.querySelector('[data-act=dlrm]').hidden=!image;
  editor.querySelector('[data-deal-image-status]').textContent=message;
}
function beginDealImage(deal,message){
  const ticket=Symbol(deal.id);
  dealImageEdits.set(deal.id,ticket);
  updateDealImage(deal,message);
  return ticket;
}
const currentDealImage=(deal,ticket)=>S.deals.includes(deal)&&dealImageEdits.get(deal.id)===ticket;
function importedDealImage(value){
  const url=httpUrl(value);
  return !!url&&url.hash!=='#noxtez-manual-image'&&(url.hash==='#noxtez-product-preview'||!url.href.startsWith(SB_URL+'/storage/v1/object/public/media/'));
}
function cachedDealImage(key){
  try{
    const record=JSON.parse(sessionStorage.getItem(key)||'null');
    return record&&record.expires>Date.now()?record:null;
  }catch(e){return null}
}
function checkDirectDealImage(url){
  return new Promise((resolve,reject)=>{
    const image=new Image();
    const done=callback=>{clearTimeout(timer);image.onload=null;image.onerror=null;callback()};
    const timer=setTimeout(()=>done(reject),8000);
    image.referrerPolicy='no-referrer';
    image.onload=()=>done(resolve);
    image.onerror=()=>done(reject);
    image.src=url;
  });
}
async function configuredDealPreview(product,signal){
  if(!previewBackendAvailable)return null;
  const {data}=await sb.auth.getSession();
  const token=data?.session?.access_token;
  if(!token)return null;
  const response=await fetch(SB_URL+'/functions/v1/deal-image-preview',{
    method:'POST',headers:{'Content-Type':'application/json',apikey:SB_KEY,Authorization:'Bearer '+token},
    body:JSON.stringify({url:product.href}),signal
  });
  const payload=await response.json().catch(()=>null);
  if(response.status===404||payload?.issue==='not-configured'){previewBackendAvailable=false;return null}
  if(response.ok&&payload&&'issue' in payload)return payload;
  return {url:null,issue:payload?.issue||'http-'+response.status};
}
const dealPreviewQueue=[];
let activeDealPreviews=0;
function drainDealPreviews(){
  while(activeDealPreviews<2&&dealPreviewQueue.length){
    activeDealPreviews++;
    const {run,finish}=dealPreviewQueue.shift();
    run().then(finish,()=>finish({url:null,issue:'network'})).finally(()=>{
      activeDealPreviews--;
      drainDealPreviews();
    });
  }
}
async function requestDealPreview(product,custom,signal){
  const endpoint=new URL('https://api.microlink.io/');
  endpoint.searchParams.set('url',product.href);
  if(custom){
    endpoint.searchParams.set('data.productImage.selector','#landingImage, #imgBlkFront, main img[itemprop=image], img[itemprop=image]');
    endpoint.searchParams.set('data.productImage.attr','src');
    endpoint.searchParams.set('data.productImage.type','image');
  }
  const response=await fetch(endpoint,{signal});
  const payload=await response.json().catch(()=>null);
  const code=payload?.code||payload?.error?.code;
  if(!response.ok||payload?.status==='error')return {url:null,issue:code||'http-'+response.status};
  const data=payload?.data||{};
  for(const candidate of [data.productImage,data.image]){
    const image=httpUrl(candidate?.url);
    if(!image||image.protocol!=='https:'||candidate.width&&candidate.width<120||candidate.height&&candidate.height<120)continue;
    if(data.logo?.url===image.href)continue;
    return {url:image.href,issue:null};
  }
  return {url:null,issue:'missing'};
}
function findDealImage(link,force=false){
  const product=dealLink(link);
  if(!product)return Promise.resolve({url:null,issue:'invalid'});
  product.hash='';
  const key='noxtez:deal-preview-v3:'+product.href;
  const cached=cachedDealImage(key);
  if(cached&&(!force||cached.issue==='ERATE'||cached.issue==='http-429'))return Promise.resolve(cached);
  if(dealImageRequests.has(key))return dealImageRequests.get(key);
  if(Date.now()<dealPreviewCooldown)return Promise.resolve({url:null,issue:'ERATE'});
  const result=new Promise(finish=>{
    dealPreviewQueue.push({finish,run:async()=>{
      const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),28000);
      let preview;
      try{
        let backend;
        if(Date.now()<dealPreviewCooldown)return {url:null,issue:'ERATE'};
        try{backend=await configuredDealPreview(product,controller.signal)}catch(e){if(controller.signal.aborted)throw e}
        if(backend)preview=backend;
        else{
          preview=await requestDealPreview(product,true,controller.signal);
          if(preview.issue==='http-400'||preview.issue==='EBADDATA'||preview.issue==='EINVALIDDATA'){
            preview=await requestDealPreview(product,false,controller.signal);
          }
        }
      }catch(e){preview={url:null,issue:controller.signal.aborted?'timeout':'network'}}
      finally{clearTimeout(timeout)}
      if(['ERATE','http-429'].includes(preview.issue))dealPreviewCooldown=Date.now()+120000;
      try{sessionStorage.setItem(key,JSON.stringify({...preview,expires:Date.now()+(preview.url?86400000:120000)}))}catch(e){}
      return preview;
    }});
    drainDealPreviews();
  }).finally(()=>dealImageRequests.delete(key));
  dealImageRequests.set(key,result);
  return result;
}
function dealImageStatus(issue){
  if(['EPROXYNEEDED','EINTEGRATION','EAUTH','http-401','http-403'].includes(issue)){
    return 'The preview request was blocked or needs authenticated access. You can upload a product image.';
  }
  if(['ERATE','ECONCURRENCY','http-429'].includes(issue)){
    return 'The preview provider is rate-limited. Use an image URL or upload a photo to save the deal now.';
  }
  if(['timeout','ETIMEOUT','EBRWSRTIMEOUT','EUNREACHABLE'].includes(issue)){
    return 'The store did not respond in time. Retry or upload a product image.';
  }
  if(issue==='missing')return 'The retailer page did not expose a usable preview image. Upload a product image instead.';
  return 'The preview service could not read this link. Try the full product page URL or upload an image.';
}
async function dealMeta(id,link,force=false){
  const deal=S.deals.find(item=>item.id===id),url=dealLink(link);
  if(!deal||deal.imageUploading)return;
  const automatic=importedDealImage(deal.img);
  if(automatic&&deal.imageLink&&deal.imageLink!==url?.href){
    deal.img='';deal.imageLink=null;save();updateDealImage(deal,'Looking for an image for the new link.');
  }
  if(!url||(!force&&deal.img&&(!automatic||deal.imageLink===url.href)))return;
  const ticket=beginDealImage(deal,'Looking for the product image…');
  const {url:image,issue}=await findDealImage(url.href,force);
  if(!currentDealImage(deal,ticket)||dealLink(deal.link)?.href!==url.href)return;
  if(image){
    const imported=new URL(image);imported.hash='noxtez-product-preview';
    deal.img=imported.href;deal.imageLink=url.href;save();
    updateDealImage(deal,'Image found from the product link');
  }else{
    updateDealImage(deal,dealImageStatus(issue));
  }
}
function initDealImages(){
  document.querySelectorAll('[data-deal-picture] img').forEach(image=>{
    const hideBroken=()=>{
      const empty=document.createElement('span');
      empty.className='deal-image-empty';empty.textContent='Product image unavailable';
      image.replaceWith(empty);
    };
    if(image.complete&&!image.naturalWidth)hideBroken();
    else if(!image.dataset.dealBound){image.dataset.dealBound='yes';image.addEventListener('error',hideBroken,{once:true})}
  });
}

IC.dl=SV('M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3');IC.vol=SV('M11 5L6 9H2v6h4l5 4V5z M15.5 8.5a5 5 0 010 7 M19 5a9 9 0 010 14');IC.mute=SV('M11 5L6 9H2v6h4l5 4V5z M23 9l-6 6 M17 9l6 6');
function muteUI(){const b=document.querySelector('.mt');if(b){b.innerHTML=CS.sound?IC.vol:IC.mute;b.setAttribute('aria-label',CS.sound?'Turn sound off':'Turn sound on')}}
/* ===== analytics tracking (anonymous) ===== */
const VID=(()=>{try{let v=localStorage.getItem('noxtez:vid');if(!v){v=crypto.randomUUID();localStorage.setItem('noxtez:vid',v)}return v}catch(e){return crypto.randomUUID()}})();
let EQ=[],ET=null,RD=null,IO=null;const ADSEEN=new Set();
const noTrack=()=>ADMIN||navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true;
function track(type,o){if(noTrack())return;EQ.push({type,visitor:VID,path:(decodeURIComponent(location.pathname).slice(BASE.length)||'/').slice(0,300),...(o||{})});clearTimeout(ET);ET=setTimeout(flush,4000);if(EQ.length>=12)flush()}
function flush(){if(!EQ.length)return;const b=EQ.splice(0);try{fetch(SB_URL+'/rest/v1/events',{method:'POST',keepalive:true,headers:{apikey:SB_KEY,...(SB_KEY.startsWith('sb_publishable_')?{}:{Authorization:'Bearer '+SB_KEY}),'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(b)}).catch(()=>{})}catch(e){}}
function srcOf(){const u=new URLSearchParams(location.search).get('utm_source');if(u)return u.toLowerCase().slice(0,40);const r=document.referrer;if(!r)return'direct';let h;try{h=new URL(r).hostname.replace(/^www\./,'')}catch(e){return'direct'}if(h===location.hostname)return'direct';const m=[['google','google'],['bing','bing'],['duckduckgo','duckduckgo'],['yahoo','yahoo'],['facebook','facebook'],['fb.com','facebook'],['t.co','x'],['twitter','x'],['x.com','x'],['instagram','instagram'],['whatsapp','whatsapp'],['reddit','reddit'],['youtube','youtube'],['linkedin','linkedin'],['t.me','telegram'],['telegram','telegram'],['pinterest','pinterest']];for(const [k,v] of m)if(h===k||h.endsWith('.'+k)||h.includes(k))return v;return('ref:'+h).slice(0,60)}
async function ccode(){try{const c=localStorage.getItem('noxtez:cc');if(c)return c}catch(e){}try{const r=await fetch('https://api.country.is/'),j=await r.json(),c=String(j.country||'').toUpperCase().slice(0,2);if(/^[A-Z]{2}$/.test(c)){try{localStorage.setItem('noxtez:cc',c)}catch(e){}return c}}catch(e){}return null}
function pv(extra){if(noTrack())return;const key=location.pathname,now=Date.now();if(pv.k===key&&now-pv.t<2000)return;pv.k=key;pv.t=now;let first=false;try{first=!sessionStorage.getItem('noxtez:s');if(first)sessionStorage.setItem('noxtez:s','1')}catch(e){}
if(first){const src=srcOf();Promise.race([ccode(),new Promise(r=>setTimeout(()=>r(null),1500))]).then(cc=>track('pv',{...extra,src,country:cc}))}else track('pv',extra)}
function readStart(id){readEnd();RD={id,t:Date.now(),acc:0,on:document.visibilityState!=='hidden'}}
function readPause(){if(RD&&RD.on){RD.acc+=Date.now()-RD.t;RD.on=false}}
function readResume(){if(RD&&!RD.on){RD.t=Date.now();RD.on=true}}
function readEnd(){if(!RD)return;readPause();const s=Math.min(1800,Math.round(RD.acc/1000));if(s>=5)track('read',{post_id:RD.id,seconds:s});RD=null}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){readPause();flush()}else readResume()});
addEventListener('pagehide',()=>{readEnd();flush()});
function trackAds(){if(noTrack()||!('IntersectionObserver' in window))return;if(!IO)IO=new IntersectionObserver(es=>es.forEach(e=>{const el=e.target,id=el.dataset.ad||el.dataset.adid;if(e.isIntersecting&&e.intersectionRatio>=.5){if(!el._t)el._t=setTimeout(()=>{const k='v'+id+el.dataset.slot;if(!ADSEEN.has(k)){ADSEEN.add(k);track('ad_view',{ref_id:id,slot:el.dataset.slot||null})}},1000)}else{clearTimeout(el._t);el._t=null}}),{threshold:[0,.5]});
document.querySelectorAll('.ad[data-ad],.ad[data-adid]').forEach(el=>{if(el._o)return;el._o=1;const id=el.dataset.ad||el.dataset.adid,k='i'+id+el.dataset.slot;if(!ADSEEN.has(k)){ADSEEN.add(k);track('ad_imp',{ref_id:id,slot:el.dataset.slot||null})}IO.observe(el)})}
function slideAd(){const el=document.querySelectorAll('.sl')[CS.i];if(!el||!el.dataset.ad||noTrack())return;const id=el.dataset.ad,i0=CS.i;if(!ADSEEN.has('ic'+id)){ADSEEN.add('ic'+id);track('ad_imp',{ref_id:id,slot:'carousel'})}clearTimeout(CS.vt);CS.vt=setTimeout(()=>{const r=document.querySelector('.car')?.getBoundingClientRect();if(r&&CS.i===i0&&r.bottom>0&&r.top<innerHeight&&!ADSEEN.has('vc'+id)){ADSEEN.add('vc'+id);track('ad_view',{ref_id:id,slot:'carousel'})}},1000)}
/* ===== brand wordmark ===== */
const wm=t=>`<span class="wm" aria-label="${esc(t)}">${[...String(t)].map(c=>c.toLowerCase()==='x'?'<i aria-hidden="true">X</i>':esc(c.toUpperCase())).join('')}</span>`;
/* ===== two-step login ===== */
async function mfaGate(){try{const {data:a}=await sb.auth.mfa.getAuthenticatorAssuranceLevel();if(a&&a.nextLevel==='aal2'&&a.currentLevel!=='aal2'){app.innerHTML=head()+`<main class="wrap"><div class="art" style="max-width:420px;margin:0 auto"><h1>Two-step login</h1><p class="meta">Enter the 6-digit code from your authenticator app.</p><form class="fm" data-form="mfa"><input name="c" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required><button class="btn pri">Verify</button></form></div></main>`+foot();return false}}catch(e){}return true}
async function loadMfa(){const box=document.getElementById('mfa');if(!box)return;let f;try{f=await dbq(sb.auth.mfa.listFactors())}catch(e){box.innerHTML='<label>Two-step login</label><p class="meta">Not available right now.</p>';return}
const on=(f.totp||[]).find(x=>x.status==='verified');box.innerHTML=on?`<label>Two-step login</label><p class="meta">On. You enter a code from your authenticator app each time you sign in.</p><div><button class="btn sm bad" data-act="mfaoff" data-id="${on.id}">Turn off</button></div>`:`<label>Two-step login</label><p class="meta">Adds a 6-digit code from an authenticator app (Google Authenticator, Authy and similar) on top of your password. Strongly recommended.</p><div><button class="btn sm pri" data-act="mfaon">Turn on</button></div>`}
/* ===== admin dashboard ===== */
async function refreshAdminViews(){
  const table=$('#pt');
  if(!table||!S.posts.length)return;
  try{
    const rows=await dbq(sb.from('posts').select('id,views').in('id',S.posts.map(post=>post.id)));
    const views=new Map(rows.map(row=>[row.id,row.views]));
    for(const post of S.posts){if(views.has(post.id))post.views=views.get(post.id)}
    if(table.isConnected)ptable();
  }catch(error){console.warn('Post views could not be refreshed',error?.code)}
}
async function loadDash(){const box=document.getElementById('dash');if(!box)return;const days=H.dp||30;let r;
let currentPosts;
try{[r,currentPosts]=await Promise.all([dbq(sb.rpc('analytics_summary',{p_days:days})),dbq(sb.from('posts').select('id,title,views').or('status.eq.published,and(status.eq.scheduled,published_at.lte.'+new Date().toISOString()+')').order('views',{ascending:false,nullsFirst:false}).limit(20))])}catch(e){box.innerHTML=`<p class="meta">Could not load the numbers. Run the latest database update in Supabase, then refresh. (${esc(e.message||'')})</p>`;return}
if(!document.getElementById('dash'))return;
if(!r||!r.cur){box.innerHTML='<p class="meta">No data yet.</p>';return}
const c=r.cur,p=r.prev,N=v=>Number(v||0),nf=v=>N(v).toLocaleString(),dur=s=>N(s)?Math.floor(N(s)/60)+'m '+String(Math.round(N(s)%60)).padStart(2,'0')+'s':'–';
const tr=(a,b)=>{a=N(a);b=N(b);if(!a&&!b)return'<i class="tr">–</i>';if(!b)return'<i class="tr up">new</i>';const d=Math.round((a-b)/b*100);return d===0?'<i class="tr">0%</i>':`<i class="tr ${d>0?'up':'dn'}">${d>0?'▲':'▼'} ${Math.abs(d)}%</i>`};
const pct=(a,b)=>N(b)?Math.round(N(a)/N(b)*100):0;
const mc=(l,v,t,sub)=>`<div class="mc"><span class="ml">${l}</span><b>${v}</b>${t||''}${sub?`<small>${sub}</small>`:''}</div>`;
const rn=(()=>{try{return new Intl.DisplayNames(['en'],{type:'region'})}catch(e){return null}})(),cn=x=>{try{return rn?rn.of(x):x}catch(e){return x}};
const mxd=Math.max(1,...r.daily.map(d=>N(d.pv)));
const tbl=(h,rows,empty)=>rows.length?`<div class="report-scroll" role="region" aria-label="Report table" tabindex="0"><table><thead><tr>${h.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(x=>`<tr>${x.map(y=>`<td>${y}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:`<p class="meta">${empty}</p>`;
box.innerHTML=`<div class="mxg">${mc('Unique visitors',nf(c.uv),tr(c.uv,p.uv),`Today ${nf(r.today.uv)} · Month ${nf(r.month.uv)}`)}${mc('Page views',nf(c.pv),tr(c.pv,p.pv),`Today ${nf(r.today.pv)} · Month ${nf(r.month.pv)}`)}${mc('Returning visitors',nf(c.returning),tr(c.returning,p.returning),`${pct(c.returning,c.uv)}% of visitors`)}${mc('Avg reading time',dur(c.avg_read),tr(c.avg_read,p.avg_read))}${mc('Ad slots shown',nf(c.ad_imp),tr(c.ad_imp,p.ad_imp))}${mc('Viewable ad impressions',nf(c.ad_view),tr(c.ad_view,p.ad_view),`${pct(c.ad_view,c.ad_imp)}% viewable`)}${mc('Sponsor clicks',nf(c.ad_click),tr(c.ad_click,p.ad_click),`CTR ${N(c.ad_imp)?(N(c.ad_click)/N(c.ad_imp)*100).toFixed(2):'0.00'}%`)}</div>
<div class="panel" style="margin:12px 0"><span class="ml">Page views per day (last ${r.days} days)</span><div class="spark">${r.daily.map(d=>`<i style="height:${Math.max(3,N(d.pv)/mxd*100)}%" title="${String(d.d).slice(0,10)}: ${nf(d.pv)} views, ${nf(d.uv)} visitors"></i>`).join('')}</div></div>
<div class="two"><div class="panel tw"><span class="ml">Visitor countries</span>${tbl(['Country','Visitors'],r.countries.map(x=>[esc(cn(x.c)),nf(x.n)]),'No country data yet.')}</div><div class="panel tw"><span class="ml">Traffic sources</span>${tbl(['Source','Visits'],r.sources.map(x=>[esc(x.s),nf(x.n)]),'No visits yet.')}</div></div>
<div class="panel tw" style="margin:12px 0"><span class="ml">Top articles</span>${tbl(['Article','Total views'],currentPosts.filter(q=>Number(q.views)>0).map(q=>[esc(q.title),nf(q.views)]),'No article views yet.')}</div>
<div class="panel tw"><span class="ml">Sponsor and ad performance</span>${tbl(['Ad','Where','Shown','Viewable','Clicks','CTR'],r.ads.map(a=>[esc(a.title||'(untitled)'),esc(a.slot),nf(a.imp),nf(a.vw),nf(a.clk),(N(a.imp)?(N(a.clk)/N(a.imp)*100).toFixed(2):'0.00')+'%']),'No ads yet.')}</div>
<p class="meta" style="margin-top:12px">Counts come from this site. “Viewable” means at least half the ad was on screen for 1 second. AdSense reports earnings in your AdSense account. Dates use UTC.</p>`}

boot();
