// Stage H4: English B1 writing tasks (70–100 words).
import type { WritingTask } from './writing-types.ts';

export const EN_B1_WRITING: WritingTask[] = [
  {
    id: 'en-b1-write-1', level: 'B1', title: 'Unutamadığım bir gün', icon: '📅', kind: 'Hikâye',
    task: 'Unutamadığın bir günü anlatan bir paragraf yaz: ne oldu, nasıl hissettin, sonunda ne oldu?',
    phrases: ['I will never forget the day …', 'At first, …', 'Suddenly, …', 'I felt …', 'In the end, …'],
    selfCheck: ['Olayları sırayla anlattım.', 'Nasıl hissettiğimi yazdım.', 'Hikâyenin bir sonu var.'],
    model: 'I will never forget the day I got lost in Istanbul. I was eleven, and we were visiting the Grand Bazaar. At first, I was looking at some colourful lamps, and I did not notice that my family had walked away. Suddenly, I was alone among hundreds of people. I felt terrified, but I remembered my mother’s advice and asked a shopkeeper for help. He called my father’s number, which I knew by heart. In the end, my family found me twenty minutes later, and we all laughed with relief.',
  },
  {
    id: 'en-b1-write-2', level: 'B1', title: 'Bozuk kulaklık', icon: '📦', kind: 'E-posta',
    task: 'İnternetten aldığın kulaklık bozuk çıktı. Mağazaya bir e-posta yaz: ne aldığını, sorunun ne olduğunu ve ne istediğini anlat.',
    phrases: ['I am writing about …', 'Unfortunately, …', 'I would like …', 'Could you please …?', 'Best regards,'],
    selfCheck: ['Ne aldığımı ve ne zaman aldığımı yazdım.', 'Sorunu açıkça anlattım.', 'Ne istediğimi kibarca söyledim.'],
    model: 'Dear Sir or Madam,\nI am writing about the wireless headphones I ordered from your website on 3 March. The order number is 48215. Unfortunately, the left side stopped working after only two days, and the battery lasts less than an hour. I have tried charging them with different cables, but nothing has changed. I would like a new pair or my money back. Could you please tell me how I can send the headphones back to you?\nBest regards,\nKerem Aslan',
  },
  {
    id: 'en-b1-write-3', level: 'B1', title: 'Size bir film önerim', icon: '🎬', kind: 'İnceleme',
    task: 'Okul dergisi için sevdiğin bir film ya da kitap hakkında kısa bir yazı yaz: konusu, en iyi yanı, bir eksiği ve kimlere önerdiğin.',
    phrases: ['… is about …', 'The best thing about it is …', 'However, …', 'I would recommend it to …'],
    selfCheck: ['Konuyu sonunu anlatmadan özetledim.', 'Bir iyi ve bir eksik yan yazdım.', 'Kimlere önerdiğimi söyledim.'],
    model: 'My favourite film this year is The Long Road Home. It is about a young girl who travels across the country to find her lost dog. The best thing about it is the friendship between the girl and an old truck driver who helps her. The music is beautiful, and some scenes made me cry. However, the middle part is a bit slow. I would recommend it to anyone who loves animals and adventure stories.',
  },
  {
    id: 'en-b1-write-4', level: 'B1', title: 'Hayalimdeki iş', icon: '🧑‍🚀', kind: 'Anlatım',
    task: 'Gelecekte hangi işi yapmak istediğini ve nedenlerini anlatan bir paragraf yaz. Bu iş için neler yapman gerektiğini de söyle.',
    phrases: ['In the future, I’d like to …', 'because …', 'I’m good at …', 'To do this job, I will need to …', 'I hope …'],
    selfCheck: ['İşi ve en az iki nedenini yazdım.', 'Bu iş için ne yapmam gerektiğini yazdım.', 'Gelecek için would like, will ve hope kullandım.'],
    model: 'In the future, I’d like to be a vet because I have loved animals since I was a child. I’m good at biology, and I am patient and calm, which is important when an animal is scared or in pain. To do this job, I will need to study for six years at university and get some experience at an animal clinic. It will be hard work, but I hope I can open my own clinic in my home town one day.',
  },
  {
    id: 'en-b1-write-5', level: 'B1', title: 'Teşekkür mektubu', icon: '💌', kind: 'Mektup',
    task: 'Değişim programında seni ağırlayan aileye bir teşekkür mektubu yaz: neye teşekkür ettiğini, en sevdiğin anıyı ve yeniden görüşme isteğini anlat.',
    phrases: ['Thank you so much for …', 'I really enjoyed …', 'My favourite moment was …', 'I hope we can …', 'Best wishes,'],
    selfCheck: ['Neye teşekkür ettiğimi açıkça yazdım.', 'Bir anıyı ayrıntısıyla anlattım.', 'Mektubu uygun bir kapanışla bitirdim.'],
    model: 'Dear Mr and Mrs Walker,\nThank you so much for everything you did for me during my two weeks in Bristol. You made me feel like part of your family from the first day. I really enjoyed our walks by the river and your delicious Sunday dinners. My favourite moment was the evening when we cooked Turkish food together and Tom tried to make çay. I hope we can meet again next summer, this time in Ankara.\nBest wishes,\nSelin',
  },
  {
    id: 'en-b1-write-6', level: 'B1', title: 'Okulda telefon', icon: '📵', kind: 'Görüş',
    task: 'Okulda telefon yasağı hakkında düşünceni yaz: bir olumlu yön, bir olumsuz yön ve senin fikrin.',
    phrases: ['Some people think that …', 'On the one hand, …', 'On the other hand, …', 'In my opinion, …'],
    selfCheck: ['Bir olumlu ve bir olumsuz yön yazdım.', 'Kendi fikrimi açıkça söyledim.', 'Bağlaçlarla düşüncelerimi bağladım.'],
    model: 'Some people think that phones should not be allowed at school at all. On the one hand, a ban can help students concentrate in lessons and talk to each other more during breaks. On the other hand, phones can be useful for looking up information or contacting parents in an emergency. In my opinion, students should keep their phones in their bags during lessons, but they should be allowed to use them at lunchtime.',
  },
];
