/* Digital editions and a three-page, browser-only sample. */
window.TORAMI_BOUTIQUE = function ({t, esc, track}) {
  const lang = t('ja', 'en');
  const art = 'assets/torami-crystal/boutique/';
  const covers = 'assets/img/boutique/';
  const preferences = 'torami-boutique-cover-v1';
  const plannerLink = 'travel-planner.html' + (lang==='en' ? '?lang=en' : '');
  const previewLink = 'jewel-planner.html' + (lang==='en' ? '?lang=en' : '');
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
  function collection(home=false) {
    const cards = catalog.map(({id,name,ja},index) => {
      const available = index===0;
      const fullName = 'The Jewel ' + name;
      const img = `<img ${home?'loading="lazy"':''} decoding="async" src="${art}product-${id}.webp" alt="${esc(t(ja+'の表紙',fullName+' cover'))}" width="316" height="308">`;
      const illustration = available ? `<a class="bt-art" href="${plannerLink}" aria-label="${esc(fullName)}">${img}</a>` : `<div class="bt-art">${img}</div>`;
      const state = available ? action(t('詳しく見る','View details'),plannerLink) : `<span class="bt-status">${t('発売準備中','Coming soon')}</span>`;
      return `<article class="bt-product" data-product="${available?'travel-planner':id}">${illustration}<div class="bt-product-copy"><h3><span class="bt-series">The Jewel </span>${name}</h3>${lang==='ja'?`<p class="bt-sub">${ja}</p>`:''}${state}</div></article>`;
    });
    return `<div class="bt-products">${cards.join('')}</div>`;
  }
  const shelf = () => `<section class="bt-shell bt-home"><div class="bt-sectiontitle"><a class="bt-kicker" href="boutique.html">TORAMI BOUTIQUE</a><h2>The Signature Collection</h2></div>${collection(true)}</section>`;
  const previewCTA = () => `<section class="bt-personal-cta"><div><small>${t('あなたの名前と宝石色で','Your name, your jewel tone')}</small><h2>Personalize Your Planner</h2></div>${action(t('無料プレビュー','Free preview'),previewLink)}</section>`;
  const chaptersStrip = () => {
    const milestones = [['calendar','Plan','旅の計画'],['plane','Travel','旅を楽しむ'],['camera','Record','写真で残す'],['book','Memory','思い出を一冊に'],['diamond','Collect','旅のコレクション']];
    return `<ul class="bt-milestones" aria-label="${t('コレクションのテーマ','Collection themes')}">${milestones.map(([icon,name,ja])=>`<li><img src="assets/torami-crystal/icons/travel/${icon}.svg" alt="" width="22" height="22"><span>${name}</span>${lang==='ja'?`<small>${ja}</small>`:''}</li>`).join('')}</ul>`;
  };
  function boutique() {
    return `<article class="bt-store"><div class="bt-shell"><div class="bt-sectiontitle"><h2>The Signature Collection</h2><p>${t('旅のすべてを、美しい宝物に。','Digital editions for planning, exploring and remembering.')}</p></div>${collection()}${chaptersStrip()}${previewCTA()}</div></article>`;
  }
  function detail() {
    return `<article class="bt-detail bt-shell">${title()}<section class="bt-catalogue"><div class="bt-detail-art"><img src="${art}product-planner.webp" alt="${t('サントリーニの装画と金箔風の縁取りをあしらった手帳','Planner cover with a Santorini illustration and gold edging')}" width="316" height="308"></div><div class="bt-catalogue-body"><small class="bt-kicker">INSIDE THE PLANNER</small><h2>${t('この手帳の中身','Inside the planner')}</h2><p>${t('行きたい場所を思い描くところから、旅を振り返る最後の一枚まで。6章・全40ページの構成です。','From the first spark of a trip to its final photograph. Six chapters across forty pages.')}</p>${action(t('3ページの無料見本を作る','Personalize the free sample'),previewLink)}<div class="bt-catalogue-entries">${chapters.map(([name,ja,en,start,end,items],index) => `<details ${index===0?'open':''}><summary><span>${two(start)}–${two(end)}</span><strong>${name}</strong>${lang==='ja'?`<small>${ja}</small>`:''}</summary><p>${items.map(([j,e])=>t(j,e)).join(lang==='ja'?' ／ ':' · ')}</p></details>`).join('')}</div></div></section>${gallery()}${previewCTA()}<div class="bt-bottom"><a href="boutique.html">← The Signature Collection</a></div></article>`;
  }
  const themeFor = value => themes.find(theme => theme[0] === value) || themes[0];
  function cover(v) {
    const name = v.name.trim() || t('あなたの名前','Your Name');
    let width = 0;
    for (const c of name) width += c.codePointAt(0) > 0xff ? 1 : .66;
    return `<figure class="bt-cover" data-theme="${v.theme}"><img src="${covers}cover-${v.theme}.webp" alt="${esc(t(themeFor(v.theme)[2]+'の表紙',themeFor(v.theme)[1]+' edition cover'))}" width="756" height="1008"><figcaption style="--bt-name-size:${Math.min(7,137/width).toFixed(2)}cqi"><b dir="auto">${esc(name)}</b></figcaption></figure>`;
  }
  function preview() {
    const v = profile();
    return `<article class="bt-shell bt-preview"><header class="bt-mini"><a class="bt-kicker" href="${plannerLink}">THE JEWEL TRAVEL PLANNER</a><h1>Personalize Your Planner</h1><p>${t('名前と宝石色を選んで、3ページの手帳見本を開く。','Choose a name and a jewel tone, then open the three-page sample.')}</p></header><section class="bt-personal" id="personalize"><div id="bt-live-cover">${cover(v)}</div><form id="bt-preview-form" class="bt-form"><label>${t('表紙に入れる名前','Cover name')}<input id="bt-name" type="text" name="cover-name" autocomplete="off" aria-describedby="bt-name-note" maxlength="48" value="${esc(v.name)}" placeholder="${t('名前・ニックネーム','Name or nickname')}"></label><small id="bt-name-note">${t('48文字まで。名前はこの端末に保存されます。','Up to 48 characters. Your name stays on this device.')}</small><fieldset><legend>${t('表紙の色','Cover colour')}</legend><div class="bt-swatches">${themes.map(([key,en,ja])=>`<label><input type="radio" name="bt-theme" value="${key}" ${v.theme===key?'checked':''}><img src="${covers}swatches/${key}.webp" alt="" width="48" height="64"><span>${t(ja,en)}</span></label>`).join('')}</div></fieldset><button class="bt-action" type="submit">${t('3ページの見本を開く','Open the three-page sample')} <span aria-hidden="true">›</span></button><p class="bt-notice" role="status"></p></form></section><section id="bt-sample" hidden></section><div class="bt-bottom"><a href="${plannerLink}">← ${t('手帳の目次','Planner contents')}</a></div></article>`;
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
  function leaf(v,index) {
    const [,themeName,themeJa,ink] = themeFor(v.theme);
    let body;
    if (index===0) body = cover(v);
    else if (index===1) body = `<div class="bt-print-head"><small>THE JEWEL TRAVEL PLANNER</small><h3>Index</h3><p>${t('手帳の目次','Table of contents')}</p></div><ol class="bt-paper-index">${chapters.map(([name,ja,en,start,end])=>`<li><span>${name}</span><small>${lang==='ja'?ja:''}</small><b>${two(start)}–${two(end)}</b></li>`).join('')}</ol><div class="bt-paper-signature">✧</div>`;
    else body = calendar();
    return `<section class="bt-print bt-print-${index}" style="--sample-ink:${ink}" aria-label="${esc(pageNames[index])}">${body}${index>0?`<div class="bt-paper-footer"><span dir="auto">${esc(v.name.trim() || t(themeJa,themeName))}</span><span>${two(index+1)}</span></div>`:''}</section>`;
  }
  function gallery() {
    const v = {theme:'aquamarine',name:''};
    return `<section class="bt-inside"><h2>${t('最初の3ページ','The first three pages')}</h2><div class="bt-gallery">${pageNames.map((name,i)=>`<button type="button" data-gallery-page="${i}" aria-label="${esc(name)} · ${t('拡大','Enlarge')}"><span class="bt-tile" aria-hidden="true">${leaf(v,i)}</span><span>${two(i+1)} · ${name}</span></button>`).join('')}</div></section>`;
  }
  function turns(index) {
    return `<div class="bt-turn"><button type="button" data-sample-page="${index-1}" ${index===0?'disabled':''} aria-label="${t('前のページ','Previous page')}">‹</button><span aria-live="polite">${pageNames[index]} · ${index+1} / 3</span><button type="button" data-sample-page="${index+1}" ${index===2?'disabled':''} aria-label="${t('次のページ','Next page')}">›</button></div>`;
  }
  function sample(v,index) {
    return `<div class="bt-sample-top"><h2 tabindex="-1">${t('3ページの無料見本','Your three-page sample')}</h2></div><div class="bt-reader" style="--sample-ink:${themeFor(v.theme)[3]}" data-theme="${v.theme}"><div class="bt-sample-tabs" role="group" aria-label="${t('ページを選ぶ','Select page')}">${pageNames.map((n,i)=>`<button type="button" data-sample-page="${i}" aria-pressed="${i===index}">${two(i+1)} <span>${n}</span></button>`).join('')}</div>${leaf(v,index)}${turns(index)}<button class="bt-plain" type="button" data-enlarge>${t('拡大して読む','Enlarge page')}</button></div><div class="bt-export"><button type="button" class="bt-action" data-print-sample>${t('3ページを印刷・PDF保存','Print or save three-page PDF')}</button><button type="button" class="bt-plain" data-edit-cover>${t('名前・色を編集','Edit name and colour')}</button><p>${t('iPhoneでは印刷画面のプレビューを広げ、共有から「ファイルに保存」を選べます。','On iPhone, expand the print preview, open Share and choose Save to Files.')}</p><p class="bt-notice" role="status"></p></div>`;
  }
  const reviewDirectory = () => `<div class="bt-shell"><header class="bt-mini"><h1>${esc(document.body.dataset.collectionTitle||'Stays & Experiences')}</h1><p>${t('トラみちゃんの宿泊・体験レビュー','First-hand hotel and experience reviews')}</p></header>${window.TORAMI_REVIEW_GUIDE.panel({view:new URLSearchParams(location.search).get('reviewsView')==='rank'?'rank':'guide',lang})}<div class="bt-bottom"><a href="boutique.html">TORAMI BOUTIQUE ↗</a></div></div>`;
  function bindReader(container, move) {
    let start;
    container.addEventListener('keydown', event => {
      const shift = event.key==='ArrowLeft' ? -1 : event.key==='ArrowRight' ? 1 : 0;
      if (shift && !event.altKey && !event.ctrlKey && !event.metaKey) {event.preventDefault(); move(shift)}
    });
    container.addEventListener('touchstart', event => {
      start = event.touches.length===1 && event.target.closest('.bt-print') ? event.touches[0] : null;
    }, {passive:true});
    container.addEventListener('touchend', event => {
      if (!start) return;
      const dx = event.changedTouches[0].clientX-start.clientX, dy=event.changedTouches[0].clientY-start.clientY;
      start=null;
      if (Math.abs(dx)>45 && Math.abs(dx)>2*Math.abs(dy)) move(dx>0?-1:1);
    }, {passive:true});
    container.addEventListener('touchcancel',()=>{start=null},{passive:true});
  }
  function enlarge(v,first,trigger) {
    const dialog=document.createElement('dialog');
    dialog.className='bt-zoom';
    dialog.setAttribute('aria-label',t('手帳の拡大表示','Enlarged planner pages'));
    document.body.append(dialog);
    let index=first;
    const render = () => {
      dialog.innerHTML=`<div class="bt-zoom-bar"><strong>${pageNames[index]}</strong><button type="button" class="bt-plain" data-dismiss>${t('閉じる','Close')}</button></div>${leaf(v,index)}${turns(index)}`;
    };
    const go = next => {
      if(next<0 || next>2 || next===index)return;
      index=next;render();dialog.querySelector('[data-dismiss]').focus({preventScroll:true});dialog.scrollTop=0;
    };
    dialog.addEventListener('click', e=>{
      const button=e.target.closest('button');
      if(button?.matches('[data-dismiss]')||e.target===dialog)dialog.close();
      else if(button?.matches('[data-sample-page]'))go(Number(button.dataset.samplePage));
    });
    bindReader(dialog,step=>go(index+step));
    dialog.addEventListener('close',()=>{dialog.remove();trigger.focus({preventScroll:true})},{once:true});
    render();dialog.showModal();
  }
  async function printSample(v,button) {
    if(document.querySelector('.print-preview-book'))return;
    const book=document.createElement('section');
    book.className='print-preview-book';
    book.innerHTML=[0,1,2].map(i=>leaf(v,i)).join('');
    document.body.append(book);
    button.disabled=true;
    const cleanup=()=>{
      book.remove();button.disabled=false;
      window.removeEventListener('afterprint',cleanup);window.removeEventListener('pagehide',cleanup);
    };
    window.addEventListener('afterprint',cleanup);
    window.addEventListener('pagehide',cleanup);
    try {
      await Promise.all([...book.querySelectorAll('img')].map(img=>img.decode()));
      await document.fonts?.ready;
      if(!book.isConnected)return;
      track('planner_pdf_request');
      window.print();
    } catch {
      cleanup();
      button.parentElement.querySelector('.bt-notice').textContent=t('表紙を読み込めませんでした。もう一度お試しください。','The cover could not be loaded. Please try again.');
    }
  }
  function bind() {
    const page=document.body.dataset.page;
    if(page==='travel-planner'){
      if(location.hash==='#personalize'){location.replace('jewel-planner.html'+location.search);return}
      const gallery=document.querySelector('.bt-gallery');
      if(gallery)gallery.onclick=e=>{
        const trigger=e.target.closest('[data-gallery-page]');
        if(trigger)enlarge({name:'',theme:'aquamarine'},Number(trigger.dataset.galleryPage),trigger);
      };
      return;
    }
    if(page!=='jewel-planner')return;
    const form=document.getElementById('bt-preview-form'),stage=document.getElementById('bt-sample');
    if(!form || !stage || form.dataset.ready)return;
    form.dataset.ready='true';
    let v=profile(),index=0;
    const draw=()=>{stage.innerHTML=sample(v,index)};
    const move=next=>{
      if(!Number.isInteger(next)||next<0||next>2||index===next)return;
      index=next;draw();track('planner_sample_page',String(index+1));
      stage.querySelector('.bt-sample-tabs [aria-pressed=true]').focus({preventScroll:true});
    };
    const onInput=()=>{
      v={name:form.elements['cover-name'].value.slice(0,48),theme:themeFor(form.elements['bt-theme'].value)[0]};
      document.getElementById('bt-live-cover').innerHTML=cover(v);
      if(!stage.hidden)draw();
    };
    form.addEventListener('input',onInput);
    form.addEventListener('submit',event=>{
      event.preventDefault();onInput();
      try {
        const previous=JSON.parse(localStorage.getItem(preferences)) || {};
        localStorage.setItem(preferences,JSON.stringify({...previous,...v}));
      } catch {
        form.querySelector('.bt-notice').textContent=t('この端末には保存できません。見本はそのままご覧いただけます。','Settings could not be saved on this device. Your sample is available below.');
      }
      index=0;stage.hidden=false;draw();
      stage.querySelector('h2').focus({preventScroll:true});stage.scrollIntoView({block:'start',behavior:'instant'});
      track('boutique-preview');
    });
    stage.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(!button || button.disabled)return;
      if(button.matches('[data-print-sample]'))printSample(v,button);
      else if(button.matches('[data-enlarge]'))enlarge(v,index,button);
      else if(button.matches('[data-edit-cover]')){form.scrollIntoView({block:'center',behavior:'instant'});form.elements['cover-name'].focus({preventScroll:true})}
      else if(button.matches('[data-sample-page]'))move(Number(button.dataset.samplePage));
    });
    bindReader(stage,step=>move(index+step));
  }
  return {pages:{boutique,reviews:reviewDirectory,'travel-planner':detail,'jewel-planner':preview},bind,shelf};
};
