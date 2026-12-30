/* 西安市城六区高中校验台 · 逻辑
   只依赖 xian-highschool-data.js；口令以「校验」为主：
   保留/排除判定 → 综合参考线 → 冲稳保分档，全部实时可复核。 */
const auditData = window.XIAN_HIGH_SCHOOL_DATA || {};
const AUDIT_SCORE_SCALE_2026 = 640;
const AUDIT_SCORE_SCALE_2025 = 820;
const AUDIT_SCORE_SCALE_2024 = 700;

const auditForm = document.getElementById("auditForm");
const auditScoreInput = document.getElementById("scoreInput");
const auditKeywordInput = document.getElementById("keywordInput");
const auditStatusFilter = document.getElementById("statusFilter");
const auditWeightInput = document.getElementById("weightInput");
const auditWeightReadout = document.getElementById("weightReadout");
const auditSummaryGrid = document.getElementById("summaryGrid");
const auditRecommendGrid = document.getElementById("recommendGrid");
const auditExcludedPills = document.getElementById("excludedPills");
const auditRows = document.getElementById("auditRows");
const auditCount = document.getElementById("auditCount");

const AUDIT_BAND_RANGES = {
  "冲": "分差 -20 ≤ 输入分-参考线 < -10",
  "稳": "分差 -10 ≤ 输入分-参考线 ≤ 10",
  "保": "分差 10 < 输入分-参考线 ≤ 30"
};

const AUDIT_EXCLUDED_SCHOOLS = new Set([
  "西安市长安区第一中学",
  "长安区第一中学",
  "长安二中",
  "临潼中学"
].map(normalizeExcludedName));

const AUDIT_ALLOWED_SCHOOLS = new Set(
  (auditData.schoolPlans || [])
    .flatMap(item => schoolAliases(item["学校名称"] || item.school))
    .filter(Boolean)
);

function normalizeExcludedName(value) {
  return String(value || "")
    .replace(/\s+/g, "")
    .trim();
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

function auditInclusionMeta(school) {
  const normalizedExcludedSchool = normalizeExcludedName(school);
  if (AUDIT_EXCLUDED_SCHOOLS.has(normalizedExcludedSchool)) {
    return {
      included: false,
      reason: "单独招生学校，人工排除",
      matchedAlias: "人工排除"
    };
  }
  const matchedAlias = schoolAliases(school).find(alias => AUDIT_ALLOWED_SCHOOLS.has(alias));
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

function auditNormalizeLine(record) {
  if (record.year === 2025) return Number((record.line / AUDIT_SCORE_SCALE_2025 * AUDIT_SCORE_SCALE_2026).toFixed(1));
  if (record.year === 2024) return Number((record.line / AUDIT_SCORE_SCALE_2024 * AUDIT_SCORE_SCALE_2026).toFixed(1));
  return Number(record.line);
}

function auditFormatScore(value) {
  const parsed = Number(value);
  if (Number.isNaN(parsed)) return "暂无";
  return parsed.toFixed(1);
}

function auditBandOfDiff(diff) {
  if (diff >= -20 && diff < -10) return "冲";
  if (diff >= -10 && diff <= 10) return "稳";
  if (diff > 10 && diff <= 30) return "保";
  return "";
}

function buildAuditProfiles(weight2026, weight2025) {
  const bySchool = new Map();
  (auditData.records || []).forEach(record => {
    const current = bySchool.get(record.school) || {
      school: record.school,
      line2026Adjusted: null,
      line2025: null,
      line2025Adjusted: null,
      line2024Raw: null,
      line2024Adjusted: null
    };
    if (record.year === 2026) {
      current.line2026Adjusted = auditNormalizeLine(record);
      current.shunyanLine2026 = typeof record.shunyanLine === "number" ? record.shunyanLine : null;
      if (record.batch) current.batch2026 = record.batch;
      if (record.region) current.region = record.region;
    }
    if (record.year === 2025) {
      current.line2025 = Number(record.line);
      current.line2025Adjusted = auditNormalizeLine(record);
    }
    if (record.year === 2024) {
      current.line2024Raw = Number(record.line);
      current.line2024Adjusted = auditNormalizeLine(record);
    }
    bySchool.set(record.school, current);
  });
  (auditData.predictionRecords || []).forEach(record => {
    const current = bySchool.get(record.school) || {
      school: record.school,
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
    const meta = auditInclusionMeta(item.school);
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

function readAuditInputs() {
  const score = Number(auditScoreInput.value);
  const weight2026 = Number(auditWeightInput.value) / 100;
  const weight2025 = Number((1 - weight2026).toFixed(2));
  const keyword = (auditKeywordInput.value || "").trim().toLowerCase();
  const status = auditStatusFilter.value;
  return {
    score: Number.isNaN(score) ? null : score,
    weight2026,
    weight2025,
    keyword,
    status
  };
}

function renderAuditSummary(profiles, weight2026, weight2025) {
  const includedCount = profiles.filter(item => item.included).length;
  const excludedCount = profiles.length - includedCount;
  const cards = [
    ["640", "2026 总分", "2026 中考满分 640 分，2025 按 820、2024 按 700 折算到 640 口径"],
    [`2026 ${Math.round(weight2026 * 100)}% / 2025 ${Math.round(weight2025 * 100)}%`, "当前权重", "综合参考线 = 2026 统招线 × 权重 + 2025 折算线 × 权重（2026 为主、2025 为辅）"],
    [includedCount, "保留学校", "命中官方逐校招生计划白名单，进入推荐池"],
    [excludedCount, "排除学校", "未命中白名单或命中人工排除规则"],
    [profiles.filter(item => typeof item.line2026Adjusted === "number").length, "2026 实际线", "2026 城六区统招线已入库的学校数（第三方汇总，官方未公开逐校线）"],
    [AUDIT_EXCLUDED_SCHOOLS.size, "人工排除", "单独招生单元，不参与城六区推荐"],
    [AUDIT_ALLOWED_SCHOOLS.size, "白名单别名", "由官方逐校招生计划生成的可匹配名称数"]
  ];
  auditSummaryGrid.innerHTML = cards.map(([value, label, note]) => `
    <div class="summary-card">
      <strong>${value}</strong>
      <span class="summary-label">${label}</span>
      <span class="summary-note">${note}</span>
    </div>
  `).join("");
}

function renderAuditPills() {
  auditExcludedPills.innerHTML = [...AUDIT_EXCLUDED_SCHOOLS].map(item => `<span>${item}</span>`).join("");
}

function renderAuditRecommendations(profiles, score) {
  if (score === null) {
    auditRecommendGrid.innerHTML = `<p class="audit-empty">请先在「2026 中考总分」中输入分数。</p>`;
    return;
  }
  const groups = { "冲": [], "稳": [], "保": [] };
  profiles
    .filter(item => item.included && typeof item.referenceLine === "number")
    .forEach(item => {
      const diff = Number((score - item.referenceLine).toFixed(1));
      const band = auditBandOfDiff(diff);
      if (!band) return;
      groups[band].push({ ...item, scoreDiff: diff });
    });

  const meta = {
    "冲": ["冲刺学校", "低于参考线 10-20 分"],
    "稳": ["稳妥学校", "与参考线相差不超过 10 分"],
    "保": ["保底学校", "高于参考线 10-30 分"]
  };

  auditRecommendGrid.innerHTML = ["冲", "稳", "保"].map(type => {
    const items = groups[type].sort((a, b) => a.scoreDiff - b.scoreDiff);
    const [title, note] = meta[type];
    const body = items.length
      ? items.map(item => `
        <article class="audit-card type-${type}">
          <div class="audit-card-head">
            <h3>${item.school}</h3>
            <strong class="${item.scoreDiff >= 0 ? "positive" : "negative"}">${item.scoreDiff >= 0 ? "+" : ""}${item.scoreDiff.toFixed(1)}</strong>
          </div>
          <p>${item.region || "区域暂无"} · 综合参考线 ${auditFormatScore(item.referenceLine)}</p>
        </article>`).join("")
      : `<p class="audit-empty">当前分数下暂无${title}。</p>`;
    return `<section class="audit-group type-${type}">
      <div class="audit-group-head">
        <div><span class="tag ${type}">${type}</span><strong>${title}</strong></div>
        <em>${items.length} 所</em>
      </div>
      <p class="audit-group-note">${note} · ${AUDIT_BAND_RANGES[type]}</p>
      <div class="audit-group-list">${body}</div>
    </section>`;
  }).join("");
}

function renderAuditTable(profiles, score) {
  const { keyword, status } = readAuditInputs();
  const filtered = profiles.filter(item => {
    if (status === "included" && !item.included) return false;
    if (status === "excluded" && item.included) return false;
    if (!keyword) return true;
    const haystack = [
      item.school,
      item.reason,
      item.matchedAlias,
      item.region || "",
      item.predictionSourceSchool || "",
      item.predictionIssue || ""
    ].join(" ").toLowerCase();
    return haystack.includes(keyword);
  });

  const includedCount = profiles.filter(item => item.included).length;
  auditCount.textContent = `共 ${profiles.length} 所，保留 ${includedCount} 所 · 当前显示 ${filtered.length} 所`;

  if (!filtered.length) {
    auditRows.innerHTML = `<tr><td colspan="9" class="audit-empty-cell">没有匹配的学校，试试清空关键词或切换保留状态。</td></tr>`;
    return;
  }

  auditRows.innerHTML = filtered.map(item => {
    const diff = score === null || item.referenceLine === null
      ? null
      : Number((score - item.referenceLine).toFixed(1));
    return `<tr>
      <td>${item.school}</td>
      <td class="${item.included ? "status-included" : "status-excluded"}">${item.included ? "保留" : "排除"}</td>
      <td>${item.predictionIssue || item.reason}</td>
      <td>${item.matchedAlias}</td>
      <td>${typeof item.line2026Adjusted === "number" ? auditFormatScore(item.line2026Adjusted) : "暂无"}</td>
      <td>${item.line2025Adjusted ? `${item.line2025Adjusted}（原 ${item.line2025}）` : "暂无"}</td>
      <td>${item.line2024Adjusted ? `${item.line2024Adjusted}（原 ${item.line2024Raw}）` : "暂无"}</td>
      <td>${item.referenceLine === null ? "暂无" : auditFormatScore(item.referenceLine)}</td>
      <td class="${diff === null ? "" : (diff >= 0 ? "positive" : "negative")}">${diff === null ? "暂无" : `${diff >= 0 ? "+" : ""}${diff.toFixed(1)}`}</td>
    </tr>`;
  }).join("");
}

function auditUpdate() {
  const { score, weight2026, weight2025 } = readAuditInputs();
  auditWeightReadout.textContent = `2026 ${Math.round(weight2026 * 100)}% / 2025 ${Math.round(weight2025 * 100)}%`;
  const profiles = buildAuditProfiles(weight2026, weight2025);
  renderAuditSummary(profiles, weight2026, weight2025);
  renderAuditRecommendations(profiles, score);
  renderAuditTable(profiles, score);
}

auditForm.addEventListener("submit", event => {
  event.preventDefault();
  auditUpdate();
});
auditScoreInput.addEventListener("input", auditUpdate);
auditKeywordInput.addEventListener("input", auditUpdate);
auditStatusFilter.addEventListener("change", auditUpdate);
auditWeightInput.addEventListener("input", auditUpdate);

renderAuditPills();
auditScoreInput.max = String(AUDIT_SCORE_SCALE_2026);
auditUpdate();
