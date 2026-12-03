/* =========================================================
   mock-data.js – TEMPORARY sample data (prototype only)
   Stands in for the back end until it is built (Node + Express + SQLite).
   Holds the categories, places and weekly events in English, Polish and
   Ukrainian, and works out the upcoming sessions and places left.
   Later this file is deleted and the pages ask the back end API instead.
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
     day:      0 = Sunday … 6 = Saturday
     time:     start time, 24-hour clock
     length:   minutes
     capacity: places in each session */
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

  return {
    categories: categories,
    places: places,
    events: events,
    upcomingSessions: upcomingSessions
  };
})();
