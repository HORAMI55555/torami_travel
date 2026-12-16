/* Published, first-hand reviews: one renderer for the directory, rankings and saved items. */
(() => {
  'use strict';
  const fields = {
    overall: ['総合', 'Overall'], cleanliness: ['清潔さ', 'Cleanliness'],
    location: ['立地', 'Location'], value: ['コスパ', 'Value'], service: ['サービス', 'Service'],
    comfort: ['快適さ', 'Comfort'], photo: ['写真映え', 'Photogenic'],
    solo: ['ひとり向き', 'Solo travel'], fun: ['楽しさ', 'Enjoyment'],
    guide: ['ガイド', 'Guide'], content: ['体験内容', 'Experience content']
  };
  const categories = {
    hotel: ['overall','cleanliness','location','value','service','comfort','photo','solo'],
    activity: ['overall','fun','photo','value','guide','content','solo']
  };
  const context = {};
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
  const text = (value,lang) => typeof value === 'string' ? value : value?.[lang] || '';
  const tr = (lang,ja,en) => lang === 'en' ? en : ja;
  const key = value => String(value || '').trim().toLocaleLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'');
  const kindText = (kind,lang) => kind === 'hotel' ? tr(lang,'宿泊','Stays') : tr(lang,'体験・ツアー','Experiences');
  const source = () => (window.TORAMI_TRAVEL_REVIEWS?.items || []).filter(r => r.id && r.publication==='public' && categories[r.kind]);
  const places = () => window.TORAMI_DATA?.destinations || [];
  const country = (id,lang) => text(places().find(d => d.id === id),lang) || id;
  const cityKey = r => key(r.city?.en || r.city?.ja);
  const has = countryId => source().some(r => r.countryId === countryId);
  function savedIDs(){
    if(context.getSaved)return new Set(context.getSaved() || []);
    try{return new Set(JSON.parse(localStorage.getItem('torami-my-trip') || '{}').reviewIds || [])}catch{return new Set()}
  }
  function verifiedUrl(value){
    try{const u=new URL(value);return u.protocol==='https:' && !u.username && !u.password && !/(^|\.)agoda\.com$/i.test(u.hostname) ? u.href : ''}catch{return ''}
  }
  function score(r,k){
    const n=r.ratings?.[k] ?? (k==='overall'? r.rating : null);
    return typeof n==='number' && Number.isFinite(n) && n>=1 && n<=5 ? n : null;
  }
  function money(p,lang){
    if(!p || !Number.isFinite(p.amount) || p.amount<=0 || !/^[A-Z]{3}$/.test(p.currency))return '';
    try{
      return window.TORAMI_MONEY?.format?.(p.amount,p.currency) ??
        new Intl.NumberFormat(lang,{style:'currency',currency:p.currency}).format(p.amount);
    }catch{return p.currency+' '+p.amount.toLocaleString(lang)}
  }
  function cityUrl(r,lang){
    const dest=places().find(d=>d.id===r.countryId);
    const target=dest?.cities?.find(c=>[c.id,c.name,c.nameJa,c.nameEn].some(v=>v && [key(r.city?.ja),key(r.city?.en)].includes(key(v))));
    const q=new URLSearchParams();
    q.set('country',r.countryId);q.set('city',target?.id||target?.name||r.city.en||r.city.ja);
    if(lang==='en')q.set('lang','en');
    return 'city.html?'+q.toString();
  }
  function detailUrl(r,lang){
    const q=new URLSearchParams({review:r.id});
    if(lang==='en')q.set('lang','en');
    return 'countries/'+encodeURIComponent(r.countryId)+'.html?'+q+'#review-'+encodeURIComponent(r.id);
  }
  function stateFor(options){
    const query=new URLSearchParams(location.search || '');
    const view=['guide','rank','saved'].includes(options.view)?options.view:'guide';
    const drop=context.drops?.get(query.get('drop')||document.body.dataset.collection);
    const apply=query.get('reviewsView')===view;
    const kind=(drop?.kind&&view==='guide'?drop.kind:'') || (apply && query.get('reviewsKind')) || (view==='rank'?options.kind||'hotel':'all');
    const metric=apply && query.get('reviewsMetric') || 'overall';
    const countryId=options.countryId || (apply && query.get('reviewsCountry')) || '';
    const city=options.city || (apply && query.get('reviewsCity')) || (options.countryId && query.get('reviewCity')) || '';
    const item=options.itemId || (options.countryId && query.get('review')) || '';
    return {
      drop:view==='guide'&&drop?.kind?drop.id:'',view,lang:options.lang==='en'?'en':'ja',fixed:options.countryId || '',fixedCity:options.city || '',
      countryId,city:key(city),item,kind:categories[kind]?kind:(view==='rank'?'hotel':'all'),
      metric:categories[kind]?.includes(metric)?metric:'overall',order:apply && query.get('reviewsOrder')==='asc'?'asc':'desc',q:apply?query.get('reviewsQ') || '':'',
      minScore:apply&&['4','5'].includes(query.get('reviewsMin'))?query.get('reviewsMin'):'',
      sort:apply&&['newest','score'].includes(query.get('reviewsSort'))?query.get('reviewsSort'):'',
      limit:view==='rank'?10:6
    };
  }
  function filterRows(st){
    const saved=savedIDs();
    return source().filter(r=>(!st.drop||context.drops?.get(st.drop)?.test(r)) && (st.view!=='saved'||saved.has(r.id)) &&
      (!st.fixed||r.countryId===st.fixed) &&
      (!st.fixedCity||[cityKey(r),key(r.city?.ja)].includes(key(st.fixedCity))));
  }
  const compactCovers=new Set(["cambodia", "czechia", "egypt", "finland", "france", "greece", "indonesia", "italy", "japan", "mexico", "philippines", "poland", "portugal", "south-korea", "spain", "switzerland", "taiwan", "thailand", "turkey", "uae", "united-kingdom", "usa", "vietnam"]);
  function card(item,rank,st,saved){
    const L=st.lang,loc=(ja,en)=>tr(L,ja,en),city=text(item.city,L),title=text(item.name,L);
    const review=text(item.review,L),overall=score(item,'overall'),metric=score(item,st.metric);
    const mark=st.view==='rank'?metric:overall, metricName=fields[st.view==='rank'?st.metric:'overall'][L==='en'?1:0];
    const actualURL=item.bookingPending?'':verifiedUrl(item.booking?.url),ad=item.booking,affURL=actualURL&&ad.active===true&&ad.provider&&ad.productId&&ad.checkedAt&&ad.disclosure&&verifiedUrl(ad.affiliateUrl);
    const current=money(item.currentPrice,L),rates=Object.keys(fields).filter(k=>score(item,k)!==null && k!=='overall');
    const label=saved?loc('保存を解除','Unsave review'):loc('My Tripに保存','Save to My Trip');
    const tag=typeof item.period==='string' && /^[\d.\s\-–/〜~年月日]+$/.test(item.period) && (L==='ja'||!/[年月日]/.test(item.period)) ? item.period : item.date;
    const sourceChecked=item.currentPrice?.checkedAt || '',priceUnit=loc(item.kind==='hotel'?'1室1泊':'1人',item.kind==='hotel'?'per room/night':'per person');
    const positive=L==="en"?item.positiveEn:item.positiveJa,caution=L==="en"?item.cautionEn:item.cautionJa;
    const details=Boolean(item.wouldReturnJa||item.pastPrice||positive || caution || review || rates.length || current || actualURL || text(item.duration,L));
    const place=places().find(d=>d.id===item.countryId);
    const photo=item.photo;
    const realPhoto=photo && /^assets\/img\/[\w./-]+$/.test(photo.src) && !photo.src.includes('..');
    const caption=realPhoto ? text(photo.credit,L) || loc('レビュー写真','Review photo') : country(item.countryId,L)+' · '+loc('旅先のイメージ（施設・体験の写真ではありません）','Destination illustration · not a photo of this stay or experience');
    const art=realPhoto ? context.imageAttrs(photo.src) : compactCovers.has(item.countryId)?`src="assets/launch/places/${esc(item.countryId)}.webp"`:place?.image&&context.imageAttrs?context.imageAttrs('assets/img/'+place.image.replace(/^assets\/img\//,'')):'';
    return `<article class="rg-card" id="review-${esc(item.id)}" data-review-card="${esc(item.id)}">${art?`<figure class="review-scenery ${realPhoto?'':'destination-illustration'}"><img ${art} loading="lazy" alt=""><figcaption>${esc(caption)}</figcaption></figure>` : ''}
      <header><div><small>${esc(kindText(item.kind,L))} · ${esc(country(item.countryId,L))}${city?' / '+esc(city):''}</small><h3>${rank!==null?`<span class="rg-rank" aria-label="${loc('順位','Rank')} ${rank}">${rank}</span>`:''}${esc(title)}</h3></div>
      <button type="button" data-rg-save="${esc(item.id)}" aria-label="${esc(label+' · '+title)}" aria-pressed="${saved}" title="${esc(label)}"><svg width="19" height="21" viewBox="0 0 20 23" aria-hidden="true"><path d="M10 19 3.5 12C-3 4 5-1 10 5c5-6 13-1 6.5 7Z" stroke="currentColor" fill="${saved?'currentColor':'none'}" stroke-width="1.7" stroke-linejoin="round"/></svg></button></header>
      <div class="rg-meta">${mark===null?loc('宿泊記録 · 未評価','Stay record · Unrated'):`<span>${loc('本人評価','Personal rating')} · ${esc(metricName)} <b>◇ ${mark.toFixed(1)} / 5</b></span>`}${tag?`<small>${esc(tag)}</small>`:''}</div>
      ${review?`<p class="rg-review">${esc(review.length>78?review.slice(0,76)+'…':review)}</p>`:''}
      ${details?`<details class="rg-detail"${st.item===item.id?' open':''}><summary>${loc('評価・利用情報','Ratings & visit details')}</summary>
      <div class="jc jc-line">${window.journeyLinks?.(item.countryId,item.id)||''}<button class="jc-btn" data-rg-pair="${esc(item.id)}">${loc('この記録と比較','Compare with…')}</button></div>
      ${review.length>78?`<p>${esc(review)}</p>`:''}
      ${positive?`<p><strong>${loc("良かった点","What worked")}</strong><br>${esc(positive)}</p>`:''}
      ${caution?`<p><strong>${loc("気になった点","Worth knowing")}</strong><br>${esc(caution)}</p>`:''}
      ${item.wouldReturnJa?`<p><strong>${loc('また利用したい？','Would I return?')}</strong> · ${esc(loc(item.wouldReturnJa,{'はい':'Yes','いいえ':'No','未定':'Undecided'}[item.wouldReturnJa]||item.wouldReturnJa))}</p>`:''}
      ${money(item.pastPrice,L)?`<p>${loc('利用時の支払額','Paid at the time')} · ${esc(money(item.pastPrice,L))}</p>`:''}
      ${text(item.bestFor,L)?`<p>${loc('こんな人に','Best for')} · ${esc(text(item.bestFor,L))}</p>`:''}
      ${(window.TORAMI_ALBUMS||[]).filter(a=>a.published&&a.countryId===item.countryId).slice(0,2).map(a=>`<p><a href="diary.html?${new URLSearchParams({country:a.countryId,city:a.cityKey,album:a.id,lang:L})}">${loc('同じ国の旅行記','Stories from this country')} · ${esc(loc(a.title,a.titleEn||a.title))}</a></p>`).join('')}
      ${rates.length?`<dl class="rg-ratings">${rates.map(k=>`<div><dt>${esc(text({ja:fields[k][0],en:fields[k][1]},L))}</dt><dd>◇ ${score(item,k)} / 5</dd></div>`).join('')}</dl>`:''}
      ${text(item.duration,L)?`<p>${loc('所要時間','Duration')} · ${esc(text(item.duration,L))}</p>`:''}
      ${current?`<p><strong>${loc('参考料金','Reference price')} · ${esc(current)} / ${esc(priceUnit)}</strong><small>${esc([sourceChecked,text(item.currentPrice.conditions,L)].filter(Boolean).join(' · '))}</small></p>`:''}
      ${affURL?`<p>${loc('広告・提携リンク','Ad · Affiliate link')} · ${esc(ad.disclosure)} ${esc(ad.conditions||'')} ${esc(ad.coupon||'')}</p>`:''}
      ${actualURL?`<a class="rg-offsite"  data-rg-booking="${esc(item.id)}" href="${esc(affURL || actualURL)}" target="_blank" rel="${affURL?'sponsored ':''}noopener noreferrer">${esc(item.booking.provider)} · ${loc('最新料金を確認','Check current rates')} ↗</a>${affURL?`<small>${loc('広告リンク','Sponsored link')}</small>`:''}`:''}</details>`:''}
      <footer><a href="contact.html?review=${encodeURIComponent(item.id)}">${loc('この記録について相談','Ask about this review')}</a> · ${st.fixed===item.countryId&&city?`<a href="${esc(cityUrl(item,L))}">${esc(city)} · ${loc('都市の情報','City guide')} ↗</a>`:`<a href="${esc(detailUrl(item,L))}">${esc(country(item.countryId,L))} · ${loc('旅ガイド','Travel guide')} ↗</a>`}</footer></article>`;
  }
  function options(list,value){
    return list.map(([id,label])=>`<option value="${esc(id)}"${id===value?' selected':''}>${esc(label)}</option>`).join('');
  }
  function visible(rows,st){
    const filtered=rows.filter(r=>(!st.minScore||score(r,'overall')>=Number(st.minScore))&&(!st.item||r.id===st.item)&&(!st.countryId||r.countryId===st.countryId)&&(!st.city||[cityKey(r),key(r.city?.ja)].includes(st.city))&&
      (st.kind==='all'||r.kind===st.kind) &&
      (!key(st.q) || key([r.name.ja,r.name.en,r.city.ja,r.city.en,country(r.countryId,'ja'),country(r.countryId,'en'),text(r.review,st.lang)].join(' ')).includes(key(st.q))));
    if(st.view!=='rank'){
      if(st.sort==='newest')filtered.sort((a,b)=>(b.date||'').localeCompare(a.date||''));
      if(st.sort==='score')filtered.sort((a,b)=>(score(b,'overall')??-1)-(score(a,'overall')??-1));
      return filtered.map(item=>({item,rank:null}));
    }
    const group=filtered.filter(r=>score(r,st.metric)!==null).sort((a,b)=>score(b,st.metric)-score(a,st.metric)||text(a.name,st.lang).localeCompare(text(b.name,st.lang),st.lang));
    let rank=0;
    const ranked=group.map((item,i)=>{if(!i||score(group[i-1],st.metric)!==score(item,st.metric))rank=i+1;return {item,rank}});
    if(st.order==='asc')ranked.sort((a,b)=>b.rank-a.rank);
    return ranked;
  }
  function renderResults(st){
    const rows=visible(filterRows(st),st),saved=savedIDs(),loc=(ja,en)=>tr(st.lang,ja,en);
    return `<div class="rg-count" aria-live="polite">${rows.length}${loc('件',' records')}${st.view==='rank'?' · '+loc('トラみの実体験評価','TORAMI’s personal ratings'):''}</div><div class="rg-grid">${rows.slice(0,st.limit).map(({item,rank})=>card(item,rank,st,saved.has(item.id))).join('')}</div>${!rows.length?`<p class="rg-empty">${st.view==='saved'&&!saved.size?loc('レビューのハートを押すと、ここに保存されます。','Bookmark a review to keep it here.'):loc('条件に合うレビューはありません。','No reviews match your filters.')}</p>`:''}${rows.length>st.limit?`<button type="button" data-rg-more>${loc('もっと見る','Show more')} ＋</button>`:''}`;
  }
  function content(st){
    const rows=filterRows(st),L=st.lang,loc=(ja,en)=>tr(L,ja,en);
    const countries=[...new Set(rows.map(r=>r.countryId))].map(id=>[id,country(id,L)]).sort((a,b)=>a[1].localeCompare(b[1],L));
    const inCountry=rows.filter(r=>!st.countryId||r.countryId===st.countryId);
    const cities=[...new Map(inCountry.map(r=>[cityKey(r),text(r.city,L)])).entries()].filter(([id])=>id).sort((a,b)=>a[1].localeCompare(b[1],L));
    const types=st.drop?[st.kind]:st.view==='rank'?['hotel','activity']:['all','hotel','activity'];
    const title=st.view==='saved'?loc('保存した宿・体験','Saved stays & experiences'):st.view==='rank'?loc('宿泊・体験ランキング','Stay & experience rankings'):loc('泊まった宿・旅の体験','Stays & experiences');
    return `<header class="rg-head"><div><p class="eyebrow">TORAMI TRAVEL JOURNAL</p><h2>${title}</h2></div></header>${st.item?`<button type="button" data-rg-clear-item>← ${loc('この国のレビュー一覧','All reviews in this country')}</button>`:''}
      ${st.drop?`<p class="drop-context">${esc(context.drops.get(st.drop).en)} · ◇ 5/5 <a href="reviews.html?lang=${L}">${loc('すべてのレビュー','All reviews')} →</a></p>`:''}<label class="review-search">${loc('キーワード','Keyword')}<input type="search" data-rg-field="q" value="${esc(st.q)}" placeholder="${loc('施設・体験名で検索','Search reviews')}"></label><div class="rg-kinds" role="group" aria-label="${loc('レビュー種別','Review type')}">${types.map(k=>`<button type="button" data-rg-kind="${k}" aria-pressed="${st.kind===k}">${st.view==='guide'&&!st.fixed&&k!=='all'?`<img loading="lazy" src="assets/launch/${k==='hotel'?'stays':'experiences'}-category-144.webp" alt="">`:''}${k==='all'?loc('すべて','All'):kindText(k,L)}</button>`).join('')}</div>${st.view==='guide'&&!st.fixed?`<small>${loc('カテゴリー画像はイメージです。','Category images are illustrations.')}</small>`:''}
      <details class="review-options"${st.city||st.minScore||st.sort||st.countryId&&!st.fixed||st.view==='rank'?' open':''}><summary>${loc('絞り込み・並べ替え','Filters & sorting')}</summary><div class="rg-filters">${!st.fixed?`<label>${loc('国','Country')}<select data-rg-field="countryId">${options([['',loc('すべての国','All countries')],...countries],st.countryId)}</select></label>`:''}
      ${!st.fixedCity?`<label>${loc('都市・エリア','City or area')}<select data-rg-field="city">${options([['',loc('すべての都市','All cities')],...cities],st.city)}</select></label>`:''}
      ${st.view==='guide'?`<label>${loc('本人総合評価','Personal overall rating')}<select data-rg-field="minScore">${options([['',loc('すべて','All')],['4',loc('4以上','4 or above')],['5','5 / 5']],st.minScore)}</select></label><label>${loc('並び順','Sort by')}<select data-rg-field="sort">${options([['',loc('掲載順','Journal order')],['newest',loc('訪問日の新しい順','Most recent visit')],['score',loc('高評価順','Highest rated')]],st.sort)}</select></label>`:''}
      ${st.view==='rank'?`<label>${loc('評価項目','Rating category')}<select data-rg-field="metric">${options(categories[st.kind].map(k=>[k,fields[k][L==='en'?1:0]]),st.metric)}</select></label><label>${loc('並び順','Sort by')}<select data-rg-field="order">${options([['desc',loc('高評価順','Highest rated')],['asc',loc('低評価順','Lowest rated')]],st.order)}</select></label>`:''}
      </div></details>
      <div class="rg-results">${renderResults(st)}</div>`;
  }
  function panel(opts={}){
    const st=stateFor(opts);
    if(st.fixed && !has(st.fixed))return '';
    return `<section class="review-guide" id="${st.view==='rank'?'review-rankings':st.view==='saved'?'saved-reviews':'hotel-experience-guide'}" data-rg-state="${esc(JSON.stringify(st))}">${content(st)}</section>`;
  }
  function state(node){return JSON.parse(node.dataset.rgState)}
  function draw(node,st,partial=false){
    node.dataset.rgState=JSON.stringify(st);
    if(partial)node.querySelector('.rg-results').innerHTML=renderResults(st);
    else node.innerHTML=content(st);
  }
  function remember(st){
    try{
      const u=new URL(location.href);u.searchParams.set('reviewsView',st.view);
      u.searchParams.delete('review');u.searchParams.delete('reviewCity');
      for(const [k,value] of Object.entries({reviewsKind:st.kind,reviewsMin:st.minScore,reviewsSort:st.sort,reviewsCountry:st.fixed?'':st.countryId,reviewsCity:st.fixedCity?'':st.city,reviewsMetric:st.view==='rank'?st.metric:'',reviewsOrder:st.view==='rank'?st.order:'',reviewsQ:st.q})){
        if(value)u.searchParams.set(k,value);else u.searchParams.delete(k);
      }
      history.replaceState(history.state,'',u);
    }catch{}
  }
  function redrawAll(){for(const n of document.querySelectorAll('[data-rg-state]'))draw(n,state(n))}
  function bind(){
    document.addEventListener('toggle',e=>{const el=e.target;if(el.open&&el.matches?.('details.rg-detail')){const card=el.closest('.rg-card'),id=card?.querySelector('[data-rg-save]')?.dataset.rgSave;if(id)context.track?.('review_open',id)}},true);
    document.addEventListener('click',e=>{
      const b=e.target.closest?.('button,a'),host=b?.closest('[data-rg-state]');if(!host)return;
      const st=state(host),t=b.dataset;
      if(t.rgPair){
        const list=source(),r=list.find(x=>x.id===t.rgPair);if(!r)return;
        const L=st.lang,loc=(j,e)=>tr(L,j,e),dialog=document.createElement('dialog');
        dialog.className='jc jc-panel';dialog.style.cssText='max-width:min(94vw,660px);margin:auto;color:#14445a';
        dialog.innerHTML=`<form method="dialog"><button class="jc-btn">${loc('閉じる','Close')}</button></form><h3>${esc(text(r.name,L))}</h3><select aria-label="${loc('比較相手','Compare with')}">${list.filter(x=>x.kind===r.kind&&x.id!==r.id).map(x=>`<option value="${esc(x.id)}">${esc(text(x.name,L))}</option>`).join('')}</select><div></div>`;
        const s=dialog.querySelector('select');
        (s.onchange=()=>{const other=list.find(x=>x.id===s.value);if(!other)return;
         dialog.querySelector('div').innerHTML=`<p>${loc('本人評価（5点満点）','Personal ratings / 5')}</p><table><thead><tr><th></th>${[r,other].map(x=>'<th>'+esc(text(x.name,L))+'</th>').join('')}</tr></thead><tbody>${categories[r.kind].map(k=>`<tr><th>${esc(fields[k][L==='en'?1:0])}</th><td>${score(r,k)??'—'}</td><td>${score(other,k)??'—'}</td></tr>`).join('')}</tbody></table>`
        })();
        document.body.append(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal();context.track?.('compare_use');return
      }
      if(t.rgBooking){context.track?.(e.target.closest('[rel~=sponsored]')?'affiliate_outbound':'review_booking_link',t.rgBooking);return}
      if(t.rgSave){
        const adding=!savedIDs().has(t.rgSave);
        if(!context.toggleSaved || context.toggleSaved(t.rgSave)===false)return;
        context.track?.(adding?'review_save':'review_remove',t.rgSave);redrawAll();
        const button=[...host.querySelectorAll('[data-rg-save]')].find(a=>a.dataset.rgSave===t.rgSave)||host.querySelector('[data-rg-kind]');button?.focus({preventScroll:true});return;
      }
      if('rgMore' in t){
        const first=st.limit;st.limit+=st.view==='rank'?10:6;draw(host,st,true);
        host.querySelectorAll('[data-rg-save]')[first]?.focus({preventScroll:true});return;
      }
      if(t.rgKind){
        st.kind=t.rgKind;if(st.view==='rank'&&!categories[st.kind].includes(st.metric))st.metric='overall';
      }else if(!('rgClearItem' in t))return;
      st.item='';st.limit=st.view==='rank'?10:6;draw(host,st);remember(st);
      host.querySelector('[data-rg-kind][aria-pressed=true]')?.focus({preventScroll:true});
    });
    document.addEventListener('change',e=>{
      const field=e.target.dataset?.rgField,host=e.target.closest?.('[data-rg-state]');if(!host||!['countryId','city','metric','order','minScore','sort'].includes(field))return;
      const st=state(host);st[field]=e.target.value;st.limit=st.view==='rank'?10:6;st.item='';if(field==='countryId')st.city='';
      draw(host,st);remember(st);host.querySelector('[data-rg-field="'+field+'"]')?.focus({preventScroll:true});
    });
    document.addEventListener('input',e=>{
      const host=e.target.closest?.('[data-rg-state]');if(!host||e.target.dataset?.rgField!=='q')return;
      const st=state(host),focused=Boolean(st.item);st.q=e.target.value;st.item='';st.limit=st.view==='rank'?10:6;
      draw(host,st,!focused);remember(st);if(focused)host.querySelector('[data-rg-field="q"]').focus();
    });
    window.addEventListener('torami-currency-change',redrawAll);
    window.addEventListener('storage',event=>{if(event.key===null||event.key==='torami-my-trip')redrawAll()});
  }
  window.TORAMI_REVIEW_GUIDE={panel,has,configure:callbacks=>Object.assign(context,callbacks),refresh:redrawAll};
  if(!window.TORAMI_SSR && typeof document!=='undefined')bind();
})();
