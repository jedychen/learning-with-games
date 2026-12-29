/* Show Up: every source the game leans on. Each address was opened and read while the game was written (December 2026).
   kind: 'guide' a health body or professional body · 'study' a paper in a journal · 'how' a technique page
   note: what could only be confirmed in part, said plainly. */
const SOURCES = {};
const S = (id, kind, org, en, zh, url, y, note) => { SOURCES[id] = { id, kind, org, n: [en, zh], url, y: y || '', ...(note ? { note } : {}) }; };
const ACE = 'https://www.acefitness.org/resources/everyone/exercise-library/', MAYO = 'https://www.mayoclinic.org/healthy-lifestyle/fitness/', PM = 'https://pubmed.ncbi.nlm.nih.gov/';

/* ---------- how much, how often ---------- */
S('who20', 'guide', 'WHO', 'WHO guidelines on physical activity and sedentary behaviour', '世卫组织《身体活动和久坐行为指南》', 'https://www.who.int/publications/i/item/9789240015128', 2020);
S('bull20', 'guide', 'WHO', 'World Health Organization 2020 guidelines on physical activity and sedentary behaviour (journal summary)', '世卫组织 2020 年身体活动和久坐行为指南（期刊摘要版）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/', 2020);
S('nhsAdults', 'guide', 'NHS', 'Physical activity guidelines for adults aged 19 to 64', '19 至 64 岁成年人身体活动指南', 'https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-for-adults-aged-19-to-64/', 2024);
S('acsm26', 'guide', 'ACSM', 'Position Stand. Resistance Training Prescription for Muscle Function, Hypertrophy, and Physical Performance in Healthy Adults', '立场声明：健康成年人的抗阻训练处方', PM + '41843416/', 2026);
S('acsm09', 'guide', 'ACSM', 'Position stand. Progression models in resistance training for healthy adults', '立场声明：健康成年人抗阻训练的进阶模式', PM + '19204579/', 2009, ['Read as the published summary only. Updated by the 2026 stand.', '只读到了公开的摘要。已被 2026 年的声明更新。']);
S('aha23', 'guide', 'AHA', 'Resistance Exercise Training in Individuals With and Without Cardiovascular Disease: 2023 Update', '有或没有心血管病人群的抗阻训练：2023 年更新', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11209834/', 2023);
S('ahaStrength', 'guide', 'AHA', 'Strength and Resistance Training Exercise', '力量与抗阻训练', 'https://www.heart.org/en/healthy-living/fitness/fitness-basics/strength-and-resistance-training-exercise', 2024);

/* ---------- muscle growth ---------- */
S('vol17', 'study', 'J Sports Sci', 'Schoenfeld, Ogborn, Krieger. Dose-response relationship between weekly resistance training volume and increases in muscle mass', 'Schoenfeld 等：每周抗阻训练量与肌肉量增长的剂量反应关系', PM + '27433992/', 2017);
S('pelland26', 'study', 'Sports Med', 'Pelland et al. The Resistance Training Dose Response: weekly volume and frequency', 'Pelland 等：抗阻训练的剂量反应：每周训练量与频率', PM + '41343037/', 2026);
S('freq16', 'study', 'Sports Med', 'Schoenfeld, Ogborn, Krieger. Effects of Resistance Training Frequency on Measures of Muscle Hypertrophy', 'Schoenfeld 等：抗阻训练频率对肌肉增长的影响', PM + '27102172/', 2016);
S('load17', 'study', 'J Strength Cond Res', 'Schoenfeld et al. Strength and Hypertrophy Adaptations Between Low- vs. High-Load Resistance Training', 'Schoenfeld 等：低负荷与高负荷抗阻训练的力量和肌肉增长', PM + '28834797/', 2017);
S('rest16', 'study', 'J Strength Cond Res', 'Schoenfeld et al. Longer Interset Rest Periods Enhance Muscle Strength and Hypertrophy in Resistance-Trained Men', 'Schoenfeld 等：更长的组间休息让有训练基础的男性力量和肌肉增长更多', PM + '26605807/', 2016);
S('rest24', 'study', 'Front Sports Act Living', 'Singer et al. Give it a rest: the effect of inter-set rest interval duration on muscle hypertrophy', 'Singer 等：组间休息时长对肌肉增长的影响', PM + '39205815/', 2024);
S('fail23', 'study', 'Sports Med', 'Refalo et al. Influence of Resistance Training Proximity-to-Failure on Skeletal Muscle Hypertrophy', 'Refalo 等：离力竭的远近对肌肉增长的影响', PM + '36334240/', 2023);
S('robinson24', 'study', 'Sports Med', 'Robinson et al. Estimated Resistance Training Proximity to Failure, Strength Gain, and Muscle Hypertrophy', 'Robinson 等：估算的离力竭远近与力量、肌肉增长的关系', PM + '38970765/', 2024);
S('rir16', 'study', 'J Strength Cond Res', 'Zourdos et al. Novel Resistance Training-Specific Rating of Perceived Exertion Scale Measuring Repetitions in Reserve', 'Zourdos 等：用“还能再做几次”来衡量费力程度的抗阻训练量表', PM + '26049792/', 2016);
S('rom20', 'study', 'SAGE Open Med', 'Schoenfeld, Grgic. Effects of range of motion on muscle development during resistance training interventions', 'Schoenfeld、Grgic：动作幅度对抗阻训练中肌肉发展的影响', PM + '32030125/', 2020);
S('rom21', 'study', 'Scand J Med Sci Sports', 'Pallarés et al. Effects of range of motion on resistance training adaptations', 'Pallarés 等：动作幅度对抗阻训练适应的影响', PM + '34170576/', 2021);

/* ---------- fat loss ---------- */
S('nhsCal', 'guide', 'NHS', 'Understanding calories', '了解热量', 'https://www.nhs.uk/live-well/healthy-weight/managing-your-weight/understanding-calories/', 2023);
S('nhsLose', 'guide', 'NHS', 'Tips to help you lose weight', '帮助减重的建议', 'https://www.nhs.uk/live-well/healthy-weight/managing-your-weight/tips-to-help-you-lose-weight/', 2023);
S('cdcLose', 'guide', 'CDC', 'Steps for Losing Weight', '减重的步骤', 'https://www.cdc.gov/healthy-weight-growth/losing-weight/index.html', 2025);
S('nhsObesity', 'guide', 'NHS', 'Obesity', '肥胖', 'https://www.nhs.uk/conditions/obesity/', 2026);
S('acsm09w', 'guide', 'ACSM', 'Position Stand. Appropriate physical activity intervention strategies for weight loss and prevention of weight regain for adults', '立场声明：成年人减重和防止体重反弹的身体活动策略', PM + '19127177/', 2009);
S('visc16', 'study', 'Obes Rev', 'Verheggen et al. Effects of exercise training versus hypocaloric diet: distinct effects on body weight and visceral adipose tissue', 'Verheggen 等：运动训练与低热量饮食对体重和内脏脂肪的不同影响', PM + '27213481/', 2016);
S('visc13', 'study', 'PLoS One', 'Vissers et al. The effect of exercise on visceral adipose tissue in overweight adults', 'Vissers 等：运动对超重成年人内脏脂肪的影响', PM + '23409182/', 2013);
S('spot11', 'study', 'J Strength Cond Res', 'Vispute et al. The effect of abdominal exercise on abdominal fat', 'Vispute 等：腹部练习对腹部脂肪的影响', PM + '21804427/', 2011);
S('spot13', 'study', 'J Strength Cond Res', 'Ramírez-Campillo et al. Regional fat changes induced by localized muscle endurance resistance training', 'Ramírez-Campillo 等：局部肌耐力训练引起的局部脂肪变化', PM + '23222084/', 2013);
S('spot07', 'study', 'Med Sci Sports Exerc', 'Kostek et al. Subcutaneous fat alterations resulting from an upper-body resistance training program', 'Kostek 等：上肢抗阻训练带来的皮下脂肪变化', PM + '17596787/', 2007);
S('spot17', 'study', 'J Sports Med Phys Fitness', 'Scotto di Palumbo et al. Effect of combined resistance and endurance exercise training on regional fat loss', 'Scotto di Palumbo 等：抗阻加耐力训练对局部减脂的影响', PM + '28497942/', 2017);
S('spot23', 'study', 'Physiol Rep', 'Brobakken et al. Abdominal aerobic endurance exercise reveals spot reduction exists', 'Brobakken 等：腹部有氧耐力练习显示局部减脂存在', PM + '38010201/', 2023);

/* ---------- eating, sleep ---------- */
S('prot18', 'study', 'Br J Sports Med', 'Morton et al. The effect of protein supplementation on resistance training-induced gains in muscle mass and strength', 'Morton 等：补充蛋白质对抗阻训练增肌增力效果的影响', PM + '28698222/', 2018);
S('issn17', 'guide', 'ISSN', 'International Society of Sports Nutrition Position Stand: protein and exercise', '国际运动营养学会立场声明：蛋白质与运动', PM + '28642676/', 2017);
S('bnfProt', 'guide', 'British Nutrition Foundation', 'Protein', '蛋白质', 'https://www.nutrition.org.uk/nutritional-information/protein/', 2023);
S('whoDiet', 'guide', 'WHO', 'Healthy diet (fact sheet)', '健康饮食（实况报道）', 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet', 2026);
S('nhsEatwell', 'guide', 'NHS', 'The Eatwell Guide', '健康饮食指南（Eatwell Guide）', 'https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/the-eatwell-guide/', 2022);
S('nkf', 'guide', 'National Kidney Foundation', 'CKD Diet: How much protein is the right amount?', '慢性肾病饮食：多少蛋白质才合适？', 'https://www.kidney.org/kidney-topics/ckd-diet-how-much-protein-right-amount', '');
S('sleep15', 'guide', 'AASM / SRS', 'Recommended Amount of Sleep for a Healthy Adult: A Joint Consensus Statement', '健康成年人的推荐睡眠时长：联合共识声明', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4434546/', 2015);
S('sleep10', 'study', 'Ann Intern Med', 'Nedeltcheva et al. Insufficient sleep undermines dietary efforts to reduce adiposity', 'Nedeltcheva 等：睡眠不足削弱节食减脂的效果', PM + '20921542/', 2010);

/* ---------- warm-up, soreness, warning signs, screening ---------- */
S('nhsWarm', 'guide', 'NHS', 'How to warm up before exercising', '运动前如何热身', 'https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/', 2026);
S('nhsInform', 'guide', 'NHS inform', 'How to reduce your risk of injury from exercise or physical activity', '如何降低运动受伤的风险', 'https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/pain-and-injuries-after-exercise', 2026);
S('warm10', 'study', 'J Strength Cond Res', 'Fradkin, Zazryn, Smoliga. Effects of warming-up on physical performance', 'Fradkin 等：热身对运动表现的影响', PM + '19996770/', 2010);
S('warm06', 'study', 'J Sci Med Sport', 'Fradkin, Gabbe, Cameron. Does warming up prevent injury in sport?', 'Fradkin 等：热身能预防运动损伤吗？', PM + '16679062/', 2006);
S('stretch16', 'study', 'Appl Physiol Nutr Metab', 'Behm et al. Acute effects of muscle stretching on physical performance, range of motion, and injury incidence', 'Behm 等：拉伸对运动表现、活动度和受伤率的即时影响', PM + '26642915/', 2016);
S('doms', 'guide', 'Cleveland Clinic', 'Delayed Onset Muscle Soreness (DOMS): What It Is & Treatment', '延迟性肌肉酸痛：是什么，怎么办', 'https://my.clevelandclinic.org/health/diseases/delayed-onset-muscle-soreness', 2025);
S('doms03', 'study', 'Sports Med', 'Cheung, Hume, Maxwell. Delayed onset muscle soreness: treatment strategies and performance factors', 'Cheung 等：延迟性肌肉酸痛：处理办法和对表现的影响', PM + '12617692/', 2003);
S('rhabdo', 'guide', 'CDC', 'Signs and Symptoms of Rhabdomyolysis', '横纹肌溶解症的征兆和症状', 'https://www.cdc.gov/niosh/rhabdo/signs-symptoms/index.html', 2026);
S('nhsHeart', 'guide', 'NHS', 'Heart attack: symptoms', '心脏病发作：症状', 'https://www.nhs.uk/conditions/heart-attack/symptoms/', 2026);
S('nhsStroke', 'guide', 'NHS', 'Symptoms of a stroke', '中风的症状', 'https://www.nhs.uk/conditions/stroke/symptoms/', 2024);
S('ahaHeart', 'guide', 'AHA', 'Warning Signs of a Heart Attack', '心脏病发作的警示信号', 'https://www.heart.org/en/health-topics/heart-attack/warning-signs-of-a-heart-attack', 2024);
S('medlineInj', 'guide', 'MedlinePlus', 'How to avoid exercise injuries', '如何避免运动损伤', 'https://medlineplus.gov/ency/patientinstructions/000859.htm', 2026);
S('screen15', 'guide', 'ACSM', 'Riebe et al. Updating ACSM’s Recommendations for Exercise Preparticipation Health Screening', 'Riebe 等：更新 ACSM 的运动前健康筛查建议', PM + '26473759/', 2015, ['The steps were read in the 2017 paper below, written by three of the same authors.', '具体步骤是在下面那篇 2017 年的论文里读到的，其中三位作者相同。']);
S('screen17', 'study', 'Med Sci Sports Exerc', 'Whitfield et al. Applying the ACSM Preparticipation Screening Algorithm to U.S. Adults', 'Whitfield 等：把 ACSM 运动前筛查流程用于美国成年人', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7059860/', 2017);
S('parq', 'guide', 'PAR-Q+ Collaboration', 'PAR-Q+: the official physical activity readiness questionnaire', 'PAR-Q+：官方的身体活动准备问卷', 'https://eparmedx.com/', 2025);
S('ahaHbp', 'guide', 'AHA', 'Getting Active to Control High Blood Pressure', '通过运动控制高血压', 'https://www.heart.org/en/health-topics/high-blood-pressure/changes-you-can-make-to-manage-high-blood-pressure/getting-active-to-control-high-blood-pressure', 2025);
S('breath95', 'study', 'Arch Phys Med Rehabil', 'Narloch, Brandstater. Influence of breathing technique on arterial blood pressure during heavy weight lifting', 'Narloch、Brandstater：大重量举重时呼吸方式对动脉血压的影响', PM + '7741618/', 1995);

/* ---------- breaks and coming back ---------- */
S('break13', 'study', 'Scand J Med Sci Sports', 'Bosquet et al. Effect of training cessation on muscular performance: a meta-analysis', 'Bosquet 等：停止训练对肌肉表现的影响：荟萃分析', PM + '23347054/', 2013);
S('ogas11', 'study', 'Clin Physiol Funct Imaging', 'Ogasawara et al. Effects of periodic and continued resistance training on muscle CSA and strength in previously untrained men', 'Ogasawara 等：间断与连续抗阻训练对未受训男性肌肉横截面积和力量的影响', PM + '21771261/', 2011);
S('ogas13', 'study', 'Eur J Appl Physiol', 'Ogasawara et al. Comparison of muscle hypertrophy following 6-month of continuous and periodic strength training', 'Ogasawara 等：六个月连续与间断力量训练后肌肉增长的比较', PM + '23053130/', 2013);
S('break24', 'study', 'Scand J Med Sci Sports', 'Halonen et al. Does Taking a Break Matter: Adaptations in Muscle Strength and Size Between Continuous and Periodic Resistance Training', 'Halonen 等：停一段时间要紧吗：连续与间断抗阻训练的力量和肌肉适应', PM + '39364857/', 2024);
S('mem18', 'study', 'Sci Rep', 'Seaborne et al. Human Skeletal Muscle Possesses an Epigenetic Memory of Hypertrophy', 'Seaborne 等：人类骨骼肌对肌肉增长有表观遗传记忆', PM + '29382913/', 2018);
S('mem22', 'study', 'J Cachexia Sarcopenia Muscle', 'Rahmati et al. Myonuclear permanence in skeletal muscle memory', 'Rahmati 等：肌肉记忆中的肌细胞核是否永久存在', PM + '35961635/', 2022);
S('metzl20', 'study', 'HSS J', 'Metzl et al. Considerations for Return to Exercise Following Mild-to-Moderate COVID-19 in the Recreational Athlete', 'Metzl 等：业余运动者在轻中度新冠后恢复运动的注意事项', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7416806/', 2020, ['It describes the 50/30/20/10 rule of the CSCCa and NSCA guidance (Caterisano 2019), whose own text could not be opened.', '它转述了 CSCCa 和 NSCA 指南（Caterisano 2019）中的 50/30/20/10 规则，那份指南的原文没能打开。']);

/* ---------- technique: general ---------- */
S('mayoLift', 'how', 'Mayo Clinic', 'Weight training: Do’s and don’ts of proper technique', '力量训练：正确技术的该与不该', MAYO + 'in-depth/weight-training/art-20045842', '');
S('nscaPtq', 'how', 'NSCA', 'Lincoln, Ill, Ibrahim. Progressive Strategies for Teaching Fundamental Resistance Training Movement Patterns', 'Lincoln 等：教授基本抗阻训练动作模式的进阶策略', 'https://www.nsca.com/contentassets/3d09f06f0b4c4f6fbd8cc382ed1f3d4a/ptq-10.2.1-progressive-strategies-for-teaching-fundamental-resistance-training-movement-patterns.pdf', 2023);
S('cdcGrow', 'how', 'CDC / Tufts', 'Growing Stronger: Strength Training for Older Adults', '《越练越强：老年人力量训练》', 'https://www.cdc.gov/physicalactivity/downloads/growing_stronger.pdf', 2002);
S('harvNoEquip', 'how', 'Harvard Health', 'No equipment necessary', '不需要器械', 'https://www.harvardhealth.org/healthy-aging-and-longevity/no-equipment-necessary', 2021);
S('knee03', 'study', 'J Strength Cond Res', 'Fry, Smith, Schilling. Effect of knee position on hip and knee torques during the barbell squat', 'Fry 等：杠铃深蹲时膝盖位置对髋、膝力矩的影响', PM + '14636100/', 2003);
S('knee23', 'study', 'J Clin Med', 'Illmeier, Rechberger. The Limitations of Anterior Knee Displacement during Different Barbell Squat Techniques', 'Illmeier、Rechberger：不同杠铃深蹲技术中膝盖前移的限度', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10143703/', 2023);
S('myer14', 'study', 'Strength Cond J', 'Myer et al. The back squat: A proposed assessment of functional deficits and technical factors that limit performance', 'Myer 等：背蹲：对限制表现的功能缺陷和技术因素的评估', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4262933/', 2014);
S('pushLoad', 'study', 'ISBS', 'Wurm et al. Kinetic Analysis of Several Variations of Push-Ups', 'Wurm 等：几种俯卧撑变式的受力分析', 'https://ojs.ub.uni-konstanz.de/cpa/article/view/4457', 2010);
S('aceProg', 'how', 'ACE', 'Progressions and Regressions: What Do They Look Like?', '进阶与退阶：它们是什么样的？', 'https://www.acefitness.org/resources/pros/expert-articles/7076/progressions-and-regressions-what-do-they-look-like/', 2018);
S('aceBackStudy', 'study', 'ACE', 'ACE-sponsored research: What Is the Best Back Exercise?', 'ACE 资助研究：最好的背部练习是哪个？', 'https://www.acefitness.org/continuing-education/certified/april-2018/6959/ace-sponsored-research-what-is-the-best-back-exercise/', 2018);
S('aceAbsStudy', 'study', 'ACE', 'Abs! Abs! Abs! (ACE-sponsored research)', '腹肌！腹肌！腹肌！（ACE 资助研究）', 'https://www.acefitness.org/education-and-resources/professional/prosource/april-2014/3764/abs-abs-abs/', 2014);
S('aceTriStudy', 'study', 'ACE', 'ACE study highlights most effective triceps exercises', 'ACE 研究：最有效的肱三头肌练习', 'https://www.acefitness.org/about-ace/press-room/press-releases/2718/american-council-on-exercise-study-highlights-most-effective-triceps-exercises/', 2012);
S('aceBig3', 'how', 'ACE', 'Low Back Exercises: Stuart McGill’s Big Three', '下背练习：Stuart McGill 的“三大件”', 'https://www.acefitness.org/resources/pros/expert-articles/7077/low-back-exercises-stuart-mcgill-s-big-three/', 2018);
S('nhsWalk', 'guide', 'NHS', 'Walking for health', '为健康而走', 'https://www.nhs.uk/live-well/exercise/walking-for-health/', '');
S('cdcIntensity', 'guide', 'CDC', 'How to Measure Physical Activity Intensity', '如何衡量身体活动的强度', 'https://www.cdc.gov/physical-activity-basics/measuring/index.html', '');
S('mayoWalk', 'how', 'Mayo Clinic', 'Walking: Trim your waistline, improve your health', '步行：收紧腰围，改善健康', MAYO + 'in-depth/walking/art-20046261', 2026);
S('mayoCore', 'how', 'Mayo Clinic', 'Exercises to improve your core strength', '增强核心力量的练习', MAYO + 'in-depth/core-strength/art-20546851', '');

/* ---------- technique: one page per movement ---------- */
[['aceSquat', 'Bodyweight Squat', '徒手深蹲', '135/bodyweight-squat/'], ['aceGoblet', 'Goblet Squat', '高脚杯深蹲', '362/goblet-squat/'], ['aceRevLunge', 'Reverse Lunge', '后撤箭步蹲', '319/reverse-lunge/'], ['aceFwdLunge', 'Forward Lunge', '前跨箭步蹲', '94/forward-lunge/'], ['aceBridge', 'Glute Bridge Exercise', '臀桥', '49/glute-bridge/'], ['aceHinge', 'Hip Hinge', '髋部铰链', '33/hip-hinge/'], ['aceRdl', 'Romanian Deadlift', '罗马尼亚硬拉', '317/romanian-deadlift/'], ['aceLegPress', 'Seated Leg Press Exercise', '坐姿腿举', '154/seated-leg-press/'], ['acePushup', 'Push-up', '俯卧撑', '41/push-up/'], ['aceKneePush', 'Bent Knee Push-up', '跪姿俯卧撑', '13/bent-knee-push-up/'], ['aceChestPress', 'Chest Press', '哑铃卧推', '19/chest-press/'], ['aceOhp', 'Seated Overhead Press', '坐姿过头推举', '45/seated-overhead-press/'], ['aceSeatChest', 'Seated Chest Press', '坐姿推胸', '188/seated-chest-press/'], ['aceRow', 'Bent-over Row', '俯身划船', '12/bent-over-row/'], ['aceOneArm', 'Single-arm Row', '单臂划船', '126/single-arm-row/'], ['acePullup', 'Pull-ups', '正握引体向上', '191/pull-ups/'], ['aceChinup', 'Chin-ups', '反握引体向上', '190/chin-ups/'], ['aceSuperman', 'Supermans', '超人式', '9/supermans/'], ['aceYraise', 'Prone Scapular Stabilization Series: I, Y, T, W, O Formation', '俯卧肩胛稳定系列：I、Y、T、W、O', '249/prone-scapular-shoulder-stabilization-series-i-y-t-w-o-formation/'], ['acePulldown', 'Seated Lat Pulldown', '坐姿高位下拉', '158/seated-lat-pulldown/'], ['aceCableRow', 'Seated Row (cable)', '坐姿划船（绳索）', '48/seated-row/'], ['aceMachRow', 'Seated Row (machine)', '坐姿划船（器械）', '168/seated-row/'], ['aceCurl', 'Seated Biceps Curl', '坐姿弯举', '44/seated-biceps-curl/'], ['aceTriext', 'Triceps Extension', '臂屈伸', '74/triceps-extension/'], ['acePlank', 'Front Plank', '平板支撑', '32/front-plank/'], ['aceDeadbug', 'Supine Dead Bug', '仰卧死虫式', '147/supine-dead-bug/'], ['aceCrunch', 'Crunch', '卷腹', '52/crunch/'], ['aceBirddog', 'Bird-dog', '鸟狗式', '14/bird-dog/'], ['aceMountain', 'Mountain Climbers', '登山跑', '258/mountain-climbers/'], ['aceRevCrunch', 'Reverse Ab Crunch', '反向卷腹', '76/reverse-crunch/']].forEach(([id, en, zh, path]) => S(id, 'how', 'ACE', en, zh, ACE + path, ''));
S('aceRdlTech', 'how', 'ACE', 'ACE Technique Series: Romanian Deadlift', 'ACE 技术系列：罗马尼亚硬拉', 'https://www.acefitness.org/continuing-education/prosource/january-2016/5767/ace-technique-series-romanian-deadlift/', 2016);
S('acePullHelp', 'how', 'ACE', '4 Moves to Help You Master the Pull-up', '帮你练成引体向上的 4 个动作', 'https://www.acefitness.org/resources/pros/expert-articles/5565/4-moves-to-help-you-master-the-pull-up/', 2015);
S('aceChinTech', 'how', 'ACE', 'ACE Technique Series: Chin-ups', 'ACE 技术系列：反握引体向上', 'https://www.acefitness.org/continuing-education/prosource/february-2016/5799/ace-technique-series-chin-ups/', 2016);
S('aceDipBlog', 'how', 'ACE', 'Tone Up Your Triceps with These Three Exercises', '用这三个动作练肱三头肌', 'https://www.acefitness.org/resources/everyone/blog/4930/tone-up-your-triceps-with-these-three-exercises/', 2014);
S('aceDipQa', 'how', 'ACE', 'Follow-up Q and A: Dangerous Dips', '后续问答：危险的臂屈伸', 'https://www.acefitness.org/certifiednewsarticle/1657/follow-up-q-and-a-dangerous-dips/', 2011);
[['mayoSquat', 'Video: Squat exercise', '视频：深蹲', 'multimedia/squat/vid-20084663'], ['mayoLunge', 'Video: Lunge exercise', '视频：箭步蹲', 'multimedia/lunge/vid-20084662'], ['mayoLegPress', 'Video: Seated leg press with weight machine', '视频：器械坐姿腿举', 'multimedia/leg-press/vid-20084684'], ['mayoModPush', 'Video: Modified pushup', '视频：简化版俯卧撑', 'multimedia/modified-pushup/vid-20084674'], ['mayoDbPress', 'Video: Chest press with dumbbell', '视频：哑铃推胸', 'multimedia/chest-press/vid-20084677'], ['mayoMachChest', 'Video: Chest press with weight machine', '视频：器械推胸', 'multimedia/chest-press/vid-20084687'], ['mayoRow', 'Video: Bent-over row with dumbbell', '视频：哑铃俯身划船', 'multimedia/bent-over-row/vid-20084680'], ['mayoBandRow', 'Video: Seated row with resistance tubing', '视频：弹力管坐姿划船', 'multimedia/seated-row/vid-20084669'], ['mayoPulldown', 'Video: Lat pull-down with weight machine', '视频：器械高位下拉', 'multimedia/lat-pull-down/vid-20084683'], ['mayoCableRow', 'Video: Seated row with weight machine', '视频：器械坐姿划船', 'multimedia/seated-row/vid-20084688'], ['mayoCurl', 'Video: Biceps curl with dumbbell', '视频：哑铃弯举', 'multimedia/biceps-curl/vid-20084675']].forEach(([id, en, zh, path]) => S(id, 'how', 'Mayo Clinic', en, zh, MAYO + path, ''));

/* ---------- the barbell lifts (read 29 December 2026) ---------- */
[['aceBbChest', 'Chest Press (barbell)', '杠铃卧推', '5/chest-press/'], ['aceStandPress', 'Standing Shoulder Press', '站姿肩上推举', '71/standing-shoulder-press/'], ['aceBackSquat', 'Back Squat', '背蹲', '11/back-squat/']].forEach(([id, en, zh, path]) => S(id, 'how', 'ACE', en, zh, ACE + path, ''));
S('aceBenchProto', 'how', 'ACE', '1-RM Bench-Press Assessment Protocol', '卧推最大重量测试流程', 'https://www.acefitness.org/images/webcontent/assets/certification/ace-answers/forms/pt/38_Bench-Press_Assessment_Protocol.pdf', '');
S('aceTrainThis', 'how', 'ACE', 'Train This, Not That: The Upper-body Edition', '练这个，别练那个：上半身篇', 'https://www.acefitness.org/resources/pros/expert-articles/5277/train-this-not-that-the-upper-body-edition/', 2015);
S('aceFive', 'how', 'ACE', '5 Exercises to Include in Every Workout', '每次训练都该有的 5 个练习', 'https://www.acefitness.org/resources/everyone/blog/3702/5-exercises-to-include-in-every-workout/', 2014);
S('aceRdlBetter', 'how', 'ACE', 'The ACE Do it Better Series: The Romanian Deadlift', 'ACE 做得更好系列：罗马尼亚硬拉', 'https://www.acefitness.org/continuing-education/certified/may-2025/8865/the-ace-do-it-better-series-the-romanian-deadlift/', 2025);
S('aceBarWorkout', 'how', 'ACE', 'ACE Total-body Barbell Workout', 'ACE 全身杠铃训练', 'https://www.acefitness.org/resources/pros/expert-articles/3802/ace-total-body-barbell-workout/', 2014);
S('nscaTsac', 'how', 'NSCA', 'TSAC-F exam preparation slides: Exercise Technique, Modules 3.0 to 3.3', 'TSAC-F 备考幻灯片：练习技术，模块 3.0 至 3.3', 'https://www.nsca.com/contentassets/24f7e187e9aa4a588439c9612231c7fd/tsac-module-3.0--3.3.pdf', 2013);
S('nscaStd', 'guide', 'NSCA', 'NSCA Strength and Conditioning Professional Standards and Guidelines', 'NSCA 体能训练专业标准与指南', 'https://www.nsca.com/globalassets/education/nsca_strength_and_conditioning_professional_standards_and_guidelines.pdf', '');
S('harvSix', 'how', 'Harvard Health', 'Six tips for safe strength training', '安全力量训练的六个建议', 'https://www.harvardhealth.org/healthy-aging-and-longevity/six-tips-for-safe-strength-training', 2017);
S('ipf26', 'guide', 'IPF', 'International Powerlifting Federation: Technical Rulebook 2026', '国际力量举联合会：2026 年技术规则', 'https://www.powerlifting.sport/fileadmin/ipf/data/rules/technical-rules/english/2026_IPF_Technical_Rulebook__effective_01_March_2026__v3.pdf', 2026);
S('saeter11', 'study', 'J Sports Sci', 'Saeterbakken, van den Tillaar, Fimland. A comparison of muscle activity and 1-RM strength of three chest-press exercises with different stability requirements', 'Saeterbakken 等：三种稳定性要求不同的推胸练习的肌肉活动与最大力量比较', PM + '21225489/', 2011);
S('fenwick09', 'study', 'J Strength Cond Res', 'Fenwick, Brown, McGill. Comparison of different rowing exercises: trunk muscle activation and lumbar spine motion, load, and stiffness', 'Fenwick 等：不同划船练习的比较：躯干肌肉激活与腰椎的活动、负荷和刚度', PM + '19197209/', 2009);

if (typeof module !== 'undefined') module.exports = { SOURCES };
