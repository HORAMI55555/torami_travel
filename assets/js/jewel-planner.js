/* Local-only Jewel Planner. Trips have independent records; photo files live in IndexedDB. */
window.TORAMI_PLANNER = (function () {
  'use strict';
  const PREFIX = 'torami-jewel-studio:v1:';
  const themes = {aquamarine:'Aquamarine',emerald:'Emerald',champagne:'Champagne','rose-quartz':'Rose Quartz',amethyst:'Amethyst'};
  const baseColors = {aquamarine:'#087e90',emerald:'#12705e',champagne:'#8d6836','rose-quartz':'#a64c74',amethyst:'#79529c'};
  const currencies = ['JPY','USD','EUR','GBP','SEK','CAD','AUD','MXN','THB','CHF','KRW','TWD','HKD','SGD','CNY','MYR','IDR','VND','DKK','NOK','AED','INR','NZD'];
  const topics = [
    ['表紙','My Cover'],['目次','Index'],['旅のカレンダー','Travel Calendar'],['行きたい場所','Bucket List'],['旅のテーマ','Travel Vision'],
    ['旅の概要','Trip Overview'],['旅先を比較','Destination Compare'],['フライト','Flights'],['ホテル','Hotels'],['体験・チケット','Experiences'],
    ['現地の交通','Transportation'],['全体の旅程','Master Itinerary'],['旅の予算','Budget Planner'],['予約チェック','Booking Checklist'],
    ['持ち物','Packing List'],['旅のコーデ','Outfit Planner'],['渡航書類','Travel Documents'],['旅の必需品','Travel Essentials'],['出発準備','Departure Checklist'],
    ['日別の旅程','Daily Itinerary'],['訪れたいスポット','Places to Visit'],['食事・カフェ','Food & Cafés'],['撮影スポット','Photo Spots'],['支出と割り勘','Expense Tracker'],
    ['旅のお役立ちメモ','Travel Companion'],['旅の日記','Travel Diary'],['写真アルバム','Photo Album'],['本音レビュー','My Honest Reviews'],['旅のハイライト','Best Moments'],
    ['旅のまとめ','Journey Summary'],['フリーページ I','Blank I'],['フリーページ II','Blank II'],['横罫 I','Ruled I'],['横罫 II','Ruled II'],['ドット I','Dots I'],
    ['ドット II','Dots II'],['方眼','Grid'],['写真アルバム I','Photo spread I'],['写真アルバム II','Photo spread II'],['コラージュ','Collage']
  ];
  const kinds = {flight:['フライト','Flight'],hotel:['ホテル','Hotel'],experience:['体験','Experience'],transport:['交通','Transport'],sight:['観光','Sightseeing'],food:['食事','Food'],other:['その他','Other']};
  const stages = {idea:['未予約','Not booked'],booked:['予約済み','Booked'],paid:['支払済み','Paid']};
  const labels = {home:['ホーム','Home'],itinerary:['旅程','Itinerary'],budget:['予算','Budget'],prepare:['準備','Prepare'],memory:['思い出','Memories']};
  let settings={}, root, active=null, tab='home', page=0, scene='shelf', week=0, spread=0, search='', sort='recent';
  let newTrip=false, fileDB, busy=false, shelfState='all', eventType='other', amountType='actual';
  const T=(ja,en)=>settings.lang==='en'?en:ja;
  const pair=p=>T(...p);
  const escape=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const normalizeTheme=s=>Object.keys(themes).find(k=>k.replace(/-/g,'')===String(s||'').toLowerCase().replace(/[^a-z]/g,''))||'aquamarine';
  const themeStyle=k=>'--jw-tone:'+baseColors[normalizeTheme(k)];
  const button=(action,label,value='',extra='')=>'<button type="button" data-jw="'+action+'" data-value="'+escape(value)+'" '+extra+'>'+escape(label)+'</button>';
  const select=(name,values,selected)=>'<select name="'+name+'">'+values.map(([key,label])=>'<option value="'+escape(key)+'" '+(key===selected?'selected':'')+'>'+escape(label)+'</option>').join('')+'</select>';
  const field=(label,control)=>'<label>'+escape(label)+control+'</label>';
  const input=(name,value='',type='text',attrs='')=>'<input name="'+name+'" type="'+type+'" value="'+escape(value)+'" '+attrs+'>';
  const note=(text)=>'<p class="jw-muted">'+escape(text)+'</p>';
  const heading=(text,sub='')=>'<div class="jw-heading"><h3>'+escape(text)+'</h3>'+(sub?note(sub):'')+'</div>';
  const money=(n,c)=>new Intl.NumberFormat(settings.lang==='en'?'en':'ja',{style:'currency',currency:c}).format(n);
  const dateMS=s=> /^\d{4}-\d{2}-\d{2}$/.test(s||'')?Date.parse(s+'T00:00:00Z'):NaN;
  const iso=n=>new Date(n).toISOString().slice(0,10);
  const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
  const period=t=>[t.start,t.end].filter(Boolean).join(' – ');
  const days=t=>t.start&&t.end?Math.round((dateMS(t.end)-dateMS(t.start))/86400000)+1:0;
  const currOpts=()=>currencies.map(x=>[x,x]);
  function storageRecords(){
    try {return Object.keys(localStorage).filter(k=>k.startsWith(PREFIX+'trip:')).map(k=>JSON.parse(localStorage.getItem(k))).filter(t=>t&&typeof t.id==='string'&&Array.isArray(t.events));}
    catch{return []}
  }
  function status(msg,error=false){const el=root?.querySelector('[data-jw-status]');if(el){el.textContent=msg;el.classList.toggle('jw-error',error)}}
  function save(t){
    try {
      const key=PREFIX+'trip:'+t.id, existing=JSON.parse(localStorage.getItem(key)||'null');
      if(t.revision && (!existing || existing.revision!==t.revision)){active=existing;scene=existing?'trip':'shelf';draw();status(T('別のタブで変更されています。更新後の内容をご確認ください。','Another tab changed this journey. Review the refreshed version.'),true);return false}
      const next={...t,revision:uid(),updated:new Date().toISOString()};
      localStorage.setItem(key,JSON.stringify(next));Object.assign(t,next);return true;
    } catch{const current=storageRecords().find(x=>x.id===t.id);if(current)active=current;draw();status(T('端末に保存できませんでした。空き容量とブラウザの保存設定を確認してください。','Could not save. Check available device storage and browser settings.'),true);return false}
  }
  function write(){if(save(active)){draw();status(T('このブラウザに保存しました','Saved in this browser'));return true}return false}
  function specs(opts){settings={lang:opts?.lang==='en'?'en':'ja',name:String(opts?.name||'').slice(0,80),title:String(opts?.title||'').slice(0,100),theme:normalizeTheme(opts?.theme),currency:currencies.includes(opts?.currency)?opts.currency:(opts?.lang==='en'?'USD':'JPY')}}
  function fresh(){return {id:uid(),theme:settings.theme,owner:settings.name,title:settings.title||'',countries:'',cities:'',start:'',end:'',currency:settings.currency,party:1,budget:0,events:[],expenses:[],checks:[],photos:[],notes:{},diary:[],reviews:[],book:null,updated:'',revision:''}}
  function library(){
    const trips=storageRecords().filter(t=>(!search||[t.title,t.countries,t.cities].join(' ').toLowerCase().includes(search.toLowerCase()))&&(shelfState==='all'||(shelfState==='book')===!!t.book));
    trips.sort((a,b)=>sort==='title'?a.title.localeCompare(b.title,settings.lang):sort==='depart'?(a.start||'9999').localeCompare(b.start||'9999'):b.updated.localeCompare(a.updated));
    return '<div class="jw-shelf-head"><div><span class="jw-overline">TORAMI · PRIVATE COLLECTION</span><h2>My Jewel Library</h2><p>'+T('旅の計画と、あなただけの思い出の本。','Your journeys and the books they become.')+'</p></div>'+button('new',T('＋ 新しい旅','＋ New journey'),'','class="jw-primary"')+'</div>'+
      '<div class="jw-tools">'+field(T('本棚を検索','Search your library'),input('search',search,'search','maxlength="80"'))+field(T('状態','Status'),select('shelfState',[['all',T('すべて','All')],['draft',T('計画中','Planning')],['book','Memory Book']],shelfState))+field(T('並び順','Order'),select('sort',[['recent',T('更新順','Last edited')],['depart',T('出発日順','Departure')],['title',T('旅名順','Title')]],sort))+'</div><div class="jw-books">'+
      trips.map(t=>'<button class="jw-book" data-jw="open" data-value="'+escape(t.id)+'" style="'+themeStyle(t.theme)+'"><img src="assets/img/boutique/cover-'+normalizeTheme(t.theme)+'.webp" alt=""><span><small>'+escape(t.book?'JEWEL MEMORY BOOK':'TRAVEL PLANNER')+'</small><b>'+escape(t.title)+'</b><em>'+escape(period(t)||themes[normalizeTheme(t.theme)])+'</em></span></button>').join('')+
      (!trips.length?'<div class="jw-shelf-empty"><span aria-hidden="true">✧</span><h3>'+T(search?'該当する旅がありません':'最初の一冊をつくる',search?'No matching journeys':'Start your first volume')+'</h3>'+(!search?button('new',T('旅の表紙を選ぶ','Choose a cover')):'')+'</div>':'')+'</div>'+note(T('無料試作 · このブラウザ内に保存。履歴やサイトデータを消すと記録も消えます。','Free local preview · Clearing this site’s browser data also clears your records.'));
  }
  function tripForm(t){
    const currenciesLocked=!!t.expenses.length||!!t.events.some(x=>x.cost>0)||t.budget>0;
    const dests=(window.TORAMI_DATA?.destinations||[]).filter(x=>!x.isCity);
    return '<form data-jw-form="trip" class="jw-form"><h3>'+T(newTrip?'新しい旅':'旅の設定',newTrip?'A new journey':'Journey settings')+'</h3><div class="jw-input-grid">'+
      field(T('旅のタイトル','Journey title'),input('title',t.title,'text','required maxlength="100"'))+
      field(T('表紙の名前（任意）','Cover name (optional)'),input('owner',t.owner,'text','maxlength="80" autocomplete="off"'))+
      field(T('国（複数可）','Countries'),input('countries',t.countries,'text','list="jw-countries" maxlength="200"'))+'<datalist id="jw-countries">'+dests.map(d=>'<option value="'+escape(settings.lang==='en'?d.en:d.ja)+'"></option>').join('')+'</datalist>'+
      field(T('都市（複数可）','Cities'),input('cities',t.cities,'text','placeholder="'+T('例：東京、京都','e.g. Tokyo, Kyoto')+'" maxlength="240"'))+
      field(T('出発日','Start date'),input('start',t.start,'date','max="9999-12-31"'))+field(T('最終日','End date'),input('end',t.end,'date','max="9999-12-31"'))+
      field(T('人数','Party size'),input('party',t.party,'number','required min="1" max="99" step="1"'))+
      field(T('この旅の色','Journey colour'),select('theme',Object.entries(themes),t.theme))+
      field(T('基準通貨','Base currency'),currenciesLocked?input('currency',t.currency,'text','readonly'):select('currency',currOpts(),t.currency))+
      field(T('総予算','Total budget'),input('budget',t.budget||'','number','min="0" max="999999999999" step="any"'))+'</div>'+
      '<div class="jw-actions"><button class="jw-primary">'+T('旅を保存','Save journey')+'</button>'+button('cancel',T('戻る','Back'))+'</div></form>';
  }
  function nav(){
    return '<div class="jw-actions jw-back">'+button('shelf','‹ '+T('本棚','Library'))+button('settings',T('旅の設定','Settings'))+button('index',T('40ページの目次','40-page index'))+'</div>'+
      '<header class="jw-trip-head"><span class="jw-mini-cover"><img src="assets/img/boutique/cover-'+normalizeTheme(active.theme)+'.webp" alt=""></span><div><span class="jw-overline">'+escape(themes[normalizeTheme(active.theme)])+'</span><h2>'+escape(active.title)+'</h2><p>'+escape([active.countries,active.cities,period(active)].filter(Boolean).join(' · '))+'</p></div></header>'+
      '<nav class="jw-tabs" aria-label="'+T('旅の章','Journey chapters')+'">'+Object.entries(labels).map(([k,v])=>button('tab',pair(v),k,'aria-pressed="'+(tab===k&&!page)+'"')).join('')+'</nav>';
  }
  const total=t=>t.expenses.filter(x=>x.type==='actual').reduce((n,x)=>n+x.converted,0);
  const planned=t=>t.expenses.filter(x=>x.type==='planned').reduce((n,x)=>n+x.converted,0)+t.events.reduce((n,x)=>n+Number(x.cost||0),0);
  const stat=(l,v)=>'<div><small>'+escape(l)+'</small><strong>'+escape(v)+'</strong></div>';
  function home(t){
    const count=days(t),ready=t.checks.filter(x=>x.done).length,until=(dateMS(t.start)-dateMS(today()))/86400000;
    return '<div class="jw-stats">'+stat(T('日数 / 泊数','Days / nights'),count?count+' / '+(count-1):'—')+stat(T('出発まで','Departure'),Number.isFinite(until)?(until===0?T('今日','Today'):until>0?until+T(' 日',' days'):T('出発済み','Departed')):'—')+stat(T('準備済み','Packed'),ready+' / '+t.checks.length)+stat(T('予算残高','Remaining'),money(t.budget-total(t),t.currency))+'</div>'+
      heading(T('今日の予定','Today’s itinerary'))+items(t.events.filter(v=>v.date===today()),eventLine)+heading(T('旅のショートカット','Journey shortcuts'))+'<div class="jw-actions">'+button('chapter',T('予約チェック','Booking checklist'),'14')+button('chapter',T('旅の日記','Diary'),'26')+button('chapter',T('おすすめスポット','Places to visit'),'21')+button('chapter',T('旅のまとめ','Journey summary'),'30')+'</div>'+
      '<details class="jw-more"><summary>'+T('旅行の管理','Manage journey')+'</summary><div class="jw-actions">'+button('duplicate',T('旅行を複製','Duplicate journey'))+button('delete-trip',T('旅行を削除','Delete journey'))+'</div></details>';
  }
  function items(list,render){return list.length?'<ul class="jw-items">'+list.map(render).join('')+'</ul>':note(T('まだ登録がありません。','No entries yet.'))}
  function eventLine(e){return '<li><span><small>'+escape([e.date,e.time,e.city,pair(stages[e.status]||stages.idea)].filter(Boolean).join(' · '))+'</small><b>'+escape(e.title)+'</b>'+(e.end&&e.kind==='hotel'?'<small>'+T('チェックアウト','Check-out')+' '+escape(e.end)+'</small>':'')+(e.note?'<small>'+escape(e.note)+'</small>':'')+'</span><div>'+button('edit-event',T('編集','Edit'),e.id)+button('copy-event',T('複製','Copy'),e.id)+button('delete-event','×',e.id,'aria-label="'+T('予定を削除','Delete event')+'"')+'</div></li>'}
  let editing=null;
  function eventForm(t,kind=eventType){
    const e=t.events.find(x=>x.id===editing)||{kind,date:t.start||'',status:'idea'};
    return '<form data-jw-form="event" class="jw-form"><h4>'+T(editing?'予定を編集':'予定・予約を追加',editing?'Edit event':'Add an event or reservation')+'</h4><div class="jw-input-grid">'+
     field(T('予定名・施設名・便名','Name, venue or flight'),input('title',e.title,'text','required maxlength="140"'))+field(T('種類','Type'),select('kind',Object.entries(kinds).map(([k,v])=>[k,pair(v)]),e.kind))+
     field(T('日付','Date'),input('date',e.date,'date'))+field(T('時刻','Time'),input('time',e.time,'time'))+field(T('都市・出発空港','City or departure airport'),input('city',e.city,'text','maxlength="100"'))+
     field(T('終了日・チェックアウト','End date / check-out'),input('end',e.end,'date'))+field(T('予約状況','Booking status'),select('status',Object.entries(stages).map(([k,v])=>[k,pair(v)]),e.status))+
     field(T('予定額','Planned amount')+' ('+t.currency+')',input('cost',e.cost||'','number','step="any" min="0" max="999999999999"'))+field(T('移動・メモ','Transfer / notes'),input('note',e.note,'text','maxlength="350"'))+
     field(T('公式・予約リンク（任意）','Official / booking link (optional)'),input('url',e.url,'url','maxlength="600"'))+'</div><button class="jw-primary">'+T('予定を保存','Save event')+'</button></form>';
  }
  const orderEvents=(a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||(a.time||'99').localeCompare(b.time||'99');
  function itinerary(t,kind='',booking=false){
    let events=t.events.filter(e=>!kind||e.kind===kind).slice().sort(orderEvents);
    if(booking||kind)return heading(booking?T('予約チェック','Booking checklist'):pair(kinds[kind]))+items(events,eventLine)+eventForm(t,kind||eventType);
    const count=days(t);week=Math.max(0,Math.min(week,Math.ceil(count/7)-1));
    const outside=events.filter(e=>!e.date||(t.start&&e.date<t.start)||(t.end&&e.date>t.end));
    const inRange=events.filter(e=>!outside.includes(e));
    const daily=count?Array.from({length:Math.min(7,count-week*7)},(_,i)=>{
      const d=iso(dateMS(t.start)+(week*7+i)*86400000),day=inRange.filter(e=>e.date===d||(e.kind==='hotel'&&e.end===d&&e.date!==d));
      return '<section class="jw-day"><h4>Day '+(week*7+i+1)+' <small>'+d+'</small></h4>'+items(day,eventLine)+'</section>';
    }).join(''):items(inRange,eventLine);
    return heading(T('日別旅程','Daily itinerary'))+(count>7?'<div class="jw-actions">'+button('week',T('← 前の7日','← Previous week'),'-1',week?'':'disabled')+button('week',T('次の7日 →','Next week →'),'1',(week+1)*7>=count?'disabled':'')+'</div>':'')+daily+
      (outside.length?'<section class="jw-held"><h4>'+T('日程外・日付未定','Outside trip dates / unscheduled')+'</h4>'+items(outside,eventLine)+'</section>':'')+eventForm(t);
  }
  function expenses(t){
    const decimals=new Intl.NumberFormat(settings.lang,{style:'currency',currency:t.currency}).resolvedOptions().maximumFractionDigits;
    return heading(T('予算と支出','Budget & expenses'))+'<div class="jw-stats">'+stat(T('総予算','Budget'),money(t.budget,t.currency))+stat(T('計画額・予約含む','Planned incl. bookings'),money(planned(t),t.currency))+stat(T('実支出','Actual spend'),money(total(t),t.currency))+stat(T('残額','Remaining'),money(t.budget-total(t),t.currency))+'</div>'+
      '<form class="jw-form" data-jw-form="expense"><div class="jw-input-grid">'+field(T('項目名','Description'),input('title','','text','required maxlength="100"'))+field(T('記録','Entry'),select('type',[['actual',T('実支出','Actual expense')],['planned',T('予定額','Planned expense')]],amountType))+
      field(T('カテゴリ','Category'),select('category',Object.entries(kinds).map(([k,v])=>[k,pair(v)]),'other'))+field(T('金額','Amount'),input('amount','','number','step="any" min="0.00000001" max="999999999999" required'))+
      field(T('元通貨','Original currency'),select('currency',currOpts(),t.currency))+field(T('元通貨1単位あたりの','For one original unit, in ')+t.currency,input('rate',1,'number','step="any" min="0.00000001" max="99999999" required'))+
      field(T('立替者（任意）','Paid by (optional)'),input('payer','','text','maxlength="60"'))+field(T('負担人数（1人なら個人支出）','Split between (1 for personal)'),input('people',t.party,'number','min="1" max="99" required step="1"'))+'</div><button class="jw-primary">'+T('金額を記録','Record amount')+'</button></form>'+
      items(t.expenses,e=>{const shares=equally(e.converted,e.people,decimals);return '<li><span><small>'+escape([e.type==='actual'?T('実支出','Actual'):T('計画','Planned'),pair(kinds[e.category]),e.payer].filter(Boolean).join(' · '))+'</small><b>'+escape(e.title)+' · '+escape(money(e.converted,t.currency))+'</b><small>'+escape(money(e.amount,e.currency))+' × '+escape(e.rate)+' · '+escape(shares.map(([v,n])=>money(v,t.currency)+' × '+n+T('人','')).join(' / '))+'</small></span>'+button('delete-expense','×',e.id,'aria-label="'+T('金額を削除','Delete amount')+'"')+'</li>'});
  }
  function equally(totalAmount,n,dp){
    const scale=10**dp,minor=Math.round(totalAmount*scale),base=Math.floor(minor/n),rem=minor%n;
    return [[(base+1)/scale,rem],[base/scale,n-rem]].filter(([,people])=>people>0);
  }
  const packing={city:[['歩きやすい靴','Walking shoes'],['折りたたみバッグ','Foldable bag']],beach:[['水着','Swimwear'],['防水バッグ','Dry bag']],winter:[['手袋','Gloves'],['防寒インナー','Thermal base layers']],road:[['車載充電器','Car charger'],['オフライン地図','Offline maps']]};
  function prepare(t){
    const done=t.checks.filter(x=>x.done).length;
    return heading(T('持ち物と出発準備','Packing & preparation'))+'<p>'+done+' / '+t.checks.length+'</p><progress value="'+done+'" max="'+Math.max(1,t.checks.length)+'"></progress><div class="jw-actions">'+Object.entries({city:['街歩き','City break'],beach:['ビーチ','Beach'],winter:['冬の旅','Winter'],road:['ドライブ','Road trip']}).map(([k,v])=>button('suggest','＋ '+pair(v),k)).join('')+'</div>'+
     items(t.checks,c=>'<li><label class="jw-check"><input type="checkbox" data-check="'+escape(c.id)+'" '+(c.done?'checked':'')+'><span>'+escape(c.label)+'</span></label>'+button('delete-check','×',c.id,'aria-label="'+T('持ち物を削除','Delete item')+'"')+'</li>')+
     '<form class="jw-inline" data-jw-form="check">'+field(T('追加するもの','New item'),input('label','','text','maxlength="140" required'))+'<button>'+T('追加','Add')+'</button></form>';
  }
  const prompts={4:['行きたい国・都市と、現地でしたいこと','Places you hope to visit and what you would like to do'],5:['旅で叶えたいこと','A wish for this journey'],7:['候補の都市・予算・気候の違い','Compare destinations, budgets and weather'],16:['日ごとの服と着回しメモ','Daily outfits and layers'],17:['書類名・有効期限（番号の入力は不要）','Document type and expiry; omit document numbers'],18:['eSIM・保険・両替・変換プラグ','eSIM, insurance, exchange and adapters'],19:['出発前の締切と準備','Deadlines and preparations'],21:['行きたい順に場所を記録','Places in order of priority'],22:['食べたいもの・カフェ','Dishes and cafés to try'],23:['撮影場所・時間帯・構図','Places, light and framing'],25:['時差、集合場所、現地の連絡手段','Time zones, meeting points and local contacts'],29:['一番好きだった場所・食事・瞬間','Your favourite place, meal or moment']};
  function chapterNotes(t,p){
    const texture=p===33||p===34?'ruled':p===35||p===36?'dotted':p===37?'grid':'';
    const label=prompts[p]?pair(prompts[p]):T('自由に記入','Write freely');
    return '<form class="jw-form" data-jw-form="notes">'+field(label,'<textarea rows="5" class="'+texture+'" name="text" maxlength="6000">'+escape(t.notes[p]||'')+'</textarea>')+'<button>'+T('ページを保存','Save page')+'</button></form>';
  }
  function dayEntries(t,review=false){
    const entries=review?t.reviews:t.diary;
    return '<form class="jw-form" data-jw-form="'+(review?'review':'diary')+'"><div class="jw-input-grid">'+field(T('日付','Date'),input('date',today(),'date'))+field(review?T('場所・体験','Place or experience'):T('見出し','Title'),input('title','','text','maxlength="120" required'))+(review?field(T('評価','Rating'),select('rating',[1,2,3,4,5].map(n=>[''+n,'★'.repeat(n)]),'5')):'')+'</div>'+field(T('ひとこと','Your notes'),'<textarea name="text" rows="3" required maxlength="4000"></textarea>')+'<button>'+T('記録する','Add entry')+'</button></form>'+items(entries,e=>'<li><span><small>'+escape(e.date)+'</small><b>'+escape(e.title)+(review?' · '+'★'.repeat(e.rating):'')+'</b><small>'+escape(e.text)+'</small></span>'+button(review?'delete-review':'delete-diary','×',e.id,'aria-label="'+T('記録を削除','Remove entry')+'"')+'</li>');
  }
  function openPhotos(){
    if(!fileDB)fileDB=new Promise((resolve,reject)=>{const request=indexedDB.open('torami-jewel-studio-photos-v1',1);request.onupgradeneeded=()=>request.result.createObjectStore('images');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);}).catch(e=>{fileDB=null;throw e});
    return fileDB;
  }
  async function photoDB(action,key,image){
    const db=await openPhotos();return new Promise((resolve,reject)=>{const tx=db.transaction('images',action==='get'?'readonly':'readwrite'),s=tx.objectStore('images'),r=action==='put'?s.put(image,key):s.get(key);
      tx.oncomplete=()=>resolve(r.result);tx.onabort=tx.onerror=()=>reject(tx.error||r.error);});
  }
  const imageCache=new Map();
  const examples=new Set(['assets/img/los-angeles/9.webp','assets/img/cancun/caribbean.webp','assets/img/los-angeles/7.webp']);
  async function photoSrc(p){
    if(examples.has(p.src))return p.src;
    if(!p.key)return '';
    if(!imageCache.has(p.key)){const blob=await photoDB('get',p.key);if(blob)imageCache.set(p.key,URL.createObjectURL(blob));}
    return imageCache.get(p.key)||'';
  }
  function photoMarkup(p){return '<img data-jw-photo="'+escape(p.id)+'" alt="'+escape(p.caption||T('旅の写真','Travel photo'))+'" loading="lazy">';}
  function album(t){
    return '<div class="jw-form"><label>'+T('写真を追加（JPEG・PNG・WebP、各15 MBまで）','Add photos (JPEG, PNG or WebP, up to 15 MB each)')+'<input type="file" name="photoFiles" accept="image/jpeg,image/png,image/webp" multiple></label><div class="jw-actions">'+button('sample',T('実写サンプルを追加','Add sample photos'))+'</div></div><div class="jw-photo-grid">'+t.photos.map((p,i)=>'<figure>'+photoMarkup(p)+'<figcaption>'+field(T('写真のキャプション','Caption'),input('caption',p.caption,'text','data-caption="'+escape(p.id)+'" maxlength="180"'))+'<div class="jw-actions">'+button('earlier','←',p.id,'aria-label="'+T('写真を前に移動','Move photo earlier')+'" '+(i===0?'disabled':''))+button('later','→',p.id,'aria-label="'+T('写真を後に移動','Move photo later')+'" '+(i===t.photos.length-1?'disabled':''))+button('delete-photo',T('削除','Remove'),p.id)+'</div></figcaption></figure>').join('')+'</div>';
  }
  async function hydrate(){
    if(!active||!root)return;
    const photos=[...active.photos,...(active.book?.photos||[])];
    for(const img of root.querySelectorAll('[data-jw-photo]')){
      const p=photos.find(x=>x.id===img.dataset.jwPhoto);if(!p)continue;
      try{const src=await photoSrc(p);if(src&&img.isConnected)img.src=src;}catch{if(img.isConnected)img.alt=T('写真を読み込めませんでした','Photo unavailable');}
    }
  }
  async function addPhotos(files){
    const current=active;if(!current||busy)return;busy=true;let count=0,skipped=0;
    try{
      for(const f of files){if(current.photos.length>=100||f.size>15000000||!['image/jpeg','image/webp','image/png'].includes(f.type)){skipped++;continue}
        const fp=f.name+'|'+f.size+'|'+f.lastModified;if(current.photos.some(p=>p.fp===fp)){skipped++;continue}
        let src=URL.createObjectURL(f);
        try{
          const pic=new Image();pic.src=src;await pic.decode();
          const w=pic.naturalWidth,h=pic.naturalHeight;if(!w||!h){skipped++;continue}
          const scale=Math.min(1,1800/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale));
          c.getContext('2d').drawImage(pic,0,0,c.width,c.height);const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));if(!blob)throw Error('image');
          const id=uid();await photoDB('put',id,blob);current.photos.push({id,key:id,w:c.width,h:c.height,fp,caption:''});if(!save(current))break;count++;
          status(T('保存中','Saving')+' '+count+' / '+files.length);
        }catch{skipped++}finally{URL.revokeObjectURL(src)}
      }
    } finally{busy=false;draw();status(T('保存','Saved')+' '+count+(skipped?' · '+T('未追加','Skipped')+' '+skipped:''))}
  }
  function index(t){return heading(T('旅の目次','Journey index'))+'<div class="jw-index">'+topics.map((n,i)=>button('chapter',String(i+1).padStart(2,'0')+'　'+pair(n),''+(i+1))).join('')+'</div>';}
  function summary(t){return '<div class="jw-stats">'+stat(T('日数','Days'),days(t)||'—')+stat(T('予定','Events'),t.events.length)+stat(T('写真','Photos'),t.photos.length)+stat(T('日記','Diary entries'),t.diary.length)+'</div>'+note([t.countries,t.cities].filter(Boolean).join(' · '));}
  function chapter(t,p){
    if(p===2)return index(t);
    let body;
    if(p===1||p===6)body=tripForm(t);
    else if([3,12,20].includes(p))body=itinerary(t);
    else if(p>=8&&p<=11)body=itinerary(t,['flight','hotel','experience','transport'][p-8]);
    else if(p===13||p===24)body=expenses(t);
    else if(p===14)body=itinerary(t,'',true);
    else if(p===15)body=prepare(t);
    else if(p===26||p===28)body=dayEntries(t,p===28);
    else if(p===27||p>=38)body=album(t)+(p>=38?chapterNotes(t,p):'');
    else if(p===30)body=summary(t)+memory(t);
    else body=chapterNotes(t,p)+(p===7?'<a class="jw-link" href="compare.html">'+T('国別データを比較 ↗','Compare country data ↗')+'</a>':'')+(p===4||p===21?'<a class="jw-link" href="destinations.html">'+T('旅先を探す ↗','Explore destinations ↗')+'</a>':'');
    return heading(String(p).padStart(2,'0')+'　'+pair(topics[p-1]))+body;
  }
  function memory(t){
    return heading('Jewel Memory Book',T('残したい項目を選んで、一冊にまとめます。','Choose what belongs in your book.'))+'<form class="jw-form" data-jw-form="book"><div class="jw-input-grid">'+field(T('本のタイトル','Book title'),input('title',t.book?.title||t.title,'text','maxlength="100" required'))+field(T('本の表紙色','Book colour'),select('theme',Object.entries(themes),t.book?.theme||t.theme))+'</div><div class="jw-options">'+
    [['photos',T('写真・キャプション','Photos and captions'),true],['journal',T('日記・レビュー・自由記入','Journal, reviews and notes'),false],['itinerary',T('予定名・訪問地・日程','Events, places and dates'),false],['owner',T('表紙の名前','Cover name'),false],['cost',T('合計支出','Total expenses'),false]].map(([k,l,b])=>'<label><input type="checkbox" name="'+k+'" '+((t.book?.include?t.book.include[k]:b)?'checked':'')+'>'+escape(l)+'</label>').join('')+'</div><button class="jw-primary">'+T(t.book?'本を再生成':'本をつくる',t.book?'Regenerate book':'Create book')+'</button></form>'+(t.book?button('read',T('本を開く','Open memory book')):'')+
    heading(T('旅の日記','Travel diary'))+dayEntries(t)+heading(T('写真','Photos'))+album(t);
  }
  function createBook(t,f){
    const include=Object.fromEntries(['photos','journal','itinerary','owner','cost'].map(k=>[k,f.has(k)]));
    const pages=[],line=(title,text)=>{if(text)pages.push({title,text})};
    if(include.itinerary)line(T('旅の概要','Journey overview'),[period(t),t.countries,t.cities].filter(Boolean).join(' · '));
    if(include.itinerary)t.events.slice().sort(orderEvents).forEach(e=>line(e.title,[e.date,e.time,e.city].filter(Boolean).join(' · ')));
    if(include.journal){
      t.diary.forEach(e=>line(e.title,e.text));t.reviews.forEach(e=>line(e.title,'★'.repeat(e.rating)+'\n'+e.text));
      Object.entries(t.notes).filter(([p])=>[5,21,22,23,29,31,32,33,34,35,36,37,38,39,40].includes(+p)).forEach(([p,v])=>line(pair(topics[p-1]),v));
    }
    if(include.cost)line(T('旅の支出','Journey expenses'),money(total(t),t.currency));
    const photos=include.photos?t.photos.map(({id,key,src,caption,w,h})=>({id,key,src,caption,w,h})):[];
    for(let i=0;i<photos.length;){
      const n=photos[i].w>1.8*photos[i].h?1:Math.min(photos[i].h>photos[i].w?2:4,photos.length-i);
      pages.push({title:'Photo Album',ids:photos.slice(i,i+n).map(p=>p.id)});i+=n;
    }
    return {title:String(f.get('title')).trim(),theme:normalizeTheme(f.get('theme')),owner:include.owner?t.owner:'',include,pages,photos};
  }
  function leaf(b,p){
    if(!p)return '<article class="jw-page jw-titlepage"><span>JEWEL MEMORY BOOK</span><h2>'+escape(b.title)+'</h2><p>'+escape(b.owner)+'</p></article>';
    return '<article class="jw-page"><h3>'+escape(p.title)+'</h3>'+(p.ids?'<div class="jw-photo-page" data-count="'+p.ids.length+'">'+p.ids.map(id=>b.photos.find(x=>x.id===id)).filter(Boolean).map(x=>'<figure>'+photoMarkup(x)+'<figcaption>'+escape(x.caption)+'</figcaption></figure>').join('')+'</div>':'<p>'+escape(p.text)+'</p>')+'</article>';
  }
  function reader(t){
    const b=t.book;if(!b)return '';
    const leaves=[null,...b.pages],show=window.matchMedia?.('(min-width: 760px)').matches?2:1;
    spread=Math.max(0,Math.min(spread,Math.ceil(leaves.length/show)-1));const batch=leaves.slice(spread*show,spread*show+show);
    return '<div class="jw-reader" style="'+themeStyle(b.theme)+'"><div class="jw-actions">'+button('tab','‹ '+pair(labels.memory),'memory')+button('print',T('印刷・PDF保存','Print / save PDF'))+button('recap','PNG 4:5','4')+button('recap','PNG 9:16','9')+'</div><div class="jw-spread">'+batch.map(p=>leaf(b,p)).join('')+'</div><div class="jw-actions">'+button('flip','←','-1',spread?'':'disabled')+'<span>'+(spread+1)+' / '+Math.ceil(leaves.length/show)+'</span>'+button('flip','→','1',(spread+1)*show>=leaves.length?'disabled':'')+'</div><div class="jw-print">'+leaves.map(p=>leaf(b,p)).join('')+'</div></div>';
  }
  async function exportRecap(shape){
    const b=active.book,c=document.createElement('canvas');c.width=1080;c.height=shape==='9'?1920:1350;
    const g=c.getContext('2d'),h=c.height;g.fillStyle=baseColors[b.theme];g.fillRect(0,0,c.width,h);g.strokeStyle='#ead7a6';g.lineWidth=3;g.strokeRect(42,42,996,h-84);
    if(b.photos.length){const src=await photoSrc(b.photos[0]);if(src){const im=new Image();im.src=src;await im.decode();const sx=80,sy=135,sw=920,sh=h*.53,r=Math.min(sw/im.width,sh/im.height);g.drawImage(im,sx+(sw-im.width*r)/2,sy+(sh-im.height*r)/2,im.width*r,im.height*r)}}
    g.textAlign='center';g.fillStyle='#fff';g.font='30px serif';g.fillText('JEWEL MEMORY BOOK',540,107);g.font='58px serif';g.fillText(b.title,540,h*.76,900);g.font='36px serif';if(b.owner)g.fillText(b.owner,540,h*.83,900);
    const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)throw Error('export');const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Jewel-Memory-'+(shape==='9'?'9x16':'4x5')+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function body(){
    if(scene==='shelf')return library();
    if(scene==='edit')return tripForm(active);
    if(scene==='read')return reader(active);
    return nav()+'<div class="jw-panel">'+(page?chapter(active,page):tab==='home'?home(active):tab==='itinerary'?itinerary(active):tab==='budget'?expenses(active):tab==='prepare'?prepare(active):memory(active))+'</div>';
  }
  function markup(){return '<section class="jw-studio" style="'+themeStyle(active?.theme||settings.theme)+'">'+body()+'<p class="jw-status" data-jw-status role="status" aria-live="polite"></p></section>';}
  function draw(){if(root){root.innerHTML=markup();hydrate()}}
  function resetView(){page=0;tab='home';week=0;spread=0;editing=null;eventType='other';newTrip=false;}
  function action(k,v){
    if(busy){status(T('写真を保存中です','Saving photos'));return}
    if(k==='shelf'){active=null;scene='shelf';resetView()}
    else if(k==='new'){resetView();active=fresh();newTrip=true;scene='edit'}
    else if(k==='open'){active=storageRecords().find(x=>x.id===v);if(!active)return;resetView();scene='trip'}
    else if(k==='settings'){newTrip=false;scene='edit'}
    else if(k==='cancel'){scene=newTrip?'shelf':'trip';if(newTrip)active=null;resetView()}
    else if(k==='index'||k==='chapter'){scene='trip';page=k==='index'?2:+v;editing=null;}
    else if(k==='tab'){scene='trip';tab=v;page=0;editing=null}
    else if(k==='week'){week+=Number(v)}
    else if(k==='flip'){spread+=Number(v)}
    else if(k==='read'){scene='read';spread=0}
    else if(k==='print'){hydrate().then(()=>{const imgs=[...root.querySelectorAll('.jw-print img')];return Promise.all(imgs.map(img=>img.decode().catch(()=>{})))}).then(()=>window.print());return}
    else if(k==='recap'){exportRecap(v).catch(()=>status(T('画像を保存できませんでした。','Could not export image.'),true));return}
    else if(k==='duplicate'){const copy=JSON.parse(JSON.stringify(active));copy.id=uid();copy.revision='';copy.title=copy.title+' '+T('（コピー）','(copy)');copy.book=null;if(!save(copy))return;active=copy;scene='trip';resetView()}
    else if(k==='delete-trip'){if(!window.confirm(T('この端末からこの旅と本を削除しますか？','Delete this journey and its book from this device?')))return;try{localStorage.removeItem(PREFIX+'trip:'+active.id)}catch{return}active=null;scene='shelf';resetView()}
    else if(k==='edit-event'){editing=v;draw();root.querySelector('[data-jw-form="event"]')?.scrollIntoView?.({block:'center'});return}
    else if(k==='copy-event'){const e=active.events.find(x=>x.id===v);if(e){active.events.push({...e,id:uid()});write()}return}
    else if(k.startsWith('delete-')){
      const keys={'delete-event':'events','delete-expense':'expenses','delete-check':'checks','delete-photo':'photos','delete-review':'reviews','delete-diary':'diary'},key=keys[k];
      if(key&&window.confirm(T('この項目を削除しますか？','Remove this item?'))){active[key]=active[key].filter(x=>x.id!==v);if(editing===v)editing=null;write()}return;
    }else if(k==='earlier'||k==='later'){const i=active.photos.findIndex(x=>x.id===v),j=i+(k==='earlier'?-1:1);if(j>=0&&j<active.photos.length){[active.photos[i],active.photos[j]]=[active.photos[j],active.photos[i]];write()}return}
    else if(k==='suggest'){for(const choices of packing[v]||[]){const label=pair(choices);if(!active.checks.some(x=>x.label===label))active.checks.push({id:uid(),label,done:false})}write();return}
    else if(k==='sample'){const caps=[['ハリウッドの丘','Hollywood hills'],['カンクンの海','Cancún shores'],['サンタモニカの夕暮れ','Santa Monica at sunset']];
      [...examples].forEach((src,i)=>{if(active.photos.length<100&&!active.photos.some(p=>p.src===src))active.photos.push({id:uid(),src,caption:pair(caps[i]),w:i===2?1536:1080,h:i===2?1152:1536})});write();return}
    draw();
  }
  function submit(form){
    const f=new FormData(form),get=k=>String(f.get(k)||'').trim(),n=k=>Number(get(k)),kind=form.dataset.jwForm;
    if(kind==='trip'){
      const start=get('start'),end=get('end');if(start&&end&&dateMS(end)<dateMS(start)){status(T('最終日は出発日以降を選んでください。','The end date must be on or after departure.'),true);return}
      if(!get('title')){status(T('旅のタイトルを入力してください。','Enter a journey title.'),true);return}
      Object.assign(active,{title:get('title'),owner:get('owner'),countries:get('countries'),cities:get('cities'),start,end,theme:normalizeTheme(get('theme')),currency:get('currency'),party:n('party'),budget:n('budget')});scene='trip';resetView();
    }else if(kind==='event'){
      const e=Object.fromEntries(['title','kind','date','time','city','end','status','note','url'].map(k=>[k,get(k)]));e.cost=n('cost');
      if(e.date&&e.end&&e.end<e.date){status(T('終了日を確認してください。','Check the end date.'),true);return}
      if(!e.title)return;
      if(e.url&&!/^https?:\/\//i.test(e.url)){status(T('http または https のリンクを入力してください。','Use an http or https link.'),true);return}
      e.id=editing||uid();const i=active.events.findIndex(x=>x.id===e.id);if(i<0)active.events.push(e);else active.events[i]=e;editing=null;
    }else if(kind==='expense'){
      const cur=get('currency'),rate=cur===active.currency?1:n('rate'),amount=n('amount'),dp=new Intl.NumberFormat('en',{style:'currency',currency:active.currency}).resolvedOptions().maximumFractionDigits,scale=10**dp;
      if(!get('title')||!Number.isFinite(rate*amount)||rate<=0||amount<=0||!Number.isSafeInteger(Math.round(rate*amount*scale))){status(T('金額と換算レートを確認してください。','Check the amount and exchange rate.'),true);return}
      active.expenses.push({id:uid(),title:get('title'),type:get('type'),category:get('category'),payer:get('payer'),people:n('people'),currency:cur,rate,amount,converted:Math.round(rate*amount*scale)/scale});amountType=get('type');
    }else if(kind==='check'){if(get('label'))active.checks.push({id:uid(),label:get('label'),done:false})}
    else if(kind==='notes'){active.notes[page]=get('text')}
    else if(kind==='diary'||kind==='review'){if(!get('title')||!get('text'))return;active[kind==='diary'?'diary':'reviews'].push({id:uid(),title:get('title'),text:get('text'),date:get('date'),rating:kind==='review'?n('rating'):null})}
    else if(kind==='book'){if(!get('title'))return;active.book=createBook(active,f);scene='read';spread=0;}
    write();
  }
  function bind(opts){
    specs(opts);const host=document.getElementById('planner-studio');if(!host)return;root=host;draw();
    root.onclick=e=>{const btn=e.target.closest('button[data-jw]');if(btn&&root.contains(btn))action(btn.dataset.jw,btn.dataset.value)};
    root.onsubmit=e=>{if(e.target.matches('form[data-jw-form]')){e.preventDefault();if(e.target.reportValidity())submit(e.target)}};
    root.oninput=e=>{if(e.target.name==='search'){search=e.target.value;const pos=e.target.selectionStart;draw();const f=root.querySelector('[name=search]');f.focus();f.setSelectionRange(pos,pos)}};
    root.onchange=e=>{const c=e.target;if(c.name==='sort'){sort=c.value;draw()}else if(c.name==='shelfState'){shelfState=c.value;draw()}else if(c.name==='photoFiles'){addPhotos([...c.files])}else if(c.dataset.caption){let p=active.photos.find(x=>x.id===c.dataset.caption);if(p){p.caption=c.value.trim();if(save(active))status(T('保存しました','Saved'))}}
      else if(c.dataset.check){const check=active.checks.find(x=>x.id===c.dataset.check);if(check){check.done=c.checked;write()}}else if(c.name==='currency'&&c.form?.dataset.jwForm==='expense'){const rate=c.form.elements.rate;rate.value=c.value===active.currency?'1':'';rate.readOnly=c.value===active.currency}};
  }
  return {render(opts){specs(opts);return markup()},bind};
})();
