import test from "node:test"
import assert from "node:assert/strict"
import { normalizeExtraStats, normalizeFreeReview } from "../plugins/melete/free-review.mjs"

test("chatgpt free-review normalizes optional extraStats safely and caps at 6", () => {
  assert.deepEqual(normalizeExtraStats(null), [])
  const out = normalizeFreeReview({
    title: "延伸统计测试",
    cards: [{ type: "stamp", text: "仅仅是研究，不要开始删", note: "提前把不可逆操作的闸拉下来。" }],
    extraStats: [
      { id: "expensive", title: "年度最贵的一句话", source: "local", metric: "18 字 · 142 次", summary: "短指令完成全量盘点。" },
      { id: "empty", title: "空条目" },
    ],
  })
  assert.equal(out.extraStats.length, 1)
  assert.equal(out.extraStats[0].source, "local")
})
