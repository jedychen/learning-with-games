/* Show Up: the words for each movement, pulling, arms, trunk and warm-up. Same shape as moves-text-a.js. */

/* ---------- pulling ---------- */
WORDS('row', { n: ['Bent-over dumbbell row', '俯身哑铃划船'],
  one: ['Fold forward at the hips and pull two dumbbells up beside your ribs. In a study paid for by ACE, the bent-over row was the best single back exercise of the eight tested.', '从髋部向前折叠，把两只哑铃拉到肋骨两侧。在 ACE 资助的一项研究里，俯身划船是测试的八个背部动作中综合表现最好的。'],
  setup: [['Stand with feet about shoulder width apart, a dumbbell in each hand, knees bent.', '双脚约与肩同宽站好，双手各拿一只哑铃，屈膝。'], ['Lean forward from the hips with a straight spine and tight stomach. Arms hang straight below the shoulders.', '脊柱挺直、腹部收紧，从髋部向前倾。手臂在肩膀正下方自然垂直。']],
  steps: [{ at: 0, t: ['Start with the arms hanging and the back flat.', '起始时手臂下垂，后背平直。'] }, { at: .7, t: ['Raise the weights slowly, elbows travelling back beside your ribs.', '慢慢把哑铃拉起来，手肘贴着肋骨两侧向后走。'] }, { at: 1.5, t: ['Stop when your elbows line up just below the shoulders and level with your spine.', '手肘到达肩膀稍下方、与脊柱齐平时停下。'] }, { at: 3, t: ['Lower slowly until the elbows are straight.', '慢慢放下，直到手肘伸直。'] }],
  cues: [['The back stays flat from start to finish.', '后背自始至终保持平直。'], ['Smooth and controlled: no yank at the start.', '平稳、可控：起始时不要猛拽。'], ['Do not let the shoulders roll forward at the bottom.', '在最低点不要让肩膀向前卷。']],
  faults: { round: { n: ['The back rounds as the arms hang', '手臂下垂时后背弯了'], fix: ['Stand a little more upright, tighten the stomach and lift the chest until the back is flat again.', '上身稍微抬高一点，收紧腹部、挺胸，直到后背重新平直。'] }, jerk: { n: ['The body rocks up to throw the weights', '身体向上晃，把哑铃甩起来'], fix: ['Use lighter dumbbells and keep the upper body still. Only the arms move.', '换轻一点的哑铃，上身保持不动。只有手臂在动。'] } },
  breath: ['Out as you pull, in as you lower. The pages for this movement do not say, so this is the general rule for lifting.', '拉起呼气，放下吸气。这个动作的资料页没有写呼吸，这里用的是力量训练的通用规则。'],
  easier: ['The one-arm row with a hand and a knee on a bench, which supports the back.', '单臂划船，一只手和一侧膝盖撑在凳子上，后背有支撑。'], harder: ['Heavier dumbbells, or a one second pause at the top.', '换更重的哑铃，或者在最高点停一秒。'],
  swap: ['With a band: seated band row. In a gym: seated cable row. No equipment: superman.', '有弹力带：坐姿弹力带划船。在健身房：坐姿绳索划船。没有器械：超人式。'],
  care: ['Sore back: use the one-arm row on a bench, or leave rows out until the back has been looked at.', '腰背不舒服：改做撑在凳子上的单臂划船，或者在检查清楚之前先不做划船。'],
  src: ['mayoRow', 'aceRow', 'aceBackStudy'] });

WORDS('onearmrow', { n: ['One-arm dumbbell row', '单臂哑铃划船'],
  one: ['One hand and one knee rest on a bench while the other arm rows. The bench holds your body, so the back muscles can work without the lower back getting tired first.', '一只手和一侧膝盖撑在凳子上，另一只手做划船。凳子托住了身体，背部肌肉可以专心发力，不会让下背先累。'],
  setup: [['Put one knee and the hand of the same side on the bench: hand under the shoulder, knee under the hip.', '把同一侧的膝盖和手放在凳子上：手在肩膀下方，膝盖在髋部下方。'], ['Back flat, head in line with your spine, shoulder blades down and back.', '后背平直，头和脊柱成一条线，肩胛骨向下向后收。'], ['The working arm hangs straight down with the dumbbell.', '发力的手臂拿着哑铃自然垂直。']],
  steps: [{ at: 0, t: ['Start with the arm hanging and the shoulders level.', '起始时手臂下垂，两肩同高。'] }, { at: .7, t: ['Bend the elbow and draw the upper arm back, keeping the arm close to your side. Breathe out.', '弯曲手肘，把上臂向后拉，手臂贴近身体。呼气。'] }, { at: 1.5, t: ['Stop when you cannot go higher without turning your body.', '再高就得转动身体的时候停下。'] }, { at: 3, t: ['Lower slowly to a straight arm. Breathe in.', '慢慢放下，直到手臂伸直。吸气。'] }],
  cues: [['Chest stays square to the bench.', '胸口始终正对凳子。'], ['Check your back and shoulders in a mirror if you can.', '有条件就照镜子检查后背和肩膀。'], ['Do all the reps on one side, then change.', '一侧做完所有次数，再换另一侧。']],
  faults: { twist: { n: ['The body turns open to lift the weight higher', '身体转开，好把哑铃抬得更高'], fix: ['Stop the pull where the chest would start to turn. The dumbbell reaches the ribs, no further.', '在胸口要转动之前停下。哑铃到肋骨就够了。'] }, round: { n: ['The back rounds and the shoulder drops', '后背弯了，肩膀掉下去'], fix: ['Lift the chest, pull the shoulder blades back and keep a long line from head to tailbone.', '挺胸，肩胛骨向后收，从头到尾骨保持一条长线。'] } },
  breath: ['Out as you pull, in as you lower.', '拉起呼气，放下吸气。'],
  easier: ['A lighter dumbbell and a slower lowering.', '更轻的哑铃，放下时更慢。'], harder: ['A heavier dumbbell, or a pause at the top.', '更重的哑铃，或者在最高点停一下。'],
  swap: ['No bench: bent-over row, or put your hand on a sturdy chair. In a gym: seated cable row.', '没有凳子：俯身划船，或者把手撑在稳固的椅子上。在健身房：坐姿绳索划船。'],
  src: ['aceOneArm', 'aceBackStudy'] });

WORDS('bandrow', { n: ['Seated band row', '坐姿弹力带划船'],
  one: ['Sit on the floor with a band around your feet and row it to your waist. It trains the upper back and the big muscles down the sides of the back, and helps posture.', '坐在地上，把弹力带绕在脚上，拉到腰间。练上背和背部两侧的大块肌肉，对体态也有帮助。'],
  setup: [['Sit with knees slightly bent and loop the band around both feet. The notch in a shoe sole can hold it in place.', '坐好，膝盖微屈，把弹力带绕过双脚。鞋底的凹槽可以把它卡住。'], ['Sit tall with your back in its natural shape, one end of the band in each hand.', '坐直，后背保持自然的形状，两手各握弹力带的一端。']],
  steps: [{ at: 0, t: ['Start with the arms long and the body upright.', '起始时手臂伸长，身体直立。'] }, { at: .7, t: ['Pull the band straight back with your elbows, as if rowing a boat.', '用手肘把弹力带直直向后拉，就像划船一样。'] }, { at: 1.5, t: ['Feel your shoulder blades come together, as if squeezing a pencil between them.', '感觉两块肩胛骨向中间靠拢，就像在中间夹住一支铅笔。'] }, { at: 3, t: ['Let the arms go forward again slowly.', '让手臂慢慢回到前面。'] }],
  cues: [['Smooth and controlled both ways.', '来回都要平稳、可控。'], ['The body stays tall: only the arms move.', '身体保持挺直：只有手臂在动。']],
  faults: { lean: { n: ['The body leans back to help the pull', '身体向后仰来帮忙拉'], fix: ['Stay upright and let the arms and shoulder blades do the work.', '保持直立，让手臂和肩胛骨来发力。'] }, slump: { n: ['The back hunches forward', '后背向前驼'], fix: ['Sit tall before each pull, chest lifted.', '每次拉之前先坐直，挺胸。'] } },
  breath: ['Out as you pull, in as you return. This is the general rule for lifting.', '拉的时候呼气，回去的时候吸气。这是力量训练的通用规则。'],
  easier: ['A lighter band, or hold the band nearer its ends.', '用更轻的弹力带，或者握得更靠近两端。'], harder: ['Wrap the band around your hands to shorten it, or use a thicker band.', '把弹力带在手上绕一圈让它变短，或者换更粗的弹力带。'],
  swap: ['With dumbbells: bent-over row. In a gym: seated cable row. No equipment: superman.', '有哑铃：俯身划船。在健身房：坐姿绳索划船。没有器械：超人式。'],
  care: ['Check the band for small tears before each session and never stretch it toward your face.', '每次练之前检查弹力带有没有小裂口，不要朝着脸的方向拉。'],
  src: ['mayoBandRow'] });

WORDS('cablerow', { n: ['Seated cable row', '坐姿绳索划船'],
  one: ['Sit at a low pulley and draw the handle to your waist. A steady way to load the upper back and the big muscles down the sides of the back.', '坐在低位滑轮前，把把手拉到腰间。稳定地给上背和背部两侧的大块肌肉加负荷。'],
  setup: [['Sit facing the pulley with feet flat on the plate and knees bent.', '面向滑轮坐好，双脚平踩踏板，屈膝。'], ['Back straight, chest lifted. Hold the handle with arms extended and only a mild stretch in the shoulders.', '后背挺直，挺胸。握住把手，手臂伸直，肩膀只有轻微的拉伸感。']],
  steps: [{ at: 0, t: ['Start upright with the arms long.', '起始时身体直立，手臂伸长。'] }, { at: .7, t: ['Draw your elbows back close to your ribs. Breathe out.', '把手肘贴着肋骨向后拉。呼气。'] }, { at: 1.5, t: ['Bring the handle to the front of your waist and hold for one second, shoulders back.', '把把手拉到腰前，停一秒，肩膀向后。'] }, { at: 3, t: ['Straighten your arms slowly.', '慢慢伸直手臂。'] }],
  cues: [['Elbows close to your sides, wrists straight.', '手肘贴近身体，手腕伸直。'], ['The upper body stays upright the whole time.', '上身全程保持直立。']],
  faults: { lean: { n: ['The body leans back and the lower back arches on the pull', '拉的时候身体后仰、下背反弓'], fix: ['Use less weight and keep the body upright. The elbows move, the body does not.', '减轻重量，身体保持直立。动的是手肘，不是身体。'] }, slump: { n: ['The body folds too far forward on the reach', '手臂前伸时身体向前塌得太多'], fix: ['Reach only until the arms are straight, with the chest still lifted.', '手臂伸直就够了，胸口保持挺起。'] } },
  breath: ['Out as you pull, in as you return.', '拉的时候呼气，回去的时候吸气。'],
  easier: ['One plate lighter, and a slower return.', '配重减一片，回去时更慢。'], harder: ['One plate heavier once every set reaches the top of the range.', '每组都做到范围上限后，加一片配重。'],
  swap: ['At home: bent-over row with dumbbells, or the seated band row.', '在家：哑铃俯身划船，或者坐姿弹力带划船。'],
  src: ['aceCableRow', 'aceMachRow', 'mayoCableRow'] });

WORDS('pullup', { n: ['Pull-up', '引体向上'],
  one: ['Hang from a bar and pull your chin up to it. In a study paid for by ACE, pull-ups and chin-ups worked the big side muscles of the back harder than any other exercise tested.', '悬挂在单杠上，把下巴拉到杠的高度。在 ACE 资助的一项研究里，引体向上对背部两侧大块肌肉的刺激高于其他被测动作。'],
  setup: [['Take a full grip with thumbs wrapped: palms away for the pull-up, palms toward you for the chin-up.', '拇指扣住，满把握杠：掌心朝外是正握引体，掌心朝自己是反握引体。'], ['Hang with your stomach tight, ankles crossed and wrists straight.', '悬挂好，收紧腹部，脚踝交叉，手腕伸直。'], ['Before you pull, draw your shoulder blades down and back.', '开始拉之前，先把肩胛骨向下向后收。']],
  steps: [{ at: 0, t: ['Start from a full hang with the shoulders set.', '从完全悬挂开始，肩膀收好。'] }, { at: .7, t: ['Bend your elbows and drive them down toward the floor. Breathe out.', '弯曲手肘，把它们朝地面方向压下去。呼气。'] }, { at: 1.6, t: ['Pull until your chin is level with the bar, and pause.', '拉到下巴与杠同高，稍作停顿。'] }, { at: 3.2, t: ['Lower slowly until your arms are fully extended.', '慢慢放下，直到手臂完全伸直。'] }],
  cues: [['Think about your elbows, not your hands.', '想着手肘，不要想着手。'], ['The body stays vertical, chest toward the bar.', '身体保持竖直，胸口朝向单杠。']],
  faults: { kip: { n: ['The legs swing to throw the body up', '摆腿把身体甩上去'], fix: ['Tighten the stomach, cross the ankles and start every rep from a still hang.', '收紧腹部，交叉脚踝，每一次都从静止的悬挂开始。'] }, half: { n: ['The arms never straighten at the bottom', '到最低点手臂没有伸直'], fix: ['Lower all the way each time. If you cannot, use a band or do slow lowerings only.', '每次都放到底。做不到的话，用弹力带辅助，或者只做慢放。'] } },
  breath: ['Out on the way up, in on the way down.', '上升呼气，下降吸气。'],
  easier: ['Loop a heavy band over the bar and put a foot or knee in it: a thicker band helps more. Or step up to the top and only lower yourself slowly.', '把一条粗弹力带挂在杠上，脚或膝盖踩进去：带子越粗帮助越大。或者踩着凳子上到最高点，只做慢慢放下。'], harder: ['A slower lowering, or a longer pause at the top.', '放下得更慢，或者在最高点停更久。'],
  swap: ['In a gym: lat pulldown. With dumbbells: bent-over row.', '在健身房：高位下拉。有哑铃：俯身划船。'],
  care: ['Sore shoulder: use rows instead. Slow lowerings can leave you more sore the next days.', '肩膀不舒服：改做划船。只做慢放可能会让之后几天更酸痛。'],
  src: ['acePullup', 'aceChinup', 'acePullHelp', 'aceChinTech', 'aceBackStudy'] });

WORDS('superman', { n: ['Superman', '超人式'],
  one: ['Lie face down and lift your arms and legs a little. With no equipment at all, this is the way to train the muscles along the spine, the buttocks and the back of the shoulders.', '俯卧，把手臂和腿抬起一点。在完全没有器械的时候，这是练脊柱两侧肌肉、臀部和肩膀后侧的办法。'],
  setup: [['Lie face down with legs straight and arms overhead, palms facing each other.', '俯卧，双腿伸直，手臂举过头顶，掌心相对。'], ['Head in line with your spine, eyes on the floor.', '头和脊柱成一条线，眼睛看地面。']],
  steps: [{ at: 0, t: ['Start flat and relaxed.', '从平趴、放松开始。'] }, { at: .7, t: ['Lift both arms and both legs a few inches off the floor. Breathe out.', '把双臂和双腿抬离地面几厘米。呼气。'] }, { at: 1.8, t: ['Hold briefly. Limbs straight, no twisting.', '短暂保持。四肢伸直，身体不扭转。'] }, { at: 3.4, t: ['Lower gently. Breathe in.', '轻轻放下。吸气。'] }],
  cues: [['A few inches is enough. Higher is not better.', '几厘米就够了。抬得更高并不更好。'], ['Head, neck and back stay in one line.', '头、脖子和后背保持一条线。']],
  faults: { neck: { n: ['The head tips back to look forward', '头向后仰，往前看'], fix: ['Keep looking at the floor so the neck stays long.', '眼睛一直看地面，让脖子保持伸长。'] }, high: { n: ['The lower back arches hard to lift higher', '为了抬得更高，下背使劲反弓'], fix: ['Lift only a few inches and think of reaching long, fingers and toes away from each other.', '只抬几厘米，想着向两头伸长，手指和脚尖互相远离。'] } },
  breath: ['Out as you lift, in as you lower.', '抬起呼气，放下吸气。'],
  easier: ['Lift one arm and the opposite leg, two counts up and four counts down, then change sides.', '抬起一只手臂和对侧的腿，两拍抬起、四拍放下，再换边。'], harder: ['Hold the top for five to ten seconds with the arms out in a Y shape.', '手臂张开成 Y 形，在最高点保持五到十秒。'],
  swap: ['With dumbbells: bent-over row. With a band: seated band row.', '有哑铃：俯身划船。有弹力带：坐姿弹力带划船。'],
  care: ['Pain in the lower back: stop, and see a doctor if it does not settle.', '下背疼痛：停下来，不缓解就去看医生。'],
  src: ['aceSuperman', 'aceYraise', 'cdcGrow', 'mayoCore'] });

WORDS('pulldown', { n: ['Lat pulldown', '高位下拉'],
  one: ['Sit under a high pulley and pull the bar down to your upper chest. It trains the same big back muscles as a pull-up, with a weight you can choose.', '坐在高位滑轮下面，把横杆拉到上胸。练的是和引体向上一样的背部大肌肉，重量可以自己选。'],
  setup: [['Set the pad snug on your thighs. Take the bar with hands slightly wider than your shoulders.', '把挡垫压紧在大腿上。双手握杠，比肩略宽。'], ['Lean back slightly, no more than about 30 degrees. Stomach tight, head in line with your spine.', '稍微后仰，不超过大约 30 度。收紧腹部，头和脊柱成一条线。']],
  steps: [{ at: 0, t: ['Start with arms overhead and elbows straight.', '起始时手臂在头顶上方，手肘伸直。'] }, { at: .5, t: ['Begin by lowering your shoulder blades, then drive your elbows straight down. Breathe out.', '先让肩胛骨下沉，再把手肘直直向下压。呼气。'] }, { at: 1.5, t: ['Stop when the bar is near your chest, or when your elbows stop going down and start going back.', '横杆靠近胸口，或者手肘不再向下、开始向后走时停下。'] }, { at: 3, t: ['Let the bar rise slowly until your elbows are straight.', '让横杆慢慢上升，直到手肘伸直。'] }],
  cues: [['Chest high, shoulder blades pinched together at the bottom.', '挺胸，在最低点把肩胛骨夹紧。'], ['The bar will not necessarily reach your chest. That is fine.', '横杆不一定能碰到胸口，这没关系。']],
  faults: { lean: { n: ['The body swings far back to move the weight', '身体大幅后仰来借力'], fix: ['Use less weight and hold the same slight lean from start to finish.', '减轻重量，从头到尾保持同样的轻微后仰。'] }, neck: { n: ['The bar is pulled down behind the neck', '把横杆拉到脖子后面'], fix: ['Always pull to the front, toward the upper chest. Behind the neck can stress the neck and shoulders.', '永远拉到身体前面，朝向上胸。拉到颈后会让脖子和肩膀受压。'] } },
  breath: ['Out as you pull, in as the bar rises.', '下拉呼气，横杆上升时吸气。'],
  easier: ['One plate lighter on the stack.', '配重减一片。'], harder: ['One plate heavier once every set reaches the top of the range. Later: assisted pull-ups.', '每组都做到范围上限后，加一片配重。之后可以练辅助引体向上。'],
  swap: ['With a bar at home: pull-up with a band. With dumbbells: bent-over row.', '家里有单杠：弹力带辅助引体向上。有哑铃：俯身划船。'],
  src: ['acePulldown', 'mayoPulldown', 'nscaPtq'] });

/* ---------- arms ---------- */
WORDS('curl', { n: ['Dumbbell biceps curl', '哑铃弯举'],
  one: ['Bend your elbows to bring two dumbbells to your shoulders. It trains the front of the upper arm directly.', '弯曲手肘，把两只哑铃举到肩膀前。直接练上臂前侧。'],
  setup: [['Stand tall with a dumbbell in each hand, arms at your sides, palms facing forward.', '站直，双手各拿一只哑铃，手臂垂在两侧，掌心朝前。'], ['Shoulder blades down and back. Elbows close to your body, as if a newspaper were tucked under each arm.', '肩胛骨向下向后收。手肘贴近身体，就像每只胳膊下面都夹着一份报纸。']],
  steps: [{ at: 0, t: ['Start with the arms straight.', '起始时手臂伸直。'] }, { at: .7, t: ['Bend your elbows and bring the weights toward your shoulders. Breathe out.', '弯曲手肘，把哑铃带向肩膀。呼气。'] }, { at: 1.6, t: ['Pause at the top with the wrists straight.', '在最高点稍停，手腕保持伸直。'] }, { at: 3, t: ['Lower slowly. Two counts up and four counts down is a good speed.', '慢慢放下。两拍举起、四拍放下是合适的速度。'] }],
  cues: [['Only the forearms move.', '只有前臂在动。'], ['No shrug: the shoulders stay down.', '不耸肩：肩膀保持下沉。'], ['You can also lift one arm at a time.', '也可以两只手轮流举。']],
  faults: { swing: { n: ['The body rocks back to swing the weights up', '身体后仰，把哑铃甩上来'], fix: ['Use lighter dumbbells, or stand with your back against a wall.', '换轻一点的哑铃，或者背靠着墙站。'] }, elbow: { n: ['The elbows drift forward', '手肘向前跑'], fix: ['Pin the elbows to your ribs. If they move, the shoulders are doing the work.', '把手肘固定在肋骨旁边。手肘一动，出力的就变成肩膀了。'] } },
  breath: ['Out as you lift, in as you lower.', '举起呼气，放下吸气。'],
  easier: ['Lighter dumbbells, or sit on a bench.', '更轻的哑铃，或者坐在凳子上做。'], harder: ['The next dumbbells up, once every set reaches the top of the range.', '每组都做到范围上限后，换更重的哑铃。'],
  swap: ['With a band: stand on it and curl the ends. With a bar: chin-ups work the same muscles.', '有弹力带：踩住中间，握住两端弯举。有单杠：反握引体练的是同样的肌肉。'],
  care: ['Do not bend the wrists: it takes work away from the upper arm and may hurt the elbow.', '不要弯手腕：那样上臂出力变少，还可能伤到手肘。'],
  src: ['mayoCurl', 'aceCurl', 'cdcGrow'] });

WORDS('triext', { n: ['Overhead triceps extension', '颈后臂屈伸'],
  one: ['Hold one dumbbell in both hands above your head and bend only at the elbows. It trains the back of the upper arm.', '双手握一只哑铃举过头顶，只弯手肘。练上臂后侧。'],
  setup: [['Stand with one foot a little in front of the other. Hold one dumbbell in both hands.', '一只脚稍微在前站好。双手握住一只哑铃。'], ['Press it overhead until your arms are upright, elbows pointing forward and just short of locked.', '把它举过头顶，直到手臂竖直，手肘朝前，接近伸直但不锁死。'], ['Tighten your stomach and keep your ribs down.', '收紧腹部，肋骨下沉。']],
  steps: [{ at: 0, t: ['Start at the bottom, with the elbows bent to about a right angle.', '从最低点开始，手肘弯到大约直角。'] }, { at: .7, t: ['Press the dumbbell up by straightening your elbows. Breathe out.', '伸直手肘，把哑铃向上推。呼气。'] }, { at: 1.6, t: ['Finish with the arms upright, elbows not locked.', '手臂竖直时结束，手肘不锁死。'] }, { at: 3, t: ['Let the elbows bend and lower the dumbbell behind your head. Stop at about a right angle. Breathe in.', '让手肘弯曲，把哑铃放到脑后。到大约直角时停下。吸气。'] }],
  cues: [['Upper arms stay upright and still.', '上臂保持竖直、不动。'], ['Elbows about shoulder width apart.', '两肘之间约与肩同宽。'], ['Head, body and feet do not move.', '头、身体和脚都不动。']],
  faults: { drift: { n: ['The upper arms drift back and the elbows flare', '上臂向后倒，手肘向外张'], fix: ['Point the elbows forward and stop lowering as soon as the upper arms start to move.', '手肘朝前，上臂一开始动就不要再往下放。'] }, arch: { n: ['The ribs flare and the lower back arches', '肋骨外翻，下背反弓'], fix: ['Use a lighter dumbbell, tighten the stomach and stand with one foot forward.', '换轻一点的哑铃，收紧腹部，一只脚在前站立。'] } },
  breath: ['In as you lower, out as you press up.', '放下吸气，推起呼气。'],
  easier: ['A lighter dumbbell, or sit on a bench with back support.', '更轻的哑铃，或者坐在有靠背的凳子上。'], harder: ['A heavier dumbbell, once every set reaches the top of the range.', '每组都做到范围上限后，换更重的哑铃。'],
  swap: ['No dumbbell: push-ups with the elbows close to your sides.', '没有哑铃：手肘贴近身体的俯卧撑。'],
  care: ['Do not let the weight touch the back of your head. Sore shoulder: use close push-ups instead.', '不要让哑铃碰到后脑勺。肩膀不舒服：改做窄距俯卧撑。'],
  src: ['aceTriext'] });

WORDS('dip', { n: ['Bench dip', '凳上臂屈伸'],
  one: ['With your hands on the edge of a bench, lower and raise your hips by bending the elbows. It works the back of the arms hard, but it is not a first choice: ACE warns that it can put a lot of force on the front of the shoulder.', '双手撑在凳子边缘，靠弯曲手肘让臀部下降再升起。对上臂后侧刺激很强，但不是首选：ACE 提醒它可能让肩膀前侧受力过大。'],
  setup: [['Sit on a sturdy bench, palms on the edge beside your hips, fingers over the edge.', '坐在稳固的凳子上，手掌撑在臀部两旁的边缘，手指扣住边缘。'], ['Feet together, knees bent. Slide your hips just off the edge so your arms take most of the weight.', '双脚并拢，屈膝。把臀部滑到凳子外面一点，让手臂承担大部分体重。']],
  steps: [{ at: 0, t: ['Start with arms straight and hips close to the bench.', '起始时手臂伸直，臀部贴近凳子。'] }, { at: 1, t: ['Bend your elbows and lower your hips. Breathe in.', '弯曲手肘，让臀部下降。吸气。'] }, { at: 2.1, t: ['Stop when your upper arms are about level with the floor. No deeper.', '上臂大约与地面平行时停下。不要更深。'] }, { at: 3, t: ['Press back up with your arms, not your legs. Breathe out.', '用手臂推起来，不要用腿蹬。呼气。'] }],
  cues: [['Shoulder blades slightly back and down.', '肩胛骨稍微向后向下收。'], ['Your back stays close to the bench the whole way.', '后背全程贴近凳子。']],
  faults: { deep: { n: ['The hips sink far below the bench and the shoulders roll forward', '臀部沉到凳子下面很深，肩膀向前卷'], fix: ['Stop when the upper arms are level. Going deeper takes the shoulder past its normal range.', '上臂水平就停。再深，肩膀就超出了正常的活动范围。'] }, away: { n: ['The hips drift far away from the bench', '臀部离凳子越来越远'], fix: ['Keep your back brushing the bench edge so the shoulders are not pulled forward.', '让后背一直擦着凳子边缘，肩膀才不会被向前拉。'] } },
  breath: ['In as you lower, out as you press up. This is the general rule for lifting.', '下降吸气，推起呼气。这是力量训练的通用规则。'],
  easier: ['Feet closer to the bench, and a smaller bend at the elbows.', '双脚离凳子更近，手肘弯得更少。'], harder: ['Straighten your legs.', '把双腿伸直。'],
  swap: ['Kinder to the shoulders: push-ups with the hands close together, or the overhead triceps extension.', '对肩膀更友好的选择：双手靠近的俯卧撑，或者颈后臂屈伸。'],
  care: ['Any shoulder trouble: skip this one. The plan only offers it to people with training behind them.', '肩膀有任何问题：跳过这个动作。计划只会把它安排给有训练基础的人。'],
  src: ['aceDipBlog', 'aceTriStudy', 'aceDipQa'] });

/* ---------- trunk ---------- */
WORDS('plank', { n: ['Front plank', '平板支撑'],
  one: ['Hold your body in one straight, stiff line on forearms and toes. The stomach and back muscles learn to keep the spine still, which is their job in every other lift.', '用前臂和脚尖把身体撑成一条僵直的线。腹部和背部肌肉学着让脊柱保持不动，这正是它们在其他所有动作里的任务。'],
  setup: [['Lie face down with your elbows directly under your shoulders, forearms and palms on the floor.', '俯卧，手肘在肩膀正下方，前臂和手掌贴地。'], ['Legs straight, thighs tight, toes pulled toward your shins.', '双腿伸直，大腿收紧，脚尖勾向小腿。']],
  steps: [{ at: 0, t: ['Tighten your stomach, then lift the whole body off the floor as one stiff piece.', '收紧腹部，然后把整个身体作为一个整体抬离地面。'] }, { at: 1.5, t: ['Hold. Shoulders stacked over elbows, head in line with your back.', '保持。肩膀叠在手肘上方，头和后背成一条线。'] }, { at: 3.5, t: ['Keep breathing normally. When the line breaks, the set is over.', '保持正常呼吸。身体的直线一垮，这一组就结束。'] }],
  cues: [['Squeeze your buttocks and thighs.', '夹紧臀部和大腿。'], ['Push the floor away with your forearms so the shoulders do not sink.', '用前臂把地面推开，肩膀就不会下沉。']],
  faults: { sag: { n: ['The hips sag and the lower back hangs', '臀部下塌，腰挂在那里'], fix: ['Squeeze the buttocks and stomach. If the hips still drop, lower your knees or stop the set.', '夹紧臀部和腹部。臀部还是往下掉，就把膝盖放下，或者结束这一组。'] }, pike: { n: ['The hips rise into the air', '臀部撅起来'], fix: ['Bring the hips down into the line from shoulders to heels.', '把臀部降到肩膀到脚跟的连线上。'] } },
  breath: ['Breathe normally and freely the whole time. Do not hold your breath.', '全程正常、自由地呼吸。不要憋气。'],
  easier: ['On forearms and knees.', '用前臂和膝盖支撑。'], harder: ['Add five seconds at a time, as long as the line holds.', '每次加五秒，前提是身体的直线保持得住。'],
  swap: ['If your shoulders or wrists complain: dead bug or bird-dog.', '肩膀或手腕不舒服：改做死虫式或鸟狗式。'],
  care: ['Pain in the lower back: stop, and see a doctor if it does not settle.', '下背疼痛：停下来，不缓解就去看医生。'],
  src: ['acePlank', 'mayoCore', 'aceAbsStudy'] });

WORDS('deadbug', { n: ['Dead bug', '死虫式'],
  one: ['Lie on your back and lower one heel and the opposite hand while your trunk stays still. A gentle way to train the deep stomach muscles with the spine supported by the floor.', '仰卧，放下一只脚跟和对侧的手，躯干保持不动。脊柱有地面托着，是练深层腹肌的温和办法。'],
  setup: [['Lie on your back. Lift your legs so the knees are over the hips, bent to a right angle.', '仰卧。把腿抬起来，让膝盖在髋部正上方，弯成直角。'], ['Reach your arms up so the elbows are over the shoulders.', '手臂向上伸，让手肘在肩膀正上方。'], ['Gently draw your navel in, without moving your hips or ribs.', '轻轻把肚脐向里收，髋部和肋骨都不要动。']],
  steps: [{ at: 0, t: ['Slowly lower one heel and the opposite hand toward the floor. Breathe in.', '慢慢把一只脚跟和对侧的手朝地面放下。吸气。'] }, { at: 2, t: ['Touch the floor lightly. Do not rest there.', '轻轻碰一下地面。不要在那里休息。'] }, { at: 2.6, t: ['Return to the start. Breathe out.', '回到起始位置。呼气。'] }, { at: 4.2, t: ['Change sides.', '换另一侧。'] }],
  cues: [['Hips and rib cage stay completely still.', '髋部和胸廓完全不动。'], ['Slow is the point. Speed hides a moving back.', '慢才是重点。一快，后背在动也看不出来。']],
  faults: { arch: { n: ['The lower back arches off the floor as the leg lowers', '腿放下时，下背拱离地面'], fix: ['Lower the limbs less far. Go only as low as the back stays still.', '手脚少放下一些。只放到后背还能保持不动的位置。'] }, rest: { n: ['The foot and hand lie down on the floor to rest', '脚和手落在地上休息'], fix: ['Touch lightly and come straight back, so the stomach works the whole time.', '轻轻一碰就回来，让腹部全程都在用力。'] } },
  breath: ['In as you lower, out as you return. Keep breathing while the stomach stays tight.', '放下吸气，回来呼气。腹部收紧的同时保持呼吸。'],
  easier: ['Start with feet and hands on the floor and lift one arm and the opposite leg together.', '从手脚都放在地上开始，把一只手臂和对侧的腿一起抬起。'], harder: ['Straighten the lowering leg fully, just above the floor.', '把放下的那条腿完全伸直，停在地面上方。'],
  swap: ['Bird-dog trains the same skill from hands and knees.', '鸟狗式用四足跪姿练的是同样的能力。'],
  src: ['aceDeadbug'] });

WORDS('curlup', { n: ['Crunch', '卷腹'],
  one: ['Curl your ribs toward your hips until your upper back leaves the floor. In a study paid for by ACE, no exercise tested worked the front stomach muscle harder than this plain crunch.', '把肋骨卷向髋部，直到上背离开地面。在 ACE 资助的一项研究里，没有哪个被测动作对腹直肌的刺激超过这个最普通的卷腹。'],
  setup: [['Lie on your back with knees bent and feet flat, heels about 30 to 45 cm from your tailbone.', '仰卧，屈膝，双脚平放，脚跟离尾骨大约 30 到 45 厘米。'], ['Put your hands behind your head with the elbows back. The hands carry the head: they do not pull it.', '双手放在脑后，手肘向后张开。手只是托着头，不是拉头。']],
  steps: [{ at: 0, t: ['Start with head and shoulders on the floor.', '起始时头和肩膀都在地上。'] }, { at: .8, t: ['Curl your rib cage toward your pelvis. Breathe out.', '把胸廓卷向骨盆。呼气。'] }, { at: 1.7, t: ['Stop when your upper back is off the floor, and hold briefly.', '上背离开地面时停下，短暂保持。'] }, { at: 3.3, t: ['Lower under control. Breathe in.', '有控制地放下。吸气。'] }],
  cues: [['Feet, tailbone and lower back stay on the floor.', '双脚、尾骨和下背始终留在地上。'], ['Neck relaxed. The curl comes from the ribs, not from the head.', '脖子放松。卷起来靠的是肋骨，不是头。']],
  faults: { neck: { n: ['The hands pull the head forward', '双手把头向前扳'], fix: ['Keep the elbows wide, or cross your arms on your chest to take the hands away.', '手肘保持张开，或者把双臂交叉抱在胸前，不用手。'] }, situp: { n: ['It turns into a full sit-up, with the lower back off the floor', '变成了完整的仰卧起坐，下背离开地面'], fix: ['Lift only the shoulder blades. Fast, high sit-ups pull with the hip muscles and stress the lower back.', '只把肩胛骨抬起来。又快又高的仰卧起坐靠的是髋部肌肉，会给下背压力。'] } },
  breath: ['Out as you curl up, in as you lower.', '卷起呼气，放下吸气。'],
  easier: ['Arms crossed on your chest and a smaller lift.', '双臂交叉抱在胸前，抬得更低。'], harder: ['Hold the top for three slow breaths.', '在最高点保持三次缓慢的呼吸。'],
  swap: ['Sore back or neck: dead bug or bird-dog instead.', '腰背或脖子不舒服：改做死虫式或鸟狗式。'],
  care: ['Sore back: the plan uses the dead bug, bird-dog and plank instead of this one.', '腰背不舒服：计划会用死虫式、鸟狗式和平板支撑代替它。'],
  src: ['aceCrunch', 'aceAbsStudy', 'aceBig3'] });

WORDS('birddog', { n: ['Bird-dog', '鸟狗式'],
  one: ['On hands and knees, reach one arm forward and the opposite leg back while the trunk stays level. It trains the back, the stomach and the buttocks to hold the spine still.', '四足跪姿，一只手向前伸、对侧的腿向后伸，躯干保持水平。练背部、腹部和臀部一起稳住脊柱。'],
  setup: [['Kneel on hands and knees: hands under shoulders, knees under hips.', '四足跪好：手在肩膀下方，膝盖在髋部下方。'], ['Back in its natural shape, stomach lightly tight, eyes on the floor.', '后背保持自然的形状，腹部轻轻收紧，眼睛看地面。']],
  steps: [{ at: 0, t: ['Slide one leg back and the opposite arm forward.', '把一条腿向后滑出，对侧的手臂向前伸。'] }, { at: 1.6, t: ['Raise them until they are about level with the floor, and hold.', '把它们抬到大约与地面平行，保持住。'] }, { at: 3.7, t: ['Lower slowly to hands and knees.', '慢慢放回四足跪姿。'] }, { at: 5.3, t: ['Repeat on the other side.', '换另一侧重复。'] }],
  cues: [['Hips and shoulders stay level. A light stick laid across your hips shows any turning at once.', '髋部和肩膀保持水平。在髋部横放一根轻棍子，一转动马上就能看出来。'], ['Lift only as high as the lower back stays still.', '只抬到下背还能保持不动的高度。'], ['Head in line with your spine.', '头和脊柱成一条线。']],
  faults: { arch: { n: ['The lower back sags as the leg lifts too high', '腿抬得太高，下背塌下去'], fix: ['Lift the leg only to hip height and tighten the stomach first.', '腿只抬到髋部的高度，先收紧腹部再抬。'] }, round: { n: ['The back rounds up toward the ceiling', '后背向天花板方向拱起'], fix: ['Lengthen from the top of the head to the heel, and let the chest face the floor.', '从头顶到脚跟向两头伸长，胸口朝向地面。'] } },
  breath: ['Breathe steadily while you hold. Do not hold your breath.', '保持的时候平稳呼吸。不要憋气。'],
  easier: ['Lift only the arm, then only the leg.', '先只抬手臂，再只抬腿。'], harder: ['Hold each side for about ten seconds.', '每一侧保持大约十秒。'],
  swap: ['Dead bug trains the same skill lying on your back.', '死虫式用仰卧的姿势练的是同样的能力。'],
  care: ['Sore wrists: do it on your fists or forearms. Sore knees: kneel on a folded towel.', '手腕不舒服：用拳头或前臂支撑。膝盖不舒服：跪在叠起来的毛巾上。'],
  src: ['aceBirddog', 'aceBig3', 'mayoCore'] });

WORDS('mountain', { n: ['Mountain climbers', '登山跑'],
  one: ['From a push-up position, drive your knees forward one after the other. It raises the heart rate fast while the shoulders and trunk hold you steady. ACE rates it as advanced.', '从俯卧撑的姿势开始，双膝轮流向前顶。心率上升很快，同时肩膀和躯干要把你稳住。ACE 把它列为高级动作。'],
  setup: [['Hands on the floor just in front of your shoulders, body in a straight line.', '双手撑地，在肩膀稍前方，身体成一条直线。'], ['Bring one knee toward your chest with that foot on the floor. The other leg is straight back.', '一侧膝盖收向胸口，那只脚踩在地上。另一条腿向后伸直。'], ['Stomach tight, shoulder blades down and back.', '收紧腹部，肩胛骨向下向后收。']],
  steps: [{ at: 0, t: ['Switch legs at the same time: one knee drives forward as the other leg shoots back.', '双腿同时交换：一侧膝盖向前顶，另一条腿向后蹬。'] }, { at: .3, t: ['Both feet leave the floor for a moment.', '双脚会有一瞬间同时离地。'] }, { at: .6, t: ['Land softly and switch again.', '轻轻落地，再次交换。'] }],
  cues: [['Hands stay planted and the weight stays even between both legs.', '双手撑稳，重量平均分在两条腿上。'], ['Hips stay level with the shoulders.', '髋部和肩膀保持同高。']],
  faults: { pike: { n: ['The hips bounce up high', '臀部高高地颠起来'], fix: ['Slow down and keep the hips at shoulder height.', '放慢速度，让髋部保持在肩膀的高度。'] }, sag: { n: ['The hips sag toward the floor', '臀部向地面塌下去'], fix: ['Tighten the stomach and buttocks. If the line still breaks, step the feet in and out instead of jumping.', '收紧腹部和臀部。还是保持不住，就改成一步一步地走，不要跳。'] } },
  breath: ['Short, steady breaths in time with your legs. Do not hold your breath.', '跟着腿的节奏短促、平稳地呼吸。不要憋气。'],
  easier: ['Put your hands on a step or bench and step the feet instead of jumping.', '双手撑在台阶或凳子上，用走的代替跳的。'], harder: ['Go faster for the same number of seconds.', '同样的秒数，做得更快。'],
  swap: ['Lower impact: marching on the spot with high knees.', '冲击更小的选择：原地高抬腿踏步。'],
  care: ['Sore wrists or shoulders: use marching instead.', '手腕或肩膀不舒服：改做原地踏步。'],
  src: ['aceMountain'] });

WORDS('legraise', { n: ['Reverse crunch', '反向卷腹'],
  one: ['Lie on your back with your knees over your hips and roll your hips up off the floor. The lower part of the stomach wall does the lifting.', '仰卧，膝盖在髋部正上方，把臀部卷离地面。发力的是腹壁的下半部分。'],
  setup: [['Lie on your back with your arms out to the sides, palms down.', '仰卧，双臂向两侧打开，掌心朝下。'], ['Lift your knees directly over your hips, bent to a right angle.', '把膝盖抬到髋部正上方，弯成直角。']],
  steps: [{ at: 0, t: ['Start with your thighs upright and your lower back on the floor.', '起始时大腿竖直，下背贴地。'] }, { at: .8, t: ['Lift your hips off the floor and roll your spine up, pelvis toward ribs. Breathe out.', '把臀部抬离地面，脊柱一节一节卷起来，骨盆靠向肋骨。呼气。'] }, { at: 1.7, t: ['Hold briefly. The bend at your knees has not changed.', '短暂保持。膝盖弯曲的角度没有变。'] }, { at: 3.2, t: ['Lower slowly until your thighs are back over your hips. Breathe in.', '慢慢放下，直到大腿回到髋部正上方。吸气。'] }],
  cues: [['Think of pulling your pelvis toward your ribs.', '想着把骨盆拉向肋骨。'], ['The arms are only for balance.', '手臂只是用来保持平衡。']],
  faults: { drop: { n: ['The legs drop toward the floor and the lower back arches', '双腿朝地面掉下去，下背拱起'], fix: ['Stop the lowering when the thighs are upright. Do not let the knees pass the hips.', '大腿竖直时就停止下放。不要让膝盖越过髋部。'] }, swing: { n: ['The legs swing to throw the hips up', '甩腿把臀部带起来'], fix: ['Go slower and keep the knee angle fixed, so the stomach lifts the hips.', '放慢速度，膝盖角度固定，让腹部把臀部抬起来。'] } },
  breath: ['Out as you roll up, in as you lower.', '卷起呼气，放下吸气。'],
  easier: ['A smaller lift: just tip the pelvis and take the weight off your tailbone.', '抬得更少：只把骨盆翻转一点，让尾骨不再受力。'], harder: ['Lower for three slow counts.', '用三拍慢慢放下。'],
  swap: ['Sore back: dead bug instead.', '腰背不舒服：改做死虫式。'],
  care: ['Good form here is what protects the lower back. If you feel it in your back, switch to the dead bug.', '这个动作靠标准的姿势保护下背。如果感觉是腰在用力，就换成死虫式。'],
  src: ['aceRevCrunch'] });

/* ---------- walking and warm-up ---------- */
WORDS('walk', { n: ['Brisk walk', '快走'],
  one: ['Walk fast enough that you can still talk but could not sing. Minutes of brisk walking count toward the 150 minutes of moderate activity a week that WHO recommends for adults.', '走得够快：还能说话，但唱不了歌。快走的分钟数可以计入世卫组织建议成年人每周 150 分钟的中等强度活动。'],
  setup: [['Wear shoes that support your feet and do not rub.', '穿有支撑、不磨脚的鞋。'], ['Head up, eyes forward. Neck, shoulders and back relaxed, stomach lightly tight.', '抬头，眼睛看前方。脖子、肩膀和后背放松，腹部轻轻收紧。']],
  steps: [{ at: 0, t: ['Start slowly for a few minutes, then speed up.', '先慢走几分钟，再加快速度。'] }, { at: .3, t: ['Roll each foot from heel to toe.', '每一步都从脚跟滚到脚尖。'] }, { at: .6, t: ['Let your arms swing freely with a slight bend at the elbows.', '手肘微屈，让手臂自然摆动。'] }, { at: .85, t: ['Slow down again for the last few minutes.', '最后几分钟再慢下来。'] }],
  cues: [['Brisk means about 5 kilometres an hour: you can talk but not sing.', '快走大约是每小时 5 公里：能说话，但唱不了歌。'], ['Ten brisk minutes a day already count.', '每天快走十分钟，就已经算数。']],
  faults: { slump: { n: ['Head down and shoulders rounded', '低着头，肩膀向前圆'], fix: ['Head up, eyes forward, and let the neck and shoulders relax.', '抬头，眼睛看前方，让脖子和肩膀放松。'] }, stride: { n: ['Very long steps with a hard heel strike', '步子迈得很大，脚跟重重落地'], fix: ['Shorten the step and roll smoothly from heel to toe.', '把步子收短，从脚跟平顺地滚到脚尖。'] } },
  breath: ['Use the talk test: if you can only say a few words before a breath, slow down a little.', '用说话来测试：如果说几个字就得喘一口气，就稍微慢一点。'],
  easier: ['Start with a few minutes and build the distance gradually.', '从几分钟开始，一点一点增加距离。'], harder: ['Add hills, or add five minutes.', '加上坡路，或者多走五分钟。'],
  swap: ['Cycling, swimming or dancing count the same way.', '骑车、游泳或跳舞，都可以同样计入。'],
  care: ['In the dark, pick well-lit routes and wear something easy to see.', '天黑时选照明好的路线，穿显眼的衣服。'],
  src: ['nhsWalk', 'cdcIntensity', 'mayoWalk', 'who20'] });

WORDS('march', { n: ['Marching on the spot', '原地踏步'],
  one: ['March where you stand, pumping your arms. This is how the NHS warm-up routine begins: it raises the heart rate and gets the hips, knees and shoulders moving before you lift.', '站在原地踏步，同时摆臂。英国 NHS 的热身流程就是这样开始的：先把心率提起来，让髋、膝和肩膀在训练前活动开。'],
  setup: [['Stand tall with space around you.', '站直，周围留出空间。'], ['Elbows bent, hands relaxed.', '手肘弯曲，双手放松。']],
  steps: [{ at: 0, t: ['Lift one knee and swing the opposite arm forward.', '抬起一侧膝盖，对侧的手臂向前摆。'] }, { at: .45, t: ['Put the foot down softly.', '脚轻轻落地。'] }, { at: .85, t: ['Lift the other knee. Arms pump in time with your steps.', '抬起另一侧膝盖。手臂跟着脚步的节奏摆动。'] }],
  cues: [['Stomach lightly tight, back straight.', '腹部轻轻收紧，后背挺直。'], ['The standing leg stays slightly bent.', '支撑腿保持微屈。'], ['After a minute, lift the knees a little higher.', '一分钟之后，把膝盖抬得再高一点。']],
  faults: { lean: { n: ['The body leans back as the knees come up', '抬膝时身体向后仰'], fix: ['Stay tall and lift the knees only as high as the back stays straight.', '保持挺直，膝盖只抬到后背还能保持直立的高度。'] }, slump: { n: ['The shoulders round and the eyes look down', '肩膀向前圆，眼睛看地面'], fix: ['Look straight ahead and let the arms swing from the shoulders.', '看正前方，让手臂从肩膀开始摆动。'] } },
  breath: ['Breathe freely. You should be able to talk.', '自由呼吸。应该还能说话。'],
  easier: ['Smaller steps, or hold a chair back with one hand.', '步子小一点，或者一只手扶着椅背。'], harder: ['Higher knees, each one toward the opposite hand.', '膝盖抬得更高，每一侧都去碰对侧的手。'],
  swap: ['A few minutes of brisk walking do the same job.', '快走几分钟也有同样的效果。'],
  src: ['nhsWarm', 'mayoLift'] });

/* ---------- the barbell ----------
   Written from ACE's exercise library and technique articles, an ACE test protocol, NSCA teaching slides and standards, Myer and
   others on the back squat, and two studies read as abstracts. Where no page gives a point (how to breathe in a row, how to set
   safety bars) the general advice of Harvard Health is used or the point is left out. */
WORDS('bbbench', { n: ['Barbell bench press', '杠铃卧推'],
  one: ['Lie on a bench and press one bar up with both hands. It trains the chest, with the front of the shoulders and the back of the arms helping. In one study of trained men the heaviest press with a bar was heavier than with two dumbbells, and the chest worked about as hard in both.', '躺在凳子上，双手把一根杠铃推起来。练的是胸，肩膀前侧和上臂后侧协助。一项针对有训练经验男性的研究里，杠铃能推起的最大重量比两只哑铃更重，而胸部的出力程度两者差不多。'],
  setup: [['Lie down with your eyes under the bar. Head, shoulders and buttocks rest on the bench and both feet are flat on the floor.', '躺下，眼睛在杠铃正下方。头、肩和臀部贴在凳子上，双脚踩实地面。'], ['Hold the bar a little wider than your shoulders, palms facing your feet, thumbs wrapped around the bar.', '握距比肩略宽，掌心朝向脚的方向，拇指扣住杠铃。'], ['Ask someone to spot you: the bar moves over your face. A rack with safety bars adds protection. Put collars on the bar so the plates cannot slide.', '请人在旁边保护：杠铃会经过你的脸上方。带保护杠的架子多一层保护。给杠铃装上卡扣，杠铃片才不会滑动。']],
  steps: [{ at: 0, t: ['Press your feet into the floor and lift the bar off the rack until it is over your chest with the arms straight.', '双脚踩紧地面，把杠铃从架子上托起，移到胸口上方，手臂伸直。'] }, { at: 1.2, t: ['Lower the bar slowly. The elbows bend out to the sides.', '慢慢放下杠铃，手肘向两侧弯。'] }, { at: 2.6, t: ['Let it touch your chest lightly at about nipple level. No bounce.', '让杠铃在乳头高度附近轻轻碰到胸口。不要弹。'] }, { at: 3.5, t: ['Press it straight up until the arms are straight, without snapping the elbows locked.', '把杠铃笔直推上去，直到手臂伸直，不要猛地锁死手肘。'] }],
  cues: [['Five points stay down: head, shoulders, buttocks and both feet.', '五个点始终不动：头、肩、臀和两只脚。'], ['Hands no wider than a little outside the shoulders. A very wide grip puts more load on the shoulders.', '握距最多比肩略宽。握得太宽，肩膀承受的负荷更大。'], ['Tell your spotter at once if a repetition will not go up.', '哪一次推不上去，马上告诉保护你的人。']],
  faults: { arch: { n: ['The buttocks lift and the lower back arches high off the bench', '臀部抬起，下背高高拱离凳子'], fix: ['Keep the buttocks on the bench. If that only works with less weight, take weight off.', '臀部贴住凳子。只有减轻重量才能做到的话，就减重。'] }, head: { n: ['The head lifts off the bench', '头抬离凳子'], fix: ['Keep the back of your head resting on the bench the whole time.', '后脑勺全程贴在凳子上。'] } },
  breath: ['In as you lower, out as you press. Do not hold your breath.', '放下吸气，推起呼气。不要憋气。'],
  easier: ['The dumbbell bench press or the chest press machine. With the bar, start with the bar alone: a standard bar weighs 20 kg.', '哑铃卧推或坐姿推胸机。用杠铃的话，先从空杆开始：标准杠铃杆重 20 公斤。'], harder: ['Add the smallest plates once every set reaches the top of the range.', '每组都做到范围上限后，加上最小的杠铃片。'],
  swap: ['No spotter and no safety bars: use dumbbells or the chest press machine.', '没有人保护，也没有保护杠：改用哑铃或坐姿推胸机。'],
  care: ['A bar that will not go up can pin you to the bench. Do not press heavy weights alone without safety bars, and stop a set while you could still do one or two more.', '推不上去的杠铃可能把你压在凳子上。没有保护杠时，不要独自推大重量；每组在还能再做一两次的时候就停。'],
  src: ['aceBbChest', 'aceBenchProto', 'nscaTsac', 'nscaStd', 'aceTrainThis', 'saeter11', 'ipf26'] });

WORDS('bbohp', { n: ['Standing barbell press', '站姿杠铃推举'],
  one: ['Press a bar from your shoulders to straight above your head while standing. It trains the shoulders and the back of the arms, and the trunk works to hold you still.', '站着把杠铃从肩膀推到头顶正上方。练的是肩膀和上臂后侧，躯干负责把身体稳住。'],
  setup: [['Set the bar in a rack at about shoulder height and hold it about shoulder width apart.', '把杠铃放在大约与肩同高的架子上，握距大约与肩同宽。'], ['Dip under the bar and lift it off so it rests across the top of your shoulders, elbows pointing ahead. Step back and stand tall.', '身体钻到杠铃下面把它托起，让它架在肩膀上方，手肘指向前方。后退一步，站直。'], ['Tighten your stomach so the lower back does not arch.', '收紧腹部，不让下背反弓。']],
  steps: [{ at: 0, t: ['Start with the bar on the top of your shoulders and the forearms upright.', '起始时杠铃架在肩膀上方，前臂竖直。'] }, { at: .8, t: ['Press the bar straight up. Draw your head back a little so the bar passes close to your face.', '把杠铃笔直向上推。头稍微向后收，让杠铃贴着脸前上去。'] }, { at: 1.7, t: ['Finish with the arms straight and the bar over your head.', '手臂伸直，杠铃在头顶正上方。'] }, { at: 3, t: ['Lower it slowly back to your shoulders.', '慢慢放回肩膀上。'] }],
  cues: [['Elbows point ahead, not out to the sides.', '手肘指向前方，不要向两侧张开。'], ['The bar travels in one straight line, up and down.', '杠铃上下都走一条直线。'], ['Stand tall and keep the back straight.', '站直，后背保持挺直。']],
  faults: { arch: { n: ['The lower back arches and the chest leans back', '下背反弓，胸口向后仰'], fix: ['Tighten your stomach and stand tall. If you still lean back, take weight off.', '收紧腹部，站直。还是后仰的话，就减重。'] }, front: { n: ['The bar loops forward around the face', '杠铃绕着脸向前画弧'], fix: ['Draw your head back out of the way, then press straight up.', '先把头向后收让开，再笔直向上推。'] } },
  breath: ['Out as you press, in as you lower. Do not hold your breath.', '推起呼气，放下吸气。不要憋气。'],
  easier: ['The dumbbell overhead press. With the bar, start with the bar alone: a standard bar weighs 20 kg.', '哑铃推举。用杠铃的话，先从空杆开始：标准杠铃杆重 20 公斤。'], harder: ['Add the smallest plates once every set reaches the top of the range.', '每组都做到范围上限后，加上最小的杠铃片。'],
  swap: ['No barbell: the dumbbell overhead press.', '没有杠铃：哑铃推举。'],
  care: ['Sore shoulder: leave this out. Take the bar from a rack at shoulder height, not from the floor.', '肩膀不舒服：这个动作先不做。从与肩同高的架子上取杠铃，不要从地上拿。'],
  src: ['aceStandPress', 'nscaPtq', 'aceFive', 'aceTrainThis', 'harvSix'] });

WORDS('bbsquat', { n: ['Barbell back squat', '杠铃背蹲'],
  one: ['Squat with a bar resting across the top of your back. It trains the buttocks and the front and back of the thighs.', '把杠铃架在上背部做深蹲。练的是臀部和大腿前后侧。'],
  setup: [['Set the bar in a rack just below shoulder height. Dip under it so it rests across the top of your back, below the base of the neck.', '把杠铃放在略低于肩膀的架子上。身体钻到下面，让它架在上背部、脖子根部以下的位置。'], ['Hold the bar wider than your shoulders, lift your chest and squeeze the shoulder blades together.', '握距比肩宽，挺胸，夹紧肩胛骨。'], ['Stand up to lift the bar off, step back, and set your feet a little wider than your shoulders with the toes turned out slightly.', '站起来把杠铃托离架子，后退一步，双脚比肩略宽，脚尖稍微朝外。'], ['Squat inside a rack with safety bars, or with a spotter.', '在带保护杠的架子里蹲，或者请人保护。']],
  steps: [{ at: 0, t: ['Stand tall with the bar on your back. Breathe in.', '背着杠铃站直。吸气。'] }, { at: 1.2, t: ['Sit back into your hips and bend the knees. Chest up, back straight, the whole foot on the floor.', '臀部向后坐，膝盖弯曲。挺胸，后背挺直，整个脚掌贴地。'] }, { at: 2.6, t: ['Go down until your thighs are at least level with the floor, as long as the heels stay down and the back stays straight.', '蹲到大腿至少与地面平行，前提是脚跟不离地、后背不弯。'] }, { at: 3.6, t: ['Press your feet into the floor and stand. Hips and shoulders rise at the same speed. Breathe out.', '双脚踩紧地面站起来，臀部和肩膀同速上升。呼气。'] }],
  cues: [['Knees follow the direction of the toes and do not fall inward.', '膝盖对着脚尖的方向，不要向内倒。'], ['Look ahead, not down.', '眼睛看前方，不要看地面。'], ['Your knees may travel forward as long as the heels stay down.', '只要脚跟不离地，膝盖可以向前移。']],
  faults: { round: { n: ['The chest drops and the back rounds', '胸口下沉，后背弯曲'], fix: ['Lift your chest and go only as deep as you can with a straight back. Take weight off if it keeps happening.', '挺起胸口，只蹲到后背还能保持挺直的深度。反复出现的话，就减重。'] }, heels: { n: ['The heels lift off the floor', '脚跟离地'], fix: ['Sit back more and keep your weight over the whole foot. Stop going down where the heels start to lift.', '臀部再往后坐，让体重落在整个脚掌上。脚跟要离地的地方就停。'] } },
  breath: ['In before you go down, out as you stand up.', '下蹲前吸气，站起时呼气。'],
  easier: ['The goblet squat or the leg press. With the bar, start with the bar alone: a standard bar weighs 20 kg.', '高脚杯深蹲或腿举。用杠铃的话，先从空杆开始：标准杠铃杆重 20 公斤。'], harder: ['Add the smallest plates once every set reaches the top of the range.', '每组都做到范围上限后，加上最小的杠铃片。'],
  swap: ['No rack: the goblet squat. Sore back or knee: the leg press or the glute bridge.', '没有架子：高脚杯深蹲。后背或膝盖不舒服：腿举或臀桥。'],
  care: ['Do not squat with a loaded bar without safety bars or a spotter. End the set while you can still stand up cleanly.', '没有保护杠也没有人保护时，不要背着加了重量的杠铃深蹲。在还能干净利落站起来的时候结束这一组。'],
  src: ['aceBackSquat', 'myer14', 'nscaTsac', 'nscaStd', 'ipf26'] });

WORDS('bbrdl', { n: ['Barbell Romanian deadlift', '杠铃罗马尼亚硬拉'],
  one: ['Hold a bar in front of your thighs and fold at the hips. It trains the back of the thighs and the buttocks, and the muscles along the spine hold the back still.', '双手握杠铃放在大腿前，从髋部折叠身体。练的是大腿后侧和臀部，脊柱两旁的肌肉负责把后背稳住。'],
  setup: [['Take the bar from a rack set between thigh and waist height, not from the floor.', '从高度在大腿到腰之间的架子上取杠铃，不要从地上拿。'], ['Palms face you, hands about shoulder width apart. Feet about hip width apart, knees slightly bent.', '掌心朝向自己，握距大约与肩同宽。双脚大约与髋同宽，膝盖微屈。'], ['Lift your chest and pull the shoulder blades down toward your back pockets. The bar rests on the front of your thighs.', '挺胸，肩胛骨向后裤袋的方向下沉。杠铃贴在大腿前侧。']],
  steps: [{ at: 0, t: ['Stand tall with the bar against your thighs.', '站直，杠铃贴着大腿。'] }, { at: 1.2, t: ['Push your hips back and let the bar slide down the thighs. Long spine, chin tucked.', '臀部向后推，让杠铃顺着大腿滑下去。脊柱拉长，下巴微收。'] }, { at: 2.6, t: ['Stop when you feel a pull along the back of the thighs, at about knee height.', '大腿后侧有拉紧感时停下，大约在膝盖高度。'] }, { at: 3.6, t: ['Push your heels into the floor and bring the hips forward until you stand tall again.', '脚跟踩紧地面，髋部向前送，回到站直。'] }],
  cues: [['The bar stays against the body. The further it drifts away, the more the lower back has to carry.', '杠铃始终贴着身体。离得越远，下背的负担越大。'], ['The knees stay slightly bent: they do not bend more, as in a squat, and they do not lock.', '膝盖保持微屈：不像深蹲那样继续弯，也不锁直。'], ['Look at the floor, not at a mirror.', '眼睛看地面，不要看镜子。']],
  faults: { round: { n: ['The back rounds', '后背弯曲'], fix: ['Fold at the hips, not at the lower back. Stop higher, where the spine is still long.', '从髋部折叠，不是从下背弯。停在更高的位置，脊柱还能保持拉长的地方。'] }, away: { n: ['The bar drifts away from the legs', '杠铃离开了腿'], fix: ['Keep it touching the thighs all the way down and up.', '上下全程都让它贴着大腿。'] } },
  breath: ['In as you lower, out as you stand. Do not hold your breath.', '下放吸气，站起呼气。不要憋气。'],
  easier: ['The hip hinge without weight, then the Romanian deadlift with dumbbells.', '先做徒手髋部铰链，再做哑铃罗马尼亚硬拉。'], harder: ['Add the smallest plates once every set reaches the top of the range.', '每组都做到范围上限后，加上最小的杠铃片。'],
  swap: ['No barbell: the Romanian deadlift with dumbbells.', '没有杠铃：哑铃罗马尼亚硬拉。'],
  care: ['Sore back: leave this out and do the glute bridge.', '后背不舒服：这个动作先不做，改做臀桥。'],
  src: ['aceRdl', 'aceRdlTech', 'aceRdlBetter', 'harvSix'] });

WORDS('bbrow', { n: ['Barbell bent-over row', '杠铃俯身划船'],
  one: ['Bend forward at the hips and pull a bar to your stomach. It trains the wide muscles of the back and the muscles between the shoulder blades, with the front of the arms helping. In a study paid for by ACE it was the best single choice for the back among eight exercises.', '从髋部向前俯身，把杠铃拉向腹部。练的是背部的大肌肉和肩胛骨之间的肌肉，上臂前侧协助。在一项由 ACE 资助的研究里，它是八个练习中练背的最佳单项选择。'],
  setup: [['Hold the bar with your palms facing you, so that wrists, elbows and shoulders are in one line.', '掌心朝向自己握住杠铃，让手腕、手肘和肩膀在一条线上。'], ['Lift it from the rack. Feet about shoulder width apart, knees slightly bent.', '把它从架子上取下。双脚大约与肩同宽，膝盖微屈。'], ['Bend forward at the hips with a straight back until your upper body is between halfway down and level with the floor.', '后背挺直，从髋部向前俯身，上半身停在半俯到与地面平行之间。']],
  steps: [{ at: 0, t: ['Let the bar hang with the arms straight.', '让杠铃垂下，手臂伸直。'] }, { at: .7, t: ['Pull the bar toward your navel. The back stays flat and still.', '把杠铃拉向肚脐。后背保持平直不动。'] }, { at: 1.5, t: ['Hold for a second.', '停一秒。'] }, { at: 3, t: ['Lower it slowly until the elbows are straight again.', '慢慢放下，直到手肘再次伸直。'] }],
  cues: [['Only the arms move. The upper body does not swing.', '只有手臂在动，上半身不晃。'], ['Do not shrug the shoulders toward the ears.', '不要耸肩。'], ['Heels stay on the floor.', '脚跟不离地。']],
  faults: { round: { n: ['The back rounds', '后背弯曲'], fix: ['Lift your chest and straighten the back before every pull. Stand more upright if you cannot hold it.', '每次拉之前先挺胸、把后背挺直。保持不住的话，上半身抬高一些。'] }, jerk: { n: ['The upper body swings up to throw the bar', '上半身向上甩，把杠铃带起来'], fix: ['Take weight off and pull with the arms and the back only.', '减重，只用手臂和背部来拉。'] } },
  breath: ['Out as you pull, in as you lower. Do not hold your breath.', '拉起呼气，放下吸气。不要憋气。'],
  easier: ['The one-arm dumbbell row with a hand on a bench.', '一只手撑在凳子上的单臂哑铃划船。'], harder: ['Add the smallest plates once every set reaches the top of the range.', '每组都做到范围上限后，加上最小的杠铃片。'],
  swap: ['No barbell: the bent-over row with dumbbells. Tired lower back: the one-arm row on a bench or the seated cable row.', '没有杠铃：哑铃俯身划船。下背累了：凳上单臂划船或坐姿绳索划船。'],
  care: ['This row asks a lot of the lower back: in a study of three rows it put the largest load on the lower spine. With a sore back, choose a supported row.', '这个动作对下背要求高：在一项比较三种划船的研究里，它对腰椎的负荷最大。后背不舒服时，选有支撑的划船。'],
  src: ['aceRow', 'nscaTsac', 'aceBarWorkout', 'aceBackStudy', 'fenwick09', 'harvSix'] });

/* ---------- cables and machines (pages read 1 January 2027) ----------
   Where a page says little (the sheets of a university sports centre and of a hospital fitness centre), the words say little too.
   What no opened page says is named as this tool's own in the text. */
const PLATE = { easier: ['One plate lighter on the stack.', '配重减一片。'], harder: ['One plate heavier once every set reaches the top of the range.', '每组都做到范围上限后，加一片配重。'] };
const RULE = (en, zh) => [en + ' This is the general rule for lifting.', zh + '这是力量训练的通用规则。'];

WORDS('pushdown', { n: ['Rope triceps pushdown', '绳索下压'],
  one: ['Stand at a cable tower and press a rope down by straightening the elbows. Only the forearms move, so the back of the upper arm does the work.', '站在绳索器械前，靠伸直手肘把绳索压下去。只有前臂在动，所以发力的是上臂后侧。'],
  setup: [['Set the pulley above head height and clip on the rope.', '把滑轮调到高过头顶的位置，挂上绳索。'], ['Face the tower, feet hip width apart or one a little ahead of the other, torso upright, stomach braced.', '面对器械站好，双脚与髋同宽，或者一前一后，上身挺直，收紧腹部。'], ['Grip with the thumbs wrapped. Press down until the elbows sit at your sides, wrists in line with the forearms. That is the start.', '拇指扣住绳索握好。先下压到手肘贴在身体两侧，手腕与前臂成一条线。这就是起始位置。']],
  steps: [{ at: 0, t: ['Start with the elbows at your sides and the hands at about upper chest height.', '起始时手肘贴在身体两侧，双手大约在上胸的高度。'] }, { at: .7, t: ['Straighten the elbows slowly and press toward the floor. Nothing else moves. Breathe out.', '慢慢伸直手肘，向地面方向下压。其他部位都不动。呼气。'] }, { at: 1.5, t: ['Go to straight but do not lock the elbows. At the bottom let the two ends of the rope turn out beside your thighs, and pause.', '伸直但不要锁死手肘。到底时让绳索两端向大腿两侧分开，稍作停顿。'] }, { at: 2.9, t: ['Let the elbows bend under control. Stop where they would start to drift forward.', '有控制地让手肘弯回来。在手肘快要向前移的位置停下。'] }],
  cues: [['Upper arms stay pinned to your sides.', '上臂一直贴在身体两侧。'], ['Shoulder blades back and down the whole time.', '肩胛骨全程向后向下收。']],
  faults: { elbows: { n: ['The elbows drift forward and up', '手肘向前、向上移'], fix: ['Keep the upper arms still at your sides. ACE says drifting elbows bring the big back muscles in and take work off the triceps.', '让上臂贴在身体两侧不动。ACE 指出，手肘前移会让背阔肌来帮忙，肱三头肌的负担就少了。'] }, lean: { n: ['The body hunches over the rope to push it down', '整个人压在绳索上往下推'], fix: ['Stand upright and use less weight. An ACE study notes that pushdowns are easy to cheat with momentum.', '站直，减轻重量。ACE 的一项研究提到，绳索下压很容易借惯性偷力。'] } },
  breath: ['Out as you press down, in as you return.', '下压呼气，回来吸气。'], ...PLATE,
  swap: ['At home: the overhead triceps extension with a dumbbell.', '在家：哑铃颈后臂屈伸。'],
  src: ['acePushdown', 'hkuArms', 'hkuArms2', 'aceTriNews'] });

WORDS('cablecurl', { n: ['Cable biceps curl', '绳索弯举'],
  one: ['Stand at a cable tower with the pulley at the bottom and curl a bar up with both hands. It trains the front of the upper arm.', '站在绳索器械前，把滑轮调到最低，双手把横杆弯举上来。练的是上臂前侧。'],
  setup: [['Lower the pulley to its lowest position and clip on the bar made for two hands.', '把滑轮降到最低，挂上双手用的横杆。'], ['Stand in front of the machine with your arms straight down, holding the bar with your palms up.', '站在器械前，手臂自然下垂，掌心朝上握住横杆。'], ['Upper arms tight against your body.', '上臂贴紧身体。']],
  steps: [{ at: 0, t: ['Start with the arms straight down.', '起始时手臂伸直下垂。'] }, { at: .7, t: ['Curl the bar up with both arms. The upper arms do not move. Breathe out.', '双臂把横杆弯举上来。上臂不动。呼气。'] }, { at: 1.6, t: ['Pause with the hands near your shoulders.', '双手接近肩膀时稍作停顿。'] }, { at: 3, t: ['Lower slowly until the arms are straight again.', '慢慢放下，直到手臂重新伸直。'] }],
  cues: [['Elbows stay close to your sides.', '手肘一直贴近身体两侧。'], ['Only the forearms move.', '只有前臂在动。']],
  faults: { swing: { n: ['The body leans back and swings the bar up', '身体后仰，把横杆甩上来'], fix: ['Stand still and use less weight. ACE researchers note that people tend to swing the arm and shoulder forward to get a curl started.', '站稳，减轻重量。ACE 的研究者提到，人们常常靠手臂和肩膀向前甩来启动弯举。'] }, elbow: { n: ['The elbows travel forward', '手肘向前移'], fix: ['Keep the upper arms fixed against your body.', '让上臂贴紧身体固定不动。'] } },
  breath: RULE('Out as you curl up, in as you lower.', '弯举时呼气，放下时吸气。'), ...PLATE,
  swap: ['At home: the dumbbell biceps curl.', '在家：哑铃弯举。'],
  src: ['hkuArms', 'aceStandCurl', 'aceBicepsStudy', 'harvSix'] });

WORDS('facepull', { n: ['Face pull', '面拉'],
  one: ['Pull a rope toward your face with the elbows high. It works the back of the shoulders and the muscles between the shoulder blades.', '手肘抬高，把绳索拉向面部。练的是肩膀后侧和两块肩胛骨之间的肌肉。'],
  setup: [['Set the pulley at about eye height, or just above your head, and clip on the rope.', '把滑轮调到大约眼睛的高度，或者略高过头顶，挂上绳索。'], ['Hold one end in each hand with the palms facing in. Step back until the cable is tight.', '双手各握一端，掌心相对。向后退到绳索绷紧。'], ['Feet hip width apart with the knees slightly bent, or one foot ahead of the other. Stomach tight, shoulders back and down.', '双脚与髋同宽、膝盖微屈，或者一前一后站。收紧腹部，肩膀向后向下。']],
  steps: [{ at: 0, t: ['Start with the arms reaching forward.', '起始时双臂前伸。'] }, { at: .7, t: ['Pull the rope toward your forehead with the elbows high, and bring the ends toward your ears. Breathe out.', '手肘抬高，把绳索拉向额头，让绳索两端靠向耳朵。呼气。'] }, { at: 1.6, t: ['Pause and squeeze the shoulder blades together.', '停一下，把两块肩胛骨夹紧。'] }, { at: 3.1, t: ['Straighten the arms slowly.', '慢慢把手臂伸直。'] }],
  cues: [['Elbows stay high.', '手肘保持抬高。'], ['Shoulders stay down, away from your ears.', '肩膀下沉，不要耸向耳朵。']],
  faults: { rock: { n: ['The body rocks back to jerk the rope', '身体向后一晃，把绳索拽过来'], fix: ['Use less weight and move smoothly. NASM lists too much weight and jerky movement among the common mistakes.', '减轻重量，平稳地拉。NASM 把重量过大和动作一顿一顿列为常见错误。'] }, low: { n: ['The elbows drop and the rope comes to the chest', '手肘掉下来，绳索拉到了胸口'], fix: ['Keep the elbows high and pull toward the forehead, so the back of the shoulders does the work and not the arms.', '保持手肘抬高，拉向额头，让肩膀后侧发力，而不是手臂。'] } },
  breath: RULE('Out as you pull, in as you return.', '拉的时候呼气，回去时吸气。'), ...PLATE,
  swap: ['At the gym: the reverse machine fly. At home: the seated band row for the upper back.', '在健身房：器械反向飞鸟。在家：用弹力带做坐姿划船，练上背。'],
  src: ['unmcFacePull', 'nasmFacePull', 'harvSix'] });

WORDS('cablefly', { n: ['Standing cable chest fly', '站姿绳索夹胸'],
  one: ['Stand between two cable towers and bring the handles together in front of you with the arms long. In an ACE study a bent-forward version of it worked the chest almost as hard as the barbell bench press.', '站在两个绳索器械之间，手臂伸长，把两个把手在身前合拢。ACE 的一项研究里，它的前倾版本对胸肌的刺激接近杠铃卧推。'],
  setup: [['Set both pulleys slightly above shoulder height and take a handle in each hand.', '把两边的滑轮都调到略高于肩膀，双手各握一个把手。'], ['Step forward so your arms are out to the sides. Feet side by side at hip width, or one foot ahead of the other.', '向前走一步，让双臂向两侧打开。双脚与髋同宽并排，或者一前一后。'], ['Elbows slightly bent.', '手肘微屈。']],
  steps: [{ at: 0, t: ['Start with the arms out to the sides, hands no further back than your body.', '起始时双臂向两侧打开，双手不要落到身体后面。'] }, { at: .8, t: ['Bring both hands together slowly in a wide arc. Breathe out.', '双手沿着一条大弧线慢慢合拢。呼气。'] }, { at: 1.7, t: ['Pause for a second when the hands meet in front of you.', '双手在身前相遇时停一秒。'] }, { at: 3.2, t: ['Return slowly along the same arc.', '沿原来的弧线慢慢回去。'] }],
  cues: [['The bend in the elbows stays the same.', '手肘弯曲的角度保持不变。'], ['The torso stays still and does not move toward the hands.', '上身保持不动，不要朝双手的方向凑过去。']],
  faults: { press: { n: ['The elbows bend and it turns into a press', '手肘弯下去，变成了推的动作'], fix: ['Keep the elbows only slightly bent and move from the shoulders.', '手肘只保持微屈，从肩膀发力。'] }, back: { n: ['The hands start behind the body', '起始时双手在身体后面'], fix: ['Start with the arms out to the sides and no further. The ACE study says starting behind the torso adds little for the chest and puts the shoulder at risk.', '双臂向两侧打开就够了，不要再往后。ACE 的研究说，从身体后面开始对胸肌帮助不大，还会让肩膀有受伤的风险。'] } },
  breath: RULE('Out as the hands come together, in as they open.', '合拢时呼气，打开时吸气。'), ...PLATE,
  swap: ['At the gym: the machine fly. At home: push-ups or the dumbbell floor press.', '在健身房：器械夹胸。在家：俯卧撑或哑铃地板卧推。'],
  care: ['Do not cross the handles past the middle of your body. The ACE study says it adds little and risks the shoulders and the hands. With a sore shoulder the plan leaves this movement out; that is this tool’s own caution.', '不要让把手交叉越过身体中线。ACE 的研究说，这样做没什么额外好处，还可能伤到肩膀和手。肩膀不舒服时，计划不会安排这个动作；这是这个工具自己的谨慎做法。'],
  src: ['aceStandFly', 'aceChestStudy', 'hkuChest', 'harvSix'] });

WORDS('straightpull', { n: ['Straight-arm pulldown', '直臂下压'],
  one: ['Stand tall at a cable tower and bring the bar down to the front of your waist with the arms kept straight. ACE lists it as a back exercise.', '在绳索器械前站直，手臂保持伸直，把横杆压到腰部前方。ACE 把它列为背部练习。'],
  setup: [['Set the pulley at its highest position. Use a straight bar or a rope.', '把滑轮调到最高。用直杆或绳索都可以。'], ['Feet hip width apart, knees slightly bent, hips straight, back tall.', '双脚与髋同宽，膝盖微屈，髋部伸直，后背挺直。']],
  steps: [{ at: 0, t: ['Start with the arms straight and the hands up in front of you.', '起始时手臂伸直，双手在身前高处。'] }, { at: .8, t: ['Keep the arms straight and bring the hands down. Breathe out.', '手臂保持伸直，把双手压下来。呼气。'] }, { at: 1.7, t: ['Stop at the front of your waist and pause.', '到腰部前方停下，稍作停顿。'] }, { at: 3.2, t: ['Raise the hands slowly back to the start.', '慢慢把双手抬回起始位置。'] }],
  cues: [['Arms stay straight.', '手臂保持伸直。'], ['Back stays tall.', '后背保持挺直。']],
  faults: { bend: { n: ['The elbows bend and the arms do the work', '手肘弯曲，变成手臂在发力'], fix: ['Keep the arms straight from start to finish. Use less weight if they bend.', '从头到尾保持手臂伸直。伸不直就减重。'] }, rock: { n: ['The body folds forward to push the bar down', '身体向前折，把横杆压下去'], fix: ['Hips straight and back tall. Only the arms move.', '髋部伸直，后背挺直。只有手臂在动。'] } },
  breath: RULE('Out as the hands come down, in as they rise.', '下压呼气，抬起吸气。'), ...PLATE,
  swap: ['At the gym: the lat pulldown. At home: the bent-over dumbbell row.', '在健身房：高位下拉。在家：哑铃俯身划船。'],
  src: ['aceStraightArm', 'harvSix'] });

WORDS('cablelat', { n: ['Cable lateral raise', '绳索侧平举'],
  one: ['Stand side on to a cable tower and lift one arm out to the side until it is level with the floor. It trains the shoulder.', '侧身站在绳索器械旁，把一只手臂向侧面抬到与地面平行。练的是肩膀。'],
  setup: [['Set the pulley at about waist height and clip on a single handle.', '把滑轮调到大约腰部的高度，挂上单个把手。'], ['Stand with one side of your body next to the machine and hold the handle in the far hand, so the cable passes in front of you.', '身体一侧靠近器械，用远离器械的那只手握住把手，让绳索从身前经过。'], ['Chest tall, hips straight, feet pressed into the floor.', '挺胸，髋部伸直，双脚踩实地面。']],
  steps: [{ at: 0, t: ['Start with the hand in front of your hip.', '起始时手在髋部前方。'] }, { at: .7, t: ['Lift the hand straight out to the side. Breathe out.', '把手向正侧面抬起。呼气。'] }, { at: 1.6, t: ['Stop when the arm is level with the floor, and pause for a second.', '手臂与地面平行时停下，停一秒。'] }, { at: 3, t: ['Lower slowly. Finish the repetitions on this side, then turn round for the other arm.', '慢慢放下。做完这一侧的次数，再转身换另一只手。'] }],
  cues: [['The torso stays still, with no swinging.', '上身保持不动，不要晃。'], ['Stop at shoulder height.', '抬到肩膀的高度就停。']],
  faults: { high: { n: ['The hand goes above the shoulder', '手抬得高过了肩膀'], fix: ['Stop when the arm is level with the floor.', '手臂与地面平行时就停。'] }, swing: { n: ['The body leans back and swings the weight up', '身体后仰，把重量甩上来'], fix: ['Keep the torso still and use less weight.', '上身保持不动，减轻重量。'] } },
  breath: ['Out as you lift, in as you lower.', '抬起呼气，放下吸气。'], ...PLATE,
  swap: ['At home: the standing overhead press with dumbbells trains the same muscle.', '在家：站姿哑铃过头推举练的是同一块肌肉。'],
  care: ['With a sore shoulder the plan leaves this movement out. That is this tool’s own caution.', '肩膀不舒服时，计划不会安排这个动作。这是这个工具自己的谨慎做法。'],
  src: ['aceLatRaise', 'hkuShoulders'] });

WORDS('cablecrunch', { n: ['Kneeling cable crunch', '跪姿绳索卷腹'],
  one: ['Kneel in front of a cable tower, hold the rope beside your head and roll your ribs down toward the floor against the pull of the cable.', '跪在绳索器械前，把绳索握在头两侧，顶着绳索的拉力把肋骨向地面方向卷下去。'],
  setup: [['Set the pulley at its highest position and clip on the rope.', '把滑轮调到最高，挂上绳索。'], ['Kneel on a mat facing the tower and hold the ends of the rope beside your ears, elbows tucked in front of your body.', '面对器械跪在垫子上，把绳索两端握在耳朵两侧，手肘收在身体前面。']],
  steps: [{ at: 0, t: ['Start tall on your knees, hands beside your ears.', '起始时跪直，双手在耳朵两侧。'] }, { at: .8, t: ['Draw your navel in and roll your rib cage down toward the floor. Breathe out.', '收紧肚脐，把胸廓向地面方向卷下去。呼气。'] }, { at: 1.8, t: ['Pause when your spine is rounded.', '脊柱卷起来后稍作停顿。'] }, { at: 3.2, t: ['Return slowly to the top.', '慢慢回到起始位置。'] }],
  cues: [['The hands stay beside your ears.', '双手一直在耳朵两侧。'], ['The hips stay where they are.', '臀部保持在原位。']],
  faults: { hips: { n: ['The hips sit back toward the heels', '臀部向脚跟坐下去'], fix: ['Keep the hips still and bend at the spine, rolling the ribs down.', '臀部不动，从脊柱弯下去，把肋骨向下卷。'] }, arms: { n: ['The arms pull the rope down', '用手臂把绳索拉下来'], fix: ['Keep the hands beside your ears. The rib cage does the moving.', '双手留在耳朵两侧。动的是胸廓。'] } },
  breath: RULE('Out as you roll down, in as you return.', '卷下去呼气，回来吸气。'), ...PLATE,
  swap: ['Without a cable: the crunch on the floor.', '没有绳索：在地上做卷腹。'],
  care: ['No page for the kneeling version could be opened. The words here follow ACE’s standing crunch, which uses the same rope and the same rolling of the ribs. Kneeling, facing the tower, keeping the hips still and the two mistakes are this tool’s own description. With a sore back the plan leaves it out, which is also this tool’s own caution.', '没能打开讲解跪姿做法的页面。这里的文字依据 ACE 的站姿卷腹：同样的绳索，同样的卷肋骨。跪姿、面对器械、臀部不动，以及两个错误动作，都是这个工具自己的描述。腰背不舒服时，计划不会安排它，这也是这个工具自己的谨慎做法。'],
  src: ['aceStandCrunch', 'harvSix'] });

WORDS('machinefly', { n: ['Machine fly', '器械夹胸'],
  one: ['Sit against the pad and bring the two arms of the machine together in front of your chest. In an ACE study it worked the chest about as hard as the barbell bench press.', '背靠靠垫坐好，把器械的两个臂在胸前合拢。ACE 的一项研究里，它对胸肌的刺激和杠铃卧推差不多。'],
  setup: [['Set the seat so your arms are at shoulder height or a little below when you hold the handles.', '调好座椅，握住把手时手臂与肩同高或略低。'], ['Set the range adjustment of the machine. ACE warns that the open position is where the front of the shoulder is vulnerable, so this tool starts with the arms out to the sides and no further back.', '调好器械的活动范围。ACE 提醒，打开的位置是肩膀前侧最容易受伤的位置，所以这个工具让手臂从身体两侧开始，不再往后。'], ['Back pressed firmly against the pad, feet flat on the floor at shoulder width or wider.', '后背紧贴靠垫，双脚平放在地上，与肩同宽或更宽。']],
  steps: [{ at: 0, t: ['Start with the arms out to your sides, long, with the elbows slightly bent.', '起始时双臂向两侧打开、伸长，手肘微屈。'] }, { at: .8, t: ['Bring the arms forward and together slowly. Breathe out.', '双臂慢慢向前合拢。呼气。'] }, { at: 1.7, t: ['Stop when the handles are just about to meet, and pause.', '把手快要碰到一起时停下，稍作停顿。'] }, { at: 3.2, t: ['Reverse slowly to the start.', '慢慢原路回到起始位置。'] }],
  cues: [['Upper back stays on the pad.', '上背一直贴着靠垫。'], ['Use the full range, slowly.', '慢慢做完整个幅度。']],
  faults: { back: { n: ['The arms start far behind the shoulders', '起始时手臂落在肩膀后面很远'], fix: ['Set the range so the start is out to your sides. Do not let the weight pull your arms further back.', '把活动范围调到从身体两侧开始。不要让重量把手臂再往后拉。'] }, round: { n: ['The upper back lifts off the pad and the shoulders roll forward', '上背离开靠垫，肩膀向前卷'], fix: ['Keep your back pressed against the pad. ACE names lifting the upper back off the pad and too much weight as common mistakes.', '让后背紧贴靠垫。ACE 把上背离开靠垫和重量过大列为常见错误。'] } },
  breath: RULE('Out as the arms come together, in as they open.', '合拢时呼气，打开时吸气。'), ...PLATE,
  swap: ['At the gym: the standing cable chest fly. At home: push-ups or the dumbbell floor press.', '在健身房：站姿绳索夹胸。在家：俯卧撑或哑铃地板卧推。'],
  care: ['ACE says trainers should avoid this machine with people who have a history of shoulder trouble. With a sore shoulder the plan leaves it out.', 'ACE 认为，有肩部问题史的人不适合用这台器械。肩膀不舒服时，计划不会安排它。'],
  src: ['aceChestStudy', 'hkuChest', 'munsonMachines', 'harvSix'] });

WORDS('reversefly', { n: ['Reverse machine fly', '器械反向飞鸟'],
  one: ['Sit facing the machine and swing the arms out to the sides and back. It works the back of the shoulders. A study of 19 trained men, read here as its summary only, found more activity there with the palms facing each other than with the palms down.', '面向器械坐好，把手臂向两侧、向后打开。练的是肩膀后侧。一项针对 19 名有训练基础男性的研究（这里只读到摘要）发现，掌心相对比掌心朝下时，这个部位的活动更多。'],
  setup: [['Set the seat so your arms are at shoulder height or a little below, and set the range adjustment for this exercise.', '调好座椅，让手臂与肩同高或略低，并把活动范围调到这个练习的位置。'], ['Sit facing the machine and hold the handles in front of you at shoulder level, palms facing each other.', '面向器械坐好，在身前与肩同高的位置握住把手，掌心相对。'], ['Arms slightly bent.', '手臂微屈。']],
  steps: [{ at: 0, t: ['Start with the arms in front of you.', '起始时双臂在身前。'] }, { at: .8, t: ['Pull the hands out to the sides and back in a half circle. Breathe out.', '双手沿半圆向两侧、向后拉开。呼气。'] }, { at: 1.8, t: ['Pause when the back of the shoulders and the shoulder blades are fully tightened.', '肩膀后侧和肩胛骨完全收紧时，停一下。'] }, { at: 3.3, t: ['Return the weight slowly.', '慢慢把重量送回去。'] }],
  cues: [['All the movement is at the shoulder.', '所有的动作都发生在肩关节。'], ['The bend in the arms stays the same.', '手臂弯曲的角度保持不变。']],
  faults: { lean: { n: ['The body swings back off the pad', '身体向后甩，离开了靠垫'], fix: ['Stay against the pad and use less weight. All the movement belongs to the shoulder.', '贴住靠垫，减轻重量。动的只应该是肩关节。'] }, bend: { n: ['The elbows bend and it turns into a row', '手肘弯曲，变成了划船'], fix: ['Keep the arms only slightly bent the whole time.', '全程只保持手臂微屈。'] } },
  breath: RULE('Out as the arms open, in as they return.', '打开时呼气，回去时吸气。'), ...PLATE,
  swap: ['At the gym: the face pull. At home: the bent-over dumbbell row for the upper back.', '在健身房：面拉。在家：哑铃俯身划船，练上背。'],
  src: ['hkuShoulders', 'munsonMachines', 'schoenfeld13', 'harvSix'] });

WORDS('legext', { n: ['Leg extension', '坐姿腿屈伸'],
  one: ['Sit on the machine and straighten your knees against a pad on your shins. It works the front of the thigh on its own.', '坐在器械上，顶着小腿前面的滚垫把膝盖伸直。单独练大腿前侧。'],
  setup: [['Adjust the back pad so your knees line up with the pivot of the machine.', '调整靠背，让膝盖对准器械的转轴。'], ['Adjust the leg pad so it sits just above your ankles.', '调整腿垫，让它正好在脚踝上方。'], ['Sit with your legs under the pad, feet pointing forward, hands on the side bars.', '坐好，双腿放在腿垫下面，脚尖朝前，双手握住两侧的扶手。']],
  steps: [{ at: 0, t: ['Start with the knees bent to about a right angle.', '起始时膝盖弯到大约直角。'] }, { at: .7, t: ['Straighten the legs. Breathe out.', '把腿伸直。呼气。'] }, { at: 1.7, t: ['Pause for one second with the legs straight.', '腿伸直后停一秒。'] }, { at: 3.1, t: ['Lower slowly. Breathe in, and stop at a right angle.', '慢慢放下。吸气，回到直角就停。'] }],
  cues: [['Hips and back stay on the pads.', '臀部和后背一直贴着垫子。'], ['The way down is slow.', '放下的过程要慢。']],
  faults: { lift: { n: ['The hips lift off the seat as the legs kick up', '踢腿时臀部离开了座位'], fix: ['Hold the side bars and stay seated. Use less weight if you have to kick.', '握住扶手，坐稳。要靠踢才能起来，就减重。'] }, deep: { n: ['The knees bend far past a right angle on the way back', '回来时膝盖弯得远远超过直角'], fix: ['Stop the return at about a right angle. The university sheet used here says not to let the knees bend past the 90 degree limit.', '回到大约直角就停。这里依据的大学说明写道，膝盖不要弯过 90 度的限位。'] } },
  breath: ['Out as you straighten, in as you lower.', '伸直呼气，放下吸气。'], ...PLATE,
  swap: ['At the gym: the seated leg press. At home: the bodyweight squat or the goblet squat.', '在健身房：坐姿腿举。在家：徒手深蹲或高脚杯深蹲。'],
  care: ['For people with pain around the kneecap, the athletic trainers’ association of the United States advises keeping this movement between 45 and 90 degrees of knee bend, because the stress on the joint behind the kneecap rises as the knee nears straight. An ACE article also prefers squats, because here the load sits far from the knee. With a sore knee the plan leaves it out.', '对髌骨周围疼痛的人，美国运动防护师协会建议把这个动作限制在膝盖弯曲 45 到 90 度之间，因为膝盖越接近伸直，髌骨后面的关节受到的压力越大。ACE 的一篇文章也更推荐深蹲，因为这个动作的负重离膝盖很远。膝盖不舒服时，计划不会安排它。'],
  src: ['hkuQuads', 'munsonMachines', 'nataPfp18', 'aceLegSwap'] });

WORDS('legcurl', { n: ['Seated leg curl', '坐姿腿弯举'],
  one: ['Sit on the machine and bend your knees against a pad behind your lower legs. It works the back of the thigh. In a 12 week study the seated curl grew these muscles more than the lying curl.', '坐在器械上，顶着小腿后面的滚垫弯曲膝盖。练的是大腿后侧。一项 12 周的研究里，坐姿腿弯举让这些肌肉增长得比俯卧腿弯举更多。'],
  setup: [['Adjust the back pad so your knees line up with the pivot of the machine.', '调整靠背，让膝盖对准器械的转轴。'], ['Set the leg pad so the back of your lower legs rests on it, a little below the calves.', '调整腿垫，让小腿后侧搭在上面，位置在小腿肚稍下方。'], ['Bring the thigh pad down so it rests on your thighs just above the knees and holds you in place. Hold the handles.', '把大腿压垫放下来，压在膝盖稍上方的大腿上，把你固定住。握住扶手。']],
  steps: [{ at: 0, t: ['Start with the legs straight out.', '起始时双腿伸直。'] }, { at: .7, t: ['Bend the knees and pull the pad back under you. Breathe out.', '弯曲膝盖，把滚垫向身下拉。呼气。'] }, { at: 1.7, t: ['Bend as far as you can and hold for a second.', '尽量弯到底，停一秒。'] }, { at: 3.1, t: ['Return slowly to the start. Breathe in.', '慢慢回到起始位置。吸气。'] }],
  cues: [['The torso stays still throughout.', '上身全程保持不动。'], ['The way back is slow.', '回去的过程要慢。']],
  faults: { lift: { n: ['The body rocks forward off the back pad', '身体向前晃，离开了靠背'], fix: ['Keep the torso still against the pad. Use less weight if it moves.', '上身贴着靠背保持不动。会晃就减重。'] }, short: { n: ['The knees bend only half way', '膝盖只弯了一半'], fix: ['Bend the knees as far as they go, then return all the way.', '把膝盖弯到底，再完全回去。'] } },
  breath: ['Out as you bend the knees, in as you return.', '弯膝呼气，回去吸气。'], ...PLATE,
  swap: ['At home: the Romanian deadlift with dumbbells or the glute bridge trains the back of the thigh.', '在家：哑铃罗马尼亚硬拉或臀桥，都练大腿后侧。'],
  src: ['hkuHams', 'munsonMachines', 'maeo21'] });

WORDS('bardip', { n: ['Triceps dip on parallel bars', '双杠臂屈伸'],
  one: ['Hold yourself up between two bars, lower your body by bending the elbows and push back up. It works the back of the upper arms, the chest and the front of the shoulders with your whole body weight.', '在两根杠之间把自己撑起来，弯曲手肘让身体下降，再推起来。用整个体重来练上臂后侧、胸和肩膀前侧。'],
  setup: [['Use the step and the handles to get up. Hold the handles firmly and push up so your arms carry your whole weight.', '借助踏板和把手上去。握紧把手撑起来，让手臂承担全部体重。'], ['Cross your legs and bend them to a right angle.', '双腿交叉，弯成直角。']],
  steps: [{ at: 0, t: ['Start with the arms straight.', '起始时手臂伸直。'] }, { at: 1.1, t: ['Bend your elbows and lower your body. Breathe in.', '弯曲手肘，让身体下降。吸气。'] }, { at: 2.4, t: ['Stop when your elbows reach a right angle. No deeper.', '手肘弯到直角时停下。不要更深。'] }, { at: 3.3, t: ['Push back up until the arms are straight. Breathe out.', '推起来，直到手臂伸直。呼气。'] }],
  cues: [['Elbows go back and a little out, about 45 degrees from your sides.', '手肘向后并略向外，与身体两侧成大约 45 度。'], ['Stop each set with a repetition or two to spare.', '每组留一两次的余力就停。']],
  faults: { deep: { n: ['The shoulders sink below the elbows', '肩膀沉到了手肘以下'], fix: ['Stop at a right angle at the elbow. A study of the bar dip points to the deep position as the one that may strain the front of the shoulder.', '手肘弯到直角就停。一项关于双杠臂屈伸的研究指出，过深的位置可能拉伤肩膀前侧。'] }, round: { n: ['The shoulders roll forward and the chest caves in', '肩膀向前卷，胸口塌下去'], fix: ['Keep the chest open. ACE notes that shoulders rounding forward in a dip make the shoulder blades less stable. Its note was written about bench dips.', '保持胸口打开。ACE 提到，臂屈伸时肩膀前卷会让肩胛骨不够稳定。它的这段话说的是凳上臂屈伸。'] } },
  breath: RULE('In as you lower, out as you push up.', '下降吸气，推起呼气。'),
  easier: ['The assisted dip machine: kneel on its pad and choose how much help you want. More weight on its stack makes the dip easier.', '辅助臂屈伸器械：跪在垫子上，选择需要多少助力。它的配重越大，动作越轻松。'], harder: ['A study lists weight hung from the waist as the next step. Only once sets with your own weight are easy.', '一项研究把在腰间挂重物列为下一步。只有在自重做起来很轻松之后才考虑。'],
  swap: ['Kinder to the shoulders: the rope triceps pushdown, or push-ups with the hands close together.', '对肩膀更友好的选择：绳索下压，或者双手靠近的俯卧撑。'],
  care: ['Any shoulder trouble: skip this one. The plan only offers it to people with training behind them. The researchers also warn about falling when the arms give out: choose bars low enough to step down from. No page that could be opened says how far to lean or where the shoulder blades should be.', '肩膀有任何问题：跳过这个动作。计划只会把它安排给有训练基础的人。研究者还提醒，手臂力竭时有摔下来的风险：选一副矮一些、能直接踩下来的杠。能打开的页面里，没有一个说明身体该前倾多少、肩胛骨该放在哪里。'],
  src: ['hkuArms2', 'hkuArms', 'munsonMachines', 'mckenzie22', 'mckenzie22b', 'aceDipQa', 'hssDips', 'harvSix'] });

WORDS('shoulderpress', { n: ['Shoulder press machine', '坐姿器械推肩'],
  one: ['Sit against the pad and press the handles up overhead. ACE rates it a beginner’s movement for the shoulders and arms.', '背靠靠垫坐好，把把手向上推过头顶。ACE 把它列为适合新手的肩臂动作。'],
  setup: [['Set the seat so the handles are level with your shoulders or slightly higher.', '调好座椅，让把手与肩同高或略高。'], ['Back firmly against the pad, feet firmly on the floor. Keep the natural curve of your lower back: do not flatten it and do not arch it.', '后背紧贴靠垫，双脚踩实地面。保持下背自然的弧度：不要压平，也不要拱起。'], ['Thumbs wrapped, wrists straight, elbows pointing a little in front of straight out to the sides. Shoulder blades back and down.', '拇指扣住把手，手腕伸直，手肘指向正侧面稍微靠前的方向。肩胛骨向后向下收。']],
  steps: [{ at: 0, t: ['Start with the handles beside your shoulders.', '起始时把手在肩膀两侧。'] }, { at: .8, t: ['Press up slowly. Breathe out.', '慢慢向上推。呼气。'] }, { at: 1.7, t: ['Stop when the elbows are straight but not locked, and pause.', '手肘伸直但不锁死时停下，稍作停顿。'] }, { at: 3, t: ['Pull the handles down under control, back to the start.', '有控制地把把手拉下来，回到起始位置。'] }],
  cues: [['Head in line with your spine.', '头和脊柱成一条线。'], ['Start the way down by pulling with the muscles of the back, not by letting the handles drop.', '下放时先用背部肌肉把把手拉下来，而不是任它掉下来。']],
  faults: { arch: { n: ['The lower back arches away from the pad', '下背拱起，离开靠垫'], fix: ['Brace your stomach and keep the natural curve. Use less weight if the back arches.', '收紧腹部，保持自然的弧度。后背会拱就减重。'] }, lock: { n: ['The elbows snap locked at the top', '推到顶时手肘猛地锁死'], fix: ['Stop when the elbows are straight but not locked.', '手肘伸直但不锁死时就停。'] } },
  breath: ['Out as you press, in as you lower.', '推起呼气，放下吸气。'],
  easier: PLATE.easier, harder: ['One arm at a time, or sitting upright away from the back pad, which asks more of the trunk. Both are ACE’s suggestions.', '一次推一只手；或者离开靠背坐直，这样对躯干的要求更高。这两种都是 ACE 的建议。'],
  swap: ['At home: the standing overhead press with dumbbells.', '在家：站姿哑铃过头推举。'],
  care: ['ACE notes that the shoulder is less stable with the arms overhead. With a sore shoulder the plan leaves this movement out.', 'ACE 提到，手臂举过头顶时肩关节不那么稳定。肩膀不舒服时，计划不会安排这个动作。'],
  src: ['aceSeatShoulder', 'hkuShoulders', 'munsonMachines'] });
