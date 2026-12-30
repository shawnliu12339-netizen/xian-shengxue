const data = window.XIAN_HIGH_SCHOOL_DATA;
const scoreInput = document.getElementById("scoreInput");
const weightInput = document.getElementById("weightInput");
const modeInput = document.getElementById("modeInput");
const scopeInput = document.getElementById("scopeInput");
const controlLineInput = document.getElementById("controlLineInput");
const regionFilter = document.getElementById("regionFilter");
const weightReadout = document.getElementById("weightReadout");
const contextStrip = document.getElementById("contextStrip");
const recommendGrid = document.getElementById("recommendGrid");
const diagnosticGrid = document.getElementById("diagnosticGrid");
const summaryGrid = document.getElementById("summaryGrid");
const excludedPills = document.getElementById("excludedPills");
const schoolRows = document.getElementById("schoolRows");
const schoolCount = document.getElementById("schoolCount");
const historyRows = document.getElementById("historyRows");
const saveCaseBtn = document.getElementById("saveCaseBtn");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const dataVersion = document.getElementById("dataVersion");
let refreshFrame = 0;

const SCORE_SCALE_2026 = 640;
const SCORE_SCALE_2025 = 820;
const SCORE_SCALE_2024 = 700;
const HISTORY_KEY = "xian-highschool-validation-history-v1";
const CONTROL_LINE_KEY = "xian-highschool-2026-control-line";
const HISTORY_LIMIT = 20;
const PREDICTION_RECORDS = data.predictionRecords || [];
const PREDICTION_REGIONS = [...new Set(PREDICTION_RECORDS.map(item => item.region).filter(Boolean))].sort((a, b) => a.localeCompare(b, "zh-CN"));
const PREDICTION_META = data.predictionMeta || {};
const MANUAL_MAPPING_COUNT = PREDICTION_RECORDS.filter(item => item.mappingType === "人工确认").length;
const PENDING_MAPPING_COUNT = PREDICTION_RECORDS.filter(item => item.mappingType === "待确认").length;
const PREDICTION_ISSUE_COUNT = PREDICTION_RECORDS.filter(item => item.dataIssue).length;
const BAND_RANGES = {
  "冲": "分差 -20 ≤ 输入分-参考线 < -10",
  "稳": "分差 -10 ≤ 输入分-参考线 ≤ 10",
  "保": "分差 10 < 输入分-参考线 ≤ 30"
};
const EXCLUDED_SCHOOLS = new Set([
  "西安市长安区第一中学",
  "长安区第一中学",
  "长安二中",
  "临潼中学"
].map(normalizeExcludedName));

function normalizeExcludedName(value) {
  return String(value || "")
    .replace(/\s+/g, "")
    .trim();
}

function formatNumber(value) {
  if (value === null || value === undefined || value === "" || Number.isNaN(Number(value))) return "暂无";
  return Number(value).toLocaleString("zh-CN");
}

function formatScore(value) {
  const parsed = Number(value);
  if (Number.isNaN(parsed)) return "暂无";
  return parsed.toFixed(1);
}

function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "暂无";
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

function bandOfDiff(diff) {
  if (diff >= -20 && diff < -10) return "冲";
  if (diff >= -10 && diff <= 10) return "稳";
  if (diff > 10 && diff <= 30) return "保";
  return "";
}

function bandRangeText(type) {
  return BAND_RANGES[type] || "分差超出冲、稳、保区间";
}

function diffText(diff) {
  return `${diff >= 0 ? "+" : ""}${diff.toFixed(1)}`;
}

function yearlyPlan(year) {
  const plans = data.plans.filter(item => Number(item["年份"]) === Number(year));
  const planTotal = plans.reduce((sum, item) => sum + (Number(item["计划招生人数"]) || 0), 0);
  const summary = data.summary.find(item => Number(item["年份"]) === Number(year));
  const actualTotal = Number(summary?.["两批次合计录取人数"]) || 0;
  return { planTotal, actualTotal };
}

function summaryByYear(year) {
  return data.summary.find(item => Number(item["年份"]) === Number(year)) || null;
}

function normalizeSchoolName(value) {
  return String(value || "")
    .replace(/\s+/g, "")
    .replace(/[（(](省示范|省标|普高，营利性|普高)[）)]/g, "")
    .replace(/高级学校/g, "高级中学")
    .replace(/附中/g, "附属中学")
    .trim();
}

function schoolAliases(value) {
  const base = normalizeSchoolName(value)
    .replace(/[（(][^）)]*[）)]/g, "")
    .replace(/^陕西省西咸新区/, "西咸新区")
    .replace(/^陕西省/, "")
    .replace(/^西安市浐灞国际港/, "")
    .replace(/^西安国际港务区/, "")
    .replace(/^西安高新区/, "高新区")
    .trim();
  const aliases = new Set([base]);
  aliases.add(base.replace(/高级中学/g, "中学"));
  aliases.add(base.replace(/^西安市/, ""));
  return [...aliases].filter(Boolean);
}

const ALLOWED_SCHOOLS = new Set(
  (data.schoolPlans || [])
    .flatMap(item => schoolAliases(item["学校名称"] || item.school))
    .filter(Boolean)
);

function isIncludedSchool(school) {
  return inclusionMeta(school).included;
}

function inclusionMeta(school) {
  const normalizedExcludedSchool = normalizeExcludedName(school);
  if (EXCLUDED_SCHOOLS.has(normalizedExcludedSchool)) {
    return {
      included: false,
      reason: "单独招生学校，人工排除",
      matchedAlias: "人工排除"
    };
  }
  const matchedAlias = schoolAliases(school).find(alias => ALLOWED_SCHOOLS.has(alias));
  if (matchedAlias) {
    return {
      included: true,
      reason: "命中官方逐校招生计划白名单",
      matchedAlias
    };
  }
  return {
    included: false,
    reason: "未命中城六区官方逐校计划白名单",
    matchedAlias: "未匹配"
  };
}

function schoolPlan(school, year) {
  const schoolPlans = data.schoolPlans || data.plans || [];
  const normalizedSchoolAliases = schoolAliases(school);
  const match = schoolPlans.find(item =>
    Number(item["年份"] || item.year) === Number(year) &&
    schoolAliases(item["学校名称"] || item.school).some(alias => normalizedSchoolAliases.includes(alias))
  );
  if (!match) return null;
  const plan = Number(match["计划招生人数"] || match.plan || 0);
  const actual = Number(match["实际录取人数"] || match.actual || 0);
  return {
    plan: plan || null,
    actual: actual || null,
    planType: match.planType || "学校总计划",
    source: match.source || "源表"
  };
}

function predictionForSchool(school) {
  const normalizedSchoolAliases = schoolAliases(school);
  return PREDICTION_RECORDS.find(item =>
    item.school === school ||
    schoolAliases(item.school).some(alias => normalizedSchoolAliases.includes(alias))
  ) || null;
}

function renderRegionFilter() {
  regionFilter.innerHTML = PREDICTION_REGIONS.map(region => `
    <label class="region-option">
      <input type="checkbox" value="${region}" checked>
      <span>${region}</span>
    </label>
  `).join("");
  regionFilter.querySelectorAll("input[type='checkbox']").forEach(input => {
    if (typeof input.addEventListener !== "function") return;
    input.addEventListener("change", () => {
      const checked = [...regionFilter.querySelectorAll("input[type='checkbox']")].filter(item => item.checked);
      if (!checked.length) input.checked = true;
      update();
    });
  });
}

function selectedRegions() {
  const checked = [...regionFilter.querySelectorAll("input[type='checkbox']")]
    .filter(input => input.checked)
    .map(input => input.value);
  return checked.length ? checked : PREDICTION_REGIONS;
}

function isWithinRegion(item, regions) {
  const region = item.region || item.predictionRegion || predictionForSchool(item.school)?.region || "";
  return regions.includes(region);
}

function isExtendedPrediction(item) {
  const text = `${item.school || ""}${item.sourceSchool || ""}${item.region || ""}`;
  return /西咸新区|浐灞国际港|高新区|港务区|秦汉|陆港|创新港|空港/.test(text);
}

function isWithinScope(item, scope) {
  if (scope === "all") return true;
  if (scope === "extended") return item.included || isExtendedPrediction(item);
  return item.included;
}

function normalizeLine(record) {
  if (record.year === 2025) return Number((record.line / SCORE_SCALE_2025 * SCORE_SCALE_2026).toFixed(1));
  if (record.year === 2024) return Number((record.line / SCORE_SCALE_2024 * SCORE_SCALE_2026).toFixed(1));
  return Number(record.line);
}

function normalizeControlLine(year, value) {
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return null;
  if (Number(year) === 2025) return Number((numeric / SCORE_SCALE_2025 * SCORE_SCALE_2026).toFixed(1));
  if (Number(year) === 2024) return Number((numeric / SCORE_SCALE_2024 * SCORE_SCALE_2026).toFixed(1));
  return numeric;
}

function manualControlLine() {
  const value = Number(controlLineInput.value);
  if (Number.isNaN(value) || value <= 0) return null;
  return {
    year: 2026,
    raw: value,
    normalized: Number(value.toFixed(1)),
    source: "manual"
  };
}

function currentControlLine() {
  const manual = manualControlLine();
  if (manual) return manual;
  const candidates = (data.summary || [])
    .map(item => ({
      year: Number(item["年份"]),
      raw: item["城六区普高控制线"],
      normalized: normalizeControlLine(item["年份"], item["城六区普高控制线"])
    }))
    .filter(item => typeof item.normalized === "number");
  if (!candidates.length) return null;
  candidates.sort((a, b) => b.year - a.year);
  return candidates[0];
}

function buildBaseProfiles() {
  const bySchool = new Map();
  data.records.forEach(record => {
    if (!isIncludedSchool(record.school)) return;
    const current = bySchool.get(record.school) || {
      school: record.school,
      batch: record.batch,
      region: "",
      line2026Raw: null,
      line2026Adjusted: null,
      line2025: null,
      line2025Adjusted: null,
      line2024Raw: null,
      line2024Adjusted: null,
      plan2026: schoolPlan(record.school, 2026),
      plan2025: schoolPlan(record.school, 2025),
      plan2024: schoolPlan(record.school, 2024),
      sourceCount: 0
    };
    if (record.year === 2026) {
      current.line2026Raw = Number(record.line);
      current.line2026Adjusted = normalizeLine(record);
      current.batch = record.batch;
      if (record.region) current.region = record.region;
      current.sourceCount += 1;
    }
    if (record.year === 2025) {
      current.line2025 = Number(record.line);
      current.line2025Adjusted = normalizeLine(record);
      current.batch = record.batch;
      current.sourceCount += 1;
    }
    if (record.year === 2024) {
      current.line2024Raw = Number(record.line);
      current.line2024Adjusted = normalizeLine(record);
      current.sourceCount += 1;
    }
    bySchool.set(record.school, current);
  });
  return [...bySchool.values()];
}

function buildAuditProfiles(weight2026, weight2025) {
  const bySchool = new Map();
  data.records.forEach(record => {
    const current = bySchool.get(record.school) || {
      school: record.school,
      region: "",
      line2026Raw: null,
      line2026Adjusted: null,
      line2025: null,
      line2025Adjusted: null,
      line2024Raw: null,
      line2024Adjusted: null
    };
    if (record.year === 2026) {
      current.line2026Raw = Number(record.line);
      current.line2026Adjusted = normalizeLine(record);
      current.batch2026 = record.batch || "";
      current.shunyanLine2026 = typeof record.shunyanLine === "number" ? record.shunyanLine : null;
      if (record.region) current.region = record.region;
    }
    if (record.year === 2025) {
      current.line2025 = Number(record.line);
      current.line2025Adjusted = normalizeLine(record);
    }
    if (record.year === 2024) {
      current.line2024Raw = Number(record.line);
      current.line2024Adjusted = normalizeLine(record);
    }
    bySchool.set(record.school, current);
  });
  PREDICTION_RECORDS.forEach(record => {
    const current = bySchool.get(record.school) || {
      school: record.school,
      region: "",
      line2026Raw: null,
      line2026Adjusted: null,
      line2025: null,
      line2025Adjusted: null,
      line2024Raw: null,
      line2024Adjusted: null
    };
    current.predictionLine = Number(record.predictedLine);
    current.predictionSourceSchool = record.sourceSchool;
    current.predictionRegion = record.region;
    current.region = record.region;
    current.predictionBatch = record.batch;
    current.predictionIssue = record.dataIssue || "";
    current.predictionMappingType = record.mappingType || "";
    bySchool.set(record.school, current);
  });

  return [...bySchool.values()].map(item => {
    const meta = inclusionMeta(item.school);
    const values = [item.line2026Adjusted, item.line2025Adjusted]
      .filter(value => typeof value === "number");
    const referenceLine = values.length === 2
      ? Number((values[0] * weight2026 + values[1] * weight2025).toFixed(1))
      : (values[0] ?? item.line2024Adjusted ?? null);
    return {
      ...item,
      included: meta.included,
      reason: meta.reason,
      matchedAlias: meta.matchedAlias,
      referenceLine
    };
  }).sort((a, b) => {
    const referenceDiff = (b.referenceLine || 0) - (a.referenceLine || 0);
    if (referenceDiff !== 0) return referenceDiff;
    const line2026Diff = (b.line2026Adjusted || 0) - (a.line2026Adjusted || 0);
    if (line2026Diff !== 0) return line2026Diff;
    const line2025Diff = (b.line2025Adjusted || 0) - (a.line2025Adjusted || 0);
    if (line2025Diff !== 0) return line2025Diff;
    const line2024Diff = (b.line2024Adjusted || 0) - (a.line2024Adjusted || 0);
    if (line2024Diff !== 0) return line2024Diff;
    return a.school.localeCompare(b.school, "zh-CN");
  });
}

function buildProfiles(weight2026, weight2025) {
  return baseProfiles
    .map(item => {
      const values = [item.line2026Adjusted, item.line2025Adjusted].filter(value => typeof value === "number");
      const hasComparable = typeof item.line2026Adjusted === "number" && typeof item.line2025Adjusted === "number";
      const weighted = hasComparable
        ? item.line2026Adjusted * weight2026 + item.line2025Adjusted * weight2025
        : values[0];
      const spread = hasComparable
        ? Number(Math.abs(item.line2026Adjusted - item.line2025Adjusted).toFixed(1))
        : null;
      const trend = hasComparable
        ? Number((item.line2026Adjusted - item.line2025Adjusted).toFixed(1))
        : null;
      const stability = spread === null ? "仅单年" : spread <= 12 ? "高" : spread <= 25 ? "中" : "低";
      const referenceLine = typeof weighted === "number" ? Number(weighted.toFixed(1)) : null;
      return {
        ...item,
        referenceLine,
        historicalReferenceLine: referenceLine,
        predictionLine: predictionForSchool(item.school)?.predictedLine ?? null,
        region: predictionForSchool(item.school)?.region || item.region || "",
        referenceLabel: "综合参考线",
        trend,
        spread,
        stability
      };
    })
    .filter(item => typeof item.referenceLine === "number")
    .sort((a, b) => b.referenceLine - a.referenceLine);
}

function buildActualProfiles(scope, regions, historicalAuditProfiles) {
  return historicalAuditProfiles
    .filter(item => typeof item.line2026Adjusted === "number")
    .map(item => {
      const shift = typeof item.line2025Adjusted === "number"
        ? Number((item.line2026Adjusted - item.line2025Adjusted).toFixed(1))
        : null;
      const spread = shift === null ? null : Math.abs(shift);
      return {
        ...item,
        referenceLine: item.line2026Adjusted,
        referenceLabel: "2026实际线",
        batch: item.batch2026 || "2026统招",
        plan2026: schoolPlan(item.school, 2026),
        plan2025: schoolPlan(item.school, 2025),
        plan2024: schoolPlan(item.school, 2024),
        trend: shift,
        spread,
        stability: spread === null ? "仅2026" : spread <= 12 ? "高" : spread <= 25 ? "中" : "低"
      };
    })
    .filter(item => isWithinScope(item, scope))
    .filter(item => isWithinRegion(item, regions))
    .sort((a, b) => b.referenceLine - a.referenceLine);
}

function buildPredictionProfiles(scope, regions, historicalAuditProfiles) {
  const historyBySchool = new Map(historicalAuditProfiles.map(item => [item.school, item]));
  return PREDICTION_RECORDS.map(record => {
    const meta = inclusionMeta(record.school);
    const history = historyBySchool.get(record.school) || {};
    const spread = typeof history.referenceLine === "number"
      ? Number(Math.abs(record.predictedLine - history.referenceLine).toFixed(1))
      : null;
    return {
      ...history,
      school: record.school,
      batch: record.batch,
      included: meta.included,
      reason: meta.reason,
      matchedAlias: meta.matchedAlias,
      sourceSchool: record.sourceSchool,
      predictionSourceSchool: record.sourceSchool,
      region: record.region,
      referenceLine: Number(record.predictedLine),
      referenceLabel: "2026预测线",
      predictionLine: Number(record.predictedLine),
      predictionIssue: record.dataIssue || "",
      predictionMappingType: record.mappingType || "",
      historicalReferenceLine: history.referenceLine ?? null,
      plan2026: schoolPlan(record.school, 2026),
      plan2025: schoolPlan(record.school, 2025),
      plan2024: schoolPlan(record.school, 2024),
      spread,
      trend: typeof history.referenceLine === "number"
        ? Number((record.predictedLine - history.referenceLine).toFixed(1))
        : null,
      stability: spread === null ? "仅预测" : spread <= 12 ? "高" : spread <= 25 ? "中" : "低"
    };
  })
    .filter(item => isWithinScope(item, scope))
    .filter(item => isWithinRegion(item, regions))
    .sort((a, b) => b.referenceLine - a.referenceLine);
}

function pickRecommendations(score, candidates) {
  const controlLine = currentControlLine();
  if (controlLine && score <= controlLine.normalized) return [];

  const withDiff = candidates.map(item => ({
    ...item,
    scoreDiff: Number((score - item.referenceLine).toFixed(1))
  }));

  const chong = withDiff
    .filter(item => item.scoreDiff >= -20 && item.scoreDiff < -10)
    .sort((a, b) => a.scoreDiff - b.scoreDiff);

  const wen = withDiff
    .filter(item => item.scoreDiff >= -10 && item.scoreDiff <= 10)
    .sort((a, b) => a.scoreDiff - b.scoreDiff);

  const bao = withDiff
    .filter(item => item.scoreDiff > 10 && item.scoreDiff <= 30)
    .sort((a, b) => a.scoreDiff - b.scoreDiff);

  return [
    ...chong.map(item => ({ type: "冲", item, text: "实际分数低于参考线 10-20 分，适合作为冲刺学校。" })),
    ...wen.map(item => ({ type: "稳", item, text: "实际分数与参考线相差不超过 10 分，适合作为稳妥学校。" })),
    ...bao.map(item => ({ type: "保", item, text: "实际分数高于参考线 10-30 分，适合作为保底学校。" }))
  ];
}

function renderDataVersion() {
  if (!dataVersion) return;
  const actualMeta = data.actual2026Meta || {};
  const actual2026Count = (data.records || []).filter(item => item.year === 2026).length;
  const plan2026Count = (data.schoolPlans || []).filter(item => item.year === 2026).length;
  const items = [
    ["预测表导入时间", PREDICTION_META.importedAt ? formatDateTime(PREDICTION_META.importedAt) : "暂无"],
    ["预测数据条数", `${PREDICTION_RECORDS.length} 条`],
    ["人工确认映射", `${MANUAL_MAPPING_COUNT} 条`],
    ["待确认映射", `${PENDING_MAPPING_COUNT} 条`],
    ["带数据提示", `${PREDICTION_ISSUE_COUNT} 条`],
    ["2026实际线", actual2026Count ? `${actual2026Count} 条（${actualMeta.perSchoolLine?.publishedAt || "日期暂无"} 汇总）` : "暂无"],
    ["2026招生计划", plan2026Count ? `${plan2026Count} 所学校` : "暂无"],
    ["数据来源", PREDICTION_META.sourceFile || "暂无"]
  ];
  const actualNote = actualMeta.perSchoolLine
    ? `2026 实际线：官方未公开逐校录取分数线，统招线取自 ${actualMeta.perSchoolLine.sourceLabel}（${actualMeta.perSchoolLine.publishedAt}）；2026 招生计划来自西安市教育局分学校招生计划 PDF。`
    : "";
  dataVersion.innerHTML = `
    <div class="data-version-head">
      <strong>数据版本</strong>
      <span>页面直接读取 xian-highschool-data.js，下列信息用来确认本地数据是否已同步</span>
    </div>
    <div class="data-version-grid">
      ${items.map(([label, value]) => `<div><span>${label}</span><strong>${value}</strong></div>`).join("")}
    </div>
    ${PREDICTION_META.importNote ? `<p class="data-version-note">${PREDICTION_META.importNote}</p>` : ""}
    ${actualNote ? `<p class="data-version-note">${actualNote}</p>` : ""}
  `;
}

function renderContext(score, weight2026, weight2025, mode, scope, regions) {
  const controlLine = currentControlLine();
  const modeText = mode === "actual2026" ? "2026实际线" : mode === "prediction" ? "2026预测" : "历史参考";
  const scopeText = scope === "all" ? "全部学校" : scope === "extended" ? "含外围" : "推荐池";
  const regionText = regions.length === PREDICTION_REGIONS.length ? "全部区域" : `${regions.length}个区域`;
  const actualCount = (data.records || []).filter(item => item.year === 2026).length;
  const dataItem = mode === "actual2026"
    ? [actualCount, "2026实际线学校"]
    : [PREDICTION_RECORDS.length, "预测数据"];
  const items = [
    [formatScore(score), "2026成绩"],
    [modeText, "推荐模式"],
    [regionText, "区域选择"],
    [scopeText, "范围口径"],
    [controlLine ? `${controlLine.normalized}` : "未输入", "最低控制线"],
    dataItem
  ];
  contextStrip.innerHTML = items.map(([value, label]) => `<div class="context-item"><strong>${value}</strong><span>${label}</span></div>`).join("");
}

function renderWeightReadout(weight2026, weight2025) {
  weightReadout.textContent = `2026 ${Math.round(weight2026 * 100)}% / 2025 ${Math.round(weight2025 * 100)}%`;
}

function markUpdated(...elements) {
  const targets = elements.filter(element => element?.classList);
  if (!targets.length) return;
  const schedule = window.requestAnimationFrame || (callback => window.setTimeout(callback, 0));
  const cancelSchedule = window.cancelAnimationFrame || window.clearTimeout;
  if (refreshFrame) cancelSchedule(refreshFrame);
  targets.forEach(element => element.classList.remove("is-refreshing"));
  refreshFrame = schedule(() => {
    targets.forEach(element => element.classList.add("is-refreshing"));
  });
}

function lineText(item) {
  const parts = [];
  if (item.line2026Adjusted) parts.push(`2026统招线 ${formatScore(item.line2026Adjusted)}`);
  if (item.shunyanLine2026) parts.push(`顺延线 ${formatScore(item.shunyanLine2026)}`);
  if (item.line2025) parts.push(`2025线 ${item.line2025}，折算 ${item.line2025Adjusted}`);
  if (item.line2024Raw) parts.push(`2024线 ${item.line2024Raw}，折算 ${item.line2024Adjusted}`);
  if (item.predictionLine) parts.push(`2026预测线 ${formatScore(item.predictionLine)}`);
  if (item.spread !== null && item.spread !== undefined) parts.push(`波动 ${item.spread}`);
  return parts.join("；");
}

function renderRecommendationCard(type, item, text, score, weight2026, weight2025) {
  const diff = score - item.referenceLine;
  const trendText = item.trend === null
    ? "仅有一年可比数据"
    : item.referenceLabel === "2026实际线"
      ? `2026统招线较2025折算线${item.trend >= 0 ? "上升" : "下降"} ${Math.abs(item.trend).toFixed(1)} 分`
      : item.referenceLabel === "2026预测线"
        ? `预测线较历史参考线${item.trend >= 0 ? "上升" : "下降"} ${Math.abs(item.trend).toFixed(1)} 分`
        : `2026统招线较2025折算线${item.trend >= 0 ? "上升" : "下降"} ${Math.abs(item.trend).toFixed(1)} 分`;
  const plan2026Text = item.plan2026?.plan ? `${formatNumber(item.plan2026.plan)}人` : "暂无";
  const plan2025Text = item.plan2025?.plan ? `${formatNumber(item.plan2025.plan)}人` : "暂无";
  const plan2024Text = item.plan2024?.plan ? `${formatNumber(item.plan2024.plan)}人` : "暂无";
  const planNote = item.plan2026?.plan || item.plan2025?.plan || item.plan2024?.plan
    ? "招生计划来自西安市教育局普通高中分学校招生计划 PDF。"
    : "该校暂未匹配到城六区公办/民办逐校招生计划。";
  const band = type || bandOfDiff(diff);
  const diffExplanation = `<div class="diff-explain">
      <span>输入分 ${formatScore(score)}</span>
      <span class="diff-operator">−</span>
      <span>${item.referenceLabel || "综合参考线"} ${formatScore(item.referenceLine)}</span>
      <span class="diff-operator">=</span>
      <strong class="${diff >= 0 ? "positive" : "negative"}">分差 ${diffText(diff)}</strong>
      <span class="diff-band">归类「${band || "区间外"}」 · ${bandRangeText(band)} · ${item.region || "区域暂无"}</span>
    </div>`;
  return `<article class="recommend-card type-${type}">
    <div class="recommend-card-head">
      <h3>${item.school}</h3>
      <strong class="${diff >= 0 ? "positive" : "negative"}">${diff >= 0 ? "+" : ""}${diff.toFixed(1)}</strong>
    </div>
    <div class="meta">${item.region || "区域暂无"} · ${item.batch || "参考学校"} · ${trendText}</div>
    ${diffExplanation}
    <div class="recommend-brief">
      <div><strong>${formatScore(item.referenceLine)}</strong><span>${item.referenceLabel || "综合参考线"}</span></div>
      <div><strong>${plan2026Text}</strong><span>2026计划</span></div>
      <div><strong>${plan2025Text}</strong><span>2025计划</span></div>
    </div>
    <details class="recommend-details">
      <summary>查看具体数据</summary>
      <div class="score-line">
        <div><strong>${formatScore(item.referenceLine)}</strong><span>${item.referenceLabel || "综合参考线"}</span></div>
        <div><strong class="${diff >= 0 ? "positive" : "negative"}">${diff >= 0 ? "+" : ""}${diff.toFixed(1)}</strong><span>2026分差</span></div>
      </div>
      <div class="plan-line">
        <div><strong>${plan2026Text}</strong><span>2026该校计划</span></div>
        <div><strong>${plan2025Text}</strong><span>2025该校计划</span></div>
        <div><strong>${plan2024Text}</strong><span>2024该校计划</span></div>
      </div>
      <div class="reason">
        ${text}<br>
        ${lineText(item)}<br>
        ${item.predictionIssue ? `数据提示：${item.predictionIssue}<br>` : ""}
        波动等级：${item.stability}；权重：2026 ${Math.round(weight2026 * 100)}% / 2025 ${Math.round(weight2025 * 100)}%<br>
        ${planNote}
      </div>
    </details>
  </article>`;
}

function buildEmptyStateHints(score, candidates, allRegionCandidates) {
  const hints = [];
  const withDiff = (candidates || []).map(item => ({
    item,
    scoreDiff: Number((score - item.referenceLine).toFixed(1))
  }));
  if (!withDiff.length) {
    hints.push("当前「范围口径 + 区域」组合里没有候选学校：可以把范围口径切到「含外围招生学校」或「全部预测表学校」，或重新勾选更多区域。");
  } else {
    const nearest = withDiff
      .slice()
      .sort((a, b) => Math.abs(a.scoreDiff) - Math.abs(b.scoreDiff))
      .slice(0, 3);
    hints.push(`当前范围内离冲稳保最近的学校：${nearest.map(entry => `${entry.item.school}（分差 ${diffText(entry.scoreDiff)}）`).join("、")}。`);
  }
  const regionTally = new Map();
  (allRegionCandidates || []).forEach(item => {
    const diff = Number((score - item.referenceLine).toFixed(1));
    const band = bandOfDiff(diff);
    if (!band) return;
    const region = item.region || "区域暂无";
    const tally = regionTally.get(region) || { "冲": 0, "稳": 0, "保": 0 };
    tally[band] += 1;
    regionTally.set(region, tally);
  });
  if (regionTally.size) {
    const regionText = [...regionTally.entries()]
      .sort((a, b) => (b[1]["冲"] + b[1]["稳"] + b[1]["保"]) - (a[1]["冲"] + a[1]["稳"] + a[1]["保"]))
      .slice(0, 6)
      .map(([region, tally]) => `${region} 冲${tally["冲"]}/稳${tally["稳"]}/保${tally["保"]}`)
      .join("；");
    hints.push(`放开全部区域后的分布：${regionText}。勾选对应区域后重新计算即可。`);
  } else {
    hints.push("全部区域都没有落在冲稳保区间的学校：可以调整分数，或切到「历史参考模式」再对比一次。");
  }
  return hints;
}

function renderRecommendations(recommendations, score, weight2026, weight2025, candidates, allRegionCandidates) {
  const controlLine = currentControlLine();
  if (!recommendations.length) {
    const blockedByControlLine = Boolean(controlLine && score <= controlLine.normalized);
    const reason = blockedByControlLine
      ? `当前分数不高于西安普通高中最低录取控制线（${controlLine.source === "manual" ? "2026手动输入" : `按${controlLine.year}口径折算`}为 ${controlLine.normalized} 分），不推荐学校。`
      : "当前分数和筛选条件下暂无符合冲、稳、保区间的推荐学校。";
    const hints = blockedByControlLine ? [] : buildEmptyStateHints(score, candidates, allRegionCandidates);
    recommendGrid.innerHTML = `<article class="recommend-card empty-state">
      <span class="tag 保">提示</span>
      <h2>无推荐学校</h2>
      <div class="reason">${reason}</div>
      ${hints.length ? `<ul class="empty-hint">${hints.map(hint => `<li>${hint}</li>`).join("")}</ul>` : ""}
      <div class="empty-hint-foot">冲：-20 ≤ 分差 &lt; -10；稳：-10 ≤ 分差 ≤ 10；保：10 &lt; 分差 ≤ 30</div>
    </article>`;
    return;
  }
  const groupMeta = {
    "冲": ["冲刺学校", "低于参考线 10-20 分"],
    "稳": ["稳妥学校", "与参考线相差不超过 10 分"],
    "保": ["保底学校", "高于参考线 10-30 分"]
  };
  recommendGrid.innerHTML = ["冲", "稳", "保"].map(type => {
    const group = recommendations.filter(item => item.type === type);
    const [title, note] = groupMeta[type];
    const body = group.length
      ? group.map(({ item, text }) => renderRecommendationCard(type, item, text, score, weight2026, weight2025)).join("")
      : `<div class="recommend-group-empty">当前分数和筛选条件下暂无${title}。</div>`;
    return `<section class="recommend-group type-${type}">
      <div class="recommend-group-head">
        <div>
          <span class="tag ${type}">${type}</span>
          <h2>${title}</h2>
        </div>
        <strong>${group.length} 所</strong>
      </div>
      <p>${note}</p>
      <div class="recommend-list">${body}</div>
    </section>`;
  }).join("");
}

function renderDiagnostics(profiles, weight2026, weight2025, mode) {
  if (mode === "actual2026") {
    const actual = profiles.filter(item => typeof item.line2026Adjusted === "number");
    const comparable = actual.filter(item => typeof item.line2025Adjusted === "number");
    const averageShift = comparable.length
      ? (comparable.reduce((sum, item) => sum + Math.abs(item.line2026Adjusted - item.line2025Adjusted), 0) / comparable.length).toFixed(1)
      : "暂无";
    const withPrediction = actual.filter(item => typeof item.predictionLine === "number");
    const averageBias = withPrediction.length
      ? (withPrediction.reduce((sum, item) => sum + Math.abs(item.predictionLine - item.line2026Adjusted), 0) / withPrediction.length).toFixed(1)
      : "暂无";
    const diagnostics = [
      [actual.length, "2026 有实际线学校", "2026 年统招线已入库的学校数量。"],
      [comparable.length, "可与 2025 折算线对比", "同时有 2026 统招线和 2025 录取线的学校数量。"],
      [averageShift, "2026 较 2025 平均偏移", "|2026统招线 − 2025折算线| 的均值（分）。"],
      [averageBias, "预测线平均偏差", "|2026预测线 − 2026实际线| 的均值（分），仅比较两者都有的学校。"]
    ];
    diagnosticGrid.innerHTML = diagnostics.map(([value, label, note]) => `
      <div class="diagnostic-card">
        <strong>${value}</strong>
        <span>${label}</span>
        <span>${note}</span>
      </div>
    `).join("");
    return;
  }
  const paired = profiles.filter(item => typeof item.line2026Adjusted === "number" && typeof item.line2025Adjusted === "number");
  const stableCount = profiles.filter(item => item.stability === "高").length;
  const mediumCount = profiles.filter(item => item.stability === "中").length;
  const lowCount = profiles.filter(item => item.stability === "低").length;
  const averageSpread = paired.length
    ? (paired.reduce((sum, item) => sum + item.spread, 0) / paired.length).toFixed(1)
    : "暂无";
  const diagnostics = [
    [paired.length, "双年可比学校", "同时有 2026 统招线和 2025 折算线的学校数量。"],
    [averageSpread, "平均两年波动", "|2026统招线 − 2025折算线| 的均值，数值越小，说明两年之间更稳定。"],
    [stableCount, "高稳定学校", "两年波动较小，综合参考线更稳。"],
    [`${mediumCount}/${lowCount}`, "中低稳定学校", "这些学校更适合单独再核实位次或其他公开信息。"]
  ];
  diagnosticGrid.innerHTML = diagnostics.map(([value, label, note]) => `
    <div class="diagnostic-card">
      <strong>${value}</strong>
      <span>${label}</span>
      <span>${note}</span>
    </div>
  `).join("");
}

function renderSummary(auditProfiles) {
  const includedCount = auditProfiles.filter(item => item.included).length;
  const excludedCount = auditProfiles.length - includedCount;
  const diagnostics = [
    [includedCount, "保留学校", "进入城六区推荐池的学校数量。"],
    [excludedCount, "排除学校", "被白名单或人工规则排除的学校数量。"],
    [EXCLUDED_SCHOOLS.size, "人工排除", "明确属于单独招生单元的学校。"],
    [ALLOWED_SCHOOLS.size, "白名单别名", "官方逐校招生计划生成的可匹配名称数。"]
  ];
  summaryGrid.innerHTML = diagnostics.map(([value, label, note]) => `
    <div class="diagnostic-card">
      <strong>${value}</strong>
      <span>${label}</span>
      <span>${note}</span>
    </div>
  `).join("");
  excludedPills.innerHTML = [...EXCLUDED_SCHOOLS].map(item => `<span>${item}</span>`).join("");
}

function renderTable(auditProfiles, score) {
  const includedCount = auditProfiles.filter(item => item.included).length;
  schoolCount.textContent = `共 ${auditProfiles.length} 所，保留 ${includedCount} 所`;
  schoolRows.innerHTML = auditProfiles.map(item => {
    const diff = item.referenceLine === null ? null : score - item.referenceLine;
    const predictionText = item.predictionLine
      ? `${formatScore(item.predictionLine)}${item.predictionSourceSchool && item.predictionSourceSchool !== item.school ? `（源表：${item.predictionSourceSchool}）` : ""}`
      : "暂无";
    return `<tr>
      <td>${item.school}</td>
      <td class="${item.included ? "status-included" : "status-excluded"}">${item.included ? "保留" : "排除"}</td>
      <td>${item.predictionIssue || item.reason}</td>
      <td>${item.matchedAlias}</td>
      <td>${item.line2026Adjusted ? formatScore(item.line2026Adjusted) : "暂无"}</td>
      <td>${item.line2025Adjusted ? `${item.line2025Adjusted}（原${item.line2025}）` : "暂无"}</td>
      <td>${item.line2024Adjusted ? `${item.line2024Adjusted}（原${item.line2024Raw}）` : "暂无"}</td>
      <td>${predictionText}</td>
      <td>${item.referenceLine === null ? "暂无" : formatScore(item.referenceLine)}</td>
      <td class="${diff === null ? "" : (diff >= 0 ? "positive" : "negative")}">${diff === null ? "暂无" : `${diff >= 0 ? "+" : ""}${diff.toFixed(1)}`}</td>
    </tr>`;
  }).join("");
}

function loadHistory() {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory(items) {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, HISTORY_LIMIT)));
  } catch {
    // Local storage can be unavailable in some file:// contexts.
  }
}

function renderHistory() {
  const history = loadHistory();
  if (!history.length) {
    historyRows.innerHTML = `<tr><td colspan="6">暂无验证记录</td></tr>`;
    return;
  }
  historyRows.innerHTML = history.map(item => `
    <tr>
      <td>${formatDateTime(item.createdAt)}</td>
      <td>${formatScore(item.score)}</td>
      <td>${item.weight2026 !== undefined ? `2026 ${item.weight2026}% / 2025 ${item.weight2025}%` : `旧口径 2025 ${item.weight2025}% / 2024 ${item.weight2024}%`}</td>
      <td>${item.recommendations?.chong || "暂无"}</td>
      <td>${item.recommendations?.wen || "暂无"}</td>
      <td>${item.recommendations?.bao || "暂无"}</td>
    </tr>
  `).join("");
}

function recordCase(score, recommendations, weight2026, weight2025) {
  const history = loadHistory();
  history.unshift({
    createdAt: new Date().toISOString(),
    score: Number(score.toFixed(1)),
    weight2026: Math.round(weight2026 * 100),
    weight2025: Math.round(weight2025 * 100),
    recommendations: {
      chong: recommendations.find(item => item.type === "冲")?.item?.school || "",
      wen: recommendations.find(item => item.type === "稳")?.item?.school || "",
      bao: recommendations.find(item => item.type === "保")?.item?.school || ""
    }
  });
  saveHistory(history);
  renderHistory();
}

function update() {
  const score = Number(scoreInput.value);
  const weight2026 = Number(weightInput.value) / 100;
  const weight2025 = Number((1 - weight2026).toFixed(2));
  const mode = modeInput.value;
  const scope = scopeInput.value;
  const regions = selectedRegions();
  renderWeightReadout(weight2026, weight2025);
  const auditProfiles = buildAuditProfiles(weight2026, weight2025);
  const historyProfilesAllRegions = buildProfiles(weight2026, weight2025);
  const historyProfiles = historyProfilesAllRegions.filter(item => isWithinRegion(item, regions));
  const predictionProfiles = buildPredictionProfiles(scope, regions, auditProfiles);
  const predictionProfilesAllRegions = buildPredictionProfiles(scope, PREDICTION_REGIONS, auditProfiles);
  const actualProfiles = buildActualProfiles(scope, regions, auditProfiles);
  const actualProfilesAllRegions = buildActualProfiles(scope, PREDICTION_REGIONS, auditProfiles);
  let recommendationProfiles;
  let recommendationProfilesAllRegions;
  let tableProfiles;
  if (mode === "prediction") {
    recommendationProfiles = predictionProfiles;
    recommendationProfilesAllRegions = predictionProfilesAllRegions;
    tableProfiles = predictionProfiles;
  } else if (mode === "actual2026") {
    recommendationProfiles = actualProfiles;
    recommendationProfilesAllRegions = actualProfilesAllRegions;
    tableProfiles = actualProfiles;
  } else {
    recommendationProfiles = historyProfiles;
    recommendationProfilesAllRegions = historyProfilesAllRegions;
    tableProfiles = auditProfiles
      .filter(item => isWithinScope(item, scope))
      .filter(item => isWithinRegion(item, regions));
  }
  const recommendations = pickRecommendations(score, recommendationProfiles);
  if (document.documentElement && document.documentElement.dataset) {
    document.documentElement.dataset.mode = mode;
  }
  renderContext(score, weight2026, weight2025, mode, scope, regions);
  renderDiagnostics(recommendationProfiles, weight2026, weight2025, mode);
  renderSummary(tableProfiles);
  renderRecommendations(recommendations, score, weight2026, weight2025, recommendationProfiles, recommendationProfilesAllRegions);
  renderTable(tableProfiles, score);
  markUpdated(contextStrip, recommendGrid, diagnosticGrid, summaryGrid);
  return { score, weight2026, weight2025, mode, scope, regions, recommendations };
}

scoreInput.addEventListener("input", update);
scoreInput.addEventListener("blur", () => {
  const score = Number(scoreInput.value);
  if (!Number.isNaN(score)) scoreInput.value = formatScore(score);
});
weightInput.addEventListener("input", update);
modeInput.addEventListener("change", update);
scopeInput.addEventListener("change", update);
controlLineInput.addEventListener("input", () => {
  const value = Number(controlLineInput.value);
  if (!Number.isNaN(value) && value > 0) {
    window.localStorage.setItem(CONTROL_LINE_KEY, String(Number(value.toFixed(1))));
  } else {
    window.localStorage.removeItem(CONTROL_LINE_KEY);
  }
  update();
});
controlLineInput.addEventListener("blur", () => {
  const value = Number(controlLineInput.value);
  if (!Number.isNaN(value) && value > 0) controlLineInput.value = formatScore(value);
});
document.getElementById("scoreForm").addEventListener("submit", event => {
  event.preventDefault();
  update();
});

saveCaseBtn.addEventListener("click", () => {
  const state = update();
  recordCase(state.score, state.recommendations, state.weight2026, state.weight2025);
});

clearHistoryBtn.addEventListener("click", () => {
  if (!window.confirm("清空本地验证记录？")) return;
  window.localStorage.removeItem(HISTORY_KEY);
  renderHistory();
});

const baseProfiles = buildBaseProfiles();
renderRegionFilter();
scoreInput.max = String(SCORE_SCALE_2026);
controlLineInput.max = String(SCORE_SCALE_2026);
controlLineInput.value = window.localStorage.getItem(CONTROL_LINE_KEY) || "";
renderHistory();
renderDataVersion();
update();
