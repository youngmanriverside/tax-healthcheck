/* 稅務規則檔：年度數字、說明文字、法條與來源都在這裡。改法見 UPDATING.md。
 *
 * 文字裡的 {名稱} 會換成該年度的數字：
 *   {rentCap:萬} → 18    {nhiRate:%} → 2.11    {withholdMin:n} → 20,010    {taxable:元} → 300,000 元
 */
window.TAX_RULES = {
  updated: '2026-12-25',        // 這個檔案最後修改日
  defaultYear: '115',           // 打開頁面時預設的所得年度

  /* ───── 來源：先在這裡登記，下面用代號引用 ───── */
  sources: {
    mof115:    { title: '115 年度免稅額、扣除額、課稅級距公告', url: 'https://gazette.nat.gov.tw/EG_FileManager/eguploadpub/eg031224/ch04/type3/gov30/num12/Eg.pdf' },
    living115: { title: '115 年度基本生活費公告', url: 'https://www.mof.gov.tw/singlehtml/384fb3077bb349ea973e7fc6f13b6974?cntId=eaa048b49f3e42b6a31f9851fc907866' },
    minor115:  { title: '未成年子女免稅額加 50%、社會保險費不設限', url: 'https://www.ntbt.gov.tw/singlehtml/41ae3594197f4f69b47753ce08188516?cntId=87c980537570418490d94eddfaa830f3' },
    mof114:    { title: '114 年度免稅額、扣除額', url: 'https://download.tax.nat.gov.tw/irx/doc/114%E5%B9%B4%E5%BA%A6%E7%B6%9C%E5%90%88%E6%89%80%E5%BE%97%E7%A8%85%E7%B5%90%E7%AE%97%E7%94%B3%E5%A0%B1%E6%9B%B8%E8%AA%AA%E6%98%8E.pdf' },
    living114: { title: '114 年度基本生活費公告', url: 'https://www.mof.gov.tw/singlehtml/384fb3077bb349ea973e7fc6f13b6974?cntId=1303f6fa4c0446fa8' },
    incomeAct: { title: '所得稅法（扣除額、營所稅、股利、未分配盈餘）', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0340003' },
    vatAct:    { title: '營業稅法（稅率、進項扣減、申報期限）', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0340080' },
    threshold: { title: '營業稅起徵點（114 年起調高）', url: 'https://www.etax.nat.gov.tw/etwmain/tax-info/network-transaction-taxtation-area/press/3EYDDZV' }
  },
  commonSources: ['incomeAct', 'vatAct', 'threshold'],

  /* ───── 年度數字 ─────
   * extends：沿用另一年度，只寫有變動的欄位。
   * status：'verified' 已核對；'draft' 尚未核對，頁面會顯示警告。
   * brackets：[淨額上限, 稅率, 累進差額]，最後一級上限寫 Infinity。 */
  years: {
    '114': {
      label: '114 年度（2026 年 5 月已申報）', status: 'verified', sources: ['mof114', 'living114'],
      exemption: 97000, standardDeduction: 131000, salaryDeduction: 218000, disabilityDeduction: 218000, livingCost: 213000,
      brackets: [[590000, 0.05, 0], [1330000, 0.12, 41300], [2660000, 0.20, 147700], [4980000, 0.30, 413700], [Infinity, 0.40, 911700]],
      minorBonus: 0, seniorBonus: 0.5,
      savingsCap: 270000, educationCap: 25000, kidFirst: 150000, kidMore: 225000, careDeduction: 180000, rentCap: 180000, careRentRateLimit: 0.2,
      insuranceCap: 24000, mortgageCap: 300000, donationPct: 0.2, insuranceNote: '',
      royaltyExempt: 180000, royaltyExpenseRate: 0.3,
      withholdRate: 0.1, withholdMin: 20010, nhiRate: 0.0211, nhiMin: 20000, nhiMax: 10000000,
      vatRate: 0.05, smallVatRate: 0.01, smallInputCredit: 0.1, thresholdService: 50000, thresholdGoods: 100000, invoiceThreshold: 200000,
      citExempt: 120000, citRate: 0.2, citCapShare: 0.5, undistributedRate: 0.05, legalReserve: 0.1,
      dividendCreditRate: 0.085, dividendCreditCap: 80000, dividendSeparateRate: 0.28,
      lateFee: 1200, lateFeeSevere: 3000
    },
    '115': {
      extends: '114',
      label: '115 年度（2027 年 5 月申報）', status: 'verified', sources: ['mof115', 'living115', 'minor115'],
      exemption: 101000, standardDeduction: 136000, salaryDeduction: 227000, disabilityDeduction: 227000, livingCost: 220000,
      brackets: [[610000, 0.05, 0], [1380000, 0.12, 42700], [2770000, 0.20, 153100], [5190000, 0.30, 430100], [Infinity, 0.40, 949100]],
      minorBonus: 0.5,
      insuranceNote: '115 年度起健保、勞保、國民年金等社會保險費不受 {insuranceCap:萬} 萬限制，職業工會的保費收據要留著。'
    }
  },

  /* ───── 自己新增的提醒（只顯示，不影響試算）─────
   * 範例：
   * { from: '116', to: '', who: ['free', 'co'], title: '新制標題', body: '說明。', law: '某某法第 1 條', sources: ['代號'] }
   * from / to 是適用的所得年度，留空代表不限。who：free 接案、small 小規模、firm 行號、co 小型公司。 */
  extras: [],

  /* ───── 減稅方案的說明 ───── */
  plans: {
    royalty:   { title: '稿費、版稅、講演鐘點費前 {royaltyExempt:萬} 萬元免稅', body: '全年合計 {royaltyExempt:萬} 萬元以內免稅，超過部分再減 {royaltyExpenseRate:%}% 費用。接演講、寫稿的收入記得請對方開成稿費類別。', law: '所得稅法第 4 條第 1 項第 23 款', sources: ['incomeAct'] },
    expense:   { title: '費用率與核實減除，選較有利的', body: '按費用率算所得 {stdIncome:元}，按帳簿憑證核實算 {actIncome:元}。{advice}核實要設日記帳、保存憑證 5 年。', actualBetter: '你的實際費用比費用率高，改用核實可以少報所得。', rateBetter: '目前費用率較有利。', law: '所得稅法第 14 條第 1 項第二類', sources: ['incomeAct'] },
    register:  { title: '確認自己要不要辦稅籍登記', body: '以個人專業接案、屬執行業務所得的，不用辦營業稅籍登記。以營業方式賣貨物或勞務的要辦登記；只在網路銷售且月銷售額未達起徵點（貨物 {thresholdGoods:萬} 萬、勞務 {thresholdService:萬} 萬）可暫免。不確定屬於哪一種，先問國稅局。', law: '加值型及非加值型營業稅法第 28 條', sources: ['vatAct', 'threshold'] },
    refund:    { title: '被預扣的 {withholdRate:%}% 是預繳，5 月記得申報退稅', body: '單次給付 {withholdMin:n} 元起，客戶先扣 {withholdRate:%}%；全年真正的稅常常比這少，5 月申報才會退回。補充保費不會退；在職業工會投保的人，執行業務收入免扣補充保費。不要為了避開門檻拆單。', law: '各類所得扣繳率標準第 2 條；全民健康保險扣取及繳納補充保險費辦法', sources: [] },
    smallInput:{ title: '進項發票可抵 {smallInputCredit:%}% 營業稅', body: '買營業用的東西取得有營業稅額的發票並申報，國稅局按進項稅額 {smallInputCredit:%}% 在查定稅額內扣減，用不完次期繼續扣。目前可扣 {cut:元}。', law: '加值型及非加值型營業稅法第 25 條', sources: ['vatAct'] },
    smallFile: { title: '小規模營業人不用自己結算申報營利所得', body: '國稅局核定營利事業所得額後直接併入你的綜所稅。核定的純益率影響很大，收到核定通知要檢查。', law: '所得稅法第 71 條第 2 項', sources: ['incomeAct'] },
    salaryMix: { title: '薪水和分紅怎麼配', body: '{advice}薪資要和實際職務、同業水準相當；勞健保費沒有算進來，調整前先問記帳士。', better: '只看稅，年薪約 {bestSalary:元}時全部稅費最低。', already: '目前的薪資已接近稅費最低的配法。', law: '所得稅法第 14、15 條、第 5 條', sources: ['incomeAct'] },
    dividend:  { title: '股利計稅二擇一', body: '併入綜所稅可抵減 {dividendCreditRate:%}%（每戶上限 {dividendCreditCap:萬} 萬），或按 {dividendSeparateRate:%}% 分開計稅。目前{chosen}較省。選 {dividendSeparateRate:%}% 就不能扣長照和房租。', law: '所得稅法第 15 條', sources: ['incomeAct'] },
    cit:       { title: '營所稅：課稅所得 {citExempt:萬} 萬以下免徵', body: '超過者稅率 {citRate:%}%，但稅額不超過超過 {citExempt:萬} 萬部分的一半。目前公司課稅所得 {taxable:元}。盈餘不分配會另外加徵 {undistributedRate:%}%。公司法規定分配前要先提 {legalReserve:%}% 法定盈餘公積（已達資本額可免），本試算未扣這筆。', law: '所得稅法第 5 條、第 66 條之 9', sources: ['incomeAct'] },
    coInput:   { title: '進項發票全部要拿、要報', body: '公司的營業稅是銷項減進項，每一張營業用發票都能直接抵 {vatRate:%}%。', est: '每 10 萬元進項省 {per100k:元}', law: '加值型及非加值型營業稅法第 35 條', sources: ['vatAct'] },
    firmInput: { title: '進項發票全部要拿、要報', body: '行號的營業稅是銷項減進項，每一張營業用發票都能直接抵 {vatRate:%}%。打統編、索取發票是最直接的節稅。', est: '每 10 萬元進項省 {per100k:元}', law: '加值型及非加值型營業稅法第 35 條', sources: ['vatAct'] },
    firmBooks: { title: '費用憑證齊全，所得按核實計算', body: '行號的營利所得併入你的綜所稅。收入減費用核實計算時，每多一張合法憑證，就少一筆所得。也可問記帳士是否適用書面審核的純益率。', law: '所得稅法第 71 條第 2 項、第 14 條第 1 項第一類', sources: ['incomeAct'] },
    minor:     { title: '未成年子女免稅額加 {minorBonus:%}%', body: '115 年度起，扶養未滿 18 歲的子女，每人免稅額 {minorExemption:n} 元。', law: '所得稅法第 17 條第 1 項第 1 款第 2 目', sources: ['minor115'] },
    itemized:  { title: '列舉扣除與標準扣除選較大的', body: '標準扣除 {std:元}。保險費每人 {insuranceCap:萬} 萬、醫藥生育費、捐贈（綜合所得總額 {donationPct:%}% 內）、自用住宅房貸利息每戶 {mortgageCap:萬} 萬，加總超過才改列舉。{insuranceNote}', law: '所得稅法第 17 條第 1 項第 2 款', sources: ['incomeAct'] },
    rent:      { title: '房屋租金支出特別扣除，每戶 {rentCap:萬} 萬元', body: '自己租屋自住、家中沒有房屋的話，填上全年租金就能試算。', own: '家中有人在國內有房屋，不能扣。', applied: '已套用。要有租約和付款紀錄，租屋不能供營業或執行業務使用。', lost: '因適用稅率達 {careRentRateLimit:%}%，這次不能扣。', law: '所得稅法第 17 條第 1 項第 2 款第 3 目之 8', sources: ['incomeAct'] },
    kid:       { title: '幼兒學前特別扣除', body: '6 歲以下子女，第一名每年 {kidFirst:萬} 萬元，第二名起每人 {kidMore:萬} 萬元。', law: '所得稅法第 17 條第 1 項第 2 款第 3 目之 6', sources: ['incomeAct'] },
    care:      { title: '長期照顧特別扣除，每人 {careDeduction:萬} 萬元', body: '家人符合衛福部公告須長期照顧的身心失能者就能扣；適用稅率達 {careRentRateLimit:%}% 時不能扣。', law: '所得稅法第 17 條第 1 項第 2 款第 3 目之 7', sources: ['incomeAct'] },
    senior:    { title: '扶養 70 歲以上父母，免稅額多 {seniorBonus:%}%', body: '扶養年滿 60 歲（或無謀生能力）的直系尊親屬可以報免稅額；70 歲以上再加 {seniorBonus:%}%。兄弟姊妹之間可以協調由稅率最高的人來報。', law: '所得稅法第 17 條第 1 項第 1 款', sources: ['incomeAct'] },
    savings:   { title: '儲蓄投資特別扣除 {savingsCap:萬} 萬元', body: '金融機構存款利息等，{savingsCap:萬} 萬元內可以扣。上市櫃股票股利不適用，另按股利規定計稅。', law: '所得稅法第 17 條第 1 項第 2 款第 3 目之 3、第 17 條之 3', sources: ['incomeAct'] },
    education: { title: '大專子女教育學費，每人 {educationCap:萬} 萬元', body: '已接受政府補助的部分不能扣。', law: '所得稅法第 17 條第 1 項第 2 款第 3 目之 5', sources: ['incomeAct'] },
    disability:{ title: '身心障礙特別扣除', body: '領有身心障礙手冊或證明，每人可扣。', law: '所得稅法第 17 條第 1 項第 2 款第 3 目之 4', sources: ['incomeAct'] },
    split:     { title: '夫妻薪資分開計稅', body: '可以選各類所得合併、薪資分開、各類所得分開三種方式，系統會比較。試算顯示{result}', better: '薪資分開計稅較省 {saved:元}。', merged: '合併計稅不輸分開。', law: '所得稅法第 15 條', sources: ['incomeAct'] },
    living:    { title: '基本生活費差額自動扣除', body: '免稅額與各項扣除加起來不到基本生活費總額時，差額可以再扣。另外新增扣除額時可能被這個差額抵銷，看起來節不到稅。', law: '納稅者權利保護法第 4 條；所得稅法第 17 條', lean: true, sources: [] },
    athlete:   { title: '捐贈運動員專戶可全數列舉', body: '透過運動部專戶捐贈、未指定運動員的部分視為對政府捐贈，全數列舉扣除，不受 {donationPct:%}% 限制。', law: '運動產業發展條例第 26 條之 1', sources: [] }
  },

  /* ───── 節稅指南與操作（「節稅指南與操作」頁籤）─────
   * 每個身分：items 是建議（title、save 能省多少、caution 要注意、steps 操作步驟），manage 是日常管理。
   * 可用 {per100k:元}（每 10 萬進項省的營業稅）、{smallPer100k:元}（小規模的）、{std:元}（單身標準扣除額）。 */
  guide: {
    free: { label: '接案／自由工作者', items: [
      { title: '5 月申報，拿回被預扣的 {withholdRate:%}%', save: '退回多繳的稅款，通常是金額最大的一項', caution: '沒申報就不會退。', steps: ['1–2 月向付款單位收齊扣繳憑單', '5 月用財政部電子申報系統下載所得資料，和自己的收款紀錄核對', '選擇費用計算方式與扣除額', '填退稅帳戶後送出，保留申報證明'] },
      { title: '比較「費用率」和「核實認列」', save: '實際費用高於費用率時，改用核實可少報所得', caution: '核實要有帳簿和憑證。', steps: ['查當年度執行業務者費用標準，找到自己的業別', '加總全年有憑證的費用', '回「試算」頁切換兩種方式比較', '選核實的話，設日記帳、憑證保存 5 年'] },
      { title: '稿費、版稅、講演收入依性質分開列', save: '這類收入全年前 {royaltyExempt:萬} 萬元免稅', caution: '依實際性質認定，不能把設計費改列稿費。', steps: ['接案時確認報酬性質', '請付款單位依實際性質開立憑單', '年初核對憑單上的所得類別'] },
      { title: '符合資格者在職業工會投保', save: '執行業務收入免扣 {nhiRate:%}% 補充保費', caution: '要扣掉工會費和保費再比較划不划算。', steps: ['查自己的工作可加入哪個職業工會', '入會並投保', '向付款單位出示投保證明'] }
    ], manage: ['每筆收款記下日期、付款人、金額、預扣稅款', '工作用和生活用帳戶分開', '收據按月份收好'] },

    small: { label: '小規模營業人', items: [
      { title: '進貨和設備索取有營業稅額的發票', save: '每 10 萬元進項（未稅）約省 {smallPer100k:元}', caution: '逾期申報的憑證不能扣減。', steps: ['採購時提供統一編號，索取發票', '按季整理進項憑證', '1、4、7、10 月 5 日前向國稅局申報上一季憑證', '收到繳款書時確認有扣減'] },
      { title: '檢查國稅局核定的純益率', save: '純益率直接影響你的綜所稅', caution: '有疑問要在通知書所列期限內處理。', steps: ['收到核定通知或所得資料時核對營利所得', '對照自己的實際獲利', '明顯偏高就向國稅局或記帳士詢問'] },
      { title: '掌握月營業額門檻', save: '未達起徵點（勞務 {thresholdService:萬} 萬、貨物 {thresholdGoods:萬} 萬）免營業稅', caution: '不可拆帳或漏報來壓低營業額。', steps: ['每月加總營業額', '接近 {invoiceThreshold:萬} 萬元時，先問國稅局是否要改用統一發票'] }
    ], manage: ['每天或每週記營業額', '營業稅繳款書依期限繳納並留存', '私人與營業支出分開'] },

    firm: { label: '行號（獨資／合夥）', items: [
      { title: '進項發票打統編、全數申報', save: '每 10 萬元進項約省營業稅 {per100k:元}', caution: '私人消費的發票不能扣抵。', steps: ['採購時提供統一編號', '按兩個月整理進銷項發票', '單月 15 日前申報前兩個月營業稅', '沒有營業額也要申報'] },
      { title: '費用憑證收齊', save: '減少併入個人綜所稅的盈餘', caution: '要和營業有關且有合法憑證。', steps: ['薪資、租金依規定扣繳並開憑單', '按月整理費用憑證', '問記帳士核實和書面審核哪個合適'] },
      { title: '合夥按約定比例分配盈餘', save: '各合夥人只報自己那一份', caution: '要和合夥契約、稅籍登記一致。', steps: ['合夥契約寫明出資與分配比例', '比例變更時辦理變更登記', '回「試算」頁填入你的比例'] }
    ], manage: ['開立專用營業帳戶', '帳簿憑證至少保存 5 年', '每月 10 日前繳納代扣的稅款'] },

    co: { label: '小型公司', items: [
      { title: '規劃老闆薪資和分紅比例', save: '依獲利和稅率而定，可在「試算」頁看建議金額', caution: '試算沒算勞健保費，實際省得較少；薪資要和職務相當。', steps: ['在「試算」頁填公司利潤和目前薪資', '和記帳士確認勞健保投保金額的影響', '決定薪資後按月發放並扣繳，不要年底才補列'] },
      { title: '股利計稅方式兩種都比', save: '合併（可抵減 {dividendCreditRate:%}%）或分開（{dividendSeparateRate:%}%）擇一', caution: '選分開計稅就不能扣長照和房租。', steps: ['盈餘分配經股東同意並留紀錄', '依規定開立股利憑單', '5 月申報時兩種方式都試算'] },
      { title: '留意營所稅免稅額與未分配盈餘', save: '課稅所得 {citExempt:萬} 萬以下免營所稅', caution: '盈餘不分配另加徵 {undistributedRate:%}%。', steps: ['年底前預估全年課稅所得', '9 月辦理暫繳（符合免辦條件者除外）', '5 月辦理結算申報', '決定盈餘分配或保留'] },
      { title: '進項發票全數申報', save: '每 10 萬元進項約省營業稅 {per100k:元}', caution: '私人消費不能列公司帳。', steps: ['採購時提供公司統一編號', '單月 15 日前申報前兩個月營業稅'] }
    ], manage: ['公司帳戶和個人帳戶分開', '委任記帳士按期記帳', '股利、薪資都要有紀錄和憑單'] },

    common: { label: '所有人都適用', items: [
      { title: '房屋租金扣除', save: '每戶最多扣 {rentCap:萬} 萬元', caution: '家中有房屋，或適用稅率達 {careRentRateLimit:%}% 不能扣。', steps: ['保留租約和付款紀錄', '申報時列報房屋租金支出特別扣除'] },
      { title: '列舉和標準扣除選大的', save: '列舉合計超過 {std:元} 才划算', caution: '已婚合併申報的標準扣除額加倍。', steps: ['收集保費、健保勞保繳費證明、醫藥、捐贈收據、房貸利息證明', '加總後和標準扣除額比較'] },
      { title: '扶養親屬', save: '每多一人多一份免稅額', caution: '同一親屬不能重複申報。', steps: ['確認親屬符合扶養條件', '家人之間協調由稅率較高的人申報', '備妥證明文件'] },
      { title: '夫妻薪資分開計稅', save: '兩人收入都高時可能省稅', caution: '每年情況不同，要重新比較。', steps: ['申報系統會列出各種計稅方式', '選應納稅額最低的'] }
    ], manage: ['扣除額省下的稅約等於「扣除金額 × 你的稅率」，不要為了節稅多花錢'] }
  },

  /* ───── 行事曆：月份: [要做的事] ───── */
  calendar: {
    free: { intro: '接案者沒有營業稅要報，重點在 1 月收齊憑單、5 月申報綜所稅。', months: {
      1: ['向付款單位確認扣繳憑單、免扣繳憑單（對方應在 2 月 10 日前寄出）'],
      2: ['核對憑單金額與自己的收入紀錄是否一致'],
      5: ['5 月 1 日至 31 日申報綜所稅，被預扣的 {withholdRate:%}% 多退少補', '比較列舉、標準扣除與夫妻分開計稅'],
      12: ['年底前整理全年收據；考慮核實減除的話，日記帳要補齊'] } },
    small: { intro: '小規模營業人的營業稅由國稅局按季發單，自己不用申報銷售額；進項憑證要在期限內申報才能抵 {smallInputCredit:%}%。', months: {
      1: ['5 日前申報 10–12 月進項憑證'], 2: ['1 日至 10 日繳納上年度第 4 季營業稅'],
      4: ['5 日前申報 1–3 月進項憑證'], 5: ['1 日至 10 日繳納第 1 季營業稅', '申報個人綜所稅，國稅局核定的營利所得會直接併入'],
      7: ['5 日前申報 4–6 月進項憑證'], 8: ['1 日至 10 日繳納第 2 季營業稅'],
      10: ['5 日前申報 7–9 月進項憑證'], 11: ['1 日至 10 日繳納第 3 季營業稅'],
      12: ['檢查營業額是否接近使用統一發票的門檻'] } },
    firm: { intro: '行號每兩個月要申報營業稅，沒有營業額也要報；5 月行號要辦結算申報，但不用繳營所稅，盈餘併入你的綜所稅。', months: {
      1: ['15 日前申報 11–12 月營業稅', '1 月底前申報上年度扣繳憑單與免扣繳憑單，2 月 10 日前寄給員工、房東等'],
      3: ['15 日前申報 1–2 月營業稅'],
      5: ['15 日前申報 3–4 月營業稅', '5 月 1 日至 31 日辦理行號結算申報（不繳營所稅）', '同時申報個人綜所稅，行號盈餘列營利所得'],
      7: ['15 日前申報 5–6 月營業稅'], 9: ['15 日前申報 7–8 月營業稅'], 11: ['15 日前申報 9–10 月營業稅'],
      12: ['年底前確認進項發票都已取得'] } },
    co: { intro: '公司每兩個月申報營業稅，5 月繳營所稅，9 月暫繳；老闆個人的薪資和股利 5 月一起報綜所稅。', months: {
      1: ['15 日前申報 11–12 月營業稅', '1 月底前申報上年度扣繳憑單與股利憑單，2 月 10 日前寄給所得人'],
      3: ['15 日前申報 1–2 月營業稅'],
      5: ['15 日前申報 3–4 月營業稅', '5 月 1 日至 31 日辦理營所稅結算申報與繳納（含前一年度未分配盈餘申報）', '同時申報個人綜所稅'],
      7: ['15 日前申報 5–6 月營業稅'],
      9: ['15 日前申報 7–8 月營業稅', '9 月 1 日至 30 日營所稅暫繳（符合免辦條件者除外）'],
      11: ['15 日前申報 9–10 月營業稅'],
      12: ['年底前確認進項發票都已取得、決定盈餘分配'] } }
  },
  /* 有員工或房東時，行號與公司每月多一件事 */
  monthlyWithholding: '每月 10 日前繳納上月代扣的扣繳稅款（有付薪資、租金時）'
};
