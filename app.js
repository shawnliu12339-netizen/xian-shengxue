const baseSchools = [
  { school: "清华大学", city: "北京", level: "985 / 双一流", rank: 90, majors: ["计算机", "电子信息", "自动化", "机械", "材料"], strength: 100, history: [{ year: 2025, plan: 3200, actual: 3215, minRank: 84 }, { year: 2024, plan: 3150, actual: 3168, minRank: 88 }] },
  { school: "北京大学", city: "北京", level: "985 / 双一流", rank: 110, majors: ["计算机", "医学", "金融", "法学", "统计", "汉语言"], strength: 100, history: [{ year: 2025, plan: 3050, actual: 3040, minRank: 98 }, { year: 2024, plan: 3000, actual: 2992, minRank: 102 }] },
  { school: "上海交通大学", city: "上海", level: "985 / 双一流", rank: 420, majors: ["计算机", "电子信息", "自动化", "机械", "医学", "金融"], strength: 97, history: [{ year: 2025, plan: 5400, actual: 5460, minRank: 405 }, { year: 2024, plan: 5320, actual: 5388, minRank: 438 }] },
  { school: "复旦大学", city: "上海", level: "985 / 双一流", rank: 480, majors: ["计算机", "医学", "金融", "法学", "新闻", "汉语言"], strength: 97, history: [{ year: 2025, plan: 4620, actual: 4675, minRank: 456 }, { year: 2024, plan: 4550, actual: 4591, minRank: 492 }] },
  { school: "浙江大学", city: "杭州", level: "985 / 双一流", rank: 620, majors: ["计算机", "电子信息", "自动化", "机械", "医学", "设计"], strength: 96, history: [{ year: 2025, plan: 6200, actual: 6270, minRank: 605 }, { year: 2024, plan: 6100, actual: 6168, minRank: 638 }] },
  { school: "中国科学技术大学", city: "合肥", level: "985 / 双一流", rank: 760, majors: ["计算机", "电子信息", "自动化", "统计"], strength: 96, history: [{ year: 2025, plan: 2860, actual: 2875, minRank: 745 }, { year: 2024, plan: 2800, actual: 2818, minRank: 782 }] },
  { school: "南京大学", city: "南京", level: "985 / 双一流", rank: 950, majors: ["计算机", "电子信息", "金融", "法学", "新闻", "汉语言"], strength: 94, history: [{ year: 2025, plan: 3980, actual: 4022, minRank: 935 }, { year: 2024, plan: 3920, actual: 3965, minRank: 978 }] },
  { school: "中国人民大学", city: "北京", level: "985 / 双一流", rank: 1000, majors: ["金融", "法学", "会计", "统计", "汉语言"], strength: 94, history: [{ year: 2025, plan: 2460, actual: 2454, minRank: 992 }, { year: 2024, plan: 2400, actual: 2391, minRank: 1034 }] },
  { school: "北京航空航天大学", city: "北京", level: "985 / 双一流", rank: 1450, majors: ["计算机", "电子信息", "自动化", "机械"], strength: 92, history: [{ year: 2025, plan: 4120, actual: 4168, minRank: 1435 }, { year: 2024, plan: 4050, actual: 4077, minRank: 1492 }] },
  { school: "同济大学", city: "上海", level: "985 / 双一流", rank: 1900, majors: ["计算机", "机械", "土木", "环境", "设计"], strength: 90, history: [{ year: 2025, plan: 4650, actual: 4695, minRank: 1888 }, { year: 2024, plan: 4580, actual: 4620, minRank: 1935 }] },
  { school: "哈尔滨工业大学", city: "哈尔滨", level: "985 / 双一流", rank: 2200, majors: ["计算机", "电子信息", "自动化", "机械", "材料"], strength: 91, history: [{ year: 2025, plan: 5100, actual: 5164, minRank: 2175 }, { year: 2024, plan: 4980, actual: 5016, minRank: 2242 }] },
  { school: "西安交通大学", city: "西安", level: "985 / 双一流", rank: 2500, majors: ["计算机", "电子信息", "自动化", "机械", "医学"], strength: 90, history: [{ year: 2025, plan: 4860, actual: 4904, minRank: 2478 }, { year: 2024, plan: 4780, actual: 4795, minRank: 2536 }] },
  { school: "武汉大学", city: "武汉", level: "985 / 双一流", rank: 2800, majors: ["计算机", "医学", "金融", "法学", "新闻", "汉语言"], strength: 89, history: [{ year: 2025, plan: 6800, actual: 6892, minRank: 2770 }, { year: 2024, plan: 6720, actual: 6765, minRank: 2858 }] },
  { school: "华中科技大学", city: "武汉", level: "985 / 双一流", rank: 3100, majors: ["计算机", "电子信息", "自动化", "机械", "医学"], strength: 89, history: [{ year: 2025, plan: 6500, actual: 6588, minRank: 3075 }, { year: 2024, plan: 6420, actual: 6474, minRank: 3158 }] },
  { school: "电子科技大学", city: "成都", level: "985 / 双一流", rank: 4200, majors: ["计算机", "电子信息", "自动化"], strength: 88, history: [{ year: 2025, plan: 3880, actual: 3928, minRank: 4168 }, { year: 2024, plan: 3810, actual: 3857, minRank: 4284 }] },
  { school: "中山大学", city: "广州", level: "985 / 双一流", rank: 4500, majors: ["计算机", "医学", "金融", "法学", "新闻", "护理"], strength: 88, history: [{ year: 2025, plan: 7200, actual: 7288, minRank: 4472 }, { year: 2024, plan: 7120, actual: 7169, minRank: 4558 }] },
  { school: "华东师范大学", city: "上海", level: "985 / 双一流", rank: 5200, majors: ["计算机", "师范", "金融", "教育学", "汉语言"], strength: 86, history: [{ year: 2025, plan: 3520, actual: 3551, minRank: 5175 }, { year: 2024, plan: 3460, actual: 3478, minRank: 5268 }] },
  { school: "北京邮电大学", city: "北京", level: "211 / 双一流", rank: 6000, majors: ["计算机", "电子信息", "自动化"], strength: 87, history: [{ year: 2025, plan: 3650, actual: 3690, minRank: 5970 }, { year: 2024, plan: 3580, actual: 3604, minRank: 6062 }] },
  { school: "西南财经大学", city: "成都", level: "211 / 双一流", rank: 8500, majors: ["金融", "法学", "会计", "统计"], strength: 82, history: [{ year: 2025, plan: 4280, actual: 4312, minRank: 8468 }, { year: 2024, plan: 4200, actual: 4224, minRank: 8574 }] },
  { school: "南京师范大学", city: "南京", level: "211 / 双一流", rank: 11000, majors: ["师范", "法学", "汉语言", "教育学"], strength: 80, history: [{ year: 2025, plan: 5120, actual: 5184, minRank: 10942 }, { year: 2024, plan: 5050, actual: 5078, minRank: 11120 }] }
];

const majorNames = {
  计算机: "计算机科学与技术 / 人工智能", 电子信息: "电子信息工程 / 微电子科学",
  自动化: "自动化 / 控制工程", 医学: "临床医学", 药学: "药学 / 制药工程",
  护理: "护理学", 金融: "金融学 / 经济学", 会计: "会计学 / 审计学",
  统计: "统计学 / 数据科学", 法学: "法学", 汉语言: "汉语言文学 / 中文",
  师范: "师范类专业", 机械: "机械工程 / 智能制造", 土木: "土木工程 / 建筑工程",
  材料: "材料科学与工程", 环境: "环境工程", 新闻: "新闻传播学",
  设计: "设计学 / 视觉传达", 农学: "农学 / 植物科学", 不限: "优势专业试验班"
};
const universityCities = [
  "北京","天津","上海","重庆",
  "石家庄","唐山","秦皇岛","邯郸","邢台","保定","张家口","承德","沧州","廊坊","衡水",
  "太原","大同","阳泉","长治","晋城","朔州","晋中","运城","忻州","临汾","吕梁",
  "呼和浩特","包头","乌海","赤峰","通辽","鄂尔多斯","呼伦贝尔","巴彦淖尔","乌兰察布","兴安盟","锡林郭勒盟","阿拉善盟",
  "沈阳","大连","鞍山","抚顺","本溪","丹东","锦州","营口","阜新","辽阳","盘锦","铁岭","朝阳","葫芦岛",
  "长春","吉林","四平","辽源","通化","白山","松原","白城","延边",
  "哈尔滨","齐齐哈尔","鸡西","鹤岗","双鸭山","大庆","伊春","佳木斯","七台河","牡丹江","黑河","绥化","大兴安岭",
  "南京","无锡","徐州","常州","苏州","南通","连云港","淮安","盐城","扬州","镇江","泰州","宿迁",
  "杭州","宁波","温州","嘉兴","湖州","绍兴","金华","衢州","舟山","台州","丽水",
  "合肥","芜湖","蚌埠","淮南","马鞍山","淮北","铜陵","安庆","黄山","滁州","阜阳","宿州","六安","亳州","池州","宣城",
  "福州","厦门","莆田","三明","泉州","漳州","南平","龙岩","宁德",
  "南昌","景德镇","萍乡","九江","新余","鹰潭","赣州","吉安","宜春","抚州","上饶",
  "济南","青岛","淄博","枣庄","东营","烟台","潍坊","济宁","泰安","威海","日照","临沂","德州","聊城","滨州","菏泽",
  "郑州","开封","洛阳","平顶山","安阳","鹤壁","新乡","焦作","濮阳","许昌","漯河","三门峡","南阳","商丘","信阳","周口","驻马店","济源",
  "武汉","黄石","十堰","宜昌","襄阳","鄂州","荆门","孝感","荆州","黄冈","咸宁","随州","恩施","仙桃","潜江","天门","神农架",
  "长沙","株洲","湘潭","衡阳","邵阳","岳阳","常德","张家界","益阳","郴州","永州","怀化","娄底","湘西",
  "广州","深圳","珠海","汕头","佛山","韶关","湛江","茂名","肇庆","惠州","梅州","汕尾","河源","阳江","清远","东莞","中山","潮州","揭阳","云浮",
  "南宁","柳州","桂林","梧州","北海","防城港","钦州","贵港","玉林","百色","贺州","河池","来宾","崇左",
  "海口","三亚","三沙","儋州",
  "成都","自贡","攀枝花","泸州","德阳","绵阳","广元","遂宁","内江","乐山","南充","眉山","宜宾","广安","达州","雅安","巴中","资阳","阿坝","甘孜","凉山",
  "贵阳","六盘水","遵义","安顺","毕节","铜仁","黔西南","黔东南","黔南",
  "昆明","曲靖","玉溪","保山","昭通","丽江","普洱","临沧","楚雄","红河","文山","西双版纳","大理","德宏","怒江","迪庆",
  "拉萨","日喀则","昌都","林芝","山南","那曲","阿里",
  "西安","铜川","宝鸡","咸阳","渭南","延安","汉中","榆林","安康","商洛",
  "兰州","嘉峪关","金昌","白银","天水","武威","张掖","平凉","酒泉","庆阳","定西","陇南","临夏","甘南",
  "西宁","海东","海北","黄南","海南","果洛","玉树","海西",
  "银川","石嘴山","吴忠","固原","中卫",
  "乌鲁木齐","克拉玛依","吐鲁番","哈密","昌吉","博尔塔拉","巴音郭楞","阿克苏","克孜勒苏","喀什","和田","伊犁","塔城","阿勒泰",
  "石河子","阿拉尔","图木舒克","五家渠","北屯","铁门关","双河","可克达拉","昆玉","胡杨河","新星","白杨市",
  "香港","澳门","台北","高雄","台中","台南","桃园","新北","新竹","嘉义","基隆","宜兰","花莲","台东","屏东","澎湖","金门","连江"
];
const cityList = document.getElementById("cityList");
if (cityList) {
  cityList.innerHTML = [...new Set(universityCities)].map(city => `<option value="${city}"></option>`).join("");
}
let currentResults = [];
let saved = JSON.parse(localStorage.getItem("savedPlans") || "[]");
let batchStudents = JSON.parse(localStorage.getItem("batchStudents") || "[]");
const cloneData = value => typeof structuredClone === "function" ? structuredClone(value) : JSON.parse(JSON.stringify(value));
let schools = cloneData(baseSchools);
let admissionsSourceLabel = "示范数据";
let admissionsLoadedProvince = "默认";
let admissionsVerification = null;
const MAX_RECOMMENDATIONS = 10;

const $ = id => document.getElementById(id);
const form = $("studentForm");
const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

function animateNumber(element, target, options = {}) {
  if (!element) return;
  const {
    duration = 420,
    suffix = "",
    fallback = "--",
    format = false
  } = options;
  const numericTarget = Number(target);
  if (!Number.isFinite(numericTarget) || numericTarget <= 0 && fallback === "--") {
    element.textContent = fallback;
    return;
  }
  if (reduceMotion) {
    element.textContent = `${format ? numericTarget.toLocaleString() : numericTarget}${suffix}`;
    return;
  }
  const previous = Number(String(element.textContent).replace(/[^\d.-]/g, "")) || 0;
  const start = performance.now();
  const diff = numericTarget - previous;
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  if (element._countRaf) cancelAnimationFrame(element._countRaf);
  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const current = Math.max(0, Math.round(previous + diff * easeOut(progress)));
    element.textContent = `${format ? current.toLocaleString() : current}${suffix}`;
    element._countRaf = progress < 1 ? requestAnimationFrame(frame) : 0;
  }

  element._countRaf = requestAnimationFrame(frame);
}

function animateScopedNumbers(root = document) {
  root.querySelectorAll("[data-count-value]").forEach(item => {
    animateNumber(item, Number(item.dataset.countValue), {
      suffix: item.dataset.countSuffix || "",
      format: item.dataset.countFormat === "true",
      fallback: "0"
    });
  });
}

function markRecommendationsUpdating() {
  const panel = $("recommendations");
  if (!panel || reduceMotion) return;
  panel.classList.add("is-updating");
  requestAnimationFrame(() => panel.classList.remove("is-updating"));
}

document.querySelectorAll("#interestGrid button").forEach(button => {
  button.addEventListener("click", () => {
    if (button.dataset.value === "不限") {
      document.querySelectorAll("#interestGrid button").forEach(b => b.classList.remove("selected"));
      button.classList.add("selected");
      return;
    }
    document.querySelector('#interestGrid button[data-value="不限"]').classList.remove("selected");
    if (!button.classList.contains("selected") && document.querySelectorAll("#interestGrid .selected").length >= 3) return;
    button.classList.toggle("selected");
  });
});

["majorWeight", "cityWeight"].forEach(id => {
  $(id).addEventListener("input", e => $(id + "Value").textContent = e.target.value + "%");
});
$("score").addEventListener("input", e => animateNumber($("visualScore"), e.target.value, { fallback: "--" }));
$("rank").addEventListener("input", e => animateNumber($("visualRank"), e.target.value, { fallback: "--", format: true }));

function normalizeProvince(name) {
  const map = {
    北京: "北京", 天津: "天津", 河北: "河北", 山西: "山西", 内蒙古: "内蒙古",
    辽宁: "辽宁", 吉林: "吉林", 黑龙江: "黑龙江", 上海: "上海", 江苏: "江苏",
    浙江: "浙江", 安徽: "安徽", 福建: "福建", 江西: "江西", 山东: "山东",
    河南: "河南", 湖北: "湖北", 湖南: "湖南", 广东: "广东", 广西: "广西",
    海南: "海南", 重庆: "重庆", 四川: "四川", 贵州: "贵州", 云南: "云南",
    西藏: "西藏", 陕西: "陕西", 甘肃: "甘肃", 青海: "青海", 宁夏: "宁夏",
    新疆: "新疆", 香港: "香港", 澳门: "澳门", 台湾: "台湾", 其他: "default"
  };
  return map[name] || "default";
}

async function loadAdmissionsData() {
  const provinceKey = normalizeProvince($("province")?.value || "其他");
  const provinceName = $("province")?.value || "默认";
  const candidateUrls = [
    `data/provinces/${encodeURIComponent(provinceKey)}.json`,
    "data/provinces/default.json"
  ];
  for (let i = 0; i < candidateUrls.length; i++) {
    try {
      const res = await fetch(candidateUrls[i], { cache: "no-store" });
      if (!res.ok) continue;
      const payload = await res.json();
      const incoming = Array.isArray(payload.schools) ? payload.schools : [];
      if (!incoming.length) continue;
      // 有该省 2026 真实投档数据时只使用真实数据，不再混入 2025/2024 示范学校
      const isFallback = i > 0 || provinceKey === "default";
      schools = cloneData(incoming);
      admissionsVerification = payload.verification || null;
      if (isFallback) {
        admissionsSourceLabel = provinceKey === "default"
          ? (payload.sourceLabel || "默认示范招生数据")
          : `示范数据（暂无${provinceName} 2026 投档位次）`;
        admissionsLoadedProvince = provinceKey === "default" ? (payload.province || "默认") : provinceName;
      } else {
        admissionsSourceLabel = payload.sourceLabel || `${provinceName} 2026 招生数据`;
        admissionsLoadedProvince = payload.province || provinceName;
      }
      return;
    } catch (_) {
      continue;
    }
  }
  schools = cloneData(baseSchools);
  admissionsSourceLabel = "默认示范数据";
  admissionsLoadedProvince = provinceName;
  admissionsVerification = null;
}

function getCurrentProfile() {
  const rank = Number($("rank").value);
  const interests = [...document.querySelectorAll("#interestGrid .selected")].map(x => x.dataset.value);
  const majorWeight = Number($("majorWeight").value) / 100;
  const cityWeight = Number($("cityWeight").value) / 100;
  const cityInput = $("city").value.trim();
  const city = !cityInput || cityInput === "全国不限" ? "不限" : cityInput;
  return {
    rank,
    interests,
    majorWeight,
    cityWeight,
    city,
    acceptFar: $("acceptFar").checked,
    familySituation: $("familySituation").value,
    fatherJob: $("fatherJob").value,
    motherJob: $("motherJob").value,
    score: Number($("score").value),
    province: $("province").value,
    subject: $("subject").value
  };
}

function recommendForProfile(profile) {
  const { rank, interests, majorWeight, cityWeight, city, acceptFar, familySituation, fatherJob, motherJob } = profile;
  const familyBudgetSensitive = familySituation === "压力" || familySituation === "复杂";
  const parentJobs = [fatherJob, motherJob].filter(x => x !== "未知");

  return schools.map(item => {
    if (!Number.isFinite(item.rank)) return null;
    const itemMajors = Array.isArray(item.majors) && item.majors.length ? item.majors : ["不限"];
    const gapRatio = (item.rank - rank) / Math.max(rank, 500);
    const type = gapRatio < -0.22 ? "冲" : gapRatio <= 1.15 ? "稳" : "保";
    const matchingMajors = interests.includes("不限") ? itemMajors : itemMajors.filter(m => interests.includes(m));
    const majorFit = interests.includes("不限") ? .78 : matchingMajors.length / Math.max(interests.length, 1);
    const latestHistory = item.history?.[0];
    const prevHistory = item.history?.[1];
    const latestRank = latestHistory?.minRank ?? null;
    const prevRank = prevHistory?.minRank ?? null;
    const avgMinRank = latestRank != null && prevRank != null ? Math.round((latestRank + prevRank) / 2) : (latestRank ?? item.rank);
    const stability = latestRank != null && prevRank != null ? Math.max(0, 1 - Math.abs(latestRank - prevRank) / Math.max(avgMinRank, 1000)) : 0.5;
    const expensiveCityPenalty = familyBudgetSensitive && ["北京", "上海", "深圳", "广州"].includes(item.city) ? .12 : 0;
    const cityFit = city === "不限" ? .7 : item.city === city ? 1 : acceptFar ? .45 : 0;
    const rankFit = Math.max(0, 1 - Math.abs(item.rank - rank) / Math.max(rank * 5, 3000));
    const familyFit = familyBudgetSensitive ? (item.city === "北京" || item.city === "上海" ? .03 : .08) : .05;
    const historyFit = Math.max(0, 1 - Math.abs(avgMinRank - rank) / Math.max(rank * 4, 2000));
    const score = Math.round(Math.min(99, 42 + rankFit * 17 + majorFit * 23 * majorWeight + cityFit * 12 * cityWeight + item.strength * .08 + familyFit * 18 + historyFit * 10 + stability * 6 - expensiveCityPenalty * 10));
    const pickedMajor = matchingMajors[0] || itemMajors[0];
    const reasons = [];
    reasons.push(type === "冲" ? "录取位次有挑战，适合作为冲刺志愿" : type === "稳" ? "你的位次处于较合理录取区间" : "往年位次余量较充足");
    if (matchingMajors.length) reasons.push(`匹配你的${matchingMajors.join("、")}方向`);
    if (city !== "不限" && item.city === city) reasons.push("符合意向城市");
    // 计划/录取/最低位次/最低分已在卡片「近两年录取参考」逐行展示，这里不再重复
    if (familySituation === "压力") reasons.push("家庭预算偏敏感，优先兼顾城市成本与就业稳定性");
    if (familySituation === "复杂") reasons.push("家庭情况较复杂，建议优先选择确定性更高的方案");
    if (parentJobs.length) reasons.push(`参考父母职业背景：${parentJobs.join("、")}`);
    return { ...item, type, score, pickedMajor, reasons, latestHistory, prevHistory, avgMinRank, stability };
  }).filter(Boolean).filter(item => acceptFar || city === "不限" || item.city === city || item.schoolProvince === city)
    .sort((a, b) => b.score - a.score || a.rank - b.rank)
    .slice(0, MAX_RECOMMENDATIONS);
}

function calculate() {
  currentResults = recommendForProfile(getCurrentProfile());
  render();
}

function getRecommendationKey(item) {
  return `${item.school}-${item.pickedMajor}`;
}

function renderRecommendationCard(item, index) {
  const key = getRecommendationKey(item);
  const isSaved = saved.some(x => x.key === key);
  const fmt = value => value == null ? "未公布" : value;
  const historyRows = item.history?.filter(entry => entry && (entry.minRank != null || entry.minScore != null || entry.plan != null || entry.actual != null)).map(entry => `
    <div class="history-row">
      <strong>${entry.year}</strong>
      <span>计划 ${fmt(entry.plan)}</span>
      <span>实际 ${fmt(entry.actual)}</span>
      <span>最低位次 ${fmt(entry.minRank)}</span>${entry.minScore != null ? `<span>最低分 ${entry.minScore}</span>` : ""}
    </div>`).join("") || "";
  const official = item.verification?.official;
  let verifyHtml = "";
  if (official) {
    const bits = [];
    if (official.minScore != null) bits.push(`官网最低分 ${official.minScore}`);
    if (official.plan != null) bits.push(`计划 ${official.plan} 人`);
    if (official.admitted != null) bits.push(`录取 ${official.admitted} 人`);
    if (official.scoreDiff != null) bits.push(official.consistent ? "与投档线一致" : `较投档线 ${official.scoreDiff > 0 ? "+" : ""}${official.scoreDiff} 分`);
    verifyHtml = `<div class="verify-line"><span class="verify-check">✓ 官网统计表核验</span><span>${bits.join(" · ")}</span></div>`;
  }
  return `<article class="recommendation" style="--index:${index}">
    <div class="rec-top">
      <span class="tag ${item.type}">${item.type}</span>
      <span class="school-name">${item.school}</span>
      <span class="school-meta">${item.city} · ${item.level}</span>
      <span class="rec-side">
        <span class="match-pill"><strong class="match-score">${item.score}</strong><span>匹配度</span></span>
        <button class="save-button ${isSaved ? "saved" : ""}" data-key="${encodeURIComponent(key)}" title="收藏方案" aria-label="收藏方案">${isSaved ? "★" : "☆"}</button>
      </span>
    </div>
    <div class="major-line">${majorNames[item.pickedMajor] || item.pickedMajor || "优势专业"}</div>
    ${verifyHtml}
    <div class="history-block">
      <div class="history-title">近两年录取参考</div>
      <div class="history-grid">${historyRows}</div>
    </div>
    <div class="reason">${item.reasons.join("；")}。参考录取位次约 ${item.rank.toLocaleString()} 名。</div>
  </article>`;
}

function renderRecommendationGroup(config, groupIndex) {
  const items = currentResults.filter(item => item.type === config.type);
  return `<section class="recommendation-group" style="--index:${groupIndex}">
    <div class="group-head">
      <div>
        <div class="group-title"><span class="tag ${config.type}">${config.type}</span><strong>${config.title}</strong><span>${config.subtitle}</span></div>
        <p>${config.note}</p>
      </div>
      <div class="group-count">${items.length} 所</div>
    </div>
    <div class="group-list">
      ${items.length ? items.map((item, index) => renderRecommendationCard(item, index)).join("") : `<div class="empty">当前条件下暂无${config.title}方案。</div>`}
    </div>
  </section>`;
}

function render() {
  markRecommendationsUpdating();
  animateNumber($("resultCount"), currentResults.length, { fallback: "0" });
  animateNumber($("savedCount"), saved.length, { fallback: "0" });
  const counts = ["冲", "稳", "保"].map(type => currentResults.filter(x => x.type === type).length);
  const familySituation = $("familySituation").value;
  const sourceLabel = $("dataSourceLabel");
  if (sourceLabel) sourceLabel.textContent = `${admissionsSourceLabel} · ${admissionsLoadedProvince}`;
  $("summaryStrip").innerHTML = [
    ["冲刺机会", counts[0]], ["稳妥选择", counts[1]], ["保底选择", counts[2]]
  ].map((x, index) => `<div class="summary-item" style="--index:${index}"><strong data-count-value="${x[1]}" data-count-suffix=" 所">0 所</strong><span>${x[0]}</span></div>`).join("");
  if (!$("familyHint")) {
    const hint = document.createElement("div");
    hint.className = "summary-item";
    hint.id = "familyHint";
    $("summaryStrip").appendChild(hint);
  }
  $("familyHint").style.setProperty("--index", "3");
  $("familyHint").innerHTML = `<strong>${familySituation}</strong><span>家庭参考信息</span>`;
  animateScopedNumbers($("summaryStrip"));
  const groups = [
    { type: "冲", title: "冲刺志愿", subtitle: "可尝试", note: "录取存在一定挑战，建议控制数量，并重点核对近两年最低位次和招生计划变化。" },
    { type: "稳", title: "稳妥志愿", subtitle: "主推荐区", note: "优先关注位次、专业和城市的综合匹配度，适合作为填报方案的核心区间。" },
    { type: "保", title: "保底志愿", subtitle: "确定性补足", note: "用于提高录取安全边际，避免方案过于激进，同时兼顾专业接受度。" }
  ];
  $("recommendations").innerHTML = currentResults.length
    ? groups.map((group, index) => renderRecommendationGroup(group, index)).join("")
    : `<div class="empty">当前条件下没有匹配方案，请适当放宽城市或兴趣条件。</div>`;
  document.querySelectorAll(".save-button").forEach(button => button.addEventListener("click", savePlan));
}

function savePlan(e) {
  const key = decodeURIComponent(e.currentTarget.dataset.key || "");
  const item = currentResults.find(result => getRecommendationKey(result) === key);
  if (!item) return;
  const existing = saved.findIndex(x => x.key === key);
  if (existing >= 0) saved.splice(existing, 1);
  else saved.push({ key, school: item.school, major: majorNames[item.pickedMajor] || item.pickedMajor || "优势专业", type: item.type, score: item.score });
  localStorage.setItem("savedPlans", JSON.stringify(saved));
  render();
}

function parseBatchLines(text) {
  return text.split(/\n+/).map(line => line.trim()).filter(Boolean).map(line => {
    const parts = line.split(/[,，\t]/).map(part => part.trim());
    return {
      name: parts[0] || "未命名",
      className: parts[1] || $("schoolClass").value || "",
      score: Number(parts[2] || 0),
      rank: Number(parts[3] || 0),
      province: parts[4] || $("province").value || "",
      subject: parts[5] || $("subject").value || "physics"
    };
  }).filter(item => item.name && item.score > 0 && item.rank > 0);
}

function renderBatchDashboard() {
  const summary = $("schoolSummary");
  const tbody = $("batchTableBody");
  if (!summary || !tbody) return;
  if (!batchStudents.length) {
    summary.innerHTML = `
      <div class="summary-item"><strong>0</strong><span>学生人数</span></div>
      <div class="summary-item"><strong>0</strong><span>冲刺</span></div>
      <div class="summary-item"><strong>0</strong><span>稳妥</span></div>
      <div class="summary-item"><strong>0</strong><span>保底</span></div>`;
    tbody.innerHTML = `<tr><td colspan="5" class="empty">请先导入学生资料</td></tr>`;
    return;
  }
  const rows = batchStudents.map(student => {
    const profile = {
      rank: student.rank,
      interests: student.interests || ["计算机", "电子信息", "金融"],
      majorWeight: 0.7,
      cityWeight: 0.4,
      city: student.city || "不限",
      acceptFar: true,
      familySituation: student.familySituation || "一般",
      fatherJob: "未知",
      motherJob: "未知"
    };
    const recs = recommendForProfile(profile);
    const top = recs[0];
    return {
      ...student,
      topSchool: top ? top.school : "暂无",
      topMajor: top ? (majorNames[top.pickedMajor] || top.pickedMajor) : "暂无",
      topType: top ? top.type : "稳"
    };
  });
  const counts = rows.reduce((acc, item) => {
    acc[item.topType] = (acc[item.topType] || 0) + 1;
    return acc;
  }, { 冲: 0, 稳: 0, 保: 0 });
  summary.innerHTML = [
    [rows.length, "学生人数"], [counts.冲 || 0, "冲刺"], [counts.稳 || 0, "稳妥"], [counts.保 || 0, "保底"]
  ].map((x, index) => `<div class="summary-item" style="--index:${index}"><strong data-count-value="${x[0]}">0</strong><span>${x[1]}</span></div>`).join("");
  animateScopedNumbers(summary);
  tbody.innerHTML = rows.map((item, index) => `
    <tr style="--index:${index}">
      <td>${item.name}</td>
      <td>${item.className}</td>
      <td>${item.score} / ${item.rank.toLocaleString()}</td>
      <td class="batch-major">${item.topSchool}<br><span>${item.topMajor}</span></td>
      <td><span class="badge ${item.topType}">${item.topType}</span></td>
    </tr>
  `).join("");
}

function exportBatchCsv() {
  if (!batchStudents.length) return;
  const rows = ["姓名,班级,分数,位次,省份,选科,推荐学校,推荐专业,类型"];
  batchStudents.forEach(student => {
    const rec = recommendForProfile({
      rank: student.rank,
      interests: student.interests || ["计算机", "电子信息", "金融"],
      majorWeight: 0.7,
      cityWeight: 0.4,
      city: student.city || "不限",
      acceptFar: true,
      familySituation: student.familySituation || "一般",
      fatherJob: "未知",
      motherJob: "未知"
    })[0];
    rows.push([
      student.name, student.className, student.score, student.rank, student.province || "", student.subject || "",
      rec ? rec.school : "", rec ? (majorNames[rec.pickedMajor] || rec.pickedMajor) : "", rec ? rec.type : ""
    ].join(","));
  });
  const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${$("schoolName").value || "school"}_志愿推荐.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function loadSampleBatch() {
  const sampleText = [
    "张一,高三(1)班,690,850,山东,physics",
    "李二,高三(1)班,670,1500,山东,physics",
    "王三,高三(2)班,648,2800,山东,history",
    "赵四,高三(2)班,632,4200,山东,physics",
    "钱五,高三(3)班,610,5800,山东,history"
  ].join("\n");
  $("batchInput").value = sampleText;
  batchStudents = parseBatchLines(sampleText).map(item => ({ ...item, interests: ["计算机", "金融", "师范"] }));
  localStorage.setItem("batchStudents", JSON.stringify(batchStudents));
  renderBatchDashboard();
}

function importBatch() {
  batchStudents = parseBatchLines($("batchInput").value).map(item => ({ ...item, interests: ["计算机", "金融", "师范"] }));
  localStorage.setItem("batchStudents", JSON.stringify(batchStudents));
  renderBatchDashboard();
}

function addCurrentStudent() {
  const student = {
    name: `学生${batchStudents.length + 1}`,
    className: $("schoolClass").value || "高三(1)班",
    score: Number($("score").value),
    rank: Number($("rank").value),
    province: $("province").value,
    subject: $("subject").value,
    interests: [...document.querySelectorAll("#interestGrid .selected")].map(x => x.dataset.value)
  };
  batchStudents = [...batchStudents, student];
  localStorage.setItem("batchStudents", JSON.stringify(batchStudents));
  renderBatchDashboard();
}

form.addEventListener("submit", e => {
  e.preventDefault();
  calculate();
  if (window.innerWidth < 900) $("resultsPanel").scrollIntoView({ behavior: "smooth" });
});
$("compareButton").addEventListener("click", () => {
  const typeLabels = { 冲: "冲刺", 稳: "稳妥", 保: "保底" };
  $("savedList").innerHTML = saved.length ? saved.map(x => `<div class="saved-row"><strong>${x.school}</strong> · ${x.major}<br>${typeLabels[x.type]}方案 · 匹配度 ${x.score}</div>`).join("") : `<div class="empty">还没有收藏方案</div>`;
  $("savedDialog").showModal();
});
$("closeDialog").addEventListener("click", () => $("savedDialog").close());
$("province").addEventListener("change", async () => {
  await loadAdmissionsData();
  calculate();
});
$("loadSampleBatch").addEventListener("click", loadSampleBatch);
$("importBatch").addEventListener("click", importBatch);
$("addCurrentStudent").addEventListener("click", addCurrentStudent);
$("exportCsv").addEventListener("click", exportBatchCsv);
$("resetButton").addEventListener("click", () => {
  form.reset();
  document.querySelectorAll("#interestGrid button").forEach(b => b.classList.toggle("selected", b.dataset.value === "计算机"));
  $("majorWeightValue").textContent = "70%"; $("cityWeightValue").textContent = "40%";
  animateNumber($("visualScore"), 690);
  animateNumber($("visualRank"), 850, { format: true });
  calculate();
});
async function bootstrap() {
  const query = new URLSearchParams(location.search);
  const presetProvince = query.get("province");
  if (presetProvince && [...$("province").options].some(option => option.value === presetProvince)) $("province").value = presetProvince;
  const presetRank = Number(query.get("rank"));
  if (Number.isFinite(presetRank) && presetRank > 0) { $("rank").value = presetRank; animateNumber($("visualRank"), presetRank, { fallback: "--", format: true }); }
  await loadAdmissionsData();
  if (!batchStudents.length) loadSampleBatch();
  else {
    $("batchInput").value = batchStudents.map(student => [
      student.name, student.className, student.score, student.rank, student.province || "", student.subject || ""
    ].join(",")).join("\n");
    renderBatchDashboard();
  }
  calculate();
}
bootstrap();
