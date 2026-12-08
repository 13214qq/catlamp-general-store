import {sceneIcon} from './scene-icons.js';
import {editionStorageKey} from './portfolio-edition.js';

const achievements = {
  lamp: ['街灯闪烁', '点亮街灯的互动'],
  snow: ['雪地足迹', '碰落积雪'],
  guigui: ['街角帮手', '唤醒机器人'],
  can: ['罐子倒了', '碰一下路边的易拉罐'],
  radio: ['街角来信号', '打开收音机'],
  cat: ['和猫打招呼', '点一下小猫'],
  bird: ['屋顶来客', '点一下鸽子'],
  puddle: ['水面涟漪', '点一下积水'],
  coin: ['第一枚硬币', '投入硬币'],
  buy: ['第一份作品', '从货道取出作品'],
  knob: ['随机挑选', '转动随机旋钮'],
  mailbox: ['街角邮箱', '走近邮箱'],
  envelope: ['拆开来信', '打开店主来信'],
  tape: ['磁带开播', '将磁带放入收音机并播放'],
  dayNight: ['从昼到夜', '切换昼夜'],
  weather: ['雨雪之间', '切换雨雪'],
  reset: ['重访街角', '重置场景并重播开场'],
};
const achievementTags = ['灯泡', '积雪', '机器人', '易拉罐', '收音机', '小猫', '鸽子', '水花', '投币', '购买', '旋钮', '邮箱', '信封', '磁带', '昼夜', '雨雪', '重置'];

export function mountSceneInteractions(preferences, setWeather, newStatus) {
  const bar = document.createElement('aside');
  bar.id = 'scene-interactions';
  bar.setAttribute('aria-label', '场景互动');
  const make = (tag, parent, content) => {
    const element = document.createElement(tag);
    if (content) element.textContent = content;
    parent.append(element);
    return element;
  };
  const button = (icon, title, click) => {
    const node = make('button', bar);
    node.innerHTML = sceneIcon(icon);
    node.type = 'button';
    node.title = title;
    node.setAttribute('aria-label', title);
    node.addEventListener('click', click);
    return node;
  };
  const earned = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(editionStorageKey('catlamp-achievements')) || '[]');
    for (const key of Object.keys(achievements)) if (saved.includes(key)) earned.add(key);
  } catch {}
  const day = button('day', '切换白天', () => {
    preferences.day = !preferences.day;
    save();
    sync();
    unlock('dayNight');
  });
  day.id = 'day-night';
  const weather = button('weather', '切换雨天', () => {
    const next = {snow:'rain',rain:'clear',clear:'snow'};
    setWeather(next[weather.dataset.current]);
    unlock('weather');
  });
  weather.id = 'weather-toggle';
  const trigger = button('trophy', '交互成就', () => {
    panel.hidden = !panel.hidden;
    trigger.setAttribute('aria-expanded', String(!panel.hidden));
  });
  trigger.id = 'achievements-toggle';
  trigger.setAttribute('aria-controls', 'achievements-panel');
  trigger.setAttribute('aria-expanded', 'false');
  const panel = make('section', bar);
  panel.id = 'achievements-panel';
  panel.hidden = true;
  const header = make('header', panel);
  make('h2', header, '交互成就');
  const count = make('span', header);
  count.setAttribute('aria-live', 'polite');
  const list = make('ul', panel);
  const rows = Object.entries(achievements).map(([key, [title, hint]], index) => {
    const row = make('li', list);
    row.title = hint;
    make('strong', row, title);
    make('small', row, achievementTags[index]);
    return {key, row};
  });
  const close = () => { panel.hidden = true; trigger.setAttribute('aria-expanded', 'false'); };
  document.addEventListener('click', event => { if (!bar.contains(event.target)) close(); });
  bar.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || panel.hidden) return;
    event.stopPropagation();
    close();
    trigger.focus();
  });
  document.body.append(bar);
  const topbar = document.querySelector('#topbar');
  const align = () => document.body.style.setProperty('--scene-controls-top', Math.ceil(topbar.getBoundingClientRect().bottom + 8) + 'px');
  if (topbar) {
    align();
    new ResizeObserver(align).observe(topbar);
  }

  function save() {
    try { localStorage.setItem(editionStorageKey('portfolio-preferences'), JSON.stringify(preferences)); } catch {}
  }
  function sync(snowing = weather.dataset.current === 'snow') {
    const isDay = Boolean(preferences.day);
    if (day.getAttribute('aria-pressed') !== String(isDay)) {
      day.title = isDay ? '切换黑夜' : '切换白天';
      day.setAttribute('aria-label', day.title);
      day.setAttribute('aria-pressed', String(isDay));
    }
    const active = preferences.weather === 'snow' || (preferences.weather === 'auto' && snowing);
    const current = active ? 'snow' : preferences.weather === 'clear' ? 'clear' : 'rain';
    if (weather.dataset.current === current) return;
    weather.dataset.current = current;
    weather.title = {snow:'切换雨天',rain:'停止降雨',clear:'切换雪天'}[current];
    weather.setAttribute('aria-label', weather.title);
  }
  function updateAchievements() {
    const progress = earned.size + ' / ' + rows.length;
    count.textContent = progress;
    trigger.setAttribute('aria-label', '交互成就 ' + progress);
    for (const {key, row} of rows) {
      const done = earned.has(key);
      row.classList.toggle('earned', done);
      row.setAttribute('aria-label', achievements[key][0] + (done ? '，已解锁' : '，未解锁'));
    }
  }
  function unlock(key) {
    if (!Object.hasOwn(achievements, key) || earned.has(key)) return;
    earned.add(key);
    try { localStorage.setItem(editionStorageKey('catlamp-achievements'), JSON.stringify([...earned])); } catch {}
    updateAchievements();
    newStatus('已解锁 · ' + achievements[key][0]);
  }
  sync();
  updateAchievements();
  return {unlock, sync};
}
