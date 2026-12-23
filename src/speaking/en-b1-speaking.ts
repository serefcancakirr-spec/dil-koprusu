// Stage D6b: English B1 "30 saniye konuş" tasks (original, written for the app). The first one was approved as a sample.
import type { SpeakingTask } from './speaking-types.ts';

export const EN_B1_SPEAKING: SpeakingTask[] = [
  {
    id: 'en-b1-speak-1',
    level: 'B1',
    title: 'Unutamadığın bir gün',
    icon: '📸',
    task: 'Unutamadığın bir günü anlat: ne oldu, kiminle birlikteydin ve neden unutamıyorsun?',
    phrases: ['I’ll never forget the day …', 'At first, … but then …', 'The best part was …', 'Looking back, …'],
    model: {
      voice: 'af_sky',
      text: 'I’ll never forget the day I went camping with my cousins last summer. At first, everything went wrong. It started raining as soon as we arrived, and we had put our tent in the wrong place. But then the family next to us invited us into their big tent, and we played card games until midnight. The best part was waking up to a clear blue sky. Looking back, the rain actually made it more fun.',
    },
  },
  {
    id: 'en-b1-speak-2',
    level: 'B1',
    title: 'Bir film ya da kitap öner',
    icon: '🎬',
    task: 'Sevdiğin bir filmi ya da kitabı öner: konusu ne, neden beğendin, kime önerirsin?',
    phrases: ['I’d really recommend …', 'It’s about …', 'What I liked most was …', 'If you like …, you’ll love it.'],
    model: {
      voice: 'bm_lewis',
      text: 'I’d really recommend a book called Wonder. It’s about a boy with a different face who goes to school for the first time. Some children are unkind to him, but slowly he makes real friends. What I liked most was that the story is told by different people, so you understand everyone’s feelings. It made me laugh and cry at the same time. If you like stories about friendship, you’ll love it.',
    },
  },
  {
    id: 'en-b1-speak-3',
    level: 'B1',
    title: 'Arkadaşına tavsiye ver',
    icon: '💡',
    task: 'Arkadaşın sınavlardan önce uyuyamıyor. Ona ne önerirsin? En az üç öneri ver ve nedenini söyle.',
    phrases: ['If I were you, I’d …', 'You should / shouldn’t …', 'Why don’t you …?', 'It helps because …'],
    model: {
      voice: 'bf_emma',
      text: 'I know exams are stressful, but there are some things you can try. First, you shouldn’t look at your phone in bed, because the light keeps your brain awake. Why don’t you read a paper book instead? Also, try to go to bed at the same time every night. And if I were you, I’d stop drinking cola in the evening. Finally, remember that one bad night won’t ruin your exam.',
    },
  },
  {
    id: 'en-b1-speak-4',
    level: 'B1',
    title: 'Hayalimdeki meslek',
    icon: '🩺',
    task: 'Hayalindeki mesleği anlat: hangi iş, neden istiyorsun ve bunun için şimdiden neler yapabilirsin?',
    phrases: ['When I grow up, I’d like to be …', 'I’ve always been interested in …', 'To do this job, you need to …', 'I’m going to …'],
    model: {
      voice: 'am_eric',
      text: 'When I grow up, I’d like to be a vet. I’ve always been interested in animals, and I love taking care of our cat and our neighbour’s dogs. To do this job, you need to be good at biology and chemistry, so I’m trying to study harder in those lessons. Next summer, I’m going to help at an animal shelter near my home. I think it will show me if this is really the right job for me.',
    },
  },
  {
    id: 'en-b1-speak-5',
    level: 'B1',
    title: 'Şehrime gelen bir turist',
    icon: '🗺️',
    task: 'Şehrine ilk kez gelecek bir turiste öneriler ver: nereleri görmeli, ne yemeli, nelere dikkat etmeli?',
    phrases: ['You must visit …', 'Don’t leave without trying …', 'The best time to go is …', 'Be careful, …'],
    model: {
      voice: 'bf_isabella',
      text: 'If you come to Istanbul, you must visit the old city first. The mosques and the old palace are amazing, so take your camera. Don’t leave without trying a fish sandwich by the sea, and drink some hot tea on a ferry. The best time to go out is early in the morning, before the crowds. Be careful with the traffic, though. It’s much quicker to travel by tram or by boat.',
    },
  },
  {
    id: 'en-b1-speak-6',
    level: 'B1',
    title: 'Okulda telefon yasağı',
    icon: '📵',
    task: '“Okulda cep telefonu yasak olmalı.” Katılıyor musun? Fikrini söyle, bir neden ve bir örnek ver.',
    phrases: ['I agree / I don’t agree that …', 'The main reason is that …', 'For example, …', 'That’s why I think …'],
    model: {
      voice: 'am_michael',
      text: 'I agree that phones should be banned during lessons, but not all day. The main reason is that phones are very distracting. For example, in my class, people often check their messages instead of listening to the teacher. But at lunchtime, students should be able to call their parents or listen to music. That’s why I think the best rule is to keep phones in our bags in class and use them only in the breaks.',
    },
  },
];
