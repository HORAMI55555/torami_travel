// One shuffle seed per history entry. Filters always project onto that order.
window.ToramiWorld = ({all,by,href,photo,imageAttrs,esc,heart,F,drops,dropUrl,track,sectionTitle}) => {
 const t=F.t, section=document.createElement('section'), anchor=document.querySelector('#travel-drops');
 if(!anchor||document.getElementById('world-feed'))return;
 section.id='world-feed';section.className='aurora-section';section.dataset.noTranslate='';
 const moods=[
 ['blue','海とリゾート','Beaches'],['city','街歩き','Cities'],['wild','自然と絶景','Nature'],
 ['relax','癒し','Resorts',d=>d.tags.includes('resort')],['hidden','非日常','Hidden gems'],
 ['scenery','写真映え','Scenery'],['solo','一人旅','Solo'],['winter','冬旅','Winter'],
 ['treat','ご褒美','Luxury',d=>d.tags.includes('luxury')],['value','コスパ','Value']
 ].map(([id,ja,en,test])=>({id,label:t(ja,en),test:test||drops.get(id).test})).filter(m=>all.some(m.test));
 let previous=history.state?.world;
 try{
  const bridge=JSON.parse(sessionStorage.getItem('torami-world-language')||'null');
  sessionStorage.removeItem('torami-world-language');
  if(bridge?.until>Date.now()&&bridge.lang===t('ja','en')&&bridge.path===location.pathname)previous=bridge;
 }catch{}
 let any=previous?.any??false,avoid=previous?.avoid||[];
 let seed=previous?.seed||Math.random()*2147483647|0,limit=previous?.limit||12,selected=new Set(previous?.moods||[]);
 function remember(){history.replaceState({...history.state,world:{seed,any,avoid,limit,moods:[...selected]}},'')}
 document.getElementById('language-toggle').addEventListener('click',()=>{
  try{sessionStorage.setItem('torami-world-language',JSON.stringify({...history.state.world,until:Date.now()+5000,lang:t('en','ja'),path:location.pathname,y:scrollY}))}catch{}
 },true);
 const options=moods.map(m=>`<button data-mood="${m.id}" aria-pressed="false">${m.label}</button>`).join('');
 section.innerHTML=sectionTitle('Discover the World',t('気分を選ぶか、シャッフルで偶然の出会いを。','Filter by mood or shuffle for a surprise.'))+`<div class="wf-controls"><button id="wf-shuffle" class="jewel-action">↻　${t('新しい旅に出会う','Shuffle destinations')}</button><a class="jewel-action" href="discover.html#daily-jewel">Daily Jewel ↗</a></div><div class="wf-tags">${options}</div><div class="wf-status jc"><label>${t("条件","Match")}<select id="wf-logic"><option value="all">${t("すべてに一致","All")}</option><option value="any">${t("いずれかに一致","Any")}</option></select></label><span role="status"></span><button id="wf-clear">${t('条件を解除','Clear filters')}</button></div><div class="wf-grid"></div><button id="wf-prev" class="jewel-action">${t('前の旅先','Previous places')}</button><button id="wf-more"  class="jewel-action">${t('もっと見る','Show more')} ＋</button>`;
 anchor.after(section);
 const $=s=>section.querySelector(s),grid=$('.wf-grid');
 const groups={country:[],city:[],album:[],photo:[],review:[],drop:[]};
 function add(k,id,d,title,sub,url,src){
  if(d?.image||src)groups[k].push({id:k+':'+id,d,title,sub,url,src,image:src||d.image,k});
 }
 for(const d of all)add('country',d.id,d,t(d.ja,d.en),t('国・地域','Destination'),href(d));
 for(const city of F.registeredCities()){
  const d=by(city.countryId+'~'+city.id),parent=by(city.countryId);
  if(d&&parent)add('city',d.id,d,t(d.ja,d.en),t(parent.ja,parent.en),href(d));
 }
 for(const a of window.TORAMI_ALBUMS||[])if(a.published&&a.cover&&by(a.countryId))
  add('album',a.id,by(a.countryId),t(a.title,a.titleEn||a.cityEn),'Travel Stories','diary.html?'+new URLSearchParams({country:a.countryId,city:a.cityKey}),a.cover);
 for(const a of window.TORAMI_ALBUMS||[])if(a.published&&by(a.countryId)){
  for(const p of a.photos||[])if(p.src&&p.src!==a.cover)add('photo',a.id+'/'+p.id,by(a.countryId),t(p.caption,p.captionEn)||t(a.title,a.titleEn),t('旅の写真','Travel photograph'),'diary.html?'+new URLSearchParams({country:a.countryId,city:a.cityKey,album:a.id,photo:p.id}),p.src)
 }
 for(const r of window.TORAMI_TRAVEL_REVIEWS?.items||[])if(r.publication==='public'&&by(r.countryId)){
  const d=by(r.countryId);
  add('review',r.id,d,t(r.name.ja,r.name.en)||r.name.ja,(r.kind==='hotel'?'Stay':'Experience')+' · '+t(d.ja,d.en)+(r.photo?'':t('のイメージ',' illustration')),href(d)+'?review='+encodeURIComponent(r.id)+'#review-'+encodeURIComponent(r.id),r.photo?.src);
 }
 for(const drop of drops.values()){
  if(drop.kind)continue;
  const d=all.find(a=>drop.test(a)&&a.code===drop.preferred)||all.find(drop.test);
  if(d)add('drop',drop.id,d,t(drop.ja,drop.en),t('編集部の特集','Editorial collection'),dropUrl(drop));
 }
 function order(){
  let n=seed;
  const random=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
  const queues={};
  for(const [k,list] of Object.entries(groups)){
   const a=queues[k]=list.slice();
   for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  }
  for(const q of Object.values(queues))q.sort((a,b)=>Number(avoid.includes(b.d.id))-Number(avoid.includes(a.d.id)));
  const result=[],slots=['country','city','album','country','drop','city','country','review','country','city','photo','country'];
  while(Object.values(queues).some(a=>a.length))for(const k of slots){
   const q=queues[k];if(!q.length)continue;
   let i=q.length-1;
   const repeat=x=>result.slice(-4).some(o=>o.image===x.image||(o.d.parentId||o.d.id)===(x.d.parentId||x.d.id));
   while(i>0&&repeat(q[i]))i--;
   if(repeat(q[i])&&Object.values(queues).some(z=>z.some(x=>!repeat(x))))continue;
   result.push(q.splice(i,1)[0]);
  }
  return result;
 }
 let list=order(),offset=0;
 const small=matchMedia('(max-width:767px)');
 small.addEventListener('change',()=>draw());

 // Native lazy-loading alone may request images several screens away.
 function loadArt(frame){
  const slot=frame.querySelector('template');
  if(slot)frame.replaceChildren(slot.content);
 }
 const near=window.IntersectionObserver&&new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){loadArt(e.target);near.unobserve(e.target)}
 },{rootMargin:'440px 0px'});
 function observeArt(){
  grid.querySelectorAll('picture').forEach(el=>{if(el.firstElementChild?.tagName==='TEMPLATE')near?near.observe(el):loadArt(el)});
 }
 window.addEventListener('pagehide',()=>near?.disconnect());
 window.addEventListener('pageshow',e=>{if(e.persisted)observeArt()});
 function draw(){
  near?.disconnect();
  const active=moods.filter(m=>selected.has(m.id));
  const rows=list.filter(x=>!active.length||x.k!=='drop'&&active[any?'some':'every'](m=>m.test(x.d)));
  for(let i=1;i<rows.length;i++)if(rows[i].image===rows[i-1].image){
   const j=rows.findIndex((x,j)=>j>i&&x.image!==rows[i].image);
   if(j>0)[rows[i],rows[j]]=[rows[j],rows[i]];
   else if(rows.slice(0,i).every(x=>x.image===rows[i].image))break;
  }
  offset=Math.max(0,limit-48);
  const markup=rows.slice(offset,limit).map((x,i)=>`<article class="frame-${(i+Math.floor(i/3))%3}" data-world-id="${esc(x.id)}"><a href="${esc(x.url)}"><picture><template>${x.src?`<img ${imageAttrs(x.src)} loading="lazy" alt="">`:photo(x.d)}</template></picture><span>${esc(x.sub)}</span><strong>${esc(x.title)}</strong></a>${x.k==='drop'?F.editButton('drop-'+x.id.slice(5),x.d.id):['city','country'].includes(x.k)?heart(x.d):''}</article>`);
  const columns=small.matches?2:3;
  grid.innerHTML=markup.length?Array.from({length:columns},(_,col)=>'<div>'+markup.filter((_,i)=>i%columns===col).join('')+'</div>').join(''):`<p>${t('組み合わせに合う旅先がありません。条件を減らしてみてください。','No matches. Try fewer filters.')}</p>`;
  observeArt();
  $('.wf-status span').textContent=rows.length?`${offset+1}–${Math.min(limit,rows.length)} / ${rows.length}${t('件',' results')}`:t('0件','0 results');
  $('#wf-prev').hidden=offset===0;$('#wf-clear').disabled=!selected.size;$('#wf-more').hidden=limit>=rows.length;
  section.querySelectorAll('[data-mood]').forEach(b=>b.setAttribute('aria-pressed',selected.has(b.dataset.mood)));
  remember();
 }
 $('#wf-logic').value=any?'any':'all';
 $('#wf-logic').onchange=e=>{any=e.target.value==='any';limit=12;draw();track('mood_filter',any?'any':'all')};
 section.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='wf-prev'){limit=Math.max(12,limit-48);draw();section.scrollIntoView({block:'start'});return}
  if(b.id==='wf-more'){
   const firstNew=limit;limit+=12;draw();
   const next=grid.querySelector('div:first-child article:nth-child('+(1+(firstNew-offset)/(small.matches?2:3))+') a')||grid.querySelector('article:last-child a');
   next?.focus({preventScroll:true});next?.scrollIntoView({block:'start'});return
  }
  if(b.id==='wf-shuffle'){
   const ids=new Set([...grid.querySelectorAll('article')].map(e=>e.dataset.worldId));
   avoid=list.filter(x=>ids.has(x.id)).map(x=>x.d.id);
   seed=(Math.random()*2147483647)|0;list=order();track('discover_shuffle')}
  else if(b.id==='wf-clear')selected.clear();
  else if(b.dataset.mood){const key=b.dataset.mood;selected.has(key)?selected.delete(key):selected.add(key);track('mood_filter',key)}
  else return;
  limit=12;draw();
 };
 draw();
 if(window.IntersectionObserver){const observer=new IntersectionObserver(items=>{if(items.some(e=>e.isIntersecting)){track('world_feed_view');observer.disconnect()}});observer.observe(section)}
 if(previous?.y)requestAnimationFrame(()=>scrollTo({top:previous.y,behavior:'instant'}));
};
