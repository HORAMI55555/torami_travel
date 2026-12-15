// Loaded on demand. The text field never leaves this dialog.
export function openDesk({t,find,track}){
 const lang=t('ja','en'),node=document.createElement('dialog'),trigger=document.activeElement;
 const trip='my-trip.html#',places='destinations.html#';
 const actions=[
 ['dream','Dream Atelier','気分から探す',places+'dream','どこに行こう 癒し 癒やし 次の旅行先 気持ち mood escape serenity'],
 ['ticket','Boarding Pass','記念搭乗券を作る',trip+'boarding-pass','航空券 発券 チケット ticket pass create flight 飛行機'],
 ['map','My Map','訪問国を登録',trip+'map','行った国 訪問国 世界地図 訪問済み visited countries'],
 ['lounge','Departure Lounge','旅行の準備',trip+'lounge','旅行前 出発 持ち物 予約 準備 packing bookings prepare luggage before departure'],
 ['card','Jewel Postcard','ポストカードを作る',trip+'postcard','はがき 絵葉書 写真 postcard'],
 ['stars','Jewel Constellation','旅の星座',trip+'constellation','宝石 星座 星空 stars'],
 ['explore','Travel Match','条件から旅先を探す',places+'match','どこに行こう 次の旅行先 条件 比較 おすすめ'],
 ['budget','Budget Simulator','旅行予算シミュレーター','insights.html#match','旅費 予算 費用 いくら cost money calculator budget 旅行費用'],
 ['gacha','Travel Gacha','旅ガチャ','gacha.html','ランダム 抽選 運試し random'],
 ['heart','Travel Personality','旅タイプ診断','personality.html','診断 タイプ'],
 ['explore','Travel Quiz','旅クイズ','quiz.html','クイズ'],
 ['board','Travel Boards','保存した旅先',trip+'saved','お気に入り ボード コレクション saved heart collection'],
 ['ticket','Ticket Wallet','保存した搭乗券',trip+'wallet','チケット一覧 ウォレット'],
 ['calendar','Journey Studio','旅行計画',trip+'planner','日程 プラン 予約 持ち物 planner itinerary'],
 ['passport','Jewel Passport','パスポートと称号',trip+'passport','スタンプ stamps badges'],
 ['shop','Boutique','ショップ','boutique.html','手帳 商品 shop planner'],
 ['explore','Insights','旅行データ','insights.html','分析 統計 data costs'],
 ['bell','Contact','お問い合わせ','contact.html','連絡 仕事 pr mail']];
 const icon=k=>`<svg class="atelier-icon" aria-hidden="true"><use href="assets/atelier.svg#${k}"/></svg>`;
 node.id='jewel-desk';node.dataset.noTranslate='';node.setAttribute('aria-labelledby','desk-title');
 node.innerHTML=`<button class="desk-x" aria-label="${t('閉じる','Close')}">×</button><div class="eyebrow">TORAMI TRAVEL</div><h2 id="desk-title">The Jewel Concierge</h2><label>${t('今日は何を楽しみますか？','What would you like to do today?')}<input type="search" autocomplete="off" maxlength="100" placeholder="${t('旅先、写真、搭乗券、旅行前…','Destination, photos, tickets…')}"></label><div id="desk-list"></div><small role="status" class="sr-only"></small>`;
 document.body.append(node);
 const input=node.querySelector('input'),list=node.querySelector('#desk-list'),close=()=>node.close();
 node.querySelector('button').onclick=close;
 node.onclose=()=>{node.remove();trigger?.focus({preventScroll:true})};
 node.onclick=e=>{if(e.target===node&&e.clientY<node.getBoundingClientRect().top)close()};
 let serial=0;
 const norm=s=>s.normalize('NFKD').replace(/[\u0300-\u036f\s]/g,'').toLowerCase();
 async function run(){
  const n=++serial,raw=input.value.trim(),q=norm(raw);list.replaceChildren();
  const group=(title,items)=>{
   if(!items.length)return;
   const h=document.createElement('h3');h.textContent=title;list.append(h);
   for(const [id,label,path,caption,action] of items){
    const a=document.createElement('a'),u=new URL(path,document.baseURI);
    if(u.origin!==location.origin)continue;
    u.searchParams.set('lang',lang);a.href=u;a.innerHTML=icon(id)+'<span></span><small></small>';
    a.querySelector('span').textContent=label;a.querySelector('small').textContent=caption||'';
    a.onclick=()=>{if(action)track('concierge_action');close()};list.append(a);
   }
  };
  const offer=rows=>group(t('できること','Actions'),rows.map(([k,en,ja,url])=>[k,t(ja,en),url,t(en,''),true]));
  offer(q?actions.filter(x=>norm(x.slice(1).join(' ')).includes(q)):actions.slice(0,6));
  if(!q)return;
  try{
   const rows=await find(raw);if(n!==serial||!node.open)return;
   for(const [title,re,k] of [[t('旅先','Destinations'),/^(国・地域|都市|Destination|City)$/,'map'],[t('旅行記・写真・特集','Travel Stories'),/^(アルバム|旅の写真|Journal|Photo|Travel Drops|テーマ|Theme)$/,'camera'],[t('レビュー','Reviews'),/^(宿|体験|Stay|Activity)$/,'board']]){
    group(title,rows.filter(x=>re.test(x.type)).slice(0,6).map(x=>[k,x.title,x.url,x.type]));
   }
  }catch{if(n===serial)group(t('旅先の検索','Search places'),[['search',t('旅先検索を開く','Open destination search'),places+'directory-form']])}
  if(n!==serial)return;
  const count=list.querySelectorAll('a').length;
  node.querySelector('[role=status]').textContent=count+t('件',' results');
  if(!count){list.textContent=t('見つかりませんでした。「旅費」や「搭乗券」で探してみてください。','No matches. Try “budget” or “ticket”.');offer(actions.slice(0,3))}
 }
 input.oninput=run;
 node.onkeydown=e=>{
  const links=[...list.querySelectorAll('a')],i=links.indexOf(e.target);
  if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.stopPropagation();close();return}
  if(e.key==='Enter'&&e.target===input&&!e.isComposing){e.preventDefault();links[0]?.click()}
  if(['ArrowDown','ArrowUp'].includes(e.key)&&links.length){e.preventDefault();(e.key==='ArrowDown'?links[i+1]||input:i===-1?links.at(-1):links[i-1]||input).focus()}
 };
 node.showModal();input.focus();run()
}

// Guides and text-only pages omit the search catalogue on initial load.
export async function catalogue(raw,t,find){
 for(const [key,path] of [['TORAMI_DATA','content'],['TORAMI_TRAVEL_REVIEWS','travel-reviews'],['TORAMI_ALBUMS','albums']]){
  if(!window[key])await import(new URL('data/'+path+'.js',document.baseURI))
 }
 if(find)return find(raw);
 const hits=[],norm=x=>x.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),q=norm(raw);
 function put(type,title,url,...words){if(norm([title,...words].join(' ')).includes(q))hits.push({type,title,url})}
 const cities=new Set();
 function city(id,key,ja,en){
  if(!key||cities.has(id+':'+norm(en||ja||key)))return;
  cities.add(id+':'+norm(en||ja||key));
  put(t('都市','City'),t(ja,en)||key,'city.html?'+new URLSearchParams({country:id,city:key}),ja,en,key)
 }
 for(const d of window.TORAMI_DATA.destinations){
  put('Destination',t(d.ja,d.en),'countries/'+d.id+'.html',d.ja,d.en,d.id);
  for(const c of d.cities||[])city(d.id,c.id||c.name,c.nameJa||c.name,c.nameEn||c.name)
 }
 for(const a of window.TORAMI_ALBUMS)if(a.published){
  city(a.countryId,a.cityKey,a.cityJa,a.cityEn);
  const u='diary.html?'+new URLSearchParams({country:a.countryId,city:a.cityKey,album:a.id});
  put('Journal',t(a.title,a.titleEn),u,a.title,a.titleEn,a.cityJa,a.cityEn);
  for(const p of a.photos)put(t('旅の写真','Photo'),t(p.caption,p.captionEn)||a.title,u+'&photo='+encodeURIComponent(p.id),a.cityJa,a.cityEn,p.alt,p.altEn,p.caption,p.captionEn)
 }
 for(const r of window.TORAMI_TRAVEL_REVIEWS.items)if(r.publication==='public'){city(r.countryId,r.city?.en||r.city?.ja,r.city?.ja,r.city?.en);put(r.kind==='hotel'?t('宿','Stay'):t('体験','Activity'),t(r.name.ja,r.name.en),'countries/'+r.countryId+'.html?review='+encodeURIComponent(r.id)+'#review-'+encodeURIComponent(r.id),r.name.ja,r.name.en,r.city?.ja,r.city?.en)}
 return hits
}
