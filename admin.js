(() => {
  const $ = s => document.querySelector(s);
  let articles = [];
  let editingId = null;
  const todayLocal = () => { const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16); };
  const status = msg => { $('#status').textContent=msg; };
  const esc = s => String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function makeId(){return 'vn-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);}
  function localDate(value){const d=new Date(value);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16);}
  function clearForm(){editingId=null;$('#story-form').reset();$('#author').value='VillaNews Staff';$('#date').value=todayLocal();$('#form-heading').textContent='WRITE A STORY';$('#save-btn').textContent='SAVE STORY';status('');}
  function render(){
    const box=$('#story-list');
    if(!articles.length){box.innerHTML='<p class="small-note">No stories in this feed yet. Write your first report.</p>';return;}
    box.innerHTML=articles.slice().sort((a,b)=>new Date(b.date)-new Date(a.date)).map(a=>`<div class="story-row"><div><strong>${esc(a.headline)}</strong><small>${esc(a.category)} · ${esc(a.author)} ${a.breaking?'· BREAKING':''}</small></div><div class="story-actions"><button data-edit="${esc(a.id)}" aria-label="Edit story">EDIT</button><button data-delete="${esc(a.id)}" aria-label="Delete story">×</button></div></div>`).join('');
  }
  function save(e){
    e.preventDefault();
    const headline=$('#headline').value.trim(), summary=$('#summary').value.trim(), body=$('#content').value.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
    if(!headline||!summary||!body.length){status('Headline, summary and article body are required.');return;}
    const date=new Date($('#date').value);
    if(Number.isNaN(date.getTime())){status('Please enter a valid publication date.');return;}
    const story={id:editingId||makeId(),headline,category:$('#category').value,date:date.toISOString(),author:$('#author').value.trim()||'VillaNews Staff',breaking:$('#breaking').checked,featured:$('#featured').checked,summary,content:body};
    if(story.featured)articles=articles.map(a=>({...a,featured:false}));
    if(editingId)articles=articles.map(a=>a.id===editingId?story:a);else articles.push(story);
    render();clearForm();status('Story saved to this browser draft. Export news.json to publish it.');
  }
  function edit(id){
    const a=articles.find(x=>x.id===id);if(!a)return;editingId=id;
    $('#headline').value=a.headline;$('#category').value=a.category;$('#author').value=a.author;$('#date').value=localDate(a.date);$('#summary').value=a.summary;$('#content').value=(a.content||[]).join('\n\n');$('#breaking').checked=!!a.breaking;$('#featured').checked=!!a.featured;
    $('#form-heading').textContent='EDIT STORY';$('#save-btn').textContent='UPDATE STORY';window.scrollTo({top:0,behavior:'smooth'});status('Editing '+a.headline);
  }
  $('#story-form').addEventListener('submit',save);
  $('#reset-btn').addEventListener('click',clearForm);
  $('#story-list').addEventListener('click',e=>{
    const editBtn=e.target.closest('[data-edit]'),delBtn=e.target.closest('[data-delete]');
    if(editBtn)edit(editBtn.dataset.edit);
    if(delBtn){const id=delBtn.dataset.delete;const a=articles.find(x=>x.id===id);if(!a||!confirm('Delete “'+a.headline+'” from this draft feed?'))return;articles=articles.filter(x=>x.id!==id);if(editingId===id)clearForm();render();status('Story deleted from this browser draft. Export news.json to publish the removal.');}
  });
  $('#download-btn').addEventListener('click',()=>{
    const data=JSON.stringify({articles:articles.slice().sort((a,b)=>new Date(b.date)-new Date(a.date))},null,2);
    const blob=new Blob([data],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='news.json';a.click();URL.revokeObjectURL(url);status('news.json exported. Replace the repository file and commit your changes.');
  });
  $('#import-btn').addEventListener('click',()=>$('#import-file').click());
  $('#import-file').addEventListener('change',async e=>{
    const file=e.target.files[0];if(!file)return;
    try{const data=JSON.parse(await file.text());if(!data||!Array.isArray(data.articles))throw new Error('Expected an object with an articles array.');articles=data.articles;render();status('Imported '+articles.length+' stories.');}
    catch(err){status('Could not import: '+err.message);}e.target.value='';
  });
  $('#start-empty-btn').addEventListener('click',()=>{if(!confirm('Remove all stories from this browser draft? Export afterward to publish the empty feed.'))return;articles=[];clearForm();render();status('Empty feed ready. Export news.json to remove all public stories.');});
  $('#date').value=todayLocal();render();
})();