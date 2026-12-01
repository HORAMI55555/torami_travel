/* TORAMI Boutique — digital editions and a private cover preview. */
window.TORAMI_BOUTIQUE = function ({t,esc,track,openDialog}) {
  const lang=t('ja','en');
  const folder='assets/torami-crystal/boutique/';
  const covers='assets/img/boutique/';
  const themes=[
    ['aquamarine','Aquamarine','#55cbd7'],['emerald','Emerald','#0b7160'],
    ['champagne','Champagne','#dec48c'],['rose-quartz','Rose Quartz','#dd9faa'],['amethyst','Amethyst','#9876b9']
  ];
  const catalog=[
    {id:'travel-planner',image:'planner',name:'The Jewel Travel Planner',ja:'デジタル旅行手帳',en:'Digital travel planner',intro:t('旅程、予算、旅先で書いた一行。ひとつの手帳が、帰るころには自分だけの一冊に。','Plans, expenses and a line from the road. Come home with a book that belongs to you.')},
    {id:'city-guide',image:'city-guide',name:'The Jewel City Guide',ja:'デジタル旅行ガイド',en:'Digital city guides',intro:t('朝の寄り道から夕暮れの特等席まで。街を歩くための、とっておきの旅の小冊子。','From a quiet morning detour to a sunset viewpoint, a pocket companion for exploring a city.')},
    {id:'jewel-passport',image:'passport',name:'The Jewel Passport',ja:'デジタルパスポート',en:'Digital travel passport',intro:t('旅した国と、忘れたくない瞬間を集める。世界にひとつのスタンプコレクション。','Collect the places and moments you want to remember in a personal travel stamp collection.')}
  ];
  const preferences='torami-boutique-cover-v1';
  function profile(){
    let v={};try{v=JSON.parse(localStorage.getItem(preferences))||{}}catch{}
    return {lang,name:typeof v.name==='string'?v.name.slice(0,48):'',title:typeof v.title==='string'?v.title.slice(0,72):'',theme:themes.some(([k])=>k===v.theme)?v.theme:'aquamarine'};
  }
  const action=(label,href)=>`<a class="bt-action" href="${href}">${label}<span aria-hidden="true">›</span></a>`;
  const miniHero=(p)=>`<header class="bt-mini"><a class="bt-kicker" href="boutique.html">TORAMI BOUTIQUE</a><h1>${p.name}</h1><p>${t(p.ja,p.en)}</p></header>`;
  function collection(){
    return `<div class="bt-products">${catalog.map((p,i)=>`<article class="bt-product" data-product="${p.id}"><${i?'div':'a'} class="bt-art" ${i?'':'href="travel-planner.html"'} aria-label="${esc(p.name)}"><img src="${folder}product-${p.image}.webp" alt="${esc(t(p.ja+'の装丁',p.name+' cover'))}" width="340" height="320"></${i?'div':'a'}><div class="bt-product-copy"><h3>${i?p.name:'<a href="travel-planner.html">'+p.name+'</a>'}</h3><p class="bt-sub">${t(p.ja,p.en)}</p><p>${p.intro}</p>${i?'<button class="bt-action" disabled>Coming Soon</button>':action(t('詳しく見る','Explore planner'),p.id+'.html')}</div></article>`).join('')}</div>`;
  }
  function shelf(){
    return `<section class="bt-shell bt-home"><div class="bt-sectiontitle"><small>TORAMI BOUTIQUE</small><h2>The Signature Collection</h2></div>${collection()}</section>`;
  }
  function boutique(){
    const journey=[['▤','Plan','旅の計画','Plan a journey','travel-planner.html'],['✈','Travel','旅を楽しむ','Explore places','destinations.html'],['✎','Record','写真で残す','Photo diary','diary.html'],['♧','Memory','思い出の一冊','Memory book','jewel-planner.html'],['◇','Collect','わたしの地図','My map','my-trip.html#map']];
    return `<article class="bt-store"><header class="bt-hero"><img src="${folder}hero-background.webp" width="1672" height="941" alt="" fetchpriority="high"><div class="bt-hero-type"><p>✧ TORAMI ✧</p><h1>BOUTIQUE</h1><em>Treasures for Every Journey</em><span>${t('旅を、もっと特別に。','Make every journey yours.')}</span></div></header><div class="bt-shell"><div class="bt-sectiontitle"><h2>The Signature Collection</h2><p>${t('旅のすべてを、美しい宝物にする。特別なコレクション。','Digital editions for planning, exploring and remembering.')}</p></div>${collection()}<nav class="bt-steps" aria-label="${t('旅の楽しみ方','Your journey')}">${journey.map(([ic,k,j,e,u])=>`<a href="${u}"><i aria-hidden="true">${ic}</i><b>${k}</b><small>${t(j,e)}</small></a>`).join('')}</nav><section class="bt-personal-cta"><div><small>${t('名前と宝石の色を選んで','Choose a name and a jewel tone')}</small><h2>Personalize Your Planner</h2></div>${action(t('表紙をつくる','Design your cover'),'travel-planner.html#personalize')}</section></div></article>`;
  }
  function product(p){
    const planner=p.id==='travel-planner',guide=p.id==='city-guide';
    const info=guide?[[t('街歩きのルート','City walks'),t('街ごとの散策ルートと立ち寄り先を一冊に。','A pocket edition of walking routes and places to stop.')],[t('宿・体験','Stays & experiences'),t('公開中の実体験レビューは無料で読めます。','Read published first-hand reviews in the free guide.')]]:[[t('旅のスタンプ','Travel stamps'),t('訪れた場所とその日の記憶をコレクション。','Collect destinations and memories from your travels.')],[t('わたしの世界地図','My travel map'),t('無料のMy Mapには、今すぐ訪問国を記録できます。','Start recording countries on your free My Map today.')]];
    return `<article class="bt-detail bt-shell">${miniHero(p)}${planner?personalize():`<section class="bt-soon"><img src="${folder}product-${p.image}.webp" alt="${p.name}"><div><span class="bt-chip">Coming Soon</span><h2>${t(p.ja,p.en)}</h2><p>${p.intro}</p><dl>${info.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>${action(guide?t('宿・体験のレビューへ','Explore reviews'):t('無料のMy Mapを開く','Open free My Map'),guide?'reviews.html':'my-trip.html#map')}</div></section>`}<div class="bt-bottom"><a href="boutique.html">← The Signature Collection</a></div></article>`;
  }
  function personalize(){
    const v=profile();
    const items=[[t('40ページの旅行手帳','40-page travel planner'),t('表紙、旅程、予約、持ち物、予算、日記と10枚の自由ページ。','Cover, itinerary, bookings, packing, budget, diary and ten free pages.')],[t('旅ごとに選べる宝石色','A colour for every trip'),t('基本の表紙色と、それぞれの旅行のカラーを個別に設定できます。','Set your base colour and give each trip its own theme.')],[t('写真からつくる旅の本','Turn photos into a book'),t('旅の写真を並べて、Jewel Memory Bookとして本棚へ。','Arrange your photographs into a Jewel Memory Book for your shelf.')]];
    return `<section class="bt-personal" id="personalize"><figure class="bt-cover" data-theme="${v.theme}"><img id="bt-cover-img" src="${covers}cover-${v.theme}.webp" alt="${t('名前入り表紙のプレビュー','Personalized cover preview')}" width="756" height="1008"><figcaption><b id="bt-cover-name">${esc(v.name)||t('あなたの名前','Your Name')}</b><small id="bt-cover-title">${esc(v.title)}</small></figcaption></figure><div class="bt-form"><small class="bt-kicker">THE COVER ATELIER</small><h2>Personalize Your Planner</h2><p>${t('表紙を彩る名前と、好きな宝石の色を。','Choose a name and jewel tone for your cover.')}</p><label>${t('表紙に入れる名前','Cover name')}<input type="text" id="bt-name" autocomplete="off" maxlength="48" value="${esc(v.name)}" placeholder="${t('名前・ニックネーム','Name or nickname')}"></label><label>${t('タイトル（任意）','Title (optional)')}<input id="bt-title" autocomplete="off" maxlength="72" value="${esc(v.title)}" type="text" placeholder="My Travel Journal"></label><fieldset><legend>${t('表紙の色','Cover colour')}</legend><div class="bt-swatches">${themes.map(([id,n,c])=>`<label style="--swatch:${c}"><input type="radio" name="bt-theme" value="${id}" ${v.theme===id?'checked':''}><img loading="lazy" width="48" height="64" src="${folder}covers/planner_${id.replaceAll('-','_')}_sample.webp" alt=""><span>${n}</span></label>`).join('')}</div></fieldset><p class="bt-note">${t('名前と表紙はこのブラウザに保存します。無料プレビューに登録は不要です。','Your cover stays in this browser. No sign-up is needed for the free preview.')}</p>${action(t('無料プレビューを開く','Open the free preview'),'jewel-planner.html')}<p id="bt-storage" aria-live="polite"></p></div></section><div class="bt-details-grid">${items.map(([k,v])=>`<section><h3>${k}</h3><p>${v}</p></section>`).join('')}</div><section class="bt-faq"><h2>FAQ</h2><details><summary>${t('対応端末と言語は？','Which devices and languages are supported?')}</summary><p>${t('スマートフォン・PCのブラウザで、日本語と英語に対応します。','Use a phone or desktop browser in Japanese or English.')}</p></details><details><summary>${t('発売日と価格は？','What is the launch date and price?')}</summary><p>${t('販売準備中です。発売日・販売価格は未定です。','The edition is in preparation. Release date and pricing are to be announced.')}</p></details><details><summary>${t('保存した内容はどこで見られる？','Where are my saved journeys?')}</summary><p>${t('無料プレビューの本棚を同じ端末・同じブラウザで開いてください。','Open the preview shelf in the same browser on the same device.')}</p></details></section>`;
  }
  const reviewDirectory=()=>`<div class="bt-shell"><header class="bt-mini"><p class="bt-kicker">TORAMI TRAVEL JOURNAL</p><h1>Stays &amp; Experiences</h1><p>${t('トラみちゃんの宿泊・体験レビュー','First-hand hotel and experience reviews')}</p></header>${window.TORAMI_REVIEW_GUIDE.panel({view: new URLSearchParams(location.search).get('reviewsView')==='rank'?'rank':'guide',lang})}<div class="bt-bottom"><a href="boutique.html">TORAMI BOUTIQUE ↗</a></div></div>`;
  function studio(){return `<section class="bt-shell bt-workspace"><a class="bt-kicker" href="travel-planner.html">← The Jewel Travel Planner</a><div id="planner-studio">${window.TORAMI_PLANNER.render(profile())}</div></section>`}
  const pages={boutique,reviews:reviewDirectory,'jewel-planner':studio,'travel-planner':()=>product(catalog[0])};
  function bind(){
    const pg=document.body.dataset.page;
    const login=document.querySelector('[data-bt-login]');
    if(login)login.onclick=()=>openDialog(`<p class="bt-kicker">TORAMI BOUTIQUE</p><h2>${t('購入者ログイン','Customer login')}</h2><p>${t('販売開始前のため、ログイン受付は準備中です。無料プレビューはこの端末で使えます。','Customer accounts will open with the shop. The free preview is available on this device.')}</p>${action(t('プレビューの本棚へ','Open preview bookshelf'),'jewel-planner.html')}`,login);
    if(pg==='jewel-planner')window.TORAMI_PLANNER.bind(profile());
    if(pg!=='travel-planner')return;
    const box=document.querySelector('#personalize');
    box.addEventListener('input',()=>{
      const v={name:box.querySelector('#bt-name').value,title:box.querySelector('#bt-title').value,theme:box.querySelector('[name=bt-theme]:checked').value};
      box.querySelector('.bt-cover').dataset.theme=v.theme;box.querySelector('#bt-cover-img').src=covers+'cover-'+v.theme+'.webp';
      box.querySelector('figcaption').style.setProperty('--bt-name-size', Math.min(7,85/Math.max(1,[...v.name].length))+'cqi');box.querySelector('#bt-cover-name').textContent=v.name.trim()||t('あなたの名前','Your Name');box.querySelector('#bt-cover-title').textContent=v.title;
      try{localStorage.setItem(preferences,JSON.stringify(v))}catch{box.querySelector('#bt-storage').textContent=t('このブラウザでは表紙を保存できません。','This browser could not save the cover.')}
    });
  }
  return {pages,bind,shelf};
};
