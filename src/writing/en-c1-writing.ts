// Stage H4: English C1 writing tasks (120–160 words).
import type { WritingTask } from './writing-types.ts';

export const EN_C1_WRITING: WritingTask[] = [
  {
    id: 'en-c1-write-1', level: 'C1', title: 'Ödevlerde yapay zekâ', icon: '🤖', kind: 'Görüş yazısı',
    task: 'Öğrencilerin ödevlerde yapay zekâ araçlarını kullanması hakkında dengeli bir görüş yazısı yaz: iki tarafın görüşleri ve senin sonucun.',
    phrases: ['There is no doubt that …', 'Critics argue that …', 'While it is true that …', 'This is not to say that …', 'On balance, …'],
    selfCheck: ['İki tarafı da hakkını vererek anlattım.', 'Paragraflarımı bağlaçlarla bağladım.', 'Sonucum net ve gerekçeli.'],
    model: 'There is no doubt that AI tools have changed the way students approach homework. Within seconds, a chatbot can summarise a chapter, explain a maths problem or suggest an outline for an essay. Critics argue that this makes students lazy and that teachers can no longer tell whose work they are marking. While it is true that some students simply copy whatever the tool produces, others use it as a patient tutor that answers questions at midnight. This is not to say that schools should allow anything. Clear rules are needed, such as asking students to show their drafts or explain how they used the tool. On balance, I believe banning AI completely would be unrealistic; teaching students to use it honestly and critically is a far more useful lesson.',
  },
  {
    id: 'en-c1-write-2', level: 'C1', title: 'Gençlik merkezi önerisi', icon: '🏙️', kind: 'Öneri',
    task: 'Mahallene bir gençlik merkezi açılması için belediyeye bir öneri yaz: neden gerektiğini, ne olacağını ve beklenen faydaları anlat.',
    phrases: ['This proposal outlines …', 'At present, …', 'It is proposed that …', 'Not only would …, but it would also …', 'I trust that …'],
    selfCheck: ['Sorunu ve ihtiyacı açıkça anlattım.', 'Somut bir plan önerdim.', 'Resmî ve ikna edici bir dil kullandım.'],
    model: 'This proposal outlines the need for a youth centre in the Yeşiltepe district and how it could be set up. At present, teenagers in the area have nowhere to meet after school apart from shopping centres and the street, and the nearest library closes at five. It is proposed that the empty building next to the old market be turned into a centre with a quiet study room, a music studio and a space for workshops run by volunteers. Not only would this give young people a safe place to spend their free time, but it would also bring together different generations, as retired residents could share their skills. I trust that the council will see this as an investment in the future of our neighbourhood.',
  },
  {
    id: 'en-c1-write-3', level: 'C1', title: 'Bir hatadan öğrendiğim', icon: '🔁', kind: 'Kişisel deneme',
    task: 'Yaptığın bir hatayı ve ondan ne öğrendiğini anlatan kişisel bir yazı yaz.',
    phrases: ['Had I known …, I would have …', 'It was only when … that …', 'In hindsight, …', 'What I took away from this is …'],
    selfCheck: ['Hatayı ve sonuçlarını dürüstçe anlattım.', 'Ne öğrendiğimi açıkça yazdım.', 'Devrik ve karmaşık yapılar kullanmayı denedim.'],
    model: 'Last year, I agreed to lead a group project on renewable energy, convinced that I could do most of it myself. I divided the tasks badly, rewrote other people’s sections without asking and stayed up until three in the morning the night before the deadline. It was only when a teammate told me she felt her work had been ignored that I realised how much damage I had done. Had I known how hurt the others were, I would have changed my approach much earlier. In hindsight, my problem was not a lack of effort but a lack of trust. What I took away from this is that leading a team means making space for other people’s ideas, even when they are different from mine.',
  },
  {
    id: 'en-c1-write-4', level: 'C1', title: 'Bir belgesel eleştirisi', icon: '🎭', kind: 'Eleştiri',
    task: 'Okul blogu için izlediğin bir belgesel hakkında eleştiri yaz: konusu, güçlü yanları, zayıf yanı ve kimlere önerdiğin.',
    phrases: ['What sets … apart is …', 'Admittedly, …', 'Where it falls short is …', 'I would wholeheartedly recommend it to …'],
    selfCheck: ['Belgeseli kısaca tanıttım.', 'Güçlü ve zayıf yanları örneklerle anlattım.', 'Kime ve neden önerdiğimi yazdım.'],
    model: 'Deep Silence follows a team of scientists who spend a year studying whales in the freezing waters near Antarctica. What sets this documentary apart is its patience: instead of rushing from one dramatic scene to the next, it lets us watch the ocean in near silence, so that when a whale finally appears, the moment feels genuinely magical. The photography is breathtaking, and the scientists come across as real people rather than experts reading a script. Admittedly, the film sometimes assumes viewers already know a lot about marine biology. Where it falls short is the last twenty minutes, which repeat points made earlier and could easily have been cut. Even so, I would wholeheartedly recommend it to anyone curious about the natural world.',
  },
  {
    id: 'en-c1-write-5', level: 'C1', title: 'Şikâyete resmî yanıt', icon: '✉️', kind: 'E-posta',
    task: 'Bir spor kulübünün öğrenci temsilcisisin. Bir velinin, iptal edilen maç hakkındaki şikâyetine resmî bir yanıt yaz: özür, açıklama ve alınan önlemler.',
    phrases: ['Thank you for bringing … to our attention.', 'Please accept our apologies for …', 'This was due to …', 'We have since …', 'Should you have any further concerns, …'],
    selfCheck: ['Özür diledim ama gereksiz bahaneler sıralamadım.', 'Ne olduğunu ve neden olduğunu açıkladım.', 'Alınan önlemleri somut olarak yazdım.'],
    model: 'Dear Mr Korkmaz,\nThank you for bringing the cancellation of last Saturday’s match to our attention. Please accept our apologies for the inconvenience this caused you and your daughter, who had already travelled to the sports hall. This was due to a last-minute problem with the heating system, which the hall manager reported to us only an hour before the start. Unfortunately, our message reached some families too late. We have since set up a group text service so that every family is informed immediately, and we have arranged a replacement match for 18 March. We would be delighted to see your daughter there. Should you have any further concerns, please do not hesitate to contact me directly.\nYours sincerely,\nBerk Şahin, Student Representative',
  },
  {
    id: 'en-c1-write-6', level: 'C1', title: 'Büyük şehir mi, küçük kasaba mı?', icon: '🏡', kind: 'Tartışma yazısı',
    task: 'Gençlerin büyük bir şehirde mi yoksa küçük bir kasabada mı büyümesinin daha iyi olduğunu tartışan bir yazı yaz.',
    phrases: ['It is widely believed that …', 'By contrast, …', 'Much depends on …', 'Ultimately, …'],
    selfCheck: ['İki seçeneği de karşılaştırdım.', 'Genellemelerden kaçınıp örnek verdim.', 'Sonucum kendi düşüncemi gerekçesiyle söylüyor.'],
    model: 'It is widely believed that young people in big cities have a clear advantage: better schools, more museums and theatres, and a wider choice of universities and jobs. City life also teaches independence, as teenagers learn to use public transport and deal with crowds from an early age. By contrast, children in small towns often enjoy more freedom outdoors, safer streets and closer relationships with neighbours, who may know them by name. Yet small towns can feel limiting for those with unusual interests, and long journeys may be needed to reach specialist courses. Much depends on the individual and on the family’s situation. Ultimately, I would argue that the place matters less than the opportunities a young person is given and the curiosity they bring to it.',
  },
];
