// Stage D6a: English A1 "30 saniye konuş" tasks (original, written for the app). The first one was approved as a sample.
import type { SpeakingTask } from './speaking-types.ts';

export const EN_A1_SPEAKING: SpeakingTask[] = [
  {
    id: 'en-a1-speak-1',
    level: 'A1',
    title: 'Kendini tanıt',
    icon: '🙋',
    task: 'Adını, yaşını, nerede ve kimle yaşadığını, sevdiğin bir şeyi ve nedenini söyle.',
    phrases: ['My name is …', 'I’m … years old.', 'I live in … with …', 'I like … because …', 'That’s me!'],
    model: {
      voice: 'am_puck',
      text: 'Hi! My name is Deniz. I’m fourteen years old. I live in a small flat in Izmir with my mum, my dad and my little brother. I like football and music. I play football with my friends every Saturday, because it’s fun. And I love pizza! That’s me.',
    },
  },
  {
    id: 'en-a1-speak-2',
    level: 'A1',
    title: 'Evin ve odan',
    icon: '🏠',
    task: 'Odanı anlat: odanda neler var, eşyalar nerede ve en sevdiğin eşya hangisi, neden?',
    phrases: ['In my room, there is …', 'There are …', '… is next to / under / on …', 'My favourite thing is … because …'],
    model: {
      voice: 'bf_lily',
      text: 'My room is small, but I love it. In my room, there is a bed, a desk and a big window. My books are on a shelf next to the bed. There are two posters on the wall. My favourite thing is my guitar, because I play it every evening. My room is my happy place.',
    },
  },
  {
    id: 'en-a1-speak-3',
    level: 'A1',
    title: 'Bir günün',
    icon: '⏰',
    task: 'Okul günlerinden birini anlat: kaçta kalkarsın, okuldan önce ve sonra neler yaparsın, kaçta yatarsın?',
    phrases: ['I get up at …', 'Then I …', 'After school, I …', 'I go to bed at …'],
    model: {
      voice: 'af_sky',
      text: 'I get up at seven o’clock. I have breakfast with my family. Then I go to school by bus. School starts at half past eight. After school, I do my homework and I watch TV. In the evening, I help my mum in the kitchen. I go to bed at ten o’clock.',
    },
  },
  {
    id: 'en-a1-speak-4',
    level: 'A1',
    title: 'Ailem',
    icon: '👨‍👩‍👧',
    task: 'Aileni tanıt: kaç kişisiniz, kim ne iş yapar, kim neyi sever, birlikte ne yaparsınız?',
    phrases: ['There are … people in my family.', 'My … is a …', 'He / She likes …', 'We … together.'],
    model: {
      voice: 'bm_lewis',
      text: 'There are five people in my family. My dad is a teacher and my mum is a nurse. I have one sister and one brother. My sister is ten years old. She likes drawing. My brother is a baby. He sleeps a lot! On Sundays, we have breakfast together. I love my family.',
    },
  },
  {
    id: 'en-a1-speak-5',
    level: 'A1',
    title: 'En sevdiğin yemek',
    icon: '🍲',
    task: 'En sevdiğin yemeği anlat: içinde neler var, ne zaman yersin? Sevmediğin bir yemek de söyle.',
    phrases: ['My favourite food is …', 'It has … in it.', 'I eat it …', 'I don’t like …'],
    model: {
      voice: 'af_bella',
      text: 'My favourite food is my grandma’s soup. It has tomatoes, rice and a little cheese in it. I eat it on cold winter days. It’s hot and very tasty. I don’t like fish, but I eat it sometimes. And for dessert, I love chocolate cake!',
    },
  },
  {
    id: 'en-a1-speak-6',
    level: 'A1',
    title: 'Hafta sonum',
    icon: '🌳',
    task: 'Hafta sonlarını anlat: cumartesi ve pazar günleri genelde ne yaparsın, neden seversin?',
    phrases: ['On Saturdays, I …', 'On Sundays, I usually …', 'In the afternoon, I …', 'I like weekends because …'],
    model: {
      voice: 'am_eric',
      text: 'On Saturdays, I get up late. I play basketball in the park with my friends. In the afternoon, I go to the cinema or I visit my cousins. On Sundays, I usually stay at home. I read a book and I play computer games. I like weekends because I can relax.',
    },
  },
];
