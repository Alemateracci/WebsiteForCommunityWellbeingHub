/* =========================================================
   mock-data.js – service and event data
   Holds the categories, places and weekly events in English, Polish and
   Ukrainian, and works out the sessions on each day and the places left.
   This file stays in the front end: the back end (Node + Express +
   SQLite) only stores the bookings, sends the confirmation emails and
   handles the cancellation links. Until the booking database is
   connected, the places left are simulated here.
   ========================================================= */
window.HubData = (function () {

  /* ---------- Categories: name in each language and the photo used ---------- */
  const categories = {
    wellbeing: {
      en: 'Mental wellbeing',
      pl: 'Zdrowie psychiczne',
      uk: 'Психічне здоров’я',
      image: 'wellbeing'
    },
    active: {
      en: 'Staying active',
      pl: 'Aktywność fizyczna',
      uk: 'Фізична активність',
      image: 'active'
    },
    family: {
      en: 'Family',
      pl: 'Rodzina',
      uk: 'Сім’я',
      image: 'family'
    },
    learning: {
      en: 'Learning and language',
      pl: 'Nauka i język',
      uk: 'Навчання та мова',
      image: 'learning'
    },
    health: {
      en: 'Health checks',
      pl: 'Badania zdrowia',
      uk: 'Перевірка здоров’я',
      image: 'health'
    },
    social: {
      en: 'Meeting people',
      pl: 'Spotkania',
      uk: 'Зустрічі',
      image: 'social'
    }
  };

  /* ---------- Places where the sessions happen ---------- */
  const places = {
    hall: {
      en: 'Community Hall, Hub ground floor',
      pl: 'Sala wspólna, parter Hubu',
      uk: 'Спільна зала, перший поверх Hub'
    },
    room2: {
      en: 'Room 2, Hub first floor',
      pl: 'Sala 2, pierwsze piętro Hubu',
      uk: 'Кімната 2, другий поверх Hub'
    },
    kitchen: {
      en: 'Hub kitchen, ground floor',
      pl: 'Kuchnia Hubu, parter',
      uk: 'Кухня Hub, перший поверх'
    },
    park: {
      en: 'Szczytnicki Park, main gate',
      pl: 'Park Szczytnicki, główna brama',
      uk: 'Парк Щитницький, головний вхід'
    }
  };

  /* ---------- Events: one entry per weekly session ----------
     day:      0 = Sunday … 6 = Saturday, or null when no sessions
               are planned at the moment (the service is still listed)
     time:     start time, 24-hour clock
     length:   minutes
     capacity: places in each session
     image:    photo in assets/images (without .webp)
     audience: who can use this service
     description: longer text for the service details window
     details:  what happens at a session (also in the window) */
  const events = [
    {
      id: 'chair-yoga',
      category: 'active',
      day: 5,
      time: '10:00',
      length: 60,
      place: 'hall',
      capacity: 12,
      free: true,
      stepFree: true,
      image: 'services/active',
      title: {
        en: 'Chair Yoga',
        pl: 'Joga na krzesłach',
        uk: 'Йога на стільцях'
      },
      summary: {
        en: 'Gentle stretching you can do sitting down. Good for all ages.',
        pl: 'Delikatne rozciąganie na siedząco. Dla osób w każdym wieku.',
        uk: 'М’яка розтяжка сидячи. Підходить для будь-якого віку.'
      },
      bring: {
        en: 'Comfortable clothes',
        pl: 'Wygodne ubranie',
        uk: 'Зручний одяг'
      },
      audience: {
        en: 'Adults of any age and fitness level, including people who use a wheelchair or cannot stand for long.',
        pl: 'Dorośli w każdym wieku i o każdej sprawności, także osoby na wózku lub te, które nie mogą długo stać.',
        uk: 'Дорослі будь-якого віку й рівня підготовки, зокрема люди на візку чи ті, кому важко довго стояти.'
      },
      description: {
        en: 'A calm, guided class of stretching and breathing that you do sitting on a chair. It helps with stiff joints, balance and relaxation, and you can stop and rest at any time.',
        pl: 'Spokojne zajęcia z rozciąganiem i oddychaniem, które wykonujesz, siedząc na krześle. Pomagają przy sztywnych stawach, równowadze i relaksie, a odpocząć możesz w każdej chwili.',
        uk: 'Спокійне заняття з розтяжкою та диханням, яке виконується сидячи на стільці. Допомагає при скутості суглобів, для рівноваги й розслаблення, а відпочити можна будь-коли.'
      },
      details: {
        en: 'Each class starts with a few minutes of slow breathing, then gentle stretches for the neck, shoulders, arms and legs, and ends with a short relaxation. The teacher shows every movement and gives an easier version, so you only do what feels comfortable. You can come every week or just when it suits you.',
        pl: 'Każde zajęcia zaczynają się od kilku minut spokojnego oddychania, potem są łagodne ćwiczenia szyi, ramion, rąk i nóg, a na koniec krótki relaks. Prowadząca pokazuje każdy ruch i jego łatwiejszą wersję, więc robisz tylko to, co jest dla Ciebie wygodne. Możesz przychodzić co tydzień albo wtedy, kiedy Ci pasuje.',
        uk: 'Кожне заняття починається з кількох хвилин спокійного дихання, далі – м’які вправи для шиї, плечей, рук і ніг, а наприкінці – коротке розслаблення. Викладачка показує кожен рух і його легший варіант, тож ви робите лише те, що вам зручно. Можна приходити щотижня або коли вам підходить.'
      }
    },
    {
      id: 'walking-group',
      category: 'active',
      day: 2,
      time: '09:30',
      length: 90,
      place: 'park',
      capacity: 15,
      free: true,
      stepFree: true,
      image: 'services/wellbeing',
      title: {
        en: 'Walking Group',
        pl: 'Grupa spacerowa',
        uk: 'Група прогулянок'
      },
      summary: {
        en: 'An easy walk in the park at a comfortable pace.',
        pl: 'Spokojny spacer po parku we własnym tempie.',
        uk: 'Легка прогулянка парком у зручному темпі.'
      },
      bring: {
        en: 'Walking shoes and water',
        pl: 'Wygodne buty i wodę',
        uk: 'Зручне взуття та воду'
      },
      audience: {
        en: 'Anyone who can walk for about 45 minutes at a gentle pace.',
        pl: 'Każdy, kto może spokojnie spacerować przez około 45 minut.',
        uk: 'Кожен, хто може спокійно ходити близько 45 хвилин.'
      },
      description: {
        en: 'A friendly group walk in Szczytnicki Park, led by a volunteer. We go at the pace of the slowest walker and stop for a short rest halfway.',
        pl: 'Przyjazny spacer w grupie po Parku Szczytnickim z wolontariuszem. Idziemy w tempie najwolniejszej osoby i robimy krótką przerwę w połowie.',
        uk: 'Дружня групова прогулянка Щитницьким парком із волонтером. Йдемо в темпі найповільнішого учасника й робимо коротку перерву посередині.'
      },
      details: {
        en: 'We meet at the main gate, walk one of the flat park paths and stop at a bench halfway for a rest and a chat. A volunteer walks at the front and another at the back, so nobody is left behind. In heavy rain or ice the walk is cancelled and we let everyone know by text message.',
        pl: 'Spotykamy się przy głównej bramie, idziemy jedną z płaskich alejek parku i w połowie odpoczywamy na ławce. Jedna osoba z wolontariatu idzie z przodu, a druga z tyłu, więc nikt nie zostaje w tyle. Przy ulewie lub gołoledzi spacer jest odwołany – wysyłamy wtedy SMS.',
        uk: 'Зустрічаємося біля головного входу, йдемо однією з рівних алей парку й посередині відпочиваємо на лавці. Один волонтер іде попереду, інший – позаду, тож ніхто не відстає. У сильний дощ чи ожеледицю прогулянку скасовуємо й повідомляємо всіх SMS.'
      }
    },
    {
      id: 'family-craft',
      category: 'family',
      day: 6,
      time: '10:00',
      length: 120,
      place: 'hall',
      capacity: 10,
      free: true,
      stepFree: true,
      image: 'services/family',
      title: {
        en: 'Family Craft Morning',
        pl: 'Rodzinne poranki twórcze',
        uk: 'Сімейний творчий ранок'
      },
      summary: {
        en: 'Making things together with children aged 3 to 10.',
        pl: 'Wspólne tworzenie z dziećmi w wieku od 3 do 10 lat.',
        uk: 'Творимо разом із дітьми віком від 3 до 10 років.'
      },
      bring: {
        en: 'Nothing – materials are provided',
        pl: 'Nic – zapewniamy materiały',
        uk: 'Нічого – матеріали надаємо'
      },
      audience: {
        en: 'Children aged 3 to 10 with a parent or carer.',
        pl: 'Dzieci w wieku 3–10 lat z rodzicem lub opiekunem.',
        uk: 'Діти віком 3–10 років із батьками чи опікунами.'
      },
      description: {
        en: 'A relaxed Saturday morning of paper, paint and play. All materials are provided and every child takes something home.',
        pl: 'Spokojny sobotni poranek z papierem, farbami i zabawą. Zapewniamy wszystkie materiały, a każde dziecko zabiera coś do domu.',
        uk: 'Спокійний суботній ранок із папером, фарбами та грою. Усі матеріали надаємо, і кожна дитина забирає щось додому.'
      },
      details: {
        en: 'Every week has a new theme, such as autumn leaves, animals or paper puppets. Tables are set up for different ages, and volunteers help the children while parents and carers join in or have a coffee nearby. Wear clothes that can get a little paint on them.',
        pl: 'Co tydzień jest nowy temat, np. jesienne liście, zwierzęta albo papierowe pacynki. Stoły są przygotowane dla dzieci w różnym wieku, a wolontariusze pomagają dzieciom, gdy rodzice i opiekunowie dołączają lub piją kawę obok. Załóż ubranie, które może się trochę pobrudzić farbą.',
        uk: 'Щотижня – нова тема, наприклад осіннє листя, тварини чи паперові ляльки. Столи підготовлені для дітей різного віку, а волонтери допомагають дітям, поки батьки й опікуни долучаються або п’ють каву поруч. Вдягніть одяг, який не шкода трохи забруднити фарбою.'
      }
    },
    {
      id: 'coffee-chat',
      category: 'social',
      day: 3,
      time: '14:00',
      length: 90,
      place: 'hall',
      capacity: 20,
      free: true,
      stepFree: true,
      image: 'services/social',
      title: {
        en: 'Coffee and Conversation',
        pl: 'Kawa i rozmowa',
        uk: 'Кава та розмова'
      },
      summary: {
        en: 'Meet new people over a hot drink. Everyone is welcome.',
        pl: 'Poznaj nowych ludzi przy ciepłym napoju. Wszyscy są mile widziani.',
        uk: 'Знайомтеся з новими людьми за чашкою напою. Раді всім.'
      },
      bring: {
        en: 'Nothing',
        pl: 'Nic',
        uk: 'Нічого'
      },
      audience: {
        en: 'Everyone, especially people who feel lonely or are new to Wrocław.',
        pl: 'Wszyscy, zwłaszcza osoby samotne lub nowe we Wrocławiu.',
        uk: 'Усі, особливо ті, хто почувається самотньо чи нещодавно у Вроцлаві.'
      },
      description: {
        en: 'An informal chat over free coffee and tea. There is no programme – just come, sit down and talk as much or as little as you like.',
        pl: 'Swobodna rozmowa przy bezpłatnej kawie i herbacie. Nie ma programu – po prostu przyjdź, usiądź i rozmawiaj tyle, ile chcesz.',
        uk: 'Невимушена розмова за безкоштовною кавою й чаєм. Програми немає – просто приходьте, сідайте й говоріть стільки, скільки хочете.'
      },
      details: {
        en: 'Volunteers welcome you at the door and introduce you to others at the table. People often talk about everyday life, share tips about the city or play a board game. Volunteers speak Polish, English and Ukrainian, and you can come and go at any time.',
        pl: 'Wolontariusze witają Cię przy wejściu i przedstawiają innym przy stole. Ludzie rozmawiają o codziennych sprawach, wymieniają się radami o mieście albo grają w planszówki. Wolontariusze mówią po polsku, angielsku i ukraińsku, a przyjść i wyjść możesz w dowolnej chwili.',
        uk: 'Волонтери зустрічають вас біля входу й знайомлять з іншими за столом. Люди говорять про повсякденне, діляться порадами про місто або грають у настільні ігри. Волонтери розмовляють польською, англійською та українською, а прийти й піти можна будь-коли.'
      }
    },
    {
      id: 'anxiety-group',
      category: 'wellbeing',
      day: 4,
      time: '17:30',
      length: 90,
      place: 'room2',
      capacity: 8,
      free: true,
      stepFree: false,
      image: 'services/support-group',
      title: {
        en: 'Anxiety Support Group',
        pl: 'Grupa wsparcia w lęku',
        uk: 'Група підтримки при тривозі'
      },
      summary: {
        en: 'A small, friendly group led by a trained counsellor.',
        pl: 'Mała, życzliwa grupa prowadzona przez doświadczonego terapeutę.',
        uk: 'Невелика доброзичлива група під керівництвом психолога.'
      },
      bring: {
        en: 'Nothing',
        pl: 'Nic',
        uk: 'Нічого'
      },
      audience: {
        en: 'Adults (18+) living with stress, worry or anxiety. No referral needed.',
        pl: 'Dorośli (18+) zmagający się ze stresem, zmartwieniami lub lękiem. Bez skierowania.',
        uk: 'Дорослі (18+), які мають справу зі стресом, тривогою чи хвилюванням. Без направлення.'
      },
      description: {
        en: 'A small, confidential group led by a trained facilitator. You learn simple ways to manage worry and hear from others in a similar situation. You never have to speak if you do not want to.',
        pl: 'Mała, poufna grupa prowadzona przez przeszkoloną osobę. Poznasz proste sposoby radzenia sobie z niepokojem i usłyszysz innych w podobnej sytuacji. Nie musisz mówić, jeśli nie chcesz.',
        uk: 'Невелика конфіденційна група під керівництвом підготовленого фахівця. Ви дізнаєтеся прості способи впоратися з тривогою й почуєте інших у схожій ситуації. Говорити не обов’язково, якщо не хочете.'
      },
      details: {
        en: 'The group has up to eight people and meets in a quiet room. Each session has a short topic, such as breathing when you feel panic, sleeping better or planning a hard day, followed by time to talk. What is said in the group stays in the group. The group is not therapy and does not replace your doctor.',
        pl: 'Grupa liczy do ośmiu osób i spotyka się w cichej sali. Każde spotkanie ma krótki temat, np. oddychanie przy panice, lepszy sen albo planowanie trudnego dnia, a potem jest czas na rozmowę. To, co zostaje powiedziane w grupie, zostaje w grupie. Grupa nie jest terapią i nie zastępuje lekarza.',
        uk: 'У групі до восьми людей, зустрічі – у тихій кімнаті. Кожна зустріч має коротку тему, наприклад дихання під час паніки, кращий сон чи планування важкого дня, а потім – час для розмови. Сказане в групі залишається в групі. Група не є терапією й не замінює лікаря.'
      }
    },
    {
      id: 'polish-club',
      category: 'learning',
      day: 1,
      time: '18:00',
      length: 60,
      place: 'room2',
      capacity: 12,
      free: true,
      stepFree: false,
      image: 'services/learning',
      title: {
        en: 'Polish Conversation Club',
        pl: 'Klub konwersacji po polsku',
        uk: 'Розмовний клуб польської мови'
      },
      summary: {
        en: 'Practise everyday Polish in a relaxed group.',
        pl: 'Ćwicz codzienny język polski w swobodnej atmosferze.',
        uk: 'Практикуйте повсякденну польську в невимушеній атмосфері.'
      },
      bring: {
        en: 'A notebook if you like',
        pl: 'Notes, jeśli chcesz',
        uk: 'Зошит, якщо бажаєте'
      },
      audience: {
        en: 'Adults learning Polish, from complete beginners to intermediate.',
        pl: 'Dorośli uczący się polskiego, od zupełnie początkujących do średniozaawansowanych.',
        uk: 'Дорослі, які вивчають польську, від початківців до середнього рівня.'
      },
      description: {
        en: 'Practise everyday Polish in a relaxed group with a volunteer teacher. Each week has a simple topic, such as shopping or visiting the doctor.',
        pl: 'Ćwicz codzienny polski w swobodnej grupie z wolontariuszką-nauczycielką. Co tydzień jest prosty temat, np. zakupy albo wizyta u lekarza.',
        uk: 'Практикуйте повсякденну польську в невимушеній групі з учителькою-волонтеркою. Щотижня – проста тема, як-от покупки чи візит до лікаря.'
      },
      details: {
        en: 'We start with a few useful words for the topic, then practise in pairs and small groups with real situations, like asking for directions or making an appointment. Mistakes are welcome – that is how we learn. You can join in any week, even if you have missed earlier ones.',
        pl: 'Zaczynamy od kilku przydatnych słów na dany temat, potem ćwiczymy w parach i małych grupach prawdziwe sytuacje, np. pytanie o drogę albo umawianie wizyty. Błędy są mile widziane – tak się uczymy. Dołączyć możesz w dowolnym tygodniu, nawet jeśli wcześniej Cię nie było.',
        uk: 'Починаємо з кількох корисних слів на тему, потім у парах і малих групах тренуємо реальні ситуації, як-от запитати дорогу чи записатися на прийом. Помилки – це нормально, саме так ми вчимося. Долучитися можна будь-якого тижня, навіть якщо ви пропустили попередні.'
      }
    },
    {
      id: 'healthy-cooking',
      category: 'health',
      day: 4,
      time: '12:00',
      length: 90,
      place: 'kitchen',
      capacity: 8,
      free: true,
      stepFree: true,
      image: 'services/social',
      title: {
        en: 'Healthy Cooking on a Budget',
        pl: 'Zdrowe gotowanie za niewielkie pieniądze',
        uk: 'Здорове харчування з невеликим бюджетом'
      },
      summary: {
        en: 'Cook simple, healthy meals together and take recipes home.',
        pl: 'Gotujemy razem proste, zdrowe posiłki i zabieramy przepisy do domu.',
        uk: 'Готуємо разом прості корисні страви й забираємо рецепти додому.'
      },
      bring: {
        en: 'A container for leftovers',
        pl: 'Pojemnik na resztki',
        uk: 'Контейнер для залишків'
      },
      audience: {
        en: 'Adults who want to cook simple, healthy meals on a small budget.',
        pl: 'Dorośli, którzy chcą gotować proste, zdrowe posiłki przy małym budżecie.',
        uk: 'Дорослі, які хочуть готувати прості й корисні страви з невеликим бюджетом.'
      },
      description: {
        en: 'Cook a simple, healthy meal together in the Hub kitchen, then sit down and eat it together. You take the recipe home.',
        pl: 'Wspólnie gotujemy prosty, zdrowy posiłek w kuchni Hubu, a potem razem go jemy. Przepis zabierasz do domu.',
        uk: 'Разом готуємо просту корисну страву на кухні Hub, а потім разом їмо. Рецепт забираєте додому.'
      },
      details: {
        en: 'A volunteer cook shows each step and everyone helps with chopping, mixing and tasting. The recipes use cheap, seasonal food from local shops and can be made in a small kitchen. Tell us when you book if you have a food allergy, and we will plan around it.',
        pl: 'Wolontariusz kucharz pokazuje każdy krok, a wszyscy pomagają kroić, mieszać i próbować. Przepisy są oparte na tanich, sezonowych produktach z pobliskich sklepów i da się je przygotować w małej kuchni. Jeśli masz alergię pokarmową, napisz o tym przy rezerwacji – uwzględnimy ją.',
        uk: 'Кухар-волонтер показує кожен крок, а всі допомагають нарізати, змішувати й куштувати. Рецепти – з дешевих сезонних продуктів із місцевих магазинів, і їх можна приготувати на маленькій кухні. Якщо маєте харчову алергію, напишіть про це під час бронювання – ми її врахуємо.'
      }
    },
    {
      id: 'health-check',
      category: 'health',
      day: 1,
      time: '10:00',
      length: 180,
      place: 'room2',
      capacity: 18,
      free: true,
      stepFree: false,
      image: 'services/health',
      title: {
        en: 'Health Check Morning',
        pl: 'Poranek badań zdrowia',
        uk: 'Ранок перевірки здоров’я'
      },
      summary: {
        en: 'Free blood pressure and weight checks with a nurse.',
        pl: 'Bezpłatny pomiar ciśnienia i wagi z pielęgniarką.',
        uk: 'Безкоштовне вимірювання тиску та ваги з медсестрою.'
      },
      bring: {
        en: 'Any medicines you take (list)',
        pl: 'Listę przyjmowanych leków',
        uk: 'Список ліків, які ви приймаєте'
      },
      audience: {
        en: 'Adults who live in Wrocław. You do not need a doctor’s appointment or referral.',
        pl: 'Dorośli mieszkańcy Wrocławia. Nie potrzebujesz wizyty u lekarza ani skierowania.',
        uk: 'Дорослі мешканці Вроцлава. Не потрібні запис до лікаря чи направлення.'
      },
      description: {
        en: 'Our nurse measures your blood pressure and blood sugar and explains the results in plain words. It takes about 15 minutes and does not replace your doctor.',
        pl: 'Pielęgniarka mierzy ciśnienie i poziom cukru we krwi oraz prosto wyjaśnia wyniki. Trwa to około 15 minut i nie zastępuje wizyty u lekarza.',
        uk: 'Медсестра вимірює тиск і рівень цукру в крові та простими словами пояснює результати. Це триває близько 15 хвилин і не замінює візиту до лікаря.'
      },
      details: {
        en: 'You sit down with the nurse in a private room. She takes your blood pressure with an arm cuff and your blood sugar with a small finger prick, writes the results on a card for you to keep, and explains what they mean. If anything needs a closer look, she tells you how to contact your family doctor.',
        pl: 'Siadasz z pielęgniarką w osobnym pokoju. Mierzy ciśnienie mankietem na ramieniu i poziom cukru, nakłuwając lekko palec, zapisuje wyniki na karcie, którą zabierasz, i wyjaśnia, co oznaczają. Jeśli coś wymaga sprawdzenia, powie, jak skontaktować się z lekarzem rodzinnym.',
        uk: 'Ви сідаєте з медсестрою в окремій кімнаті. Вона вимірює тиск манжетою на руці й рівень цукру легким уколом у палець, записує результати на картку, яку ви забираєте, і пояснює, що вони означають. Якщо щось потребує уваги, вона підкаже, як звернутися до сімейного лікаря.'
      }
    },
    {
      id: 'nurse-advice',
      category: 'health',
      day: null,
      time: null,
      length: 20,
      place: 'room2',
      capacity: 0,
      free: true,
      stepFree: false,
      image: 'services/nurse-advice',
      title: {
        en: 'One-to-One Nurse Advice',
        pl: 'Indywidualna porada pielęgniarki',
        uk: 'Індивідуальна консультація медсестри'
      },
      summary: {
        en: 'A private talk with our nurse about a health question or worry.',
        pl: 'Prywatna rozmowa z pielęgniarką o pytaniu lub obawie dotyczącej zdrowia.',
        uk: 'Приватна розмова з медсестрою про питання чи хвилювання щодо здоров’я.'
      },
      bring: {
        en: 'Any medicines you take',
        pl: 'Leki, które przyjmujesz',
        uk: 'Ліки, які ви приймаєте'
      },
      audience: {
        en: 'Adults who live in Wrocław and want advice, not treatment.',
        pl: 'Dorośli mieszkańcy Wrocławia, którzy potrzebują porady, a nie leczenia.',
        uk: 'Дорослі мешканці Вроцлава, яким потрібна порада, а не лікування.'
      },
      description: {
        en: 'Talk to our nurse in private about things like sleep, diet or a new medicine. She explains things in plain words and tells you where to go next. She cannot give treatment or prescriptions.',
        pl: 'Porozmawiaj prywatnie z pielęgniarką o śnie, diecie czy nowym leku. Wyjaśni wszystko prostymi słowami i powie, gdzie się zgłosić dalej. Nie prowadzi leczenia i nie wypisuje recept.',
        uk: 'Поговоріть із медсестрою наодинці про сон, харчування чи нові ліки. Вона пояснить усе простими словами й підкаже, куди звернутися далі. Вона не лікує й не виписує рецептів.'
      },
      details: {
        en: 'Appointments are one to one in a private room. You can bring a family member or a friend, and we can arrange a volunteer interpreter if you ask when you contact us. The nurse can give leaflets and tell you about other services in Wrocław that may help.',
        pl: 'Spotkania odbywają się indywidualnie w osobnym pokoju. Możesz przyjść z kimś bliskim, a na prośbę zgłoszoną przy kontakcie zapewnimy wolontariusza tłumacza. Pielęgniarka może dać ulotki i powiedzieć o innych usługach we Wrocławiu, które mogą pomóc.',
        uk: 'Зустрічі індивідуальні, в окремій кімнаті. Можна прийти з кимось із рідних чи друзів, а якщо попросите під час звернення, ми організуємо волонтера-перекладача. Медсестра може дати брошури й розповісти про інші послуги у Вроцлаві, які можуть допомогти.'
      }
    }
  ];

  /* ---------- Helpers ---------- */

  // Adds a leading zero: 4 → "04"
  function padNumber(number) {
    if (number < 10) {
      return '0' + number;
    }

    return String(number);
  }

  // Date as "YYYY-MM-DD", used in links and to work out places left
  function toIsoDate(date) {
    const year = date.getFullYear();
    const month = padNumber(date.getMonth() + 1);
    const day = padNumber(date.getDate());

    return `${year}-${month}-${day}`;
  }

  // Places left: a fixed "random" number for each event and date,
  // so every page shows the same number. Some sessions come out full.
  function placesLeft(event, dateString) {
    let sum = 0;

    for (let i = 0; i < dateString.length; i++) {
      sum = sum + dateString.charCodeAt(i) * (i + 7);
    }

    for (let j = 0; j < event.id.length; j++) {
      sum = sum + event.id.charCodeAt(j);
    }

    const left = sum % (event.capacity + 3);

    if (left > event.capacity) {
      return 0;
    }

    return left;
  }

  /* ---------- Upcoming sessions ---------- */
  // All sessions from now until a number of days ahead, sorted by date and time
  function upcomingSessions(days) {
    const now = new Date();
    const sessions = [];

    for (let offset = 0; offset <= days; offset++) {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);

      events.forEach(function (event) {
        // Only events that happen on this day of the week
        if (day.getDay() !== event.day) {
          return;
        }

        const timeParts = event.time.split(':');
        const hours = Number(timeParts[0]);
        const minutes = Number(timeParts[1]);
        const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes);

        // Skip sessions that have already started today
        if (start < now) {
          return;
        }

        const date = toIsoDate(start);

        sessions.push({
          event: event,
          start: start,
          date: date,
          left: placesLeft(event, date)
        });
      });
    }

    sessions.sort(function (a, b) {
      return a.start - b.start;
    });

    return sessions;
  }

  /* ---------- Sessions on one day ---------- */
  // Every session on the given day, also past ones, sorted by time.
  // isPast: it has already started, so it can be seen but not booked
  function sessionsOnDate(date) {
    const now = new Date();
    const sessions = [];

    events.forEach(function (event) {
      // Services with no sessions at the moment, or not on this day of the week
      if (event.day === null || date.getDay() !== event.day) {
        return;
      }

      const timeParts = event.time.split(':');
      const hours = Number(timeParts[0]);
      const minutes = Number(timeParts[1]);
      const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes);
      const isoDate = toIsoDate(start);

      sessions.push({
        event: event,
        start: start,
        date: isoDate,
        left: placesLeft(event, isoDate),
        isPast: start < now
      });
    });

    sessions.sort(function (a, b) {
      return a.start - b.start;
    });

    return sessions;
  }

  return {
    categories: categories,
    places: places,
    events: events,
    toIsoDate: toIsoDate,
    upcomingSessions: upcomingSessions,
    sessionsOnDate: sessionsOnDate
  };
})();
