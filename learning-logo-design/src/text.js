/* Make Your Mark: every interface string as [English, 中文]. {0}, {1} are filled in by the page. */
(function (root) {
'use strict';
const TEXT = { ui: {
  title: ['Make Your Mark', '金字招牌'], hub: ['All games', '全部游戏'], hubT: ['Back to all games', '回到全部游戏'], settings: ['Settings', '设置'], close: ['Close', '关闭'],
  nav_home: ['Jobs', '工作台'], nav_lib: ['Library', '资料室'], nav_book: ['My studio', '我的工作室'],
  xp: ['{0} points', '{0} 分'], points: ['points', '积分'], stripT: ['{0} of {1} sheets finished', '{1} 张里完成了 {0} 张'], starsOf: ['{0} of 3 marks', '3 个记号里得了 {0} 个'],
  sLessons: ['Lessons read', '读完的课'], sProofs: ['Proofs passed', '通过的校样'], sStars: ['Marks earned', '得到的记号'], sBook: ['Brand book pages', '品牌手册页数'],
  lesson: ['Lesson', '课程'], theQuestion: ['the question', '回到题目'], theResult: ['the result', '回到结果'], theStory: ['the story', '回到故事'],
  heroK: ['Job 01 · Morrowleaf tea house', '第 01 单 · Morrowleaf 茶馆'], heroH: ['This logo is failing. Fix it.', '这个标志不行了。把它修好。'],
  heroP: ['The owner drew it at home and loves it. On the shop sign it is busy, in a browser tab it is a smudge, and on a one ink bag it is a blob. Your first job is to repair it until it passes four measured tests.', '老板在家里自己画的，他很喜欢。可是放到店招上太乱，放进浏览器标签页是一团污迹，印在单色布袋上是一坨色块。你的第一单活儿，就是把它修到通过四道有数字的测试。'],
  heroGo: ['Take the job', '接下这一单'], heroNote: ['A short picture lesson comes first. You can skip it.', '先有一节简短的看图课，可以跳过。'],
  heroDoneK: ['Job 01 · done', '第 01 单 · 完成'], heroDoneH: ['Repaired. The wall agrees.', '修好了。测试墙也认可。'], heroDoneP: ['The same tea house, with less in its mark, now survives the sign, the tab, the bag and the stamp. The ten sheets below take you through everything else a brand designer does.', '还是那家茶馆，标志里的东西少了，现在招牌、标签页、布袋和印章它都扛得住。下面十张图纸会带你走完品牌设计师要做的其余所有事情。'],
  goOn: ['Carry on', '继续'], nextIs: ['Next:', '下一步：'], part: ['Part {0}', '第 {0} 部分'],
  readDone: ['read', '已读'], nPics: ['{0} pictures', '{0} 张图'], step: ['Step {0}', '第 {0} 步'],
  lessonFirst: ['Read the lesson first', '先读这一课'], lessonRead: ['Lesson read', '这一课已读完'], lessonWhat: ['{0} pictures. Most have something to move. Tap any title to open that picture.', '共 {0} 张图，大多数都有能动手的地方。点任何一个标题就能打开那张图。'], lessonOpen: ['Open the lesson', '打开这一课'], lessonAgain: ['Read it again', '再读一遍'],
  proofs: ['Proofs', '校样'], proofsH: ['Then prove it', '然后用校样检验'], proofsWhat: ['Each proof is a short run of measured tasks. Three marks for a clean run, and every miss links to the picture that explains it.', '每份校样是一小组有数字依据的任务。全对得三个记号，每个答错的地方都会指向解释它的那张图。'],
  nQ: ['{0} tasks', '{0} 道题'], start: ['Start', '开始'], again: ['Run it again', '再做一遍'],
  startProof: ['Start the proof', '开始校样'], testYourself: ['Test yourself', '检验一下'], done: ['Done', '完成'], prev: ['Previous', '上一张'], next: ['Next', '下一张'], skip: ['Skip the lesson', '跳过这一课'],
  check: ['Check', '检查'], handIn: ['Hand it in', '交稿'], showMe: ['Show me one way', '给我看一种做法'], byEye: ['by eye', '凭眼睛'],
  right: ['Right.', '对了。'], wrong: ['Not this one.', '不是这个。'], shown: ['Shown, not earned.', '这是给你看的，不算得分。'], stillFail: ['{0} of the tests still fail. The meters show which.', '还有 {0} 道测试没过。看仪表就知道是哪几道。'], shownMsg: ['This is one way that passes. Look at what changed.', '这是一种能过关的做法。看看哪些地方变了。'],
  seePic: ['See the picture: {0}', '看这张图：{0}'], nextQ: ['Next task', '下一题'], finish: ['See the result', '看结果'],
  res3: ['A clean run. Every answer rested on its rule.', '全对。每个答案都对上了它的规则。'], res12: ['Passed. The misses are listed below, each with its picture.', '通过了。答错的列在下面，每一处都配着它的那张图。'], res0: ['Not passed yet. Read the pictures below and run it again.', '还没通过。读一读下面这几张图，再做一遍。'],
  nextProof: ['Next proof', '下一份校样'], missH: ['What you missed, and where it is explained', '答错的地方，以及在哪里有讲解'], qN: ['Task {0}', '第 {0} 题'],
  stamp3: ['APPROVED', '通过'], stamp12: ['PASSED', '合格'], stamp0: ['PROOF AGAIN', '重新打样'],
  libH: ['The studio’s reference shelf', '工作室的资料架'], tabRules: ['The numbers', '数字标准'], tabPeople: ['Designers and marks', '设计师与标志'], tabWords: ['Words', '术语'],
  rulesLead: ['Every pass or fail in this game is one of these numbers. Each has a picture that explains it.', '这个游戏里每一次过关或不过关，依据的都是下面这些数字。每个数字都有一张讲解它的图。'], rulesNote: ['These are working defaults that most identity designers would recognise. They are not laws, and good marks have broken each of them on purpose.', '这些是大多数标志设计师都会认可的常用标准。它们不是铁律，好的标志也曾有意打破其中的每一条。'],
  toNext: ['{0} points to {1}', '再得 {0} 分升为{1}'], topRank: ['The highest rank in the studio.', '工作室里最高的职级。'], ranksH: ['Ranks', '职级'], doneH: ['Proofs passed', '通过的校样'], doneNone: ['Nothing passed yet. Job 01 is waiting on the first page.', '还没有通过任何校样。第 01 单在首页等着你。'],
  foot: (typeof REAL !== 'undefined' ? REAL : (typeof window !== 'undefined' ? window : globalThis).REAL || { on: false }).on ? ((typeof REAL !== 'undefined' ? REAL : (typeof window !== 'undefined' ? window : globalThis).REAL).art !== 'off' ? ['Every brand in the exercises and tests is invented. The real cases and the stories show real marks for teaching: the owner’s artwork where the game carries a file of it, otherwise redrawn in code. Each mark belongs to its owner.', '练习和测验里的品牌全是虚构的。真实案例和设计师故事里出现的是真实的标志，仅作教学展示：游戏里带有原图稿文件的用原图稿，没有的用代码重画。商标归各自的所有者。'] : ['Every brand in the exercises and tests is invented. The real cases and the stories show real marks, redrawn in code by this game for teaching. Each mark belongs to its owner.', '练习和测验里的品牌全是虚构的。真实案例和设计师故事里出现的是真实的标志，由本游戏为教学用代码重画，商标归各自的所有者。']) : ['Every brand and every mark in this game is invented. Real marks are only described, or shown as a simplified study labelled “After”.', '这个游戏里的品牌和标志全是虚构的。真实的标志只做文字介绍，或以标明“仿”的简化示意图出现。'],
  language: ['Language', '语言'], theme: ['Appearance', '外观'], light: ['Light', '浅色'], dark: ['Dark', '深色'], sound: ['Sound', '声音'], on: ['On', '开'], off: ['Off', '关'],
  codeH: ['Move progress to another device', '把进度带到另一台设备'], codeP: ['Copy a short code here and paste it on the other device. No account is needed.', '在这里复制一段短码，到另一台设备上粘贴即可，不需要账号。'], codeGo: ['Open the progress code', '打开进度码'],
  reset: ['Reset progress', '重置进度'], resetP: ['Clears everything you have read, passed and made in this game.', '清除你在这个游戏里读过、通过和做出的一切。'], resetSure: ['Press again to clear everything', '再按一次，全部清除']
},
part: { idea: ['The principle', '原理'], how: ['How it works', '它怎么起作用'], why: ['Why it matters', '为什么重要'], real: ['In the real world', '真实的故事'], fault: ['Common mistakes', '常见的错误'], look: ['In the proofs', '校样里会考什么'] },
/* the numbers every judgement rests on, each with the plate that explains it. Filled in by rules.js once every lesson is loaded. */
rules: [] };
root.TEXT = TEXT; if (typeof module !== 'undefined') module.exports = TEXT;
})(typeof globalThis !== 'undefined' ? globalThis : this);
