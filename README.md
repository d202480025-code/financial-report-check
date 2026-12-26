# 先胜后战 01 · 如何用 AI 筛查财报疑点

[打开互动网页](https://d202480025-code.github.io/financial-report-check/)　·　[下载 32 页知识卡](https://d202480025-code.github.io/financial-report-check/cards/guide.pdf)　·　[下载 Skill](https://d202480025-code.github.io/financial-report-check/downloads/financial-check.zip)　·　[查看牧原示例报告](https://d202480025-code.github.io/financial-report-check/downloads/muyuan.html)　·　[全套资料 ZIP](https://github.com/d202480025-code/financial-report-check/archive/refs/heads/main.zip)

猪价走低，哪家企业能扛住？判断之前，先核实利润、欠款与现金能否相互印证。每一章可以独立打开，网页支持左右方向键、逐步回退和本章复位。将 index.html 单独保存即可离线练习，跳转外部来源需要联网。

|章节|从哪里开始|知识卡|
|---|---|---|
|[01 基础知识](https://d202480025-code.github.io/financial-report-check/#motive)|先猜四份审计意见，再打开[审计意见原页](downloads/audit-pages.pdf)。恒大地产、獐子岛、康得新、康美药业分别在原文件第 45、70、72、94 页。|01–07|
|[02 包子铺](https://d202480025-code.github.io/financial-report-check/#lab)|拖动收款滑块，从一笔 30 元的早餐订单读懂三张表，再看奖金门槛和八种独立情景。|08–19|
|[03 历史复盘](https://d202480025-code.github.io/financial-report-check/#cases)|先用一份[匿名材料](cases/)独立分析，再对照当时的原报和事后公开材料。最后归纳十问。|20–26|
|[04 实战牧原](https://d202480025-code.github.io/financial-report-check/#reports)|核对客户欠款、考核线、第四季度收现，再查[七家猪企与历史案例的原报目录](reports/README.md)。|27–32|

## 只想查一家公司

1. 下载上方单独的 Skill ZIP，解压后把整个解压目录交给支持本地读写的 AI 助手，复制目录中的初始提示词。使用前可查阅[工具规则](skill/check-financial-reports/SKILL.md)和[快速上手](skill/check-financial-reports/快速上手.md)。
2. 将已有报表放到「财报原件」。也可以留空，让有联网和写入能力的助手按需补齐官方原件。只授予本次所需的目录权限。
3. 发公司名或代码，需要复现案例时附截止日期。示例为“牧原股份 002714，资料截止 2026 年 4 月 30 日”。打开助手生成的 HTML，按编号追问，回原报复算。网页本身不调用模型。
4. 示例报告取自教学底稿，百项有记录仍可能缺少证据。其他六家仅作部分指标对照。模型、资料范围及查询时间改变时，输出可能不同。

## 复核与再利用

- [可编辑知识卡](cards/guide.md)与[内容数据](cards/knowledge.json)列出参考出处。两本书只作书目和方法索引，不含电子书。
- 五案材料为公开披露的教学节选，金额乘 0.139 后舍入，实物量、股数及比例保持原值。不能用缩放金额算真实单价。遮住名称不能消除模型记忆，不据此宣称盲测命中率。
- [网页模板与脚本](src/)和 [Skill 原文件](skill/)均可修改。使用 Python 3.10 或更高版本，在仓库根目录运行下列命令即可重新嵌入工具包、知识卡、示例与五份材料，并核验文件对应关系。

~~~sh
python build.py
python verify.py
~~~

如需重排知识卡，编辑 cards/knowledge.json，安装 PyMuPDF、Playwright 及 Chromium 后运行 python cards/render.py，再重新构建网页。排版使用中文字体，跨设备字体度量可能不同。

本项目原创代码与原创说明采用 [MIT 许可证](LICENSE)。公开财报、审计报告原页、监管材料及引用内容的权利归各自权利人所有，不随项目代码重新许可。资料仅供学习与复核，单一异常无法认定舞弊，筛选规则为教学示例，不构成投资建议。
