// Stage H4: English B2 writing tasks (100–130 words). Task 1 is the approved sample; keep it word for word.
import type { WritingTask } from './writing-types.ts';

export const EN_B2_WRITING: WritingTask[] = [
  {
    id: 'en-b2-write-1', level: 'B2', title: 'Okul kantini hakkında öneri', icon: '📧', kind: 'E-posta',
    task: 'Okul müdürüne kantin hakkında resmî bir e-posta yaz. Bir sorunu anlat, iki öneri sun ve nedenlerini açıkla.',
    phrases: ['I am writing to …', 'One problem is that …', 'It would be helpful if …', 'This would mean that …', 'I look forward to hearing from you.'],
    selfCheck: ['Resmî bir selamlama ve kapanış kullandım.', 'İki öneri yazdım ve her birinin nedenini açıkladım.', 'Kısaltma (I’m, don’t) kullanmadım.'],
    model: 'Dear Mrs Aydın,\nI am writing to share some ideas about our school canteen. One problem is that the queue is very long during the lunch break, so many students do not have enough time to eat. It would be helpful if the canteen opened ten minutes before the break, because students could buy their food without rushing. My second suggestion is to offer more fresh fruit and fewer sugary snacks. This would mean that students stay more focused in afternoon lessons. I believe both changes are simple and would make a real difference to our school day. Thank you for considering these ideas.\nI look forward to hearing from you.\nYours sincerely,\nDeniz Kaya, 10-B',
  },
  {
    id: 'en-b2-write-2', level: 'B2', title: 'Sosyal medya ve gençler', icon: '📱', kind: 'Görüş yazısı',
    task: 'Sosyal medyanın gençlere etkisi hakkında bir görüş yazısı yaz: iki olumlu yön, bir olumsuz yön ve senin vardığın sonuç.',
    phrases: ['It is often said that …', 'One advantage is that …', 'What is more, …', 'Nevertheless, …', 'All things considered, …'],
    selfCheck: ['İki olumlu ve bir olumsuz yön yazdım.', 'Her fikri bir örnekle destekledim.', 'Sonuç cümlem kendi görüşümü söylüyor.'],
    model: 'It is often said that social media is bad for young people, but the picture is more complicated. One advantage is that teenagers can stay in touch with friends who live far away. What is more, many of them discover new hobbies, from drawing to coding, by following people who share useful videos. Nevertheless, spending hours scrolling can affect sleep and make some users feel that their own lives are boring compared to the perfect photos they see. All things considered, I believe social media is a useful tool, as long as young people set limits and remember that what they see online is not always real.',
  },
  {
    id: 'en-b2-write-3', level: 'B2', title: 'Gönüllülük başvurusu', icon: '🤝', kind: 'Başvuru mektubu',
    task: 'Bir hayvan barınağında yaz boyunca gönüllü çalışmak için başvuru mektubu yaz: neden istediğini, deneyimini ve ne zaman çalışabileceğini anlat.',
    phrases: ['I am writing to apply for …', 'I have always been interested in …', 'Although I have no …, I …', 'I would be available …', 'I would be grateful if …'],
    selfCheck: ['Neden başvurduğumu açıkça yazdım.', 'Deneyimimi ya da becerilerimi anlattım.', 'Resmî bir dil kullandım ve uygun bir kapanış yazdım.'],
    model: 'Dear Mr Yılmaz,\nI am writing to apply for the volunteer position at Patiler Animal Shelter that I saw advertised on your website. I have always been interested in animal care, and I regularly look after my neighbours’ dogs when they are away. Although I have no professional experience, I am hard-working, reliable and not afraid of cleaning or physical work. I believe I could help with feeding, walking and socialising the animals. I would be available from 1 July to the end of August, on weekdays between nine and three. I would be grateful if you could consider my application.\nYours sincerely,\nEce Toprak',
  },
  {
    id: 'en-b2-write-4', level: 'B2', title: 'Beklenmedik misafir', icon: '🚪', kind: 'Hikâye',
    task: '“When I opened the door, I saw someone I had never expected to see.” cümlesiyle başlayan bir hikâye yaz.',
    phrases: ['When I opened the door, …', 'I couldn’t believe …', 'It turned out that …', 'Looking back, …'],
    selfCheck: ['Hikâye verilen cümleyle başlıyor.', 'Geçmiş zamanları doğru kullandım (had, was doing).', 'Hikâyenin şaşırtıcı ya da anlamlı bir sonu var.'],
    model: 'When I opened the door, I saw someone I had never expected to see. Standing there, holding a small suitcase, was my old primary school teacher, Mrs Erdem. I couldn’t believe it, because she had moved to Germany when I was nine. She smiled and asked if my mother was at home. It turned out that she and my mother had been close friends at university, and they had found each other again online. That evening, she showed us photos of the class I had been in, including one of me crying over a broken pencil. Looking back, it was one of the funniest and warmest evenings of my life.',
  },
  {
    id: 'en-b2-write-5', level: 'B2', title: 'Okul gezisi raporu', icon: '🗂️', kind: 'Rapor',
    task: 'Okul müdürü için son okul gezisi hakkında kısa bir rapor yaz: gezinin amacı, iyi giden şeyler, sorunlar ve gelecek için önerin.',
    phrases: ['The aim of this report is to …', 'Overall, …', 'The main problem was that …', 'I would recommend …'],
    selfCheck: ['Raporun amacını ilk cümlede yazdım.', 'İyi giden şeyleri ve sorunları ayrı ayrı yazdım.', 'Somut bir öneriyle bitirdim.'],
    model: 'The aim of this report is to evaluate the Year 10 trip to the Museum of Anatolian Civilisations and to suggest improvements. Overall, the trip was a success. The museum guide was knowledgeable, and students said that seeing the objects made their history lessons much easier to remember. The picnic in the park afterwards was also very popular. The main problem was that the coach left forty minutes late, so we had less time in the museum than planned. In addition, some groups were too large to hear the guide clearly. I would recommend booking the coach company earlier and dividing students into groups of no more than fifteen.',
  },
  {
    id: 'en-b2-write-6', level: 'B2', title: 'Gezilecek bir yer öner', icon: '🗺️', kind: 'E-posta',
    task: 'Türkiye’yi ziyaret edecek yabancı bir arkadaşına bir yer öneren e-posta yaz: neden o yeri seçtiğini, orada ne yapabileceğini ve bir uyarını anlat.',
    phrases: ['It was great to hear from you.', 'If I were you, I would …', 'It’s well worth …', 'Make sure you …', 'Let me know …'],
    selfCheck: ['Yeri ve neden seçtiğimi yazdım.', 'En az iki etkinlik önerdim.', 'Bir uyarı ya da pratik bilgi verdim.'],
    model: 'Hi Lucy,\nIt was great to hear from you. I’m so glad you’re finally coming to Turkey! If I were you, I would spend a few days in Cappadocia. The landscape looks like another planet, with strange rock towers and houses carved into the hills. It’s well worth getting up before sunrise to watch the hot-air balloons, even if you don’t go up in one. You can also explore the underground cities and walk through the valleys. Make sure you bring warm clothes, though, because the nights can be surprisingly cold, even in spring. Let me know your dates, and I’ll try to join you for a weekend.\nLove,\nZehra',
  },
];
