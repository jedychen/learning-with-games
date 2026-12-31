/* Make Your Mark: every interface string as [English, 中文]. {0}, {1} are filled in by the page. */
(function (root) {
'use strict';
const TEXT = { ui: {
  title: ['Make Your Mark', '金字招牌'], hub: ['More games', '更多游戏'], hubT: ['All learning games', '全部学习游戏'], homeT: ['Make Your Mark: home page', '金字招牌首页'], settings: ['Settings', '设置'], close: ['Close', '关闭'],
  nav_home: ['Jobs', '工作台'], nav_lib: ['Library', '资料室'], nav_book: ['My studio', '我的工作室'],
  xp: ['{0} points', '{0} 分'], points: ['points', '积分'], stripT: ['{0} of {1} sheets finished', '已完成 {0}/{1} 张图纸'], starsSum: ['{0} of {1} marks', '已获得 {0}/{1} 个记号'], starsOf: ['{0} of 3 marks', '已获得 {0}/3 个记号'],
  sLessons: ['Lessons read', '已读课程'], sProofs: ['Proofs passed', '已通过的校样'], sStars: ['Marks earned', '已获记号'], sBook: ['Brand book pages', '品牌手册页数'],
  lesson: ['Lesson', '课程'], theQuestion: ['the question', '回到题目'], theResult: ['the result', '回到结果'], theStory: ['the story', '回到故事'],
  heroK: ['Job 01 · Morrowleaf tea house', '第 01 单 · Morrowleaf 茶馆'], heroH: ['This logo is failing. Fix it.', '茶馆的标志看不清，帮忙改一改'],
  heroP: ['The owner drew it at home and loves it. On the shop sign it is busy, in a browser tab it is a smudge, and on a one ink bag it is a blob. Your first job is to repair it until it passes four measured tests.', '茶馆老板很喜欢自己画的标志。可挂上门头，图案显得太杂，缩到浏览器标签页里，细节又糊成一片。用一种颜色印在布袋上，连轮廓都分不清了。你的第一单任务，就是让这个标志通过四项测试。'],
  heroGo: ['Take the job', '接下这一单'], heroNote: ['A short picture lesson comes first. You can skip it.', '开始前有一节简短的看图课，也可以直接跳过。'],
  heroDoneK: ['Job 01 · done', '第 01 单 · 完成'], heroDoneH: ['Repaired. The wall agrees.', '改好了，四项测试全部通过！'], heroDoneP: ['The same tea house, with less in its mark, now survives the sign, the tab, the bag and the stamp. The sheets below take you through everything else a brand designer does.', '还是那家茶馆，标志却清爽多了。现在无论用在招牌、浏览器标签页、布袋还是印章上，都能看清。接下来，跟着这些图纸，看看品牌设计师还要解决哪些问题。'],
  goOn: ['Carry on', '继续'], nextIs: ['Next:', '下一步：'], part: ['Part {0}', '第 {0} 部分'], partN: ['{0} of {1} sheets finished', '已完成 {0}/{1} 张'],
  readDone: ['read', '已读'], nPics: ['{0} pictures', '{0} 张图'], step: ['Step {0}', '第 {0} 步'],
  lessonFirst: ['Read the lesson first', '先读这一课'], lessonRead: ['Lesson read', '这一课已读完'], lessonWhat: ['{0} pictures. A tick marks each one you have opened. Tap any title to open that picture.', '共 {0} 张图。点标题就能打开，读过的图会自动打勾。'], lessonOpen: ['Open the lesson', '打开这一课'], lessonAgain: ['Read it again', '再读一遍'],
  proofs: ['Proofs', '校样'], proofsH: ['Then prove it', '再用校样练一练'], proofsWhat: ['Each proof is a short run of measured tasks. Three marks for a clean run, and every miss links to the picture that explains it.', '每份校样包含一组练习，评分标准都有具体数值。全部答对可获得三个记号。答错了也可以直接查看对应的图解。'],
  nQ: ['{0} tasks', '{0} 道题'], start: ['Start', '开始'], again: ['Run it again', '再做一遍'],
  startProof: ['Start the proof', '开始检查校样'], testYourself: ['Test yourself', '检验一下'], done: ['Done', '完成'], prev: ['Previous', '上一张'], next: ['Next', '下一张'], skip: ['Skip the lesson', '跳过这一课'],
  check: ['Check', '检查'], handIn: ['Hand it in', '交稿'], showMe: ['Show me one way', '看看示范'], byEye: ['by eye', '目测'],
  right: ['Right.', '对了。'], wrong: ['Not this one.', '再想想。'], shown: ['Shown, not earned.', '这是示范，不计分。'], stillFail: ['{0} of the tests still fail. The meters show which.', '还有 {0} 项测试未通过。看看仪表上哪几项没达标。'], shownMsg: ['This is one way that passes. Look at what changed.', '这是一种能过关的做法。看看哪些地方变了。'],
  seePic: ['See the picture: {0}', '看这张图：{0}'], nextQ: ['Next task', '下一题'], finish: ['See the result', '看结果'],
  res3: ['A clean run. Every answer rested on its rule.', '全对！每一项都符合要求。'], res12: ['Passed. The misses are listed below, each with its picture.', '通过了！下面列出了答错的题目和对应的图解。'], res0: ['Not passed yet. Read the pictures below and run it again, or go on and come back to it later.', '还差一点。可以先看下面的图解再试一次，也可以继续下一步，稍后再回来。'],
  nextProof: ['Next proof', '下一份校样'], nextProofN: ['Next proof: {0}', '下一份校样：{0}'], nextPage: ['Next: brand book page {0}', '下一步：品牌手册第 {0} 页'], nextLesson: ['Next: the lesson', '下一步：读这一课'], nextSheet: ['Next sheet: {0}', '下一张图纸：{0}'], bookPage: ['Brand book page {0}', '品牌手册第 {0} 页'], bookShort: ['Brand book', '品牌手册'],
  tagDone: ['Done', '已完成'], tagNew: ['Not started', '未开始'], tagLock: ['Not open yet', '还没打开'], tagRead: ['{0} / {1} read', '已读 {0} / {1}'], tagPass: ['{0} / {1} passed', '通过 {0} / {1}'], notRead: ['not read yet', '还没读'], pPass: ['passed', '已通过'], pNot: ['not passed yet', '还没通过'],
  upNext: ['Next on this sheet', '接下来做什么'], sheetDone: ['This sheet is finished', '这张图纸已全部完成'], allDone: ['Every sheet is finished', '所有图纸都完成了'], lessonPart: ['Lesson part read', '这节课还没读完'], lessonGoOn: ['Continue at picture {0}', '从第 {0} 张图接着读'], missH: ['What you missed, and where it is explained', '错题与对应图解'], qN: ['Task {0}', '第 {0} 题'],
  stamp3: ['APPROVED', '通过'], stamp12: ['PASSED', '合格'], stamp0: ['PROOF AGAIN', '重新打样'],
  libH: ['The studio’s reference shelf', '工作室的资料架'], tabRules: ['The numbers', '评分标准'], tabPeople: ['Designers and marks', '设计师与标志'], tabWords: ['Words', '术语'],
  rulesLead: ['Every pass or fail in this game is one of these numbers. Each has a picture that explains it.', '每项测试都按下列数值评分。点开对应的图解，就能看到这些数值是怎么用的。'], rulesNote: ['These are working defaults that most identity designers would recognise. They are not laws, and good marks have broken each of them on purpose.', '这些数值是本游戏采用的练习标准。实际设计中，还要结合品牌需求和使用场景来判断。'],
  toNext: ['{0} points to {1}', '再得 {0} 分升为{1}'], topRank: ['The highest rank in the studio.', '已达到工作室最高职级。'], ranksH: ['Ranks', '职级'], doneH: ['Proofs passed', '通过的校样'], doneNone: ['Nothing passed yet. Job 01 is waiting on the first page.', '还没有通过任何校样。第 01 单在首页等着你。'],
  foot: (typeof REAL !== 'undefined' ? REAL : (typeof window !== 'undefined' ? window : globalThis).REAL || { on: false }).on ? ((typeof REAL !== 'undefined' ? REAL : (typeof window !== 'undefined' ? window : globalThis).REAL).art !== 'off' ? ['Every brand in the exercises and tests is invented. The real cases and the stories show real marks for teaching: the owner’s artwork where the game carries a file of it, otherwise redrawn in code. Each mark belongs to its owner.', '练习和测验中的品牌均为虚构。真实案例和设计师故事中的标志仅供教学展示，有原始图稿时直接使用，没有时用代码重绘。商标归各自的权利人所有。'] : ['Every brand in the exercises and tests is invented. The real cases and the stories show real marks, redrawn in code by this game for teaching. Each mark belongs to its owner.', '练习和测验中的品牌均为虚构。真实案例和设计师故事中的标志由本游戏用代码重绘，仅供教学展示。商标归各自的权利人所有。']) : ['Every brand and every mark in this game is invented. Real marks are only described, or shown as a simplified study labelled “After”.', '这个游戏里的品牌和标志全是虚构的。真实的标志只做文字介绍，或以标明“仿”的简化示意图出现。'],
  language: ['Language', '语言'], theme: ['Appearance', '外观'], light: ['Light', '浅色'], dark: ['Dark', '深色'], sound: ['Sound', '声音'], on: ['On', '开'], off: ['Off', '关'],
  codeH: ['Move progress to another device', '将进度转到另一台设备'], codeP: ['Copy a short code here and paste it on the other device. No account is needed.', '复制这里的进度码，粘贴到另一台设备上即可，无需注册账号。'], codeGo: ['Open the progress code', '打开进度码'],
  reset: ['Reset progress', '重置进度'], resetP: ['Clears everything you have read, passed and made in this game.', '清除本游戏的阅读记录、通关进度和设计成果。'], resetSure: ['Press again to clear everything', '再按一次，全部清除']
},
part: { idea: ['The principle', '原理'], how: ['How it works', '运作方式'], why: ['Why it matters', '为什么重要'], measure: ['How to measure it', '怎样衡量'], break: ['Where the rule breaks', '规则何时不适用'], real: ['In the real world', '设计背后的故事'], fault: ['Common mistakes', '常见的错误'], look: ['In the proofs', '校样考点'] },
/* the numbers every judgement rests on, each with the plate that explains it. Filled in by rules.js once every lesson is loaded. */
rules: [] };
root.TEXT = TEXT; if (typeof module !== 'undefined') module.exports = TEXT;
})(typeof globalThis !== 'undefined' ? globalThis : this);
