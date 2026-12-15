// Stage D4b: English B1 stories (original texts written for Dil Köprüsü). "The Last Bus", chapter 1 is the sample
// the teacher approved at the D4 plan; keep it as it is.
import type { SourceStory } from './reading-types.ts';

export const EN_B1_STORIES: SourceStory[] = [
  {
    id: 'en-b1-last-bus',
    level: 'B1',
    title: 'The Last Bus',
    summary: 'Kerem son otobüsü kaçırıyor ve eve karanlıkta yürümek zorunda kalıyor.',
    chapters: [
      {
        title: 'The Missed Bus',
        paragraphs: [
          'Kerem had never [[missed]] the last bus before. He had stayed late at the library to finish his history project, and when he finally looked at his phone, it was already 11:15. The bus left at 11:10. He ran to the stop [[anyway]], [[hoping]] the driver had been late, but the street was empty. His phone [[battery]] was at three [[percent]]. He could call his mother, but she would be worried, and she had told him not to [[stay out]] late. He [[decided]] to walk. It was only four kilometres, [[after all]]. As he [[turned into]] the dark road [[beside]] the park, he [[noticed]] that someone was walking behind him. When he stopped, the [[footsteps]] stopped too.',
        ],
        glosses: {
          missed: { word: 'miss', tr: 'kaçırmak (otobüs, tren)', pos: 'fiil' },
          anyway: { tr: 'yine de', pos: 'zarf' },
          hoping: { word: 'hope', tr: 'ummak', pos: 'fiil' },
          battery: { tr: 'pil, batarya', pos: 'isim' },
          percent: { tr: 'yüzde', pos: 'isim' },
          'stay out': { tr: 'dışarıda kalmak (geç saate kadar)', pos: 'kalıp' },
          decided: { word: 'decide', tr: 'karar vermek', pos: 'fiil' },
          'after all': { tr: 'sonuçta, ne de olsa', pos: 'kalıp' },
          'turned into': { word: 'turn into', tr: '(bir yola) sapmak, girmek', pos: 'kalıp' },
          beside: { tr: 'yanında, yanı başında', pos: 'edat' },
          noticed: { word: 'notice', tr: 'fark etmek', pos: 'fiil' },
          footsteps: { word: 'footstep', tr: 'ayak sesi', pos: 'isim', note: 'çoğulu: footsteps' },
        },
        questions: [
          {
            prompt: 'Why did Kerem miss the bus?',
            options: ['He stayed at the library too long.', 'The bus came early.', 'He lost his phone.', 'He was talking to a friend.'],
            explanation: 'Kerem tarih projesini bitirmek için kütüphanede geç saate kadar kaldı (He had stayed late at the library); saate baktığında otobüs çoktan gitmişti.',
          },
          {
            prompt: 'Why didn’t he call his mother?',
            options: ['He didn’t want her to worry.', 'His phone was broken.', 'She was asleep.', 'He didn’t know her number.'],
            explanation: '“She would be worried, and she had told him not to stay out late”: annesi endişelenecekti ve ona geç saate kalmamasını söylemişti. Telefonu bozuk değil, şarjı yüzde üçtü.',
          },
        ],
      },
      {
        title: 'Footsteps in the Dark',
        paragraphs: [
          'Kerem’s heart was [[beating]] fast. He didn’t [[turn around]]. [[Instead]], he walked faster and took out his phone, [[pretending]] to talk to someone. “Yes, Dad, I’m almost home,” he said loudly, [[although]] the screen was already black. The footsteps behind him got faster too.',
          'At the end of the park, there was a small shop that was still open. Kerem went inside and stood next to the drinks [[fridge]]. The [[shopkeeper]], an old man with glasses, looked up from his newspaper. “Are you all right, son? You look [[pale]].” Kerem told him that someone had been following him since the bus stop. The old man walked to the door and looked out. “There’s a woman out there,” he said. “She’s [[waving]] something. I think she’s looking for you.”',
          'Kerem looked through the window. Under the [[streetlight]] stood a woman in a long coat, [[out of breath]], holding a brown [[wallet]]. Kerem put his hand in his back pocket. It was empty.',
        ],
        glosses: {
          beating: { word: 'beat', tr: '(kalp) atmak', pos: 'fiil' },
          'turn around': { tr: 'arkasını dönmek', pos: 'kalıp' },
          Instead: { word: 'instead', tr: 'bunun yerine', pos: 'zarf' },
          pretending: { word: 'pretend', tr: '-mış gibi yapmak', pos: 'fiil' },
          although: { tr: '-e rağmen, -diği hâlde', pos: 'kalıp', note: 'bağlaç: although + cümle' },
          fridge: { tr: 'buzdolabı', pos: 'isim' },
          shopkeeper: { tr: 'dükkân sahibi, esnaf', pos: 'isim' },
          pale: { tr: 'solgun, benzi atmış', pos: 'sıfat' },
          waving: { word: 'wave', tr: '(el, bir şey) sallamak', pos: 'fiil' },
          streetlight: { tr: 'sokak lambası', pos: 'isim' },
          'out of breath': { tr: 'nefes nefese', pos: 'kalıp' },
          wallet: { tr: 'cüzdan', pos: 'isim' },
        },
        questions: [
          {
            prompt: 'Why did Kerem pretend to talk on the phone?',
            options: ['To make the person behind him think he was not alone', 'Because his father had called him', 'To ask for a taxi', 'Because the shopkeeper told him to'],
            explanation: 'Telefonun ekranı zaten kararmıştı (the screen was already black); Kerem arkasındaki kişiye yalnız olmadığını göstermek için konuşuyormuş gibi yaptı. Babası onu aramamıştı.',
          },
          {
            prompt: 'What was the woman holding?',
            options: ['A brown wallet', 'A phone', 'A newspaper', 'A bus ticket'],
            explanation: '“Holding a brown wallet”: kadının elinde kahverengi bir cüzdan vardı. Kerem cebine bakınca cebinin boş olduğunu gördü; cüzdan onundu.',
          },
        ],
      },
      {
        title: 'A Surprise at the Gate',
        paragraphs: [
          'Kerem opened the door slowly. The woman smiled. “You’re Kerem Aydın, aren’t you? I work at the library. You left this on the table next to the [[photocopier]].” She [[handed]] him the wallet. “I saw your student card inside, and I knew you had just left. I’ve been trying to [[catch up with]] you since the bus stop!”',
          'Kerem felt [[embarrassed]]. “I’m so sorry. I thought you were… I mean, I was a bit [[scared]].” The librarian laughed. “Don’t worry. If I were you, I’d be scared too. It’s very late.” She [[offered]] to drive him home because she lived in the same [[neighbourhood]].',
          'When they arrived, his mother was waiting at the garden gate. She had called his phone ten times. Kerem [[expected]] her to be angry, but she just hugged him [[tightly]]. Later that night, he [[charged]] his phone and put his wallet in his bag. Then he set two [[alarms]]: one for the morning, and one for 10:45 p.m., for his next evening at the library.',
        ],
        glosses: {
          photocopier: { tr: 'fotokopi makinesi', pos: 'isim' },
          handed: { word: 'hand', tr: '(eline) vermek, uzatmak', pos: 'fiil', note: 'hikâyede: handed; isim olarak hand “el” demek' },
          'catch up with': { tr: '(birine) yetişmek', pos: 'kalıp' },
          embarrassed: { tr: 'mahcup, utanmış', pos: 'sıfat' },
          scared: { tr: 'korkmuş', pos: 'sıfat' },
          offered: { word: 'offer', tr: 'teklif etmek, önermek', pos: 'fiil' },
          neighbourhood: { tr: 'mahalle, semt', pos: 'isim', note: 'Amerikan yazımı neighborhood' },
          expected: { word: 'expect', tr: 'beklemek, ummak', pos: 'fiil' },
          tightly: { tr: 'sıkıca', pos: 'zarf' },
          charged: { word: 'charge', tr: 'şarj etmek', pos: 'fiil' },
          alarms: { word: 'alarm', tr: 'alarm (çalar saat)', pos: 'isim', note: 'set an alarm: alarm kurmak' },
        },
        questions: [
          {
            prompt: 'Who was the woman?',
            options: ['Someone who works at the library', 'Kerem’s history teacher', 'The shopkeeper’s wife', 'A neighbour of Kerem’s mother'],
            explanation: 'Kadın “I work at the library” diyor: kütüphanede çalışıyor ve Kerem’in fotokopi makinesinin yanında unuttuğu cüzdanı getiriyor.',
          },
          {
            prompt: 'What did Kerem do before he went to sleep?',
            options: ['He set an alarm for his next library visit.', 'He called the librarian to thank her.', 'He bought a new wallet.', 'He finished his history project.'],
            explanation: 'İki alarm kurdu; biri sabah için, biri de bir dahaki kütüphane akşamında saat 22.45 için (for his next evening at the library). Böylece son otobüsü bir daha kaçırmayacak.',
          },
        ],
      },
    ],
  },
  {
    id: 'en-b1-summer-job',
    level: 'B1',
    title: 'The Summer Job',
    summary: 'Zeynep yazın sahildeki bir kafede çalışıyor; bir hata yapıyor ve çok şey öğreniyor.',
    chapters: [
      {
        title: 'First Day',
        paragraphs: [
          'Last summer, Zeynep got her first job at a small café by the sea in Ayvalık. She was sixteen, and she wanted to save money for a new laptop. The [[owner]], Mrs Demir, was a [[strict]] but [[fair]] woman who had [[run]] the café for twenty years. “Here, we listen to our customers first,” she said on Zeynep’s first morning. “Then we answer.”',
          'The first day was harder than Zeynep had [[imagined]]. She had to carry [[trays]] full of glasses, remember long orders and [[wipe]] the tables every few minutes. By two o’clock, her feet [[ached]], and she had already dropped a teaspoon in a customer’s [[lap]]. “Don’t worry,” the woman said kindly. “I used to work as a [[waitress]] when I was your age.”',
          'In the evening, Zeynep counted her [[tips]]: forty-five lira. It wasn’t much, but she was [[proud]] of it. She was so tired that she fell asleep on the bus home.',
        ],
        glosses: {
          owner: { tr: 'sahip, işletmeci', pos: 'isim' },
          strict: { tr: 'sıkı, katı (kurallara bağlı)', pos: 'sıfat' },
          fair: { tr: 'adil, hakkaniyetli', pos: 'sıfat' },
          run: { tr: '(bir işletmeyi) yönetmek, işletmek', pos: 'fiil', note: 'hikâyede: had run (yönetiyordu)' },
          imagined: { word: 'imagine', tr: 'hayal etmek, düşünmek', pos: 'fiil' },
          trays: { word: 'tray', tr: 'tepsi', pos: 'isim', note: 'çoğulu: trays' },
          wipe: { tr: 'silmek (bezle)', pos: 'fiil' },
          ached: { word: 'ache', tr: 'ağrımak, sızlamak', pos: 'fiil' },
          lap: { tr: 'kucak', pos: 'isim' },
          waitress: { tr: 'garson (kadın)', pos: 'isim', note: 'erkek için waiter' },
          tips: { word: 'tip', tr: 'bahşiş', pos: 'isim', note: 'çoğulu: tips' },
          proud: { tr: 'gururlu', pos: 'sıfat', note: 'proud of: -den gurur duymak' },
        },
        questions: [
          {
            prompt: 'Why did Zeynep want a summer job?',
            options: ['To save money for a laptop', 'To learn how to cook', 'To meet new friends', 'To help her family’s café'],
            explanation: '“She wanted to save money for a new laptop”: yeni bir dizüstü bilgisayar için para biriktirmek istiyordu.',
          },
          {
            prompt: 'What did the customer say after Zeynep dropped the teaspoon?',
            options: ['She had worked as a waitress before.', 'She wanted to see the owner.', 'She wanted a new teaspoon.', 'She would never come back.'],
            explanation: 'Kadın “I used to work as a waitress when I was your age” diyor: o da gençken garsonluk yapmış, bu yüzden Zeynep’i anlıyor.',
          },
        ],
      },
      {
        title: 'The Wrong Order',
        paragraphs: [
          'In her third week, a large family came in at lunchtime. The father ordered quickly, and Zeynep wrote everything down: four [[grilled]] fish, two salads and a plate of chips. At the end, he added, “One fish without the [[sauce]], please. My son is [[allergic]] to nuts.” Zeynep [[nodded]], but the café was busy, and she forgot to write the last part.',
          'Ten minutes later, she carried the plates to their table. The boy was about to take a [[bite]] when his father suddenly stopped him. “Is there [[walnut]] sauce on this?” he asked. Zeynep’s face went red. She took the plate back to the kitchen [[immediately]] and told the cook what had happened.',
          'She was sure she would [[lose her job]]. But when she told Mrs Demir, the owner didn’t shout. “You made a mistake, and you [[admitted]] it at once,” she said. “That’s the most important thing. From now on, read every order back to the customer before you leave the table.” Zeynep never forgot that [[advice]].',
        ],
        glosses: {
          grilled: { tr: 'ızgara (yapılmış)', pos: 'sıfat' },
          sauce: { tr: 'sos', pos: 'isim' },
          allergic: { tr: 'alerjisi olan', pos: 'sıfat', note: 'allergic to nuts: kuruyemişe alerjisi olan' },
          nodded: { word: 'nod', tr: 'başını sallamak (evet anlamında)', pos: 'fiil' },
          bite: { tr: 'ısırık, lokma', pos: 'isim', note: 'take a bite: bir ısırık almak' },
          walnut: { tr: 'ceviz', pos: 'isim' },
          immediately: { tr: 'hemen, derhal', pos: 'zarf' },
          'lose her job': { word: 'lose your job', tr: 'işini kaybetmek', pos: 'kalıp' },
          admitted: { word: 'admit', tr: 'itiraf etmek, kabul etmek', pos: 'fiil' },
          advice: { tr: 'tavsiye, öğüt', pos: 'isim', note: 'sayılamaz: an advice denmez, a piece of advice denir' },
        },
        questions: [
          {
            prompt: 'Why was the father worried about the fish?',
            options: ['His son is allergic to nuts.', 'The fish was cold.', 'The order was very late.', 'The plate was dirty.'],
            explanation: 'Baba en başta oğlunun kuruyemişe alerjisi olduğunu söylemişti (My son is allergic to nuts); balığın üstünde cevizli sos olup olmadığını bu yüzden soruyor.',
          },
          {
            prompt: 'What did Mrs Demir tell Zeynep to do from now on?',
            options: ['Read every order back to the customer', 'Work only in the kitchen', 'Write orders more quickly', 'Ask the cook to take the orders'],
            explanation: '“Read every order back to the customer before you leave the table”: masadan ayrılmadan önce her siparişi müşteriye yüksek sesle tekrar okumalı.',
          },
        ],
      },
      {
        title: 'The Last Week',
        paragraphs: [
          'By the end of August, Zeynep could carry three plates at the same time, and she knew the [[regular]] customers [[by name]]. The old man who came every morning always had a tea and a [[cheese toastie]]. The two sisters from İzmir never ordered anything without asking about the [[dessert]] of the day.',
          'On her last day, Mrs Demir called her to the [[counter]]. “I’ve worked with a lot of young people,” she said, “but you learned faster than most of them. If you want to come back next summer, [[the job is yours]].” Then she gave Zeynep an [[envelope]]. Inside, there was her last week’s [[salary]] and a small card that said: Listen first. Then answer.',
          'In September, Zeynep finally bought her laptop. She also bought something she hadn’t [[planned]]: a small notebook, where she wrote down every [[useful]] thing she had learned that summer. On the first page, she wrote Mrs Demir’s rule.',
        ],
        glosses: {
          regular: { tr: 'düzenli gelen, daimi', pos: 'sıfat', note: 'regular customer: müdavim' },
          'cheese toastie': { tr: 'kaşarlı tost', pos: 'kalıp', note: 'İngiliz İngilizcesi' },
          'by name': { tr: 'adıyla, ismen', pos: 'kalıp' },
          dessert: { tr: 'tatlı (yemek sonu)', pos: 'isim' },
          counter: { tr: 'tezgâh', pos: 'isim' },
          'the job is yours': { tr: 'iş senin (seni işe alırım)', pos: 'kalıp' },
          envelope: { tr: 'zarf', pos: 'isim' },
          salary: { tr: 'maaş', pos: 'isim' },
          planned: { word: 'plan', tr: 'planlamak', pos: 'fiil' },
          useful: { tr: 'faydalı, işe yarar', pos: 'sıfat' },
        },
        questions: [
          {
            prompt: 'What did the two sisters from İzmir always do?',
            options: ['They asked about the dessert of the day.', 'They had a tea and a cheese toastie.', 'They sat at the counter.', 'They paid with an envelope.'],
            explanation: '“Never ordered anything without asking about the dessert of the day”: iki kız kardeş günün tatlısını sormadan hiçbir şey sipariş etmezdi. Çay ve tost her sabah gelen yaşlı adamındı.',
          },
          {
            prompt: 'What did Mrs Demir offer Zeynep?',
            options: ['A job for next summer', 'A new laptop', 'A job in İzmir', 'Free desserts for a year'],
            explanation: '“If you want to come back next summer, the job is yours”: Bayan Demir, Zeynep’e gelecek yaz için yeniden iş teklif ediyor.',
          },
        ],
      },
    ],
  },
];
