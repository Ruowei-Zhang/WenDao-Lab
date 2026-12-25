// Shared progressive enhancements. Keep the original course markup usable offline.
(() => {
  const main = document.querySelector('main');
  const menu = document.getElementById('menu');
  const touch = matchMedia('(max-width:1100px),(pointer:coarse)');
  if (menu) {
    const panel = document.createElement('div');
    panel.className = 'chapter-panel';
    const bar = document.createElement('button');
    bar.className = 'chapter-bar';
    bar.setAttribute('aria-controls', 'menu');
    const title = document.createTextNode('');
    const action = document.createElement('span');
    bar.append(title, action);
    menu.before(panel);
    panel.append(bar, menu);
    function expand(open) {
      bar.setAttribute('aria-expanded', String(open));
      action.textContent = open ? '收起 ↑' : '目录 ↓';
    }
    function sync() {
      title.data = menu.querySelector('.active')?.textContent || '章节';
      menu.querySelector('.active')?.setAttribute('aria-current', 'step');
    }
    sync();
    expand(false);
    new MutationObserver(sync).observe(menu, {childList:true});
    bar.onclick = () => expand(bar.getAttribute('aria-expanded') !== 'true');
    menu.addEventListener('click', e => {
      if (e.target.closest('button') && bar.offsetHeight) {
        expand(false);
        bar.focus({preventScroll:true});
      }
    }, true);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && bar.offsetHeight && panel.contains(document.activeElement)) {
        expand(false);
        bar.focus();
      }
    });
  }

  // Offer a direct route to the experiment and the self-check on all 56 lessons.
  function lessonLinks() {
    const title = main.querySelector('#content h1');
    if (!title || main.querySelector('.quick-lesson')) return;
    const links = document.createElement('div');
    links.className = 'quick-lesson';
    for (const [label, selector] of [['先动手试试 ↓','#lab'],['直接自测 ↓','#note']]) {
      const target = main.querySelector(selector)?.closest('article');
      if (!target) continue;
      const button = document.createElement('button');
      button.textContent = label;
      button.onclick = () => target.scrollIntoView({block:'start'});
      links.append(button);
    }
    if (links.childElementCount) title.after(links);
  }
  if (menu) {
    lessonLinks();
    new MutationObserver(lessonLinks).observe(document.getElementById('content'),{childList:true});
  }
  const zoomed = new Map();
  window.addEventListener('hashchange', () => zoomed.clear());
  const observed = new Map();
  const sizes = new ResizeObserver(entries => {
    for (const {target} of entries) {
      const note = observed.get(target);
      if (!note) continue;
      const wide = touch.matches && target.clientWidth && target.scrollWidth > target.clientWidth + 2;
      if (wide && !note.isConnected) target.before(note);
      if (!wide && note.isConnected) note.remove();
      if (wide) target.tabIndex = 0;
      else target.removeAttribute('tabindex');
    }
  });
  function enhance() {
    for (const [el,note] of observed) {
      if (el.isConnected) continue;
      sizes.unobserve(el);
      observed.delete(el);
      note.remove();
    }
    if (!touch.matches) return;
    for (const el of main.querySelectorAll('.scroll,.mathbox,.formula')) {
      if (observed.has(el)) continue;
      const table = el.querySelector('table');
      if (table) {
        for (const cell of table.querySelectorAll('td,th')) {
          if (cell.textContent.trim().length > 20) cell.classList.add('long-cell');
        }
      }
      const note = document.createElement('small');
      note.className = 'swipe-note';
      note.textContent = table ? '左右滑动查看完整表格 ↔' : '左右滑动查看完整公式 ↔';
      observed.set(el,note);
      sizes.observe(el);
    }
    for (const svg of main.querySelectorAll('svg[viewBox]')) {
      if (svg.closest('.diagram-scroll,wd-studio')) continue;
      const box = document.createElement('div');
      box.className = 'diagram-scroll';
      box.style.setProperty('--chart-width', Math.max(660,svg.viewBox.baseVal.width*1.8)+'px');
      const button = document.createElement('button');
      button.className = 'chart-toggle';
      button.textContent = '放大图示';
      button.setAttribute('aria-pressed','false');
      const key = svg.getAttribute('aria-label');
      box.addEventListener('scroll', () => {
        if (key && box.isConnected && box.classList.contains('enlarged')) zoomed.set(key,box.scrollLeft);
      });
      button.onclick = () => {
        const on = box.classList.toggle('enlarged');
        button.setAttribute('aria-pressed', String(on));
        button.textContent = on ? '恢复大小 · 可左右滑动' : '放大图示';
        box.tabIndex = on ? 0 : -1;
        if (key) {
          if (on) zoomed.set(key,0);
          else zoomed.delete(key);
        }
        box.scrollLeft = 0;
      };
      svg.before(button,box);
      box.append(svg);
      if (key && zoomed.has(key)) {
        const offset = zoomed.get(key);
        button.click();
        box.scrollLeft = offset;
      }
    }
  }
  let pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {pending = false; enhance();});
  }
  new MutationObserver(schedule).observe(main,{childList:true,subtree:true});
  touch.addEventListener('change',schedule);
  enhance();
})();
