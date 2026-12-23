/* Real uses for each chapter: where the idea works in something people use or see.
   Every story has four paragraphs, and src/scenes*.js holds a moving picture with one beat for each paragraph. */
const LA_STORIES = [
  /* ---------- 1. vec ---------- */
  {
    id: 'vec-game',
    ch: 'vec',
    who: ['A character in a video game', '游戏里的角色'],
    t: ['How a game character jumps', '游戏角色是怎么跳起来的'],
    where: ['Inside any game, about 60 times a second', '任何一款游戏里，每秒约60次'],
    hook: [
      'A jump in a game looks smooth, but it is only arrows being added, about sixty times a second.',
      '游戏里的一次跳跃看起来很流畅，其实只是在把箭头相加，每秒大约六十次。'
    ],
    s: [
      [
        'Press the jump button in a game and the character rises, slows down, and falls back to the ground. Nobody drew that curve by hand. The game keeps two arrows for the character. One is its position: where it is on the screen. The other is its velocity: how far it will move in the next moment, and in which direction.',
        '在游戏里按下跳跃键，角色会升起来，越升越慢，然后落回地面。这条弧线不是谁用手画出来的。游戏为角色记着两个箭头。一个是位置：它现在在屏幕上的什么地方。另一个是速度：下一刻它要移动多远，朝哪个方向。'
      ],
      [
        'A game redraws its picture many times a second, often sixty. Each picture is called a frame. On every frame the game does one small sum: it adds the velocity arrow to the position arrow. The result is the new position. If the velocity points to the right, the character moves a little to the right.',
        '游戏每秒要把画面重画很多次，常见的是六十次，每一次叫作一帧。每一帧里，游戏都做一个小小的加法：把速度箭头加到位置箭头上，得到的就是新的位置。如果速度指向右边，角色就往右挪一点。'
      ],
      [
        'When you press jump, the game sets the velocity to a strong arrow pointing up. Then gravity starts its work. On every frame the game adds a small arrow pointing down to the velocity. The upward arrow gets shorter, reaches zero at the top of the jump, and then points down, longer and longer, until the character lands.',
        '按下跳跃键时，游戏把速度设成一个朝上的大箭头。接着重力开始起作用：每一帧，游戏都往速度上加一个朝下的小箭头。朝上的箭头越来越短，到最高点时变成零，然后掉头朝下，越来越长，直到角色落地。'
      ],
      [
        'The same two sums move the cars in a racing game, the ball in a football game and the planets in a space game. A harder push is the same arrow stretched longer. The whole moving world on the screen is built from two actions: adding arrows and stretching them.',
        '赛车游戏里的车、足球游戏里的球、太空游戏里的行星，都是靠这两个加法动起来的。推得更用力，就是把同一个箭头拉得更长。屏幕上整个会动的世界，靠的只是两个动作：把箭头相加，把箭头拉长或缩短。'
      ]
    ],
    so: [
      'A vector is a move with a size and a direction. Adding one arrow to another gives a new arrow. That single operation, repeated on every frame, is enough to make things on a screen move the way they do in the real world.',
      '向量就是一次移动，有大小，也有方向。把一个箭头加到另一个箭头上，会得到一个新的箭头。只要每一帧都重复这一个运算，屏幕上的东西就能像真实世界里那样运动。'
    ],
    src: ['The standard way game programs update motion, frame by frame', '游戏程序逐帧更新运动的常用做法']
  },
  {
    id: 'vec-ferry',
    ch: 'vec',
    who: ['A ferry crossing a river', '一艘过河的渡船'],
    t: ['The ferry that points upstream', '船头朝着上游的渡船'],
    where: ['On any river with a current', '任何一条有水流的河上'],
    hook: [
      'A ferry that aims straight at the pier on the other bank will miss it, and the reason is one sum of two arrows.',
      '渡船如果把船头直直对准对岸的码头，反而到不了码头，原因就在两个箭头的一次相加里。'
    ],
    s: [
      [
        'A small ferry leaves one bank of a river. The pier is straight across, so the pilot points the bow at it and starts the engine. The ferry does not arrive there. All the way over, the water carries it sideways, and it reaches the far bank well downstream of the pier.',
        '一艘小渡船从河的一边出发。码头就在正对面，于是驾船的人把船头对准码头，开动了发动机。可是船并没有到达那里。过河的一路上，河水一直把它往旁边带，等它靠上对岸，已经在码头下游很远的地方了。'
      ],
      [
        'Two moves happen at the same time. The engine pushes the ferry through the water: that is one arrow, pointing where the bow points. The river carries the water itself along: that is a second arrow, pointing downstream. What the ferry really does over the ground is the sum of the two, drawn by putting the second arrow at the tip of the first.',
        '这里有两种移动同时发生。发动机推着船在水里前进：这是一个箭头，指着船头的方向。河水带着整片水面一起流：这是第二个箭头，指向下游。船相对于地面的真实移动，是这两个箭头的和：把第二个箭头接在第一个箭头的尖上，就画出来了。'
      ],
      [
        'So the pilot turns the bow upstream. Now the engine arrow leans against the current. If the lean is right, the sideways part of the engine arrow is exactly as long as the current arrow and points the other way. The two cancel, and the sum points straight across. The ferry looks as if it moves sideways, like a crab, but it lands at the pier.',
        '所以驾船的人把船头转向上游。这样，发动机的箭头就斜着顶住水流。只要斜得恰到好处，发动机箭头里横向的那一部分，正好和水流的箭头一样长，方向相反。两者互相抵消，相加的结果直直指向对岸。船看上去像螃蟹一样横着走，却正好停在码头。'
      ],
      [
        'A faster river is a longer current arrow, so the bow must turn further, and the crossing takes longer because less of the engine goes towards the other bank. Pilots of aircraft do the same sum with the wind. On a day with a strong side wind, a plane comes down to the runway with its nose turned into the wind.',
        '河水流得更快，水流的箭头就更长，船头就得转得更多。过河也会更慢，因为发动机的力气只有一部分是朝着对岸的。飞机的驾驶员对着风做的是同一个加法。在侧风很大的日子里，飞机降落时，机头是偏向风吹来的那一边的。'
      ]
    ],
    so: [
      'A vector can stand for a speed with a direction as well as for a position. When two moves act on one thing at once, the real move is their sum. Add the arrows tip to tail and you know where it will go.',
      '向量可以表示位置，也可以表示带方向的速度。两种移动同时作用在一个东西上，真实的移动就是它们的和。把箭头首尾相接加起来，就知道它会去哪里。'
    ],
    src: ['The rule for adding velocities, as used in navigation', '航行中使用的速度相加法则']
  },

  /* ---------- 2. span ---------- */
  {
    id: 'span-rgb',
    ch: 'span',
    who: ['Your phone screen', '手机屏幕'],
    t: ['Three lights make every colour', '三盏小灯调出所有颜色'],
    where: ['On every screen you look at', '你看的每一块屏幕上'],
    hook: [
      'Look at a white screen through a drop of water and you will see only red, green and blue.',
      '透过一滴水去看白色的屏幕，你只会看到红、绿、蓝三种颜色。'
    ],
    s: [
      [
        'A picture on a screen is made of tiny dots called pixels, millions of them. Each pixel holds three very small lights: one red, one green and one blue. There is no yellow light, no pink one and no white one. Yet the screen shows yellow, pink, white and millions of other colours.',
        '屏幕上的画面由几百万个小点组成，这些小点叫作像素。每个像素里有三盏极小的灯：一盏红的，一盏绿的，一盏蓝的。没有黄灯，没有粉红灯，也没有白灯。可是屏幕照样能显示黄色、粉红色、白色，还有几百万种别的颜色。'
      ],
      [
        'The method is mixing. Each light can be set to any strength from off to full, usually written as a number from 0 to 255. So every pixel is just three numbers. Red and green at full with blue off looks yellow. All three at full looks white. All three at zero is black.',
        '办法就是混合。每盏灯的亮度可以从全灭调到全亮，通常用0到255之间的一个数来表示。所以每个像素其实只是三个数。红灯和绿灯全亮、蓝灯关掉，看起来是黄色。三盏全亮是白色，三盏全灭是黑色。'
      ],
      [
        'With 256 steps for each light there are more than 16 million possible mixes. Each one is so much red plus so much green plus so much blue. No light can replace another: you cannot make red by mixing green and blue. That is why the screen needs all three.',
        '每盏灯有256档亮度，三盏灯合起来就有一千六百多万种配法。每一种都是：若干份红，加若干份绿，加若干份蓝。三盏灯谁也替代不了谁：用绿和蓝怎么混也混不出红。所以屏幕三盏都要有。'
      ],
      [
        'There is also a limit. A screen cannot show every colour that the human eye can see. Some very pure greens and deep reds lie outside what its three lights can mix. The colours a screen can show are exactly the colours that its three lights can reach together.',
        '但这也有边界。人眼能看到的颜色，屏幕并不能全部显示出来。有些特别纯的绿色和很深的红色，三盏灯怎么混也混不出来。一块屏幕能显示的颜色，正好就是它那三盏灯合起来能到达的颜色。'
      ]
    ],
    so: [
      'A colour on a screen is a linear combination: an amount of red plus an amount of green plus an amount of blue. Everything the three lights can reach together is their span. Each light is independent, because the other two cannot make it.',
      '屏幕上的一种颜色就是一个线性组合：若干份红，加若干份绿，加若干份蓝。三盏灯合起来能到达的全部颜色，就是它们张成的范围。每盏灯都是线性无关的，因为另外两盏造不出它。'
    ],
    src: ['How RGB displays mix colour', 'RGB显示屏的混色原理']
  },
  {
    id: 'span-claw',
    ch: 'span',
    who: ['A claw machine in an arcade', '游戏厅里的抓娃娃机'],
    t: ['Two motors reach every toy', '两台电机，够得着每个玩具'],
    where: ['In arcades, 3D printers and cranes', '游戏厅、3D打印机和吊车里'],
    hook: [
      'The claw in an arcade machine can hang above any toy in the box, yet it has only two motors to move it.',
      '抓娃娃机的爪子能停在箱子里任何一个玩具的上方，可是带动它的只有两台电机。'
    ],
    s: [
      [
        'Look at the top of a claw machine. The claw hangs from a small cart. One motor slides the cart left and right along a rail. A second motor slides that whole rail towards the front or the back of the box. Each motor can do one thing only: move the claw along its own direction, a little or a lot, forwards or backwards.',
        '抬头看看抓娃娃机的顶部。爪子吊在一辆小车上。一台电机让小车沿着一根轨道左右滑动，另一台电机让整根轨道朝箱子的前面或后面滑动。每台电机只会做一件事：让爪子沿着自己的方向移动，多一点或少一点，往前或往后。'
      ],
      [
        'That is enough. To hang above a toy, the machine runs the first motor for so many steps and the second for so many steps. Four steps of one plus two steps of the other reach one toy. Other amounts reach another. Every spot in the box can be written as some amount of the first move plus some amount of the second.',
        '这就够了。要停在某个玩具的正上方，机器让第一台电机走若干步，再让第二台电机走若干步。这一台走四步，那一台走两步，就到了一个玩具上方。换一组步数，就到了另一个玩具上方。箱子里的每一个位置，都可以写成若干份第一种移动，加上若干份第二种移动。'
      ],
      [
        'Now imagine a badly built machine in which both motors push along the same rail. Running the second motor adds nothing new. It only repeats what the first can already do. However the two are combined, the claw stays on one line, and every toy off that line is out of reach for ever.',
        '再设想一台造坏了的机器：两台电机推的是同一根轨道。开动第二台电机，并没有带来任何新东西，只是重复第一台已经能做到的事。不管怎么组合这两台电机，爪子都只能待在一条线上，线外的玩具永远够不着。'
      ],
      [
        'The two directions do not have to be left and right or front and back. Some 3D printers drive the print head with two motors that each move it along a diagonal. Run both the same way and the head goes straight across. Run them in opposite ways and it goes straight back. Two directions that are truly different always reach the whole flat surface.',
        '这两个方向不一定非得是左右和前后。有些3D打印机用两台电机带动打印头，每台电机单独开动时，打印头都是斜着走的。两台朝同一个方向转，打印头就直直横着走。两台朝相反的方向转，它就直直往后走。只要两个方向确实不同，就一定能到达整个平面。'
      ]
    ],
    so: [
      'The span of two arrows is every place you can reach by combining them. Two arrows along the same line span only that line. Two arrows in different directions span the whole plane, whichever two directions they are.',
      '两个箭头的张成，就是把它们组合起来能到达的全部位置。两个箭头在同一条线上，张成的只有这条线。两个箭头方向不同，不管是哪两个方向，张成的都是整个平面。'
    ],
    src: ['How gantry machines and CoreXY printers move', '龙门式机器和CoreXY打印机的运动方式']
  },

  /* ---------- 3. map ---------- */
  {
    id: 'map-picture',
    ch: 'map',
    who: ['A photo on your phone', '手机里的一张照片'],
    t: ['Four numbers turn a whole picture', '四个数转动整张照片'],
    where: ['In photo apps and animated films', '修图软件和动画电影里'],
    hook: [
      'When you turn a photo with two fingers, your phone moves millions of points using only four numbers.',
      '你用两根手指转动照片的时候，手机只靠四个数就移动了几百万个点。'
    ],
    s: [
      [
        'Put two fingers on a photo and twist. The picture turns under your hand. A photo has millions of pixels, and each one has to go to a new place. Storing a separate instruction for every pixel would be far too much work. The phone uses four numbers instead, arranged as a small square: a matrix.',
        '把两根手指放在照片上一拧，照片就跟着转。一张照片有几百万个像素，每一个都要去一个新的位置。给每个像素单独存一条指令，工作量太大了。手机用的是四个数，排成一个小方块，这就是一个矩阵。'
      ],
      [
        'The four numbers answer two questions. Where does one step to the right end up? Where does one step up end up? Every point of the picture is some steps right and some steps up from the centre. So once those two answers are known, the new place of every pixel follows from one short sum.',
        '这四个数回答了两个问题：向右走一步，最后落在哪里？向上走一步，最后落在哪里？照片上的每个点，都是从中心出发向右若干步、向上若干步。所以只要知道这两个答案，每个像素的新位置用一个很短的算式就能算出来。'
      ],
      [
        'Change the four numbers and the same sum does a different job. One set of numbers turns the picture. Another makes it twice as large. Another leans it to one side, the way italic letters lean. In every case straight lines stay straight, and evenly spaced lines stay evenly spaced.',
        '换一组四个数，同一个算式就做另一件事。一组数让照片转动，另一组让它放大一倍，还有一组让它向一边倾斜，就像斜体字那样。不管是哪一种，直线还是直线，间隔相等的线还是间隔相等。'
      ],
      [
        'Animated films work in the same way with more numbers. A character is built from many thousands of points in space. To turn an arm or bend a leg, the computer applies a matrix to the points of that part, and it does this again for every picture of the film.',
        '动画电影用的是同样的办法，只是数更多。一个角色由空间里成千上万个点搭成。要转动一条手臂或弯一下腿，计算机就把一个矩阵作用到那一部分的点上，电影的每一幅画面都要这样算一遍。'
      ]
    ],
    so: [
      'A matrix is a machine that moves the whole plane and keeps grid lines straight and evenly spaced. You only need to say where the two unit arrows land. Those two answers are the columns of the matrix, and every other point follows.',
      '矩阵是一台移动整个平面的机器，它让网格线保持笔直、间隔相等。你只需要说清两个单位箭头落在哪里。这两个答案就是矩阵的两列，其余的点都会跟着走。'
    ],
    src: ['How computer graphics programs transform pictures', '计算机图形程序变换图像的做法']
  },
  {
    id: 'map-font',
    ch: 'map',
    who: ['The letters on your screen', '屏幕上的字母'],
    t: ['One drawing, every size and slant', '一份轮廓，任意大小和斜度'],
    where: ['In every font file on a phone or computer', '手机和电脑的每个字体文件里'],
    hook: [
      'A font file holds only one drawing of each letter, yet the letter can appear at any size, slanted, stretched or mirrored.',
      '字体文件里每个字母只有一份图样，可是这个字母能以任何大小出现，还能倾斜、拉宽或者变成镜像。'
    ],
    s: [
      [
        'A font file does not store pictures of letters. For each letter it stores an outline: a list of points and the curves that join them. The capital R is saved once, as some dozens of points. When a program needs the letter, it takes those points, moves them, and fills in the shape between them.',
        '字体文件里存的不是字母的图片。对每个字母，它存的是一份轮廓：一串点，以及把这些点连起来的曲线。大写字母R只保存一次，是几十个点。程序要用这个字母时，就取出这些点，移动它们，再把轮廓里面填满。'
      ],
      [
        'To show the letter in a headline, the program multiplies every point by a matrix that makes each step three times as long. The outline grows and stays perfectly sharp, because nothing was stored as pixels. The same list of points serves for tiny text in a footnote and for a poster as wide as a wall.',
        '要把这个字母显示成大标题，程序就用一个矩阵去乘每一个点，这个矩阵让每一步都变成三倍长。轮廓变大了，却依然十分清晰，因为保存的本来就不是像素。同一串点，既能用在脚注里的小字上，也能用在一面墙那么宽的海报上。'
      ],
      [
        'Other matrices give other looks. Stretch only the sideways step and the letters become wide. Let the upward step lean to the right and the letters slant. Many programs make a slanted style this way when a font has no italic design of its own. In each case the program changes four numbers, and every point of every letter follows.',
        '换一个矩阵，就换一种样子。只把横向的一步拉长，字母就变宽。让向上的一步朝右边歪过去，字母就倾斜。如果一种字体没有专门设计的斜体，许多程序就是这样做出倾斜效果的。每一次，程序只改动四个数，每个字母的每个点都会跟着变。'
      ],
      [
        'A matrix can also turn a letter over. Send one step to the right to one step to the left and you get mirror writing. The word on the front of many ambulances is painted this way. A driver ahead sees it in the mirror, where left and right are swapped once more, and reads it the right way round.',
        '矩阵还能把字母翻过来。把向右的一步变成向左的一步，就得到了镜像的反字。许多救护车车头上的字就是这样漆上去的。前面的司机从后视镜里看它，左右又对调了一次，读到的正好是正着的字。'
      ]
    ],
    so: [
      'A matrix moves a whole shape by moving the two basic steps, one to the right and one up. Every point is built from those steps, so every point follows. Four numbers are enough to resize, stretch, slant or mirror any drawing.',
      '矩阵靠移动两个基本的步子来移动整个图形：向右的一步和向上的一步。每个点都是由这两步搭出来的，所以每个点都会跟着走。只要四个数，就能把任何图形放大、拉宽、倾斜或者翻成镜像。'
    ],
    src: ['How outline fonts are scaled and slanted with matrices', '轮廓字体用矩阵缩放和倾斜的做法']
  },

  /* ---------- 4. mul ---------- */
  {
    id: 'mul-edit',
    ch: 'mul',
    who: ['The rotate and flip buttons', '旋转和翻转按钮'],
    t: ['Rotate then flip, or flip then rotate', '先转再翻，还是先翻再转'],
    where: ['In any photo editor', '任何一款修图软件里'],
    hook: [
      'Tap rotate and then flip on a photo, then try the same two buttons in the other order, and you get two different pictures.',
      '对一张照片先点旋转再点翻转，然后把这两个按钮换个顺序再点一遍，得到的是两张不同的照片。'
    ],
    s: [
      [
        'Open a photo in any editor. Tap rotate, then tap flip. Now start again with the same photo, and this time tap flip first and rotate second. The two results are not the same: one is the other turned half way round. The same two buttons were used, only in another order.',
        '在任何一款修图软件里打开一张照片。先点旋转，再点翻转。然后拿同一张照片重新来过，这一次先点翻转，再点旋转。两次的结果并不一样：其中一张是另一张转了半圈的样子。用的是同样两个按钮，只是顺序不同。'
      ],
      [
        'Each button is a matrix. Rotating moves every point of the photo in one way, flipping moves it in another. Doing one move and then the next is the same as multiplying the two matrices into a single one. With ordinary numbers, 3 times 5 equals 5 times 3. With matrices the order matters, just as it does with the buttons.',
        '每个按钮都是一个矩阵。旋转用一种方式移动照片上的每个点，翻转用的是另一种方式。先做一种移动再做另一种，相当于把两个矩阵相乘，合成一个矩阵。对普通的数来说，3乘5等于5乘3。对矩阵来说，顺序是有讲究的，和按按钮时一样。'
      ],
      [
        'An editor does not need to remember the whole list of taps. It can keep one matrix, the product of everything done so far, and each new tap multiplies it once more. Undo is a multiplication as well: by the inverse matrix, the move that takes every point back. A quarter turn one way is undone by a quarter turn the other way.',
        '修图软件不必记住你点过的每一下。它可以只保存一个矩阵，也就是到目前为止所有操作的乘积，每点一下，就再乘一次。撤销也是一次乘法：乘上逆矩阵，也就是把每个点送回原处的那个移动。朝一边转的四分之一圈，用朝另一边转的四分之一圈来撤销。'
      ],
      [
        'Keep tapping the two buttons for as long as you like. The photo only ever shows eight different results: four turns, each one flipped or not. Cameras use this. A phone held sideways often does not rearrange the pixels of the picture. It writes a small note in the file saying which of the eight ways to show it.',
        '这两个按钮随你点多久都行，照片能出现的样子始终只有八种：四个转向，每个转向又分翻转过和没翻转过。相机用上了这一点。横着拿手机拍照时，手机常常并不重新排列照片的像素，只在文件里记上一笔，说明该用八种里的哪一种来显示。'
      ]
    ],
    so: [
      'Multiplying two matrices means doing one move after another, and the result is a single matrix that does both. The order is part of the answer. Turn then flip and flip then turn are different products, and they give different pictures.',
      '两个矩阵相乘，就是一个移动接着另一个移动，结果是一个能同时完成两者的矩阵。顺序本身就是答案的一部分。先转再翻和先翻再转是两个不同的乘积，得到的也是两张不同的照片。'
    ],
    src: ['The eight orientation values in the Exif photo standard', 'Exif照片标准里的八种方向值']
  },
  {
    id: 'mul-ai',
    ch: 'mul',
    who: ['A neural network', '神经网络'],
    t: ['How game chips came to run AI', '游戏芯片怎么跑起了AI'],
    where: ['Toronto, 2012, and AI systems since', '多伦多，2012年，以及此后的AI'],
    hook: [
      'The chips built to draw monsters and racing cars turned out to be just what artificial intelligence needed.',
      '本来用来画怪兽和赛车的芯片，后来发现正好是人工智能需要的东西。'
    ],
    s: [
      [
        'A neural network is the kind of program behind chat assistants and photo recognition. Inside, it is built in layers. A picture or a sentence enters as a long list of numbers. The first layer multiplies that list by a matrix and applies one simple rule to the result. The next layer does the same, and so on.',
        '聊天助手和图片识别的背后，都是一种叫神经网络的程序。它的内部是一层一层搭起来的。一张图片或一句话进来时，是一长串数。第一层把这串数乘上一个矩阵，再对结果用一条简单的规则处理一下。下一层照样做，一层接一层。'
      ],
      [
        'So the work of the network is one multiplication after another, through many layers. The order of the layers cannot be changed, because each layer works on what the layer before it produced. Learning means slowly adjusting the numbers inside the matrices until the final answer is good. Large networks hold billions of such numbers.',
        '所以，神经网络干的活就是一次接一次的乘法，穿过很多层。层的顺序不能调换，因为每一层处理的都是上一层算出来的结果。所谓学习，就是一点一点调整矩阵里的数，直到最后的答案变好。大的网络里有几十亿个这样的数。'
      ],
      [
        'Video games had the same need long before. To draw a world in three dimensions, a computer must multiply huge numbers of points by matrices, many times a second. Graphics chips were designed to do exactly that, with thousands of small sums running side by side.',
        '电子游戏很早就有同样的需要。要画出一个三维的世界，计算机必须把数量巨大的点乘上矩阵，每秒要算很多遍。图形芯片就是为这件事设计的，它让成千上万个小算式同时进行。'
      ],
      [
        'In 2012 three researchers at the University of Toronto, Alex Krizhevsky, Ilya Sutskever and Geoffrey Hinton, trained a network on two graphics cards sold for gaming. It won a large image recognition contest far ahead of every other entry. Since then, graphics chips have been the usual machines for training AI.',
        '2012年，多伦多大学的三位研究者克里泽夫斯基、苏茨克维和辛顿，用两块面向游戏玩家出售的显卡训练了一个神经网络。它在一项大型图像识别比赛中夺冠，成绩远远超过其他所有参赛者。从那以后，图形芯片就成了训练AI最常用的机器。'
      ]
    ],
    so: [
      'Multiplying matrices means doing one move after another, and the order matters. A neural network is a long chain of such moves, where each layer acts on the result of the layer before it.',
      '矩阵相乘就是一个变换接着一个变换地做，而且顺序很重要。神经网络就是这样一长串变换，每一层都作用在上一层的结果上。'
    ],
    src: ['Krizhevsky, Sutskever and Hinton, ImageNet paper, 2012', '克里泽夫斯基、苏茨克维、辛顿2012年的ImageNet论文']
  },

  /* ---------- 5. det ---------- */
  {
    id: 'det-zoom',
    ch: 'det',
    who: ['The zoom on a phone camera', '手机相机的变焦'],
    t: ['Twice the zoom, a quarter of the pixels', '变焦两倍，像素只剩四分之一'],
    where: ['In the camera app of any phone', '任何一部手机的相机里'],
    hook: [
      'Pinch to zoom in twice as far on a phone camera, and the picture is made from only a quarter of the pixels.',
      '在手机相机上用两指把画面放大到两倍，这张照片就只用了四分之一的像素。'
    ],
    s: [
      [
        'A phone camera with one lens cannot move any glass to zoom. When you pinch the screen, it does something simpler. It keeps the middle of what the sensor sees and stretches that part to fill the picture. At 2 times zoom the kept part is half as wide and half as tall, so only a quarter of the pixels are left.',
        '只有一个镜头的手机相机，没法靠移动镜片来变焦。你在屏幕上用两指拉开时，它做的事更简单：只留下传感器所见画面的中间部分，再把这一部分拉大，填满整张照片。变焦两倍时，留下的部分宽只有一半，高也只有一半，所以只剩下四分之一的像素。'
      ],
      [
        'The stretch is a matrix that makes every step twice as long. Watch one small square of the picture. Its sides double, so it now covers four squares. Every other piece of the picture grows by the same factor. That one number, the factor by which a matrix multiplies every area, is called its determinant. Here it is 4.',
        '这次拉大是一个矩阵，它让每一步都变成两倍长。盯住画面里的一个小方格看：它的边长加倍了，于是现在盖住了四个方格。画面里其他的每一小块，也都按同样的倍数变大。矩阵让所有面积都乘上的这个倍数，叫作它的行列式。在这里，它是4。'
      ],
      [
        'The determinant comes from the four numbers of the matrix, and it is not always a square number. A matrix that doubles the width and keeps the height has determinant 2: the area doubles. A matrix that only leans the picture sideways has determinant 1. The shape changes, but each piece covers exactly as much as before.',
        '行列式是由矩阵的四个数算出来的，它不一定是个平方数。一个把宽度加倍、高度不变的矩阵，行列式是2：面积变成两倍。一个只让画面往旁边倾斜的矩阵，行列式是1：形状变了，可是每一小块盖住的面积和原来完全一样。'
      ],
      [
        'For zoom the factor grows fast. At 3 times it is 9, and at 10 times it is 100, so the picture is built from one hundredth of the pixels. That is why strong digital zoom looks soft. A phone with a second, longer lens avoids the loss: the lens itself brings the scene closer, and all the pixels are used.',
        '对变焦来说，这个倍数涨得很快。三倍变焦时是9，十倍变焦时是100，也就是说，照片只用了百分之一的像素来拼成。所以倍数很大的数码变焦看起来是模糊的。带有第二个长焦镜头的手机能避免这种损失：是镜头本身把景物拉近，所有像素都用上了。'
      ]
    ],
    so: [
      'The determinant of a matrix says how much the matrix multiplies areas. Stretch every length by 2 and areas grow by 4. Stretch by 3 and they grow by 9. A move that changes shapes but keeps areas has determinant 1.',
      '矩阵的行列式说的是，这个矩阵把面积变成多少倍。每个长度都拉长到2倍，面积就变成4倍。拉长到3倍，面积就变成9倍。一个改变形状却不改变面积的移动，行列式是1。'
    ],
    src: ['How digital zoom crops and enlarges the sensor picture', '数码变焦裁剪并放大传感器画面的做法']
  },
  {
    id: 'det-selfie',
    ch: 'det',
    who: ['The front camera of a phone', '手机的前置摄像头'],
    t: ['Why a selfie reads backwards', '自拍里的字为什么是反的'],
    where: ['On the preview screen of a front camera', '前置摄像头的预览画面上'],
    hook: [
      'Hold up a page of writing to the front camera of a phone, and on the screen every word runs backwards.',
      '把一页写着字的纸举到手机的前置摄像头前，屏幕上的每个字都是反着的。'
    ],
    s: [
      [
        'Point the front camera of a phone at yourself and raise your right hand. On the screen, the hand goes up on the right side, just as it would in a mirror. The phone has swapped left and right in the picture, because that is how people are used to seeing themselves. Any writing you hold up runs backwards.',
        '把手机的前置摄像头对着自己，举起右手。在屏幕上，这只手是在右边举起来的，和照镜子时一样。手机把画面的左右对调了，因为人们习惯这样看自己。这时你举起的任何文字，在屏幕上都是反着的。'
      ],
      [
        'The swap is a matrix that sends one step to the right to one step to the left and leaves the upward step alone. Its determinant is −1. The size 1 says that no area has grown or shrunk. The minus sign says something else: the picture has been turned over, like a sheet of paper seen from the back.',
        '这次对调是一个矩阵：它把向右的一步变成向左的一步，向上的一步保持不动。它的行列式是−1。大小是1，说明面积没有变大，也没有变小。负号说的是另一件事：画面被翻了个面，就像从背面去看一张纸。'
      ],
      [
        'No rotation can repair this. Turn mirror writing whichever way you like and it stays mirror writing, because a turn has determinant 1, and when moves follow one another their determinants multiply. One flip times any number of turns is still −1. Only a second flip gives −1 times −1, which is 1. Many camera apps flip the picture once more when they save it.',
        '怎么旋转也补救不了。镜像的反字不管怎么转，都还是反字。因为旋转的行列式是1，而几个移动接连去做时，它们的行列式要相乘。一次翻转乘上多少次旋转，结果还是−1。只有再翻转一次，才得到−1乘−1，也就是1。许多相机软件在保存照片时，做的正是再翻转一次。'
      ],
      [
        'One value of the determinant is worse than a minus sign. A shadow presses a solid shape flat onto the ground, and the same thing can be done to a flat picture: press it onto a single line. The area is then 0, and so is the determinant. Many different shapes cast the same shadow, so no move can bring the picture back.',
        '行列式还有一个值，比负号更糟。影子把一个立体的东西压扁在地面上。对一张平面的图，也可以做同样的事：把它压到一条线上。这时面积是0，行列式也是0。许多不同的形状会投下同样的影子，所以没有任何移动能把原来的图找回来。'
      ]
    ],
    so: [
      'The sign of the determinant tells whether a move turns the plane over. Plus keeps the picture readable, minus gives a mirror picture. A determinant of 0 means the picture has been pressed flat, and such a move cannot be undone.',
      '行列式的正负号说明一个移动有没有把平面翻面。正号时画面照常能读，负号时得到的是镜像。行列式是0，说明画面被压扁了，这样的移动没有办法撤销。'
    ],
    src: ['The mirrored preview of front cameras', '前置摄像头的镜像预览']
  },

  /* ---------- 6. sys ---------- */
  {
    id: 'sys-recipe',
    ch: 'sys',
    who: ['A cook with beans and rice', '只有豆子和米饭的厨师'],
    t: ['The meal that must hit two numbers', '一顿饭，两个指标'],
    where: ['In kitchens, feed mills and steel plants', '厨房、饲料厂和炼钢厂里'],
    hook: [
      'A cook must reach an exact amount of protein and an exact amount of energy, with nothing but beans and rice.',
      '一位厨师手边只有豆子和米饭，却要让蛋白质和能量都正好达到规定的量。'
    ],
    s: [
      [
        'A cook plans a meal from two foods. A scoop of beans gives 3 units of protein and 1 unit of energy. A scoop of rice gives 1 unit of protein and 2 of energy. The meal must contain exactly 9 units of protein and 8 of energy. How many scoops of each? Trying amounts one after another takes a while.',
        '一位厨师要用两种食物配一顿饭。一勺豆子有3份蛋白质和1份能量，一勺米饭有1份蛋白质和2份能量。这顿饭必须正好含有9份蛋白质和8份能量。两种食物各要几勺？一个数一个数地去试，要花不少时间。'
      ],
      [
        'Draw each food as an arrow: so far to the right for protein, so far up for energy. A scoop of beans is one arrow, a scoop of rice is another, and the meal is a point. The question becomes: how many bean arrows and how many rice arrows, laid end to end, land exactly on that point? Two of the first and three of the second do.',
        '把每种食物画成一个箭头：蛋白质有多少，就往右走多远；能量有多少，就往上走多远。一勺豆子是一个箭头，一勺米饭是另一个箭头，这顿饭是一个点。问题就变成：把几个豆子箭头和几个米饭箭头首尾相接，才能正好落在这个点上？答案是两个豆子箭头，三个米饭箭头。'
      ],
      [
        'There is a way that needs no guessing. Write the two conditions as two rows of numbers. Take three times the second row away from the first, and the beans vanish from it. What is left says that rice must be 3. Put that back and beans must be 2. Clearing one unknown at a time is called elimination, and it always works the same way.',
        '有一种办法不用猜。把两个条件写成两行数。从第一行里减去第二行的三倍，豆子就从这一行里消失了，剩下的部分说明米饭必须是3勺。把它代回去，豆子必须是2勺。这样一次消掉一个未知数的办法叫作消元法，每次的做法都一样。'
      ],
      [
        'Real mixing problems are the same question with more rows. A feed mill mixes many grains to reach the right amounts of protein, fat and fibre. A steel plant mixes scrap metals to reach an exact recipe for an alloy. A computer writes one row for each condition and clears the unknowns one by one, just as the cook did with two.',
        '真实的配料问题是同一个问题，只是行数更多。饲料厂把许多种谷物混在一起，让蛋白质、脂肪和纤维都达到合适的量。炼钢厂把各种废钢混在一起，配出成分精确的合金。计算机给每个条件写一行，再把未知数一个一个消掉，和这位厨师对付两个未知数时的做法一样。'
      ]
    ],
    so: [
      'A system of linear equations asks how much of each ingredient is needed to reach a target. Each equation is one condition. Elimination removes the unknowns one at a time until the answer can simply be read off.',
      '线性方程组问的是：每种原料各要多少，才能达到目标。每个方程是一个条件。消元法把未知数一个一个消掉，直到答案可以直接读出来。'
    ],
    src: ['Blending problems, a standard use of linear equations', '配料问题：线性方程组的常见用途']
  },
  {
    id: 'sys-scan',
    ch: 'sys',
    who: ['A CT scanner in a hospital', '医院里的CT扫描仪'],
    t: ['Seeing inside without cutting', '不动刀，就能看见里面'],
    where: ['In hospitals since the 1970s', '20世纪70年代以来的医院里'],
    hook: [
      'A CT scanner never looks inside the body directly: it measures from the outside and then solves a very large set of equations.',
      'CT扫描仪从不直接往身体里面看：它只在外面测量，然后去解一个非常大的方程组。'
    ],
    s: [
      [
        'A CT scanner sends a thin beam of X-rays through the body and measures how much comes out on the other side. Bone takes away a lot of the beam, soft tissue takes away a little. So each beam gives one number: the total loss along its whole path. It does not say where on the path the loss happened.',
        'CT扫描仪让一束很细的X射线穿过身体，再量一量有多少从另一边出来。骨头会吸收掉很多射线，软组织只吸收一点。所以每一束射线给出一个数：整条路径上一共损失了多少。它并不说明损失发生在路径的哪一段。'
      ],
      [
        'Think of a slice of the body as a grid of small cells, each with an unknown number that says how much it weakens a beam. A beam that crosses two cells reports the sum of their two numbers. That is one equation. A beam along another row or column gives another equation about other cells.',
        '把身体的一个切面想成一张由小格子组成的网，每个格子里有一个未知的数，表示它让射线减弱多少。一束射线穿过两个格子，报告的就是这两个数的和。这是一个方程。沿着另一行或另一列的射线，又给出一个关于另外几个格子的方程。'
      ],
      [
        'Even in a tiny grid of four cells, the beams along both rows and both columns are not enough. Two different fillings of the grid give exactly the same four sums, so the scanner could not tell them apart. One more beam along a diagonal settles it. A measurement only helps when it says something the others did not already say.',
        '哪怕是只有四个格子的小网，沿着两行和两列的射线也不够用。有两种不同的填法，得到的四个和完全一样，扫描仪分不清是哪一种。再加一束沿着对角线的射线，问题就解决了。一次测量，只有说出了别的测量没有说过的事，才算有用。'
      ],
      [
        'A real scanner turns around the patient and measures beams from hundreds of angles. One slice has many thousands of cells, so the computer solves a system with many thousands of unknowns, and the solution is the picture the doctor sees. The first scan of a patient was made in London in 1971.',
        '真正的扫描仪绕着病人转，从几百个角度发出射线来测量。一个切面有成千上万个格子，所以计算机要解一个有成千上万个未知数的方程组，解出来的结果就是医生看到的那张图像。第一次给病人做这种扫描，是1971年在伦敦。'
      ]
    ],
    so: [
      'Each measurement is one equation about the unknowns. Enough equations that really differ from one another pin down a single answer. Equations that only repeat what is already known leave many answers open, however many of them there are.',
      '每一次测量，都是关于未知数的一个方程。有足够多彼此确实不同的方程，才能确定唯一的答案。只是重复已知内容的方程，不管有多少个，都会留下许多种可能的答案。'
    ],
    src: ['How computed tomography rebuilds a slice from beam sums', '计算机断层扫描由射线总和重建切面的原理']
  },

  /* ---------- 7. dot ---------- */
  {
    id: 'dot-light',
    ch: 'dot',
    who: ['A wall in a video game', '游戏里的一面墙'],
    t: ['How a game lights a wall', '游戏怎样照亮一面墙'],
    where: ['In games, and on roofs with solar panels', '游戏里，还有装着太阳能板的屋顶上'],
    hook: [
      'A game decides how bright every surface should be with one small sum that is repeated millions of times a second.',
      '游戏靠一个小小的算式决定每个表面该有多亮，这个算式每秒钟要重复几百万次。'
    ],
    s: [
      [
        'The worlds in games are built from flat faces, mostly small triangles. A rock may have a few hundred of them, a character many thousands. Each face carries an arrow of length 1 that points straight out of it, away from the surface. The game also knows, for each face, the arrow of length 1 that points towards the lamp.',
        '游戏里的世界是用一个个平面拼成的，大多是小小的三角形。一块石头可能有几百个面，一个角色有成千上万个。每个面都带着一个长度为1的箭头，笔直地朝外，离开表面。对每个面，游戏还知道另一个长度为1的箭头：它指向光源。'
      ],
      [
        'To light a face, the game takes the dot product of those two arrows: it multiplies their matching numbers and adds the results. For two arrows of length 1, the answer says how far one reaches along the other. The game uses that number as the brightness of the face.',
        '要给一个面打光，游戏就算这两个箭头的点积：把位置对应的数相乘，再把结果加起来。对两个长度为1的箭头来说，得到的数说明一个箭头沿着另一个的方向走了多远。游戏就把这个数当作这个面的亮度。'
      ],
      [
        'When a face looks straight at the lamp, the two arrows agree and the answer is 1: full brightness. As the face turns away, the answer falls. Edge on to the light it is 0. Beyond that it is negative, which means the face looks away from the lamp, so the game paints it dark. Move the lamp and every face is worked out again.',
        '一个面正对着光源时，两个箭头方向一致，结果是1：最亮。面渐渐转开，结果就变小。侧面对着光时，结果是0。再转过去就是负数，说明这个面背对着光源，游戏就把它画成暗的。光源一动，每个面都要重新算一遍。'
      ],
      [
        'The same sum decides how much power a solar panel makes. The panel has its own arrow pointing straight out, and the sunlight has a direction. Their dot product gives the share of the sunlight the panel catches. A panel fixed on a roof gets the full amount only for a short time each day. A panel that turns with the sun keeps the number near 1.',
        '同一个算式也决定了太阳能板能发多少电。太阳能板有自己的箭头，笔直朝外；太阳光也有一个方向。两者的点积，就是这块板接住的阳光所占的比例。固定在屋顶上的板，每天只有很短的时间能接住全部阳光。跟着太阳转的板，能让这个数一直接近1。'
      ]
    ],
    so: [
      'The dot product of two arrows of length 1 measures how much they point the same way. It is 1 when they agree, 0 when they are at right angles and negative when they point apart. One number tells how directly light falls on a surface.',
      '两个长度为1的箭头的点积，量的是它们在多大程度上指向同一个方向。方向一致时是1，互相垂直时是0，方向相背时是负数。光照在一个面上有多正，用这一个数就回答了。'
    ],
    src: ['The cosine rule for diffuse lighting in computer graphics', '计算机图形学中漫反射光照的余弦法则']
  },
  {
    id: 'dot-search',
    ch: 'dot',
    who: ['Search by meaning', '按意思搜索'],
    t: ['When two sentences point the same way', '两句话指向同一个方向'],
    where: ['In search engines and AI assistants', '搜索引擎和AI助手里'],
    hook: [
      'Ask for a cheap place to sleep and a good search engine finds budget hotels, though the two phrases share no word.',
      '你搜便宜的住处，好的搜索引擎能找到经济型酒店，虽然这两种说法没有一个词相同。'
    ],
    s: [
      [
        'Old search programs looked for matching words. If you typed car, they could miss a page that only said automobile. Modern search works differently. A program trained on a huge amount of text turns each sentence into a long list of numbers, often several hundred of them or more. Such a list is an arrow in a space with that many directions.',
        '老式的搜索程序找的是相同的词。你输入汽车，它可能就找不到只写了轿车的网页。现在的搜索换了做法：一个读过海量文字的程序，把每句话变成一长串数，常常有几百个甚至更多。这样的一串数，就是一个有这么多个方向的空间里的箭头。'
      ],
      [
        'The training arranges the arrows so that texts with similar meanings point in similar directions. A sentence about cheap hotels and a sentence about low cost places to sleep end up pointing almost the same way. A sentence about football points somewhere quite different.',
        '经过训练，意思相近的文字，箭头的方向也相近。一句讲便宜酒店的话，和一句讲花钱少的住处的话，两个箭头几乎指向同一个方向。一句讲足球的话，箭头就指向很不一样的地方。'
      ],
      [
        'To compare two texts, the computer takes the dot product of their arrows: it multiplies the numbers in matching positions and adds everything up. After the lengths of the arrows are taken into account, the result lies between −1 and 1. Near 1 means almost the same direction. Near 0 means the two texts have little in common. This score is called cosine similarity.',
        '要比较两段文字，计算机就求它们箭头的点积：把位置相同的数两两相乘，再全部加起来。扣除箭头长度的影响以后，结果在−1和1之间。接近1，说明方向几乎相同；接近0，说明两段文字没什么关系。这个分数叫作余弦相似度。'
      ],
      [
        'When you ask a question, the system turns it into an arrow and looks for the stored texts whose arrows point most nearly the same way. Music apps and online shops use the same idea to suggest songs and products that are close to the ones you chose before.',
        '你提出一个问题时，系统先把它变成一个箭头，再去找那些箭头方向和它最接近的已存文字。音乐软件和购物网站也用同样的办法，推荐和你以前选过的东西相近的歌曲和商品。'
      ]
    ],
    so: [
      'The dot product measures how much two arrows point the same way. That one number is enough to compare any two things that can be written as lists of numbers, from two directions on a map to the meanings of two sentences.',
      '点积量的是两个箭头在多大程度上指向同一个方向。只要两样东西都能写成一串数，凭这一个数就能比较它们，不管是地图上的两个方向，还是两句话的意思。'
    ],
    src: ['How text embeddings and cosine similarity are used in search', '文本嵌入和余弦相似度在搜索中的用法']
  },

  /* ---------- 8. eig ---------- */
  {
    id: 'eig-sway',
    ch: 'eig',
    who: ['A tall building in the wind', '风中的一座高楼'],
    t: ['The two pure sways of a building', '一座楼的两种纯摆动'],
    where: ['In every tall building and long bridge', '每一座高楼和长桥里'],
    hook: [
      'Push a building and it wobbles in a tangled way, yet hidden inside that wobble are a few simple sways that never change their shape.',
      '推一下大楼，它会乱糟糟地晃起来，可是这种晃动里面藏着几种简单的摆动，它们的形状始终不变。'
    ],
    s: [
      [
        'Picture a building with two floors as two heavy slabs on springy columns. Give it a push and let go. The lower slab and the roof swing back and forth, but not in step: sometimes together, sometimes against each other. If you plot where both are at each moment as one point, the point draws a tangled curve.',
        '把一座两层的楼想成两块很重的楼板，架在有弹性的柱子上。推它一下，再松手。下面的楼板和屋顶来回摆动，却并不合拍：有时同向，有时反向。如果把两层在每一刻的位置合起来画成一个点，这个点会画出一条乱糟糟的曲线。'
      ],
      [
        'Now start the building in a special way: the roof pushed 1.62 times as far as the floor below, both to the same side. This time the motion is simple. Both slabs swing together, and the shape of the sway never changes. It only grows and shrinks. The reason is that the pull of the columns on this shape is the same shape again, only scaled.',
        '现在换一种特别的方式让它动起来：把屋顶推出的距离定为下面一层的1.62倍，两层朝同一边。这一次的运动很简单：两块楼板一起摆动，摆动的形状始终不变，只是伸长和缩短。原因在于，柱子的弹力对这个形状的拉扯，本身也是这个形状，只是按比例放大或缩小了。'
      ],
      [
        'The columns act like a matrix: put in how far each slab has moved, and out comes the pull on each slab. A shape that the matrix only scales is an eigenvector. This building has a second one, with the slabs moving against each other, and it swings about 2.6 times faster. Every tangled wobble is a mix of these two pure sways.',
        '柱子的弹力就像一个矩阵：放进去的是每块楼板移动了多远，出来的是每块楼板受到多大的拉力。只被矩阵按比例缩放的形状，就是特征向量。这座楼还有第二个特征向量：两块楼板反向运动，摆动得快了大约2.6倍。每一种乱糟糟的晃动，都是这两种纯摆动混合出来的。'
      ],
      [
        'Engineers work these shapes out before anything is built, because a push that keeps time with a pure sway makes it grow. A footbridge in London swayed under the steps of the crowd on its opening day in 2000 and was closed until dampers were fitted. The tower Taipei 101 carries a steel ball of 660 tonnes near its top that swings against the sway.',
        '工程师在动工之前就要算出这些形状，因为如果推力的节奏和某种纯摆动合拍，这种摆动就会越来越大。伦敦的一座步行桥在2000年开放当天，就随着人群的脚步左右摇晃起来，只好关闭，装上阻尼器以后才重新开放。台北101大楼的顶部附近吊着一个660吨重的钢球，它总是迎着大楼的摆动反向摆过去。'
      ]
    ],
    so: [
      'An eigenvector is a shape that a matrix does not bend, only scales. For a building these shapes are its pure sways, and every other motion is a mix of them. Find the eigenvectors and a tangled problem falls apart into simple ones.',
      '特征向量是矩阵不会弄弯、只会缩放的形状。对一座楼来说，这些形状就是它的纯摆动，其他任何运动都是它们的混合。找到了特征向量，一个乱糟糟的问题就拆成了几个简单的问题。'
    ],
    src: ['Vibration modes in structural engineering', '结构工程中的振动模态']
  },
  {
    id: 'eig-pagerank',
    ch: 'eig',
    who: ['Larry Page and Sergey Brin', '佩奇与布林'],
    t: ['The surfer who never stops clicking', '永远在点链接的人'],
    where: ['Stanford University, 1998', '斯坦福大学，1998年'],
    hook: [
      'Two students ranked the pages of the web by imagining one person who clicks on links for ever.',
      '两个学生想象有一个人永远不停地点链接，用这个办法给网页排了名次。'
    ],
    s: [
      [
        'In the 1990s the web was growing fast, and finding the best page was hard. Many search engines judged a page mainly by the words on it, so a page could rise just by repeating a word many times. Larry Page and Sergey Brin, two graduate students at Stanford University, tried another idea: use the links between pages.',
        '20世纪90年代，网页越来越多，要找到最好的那一个很难。很多搜索引擎主要看网页上有哪些词，所以一个网页只要把某个词重复很多遍，排名就能上去。斯坦福大学的两名研究生佩奇和布林换了一个思路：利用网页之间的链接。'
      ],
      [
        'Imagine a person who surfs the web with no aim. On each page this surfer clicks one of the links at random, and now and then jumps to a completely random page. After a very long time, some pages have been visited far more often than others. Pages with links from many places, above all from pages that are often visited themselves, collect the most visits.',
        '设想有一个人漫无目的地上网。在每个网页上，他随便点一个链接，偶尔也会直接跳到一个完全随机的网页。过了很长很长时间，有些网页被访问的次数远远多于别的网页。有很多地方链接过来的网页，特别是那些本身常被访问的网页链接过来的，得到的访问最多。'
      ],
      [
        'Write all the links into one enormous table, with a row and a column for every page. One click by the surfer is one multiplication by this matrix. Repeat it many times and the share of time spent on each page stops changing. That steady list of shares is an eigenvector of the matrix. Its eigenvalue is 1: the move leaves it exactly as it is.',
        '把所有链接写进一张巨大的表，每个网页占一行、一列。这个人每点一次，就相当于用这个矩阵乘一次。乘了很多次以后，他花在每个网页上的时间比例不再变化。这一串稳定的比例，就是这个矩阵的一个特征向量。它的特征值是1：矩阵作用上去，它一点也不变。'
      ],
      [
        'Page and Brin called the result PageRank and described it in 1998. In September of that year they founded Google. Their search engine ranked many millions of pages in this way, and the web has grown to billions of pages since then.',
        '佩奇和布林把这个结果叫作PageRank，中文常译作网页排名，并在1998年把它写了出来。同年9月，他们创办了谷歌。他们的搜索引擎用这个办法给数以千万计的网页排了名次，此后网页的数量又增长到了几十亿。'
      ]
    ],
    so: [
      'Most lists of numbers change when a matrix acts on them. A special one does not change its direction at all. That is an eigenvector, and when the same move is repeated long enough, everything settles onto it. Here it says which pages matter.',
      '大多数的一串数被矩阵作用以后都会变。但有一串特殊的数，方向完全不变，这就是特征向量。同一个变换重复得足够多，一切都会落到它上面。在这里，它说出了哪些网页重要。'
    ],
    src: ['Brin and Page, The Anatomy of a Large-Scale Hypertextual Web Search Engine, 1998', '布林与佩奇1998年的论文《大规模超文本网络搜索引擎的剖析》']
  },

  /* ---------- 9. basis ---------- */
  {
    id: 'basis-city',
    ch: 'basis',
    who: ['The street grid of Manhattan', '曼哈顿的街道网'],
    t: ['Uptown is not north', '上城并不在正北'],
    where: ['New York, on a grid planned in 1811', '纽约，1811年规划的路网上'],
    hook: [
      'In Manhattan people say uptown and crosstown, and those two directions are not the north and east of a compass.',
      '在曼哈顿，人们指路时说的是上城方向和横穿方向，这两个方向并不是指南针上的北和东。'
    ],
    s: [
      [
        'Most of Manhattan is a grid of straight streets, planned in 1811. People there give directions along the grid: so many blocks uptown, so many blocks across. Visitors often take uptown to mean north. It does not. The whole grid follows the long shape of the island and is turned about 29 degrees away from true north.',
        '曼哈顿的大部分地方是一张笔直的路网，是1811年规划的。那里的人指路时顺着路网说：往上城走几个街区，再横着走几个街区。外地人常以为上城就是正北。其实不是。整张路网顺着这座岛狭长的形状铺开，和正北方向偏了大约29度。'
      ],
      [
        'So every street corner can be described in two ways. A map app thinks with a compass: this corner is 326 metres east and 94 metres north of you. A New Yorker says: three blocks uptown and one block across. The numbers are completely different, yet both descriptions lead to the same corner.',
        '所以每个路口都有两种说法。地图软件按东南西北来想：这个路口在你东边326米，北边94米。纽约人会说：往上城走三个街区，再横着走一个街区。两组数字完全不同，指的却是同一个路口。'
      ],
      [
        'Each description rests on two basic arrows, called a basis. The compass uses one metre east and one metre north. The grid uses one block uptown and one block across, and these two are not even the same length: a block across is about three times as long. A matrix with the grid arrows as its columns turns street numbers into compass numbers.',
        '每一种说法都靠两个基本的箭头，它们合起来叫作一组基。东南西北用的是向东一米和向北一米。路网用的是往上城一个街区和横向一个街区，这两个箭头连长度都不一样：横向的街区大约有三倍长。把路网的两个箭头作为两列写成一个矩阵，它就能把街区的数换成东和北的数。'
      ],
      [
        'Neither description is the true one. The place stays where it is, and only the numbers that name it change with the basis. A good choice makes a problem easy. For a walk in Manhattan the grid is the better basis: count the blocks. For a satellite that must find your phone, the compass is the better one.',
        '没有哪一种说法才是真的。地方还在原处，变的只是用来称呼它的数字，数字跟着基一起变。基选得好，问题就容易。在曼哈顿走路，路网是更好的基：数街区就行。对一颗要找到你手机的卫星来说，东南西北才是更好的基。'
      ]
    ],
    so: [
      'Coordinates are not the place itself. They say how much of each basis arrow is needed to reach it. Change the basis and the same place gets new numbers, and a matrix carries one set of numbers over to the other.',
      '坐标并不是地方本身。它说的是：要到达那里，每个基箭头各要用多少。换一组基，同一个地方就有了新的数字，而一个矩阵能把一组数字换算成另一组。'
    ],
    src: ['The 1811 plan for the streets of New York', '1811年的纽约街道规划']
  },
  {
    id: 'basis-jpeg',
    ch: 'basis',
    who: ['A JPEG photo', '一张JPEG照片'],
    t: ['Why a photo file is so small', '照片文件为什么这么小'],
    where: ['In almost every photo since 1992', '1992年以来几乎每张照片里'],
    hook: [
      'A photo from your phone would fill many times more space if it were stored pixel by pixel.',
      '手机拍的照片如果一个像素一个像素地存，占的空间要大上好多倍。'
    ],
    s: [
      [
        'A photo with twelve million pixels needs three numbers for each pixel. Stored plainly, that is 36 million numbers. Yet the file on your phone is many times smaller. Most photos are saved in a format called JPEG, named after the Joint Photographic Experts Group, whose standard was published in 1992.',
        '一张一千二百万像素的照片，每个像素要用三个数。老老实实地存，就是三千六百万个数。可是手机里的文件比这小很多倍。大多数照片用的是一种叫JPEG的格式，这个名字来自联合图像专家组，他们的标准在1992年发布。'
      ],
      [
        'JPEG cuts the picture into small blocks of 8 by 8 pixels, so there are 64 numbers for each block. The usual way to describe a block is pixel by pixel: how bright the first one is, then the second, and so on. JPEG describes the same block in another way, as a mix of 64 fixed wave patterns.',
        'JPEG把照片切成一个个8乘8像素的小块，每块有64个数。描述一个小块，通常的办法是一个像素一个像素地说：第一个有多亮，第二个有多亮，依此类推。JPEG换了一种说法来描述同一个小块：把它看成64种固定的波纹图案混合在一起。'
      ],
      [
        'The first pattern is flat. The next ones change slowly from side to side or from top to bottom. The last ones change quickly, like a tiny chessboard. Any block can be written exactly as so much of each pattern. The block is the same as before. Only the way of measuring it has changed.',
        '第一种图案是平的。接下来的几种从左到右或从上到下缓缓变化。最后几种变化得很快，像一张极小的棋盘。任何一个小块都可以准确地写成：每种图案各取多少。小块还是原来那个小块，变的只是量它的方式。'
      ],
      [
        'In the new description something useful happens. Most blocks in a photo are smooth: a piece of sky, a cheek, a wall. So the slow patterns get large numbers and the quick ones get numbers close to zero. JPEG stores those small numbers roughly or drops them. The eye hardly sees the difference, and the file becomes much smaller.',
        '换了描述方式以后，好事就来了。照片里大多数小块都很平滑：一片天空，一块脸颊，一面墙。所以变化慢的图案对应的数很大，变化快的图案对应的数接近零。JPEG把这些很小的数存得很粗略，或者干脆扔掉。眼睛几乎看不出差别，文件却小了很多。'
      ]
    ],
    so: [
      'The pixels and the wave patterns are two bases for the same block. In the pixel basis all 64 numbers matter. In the wave basis most of them are nearly zero. Choosing the right basis turned a hard problem, making files small, into an easy one.',
      '像素和波纹图案，是描述同一个小块的两组基。用像素这组基，64个数个个都重要。用波纹这组基，大部分数都接近零。选对了基，把文件变小这个难题就变得容易了。'
    ],
    src: ['The JPEG standard, ITU-T Recommendation T.81, 1992', 'JPEG标准（ITU-T T.81建议书，1992年）']
  }
];
if (typeof module !== 'undefined') module.exports = LA_STORIES;
