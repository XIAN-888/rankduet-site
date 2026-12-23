(() => {
  'use strict';
  const current = new URL(location.href);
  const own = key => Object.prototype.hasOwnProperty.call(translations, key);
  const locale = value => {
    const [root, ...rest] = String(value || '').toLowerCase().replaceAll('_', '-').split('-');
    if (root === 'zh') {
      if (rest.includes('hans')) return 'zh-Hans';
      return rest.some(code => ['tw', 'hk', 'mo', 'hant'].includes(code)) ? 'zh-Hant' : 'zh-Hans';
    }
    if (root === 'pt') return 'pt-BR';
    return own(root) ? root : null;
  };
  const prefs = navigator.languages?.length ? navigator.languages : [navigator.language];
  const first = locale(current.searchParams.get('lang')) || Array.from(prefs, locale).find(Boolean) || 'en';
  const policy = document.body.dataset.page === 'privacy';
  const picker = document.getElementById('lang');
  function setLanguage(key) {
    const lang = own(key) ? key : 'en';
    const data = translations[lang];
    document.documentElement.lang = lang;
    document.title = 'RankDuet · ' + data[0][Number(policy)];
    picker.value = lang;
    for (const [attribute, source] of [['text', data], ['label', data[0]], ['idea', data[3]]]) {
      document.querySelectorAll('[data-' + attribute + ']').forEach(el => {
        el.textContent = source[Number(el.dataset[attribute])];
      });
    }
    const prefix = policy ? '../' : './';
    const path = (current.protocol === 'file:' ? 'index.html' : '') + '?lang=' + lang;
    const links = {home: prefix + path, privacy: prefix + 'privacy/' + path, support: policy ? prefix + path + '#support' : '#support'};
    document.querySelectorAll('[data-go]').forEach(el => {
      el.href = links[el.dataset.go];
    });
  }
  setLanguage(first);
  picker.addEventListener('change', () => {
    setLanguage(picker.value);
    if (current.protocol === 'https:' || current.protocol === 'http:') {
      const next = new URL(location.href);
      next.searchParams.set('lang', picker.value);
      history.replaceState(null, '', next.href);
    }
  });
})();
