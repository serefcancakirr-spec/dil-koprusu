// Stage E2: two more English A1 stories (original texts written for Dil Köprüsü). "A Day at the Market", chapter 1
// "An Early Start" is the sample the teacher approved; keep it as it is. No word glossed in an earlier A1 story is glossed again.
import type { SourceStory } from './reading-types.ts';

export const EN_A1_STORIES_MORE: SourceStory[] = [
  {
    id: 'en-a1-market',
    level: 'A1',
    title: 'A Day at the Market',
    summary: 'Mert pazar günü annesine pazar tezgâhında yardım ediyor.',
    chapters: [
      {
        title: 'An Early Start',
        paragraphs: [
          'It is Sunday morning, and it is only six o’clock. Mert’s mother [[wakes]] him up. “Come on, Mert! The [[market]] opens at seven.” Mert is tired, but he [[gets dressed]] [[quickly]]. His mother has got a small [[stall]] at the Sunday market. She [[sells]] fruit and vegetables from their garden.',
          'They put the boxes in the car: tomatoes, [[peppers]], [[cucumbers]] and big red apples. At the market, Mert writes the [[prices]] on small cards. The first [[customer]] is an old man with a [[basket]]. “Good morning!” Mert says with a big smile.',
        ],
        glosses: {
          wakes: { word: 'wake up', tr: 'uyandırmak, uyanmak', pos: 'fiil', note: 'wake somebody up: birini uyandırmak' },
          market: { tr: 'pazar, çarşı', pos: 'isim' },
          'gets dressed': { word: 'get dressed', tr: 'giyinmek', pos: 'kalıp' },
          quickly: { tr: 'hızlıca, çabucak', pos: 'zarf' },
          stall: { tr: 'tezgâh (pazarda)', pos: 'isim' },
          sells: { word: 'sell', tr: 'satmak', pos: 'fiil' },
          peppers: { word: 'pepper', tr: 'biber', pos: 'isim' },
          cucumbers: { word: 'cucumber', tr: 'salatalık', pos: 'isim' },
          prices: { word: 'price', tr: 'fiyat', pos: 'isim' },
          customer: { tr: 'müşteri', pos: 'isim' },
          basket: { tr: 'sepet', pos: 'isim' },
        },
        questions: [
          { prompt: 'What time does the market open?', options: ['At seven o’clock', 'At six o’clock', 'At eight o’clock', 'At twelve o’clock'],
            explanation: 'Annesi “The market opens at seven” diyor: pazar saat yedide açılıyor. Saat altı, Mert’in uyandığı saat.' },
          { prompt: 'What does Mert do at the market?', options: ['He writes the prices on small cards.', 'He drives the car.', 'He buys apples for his mother.', 'He sells the basket to an old man.'],
            explanation: 'Metinde “Mert writes the prices on small cards” deniyor: fiyatları küçük kartlara yazıyor.' },
        ],
      },
      {
        title: 'The Wrong Change',
        paragraphs: [
          'Many people come to the stall. A woman [[buys]] two kilos of apples. She gives Mert a hundred lira [[note]]. Mert [[counts]] the money and gives her the [[change]]. The woman says “Thank you” and walks away.',
          'An hour later, Mert’s mother opens the [[money box]]. “That’s strange. There is too much money here,” she says. Mert thinks for a moment. Oh no! The woman [[paid]] one hundred lira, but he gave her change for fifty! He [[looks around]]. The woman is at the cheese stall. Mert runs to her. “[[Excuse me]]! This is your money.” The woman smiles. “Thank you. You are very [[honest]].”',
        ],
        glosses: {
          buys: { word: 'buy', tr: 'satın almak', pos: 'fiil' },
          note: { tr: 'kâğıt para, banknot', pos: 'isim', note: 'başka anlamı: not' },
          counts: { word: 'count', tr: 'saymak', pos: 'fiil' },
          change: { tr: 'para üstü', pos: 'isim', note: 'fiil olarak: değiştirmek' },
          'money box': { tr: 'para kutusu, kasa', pos: 'isim' },
          paid: { word: 'pay', tr: 'ödemek', pos: 'fiil', note: 'geçmişi: paid' },
          'looks around': { word: 'look around', tr: 'etrafına bakmak', pos: 'kalıp' },
          'Excuse me': { word: 'excuse me', tr: 'affedersiniz, bakar mısınız', pos: 'kalıp' },
          honest: { tr: 'dürüst', pos: 'sıfat' },
        },
        questions: [
          { prompt: 'Why is there too much money in the money box?', options: ['Mert gave the woman the wrong change.', 'The woman paid two times.', 'Mert’s mother found money on the ground.', 'An old man forgot his money.'],
            explanation: 'Kadın yüz lira vermiş ama Mert ona elli liraya göre para üstü vermiş; bu yüzden kutuda fazla para var.' },
          { prompt: 'Where is the woman when Mert finds her?', options: ['At the cheese stall', 'In her car', 'At the bus stop', 'At the apple stall'],
            explanation: 'Metinde “The woman is at the cheese stall” deniyor: kadın peynir tezgâhında.' },
        ],
      },
      {
        title: 'A Bag of Oranges',
        paragraphs: [
          'At two o’clock the market is [[almost]] empty. Mert is hungry, and his feet [[hurt]]. His mother puts the [[last]] boxes in the car. Then the woman from the cheese stall [[comes back]]. She has got a big bag of oranges.',
          '“These are for you, Mert,” she says. “Thank you for this morning.” Mert is [[surprised]]. “For me? Thank you!” In the car, his mother says, “I am [[proud of]] you.” Mert eats an orange. It is sweet and [[juicy]]. “Can I come to the market again next Sunday?” he asks. His mother smiles. “[[Of course]]. You are my best [[helper]].”',
        ],
        glosses: {
          almost: { tr: 'neredeyse', pos: 'zarf' },
          hurt: { tr: 'acımak, ağrımak', pos: 'fiil' },
          last: { tr: 'son, sonuncu', pos: 'sıfat' },
          'comes back': { word: 'come back', tr: 'geri gelmek', pos: 'kalıp' },
          surprised: { tr: 'şaşırmış', pos: 'sıfat' },
          'proud of': { tr: '… ile gurur duyan', pos: 'kalıp' },
          juicy: { tr: 'sulu (meyve)', pos: 'sıfat' },
          'Of course': { word: 'of course', tr: 'tabii ki, elbette', pos: 'kalıp' },
          helper: { tr: 'yardımcı', pos: 'isim' },
        },
        questions: [
          { prompt: 'What does the woman give Mert?', options: ['A big bag of oranges', 'Some cheese', 'A hundred lira', 'A new basket'],
            explanation: 'Peynir tezgâhındaki kadın geri geliyor ve Mert’e “These are for you” diyerek büyük bir torba portakal veriyor.' },
          { prompt: 'How does Mert feel at two o’clock?', options: ['Hungry and tired', 'Bored and cold', 'Angry and sad', 'Happy and full'],
            explanation: 'Metinde “Mert is hungry, and his feet hurt” deniyor: acıkmış ve ayakları ağrıyor, yani yorgun.' },
        ],
      },
    ],
  },
  {
    id: 'en-a1-school-garden',
    level: 'A1',
    title: 'The School Garden',
    summary: 'Zeynep’in sınıfı okul bahçesine domates ekiyor.',
    chapters: [
      {
        title: 'Seeds in a Box',
        paragraphs: [
          'It is March. Zeynep’s teacher, Mr Kaya, comes into the classroom with a small box. “What is in the box?” the children ask. “[[Seeds]]!” he says. “Tomato seeds. Today we can [[plant]] them in the school garden.”',
          'The garden is behind the school. It is small and full of [[stones]]. The children [[pick up]] the stones and put them in a [[bucket]]. Mr Kaya [[digs]] small [[holes]] with a [[spade]]. Zeynep puts two seeds in every hole. Then her friend Ali [[waters]] them. “When can we eat the tomatoes?” Ali asks. “In the summer,” says Mr Kaya. “You must be patient.”',
        ],
        glosses: {
          Seeds: { word: 'seed', tr: 'tohum', pos: 'isim' },
          plant: { tr: 'ekmek, dikmek', pos: 'fiil', note: 'isim olarak: bitki' },
          stones: { word: 'stone', tr: 'taş', pos: 'isim' },
          'pick up': { tr: 'yerden almak, toplamak', pos: 'kalıp' },
          bucket: { tr: 'kova', pos: 'isim' },
          digs: { word: 'dig', tr: 'kazmak', pos: 'fiil' },
          holes: { word: 'hole', tr: 'çukur, delik', pos: 'isim' },
          spade: { tr: 'kürek', pos: 'isim' },
          waters: { word: 'water', tr: 'sulamak', pos: 'fiil', note: 'isim olarak: su' },
        },
        questions: [
          { prompt: 'What is in Mr Kaya’s box?', options: ['Tomato seeds', 'Small stones', 'A spade', 'Red apples'],
            explanation: 'Öğretmen “Seeds! Tomato seeds” diyor: kutuda domates tohumları var.' },
          { prompt: 'When can the children eat the tomatoes?', options: ['In the summer', 'Tomorrow', 'In March', 'Next week'],
            explanation: 'Ali soruyor, Mr Kaya “In the summer” diye cevap veriyor: domatesler yazın yenebilir.' },
        ],
      },
      {
        title: 'No Rain',
        paragraphs: [
          'It is May now. The tomato plants are green and [[tall]]. But there is no rain for three weeks. The [[ground]] is [[dry]], and the [[leaves]] are yellow. Zeynep is sad. “Our plants are [[thirsty]],” she says.',
          'Every morning before class, Zeynep and Ali carry water from the [[tap]] to the garden. It is hard work. Then Zeynep has an [[idea]]. She writes a note for the other classes: “Please help our tomatoes! Bring a [[bottle]] of water to school.” The next day, forty children come with bottles of water. Mr Kaya [[smiles]]. “Good idea, Zeynep!”',
        ],
        glosses: {
          tall: { tr: 'uzun (boylu)', pos: 'sıfat' },
          ground: { tr: 'toprak, yer', pos: 'isim' },
          dry: { tr: 'kuru', pos: 'sıfat' },
          leaves: { word: 'leaf', tr: 'yaprak', pos: 'isim', note: 'çoğulu: leaves' },
          thirsty: { tr: 'susamış', pos: 'sıfat' },
          tap: { tr: 'musluk', pos: 'isim' },
          idea: { tr: 'fikir', pos: 'isim' },
          bottle: { tr: 'şişe', pos: 'isim' },
          smiles: { word: 'smile', tr: 'gülümsemek', pos: 'fiil' },
        },
        questions: [
          { prompt: 'Why are the leaves yellow?', options: ['There is no rain for three weeks.', 'The children don’t like tomatoes.', 'The plants are very old.', 'It is very cold in May.'],
            explanation: 'Üç haftadır yağmur yağmıyor; toprak kuru ve bitkiler susuz kaldığı için yapraklar sararıyor.' },
          { prompt: 'What does Zeynep ask the other classes to bring?', options: ['A bottle of water', 'Tomato seeds', 'A spade', 'A bucket of stones'],
            explanation: 'Notunda “Bring a bottle of water to school” yazıyor: okula bir şişe su getirmelerini istiyor.' },
        ],
      },
      {
        title: 'The First Tomato',
        paragraphs: [
          'It is June, the last week of school. Zeynep runs to the garden. There is a small red tomato on one of the plants! It is the first [[ripe]] tomato. She calls Mr Kaya and the other children.',
          '“One tomato for twenty-six children?” Ali laughs. Mr Kaya takes a [[knife]] and [[cuts]] the tomato into very small [[pieces]]. Everybody [[tries]] a piece. “It’s [[delicious]]!” says Zeynep. In July the plants are [[full of]] tomatoes. The children come back to the garden with their [[parents]] and [[take home]] big bags of tomatoes.',
        ],
        glosses: {
          ripe: { tr: 'olgun (meyve, sebze)', pos: 'sıfat' },
          knife: { tr: 'bıçak', pos: 'isim' },
          cuts: { word: 'cut', tr: 'kesmek', pos: 'fiil' },
          pieces: { word: 'piece', tr: 'parça', pos: 'isim' },
          tries: { word: 'try', tr: 'tadına bakmak, denemek', pos: 'fiil' },
          delicious: { tr: 'çok lezzetli', pos: 'sıfat' },
          'full of': { tr: '… ile dolu', pos: 'kalıp' },
          parents: { word: 'parent', tr: 'ebeveyn (anne ya da baba)', pos: 'isim', note: 'parents: anne ve baba' },
          'take home': { tr: 'eve götürmek', pos: 'kalıp' },
        },
        questions: [
          { prompt: 'How many tomatoes are red in June?', options: ['Only one', 'Twenty-six', 'Forty', 'Big bags of them'],
            explanation: 'Haziranda bitkilerden birinde küçük, kırmızı bir domates var: ilk olgun domates. Domatesler temmuzda çoğalıyor.' },
          { prompt: 'What does Mr Kaya do with the first tomato?', options: ['He cuts it into small pieces for everybody.', 'He eats it alone.', 'He gives it to Zeynep.', 'He takes it home.'],
            explanation: 'Öğretmen domatesi çok küçük parçalara kesiyor ve herkes bir parça tadıyor.' },
        ],
      },
    ],
  },
];
