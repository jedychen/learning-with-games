/* Little by Little: the ages, from birth to five years. Each age is one row here.
   An age with soon: true is a placeholder: it shows on the path as "coming later" with the list in will.
   To fill one in, add a file src/stage-<id>.js that calls LBL_STAGE('<id>', { ...content }). Nothing else changes:
   the build picks the file up by its name, and scripts/check.js says what the content still lacks. */
const LBL_STAGES = [
  { id: '0-8', from: 0, to: 8, n: ['Birth to 8 months', '出生到 8 个月'], short: ['0 to 8 months', '0 到 8 个月'], soon: true, pic: ['night', 'incot:lie:sleep', 'zzz', 'lamp@40,164'],
    will: [['Feeding in the first months: breast, bottle, and the first solid foods at about 6 months', '头几个月怎么喂：母乳、奶瓶，以及 6 个月左右的第一口辅食'], ['Safe sleep from the first night', '从第一晚开始的安全睡眠'], ['Crying, soothing and the first smiles', '哭闹、安抚和最早的笑'], ['Tummy time, rolling and sitting up', '趴着玩、翻身和坐起来'], ['Check-ups and the first vaccines', '体检和最早的几针疫苗'], ['Looking after yourself in the first weeks', '头几周怎样照顾好自己']] },
  { id: '8-12', from: 8, to: 12, n: ['8 to 12 months', '8 到 12 个月'], short: ['8 to 12 months', '8 到 12 个月'], soon: true, will: [['Being written now', '正在编写']] },
  { id: '12-18', from: 12, to: 18, n: ['12 to 18 months', '12 到 18 个月'], short: ['12 to 18 months', '12 到 18 个月'], soon: true, will: [['Being written now', '正在编写']] },
  { id: '18-24', from: 18, to: 24, n: ['18 months to 2 years', '18 个月到 2 岁'], short: ['18 to 24 months', '18 到 24 个月'], soon: true, will: [['Being written now', '正在编写']] },
  { id: '24-36', from: 24, to: 36, n: ['2 to 3 years', '2 到 3 岁'], short: ['2 to 3 years', '2 到 3 岁'], soon: true, pic: ['room', 'baby:stand:flat', 'potty', 'quest'],
    will: [['Toilet learning, when she is ready', '等她准备好了再学用马桶'], ['Sentences, questions and why', '说句子、提问题、问为什么'], ['Big feelings and the word no', '闹脾气，总爱说“不”'], ['Playing next to other children, then with them', '先在别的孩子旁边玩，再一起玩'], ['From cot to bed, and dropping the nap', '从婴儿床换到普通床，慢慢告别午睡'], ['Running, climbing and safety outdoors', '跑、爬高和户外安全']] },
  { id: '36-60', from: 36, to: 60, n: ['3 to 5 years', '3 到 5 岁'], short: ['3 to 5 years', '3 到 5 岁'], soon: true, pic: ['out', 'baby:walk:yum', 'slide', 'dog@70,164'],
    will: [['Friends, sharing and taking turns', '朋友、分享和轮流'], ['Stories, drawing and getting ready for school', '故事、画画和入学准备'], ['Fears, bad dreams and telling the truth', '害怕、噩梦和说真话'], ['Food, teeth and sleep for a growing child', '长大以后的吃饭、牙齿和睡眠'], ['Screens, and how much is enough', '孩子看屏幕，多久合适？'], ['Road, water and playground safety', '马路、水边和游乐场的安全']] },
];
function LBL_STAGE(id, content) { const s = LBL_STAGES.find(x => x.id === id); if (!s) throw new Error('no such age: ' + id); delete s.will; Object.assign(s, content, { soon: false }); }
/* More things to try with her live in src/try-<id>.js, which calls LBL_TRY('<id>', [ ...activities ]). They join the age's own list. */
function LBL_TRY(id, list) { const s = LBL_STAGES.find(x => x.id === id); if (!s || s.soon) throw new Error('no such written age: ' + id); s.dos.push(...list); }
if (typeof globalThis !== 'undefined') { globalThis.LBL_STAGES = LBL_STAGES; globalThis.LBL_STAGE = LBL_STAGE; globalThis.LBL_TRY = LBL_TRY; }
if (typeof module !== 'undefined') module.exports = LBL_STAGES;
