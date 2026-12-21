const stories = [
  ['Коза против 2026', 'Пожелание', 'Пусть в новом году будет больше моментов, которые хочется пересматривать.', '2026: я ещё не закончился. Коза: сейчас закончу.', 'goat-film', 'center 53%', 'new-year.mp4', 'Коза и снежные цифры 2027'],
  ['Оливье на завтрак', 'Совет дня', 'Устрой праздничный завтрак из того, что осталось со вчера. Красивую тарелку уже можно доставать.', 'Первое января. План на день: переложить оливье из салатницы в тарелку.', 'table', 'center 65%'],
  ['Режим сугроба', 'Пожелание', 'Пусть сегодня получится выспаться и провести хотя бы час так, как хочется только тебе.', 'Вышла проветрить голову. Вернулась со снежными усами.', 'moustache', 'center 56%'],
  ['Мандариновая пауза', 'Совет дня', 'Почисти мандарин и включи песню, которую любишь с детства. Дослушай её до конца.', 'Взяла один мандарин. Сеточка опустела по техническим причинам.', 'mandarin', 'center 57%', 'mandarin-catch.mp4', 'Коза ловит подброшенный мандарин'],
  ['Заглянуть на огонёк', 'Совет дня', 'Напиши тому, кого давно хочется увидеть, и предложи конкретное время для встречи.', 'Я на минутку загляну. Также я через четыре часа:', 'wreath', 'center 54%'],
  ['Селфи в шаре', 'Совет дня', 'Сними одну праздничную фотографию со вспышкой. Первый смешной дубль оставь.', 'Фронталку включила случайно. Снимок оставила из уважения к уверенности.', 'ornament', 'center 57%'],
  ['Колядки', 'Идея на вечер', 'Соберите друзей, придумайте по одной смешной детали для костюма и запишите короткую колядку для близких.', 'Сказали «приходи в чём-нибудь нарядном». Я пришла козой.', 'kolyadki', 'center 46%'],
  ['Рождество', 'Пожелание', 'Пусть сегодня найдётся время позвонить родным, посидеть за одним столом или просто побыть рядом.', 'Пришли на чай. Ушли с тремя контейнерами и пакетом мандаринов.', 'christmas', 'center 52%'],
  ['Морковка пропала', 'Идея на день', 'На прогулке слепи снеговика и придумай ему смешное выражение лица. Сфотографируй его со вспышкой, если уже стемнело.', 'Снеговик: кто трогал мой нос? Коза с морковкой во рту: не понимаю, о чём ты.', 'snowman', 'center 60%'],
  ['Тост за мелочи', 'Пожелание', 'Пусть за столом всегда найдётся повод поднять бокал за что-то маленькое и хорошее.', 'Тост за то, что все наконец поняли, какой сегодня день недели.', 'champagne', 'center 60%'],
  ['Ещё один огонёк', 'Совет дня', 'Выбери одну приятную вещь с каникул, которую можно повторить в обычный январский вечер.', 'Мозг: завтра рабочий день. Я: давай сначала досмотрим, как горит.', 'spark', 'center 62%'],
  ['Пора на работу', 'Совет дня', 'Начни с одного понятного дела и оставь себе время на обед. В первый день после праздников этого вполне достаточно.', 'Я открыла рабочий чат. Рабочий чат открыл 47 непрочитанных.', 'back-to-work', 'center 45%'],
];

const photoBottomColors = {
  'goat-film': '#011b35',
  table: '#011008',
  moustache: '#babecf',
  mandarin: '#1f252c',
  wreath: '#4d3c36',
  ornament: '#131519',
  kolyadki: '#81818c',
  christmas: '#343a49',
  snowman: '#726869',
  champagne: '#121e35',
  spark: '#1b130f',
  'back-to-work': '#0f0c0b',
};

const entries = stories.map(([title, type, text, meme, asset, position, videoFile, videoLabel], id) => {
  const day = id === 0 ? 31 : id;
  return {
    id, day, title, type, text, meme, asset, position, videoFile, videoLabel,
    month: id === 0 ? 'декабря' : 'января',
    readyAt: Date.parse(id === 0 ? '2026-12-31T00:00:00+03:00' : `2027-01-${String(day).padStart(2, '0')}T00:00:00+03:00`),
  };
});

const key = 'winter-advent-2027-opened';
const grid = document.querySelector('#days');
const progress = document.querySelector('#progress');
const toggle = document.querySelector('#preview');
const dialog = document.querySelector('#surprise');
const art = document.querySelector('#surprise-art');
const meme = document.querySelector('#surprise-meme');
const video = document.querySelector('#surprise-video');
const play = document.querySelector('#play-video');
let opened = new Set();
let preview = false;

try {
  const saved = JSON.parse(localStorage.getItem(key) ?? '[]');
  if (Array.isArray(saved)) opened = new Set(saved.filter(id => Number.isInteger(id) && id >= 0 && id < entries.length));
} catch {
  // Opening cards remains possible without local storage.
}

const cards = entries.map(entry => {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = entry.id === entries.length - 1 ? 'card last-day' : 'card';
  const date = document.createElement('span');
  date.className = 'card-date';
  const number = document.createElement('strong');
  number.className = 'date-number';
  number.textContent = String(entry.day);
  const month = document.createElement('span');
  month.className = 'date-month';
  month.textContent = entry.month;
  date.append(number, month);
  const image = document.createElement('img');
  image.src = `img/flash/${entry.asset}.webp`;
  image.alt = '';
  image.loading = 'lazy';
  image.decoding = 'async';
  image.style.objectPosition = entry.position;
  const foot = document.createElement('span');
  foot.className = 'card-foot';
  const title = document.createElement('span');
  title.className = 'card-title';
  title.textContent = entry.title;
  const status = document.createElement('span');
  status.className = 'card-state';
  foot.append(title, status);
  card.append(image, date, foot);
  card.addEventListener('click', () => openEntry(entry));
  grid.append(card);
  return { card, status };
});

function updateCalendar() {
  const now = Date.now();
  for (const entry of entries) {
    const { card, status } = cards[entry.id];
    const available = now >= entry.readyAt;
    const state = available && opened.has(entry.id) ? 'opened' : preview || available ? 'ready' : 'locked';
    const label = { opened: 'Открыто', ready: 'Открыть', locked: 'Закрыто' }[state];
    card.dataset.state = state;
    status.textContent = label;
    card.setAttribute('aria-label', `${entry.day} ${entry.month}. ${entry.title}. ${label}.`);
  }
  progress.textContent = preview ? 'Предпросмотр · открыты все карточки' : `Открыто ${opened.size} из ${entries.length}`;
  toggle.textContent = preview ? 'Выйти из предпросмотра' : 'Включить предпросмотр';
  toggle.setAttribute('aria-pressed', String(preview));
}

function resetVideo() {
  video.pause();
  video.hidden = true;
  if (video.hasAttribute('src')) {
    video.removeAttribute('src');
    video.load();
  }
}

function openEntry(entry) {
  const available = preview || Date.now() >= entry.readyAt;
  resetVideo();
  art.style.objectPosition = entry.position;
  dialog.style.setProperty('--photo-bottom', photoBottomColors[entry.asset]);
  art.src = `img/flash/${entry.asset}.webp`;
  for (const [id, value] of Object.entries({
    'surprise-date': `${entry.day} ${entry.month}`,
    'surprise-title': available ? entry.title : 'Ещё закрыто',
    'surprise-type': available ? entry.type : '',
    'surprise-text': available ? entry.text : `Карточка откроется ${entry.day} ${entry.month} в 00:00 по Москве.`,
  })) {
    document.getElementById(id).textContent = value;
  }
  meme.textContent = available ? entry.meme : '';
  meme.hidden = !available;
  const hasVideo = available && Boolean(entry.videoFile);
  play.hidden = !hasVideo;
  if (available && !preview) {
    opened.add(entry.id);
    try {
      localStorage.setItem(key, JSON.stringify([...opened]));
    } catch {
      // The current visit still retains progress.
    }
    updateCalendar();
  }
  dialog.showModal();
  if (hasVideo) {
    video.style.objectPosition = entry.position;
    video.hidden = false;
    video.poster = art.src;
    video.setAttribute('aria-label', entry.videoLabel);
    video.src = `img/flash/${entry.videoFile}`;
    updateVideoButton();
    startVideo();
  }
}

function updateVideoButton() {
  const playing = !video.paused && !video.ended;
  play.textContent = playing ? 'Пауза' : video.ended ? 'Смотреть ещё раз' : 'Воспроизвести';
}

function startVideo() {
  if (video.ended) video.currentTime = 0;
  video.play().catch(updateVideoButton);
}

for (const event of ['play', 'pause', 'ended', 'error']) {
  video.addEventListener(event, updateVideoButton);
}
play.addEventListener('click', () => {
  if (video.paused || video.ended) startVideo();
  else video.pause();
});
toggle.addEventListener('click', () => {
  preview = !preview;
  updateCalendar();
});
dialog.addEventListener('close', resetVideo);
updateCalendar();
window.addEventListener('focus', updateCalendar);
setInterval(updateCalendar, 30_000);
