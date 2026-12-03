import { bindDates, formatDate } from './time.js';

const demoNotice = 'Демонстрационный интерфейс. Наличие свободных мест и стоимость подтверждаются администратором';
const serviceOptions = {
  stay: ['sauna', 'tub', 'pool', 'grill', 'food'],
  day: ['sauna', 'tub', 'pool', 'grill'],
  event: ['sauna', 'tub', 'pool', 'grill', 'food'],
};

function element(tag, value = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function field(name, label, type, options = []) {
  const wrapper = element('label', label, 'field');
  const control = document.createElement(type === 'select' ? 'select' : 'input');
  control.name = name;
  control.required = true;
  if (type === 'select') {
    control.append(new Option('Выберите', ''), ...options.map(([value, name]) => new Option(name, value)));
  } else {
    control.type = type;
  }
  wrapper.append(control);
  return { wrapper, control };
}

export function initPlanner(config, now) {
  const panel = document.querySelector('#panel');
  const title = document.querySelector('#panel-title');
  const body = document.querySelector('#panel-body');
  const search = document.querySelector('#search-form');
  const status = document.querySelector('#filter-status');
  const reset = document.querySelector('#reset-filter');
  const catalogueHeading = document.querySelector('#houses-title');
  const cards = [...document.querySelectorAll('[data-house]')];
  const eventHouse = config.houses.find((house) => house.eventGuests);
  const maxStayGuests = Math.max(...config.houses.map((house) => house.guests));
  let selection = {};
  let opener;

  const houseById = (id) => config.houses.find((house) => house.id === id);
  const callLink = (kind) => {
    const { phone, label } = config.contacts[kind === 'event' ? 'event' : 'stay'];
    const call = element('a', label, 'text-link');
    call.href = `tel:${phone}`;
    return call;
  };

  function openPanel(label, content, trigger) {
    title.textContent = label;
    body.replaceChildren(content);
    if (!panel.open) {
      opener = trigger;
      panel.showModal();
    }
    panel.scrollTop = 0;
    title.focus();
  }
  panel.addEventListener('close', () => {
    opener?.focus({ preventScroll: true });
    opener = undefined;
  });
  panel.addEventListener('click', (event) => {
    if (event.target !== panel) return;
    const bounds = panel.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) panel.close();
  });

  const syncSearchDates = bindDates(search, now);
  search.hidden = false;
  function filter(guests) {
    const matching = config.houses.filter((house) => house.guests >= guests);
    cards.forEach((card) => { card.hidden = !matching.some((house) => house.id === card.dataset.house); });
    status.textContent = matching.length
      ? `Подходящих домов по вместимости: ${matching.length}. Даты уточнит администратор.`
      : `Один дом вмещает до ${maxStayGuests} гостей. Если вас больше, уточните у администратора возможность разместиться в нескольких домах.`;
    reset.hidden = false;
  }
  function clearFilter() {
    cards.forEach((card) => { card.hidden = false; });
    status.textContent = '';
    reset.hidden = true;
    selection = {};
  }
  search.addEventListener('submit', (event) => {
    event.preventDefault();
    syncSearchDates();
    if (!search.reportValidity()) return;
    const { arrival, departure, guests } = Object.fromEntries(new FormData(search));
    selection = { arrival, departure, guests };
    filter(Number(guests));
    catalogueHeading.focus({ preventScroll: true });
    catalogueHeading.closest('section').scrollIntoView();
  });
  reset.addEventListener('click', () => {
    clearFilter();
    catalogueHeading.focus({ preventScroll: true });
  });
  document.querySelectorAll('[data-house-actions]').forEach((group) => { group.hidden = false; });

  function showDetails(id, trigger) {
    const house = houseById(id);
    const details = document.createDocumentFragment();
    const capacity = house.eventGuests
      ? `До ${house.guests} гостей для проживания · До ${house.eventGuests} гостей на мероприятии`
      : `До ${house.guests} гостей`;
    const features = element('ul', '', 'panel-features');
    features.append(...house.features.map((feature) => element('li', feature)));
    const action = element('button', 'Уточнить стоимость', 'button button-green dialog-cta');
    action.type = 'button';
    action.dataset.stay = id;
    details.append(element('p', capacity, 'capacity'), features, action);
    openPanel(house.name, details, trigger);
  }

  function makeRequest(kind, values) {
    const services = values.getAll('services').map((id) => config.services[id]).join(', ');
    const lines = [`Здравствуйте! Хочу уточнить условия в комплексе «${config.name}».`];
    if (kind === 'stay') {
      lines.push(`Дом: ${houseById(values.get('house')).name}`);
      lines.push(`Заезд: ${formatDate(values.get('arrival'))}`, `Выезд: ${formatDate(values.get('departure'))}`);
    } else {
      lines.push(kind === 'event' ? `Мероприятие: ${values.get('format')}` : 'Формат: отдых на один день');
      lines.push(`Дата: ${formatDate(values.get('date'))}`);
    }
    if (kind !== 'day') lines.push(`Гостей: ${values.get('guests')}`);
    if (services) lines.push(`Дополнительные услуги: ${services}`);
    return lines.join('\n');
  }

  function showRequest(kind, trigger, selectedHouse) {
    const form = element('form', '', 'request-form');
    const fields = element('div', '', 'request-grid');
    const isStay = kind === 'stay';
    const isEvent = kind === 'event';
    const guests = field('guests', 'Количество гостей', 'number');
    Object.assign(guests.control, { min: '1', max: String(isEvent ? eventHouse.eventGuests : maxStayGuests), step: '1' });
    if (isStay) {
      const house = field('house', 'Дом', 'select', config.houses.map(({ id, name }) => [id, name]));
      const arrival = field('arrival', 'Заезд', 'date');
      const departure = field('departure', 'Выезд', 'date');
      house.control.value = selectedHouse || '';
      arrival.control.value = selection.arrival || search.elements.arrival.value;
      departure.control.value = selection.departure || search.elements.departure.value;
      guests.control.value = selection.guests || search.elements.guests.value;
      const syncCapacity = () => {
        guests.control.max = String(houseById(house.control.value)?.guests ?? maxStayGuests);
      };
      syncCapacity();
      house.control.addEventListener('change', syncCapacity);
      fields.append(house.wrapper, guests.wrapper, arrival.wrapper, departure.wrapper);
    } else {
      if (isEvent) {
        const format = field('format', 'Формат', 'select', config.eventFormats.map((name) => [name, name]));
        fields.append(format.wrapper, guests.wrapper);
      }
      fields.append(field('date', 'Дата', 'date').wrapper);
    }

    const extras = document.createElement('fieldset');
    const choices = element('div', '', 'check-grid');
    for (const id of serviceOptions[kind]) {
      const label = element('label', config.services[id]);
      const check = document.createElement('input');
      Object.assign(check, { type: 'checkbox', name: 'services', value: id });
      label.prepend(check);
      choices.append(label);
    }
    extras.append(element('legend', 'Дополнительные услуги'), choices);
    const submit = element('button', 'Сформировать запрос', 'button button-green');
    submit.type = 'submit';
    const result = element('div', '', 'request-result');
    result.hidden = true;
    const output = document.createElement('textarea');
    output.readOnly = true;
    const resultLabel = element('label', 'Ваш запрос');
    resultLabel.append(output);
    const actions = element('div', '', 'actions');
    const copy = element('button', 'Скопировать запрос', 'button button-outline');
    copy.type = 'button';
    const feedback = element('p', '', 'request-feedback');
    feedback.setAttribute('role', 'status');
    actions.append(copy);
    result.append(resultLabel, actions, feedback);
    const requestActions = element('div', '', 'actions');
    requestActions.append(submit, callLink(kind));
    form.append(fields, extras, element('p', demoNotice, 'fineprint'), requestActions, result);
    const syncDates = bindDates(form, now);

    form.addEventListener('input', () => { result.hidden = true; });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      syncDates();
      if (!form.reportValidity()) return;
      output.value = makeRequest(kind, new FormData(form));
      feedback.textContent = '';
      result.hidden = false;
      output.focus();
    });
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(output.value);
        feedback.textContent = 'Запрос скопирован.';
      } catch {
        output.focus();
        output.select();
        feedback.textContent = 'Текст выделен. Скопируйте его с клавиатуры или через меню устройства.';
      }
    });
    openPanel(isStay ? 'Запрос на проживание' : isEvent ? 'Запрос на мероприятие' : 'Запрос на дневной отдых', form, trigger);
  }

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-details], [data-stay], [data-book], [data-event], [data-day], [data-scenario-house]');
    if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if ('scenarioHouse' in trigger.dataset) {
      clearFilter();
      const house = document.getElementById(trigger.dataset.scenarioHouse);
      const heading = house.querySelector('h3');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      return;
    }
    event.preventDefault();
    if ('details' in trigger.dataset) showDetails(trigger.dataset.details, trigger);
    else if ('event' in trigger.dataset) showRequest('event', trigger);
    else if ('day' in trigger.dataset) showRequest('day', trigger);
    else showRequest('stay', trigger, trigger.dataset.stay);
  });
}

export function initScenarios(config) {
  const section = document.querySelector('#ideas');
  const options = section.querySelector('#scenario-options');
  const result = section.querySelector('#scenario-result');
  const buttons = config.scenarios.map(({ label }) => element('button', label, 'button button-outline'));

  function render(index) {
    const scenario = config.scenarios[index];
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    const links = element('div', '', 'scenario-links');
    for (const id of scenario.houses) {
      const link = element('a', config.houses.find((house) => house.id === id).name, 'text-link');
      link.href = `#${id}`;
      link.dataset.scenarioHouse = id;
      links.append(link);
    }
    result.replaceChildren(element('p', scenario.copy), element('p', scenario.services.map((id) => config.services[id]).join(' · ')), links);
    if (scenario.event) {
      const event = element('a', 'Составить запрос', 'text-link');
      event.href = '#events';
      event.dataset.event = '';
      links.append(event);
    }
    result.classList.remove('is-changing');
    requestAnimationFrame(() => result.classList.add('is-changing'));
  }
  buttons.forEach((button, index) => {
    button.type = 'button';
    button.addEventListener('click', () => render(index));
  });
  options.append(...buttons);
  render(0);
  section.hidden = false;
}
