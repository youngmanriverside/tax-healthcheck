/* 讀取與檢查 rules.js。頁面和命令列共用：node rules-check.js */
(function (root) {
  const NUMBERS = 'exemption standardDeduction salaryDeduction disabilityDeduction livingCost minorBonus seniorBonus savingsCap educationCap kidFirst kidMore careDeduction rentCap careRentRateLimit insuranceCap mortgageCap donationPct royaltyExempt royaltyExpenseRate withholdRate withholdMin nhiRate nhiMin nhiMax vatRate smallVatRate smallInputCredit thresholdService thresholdGoods invoiceThreshold citExempt citRate citCapShare undistributedRate legalReserve dividendCreditRate dividendCreditCap dividendSeparateRate lateFee lateFeeSevere'.split(' ');
  const RATES = NUMBERS.filter(k => /Rate|Pct|Bonus|Share|Credit$|Limit|legalReserve/.test(k));
  const PLANS = 'royalty expense register refund smallInput smallFile salaryMix dividend cit coInput firmInput firmBooks minor itemized rent kid care senior savings education disability split living athlete'.split(' ');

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
    const refs = (where, list) => (list || []).forEach(id => { if (!src[id]) bad.push(where + ' 引用了沒登記的來源「' + id + '」'); });
    Object.entries(src).forEach(([id, s]) => { if (!s.title || !/^https:\/\//.test(s.url || '')) bad.push('來源 ' + id + ' 需要 title 和 https 網址'); });
    refs('commonSources', rules.commonSources);
    if (!rules.years[rules.defaultYear]) bad.push('defaultYear 指到不存在的年度');
    Object.keys(rules.years).forEach(year => {
      let y;
      try { y = resolve(rules, year); } catch (e) { bad.push(e.message); return; }
      const at = year + ' 年度';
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
      if (!x.title || !x.body || !Array.isArray(x.who)) bad.push('extras 第 ' + (i + 1) + ' 條需要 title、body、who');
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
