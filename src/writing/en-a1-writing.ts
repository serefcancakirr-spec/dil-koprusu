// Stage H4: English A1 writing tasks (25–40 words). Task 1 is the approved sample; keep it word for word.
import type { WritingTask } from './writing-types.ts';

export const EN_A1_WRITING: WritingTask[] = [
  {
    id: 'en-a1-write-1', level: 'A1', title: 'Hafta sonu planım', icon: '✉️', kind: 'Mesaj',
    task: 'Arkadaşına bu hafta sonu ne yapacağını anlatan kısa bir mesaj yaz. Cumartesi ve pazar için en az birer plan yaz.',
    phrases: ['On Saturday, I’m going to …', 'On Sunday morning, …', 'Do you want to come?', 'See you!'],
    selfCheck: ['İki günün planını da yazdım.', 'Arkadaşıma bir soru sordum.', 'Mesajı bir selamla bitirdim.'],
    model: 'Hi Ece! On Saturday, I’m going to visit my grandmother. We usually make a cake together. On Sunday morning, I’m going to play football in the park with my brother. Do you want to come? See you!',
  },
  {
    id: 'en-a1-write-2', level: 'A1', title: 'Kendini tanıt', icon: '🙋', kind: 'E-posta',
    task: 'Yeni bir yabancı arkadaşına kendini tanıtan kısa bir e-posta yaz: adın, yaşın, nerede yaşadığın ve sevdiğin bir şey.',
    phrases: ['My name is …', 'I’m … years old.', 'I live in …', 'I like …', 'Write soon!'],
    selfCheck: ['Adımı, yaşımı ve nerede yaşadığımı yazdım.', 'Sevdiğim bir şeyi yazdım.', 'Arkadaşıma bir soru sordum.'],
    model: 'Hello Sam,\nMy name is Elif. I’m thirteen years old. I live in Ankara with my parents and my little brother. I like music, and I play the guitar every evening. What about you? Write soon!\nElif',
  },
  {
    id: 'en-a1-write-3', level: 'A1', title: 'Benim odam', icon: '🛏️', kind: 'Anlatım',
    task: 'Odanı anlatan kısa bir paragraf yaz. En az dört eşyayı ve nerede durduklarını yaz.',
    phrases: ['In my room, there is …', 'There are …', 'next to', 'on the wall', 'My favourite thing is …'],
    selfCheck: ['En az dört eşya yazdım.', 'Eşyaların yerini söyledim (next to, on, near).', 'There is ve There are kullandım.'],
    model: 'In my room, there is a big bed next to the window. There are two posters on the wall. My desk is near the door, and there is a lamp on it. My favourite thing is my green chair.',
  },
  {
    id: 'en-a1-write-4', level: 'A1', title: 'Bir okul günüm', icon: '⏰', kind: 'Günlük',
    task: 'Bir okul gününü anlat: kaçta kalkarsın, okula nasıl gidersin, okuldan sonra ve akşam ne yaparsın?',
    phrases: ['I get up at …', 'I go to school by …', 'After school, I …', 'In the evening, …', 'I go to bed at …'],
    selfCheck: ['En az iki saat yazdım.', 'Okuldan sonra ne yaptığımı yazdım.', 'Fiilleri doğru kullandım (I get up, I go).'],
    model: 'I get up at seven o’clock and have breakfast with my sister. I go to school by bus. After school, I do my homework. In the evening, I watch TV or read a book. I go to bed at ten.',
  },
  {
    id: 'en-a1-write-5', level: 'A1', title: 'Doğum günü daveti', icon: '🎂', kind: 'Davet',
    task: 'Arkadaşlarını doğum günü partine çağıran bir davet yaz: gün, saat, yer ve yanlarında ne getirmeleri gerektiği.',
    phrases: ['Please come to my birthday party!', 'It’s on …', 'at … o’clock', 'Please bring …', 'See you there!'],
    selfCheck: ['Günü ve saati yazdım.', 'Partinin yerini yazdım.', 'Ne getirmeleri gerektiğini yazdım.'],
    model: 'Hi everyone! Please come to my birthday party! It’s on Saturday, 14 May, at three o’clock. The party is in our garden. We can play games and eat cake. Please bring your swimsuit. See you there!',
  },
  {
    id: 'en-a1-write-6', level: 'A1', title: 'Ailem', icon: '👨‍👩‍👧', kind: 'Anlatım',
    task: 'Ailendeki üç kişiyi anlat: işleri, yaşları ya da sevdikleri şeyler.',
    phrases: ['There are … people in my family.', 'My mother is …', 'My father …', 'She likes …', 'He likes …'],
    selfCheck: ['Üç kişiyi anlattım.', 'Her biri için en az bir bilgi yazdım.', 'He ve she ile fiile -s ekledim (likes, works).'],
    model: 'There are four people in my family. My mother is a nurse. She works in a big hospital. My father is a cook, and he likes football. My sister is eight years old. She likes cats and drawing.',
  },
];
