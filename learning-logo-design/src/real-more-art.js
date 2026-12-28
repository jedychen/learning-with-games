/* Make Your Mark: real marks that exist only as artwork files, without a drawing in code. See real.js.
   The files come from two open collections of brand marks whose drawings are released as CC0: Simple Icons (one colour) and SVG Logos.
   art/sources.json gives the page of each file. The marks themselves still belong to their owners. */
(function (root) {
'use strict';
const REAL = root.REAL || require('./real.js'), add = (id, n, by) => { const a = REAL.ART[id]; if (!REAL.arts(id)) return; REAL.add(id, { w: +(a.vb[2] / a.vb[3]).toFixed(4), n, by, d: () => '' }); };
add('deutschebank', ['Deutsche Bank symbol', '德意志银行标志'], ['Anton Stankowski, 1974', '安东·斯坦科夫斯基，1974 年']);
add('chase', ['Chase symbol', '大通银行标志'], ['Tom Geismar, Chermayeff & Geismar, 1960, in today’s blue', '汤姆·盖斯马，切尔马耶夫与盖斯马事务所，1960 年；图中为今天的蓝色']);
add('cbs', ['CBS eye', 'CBS 的眼睛'], ['William Golden, 1951', '威廉·戈尔登，1951 年']);
add('sony', ['Sony wordmark', '索尼字标'], ['Sony, in the version of 1973', '索尼公司，1973 年的版本']);
add('vw', ['Volkswagen emblem', '大众汽车标志'], ['Volkswagen, from the 1930s, in the version of 2019', '大众汽车，始于 1930 年代；图为 2019 年的版本']);
add('airbnb', ['Airbnb symbol', '爱彼迎标志'], ['DesignStudio, 2014', 'DesignStudio，2014 年']);
add('instagram', ['Instagram glyph', 'Instagram 单色图标'], ['Instagram, 2016', 'Instagram，2016 年']);
add('bk2021', ['Burger King logo', '汉堡王标志'], ['Jones Knowles Ritchie, 2021', 'Jones Knowles Ritchie，2021 年']);
add('ge', ['General Electric monogram', '通用电气花押字'], ['General Electric, in use since the 1890s, in today’s drawing', '通用电气，始于 1890 年代；图为今天的画法']);
add('mitsubishi', ['Mitsubishi three diamonds', '三菱标志'], ['Mitsubishi, from the 1870s, in today’s drawing', '三菱，始于 1870 年代；图为今天的画法']);
add('kodak', ['Kodak logo', '柯达标志'], ['Kodak, 1971, in the version of 2016 by Work-Order', '柯达，1971 年；图为 Work-Order 2016 年的版本']);
add('nbc', ['NBC peacock, in one colour', 'NBC 孔雀，单色版'], ['Chermayeff & Geismar, 1986', '切尔马耶夫与盖斯马事务所，1986 年']);
add('bmw', ['BMW badge', '宝马标志'], ['BMW, from 1917, in the version of 2020', '宝马，始于 1917 年；图为 2020 年的版本']);
add('citroen', ['Citroën chevrons', '雪铁龙标志'], ['Citroën, from 1919, in the version of 2022', '雪铁龙，始于 1919 年；图为 2022 年的版本']);
add('airchina', ['Air China phoenix', '中国国际航空凤凰标志'], ['Air China, 1988', '中国国际航空，1988 年']);
add('mtr', ['MTR symbol', '港铁标志'], ['Design Research Unit for the Hong Kong Mass Transit Railway, 1970s, in today’s drawing', 'Design Research Unit 为香港地铁设计，1970 年代；图为今天的画法']);
add('jr', ['JR letters', 'JR 字母标'], ['Japan Railways Group, 1987', '日本 JR 集团，1987 年']);
add('jal', ['Japan Airlines crane', '日本航空鹤标'], ['Japan Airlines, 1959, in the version used from 2011', '日本航空，1959 年；图为 2011 年起使用的版本']);
add('android', ['Android robot head', '安卓机器人头像'], ['Google, 2019, after the robot by Irina Blok of 2007', '谷歌，2019 年；机器人由伊琳娜·布洛克设计于 2007 年']);
add('toyota', ['Toyota emblem', '丰田标志'], ['Toyota, 1989', '丰田，1989 年']);
add('tfl', ['Transport for London roundel', '伦敦交通局圆环标志'], ['after the Underground roundel of the 1910s, in today’s drawing', '源自 1910 年代的地铁圆环；图为今天的画法']);
add('apple', ['Apple logo', '苹果标志'], ['Rob Janoff, 1977, in one colour', '罗布·雅诺夫，1977 年；图为单色版']);
add('cnn', ['CNN wordmark', 'CNN 字标'], ['CNN, 1980', 'CNN，1980 年']);
add('motorola', ['Motorola emblem', '摩托罗拉标志'], ['Morton Goldsholl, 1955', '莫顿·戈德肖尔，1955 年']);
add('playstation', ['PlayStation symbol', 'PlayStation 标志'], ['Manabu Sakamoto, 1994', '坂本学，1994 年']);
add('ups', ['UPS shield, in one colour', 'UPS 盾形标志，单色版'], ['FutureBrand, 2003', 'FutureBrand，2003 年']);
add('puma', ['Puma cat', '彪马标志'], ['Lutz Backes, 1967', '卢茨·巴克斯，1967 年']);
add('target', ['Target bullseye', '塔吉特标志'], ['Target, late 1960s', '塔吉特公司，1960 年代末']);
add('adidas', ['Adidas three bars', '阿迪达斯标志'], ['Adidas, early 1990s', '阿迪达斯，1990 年代初']);
add('google', ['Google wordmark', '谷歌字标'], ['Google, 2015', '谷歌，2015 年']);
add('slack', ['Slack symbol', 'Slack 标志'], ['Pentagram, 2019', '五角设计，2019 年']);
/* works found on Wikimedia Commons and Wikipedia: old marks, and photographs of real objects */
add('dureradmono', ['Monogram of Albrecht Dürer', '丢勒的签名花押字'], ['Albrecht Dürer, in this form from about 1497', '阿尔布雷希特·丢勒，约 1497 年起使用这一形式']);
add('cn1960', ['CN symbol', 'CN 标志'], ['Allan Fleming, 1960', '艾伦·弗莱明，1960 年']);
add('chanel', ['Chanel double C', '香奈儿双 C 标志'], ['Chanel, 1920s, in today’s drawing', '香奈儿，始于 1920 年代；图为今天的画法']);
add('lv', ['Louis Vuitton initials', '路易威登的姓名缩写标志'], ['Louis Vuitton, from the canvas of 1896, in today’s drawing', '路易威登，源自 1896 年的面料；图为今天的画法']);
add('lv_canvas', ['Monogram canvas on a bag', '手袋上的 Monogram 面料'], ['Georges Vuitton, 1896', '乔治·威登，1896 年']);
add('aeg_poster', ['Poster for the AEG metal filament lamp', 'AEG 金属丝灯泡海报'], ['Peter Behrens, 1907', '彼得·贝伦斯，1907 年']);
add('aeg_kettle', ['Electric kettle for AEG', 'AEG 电水壶'], ['Peter Behrens, about 1909', '彼得·贝伦斯，约 1909 年']);
add('munich_football', ['Pictogram for football, Munich Olympic Games', '慕尼黑奥运会足球项目图标'], ['Otl Aicher and his team, 1972', '奥托·艾舍及其团队，1972 年']);
add('munich_swim', ['Pictogram for swimming, Munich Olympic Games', '慕尼黑奥运会游泳项目图标'], ['Otl Aicher and his team, 1972', '奥托·艾舍及其团队，1972 年']);
add('tiffany_ribbon', ['Tiffany blue boxes with ribbon', '系着缎带的蒂芙尼蓝盒子'], ['Tiffany & Co., blue in use since 1845', '蒂芙尼公司，这种蓝色自 1845 年起使用']);
})(typeof window !== 'undefined' ? window : globalThis);
