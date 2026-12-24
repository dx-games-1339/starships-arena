/* Settings (#/settings, main menu): debug mode, frame rate cap, map grid. A change applies and is saved at once (js/core/settings.js). */
(function () {
  'use strict';
  const { h } = STS.ui;

  STS.registerScreen('settings', {
    title: 'Settings',
    className: 'ctor',
    mount(el) {
      const S = STS.settings;
      const hint = (id, text) => h('p', { class: 'hint', id }, text);
      const check = (key, label) => h('label', { class: 'chk' },
        h('input', { type: 'checkbox', id: 'set-' + key, checked: S.get(key), 'aria-describedby': 'set-' + key + '-hint', onchange: e => S.set(key, e.target.checked) }), label);
      const fps = h('select', { id: 'set-maxFps', 'aria-describedby': 'set-maxFps-hint', onchange: e => S.set('maxFps', +e.target.value) },
        STS.FPS_CHOICES.map(v => h('option', { value: v, selected: v === S.get('maxFps') }, v ? v + ' fps' : 'No cap')));

      el.append(h('header', { class: 'ctor-head' }, h('a', { class: 'btn btn-link', href: '#/menu' }, 'Back'), h('h1', null, 'Settings')),
        h('div', { class: 'ctor-body' }, h('div', { class: 'ctor-panel settings-list' },
          h('div', null, check('debug', 'Debug'), hint('set-debug-hint', 'Lets you affect craft behaviour during a match. No such controls exist yet.')),
          h('div', null, h('div', { class: 'ctl' }, h('label', { for: 'set-maxFps' }, 'Max FPS'), fps), hint('set-maxFps-hint', 'The highest frame rate of every animated view in the game.')),
          h('div', null, check('mapGrid', 'Display map grid'), hint('set-mapGrid-hint', 'Floor, border, grid and distance labels on the battle map. When off, craft are shown on black, and the border appears only near a craft or the camera.')))));
    }
  });
})();
