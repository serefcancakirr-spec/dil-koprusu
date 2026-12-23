// Stage D6a: English A2 "30 saniye konuş" tasks (original, written for the app).
import type { SpeakingTask } from './speaking-types.ts';

export const EN_A2_SPEAKING: SpeakingTask[] = [
  {
    id: 'en-a2-speak-1',
    level: 'A2',
    title: 'Geçen hafta sonu',
    icon: '🗓️',
    task: 'Geçen hafta sonu ne yaptın? Nereye gittin, kiminle birlikteydin, nasıldı?',
    phrases: ['Last weekend, I …', 'On Saturday morning, …', 'After that, …', 'It was … because …'],
    model: {
      voice: 'bf_emma',
      text: 'Last weekend, I visited my grandparents in their village. On Saturday morning, we picked apples in the garden. After that, my grandma made an apple cake. It was delicious! In the evening, we sat outside and looked at the stars. On Sunday, we came back home by train. It was a really nice weekend.',
    },
  },
  {
    id: 'en-a2-speak-2',
    level: 'A2',
    title: 'Yaşadığım yer',
    icon: '🏙️',
    task: 'Şehrini ya da mahalleni tanıt: neler var, en çok neyi seviyorsun, neyin değişmesini isterdin?',
    phrases: ['I live in … It’s a …', 'There’s a … near my house.', 'The best thing about it is …', 'I’d like more …'],
    model: {
      voice: 'bm_daniel',
      text: 'I live in Bursa. It’s a big city near the mountains. There’s a small park near my house, and there are lots of shops and cafés. The best thing about Bursa is the food. You can eat great kebab here! But the traffic is terrible in the evening. I’d like more bike lanes in my city.',
    },
  },
  {
    id: 'en-a2-speak-3',
    level: 'A2',
    title: 'En iyi arkadaşım',
    icon: '🤝',
    task: 'En iyi arkadaşını anlat: neye benziyor, nasıl biri, birlikte neler yaparsınız?',
    phrases: ['My best friend is …', 'He / She has … hair and … eyes.', 'He / She is …er than me.', 'We often … together.'],
    model: {
      voice: 'af_nova',
      text: 'My best friend is Selin. We met in primary school. She has long dark hair and brown eyes. She’s taller than me, and she’s much funnier than me too! She’s very kind, and she always helps me with maths. We often go to the library together after school. At the weekend, we sometimes make videos.',
    },
  },
  {
    id: 'en-a2-speak-4',
    level: 'A2',
    title: 'Yaz planım',
    icon: '🏖️',
    task: 'Gelecek yaz tatili için planını anlat: nereye gideceksin, ne yapacaksın, ne denemek istiyorsun?',
    phrases: ['Next summer, I’m going to …', 'We’re going to …', 'I’d like to … because …', 'I hope …'],
    model: {
      voice: 'am_michael',
      text: 'Next summer, I’m going to stay with my uncle in Antalya for two weeks. We’re going to swim in the sea every day. I’d like to try scuba diving, because I want to see the fish under the water. I also want to read some English books. And I hope I can sleep late every morning!',
    },
  },
  {
    id: 'en-a2-speak-5',
    level: 'A2',
    title: 'Yol tarifi',
    icon: '🧭',
    task: 'Okulundan en yakın markete nasıl gidilir? Bir turiste yolu adım adım tarif et.',
    phrases: ['Go out of … and turn left / right.', 'Go straight on until …', 'Turn left at the …', 'It’s next to / opposite …'],
    model: {
      voice: 'bf_isabella',
      text: 'Go out of the school gate and turn right. Walk straight on until you see the bus stop. Then turn left at the traffic lights. Go past the pharmacy. The supermarket is on your right, opposite the post office. It takes about five minutes on foot. You can’t miss it!',
    },
  },
  {
    id: 'en-a2-speak-6',
    level: 'A2',
    title: 'Eskiden ve şimdi',
    icon: '🕰️',
    task: 'Küçükken neler yapardın, neyi sevmezdin? Şimdi neler değişti?',
    phrases: ['When I was little, I used to …', 'I didn’t like …', 'But now I …', 'My life is … than before.'],
    model: {
      voice: 'af_heart',
      text: 'When I was little, I used to watch cartoons every morning. I didn’t like vegetables, and I was afraid of dogs. But now I watch documentaries about animals. I eat salad every day, and we have a dog called Pamuk! My life is busier now than before, but it’s more interesting too.',
    },
  },
];
