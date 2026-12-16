window.JewelExplore=({all,by,photo,esc,F,href,track,root,page,Q,drops,notice,filterDirectory})=>{
 const t=F.t,M=window.TORAMI_MONEY,$=s=>document.querySelector(s),main=$('#main'),name=d=>t(d.ja,d.en),en=t(false,true);
 const read=(k,def=[])=>{try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}},store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{notice(t('保存できません','Storage unavailable'));return false}};
 const historyKey='torami-recent-v1',pref='torami-personalize-v1',month=new Date().getMonth()+1;
 const opts=rows=>rows.map(([v,a,b=a])=>`<option value="${esc(v)}">${esc(t(a,b))}</option>`).join('');
 const picker=(key,ja,eng,rows)=>`<label>${t(ja,eng)}<select name="${key}">${opts(rows)}</select></label>`;
 const months=Array.from({length:12},(_,i)=>[i+1,(i+1)+'月',new Date(2027,i,1).toLocaleDateString('en',{month:'long'})]);
 const links=ds=>`<div class="jc-line">${ds.map(d=>`<a class="jc-btn" href="${esc(href(d))}">${esc(name(d))}</a>`).join('')}</div>`;
 const safe=d=>Number.isInteger(d.safety?.mofaLevel)&&d.safety.mofaLevel<2;
 const local=M.comparableDay;
 const official=`<a target="_blank" rel="noopener" href="https://www.anzen.mofa.go.jp/">${t('外務省の最新情報を確認','Check current travel advisories')} ↗</a>`;
 const info=`<small>${t('Budget Your Trip の1人あたり現地日額で試算。宿泊を含み、国際航空券は含みません。旅のスタイルは行き先の条件だけに使います。','Budget Your Trip local daily cost per person including accommodation, excluding international flights. Style filters places only.')} ${M.note()}</small>`;
 if(['destinations','insights'].includes(page)){
 const sim=page==='insights',p=document.createElement(sim?'section':'details');
 p.className='jc jc-panel';p.id='match';p.dataset.noTranslate='';
 const any=['','指定なし','Any'];
 p.innerHTML=(sim?'<h2>Travel Budget Simulator</h2>':`<summary>Travel Match · ${t('条件・予算から探す','Search by budget and dates')}</summary>`)+`<form><div class="jc-grid">
 ${picker('month','旅行月','Month',months)}
 ${picker('view','景色','Scenery',[any,['beach','海','Sea'],['city','街','City'],['nature','自然','Nature'],['views','絶景','Views']])}
 ${picker('style','スタイル','Style',[any,['resort','癒し','Relax'],['design','刺激・デザイン','Design'],['luxury','ご褒美','Treat'],['solo','ひとり旅評価5','Solo rating 5']])}
 ${picker('air','月平均気温','Monthly mean',[any,['warm','暖かい ≥20°C','Warm ≥20°C'],['cool','涼しい <20°C','Cool <20°C'],['mild','温暖 15〜25°C','Mild 15–25°C']])}
 <label>${t('日数','Days')}<input required name="days" type="number" min="1" max="365" value="3"></label>
 <label>${t('人数','People')}<input required name="people" type="number" min="1" max="50" value="1"></label>
 <label>${t('合計予算','Total budget')}<input name="budget" type="number" min="1" max="1000000000" step="any" placeholder="${t('指定なし','Any')}"></label>
 ${picker('cur','通貨','Currency',M.currencies.map(x=>[x,x]))}</div>
 <div class="jc-line"><button type="button" data-days="3">${t('短期 3日','Short · 3d')}</button><button type="button" data-days="10">${t('長期 10日','Long · 10d')}</button><button class="precious">${t('条件で比較','Compare')}</button></div></form>
 ${info}<div id="sim-list" aria-live="polite"></div>${official}`;
 if(sim)main.querySelector('.page-body').before(p);else ($('#choose-assist')||$('#directory-form').parentElement).append(p);
 const f=p.querySelector('form');f.elements.month.value=month;f.elements.cur.value=M.selected();
 if(!sim)f.elements.air.value='mild';
 f.onsubmit=e=>{e.preventDefault();run()};
 p.querySelectorAll('[data-days]').forEach(b=>b.onclick=()=>{f.elements.days.value=b.dataset.days;f.requestSubmit()});
 // Use the same currency, safety and climate definitions in both views.
 function estimate(d,cur,month,days,people=1){
  const x=local(d)?M.budgetAmount(d.budget,cur):null,a=month-1;
  return {d,x,temp:d.climate?.temp?.[a],rain:d.climate?.rain?.[a],total:x>0?x*days*people:null}
 }
 if(!sim){
  const feelings=[
   ['Escape','日常から離れたい','Get away from it all','plane',['beach','nature','resort'], 'aquamarine'],
   ['Wonder','未知の世界に出会いたい','Find a new perspective','stars',['views','history','design'],'amethyst'],
   ['Indulge','自分にご褒美を','Treat myself','bell',['luxury','resort'],'champagne'],
   ['Freedom','自由に冒険したい','Roam freely','explore',['city','nature','views'],'emerald'],
   ['Romance','心ときめく風景へ','Fall for a place','heart',['romance','city','views'],'rose-quartz'],
   ['Serenity','心を休ませたい','Slow down','dream',['nature','resort','beach'],'pearl']
  ];
  const tags={city:['街歩き','City walks'],history:['歴史','History'],design:['デザイン','Design'],romance:['ロマンス','Romance'],views:['絶景','Scenery'],beach:['海辺','Beaches'],nature:['自然','Nature'],resort:['リゾート','Resorts'],luxury:['ご褒美旅','Luxury']};
  const box=document.createElement('details'),icon=window.jewelIcon;
  box.className='jc jc-panel';box.id='dream';box.dataset.noTranslate='';
  box.innerHTML=`<summary>${icon('dream')} The Dream Atelier · ${t('旅の気分から探す','Explore by feeling')}</summary>
   <h2>${t('次の旅で、どんな気持ちになりたい？','How do you want to feel?')}</h2>
   <div class="gem-grid">${feelings.map(([name,j,e,k,,c],i)=>`<button data-feeling="${i}" aria-pressed="false"><i class="cab ${c}">${icon(k)}</i><strong>${name}</strong><small>${t(j,e)}</small></button>`).join('')}</div>
   <form><details><summary>${t('月・日数・予算で絞る（任意）','Refine by month, days or budget')}</summary><div class="jc-grid">
    ${picker('month','旅行月','Month',[any,...months])}
    <label>${t('日数','Days')}<input type="number" min="1" max="365" name="days" placeholder="1"></label>
    <label>${t('現地予算の上限・1人','Local budget per person')}<input type="number" name="budget" min="1" step="any"></label>
    ${picker('cur','通貨','Currency',M.currencies.map(c=>[c,c]))}
   </div><label><input type="checkbox" name="exclude"> ${t('自分が訪問した国を除く','Skip countries I’ve visited')}</label>
   <small>${t('日数が空なら1日分。月指定時は代表地点の月平均気温がある国から選びます。','Without a duration, prices are per day. A month limits results to destinations with recorded mean temperatures.')}</small></details></form>
   <div id="dream-result"></div><div class="jc-line"><button hidden id="dream-more">${t('次の候補','See more places')}</button><button id="dream-match">Travel Match →</button></div>`;
  p.before(box);
  const form=box.querySelector('form'),result=$('#dream-result'),more=$('#dream-more');
  let selected=-1,offset=0;
  function draw(){
   if(selected<0)return;
   if(!form.checkValidity()){form.querySelector('details').open=true;form.reportValidity();result.replaceChildren();more.hidden=true;return}
   const v=Object.fromEntries(new FormData(form)),[, , , ,keys,color]=feelings[selected];
   const visited=new Set(read('torami-my-trip',{})?.visited||[]),days=+v.days||1,likes=new Set(read('torami-saved'));
   const data=all.filter(d=>safe(d)&&(!v.exclude||!visited.has(d.id))).map(d=>{
    const hits=keys.filter(k=>d.tags.includes(k));
    return {...estimate(d,v.cur,+v.month,days),hits,weight:hits.reduce((a,k)=>a+[4,2,1][keys.indexOf(k)],0)}
   }).filter(o=>o.weight&&(!v.month||Number.isFinite(o.temp))&&(!v.budget||o.total>0&&o.total<=+v.budget))
    .sort((a,b)=>b.weight-a.weight||a.d.id.localeCompare(b.d.id));
   if(offset>=data.length)offset=0;
   more.hidden=data.length<=3;more.textContent=offset+3>=data.length?t('最初に戻る','Start again'):t('次の候補','See more places');
   result.innerHTML=`<p role="status">${feelings[selected][0]} · ${data.length?t('旅先のタグから選んだ候補','Selected by travel tags'):t('該当する旅先がありません。条件を緩めてみてください。','No matches. Try relaxing a filter.')}</p>
    <div class="dream-cards">${data.slice(offset,offset+3).map(({d,hits,total,temp})=>{
     const url='my-trip.html?lang='+t('ja','en')+'&amp;place='+encodeURIComponent(d.id);
     return `<article><a href="${esc(href(d))}">${photo(d)}<h3>${esc(name(d))} ↗</h3></a>
      <p>${t('旅のテーマに一致','A match for')} · ${hits.map(k=>t(...tags[k])).join(' / ')}</p>
      ${v.month?`<small>${months[v.month-1][en?2:1]} · ${temp}°C</small>`:''}
      ${total?`<p>≈ ${Math.round(total).toLocaleString()} ${v.cur} / ${days}${t('日',days===1?' day':' days')}</p>`:''}
      <small>${t('渡航情報の記録','Advisory record')} · ${esc(d.safety.updatedAt||'—')}</small>
      <div class="jc-line"><button data-save="${d.id}" aria-pressed="${likes.has(d.id)}">${icon('heart')} ${likes.has(d.id)?t('保存済み','Saved'):t('保存','Save')}</button>
      <a class="jc-btn" href="${url}#saved">${icon('board')} Board</a></div>
      <a class="dream-link" href="${url}${color==='pearl'?'':'&amp;theme='+color}#boarding-pass">Dream Ticket ↗</a>
      <a class="dream-link" href="${url}#planner">${t('旅行計画へ','Plan this trip')} →</a></article>`
    }).join('')}</div><small>${info} ${official} · ${t('危険情報なし・レベル2以上を除外','Missing advisories and levels 2+ excluded')}</small>`;
   history.replaceState({...history.state,dream:{selected,offset,v}},'');return true
  }
  function choose(i){
   selected=i;box.querySelectorAll('[data-feeling]').forEach((b,n)=>b.setAttribute('aria-pressed',i===n));return draw()
  }
  box.querySelectorAll('[data-feeling]').forEach((b,i)=>b.onclick=()=>{offset=0;if(choose(i)){track('dream_atelier_use');if(innerWidth<720)result.scrollIntoView({block:'nearest'})}});
  form.onchange=()=>{offset=0;draw()};form.onsubmit=e=>{e.preventDefault();draw()};
  more.onclick=()=>{offset+=3;draw();result.scrollIntoView()};
  $('#dream-match').onclick=()=>{for(const key of ['month','days','budget','cur'])if(form.elements[key].value)f.elements[key].value=form.elements[key].value;p.open=true;p.scrollIntoView()};
  function route(){
   if(location.hash==='#dream'){if($('#choose-assist'))$('#choose-assist').open=true;box.open=true;requestAnimationFrame(()=>box.scrollIntoView())}
   if(location.hash==='#match'){if($('#choose-assist'))$('#choose-assist').open=true;p.open=true;p.scrollIntoView()}
  }
  const prev=history.state?.dream;
  if(feelings[prev?.selected]){for(const [key,value] of Object.entries(prev.v)){if(key==='exclude')form.elements.exclude.checked=true;else if(form.elements[key])form.elements[key].value=value}offset=prev.offset;if($('#choose-assist'))$('#choose-assist').open=true;box.open=true;choose(prev.selected)}
  addEventListener('hashchange',route);route()
 }

 function run(){
  const v=Object.fromEntries(new FormData(f)),a=+v.month-1;
  const sample=all.filter(local),data=sample.filter(d=>sim||safe(d)).map(d=>estimate(d,v.cur,v.month,v.days,v.people)).filter(({d,x,temp,total})=>x>0&&(!v.view||d.tags.includes(v.view))&&(!v.style||(v.style==='solo'?d.ratings.solo===5:d.tags.includes(v.style)))&&(!v.budget||total<=+v.budget)&&(!v.air||Number.isFinite(temp)&&(v.air==='warm'?temp>=20:v.air==='cool'?temp<20:temp>=15&&temp<=25))).sort((a,b)=>a.total-b.total);
  const amount=x=>Math.round(x).toLocaleString()+' '+v.cur;
  const sources=sample.map(d=>d.budget.updatedAt).sort();
  const row=({d,x,total,temp,rain})=>`<article class="jc-tile"><a href="${href(d)}">${esc(name(d))}</a><h4>≈ ${amount(total)}</h4>${amount(x)} × ${v.days} ${t('日',+v.days===1?'day':'days')} × ${v.people} ${t('人',+v.people===1?'person':'people')}<br>${t('1人分','Per person')} ≈ ${amount(x*v.days)}${v.budget?' · '+Math.floor(v.budget/x/v.people)+t('日まで',' days max'):''}<br><small>${esc(d.climate?.place)} · ${v.month}${t('月','')} · ${temp??'—'} °C / ${rain??'—'} mm<br><a href="${esc(d.budget.source)}" target="_blank" rel="noopener">Budget Your Trip</a> · ${d.budget.updatedAt}</small>
   <p>${t('一致条件','Matches')} · ${[v.budget?t('予算内','Within budget'):t('日額データあり','Daily rate available'),...['view','style','air'].filter(k=>v[k]).map(k=>esc(f.elements[k].selectedOptions[0].text))].join(' · ')}</p>
   <small>${t('渡航情報の記録日','Advisory record')} ${esc(d.safety?.updatedAt||'—')} · ${official}</small>
   <div class="jc-line"><button data-save="${d.id}" aria-pressed="${(read('torami-saved')||[]).includes(d.id)}">${(read('torami-saved')||[]).includes(d.id)?t('♥ 保存済み','♥ Saved'):t('保存','Save')}</button><button data-compare-add="${d.id}">${t('比較','Compare')}</button><a class="jc-btn" href="compare.html">${t('比較表','Compare list')}</a><a class="jc-btn" href="my-trip.html?place=${d.id}#planner">${t('計画に追加','Plan')}</a></div></article>`;
  $('#sim-list').innerHTML=`<p>${data.length} ${t('件 · 現地予算順','results · lowest cost first')}${sim?'':t(' · 危険情報未登録・レベル2以上を除外',' · excludes missing advisories and levels 2+')}</p><small>${t('日額の対象','Daily cost coverage')} ${sample.length}/${all.length} · ${t('欠損・対象外','Unavailable')} ${(100-sample.length/all.length*100).toFixed(1)}% · ${sources[0]}–${sources.at(-1)}<br>${t('気候は収録代表地点の参考値。観測期間は未登録。','Reference locations only. Climate observation period unavailable.')}</small><div class="jc-grid">${data.slice(0,6).map(row).join('')||t('予算や条件を変更してください','Try a different budget or filter.')}</div>${data.length>6?'<button id="sim-more">'+t('もっと見る','Show more')+'</button>':''}`;
  let n=6;if($('#sim-more'))$('#sim-more').onclick=e=>{p.querySelector('#sim-list .jc-grid').insertAdjacentHTML('beforeend',data.slice(n,n+=12).map(row).join(''));e.target.hidden=n>=data.length}
 }
 if(!sim&&location.hash==='#match'){if($('#choose-assist'))$('#choose-assist').open=true;p.open=true;requestAnimationFrame(()=>p.scrollIntoView())}
 if(sim||p.open)run();else p.ontoggle=()=>{if(p.open&&!$('#sim-list').children.length)run()};
 if(sim){
  const both=all.filter(d=>local(d)&&d.visited&&d.ratings?.overall>0),score=d=>d.ratings.overall/M.budgetAmount(d.budget)*10000;
  const matrix=all.filter(d=>d.climate?.temp?.length===12);
  const scoreRows=all.filter(d=>d.visited&&Number.isFinite(d.ratings?.return)&&Number.isFinite(d.ratings?.solo));
  const observations=scoreRows.filter(d=>d.ratings.return>=4);
  const tags=[...new Set(observations.flatMap(d=>d.tags))].map(k=>[k,observations.filter(d=>d.tags.includes(k)).length]).sort((a,b)=>b[1]-a[1]);
  if(scoreRows.length)main.insertAdjacentHTML('beforeend',`<section class="jc jc-panel"><h2>Solo & Return</h2><p>${t('トラみの個人評価（5点）。両評価あり','First-hand ratings / 5 · both available')} ${scoreRows.length}/${all.length} · ${t('対象外','Unavailable')} ${(100-100*scoreRows.length/all.length).toFixed(1)}% · ${t('評価日未登録','Rating dates unavailable')}</p><p>${t('再訪意向4以上の旅先のテーマ（複数集計）','Tags among return scores ≥ 4, multiple per destination')} · n=${observations.length}<br>${tags.slice(0,5).map(([k,n])=>esc(k)+' '+n).join(' / ')}</p><table><tr><th>Destination</th><th>Solo</th><th>Return</th></tr>${scoreRows.sort((a,b)=>b.ratings.solo-a.ratings.solo).map(d=>`<tr><td><a href="${href(d)}">${esc(name(d))}</a></td><td>${d.ratings.solo}</td><td>${d.ratings.return}</td></tr>`).join('')}</table></section>`);
  const trends=all.filter(d=>d.arrivals2019>0&&+d.arrivalsLast?.[0]>2019&&d.arrivalsLast?.[1]>0&&/^https:\/\//.test(d.arrSource));
  if(trends.length){
   main.insertAdjacentHTML('beforeend',`<section class="jc jc-panel"><h2>International arrivals</h2>
   <p>${t('国際観光客到着数（回）。2019年と次の収録年の2時点。国ごとに期間や定義が異なる場合があります。2019年の個別原典・収録日は未登録です。','Inbound tourist trips, two observations only. Years and definitions vary. Separate 2019 citations and retrieval dates are unavailable.')}</p>
   <small>${trends.length}/${all.length} · ${t('欠損・対象外','Excluded')} ${(100-100*trends.length/all.length).toFixed(1)}%</small>${picker('arrival-place','国・地域','Destination',trends.map(d=>[d.id,name(d)]))}<div id="arrival-change" aria-live="polite"></div></section>`);
   const choose=$('[name="arrival-place"]');(choose.onchange=()=>{const d=by(choose.value),a=d.arrivals2019,[year,b]=d.arrivalsLast;
    $('#arrival-change').innerHTML=`<p>2019　${a.toLocaleString()}<br>${year}　${b.toLocaleString()}　(${(b/a*100-100).toFixed(1)}%)</p><a href="${esc(d.arrSource)}" target="_blank" rel="noopener">${year} · ${t('出典','Source')} ↗</a>`
   })()
  }
  if(!matrix.length)return;
  p.insertAdjacentHTML('afterend',`<section class="jc jc-panel"><h2>Value & Experience</h2><p>${t('トラみの総合評価 ÷ 現地日額（万円）。個人の感想で、価格と満足度の因果を示しません。','Personal score per JPY 10,000 of local daily cost. Descriptive only.')}</p><small>TORAMI × Budget Your Trip · ${both.length}/${all.length} · ${t('欠損・対象外','Unavailable')} ${(100-both.length/all.length*100).toFixed(1)}%</small><div class="jc-scroll"><table><thead><tr>${['Place','JPY','Score /5','Solo /5','Return /5','Value'].map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${both.sort((a,b)=>score(b)-score(a)).map(d=>`<tr><td><a href="${href(d)}">${esc(name(d))}</a><br>${d.budget.updatedAt}</td><td>${Math.round(M.budgetAmount(d.budget))}</td><td>${d.ratings.overall}</td><td>${d.ratings.solo??'—'}</td><td>${d.ratings.return??'—'}</td><td>${score(d).toFixed(2)}</td></tr>`).join('')}</tbody></table></div>
 <h3>Climate · °C / mm</h3><small>${t('月平均15〜25°Cを◇で表示。観測期間・原典未登録。適期の保証はありません。','◇ means 15–25°C, not a travel guarantee. Original observation period and source unavailable.')} ${matrix.length}/${all.length} · ${t('対象外','Excluded')} ${(100-100*matrix.length/all.length).toFixed(1)}%</small><div class="jc-grid">${[0,1].map(i=>picker('place'+i,'代表地点','Location',matrix.map(d=>[d.id,d.climate.place]))).join('')}</div><div id="matrix"></div></section>`);
  const pair=[...$('#matrix').parentElement.querySelectorAll('select')];pair[1].selectedIndex=matrix.length>1?1:0;
  function table(){$('#matrix').innerHTML='<table>'+months.map(([i,j,e])=>'<tr><th>'+t(j,e)+'</th>'+pair.map(x=>{const c=by(x.value).climate,h=c.temp[i-1];return '<td>'+(h>=15&&h<=25?'◇ ':'')+(h??'—')+' / '+(c.rain?.[i-1]??'—')+'</td>'}).join('')+'</tr>').join('')+'</table>'}
  pair.forEach(x=>x.onchange=table);table();
 }
 }
 if(page==='destinations'){
 const tray=document.createElement('div');tray.className='jc directory-compare';$('#destination-grid').before(tray);
 function draw(){const ids=[read('torami-compare')].flat().filter(id=>by(id));tray.innerHTML=ids.length?`<div class="jc-line"><span>${t('比較に追加済み','In comparison')}</span>${ids.map((id,i)=>`<button data-remove="${i}">${esc(name(by(id)))} ×</button>`).join('')}</div>`:''}
 tray.onclick=e=>{if(e.target.hasAttribute('data-remove')){const a=read('torami-compare');a.splice(+e.target.dataset.remove,1);if(store('torami-compare',a)){draw();filterDirectory();document.querySelector('.list-meta [data-compare-link]').textContent=t('旅先を比較','Compare places')+` · ${a.length} / 4 →`}}};draw();
 document.addEventListener('click',e=>{if(e.target.closest('[data-compare-add]'))draw()});
 $('.directory-details').insertAdjacentHTML('beforeend',`<label>${t('現地日額上限','Max daily cost')} · JPY<input id="jc-limit" min="0" type="number"></label>`);
 $('#jc-limit').oninput=()=>filterDirectory();
 }
 if(['country','city','destinations'].includes(page)){
 let d=by(document.body.dataset.destination||Q.get('country'));
 if(page==='city'&&d)d=by(d.id+'~'+Q.get('city'))||d;
 let enabled=read(pref,true),seen=read(historyKey);
 if(!Array.isArray(seen))seen=[];
 if(d&&enabled){seen=[d.id,...seen.filter(x=>x!==d.id)].slice(0,10);store(historyKey,seen)}
 if(d){
 const temp=d.climate?.temp||[],warm=temp.flatMap((n,i)=>n>=15&&n<=25?[i+1]:[]);
 const box=document.createElement('details');box.className='jc jc-panel';
 box.innerHTML=`<summary>At a Glance · ${t('旅の準備','Plan a journey')}</summary><p>${d.isCity?t('国の参考値 · ','Country data · '):''}${esc(d.region)} · ${esc(d.practical?.language||'—')} · ${esc(d.practical?.currency||'—')}</p>${warm.length?esc(d.climate.place)+' · 15–25°C · '+warm.join(', ')+t('月',' (months)'):''}<p>${local(d)?M.budgetMarkup(d.budget)+' / '+t('人・日','person/day')+' · '+d.budget.updatedAt:''}</p><p>${t('外務省 危険情報・収録時のレベル','Recorded MOFA level')} ${d.safety?.mofaLevel??'—'} · ${esc(d.safety?.updatedAt||'—')}<br>${official}</p>${local(d)?`<a href="${esc(d.budget.source)}" target="_blank" rel="noopener">Budget Your Trip ↗</a>`:''}
 <p>${t('時差','Time difference')} · ${esc(d.practical?.timeDifference||t('未登録','Not recorded'))}</p><div class="jc-line">${window.journeyLinks(d.id)}<button data-compare-add="${esc(d.parentId||d.id)}" >${t('比較に追加','Compare')}</button></div>`;
 const hero=main.querySelector('h1');(hero?.closest('header,section')||main.firstElementChild)?.after(box)
 }
 const wrap=document.createElement('section');wrap.className='jc jc-panel';main.append(wrap);
 function recent(){
 const favs=[read('torami-saved')].flat().filter(x=>typeof x==='string'),seeds=[...(enabled?[...seen,...favs]:[]),d?.id].map(by).filter(Boolean),tags=seeds.flatMap(x=>x.tags);
 const score=a=>a.tags.reduce((n,k)=>n+tags.filter(h=>h===k).length,0);
 const related=all.filter(a=>safe(a)&&!seeds.some(x=>x.id===a.id)&&score(a)).sort((x,y)=>score(y)-score(x)).slice(0,4);
 wrap.innerHTML=`${related.length?'<h3>Related Destinations</h3>'+t('共通の旅テーマから','From shared travel themes')+links(related):''}<h3>Recently Viewed</h3>${enabled?links(seen.map(by).filter(Boolean)):''}<div class="jc-line"><button id="clear-history">${t('履歴を消す','Clear history')}</button><button id="j-pref" aria-pressed="${enabled}">${t('履歴・おすすめ','Personalisation')} ${enabled?'ON':'OFF'}</button></div>`;
 $('#clear-history').onclick=()=>{if(store(historyKey,[])){seen=[];recent()}};
 $('#j-pref').onclick=()=>{if(store(pref,!enabled)){enabled=!enabled;recent()}}
 }
 recent()
 }
};
