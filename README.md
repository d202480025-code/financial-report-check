## 先胜后战 01 公开资料

本期视频的讲稿、查账表、估值台、年报和封面见 [episode-01](episode-01/)。电子书不包含在公开资料包中。

# 先胜后战 01 · 如何用 AI 筛查财报疑点

[打开互动网页](https://d202480025-code.github.io/financial-report-check/)　·　[下载 Skill ZIP](https://d202480025-code.github.io/financial-report-check/downloads/financial-check.zip)　·　[阅读 Markdown 知识卡](cards/guide.md)　·　[全套资料 ZIP](https://github.com/d202480025-code/financial-report-check/archive/refs/heads/main.zip)

## 第一步　用网页理解财报

- [基础知识](https://d202480025-code.github.io/financial-report-check/#motive)　认识审计意见，先判断，再查[四份审计原页](downloads/audit-pages.pdf)。
- [包子铺](https://d202480025-code.github.io/financial-report-check/#lab)　从开店、卖第一单到月底对账，用 14 步看懂三张表，再查扩店前的 600 元库存差异。网页默认进入这一栏。
- [小游戏](https://d202480025-code.github.io/financial-report-check/#game)　先改变虚构年账里的三个数字，再核对签收、入账和盘点凭据，查回真实利润。游戏不接收或修改外部文件。

下载 index.html 即可离线练习。前两栏支持键盘左右键，游戏用滑块和证据按钮。外部原报链接需联网。

## 第二步　用自己的 AI 助手查一家公司

1. 打开[巨潮资讯网公告查询](https://www.cninfo.com.cn/new/commonUrl/pageOfSearch?url=disclosure/list/search)，按证券代码找年报全文，下载 PDF，核对主体、报告期、披露日和修订情况。
2. [单独下载 Skill](https://d202480025-code.github.io/financial-report-check/downloads/financial-check.zip)。解压，把 PDF 放到“财报原件”。用支持本地读写的助手打开能同时看到提示词、工具文件夹、财报原件的那一层目录。
3. 发送解压目录内 TXT 的全文，确认加载，再发公司名、代码和截止日。要复盘历史就限定当时可见的资料。只用自己的 PDF 可加“只看本地，不联网”。
4. 打开助手生成的 HTML 报告，任选一条疑点，对原页、算一遍、追问什么证据能改变判断。详见[知识卡 27–32](cards/guide.md)和[工具使用说明](skill/check-financial-reports/快速上手.md)。

## 案例和资料

[五案匿名练习](cases/)　·　[20 份历史及猪企财报资料](reports/README.md)　·　[牧原教学示例](https://d202480025-code.github.io/financial-report-check/downloads/muyuan.html)　·　[Skill 规则](skill/check-financial-reports/SKILL.md)

牧原案例采用截至 2026 年 4 月 30 日的教学底稿，其他六家只作局部比较。五案节选的金额乘 0.139 后舍入，实物量、股数和比例不变，不能用缩放金额计算真实单价。匿名处理不能消除模型记忆。没有足够证据时，应保留疑点。

## 修改与验证

网页源码在 src，游戏逻辑在 src/game.js。工具在 skill，知识卡直接编辑 cards/guide.md。旧 PDF、排版脚本和旧数据只供往期版本回看，当前知识卡以 Markdown 为准。两本书只列参考书目及方法索引，不提供电子书。

使用 Python 3.10 或更高版本，在根目录运行以下命令，重建独立网页、同步 Skill 包并核验资料。

~~~sh
python build.py
python verify.py
~~~

本项目原创代码与原创说明采用 [MIT 许可证](LICENSE)。公开财报、审计报告原页、监管材料及引用内容的权利归各自权利人所有，不随项目代码重新许可。资料仅供学习与复核，单一异常无法认定舞弊，筛选规则为教学示例，不构成投资建议。
