/* Every label on the screens, as a pair [English, 中文]. {0}, {1} are filled in by the code. */
const TEXT = { ui: {
  title: ['Square One', '从一格开始'], hub: ['More games', '更多游戏'], hubT: ['All learning games', '全部学习游戏'], homeT: ['Square One home page', '回到《从一格开始》首页'], topT: ['Square One: back to the top of this page', '《从一格开始》：回到本页顶部'], points: ['points', '分'], settings: ['Settings', '设置'], close: ['Close', '关闭'],
  navPath: ['Path', '路线'], navPractice: ['Practice', '练习'], navPlay: ['Playground', '试验场'], navBook: ['Notebook', '笔记本'], navMe: ['Me', '我'],
  /* what the home page of all games shows */
  pSteps: ['steps solved', '已完成步骤'], pStars: ['stars', '星'], pStories: ['real uses seen', '看过的实际用处'],
  /* home */
  kick: ['Linear algebra you can see', '看得见的线性代数'], heroH: ['<span>Everything starts</span> <span><mark>from one square</mark>.</span>', '<span>一切都</span><span><mark>从一个方格</mark>开始。</span>'],
  heroP: ['Drag two arrows and the whole grid moves. That one picture explains vectors, matrices, determinants, equations and eigenvectors. Nine short chapters, each one a question you answer with your hands.', '拖动两个箭头，整张网格跟着动。这一幅图能讲清向量、矩阵、行列式、方程组和特征向量。九个短章节，每章一个问题，由你亲手找出答案。'],
  begin: ['Start', '开始'], continue: ['Continue', '继续'], allDone: ['All steps solved. Keep practising', '所有步骤都完成了，继续练习'], openPlay: ['Open the playground', '打开试验场'],
  totalSteps: ['{0} of {1} steps', '步骤 {0}/{1}'], totalStars: ['{0} of {1} stars', '星 {0}/{1}'], totalRead: ['{0} of {1} real uses', '实际用处 {0}/{1}'],
  demoCap: ['Drag the red arrow and the green arrow until the F fills the dashed outline. The two columns of numbers are where the arrows land.', '拖动红箭头和绿箭头，让 F 填满虚线轮廓。那两列数就是两个箭头的落点。'], demoTry: ['Try this: {0}.', '试一试：{0}。'], demoWon: ['{0} is the matrix {1}. You just wrote a matrix with your hands.', '{0}就是矩阵 {1}。你刚刚亲手写出了一个矩阵。'],
  streakN: ['{0} days in a row', '连续 {0} 天'],
  pathH: ['The path', '路线'], pathP: ['Nine questions, in the order that makes each one easy. Every chapter has two real uses shown as moving pictures, six steps and a short test. Nothing is locked: go wherever you are curious.', '九个问题，按最好懂的顺序排列。每章有两个用动画演示的实际用处、六个步骤和一次小测验。没有任何关卡是锁住的，对哪里好奇就去哪里。'], youAreHere: ['You are here', '你在这里'],
  /* chapter */
  allChapters: ['All chapters', '所有章节'], chapterN: ['Chapter {0}', '第 {0} 章'], trailH: ['The trail of this chapter', '本章的路线'], trailP: ['First a real use of the idea, shown as a moving picture you can try. Then three steps you do with your hands, a second real use, three more steps and a short test. Three stars on a step if you need no hint.', '先看这个想法的一个实际用处，它是一幅可以动手试的动画。然后亲手做三个步骤，再看第二个实际用处，做另外三个步骤和一次小测验。不用提示就能拿三颗星。'],
  nextTag: ['Next', '下一个'], storyL: ['In real life', '实际用处'], sceneAuto: ['This part of the picture plays by itself.', '这一段的画面会自己播放。'], bNext: ['Next', '下一段'], bBack: ['Back', '上一段'], beatN: ['Part {0} of {1}', '第 {0} 段，共 {1} 段'], keysHint: ['or use the arrow keys', '也可以用左右方向键'], sceneA11y: ['A moving picture that shows what this text says', '演示这段文字内容的动画'], readGo: ['In real life: {0}', '实际用处：{0}'], chDoneH: ['All six steps of this chapter are done', '本章的六个步骤都完成了'], ideaEarned: ['The line to remember:', '要记住的一句话：'],
  bossH: ['Chapter test', '章节测验'], bossP: ['Five questions. Get {0} right to pass.', '五道题，答对 {0} 道算通过。'], bossGo: ['Take the test', '开始测验'],
  ideaH: ['The idea in one line', '一句话说清'], wordsH: ['Words of this chapter', '本章的名词'],
  kLab: ['Drag and see', '拖一拖'], kCheck: ['Predict, then check', '先猜再验'], kSeq: ['Put in order', '排顺序'], kElim: ['Tidy the table', '整理表格'], kMcq: ['Question', '问答'],
  /* step */
  stepN: ['Step {0} of {1}', '第 {0} 步，共 {1} 步'], task: ['Your task', '你的任务'], hint: ['Hint', '提示'], check: ['Check', '检查'], notYet: ['Not yet. Look again.', '还不对，再看看。'],
  d3: ['Perfect', '完美'], d2: ['Solved', '完成'], d1: ['Solved', '完成'], afterH: ['What you just saw', '你刚才看到了什么'], nextStep: ['Next step', '下一步'], again: ['Try again', '再来一次'], backCh: ['Back to the chapter', '回到本章'],
  mxYours: ['Your matrix', '你的矩阵'], mxGiven: ['The matrix', '这个矩阵'], mxBoth: ['All of it as one matrix', '合成一个矩阵'], mxNone: ['Your two arrows lie on one line, so they do not make a grid.', '你的两个箭头在同一条直线上，搭不成网格。'],
  slotEmpty: ['empty', '空位'], then: ['then', '然后'], notOrder: ['Not this order. Tap a filled place to take the cards back.', '不是这个顺序。点一下已放的牌可以收回。'],
  opAdd: ['Add another row', '加上另一行'], opScale: ['Multiply the row', '整行乘一个数'], opSwap: ['Swap two rows', '两行对调'], rowI: ['Change row', '要改的行'], rowJ: ['using row', '用到的行'], rowSwap: ['swap with', '与之对调的行'], factor: ['times', '乘以'],
  apply: ['Apply', '执行'], undo: ['Undo', '撤销'], opNext: ['Your move', '这一步'], cantOp: ['This move would change nothing or wipe out a row. Pick another.', '这一步什么都不会改变，或者会把一行抹成 0。换一个吧。'], moves: ['Moves: {0}. A tidy solution takes {1}.', '已用 {0} 步。利落的解法需要 {1} 步。'], hintOp: ['A good next move: {0}. It is set up for you, press Apply.', '不错的下一步：{0}。已经替你设好了，按执行。'],
  /* stories */
  readTag: ['seen', '已看'], readStory: ['Watch and read', '看一看，读一读'], readAgain: ['Watch it again', '再看一遍'],
  soH: ['What it shows', '它说明了什么'], srcH: ['Source:', '出处：'], doneReading: ['Done', '看完了'], readPts: ['Real use seen: +10 points', '看完一个实际用处：+10 分'],
  /* glossary */
  tLike: ['It is like', '打个比方'], tEx: ['A tiny example', '一个小例子'], tTrap: ['The usual trap', '常见的误解'],
  /* theory cards */
  thTheory: ['Theory', '理论'], thCards: ['Theory cards', '理论卡片'], thAll: ['All cards', '全部卡片'], thBack: ['Back', '返回'],
  thIndexP: ['{0} cards hold the full mathematics behind the game: the definition, the formulas, a worked example, why it is true and a picture to move. {1} opened so far.', '{0} 张卡片写下了游戏背后完整的数学：定义、公式、例题、为什么成立，还有一幅可以动手的图。已打开 {1} 张。'],
  thTapped: ['The word you opened', '你点开的名词'], thPic: ['Try it', '动手试试'], thDef: ['The definition', '定义'], thFx: ['Formulas', '公式'], thEx: ['A worked example', '例题'], thWhy: ['Why it is true', '为什么成立'], thTraps: ['Common mistakes', '常见错误'], thWords: ['Words on this card', '这张卡片上的名词'],
  thPre: ['Builds on', '先要懂'], thNext: ['Leads to', '接下来'], thPlay: ['Where it is played', '在哪里玩到'], thHere: ['you are here', '你在这里'],
  thFrozen: ['The picture stands still until you have answered the question.', '答完这道题，这幅图才能动。'], thPlayOff: ['These open again when the round is over.', '这一轮结束后就可以打开。'],
  thRet: ['Back to: {0}', '回到：{0}'], thRetX: ['Stay here', '留在这里'],
  /* practice */
  prH: ['Practice', '练习'], prP: ['Short rounds of questions, new every time. Each right answer is worth 5 points.', '一轮轮的小题，每次都不一样。每答对一题得 5 分。'],
  dailyH: ['Today’s five', '今日五题'], dailyP: ['Five questions, the same for everyone today. A bonus the first time.', '五道题，今天所有人都一样。第一次完成有奖励。'], dailyGo: ['30 bonus points', '奖励 30 分'], dailyDone: ['Done today', '今天已完成'],
  sprintH: ['60 second sprint', '60 秒冲刺'], sprintP: ['As many right answers as you can before the clock runs out.', '在时间用完之前，能答对多少算多少。'], mixedH: ['Mixed ten', '混合十题'], mixedP: ['Ten questions from all nine chapters.', '十道题，九章都会考到。'],
  missH: ['Fix my mistakes', '错题重做'], missP: ['Questions you got wrong wait here until you get them right.', '答错的题会留在这里，直到你答对为止。'], missN: ['{0} waiting', '{0} 道待重做'], missNone: ['No mistakes waiting', '没有待重做的错题'], missCleared: ['{0} fixed, {1} still waiting.', '解决了 {0} 道，还剩 {1} 道。'],
  bestN: ['Best: {0}', '最好成绩：{0}'], bestOf: ['Best: {0} of {1}', '最好成绩：{0}/{1}'], byCh: ['By chapter', '按章节'], byChP: ['Six questions on one chapter.', '只考一章，六道题。'],
  quit: ['Quit', '退出'], right: ['Right.', '对了。'], wrong: ['Not quite.', '不对。'], next: ['Next', '下一题'], seeResult: ['See the result', '看结果'],
  resN: ['{0} of {1} right', '{1} 题答对 {0} 题'], resSprint: ['{0} right in 60 seconds', '60 秒答对 {0} 题'], newBest: ['A new best.', '刷新了最好成绩。'], perfect: ['All right: 15 bonus points.', '全对：奖励 15 分。'], dailyBonus: ['Today’s five done: 30 bonus points.', '完成今日五题：奖励 30 分。'],
  bossPass: ['Chapter test passed: 50 bonus points.', '章节测验通过：奖励 50 分。'], bossFail: ['You need {0} right to pass. The steps of the chapter are worth another look.', '答对 {0} 道才算通过。本章的步骤值得再看一遍。'], nextCh: ['Next chapter', '下一章'],
  /* playground */
  pgH: ['Playground', '试验场'], pgP: ['Any matrix you like. Drag the two arrows, press a ready-made move, and read what the numbers say.', '随便什么矩阵都行。拖动两个箭头，或者点一个现成的变换，再看看这些数怎么说。'],
  pgPlay: ['Play the move', '播放变换'], pgTwice: ['Apply it twice', '连做两次'], pgShape: ['Unit square instead of F', '把 F 换成单位方格'], pgVec: ['Show an arrow v and where it goes', '显示箭头 v 和它的去向'], pgEig: ['Show the lines that stay put', '显示方向不变的直线'], pgTooBig: ['That would not fit on the page.', '那样就画不下了。'],
  /* notebook */
  bkH: ['Notebook', '笔记本'], bkP: ['The real uses with their moving pictures, the theory cards with the full mathematics, every word explained, and one line per chapter to remember.', '带动画的实际用处、写着完整数学的理论卡片、每个名词的解释，还有每章一句要记住的话。'], bkStories: ['In real life', '实际用处'], bkWords: ['Words', '名词'], bkSheet: ['One page summary', '一页小结'],
  earned: ['chapter finished', '本章已完成'], notEarned: ['chapter not finished yet', '本章还没完成'],
  bkWordsP: ['{0} of {1} words read. Each one opens on its theory card, with a comparison, a tiny example and the usual trap.', '已读 {1} 个名词中的 {0} 个。点一个名词，会打开它所在的理论卡片，上面有比方、小例子和常见误解。'], bkSheetP: ['The whole subject on one page. Tap a line to open its chapter.', '整门学问写在一页上。点一行可以打开对应的章节。'],
  /* me */
  meRank: ['Your rank', '你的等级'], topRank: ['The highest rank.', '已是最高等级。'], toNext: ['{0} points to {1}', '还差 {0} 分升到「{1}」'], sBoss: ['tests passed', '通过的测验'], sWords: ['words read', '已读名词'], sSprint: ['best sprint', '冲刺最好成绩'], sStreak: ['day streak', '连续天数'],
  chH: ['Chapters', '章节'], badgesH: ['Badges', '徽章'], badgeNew: ['New badge: {0}', '新徽章：{0}'], rankUp: ['You are now a {0}', '你升到了「{0}」'],
  b_first: ['First step', '第一步'], bd_first: ['Solve one step', '完成一个步骤'], b_ch1: ['One chapter', '一章'], bd_ch1: ['Finish all six steps of a chapter', '完成一章的全部六步'], b_ch5: ['Halfway', '过半'], bd_ch5: ['Finish five chapters', '完成五章'], b_chAll: ['The whole path', '走完全程'], bd_chAll: ['Finish all nine chapters', '完成全部九章'],
  b_star10: ['Ten perfect', '十个完美'], bd_star10: ['Three stars on ten steps', '十个步骤拿到三颗星'], b_starAll: ['Spotless', '一颗不落'], bd_starAll: ['Three stars on every step', '所有步骤都是三颗星'], b_read5: ['Observer', '观察者'], bd_read5: ['Watch five real uses', '看完五个实际用处'], b_readAll: ['Seen it all', '见多识广'], bd_readAll: ['Watch all eighteen real uses', '看完全部十八个实际用处'],
  b_boss1: ['Tested', '过关'], bd_boss1: ['Pass one chapter test', '通过一次章节测验'], b_bossAll: ['Nine for nine', '九战九胜'], bd_bossAll: ['Pass every chapter test', '通过所有章节测验'], b_combo5: ['Five in a row', '五连对'], bd_combo5: ['Five right answers in a row', '连续答对五题'], b_sprint10: ['Quick hands', '快手'], bd_sprint10: ['Ten right in one sprint', '一次冲刺答对十题'],
  b_words20: ['Word collector', '名词收藏家'], bd_words20: ['Read twenty words', '读过二十个名词'], b_pre6: ['Explorer', '探索者'], bd_pre6: ['Try six ready-made moves in the playground', '在试验场试过六种现成的变换'], b_streak3: ['Three days', '连续三天'], bd_streak3: ['Play three days in a row', '连续三天来玩'],
  /* settings */
  sLang: ['Language', '语言'], sTheme: ['Look', '外观'], paper: ['Paper', '白纸'], board: ['Blackboard', '黑板'], sSound: ['Sound', '声音'], on: ['On', '开'], off: ['Off', '关'],
  carryH: ['Move progress to another device', '把进度带到另一台设备'], carryP: ['Copy a progress code here, or enter one from another device.', '在这里复制进度码，或输入另一台设备上的进度码。'], carry: ['Progress code', '进度码'],
  resetH: ['Start over', '重新开始'], resetP: ['Clears all stars, points, badges and real uses seen. Language, look and sound stay.', '清除所有的星、分数、徽章和已看的实际用处。语言、外观和声音的设置保留。'], reset: ['Reset progress', '重置进度'], resetSure: ['Press again to clear everything', '再按一次，全部清除'], resetDone: ['Progress cleared.', '进度已清除。'],
},
/* one line per chapter for the summary page */
sheet: {
  vec: ['(a, b) + (c, d) = (a + c, b + d)   ·   k(a, b) = (ka, kb)   ·   length = √(a² + b²)', '(a, b) + (c, d) = (a + c, b + d)   ·   k(a, b) = (ka, kb)   ·   长度 = √(a² + b²)'],
  span: ['a·u + b·v reaches the whole plane, unless u and v lie on one line', 'a·u + b·v 能到整个平面，除非 u 和 v 在同一条直线上'],
  map: ['[a b; c d]: î lands on (a, c), ĵ lands on (b, d)', '[a b; c d]：î 落在 (a, c)，ĵ 落在 (b, d)'],
  mul: ['[a b; c d] × (x, y) = (ax + by, cx + dy)   ·   AB: do B first, then A', '[a b; c d] × (x, y) = (ax + by, cx + dy)   ·   AB：先做 B，再做 A'],
  det: ['det [a b; c d] = ad − bc   ·   negative: flipped   ·   0: no inverse', 'det [a b; c d] = ad − bc   ·   负数：翻面   ·   0：没有逆'],
  sys: ['A × x = b   ·   row moves keep the solutions   ·   one, none or infinitely many', 'A × x = b   ·   行变换不改变解   ·   一组解、无解或无穷多组'],
  dot: ['(a, b) · (c, d) = ac + bd   ·   0: right angle   ·   shadow of v on u = (u·v ÷ u·u) u', '(a, b) · (c, d) = ac + bd   ·   0：垂直   ·   v 在 u 上的影子 = (u·v ÷ u·u) u'],
  eig: ['M × v = λ × v   ·   v keeps its line, λ is the stretch', 'M × v = λ × v   ·   v 留在原来的直线上，λ 是拉伸的倍数'],
  basis: ['ours = B × theirs   ·   theirs = B⁻¹ × ours   ·   M on another grid = B⁻¹ M B', '我们的 = B × 他们的   ·   他们的 = B⁻¹ × 我们的   ·   M 在另一张网格上 = B⁻¹ M B'],
} };
if (typeof module !== 'undefined') module.exports = TEXT;
