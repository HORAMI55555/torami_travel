/* Digital editions and a three-page, browser-only sample. */
window.TORAMI_BOUTIQUE = function ({t, esc, track}) {
  const lang = t('ja', 'en');
  const art = 'assets/torami-crystal/boutique/';
  const covers = 'assets/img/boutique/';
  const preferences = 'torami-boutique-cover-v1';
  const plannerLink = 'travel-planner.html';
  const previewLink = 'jewel-planner.html';
  const themes = [
    ['aquamarine', 'Aquamarine', 'アクアマリン', '#166c80'],
    ['emerald', 'Emerald', 'エメラルド', '#146752'],
    ['champagne', 'Champagne', 'シャンパン', '#83642d'],
    ['rose-quartz', 'Rose Quartz', 'ローズクォーツ', '#995c75'],
    ['amethyst', 'Amethyst', 'アメジスト', '#695080']
  ];
  const catalog = [
    {id:'planner', name:'Travel Planner', ja:'デジタル旅行手帳'},
    {id:'city-guide', name:'City Guide', ja:'デジタル旅行ガイド'},
    {id:'passport', name:'Passport', ja:'デジタルパスポート'}
  ];
  const chapters = [
    ['Dream','旅を思い描く','Dream',1,5,[
      ['表紙','My Cover'],['目次','Index'],['旅行カレンダー','Travel Calendar'],['行きたい場所','Bucket List'],['旅のビジョン','Travel Vision']]],
    ['Plan','旅を組み立てる','Plan',6,14,[
      ['旅の概要','Trip Overview'],['旅先比較','Destination Compare'],['フライト','Flight Planner'],['ホテル','Hotel Planner'],['現地体験','Experiences'],['交通手段','Transportation'],['全体の旅程','Master Itinerary'],['予算','Budget Planner'],['予約チェック','Booking Checklist']]],
    ['Prepare','出発の支度','Prepare',15,19,[
      ['持ち物','Packing List'],['旅行コーデ','Outfit Planner'],['旅行書類','Travel Documents'],['旅の必需品','Travel Essentials'],['出発前チェック','Departure Checklist']]],
    ['Explore','旅先で過ごす','Explore',20,25,[
      ['日ごとの旅程','Daily Itinerary'],['行きたいスポット','Places to Visit'],['グルメ・カフェ','Food & Cafés'],['フォトスポット','Photo Spots'],['支出の記録','Expense Tracker'],['旅先の便利情報','Travel Companion']]],
    ['Remember','思い出を綴る','Remember',26,30,[
      ['旅の日記','Travel Diary'],['フォトアルバム','Photo Album'],['本音のレビュー','My Honest Reviews'],['最高の瞬間','Best Moments'],['旅のまとめ','Journey Summary']]],
    ['Free Space','自由に飾る','Free Space',31,40,[
      ['無地 2ページ','Blank pages × 2'],['横罫線 2ページ','Lined pages × 2'],['ドット方眼 2ページ','Dot grid × 2'],['方眼 1ページ','Squared paper'],['写真アルバム 2ページ','Photo album × 2'],['コラージュ 1ページ','Collage']]]
  ];
  const pageNames = [t('表紙','Cover'),t('目次','Index'),t('旅行カレンダー','Travel calendar')];
  const two = n => String(n).padStart(2,'0');
  const action = (label, url) => `<a class="bt-action" href="${url}">${label}<span aria-hidden="true">›</span></a>`;
  const title = () => `<header class="bt-mini"><a class="bt-kicker" href="boutique.html">TORAMI BOUTIQUE</a><h1>The Jewel Travel Planner</h1><p>${t('デジタル旅行手帳','Digital travel planner')}</p></header>`;
  function profile() {
    let saved;
    try {saved = JSON.parse(localStorage.getItem(preferences))} catch {}
    return {name: typeof saved?.name === 'string' ? saved.name.slice(0,48) : '',
      theme: themes.some(theme => theme[0] === saved?.theme) ? saved.theme : 'aquamarine'};
  }
  const wishKey='torami-boutique-wishlist-v1';
  function wishes(){
    const values=JSON.parse(localStorage.getItem(wishKey)??'[]');
    if(!Array.isArray(values)||values.some(v=>!catalog.some(c=>c.id===v)))throw Error();
    return new Set(values)
  }
  const benefits=[
   t('名前と宝石色を選べる手帳。3ページを無料でPDFに。','Personalised digital planner · three free sample pages in PDF.'),
   t('街歩きのヒントを集めたデジタルガイドを準備中。','A digital companion for city walks. In preparation.'),
   t('旅の記録を集めるデジタルパスポートを準備中。','A digital passport for your travel memories. In preparation.')
  ];
  function collection(home=false) {
    const cards = catalog.map(({id,name,ja},index) => {
      const available = index===0;
      const fullName = 'The Jewel ' + name;
      const img = `<img ${home?'loading="lazy"':''} decoding="async" src="${art}product-${id}.webp" alt="${esc(t(ja+'の表紙',fullName+' cover'))}" width="316" height="308">`;
      const illustration = available ? `<a class="bt-art" href="${plannerLink}" aria-label="${esc(fullName)}">${img}</a>` : `<div class="bt-art">${img}</div>`;
      const state = available ? action(t('無料見本を試す','Try the free sample'),previewLink)+`<a class="text-link bt-details" href="${plannerLink}">${t('手帳の仕様を見る','Planner details')} ↗</a>` : '<button type="button" class="bt-action" disabled>Coming Soon</button>';
      return `<article class="bt-product" data-product="${available?'travel-planner':id}">${illustration}<div class="bt-product-copy"><h3><span class="bt-series">The Jewel </span>${name}</h3>${lang==='ja'?`<p class="bt-sub">${ja}</p>`:''}${home?'':`<p class="bt-benefit">${benefits[index]}</p>`}${state}${home?'':`<button type="button" data-wish="${id}" aria-pressed="false">♡ Wishlist</button>`}</div></article>`;
    });
    return `<div class="bt-products">${cards.join('')}</div>`;
  }
  const shelf = () => `<section class="bt-shell bt-home"><div class="bt-sectiontitle"><a class="bt-kicker" href="boutique.html">TORAMI BOUTIQUE</a><h2>The Signature Collection</h2></div>${collection(true)}</section>`;
  const previewCTA = () => `<section class="bt-personal-cta"><div><small>${t('あなたの名前と宝石色で','Your name, your jewel tone')}</small><h2>Personalize Your Planner</h2></div>${action(t('無料プレビュー','Free preview'),previewLink)}</section>`;
  const extras=()=>`<div class="bt-wishes"><span role="status"></span><small>${t('Wishlistはこのブラウザに保存されます。','Your wishlist is saved in this browser.')}</small></div>
    <section class="bt-personal-cta"><div><small>${t('無料の記念搭乗券 · My Trip','Free souvenir ticket · My Trip')}</small><h2>Travel Keepsakes</h2><p>The Jewel Boarding Pass</p></div>${action(t('搭乗券を作る','Create a pass'),'my-trip.html?lang='+lang+'#boarding-pass')}</section>
    ${previewCTA()}
    <section class="bt-how"><h2>How it works</h2><ol>${[t('手帳を選ぶ','Choose a planner'),t('名前と色を選ぶ','Customise name and colour'),t('見本を印刷・PDF保存','Print or save the sample as PDF'),t('旅の計画に使う','Plan your trip')].map((step,i)=>`<li><small>0${i+1}</small>${step}</li>`).join('')}</ol>
    <a href="contact.html?lang=${lang}">${t('商品のお問い合わせ','Product enquiries')}</a><a href="https://www.instagram.com/findmeoutthere25/" target="_blank" rel="noopener">Instagram ↗</a><a href="mailto:torami.travel25@gmail.com">${t('メール','Email')}</a></section>`;
  const editionNotes=()=>`<section class="jc jc-panel bt-editions"><h2>Inside the collection</h2>
   <details><summary>The Jewel Travel Planner · ${t('無料見本と製品版','Editions')}</summary>
   <p>Free · ${t('名前と5色の宝石カラーを選び、表紙・目次・年間カレンダーを3ページのPDFに。','Choose a name and one of five jewel colours. Print the cover, contents and calendar to PDF.')}</p>
   <p>Signature · ${t('全6章40ページ。予算、準備、日程、日記と写真を一冊に。','Six chapters, 40 pages for budgets, preparation, itineraries, diaries and photos.')}<br>Personalized · ${t('名前と表紙色を選ぶ特別版。両製品とも発売準備中です。','Custom cover and name. Both full editions are in preparation.')}</p>
   <a class="jc-btn" href="${previewLink}">${t('無料で試す','Free preview')}</a></details>
   <details><summary>City Guide & Passport · Coming soon</summary><p>${t('City Guide は街歩きと実体験をまとめたガイド、Passport は地図やスタンプ、搭乗券を旅行ごとに残せる記録ブックを企画中です。ページ数と仕様は発売前にご案内します。','City Guide brings together walks and first-hand memories. Passport is a printable journal for maps, stamps and tickets. Specifications will follow before launch.')}</p>
   <a class="jc-btn" href="my-trip.html?lang=${lang}#map">${t('My Map の無料スタンプへ','Free stamps in My Map')}</a></details>
   <details><summary>${t('記入方法と発売準備中の商品','Writing & upcoming editions')}</summary><p>${t('無料版は表紙・目次・年間カレンダーの3ページです。Signatureは全40ページ、Personalizedは名前と表紙色を反映します。製品版はA4縦で印刷して手書きするPDFです。フォーム入力や手帳アプリの動作は保証していません。','Free includes the cover, contents and year calendar. Signature includes 40 pages. Personalized adds a name and cover colour. Print the A4 portrait PDF to write by hand. It is not a fillable PDF. Note-taking apps have not been verified.')}</p><p>${t('City Guideは旅の写真と街歩きの案内。Passportは無料の訪問スタンプに加え、写真や搭乗券、年間の思い出をまとめる記録ブックです。販売開始や配信方法は未定です。','City Guide pairs photographs with itinerary ideas. Passport is a journal for photos, tickets and annual highlights beyond the free stamps. Release dates and delivery are pending.')}</p></details>
   <details><summary>FAQ · ${t('形式・端末・ご利用条件','Format & use')}</summary><p>${t('製品版手帳はA4縦のPDF。見本はPC・スマートフォンのブラウザで閲覧できます。PDF保存には端末の印刷機能が必要です。特定の手書きアプリでの動作は未確認です。価格と利用条件は未定です。','Planned format: portrait A4 PDF. Preview in a desktop or mobile browser. PDF export depends on system printing. No handwriting apps have been verified. Prices and terms have not been set.')}</p><a href="contact.html?lang=${lang}">Contact →</a></details></section>`;
  function boutique() {
    return `<article class="bt-store"><div class="bt-shell"><div class="bt-sectiontitle"><h2>The Signature Collection</h2><p>${t('旅のすべてを、美しい宝物に。','Digital editions for planning, exploring and remembering.')}</p></div>${collection()}${extras()}${editionNotes()}</div></article>`;
  }
  function detail() {
    return `<article class="bt-detail bt-shell">${title()}<section class="bt-catalogue"><div class="bt-detail-art"><img src="${art}product-planner.webp" alt="${t('サントリーニの装画と金箔風の縁取りをあしらった手帳','Planner cover with a Santorini illustration and gold edging')}" width="316" height="308"></div><div class="bt-catalogue-body"><small class="bt-kicker">INSIDE THE PLANNER</small><h2>${t('この手帳の中身','Inside the planner')}</h2><p>${t('行きたい場所を思い描くところから、旅を振り返る最後の一枚まで。6章・全40ページの構成です。','From the first spark of a trip to its final photograph. Six chapters across forty pages.')}</p><div class="bt-catalogue-entries">${chapters.map(([name,ja,en,start,end,items],index) => `<details ${index===0?'open':''}><summary><span>${two(start)}–${two(end)}</span><strong>${name}</strong>${lang==='ja'?`<small>${ja}</small>`:''}</summary><p>${items.map(([j,e])=>t(j,e)).join(lang==='ja'?' ／ ':' · ')}</p></details>`).join('')}</div></div></section>${previewCTA()}${editionNotes()}<div class="bt-bottom"><a href="boutique.html">← The Signature Collection</a></div></article>`;
  }
  const themeFor = value => themes.find(theme => theme[0] === value) || themes[0];
  function cover(v) {
    const name = v.name.trim() || t('あなたの名前','Your Name');
    let width = 0;
    for (const c of name) width += c.codePointAt(0) > 0xff ? 1 : .66;
    return `<figure class="bt-cover" data-theme="${v.theme}"><img src="${covers}cover-${v.theme}.webp" alt="${esc(t(themeFor(v.theme)[2]+'の表紙',themeFor(v.theme)[1]+' edition cover'))}" width="756" height="1008"><figcaption style="--bt-name-size:${Math.min(7,71/width).toFixed(2)}cqi"><b>${esc(name)}</b></figcaption></figure>`;
  }
  function preview() {
    const v = profile();
    return `<article class="bt-shell bt-preview"><header class="bt-mini"><a class="bt-kicker" href="${plannerLink}">THE JEWEL TRAVEL PLANNER</a><h1>Personalize Your Planner</h1><p>${t('名前と宝石色を選んで、3ページの手帳見本を開く。','Choose a name and a jewel tone, then open the three-page sample.')}</p></header><section class="bt-personal" id="personalize"><div id="bt-live-cover">${cover(v)}</div><form inert id="bt-preview-form" class="bt-form"><label>${t('表紙に入れる名前','Cover name')}<input id="bt-name" name="cover-name" autocomplete="off" maxlength="48" value="${esc(v.name)}" placeholder="${t('名前・ニックネーム','Name or nickname')}"></label><fieldset><legend>${t('表紙の色','Cover colour')}</legend><div class="bt-swatches">${themes.map(([key,en,ja])=>`<label><input type="radio" name="bt-theme" value="${key}" ${v.theme===key?'checked':''}><img src="${art}covers/planner_${key.replaceAll('-','_')}_sample.webp" alt="" width="48" height="64"><span>${t(ja,en)}</span></label>`).join('')}</div></fieldset><button class="bt-action" type="submit">${t('3ページの見本を開く','Open the three-page sample')} <span aria-hidden="true">›</span></button></form></section><section id="bt-sample" hidden></section><div class="bt-bottom"><a href="${plannerLink}">← ${t('手帳の目次','Planner contents')}</a></div></article>`;
  }
  function calendar() {
    const year = new Date().getFullYear();
    const week = lang==='ja' ? ['月','火','水','木','金','土','日'] : ['M','T','W','T','F','S','S'];
    const months = Array.from({length:12},(_,m) => {
      const first = (new Date(year,m,1).getDay()+6)%7;
      const days = new Date(year,m+1,0).getDate();
      const month = new Intl.DateTimeFormat(lang,{month:lang==='ja'?'long':'short'}).format(new Date(year,m,1));
      return `<div class="bt-month"><h4>${month}</h4><div class="bt-days">${week.map(w=>`<b>${w}</b>`).join('')}${'<i aria-hidden="true"></i>'.repeat(first)}${Array.from({length:days},(_,d)=>`<span>${d+1}</span>`).join('')}</div></div>`;
    });
    return `<div class="bt-print-head"><small>${year} · ${lang==='ja'?'年間カレンダー':'YEAR AT A GLANCE'}</small><h3>Travel Calendar</h3></div><div class="bt-calendar">${months.join('')}</div>`;
  }
  function sample(v,index) {
    const [,themeName,themeJa,ink] = themeFor(v.theme);
    let body;
    if (index===0) body = cover(v);
    else if (index===1) body = `<div class="bt-print-head"><small>THE JEWEL TRAVEL PLANNER</small><h3>Index</h3><p>${t('手帳の目次','Table of contents')}</p></div><ol class="bt-paper-index">${chapters.map(([name,ja,en,start,end])=>`<li><span>${name}</span><small>${lang==='ja'?ja:''}</small><b>${two(start)}–${two(end)}</b></li>`).join('')}</ol><div class="bt-paper-signature">✧</div>`;
    else body = calendar();
    return `<div class="bt-sample-top"><small class="bt-kicker">THE JEWEL TRAVEL PLANNER</small><h2 tabindex="-1">${t('3ページの見本','Three-page sample')}</h2></div><div class="bt-reader" style="--sample-ink:${ink}" data-theme="${v.theme}"><div class="bt-sample-tabs" role="group" aria-label="${t('ページを選ぶ','Select page')}">${pageNames.map((n,i)=>`<button type="button" data-sample-page="${i}" aria-pressed="${i===index}">${two(i+1)} <span>${n}</span></button>`).join('')}</div><section class="bt-print bt-print-${index}" aria-label="${esc(pageNames[index])}">${body}${index>0?`<div class="bt-paper-footer"><span>${esc(v.name.trim())} · ${t(themeJa,themeName)}</span><span>${two(index+1)}</span></div>`:''}</section><div class="bt-turn"><button type="button" data-sample-page="${index-1}" ${index===0?'disabled':''} aria-label="${t('前のページ','Previous page')}">‹</button><span aria-live="polite">${pageNames[index]} · ${index+1} / 3</span><button type="button" data-sample-page="${index+1}" ${index===2?'disabled':''} aria-label="${t('次のページ','Next page')}">›</button></div></div>`;
  }
  const reviewDirectory = () => `<div class="bt-shell"><header class="bt-mini"><h1>${esc(document.body.dataset.collectionTitle||'Stays & Experiences')}</h1><p>${t('トラみちゃんの宿泊・体験レビュー','First-hand hotel and experience reviews')}</p></header>${window.TORAMI_REVIEW_GUIDE.panel({view:new URLSearchParams(location.search).get('reviewsView')==='rank'?'rank':'guide',lang})}<div class="bt-bottom"><a href="boutique.html">TORAMI BOUTIQUE ↗</a></div></div>`;
  function bind() {
    if (document.body.dataset.page==='travel-planner' && location.hash==='#personalize') {
      location.replace(previewLink + location.search);
      return;
    }
    if(document.body.dataset.page==='boutique'){
      const bar=document.querySelector('.bt-wishes span'),buttons=document.querySelectorAll('[data-wish]');
      const error=()=>bar.textContent=t('保存設定と空き容量を確認してください。','Check storage settings and available space.');
      const sync=()=>{
       try{
        const ids=wishes();
        for(const b of buttons){
         const on=ids.has(b.dataset.wish);
         b.setAttribute('aria-pressed',on);
         b.textContent=on?t('♥ 保存済み','♥ Saved'):t('♡ 気になる','♡ Wishlist')
        }
        bar.textContent=ids.size?'Wishlist · '+catalog.filter(x=>ids.has(x.id)).map(x=>x.name).join(' / '):t('気になる商品はまだありません。','Your wishlist is empty.')
       }catch{error()}
      };
      sync();window.addEventListener('pageshow',sync);
      window.addEventListener('storage',e=>{if(e.key===wishKey)sync()});
      buttons.forEach(b=>b.onclick=()=>{
       try{
        const id=b.dataset.wish,ids=wishes();ids.has(id)?ids.delete(id):ids.add(id);
        localStorage.setItem(wishKey,JSON.stringify([...ids]));sync();track('boutique_wishlist',ids.has(id)?'add':'remove')
       }catch{error()}
      });
    }
    if (document.body.dataset.page!=='jewel-planner') return;
    const form = document.getElementById('bt-preview-form'), stage = document.getElementById('bt-sample');
    if (!form||!stage) return;
    form.inert=false;
    const message=document.createElement('p');message.setAttribute('role','status');form.append(message);
    let startPoint;
    function turn(delta){
      const next=index+delta;
      if(next>=0&&next<=2)stage.querySelector('.bt-sample-tabs [data-sample-page="'+next+'"]')?.click()
    }
    stage.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}
    });
    stage.addEventListener('touchstart',e=>{startPoint=e.touches.length===1?e.touches[0]:null},{passive:true});
    stage.addEventListener('touchcancel',()=>startPoint=null);
    stage.addEventListener('touchend',e=>{
     if(!startPoint)return;
     const end=e.changedTouches[0],dx=end.clientX-startPoint.clientX,dy=end.clientY-startPoint.clientY;startPoint=null;
     if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)turn(dx<0?1:-1)
    },{passive:true});
    let v = profile(), index=0;
    form.elements['cover-name'].value=v.name;
    form.elements['bt-theme'].value=v.theme;
    document.getElementById('bt-live-cover').innerHTML=cover(v);
    const draw = () => {
      stage.innerHTML=sample(v,index)+`<button type="button" class="button soft" data-print-sample>${t('3ページをPDFに保存','Save three-page PDF')}</button>`;
    };
    form.addEventListener('input', () => {
      v = {name:form.elements['cover-name'].value.slice(0,48), theme:themeFor(form.elements['bt-theme'].value)[0]};
      document.getElementById('bt-live-cover').innerHTML = cover(v);
      message.textContent='';if (!stage.hidden) draw();
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      try {
        const previous=JSON.parse(localStorage.getItem(preferences)) || {};
        localStorage.setItem(preferences,JSON.stringify({...previous,...v}));
        message.textContent=t('このブラウザに設定を保存しました。','Preferences saved in this browser.');
      } catch {message.textContent=t('設定を保存できません。見本はこのまま閲覧できます。','Could not save preferences. Preview is still available.')}
      index=0;stage.hidden=false;draw();
      stage.querySelector('h2').focus();
      if(typeof track==='function')track('boutique_preview');
    });
    stage.addEventListener('click', async event => {
      if(event.target.closest('[data-print-sample]')){
        if(document.querySelector('.print-preview-book'))return;
        const book=document.createElement('section');book.className='print-preview-book';
        for(let i=0;i<3;i++){
          const tpl=document.createElement('template');tpl.innerHTML=sample(v,i);
          const leaf=tpl.content.querySelector('.bt-reader');leaf.querySelectorAll('.bt-turn,.bt-sample-tabs').forEach(el=>el.remove());
          book.append(leaf);
        }
        document.body.append(book);
        window.addEventListener('afterprint',()=>book.remove(),{once:true});
        try { await Promise.all([...book.querySelectorAll("img")].map(img=>img.decode())); window.print() } catch { book.remove(); alert(t("表紙を読み込めませんでした。もう一度お試しください。","Could not load the cover. Please try again.")) } return;
      }
      const button=event.target.closest('[data-sample-page]');
      if(!button||button.disabled) return;
      const next=Number(button.dataset.samplePage);
      if (!Number.isInteger(next)||next<0||next>2)return;
      const fromTabs=!!button.closest('.bt-sample-tabs');
      const direction=Math.sign(next-index);
      index=next;draw();
      const directionButton=stage.querySelector(`.bt-turn button[data-sample-page="${index+direction}"]:not(:disabled)`);
      const target=fromTabs?stage.querySelector('.bt-sample-tabs [aria-pressed=true]'):(directionButton||stage.querySelector('.bt-turn button:not(:disabled)'));
      if(target)target.focus({preventScroll:true});
    });
  }
  return {pages:{boutique,reviews:reviewDirectory,'travel-planner':detail,'jewel-planner':preview},bind,shelf};
};
