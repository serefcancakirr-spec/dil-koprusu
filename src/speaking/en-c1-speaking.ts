// Stage D6c: English C1 "30 saniye konuş" tasks (original, written for the app). The first two were approved as samples.
import type { SpeakingTask } from './speaking-types.ts';

export const EN_C1_SPEAKING: SpeakingTask[] = [
  {
    id: 'en-c1-speak-1',
    level: 'C1',
    title: 'Yapay zekâ ve öğrenme',
    icon: '🤖',
    task: 'Yapay zekâ öğrencileri tembelleştiriyor mu, yoksa öğrenmeyi kolaylaştırıyor mu? Bir itirazı kabul et, sonra kendi görüşünü savun.',
    phrases: ['It’s often said that …', 'There’s some truth in that.', 'Having said that, I’d argue …', 'Rather than …, we should …'],
    model: {
      voice: 'af_heart',
      text: 'It’s often said that artificial intelligence will make students lazy, and I think there’s some truth in that. If a chatbot writes your essay, you obviously learn very little. Having said that, I’d argue the tool itself isn’t the problem; it’s how we use it. Used wisely, it can explain a difficult idea in five different ways until it finally makes sense. So rather than banning it, schools should teach students when to rely on it, and when to think for themselves.',
    },
  },
  {
    id: 'en-c1-speak-2',
    level: 'C1',
    title: 'Başarı nedir?',
    icon: '🏆',
    task: 'Sence başarı nedir? Kendi tanımını yap, bir örnekle açıkla ve toplumun bakışıyla karşılaştır.',
    phrases: ['To me, … isn’t really about …', 'I’d define it as …', 'Take …, for instance.', 'Society tends to …', 'Personally, though, …'],
    model: {
      voice: 'bm_daniel',
      text: 'To me, success isn’t really about money or fame, although I admit that’s what most people picture first. I’d define it as getting better at something that genuinely matters to you. Take my grandmother, for instance. She never had a career, but she learned to read at sixty, and I can’t think of anyone more successful. Of course, society tends to measure success by results we can see. Personally, though, I think effort and growth deserve far more credit than they get.',
    },
  },
  {
    id: 'en-c1-speak-3',
    level: 'C1',
    title: 'Zor bir karar',
    icon: '⚖️',
    task: 'Verdiğin zor bir kararı anlat: seçenekler nelerdi, onları nasıl tarttın ve sonunda ne oldu?',
    phrases: ['I was torn between … and …', 'What tipped the balance was …', 'In hindsight, …', 'I don’t regret …'],
    model: {
      voice: 'bf_isabella',
      text: 'Last year, I was torn between staying in my old school and moving to a science high school in another city. Staying meant keeping my friends, but moving offered far better labs and teachers. What tipped the balance was a conversation with a student who had made the same move. In hindsight, the first few months were harder than I expected, and I felt quite lonely. Still, I don’t regret it at all, because I’ve grown so much more independent.',
    },
  },
  {
    id: 'en-c1-speak-4',
    level: 'C1',
    title: 'Bir sözü yorumla',
    icon: '💬',
    task: '“Hata yapmayan, bir şey öğrenmez.” Bu söze katılıyor musun? Ne anlama geldiğini açıkla ve nerede sınırı olduğunu söyle.',
    phrases: ['What this saying suggests is that …', 'I’d go along with that, up to a point.', 'Where it falls short is …', 'In other words, …'],
    model: {
      voice: 'am_michael',
      text: 'What this saying suggests is that mistakes aren’t failures, but part of how we learn. I’d go along with that, up to a point. When I get a maths problem wrong and work out why, I usually remember the method for good. Where it falls short is in situations where mistakes are dangerous, such as driving or medicine. In other words, we should feel free to make mistakes where it’s safe, and learn from other people’s where it isn’t.',
    },
  },
  {
    id: 'en-c1-speak-5',
    level: 'C1',
    title: 'Uzaktan mı yüz yüze mi?',
    icon: '💻',
    task: 'Uzaktan öğrenmeyi yüz yüze öğrenmeyle karşılaştır: hangisi kimin için daha uygun, neden?',
    phrases: ['While … , …', 'It largely depends on …', 'For someone who …, …', 'On balance, …'],
    model: {
      voice: 'af_bella',
      text: 'While online learning gives you a lot of freedom, it also demands a great deal of self-discipline. It largely depends on the kind of learner you are. For someone who is organised and motivated, studying from home can actually be more efficient, because there’s no time wasted travelling. But for students who need structure, or who learn by asking questions, a real classroom is hard to replace. On balance, I think a mix of the two works best for most people.',
    },
  },
  {
    id: 'en-c1-speak-6',
    level: 'C1',
    title: 'Yirmi yıl sonra çalışma hayatı',
    icon: '🔮',
    task: 'Sence yirmi yıl sonra çalışma hayatı nasıl olacak? Bir tahminde bulun ve gerekçelendir.',
    phrases: ['In twenty years’ time, I suspect …', 'It’s quite likely that …', 'That said, I doubt …', 'Whatever happens, …'],
    model: {
      voice: 'bf_lily',
      text: 'In twenty years’ time, I suspect many of today’s office jobs will have changed beyond recognition. It’s quite likely that machines will be doing most routine tasks, like writing simple reports. That said, I doubt they’ll replace jobs that depend on trust and empathy, like nursing or teaching. People will probably work fewer hours, but change careers more often. Whatever happens, the ability to keep learning new skills will matter more than any single qualification.',
    },
  },
];
