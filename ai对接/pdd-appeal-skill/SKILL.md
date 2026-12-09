---
name: pdd-appeal
description: 拼多多售后申诉工作台（ego lite 浏览器底座，零额外运行时；旧的 CDP/Edge 通道仅作排障参考）。覆盖运费申诉、货款/仅退款、负向体验3元扣款、服务违规四类：分页扫描申诉列表，批量开详情取证并截图留存，按「固定原因是否仍有可如实陈述的争议空间」逐单判定，从 91 条话术库选文并填表，经用户授权数量后提交，全程账本防重复与超额度。当用户提到拼多多售后申诉、运费申诉、货款申诉、仅退款申诉、扣款申诉、负向体验、申诉台、跑申诉、批量申诉时使用。不处理评价举报与商品下架申诉。
version: 1.0.0
user-invocable: true
---

# 拼多多售后申诉工作台

用 **ego lite** 里**已登录**的拼多多商家后台完成申诉：扫列表 → 取证 → 判定 → 写文案 → 填表 →（授权后）提交 → 记账。

浏览器通道统一为 **ego lite**：每家店是一个独立 Space，按 `Profile 名 + 页面店铺名` 双重核对，不再依赖调试端口。

底座是 `scripts/ego.cjs`，子命令与原 cdp.cjs 对齐：`tabs / eval / nav / shot / click / upload / frames`。

**迁移状态（诚实标注，勿混用）**：

| 脚本 | 状态 |
|---|---|
| `ego.cjs` | ✅ ego 底座，已实测 `tabs` / `eval` / `frames` |
| `which-shop.cjs` | ✅ ego 版，已实测列出 6 家店并校验 spaceId↔店名 |
| `close.cjs` / `grab.cjs` / `probe.cjs` | ✅ ego 版，**已实测**：`close` 返 CLOSED；`grab` 抓到详情正文+整页截图；`probe` 读到「最多可申诉 46.90 元 / 货款申诉」 |
| `reasons.cjs` | ✅ ego 版，**已实测**：读到 VERDICT=失败 + 驳回理由 + 原因「凭证不足」+ 金额 19.00 元 |
| `neg-list.cjs` | ✅ ego 版，**已实测**：负向申诉页 dump 5 行 + 统计（可申诉次数不限 / 近30天成功 17 次 60 元） |
| `rec-dump.cjs` | ✅ ego 版，**已实测**：申诉记录 59 条全量 dump，每页 50，状态/申诉项分布正确 |
| `rec-detail.cjs` | ✅ ego 版，**已实测**：ROW + 申诉描述全文 + 5 张凭证图 URL |
| `neg-fetch.cjs` | ✅ ego 版，**已实测**：12 条负向工单（状态/金额/申诉原因/凭证图） |
| `formstate.cjs` | ✅ ego 版，**已实测**：表单自检结构正常（原因/字数/凭证数/金额/提交按钮） |
| `fill-neg.cjs` | ✅ ego 版，**已实测提交成功 5 单**（含紧急单弹窗形态）；已内置提交前断言：原因白名单 + 凭证数>0，不满足直接 abort |
| `freight.cjs` | ✅ ego 版，**已实测**：运费申诉填好（原因两级已选 / 0.45 元 / 描述 74 字），停在提交前 |
| `neg-claimable.cjs` | ✅ 新增：从列表行 React 实例挖 orderSn+ticketSn，并从接口补 spec/goodsName/canAppeal/截止时间 |
| `pick-report.cjs` | ✅ 仅换读数通道，**已实测**：本地模式正确匹配「兔小贝山茶花 → 拉拉裤.jpg」 |
| `cap-note.cjs` | ✅ ego 版，语法通过，待有「备注详情」页实测 |
| `focus-window.cjs` | — 废弃：ego 无「窗口置前」概念，无需迁移 |
| `reply.cjs` / `gen-report.cjs` / `run.cjs` | — 纯本地逻辑，不涉浏览器，无需迁移 |
| `fill.cjs` / `submit.cjs` / `review.cjs` | ⬜ 仍 CDP 实现（普通申诉填表 / 提交 / 复议），迁 ego 前不要在多店并行场景使用 |

**素材与环境现状（2026-12-06 核查，别当成已解决）**：
1. **两套素材是互补的，不是副本**。桌面 `B 检测报告` 有 31 个目录 / 172 个文件（最新 11-16）；U 盘 `E://ai对接//报告素材//B 检测报告` 有 29 个目录 / 146 个文件（最新 10-01）。
   桌面独有 9 个（南极人云丝柔丝滑、然好山茶润语、好舒护 系列、臻艾植日安裤、苏菲润超舒适安心裤、超舒睡安心裤、BBT 粉底液/蔓越莓…）；U 盘独有 7 个（小小酥、好舒护、然好星空棉超舒睡安心裤、然好超舒睡 420、BBT 蔓越莓、A 000通用 进货凭证…）。
   `pick-report.cjs` 已改为**多 root 并集查找**（原来是「取第一个存在的 root」，技能装在 C 盘时 `{DRIVE}` 会解析成 `C://ai对接//…` 不存在，导致永远回退桌面、U 盘那份选不到）。
2. **品牌映射曾严重缺失**：原 `brands` 只有 19 条，没有 小小酥 / 苏菲润 / 臻艾 / 超舒睡 / 南极人云丝柔丝滑 / 好舒护 / 植物空间 / 然好汉方 / 然好无感绵柔卫生巾 / 氧气小森林安睡裤 / BBT 系列，实测直接 `ok:false 未匹配到明确品牌`，只能退化成无报告模板。现已补到 32 条。
3. **目录名不统一**：桌面叫 `A 然好山茶润语`，U 盘叫 `A 然好 山茶语润`（词序/空格不同）。`brands` 已支持 `dirAlt` 多别名。
4. **部分目录文件名不规范**，脚本只能列候选、不能猜：
   - `B 苏菲润超舒适安心裤` = `1.png/2.png/3.png`
   - `B 臻艾植日安裤` = 按规格命名（`18片 M-L.jpg`）
   - `B 超舒睡安心裤` = `然好安睡裤.jpg`
   - `B 好舒护 系列` / `BBT 蔓越莓卫生巾` = 只有子目录
   遇到这些必须 `view_image` 开图确认，不要凭文件名硬选。
5. **同一品牌多处别名**：`B 小小酥` 下只有 `苏菲润超舒适安心裤` 子目录，文件与桌面 `B 苏菲润超舒适安心裤` 完全一致 —— **小小酥 = 苏菲润**，已按此映射。
6. **`fill.cjs` / `submit.cjs` / `review.cjs` 仍是 CDP 实现**，多店并行时不要用。

**页面卫生（用户 2026-12-06 明确要求）**：每单做完必须关掉自己开的页，否则 tab 堆积占内存。
`fill-neg.cjs --submit` 已内置：提交后自动关闭本轮新开的 `negativeExperience` 页（未提交则保留供人工核对）。
手工排查时也要随手 `page.close()`，别把详情页/表单页留在浏览器里。

**紧急单的 UI 差异（2026-12-06 实测，两种形态都不同）**：
1. **按钮**：非紧急单是实心蓝 `<button>`；紧急单（剩余 < 1 天）是蓝字链接 `<a data-testid="beast-core-button-link">`，无 href / 无 `__reactProps` / 无 onClick，真实点击、JS click、CDP 坐标派发、fiber onClick **全部无效**（平台前端 bug）。需用户手点。
2. **表单**：非紧急单跳**新标签页** `/orders/appeals/negativeExperience`；**紧急单是页面内「发起申诉」弹窗**，永远不会有新 tab —— 所以 `fill-neg` 的 tab 差集逻辑对它不适用。
3. **弹窗表单是两步**：先选「申诉原因」单选（radio 是零尺寸，必须点 `label`）→ 选完才出现「申诉说明」textarea 和「申诉凭证」上传框（3 个 file input，取 accept 含 `.jpg` 那个）。
4. **没有申诉金额输入框**（金额固定为补偿金额）。
5. **提交后还有二次确认**：弹出「确认并提交 / 不是以上情况」，必须再点「确认并提交」才算提交完成。
6. **提交成功判据**：接口 `POST /api/colombo/tuju/detail` 返回 `canAppeal:false` + `appealStatus:3` + `appealCloseTime` 清空；页面处理状态变「已申诉」。
7. **凭证一次只能传 1 张**：`setInputFiles` 传多个只生效第一个，需逐张调用。
8. 弹窗内的 `data-ego-*` 标记会在重新渲染后丢失，每步都要重新标记。

**负向申诉的正确入口（2026-12-06 实测，别走错）**：
负向表单页 `/orders/appeals/negativeExperience` 只带 URL 参数打开时，**问题类型为空、补偿金额显示 0.00 元**（页面靠 router state 取工单）。必须走：
`/aftersales/customer_complain_appeal/detail?ticketSn=<ticketSn>` → 点「**我要申诉**」→ 新开的表单页才有完整数据（3.00 元等）。
ticketSn 不在行文本、也不在「查看详情」链接里，用 `neg-claimable.cjs` 从 tr 的 React 内部实例挖。

旧版全部留在 `scripts/legacy/`（`*-cdp.cjs`），只作排障。开工前先读包根目录 `00-新会话恢复入口.md`。旧 CDP 细节见 `references/edge.md`，仅作历史参考。

## 六条铁律

1. **原因按事实选，「其他」可选**：运费申诉优先走 `退货运费 / 消费者无理由退货，退货运费不应商家承担`，但事实不符时**可以选「其他 / 非以上申诉原因」**并在描述写清。**唯一禁用的是带「商品有问题」字样的选项**（见第 6 条，四类申诉通用）。
2. **门槛是「有争议空间就提」**：不要求先证明商家无责，不设高把握门槛，不编造成功率。判定细则见 `references/judge.md`。
3. **没看清不等于不存在**：「申请单未附图」只说明当前材料未见该图，不能写成「商品没有质量问题」。
4. **默认只填不提交**：用户给出数量（"这次提 3 条"）才算授权；没有授权就填好表、截图给用户，**停在提交按钮前，由用户点**。
5. **结果不明就停**：点了提交但没看到「申诉提交成功」，记 `unknown`，先去平台申诉记录核对，**不重试、不连点**。
6. **不得承认商品有问题（四类通用）**：任何申诉的原因都**可以选「其他」**（事实撑不起具体项时），把理由写进描述；**唯一禁选的是带「商品有问题」字样的选项**。运费/货款/极速退款/负向体验都适用。

## 当前补充红线（覆盖旧案例）

- 负向申诉禁用“买家已退款所以不应再补偿”的论点；退款与体验补偿不冲突。
- 凭证与诉求同源：主张商品无质量问题必须上传同品牌同品类报告；无报告改走其他事实模板，通用进货凭证/订单截图不得冒充质量证明。
- **品类以订单规格为准，标题只兜底**：跑 `pick-report.cjs --spec "<规格>"`；纸尿裤 ≠ 拉拉裤，**一体裤算拉拉裤**。标题是堆词模板（「…纸尿裤…一体式拉拉裤…」），按标题判会成批传错。
- **说「消费者误解」就必须有聊天记录佐证**，描述里不许写没有后台依据的推测句（如「消费者未再反馈问题」）。
- **页面卫生**：每单做完关掉自己开的页，否则 tab 堆积占内存。`fill-neg --submit` 已内置自动关。
- 负向原因与凭证以包内 `references/experience.md` 为最新补充（已随技能打包，不依赖 U 盘）；凭证原图仍在 U 盘 `报告素材/`，只在选凭证时需插盘。旧话术“商品有问题…”“不传检测报告”“重复补偿”仅作历史案例，不执行。
- 恢复沿用原 run 目录账本；发生上下文压缩后老会话停写，新会话按 `00-新会话恢复入口.md` 从磁盘恢复。

## 工作流

> 下面 `$S` 指本技能目录下的 `scripts`（用技能所在目录拼，不要写死盘符）。

### 0. 开跑前自检（多店防串台，必做）

ego lite 里每家店是独立 Space，不像 CDP 端口那样会串台，但仍要**先确认店铺与 Space 对得上**：

```powershell
node "$S\ego.cjs" tabs                              # 列出所有 Space 及其 tab
node "$S\which-shop.cjs"                            # 列出已登录拼多多后台的店铺
node "$S\which-shop.cjs" --expect 金佰康 --space 8    # 断言 Space 8 确实是金佰康
```

看 `ok` / `login` / `matched`：没登录、找不到店铺、或 `--space` 与店名不匹配就停下核实，**不要带着错的 Space 开始操作**。

### 1. 建批次

```powershell
$S = "<本技能目录>\scripts"
node "$S\run.cjs" init --run .\appeal\2026-11-16-运费 --quota 0 --note "运费申诉 第一批"
```

`--quota 0` = 只扫不提。用户给了数量再 `init --quota N`（新批次新建目录，别改老目录的 quota）。

### 2. 扫列表

打开申诉列表 `https://mms.pinduoduo.com/orders/appeals/aftersale/order?from=list`。默认在「可申诉订单 → 维权申诉」页签。

走 CDP 时一次 `eval` 就能读全表格（每行 `td` 依次是：订单号 / 订单信息 / 发货状态 / 实收金额 / 退款金额 / 退款时间 / 申诉项 / 申诉倒计时 / 操作按钮）：

```powershell
$js = @'
(function(){
  const rows=[];
  document.querySelectorAll('tr').forEach(tr=>{
    const t=Array.from(tr.querySelectorAll('td')).map(td=>td.innerText.replace(/\s+/g,' ').trim());
    if(t.length>3) rows.push(JSON.stringify({order:t[1],refund:t[5],rt:t[6],item:t[7],cd:t[8]}));
  });
  return rows.join('\n');
})()
'@
node "$S\ego.cjs" eval @active $js --space <spaceId>
```

分页在底部 `[data-testid="beast-core-pagination"]`，页码 li 按文字点；**点之前必须 `scrollIntoView`**，否则坐标在视口外点不到。每次翻页后轮询等渲染，别只 sleep 一次。

把每页读到的东西整理成数组写进 `records.json`：

```json
[{"order":"ORD-XXXX-XXXXXX","product":"全包臀拉拉裤3XL","refund":"99.5","refund_time":"2026-11-15 10:20","appeal":"运费","countdown":"23小时","page":1}]
```

```powershell
node "$S\run.cjs" records --run <dir> --file .\records.json
node "$S\run.cjs" list    --run <dir>
```

按 `订单号|退款时间|申诉项` 去重 —— 同一订单可以有多次独立退款事件，别只按订单号去重。有售后编号时优先用售后编号做区分。

**第一次跑某一类申诉时**：先确认入口页签真实存在（实测列表页只有维权/订单赔偿/极速退款/极速换货四类），再把「申诉原因」下拉点开截图，让用户确认选项文案后再选。不要凭历史经验直接选。

### 3. 取证（一次一组，通常 5 单）

逐单：点「售后详情」→ 读商品规格、件数、退款金额、售后编号 → 截聊天/申请单 → 关详情回列表。

- 详情页会开新标签，操作后先 `node "$S\ego.cjs" tabs` 看目标 tab，再用 `--space` 或标题关键字定位后读和截。
- 聊天超过 6 张图或区块过长，记 `needs_review`，先收集同组其他单，再回来补截关键区间。
- **必须 `view_image` 看过图**再下结论。`images_reviewed: true` 不是盖章。

### 4. 判定

读 `references/judge.md`，按类型核对 `references/types.md`，逐单给结论：

- 提：写 `decision.json`（见下）
- 跳过：`node "$S\run.cjs" skip --run <dir> --key <key> --note "为何已无争议空间"`
- 待补查：`... skip --pending --note "哪份材料没看清"`

商品与已知问题（同款投诉、抽检、整改）的关系写进 `merchant_issue_check`，三种状态如实填，**不许为了好过而填 `clear`**。

### 5. 写文案

从 `references/reply-library.json` 按 `appealType` + `scene` 检索，改写规则见 `references/library.md`。凭证从 `references/evidence.md` 的素材库取，重量图按文件名匹配规格，不猜。

### 6. 决策文件

```json
{
  "order": "ORD-XXXX-XXXXXX",
  "supports_no_reason": true,
  "basis": "退款原因选7天无理由，买家自述不喜欢；聊天全程未提质量或破损，我方商品完好发出",
  "merchant_issue_check": {
    "status": "clear",
    "source": "本单聊天 + 退款申请单 + 店铺近30天同款投诉记录",
    "finding": "未见同款质量投诉；本单无破损描述",
    "dispute_basis": ""
  },
  "images_reviewed": true,
  "reason": "退货运费 / 消费者无理由退货，退货运费不应商家承担",
  "amount": "6",
  "evidence": ["绝对路径\\chat.png", "绝对路径\\C 重量图\\4XL拉拉裤 2包.jpg"],
  "description": "订单为个人原因7天无理由退货，商品不存在任何质量问题。根据平台规则，无理由退货运费应由消费者自行承担，平台极速退款时连带运费一并退回商家不认可，请求平台核实，返还商家运费损失。"
}
```

```powershell
node "$S\run.cjs" decide --run <dir> --file .\decision.json
```

`decide` 会拒掉：`supports_no_reason` 不为 true、`basis` 是空话、没看过图、`merchant_issue_check` 缺字段、已知冲突没写 `dispute_basis`、正文含「其他」。

### 7. 填表

**三类申诉入口形态不同，别混用**：

| 类型 | 入口路径 | 提交后形态 | 脚本 |
|---|---|---|---|
| 运费申诉 | 订单申诉 → 维权申诉页签 → 行内「发起申诉」 | 页面内弹窗 | `freight.cjs` |
| 负向（普通，剩余 >1 天）| 负向列表 →「查看详情」→ 详情页「我要申诉」| **跳新标签页** | `fill-neg.cjs` |
| 负向（紧急，剩余 <1 天）| 同上，但按钮是死链 `<a>`，需手点 | **页内弹窗，两步表单 + 二次确认** | 手动 + `ego.cjs` |

**运费**：先 `probe` 读「最多可申诉 X 元」，上限**远小于**详情页「已补偿运费」。原因优先 `退货运费 / 消费者无理由退货，退货运费不应商家承担`；不符时选「其他」并在描述写清。必填凭证区选完原因才出现。

**负向**：
- 表单页 `/orders/appeals/negativeExperience` **只带 URL 参数打开时补偿金额显示 0.00**，必须由详情页点「我要申诉」进入（带 router state）。
- 紧急单是弹窗：先选原因（radio 零尺寸，点 `label`）→ 才出现「申诉说明」+「申诉凭证」→ 提交后再点「确认并提交」。
- 凭证一次只传 1 张，`setInputFiles` 传多个只生效第一个。
- 提交成功判据：接口 `canAppeal:false` + `appealStatus:3` + 页面转「已申诉」。

**填表前三条断言（不满足就别填）**：
1. **原因** ∈ 白名单 `{商品无问题，消费者误解 / 消费者未表达商品问题 / 其他}`；含「商品有问题」字样的选项一律禁选。
2. **品类以订单规格 spec 为准**：`pick-report.cjs --spec "<规格>"`，输出 `categoryBasis` 应为 `spec`；报告要开图核对品牌/品类/样品名称。**纸尿裤 ≠ 拉拉裤，一体裤算拉拉裤。**
3. **凭证与诉求同源**：说「消费者误解」就得给聊天记录；说「商品无质量问题」就得给该型号质检报告。描述里的每句事实都要能在后台核验（聊天原话/码段/签收状态），**不许写「未再反馈问题」这类没有依据的推测句**。拿不准时宁可不传报告，只传卫生许可证。

填完用 `formstate.cjs` 自检（原因/字数/凭证数/金额），或截图核对。**核对通过前不点提交。**

**页面卫生**：每单做完关掉自己开的页（`fill-neg --submit` 已内置自动关）。

### 8. 提交（仅在有授权额度时）

两种方式，都先过 `run.cjs begin` 的额度/去重/unknown 闸门：
- **脚本内提交**：`fill-neg.cjs --submit` / `freight.cjs --submit`（自动判结果、自动关页）
- **分步提交**：填表脚本跑完 → 核对截图 → 再点提交


```powershell
node "$S\run.cjs" begin  --run <dir> --key <key>     # guard：有 unknown 或额度用完会拒
# 点提交，看到「申诉提交成功」
node "$S\run.cjs" finish --run <dir> --key <key> --result submitted --amount 6
```

没看到成功提示 → `--result unknown`，停。平台记录核对后 `resolve`。

### 9. 汇报

给出：成功 / 跳过 / 待补查 / 失败各多少单，订单号、金额合计、实际提交的原因文本。扫描总数标注扫描时点；提交后没重新扫描，就不要说「还剩多少单」。待审核 != 审核通过。

**极速退款「暂不申诉」任务专用**：最终报告**末尾必须附「已点暂不申诉订单清单」**（用户 2026-11-17 要求，从下次执行起生效），方便用户核对。清单要求：

- 放在报告**最后**，不影响前面「留存申诉 / 待人工核实 / 结果统计」的结构。
- 逐单列出：订单号、实收、退款、点「暂不申诉」的判定理由。**判定顺序（2026-12-09 定稿）**：先看验货备注包数——① 包数相符→不套公式，只核退款是否超过 `实收 − 平台优惠`；② 包数不符→才算 `应退 = (实收 − 平台优惠) × 收回包数 ÷ 总包数`，退款未超才可点；③ 无包数→pending 放着不动。签收不作条件，不再使用“买2退1且退款约一包钱”旧示例。
- **算术一律过 `scripts/decide-hold.cjs`，禁止心算**（同单曾算出 7.87 / 15.73 / 23.59 三个不同「多退」）。平台优惠必须取订单详情页 `orders/detail?type=4399&sn=<orderSn>` 的单列，售后页「共优惠」是店铺＋平台合计、不能顶替。
- **口径≠指令**：上述是判定规则，不是对任何具体订单的指令。只有用户点名的单才执行；不得据此自行推断「某单该补点」写进交接文件或行动计划。
- 数量要与执行结果一致，并标注「共 N 单，0 失败 / 0 误点」（若有失败如实写）。
- 数据取自本批次的 `drop-result.json` / ledger；清单过长时可折叠成表格，但订单号必须全列，不能只写数量。
- 模板见 `references/report-template.md`。

## 中断与异常

- 用同一个 `--run` 目录恢复，不要新建、不要清日志。
- 有 `submitting` / `unknown` 时 `begin` 会被拒，这是设计如此：先去平台核对再 `resolve`。
- 详情页打不开、身份对不上、截图失败 → 保存已有进度，停下报告，不要盲点坐标或换条路重试。
- 页面改版（找不到「售后详情」按钮、原因选项变了）→ 停下，把当前页面截图给用户，确认后再调定位。

## 资源

| 文件 | 用途 | 何时读 |
|---|---|---|
| `references/judge.md` | 判定口径、门槛、basis 写法、三态核查 | 第 4 步，必读 |
| `references/types.md` | 四类申诉的入口、固定原因、情形→话术映射 | 第 2、4 步 |
| `references/reply-library.json` | 91 条话术（平台 56 + 产品 35） | 第 5 步 |
| `references/library.md` | 话术检索与改写规则、写作禁忌 | 第 5 步 |
| `references/evidence.md` | 凭证清单、桌面素材库、上传规则 | 第 5、7 步 |
| `references/edge.md` | 旧 CDP 通道命令、表单结构（历史参考） | 排障时 |
| `references/experience.md` | 负向凭证与最新禁忌（已随包，不依赖 U 盘） | 负向申诉前 |
| `references/report-template.md` | 极速退款暂不申诉清单 / 通用申诉报告模板 | 第 9 步汇报 |
| `scripts/ego.cjs` | **主力通道**：ego lite 底座（tabs / eval / nav / shot / click / upload / frames） | 全程 |
| `scripts/grab.cjs` | 批量取证：逐单开详情抓正文+截图 | 第 3 步 |
| `scripts/reasons.cjs` | 读申诉记录审核结论 + 驳回理由 | 复议前 |
| `scripts/rec-dump.cjs` / `rec-detail.cjs` | 全量 dump 申诉记录 / 抓单条记录详情含凭证图 | 复盘 |
| `scripts/cap-note.cjs` | 只截「备注详情」卡片，避免带出聊天记录 | 取证 |
| `scripts/probe.cjs` | 批量探「最多可申诉」金额与申诉项 | 第 2、7 步 |
| `scripts/fill.cjs` | 填一单普通申诉（原因/金额/描述/凭证），默认不提交 | 第 7 步 |
| `scripts/freight.cjs` | 运费申诉填表：维权申诉页签 → 弹窗 → 两级原因/金额/描述/凭证，`--submit` 才提交 | 第 7 步 |
| `scripts/fill-neg.cjs` | 负向申诉填表：详情页「我要申诉」→ 新页表单，`--submit` 提交并自动关页 | 第 7 步 |
| `scripts/neg-claimable.cjs` | 挖可申诉单：orderSn + ticketSn（从 tr 的 React 实例）+ spec（接口） | 负向开跑前 |
| `scripts/neg-fetch.cjs` | 负向全量工单 + 详情（页面内调接口） | 负向取证 |
| `scripts/formstate.cjs` | 表单自检（不截图）：原因/字数/凭证数/金额 | 第 7 步 |
| `scripts/submit.cjs` | 点提交并判结果 | 第 8 步 |
| `scripts/close.cjs` | 关弹窗 | 全程 |
| `scripts/legacy/*-cdp.cjs` | 旧 CDP 版脚本（原样保留），仅排障参考 | 需要对比旧行为时 |
| `scripts/run.cjs` | 批次账本：额度、去重、防重复、unknown 阻断 | 全程 |
| `scripts/which-shop.cjs` | **开跑前必跑**：列出店铺 Space 并校验店名与 spaceId 对应（多店防串台） | 任何操作前 |
| `scripts/pick-report.cjs` | 按「品牌 + 订单规格」选检测报告，`--spec` 优先（防错配） | 第 5 步选凭证 |
| `scripts/reply.cjs` | 话术库检索：按申诉类型/关键词/id 查 91 条话术 | 第 5 步 |
| `scripts/gen-report.cjs` | 从批次数据生成报告，末尾自动附暂不申诉清单 | 第 9 步 |
| `scripts/decide-hold.cjs` | **暂不申诉判定算术助手**（只做算式）：按包数相符/不符/无包数分流，输出 verdict + 差额 + 规则名；包数相符时附交叉校验。`--batch cases.json` 批量，或单条传 `--refund/--recv/--platform/--recv-packs/--total-packs` | 第 4 步判定，禁止心算 |

## 风险提示

模拟登录态操作商家后台可能触发平台风控。默认节奏是「一组 5 单、串行、每单留证」，不挂机、不多店铺并发。高频长期处理建议走拼多多开放平台 API。
