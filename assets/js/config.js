export const complex = {
  name: 'Ёлкин дом',
  address: 'Иркутск, Лесной, Люблинский переулок, 1',
  timeZone: 'Asia/Irkutsk',
  contacts: {
    stay: { label: 'Позвонить администратору', phone: '+79148980090' },
    event: { label: 'Позвонить по банкетам', phone: '+79148980008' },
  },
  schedule: { advanceOrder: true, verifiedHours: null },
  components: { planner: true, scenarios: true, gallery: false, atmosphere: true },
  atmosphere: {
    phases: [
      { id: 'morning', start: 6, end: 11 },
      { id: 'day', start: 11, end: 17 },
      { id: 'evening', start: 17, end: 21 },
      { id: 'night', start: 21, end: 6 },
    ],
    sun: { xStart: 35, xEnd: 78, yHorizon: 47, arc: 26, nightX: 55, nightY: 37 },
  },
  houses: [
    { id: 'chalet', name: 'Альпийское шале', guests: 4, features: ['Камин', 'Кухня', 'Крытая терраса'] },
    { id: 'grand', name: 'Дом «Гранд»', guests: 4, eventGuests: 30, features: ['Камин', 'Просторная гостиная'] },
    { id: 'suite-one', name: 'Люкс №1', guests: 4, features: ['Отдельная спальня', 'Гостиная', 'Крытая терраса'] },
    { id: 'suite-two', name: 'Люкс №2', guests: 4, features: ['Панорамные окна', 'Отдельная спальня', 'Крытая терраса'] },
  ],
  services: {
    sauna: 'Русская баня',
    tub: 'Чан с подогревом',
    pool: 'Бассейн с подогревом',
    grill: 'Мангальная зона',
    playground: 'Детская площадка',
    food: 'Организация питания',
  },
  scenarios: [
    { label: 'Семейный отдых', houses: ['chalet', 'suite-one'], services: ['playground', 'pool'], copy: 'Отдельная спальня или дом с кухней, а на территории есть чем заняться всей семье.' },
    { label: 'Выходные вдвоём', houses: ['chalet', 'suite-two'], services: ['sauna', 'tub'], copy: 'Вечер у камина или выходные в доме с панорамными окнами.' },
    { label: 'Отдых с друзьями', houses: ['grand', 'chalet'], services: ['grill', 'sauna', 'pool'], copy: 'Соберитесь в гостиной или проведите день на свежем воздухе.' },
    { label: 'Частное мероприятие', houses: ['grand'], services: ['food', 'grill'], copy: 'Дом «Гранд» принимает до 30 гостей на мероприятии.', event: true },
  ],
  eventFormats: ['Семейное торжество', 'День рождения', 'Камерная свадьба', 'Корпоративное мероприятие'],
};
