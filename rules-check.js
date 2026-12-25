/* 讀取與檢查 rules.js。頁面和命令列共用：node rules-check.js */
(function (root) {
  const NUMBERS = 'exemption standardDeduction salaryDeduction disabilityDeduction livingCost minorBonus seniorBonus savingsCap educationCap kidFirst kidMore careDeduction rentCap careRentRateLimit insuranceCap mortgageCap donationPct royaltyExempt royaltyExpenseRate withholdRate withholdMin nhiRate nhiMin nhiMax vatRate smallVatRate smallInputCredit thresholdService thresholdGoods invoiceThreshold citExempt citRate citCapShare undistributedRate legalReserve dividendCreditRate dividendCreditCap dividendSeparateRate lateFee lateFeeSevere'.split(' ');
  const RATES = NUMBERS.filter(k => /Rate|Pct|Bonus|Share|Credit$|Limit|legalReserve/.test(k));
  const PLANS = 'royalty expense register refund smallInput smallFile salaryMix dividend cit coInput firmInput firmBooks minor itemized rent kid care senior savings education disability split living athlete'.split(' ');

  const TOP = 'updated defaultYear sources commonSources years extras plans calendar monthlyWithholding guide'.split(' ');
  const YEAR_META = 'extends label status sources brackets insuranceNote bigChange'.split(' ');
  const WHO = ['free', 'small', 'firm', 'co'];
  const UNITS = ['%', '萬', 'n', '元'];
  /* 頁面試算時才給的值，只有該方案的文字能用 */
  const RUNTIME = { expense: ['stdIncome', 'actIncome', 'advice'], smallInput: ['cut'], salaryMix: ['advice', 'bestSalary'], dividend: ['chosen'], cit: ['taxable'],
    coInput: ['per100k'], firmInput: ['per100k'], minor: ['minorExemption'], itemized: ['std'], split: ['result', 'saved'] };
  /* 除了 body 以外，程式還會用到的文字 */
  const VARIANTS = { expense: ['actualBetter', 'rateBetter'], salaryMix: ['better', 'already'], split: ['better', 'merged'], rent: ['own', 'applied', 'lost'], coInput: ['est'], firmInput: ['est'] };
  const BIG = 0.3;

  /* 展開 extends */
  function resolve(rules, year, seen = []) {
    const y = rules.years[year];
    if (!y) throw new Error('找不到年度 ' + year);
    if (seen.includes(year)) throw new Error('extends 互相引用：' + seen.concat(year).join(' → '));
    return y.extends ? { ...resolve(rules, y.extends, seen.concat(year)), ...y } : { ...y };
  }

  /* 把 {名稱:單位} 換成數字 */
  function fill(text, vars) {
    return String(text).replace(/\{(\w+)(?::([^}]+))?\}/g, (all, key, unit) => {
      const v = vars[key];
      if (v === undefined) return all;
      if (unit === '%') return String(+(v * 100).toFixed(2));
      if (unit === '萬') return String(+(v / 10000).toFixed(2));
      if (unit === 'n') return Math.round(v).toLocaleString('zh-TW');
      if (unit === '元') return Math.round(v).toLocaleString('zh-TW') + ' 元';
      return fill(v, vars);
    });
  }

  /* 傳回錯誤清單；空陣列代表通過 */
  function check(rules) {
    const bad = [];
    if (!rules || !rules.years) return ['rules.js 沒有載入（多半是逗號或引號打錯）'];
    const src = rules.sources || {};
    Object.keys(rules).forEach(k => { if (!TOP.includes(k)) bad.push('最外層有不認得的項目「' + k + '」（是不是打錯字？）'); });
    const refs = (where, list) => (list || []).forEach(id => { if (!src[id]) bad.push(where + ' 引用了沒登記的來源「' + id + '」'); });
    Object.entries(src).forEach(([id, s]) => { if (!s.title || !/^https:\/\//.test(s.url || '')) bad.push('來源 ' + id + ' 需要 title 和 https 網址'); });
    refs('commonSources', rules.commonSources);
    if (!rules.years[rules.defaultYear]) bad.push('defaultYear 指到不存在的年度');
    else if (rules.years[rules.defaultYear].status !== 'verified') bad.push('defaultYear 指到還沒核對（draft）的年度 ' + rules.defaultYear);

    /* 文字裡的 {名稱:單位} */
    const yearKeys = new Set(NUMBERS.concat('insuranceNote'));
    Object.values(rules.years).forEach(y => Object.keys(y).forEach(k => { if (typeof y[k] === 'string' && !YEAR_META.includes(k)) yearKeys.add(k); }));
    const used = new Set();
    const text = (where, t, extra = []) => {
      if (typeof t !== 'string') return;
      const rest = t.replace(/\{(\w+)(?::([^{}]+))?\}/g, (all, key, unit) => {
        used.add(key);
        if (!yearKeys.has(key) && !extra.includes(key)) bad.push(where + ' 的 ' + all + ' 找不到對應的數字（是不是打錯字？）');
        else if (unit && !UNITS.includes(unit)) bad.push(where + ' 的 ' + all + ' 單位只能是 ' + UNITS.join('、'));
        return '';
      });
      if (/[{}]/.test(rest)) bad.push(where + ' 有沒配對好的大括號');
    };
    Object.entries(rules.plans || {}).forEach(([id, p]) => {
      if (!PLANS.includes(id)) bad.push('plans.' + id + ' 程式不認得（新增提醒請用 extras）');
      Object.entries(p || {}).forEach(([k, v]) => text('plans.' + id + '.' + k, v, RUNTIME[id]));
      (VARIANTS[id] || []).forEach(k => { if (!p || !p[k]) bad.push('plans.' + id + ' 缺 ' + k); });
    });
    Object.entries(rules.calendar || {}).forEach(([w, c]) => {
      text('calendar.' + w, c.intro);
      Object.entries(c.months || {}).forEach(([m, list]) => {
        if (!(+m >= 1 && +m <= 12) || !Array.isArray(list)) bad.push('calendar.' + w + ' 的月份 ' + m + ' 要是 1–12，內容要用 [ ] 包起來');
        else list.forEach(t => text('calendar.' + w + ' ' + m + ' 月', t));
      });
    });
    text('monthlyWithholding', rules.monthlyWithholding);
    const GV = ['per100k', 'smallPer100k', 'std'];
    Object.keys(rules.guide || {}).forEach(k => { if (!WHO.concat('common').includes(k)) bad.push('guide.' + k + ' 不認得'); });
    WHO.concat('common').forEach(w => {
      const g = (rules.guide || {})[w];
      if (!g || !g.label || !Array.isArray(g.items) || !Array.isArray(g.manage)) { bad.push('guide.' + w + ' 需要 label、items、manage'); return; }
      g.items.forEach((it, i) => {
        const at = 'guide.' + w + ' 第 ' + (i + 1) + ' 項';
        if (!it.title || !it.save || !it.caution || !Array.isArray(it.steps)) bad.push(at + ' 需要 title、save、caution、steps');
        else [it.title, it.save, it.caution, ...it.steps].forEach(t => text(at, t, GV));
      });
      g.manage.forEach(t => text('guide.' + w + '.manage', t, GV));
    });
    (rules.extras || []).forEach((x, i) => { text('extras 第 ' + (i + 1) + ' 條', x.title); text('extras 第 ' + (i + 1) + ' 條', x.body); });
    Object.entries(rules.years).forEach(([year, y]) => text(year + ' 年度的 insuranceNote', y.insuranceNote));
    Object.keys(rules.years).forEach(year => {
      let y;
      try { y = resolve(rules, year); } catch (e) { bad.push(e.message); return; }
      const at = year + ' 年度';
      const own = rules.years[year];
      if (!/^\d{3}$/.test(year)) bad.push('年度代號「' + year + '」要寫三位數民國年');
      Object.keys(own).forEach(k => {
        if (!NUMBERS.includes(k) && !YEAR_META.includes(k) && !(typeof own[k] === 'string' && used.has(k))) bad.push(at + ' 有不認得的欄位「' + k + '」（是不是打錯字？）');
      });
      /* 跟前一年差太多，多半是少打或多打一個 0 */
      const baseYear = own.extends || (rules.years[year - 1] ? String(year - 1) : null);
      if (baseYear) {
        let base;
        try { base = resolve(rules, baseYear); } catch (e) { base = null; }
        const big = (a, b) => isFinite(a) && a > 0 && isFinite(b) && Math.abs(b - a) / a > BIG;
        const note = (k, a, b) => { if (!(own.bigChange || []).includes(k)) bad.push(at + ' 的 ' + k + ' 從 ' + a + ' 變成 ' + b + '，差超過 30%。確認無誤的話，在這個年度加上 bigChange: [\'' + k + '\']'); };
        if (base) {
          NUMBERS.forEach(k => { if (big(base[k], y[k])) note(k, base[k], y[k]); });
          (y.brackets || []).forEach((row, i) => {
            const old = (base.brackets || [])[i];
            if (old && (big(old[0], row[0]) || big(old[1], row[1]))) note('brackets', old.slice(0, 2).join('／'), row.slice(0, 2).join('／'));
          });
        }
      }
      if (own.status === 'verified') {
        const earlier = Object.keys(rules.years).filter(o => +o < +year).flatMap(o => rules.years[o].sources || []);
        if ((own.sources || []).every(id => earlier.includes(id))) bad.push(at + ' 標為 verified，但沒有自己年度的公告來源');
      }
      NUMBERS.forEach(k => { if (typeof y[k] !== 'number' || !(y[k] >= 0)) bad.push(at + ' 的 ' + k + ' 不是數字'); });
      RATES.forEach(k => { if (y[k] > 1) bad.push(at + ' 的 ' + k + ' 是比率，要寫小數（5% 寫 0.05）'); });
      if (!['verified', 'draft'].includes(y.status)) bad.push(at + " 的 status 要是 'verified' 或 'draft'");
      if (!y.label) bad.push(at + ' 缺 label');
      if (!rules.years[year].sources || !rules.years[year].sources.length) bad.push(at + ' 要列出自己的來源 sources');
      refs(at, y.sources);
      const b = y.brackets || [];
      if (!b.length || b[b.length - 1][0] !== Infinity) bad.push(at + ' 的 brackets 最後一級上限要寫 Infinity');
      for (let i = 0; i + 1 < b.length; i++) {
        const [cap, r, d] = b[i], [cap2, r2, d2] = b[i + 1];
        if (!(cap2 > cap && r2 > r)) bad.push(at + ' 級距第 ' + (i + 2) + ' 級的上限或稅率沒有遞增');
        if (Math.abs((cap * r - d) - (cap * r2 - d2)) > 1) bad.push(at + ' 級距第 ' + (i + 2) + ' 級的累進差額不對，應為 ' + Math.round(cap * (r2 - r) + d));
      }
    });
    PLANS.forEach(id => {
      const p = (rules.plans || {})[id];
      if (!p || !p.title || !p.body || !p.law) bad.push('plans.' + id + ' 缺 title、body 或 law');
      else refs('plans.' + id, p.sources);
    });
    (rules.extras || []).forEach((x, i) => {
      if (!x.title || !x.body || !Array.isArray(x.who) || !x.who.length) bad.push('extras 第 ' + (i + 1) + ' 條需要 title、body、who');
      else x.who.forEach(w => { if (!WHO.includes(w)) bad.push('extras 第 ' + (i + 1) + ' 條的身分「' + w + '」不認得，只能是 ' + WHO.join('、')); });
      Object.keys(x).forEach(k => { if (!'from to who title body law sources'.split(' ').includes(k)) bad.push('extras 第 ' + (i + 1) + ' 條有不認得的欄位「' + k + '」'); });
      ['from', 'to'].forEach(k => { if (x[k] && !/^\d{3}$/.test(x[k])) bad.push('extras 第 ' + (i + 1) + ' 條的 ' + k + ' 要寫三位數年度或留空'); });
      refs('extras 第 ' + (i + 1) + ' 條', x.sources);
    });
    ['free', 'small', 'firm', 'co'].forEach(w => { if (!rules.calendar || !rules.calendar[w] || !rules.calendar[w].months) bad.push('calendar.' + w + ' 缺少'); });
    return bad;
  }

  const api = { resolve, fill, check };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
    if (require.main === module) {
      global.window = {};
      require('./rules.js');
      const bad = check(global.window.TAX_RULES);
      if (bad.length) { console.error('規則檔有 ' + bad.length + ' 個問題：\n- ' + bad.join('\n- ')); process.exit(1); }
      console.log('規則檔檢查通過：' + Object.keys(global.window.TAX_RULES.years).join('、') + ' 年度');
    }
  } else root.TaxRules = api;
})(this);
