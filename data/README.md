# Data Layer

把各省当年的招生计划和真实投档位次放到这里即可。

推荐文件结构：

- `data/provinces/default.json`
- `data/provinces/山东.json`
- `data/provinces/浙江.json`

每个文件的基本格式：

```json
{
  "province": "山东",
  "sourceLabel": "山东省招生数据",
  "schools": [
    {
      "school": "山东大学",
      "city": "济南",
      "level": "985 / 双一流",
      "rank": 1200,
      "majors": ["计算机", "金融"],
      "strength": 90,
      "history": [
        { "year": 2025, "plan": 3200, "actual": 3198, "minRank": 1180 },
        { "year": 2024, "plan": 3150, "actual": 3146, "minRank": 1216 }
      ]
    }
  ]
}
```

字段含义：

- `plan`: 当年计划招生人数
- `actual`: 当年实际录取人数
- `minRank`: 当年最终最低录取位次

页面会先读取你选中的省份文件，读不到时自动回退到 `default.json`。

### 2026 年接入说明（2026-12-30 更新）

- 已新增 6 个带 2026 最低位次的省文件：`安徽.json`、`广东.json`、`贵州.json`、`河南.json`、`山东.json`、`浙江.json`（来源：`github.com/secnotes/gaokao` 投档线聚合 + 教育部 2026 名单校名核验，详见 `admissions-2026/README.md`）。
- 新增可选字段：`rankYear`（rank 对应年份，缺 2026 位次时回退 2025）、`minScore`、`schoolProvince`、`inMoeList`、`tags`；`history[].plan / actual` 可为 `null`（页面显示「未公布」），`history[].minScore` 可选。
- 页面支持深链：`gaokao.html?province=安徽&rank=30000`。

### 2026 三源交叉验证同步（2026-12-30 更新）

- `scripts/sync-verified-2026.mjs` 把「开源投档线 × 教育部 2026 名单 × 高校官网分省分专业统计表」的交叉验证结果写入 6 个省文件（可重跑，幂等）：
  - 每所命中官网统计表的学校新增 `verification = { moeListed, official: { url, title, rows, majors, plan, admitted, minScore, minRank, scoreDiff, consistent, rankDiff } }`；
  - 开源数据缺失的 `history[2026].plan / actual / minScore / minRank` 用官网统计表补全（如安徽中医药大学 `actual=3263`、蚌埠医科大学 `plan=2665`、山东若干校 `minScore`）；
  - 省文件顶层 `sourceLabel` 统一为「2026 三源交叉验证（开源投档线 × 教育部名单 × 高校官网统计表）」，并写入 `verification` 汇总。
- 页面规则：有真实省文件时只展示该省真实数据，不再混入 `default.json` 的 20 所示范校；没有 2026 位次的省份（含陕西）回退示范数据，并明确显示「示范数据（暂无×× 2026 投档位次）」。
- 志愿领航每次展示 **10 个优先推荐方案**（`app.js` 中 `MAX_RECOMMENDATIONS = 10`），命中官网统计表的卡片显示「✓ 官网统计表核验」行。
