/* Thought experiments, journeys, East-West pairs, fallacies and logic forms. Texts are [English, 中文].
   Nothing here has a "right" side: each option of an experiment says which thinkers stand closest to it. */
(function (root) {
'use strict';

/* Seven leanings. A choice in an experiment adds to some of them; each thinker has a rough profile on the same seven. */
const DIMS = [
  { k: 'out',   n: ['Outcomes', '看结果'],    d: ['Judge an act by what it brings about.', '看一件事带来的结果来判断对错。'] },
  { k: 'duty',  n: ['Principle', '守原则'],   d: ['Some things are right or wrong whatever follows.', '有些事无论结果如何都该做或不该做。'] },
  { k: 'char',  n: ['Character', '重品格'],   d: ['Ask what a good person would do and become.', '问一个好人会怎么做、会成为什么样的人。'] },
  { k: 'harm',  n: ['Community', '重群体'],   d: ['Family, roles and the common good come first.', '家庭、角色和共同利益优先。'] },
  { k: 'free',  n: ['Freedom', '重自由'],     d: ['Each person must choose and answer for their own life.', '每个人要自己选择，并为自己的人生负责。'] },
  { k: 'doubt', n: ['Doubt', '爱怀疑'],       d: ['Question what seems obvious before accepting it.', '对看似理所当然的事先问一问再接受。'] },
  { k: 'calm',  n: ['Letting go', '能放下'],  d: ['Peace comes from accepting what cannot be changed.', '接受无法改变的事，心才会安定。'] } ];
/* out duty char harm free doubt calm, each 0 to 3. A rough sketch for the "who thinks like you" screen, not a verdict. */
const VEC = Object.fromEntries(`heraclitus 0010122|socrates 0231132|plato 0232011|aristotle 1132101|diogenes 0020323|epicurus 2011213|epictetus 0231103|marcus 0332003|augustine 0322011|aquinas 0332001|machiavelli 3002120|hobbes 3103010|descartes 0110230|spinoza 0121113|locke 1211310|leibniz 0211101|hume 2021131|rousseau 0113310|kant 0321210|hegel 0213100|schopenhauer 0020013|mill 3011310|kierkegaard 0110320|marx 2003220|james 3011220|nietzsche 0020330|russell 2011230|wittgenstein 0011031|heidegger 0010221|popper 2001330|sartre 0100310|arendt 0212220|beauvoir 0101320|camus 0111321|rawls 1302200|foucault 0001230|singer 3101110|laozi 0011123|confucius 0233001|mozi 3103000|mencius 0232101|zhuangzi 0000333|xunzi 1223000|hanfei 3203010|huineng 0010223|zhuxi 0332001|wangyangming 1231101|hushi 3001230|fengyoulan 0122002|buddha 0121013|nagarjuna 0000033|shankara 0110013|gandhi 0332002|dogen 0120013|nishida 0011012|avicenna 0111001|ghazali 0211031`.split('|').map(s => { const [id, v] = s.split(' '); return [id, [...v].map(Number)]; }));

const LIST = [
{ id: 'trolley', hue: 6, t: ['The runaway tram', '失控的电车'], src: ['Philippa Foot, 1967; Judith Jarvis Thomson, 1976', '菲利帕·富特（1967年）；朱迪斯·汤姆森（1976年）'],
  set: ['A tram with no brakes is heading for five people on the track. You stand next to a lever. Pull it, and the tram turns onto a side track, where it will kill one person instead.', '一辆刹车失灵的电车正冲向轨道上的五个人。你站在道岔扳手旁边。扳动它，电车会转入岔道，但岔道上有一个人会被撞死。'],
  q: ['Do you pull the lever?', '你会扳动道岔吗？'],
  opts: [
    { l: ['Pull. One dies, five live', '扳。死一个人，救五个人'], d: { out: 2 }, w: ['mill', 'singer', 'mozi'], y: ['You counted lives. Mill and Singer judge an act by its results for everyone affected, and Mozi asked rulers to choose whatever benefits the most people.', '你考虑的是哪种选择能救下更多人。密尔和辛格重视行动给所有受影响的人带来的后果。墨子也主张执政者应当兴天下之利、除天下之害。'] },
    { l: ['Do not pull. I will not kill', '不扳。我不能亲手杀人'], d: { duty: 2 }, w: ['kant'], y: ['You drew a line between killing and letting die. Views built on duty, like Kant\'s, hold that some things may not be done to a person whatever the gain. Many who think this way still allow the lever, and refuse the push in the next case.', '你区分了主动致人死亡和任由他人死去。以义务为本的看法（例如康德）认为，有些事无论好处多大都不能对一个人做。不过持这种看法的人里，也有不少认为可以扳道岔，只是不能接受下一种情形里的“推人”。'] } ],
  twist: { set: ['Now there is no lever. You stand on a footbridge beside a very large stranger. If you push him onto the track, his body will stop the tram and the five will live. He will die.', '现在没有扳手了。你站在天桥上，身边是一个体形很大的陌生人。把他推下去，他的身体能挡住电车，五个人得救，他会死。'], q: ['Do you push him?', '你会把他推下去吗？'],
    opts: [
      { l: ['Push. The numbers are the same', '推。人数没有变'], d: { out: 2 }, w: ['singer'], y: ['A strict count of results gives the same answer as before. Singer argues that our reluctance here is a gut reaction, and a gut reaction is not a reason.', '只按结果计算，答案和刚才一样。辛格认为，我们在这里的抗拒只是一种本能反应，而本能反应不等于理由。'] },
      { l: ['Do not push. This is different', '不推。这次不一样'], d: { duty: 2 }, w: ['kant', 'aquinas'], y: ['Here the man himself is the tool that stops the tram. Kant forbids treating a person merely as a means. Aquinas\'s rule of double effect separates a death you foresee from a death you use.', '这一次，那个人本身成了挡车的工具。康德不允许把人仅仅当作手段。阿奎那的“双重效果原则”也区分了两种情况：预见到会有人死，和利用一个人的死。'] } ] },
  note: ['Most people pull the lever and refuse to push, although the numbers are equal. The case was built to ask what, apart from results, makes an act wrong.', '大多数人愿意扳道岔，却不愿推人，尽管人数相同。这个案例要问的正是：除了结果，还有什么让一件事成为错的。'], ideas: ['utilitarianism', 'categorical-imperative'] },

{ id: 'cave', hue: 1, t: ['The cave', '洞穴'], src: ['Plato, Republic, Book VII', '柏拉图《理想国》第七卷'],
  set: ['People have been chained in a cave since birth, facing a wall. Behind them a fire throws the shadows of carried objects onto the wall. Shadows are all they have ever seen. One prisoner is freed, climbs out, and sees the sun and real things for the first time.', '一群人从出生起就被锁在洞穴里，面朝洞壁。他们身后有一堆火，把来往搬运的东西的影子投在壁上。他们一辈子只见过影子。其中一个人被松开，爬出洞穴，第一次看到太阳和真实的事物。'],
  q: ['You are the freed prisoner. What do you do?', '假如你就是那个被解开锁链的人，你会怎么做？'],
  opts: [
    { l: ['Go back down and tell the others', '回到洞里，告诉其他人'], d: { harm: 2, duty: 1 }, w: ['plato', 'confucius'], y: ['Plato says those who have seen must go back and help govern, even if they are laughed at. Confucius also held that a person who understands should serve the world and not withdraw from it.', '柏拉图认为，看到真相的人必须回去参与治理，哪怕被人嘲笑。孔子也主张，明白道理的人应当入世做事，而不是避世。'] },
    { l: ['Stay in the sunlight', '留在阳光下'], d: { free: 1, calm: 2 }, w: ['epicurus', 'zhuangzi'], y: ['Epicurus advised a quiet life among friends, away from public affairs. Zhuangzi turned down high office because he preferred to stay free.', '伊壁鸠鲁劝人远离公共事务，和朋友过安静的生活。庄子拒绝了高官的聘请，宁愿保持自由。'] },
    { l: ['Ask whether the sunlit world is one more cave', '追问：外面的世界会不会是另一个洞穴？'], d: { doubt: 3 }, w: ['nagarjuna', 'hume'], y: ['You doubt the new view as much as the old one. Nāgārjuna argued that no account of how things finally are can stand on its own. Hume held that we never get behind our own impressions.', '你对新看到的东西和旧的一样怀疑。龙树认为，任何关于事物终极面貌的说法都无法独立成立。休谟认为，我们永远无法越过自己的印象去看事物本身。'] } ],
  note: ['Plato used the cave as a picture of education: turning the whole mind away from appearances and toward what is real, which he called the Forms.', '柏拉图用洞穴来比喻教育：让整个心灵从表象转向真实的东西，也就是他所说的“理念”。'], ideas: ['theory-of-forms', 'skepticism'] },

{ id: 'ship', hue: 4, t: ['The ship of Theseus', '忒修斯之船'], src: ['Plutarch, Life of Theseus; Hobbes added the second ship', '普鲁塔克《忒修斯传》；霍布斯补充了“第二艘船”'],
  set: ['A wooden ship is kept in harbour for centuries. Each time a plank rots, it is replaced with a new one. Tap the planks to replace them. In the end not one original plank is left.', '一艘木船在港口里保存了几百年。每烂掉一块木板，就换上一块新的。点一点木板来替换它们。最后，原来的木板一块也不剩了。'],
  q: ['Is it still the same ship?', '它还是原来那艘船吗？'],
  opts: [
    { l: ['Yes. Same shape, same job, same history', '是。形状、用途和经历都没变'], d: {}, w: ['aristotle'], y: ['Aristotle would look at form: a thing is what it is because of how it is organised and what it does, not because of the particular wood.', '亚里士多德会看“形式”：一个东西之所以是它，在于它的结构和功能，而不在于具体是哪些木头。'] },
    { l: ['No. It is a new ship made of new wood', '不是。那是新木头造的新船'], d: {}, w: ['hobbes'], y: ['You identify a thing with what it is made of. Hobbes sharpened the problem: suppose someone kept the old planks and put them back together. Which ship would be the original then?', '在你看来，一件东西之所以还是原来那一件，关键在于它的材料。霍布斯进一步追问：假如有人把旧木板都留着，重新拼成一艘船，那么哪一艘才是原来的？'] },
    { l: ['There is no deep answer. "Ship" is a name we use', '没有更深的答案。“船”只是我们用的一个名称'], d: { doubt: 2, calm: 1 }, w: ['buddha', 'nagarjuna', 'hume'], y: ['Buddhist thinkers say the same of a chariot and of a person: a handy name for parts working together. Hume said that sameness over time is something the mind adds.', '佛教思想家对车、对人也这样说：那只是对一组协同运作的部件的方便称呼。休谟认为，“一直是同一个”是心灵加上去的。'] } ],
  twist: { set: ['Someone saved every old plank and has now built them back into a ship. Two ships float side by side.', '有人把换下来的旧木板全部留着，现在又拼成了一艘船。两艘船并排停在水上。'], q: ['Which one is the ship of Theseus?', '哪一艘才是忒修斯之船？'],
    opts: [
      { l: ['The repaired one. It never stopped being the ship', '一直在修的那艘。它从没有中断过'], d: {}, w: ['aristotle'], y: ['You follow the unbroken history. Most accounts of identity over time start here: a thing can change its parts gradually and stay itself.', '你看重的是不间断的经历。讨论“同一性”的理论多半从这里出发：一个东西可以逐渐更换部件而仍是它自己。'] },
      { l: ['The rebuilt one. It has the original wood', '重新拼起来的那艘。它用的是原来的木头'], d: {}, w: ['hobbes'], y: ['You follow the material. This is the side of the puzzle that Hobbes brought out.', '你看重的是材料。这正是霍布斯指出的那一面。'] },
      { l: ['The question has no answer', '这个问题没有答案'], d: { doubt: 2 }, w: ['nagarjuna', 'wittgenstein'], y: ['Perhaps our word "same" was never made for such a case. Wittgenstein held that many philosophical puzzles arise when a word is pushed beyond its ordinary use.', '也许“同一个”这个词本来就不是为这种情况准备的。维特根斯坦认为，很多哲学难题都是把词语用到日常用法之外时产生的。'] } ] },
  note: ['The puzzle is about what sameness over time consists in. It comes back whenever we ask whether a person whose body and memories change is still the same person.', '这个难题问的是：“随着时间推移仍是同一个”到底指什么。每当我们问一个身体和记忆都在变化的人是否还是同一个人，它就会回来。'], ideas: ['no-self', 'bundle-theory'] },

{ id: 'butterfly', hue: 3, t: ['The butterfly dream', '庄周梦蝶'], src: ['Zhuangzi, chapter 2', '《庄子·齐物论》'],
  set: ['Zhuangzi once dreamed he was a butterfly, fluttering about happily, with no idea that he was Zhuangzi. Then he woke, and there he was, plainly Zhuangzi. But he could not tell: had Zhuangzi dreamed of being a butterfly, or was a butterfly now dreaming of being Zhuangzi?', '庄周有一次梦见自己变成蝴蝶，翩翩飞舞，十分快活，完全不知道自己是庄周。忽然醒来，分明又是庄周。可他分不清：是庄周做梦变成了蝴蝶，还是蝴蝶做梦变成了庄周？'],
  q: ['Can you prove that you are awake right now?', '你能证明自己此刻是醒着的吗？'],
  opts: [
    { l: ['Yes. Even in a dream, I am the one thinking', '能。就算在做梦，思考的那个也是我'], d: { doubt: 1, free: 1 }, w: ['descartes', 'augustine'], y: ['Descartes pushed the dream doubt as far as it would go and found one thing it could not touch: if I doubt, I exist. Augustine had made a similar point centuries earlier: if I am mistaken, I am.', '笛卡尔把梦的怀疑推到极限，发现有一件事怀疑不了：只要我在怀疑，我就存在。奥古斯丁在一千多年前说过类似的话：即使我弄错了，弄错的那个我也存在。'] },
    { l: ['No, and that is fine', '不能，但没关系'], d: { calm: 2, doubt: 2 }, w: ['zhuangzi'], y: ['Zhuangzi does not try to settle it. He calls it the transformation of things: the two states really differ, yet neither gets the last word.', '庄子并不想分出结果。他把这叫作“物化”：两种状态确实不同，但谁也不是最终的标准。'] },
    { l: ['No, and that troubles me', '不能，这让我不安'], d: { doubt: 3 }, w: ['ghazali', 'hume'], y: ['Al-Ghazālī asked the same question: waking shows our dreams to be false, so could a further state show waking to be false? The doubt threw him into a crisis that he described in his autobiography.', '安萨里问过同样的问题：醒来之后才知道梦是假的，那么会不会有更进一步的状态，让我们发现醒着时所见的也是假的？这种怀疑使他陷入一场精神危机，他在自传里记下了这段经历。'] } ],
  note: ['Descartes used a dream to search for certainty. Zhuangzi used one to loosen our grip on any fixed point of view. One puzzle, two opposite uses.', '笛卡尔用梦来寻找确定的东西，庄子用梦来松开我们对固定立场的执着。同一个难题，用法正好相反。'], ideas: ['skepticism', 'cogito'] },

{ id: 'well', hue: 2, t: ['The child at the well', '孺子将入于井'], src: ['Mencius 2A6', '《孟子·公孙丑上》'],
  set: ['You suddenly see a small child crawling toward the edge of an open well. You do not know the family. Nobody is watching, and nobody will ever learn what you did. Mencius says that anyone at all would feel a jolt of alarm and pity.', '你忽然看见一个小孩正朝井口爬去，眼看就要掉下去。你不认识他的家人。周围没有人，也不会有人知道你做了什么。孟子说，任何人在这一刻都会感到惊恐和不忍。'],
  q: ['Where does that jolt come from?', '这种不忍从哪里来？'],
  opts: [
    { l: ['We are born with it', '是天生的'], d: { char: 2, harm: 1 }, w: ['mencius', 'rousseau', 'hume'], y: ['Mencius used this very case: the alarm is a sprout of goodness that everyone has and that only needs to be grown. Rousseau spoke of natural pity, and Hume of a sympathy built into us.', '孟子用的正是这个例子：这份不忍是人人都有的善的萌芽（“端”），只需要扩充它。卢梭讲过天然的怜悯心，休谟讲过人生来就有的同情。'] },
    { l: ['We were taught it', '是后天教出来的'], d: { harm: 2, duty: 1 }, w: ['xunzi', 'locke'], y: ['Xunzi held that human nature pulls toward self-interest and that goodness is made by teaching and ritual, as a bent board is steamed straight. Locke described the mind at birth as a blank sheet.', '荀子认为，人的本性倾向于自利，善是靠教化和礼制“做”出来的，就像弯木要蒸过、矫正才能变直。洛克则把初生的心灵比作一张白纸。'] },
    { l: ['It is fear for ourselves in disguise', '其实是替自己害怕'], d: { out: 1, doubt: 2 }, w: ['hobbes', 'hanfei'], y: ['Hobbes explained pity as imagining the same misfortune happening to oneself. Han Feizi built his politics on the view that people respond to gain and loss, not to kindness.', '霍布斯把怜悯解释为设想同样的不幸落到自己身上。韩非的政治主张建立在一个判断上：人回应的是利害，而不是仁爱。'] } ],
  note: ['Mencius\'s point is that the feeling comes before any thought of reward or reputation. Whether goodness is inborn was argued in Chinese thought for two thousand years.', '孟子要说的是：这种感受出现在任何关于回报或名声的盘算之前。善是不是天生的，在中国思想史上争论了两千年。'], ideas: ['human-nature-good', 'human-nature-bad', 'tabula-rasa'] },

{ id: 'machine', hue: 5, t: ['The experience machine', '体验机'], src: ['Robert Nozick, 1974', '罗伯特·诺齐克，1974年'],
  set: ['A machine can give you any experiences you like for the rest of your life: love, success, adventure. Once inside, you will not know it is a machine. Your body will float in a tank.', '有一台机器，可以在你的余生里给你任何想要的体验：爱情、成功、冒险。进去以后，你不会知道那是机器。你的身体会漂浮在一个水箱里。'],
  q: ['Do you plug in for life?', '你愿意接入这台机器，在它营造的体验中度过余生吗？'],
  opts: [
    { l: ['Plug in', '接入'], d: { out: 2 }, w: [], y: ['If the only thing that matters is how life feels from the inside, the machine is a good bargain. That is hedonism in its simplest form, held by Jeremy Bentham, the founder of utilitarianism.', '如果唯一重要的是从内部感受到的生活，那么这台机器很划算。这是最简单形式的快乐主义，功利主义的创始人边沁就持这种看法。'] },
    { l: ['Stay out', '不接入'], d: { char: 2, free: 1 }, w: ['aristotle', 'mill'], y: ['Nozick expected this answer: we want to do things and to be a certain kind of person, not only to have the feelings. Aristotle defined a good life as activity, and Mill ranked some pleasures above others.', '诺齐克预料到大多数人会这样选：我们想真正去做事、成为某种人，而不只是拥有那些感受。亚里士多德把好的人生定义为一种活动，密尔也认为快乐有高低之分。'] },
    { l: ['It makes no difference. Life is already like this', '没有区别，生活本来就是这样'], d: { doubt: 2, calm: 1 }, w: ['shankara', 'zhuangzi'], y: ['Śaṅkara taught that the everyday world is itself an appearance laid over what is real. Zhuangzi asked how we know that we are not dreaming now.', '商羯罗认为，日常世界本身就是覆盖在真实之上的一层显现。庄子问过：我们怎么知道自己现在不是在做梦？'] } ],
  note: ['Nozick built the machine as an argument against hedonism: if we refuse to plug in, something besides pleasure must matter to us.', '诺齐克设计这台机器是为了反驳快乐主义：如果我们不愿接入，那就说明除了快乐，还有别的东西对我们重要。'], ideas: ['eudaimonia', 'utilitarianism'] },

{ id: 'veil', hue: 0, t: ['The veil of ignorance', '无知之幕'], src: ['John Rawls, A Theory of Justice, 1971', '罗尔斯《正义论》，1971年'],
  set: ['You are about to be born into a society, and you may choose its rules first. You do not know who you will be: rich or poor, healthy or ill, gifted or not, in the majority or not. The bars show the income of five equal groups.', '你即将出生在一个社会里，可以先选定它的规则。但你不知道自己会是谁：富还是穷，健康还是多病，有没有天赋，属于多数还是少数。图中的柱子表示人数相等的五个阶层的收入。'],
  q: ['Which society do you choose?', '你选哪一个社会？'],
  opts: [
    { l: ['A. The highest average, but the bottom is very poor', 'A：平均收入最高，但底层很穷'], d: { out: 2 }, w: ['mill'], y: ['Choosing the highest total or average is the utilitarian answer, defended in this setting by the economist John Harsanyi. It bets on the average and accepts the risk of landing at the bottom.', '选择总量或平均值最高，是功利主义的答案，经济学家海萨尼曾在这个设定下为它辩护。这是押注于平均值，并接受落在底层的风险。'] },
    { l: ['B. A lower average, but the bottom is as well off as possible', 'B：平均收入低一些，但底层尽可能好'], d: { duty: 2, harm: 1 }, w: ['rawls'], y: ['This is Rawls\'s own answer, the difference principle: inequalities are acceptable only if they leave the worst-off better off than they would otherwise be.', '这是罗尔斯自己的答案，即“差别原则”：不平等只有在让处境最差的人比其他安排下更好时，才是可以接受的。'] },
    { l: ['C. Everyone exactly equal', 'C：所有人完全一样'], d: { harm: 2 }, w: ['rousseau'], y: ['Strict equality puts sharing first. Rousseau held that no citizen should be rich enough to buy another, and none so poor as to have to sell himself.', '完全平等把“共享”放在首位。卢梭认为，任何公民都不应富到能买下别人，也不应穷到不得不出卖自己。'] } ],
  note: ['The veil is a test of fairness: rules are just if you would accept them without knowing your own place under them.', '无知之幕是对公平的一种检验：如果你在不知道自己处于什么位置时仍愿意接受某套规则，这套规则才算公正。'], ideas: ['veil-of-ignorance', 'social-contract'] },

{ id: 'ring', hue: 5, t: ['The ring of Gyges', '裘格斯的戒指'], src: ['Plato, Republic, Book II', '柏拉图《理想国》第二卷'],
  set: ['A shepherd finds a ring that makes him invisible whenever he turns it. Nobody can ever catch him. In the story he uses it to seize a kingdom. Now the ring is on your finger.', '一个牧羊人捡到一枚戒指，转动它就能隐身，谁也抓不到他。故事里，他靠这枚戒指夺取了王位。现在，戒指戴在你手上。'],
  q: ['With no chance of being caught, would you still act justly?', '在绝对不会被发现的情况下，你还会做正当的事吗？'],
  opts: [
    { l: ['Yes. Being just is good for me, seen or unseen', '会。做正当的事对我自己就是好的，不管有没有人看见'], d: { char: 3 }, w: ['plato', 'confucius'], y: ['This is the answer Plato spends the rest of the book defending: justice is the health of the soul. The Confucian classics ask the same of a person who is alone: be watchful over yourself when nobody sees.', '这是柏拉图在全书余下部分所辩护的答案：正义是灵魂的健康。儒家经典对独处的人提出同样的要求，即“慎独”：没有人看见时也要谨慎对待自己。'] },
    { l: ['Yes. A rule does not change when nobody is looking', '会。没人看着，规则也不会改变'], d: { duty: 3 }, w: ['kant'], y: ['For Kant the test of an act is whether its rule could hold for everyone. Whether anyone is watching does not come into it.', '在康德看来，检验一个行为的标准是它所依据的规则能否对所有人都成立。有没有人看见，与此无关。'] },
    { l: ['No. People are honest because they are watched', '不会。人守规矩是因为有人看着'], d: { doubt: 1, out: 1 }, w: ['hobbes', 'hanfei'], y: ['That is the challenge Glaucon puts in the story. Hobbes agreed that without a power to fear, agreements are only words. Han Feizi advised rulers to rely on law and punishment, not on virtue.', '这正是故事里格劳孔提出的挑战。霍布斯也认为，没有令人畏惧的权力，约定只是空话。韩非劝君主依靠法令和赏罚，而不是依靠德行。'] } ],
  note: ['The story asks whether justice is worth having for its own sake, or only for the reputation it brings.', '这个故事问的是：正义本身就值得拥有，还是只因为它带来的名声才值得？'], ideas: ['virtue-ethics', 'social-contract'] },

{ id: 'pond', hue: 1, t: ['The drowning child', '落水的孩子'], src: ['Peter Singer, 1972', '彼得·辛格，1972年'],
  set: ['On your way to work you pass a shallow pond. A small child is drowning in it. You can wade in and pull the child out easily, but your new shoes, a week\'s pay, will be ruined. Almost everyone says: save the child. Now suppose a child far away will die unless you give the same amount to an aid group.', '上班路上，你经过一个浅水塘，一个小孩正在水里挣扎。你走下去就能轻松把他拉上来，但脚上那双花了一周工资的新鞋会报废。几乎所有人都说：救。现在假设，远方有一个孩子，除非你把同样多的钱捐给救助机构，否则就会死去。'],
  q: ['Is helping the distant child the same duty?', '我们对远方的孩子也负有同样的救助义务吗？'],
  opts: [
    { l: ['Yes. Distance changes nothing', '是。距离不改变什么'], d: { out: 2, duty: 1 }, w: ['singer', 'mozi'], y: ['This is Singer\'s conclusion: if we can prevent something very bad at small cost to ourselves, we ought to, near or far. Mozi taught care for all without distinction, treating other families and states as one\'s own.', '这是辛格的结论：如果只需付出很小的代价就能阻止很坏的事，我们就应当去做，无论远近。墨子主张“兼爱”，对所有人一视同仁，把别人的家、别人的国看作自己的。'] },
    { l: ['No. Those near me come first', '不是。身边的人优先'], d: { harm: 2, char: 1 }, w: ['confucius', 'mencius'], y: ['Confucians defend care that comes in degrees: love begins in the family and is extended outward step by step. Mencius attacked Mozi\'s equal care for all as a denial of one\'s own father.', '儒家主张爱有差等：爱从家庭开始，一步步向外推开。孟子批评墨子的“兼爱”等于“无父”。'] },
    { l: ['Helping far away is generous, not required', '帮助远方的人是慷慨，不是义务'], d: { free: 2 }, w: ['locke'], y: ['This is the common view that Singer set out to challenge: duty is about not harming others, and help beyond that is charity. Thinkers who stress individual rights, in the tradition of Locke, draw the line here.', '这是辛格要挑战的常见看法：义务在于不伤害别人，超出这一点的帮助属于慈善。强调个人权利的思想家（洛克一系的传统）就把界线划在这里。'] } ],
  note: ['Singer\'s argument starts from a case where everyone agrees, then asks what, other than distance, could justify treating the second case differently.', '辛格的论证从一个人人同意的例子出发，然后追问：除了距离，还有什么理由能让我们区别对待第二种情形？'], ideas: ['utilitarianism', 'universal-love', 'ren'] },

{ id: 'room', hue: 4, t: ['The Chinese room', '中文房间'], src: ['John Searle, 1980', '约翰·塞尔，1980年'],
  set: ['A man who knows no Chinese sits in a room with a huge rule book. Notes written in Chinese are passed in. He follows the rules, matching shapes to shapes, and passes notes back out. To the people outside, the answers read like those of a fluent speaker.', '一个完全不懂中文的人坐在房间里，手边有一本巨大的规则手册。有人从外面递进写着中文的纸条。他按规则查找，对照字形，写出回复再递出去。在外面的人看来，这些回答和中文流利的人写的没有区别。'],
  q: ['Does anything in that room understand Chinese?', '房间里的人懂中文吗？把人、规则和整个房间合起来看呢？'],
  opts: [
    { l: ['No. Following rules is not understanding', '没有。按规则操作不等于理解'], d: { doubt: 1 }, w: [], y: ['This is Searle\'s own conclusion: a program handles symbols by their shape, and shape alone never gives meaning. So running the right program is not enough to have a mind.', '这是塞尔自己的结论：程序只按符号的形状处理符号，而形状本身不产生意义。所以，运行正确的程序并不足以拥有心灵。'] },
    { l: ['Yes. The whole system understands', '有。整个系统是懂的'], d: { out: 1 }, w: [], y: ['This is the best-known reply to Searle: the man is only one part, like a single brain cell. Alan Turing had proposed judging by behaviour: if the answers cannot be told apart from a person\'s, call it thinking.', '这是对塞尔最有名的回应：那个人只是系统的一部分，就像一个脑细胞。图灵曾提议按行为来判断：如果它的回答和人的回答无法区分，就可以说它在思考。'] },
    { l: ['It depends on what "understand" means', '要看“懂”是什么意思'], d: { doubt: 2 }, w: ['wittgenstein'], y: ['Wittgenstein held that the meaning of a word is its use in a shared practice. On that view the real question is how we use the word "understand", and whether the room takes part in that practice.', '维特根斯坦认为，一个词的意义就是它在共同生活实践中的用法。照这种看法，真正的问题是我们怎样使用“懂”这个词，以及这个房间是否参与了这种实践。'] } ],
  note: ['Searle aimed the argument at the claim that a computer running the right program would literally have a mind. The debate is still open.', '塞尔的论证针对的是这样一种主张：运行了正确程序的计算机就真的拥有心灵。这场争论至今没有定论。'], ideas: ['language-games', 'mind-body-dualism', 'thought-experiment'] },

{ id: 'chariot', hue: 3, t: ['The chariot', '那先比丘的车'], src: ['The Questions of King Milinda (Milindapañha)', '《弥兰陀王问经》（汉译《那先比丘经》）'],
  set: ['A king asks the monk Nāgasena who he is. The monk asks back: the chariot you came in, is it the axle? The wheels? The frame? The king says no each time. Then where is the chariot? "Chariot", says the monk, is a name for the parts working together. And so is "Nāgasena".', '国王问比丘那先：你是谁？那先反问：您乘来的车，是车轴吗？是车轮吗？是车厢吗？国王一一否定。那么车在哪里？那先说，“车”只是这些部件合在一起时的名称，“那先”也是如此。'],
  q: ['Is there a "you" over and above your body, thoughts and memories?', '在身体、念头和记忆之外，还有一个“你”吗？'],
  opts: [
    { l: ['Yes. A self that has them', '有。有一个拥有这些的自我'], d: {}, w: ['descartes', 'avicenna', 'shankara'], y: ['Descartes held that he is a thinking thing, distinct from his body. Avicenna imagined a man floating with no sensations at all who would still know that he exists. Śaṅkara taught that the true self is unchanging awareness.', '笛卡尔认为自己是一个在思考的东西，与身体不同。伊本·西那设想过一个悬浮在空中、没有任何感觉的人，他仍会知道自己存在。商羯罗认为，真正的自我是不变的觉知。'] },
    { l: ['No. There is only the stream', '没有。只有不断流动的经验'], d: { calm: 2, doubt: 1 }, w: ['buddha', 'hume'], y: ['The Buddha taught that nothing in us is a fixed, lasting self. Hume looked inward and reported that he only ever found particular perceptions, never the one who has them.', '佛陀教导说，我们身上没有任何固定不变的自我。休谟向内观察后说，他找到的只有一个个具体的知觉，从没有找到拥有知觉的那个“我”。'] },
    { l: ['The self is what I make by choosing', '自我是我通过选择造出来的'], d: { free: 3 }, w: ['sartre', 'beauvoir'], y: ['For Sartre a person has no nature fixed in advance and becomes someone through choices. Beauvoir applied the thought to how a person becomes a woman.', '在萨特看来，人没有预先确定的本性，是通过选择才成为某个人的。波伏瓦用这个想法来说明一个人如何成为女人。'] } ],
  note: ['The dialogue is one of the clearest statements of the Buddhist teaching of no-self, written as a conversation between a Greek king and an Indian monk.', '这段对话是对佛教“无我”学说最清楚的表述之一，写成一位希腊国王和一位印度比丘之间的问答。'], ideas: ['no-self', 'bundle-theory', 'mind-body-dualism', 'existence-precedes-essence'] },

{ id: 'sisyphus', hue: 6, t: ['Sisyphus', '西西弗斯'], src: ['Greek myth; Albert Camus, 1942', '希腊神话；加缪，1942年'],
  set: ['The gods condemn Sisyphus to roll a rock up a mountain. Each time he nears the top, it rolls back down, and he must start again, for ever. Nothing will ever come of it.', '诸神罚西西弗斯把一块巨石推上山。每次快到山顶，石头就滚回山脚，他只能重新开始，永远如此。这件事永远不会有结果。'],
  q: ['Suppose life is like that. How do you answer?', '如果这一生要原样重复无数次，你会如何面对？'],
  opts: [
    { l: ['Keep pushing with open eyes, and own it', '看清这一点，继续推，并把它当作自己的事'], d: { free: 2, calm: 1 }, w: ['camus'], y: ['This is Camus\'s answer: admit that there is no final meaning, refuse both despair and false comfort, and live fully anyway. He ends by imagining Sisyphus happy.', '这是加缪的回答：承认没有终极意义，既不绝望，也不接受虚假的安慰，照样充分地活。他在文章结尾设想西西弗斯是幸福的。'] },
    { l: ['Make my own meaning and values', '自己创造意义和价值'], d: { free: 3 }, w: ['nietzsche', 'sartre'], y: ['Nietzsche called for people strong enough to say yes to their life as it is and to create values of their own. Sartre said we are responsible for what we make of ourselves.', '尼采期待有人足够强大，能对自己的人生原样说“是”，并创造自己的价值。萨特说，我们要对自己把自己造成什么样负责。'] },
    { l: ['Trust in something beyond the mountain', '信靠山之外的东西'], d: { duty: 1, calm: 1 }, w: ['kierkegaard', 'augustine'], y: ['Kierkegaard held that reason runs out and a person must commit by a leap of faith. Augustine wrote that the heart is restless until it rests in God.', '克尔凯郭尔认为，理性有走不下去的地方，人必须凭“信仰的一跃”作出承担。奥古斯丁写道，人的心在安息于上帝之前不得安宁。'] },
    { l: ['Stop needing the rock to reach the top', '不再需要石头到达山顶'], d: { calm: 3 }, w: ['buddha', 'epictetus', 'zhuangzi'], y: ['The Buddha traced suffering to craving and taught how to release it. Epictetus separated what is up to us from what is not. Zhuangzi praised going along with change.', '佛陀把痛苦的根源归于渴求，并教人如何放下。爱比克泰德区分了取决于我们的事和不取决于我们的事。庄子称赞顺应变化。'] } ],
  note: ['Camus named the gap between our wish for meaning and a silent world the absurd. The options here are the main answers philosophy has given.', '加缪把“人渴望意义”与“世界沉默不答”之间的落差称为荒诞。这里的几个选项，是哲学给出过的主要回答。'], ideas: ['the-absurd', 'leap-of-faith', 'will-to-power', 'four-noble-truths', 'dichotomy-of-control'] },

{ id: 'nature', hue: 2, t: ['The state of nature', '自然状态'], src: ['Hobbes, 1651; Locke, 1689; Rousseau, 1755; Xunzi, 3rd century BCE', '霍布斯（1651年）；洛克（1689年）；卢梭（1755年）；荀子（公元前3世纪）'],
  set: ['Imagine there is no government at all: no laws, no police, no courts. People live side by side with the same needs and roughly the same strength.', '设想完全没有政府：没有法律，没有警察，没有法庭。人们比邻而居，需求相同，力量也大致相当。'],
  q: ['What happens?', '会发生什么？'],
  opts: [
    { l: ['Fear and fighting', '恐惧和争斗'], d: { harm: 2, out: 1 }, w: ['hobbes', 'xunzi', 'hanfei'], y: ['Hobbes pictured a war of all against all and concluded that people would hand power to a ruler in exchange for safety. Xunzi said that desires without limits lead to strife, which is why the sage kings made ritual and rules.', '霍布斯设想的是“一切人对一切人的战争”，并由此推论人们会把权力交给一位统治者以换取安全。荀子说，欲望没有限度就会争夺，所以先王才制定了礼义。'] },
    { l: ['Mostly peace', '大体和平'], d: { free: 2, char: 1 }, w: ['rousseau', 'mencius'], y: ['Rousseau held that people are peaceful by nature and that property and society corrupted them. Mencius taught that the sprouts of goodness are in everyone.', '卢梭认为人天性平和，是私有财产和社会使人败坏。孟子认为人人都有善的萌芽。'] },
    { l: ['People get along, but disputes have no fair judge', '大家还能相处，但发生纠纷时没有公正的裁判'], d: { free: 2, duty: 1 }, w: ['locke'], y: ['This is Locke\'s version: people already have rights to life, liberty and property, and they form a government only to protect them. A government that fails in this may be replaced.', '这是洛克的版本：人本来就有生命、自由和财产的权利，建立政府只是为了保护这些权利。做不到这一点的政府可以被更换。'] } ],
  note: ['Each picture of life without government leads to a different view of what government is for and how much power it should have.', '对“没有政府的生活”的每一种设想，都会引出一种关于政府为何存在、权力应有多大的看法。'], ideas: ['state-of-nature', 'social-contract', 'natural-rights', 'human-nature-bad'] },

{ id: 'sheep', hue: 0, t: ['The stolen sheep', '其父攘羊'], src: ['Analects 13.18; Han Feizi, "The Five Vermin"', '《论语·子路》；《韩非子·五蠹》'],
  set: ['A man steals a sheep, and his son knows. The local governor is proud of a villager called Upright Gong, who reported his own father for exactly this.', '有个人偷了一只羊，他的儿子知道这件事。当地的长官很得意，因为乡里有个叫“直躬”的人，父亲偷羊，他去告发了。'],
  q: ['You are the son. Do you report your father?', '假如你是这个儿子，你会告发父亲吗？'],
  opts: [
    { l: ['No. I cover for him', '不。我替他隐瞒'], d: { harm: 2, char: 2 }, w: ['confucius', 'mencius'], y: ['Confucius answered that where he came from, fathers cover for sons and sons for fathers, and uprightness lies in that. For Confucians, the family bond is where morality grows.', '孔子回答说，在他的家乡，父亲替儿子隐瞒，儿子替父亲隐瞒，正直就在其中。在儒家看来，亲情是道德生长的地方。'] },
    { l: ['Yes. The law is the same for everyone', '告发。法律对谁都一样'], d: { duty: 2, out: 1 }, w: ['hanfei', 'kant'], y: ['Han Feizi used this story to argue that private loyalty and public law pull apart, and that a state must side with law. Kant would ask whether a rule of hiding crimes could hold for everyone.', '韩非用这个故事说明私人的忠诚和国家的法令是冲突的，国家必须站在法令一边。康德会问：“替人隐瞒罪行”这条规则，能不能对所有人都成立？'] },
    { l: ['I urge him to give it back, and say nothing', '我劝他把羊还回去，但不去告发'], d: { char: 2, calm: 1 }, w: [], y: ['A middle path that many readers take: neither betray him nor join in. The Analects also asks a child to remonstrate gently with a parent who does wrong.', '这是许多读者选择的中间道路：既不出卖父亲，也不同流合污。《论语》里也要求子女在父母有过错时委婉地劝谏。'] } ],
  note: ['The clash between family loyalty and impartial law is one of the oldest debates in Chinese philosophy. Plato\'s Euthyphro also opens with a son taking his father to court.', '亲情与不偏不倚的法律之间的冲突，是中国哲学中最古老的争论之一。柏拉图的《游叙弗伦》也是从一个儿子控告父亲开始的。'], ideas: ['ren', 'rule-by-law', 'li-ritual'] } ];

/* East meets West: [eastern thinker, western thinker, what they share, where they part] */
const PAIRS = [
  ['confucius', 'aristotle', ['Virtue is a habit built by practice, and the right act lies between too much and too little.', '德行是靠练习养成的习惯，恰当的做法在“过”与“不及”之间。'], ['Aristotle aims at the flourishing of a citizen in a city. Confucius roots virtue in family roles and ritual.', '亚里士多德着眼于城邦公民个人的幸福，孔子则把德行扎根在家庭角色和礼之中。']],
  ['mencius', 'rousseau', ['People are good by nature, and a bad environment spoils them.', '人的本性是善的，是坏的环境把人带坏。'], ['Mencius trusts teaching and good rulers to grow the sprouts. Rousseau blames society and property themselves.', '孟子相信教化和仁君能让善的萌芽长大，卢梭则把问题归于社会和私有财产本身。']],
  ['xunzi', 'hobbes', ['Left to themselves, people\'s desires bring conflict, so order has to be built.', '任由人的欲望发展就会带来争夺，所以秩序必须靠人为建立。'], ['Xunzi relies on ritual and teaching to reshape people. Hobbes relies on a ruler whose power everyone fears.', '荀子依靠礼和教化来改造人，霍布斯依靠一个人人畏惧的统治者。']],
  ['hanfei', 'machiavelli', ['A ruler should count on law, reward and fear, not on being virtuous or loved.', '君主应当依靠法令、赏罚和威慑，而不是依靠德行或爱戴。'], ['Han Feizi designs a system that works even with an average ruler. Machiavelli advises a skilful prince on seizing his chances.', '韩非设计的是一套平庸的君主也能运转的制度，马基雅维利则是教一位有能力的君主抓住时机。']],
  ['mozi', 'mill', ['Judge actions and policies by the benefit they bring to everyone.', '按照给所有人带来的利益来评判行为和政策。'], ['Mozi counts benefit as wealth, population and order, and appeals to the will of Heaven. Mill counts happiness and ranks pleasures by quality.', '墨子把“利”理解为富足、人口和安定，并诉诸“天志”；密尔衡量的是幸福，还按质量给快乐分了等级。']],
  ['zhuangzi', 'descartes', ['A dream shows that I cannot be sure I am awake.', '梦说明我无法确定自己是醒着的。'], ['Descartes uses the doubt to reach a certainty. Zhuangzi lets the doubt stand and finds freedom in it.', '笛卡尔借这种怀疑找到一个确定的起点，庄子让怀疑留在那里，并从中得到自在。']],
  ['buddha', 'hume', ['Look inside and you find changing experiences, never a lasting self.', '向内观察，找到的只是不断变化的经验，没有一个恒常的自我。'], ['For the Buddha, seeing this ends suffering. For Hume it is a puzzle about the mind that he leaves unsolved.', '在佛陀那里，看清这一点可以止息痛苦；在休谟那里，这是一个关于心灵的难题，他没有给出解答。']],
  ['laozi', 'heraclitus', ['Everything flows, and opposites depend on each other.', '万物都在流变，对立的两面彼此依存。'], ['Heraclitus sees strife as what drives all things. Laozi advises yielding, like water.', '赫拉克利特认为斗争推动万物，老子则劝人像水一样柔顺不争。']],
  ['zhuxi', 'plato', ['Behind each thing is a pattern that makes it what it is, and the mind can know it.', '每个事物背后都有使它成为它的道理，而心可以认识这个道理。'], ['Plato\'s Forms exist apart from things. Zhu Xi\'s principle is never found without the stuff it shapes.', '柏拉图的理念独立于事物之外，朱熹的“理”则从不离开它所赋形的“气”。']],
  ['ghazali', 'hume', ['We see one event follow another, never the tie that makes it follow.', '我们只看到一件事跟着另一件事发生，从没看到让它必然发生的那个联系。'], ['Al-Ghazālī concludes that God causes each event directly. Hume concludes that our belief in causes rests on habit.', '安萨里的结论是每件事都由真主直接造成，休谟的结论是我们对因果的信念出于习惯。']],
  ['shankara', 'spinoza', ['There is only one reality, and separate things are ways in which it appears.', '实在只有一个，各个分立的事物只是它显现的方式。'], ['Śaṅkara\'s one reality is pure awareness, and the many things are appearance. Spinoza\'s is God or Nature, understood through its laws.', '商羯罗所说的唯一实在是纯粹的觉知，万物只是显现；斯宾诺莎所说的是“神或自然”，要通过它的规律来理解。']],
  ['nishida', 'james', ['Experience comes first, before it is split into someone who knows and something known.', '经验在先，然后才被分成“认识者”和“被认识的东西”。'], ['James kept this as a working method. Nishida built it into a full system and joined it with Zen practice.', '詹姆斯把它当作一种研究方法，西田则把它发展成完整的体系，并与禅的修行结合起来。']],
  ['buddha', 'epictetus', ['Suffering comes from wanting what is not in our power, and the cure is to train the mind.', '痛苦来自想要自己掌握不了的东西，解决的办法是训练自己的心。'], ['The Stoic aim is to live by reason, in agreement with nature. The Buddhist aim is to end craving altogether.', '斯多葛派的目标是依照理性、顺应自然地生活，佛教的目标是彻底止息渴求。']] ];

const FALLACIES = [
  { id: 'adhom', n: ['Attacking the person', '人身攻击'], d: ['Rejecting a claim because of who says it, not because of what is wrong with it.', '因为说话的人而否定一个说法，而不是指出这个说法错在哪里。'],
    ex: [['"You say sugar is bad for me? You failed chemistry at school."', '“你说糖对身体不好？你上学时化学都不及格。”'], ['"Why listen to her plan for the park? She does not even own a house here."', '“她对公园的方案有什么好听的？她在这里连房子都没有。”']] },
  { id: 'straw', n: ['Straw man', '稻草人'], d: ['Replacing someone\'s view with a weaker version and attacking that instead.', '把对方的观点换成一个更弱的版本，然后去攻击这个版本。'],
    ex: [['"He wants fewer cars in the centre. So he wants us all to walk everywhere in the rain."', '“他主张减少市中心的汽车。也就是说，他要我们所有人下雨天也走路。”'], ['"She asked for less homework. Apparently she thinks children should learn nothing."', '“她要求少布置一点作业。看来她觉得孩子什么都不用学。”']] },
  { id: 'authority', n: ['Appeal to authority', '诉诸权威'], d: ['Treating a claim as true only because a famous or powerful person said it, outside what they know.', '仅仅因为某位名人或有权势的人说过，就认定一个说法是对的，而这件事并不在他的专长之内。'],
    ex: [['"This diet must work. A famous football player recommends it."', '“这种减肥法一定有效，一位著名足球运动员都推荐。”'], ['"A film star says the bridge is unsafe, so it should be closed."', '“一位电影明星说这座桥不安全，所以应该把它封了。”']] },
  { id: 'dilemma', n: ['False choice', '非此即彼'], d: ['Offering only two options when there are more.', '明明有更多选择，却只给出两个。'],
    ex: [['"Either we ban all phones in school or pupils will learn nothing."', '“要么学校里全面禁止手机，要么学生什么也学不到。”'], ['"If you are not with us on every point, you are against us."', '“你不是每一条都支持我们，那就是反对我们。”']] },
  { id: 'slope', n: ['Slippery slope', '滑坡谬误'], d: ['Claiming that one small step must lead to a disaster, without showing why each further step would follow.', '声称迈出一小步就必然导致灾难，却不说明后面的每一步为什么会发生。'],
    ex: [['"If we let pupils choose one book, soon they will choose the teachers, and then there will be no school at all."', '“要是让学生自己选一本书，他们很快就要自己选老师，最后学校就办不下去了。”'], ['"Skip one run and you will never exercise again."', '“少跑一次步，你以后就再也不会锻炼了。”']] },
  { id: 'circle', n: ['Circular reasoning', '循环论证'], d: ['Using the conclusion as one of its own reasons.', '把结论当作支持它自己的理由。'],
    ex: [['"This newspaper always tells the truth. I know because it says so on page one."', '“这份报纸从来只说真话。我知道，因为它在头版就是这么写的。”'], ['"He is the best candidate because no other candidate is better."', '“他是最好的候选人，因为没有哪个候选人比他更好。”']] },
  { id: 'hasty', n: ['Hasty generalisation', '以偏概全'], d: ['Drawing a rule about all cases from a few.', '只根据少数几个例子，就得出关于全部情况的结论。'],
    ex: [['"I met two rude people from that town. Everyone there is rude."', '“我遇到过两个那个城市的人，都很没礼貌。那里的人都没礼貌。”'], ['"My grandfather smoked and lived to ninety, so smoking is harmless."', '“我爷爷抽烟，活到九十岁，可见抽烟没有害处。”']] },
  { id: 'posthoc', n: ['After, therefore because', '把先后当因果'], d: ['Assuming that because one thing came after another, the first caused it.', '因为一件事发生在另一件事之后，就认定前者是后者的原因。'],
    ex: [['"I wore my red socks and we won. The socks did it."', '“我穿了那双红袜子，我们就赢了。是袜子起了作用。”'], ['"The new mayor took office and it rained all month. She brought the rain."', '“新市长上任以后下了一个月的雨。雨是她带来的。”']] },
  { id: 'crowd', n: ['Appeal to popularity', '诉诸大众'], d: ['Treating a claim as true because many people believe it.', '因为很多人相信，就认定一个说法是对的。'],
    ex: [['"Millions of people buy this drink, so it must be healthy."', '“几百万人都买这种饮料，它一定很健康。”'], ['"Everyone in my class thinks the test was unfair, so it was."', '“我们班所有人都觉得这次考试不公平，所以它就是不公平。”']] },
  { id: 'ignorance', n: ['Appeal to ignorance', '诉诸无知'], d: ['Claiming something is true because nobody has proved it false, or false because nobody has proved it true.', '因为没人证明它是假的，就说它是真的；或者因为没人证明它是真的，就说它是假的。'],
    ex: [['"Nobody has proved that the old house is not haunted, so it is haunted."', '“没有人证明那座老房子不闹鬼，所以它闹鬼。”'], ['"You cannot show that my lucky coin does not work, so it works."', '“你没法证明我的幸运硬币不灵，所以它是灵的。”']] } ];

/* Argument forms for the "valid or not" round. p, q with their negations; and A, B, C with A inside B inside C. */
const LOGIC = {
  cond: [
    { p: ['the alarm rings', '闹钟响了'], q: ['the dog barks', '狗会叫'], np: ['the alarm does not ring', '闹钟没有响'], nq: ['the dog does not bark', '狗没有叫'] },
    { p: ['it is a holiday', '今天放假'], q: ['the library is closed', '图书馆关门'], np: ['it is not a holiday', '今天不放假'], nq: ['the library is not closed', '图书馆没有关门'] },
    { p: ['Lin studied', '小林复习了'], q: ['Lin passed the exam', '小林通过了考试'], np: ['Lin did not study', '小林没有复习'], nq: ['Lin did not pass the exam', '小林没有通过考试'] },
    { p: ['the bridge is closed', '大桥封闭'], q: ['the bus takes the long road', '公交车绕远路'], np: ['the bridge is not closed', '大桥没有封闭'], nq: ['the bus does not take the long road', '公交车没有绕远路'] },
    { p: ['Mia is in Paris', '米娅在巴黎'], q: ['Mia is in France', '米娅在法国'], np: ['Mia is not in Paris', '米娅不在巴黎'], nq: ['Mia is not in France', '米娅不在法国'] },
    { p: ['the moon is made of cheese', '月亮是奶酪做的'], q: ['mice live on the moon', '月亮上住着老鼠'], np: ['the moon is not made of cheese', '月亮不是奶酪做的'], nq: ['mice do not live on the moon', '月亮上没有住着老鼠'] } ],
  cat: [
    { a: ['roses', '玫瑰'], b: ['flowers', '花'], c: ['plants', '植物'] }, { a: ['sparrows', '麻雀'], b: ['birds', '鸟'], c: ['animals', '动物'] },
    { a: ['squares', '正方形'], b: ['rectangles', '长方形'], c: ['shapes with four sides', '四边形'] }, { a: ['poets', '诗人'], b: ['writers', '作家'], c: ['people', '人'] } ],
  forms: {
    mp: { ok: true, n: ['Affirming the "if" part (modus ponens)', '肯定前件'], y: ['If the first part is true, the second must be. The first part is given, so the conclusion follows.', '前件成立，后件就一定成立。既然给出了前件，结论必然成立。'] },
    mt: { ok: true, n: ['Denying the "then" part (modus tollens)', '否定后件'], y: ['If the first part were true, the second would be too. The second is false, so the first cannot be true.', '如果前件成立，后件也会成立。现在后件不成立，所以前件不可能成立。'] },
    ac: { ok: false, n: ['Affirming the "then" part', '肯定后件（谬误）'], y: ['The second part could be true for some other reason. "If p then q" does not say that p is the only way to get q.', '后件完全可能由别的原因造成。“如果p那么q”并没有说只有p才能带来q。'] },
    da: { ok: false, n: ['Denying the "if" part', '否定前件（谬误）'], y: ['The rule says what happens when the first part is true. It says nothing about what happens when it is false.', '这条规则只说了前件成立时会怎样，没有说前件不成立时会怎样。'] },
    ds: { ok: true, n: ['Ruling out one of two (disjunctive syllogism)', '选言推理：排除其一'], y: ['At least one of the two is true. One is ruled out, so the other remains.', '两者至少有一个成立。排除了其中一个，剩下的那个就成立。'] },
    chain: { ok: true, n: ['A chain of "all" (syllogism)', '三段论'], y: ['Everything in the first group is in the second, and everything in the second is in the third. So the first group lies inside the third.', '第一类全在第二类里，第二类全在第三类里，所以第一类全在第三类里。'] },
    um: { ok: false, n: ['Two groups inside a third', '中项不周延（谬误）'], y: ['Both groups lie inside the third, but that says nothing about how they relate to each other. The form is invalid even when the conclusion happens to be true.', '两类都在第三类里，但这并没有说明它们彼此是什么关系。即使结论碰巧是真的，这种推理形式也无效。'] } } };

const JOURNEYS = [
  { id: 'live', hue: 5, n: ['How should I live?', '我该怎样生活？'], sub: ['Pleasure, virtue, calm or duty: the oldest question, and its first answers.', '快乐、德行、宁静还是责任：最古老的问题，以及最早的几种回答。'], lab: 'machine',
    cast: ['socrates', 'aristotle', 'diogenes', 'epicurus', 'epictetus', 'confucius', 'laozi', 'buddha'], ideas: ['socratic-method', 'eudaimonia', 'golden-mean', 'ataraxia', 'dichotomy-of-control', 'ren', 'wu-wei', 'four-noble-truths'] },
  { id: 'right', hue: 6, n: ['What makes an act right?', '怎样才算做得对？'], sub: ['Results, rules or character. Three ways to judge, tested on hard cases.', '看结果、守规则，还是看品格。三种判断方式，放到难题里检验。'], lab: 'trolley', lab2: 'sheep',
    cast: ['kant', 'mill', 'singer', 'aquinas', 'mozi', 'mencius', 'hanfei'], ideas: ['categorical-imperative', 'utilitarianism', 'harm-principle', 'virtue-ethics', 'universal-love', 'golden-rule', 'human-nature-good'] },
  { id: 'know', hue: 3, n: ['What can I know?', '我能知道什么？'], sub: ['Dreams, doubt and evidence, from Zhuangzi\'s butterfly to the test of science.', '梦、怀疑与证据：从庄周的蝴蝶到科学的检验标准。'], lab: 'butterfly',
    cast: ['plato', 'descartes', 'locke', 'hume', 'popper', 'zhuangzi', 'nagarjuna', 'ghazali'], ideas: ['skepticism', 'cogito', 'rationalism', 'empiricism', 'tabula-rasa', 'problem-of-induction', 'falsification', 'emptiness'] },
  { id: 'real', hue: 1, n: ['What is real?', '什么是真实的？'], sub: ['Flux or pattern, one or many, matter or mind.', '流变还是常理，一还是多，物质还是心灵。'], lab: 'cave',
    cast: ['heraclitus', 'plato', 'spinoza', 'leibniz', 'hegel', 'laozi', 'zhuxi', 'shankara'], ideas: ['theory-of-forms', 'dao', 'yin-yang', 'li-qi', 'brahman-atman', 'idealism', 'materialism', 'dialectic', 'dependent-origination'] },
  { id: 'self', hue: 4, n: ['Who am I?', '我是谁？'], sub: ['A soul, a stream of experience, or something you make.', '是灵魂，是一串流动的经验，还是自己造出来的东西。'], lab: 'chariot', lab2: 'ship',
    cast: ['descartes', 'hume', 'schopenhauer', 'sartre', 'buddha', 'avicenna', 'huineng', 'wangyangming'], ideas: ['no-self', 'bundle-theory', 'mind-body-dualism', 'liangzhi', 'unity-of-knowledge-and-action', 'sudden-enlightenment', 'existence-precedes-essence'] },
  { id: 'together', hue: 0, n: ['How should we live together?', '我们该怎样共同生活？'], sub: ['Ritual, law or contract: who should rule, and why obey.', '礼、法还是契约：谁来统治，为什么服从。'], lab: 'veil', lab2: 'nature',
    cast: ['confucius', 'xunzi', 'hanfei', 'machiavelli', 'hobbes', 'locke', 'rousseau', 'marx', 'rawls'], ideas: ['li-ritual', 'rectification-of-names', 'mandate-of-heaven', 'rule-by-law', 'state-of-nature', 'social-contract', 'natural-rights', 'general-will', 'historical-materialism', 'veil-of-ignorance'] },
  { id: 'meaning', hue: 2, n: ['What gives life meaning?', '人生的意义从哪里来？'], sub: ['Faith, freedom, revolt or release, when no answer is handed to you.', '信仰、自由、反抗还是放下：当没有现成答案的时候。'], lab: 'sisyphus',
    cast: ['marcus', 'augustine', 'kierkegaard', 'nietzsche', 'sartre', 'beauvoir', 'camus', 'zhuangzi', 'dogen'], ideas: ['the-absurd', 'leap-of-faith', 'will-to-power', 'eternal-return', 'bad-faith', 'xiaoyao', 'impermanence'] },
  { id: 'now', hue: 6, n: ['What should we question today?', '今天我们该追问什么？'], sub: ['Language, science, power and machines: philosophy since 1900, East and West.', '语言、科学、权力与机器：1900年以来的东西方哲学。'], lab: 'room', lab2: 'pond',
    cast: ['james', 'russell', 'wittgenstein', 'heidegger', 'arendt', 'foucault', 'hushi', 'fengyoulan', 'nishida', 'gandhi'], ideas: ['pragmatism', 'language-games', 'banality-of-evil', 'power-knowledge', 'alienation', 'satyagraha', 'ahimsa'] } ];

const LABS = { DIMS, VEC, LIST, PAIRS, FALLACIES, LOGIC, JOURNEYS };
if (typeof module !== 'undefined') module.exports = LABS; else root.LABS = LABS;
})(typeof window !== 'undefined' ? window : globalThis);
