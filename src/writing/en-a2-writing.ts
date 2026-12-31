// Stage H4: English A2 writing tasks (40–60 words).
import type { WritingTask } from './writing-types.ts';

export const EN_A2_WRITING: WritingTask[] = [
  {
    id: 'en-a2-write-1', level: 'A2', title: 'Geçen hafta sonum', icon: '🌳', kind: 'E-posta',
    task: 'Arkadaşına geçen hafta sonu neler yaptığını anlatan bir e-posta yaz. En az üç şey yaz ve nasıl geçtiğini söyle.',
    phrases: ['Last weekend, I …', 'On Saturday, …', 'After that, …', 'It was …', 'How was your weekend?'],
    selfCheck: ['En az üç şey anlattım.', 'Geçmiş zaman kullandım (went, ate, played).', 'Hafta sonunun nasıl geçtiğini söyledim.'],
    model: 'Hi Can,\nLast weekend, I went to my cousin’s house in İzmir. On Saturday, we swam in the sea and ate fish at a small restaurant. After that, we walked along the beach. On Sunday, it rained, so we played board games. It was a lovely weekend. How was your weekend?\nDeniz',
  },
  {
    id: 'en-a2-write-2', level: 'A2', title: 'Geç kalacağım', icon: '📱', kind: 'Mesaj',
    task: 'Arkadaşınla buluşmaya geç kalacaksın. Ona bir mesaj yaz: özür dile, nedenini, kaçta geleceğini ve ondan ne istediğini söyle.',
    phrases: ['I’m really sorry, but …', 'because …', 'I’ll be there at …', 'Can you …?', 'Thanks for waiting!'],
    selfCheck: ['Özür diledim ve nedenini söyledim.', 'Kaçta geleceğimi yazdım.', 'Arkadaşımdan bir şey istedim.'],
    model: 'Hi Zeynep, I’m really sorry, but I’m going to be late because my bus broke down near the hospital. I’ll be there at half past four. Can you wait for me at the café next to the cinema? You can order a hot chocolate for me. Thanks for waiting!',
  },
  {
    id: 'en-a2-write-3', level: 'A2', title: 'En sevdiğim yemek', icon: '🍲', kind: 'Anlatım',
    task: 'En sevdiğin yemeği anlat: ne olduğu, içinde neler olduğu, kimin yaptığı ve neden sevdiğin.',
    phrases: ['My favourite food is …', 'It has …', 'makes it', 'I love it because …', 'You should try it!'],
    selfCheck: ['Yemeğin içinde neler olduğunu yazdım.', 'Kimin yaptığını yazdım.', 'Neden sevdiğimi because ile açıkladım.'],
    model: 'My favourite food is mantı. It has small pieces of dough with meat inside, and we eat it with yoghurt and hot butter. My grandmother makes it every Sunday, and sometimes I help her. I love it because it reminds me of family lunches. You should try it!',
  },
  {
    id: 'en-a2-write-4', level: 'A2', title: 'Tatilden kartpostal', icon: '🏖️', kind: 'Kartpostal',
    task: 'Tatilden ailene bir kartpostal yaz: nerede olduğunu, havanın nasıl olduğunu, dün neler yaptığını ve yarın ne yapacağını anlat.',
    phrases: ['Greetings from …!', 'The weather is …', 'Yesterday, we …', 'Tomorrow, we’re going to …', 'Love,'],
    selfCheck: ['Havayı anlattım.', 'Dün yaptığımız bir şeyi geçmiş zamanla yazdım.', 'Yarınki planı going to ile yazdım.'],
    model: 'Dear Mum and Dad,\nGreetings from Antalya! The weather is hot and sunny, and the sea is very clean. Yesterday, we visited the old town and bought some presents for you. In the evening, we ate ice cream by the harbour. Tomorrow, we’re going to see a waterfall. I miss you!\nLove,\nMert',
  },
  {
    id: 'en-a2-write-5', level: 'A2', title: 'Yeni kulübümüz', icon: '📌', kind: 'Duyuru',
    task: 'Okulda yeni bir kulüp kuruyorsun. Bir duyuru yaz: kulübün adı, ne yapacağınız, ne zaman ve nerede buluşacağınız, kimlerin katılabileceği.',
    phrases: ['Join our new …!', 'We meet every …', 'in room …', 'You don’t need …', 'For more information, …'],
    selfCheck: ['Gün, saat ve yeri yazdım.', 'Kulüpte ne yapacağımızı yazdım.', 'Kimlerin katılabileceğini söyledim.'],
    model: 'Join our new photography club! We meet every Wednesday after lessons in room 12. We are going to take photos around the school and learn how to edit them. You don’t need an expensive camera because a phone is fine. Everyone is welcome. For more information, talk to Ms Demir.',
  },
  {
    id: 'en-a2-write-6', level: 'A2', title: 'Arkadaşıma tavsiye', icon: '💡', kind: 'Mesaj',
    task: 'Arkadaşın bir sınav için endişeli. Ona üç tavsiye veren bir mesaj yaz.',
    phrases: ['Don’t worry!', 'You should …', 'Why don’t you …?', 'Try to …', 'Good luck!'],
    selfCheck: ['Üç ayrı tavsiye yazdım.', 'Farklı kalıplar kullandım (should, why don’t you, try to).', 'Arkadaşımı rahatlatan bir cümle yazdım.'],
    model: 'Hi Arda! Don’t worry! You should make a plan and study a little every day. Why don’t you study with me on Thursday? We can ask each other questions. Try to sleep early the night before the exam, and eat a good breakfast. Good luck!',
  },
];
