// Stage E6b: for every English B2–C1 grammar topic, four more examples (so each topic has 8) and the explanation in English
// ("Türkçe | English" on the topic page). The teacher approved the B2 Present Perfect Continuous and C1 inversion samples as
// written. Original sentences written for Dil Köprüsü. Older examples are not changed.
import type { TopicExtra } from './grammar-types.ts';

export const EN_EXTRA_B2_C1: Record<string, TopicExtra> = {
  // B2
  'en-b2-present-perfect-continuous': {
    examples: [
      ['She’s been working at the hospital since 2019.', '2019’dan beri hastanede çalışıyor.'],
      ['We haven’t been sleeping well because of the noise.', 'Gürültü yüzünden son zamanlarda iyi uyuyamıyoruz.'],
      ['What have you been doing? Your hands are covered in paint!', 'Ne yapıyordun? Ellerin boya içinde!'],
      ['He’s been playing the guitar for three hours, and he still isn’t tired.', 'Üç saattir gitar çalıyor ve hâlâ yorulmadı.'],
    ],
    en: {
      when: 'Use the present perfect continuous for an action that started in the past and is still going on, when you want to stress how long it has lasted (How long…? / for / since). Also use it for an action that has just stopped when we can still see the result (You’re out of breath. Have you been running?).',
      head: ['', 'Positive', 'Negative', 'Question'],
      warning: 'Use the continuous form for the activity and how long it lasts, and the simple form for the result or a number: **I’ve been reading this book for two hours**, but **I’ve read three chapters.** State verbs (know, like, own) are not used in the continuous: “I’ve been knowing her” is wrong, **I’ve known her** is right.',
    },
  },
  'en-b2-future-forms': {
    examples: [
      ['At ten tomorrow, I’ll be sitting my maths exam.', 'Yarın saat onda matematik sınavına giriyor olacağım.'],
      ['Will you be using the car this evening?', 'Bu akşam arabayı kullanıyor olacak mısın?'],
      ['By the end of the year, we’ll have saved enough for a holiday.', 'Yıl sonuna kadar tatil için yeterince para biriktirmiş olacağız.'],
      ['Don’t worry, the film won’t have started by the time we get there.', 'Merak etme, biz oraya varana kadar film başlamış olmayacak.'],
    ],
    en: {
      when: 'Future continuous: an action that will be in progress at a certain moment in the future (This time tomorrow I’ll be flying). Future perfect: an action that will be finished before a certain time in the future (By June I’ll have finished school).',
      head: ['', 'Form', 'Example'],
      rows: [
        ['Future Continuous', 'will be + -ing', 'This time tomorrow I’ll be flying to Berlin.'],
        ['Future Perfect', 'will have + past participle', 'By June I’ll have finished school.'],
        ['Negative', 'won’t be + -ing / won’t have + past participle', 'She won’t have arrived by 6.'],
      ],
      warning: '**by** (= not later than) often goes with the future perfect: **by Friday, by the time…** Do not use “will” after “by the time”: “by the time you will arrive” is wrong, **by the time you arrive** is right.',
    },
  },
  'en-b2-third-conditional': {
    examples: [
      ['If you had told me about the party, I would have come.', 'Bana partiden bahsetseydin gelirdim.'],
      ['We wouldn’t have got lost if we had taken a map.', 'Yanımıza harita alsaydık kaybolmazdık.'],
      ['Would you have bought the house if it had been cheaper?', 'Ev daha ucuz olsaydı alır mıydın?'],
      ['If she hadn’t missed the bus, she would be here now.', 'Otobüsü kaçırmasaydı şimdi burada olurdu.'],
    ],
    en: {
      when: 'Use the third conditional to imagine a different past and its result (If we had left earlier, we wouldn’t have missed the train). We also use it for regrets and criticism. Mixed conditional: a past situation with a result now.',
      head: ['', 'If part', 'Result part', 'Example'],
      rows: [
        ['Third', 'had + past participle', 'would have + past participle', 'If I had studied, I would have passed.'],
        ['Mixed', 'had + past participle', 'would + base form (now)', 'If I had taken the job, I would live in İzmir now.'],
      ],
      warning: 'Do not use **would have** in the if part: “If I would have known” is wrong, **If I had known** is right. The short form **’d** has two meanings: **If I’d known** (had), **I’d have told you** (would).',
    },
  },
  'en-b2-wish': {
    examples: [
      ['I wish I could speak Japanese.', 'Keşke Japonca konuşabilsem.'],
      ['Do you ever wish you were taller?', 'Hiç daha uzun olmayı diledin mi?'],
      ['If only I hadn’t lost my keys!', 'Keşke anahtarlarımı kaybetmeseydim!'],
      ['I wish it would stop raining.', 'Keşke yağmur dursa.'],
    ],
    en: {
      when: 'Use wish / if only to say that we want something to be different, to talk about regrets and to complain. It is like “Keşke …” in Turkish.',
      head: ['About what?', 'Form', 'Example'],
      rows: [
        ['Now', 'wish + past simple', 'I wish I had a bike.'],
        ['The past', 'wish + past perfect', 'I wish I hadn’t said that.'],
        ['Someone else’s behaviour', 'wish + would + base form', 'I wish you would stop talking.'],
      ],
      warning: 'After “wish”, the tense goes one step back: past simple for now, past perfect for the past. “I wish I have a dog” is wrong, **I wish I had a dog** is right. Do not use “wish … would” about yourself: “I wish I would be taller” is wrong, **I wish I were taller** is right.',
    },
  },
  'en-b2-reported-speech': {
    examples: [
      ['She said she had already seen the film.', 'Filmi zaten izlediğini söyledi.'],
      ['He told us he couldn’t come to the meeting.', 'Bize toplantıya gelemeyeceğini söyledi.'],
      ['They asked me what time the train left.', 'Bana trenin saat kaçta kalktığını sordular.'],
      ['My mum asked whether I had done my homework.', 'Annem ödevimi yapıp yapmadığımı sordu.'],
    ],
    en: {
      when: 'Use reported speech to tell someone what another person said or asked, in your own sentence. The tense usually goes one step back.',
      head: ['Direct', 'Reported'],
      warning: 'Use **tell** with a person and **say** without one: “He said me” is wrong, **He told me** or **He said (to me)** is right. Reported questions have no question word order: “She asked where did I live” is wrong, **She asked where I lived** is right.',
    },
  },
  'en-b2-passive-all': {
    examples: [
      ['The bridge was being repaired when we drove past.', 'Yanından geçtiğimizde köprü onarılıyordu.'],
      ['Has the winner been chosen yet?', 'Kazanan seçildi mi?'],
      ['The letters must be posted today.', 'Mektuplar bugün postalanmalı.'],
      ['I’m going to have my eyes tested next week.', 'Gelecek hafta gözlerimi muayene ettireceğim.'],
    ],
    en: {
      when: 'The passive can be used in every tense: “be” changes with the tense, and the main verb is always the past participle. **have something done**: when someone else does a job for us (I had my hair cut).',
      head: ['Tense', 'Passive', 'Example'],
      rows: [
        ['Present Continuous', 'am / is / are being + past participle', 'The road is being repaired.'],
        ['Present Perfect', 'have / has been + past participle', 'The tickets have been sold.'],
        ['will / modal', 'will be / can be + past participle', 'It will be finished tomorrow.'],
        ['Past Perfect', 'had been + past participle', 'The car had been stolen.'],
        ['have something done', 'have + object + past participle', 'I had my hair cut.'],
      ],
      warning: 'In “have something done” the word order matters: **I had my hair cut** (someone cut it for me), but “I had cut my hair” (I cut it myself). After a modal use **be + past participle**: “It must done” is wrong, **It must be done** is right.',
    },
  },
  'en-b2-deduction': {
    examples: [
      ['You’ve been travelling all day. You must be exhausted.', 'Bütün gün yoldaydın. Çok yorgun olmalısın.'],
      ['That can’t be Ayşe. She’s in London this week.', 'O Ayşe olamaz. Bu hafta Londra’da.'],
      ['Where’s Tom? He might have missed the bus.', 'Tom nerede? Otobüsü kaçırmış olabilir.'],
      ['Could they have forgotten about the meeting?', 'Toplantıyı unutmuş olabilirler mi?'],
    ],
    en: {
      when: 'Use must, might and can’t to guess about something when we are not sure but have some clues. They are like “-iyor olmalı, -mış olabilir, -mış olamaz” in Turkish.',
      head: ['How sure?', 'Now', 'Past'],
      rows: [
        ['Almost sure: yes', 'must be', 'must have been'],
        ['Possible', 'might / may / could be', 'might / may / could have been'],
        ['Almost sure: no', 'can’t / couldn’t be', 'can’t / couldn’t have been'],
      ],
      warning: 'For a negative guess you are sure about, use **can’t**, not “mustn’t”: “mustn’t” means something is not allowed. For the past use **modal + have + past participle**: “must went” and “must have went” are wrong, **must have gone** is right.',
    },
  },
  'en-b2-relative-non-defining': {
    examples: [
      ['The book that you lent me was brilliant.', 'Bana ödünç verdiğin kitap harikaydı.'],
      ['Our teacher, whose husband is a pilot, has been to over forty countries.', 'Kocası pilot olan öğretmenimiz kırktan fazla ülkeye gitmiş.'],
      ['Is this the café where you met your best friend?', 'En yakın arkadaşınla tanıştığın kafe bu mu?'],
      ['We visited Bodrum, which was full of tourists.', 'Bodrum’u gezdik, her yer turist doluydu.'],
    ],
    en: {
      when: 'Defining (no commas): tells us which person or thing we mean; without it the sentence is incomplete. Non-defining (with commas): gives extra information about something already known; without it the sentence still makes sense.',
      head: ['', 'Defining', 'Non-defining'],
      rows: [
        ['What it does', 'says which one', 'gives extra information'],
        ['Can we use “that”?', 'yes', 'no (who / which)'],
        ['Can we leave out the pronoun?', 'yes, if it is the object: the book (that) I read', 'no'],
        ['Example', 'Students who study hard pass.', 'My brother, who lives in Ankara, is a doctor.'],
      ],
      warning: 'Do not use **that** in a clause with commas: “My sister, that lives in Paris, …” is wrong, **My sister, who lives in Paris, …** is right. A non-defining **which** can refer to the whole sentence: **…, which was a surprise.**',
    },
  },
  'en-b2-linking': {
    examples: [
      ['Even though I set two alarms, I still overslept.', 'İki alarm kurmama rağmen yine de uyuya kaldım.'],
      ['In spite of being tired, she finished the race.', 'Yorgun olmasına rağmen yarışı bitirdi.'],
      ['The test was difficult. However, most students passed.', 'Sınav zordu. Ancak öğrencilerin çoğu geçti.'],
      ['Some people love winter, while others can’t wait for summer.', 'Bazı insanlar kışı çok sever, bazılarıysa yazı iple çeker.'],
    ],
    en: {
      when: 'Use these words to join two opposite ideas. It is important to know which ones are followed by a clause (subject + verb) and which by a noun or -ing.',
      head: ['Linker', 'What comes after it?', 'Example'],
      rows: [
        ['although / even though', 'subject + verb', 'Although it was cold, we went out.'],
        ['despite / in spite of', 'a noun or -ing', 'Despite the cold, we went out.'],
        ['however', 'at the start of a new sentence, with a comma', 'It was cold. However, we went out.'],
        ['whereas / while', 'compares two things', 'I like tea, whereas my sister prefers coffee.'],
      ],
      warning: 'Do not use “of” or a clause after **despite**: “despite of the rain” and “despite it was raining” are wrong; **despite the rain** or **despite the fact that it was raining** is right. Do not use **although** and “but” together.',
    },
  },
  'en-b2-be-used-to': {
    examples: [
      ['Are you used to the food here yet?', 'Buradaki yemeklere alıştın mı?'],
      ['My dad isn’t used to working from home.', 'Babam evden çalışmaya alışkın değil.'],
      ['You’ll soon get used to wearing glasses.', 'Gözlük takmaya yakında alışırsın.'],
      ['When I lived in Erzurum, I used to walk to school in the snow.', 'Erzurum’da yaşarken okula karda yürüyerek giderdim.'],
    ],
    en: {
      when: '**be used to + -ing / noun**: something is normal and familiar for you. **get used to + -ing / noun**: something is becoming normal for you (a process). Do not mix them up with **used to + base form** from B1 (a past habit).',
      head: ['Form', 'Meaning', 'Example'],
      rows: [
        ['used to + base form', 'a past habit', 'I used to live in Sivas.'],
        ['be used to + -ing', 'it is normal for me', 'I’m used to living in a cold city.'],
        ['get used to + -ing', 'it is becoming normal for me', 'I’m getting used to driving on the left.'],
      ],
      warning: 'In be / get used to, **to** is a preposition, so it is followed by **-ing**: “I’m used to wake up early” is wrong, **I’m used to waking up early** is right.',
    },
  },
  // C1
  'en-c1-inversion': {
    examples: [
      ['Not only did they lose the match, but they also lost their best player.', 'Maçı kaybetmekle kalmadılar, en iyi oyuncularını da kaybettiler.'],
      ['Hardly had I closed my eyes when the alarm went off.', 'Gözlerimi kapatır kapatmaz alarm çaldı.'],
      ['Only after the exam did I realise my mistake.', 'Hatamı ancak sınavdan sonra fark ettim.'],
      ['Seldom has a book made me laugh so much.', 'Bir kitap beni pek az bu kadar güldürmüştür.'],
    ],
    en: {
      when: 'In formal writing and speeches, when a negative or limiting word or phrase (never, rarely, not only, hardly, no sooner, under no circumstances, only then) comes at the start of the sentence, the auxiliary verb comes before the subject, as in a question. It makes the sentence sound stronger and more dramatic.',
      head: ['At the start', 'Structure', 'Example'],
      rows: [
        ['Never / Rarely / Seldom', 'auxiliary + subject', 'Never have I seen such a view.'],
        ['Not only … but also', 'auxiliary + subject', 'Not only did she win, but she also broke the record.'],
        ['Hardly / Scarcely … when', 'had + subject + past participle', 'Hardly had we arrived when it started to rain.'],
        ['No sooner … than', 'had + subject + past participle', 'No sooner had I sat down than the phone rang.'],
        ['Only then / Only after / Not until', 'auxiliary + subject', 'Only then did I understand the problem.'],
      ],
      warning: 'If there is no auxiliary verb in the present or past simple, add **do / does / did**: “Never I saw” and “Never saw I” are wrong, **Never did I see** is right. Use **than** with **No sooner** and **when** with **Hardly**.',
    },
  },
  'en-c1-cleft': {
    examples: [
      ['It was my grandmother who taught me to cook.', 'Bana yemek yapmayı öğreten babaannemdi.'],
      ['What I love about this city is its old streets.', 'Bu şehirde sevdiğim şey eski sokakları.'],
      ['The reason why we moved is that my mum found a new job.', 'Taşınmamızın nedeni annemin yeni bir iş bulmasıydı.'],
      ['Was it you who called me last night?', 'Dün gece beni arayan sen miydin?'],
    ],
    en: {
      when: 'Use a cleft sentence to bring one part of the sentence forward and stress it. In Turkish we do this with word order or with “-an … -dı” (Kapıyı açık bırakan Ali’ydi).',
      head: ['Form', 'What is stressed?', 'Example'],
      rows: [
        ['It is / was … that / who', 'a person, thing, time or place', 'It was Ali who left the door open.'],
        ['What … is / was', 'a thing or an action', 'What I need is a long holiday.'],
        ['All … is / was', '“the only thing …”', 'All I want is some sleep.'],
        ['The reason why … is that', 'a reason', 'The reason why I’m late is that the bus broke down.'],
      ],
      warning: 'To stress an action in a what-sentence, use **do**: **What I did was (to) call the police.** In an it-sentence, use **that**, or **who** for a person: “It was Ali which…” is wrong.',
    },
  },
  'en-c1-reporting-passive': {
    examples: [
      ['It is said that the bridge will be finished next year.', 'Köprünün gelecek yıl biteceği söyleniyor.'],
      ['The singer is reported to be recovering in hospital.', 'Şarkıcının hastanede iyileşmekte olduğu bildiriliyor.'],
      ['Three people are thought to have been injured in the fire.', 'Yangında üç kişinin yaralandığı düşünülüyor.'],
      ['It isn’t known how the fire started.', 'Yangının nasıl başladığı bilinmiyor.'],
    ],
    en: {
      when: 'Use the reporting passive in the news and in formal and academic writing to report a general opinion without saying who holds it (people say…, it is believed…). It is usually formed with say, believe, think, report, know, expect and consider.',
      head: ['Form', 'Time', 'Example'],
      rows: [
        ['It is said that + clause', 'any time', 'It is said that the castle is haunted.'],
        ['subject + is said to + base form', 'same time', 'The castle is said to be haunted.'],
        ['subject + is said to be + -ing', 'happening now', 'He is said to be working on a new book.'],
        ['subject + is said to have + past participle', 'earlier', 'The thieves are believed to have escaped.'],
      ],
      warning: 'If the event happened **before** the time of reporting, use **to have + past participle**: “He is said to steal the money last year” is wrong, **He is said to have stolen the money** is right. Use **that** after “It” and **to** when a person or thing is the subject: “He is said that…” is wrong.',
    },
  },
  'en-c1-participle-clauses': {
    examples: [
      ['Looking out of the window, I saw a fox in the garden.', 'Pencereden bakarken bahçede bir tilki gördüm.'],
      ['Having lost his keys, he had to wait outside.', 'Anahtarlarını kaybettiği için dışarıda beklemek zorunda kaldı.'],
      ['Made by hand, these carpets are very expensive.', 'El yapımı oldukları için bu halılar çok pahalı.'],
      ['Not wanting to wake the baby, we spoke quietly.', 'Bebeği uyandırmak istemediğimiz için sessizce konuştuk.'],
    ],
    en: {
      when: 'Use participle clauses to join two sentences in a shorter, smoother and more formal way. The linking word and the subject are left out, and the verb becomes -ing, a past participle or having + past participle. They are like the Turkish endings “-ip, -ince, -dikten sonra, -ılan”.',
      head: ['Form', 'Meaning', 'Example'],
      rows: [
        ['-ing (active)', 'happening at the same time, or a reason', 'Feeling tired, I went to bed early.'],
        ['past participle (passive)', 'a passive meaning', 'Built in 1890, the house needs repairs.'],
        ['having + past participle', 'happened earlier', 'Having finished the test, she left the room.'],
        ['-ing after a noun', 'a short who / which clause', 'The man sitting next to me was a doctor.'],
      ],
      warning: 'The subject of the participle clause must be the **same** as in the main clause: “Walking to school, the rain started” is wrong (the rain wasn’t walking); **Walking to school, I got caught in the rain** is right. In the negative, **not** comes first: **Not having** …',
    },
  },
  'en-c1-unreal': {
    examples: [
      ['It’s about time you cleaned your room.', 'Odanı temizlemenin vakti çoktan geldi.'],
      ['Would you rather we met at the café?', 'Kafede buluşmamızı mı tercih edersin?'],
      ['He acts as though nothing had happened.', 'Hiçbir şey olmamış gibi davranıyor.'],
      ['The teacher insisted that every phone be switched off.', 'Öğretmen her telefonun kapatılmasında ısrar etti.'],
    ],
    en: {
      when: 'In these patterns the past form does not mean the past; it means something unreal or wished for now: **It’s (high) time** (it should already be happening), **would rather** (I prefer that…), **as if** (in a way that suggests…). In formal suggestions and demands (suggest, insist, recommend, it is essential), the verb can stay in the base form.',
      head: ['Pattern', 'Form', 'Example'],
      rows: [
        ['It’s (high) time', '+ subject + past simple', 'It’s high time we left.'],
        ['would rather (about someone else)', '+ subject + past simple', 'I’d rather you didn’t tell anyone.'],
        ['would rather (about yourself)', '+ base form', 'I’d rather stay at home.'],
        ['as if / as though', '+ past (unreal)', 'He talks as if he were the boss.'],
        ['suggest / insist / essential', 'that + subject + base form', 'They suggested that he take a break.'],
      ],
      warning: 'In these patterns the past form has a **present** meaning: “It’s time we leave” is wrong, **It’s time we left** is right. In formal suggestions the verb can stay in the base form: **It is essential that every student be on time.**',
    },
  },
  'en-c1-modal-perfects': {
    examples: [
      ['I should have listened to your advice.', 'Tavsiyeni dinlemeliydim.'],
      ['She needn’t have cooked so much. Only three people came.', 'O kadar çok yemek yapmasına gerek yokmuş. Sadece üç kişi geldi.'],
      ['We didn’t need to buy tickets because the concert was free.', 'Konser ücretsiz olduğu için bilet almamıza gerek yoktu.'],
      ['Should we have called the police?', 'Polisi aramalı mıydık?'],
    ],
    en: {
      when: 'Use these forms to criticise past actions and talk about regrets (should have / shouldn’t have), to say that something in the past was not necessary (needn’t have / didn’t need to), and to talk about things that were possible but did not happen (could have).',
      head: ['Form', 'Meaning', 'Example'],
      rows: [
        ['should have + past participle', 'it was a good idea (but you didn’t do it)', 'You should have told me.'],
        ['shouldn’t have + past participle', 'it was a bad idea (but you did it)', 'I shouldn’t have eaten so much.'],
        ['needn’t have + past participle', 'you did it, but it wasn’t necessary', 'You needn’t have brought food.'],
        ['didn’t need to + base form', 'it wasn’t necessary (usually not done)', 'I didn’t need to wait.'],
        ['could have + past participle', 'it was possible (but it didn’t happen)', 'You could have been hurt.'],
      ],
      warning: '**needn’t have done**: it was done, but it was not necessary. **didn’t need to do**: it was not necessary (and usually not done). For the past use **should have + past participle**: “You should told me” is wrong, **You should have told me** is right.',
    },
  },
  'en-c1-advanced-conditionals': {
    examples: [
      ['Had she studied medicine, she would have been a great doctor.', 'Tıp okusaydı harika bir doktor olurdu.'],
      ['Were I in your position, I would ask for a second opinion.', 'Senin yerinde olsam bir başka görüş daha alırdım.'],
      ['Unless you hurry, we’ll miss the start of the film.', 'Acele etmezsen filmin başını kaçıracağız.'],
      ['But for the seat belt, he would have been badly hurt.', 'Emniyet kemeri olmasaydı ağır yaralanırdı.'],
    ],
    en: {
      when: 'In formal and written English, “if” can be left out and the auxiliary verb comes first (Had I known…, Should you need…, Were I…). There are also expressions that can replace “if”: **provided (that), as long as, unless, but for, otherwise**.',
      head: ['Form', 'Meaning', 'Example'],
      rows: [
        ['Should + subject + base form', 'If you need…', 'Should you need help, call me.'],
        ['Were + subject …', 'If I were…', 'Were I you, I would accept.'],
        ['Had + subject + past participle', 'If I had known…', 'Had I known, I would have come.'],
        ['provided (that) / as long as', 'only if', 'You can go, provided that you’re back by 10.'],
        ['But for + noun', 'if it hadn’t been for…', 'But for your help, I would have failed.'],
      ],
      warning: 'Do not use **if** in the inverted form: “If had I known” is wrong, **Had I known** is right. In the negative, **not** comes after the subject: **Had I not seen it, …** (“Hadn’t I seen it” is wrong).',
    },
  },
  'en-c1-future-in-past': {
    examples: [
      ['We were going to have a picnic, but it rained all day.', 'Piknik yapacaktık ama bütün gün yağmur yağdı.'],
      ['I was just about to text you when you called.', 'Sen aradığında tam sana mesaj atmak üzereydim.'],
      ['She promised she would help me with my essay.', 'Kompozisyonumda bana yardım edeceğine söz verdi.'],
      ['Weren’t you going to start a new course this year?', 'Bu yıl yeni bir kursa başlamayacak mıydın?'],
    ],
    en: {
      when: 'Use these forms to talk about plans and intentions from a moment in the past, and about plans that did not happen. They are like “-acaktım, -mak üzereydim” in Turkish.',
      head: ['Form', 'Meaning', 'Example'],
      rows: [
        ['was / were going to', 'a plan (that often didn’t happen)', 'I was going to call you, but I forgot.'],
        ['was / were about to', 'just going to', 'We were about to leave when it started to rain.'],
        ['would + base form', 'the future seen from the past', 'She knew she would win.'],
        ['was / were to + base form', 'a formal plan or destiny', 'He was to become the first president.'],
      ],
      warning: '**was about to** means “at that very moment” and is usually followed by **when**: **I was about to leave when …** “I was about leaving” is wrong. The most natural form for a plan that did not happen is **was going to**.',
    },
  },
  'en-c1-advanced-relatives': {
    examples: [
      ['The hotel at which we stayed had a beautiful garden.', 'Kaldığımız otelin çok güzel bir bahçesi vardı.'],
      ['She has two brothers, neither of whom lives at home.', 'İki erkek kardeşi var, ikisi de evde yaşamıyor.'],
      ['He gave me a lot of advice, most of which was useful.', 'Bana pek çok tavsiye verdi, çoğu işe yaradı.'],
      ['Is this the teacher with whom you did the project?', 'Projeyi birlikte yaptığın öğretmen bu mu?'],
    ],
    en: {
      when: 'In formal and written English, the preposition can come before the relative pronoun (in which, to whom). Expressions of quantity (some of which, most of whom, none of whom) and **whereby** (by which, through which) give extra information.',
      head: ['Form', 'When?', 'Example'],
      rows: [
        ['preposition + which', 'things and places, formal', 'the house in which I grew up'],
        ['preposition + whom', 'people, formal', 'the person to whom I spoke'],
        ['some / most / all / none of whom', 'a quantity of people', 'thirty students, most of whom passed'],
        ['… of which', 'a quantity of things', 'three books, two of which were new'],
        ['whereby', '“by which, through which”', 'a system whereby students vote online'],
      ],
      warning: 'After a preposition use **whom** for people and **which** for things, never **that** or **who**: “the man to who I spoke” and “the house in that I live” are wrong. After a quantity, also use **whom / which**: not “most of them” but **most of whom**.',
    },
  },
  'en-c1-ellipsis-substitution': {
    examples: [
      ['“Do you think we’ll win?” “I doubt it, but I hope so.”', '“Kazanacağımızı düşünüyor musun?” “Sanmıyorum ama umarım.”'],
      ['I’d like to help, but I’m not sure I can.', 'Yardım etmek isterim ama edebileceğimden emin değilim.'],
      ['“Did you lock the door?” “Yes, I did.”', '“Kapıyı kilitledin mi?” “Evet, kilitledim.”'],
      ['My old laptop was slow, so I bought a new one.', 'Eski dizüstü bilgisayarım yavaştı, ben de yenisini aldım.'],
    ],
    en: {
      when: 'To avoid repeating the same words, we leave part of the sentence out (ellipsis) or put a short word in its place (substitution). This is an important part of natural, fluent English.',
      head: ['Instead of', 'What for?', 'Example'],
      rows: [
        ['so / not', 'a whole clause after think, hope, expect, suppose, be afraid', '“Is it going to rain?” “I hope not.”'],
        ['do / does / did', 'a repeated verb phrase', 'She likes jazz and so do I.'],
        ['one / ones', 'a countable noun', 'I prefer the blue one.'],
        ['to (the verb is left out)', 'the verb phrase after to', '“Will you come?” “I’d love to.”'],
        ['an auxiliary verb', 'a repeated verb phrase', 'I can’t swim, but my sister can.'],
      ],
      warning: 'In the negative say **I hope not / I’m afraid not**: “I don’t hope so” is wrong. With **think**, both forms are possible: **I don’t think so** (more common) or **I think not** (formal). Do not use **one** instead of an uncountable noun.',
    },
  },
};
