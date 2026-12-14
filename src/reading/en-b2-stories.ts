// Stage D4b: English B2 stories (original texts written for Dil Köprüsü). "The Viral Video", chapter 1 is the sample
// the teacher approved for D4b; keep it as it is.
import type { SourceStory } from './reading-types.ts';

export const EN_B2_STORIES: SourceStory[] = [
  {
    id: 'en-b2-viral-video',
    level: 'B2',
    title: 'The Viral Video',
    summary: 'Baran’ın babaannesiyle çektiği yemek videosu bir gecede yayılıyor.',
    chapters: [
      {
        title: 'Forty Thousand Views',
        paragraphs: [
          'Baran had been filming his grandmother in the kitchen for months before anyone [[noticed]]. It started as a joke: she was making her famous lentil soup, and he wanted to show his cousins in Germany how she measured everything [[by eye]]. He [[edited]] the clip, added [[subtitles]] in English and Turkish, and posted it on a Sunday night without thinking much about it.',
          'By Monday lunchtime, the video had been watched forty thousand times. His phone wouldn’t stop [[buzzing]]. People from Brazil, Japan and Canada were asking for the recipe, and a food [[blogger]] had shared it with the comment, “This woman is a national [[treasure]].” Baran’s classmates kept showing him the numbers as if he didn’t already know.',
          'When he got home, his grandmother was sitting at the kitchen table, looking [[puzzled]]. “A neighbour told me I’m famous on the internet,” she said. “Is that true? And why didn’t you ask me first?” Baran opened his mouth to answer, but he [[realised]] he didn’t have a good [[reply]].',
        ],
        glosses: {
          noticed: { word: 'notice', tr: 'fark etmek', pos: 'fiil' },
          'by eye': { tr: 'göz kararı', pos: 'kalıp' },
          edited: { word: 'edit', tr: '(video, yazı) düzenlemek', pos: 'fiil' },
          subtitles: { word: 'subtitle', tr: 'altyazı', pos: 'isim', note: 'çoğulu: subtitles' },
          buzzing: { word: 'buzz', tr: '(telefon) titreyip ses çıkarmak', pos: 'fiil' },
          blogger: { tr: 'blog yazarı', pos: 'isim' },
          treasure: { tr: 'hazine', pos: 'isim' },
          puzzled: { tr: 'şaşkın, kafası karışmış', pos: 'sıfat' },
          realised: { word: 'realise', tr: 'farkına varmak, anlamak', pos: 'fiil', note: 'İngiliz yazımı; Amerikan yazımı realize' },
          reply: { tr: 'cevap, yanıt', pos: 'isim' },
        },
        questions: [
          {
            prompt: 'Why did Baran make the video in the first place?',
            options: ['To show his cousins how his grandmother cooks', 'To win a cooking competition', 'To become famous online', 'To sell the soup recipe'],
            explanation: 'Baran, Almanya’daki kuzenlerine babaannesinin her şeyi göz kararı nasıl ölçtüğünü göstermek istiyordu (he wanted to show his cousins in Germany…). Ünlü olmak aklında yoktu: videoyu “without thinking much about it” paylaştı.',
          },
          {
            prompt: 'What seems to upset his grandmother?',
            options: ['He posted the video without asking her.', 'The video had no subtitles.', 'Someone copied her recipe.', 'The neighbours complained about her.'],
            explanation: 'Babaannesi “Why didn’t you ask me first?” diye soruyor: onu rahatsız eden, videonun kendisine sorulmadan paylaşılması.',
          },
        ],
      },
      {
        title: 'The Comments',
        paragraphs: [
          'Baran [[apologised]] that evening, and his grandmother [[forgave]] him [[on one condition]]: from now on, nothing would be posted without her [[permission]]. To his surprise, she even agreed to make a second video. “If people want to learn, I’ll teach them,” she said. “But I’ll choose the dish.”',
          'The second video, about stuffed vine leaves, was even more successful. Within a week, the account had gained twenty thousand [[followers]]. Most of the comments were warm and [[grateful]], but not all of them. Some people [[accused]] Baran of using his grandmother to make money. Others made [[cruel]] jokes about her accent and her old hands. One user [[claimed]] that the recipe was wrong and that “real” vine leaves were never cooked like that.',
          'Baran spent hours reading the comments at night, replying to some and deleting others. He was [[exhausted]]. When his grandmother asked why he looked so tired, he [[hesitated]], then showed her the worst ones. She read them slowly through her glasses. “These people have never met me,” she said finally. “Why should their opinions [[matter]] to you more than mine?”',
        ],
        glosses: {
          apologised: { word: 'apologise', tr: 'özür dilemek', pos: 'fiil', note: 'Amerikan yazımı apologize' },
          forgave: { word: 'forgive', tr: 'affetmek', pos: 'fiil', note: 'düzensiz: forgive – forgave – forgiven' },
          'on one condition': { tr: 'bir şartla', pos: 'kalıp' },
          permission: { tr: 'izin', pos: 'isim' },
          followers: { word: 'follower', tr: 'takipçi', pos: 'isim', note: 'çoğulu: followers' },
          grateful: { tr: 'minnettar', pos: 'sıfat' },
          accused: { word: 'accuse', tr: 'suçlamak', pos: 'fiil', note: 'accuse someone of doing something' },
          cruel: { tr: 'acımasız, zalim', pos: 'sıfat' },
          claimed: { word: 'claim', tr: 'iddia etmek', pos: 'fiil' },
          exhausted: { tr: 'bitkin, çok yorgun', pos: 'sıfat' },
          hesitated: { word: 'hesitate', tr: 'tereddüt etmek, duraksamak', pos: 'fiil' },
          matter: { tr: 'önemli olmak', pos: 'fiil', note: 'It doesn’t matter: önemli değil' },
        },
        questions: [
          {
            prompt: 'What condition did the grandmother set?',
            options: ['Nothing could be posted without her permission.', 'Baran had to delete the first video.', 'She would only cook desserts.', 'Baran had to stop reading the comments.'],
            explanation: '“On one condition: from now on, nothing would be posted without her permission” – bundan sonra onun izni olmadan hiçbir şey paylaşılmayacak.',
          },
          {
            prompt: 'What did some users accuse Baran of?',
            options: ['Using his grandmother to make money', 'Stealing the recipe from a restaurant', 'Making fun of his grandmother’s accent', 'Deleting all the comments'],
            explanation: '“Some people accused Baran of using his grandmother to make money.” Aksanıyla dalga geçenler başka kullanıcılardı; Baran’ı bununla suçlayan olmadı.',
          },
        ],
      },
      {
        title: 'Choosing What to Share',
        paragraphs: [
          'A month later, a television company [[contacted]] Baran. They wanted his grandmother to [[appear]] on a morning cooking show, and they were [[willing]] to pay well. Baran was [[thrilled]]. He imagined her on screen in front of millions of [[viewers]], maybe even with her own cookbook one day. But when he told her about it, she didn’t say anything for a long time.',
          '“I enjoyed making the videos with you,” she said at last. “But I’m eighty-one. I don’t want strangers [[recognising]] me at the market, and I don’t want to spend my mornings in a studio. [[I’d rather]] spend them with you.” Baran felt [[disappointed]], but he also understood. He realised that the videos had become more important to him than to her.',
          'In the end, they [[turned down]] the offer. Baran posted a short message explaining that his grandmother was [[taking a break]]. Thousands of followers wrote kind replies, and some of them said they had started cooking with their own grandparents. Months later, the account still existed, but Baran only posted when his grandmother wanted to. “[[Fame]] is like salt,” she told him once. “A little makes everything better. Too much [[ruins]] the dish.”',
        ],
        glosses: {
          contacted: { word: 'contact', tr: 'iletişime geçmek, ulaşmak', pos: 'fiil' },
          appear: { tr: '(programa, ekrana) çıkmak, görünmek', pos: 'fiil' },
          willing: { tr: 'istekli, hazır', pos: 'sıfat', note: 'be willing to do: yapmaya razı olmak' },
          thrilled: { tr: 'çok heyecanlı ve mutlu', pos: 'sıfat' },
          viewers: { word: 'viewer', tr: 'izleyici', pos: 'isim', note: 'çoğulu: viewers' },
          recognising: { word: 'recognise', tr: 'tanımak (görünce)', pos: 'fiil', note: 'Amerikan yazımı recognize' },
          'I’d rather': { word: 'would rather', tr: 'tercih ederim, -mayı yeğlerim', pos: 'kalıp', note: 'hikâyede: I’d rather (= I would rather)' },
          disappointed: { tr: 'hayal kırıklığına uğramış', pos: 'sıfat' },
          'turned down': { word: 'turn down', tr: '(bir teklifi) reddetmek', pos: 'kalıp' },
          'taking a break': { word: 'take a break', tr: 'ara vermek, mola vermek', pos: 'kalıp' },
          Fame: { word: 'fame', tr: 'ün, şöhret', pos: 'isim' },
          ruins: { word: 'ruin', tr: 'mahvetmek, bozmak', pos: 'fiil' },
        },
        questions: [
          {
            prompt: 'Why didn’t the grandmother want to go on the TV show?',
            options: ['She wanted a quiet life and time with Baran.', 'The TV company would not pay her.', 'She was still angry about the comments.', 'She thought the show’s recipes were bad.'],
            explanation: 'Babaanne yabancıların onu pazarda tanımasını istemiyor ve sabahlarını stüdyoda değil Baran’la geçirmeyi tercih ediyor (I’d rather spend them with you). Şirket iyi para vermeye razıydı (willing to pay well).',
          },
          {
            prompt: 'What does the grandmother mean by “Fame is like salt”?',
            options: ['A little fame is good, but too much is harmful.', 'Famous people should cook more often.', 'Salt is the secret of all her recipes.', 'Fame never lasts very long.'],
            explanation: 'Tuz gibi: “A little makes everything better. Too much ruins the dish.” Biraz ün iyidir, fazlası her şeyi bozar.',
          },
        ],
      },
    ],
  },
  {
    id: 'en-b2-debate',
    level: 'B2',
    title: 'The Debate',
    summary: 'Ece okul münazarasında katılmadığı görüşü savunmak zorunda kalıyor.',
    chapters: [
      {
        title: 'The Wrong Side',
        paragraphs: [
          'Ece had been [[looking forward to]] the inter-school [[debate]] for weeks. The [[motion]] was “Homework should be [[banned]] in secondary schools,” and she had already prepared three strong [[arguments]] [[in favour of]] it. After all, she had been [[complaining]] about homework since she was ten.',
          'On Monday, however, Mr Arslan, the debate coach, announced the teams. “Ece, you’ll be speaking for the [[opposition]],” he said. She stared at him. “But I agree with the motion!” she [[protested]]. “I know,” he replied calmly. “That’s exactly why I’ve put you on the other side. A good debater has to understand both sides of an argument, not just the one she likes.”',
          'That night, Ece sat at her desk feeling [[frustrated]]. How was she supposed to [[defend]] something she didn’t believe in? She wrote “Why homework is useful” at the top of a page and stared at it for twenty minutes. Then, [[reluctantly]], she opened her laptop and began to read.',
        ],
        glosses: {
          'looking forward to': { word: 'look forward to', tr: 'dört gözle beklemek', pos: 'kalıp', note: 'to’dan sonra isim ya da -ing gelir' },
          debate: { tr: 'münazara, tartışma', pos: 'isim' },
          motion: { tr: '(münazarada) tartışılan önerge, konu', pos: 'isim' },
          banned: { word: 'ban', tr: 'yasaklamak', pos: 'fiil' },
          arguments: { word: 'argument', tr: 'argüman, gerekçe', pos: 'isim', note: 'başka anlamı: tartışma, kavga' },
          'in favour of': { tr: '-in lehine, -den yana', pos: 'kalıp' },
          complaining: { word: 'complain', tr: 'şikâyet etmek', pos: 'fiil' },
          opposition: { tr: 'karşı taraf, muhalefet', pos: 'isim' },
          protested: { word: 'protest', tr: 'itiraz etmek, karşı çıkmak', pos: 'fiil' },
          frustrated: { tr: 'bunalmış, sinirli (bir şey yolunda gitmediği için)', pos: 'sıfat' },
          defend: { tr: 'savunmak', pos: 'fiil' },
          reluctantly: { tr: 'isteksizce, gönülsüzce', pos: 'zarf' },
        },
        questions: [
          {
            prompt: 'Why did Mr Arslan put Ece on the opposition team?',
            options: ['He wanted her to understand both sides of an argument.', 'She had asked to change teams.', 'The other team was already full.', 'She disagreed with the motion.'],
            explanation: 'Öğretmen “A good debater has to understand both sides of an argument” diyor. Ece önergeye karşı değildi; tam tersine katılıyordu (But I agree with the motion!).',
          },
          {
            prompt: 'How did Ece feel about her task that night?',
            options: ['Frustrated and unwilling', 'Excited and confident', 'Bored but calm', 'Proud of her coach'],
            explanation: 'Metinde “feeling frustrated” ve “reluctantly” geçiyor: Ece bunalmıştı ve araştırmaya isteksizce başladı.',
          },
        ],
      },
      {
        title: 'Doing the Research',
        paragraphs: [
          'To her surprise, the research was more interesting than she had expected. She found [[studies]] [[suggesting]] that short, regular homework helps students remember what they have learned in class. One teacher she [[interviewed]] argued that homework, when it was [[well designed]], taught students to plan their own time. Her grandfather told her that he had [[left school]] at twelve and wished someone had given him homework.',
          'But Ece also found [[evidence]] for the other side, and she realised that the question was not as simple as she had thought. The problem wasn’t homework itself, but too much of it, or homework that simply repeated the lesson. She began to [[reconsider]] her own opinion. Maybe she had never hated homework; maybe she had hated [[pointless]] homework.',
          'Her teammates, Mert and Defne, were [[impressed]] by her notes. “If you’d been on the other team, we would have lost,” Defne joked. They spent the weekend [[rehearsing]]. Ece would speak last, [[summarising]] their case and answering the other team’s strongest points.',
        ],
        glosses: {
          studies: { word: 'study', tr: 'araştırma, bilimsel çalışma', pos: 'isim', note: 'çoğulu: studies' },
          suggesting: { word: 'suggest', tr: '(bir araştırma) göstermek, öne sürmek', pos: 'fiil' },
          interviewed: { word: 'interview', tr: 'görüşme yapmak, röportaj yapmak', pos: 'fiil' },
          'well designed': { tr: 'iyi tasarlanmış', pos: 'kalıp' },
          'left school': { word: 'leave school', tr: 'okuldan ayrılmak, okulu bırakmak', pos: 'kalıp' },
          evidence: { tr: 'kanıt', pos: 'isim', note: 'sayılamaz: an evidence denmez' },
          reconsider: { tr: 'yeniden düşünmek, tekrar gözden geçirmek', pos: 'fiil' },
          pointless: { tr: 'anlamsız, boşuna', pos: 'sıfat' },
          impressed: { tr: 'etkilenmiş, beğenmiş', pos: 'sıfat' },
          rehearsing: { word: 'rehearse', tr: 'prova yapmak', pos: 'fiil' },
          summarising: { word: 'summarise', tr: 'özetlemek', pos: 'fiil', note: 'Amerikan yazımı summarize' },
        },
        questions: [
          {
            prompt: 'What did Ece realise during her research?',
            options: ['The real problem is too much or pointless homework.', 'Homework should be banned completely.', 'Teachers never give useful homework.', 'Her grandfather had too much homework.'],
            explanation: '“The problem wasn’t homework itself, but too much of it, or homework that simply repeated the lesson.” Sorun ödevin kendisi değil, fazlası ya da anlamsız olanı. Dedesi ise hiç ödev almamıştı.',
          },
          {
            prompt: 'What would Ece do in the debate?',
            options: ['Speak last and sum up her team’s case', 'Speak first and explain the motion', 'Only take notes for her team', 'Ask the judges questions'],
            explanation: '“Ece would speak last, summarising their case”: en son konuşacak, takımının savunmasını özetleyip karşı takımın en güçlü noktalarına cevap verecekti.',
          },
        ],
      },
      {
        title: 'The Final Round',
        paragraphs: [
          'The final was [[held]] in the school hall in front of three judges and nearly two hundred students. The other team spoke [[confidently]]. Their best speaker, a tall boy called Ozan, claimed that homework was a [[waste of time]] and that students needed rest more than worksheets. Many students in the [[audience]] [[cheered]].',
          'When it was Ece’s turn, her hands were [[shaking]]. She began by admitting that she had once agreed with Ozan. “Two weeks ago, I would have been standing where he is standing,” she said. The hall went quiet. Then she explained what she had found: that the [[opposite]] of too much homework was not no homework, but better homework. She [[acknowledged]] the other team’s best points one by one and showed why they did not [[prove]] that homework should be banned.',
          'Ece’s team lost [[by one point]]. She was disappointed for a moment, but then one of the judges came over to her. “Your speech was the most honest one today,” she said. “Changing your mind when you see new evidence isn’t a [[weakness]]. It’s the whole point of debating.” On the bus home, Ece realised she was already looking forward to next year’s motion, [[whichever]] side she got.',
        ],
        glosses: {
          held: { word: 'hold', tr: '(bir etkinlik) düzenlemek, yapmak', pos: 'fiil', note: 'hikâyede: was held (düzenlendi)' },
          confidently: { tr: 'kendinden emin bir şekilde', pos: 'zarf' },
          'waste of time': { tr: 'zaman kaybı', pos: 'kalıp' },
          audience: { tr: 'seyirci, dinleyici', pos: 'isim' },
          cheered: { word: 'cheer', tr: 'alkışlayıp bağırmak, tezahürat yapmak', pos: 'fiil' },
          shaking: { word: 'shake', tr: 'titremek', pos: 'fiil' },
          opposite: { tr: 'zıt, karşıt (the opposite of: -in tersi)', pos: 'isim' },
          acknowledged: { word: 'acknowledge', tr: 'kabul etmek, hakkını vermek', pos: 'fiil' },
          prove: { tr: 'kanıtlamak', pos: 'fiil' },
          'by one point': { tr: 'bir puan farkla', pos: 'kalıp' },
          weakness: { tr: 'zayıflık, zaaf', pos: 'isim' },
          whichever: { tr: 'hangisi olursa olsun', pos: 'kalıp' },
        },
        questions: [
          {
            prompt: 'How did Ece begin her speech?',
            options: ['By admitting she had once agreed with the other team', 'By telling a joke about homework', 'By attacking Ozan personally', 'By reading from a worksheet'],
            explanation: '“She began by admitting that she had once agreed with Ozan”: konuşmasına, bir zamanlar Ozan’la aynı fikirde olduğunu itiraf ederek başladı.',
          },
          {
            prompt: 'Why did the judge praise Ece?',
            options: ['She was honest about changing her mind.', 'Her team won the debate.', 'She spoke louder than Ozan.', 'Her speech was the longest.'],
            explanation: 'Jüri üyesi “Your speech was the most honest one today” diyor ve yeni kanıt görünce fikir değiştirmenin zayıflık olmadığını söylüyor. Ece’nin takımı kazanmadı: bir puan farkla kaybetti.',
          },
        ],
      },
    ],
  },
];
