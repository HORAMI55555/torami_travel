// European Central Bank reference rates, in units per EUR. All figures belong
// to the same published observation. Actual payments keep their booked amounts.
(() => {
  'use strict';
  const asOf = '2026-12-14';
  const source = 'https://data-api.ecb.europa.eu/service/data/EXR/D..EUR.SP00.A?startPeriod=2026-12-14&endPeriod=2026-12-14&format=csvdata';
  // Checked 2026-12-15 with ECB eurofxref-daily.xml, currency units per EUR.
  const rates = Object.freeze({"AUD": 1.6583, "BRL": 6.2002, "CAD": 1.5507, "CHF": 0.9306, "CNY": 7.1966, "CZK": 24.515, "DKK": 7.4754, "EUR": 1, "GBP": 0.83538, "HKD": 8.4236, "HUF": 368.15, "IDR": 19806.18, "ILS": 3.5726, "INR": 99.145, "ISK": 136.8, "JPY": 174.07, "KRW": 1425.31, "MXN": 21.4352, "MYR": 4.4887, "NOK": 10.7695, "NZD": 2.0043, "PHP": 68.947, "PLN": 4.4663, "RON": 5.3487, "SEK": 11.2915, "SGD": 1.3968, "THB": 36.628, "TRY": 55.0944, "USD": 1.0754, "ZAR": 18.8983});
  const currencies = Object.freeze(['JPY','USD','EUR','GBP','SEK','AUD','CAD']);
  const storageKey = 'torami-currency';
  let currency = '';
  function stored(key) {
    try { return localStorage.getItem(key) } catch { return null }
  }
  function persist(value) {
    try { localStorage.setItem(storageKey,value) } catch { /* Keep the preference for this page. */ }
  }
  function english() {
    const value = new URLSearchParams(location.search).get('lang');
    return (['en','ja'].includes(value) ? value : stored('torami-language')) === 'en';
  }
  const text = (ja,en) => english() ? en : ja;
  function selected() {
    if (currency) return currency;
    const preference = stored(storageKey);
    currency = currencies.includes(preference) ? preference : english() ? 'USD' : 'JPY';
    return currency;
  }
  function set(code) {
    if (!currencies.includes(code)) return false;
    if (selected() === code) return true;
    currency = code;
    persist(code);
    changed();
    return true;
  }
  function quote(amount,iso,target=selected()) {
    const from = typeof iso === 'string' ? iso.toUpperCase() : '';
    const result = {original:amount, iso:from, target, amount:null, rate:null, status:'missing', asOf:null, source:null};
    if (!Number.isFinite(amount) || !/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(target)) return result;
    if (from===target) return {...result,amount,rate:1,status:'original'};
    if (!Object.hasOwn(rates,from) || !Object.hasOwn(rates,target)) return {...result,status:'unavailable'};
    const rate = rates[target] / rates[from];
    if (!Number.isFinite(amount*rate)) return {...result,status:'unavailable'};
    return {...result,amount:amount*rate,rate,status:'converted',asOf,source};
  }
  function literal(amount,iso) {
    const lang = english() ? 'en-US' : 'ja-JP';
    return new Intl.NumberFormat(lang,{style:'currency',currency:iso,currencyDisplay:'symbol'}).format(amount);
  }
  function format(amount,iso,target=selected()) {
    const q = quote(amount,iso,target);
    if (q.status==='missing') return text('料金未確認','Price unavailable');
    if (q.status==='unavailable') return literal(q.original,q.iso);
    return (q.status==='converted' ? '≈ ' : '')+literal(q.amount,q.target);
  }
  function note() {
    return text('参考為替','Reference rates')+' · <a href="'+source+'" target="_blank" rel="noopener noreferrer">ECB · '+asOf+' ↗</a>';
  }
  function detail(amount,iso) {
    const q = quote(amount,iso);
    if (q.status==='unavailable') return '<small>'+text('換算レート未収録・元通貨','No reference rate · original currency')+'</small>';
    if (q.status!=='converted') return '';
    const rate = new Intl.NumberFormat(english()?'en-US':'ja-JP',{maximumSignificantDigits:6}).format(q.rate);
    return '<small>'+text('原額 ','Original ')+literal(amount,q.iso)+' · 1 '+q.iso+' ≈ '+rate+' '+q.target+' · '+note()+'</small>';
  }
  function markup(amount,iso,brief=false) {
    const q = quote(amount,iso);
    if (q.status==='missing') return '<span>'+format(amount,iso)+'</span>';
    return '<span class="money-quote" data-no-translate '+(brief?'data-money-brief ':'')+'data-money-amount="'+amount+'" data-money-iso="'+q.iso+'">'+
      '<span>'+format(amount,q.iso)+'</span>'+(brief?'':detail(amount,q.iso))+'</span>';
  }
  // Source fields were added after the first release. Previous entries record
  // their exact source amount before the historical fixed JPY conversion.
  function budgetSource(b) {
    if (!b || b.status==='review' || !Number.isFinite(b.daily) || b.daily<=0) return null;
    if (typeof b.originalCurrency==='string' && Number.isFinite(b.originalAmount)) return {amount:b.originalAmount,iso:b.originalCurrency};
    const match = /^Budget Your Trip · ([A-Z]{3}) ([\d.]+) \/ /.exec(b.basis||'');
    if (match && Number.isFinite(Number(match[2]))) return {amount:Number(match[2]),iso:match[1]};
    return {amount:b.daily,iso:b.currency};
  }
  function budgetAmount(b,target='JPY') {
    const original=budgetSource(b);
    return original?quote(original.amount,original.iso,target).amount:null;
  }
  function comparableDay(d) {
    return Boolean(d?.budget?.updatedAt && d.budget.basis?.startsWith('Budget Your Trip') && budgetAmount(d.budget)>0);
  }
  function budgetMarkup(b,brief=false) {
    const original=budgetSource(b);
    return original?markup(original.amount,original.iso,brief):text('データなし','No data');
  }
  function selector() {
    const names = new Intl.DisplayNames([english()?'en':'ja'],{type:'currency'});
    return '<label class="money-selector" data-no-translate><span class="sr-only">'+text('表示通貨','Display currency')+'</span><select data-money-currency aria-label="'+text('表示通貨','Display currency')+'">'+
      currencies.map(c=>'<option title="'+names.of(c)+'" value="'+c+'"'+(c===selected()?' selected':'')+'>'+c+'</option>').join('')+'</select></label>';
  }
  function sync() {
    if (window.TORAMI_SSR) return;
    document.querySelectorAll('select[data-money-currency]').forEach(el=>{el.value=selected()});
    document.querySelectorAll('[data-money-amount][data-money-iso]').forEach(el=>{
      const amount = Number(el.dataset.moneyAmount), iso = el.dataset.moneyIso;
      el.innerHTML='<span>'+format(amount,iso)+'</span>'+(el.hasAttribute('data-money-brief')?'':detail(amount,iso));
    });
  }
  function changed() {
    if (window.TORAMI_SSR) return;
    sync();
    window.dispatchEvent(new CustomEvent('torami-currency-change',{detail:{currency:selected()}}));
  }
  let bound=false;
  function bind() {
    if (window.TORAMI_SSR || bound) return;
    bound=true;
    selected();
    document.addEventListener('change',e=>{if(e.target.matches('select[data-money-currency]'))set(e.target.value)});
    window.addEventListener('storage',e=>{
      if (e.key!==storageKey && e.key!==null) return;
      const previous=currency;
      currency=currencies.includes(e.newValue)?e.newValue:'';
      if (selected()!==previous)changed();
    });
  }
  window.TORAMI_MONEY=Object.freeze({currencies,asOf,source,selected,set,quote,format,markup,note,selector,comparableDay,budgetSource,budgetAmount,budgetMarkup,bind});
  bind();
})();
