// Stage E6a: for every English A1–B1 grammar topic, four more examples (so each topic has 8) and the explanation in English
// ("Türkçe | English" on the topic page). The teacher approved the "to be" and B1 Present Perfect samples as written.
// Original sentences written for Dil Köprüsü. Older examples and the Turkish texts are not changed.
import type { TopicExtra } from './grammar-types.ts';

export const EN_EXTRA_A1_B1: Record<string, TopicExtra> = {
  // A1
  'en-a1-be': {
    examples: [
      ['My parents are teachers.', 'Annem ve babam öğretmen.'],
      ['It isn’t cold today.', 'Bugün hava soğuk değil.'],
      ['Are you from İzmir? — Yes, I am.', 'İzmirli misin? — Evet.'],
      ['Where are my keys?', 'Anahtarlarım nerede?'],
    ],
    en: {
      when: 'Use “be” to say who or what someone is, where they are, how old they are and how they feel.',
      head: ['', 'Positive', 'Negative', 'Question'],
      warning: 'Use “be” for age: **I am 14.** or **I am 14 years old.** — “I have 14 years” is wrong.',
    },
  },
  'en-a1-have-got': {
    examples: [
      ['He’s got blue eyes.', 'Onun mavi gözleri var.'],
      ['They’ve got a big garden.', 'Onların büyük bir bahçesi var.'],
      ['My grandmother hasn’t got a mobile phone.', 'Büyükannemin cep telefonu yok.'],
      ['Has your school got a library? — Yes, it has.', 'Okulunuzun kütüphanesi var mı? — Evet, var.'],
    ],
    en: {
      when: 'Use “have got” to talk about things you own, your family and what people look like (I’ve got a cat. She’s got brown eyes.).',
      head: ['', 'Positive', 'Negative', 'Question'],
      warning: 'Use **has got** with he, she and it: “She have got” is wrong. Short answers: **Yes, I have. / No, she hasn’t.**',
    },
  },
  'en-a1-present-simple': {
    examples: [
      ['The shop opens at nine.', 'Dükkân dokuzda açılır.'],
      ['My cousins live in Trabzon.', 'Kuzenlerim Trabzon’da yaşıyor.'],
      ['He doesn’t like rainy days.', 'Yağmurlu günleri sevmez.'],
      ['Do you walk to school? — No, I don’t.', 'Okula yürüyerek mi gidiyorsun? — Hayır.'],
    ],
    en: {
      when: 'Use the present simple for things that happen always, every day or usually, for habits and for facts that do not change.',
      head: ['', 'Positive', 'Negative', 'Question'],
      warning: 'With he, she and it, add **-s** to the verb in positive sentences: works, watches, studies. But after **doesn’t** and **Does** the verb has no -s: “She doesn’t works” is wrong, **She doesn’t work** is right.',
    },
  },
  'en-a1-present-continuous': {
    examples: [
      ['My mum is talking on the phone.', 'Annem telefonda konuşuyor.'],
      ['Listen! The baby is crying.', 'Dinle! Bebek ağlıyor.'],
      ['I’m not sleeping. I’m reading.', 'Uyumuyorum. Kitap okuyorum.'],
      ['Are they playing in the garden? — Yes, they are.', 'Bahçede mi oynuyorlar? — Evet.'],
    ],
    en: {
      when: 'Use the present continuous for things that are happening now, at the moment of speaking (now, at the moment, Look!, Listen!).',
      head: ['', 'Positive', 'Negative', 'Question'],
      warning: 'The form is **be + verb-ing**; do not forget “be”: “I reading” is wrong, **I’m reading** is right. Spelling: make → making, swim → swimming.',
    },
  },
  'en-a1-there-is': {
    examples: [
      ['There’s a cat under the table.', 'Masanın altında bir kedi var.'],
      ['There are two bakeries in our street.', 'Sokağımızda iki fırın var.'],
      ['There aren’t any trees in the playground.', 'Oyun alanında hiç ağaç yok.'],
      ['Is there a bus stop near here? — Yes, there is.', 'Yakınlarda bir otobüs durağı var mı? — Evet, var.'],
    ],
    en: {
      when: 'Use “there is / there are” to say that something is or is not in a place.',
      head: ['', 'Positive', 'Negative', 'Question'],
      rows: [
        ['One thing', 'There is (There’s) a…', 'There isn’t a…', 'Is there a…?'],
        ['More than one', 'There are some…', 'There aren’t any…', 'Are there any…?'],
      ],
      warning: 'Do not use “have” for this: “In my room has a bed” is wrong, **There is a bed in my room.** is right.',
    },
  },
  'en-a1-articles': {
    examples: [
      ['My uncle is an engineer.', 'Amcam bir mühendis.'],
      ['I bought a new bag. The bag is blue.', 'Yeni bir çanta aldım. Çanta mavi.'],
      ['Can you open the window, please?', 'Pencereyi açabilir misin lütfen?'],
      ['There’s an old castle in the city.', 'Şehirde eski bir kale var.'],
    ],
    en: {
      when: 'Use them before nouns. Use “a / an” when you talk about one thing for the first time. Use “the” for a thing that both the speaker and the listener know.',
      head: ['', 'When?', 'Example'],
      rows: [
        ['a', 'before a word that starts with a consonant sound', 'a book, a university'],
        ['an', 'before a word that starts with a vowel sound', 'an apple, an hour'],
        ['the', 'a thing we know, the only one, or a thing we talked about before', 'the sun, the book on the table'],
      ],
      warning: 'Look at the **sound**, not the letter: **an hour** (the h is silent), **a university** (it starts with a “you” sound). Do not forget “a/an” with jobs: **She is a doctor.**',
    },
  },
  'en-a1-plurals': {
    examples: [
      ['There are five buses in the car park.', 'Otoparkta beş otobüs var.'],
      ['Wash your feet before bed.', 'Yatmadan önce ayaklarını yıka.'],
      ['These babies are twins.', 'Bu bebekler ikiz.'],
      ['How many people are in your family?', 'Ailende kaç kişi var?'],
    ],
    en: {
      when: 'Use a plural noun when you talk about more than one thing. In English we also use the plural after a number: **two books** (in Turkish “iki kitap”).',
      head: ['Rule', 'Example'],
      rows: [
        ['Most nouns: + s', 'book → books, car → cars'],
        ['Nouns that end in -s, -sh, -ch, -x: + es', 'bus → buses, watch → watches, box → boxes'],
        ['Consonant + y: y → ies', 'city → cities, baby → babies'],
        ['-f / -fe: → ves', 'knife → knives, leaf → leaves'],
        ['Irregular', 'man → men, woman → women, child → children, foot → feet, tooth → teeth, person → people'],
      ],
      warning: 'After a number the noun is **plural**: “three apple” is wrong, **three apples** is right. “people” is already plural: **people are**.',
    },
  },
  'en-a1-possessives': {
    examples: [
      ['Is this your pencil?', 'Bu senin kalemin mi?'],
      ['His favourite colour is green.', 'Onun en sevdiği renk yeşil.'],
      ['The cat is playing with its toy.', 'Kedi oyuncağıyla oynuyor.'],
      ['My cousins’ house is very big.', 'Kuzenlerimin evi çok büyük.'],
    ],
    en: {
      when: 'Use them to say who something belongs to. Put “my, your…” before the noun. With names, add **’s**: **Ali’s bag**.',
      head: ['Person', 'Possessive', 'Example'],
      warning: 'Use **his** for a man or boy and **her** for a woman or girl. **its** (belonging to it) is different from **it’s** (it is): “The dog wants its food.”',
    },
  },
  'en-a1-can': {
    examples: [
      ['She can play the piano.', 'Piyano çalabilir.'],
      ['We can’t go out. It’s raining.', 'Dışarı çıkamayız. Yağmur yağıyor.'],
      ['Can your sister swim? — Yes, she can.', 'Kız kardeşin yüzebilir mi? — Evet.'],
      ['Can I borrow your ruler?', 'Cetvelini ödünç alabilir miyim?'],
    ],
    en: {
      when: 'Use “can” to talk about abilities (I can swim.) and to ask for permission (Can I come in?).',
      head: ['', 'Positive', 'Negative', 'Question'],
      rows: [['All persons', 'can swim', 'can’t (cannot) swim', 'Can you swim?']],
      warning: 'After “can” the verb is in its **base form**, with no “to”: “She can to swim” and “She can swims” are wrong, **She can swim** is right. “can” is the same for everyone (there is no “he cans”).',
    },
  },
  'en-a1-imperatives': {
    examples: [
      ['Close your eyes.', 'Gözlerini kapat.'],
      ['Don’t be late!', 'Geç kalma!'],
      ['Please write your name here.', 'Lütfen adını buraya yaz.'],
      ['Don’t eat in the classroom.', 'Sınıfta yemek yeme.'],
    ],
    en: {
      when: 'Use the imperative to tell someone to do or not to do something: instructions, rules and warnings.',
      head: ['', 'Form', 'Example'],
      rows: [
        ['Positive', 'base form of the verb', 'Open the door.'],
        ['Negative', 'Don’t + base form', 'Don’t open the door.'],
        ['Polite', 'add please', 'Sit down, please.'],
      ],
      warning: 'Do not say the subject (you), and use the base form of the verb. For the negative always use **Don’t**: “Not run!” and “No run!” are wrong, **Don’t run!** is right.',
    },
  },
  // A2
  'en-a2-past-be': {
    examples: [
      ['My grandparents were teachers.', 'Büyükannem ve büyükbabam öğretmendi.'],
      ['It was very hot last summer.', 'Geçen yaz hava çok sıcaktı.'],
      ['The shop wasn’t open on Sunday.', 'Dükkân pazar günü açık değildi.'],
      ['Where were you at six o’clock? — I was at the gym.', 'Saat altıda neredeydin? — Spor salonundaydım.'],
    ],
    en: {
      when: 'Use “was / were” to say who or what someone was, where they were and how they were in the past. It is the past form of “be”.',
      head: ['', 'Positive', 'Negative', 'Question'],
      warning: 'Use **was** with “I” (not “I were”). “you” takes **were**, even for one person: **You were right.**',
    },
  },
  'en-a2-past-simple': {
    examples: [
      ['I played basketball after school.', 'Okuldan sonra basketbol oynadım.'],
      ['We saw a great film two days ago.', 'İki gün önce harika bir film izledik.'],
      ['My brother didn’t come to the party.', 'Erkek kardeşim partiye gelmedi.'],
      ['Where did you go last summer?', 'Geçen yaz nereye gittin?'],
    ],
    en: {
      when: 'Use the past simple for finished actions at a known time in the past (yesterday, last week, in 2020, two days ago).',
      head: ['', 'Form', 'Example'],
      rows: [
        ['Positive (regular verb)', 'verb + -ed', 'work → worked, live → lived, stop → stopped, study → studied'],
        ['Positive (irregular verb)', 'learn each one', 'go → went, see → saw, have → had, buy → bought'],
        ['Negative', 'didn’t + base form', 'I didn’t go.'],
        ['Question', 'Did + subject + base form', 'Did you see it?'],
      ],
      warning: 'After “didn’t” and “Did” the verb is in its base form: “I didn’t went” is wrong, **I didn’t go** is right. “Did you saw?” is wrong, **Did you see?** is right.',
    },
  },
  'en-a2-going-to': {
    examples: [
      ['She’s going to buy a new bike.', 'Yeni bir bisiklet alacak.'],
      ['Be careful! You’re going to fall.', 'Dikkat et! Düşeceksin.'],
      ['We aren’t going to watch TV tonight.', 'Bu akşam televizyon izlemeyeceğiz.'],
      ['Are you going to call Ayşe? — Yes, I am.', 'Ayşe’yi arayacak mısın? — Evet.'],
    ],
    en: {
      when: 'Use “be going to” for plans you made before (What are you going to do tomorrow?) and for things that will happen because you can see a sign now (Look at the clouds! It’s going to rain.).',
      head: ['', 'Positive', 'Negative', 'Question'],
      warning: 'Do not forget “be”, and use the base form after “going to”: “I going to play” and “I’m going to played” are wrong, **I’m going to play** is right.',
    },
  },
  'en-a2-will': {
    examples: [
      ['I’m thirsty. — I’ll get you some water.', 'Susadım. — Sana biraz su getireyim.'],
      ['People will live on Mars one day.', 'İnsanlar bir gün Mars’ta yaşayacak.'],
      ['Don’t worry. It won’t take long.', 'Merak etme. Uzun sürmeyecek.'],
      ['Will you be at home this evening?', 'Bu akşam evde olacak mısın?'],
    ],
    en: {
      when: 'Use “will” for predictions about the future (I think…), for decisions you make at the moment of speaking, and for promises and offers.',
      head: ['', 'Positive', 'Negative', 'Question'],
      rows: [['All persons', 'will help (’ll help)', 'will not (won’t) help', 'Will you help…?']],
      warning: 'After “will” use the base form, with no “to”: “She will to come” is wrong, **She will come** is right. The negative is **won’t** (there is no “willn’t”).',
    },
  },
  'en-a2-comparatives': {
    examples: [
      ['A plane is faster than a train.', 'Uçak trenden daha hızlıdır.'],
      ['My bag is heavier than yours.', 'Benim çantam seninkinden daha ağır.'],
      ['This is the most expensive phone in the shop.', 'Bu, dükkândaki en pahalı telefon.'],
      ['Who is the youngest student in your class?', 'Sınıfındaki en küçük öğrenci kim?'],
    ],
    en: {
      when: 'Use comparatives to compare two things (bigger) and superlatives to say that one thing in a group is the most… (the biggest).',
      head: ['Adjective', 'More …', 'The most …'],
      rows: [
        ['Short: old', 'older than', 'the oldest'],
        ['Ends in -e: nice', 'nicer than', 'the nicest'],
        ['Consonant–vowel–consonant: big', 'bigger than', 'the biggest'],
        ['Ends in -y: happy', 'happier than', 'the happiest'],
        ['Long: beautiful', 'more beautiful than', 'the most beautiful'],
        ['Irregular: good / bad', 'better / worse than', 'the best / the worst'],
      ],
      warning: 'Do not use “more” with -er: “more bigger” is wrong, **bigger** is right. Use **than** (not “then”) after a comparative.',
    },
  },
  'en-a2-quantifiers': {
    examples: [
      ['Would you like some cake?', 'Biraz kek ister misin?'],
      ['There aren’t many students in the library today.', 'Bugün kütüphanede çok öğrenci yok.'],
      ['How much money have you got?', 'Ne kadar paran var?'],
      ['She has a lot of friends.', 'Onun çok arkadaşı var.'],
    ],
    en: {
      when: 'Use them to talk about quantity. First check if the noun is countable (apple → apples) or uncountable (water, money, bread).',
      head: ['', 'Countable (plural)', 'Uncountable'],
      rows: [
        ['Positive', 'some apples', 'some water'],
        ['Negative and questions', 'any apples', 'any water'],
        ['A lot (negative / question)', 'many apples', 'much water'],
        ['How many? / How much?', 'How many apples?', 'How much water?'],
        ['A lot (positive)', 'a lot of apples', 'a lot of water'],
      ],
      warning: 'Uncountable nouns have no plural: “moneys, breads, informations” are wrong. Use **some** in questions when you offer something: **Would you like some tea?**',
    },
  },
  'en-a2-frequency': {
    examples: [
      ['I usually do my homework after dinner.', 'Ödevimi genellikle akşam yemeğinden sonra yaparım.'],
      ['They are never late for school.', 'Okula asla geç kalmazlar.'],
      ['Do you often go to the cinema?', 'Sık sık sinemaya gider misin?'],
      ['My grandmother rarely watches TV.', 'Büyükannem nadiren televizyon izler.'],
    ],
    en: {
      when: 'Use them to say how often you do something. They usually go with the present simple.',
      head: ['Adverb', 'How often?'],
      rows: [
        ['always', 'every time'],
        ['usually', 'most of the time'],
        ['often', 'many times'],
        ['sometimes', 'some of the time'],
        ['rarely', 'not often'],
        ['never', 'not at any time'],
      ],
      warning: 'Put the adverb **before a normal verb** but **after “be”**: **I often go…** but **He is often late.** “never” is already negative, so do not use it with “don’t”.',
    },
  },
  'en-a2-time-prepositions': {
    examples: [
      ['The shops close at midnight.', 'Dükkânlar gece yarısı kapanıyor.'],
      ['We have a test on Friday.', 'Cuma günü sınavımız var.'],
      ['My birthday is in July.', 'Doğum günüm temmuzda.'],
      ['What do you do at the weekend?', 'Hafta sonu ne yaparsın?'],
    ],
    en: {
      when: 'Use them to say when something happens. Turkish uses “-de” for all of them; English changes the word for different kinds of time.',
      head: ['', 'For what?', 'Example'],
      rows: [
        ['at', 'times and some fixed phrases', 'at 7 o’clock, at night, at the weekend'],
        ['on', 'days and dates', 'on Monday, on 29 October, on my birthday'],
        ['in', 'months, seasons, years, parts of the day', 'in May, in winter, in 2025, in the morning'],
      ],
      warning: '**in the morning / in the evening** but **at night**. For the morning of one day, use **on**: **on Monday morning**. Do not use a preposition with “next, last, every, this”: **next week** (not “in next week”).',
    },
  },
  'en-a2-object-pronouns': {
    examples: [
      ['Please give it to me.', 'Lütfen onu bana ver.'],
      ['My grandparents live with us.', 'Büyükannem ve büyükbabam bizimle yaşıyor.'],
      ['I like these shoes. Where did you buy them?', 'Bu ayakkabıları beğendim. Onları nereden aldın?'],
      ['Ask her about the homework.', 'Ödevi ona sor.'],
    ],
    en: {
      when: 'Use them after a verb or a preposition (with, for, to…) to talk about a person or a thing.',
      head: ['Subject', 'Object', 'Example'],
      warning: 'Do not use subject pronouns (I, he, they) after a verb or a preposition: “Come with I” is wrong, **Come with me** is right.',
    },
  },
  'en-a2-present-perfect-intro': {
    examples: [
      ['I’ve read this book three times.', 'Bu kitabı üç kez okudum.'],
      ['He has never been on a plane.', 'Hiç uçağa binmedi.'],
      ['Has she ever played tennis? — No, she hasn’t.', 'Hiç tenis oynadı mı? — Hayır.'],
      ['We’ve been to Ankara, but we haven’t been to Van.', 'Ankara’ya gittik ama Van’a hiç gitmedik.'],
    ],
    en: {
      when: 'Use the present perfect for experiences in your life when you do not say when they happened (Have you ever been to Paris?). If you say when, use the past simple.',
      head: ['', 'Positive', 'Negative', 'Question'],
      warning: 'The form is **have/has + past participle**: go → gone, see → seen, eat → eaten, be → been. Do not use it with a finished time (yesterday, in 2020, ago): “I have seen it yesterday” is wrong, **I saw it yesterday** is right.',
    },
  },
  // B1
  'en-b1-present-perfect': {
    examples: [
      ['She hasn’t called me since Friday.', 'Cumadan beri beni aramadı.'],
      ['I’ve already seen this film twice.', 'Bu filmi zaten iki kez izledim.'],
      ['They haven’t arrived yet.', 'Henüz gelmediler.'],
      ['How long have you had this phone? — For about a year.', 'Bu telefon ne zamandır sende? — Yaklaşık bir yıldır.'],
    ],
    en: {
      when: 'Use the present perfect for situations that started in the past and are still true now (for / since), for things that happened a moment ago (just), and to say whether something we expected has happened (already / yet). At A2 we used it for experiences; here we focus on the link with now.',
      head: ['Word', 'Meaning', 'Example'],
      rows: [
        ['for', 'a length of time', 'for two years, for a long time'],
        ['since', 'the starting point', 'since 2020, since Monday'],
        ['just', 'a moment ago (before the main verb)', 'I’ve just eaten.'],
        ['already', 'earlier than expected (before the main verb)', 'She’s already left.'],
        ['yet', 'until now (at the end; in negatives and questions)', 'I haven’t finished yet. Have you finished yet?'],
      ],
      warning: 'Turkish uses the present tense in “Beş yıldır burada yaşıyorum”, but English needs the present perfect: “I am living here for five years” is wrong, **I have lived here for five years** is right. Use **for** + a length of time and **since** + a starting point: “since three years” is wrong, **for three years** is right.',
    },
  },
  'en-b1-past-continuous': {
    examples: [
      ['I was walking home when I saw an old friend.', 'Eve yürüyordum, o sırada eski bir arkadaşımı gördüm.'],
      ['The children were playing outside all afternoon.', 'Çocuklar bütün öğleden sonra dışarıda oynuyordu.'],
      ['She wasn’t listening when the teacher explained the homework.', 'Öğretmen ödevi anlatırken o dinlemiyordu.'],
      ['Were you sleeping when I called?', 'Aradığımda uyuyor muydun?'],
    ],
    en: {
      when: 'Use the past continuous for actions that were in progress at a moment in the past, and when one action interrupts another (the long action in the past continuous, the short one in the past simple).',
      head: ['', 'Positive', 'Negative', 'Question'],
      warning: '**when** usually goes with the short action (past simple), **while** with the long action (past continuous): **I was sleeping when the phone rang.** State verbs such as “know, like, want” do not take -ing: “I was knowing” is wrong.',
    },
  },
  'en-b1-used-to': {
    examples: [
      ['We used to spend every summer in the village.', 'Eskiden her yazı köyde geçirirdik.'],
      ['He used to be very shy.', 'Eskiden çok utangaçtı.'],
      ['I didn’t use to like vegetables, but now I love them.', 'Eskiden sebze sevmezdim ama şimdi bayılıyorum.'],
      ['Where did you use to play when you were a child?', 'Çocukken nerede oynardın?'],
    ],
    en: {
      when: 'Use “used to” for habits that you had in the past but do not have now, and for things that were true in the past but are not true now.',
      head: ['', 'Form', 'Example'],
      rows: [
        ['Positive', 'used to + base form', 'I used to play the violin.'],
        ['Negative', 'didn’t use to + base form', 'She didn’t use to like coffee.'],
        ['Question', 'Did + subject + use to…?', 'Did you use to live here?'],
      ],
      warning: 'In negatives and questions the “d” goes: **didn’t use to**, **Did you use to…?** “used to” is only for the past; for a present habit use the present simple: “I use to get up early” is wrong, **I usually get up early** is right.',
    },
  },
  'en-b1-past-perfect': {
    examples: [
      ['By the time the police arrived, the thief had escaped.', 'Polis geldiğinde hırsız çoktan kaçmıştı.'],
      ['I couldn’t get in because I had lost my key.', 'İçeri giremedim çünkü anahtarımı kaybetmiştim.'],
      ['They hadn’t eaten anything all day, so they were very hungry.', 'Bütün gün hiçbir şey yememişlerdi, bu yüzden çok açtılar.'],
      ['Had you ever been abroad before that trip?', 'O geziden önce hiç yurt dışına çıkmış mıydın?'],
    ],
    en: {
      when: 'Use the past perfect to show which of two past actions happened first.',
      head: ['', 'Form', 'Example'],
      rows: [
        ['Positive', 'had + past participle', 'I had eaten.'],
        ['Negative', 'hadn’t + past participle', 'She hadn’t seen it.'],
        ['Question', 'Had + subject + past participle?', 'Had they left?'],
      ],
      warning: 'Check which action happened first: **When I got home, my sister had cooked dinner.** (dinner was ready before I arrived) but **When I got home, my sister cooked dinner.** (I arrived, then she cooked). Use **had** with every person.',
    },
  },
  'en-b1-conditionals-0-1': {
    examples: [
      ['If you don’t water plants, they die.', 'Bitkileri sulamazsan ölürler.'],
      ['If I see Can, I’ll give him your message.', 'Can’ı görürsem ona mesajını iletirim.'],
      ['You’ll be late unless you leave now.', 'Şimdi çıkmazsan geç kalacaksın.'],
      ['If the weather is nice tomorrow, can we have a picnic?', 'Yarın hava güzel olursa piknik yapabilir miyiz?'],
    ],
    en: {
      when: 'Zero: results that are always true (If you heat ice, it melts.). First: a possible situation in the future and its result (If it rains, we’ll stay at home.).',
      head: ['', 'If part', 'Result part', 'Example'],
      rows: [
        ['Zero', 'Present Simple', 'Present Simple', 'If you heat ice, it melts.'],
        ['First', 'Present Simple', 'will / can + base form', 'If it rains, we’ll stay at home.'],
      ],
      warning: 'Do not use “will” in the **if** part: “If it will rain” is wrong, **If it rains, …** is right. Put a comma after the if part when it comes first. **unless** = if … not: **Unless you hurry, you’ll be late.**',
    },
  },
  'en-b1-second-conditional': {
    examples: [
      ['If I knew the answer, I would tell you.', 'Cevabı bilsem sana söylerdim.'],
      ['We would go to the beach if it weren’t so windy.', 'Bu kadar rüzgârlı olmasa sahile giderdik.'],
      ['If I were you, I wouldn’t buy that phone.', 'Yerinde olsam o telefonu almazdım.'],
      ['Would you be happier if you lived in a big city?', 'Büyük bir şehirde yaşasan daha mutlu olur muydun?'],
    ],
    en: {
      when: 'Use the second conditional for imaginary situations that are not true now or are unlikely, and their results (If I had a lot of money…). It is also used for advice: **If I were you…**',
      head: ['', 'If part', 'Result part', 'Example'],
      rows: [
        ['Imaginary', 'Past Simple', 'would / could + base form', 'If I had more time, I would learn the guitar.'],
        ['Advice', 'If I were you', 'I would / wouldn’t + base form', 'If I were you, I would ask the teacher.'],
      ],
      warning: 'The verb is in the past simple, but the meaning is **now and imaginary**, not past. Do not use “would” in the if part: “If I would have a car” is wrong, **If I had a car** is right. The fixed phrase is **If I were you**.',
    },
  },
  'en-b1-obligation': {
    examples: [
      ['I have to wear glasses for reading.', 'Okumak için gözlük takmak zorundayım.'],
      ['Visitors mustn’t feed the animals.', 'Ziyaretçiler hayvanları beslememeli.'],
      ['You don’t have to pay. It’s free.', 'Ödemen gerekmiyor. Ücretsiz.'],
      ['Should I take an umbrella?', 'Şemsiye almalı mıyım?'],
    ],
    en: {
      when: 'Use them to talk about obligation (must, have to), no obligation (don’t have to), things that are not allowed (mustn’t) and advice (should).',
      head: ['', 'Meaning', 'Example'],
      rows: [
        ['must', 'necessary (the speaker thinks so)', 'I must call my mum.'],
        ['have to', 'necessary (a rule or a situation)', 'We have to wear a uniform.'],
        ['mustn’t', 'not allowed', 'You mustn’t use your phone in the exam.'],
        ['don’t have to', 'not necessary', 'You don’t have to come.'],
        ['should / shouldn’t', 'advice', 'You should drink more water.'],
      ],
      warning: '**mustn’t** (not allowed) and **don’t have to** (not necessary) are very different: “You mustn’t come” = do not come! but **You don’t have to come** = it is not necessary to come. There is no past form of “must”; use **had to**.',
    },
  },
  'en-b1-gerund-infinitive': {
    examples: [
      ['I can’t stand waiting in long queues.', 'Uzun kuyruklarda beklemeye dayanamam.'],
      ['She promised to help me with my project.', 'Projemde bana yardım edeceğine söz verdi.'],
      ['He left without saying goodbye.', 'Hoşça kal demeden gitti.'],
      ['Would you mind closing the door?', 'Kapıyı kapatır mısınız?'],
    ],
    en: {
      when: 'Use this when a second verb comes after a verb. Some verbs are followed by -ing, others by to + base form; learn the most common ones.',
      head: ['', 'When?', 'Example'],
      rows: [
        ['-ing', 'enjoy, finish, mind, avoid, keep, suggest, can’t stand', 'I enjoy reading.'],
        ['to + verb', 'want, decide, hope, plan, agree, promise, refuse, would like', 'I want to read.'],
        ['-ing', 'after prepositions (in, at, of, about, without…)', 'She’s good at drawing.'],
        ['to + verb', 'to say why you do something (purpose)', 'I went out to buy bread.'],
      ],
      warning: 'After a preposition always use **-ing**: “I’m good at swim” is wrong, **I’m good at swimming** is right. Do not use “for” for purpose: “I came for to learn” is wrong, **I came to learn** is right.',
    },
  },
  'en-b1-relative-clauses': {
    examples: [
      ['Do you know the man who is talking to our teacher?', 'Öğretmenimizle konuşan adamı tanıyor musun?'],
      ['The bus that goes to the airport leaves every hour.', 'Havalimanına giden otobüs saatte bir kalkıyor.'],
      ['This is the park where I learned to ride a bike.', 'Burası bisiklet sürmeyi öğrendiğim park.'],
      ['She’s the writer whose books are famous all over the world.', 'Kitapları bütün dünyada ünlü olan yazar o.'],
    ],
    en: {
      when: 'Use them to add information about a noun or to join two sentences (the girl who reads books, the phone that I bought).',
      head: ['Word', 'For what?', 'Example'],
      rows: [
        ['who', 'people', 'the girl who lives next door'],
        ['which', 'things, animals', 'the book which I bought'],
        ['that', 'people and things (instead of who / which)', 'the film that we watched'],
        ['where', 'places', 'the town where I was born'],
        ['whose', 'belonging to someone', 'the boy whose bike was stolen'],
      ],
      warning: 'who / which / that take the place of the noun, so do not repeat the pronoun: “the book which I bought it” is wrong, **the book which I bought** is right. Use **where** for places: “the city which I was born” is wrong, **the city where I was born** is right.',
    },
  },
  'en-b1-passive': {
    examples: [
      ['Breakfast is served from seven to ten.', 'Kahvaltı yediden ona kadar servis edilir.'],
      ['Our classroom was painted last summer.', 'Sınıfımız geçen yaz boyandı.'],
      ['The letters weren’t sent on time.', 'Mektuplar zamanında gönderilmedi.'],
      ['When was this mosque built?', 'Bu cami ne zaman yapıldı?'],
    ],
    en: {
      when: 'Use the passive when it is not important or not known who does the action, and the action or the result is more important.',
      head: ['', 'Form', 'Example'],
      rows: [
        ['Present Simple', 'am / is / are + past participle', 'English is spoken here.'],
        ['Past Simple', 'was / were + past participle', 'The bridge was built in 1973.'],
        ['Saying who did it', 'by + person', 'This book was written by Orhan Pamuk.'],
      ],
      warning: 'Use the **past participle** and do not forget “be”: “The bridge built in 1973” is wrong, **The bridge was built in 1973** is right. If the doer is not important, do not say “by …” at all.',
    },
  },
};
