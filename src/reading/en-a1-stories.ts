// Stage D4a: English A1 stories (original texts written for Dil Köprüsü). "The New Neighbour", chapter 1 is the
// sample the teacher approved; keep it as it is.
import type { SourceStory } from './reading-types.ts';

export const EN_A1_STORIES: SourceStory[] = [
  {
    id: 'en-a1-new-neighbour',
    level: 'A1',
    title: 'The New Neighbour',
    summary: 'Elif’in yan evine yeni bir aile ve küçük bir köpek taşınıyor.',
    chapters: [
      {
        title: 'A Truck Next Door',
        paragraphs: [
          'It is Saturday morning. Elif is in her room. She [[hears]] a [[noise]] [[outside]]. She looks out of the window. There is a big [[truck]] in front of the house [[next door]]. Two men are [[carrying]] a [[sofa]]. A girl is [[standing]] near the truck. She has got a small dog. The dog is brown and very happy.',
          'Elif goes outside. “Hello! I’m Elif,” she says. “Hi! I’m Maya. We are your new [[neighbours]],” the girl says. “And this is Toffee.” Toffee [[jumps]] up and [[licks]] Elif’s hand. Elif [[laughs]].',
        ],
        glosses: {
          hears: { word: 'hear', tr: 'duymak', pos: 'fiil' },
          noise: { tr: 'ses, gürültü', pos: 'isim' },
          outside: { tr: 'dışarı, dışarıda', pos: 'zarf' },
          truck: { tr: 'kamyon', pos: 'isim' },
          'next door': { tr: 'yan taraftaki, yan evde', pos: 'kalıp' },
          carrying: { word: 'carry', tr: 'taşımak', pos: 'fiil' },
          sofa: { tr: 'kanepe', pos: 'isim' },
          standing: { word: 'stand', tr: 'ayakta durmak', pos: 'fiil' },
          neighbours: { word: 'neighbour', tr: 'komşu', pos: 'isim', note: 'çoğulu: neighbours' },
          jumps: { word: 'jump', tr: 'zıplamak', pos: 'fiil' },
          licks: { word: 'lick', tr: 'yalamak', pos: 'fiil' },
          laughs: { word: 'laugh', tr: 'gülmek', pos: 'fiil' },
        },
        questions: [
          {
            prompt: 'What is in front of the house next door?',
            options: ['A big truck', 'A bus', 'A bike', 'A taxi'],
            explanation: 'Metinde “There is a big truck in front of the house next door” deniyor: yan evin önünde büyük bir kamyon var.',
          },
          {
            prompt: 'Who is Toffee?',
            options: ['Maya’s dog', 'Elif’s cat', 'Maya’s brother', 'One of the men'],
            explanation: 'Maya “And this is Toffee” diyerek köpeğini tanıtıyor; Toffee zıplayıp Elif’in elini yalıyor.',
          },
        ],
      },
      {
        title: 'Where Is Toffee?',
        paragraphs: [
          'On Sunday afternoon, Elif and Maya take Toffee to the park. The park is big and green. Maya [[throws]] a ball, and Toffee [[runs after]] it. The girls sit on a [[bench]] and talk. Maya is from Ankara. She likes books and music. Elif likes music too!',
          '[[Suddenly]], Maya stands up. “Where is Toffee?” she asks. The girls look [[everywhere]]. Toffee isn’t near the trees. He isn’t near the [[pond]]. Maya is very [[worried]]. Then Elif hears a little [[snore]]. Toffee is under the bench! He is [[asleep]] next to the ball. The girls laugh.',
        ],
        glosses: {
          throws: { word: 'throw', tr: 'atmak, fırlatmak', pos: 'fiil' },
          'runs after': { word: 'run after', tr: 'peşinden koşmak', pos: 'kalıp' },
          bench: { tr: 'bank (oturak)', pos: 'isim' },
          Suddenly: { word: 'suddenly', tr: 'aniden, birden', pos: 'zarf' },
          everywhere: { tr: 'her yer, her yerde', pos: 'zarf' },
          pond: { tr: 'gölet', pos: 'isim' },
          worried: { tr: 'endişeli', pos: 'sıfat' },
          snore: { tr: 'horlama', pos: 'isim' },
          asleep: { tr: 'uykuda, uyuyor', pos: 'sıfat' },
        },
        questions: [
          {
            prompt: 'Where is Maya from?',
            options: ['Ankara', 'İstanbul', 'London', 'İzmir'],
            explanation: 'Metinde “Maya is from Ankara” cümlesi var: Maya Ankaralı.',
          },
          {
            prompt: 'Where do the girls find Toffee?',
            options: ['Under the bench', 'Near the pond', 'Near the trees', 'At home'],
            explanation: '“Toffee is under the bench!” Toffee bankın altında, topun yanında uyuyor. Kızlar onu ağaçların ve göletin yanında aramışlardı ama orada değildi.',
          },
        ],
      },
      {
        title: 'A Cake for the Neighbours',
        paragraphs: [
          'It is Wednesday. Elif’s mother is in the kitchen. She is making a chocolate cake. “Is it for us?” Elif asks. “No, it’s for our new neighbours,” her mother says. “It’s a [[welcome]] cake.” Elif [[helps]] her. She [[breaks]] the eggs and [[washes]] the [[bowls]].',
          'In the evening, they [[knock on]] Maya’s door. Maya’s father opens it. “Oh, thank you! Please [[come in]],” he says. Maya’s family is very [[kind]]. They all eat the cake and drink tea. Toffee wants some cake too, but chocolate isn’t good for dogs. Maya gives him a dog [[biscuit]]. Now Elif has got a new friend next door.',
        ],
        glosses: {
          welcome: { tr: 'hoş geldin (welcome cake: hoş geldin pastası)', pos: 'isim' },
          helps: { word: 'help', tr: 'yardım etmek', pos: 'fiil' },
          breaks: { word: 'break', tr: 'kırmak', pos: 'fiil' },
          washes: { word: 'wash', tr: 'yıkamak', pos: 'fiil' },
          bowls: { word: 'bowl', tr: 'kâse', pos: 'isim', note: 'çoğulu: bowls' },
          'knock on': { tr: '(kapıyı) çalmak', pos: 'kalıp' },
          'come in': { tr: 'içeri girmek, buyurun', pos: 'kalıp' },
          kind: { tr: 'nazik, iyi kalpli', pos: 'sıfat' },
          biscuit: { tr: 'bisküvi', pos: 'isim' },
        },
        questions: [
          {
            prompt: 'Why does Elif’s mother make a cake?',
            options: ['For the new neighbours', 'For Elif’s birthday', 'For Toffee', 'For a school party'],
            explanation: 'Annesi “it’s for our new neighbours … It’s a welcome cake” diyor: pasta yeni komşular için, bir hoş geldin pastası.',
          },
          {
            prompt: 'Why doesn’t Toffee eat the cake?',
            options: ['Chocolate isn’t good for dogs', 'He doesn’t like cake', 'He is asleep', 'The cake is finished'],
            explanation: 'Metinde “chocolate isn’t good for dogs” deniyor; bu yüzden Maya ona bir köpek bisküvisi veriyor.',
          },
        ],
      },
    ],
  },
  {
    id: 'en-a1-grandpa-village',
    level: 'A1',
    title: 'Grandpa’s Village',
    summary: 'Can, yaz tatilinde dedesinin köyüne gidiyor.',
    chapters: [
      {
        title: 'The Bus to the Village',
        paragraphs: [
          'It is July and school is closed. Can is twelve years old. Today he is on a bus with his mother. They are going to his grandpa’s [[village]]. The [[journey]] is four hours long. Can looks out of the window. He can see [[fields]], [[cows]] and small houses.',
          'At the bus stop, Grandpa is [[waiting for]] them. He is tall and he has got a white [[beard]]. He [[hugs]] Can. “You are very tall now!” he says. Grandpa’s house is [[near]] a river. It is old but very [[clean]]. Can’s room is small, and it has got a big window.',
        ],
        glosses: {
          village: { tr: 'köy', pos: 'isim' },
          journey: { tr: 'yolculuk', pos: 'isim' },
          fields: { word: 'field', tr: 'tarla', pos: 'isim', note: 'çoğulu: fields' },
          cows: { word: 'cow', tr: 'inek', pos: 'isim', note: 'çoğulu: cows' },
          'waiting for': { word: 'wait for', tr: 'beklemek (birini/bir şeyi)', pos: 'kalıp' },
          beard: { tr: 'sakal', pos: 'isim' },
          hugs: { word: 'hug', tr: 'sarılmak', pos: 'fiil' },
          near: { tr: 'yakınında', pos: 'edat' },
          clean: { tr: 'temiz', pos: 'sıfat' },
        },
        questions: [
          {
            prompt: 'How long is the journey?',
            options: ['Four hours', 'Two hours', 'Twelve hours', 'One day'],
            explanation: '“The journey is four hours long”: yolculuk dört saat sürüyor. On iki (twelve) ise Can’ın yaşı.',
          },
          {
            prompt: 'What does Grandpa look like?',
            options: ['He is tall with a white beard.', 'He is short with a black beard.', 'He is short with glasses.', 'He is tall with no hair.'],
            explanation: '“He is tall and he has got a white beard”: dede uzun boylu ve beyaz sakallı.',
          },
        ],
      },
      {
        title: 'Early in the Morning',
        paragraphs: [
          'Grandpa [[gets up]] at five o’clock every day. Today Can gets up early too. It is dark and [[quiet]]. They go to the [[barn]]. Grandpa has got two cows and ten [[chickens]]. Can [[feeds]] the chickens. Grandpa [[milks]] the cows.',
          'Then they have breakfast in the garden. There is [[fresh]] bread, cheese, tomatoes and eggs from the chickens. “Do you like village life?” Grandpa asks. “Yes, but I’m very [[sleepy]]!” Can says. Grandpa smiles. “You can [[have a nap]] after lunch.”',
        ],
        glosses: {
          'gets up': { word: 'get up', tr: '(yataktan) kalkmak', pos: 'kalıp' },
          quiet: { tr: 'sessiz', pos: 'sıfat' },
          barn: { tr: 'ahır', pos: 'isim' },
          chickens: { word: 'chicken', tr: 'tavuk', pos: 'isim', note: 'çoğulu: chickens' },
          feeds: { word: 'feed', tr: 'beslemek, yem vermek', pos: 'fiil' },
          milks: { word: 'milk', tr: '(inek) sağmak', pos: 'fiil', note: 'hikâyede: milks; isim olarak milk “süt” demek' },
          fresh: { tr: 'taze', pos: 'sıfat' },
          sleepy: { tr: 'uykulu', pos: 'sıfat' },
          'have a nap': { tr: 'kestirmek, biraz uyumak', pos: 'kalıp' },
        },
        questions: [
          {
            prompt: 'What time does Grandpa get up every day?',
            options: ['At five o’clock', 'At seven o’clock', 'At nine o’clock', 'At twelve o’clock'],
            explanation: '“Grandpa gets up at five o’clock every day”: dede her gün saat beşte kalkıyor.',
          },
          {
            prompt: 'What does Can do in the barn?',
            options: ['He feeds the chickens.', 'He milks the cows.', 'He has breakfast.', 'He has a nap.'],
            explanation: '“Can feeds the chickens. Grandpa milks the cows.” Tavukları Can besliyor; inekleri sağan dede.',
          },
        ],
      },
      {
        title: 'The River',
        paragraphs: [
          'In the afternoon, it is very hot. Grandpa and Can walk to the river. The water is cold and [[clear]]. Can can see small fish. Grandpa has got a [[fishing rod]]. He [[teaches]] Can. “Be [[patient]],” he says. They wait and wait.',
          'After an hour, Can [[feels]] something on the line. “Grandpa, a fish!” he [[shouts]]. It is a big, [[silver]] fish. Can looks at it for a long time. “Can we [[put it back]]?” he asks. “Of course,” Grandpa says. The fish [[swims away]]. Can is happy. This is his [[favourite]] day of the holiday.',
        ],
        glosses: {
          clear: { tr: 'berrak, duru', pos: 'sıfat' },
          'fishing rod': { tr: 'olta', pos: 'isim' },
          teaches: { word: 'teach', tr: 'öğretmek', pos: 'fiil' },
          patient: { tr: 'sabırlı', pos: 'sıfat' },
          feels: { word: 'feel', tr: 'hissetmek', pos: 'fiil' },
          shouts: { word: 'shout', tr: 'bağırmak', pos: 'fiil' },
          silver: { tr: 'gümüş renkli', pos: 'sıfat' },
          'put it back': { word: 'put back', tr: 'geri koymak', pos: 'kalıp', note: 'hikâyede: put it back (onu geri koymak)' },
          'swims away': { word: 'swim away', tr: 'yüzerek uzaklaşmak', pos: 'kalıp' },
          favourite: { tr: 'en sevdiği, favori', pos: 'sıfat' },
        },
        questions: [
          {
            prompt: 'What does Grandpa teach Can?',
            options: ['How to fish', 'How to swim', 'How to cook fish', 'How to ride a bike'],
            explanation: '“Grandpa has got a fishing rod. He teaches Can.” Dede, Can’a oltayla balık tutmayı öğretiyor.',
          },
          {
            prompt: 'What happens to the fish at the end?',
            options: ['It goes back into the river.', 'They eat it for dinner.', 'Grandpa sells it.', 'Can takes it home.'],
            explanation: 'Can “Can we put it back?” diye soruyor, dede “Of course” diyor ve balık yüzerek uzaklaşıyor (The fish swims away).',
          },
        ],
      },
    ],
  },
];
