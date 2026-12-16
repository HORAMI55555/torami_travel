// My Trip extensions. Linked by IDs, never copies a person's plan into a public URL.
window.JourneyStudio=({t,esc,all,by,href,state,save,track,fav,drops,dropUrl,cities,refresh,selectTrip,activeTrip,tab})=>{
 const host=document.querySelector('#trip-panel'),M=window.TORAMI_MONEY,notice=window.jewelNotice,box=document.createElement('section');
 box.className='jc jc-panel journey';box.dataset.noTranslate='';
 const q=new URLSearchParams(location.search),name=d=>d?t(d.ja,d.en):'—',now=new Date(),date=new Date(Date.now()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
 const $=s=>box.querySelector(s),on=(s,fn)=>{if($(s))$(s).onclick=fn};
 const colors=['Aquamarine','Emerald','Champagne','Rose Quartz','Amethyst'],tones=['#126371','#155842','#775026','#8b3859','#543975'];
 const opt=(a,val)=>a.map(([v,n])=>`<option value="${esc(v)}" ${String(val)===String(v)?'selected':''}>${esc(n)}</option>`).join('');
 const field=(k,l,v='',type='text',attrs='')=>`<label>${l}<input type="${type}" name="${k}" value="${esc(v)}" ${attrs}></label>`;
 const sel=(k,l,a,v)=>`<label>${l}<select name="${k}">${opt(a,v)}</select></label>`;
 const tone=v=>sel('color',t('宝石色','Jewel'),colors.map((n,i)=>[i,n]),v);
 const btn=(k,l,s='')=>`<button type="button" class="${s}" data-op="${esc(k)}" ${k.startsWith('up:')?'aria-label="'+t('上へ移動','Move up')+'"':k.startsWith('down:')?'aria-label="'+t('下へ移動','Move down')+'"':''}>${esc(l)}</button>`;
 const send=`<button class="precious">${t('保存','Save')}</button>`;
 const fields=f=>Object.fromEntries(new FormData(f)),uid=()=>crypto.randomUUID();
 const link=(id,label)=>`<a class="jc-btn" href="my-trip.html?place=${encodeURIComponent(id)}#boarding-pass">${label}</a>`;
 const plans=state.trips,planOptions=plans.map(p=>[p.id,p.title]),dests=all.map(d=>[d.id,name(d)]).concat(cities.map(c=>[c.countryId+'~'+c.id,t(c.ja,c.en)+' · '+name(by(c.countryId))]));
 const studio=state.studio??={boards:[],stamps:{},profile:{},plans:{}},boards=studio.boards;
 const extras=id=>studio.plans[id]??={places:[],events:[],expenses:[],bookings:[],boards:[],memo:'',best:'',currency:'JPY'};
 const ok=()=>{if(!save()){location.reload();return false}return true};
 const done=()=>{if(ok())notice(t('保存しました','Saved'))};
 function download(blob,file){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
 function drop(rows,i,draw){const [row]=rows.splice(i,1);if(ok()){draw();notice(t('削除しました','Deleted'),()=>{rows.splice(i,0,row);if(ok())draw()})}}
 function move(a,i,k){if(i+k>=0&&i+k<a.length)[a[i],a[i+k]]=[a[i+k],a[i]]}
 function print(node){
  const wrap=document.createElement('div');wrap.id='jc-print';wrap.className='jc';wrap.append(node);
  document.body.append(wrap);document.body.classList.add('jc-printing');
  window.addEventListener('afterprint',()=>{wrap.remove();document.body.classList.remove('jc-printing')},{once:true});window.print()
 }
 function makeTrip(ids,title,board,source,row){
  const target=$('[name=addplan]')?.value;
  if(!ids.length&&!board)return;
  let p=plans.find(x=>x.id===target);
  if(target&&!p)return;
  if(!p){
   const old=plans.find(x=>(source&&extras(x.id).source===source)||(row?.plan&&x.id===row.plan));
   if(old&&!board){selectTrip(old.id);return}
   if(!board&&!confirm(t('新しい旅行計画を作りますか？','Create a new plan?')))return;
   p={id:uid(),title:(row?.title||title).slice(0,100),country:ids[0]?.split('~')[0]||'',start:row?.ticket?.start||'',end:row?.ticket?.end||'',costs:{},days:[],packing:[]};plans.push(p);
   extras(p.id).source=source||'';
  }

  const ext=extras(p.id);
  ext.places=[...new Set(ext.places.concat(ids))].filter(id=>id!==p.country);
  const ref=(window.TORAMI_TRAVEL_REVIEWS?.items||[]).find(x=>'review:'+x.id===q.get('item')&&x.publication==='public');
  if(board){const ids=boards.find(x=>x.id===board)?.items||[];ext.references=[...new Set([...(ext.references||[]),...ids.filter(id=>!id.startsWith('place:')&&!id.startsWith('review:')&&items.has(id))])];ext.reviews=[...new Set([...(ext.reviews||[]),...ids.filter(x=>x.startsWith('review:')).map(x=>x.slice(7))])]}
  if(ref&&!board)ext.reviews=[...new Set([...(ext.reviews||[]),ref.id])];
  if(row){ext.tickets=[...new Set([...(ext.tickets||[]),String(row.id)])]}
  if(board&&!ext.boards.includes(board))ext.boards.push(board);
  if(ok()){if(!target)track('plan_created');selectTrip(p.id)}
 }
 const items=new Map();
 if(tab===2){
  host.prepend(box);
  const add=(id,d,label,src,url)=>{if(d)items.set(id,{id,d,label,src:src||'assets/img/'+d.image,url:url||href(d)})};
  for(const d of all)add('place:'+d.id,d,name(d));
  for(const [id] of dests.slice(all.length)){const d=by(id);add('place:'+id,d,name(d))}
  const saved=new Set(fav().map(id=>'place:'+id));
  for(const a of window.TORAMI_ALBUMS||[])if(a.published){
   const url='diary.html?'+new URLSearchParams({country:a.countryId,city:a.cityKey,album:a.id});
   add('album:'+a.id,by(a.countryId),t(a.title,a.titleEn),a.cover,url);
   if(state.albumIds.includes(a.id))saved.add('album:'+a.id);
   a.photos.forEach(p=>{let key=a.id+'/'+p.id;add('photo:'+key,by(a.countryId),t(p.caption,p.captionEn)||a.title,p.src,url+'&photo='+encodeURIComponent(p.id));if(state.photoIds.includes(key))saved.add('photo:'+key)})
  }
  for(const r of window.TORAMI_TRAVEL_REVIEWS?.items||[])if(r.publication==='public'){let d=by(r.countryId);add('review:'+r.id,d,t(r.name.ja,r.name.en),r.photo?.src,href(d)+'?review='+encodeURIComponent(r.id)+'#review-'+encodeURIComponent(r.id));if(state.reviewIds.includes(r.id))saved.add('review:'+r.id)}
  for(const ref of [...state.editIds,...boards.flatMap(b=>b.items.filter(i=>i.startsWith('edit:')).map(i=>i.slice(5)))]){
   const [k,id]=ref.split('/'),d=by(id),dd=drops.get(k.slice(5));add('edit:'+ref,d,dd?t(dd.ja,dd.en):k,null,dd&&dropUrl(dd));if(state.editIds.includes(ref))saved.add('edit:'+ref)
  }
  const incoming=q.get('item')||'place:'+q.get('place');if(items.has(incoming))saved.add(incoming);
  let current=q.get('board')||history.state?.collection,editing=false,work,filter='',sort='manual';
  if(items.has(incoming)&&q.has('place'))current=null;
  const missing=t('現在表示できません','Currently unavailable');
  const photo=(c)=>c?.src?`<img loading="lazy" alt="" src="${esc(c.src)}">`:'';
  const catalog=b=>[...new Set([b.cover,...b.items])].filter(id=>b.items.includes(id)).map(id=>items.get(id)).filter(Boolean);
  const cover=b=>`<span class="collage">${catalog(b).slice(0,4).map(photo).join('')||'<b>◇</b>'}</span>`;
  const go=id=>{
   editing=false;current=id;filter='';sort='manual';
   const u=new URL(location.href);u.searchParams.delete('board');
   history.replaceState({...history.state,collection:id},'',u);draw();box.scrollIntoView({block:'start'})
  };
  const sync=()=>{if($('#board-info'))Object.assign(work,fields($('#board-info')))};
  function draw(){
   const real=boards.find(b=>b.id===current),a=editing?work:real;
   box.dataset.collection=real?.id||'';
   const head=`<p class="eyebrow">MY COLLECTION</p><h2>Travel Boards</h2>`;
   const bar=`<input type="search" id="board-filter" value="${esc(filter)}" placeholder="${t('名前・旅先で検索','Search collection')}" aria-label="${t('検索','Search')}">`;
   const key=id=>items.get(id)?.label||missing;
   if(!a){
    const choice=items.get(incoming);
    box.innerHTML=head+(choice?`<p class="jc-tile">${esc(choice.label)} · ${t('保存するボードを開いて「追加」、または新規作成。','Open a board and choose Add, or create a new board.')}</p>`:!boards.length?`<a class="dream-link" href="destinations.html#dream">${t('心に残る景色をひとつのボードに。','Collect the places you keep dreaming of.')} →</a>`:'')+`<div class="jc-line">${bar}<a href="destinations.html">Explore ↗</a></div><div class="board-grid">${boards.map((b,i)=>`<button class="board-cover" style="--tone:${tones[b.color]}" data-op="open:${i}">${cover(b)}<strong>${esc(b.title)}</strong><small>${b.items.length} ${t('件','items')}</small></button>`).join('')}<button class="board-cover" data-op="new"><span class="collage"><b>＋</b></span><strong>${t('新規ボード','New board')}</strong></button></div>`;
   }else if(editing){
    box.innerHTML=`<h2>${real?t('ボードを編集','Edit board'):t('新しいボード','New board')}</h2><form id="board-info" data-board="${boards.indexOf(real)}"><div class="jc-grid">${field('title',t('ボード名','Board name'),a.title,'text','required maxlength=60')+field('note',t('説明','Description'),a.note,'text','maxlength=180')+tone(a.color)+sel('cover',t('表紙の1枚目','Lead photo'),[['',t('自動','Auto')],...a.items.map(id=>[id,key(id)])],a.cover)}</div><div class="jc-line">${send}${btn('cancel',t('キャンセル','Cancel'))}</div></form>`;
    $('#board-info').onsubmit=e=>{
     e.preventDefault();sync();if(!a.title.trim())return notice(t('名前を入力してください','Enter a name'));
     if(real)Object.assign(real,a);else boards.unshift(a);
     for(const [id,list] of transfers){const dest=boards.find(b=>b.id===id);if(dest)dest.items=[...new Set([...dest.items,...list])]}
     if(ok()){if(!real)track('board_created');if(added)track('board_save');go(a.id);window.jewelPulse?.('save');notice(t('保存しました','Saved'))}
    }
   }else{
    box.innerHTML=`<div class="jc-line">${btn('list',t('‹ 一覧','‹ Collection'))}${btn('modify',t('編集','Edit'))}<details><summary>${t('管理','Manage')}</summary>${btn('copy',t('複製','Duplicate'))+btn('up','↑')+btn('down','↓')+btn('delete',t('削除','Delete'))}</details></div><h2>${esc(a.title)}</h2><p>${esc(a.note)} · ${a.items.length} ${t('件','items')}</p>${bar}${sel('sort',t('並び順','Order'),[['manual',t('保存順','Custom')],['alpha',t('名前順','Name')]],sort)}`;
    $('[name=sort]').onchange=e=>{sort=e.target.value;draw()}
   }
   if(a){
    const available=[...saved].filter(id=>items.has(id)&&!a.items.includes(id));
    box.insertAdjacentHTML('beforeend',available.length?`<form class="jc-line" id="board-add">${sel('item',t('保存したものから','From saved'),available.map(id=>[id,key(id)]),incoming)}<button>${t('＋ 追加','＋ Add')}</button></form>`:`<a href="destinations.html">${t('Exploreで旅先を保存する','Save places in Explore')} →</a>`);
    if($('#board-add'))$('#board-add').onsubmit=e=>{
     e.preventDefault();const id=fields(e.target).item;if(!available.includes(id))return;
     if(editing){sync();added=true}else if(!real)return;
     a.items.push(id);if(!editing){if(!ok())return;track('board_save');notice(t('追加しました','Added'))}draw()
    };
    if(!editing&&a.items.some(k=>k.startsWith('place:'))){
     const item=a.items.find(k=>k===incoming)||a.items.find(k=>k.startsWith('place:'));
     if(item.startsWith('place:'))box.insertAdjacentHTML('beforeend',`<a class="dream-link" href="my-trip.html?lang=${t('ja','en')}&amp;place=${encodeURIComponent(item.slice(6))}#boarding-pass">${window.jewelIcon('ticket')} Dream Ticket · ${esc(key(item))} →</a>`)
    }
    const rows=a.items.map((id,i)=>({id,i,c:items.get(id)}));
    if(!editing&&sort==='alpha')rows.sort((l,r)=>key(l.id).localeCompare(key(r.id)));
    box.insertAdjacentHTML('beforeend',`<div class="collection-tiles ${editing?'edit':''}">${rows.map(({c,id,i})=>`<article data-index="${i}">${c?`<a href="${esc(c.url)}"><span class="collage">${photo(c)}</span>${esc(c.label)}</a>`:missing}${editing?`<div class="jc-line">${btn('prev:'+i,'↑')+btn('next:'+i,'↓')+btn('remove:'+i,t('外す','Remove'))}${real&&boards.length>1?sel('target',t('他のボード','Another board'),boards.filter(b=>b!==real).map(b=>[b.id,b.title]))+btn('move:'+i,t('移動','Move'))+btn('also:'+i,t('両方に保存','Save in both')):''}</div>`:c?link(c.d.id,t('搭乗券','Ticket')):''}</article>`).join('')}</div>`);
    if(!editing&&rows.some(x=>x.c)){
     const linked=plans.filter(p=>studio.plans[p.id]?.boards.includes(a.id));
     box.insertAdjacentHTML('beforeend',`<section class="jc-tile merge-panel"><h3>Journey Studio</h3>${linked.map(p=>btn('visit:'+plans.indexOf(p),t('開く · ','Open · ')+p.title)).join('')}${sel('addplan',t('旅行を選ぶ · 新規または既存','Create a trip or choose an existing trip'),[['',t('新しい旅行','New trip')],...planOptions],linked[0]?.id||'')}<div class="delta"></div></section>`);
     const delta=()=>{
      const p=plans.find(x=>x.id===$('[name=addplan]').value),ext=p&&studio.plans[p.id];
      const has=({id,c})=>p&&(id.startsWith('place:')?p.country===c.d.id||ext?.places.includes(c.d.id):id.startsWith('review:')?ext?.reviews?.includes(id.slice(7)):ext?.references?.includes(id));
      const live=rows.filter(x=>x.c),pending=live.filter(x=>!has(x));
      $('.delta').innerHTML=`<p>${t('追加済み','Added')} ${live.length-pending.length}　·　${t('新規','New')} ${pending.length}</p><ul>${live.map(x=>`<li>${has(x)?t('追加済み','Added'):t('未追加','New')} · ${esc(key(x.id))}</li>`).join('')}</ul>${pending.length?btn('plan',p?t('未追加分を反映','Add missing items'):t('旅行計画を作成','Create trip'),'precious'):t('すべて追加済み','Up to date')}`;
     };
     $('[name=addplan]').onchange=delta;delta()
    }
   }
   if($('#board-filter')){
    const apply=()=>box.querySelectorAll(a?'article[data-index]':'[data-op^="open:"]').forEach(el=>{
     const b=a||boards[+el.dataset.op.split(':')[1]];
     el.hidden=!(a?key(a.items[+el.dataset.index]):[b.title,b.note,...b.items.map(key)].join(' ')).toLowerCase().includes(filter.toLowerCase())
    });
    $('#board-filter').oninput=e=>{filter=e.target.value;apply()};apply()
   }
   box.onclick=e=>{
    const b=e.target.closest('[data-op]');if(!b)return;const [op,n]=b.dataset.op.split(':'),i=Number(n);
    if(op==='open')return go(boards[i].id);
    if(op==='list'||op==='cancel')return go(op==='list'?null:real?.id);
    if(op==='modify'||op==='new'){transfers=new Map();added=false;editing=true;work=real?structuredClone(real):{id:uid(),title:'',note:'',color:0,items:items.has(incoming)?[incoming]:[]};if(!real&&work.items.length)added=true;draw();$('[name=title]').focus();return}
    if(!a)return;
    if(op==='visit')return selectTrip(plans[i].id);
    if(op==='plan')return makeTrip(a.items.map(x=>items.get(x)?.d.id).filter(Boolean),a.title,a.id,'board:'+a.id);
    if(op==='delete'){if(confirm(t('ボードだけを削除しますか？','Delete only this board?')))drop(boards,boards.indexOf(a),()=>go(null));return}
    if(op==='copy'){const id=uid();boards.unshift({...structuredClone(a),id,title:(a.title+' · 2').slice(0,60)});if(ok())go(id);return}
    if(['up','down'].includes(op)){move(boards,boards.indexOf(a),op==='up'?-1:1);if(ok())go(null);return}
    if(!editing)return;
    sync();
    if(['prev','next'].includes(op))move(a.items,i,op==='prev'?-1:1);
    if(op==='remove')a.items.splice(i,1);
    if(['move','also'].includes(op)){
     const id=b.closest('article').querySelector('select').value;
     transfers.set(id,[...(transfers.get(id)||[]),a.items[i]]);added=true;
     if(op==='move')a.items.splice(i,1);notice(t('保存すると反映されます','Pending until you save'))
    }
    if(!a.items.includes(a.cover))a.cover='';draw()
   }
  }
  let transfers=new Map(),added=false;
  box.addEventListener('error',e=>{if(e.target.matches('img'))e.target.replaceWith(document.createTextNode('◇'))},true);
  box.addEventListener('draft',e=>{sync();e.detail.boardDraft={work,transfers:[...transfers],added}});
  box.addEventListener('resume',e=>{if(editing&&e.detail?.work){work=e.detail.work;transfers=new Map(e.detail.transfers);added=e.detail.added;draw()}});
  draw();return
 }

 if(tab===3){
  host.prepend(box);const p=plans.find(p=>p.id===activeTrip),ext=p&&extras(p.id),days=(a,b)=>a&&b?Math.floor((Date.parse(b)-Date.parse(a))/86400000)+1:0;
  const prep=p=>p.packing.length?Math.round(100*p.packing.filter(x=>x.done).length/p.packing.length)+'%':'—';
  const tripState=p=>!p.start?t('日付未定','Undated'):p.start>date?'D−'+(days(date,p.start)-1):(p.end||p.start)<date?t('終了','Past'):t('旅行中','Travelling');
  const place=q.get('place'),from=q.get('pass'),tickets=window.ToramiPass;
  let wallet=[];try{wallet=tickets.read()}catch{}
  function ledger(p,ext){
  const scale=r=>{const c=r.base;if(r.iso===ext.currency)return 1;if(!c)return NaN;if(!Number.isFinite(r.rate)||r.rate<=0)return NaN;if(c===ext.currency)return r.rate;
    const bridge=M.quote(1,c,ext.currency);return bridge.rate?r.rate*bridge.rate:NaN};
  const validCurrency=c=>M.currencies.includes(c);
  const converted=r=>validCurrency(r.iso)?r.amount*scale(r):NaN;
  const fmt=n=>!Number.isFinite(n)?t('換算不可','Unavailable'):Number(n.toFixed(2)).toLocaleString()+' '+ext.currency;
  const total=()=>Object.values(p.costs).reduce((a,b)=>a+b,0);
  const base=()=>M.quote(total(),'JPY',ext.currency).amount,spent=()=>ext.expenses.reduce((a,b)=>a+converted(b),0);
  const sorted=k=>[...ext[k]].sort((a,b)=>a.date.localeCompare(b.date)||(k==='events'&&ext.manual?0:(a.time||'24:00').localeCompare(b.time||'24:00'))||((a.order??1e8)-(b.order??1e8)));
   return {scale,validCurrency,converted,fmt,total,base,spent,sorted}
  }
  function lounge(grid){
   const node=document.createElement('section');node.id='lounge';grid.before(node);
   const icon=window.jewelIcon;
   const status=r=>!r.start?0:r.start>date?1:(r.end||r.start)<date?3:2;
   const weight=[2,1,0,3];
   const list=plans.slice().sort((a,b)=>weight[status(a)]-weight[status(b)]||(status(a)===3?b.start.localeCompare(a.start):a.start.localeCompare(b.start)));
   if(!list.length){
    node.innerHTML=`<a class="dream-link" href="destinations.html?lang=${t('ja','en')}#dream">${icon('dream')} ${t('旅の気分から始める','Find your next destination')} →</a>`;
    return
   }
   function drawTrip(r){
    const i=status(r),d=by(r.country),x=studio.plans[r.id]||{currency:'JPY',expenses:[],events:[],bookings:[]};
    const {base,spent,fmt,sorted}=ledger(r,x),limit=base(),cost=spent(),next=sorted('events').find(e=>i!==2||e.date>=date);
    const linked=wallet.find(a=>a.plan===r.id||x.tickets?.includes(String(a.id))||x.source==='pass:'+a.id);
    const label=t(['夢の旅','出発まで','旅の途中','思い出'],['Dream','Upcoming','Travelling','Memories'])[i],lang=t('ja','en');
    const ticketURL='my-trip.html?lang='+lang+'&amp;plan='+encodeURIComponent(r.id)+(i===3?'&amp;edition=memory':'')+'#boarding-pass';
    const tile=(k,ic,title,text)=>`<button data-pane="${k}">${icon(ic)}<strong>${title}</strong><span>${text}</span></button>`;
    node.innerHTML=`<div class="lounge-title"><h3>${icon('lounge')} Departure Lounge</h3>${plans.length>1?sel('journey',t('旅行を選ぶ','Switch trip'),planOptions,r.id):''}</div>
     <article>${d?.image?`<img alt="" src="assets/img/${esc(d.image)}">`:''}
     <div><span class="eyebrow">${label} ${i===1?days(date,r.start)-1+t('日',' days to go'):''}</span><h2>${esc(r.title)}</h2><p>${esc(name(d))} · ${esc([r.start,r.end].filter(Boolean).join(' – '))||t('日付未定','Dates open')}</p>
      <button class="precious" data-pane="${[0,3,0,4][i]}">${t(['旅程を描く','持ち物を確認','予定を見る','思い出を書く'],['Sketch an itinerary','Check packing','View itinerary','Write a memory'])[i]} →</button>
      <button data-pane="edit">${t('旅行を編集','Edit trip')}</button></div></article>
     <div class="prep-grid">
      <a href="${linked?'my-trip.html?lang='+lang+'&amp;ticket='+linked.id+'#boarding-pass':ticketURL}">${linked?`<span class="wallet-thumb">${tickets.thumbnail(linked)}</span>`:icon('ticket')}<strong>${linked?t('搭乗券を見る','View ticket'):t('搭乗券を作る','Create ticket')}</strong></a>
      ${tile(3,'bag',t('持ち物','Packing'),r.packing.length?`${r.packing.filter(v=>v.done).length}/${r.packing.length} · ${prep(r)}`:t('未設定','Not set'))}
      ${tile(1,'calendar',t('予約メモ','Booking notes'),x.bookings.length+t('件',' recorded'))}
      ${tile(2,'budget',t('予算と支出','Budget & spend'),`${limit?fmt(limit):t('予算未設定','No budget')} / ${fmt(cost)}${limit?'<br>'+t('残り ','Left ')+fmt(limit-cost):''}`)}
      ${tile(0,'plane',t('旅程','Itinerary'),next?esc([next.date,next.time,next.title].filter(Boolean).join(' · ')):t('予定なし','No plans'))}
      <a href="${d?esc(href(d))+'#essentials':'https://www.anzen.mofa.go.jp/'}">${icon('explore')}<strong>${t('渡航の基本','Essentials')}</strong>${t('公式情報を確認','Check official sources')} ↗</a>
     </div>
     <div class="jc-line"><button data-pane="overview">${t('旅行詳細','Trip overview')}</button>
      ${i===3?`<a href="my-trip.html?lang=${lang}#map">${t('訪問国を登録','Log a visit')}</a><a href="${ticketURL}">Memory Ticket</a><a href="my-trip.html?lang=${lang}#postcard">Jewel Postcard</a>`:''}
      <small>${t('登録日程に基づく表示です。予約状況は各社でご確認ください。','Based on saved dates. Check reservations with your provider.')}</small></div>`;
    const selector=node.querySelector('select');if(selector)selector.onchange=()=>{drawTrip(plans.find(p=>p.id===selector.value));node.querySelector('select').focus({preventScroll:true})};
    node.onclick=e=>{
     const pane=e.target.closest('[data-pane]')?.dataset.pane;if(!pane)return;
     selectTrip(r.id);
     if(pane!=='overview')host.querySelector(pane==='edit'?'[data-op=change]':'[data-op="tab:'+pane+'"]')?.click();
     host.scrollIntoView()
    }
   }
   drawTrip(list.find(r=>r.id===history.state?.lastLounge)||list[0]);
   if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(([e])=>{if(e.isIntersecting){observer.disconnect();if(!window.loungeSeen){track('departure_lounge_open');window.loungeSeen=true}}});
    observer.observe(node);host.addEventListener('redraw',()=>observer.disconnect(),{once:true})
   }
  }

  if(!plans.length&&!by(place)){box.remove();return}
  const fromTicket=wallet.find(r=>String(r.id)===from);
  box.innerHTML=`<h2>Journey Studio</h2>${by(place)?`<div class="jc-tile">${esc(name(by(place)))}${sel('addplan',t('追加先','Add to'),[['',t('新規','New')],...planOptions])}${btn('add',t('旅行に追加','Add to trip'),'precious')}</div>`:''}
  <div class="jc-grid">${plans.map((r,i)=>`<article class="jc-tile"><small>${tripState(r)} · ${esc(r.start)} – ${esc(r.end)}</small><h4>${esc(r.title)}</h4>${esc(name(by(r.country)))} · ${t('準備','Packed')} ${prep(r)}<br>${btn('select:'+i,t('開く','Open'),r===p?'precious':'')}</article>`).join('')}</div>`;
  on('[data-op=add]',()=>makeTrip([place],name(by(place)),null,fromTicket?'pass:'+from:'via:'+(q.get('item')||place),fromTicket));
  box.querySelectorAll('[data-op^="select:"]').forEach(b=>b.onclick=()=>selectTrip(plans[+b.dataset.op.split(':')[1]].id));
  const f=host.querySelector('#planner-form');
  if(f)f.hidden=true;
  const viewing=p&&history.state?.toramiTripView===p.id&&!by(place);
  if(!viewing){
   const grid=$('.jc-grid');grid.className='trip-cards';
   grid.innerHTML=plans.map((r,i)=>{
    const dest=by(r.country),count=wallet.filter(x=>x.plan===r.id||studio.plans[r.id]?.tickets?.includes(String(x.id))||studio.plans[r.id]?.source==='pass:'+x.id).length;
    return `<button class="trip-cover" data-op="select:${i}"><span class="collage">${dest?.image?`<img src="assets/img/${esc(dest.image)}" alt="" loading="lazy">`:'<b>◇</b>'}</span><small>${tripState(r)} · ${esc(name(dest))}</small><strong>${esc(r.title)}</strong><small>${esc([r.start,r.end].filter(Boolean).join(' – '))}</small><small>${t('準備','Packed')} ${prep(r)} · ${t('搭乗券','Tickets')} ${count}</small></button>`
   }).join('');
   if(!by(place))lounge(grid);
   grid.onclick=e=>{const b=e.target.closest('[data-op]');if(b)selectTrip(plans[+b.dataset.op.split(':')[1]].id)};
   return
  }
  host.querySelector('#trip-new').parentElement.hidden=true;
  box.innerHTML=`<div class="jc-line">${btn('back',t('‹ 旅行一覧','‹ All trips'))}${btn('change',t('旅行を編集','Edit trip'))}</div><p>${tripState(p)} · ${esc([p.start,p.end].filter(Boolean).join(' – '))} · ${t('準備','Packed')} ${prep(p)}</p>`;
  on('[data-op=back]',()=>{history.replaceState({...history.state,toramiTripView:null},'',location.href);refresh()});
  const showEdit=(focus=true)=>{f.hidden=false;hub.hidden=true;box.hidden=true;if(focus)f.elements.title.focus()};
  on('[data-op=change]',()=>showEdit());
  f.querySelector('.feature-actions').insertAdjacentHTML('beforeend',btn('discard',t('キャンセル','Cancel')));
  f.querySelector('[data-op=discard]').onclick=()=>{if(history.state?.creating){state.trips.splice(state.trips.indexOf(p),1);history.replaceState({...history.state,toramiTripView:null,creating:false},'',location.href);refresh()}else{const data=JSON.parse(localStorage.getItem('torami-my-trip')||'{}').trips?.find(x=>x.id===p.id);if(data)Object.assign(p,data);refresh()}};
  
  const hub=document.createElement('section');
  hub.className='jc jc-panel journey';hub.dataset.noTranslate='';f.after(hub);
  const sub=key=>document.getElementById(key);
  const jump=key=>{showEdit(false);const el=sub(key);el.open=true;el.scrollIntoView({block:'center'})};
  f.ontoggle=()=>{};
  const categories=t(['フライト','宿泊','交通','食事','観光','買い物','体験','写真','その他'],['Flight','Hotel','Transit','Food','Visit','Shopping','Activity','Photo','Other']);
  const kinds=['events','bookings','expenses'],lbl=t(['日別の予定','予約メモ','支出','持ち物','思い出'],['Itinerary','Bookings','Expenses','Packing','Memories']);
  let idx=-1,edit=-1;
  if(history.state?.creating){sub('trip-delete').hidden=true;sub('trip-print').hidden=true;showEdit()}
  const {scale,validCurrency,converted,fmt,total,base,spent,sorted}=ledger(p,ext);
  const packing=t([['ビーチ旅行','水着','日焼け止め','サンダル'],['冬・雪国','手袋','防寒靴','重ね着'],['一人旅','充電器','緊急連絡先','予備資金'],['都市旅行','歩きやすい靴','交通アプリ','折り畳み傘'],['長期旅行','洗濯用品','常備品','変換プラグ']],[['Beach','Swimwear','Sunscreen','Sandals'],['Snow','Gloves','Boots','Layers'],['Solo','Charger','Contacts','Backup funds'],['City','Walking shoes','Transit app','Umbrella'],['Long stay','Laundry kit','Personal supplies','Adapter']]);
  function tabulate(k,paper=false){
   let lastDate='';return sorted(k).map(r=>{let i=ext[k].indexOf(r),heading=k==='events'&&lastDate!==r.date;lastDate=r.date;return `${heading?'<h4 class="jc-date">'+esc(r.date)+'</h4>':''}<article class="jc-tile"><small>${esc(r.date)}　${esc(r.time)} · ${categories[r.cat]}</small><h4>${esc(r.title)}</h4>${esc(r.place)}　${esc(r.memo)}<p>${esc(r.amount)} ${esc(r.iso)}${r.iso!==ext.currency?' ≈ '+fmt(converted(r))+' · ECB '+esc(r.asOf||M.asOf)+' × '+Number(Number(r.rate).toFixed(6))+' '+esc(r.base||ext.currency)+(r.base&&r.base!==ext.currency?' → '+ext.currency+' ('+M.asOf+')':''):''}</p>${/^https?:\/\//.test(r.url)?`<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">URL ↗</a>`:''}${paper?'':`<div class="jc-line">${btn('edit:'+i,t('編集','Edit'))+btn('remove:'+i,t('削除','Delete'))}${k==='events'?btn('up:'+i,'↑')+btn('down:'+i,'↓'):''}</div>`}</article>`}).join('')
  }
  function summary(){
   const n=days(p.start,p.end),s=spent(),a=base(),max=Math.max(1,a,s);if(!Number.isFinite(max))return '<p role="alert">'+t('換算できない支出があります。通貨を確認してください。','Unconverted expense. Check currencies.')+'</p>';
   return `<h3>Budget Studio</h3><p>${t('予定','Planned')} ${fmt(a)} · ${t('支出','Spent')} ${fmt(s)}<br>${t('残額','Left')} ${fmt(a-s)} ${n>0?' · '+fmt(s/n)+' / '+t('日','day'):''}</p><progress max="${max}" value="${a}" aria-label="Budget"></progress><progress aria-label="Spent" max="${max}" value="${s}"></progress>
   ${categories.map((l,i)=>{let sum=ext.expenses.filter(r=>+r.cat===i).reduce((a,b)=>a+converted(b),0);return sum?`<p>${l} · ${fmt(sum)}</p>`:''}).join('')}<small>${M.note()} · ${t('記録時の換算額を保持。別通貨表示は掲載レートで再換算。','Recorded amounts are fixed. Cross-currency views use the displayed rate.')} · ${t('予定予算は円入力。支出は記録時レートを保持し、別通貨での表示には上記の参考為替を使用。','Budget in JPY. Original rates are retained. Display conversion uses the reference rate above.')}</small>`
  }
  function draw(){
   let k=kinds[idx],r=ext[k]?.[edit]||{};
   const linked=wallet.filter(x=>x.plan===p.id||'pass:'+x.id===ext.source||ext.tickets?.includes(String(x.id)));
   hub.innerHTML=`<h3>${esc(p.title)}</h3><div class="jc-line">${[p.country,...ext.places].filter(Boolean).map((id,i)=>i?btn('place:'+ext.places.indexOf(id),name(by(id))+' ×'):esc(name(by(id)))).join(' ')}
   ${(window.TORAMI_TRAVEL_REVIEWS?.items||[]).filter(x=>x.publication==='public'&&ext.reviews?.includes(x.id)).map(x=>`<a href="countries/${encodeURIComponent(x.countryId)}.html?review=${encodeURIComponent(x.id)}#review-${esc(x.id)}">${esc(t(x.name.ja,x.name.en))}</a>`).join(' ')}
   ${boards.filter(x=>ext.boards.includes(x.id)).map(x=>`<a href="my-trip.html?board=${encodeURIComponent(x.id)}#saved">${esc(x.title)}</a>`).join(' ')}
   ${linked.map(x=>`<a href="my-trip.html?ticket=${encodeURIComponent(x.id)}#boarding-pass">${esc(x.title||name(by(x.ticket.to)))}</a>`).join(' ')}
   <a href="my-trip.html?plan=${encodeURIComponent(p.id)}#boarding-pass">${t('＋ 搭乗券','＋ Ticket')}</a></div>
   <details><summary>${t('旅先を追加','Multi-city trip')}</summary>${sel('stop',t('国・都市','Place'),dests)}${btn('stop',t('追加','Add'))}</details>
   <div class="jc-line">${btn('overview',t('概要','Overview'))}${lbl.map((l,i)=>`<button data-op="tab:${i}" aria-pressed="${i===idx}">${esc(l)}</button>`).join('')}</div>
   ${idx===4?summary()+'<div class="jc-line">'+[p.country,...ext.places].map(id=>id.split('~')[0]).filter(id=>state.visited.includes(id)).map(id=>'<a class="jc-btn" href="#map">'+esc(name(by(id)))+' · Passport</a>').join('')+'</div>':''}
   ${idx===2?summary()+(sel('currency',t('基準通貨','Base currency'),M.currencies.map(x=>[x,x]),ext.currency)+btn('costs',t('予算を編集','Edit budget'))):''}
   ${idx===0?`<div class="jc-line">${sel('sequence',t('同じ日の順序','Within each day'),[['time',t('時刻順','Time')],['manual',t('手動順','Manual')]],ext.manual?'manual':'time')}${btn('notes',t('日別メモ','Day notes'))}</div>`:''}
   ${idx===-1?`<div class="jc-grid"><article class="jc-tile">${lbl[0]} · ${ext.events.length}<br>${lbl[1]} · ${ext.bookings.length}</article><article class="jc-tile">${t('支出','Spent')} · ${fmt(spent())}<br>${lbl[3]} · ${prep(p)}</article></div>`:idx<3?`<small>${idx===1?t('予約の控えです。カードや旅券番号を記入しないでください。','Notes only. Do not enter card or passport numbers.') :t('↑↓ は日内の手動順。日付の移動は編集から。ICSは時差変換しない現地時刻です。','Arrows reorder a day. Edit to move dates. ICS uses floating local time.')}</small>
   <form data-record="${edit}" id="js-entry"><div class="jc-grid">
   ${field('date',t('日付','Date'),r.date||p.start,'date','required')+field('time',t('時間','Time'),r.time,'time')+field('title',t('タイトル','Title'),r.title,'text','required maxlength=100')+sel('cat',t('分類','Category'),categories.map((x,i)=>[i,x]),r.cat)+field('place',t('場所','Location'),r.place)+field('url','URL',r.url,'url','pattern="https?://.+"')+field('memo',t('メモ','Note'),r.memo)+field('amount',idx===2?t('支出額','Amount'):t('予定金額','Estimate'),r.amount??0,'number','step="any" min="0" max="1000000000" required')+sel('iso',t('通貨','Currency'),M.currencies.map(x=>[x,x]),r.iso||ext.currency)}</div>
   ${send} ${edit>=0?btn('cancel',t('キャンセル','Cancel')):''}</form><div class="jc-grid">${tabulate(k)}</div>`:idx===3?`<p>${t('準備率','Packed')} ${prep(p)}</p><div class="jc-line">${packing.map(([l],i)=>btn('pack:'+i,l)).join('')}</div><a href="#packing-list">${t('持ち物を確認','Open list')}</a>`:`<label>${t('私の振り返り（非公開）','Private reflection')}<textarea name="memo">${esc(ext.memo)}</textarea></label>${field('best',t('最高の瞬間','Best moment'),ext.best)}<p>${fmt(spent())} · ${[p.country,...ext.places].filter(id=>state.visited.includes(id.split('~')[0])).map(id=>esc(name(by(id)))).join(' · ')}</p>${btn('memory',t('保存','Save'))} <a href="#passport">Passport</a> <a href="my-trip.html?lang=${t('ja','en')}#postcard">Jewel Postcard →</a>`}
   <div class="jc-line">${btn('ics','Calendar · ICS')+btn('csv','CSV')+btn('print','PDF / Print')}</div>`;
   const entry=hub.querySelector('form');
   if(entry)entry.onsubmit=e=>{
    e.preventDefault();const v=fields(entry);v.amount=Number(v.amount);if(!v.title.trim())return;
    const rate=r.iso===v.iso?r:M.quote(1,v.iso,ext.currency);
    if(!rate.rate)return notice(t('換算できません','Rate unavailable'));
    v.rate=rate.rate;v.asOf=rate.asOf||M.asOf;v.base=rate===r?r.base:ext.currency;v.id=r.id||uid();
    v.order=r.date===v.date&&Number.isSafeInteger(r.order)?r.order:ext[k].reduce((n,x)=>Math.max(n,x.order||0),ext[k].length)+1;
    if(edit<0)ext[k].push(v);else ext[k][edit]=v;
    edit=-1;done();draw()
   };
   hub.onchange=e=>{
    if(e.target.name==='sequence'){ext.manual=e.target.value==='manual';if(ext.manual&&!ext.events.some(r=>r.orderManual)){sortedByTime().forEach((x,i)=>{x.order=i;x.orderManual=true})}done();reorder()}
    if(e.target.name==='currency'&&validCurrency(e.target.value)){
     
     
     ext.currency=e.target.value;done();draw()
    }
   };
   function sortedByTime(){ext.manual=false;const arr=sorted('events');ext.manual=true;return arr}
   function reorder(){hub.querySelector('form + .jc-grid').innerHTML=tabulate(k)}
   hub.querySelector('a[href="#packing-list"]')?.addEventListener('click',e=>{e.preventDefault();jump('plan-pack')});
   hub.onclick=e=>{
    let el=e.target.closest('[data-op]');if(!el)return;
    const [op,num]=el.dataset.op.split(':'),i=+num;
    if(op==='overview'){idx=-1;draw();return}if(op==='costs'||op==='notes')return jump(op==='costs'?'plan-money':'free-days');
    if(op==='tab'||op==='cancel'||op==='edit'){if(op==='tab')idx=i;edit=op==='edit'?i:-1;draw();if(edit>=0)hub.querySelector('[name=title]').focus();return}
    if(op==='remove'){edit=-1;return drop(ext[k],i,draw)}
    if(op==='up'||op==='down'){
     const a=sorted(k),j=a.indexOf(ext[k][i]),h=j+(op==='up'?-1:1);
     if(!a[h]||a[j].date!==a[h].date)return notice(t('別の日へは編集で日付を変更してください','Edit the date to move to another day'));
     move(a,j,h-j);ext.manual=true;a.forEach((x,i)=>{x.order=i;x.orderManual=true});done();hub.querySelector('[name=sequence]').value='manual';reorder();return
    }
    if(op==='stop'){const id=hub.querySelector('[name=stop]').value;if(p.country!==id&&!ext.places.includes(id))ext.places.push(id)}
    if(op==='place')ext.places.splice(i,1);
    if(op==='memory'){ext.memo=hub.querySelector('textarea').value;ext.best=hub.querySelector('[name=best]').value}
    if(op==='pack'){
     for(const text of packing[i].slice(1))if(!p.packing.some(x=>x.text===text))p.packing.push({text,done:false});
     if(ok()){refresh();host.querySelector('[data-op=change]')?.click();sub('plan-pack').open=true;sub('plan-pack').scrollIntoView({block:'center'})}return
    }
    if(['csv','ics','print'].includes(op))return exportPlan(op);
    done();draw()
   }
  }
  function exportPlan(op){
   if(op==='print'){
    const paper=document.createElement('section');paper.innerHTML=`<h2>TORAMI · ${esc(p.title)}</h2><p>${esc(p.start)} — ${esc(p.end)} · ${[p.country,...ext.places].map(id=>esc(name(by(id)))).join(' · ')}</p>${summary()}${kinds.map((k,i)=>'<h3>'+lbl[i]+'</h3>'+tabulate(k,true)).join('')}${p.days.map(d=>'<p>'+esc(d.date)+' '+esc(d.note)+'</p>').join('')}<h4>${lbl[3]}</h4>${p.packing.map(x=>(x.done?'☑ ':'☐ ')+esc(x.text)).join('　')}`;return print(paper)
   }
   if(op==='csv'){
    const rows=[['type','date','time','title','category','place','memo','url','amount','currency','base','rate','asOf','converted','recordBase','recordRate','displayAsOf'],...Object.entries(p.costs).map(([k,v])=>['budget','','',k,'','','','',v,'JPY',ext.currency,M.quote(1,'JPY',ext.currency).rate,M.asOf,M.quote(v,'JPY',ext.currency).amount]),...p.days.map(d=>['note',d.date,'','','','',d.note]),...kinds.flatMap(k=>sorted(k).map(r=>[k,r.date,r.time,r.title,categories[r.cat],r.place,r.memo,r.url,r.amount,r.iso,ext.currency,Number.isFinite(scale(r))?scale(r):'',r.asOf,Number.isFinite(converted(r))?converted(r):'N/A',r.base||'?',r.rate,M.asOf]))];
    const cell=v=>'"'+String(v??'').replace(/^([\s\x00-\x1F]*[=+@＝＋＠－-]|[\t\r\n])/,"'$1").replaceAll('"','""')+'"';
    return download(new Blob(['\ufeff',rows.map(row=>rows[0].map((_,i)=>cell(row[i])).join(',')).join('\r\n')],{type:'text/csv'}),'journey.csv')
   }
   const clean=v=>v.replaceAll('\\','\\\\').replace(/[,;]/g,'\\$&').replace(/\r\n?|\n/g,'\\n'),day=d=>d.replaceAll('-','');
   const rows=[...ext.events,...ext.bookings,...p.days.filter(x=>x.date&&x.note).map((x,i)=>({date:x.date,title:x.note,id:'day-'+i}))];
   if(p.start)rows.unshift({date:p.start,end:p.end||p.start,title:p.title,id:'main'});
   if(rows.some(x=>!/^\d{4}-\d\d-\d\d$/.test(x.date)||x.time&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(x.time)))return notice(t('日付と時刻を確認してください','Check dates and times'));
   if(!rows.length)return notice(t('日付を登録してください','Add a dated entry first'));
   const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//TORAMI//Journey 2027//EN'];
   for(const r of rows)lines.push('BEGIN:VEVENT','UID:'+encodeURIComponent(p.id+'-'+r.id)+'@torami','DTSTAMP:'+new Date().toISOString().replaceAll(/[-:]/g,'').split('.')[0]+'Z',r.time?'DTSTART:'+day(r.date)+'T'+r.time.replace(':','')+'00':'DTSTART;VALUE=DATE:'+day(r.date),...(r.end?['DTEND;VALUE=DATE:'+day(new Date(Date.parse(r.end)+86400000).toISOString().slice(0,10))]:[]),'SUMMARY:'+clean(r.title),'LOCATION:'+clean(r.place||''),'DESCRIPTION:'+clean(r.memo||''),'END:VEVENT');
   lines.push('END:VCALENDAR');
   const fold=s=>{let n=0,line='';for(const c of s){let m=new TextEncoder().encode(c).length;if(n+m>74){line+='\r\n ';n=1}line+=c;n+=m}return line};
   download(new Blob([lines.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar'}),'journey.ics')
  }
  draw()
 }

 if(tab===4){
  const stamps=host.querySelector('.travel-stamps');if(!stamps)return;
  stamps.querySelector('summary').after(box);
  const visited=all.filter(d=>state.visited.includes(d.id)),regions=[...new Set(all.map(d=>d.region))],n=visited.length,nordic=visited.filter(d=>['DK','FI','IS','NO','SE'].includes(d.code)).length;
  let index=0,region='';
  const meta=studio.profile;
  const badges=[['First Departure',n,1],['Crystal Explorer',n,5],['World Wanderer',n,10],['Nordic Soul',nordic,5],['Continental Collector',new Set(visited.map(d=>d.region)).size,6],['Jewel of the World',n,50]];
  function draw(){
   let pool=visited.filter(d=>!region||d.region===region),pair=pool.slice(index,index+2);
   box.innerHTML=`<div class="j-cover" style="--tone:${tones[meta.color||0]}"><small>TORAMI TRAVEL　/　SOUVENIR</small><h3>The Jewel Passport</h3><img width="78" alt="" src="assets/torami-crystal/icons/globe-108.webp"><p>${esc(meta.nick||'My Collection')} · ${n} / ${all.length} · ${(100*n/all.length).toFixed(1)}%</p></div>
   <a class="dream-link" href="my-trip.html?lang=${t('ja','en')}#constellation">${window.jewelIcon('stars')} Jewel Constellation →</a><form id="passport-meta"><div class="jc-grid">${field('nick',t('ニックネーム','Nickname'),meta.nick,'text','maxlength=35')+tone(meta.color)}</div>${send}</form>
   <div class="jb-badges">${badges.map(([k,a,b],i)=>`<div class="${a>=b?'precious':'jc-tile'}" style="--tone:${tones[i%5]}">${a>=b?'✓ ':''}${k}<br><small>${Math.min(a,b)} / ${b} ${i===3?t('北欧5カ国','Nordic countries'):i===4?t('大州','continents'):t('国・地域','places')}</small></div>`).join('')}</div>
   ${sel('region',t('地域','Region'),[['',t('すべて','All')],...regions.map(r=>{const count=visited.filter(x=>x.region===r).length,total=all.filter(x=>x.region===r).length;return [r,r+' · '+count+'/'+total+' ('+Math.round(count*100/total)+'%)']})],region)}
   <div class="jc-line">${index?btn('prev','←'):''} ${pool.length?Math.floor(index/2)+1:0} / ${Math.ceil(pool.length/2)} ${index+2<pool.length?btn('next','→'):''}</div>
   <canvas width="1440" height="880" style="width:100%;height:auto"></canvas>${pair.length?`<div class="jc-line">${btn('spread',t('見開き PNG','Spread PNG'))+btn('pdf','PDF')}</div>`:t('地図で訪問済みを登録しましょう。','Mark a visit on your map.')}
   <div class="jc-grid">${pair.map((d,i)=>{const s=studio.stamps[d.id]||{};return `<form class="jc-tile" data-place="${d.id}"><b>${esc(name(d))}</b>${field('date',t('訪問日','Visited'),s.date,'date')+field('count',t('回数','Visits'),s.count,'number','min=1 max=9999')+field('memo',t('思い出','Memory'),s.memo,'text','maxlength=120')}${send}${btn('stamp:'+i,'PNG')}</form>`}).join('')}</div>`;
   const canvas=$('canvas'),ctx=canvas.getContext('2d');
   const render=()=>{
    ctx.fillStyle='#fffbf2';ctx.fillRect(0,0,1440,880);ctx.textAlign='center';
    for(let i=0;i<2;i++){
     const x=360+i*720,d=pair[i],z=studio.stamps[d?.id]||{},color=tones[meta.color||0];
     ctx.strokeStyle='#b7a67d';ctx.lineWidth=2;ctx.strokeRect(x-335,25,670,830);ctx.fillStyle=color;ctx.font='26px serif';ctx.fillText('TORAMI TRAVEL   /   '+(meta.nick||'My Collection'),x,88,590);
     if(!d)continue;
     ctx.save();ctx.translate(x,380);ctx.rotate(i?.08:-.09);ctx.strokeStyle=color;
     for(const r of [229,209]){ctx.beginPath();for(let i=0;i<=12;i++)ctx.lineTo(Math.sin(i*Math.PI/6)*r,Math.cos(i*Math.PI/6)*r);ctx.lineWidth=r===229?7:2;ctx.stroke()}
     ctx.font='30px serif';ctx.fillText('✧   '+d.code+'   ✧',0,-102);ctx.fillText(d.region,0,-56);ctx.font='bold 50px serif';ctx.fillText(name(d),0,15,360);ctx.font='27px serif';ctx.fillText(z.date||'The Jewel Journey',0,83);ctx.fillText(z.count?'× '+z.count:'◇',0,132);ctx.restore();
     ctx.font='24px sans-serif';(Array.from(z.memo||'').join('').match(/.{1,30}/gu)||[]).forEach((v,j)=>ctx.fillText(v,x,664+j*32,602));ctx.font='21px serif';ctx.fillText('SOUVENIR ONLY   ·   NOT A TRAVEL DOCUMENT',x,820)
    }
   };render();document.fonts.ready.then(render);
   box.onchange=e=>{if(e.target.name==='region'){region=e.target.value;index=0;draw()}};
   box.onsubmit=e=>{e.preventDefault();const id=e.target.dataset.place,v=fields(e.target);if(id)studio.stamps[id]=v;else Object.assign(meta,v);done();draw()};
   box.onclick=e=>{const k=e.target.dataset.op;if(!k)return;
    if(k==='next'||k==='prev'){index+=k==='next'?2:-2;draw();return}
    if(k==='pdf'){let img=new Image();img.style.width='100%';img.onload=()=>print(img);img.src=canvas.toDataURL();return}
    let target=canvas;
    if(k.startsWith('stamp')){target=document.createElement('canvas');target.width=720;target.height=880;target.getContext('2d').drawImage(canvas,-720*Number(k.split(':')[1]),0)}
    target.toBlob(b=>download(b,'TORAMI-Passport.png'))
   }
  }
  draw()
 }
};
