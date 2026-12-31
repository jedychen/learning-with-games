/* Show Up: the words for each movement, legs and pushing. WORDS(id, {...}).
   Written from the pages named in src (ids in sources.js), each sentence kept to what those pages say.
   n name · one what it is for · setup how to get ready · steps what to do, each tied to a moment of the moving picture (at: seconds into the loop)
   cues what to think about · faults the words for each mistake drawn in moves.js: n what it looks like, fix what to do instead
   breath · easier · harder · swap what to do instead with other equipment · care who should take care */
const MOVE_TEXT = {}, WORDS = (id, o) => { MOVE_TEXT[id] = o; };

WORDS('squat', { n: ['Bodyweight squat', '徒手深蹲'],
  one: ['Sit down and stand up with nothing in your hands. It trains the thighs and the buttocks and teaches the pattern every loaded squat uses.', '什么都不拿，坐下去再站起来。练的是大腿和臀部，也是所有负重深蹲的基础动作。'],
  setup: [['Stand with your feet a little wider than your hips, toes turned out slightly.', '双脚比髋部略宽站好，脚尖稍微朝外。'], ['Lift your chest, draw your shoulder blades down and back, and tighten your stomach as if someone were about to poke it.', '挺胸，肩胛骨向后向下收，收紧腹部，就像有人要戳你的肚子。'], ['Feel your weight spread between the ball of the foot and the heel.', '感觉体重均匀落在前脚掌和脚跟之间。']],
  steps: [{ at: 0, t: ['Stand tall. Breathe in as you start.', '站直。开始时吸气。'] }, { at: 1.1, t: ['Send your hips back, then down. Hips and knees bend together and the arms reach forward for balance.', '臀部先向后，再向下。髋和膝一起弯，双臂前伸保持平衡。'] }, { at: 2.45, t: ['Stop when your thighs are about level with the floor, or earlier if your heels start to lift or your back starts to round.', '大腿大致与地面平行时停下。脚跟要离地或后背要弯的时候，就提前停。'] }, { at: 3.5, t: ['Press through your whole foot and stand. Hips and chest rise at the same speed. Breathe out.', '整个脚掌踩地站起来，臀部和胸口同速上升。呼气。'] }],
  cues: [['Knees follow the line of your second toe.', '膝盖对着第二个脚趾的方向。'], ['Seen from the side, your shins and your back stay roughly parallel.', '从侧面看，小腿和后背大致平行。'], ['Your knees may travel forward over your toes. What matters is that the heels stay down.', '膝盖可以向前超过脚尖，关键是脚跟不离地。']],
  faults: { round: { n: ['The back rounds and the chest drops', '后背弯了，胸口塌下去'], fix: ['Go only as deep as you can with a flat back. Lift the chest and reach the arms forward.', '只蹲到后背还能保持平直的深度。挺胸，双臂前伸。'] }, heels: { n: ['The heels lift and the weight tips onto the toes', '脚跟离地，重心压到脚尖'], fix: ['Start by sending the hips back, keep the whole foot on the floor and stop before the heels lift.', '先把臀部向后送，整个脚掌贴地，在脚跟要离地之前停下。'] } },
  breath: ['Breathe in on the way down, out on the way up. Never hold your breath to strain.', '下蹲时吸气，站起时呼气。不要憋气硬撑。'],
  easier: ['Squat to a chair: touch the seat lightly and stand up again.', '对着椅子蹲：轻轻碰到椅面就站起来。'], harder: ['Hold one dumbbell at your chest: the goblet squat.', '在胸前抱一只哑铃：高脚杯深蹲。'],
  swap: ['With dumbbells: goblet squat. In a gym: leg press.', '有哑铃：高脚杯深蹲。在健身房：腿举机。'],
  care: ['Sore knee: keep to a depth that does not hurt, or do the glute bridge instead.', '膝盖不舒服：只蹲到不痛的深度，或者改做臀桥。'],
  src: ['aceSquat', 'mayoSquat', 'knee23'] });

WORDS('goblet', { n: ['Goblet squat', '高脚杯深蹲'],
  one: ['A squat with one dumbbell held upright against the chest. The weight in front makes it easier to stay upright, which is why coaches use it as the first loaded squat.', '在胸前竖着抱一只哑铃做深蹲。重量在身体前面，上身更容易保持直立，所以教练常把它作为第一个负重深蹲。'],
  setup: [['Hold one dumbbell upright in both hands, under your chin and tight to your chest.', '双手竖着托住一只哑铃，放在下巴下方，贴紧胸口。'], ['Feet about shoulder width apart. Tuck your elbows close to your ribs.', '双脚大约与肩同宽。手肘贴近肋骨。']],
  steps: [{ at: 0, t: ['Stand tall with the dumbbell against your chest.', '站直，哑铃贴着胸口。'] }, { at: 1.1, t: ['Bend your hips, knees and ankles together and lower straight down between your feet.', '髋、膝、踝一起弯，在两脚之间直直地往下蹲。'] }, { at: 2.45, t: ['Go down until your hips are just below your knees, if you can do it with a straight back.', '后背能保持平直的话，蹲到臀部略低于膝盖。'] }, { at: 3.5, t: ['Press both feet into the floor and stand up.', '双脚踩实地面，站起来。'] }],
  cues: [['Elbows stay tucked close to the rib cage.', '手肘始终贴近肋骨。'], ['Keep the back straight and the dumbbell touching your chest.', '后背挺直，哑铃一直贴着胸口。']],
  faults: { fold: { n: ['The chest folds forward and the dumbbell drifts away', '胸口向前塌，哑铃离开身体'], fix: ['Hold the weight tight to the chest and think of keeping your chest facing the wall in front.', '把哑铃贴紧胸口，想着胸口一直朝向前面的墙。'] }, shallow: { n: ['Only a small dip at the knees', '只是膝盖稍微弯了一下'], fix: ['Use a lighter dumbbell and go down until the thighs are at least level.', '换一只轻一点的哑铃，至少蹲到大腿水平。'] } },
  breath: ['In on the way down, out on the way up.', '下蹲吸气，站起呼气。'],
  easier: ['Bodyweight squat, or squat to a chair.', '徒手深蹲，或者对着椅子蹲。'], harder: ['A heavier dumbbell, or a three second lowering.', '换更重的哑铃，或者用三秒慢慢下蹲。'],
  swap: ['No dumbbell: bodyweight squat. In a gym: leg press.', '没有哑铃：徒手深蹲。在健身房：腿举机。'],
  care: ['Sore knee: stay in the range that is free of pain, or use the glute bridge.', '膝盖不舒服：只在不痛的范围内做，或者改做臀桥。'],
  src: ['aceGoblet', 'nscaPtq'] });

WORDS('lunge', { n: ['Reverse lunge', '后撤箭步蹲'],
  one: ['Step back and lower the back knee toward the floor. One leg works at a time, so each side has to do its own share.', '向后迈一步，后腿膝盖朝地面下降。一次练一条腿，两边各出各的力。'],
  setup: [['Stand tall, feet about hip width apart, chest lifted.', '站直，双脚大约与髋同宽，挺胸。'], ['Stand near a wall or a chair the first few times, in case you lose balance.', '头几次靠近墙或椅子站，以防失去平衡。']],
  steps: [{ at: 0, t: ['Stand tall. Shift your weight onto the front leg.', '站直，把重心移到前腿。'] }, { at: 1, t: ['Step back slowly with the other leg and land on the ball of the foot.', '另一条腿慢慢向后迈，前脚掌着地。'] }, { at: 2.2, t: ['Lower the back knee toward the floor. The front thigh ends about level and the front shin leans forward slightly.', '后腿膝盖朝地面下降。前腿大腿大致水平，前腿小腿略向前倾。'] }, { at: 3.2, t: ['Press the front foot into the floor and bring the back leg forward to stand.', '前脚踩地发力，把后腿收回来站直。'] }],
  cues: [['Drop the hips down, not forward.', '臀部是向下沉，不是向前冲。'], ['The front knee stays in line with the foot, without rolling in or out.', '前腿膝盖对准脚的方向，不内扣也不外翻。'], ['Do all the reps on one side, then change legs.', '一侧做完所有次数，再换另一侧。']],
  faults: { lean: { n: ['The body folds forward over the front thigh', '上身向前趴在前腿上'], fix: ['Keep the chest lifted. A slight lean from the hips with a flat back is fine, a slump is not.', '保持挺胸。后背平直地从髋部略前倾可以，塌下去不行。'] }, short: { n: ['A step so short that the front heel lifts', '步子太小，前脚脚跟离地'], fix: ['Step further back so the whole front foot stays on the floor.', '向后多迈一点，让前脚整个脚掌留在地上。'] } },
  breath: ['In as you lower, out as you stand.', '下降吸气，站起呼气。'],
  easier: ['Hold a chair back with one hand, or lower only halfway.', '一只手扶着椅背，或者只下降一半。'], harder: ['Hold a dumbbell in each hand at your sides.', '双手各拿一只哑铃垂在身体两侧。'],
  swap: ['With dumbbells: the same movement holding them at your sides.', '有哑铃：同样的动作，双手各提一只。'],
  care: ['Sore knee: use the glute bridge instead until the knee has been looked at.', '膝盖不舒服：在检查清楚之前改做臀桥。'],
  src: ['aceRevLunge', 'aceFwdLunge', 'mayoLunge'] });

WORDS('bridge', { n: ['Glute bridge', '臀桥'],
  one: ['Lie on your back and lift your hips. It trains the buttocks and the back of the thighs with almost no load on the knees or the spine.', '仰卧，把臀部抬起来。练臀部和大腿后侧，膝盖和脊柱几乎不受力。'],
  setup: [['Lie on your back with knees bent and feet flat, hip width apart, toes pointing forward.', '仰卧，屈膝，双脚平放，与髋同宽，脚尖朝前。'], ['Arms rest on the floor beside you. Gently tighten your stomach.', '手臂放在身体两侧的地上。轻轻收紧腹部。']],
  steps: [{ at: 0, t: ['Lie with your back in its natural shape, not arched and not pressed flat.', '躺好，腰部保持自然的弧度，不拱起也不压平。'] }, { at: .7, t: ['Squeeze your buttocks and press your heels into the floor to lift the hips. Breathe out.', '夹紧臀部，脚跟踩地，把臀部抬起来。呼气。'] }, { at: 2, t: ['Stop when hips, knees and shoulders make one straight line. Hold and keep breathing.', '髋、膝、肩成一条直线时停下。保持住，继续呼吸。'] }, { at: 3.6, t: ['Lower slowly, breathing in.', '慢慢放下，吸气。'] }],
  cues: [['Keep the stomach tight the whole time.', '全程收紧腹部。'], ['The push comes from the heels and the buttocks, not from the lower back.', '发力来自脚跟和臀部，不是腰。']],
  faults: { arch: { n: ['The hips go too high and the lower back arches', '臀部抬得太高，腰拱起来'], fix: ['Stop at a straight line from shoulders to knees and keep the stomach tight.', '到肩膀到膝盖成一条直线就停，收紧腹部。'] }, low: { n: ['The hips stop halfway', '臀部只抬到一半'], fix: ['Squeeze the buttocks harder until the hips are level with the line from shoulders to knees.', '更用力夹臀，直到臀部到达肩和膝的连线。'] } },
  breath: ['Out as you lift, in as you lower. Breathe freely while you hold.', '抬起呼气，放下吸气。保持时自由呼吸。'],
  easier: ['Lift only as high as is comfortable and hold for one breath.', '只抬到舒服的高度，保持一次呼吸。'], harder: ['At the top, straighten one leg and hold, then change legs.', '在最高点伸直一条腿保持，再换另一条。'],
  swap: ['With dumbbells: Romanian deadlift for the same muscles while standing.', '有哑铃：罗马尼亚硬拉，站着练同样的肌肉。'],
  care: ['Back problems or osteoporosis: ask a health professional before this one.', '有腰背问题或骨质疏松：做之前先问医生或治疗师。'],
  src: ['aceBridge', 'mayoCore'] });

WORDS('hinge', { n: ['Hip hinge', '髋部铰链（屈髋）'],
  one: ['Fold at the hips with a long, straight back. This is how to pick anything up, and the pattern under every deadlift and row.', '后背挺直，从髋部折叠。这是捡东西的正确方式，也是硬拉和划船的基础动作。'],
  setup: [['Stand with feet shoulder width apart, toes forward or slightly out, knees unlocked.', '双脚与肩同宽，脚尖朝前或稍朝外，膝盖不锁死。'], ['To check your back, hold a broomstick along your spine so it touches the back of your head, between your shoulder blades and your tailbone.', '想检查后背，可以沿脊柱贴一根扫帚杆，让它同时碰到后脑勺、两肩胛骨之间和尾骨。']],
  steps: [{ at: 0, t: ['Stand tall with your arms crossed on your chest.', '站直，双臂交叉抱在胸前。'] }, { at: 1.1, t: ['Shift your weight to your heels and push your hips straight back, as if closing a car door with your backside.', '重心移到脚跟，臀部直直向后推，就像用屁股关车门。'] }, { at: 2.45, t: ['Fold until your body is about halfway between upright and level with the floor. The knees bend only a little.', '折叠到上身大约在直立和水平的中间。膝盖只微微弯。'] }, { at: 3.5, t: ['Squeeze your buttocks and drive your hips forward to stand.', '夹紧臀部，把髋部向前顶，站直。'] }],
  cues: [['The movement comes from the hips. The spine keeps one shape from head to tailbone.', '动作来自髋部。从头到尾骨，脊柱保持同一个形状。'], ['Do 10 to 15 clean ones before you add any weight.', '先做好 10 到 15 个标准动作，再考虑加重量。']],
  faults: { round: { n: ['The back rounds instead of the hips folding', '髋没折，后背先弯了'], fix: ['Push the hips back further and stop where the back would start to round. The broomstick check shows it at once.', '臀部再往后推，在后背要弯之前停下。用扫帚杆一查就知道。'] }, squat: { n: ['The knees bend forward and it turns into a squat', '膝盖向前弯，变成了深蹲'], fix: ['Keep the shins almost upright and let the hips travel back, not down.', '小腿几乎保持竖直，臀部向后走，不是向下走。'] } },
  breath: ['Breathe steadily and never hold your breath. The general rule for lifting is to breathe out on the harder part, which here is standing up.', '平稳呼吸，不要憋气。力量训练的通用规则是在更费力的阶段呼气，这里就是站起来的时候。'],
  easier: ['Stand a foot length in front of a wall and push your hips back until they touch it.', '背对墙站在一脚远的地方，臀部向后推到碰到墙。'], harder: ['Hold a dumbbell in each hand: the Romanian deadlift.', '双手各拿一只哑铃：罗马尼亚硬拉。'],
  swap: ['With dumbbells: Romanian deadlift.', '有哑铃：罗马尼亚硬拉。'],
  care: ['Sore back: use the glute bridge and the bird-dog until the back has been looked at.', '腰背不舒服：在检查清楚之前改做臀桥和鸟狗式。'],
  src: ['aceHinge', 'nscaPtq', 'myer14', 'mayoLift'] });

WORDS('rdl', { n: ['Romanian deadlift with dumbbells', '哑铃罗马尼亚硬拉'],
  one: ['A loaded hip hinge. The dumbbells slide down the thighs while the hips go back, which trains the back of the thighs, the buttocks and the muscles along the spine.', '负重的髋部铰链。臀部向后的同时，哑铃沿大腿下滑，练大腿后侧、臀部和脊柱两侧的肌肉。'],
  setup: [['Stand with feet about hip width apart and a slight bend in the knees.', '双脚大约与髋同宽，膝盖微屈。'], ['Hold a dumbbell in each hand against the front of your thighs. Chest lifted, shoulder blades drawn down.', '双手各拿一只哑铃，贴在大腿前面。挺胸，肩胛骨下沉。']],
  steps: [{ at: 0, t: ['Stand tall with the dumbbells resting on your thighs.', '站直，哑铃贴在大腿上。'] }, { at: 1.2, t: ['Push your tailbone back. The knees keep the same slight bend and the dumbbells slide down your thighs.', '尾骨向后推。膝盖保持同样的微屈，哑铃沿大腿下滑。'] }, { at: 2.6, t: ['Stop when you feel a pull in the back of your thighs, often about knee height. The spine stays long.', '大腿后侧有拉紧的感觉时停下，通常在膝盖高度附近。脊柱保持伸长。'] }, { at: 3.5, t: ['Press your heels into the floor and drive your hips forward to stand.', '脚跟踩地，髋部向前顶，站直。'] }],
  cues: [['Keep the weights close: they brush your legs all the way.', '重量贴近身体：全程擦着腿走。'], ['Chin slightly tucked, eyes toward the floor ahead. Do not look up into a mirror.', '下巴微收，眼睛看前下方的地面。不要抬头看镜子。'], ['Think of moving your head and your hips as far apart as possible.', '想着让头和臀部离得越远越好。']],
  faults: { round: { n: ['The lower back rounds', '下背弯了'], fix: ['Lower less far and use lighter dumbbells. Practise the hip hinge with a broomstick along the spine.', '少下降一些，用轻一点的哑铃。沿脊柱贴一根扫帚杆练习屈髋。'] }, away: { n: ['The dumbbells drift away from the legs', '哑铃离开了腿'], fix: ['Keep them touching your thighs and shins. Weight held away from the body adds stress to the lower back.', '让哑铃一直贴着大腿和小腿。重量离身体越远，下背的负担越大。'] } },
  breath: ['In as you lower, out as you stand.', '下降吸气，站起呼气。'],
  easier: ['The hip hinge with no weight, until 10 to 15 are clean.', '先做不负重的屈髋，直到 10 到 15 个都标准。'], harder: ['Heavier dumbbells, or a three second lowering.', '换更重的哑铃，或者用三秒慢慢下降。'],
  swap: ['No dumbbells: hip hinge, then glute bridge for more work.', '没有哑铃：屈髋，再加臀桥。'],
  care: ['Sore back: leave this out and use the glute bridge until the back has been looked at.', '腰背不舒服：先不做，在检查清楚之前改做臀桥。'],
  src: ['aceRdl', 'aceRdlTech', 'myer14'] });

WORDS('legpress', { n: ['Seated leg press', '坐姿腿举'],
  one: ['Push a plate away with your feet while the seat holds your back. It trains the thighs and buttocks without having to balance.', '背靠座椅，用双脚把踏板推出去。练大腿和臀部，不需要自己保持平衡。'],
  setup: [['Sit with your back and tailbone flat against the backrest.', '坐好，后背和尾骨贴平靠背。'], ['Feet on the plate about shoulder width apart, toes forward. Set the seat so your knees start at about a right angle with heels flat.', '双脚放在踏板上，约与肩同宽，脚尖朝前。调好座椅，让起始时膝盖约成直角，脚跟贴平。'], ['Hold the handles lightly and tighten your stomach.', '轻握把手，收紧腹部。']],
  steps: [{ at: 0, t: ['Start with legs nearly straight, knees soft.', '起始时双腿接近伸直，膝盖不锁死。'] }, { at: 1.1, t: ['Let the plate come back slowly and under control. Breathe in.', '让踏板慢慢、可控地回来。吸气。'] }, { at: 2.4, t: ['Stop at about a right angle at the knee, before your buttocks lift off the seat.', '膝盖大约成直角时停下，不要等到臀部离开座椅。'] }, { at: 3.4, t: ['Push the plate away until the knees are nearly straight. Breathe out slowly.', '把踏板推出去，直到膝盖接近伸直。慢慢呼气。'] }],
  cues: [['Heels stay pressed on the plate.', '脚跟一直压在踏板上。'], ['Kneecaps follow the line of your feet.', '膝盖骨对准脚的方向。'], ['The upper body stays still.', '上身保持不动。']],
  faults: { lock: { n: ['The knees snap fully straight', '膝盖完全锁死'], fix: ['Stop just short of straight, with the knees still soft.', '在完全伸直之前停下，膝盖保持微屈。'] }, deep: { n: ['The knees come so far back that the buttocks lift and the lower back rounds', '膝盖收得太深，臀部离座，下背弯起'], fix: ['Come back only to a right angle, with the tailbone still on the seat.', '只回到直角位置，尾骨一直贴着座椅。'] } },
  breath: ['Out slowly as you push, in as the plate returns.', '推出时慢慢呼气，踏板回来时吸气。'],
  easier: ['Less weight on the stack and a smaller range.', '减轻配重，缩小动作幅度。'], harder: ['One more plate on the stack once every set reaches the top of the range.', '每组都做到范围上限后，加一片配重。'],
  swap: ['At home: goblet squat or bodyweight squat.', '在家：高脚杯深蹲或徒手深蹲。'],
  care: ['Knees drifting together can hurt the knees. Sore knee: stay in the pain free range or leave it out.', '双膝向内靠拢会伤膝盖。膝盖不舒服：只在不痛的范围内做，或者不做。'],
  src: ['aceLegPress', 'mayoLegPress'] });

/* ---------- pushing ---------- */
WORDS('pushup', { n: ['Push-up', '俯卧撑'],
  one: ['Lower your whole body to the floor and press it away. In one study the arms carried about 64 percent of body weight, so it is a real load for the chest, the shoulders and the back of the arms.', '把整个身体降到地面，再推起来。一项研究测得手臂承担约 64% 的体重，对胸、肩和上臂后侧是实打实的负荷。'],
  setup: [['Hands flat on the floor, shoulder width apart, fingers forward. Shoulders directly over your hands.', '双手平放在地上，与肩同宽，手指朝前。肩膀在手的正上方。'], ['Legs straight back, feet together. Tighten your stomach, buttocks and thighs so the body is one straight board.', '双腿向后伸直，双脚并拢。收紧腹部、臀部和大腿，让身体成一块直板。'], ['Head in line with your spine, eyes on the floor.', '头和脊柱成一条线，眼睛看地面。']],
  steps: [{ at: 0, t: ['Start at the top with arms straight.', '从最高点开始，手臂伸直。'] }, { at: 1, t: ['Bend your elbows and lower the whole body as one piece, taking about two seconds.', '弯曲手肘，整个身体作为一个整体下降，用大约两秒。'] }, { at: 2.2, t: ['Lower until your chest is just above the floor, or your elbows reach about a right angle.', '下降到胸口刚好在地面上方，或手肘大约成直角。'] }, { at: 3, t: ['Push the floor away until your elbows are straight.', '把地面推开，直到手肘伸直。'] }],
  cues: [['Imagine pushing the floor away from you.', '想象把地面推离自己。'], ['Elbows may flare a little. Keeping them closer to your sides moves work to the back of the arms and may be kinder to the shoulders.', '手肘可以稍微外展。让它们更贴近身体，上臂后侧出力更多，对肩膀可能也更友好。'], ['The body stays rigid: nothing bends but the elbows.', '身体保持僵直：除了手肘，哪里都不弯。']],
  faults: { sag: { n: ['The hips sag and the lower back hangs', '臀部下塌，腰挂在那里'], fix: ['Squeeze the buttocks and stomach before each rep. If it still sags, use the knee or incline version.', '每次下降前先夹紧臀部和腹部。还是塌的话，换成跪姿或上斜的版本。'] }, pike: { n: ['The hips hike up into the air', '臀部高高撅起'], fix: ['Bring the hips down into one line from head to heels. If you cannot hold it, the version is too hard for today.', '把臀部放下来，从头到脚跟成一条线。保持不住，说明今天这个版本太难。'] } },
  breath: ['In as you lower, out as you push up.', '下降吸气，推起呼气。'],
  easier: ['Knee push-up (about 49 percent of body weight) or hands on a table (about 41 percent at 61 cm high).', '跪姿俯卧撑（约 49% 体重），或双手撑在桌上（61 厘米高时约 41%）。'], harder: ['Feet on a low step: about 70 percent of body weight at 30 cm.', '把脚放在矮台阶上：30 厘米高时约 70% 体重。'],
  swap: ['With dumbbells: floor press or bench press. In a gym: seated chest press.', '有哑铃：地板卧推或卧推。在健身房：坐姿推胸机。'],
  care: ['Sore wrists: grip two dumbbell handles on the floor to keep the wrists straight, or use a press with dumbbells.', '手腕不舒服：握住放在地上的两只哑铃的把手，让手腕保持伸直，或者改做哑铃推举。'],
  src: ['acePushup', 'harvNoEquip', 'pushLoad'] });

WORDS('kneepush', { n: ['Knee push-up', '跪姿俯卧撑'],
  one: ['The push-up with your knees on the floor. The arms carry about half of body weight, which lets you learn the full range with good form.', '膝盖着地的俯卧撑。手臂承担大约一半体重，方便用标准姿势学会完整幅度。'],
  setup: [['Kneel, then walk your hands forward until your body is one straight line from head to knees.', '跪好，双手向前走，直到从头到膝盖成一条直线。'], ['Hands flat, about shoulder width apart, shoulders over hands. Tighten your stomach.', '双手平放，约与肩同宽，肩在手的上方。收紧腹部。']],
  steps: [{ at: 0, t: ['Start with arms straight and no bend at the hips.', '起始时手臂伸直，髋部不弯。'] }, { at: 1, t: ['Lower slowly with the body in one line from head to knees.', '从头到膝盖保持一条线，慢慢下降。'] }, { at: 2.2, t: ['Lower until your chest is just above the floor.', '下降到胸口刚好在地面上方。'] }, { at: 3, t: ['Press up until the elbows are straight.', '推起，直到手肘伸直。'] }],
  cues: [['Head in line with the spine, eyes to the floor.', '头和脊柱成一条线，眼睛看地面。'], ['Do not drop down or snap up: the same steady speed both ways.', '不要砸下去或弹起来：上下都用同样稳定的速度。']],
  faults: { hips: { n: ['The hips stay back and only the head and chest dip', '臀部留在后面，只有头和胸在点'], fix: ['Walk the hands further forward and bring the hips into the line from head to knees.', '双手再往前走一点，让臀部回到头到膝盖的直线上。'] }, sag: { n: ['The stomach sags and the back arches', '肚子下塌，后背反弓'], fix: ['Tighten the stomach and buttocks before lowering, and lower less far.', '下降前先收紧腹部和臀部，少降一点。'] } },
  breath: ['In as you lower, out as you press.', '下降吸气，推起呼气。'],
  easier: ['Hands on a table or kitchen counter.', '双手撑在桌子或厨房台面上。'], harder: ['The full push-up. First try lowering slowly on your toes and pressing up from your knees.', '标准俯卧撑。可以先用脚尖慢慢下降，再跪着推起来。'],
  swap: ['With dumbbells: floor press. In a gym: seated chest press.', '有哑铃：地板卧推。在健身房：坐姿推胸机。'],
  care: ['Sore wrists: grip two dumbbell handles and lower only to their height.', '手腕不舒服：握住两只哑铃的把手，只下降到把手的高度。'],
  src: ['aceKneePush', 'mayoModPush', 'pushLoad'] });

WORDS('inclinepush', { n: ['Incline push-up', '上斜俯卧撑'],
  one: ['A push-up with your hands on something raised: a bench, a table or a kitchen counter. The higher the hands, the lighter it is, so this is where pushing starts.', '双手撑在高处做俯卧撑：凳子、桌子或厨房台面都行。手越高越轻松，推的动作从这里学起。'],
  setup: [['Put your palms on the edge of a sturdy surface that cannot slide, under your shoulders.', '手掌撑在一个稳固、不会滑动的台面边缘，位于肩膀下方。'], ['Walk your feet back until your body is one straight, rigid line from head to heels.', '双脚向后走，直到从头到脚跟成一条僵直的线。']],
  steps: [{ at: 0, t: ['Start with arms straight and the body like a plank.', '起始时手臂伸直，身体像一块木板。'] }, { at: 1, t: ['Bend your elbows and bring your chest toward the edge.', '弯曲手肘，让胸口靠近台面边缘。'] }, { at: 2.2, t: ['Stop with your chest just above the surface.', '胸口刚好在台面上方时停下。'] }, { at: 3, t: ['Push back until your arms are straight.', '推回去，直到手臂伸直。'] }],
  cues: [['Elbows stay fairly close to your sides.', '手肘比较贴近身体两侧。'], ['Back straight: no rounding and no arching.', '后背挺直：不弓也不塌。'], ['When 15 are easy, find a lower surface.', '能轻松做 15 个时，换一个更矮的台面。']],
  faults: { sag: { n: ['The hips sag toward the bench', '臀部向凳子方向下塌'], fix: ['Squeeze the buttocks and stomach. Use a higher surface if the line breaks.', '夹紧臀部和腹部。身体直线保持不住就换更高的台面。'] }, pike: { n: ['The hips stay high and the body bends in the middle', '臀部撅着，身体在中间折了'], fix: ['Walk the feet further back and bring the hips into the line.', '双脚再往后走，让臀部回到直线上。'] } },
  breath: ['In as you lower, out as you push.', '下降吸气，推起呼气。'],
  easier: ['A higher surface, or the wall: stand at arm length with hands at chest height.', '更高的台面，或者扶墙：站在一臂远处，双手在胸口高度。'], harder: ['A lower surface, then the knee push-up, then the full push-up.', '更矮的台面，然后是跪姿俯卧撑，再到标准俯卧撑。'],
  swap: ['With dumbbells: floor press. In a gym: seated chest press.', '有哑铃：地板卧推。在健身房：坐姿推胸机。'],
  care: ['The raised hands take strain off wrists and shoulders. Check the surface cannot tip or roll.', '手抬高后，手腕和肩膀的压力更小。先确认台面不会翻倒或滑动。'],
  src: ['nscaPtq', 'harvNoEquip', 'aceProg', 'pushLoad'] });

WORDS('floorpress', { n: ['Dumbbell floor press', '哑铃地板卧推'],
  one: ['Lie on the floor and press two dumbbells up over your chest. The floor stops your elbows, so the shoulders never go deeper than level.', '躺在地上，把两只哑铃推到胸口上方。地面会挡住手肘，所以肩膀不会低过身体的平面。'],
  setup: [['Sit with the dumbbells on your thighs, then lie back and bring them to your chest. Knees bent, feet flat.', '坐下，把哑铃放在大腿上，再躺下把它们带到胸口。屈膝，双脚平放。'], ['Upper arms rest on the floor out from your body, forearms upright, wrists straight.', '上臂放在地上，向身体两侧张开，前臂竖直，手腕伸直。']],
  steps: [{ at: 0, t: ['Start with the dumbbells above your chest, elbows almost straight.', '起始时哑铃在胸口上方，手肘接近伸直。'] }, { at: 1.1, t: ['Lower the weights slowly and under control, forearms staying upright.', '慢慢、可控地放下，前臂保持竖直。'] }, { at: 2.45, t: ['Let the backs of your upper arms touch the floor lightly. No bounce.', '让上臂后侧轻轻碰到地面。不要弹。'] }, { at: 3.4, t: ['Press up until the elbows are almost straight.', '向上推，直到手肘接近伸直。'] }],
  cues: [['Head relaxed on the floor.', '头放松，贴在地上。'], ['Wrists stay straight, knuckles to the ceiling.', '手腕保持伸直，指关节朝天花板。'], ['Do not push with your feet.', '不要用脚蹬地借力。']],
  faults: { wrist: { n: ['The wrists bend back under the weight', '手腕被重量压得向后折'], fix: ['Keep the knuckles pointing at the ceiling and the dumbbell stacked over the elbow.', '指关节朝天花板，哑铃叠在手肘正上方。'] }, drift: { n: ['The dumbbells drift back over the face', '哑铃向脸的方向飘过去'], fix: ['Finish each press over the chest, with the forearms upright.', '每次都推到胸口上方，前臂保持竖直。'] } },
  breath: ['In as you lower, out as you press.', '放下吸气，推起呼气。'],
  easier: ['Lighter dumbbells, or the knee push-up.', '更轻的哑铃，或者跪姿俯卧撑。'], harder: ['On a bench, where the range is longer: the dumbbell bench press.', '躺到凳子上，幅度更大：哑铃卧推。'],
  swap: ['No dumbbells: push-up version that suits you. In a gym: seated chest press.', '没有哑铃：适合你的俯卧撑版本。在健身房：坐姿推胸机。'],
  care: ['Getting heavy dumbbells into place is the risky part: lift them from your thighs, never from the floor beside your head.', '把重哑铃就位是最容易出事的环节：从大腿上带起来，不要从头旁边的地上去拿。'],
  src: ['mayoDbPress', 'aceChestPress'] });

WORDS('dbbench', { n: ['Dumbbell bench press', '哑铃卧推'],
  one: ['Lie on a bench and press two dumbbells up. The main lift for the chest, with the shoulders and the back of the arms helping.', '躺在凳子上，把两只哑铃推起来。练胸的主要动作，肩膀和上臂后侧协助。'],
  setup: [['Lie back with head, shoulders and buttocks on the bench and both feet firmly on the floor.', '躺下，头、肩和臀部都在凳子上，双脚踩实地面。'], ['Pull your shoulder blades down and back. Palms face forward, thumbs wrapped around the handles.', '肩胛骨向下向后收。掌心朝前，拇指扣住把手。'], ['Press the dumbbells up above your eyes with elbows straight.', '把哑铃推到眼睛上方，手肘伸直。']],
  steps: [{ at: 0, t: ['Start with the dumbbells up and your wrists straight.', '起始时哑铃在上方，手腕伸直。'] }, { at: 1.1, t: ['Lower both together toward the middle of your chest, slightly out toward the armpits.', '两只一起朝胸口中部下降，稍微偏向腋下。'] }, { at: 2.4, t: ['Stop when the upper arms are about level with your body. Light and controlled, no bounce.', '上臂大约与身体齐平时停下。轻而可控，不要弹。'] }, { at: 3.3, t: ['Press back up until the elbows are straight.', '推回去，直到手肘伸直。'] }],
  cues: [['Wrists stay straight.', '手腕保持伸直。'], ['Elbows closer to your sides works the back of the arms more, wider works the chest more.', '手肘更贴近身体，上臂后侧出力更多；张开一些，胸出力更多。'], ['Head, shoulders and buttocks never leave the bench.', '头、肩和臀部始终不离开凳子。']],
  faults: { arch: { n: ['The lower back arches high off the bench', '下背高高拱起离开凳子'], fix: ['Use a lighter weight and keep the buttocks down. If your feet do not reach the floor well, put them on a low step.', '换轻一点的重量，臀部贴住凳子。脚够不稳地面的话，踩在矮台阶上。'] }, drift: { n: ['The dumbbells drift back over the face', '哑铃向脸的方向飘过去'], fix: ['Keep the forearms upright under the weights the whole way.', '全程让前臂竖直地顶在哑铃下面。'] } },
  breath: ['In as you lower, out as you press.', '放下吸气，推起呼气。'],
  easier: ['The floor press, where the floor limits how deep you go.', '地板卧推，地面会限制下降的深度。'], harder: ['The next dumbbells up, once every set reaches the top of the range.', '每组都做到范围上限后，换更重的哑铃。'],
  swap: ['No bench: floor press. In a gym: seated chest press.', '没有凳子：地板卧推。在健身房：坐姿推胸机。'],
  care: ['Do not let the elbows drop far below the line of your body: that can hurt the shoulders.', '不要让手肘降到远低于身体的位置：那样可能伤到肩膀。'],
  src: ['aceChestPress', 'mayoDbPress'] });

WORDS('ohp', { n: ['Standing overhead press', '站姿哑铃推举'],
  one: ['Press two dumbbells from beside your ears to straight above your head. It trains the shoulders and the back of the arms, and the trunk has to hold you still.', '把两只哑铃从耳朵两侧推到头顶正上方。练肩膀和上臂后侧，躯干要负责把你稳住。'],
  setup: [['Stand with feet shoulder width apart, a dumbbell in each hand beside your head at about ear height, elbows under your hands.', '双脚与肩同宽站好，双手各拿一只哑铃，举在头两侧、大约与耳朵齐平的位置，手肘在手的正下方。'], ['Forearms upright, wrists straight. Tighten your stomach and buttocks.', '前臂竖直，手腕伸直。收紧腹部和臀部。']],
  steps: [{ at: 0, t: ['Start with the dumbbells beside your ears, forearms upright.', '起始时哑铃在耳朵两侧，前臂竖直。'] }, { at: .7, t: ['Press both up together in a straight line. Breathe out.', '两只一起沿直线向上推。呼气。'] }, { at: 1.65, t: ['Finish with arms extended over your shoulders, elbows not snapped locked.', '手臂伸到肩膀正上方结束，手肘不要猛地锁死。'] }, { at: 3, t: ['Lower slowly until the dumbbells are level with your ears again, elbows out to the sides and a little in front of you.', '慢慢放下，直到哑铃回到与耳朵齐平的位置，手肘朝向两侧并稍微靠前。'] }],
  cues: [['Neck and shoulders relaxed, no shrug.', '脖子和肩膀放松，不耸肩。'], ['Pointing the elbows a little forward can feel more comfortable.', '手肘稍微朝前，可能会更舒服。'], ['Ribs stay down over the hips.', '肋骨保持在髋部正上方，不外翻。']],
  faults: { arch: { n: ['The body leans back and the lower back arches', '身体后仰，下背反弓'], fix: ['Use a lighter weight, squeeze the buttocks and keep the ribs down.', '换轻一点的重量，夹紧臀部，肋骨下沉。'] }, front: { n: ['The dumbbells drift out in front of the body', '哑铃飘到身体前面'], fix: ['Press straight up so the weights finish over your shoulders, beside your ears.', '直直向上推，让哑铃停在肩膀正上方、耳朵两侧。'] } },
  breath: ['Out as you press, in as you lower.', '推起呼气，放下吸气。'],
  easier: ['Do it seated on a bench with back support, or with lighter dumbbells.', '坐在有靠背的凳子上做，或者用更轻的哑铃。'], harder: ['The next dumbbells up, once every set reaches the top of the range.', '每组都做到范围上限后，换更重的哑铃。'],
  swap: ['No dumbbells: the push-up version that suits you trains the shoulders too.', '没有哑铃：适合你的俯卧撑版本也能练到肩膀。'],
  care: ['Sore shoulder: leave overhead pressing out until it has been looked at.', '肩膀不舒服：在检查清楚之前不做过头推举。'],
  src: ['cdcGrow', 'aceOhp', 'nscaPtq'] });

WORDS('chestpress', { n: ['Seated chest press machine', '坐姿推胸机'],
  one: ['Sit against the pad and push the handles forward. The machine guides the path, so you can work the chest hard while you are still learning.', '背靠靠垫坐好，把把手向前推。器械会引导轨迹，还在学动作的时候也能把胸练到位。'],
  setup: [['Set the seat so the handles are level with the middle of your chest.', '调好座椅，让把手对着胸口中部。'], ['Back fully against the pad, feet flat, shoulder blades down and back.', '后背完全贴住靠垫，双脚平放，肩胛骨向下向后收。'], ['Thumbs wrapped, wrists in line with your forearms.', '拇指扣住把手，手腕与前臂成一条线。']],
  steps: [{ at: 0, t: ['Start with the handles near your chest.', '起始时把手在胸口附近。'] }, { at: .7, t: ['Push the handles forward. Breathe out.', '把把手向前推。呼气。'] }, { at: 1.6, t: ['Stop when the elbows are nearly straight, and pause.', '手肘接近伸直时停下，稍作停顿。'] }, { at: 2.9, t: ['Return slowly. Stop before your elbows go behind your body.', '慢慢回来。在手肘退到身体后面之前停下。'] }],
  cues: [['Head in line with your spine.', '头和脊柱成一条线。'], ['Shoulder blades stay flat against the pad.', '肩胛骨一直平贴靠垫。']],
  faults: { lift: { n: ['The shoulders round forward off the pad', '肩膀向前圆起，离开靠垫'], fix: ['Keep the shoulder blades on the pad to the end of the push. Use less weight if they peel off.', '推到头时肩胛骨也贴着靠垫。贴不住就减重。'] }, lock: { n: ['The elbows snap locked at the end', '推到头时手肘猛地锁死'], fix: ['Stop just short of straight.', '在完全伸直之前停下。'] } },
  breath: ['Out as you push, in as you return.', '推出呼气，回来吸气。'],
  easier: ['One plate lighter on the stack.', '配重减一片。'], harder: ['One plate heavier once every set reaches the top of the range.', '每组都做到范围上限后，加一片配重。'],
  swap: ['At home: push-up version that suits you, or floor press with dumbbells.', '在家：适合你的俯卧撑版本，或者哑铃地板卧推。'],
  care: ['Do not arch your back off the pad to move more weight.', '不要为了推更重而把后背拱离靠垫。'],
  src: ['aceSeatChest', 'mayoMachChest'] });
