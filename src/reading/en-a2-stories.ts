// Stage D4a: English A2 stories (original texts written for Dil Köprüsü), mostly in the Past Simple.
import type { SourceStory } from './reading-types.ts';

export const EN_A2_STORIES: SourceStory[] = [
  {
    id: 'en-a2-lost-phone',
    level: 'A2',
    title: 'The Lost Phone',
    summary: 'Deniz müze gezisinde telefonunu kaybediyor; Arda’yla birlikte izini sürüyorlar.',
    chapters: [
      {
        title: 'The Museum Trip',
        paragraphs: [
          'Last Friday, Deniz’s class went on a trip to the science museum. They travelled by [[coach]], and the journey took an hour. Deniz sat next to her best friend, Arda. They listened to music on Deniz’s phone and [[shared]] a bag of [[crisps]].',
          'The museum was [[huge]]. There were robots, a big model of the Moon and a room full of dinosaur [[bones]]. Their teacher, Mr Kaya, gave every student a [[worksheet]] with ten questions. “Work [[in pairs]] and [[stay together]],” he said. Deniz and Arda answered six questions in the first hour. They took lots of photos with Deniz’s phone.',
          'At twelve o’clock, the class had lunch in the museum café. After lunch, Deniz put her hand in her [[pocket]]. It was [[empty]]. Her phone wasn’t there! She [[checked]] her bag twice, but she couldn’t find it.',
        ],
        glosses: {
          coach: { tr: 'şehirler arası otobüs, tur otobüsü', pos: 'isim', note: 'İngiliz İngilizcesi; Amerikan İngilizcesinde bus' },
          shared: { word: 'share', tr: 'paylaşmak', pos: 'fiil' },
          crisps: { tr: 'cips', pos: 'isim', note: 'çoğul kullanılır: a bag of crisps' },
          huge: { tr: 'kocaman, çok büyük', pos: 'sıfat' },
          bones: { word: 'bone', tr: 'kemik', pos: 'isim', note: 'çoğulu: bones' },
          worksheet: { tr: 'çalışma kâğıdı', pos: 'isim' },
          'in pairs': { tr: 'ikişer ikişer, çift olarak', pos: 'kalıp' },
          'stay together': { tr: 'birlikte kalmak, ayrılmamak', pos: 'kalıp' },
          pocket: { tr: 'cep', pos: 'isim' },
          empty: { tr: 'boş', pos: 'sıfat' },
          checked: { word: 'check', tr: 'kontrol etmek', pos: 'fiil' },
        },
        questions: [
          {
            prompt: 'How did the class travel to the museum?',
            options: ['By coach', 'By train', 'On foot', 'By plane'],
            explanation: '“They travelled by coach”: sınıf müzeye otobüsle gitti ve yolculuk bir saat sürdü.',
          },
          {
            prompt: 'When did Deniz notice that her phone was missing?',
            options: ['After lunch', 'On the coach', 'In the dinosaur room', 'Before the trip'],
            explanation: '“After lunch, Deniz put her hand in her pocket. It was empty.” Telefonun olmadığını öğle yemeğinden sonra fark etti.',
          },
        ],
      },
      {
        title: 'Looking for Clues',
        paragraphs: [
          'Deniz felt [[terrible]]. “Don’t [[panic]],” Arda said. “Let’s think. When did you last use it?” Deniz [[remembered]]. “In the dinosaur room! I took a photo of the biggest [[skeleton]] there.”',
          'They told Mr Kaya, and he went with them to the dinosaur room. They looked under the benches and behind the [[signs]], but the phone wasn’t there. A [[guard]] saw them. “Are you looking for something?” she asked. Deniz [[explained]] the problem.',
          '“Some phones and bags are at the [[lost property]] office,” the guard said. “It’s next to the [[entrance]].” Arda had an idea. “Let’s call your phone from my phone!” He called the number, and they all listened [[carefully]]. Somewhere near the [[stairs]], a phone started to ring.',
        ],
        glosses: {
          terrible: { tr: 'berbat, çok kötü', pos: 'sıfat' },
          panic: { tr: 'paniğe kapılmak', pos: 'fiil' },
          remembered: { word: 'remember', tr: 'hatırlamak', pos: 'fiil' },
          skeleton: { tr: 'iskelet', pos: 'isim' },
          signs: { word: 'sign', tr: 'tabela, levha', pos: 'isim', note: 'çoğulu: signs' },
          guard: { tr: 'güvenlik görevlisi, bekçi', pos: 'isim' },
          explained: { word: 'explain', tr: 'açıklamak, anlatmak', pos: 'fiil' },
          'lost property': { tr: 'kayıp eşya', pos: 'kalıp' },
          entrance: { tr: 'giriş', pos: 'isim' },
          carefully: { tr: 'dikkatle, dikkatlice', pos: 'zarf' },
          stairs: { tr: 'merdiven', pos: 'isim', note: 'çoğul kullanılır: the stairs' },
        },
        questions: [
          {
            prompt: 'Where did Deniz last use her phone?',
            options: ['In the dinosaur room', 'In the café', 'On the coach', 'At the entrance'],
            explanation: 'Deniz hatırlıyor: “In the dinosaur room! I took a photo of the biggest skeleton there.” Telefonu en son dinozor salonunda kullandı.',
          },
          {
            prompt: 'What was Arda’s idea?',
            options: ['To call Deniz’s phone', 'To buy a new phone', 'To go home early', 'To ask the café staff'],
            explanation: '“Let’s call your phone from my phone!”: Arda kendi telefonundan Deniz’in telefonunu aramayı öneriyor.',
          },
        ],
      },
      {
        title: 'A Ring Near the Stairs',
        paragraphs: [
          'They [[followed]] the sound. Near the stairs, there was a little girl with her father. She was [[holding]] Deniz’s phone! “Is this yours?” the father asked. “My [[daughter]] found it under a bench. We were [[on our way]] to the lost property office.”',
          'Deniz was so [[relieved]]. She [[thanked]] them again and again. The little girl smiled [[shyly]]. Deniz showed her the photo of the dinosaur skeleton, and the girl laughed. “That’s my favourite dinosaur too!” she said.',
          'On the coach home, Mr Kaya smiled at Deniz. “Today you learned two things,” he said. “Science, and how to stay [[calm]].” Deniz put her phone [[safely]] in her bag. Then she and Arda finished the last four questions on their worksheet.',
        ],
        glosses: {
          followed: { word: 'follow', tr: 'takip etmek, izlemek', pos: 'fiil' },
          holding: { word: 'hold', tr: '(elinde) tutmak', pos: 'fiil' },
          daughter: { tr: 'kız evlat', pos: 'isim' },
          'on our way': { word: 'on the way', tr: 'yolda, giderken', pos: 'kalıp', note: 'hikâyede: on our way (yoldaydık)' },
          relieved: { tr: 'rahatlamış, içi rahatlamış', pos: 'sıfat' },
          thanked: { word: 'thank', tr: 'teşekkür etmek', pos: 'fiil' },
          shyly: { tr: 'utangaç bir şekilde, çekinerek', pos: 'zarf' },
          calm: { tr: 'sakin', pos: 'sıfat' },
          safely: { tr: 'güvenle, güvenli bir şekilde', pos: 'zarf' },
        },
        questions: [
          {
            prompt: 'Who found Deniz’s phone?',
            options: ['A little girl', 'Mr Kaya', 'Arda', 'The guard'],
            explanation: 'Babası “My daughter found it under a bench” diyor: telefonu küçük kız bir bankın altında buldu.',
          },
          {
            prompt: 'What did Mr Kaya say the students learned?',
            options: ['Science and how to stay calm', 'How to find dinosaurs', 'How to use a phone', 'How to work in a museum'],
            explanation: 'Mr Kaya “Science, and how to stay calm” diyor: bilim ve sakin kalmayı öğrendiler.',
          },
        ],
      },
    ],
  },
  {
    id: 'en-a2-cooking-contest',
    level: 'A2',
    title: 'The Cooking Contest',
    summary: 'Emre, okulun yemek yarışmasına babaannesinin tarifiyle katılıyor.',
    chapters: [
      {
        title: 'A Poster on the Wall',
        paragraphs: [
          'One Monday morning, Emre saw a [[poster]] on the school wall: “School Cooking [[Contest]]! Cook a [[dish]] from your family. The [[winner]] gets a cooking set.” Emre loved food, but he never cooked. His grandmother usually [[prepared]] the meals at home.',
          'That evening, he called his grandmother. “Nene, can you teach me a [[recipe]]?” he asked. She laughed. “Of course! Come on Saturday. We can make my [[stuffed peppers]].” The next day, Emre wrote his name on the list. His friend Selin [[signed up]] too. She wanted to make her mother’s lemon cake.',
          'On Saturday, Emre went to his grandmother’s [[flat]]. She gave him an [[apron]]. “[[Rule]] number one,” she said. “Wash your hands. Rule number two: be patient.”',
        ],
        glosses: {
          poster: { tr: 'afiş, poster', pos: 'isim' },
          Contest: { word: 'contest', tr: 'yarışma', pos: 'isim' },
          dish: { tr: 'yemek (bir tabak yemek)', pos: 'isim' },
          winner: { tr: 'kazanan', pos: 'isim' },
          prepared: { word: 'prepare', tr: 'hazırlamak', pos: 'fiil' },
          recipe: { tr: 'yemek tarifi', pos: 'isim' },
          'stuffed peppers': { tr: 'biber dolması', pos: 'kalıp' },
          'signed up': { word: 'sign up', tr: 'kaydolmak, yazılmak', pos: 'kalıp' },
          flat: { tr: 'daire (apartman dairesi)', pos: 'isim' },
          apron: { tr: 'önlük', pos: 'isim' },
          Rule: { word: 'rule', tr: 'kural', pos: 'isim' },
        },
        questions: [
          {
            prompt: 'What does the winner of the contest get?',
            options: ['A cooking set', 'A lemon cake', 'A school trip', 'Some money'],
            explanation: 'Afişte “The winner gets a cooking set” yazıyor: kazanan bir yemek seti alacak.',
          },
          {
            prompt: 'Who usually cooked at Emre’s home?',
            options: ['His grandmother', 'Emre', 'His father', 'Selin'],
            explanation: '“His grandmother usually prepared the meals at home.” Emre yemeği sever ama hiç yemek yapmamıştı.',
          },
        ],
      },
      {
        title: 'Too Much Salt',
        paragraphs: [
          'Nene showed Emre every step. First, they [[chopped]] the [[onions]]. Emre’s eyes [[watered]], and they both laughed. Then they cooked rice with tomatoes, mint and a little [[salt]]. Nene never used a measuring cup. “My hands know,” she said.',
          'A week later, Emre cooked the dish alone at home for practice. He didn’t [[measure]] anything because his grandmother didn’t. The peppers looked [[perfect]], but when his father [[tasted]] one, he [[made a face]]. “Hmm. It’s a bit… [[salty]],” he said [[politely]]. Emre tasted it too. It was terrible!',
          'He called Nene again. “Your hands know, but mine don’t!” he said. This time she gave him the exact [[amounts]], and Emre wrote them all down in a notebook. He [[practised]] two more times before the contest.',
        ],
        glosses: {
          chopped: { word: 'chop', tr: 'doğramak', pos: 'fiil' },
          onions: { word: 'onion', tr: 'soğan', pos: 'isim', note: 'çoğulu: onions' },
          watered: { word: 'water', tr: '(göz) yaşarmak', pos: 'fiil', note: 'hikâyede: his eyes watered; isim olarak water “su” demek' },
          salt: { tr: 'tuz', pos: 'isim' },
          measure: { tr: 'ölçmek', pos: 'fiil' },
          perfect: { tr: 'mükemmel, kusursuz', pos: 'sıfat' },
          tasted: { word: 'taste', tr: 'tadına bakmak', pos: 'fiil' },
          'made a face': { word: 'make a face', tr: 'yüzünü buruşturmak', pos: 'kalıp' },
          salty: { tr: 'tuzlu', pos: 'sıfat' },
          politely: { tr: 'kibarca', pos: 'zarf' },
          amounts: { word: 'amount', tr: 'miktar', pos: 'isim', note: 'çoğulu: amounts' },
          practised: { word: 'practise', tr: 'pratik yapmak, alıştırma yapmak', pos: 'fiil', note: 'İngiliz yazımı; Amerikan yazımı practice' },
        },
        questions: [
          {
            prompt: 'Why was Emre’s dish too salty?',
            options: ['He didn’t measure anything.', 'Nene added too much salt.', 'His father added salt.', 'The tomatoes were salty.'],
            explanation: '“He didn’t measure anything because his grandmother didn’t.” Emre hiçbir şeyi ölçmediği için yemek çok tuzlu oldu.',
          },
          {
            prompt: 'What did Emre do after he called Nene again?',
            options: ['He wrote the amounts in a notebook.', 'He stopped cooking.', 'He bought a cooking set.', 'He asked his father to cook.'],
            explanation: '“Emre wrote them all down in a notebook. He practised two more times.” Miktarları deftere yazdı ve iki kez daha denedi.',
          },
        ],
      },
      {
        title: 'The Big Day',
        paragraphs: [
          'On the day of the contest, the school [[hall]] [[smelled]] [[wonderful]]. There were twelve tables with soups, salads and cakes. Three teachers were the [[judges]]. Emre was [[nervous]], but he followed his notebook [[step by step]].',
          'The judges tasted every dish. They loved Selin’s lemon cake. When they tried Emre’s stuffed peppers, one judge closed her eyes and smiled. “This tastes like my grandmother’s cooking,” she said.',
          'In the end, Selin won the first [[prize]], and Emre [[came second]]. He got a [[certificate]] and a [[cookbook]]. He wasn’t sad at all. That evening, he took a [[plate]] of peppers to Nene. She tasted one and said, “Perfect. Now your hands know too.”',
        ],
        glosses: {
          hall: { tr: 'salon', pos: 'isim' },
          smelled: { word: 'smell', tr: 'kokmak', pos: 'fiil' },
          wonderful: { tr: 'harika', pos: 'sıfat' },
          judges: { word: 'judge', tr: 'jüri üyesi, hakem', pos: 'isim', note: 'çoğulu: judges' },
          nervous: { tr: 'gergin, heyecanlı', pos: 'sıfat' },
          'step by step': { tr: 'adım adım', pos: 'kalıp' },
          prize: { tr: 'ödül', pos: 'isim' },
          'came second': { word: 'come second', tr: 'ikinci olmak', pos: 'kalıp' },
          certificate: { tr: 'belge, sertifika', pos: 'isim' },
          cookbook: { tr: 'yemek kitabı', pos: 'isim' },
          plate: { tr: 'tabak', pos: 'isim' },
        },
        questions: [
          {
            prompt: 'Who won the first prize?',
            options: ['Selin', 'Emre', 'Nene', 'One of the judges'],
            explanation: '“Selin won the first prize, and Emre came second.” Birincilik ödülünü Selin aldı, Emre ikinci oldu.',
          },
          {
            prompt: 'What did one judge say about Emre’s dish?',
            options: ['It tasted like her grandmother’s cooking.', 'It was too salty.', 'It needed more lemon.', 'It looked like a cake.'],
            explanation: 'Jüri üyesi “This tastes like my grandmother’s cooking” diyor: yemek ona kendi babaannesinin/anneannesinin yemeklerini hatırlattı.',
          },
        ],
      },
    ],
  },
];
