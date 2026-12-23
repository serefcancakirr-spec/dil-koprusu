// Stage D6b: English B2 "30 saniye konuş" tasks (original, written for the app). The first one was approved as a sample.
import type { SpeakingTask } from './speaking-types.ts';

export const EN_B2_SPEAKING: SpeakingTask[] = [
  {
    id: 'en-b2-speak-1',
    level: 'B2',
    title: 'Ödevler kaldırılmalı mı?',
    icon: '📚',
    task: '“Okullarda ödev kaldırılmalı.” Katılıyor musun? İki tarafı da söyle, sonra kendi fikrini gerekçesiyle açıkla.',
    phrases: ['Some people think …, but I …', 'On the one hand, …', 'On the other hand, …', 'In my opinion, …', 'If …, … would …'],
    model: {
      voice: 'af_sarah',
      text: 'Some people think homework should be banned, but I don’t completely agree. On the one hand, too much homework can be stressful, and it leaves students with little time for sport or rest. On the other hand, a small amount of homework helps us remember what we learned in class. In my opinion, the real problem is not homework itself, but how much we get. If teachers gave shorter, more useful tasks, most students would be happy to do them.',
    },
  },
  {
    id: 'en-b2-speak-2',
    level: 'B2',
    title: 'Eskiden ve bugün iletişim',
    icon: '☎️',
    task: 'Ailen gençken insanlar nasıl haberleşiyordu, bugün ne değişti? Sence iletişim daha mı iyi oldu?',
    phrases: ['When my parents were young, people used to …', 'Nowadays, …', 'Compared to the past, …', 'Overall, I’d say …'],
    model: {
      voice: 'bm_daniel',
      text: 'When my parents were young, people used to write letters or wait by the home phone for a call. Nowadays, we can send a message to anyone in the world in a second. Compared to the past, it’s much easier to stay in touch with friends who live far away. However, I think our conversations have become shorter and less personal. Overall, I’d say communication is faster now, but not always better.',
    },
  },
  {
    id: 'en-b2-speak-3',
    level: 'B2',
    title: 'Bir hatadan öğrendiğim',
    icon: '🔁',
    task: 'Yaptığın bir hatayı anlat: ne oldu, ne hissettin ve şimdi neyi farklı yapardın?',
    phrases: ['A few years ago, I made the mistake of …', 'I felt …', 'If I had …, I would have …', 'Since then, I’ve …'],
    model: {
      voice: 'bf_alice',
      text: 'A few years ago, I made the mistake of leaving a big school project until the night before. I thought I could finish it quickly, but my computer stopped working at midnight. I felt terrible, and my group was really disappointed in me. If I had started earlier, I would have had time to solve the problem. Since then, I’ve always made a simple plan and finished the hardest part first.',
    },
  },
  {
    id: 'en-b2-speak-4',
    level: 'B2',
    title: 'Şehrimdeki bir sorun',
    icon: '🚦',
    task: 'Şehrindeki bir sorunu anlat: sorun ne, neden önemli ve sen nasıl çözerdin?',
    phrases: ['One of the biggest problems in my city is …', 'This matters because …', 'One solution would be to …', 'It would also help if …'],
    model: {
      voice: 'am_eric',
      text: 'One of the biggest problems in my city is the amount of plastic rubbish in the streets and on the beach. This matters because it harms sea animals and makes the city look dirty for tourists. One solution would be to put more recycling bins in busy areas. It would also help if shops charged more for plastic bags. Most importantly, schools could organise clean-up days, so young people would care more about their environment.',
    },
  },
  {
    id: 'en-b2-speak-5',
    level: 'B2',
    title: 'Bir günlüğüne belediye başkanı',
    icon: '🏛️',
    task: 'Bir günlüğüne şehrinin belediye başkanı olsaydın neyi değiştirirdin ve neden?',
    phrases: ['If I were the mayor for a day, I would …', 'The first thing I’d do is …', 'This would mean that …', 'I’d also make sure that …'],
    model: {
      voice: 'af_nova',
      text: 'If I were the mayor for a day, I would make public transport free for all students. The first thing I’d do is add more buses in the morning, because they’re always too crowded. This would mean that fewer parents would drive their children to school, so there would be less traffic. I’d also make sure that every neighbourhood had a safe park and a free library where young people could meet and study.',
    },
  },
  {
    id: 'en-b2-speak-6',
    level: 'B2',
    title: 'Sosyal medya ve gençler',
    icon: '📱',
    task: 'Sosyal medyanın gençler için iki yararını ve iki zararını söyle, sonra kendi kararını açıkla.',
    phrases: ['One advantage is that …', 'Another benefit is …', 'However, the downside is …', 'All things considered, …'],
    model: {
      voice: 'bf_emma',
      text: 'One advantage of social media is that it helps young people find others with the same interests. Another benefit is that you can learn a lot, for example from short science videos. However, the downside is that people often compare themselves with others and feel worse about their lives. It can also take hours of your day without you noticing. All things considered, I think it’s useful, as long as we decide how much time we spend on it.',
    },
  },
];
