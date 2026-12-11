(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const toast = (message) => { const el=$('#toast'); if(!el)return; el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),3600); };
  const dateLabel = (value) => new Intl.DateTimeFormat('en', {day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'UTC',timeZoneName:'short'}).format(new Date(value));
  const shortDate = (value) => new Intl.DateTimeFormat('en', {day:'numeric',month:'short',year:'numeric'}).format(new Date(value));
  let articles=[];
  const getArticleUrl = id => `article.html?id=${encodeURIComponent(id)}`;
  const safeText = (s='') => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function loadNews(){
    try { const r=await fetch('news.json',{cache:'no-store'}); if(!r.ok)throw new Error('HTTP '+r.status); const data=await r.json(); articles=Array.isArray(data.articles)?data.articles:[]; articles.sort((a,b)=>new Date(b.date)-new Date(a.date)); }
    catch(e){ console.error('VillaNews could not load news.json',e); articles=[]; toast('Could not load the news feed. Please refresh.'); }
    renderHome();renderArchive();renderArticle();
  }
  function renderHome(){
    if(!articles.length)return;
    const lead=articles.find(a=>a.featured)||articles[0];
    const leadEl=$('#lead-story');
    if(leadEl)leadEl.innerHTML=`<div class="lead-art"><span>VILLANEWS SPECIAL REPORT / ${safeText(lead.category.toUpperCase())}</span><b>THE<br>WORLD<br>IS CHANGING.</b></div><div class="lead-body"><span class="category">${safeText(lead.category)}</span><h3>${safeText(lead.headline)}</h3><p>${safeText(lead.summary)}</p><a class="read-link" href="${getArticleUrl(lead.id)}">READ FULL REPORT ↗</a></div>`;
    const latest=$('#latest-list');
    if(latest)latest.innerHTML=articles.filter(a=>a.id!==lead.id).slice(0,4).map(a=>`<article class="latest-item"><span class="category">${safeText(a.category)}</span><a href="${getArticleUrl(a.id)}"><h3>${safeText(a.headline)}</h3></a><span class="meta">${shortDate(a.date)} · ${safeText(a.author)}</span></article>`).join('');
    const categories=['Politics','World','Economy','Mysteries','Community']; const grid=$('#category-grid');
    if(grid)grid.innerHTML=categories.map((c,i)=>{const count=articles.filter(a=>a.category===c).length;const newest=articles.find(a=>a.category===c);return `<a class="category-card" href="archive.html?category=${encodeURIComponent(c)}"><span class="cat-number">0${i+1} / ${String(count).padStart(2,'0')}</span><span class="category">${safeText(c)}</span><h3>${newest?safeText(newest.headline):'More stories soon'}</h3><p>${count} ${count===1?'report':'reports'} in this desk</p></a>`}).join('');
    const ticker=$('#ticker'); if(ticker){const items=articles.slice(0,5).map(a=>`<span><b>${a.breaking?'BREAKING':'LATEST'}</b>${safeText(a.headline)}</span>`).join('');ticker.innerHTML=items+items;}
    const featured=articles.find(a=>a.breaking); const modal=$('#breaking-modal');
    if(featured && modal && !sessionStorage.getItem('vn-modal-'+featured.id)){
      const lastSeen=localStorage.getItem('vn-last-breaking');
      if(lastSeen!==featured.id){$('#modal-category').textContent=featured.category.toUpperCase();$('#modal-title').textContent=featured.headline;$('#modal-summary').textContent=featured.summary;$('#modal-time').textContent=dateLabel(featured.date);$('#modal-read').onclick=()=>location.href=getArticleUrl(featured.id);modal.classList.add('open');modal.setAttribute('aria-hidden','false');sessionStorage.setItem('vn-modal-'+featured.id,'1');localStorage.setItem('vn-last-breaking',featured.id);}
    }
  }
  function renderArchive(){
    const container=$('#archive-list'); if(!container)return;
    const categories=['All','Politics','World','Economy','Mysteries','Community']; const params=new URLSearchParams(location.search);let selected=params.get('category')||'All';
    const filters=$('#filter-buttons'); if(filters)filters.innerHTML=categories.map(c=>`<button class="filter-btn ${selected===c?'active':''}" data-category="${safeText(c)}">${safeText(c.toUpperCase())}</button>`).join('');
    const search=$('#search-news');
    function draw(){const q=(search?.value||'').toLowerCase();const found=articles.filter(a=>(selected==='All'||a.category===selected)&&(`${a.headline} ${a.summary} ${a.author}`.toLowerCase().includes(q)));container.innerHTML=found.length?found.map(a=>`<article class="archive-card"><span class="category">${safeText(a.category)} ${a.breaking?' / BREAKING':''}</span><a href="${getArticleUrl(a.id)}"><h2>${safeText(a.headline)}</h2></a><p>${safeText(a.summary)}</p><span class="meta">${shortDate(a.date)} · ${safeText(a.author)}</span></article>`).join(''):'<p class="empty-state">No reports match that search. Try another term or category.</p>';}
    filters?.addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(!b)return;selected=b.dataset.category;$$('.filter-btn',filters).forEach(x=>x.classList.toggle('active',x===b));draw();});
    search?.addEventListener('input',draw); draw();
  }
  function renderArticle(){
    const root=$('#article-content'); if(!root)return;const id=new URLSearchParams(location.search).get('id');const a=articles.find(x=>x.id===id);
    if(!a){root.innerHTML='<p class="eyebrow">VILLANEWS REPORT</p><h1>That report could not be found.</h1><p class="intro-copy">It may have been moved or removed from the news feed.</p><a class="article-back" href="archive.html">← BACK TO THE ARCHIVE</a>';return;}
    document.title=`${a.headline} | VillaNews`;
    root.innerHTML=`<p class="eyebrow">VILLANEWS / ${safeText(a.category.toUpperCase())}</p><span class="category">${a.breaking?'BREAKING REPORT':'LATEST REPORT'}</span><h1>${safeText(a.headline)}</h1><p class="article-summary">${safeText(a.summary)}</p><div class="article-meta">BY ${safeText(a.author.toUpperCase())} &nbsp;·&nbsp; ${dateLabel(a.date).toUpperCase()}</div><div class="article-copy">${(a.content||[]).map(p=>`<p>${safeText(p)}</p>`).join('')}</div><div class="article-disclaimer">VILLANEWS FICTION NOTICE · THIS IS AN IN-UNIVERSE FICTIONAL REPORT ABOUT A MINECRAFT SERVER.</div><a class="article-back" href="archive.html">← BACK TO ALL REPORTS</a>`;
  }
  async function enableNotifications(){
    if(!('Notification' in window)){toast('This browser does not support notifications.');return;}
    if(!('serviceWorker' in navigator)){toast('Background notifications are not supported in this browser.');return;}
    try{const permission=await Notification.requestPermission();if(permission==='granted'){await navigator.serviceWorker.register('service-worker.js');toast('Alerts enabled on this device. Keep this site installed or revisit it to receive updates.');}else toast('Notifications were not enabled. You can change this in browser settings.');}
    catch(e){console.error(e);toast('Could not enable notifications on this device.');}
  }
  ['enable-notifications','briefing-notify','about-notify'].forEach(id=>$('#'+id)?.addEventListener('click',enableNotifications));
  $('#modal-close')?.addEventListener('click',()=>{$('#breaking-modal').classList.remove('open');$('#breaking-modal').setAttribute('aria-hidden','true');});
  $('#breaking-modal')?.addEventListener('click',e=>{if(e.target.id==='breaking-modal')$('#modal-close').click();});
  $('#menu-toggle')?.addEventListener('click',()=>$$('nav').forEach(n=>n.classList.toggle('open')));
  const now=new Date();$('#year')&&($('#year').textContent=now.getFullYear());$('#edition-date')&&($('#edition-date').textContent=new Intl.DateTimeFormat('en',{weekday:'short',day:'2-digit',month:'short',year:'numeric'}).format(now).toUpperCase());
  loadNews();
  // Poll the public JSON feed. New breaking stories alert visitors who have this page open.
  setInterval(async()=>{try{const r=await fetch('news.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const data=await r.json();const fresh=data.articles||[];const known=new Set(articles.map(a=>a.id));const added=fresh.filter(a=>!known.has(a.id));if(added.length){articles=fresh.sort((a,b)=>new Date(b.date)-new Date(a.date));renderHome();renderArchive();added.slice(0,3).forEach(a=>{if(a.breaking){toast('BREAKING: '+a.headline);if('Notification'in window&&Notification.permission==='granted')new Notification('VillaNews: Breaking alert',{body:a.headline,icon:'assets/icon-192.png',tag:a.id});}});}}catch(e){console.debug('News refresh skipped',e);}},30000);
})();
