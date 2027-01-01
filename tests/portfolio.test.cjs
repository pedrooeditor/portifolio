const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  };
}

test('scripts locais têm sintaxe válida', () => {
  for (const file of ['script.js', 'portfolio-updates.js', 'analytics.js', 'analytics-config.js', 'dashboard/dashboard.js']) {
    assert.doesNotThrow(() => new vm.Script(read(file), { filename: file }));
  }
});

test('cartões apontam para páginas individuais incluídas no sitemap', () => {
  const html = read('index.html');
  const sitemap = read('sitemap.xml');
  for (const slug of ['bastidores', 'edu-grimaldi', 'clovis', 'obsessao', 'beret-bistro']) {
    const link = 'projetos/' + slug + '.html';
    assert.ok(html.includes('href="' + link + '"'));
    assert.ok(sitemap.includes('https://phmotions.com.br/' + link));
    const page = read(link);
    assert.match(page, /<video[^>]*controls/);
    assert.match(page, /rel="canonical"/);
    assert.match(page, /<h1>/);
  }
  assert.match(html, /data-ba-quick/);
  assert.match(html, /data-privacy-banner hidden/);
  assert.doesNotMatch(html, /src="analytics\.js/);
});

test('métricas só carregam depois da escolha e podem ser desativadas', () => {
  class Element {
    constructor(dataset = {}) { this.dataset = dataset; this.listeners = {}; this.hidden = true; this.open = false; }
    addEventListener(name, fn) { this.listeners[name] = fn; }
    click() { this.listeners.click?.(); }
    showModal() { this.open = true; }
    close() { this.open = false; this.listeners.close?.(); }
    focus() {}
  }
  const banner = new Element(), dialog = new Element(), close = new Element();
  const grant = new Element({ consent: 'granted' }), deny = new Element({ consent: 'denied' });
  const settings = new Element(), scripts = [];
  dialog.querySelector = () => close;
  const localStorage = storage(), sessionStorage = storage();
  let reloads = 0;
  const document = {
    activeElement: settings,
    head: { appendChild: script => scripts.push(script) },
    createElement: () => ({}),
    querySelector: selector => selector.includes('banner') ? banner : dialog,
    querySelectorAll: selector => selector.includes('consent') ? [grant, deny] : [settings]
  };
  vm.runInNewContext(read('portfolio-updates.js'), {
    document: {
      ...document,
      querySelector: selector => selector.includes('privacy-banner') ? banner : selector.includes('privacy-dialog') ? dialog : null
    },
    localStorage, sessionStorage, location: { reload: () => reloads++ }
  });
  assert.equal(banner.hidden, false);
  assert.equal(scripts.length, 0);
  deny.click();
  assert.equal(scripts.length, 0);
  settings.click();
  assert.equal(dialog.open, true);
  grant.click();
  assert.equal(scripts.length, 1);
  assert.equal(dialog.open, false);
  localStorage.setItem('ph_visitor_id', 'visitor');
  deny.click();
  assert.equal(localStorage.getItem('ph_visitor_id'), null);
  assert.equal(reloads, 1);
});

test('capítulos têm links diretos e o mesmo tempo nas duas barras',()=>{
  const html=read('index.html');
  const times=Array.from(html.matchAll(/href="videos\/PH-Motions-v7\.mp4#t=([.0-9]+)" data-chapter="([.0-9]+)"/g),m=>{
    assert.equal(m[1],m[2]);
    return Number(m[1]);
  });
  assert.deepEqual(times,[0,41.3,55.2,97,0,41.3,55.2,97]);
  for(const arq of ['.jpg','.mp4','-720.mp4','-preview.mp4','.vtt']) assert.ok(fs.statSync(path.join(root,'videos/PH-Motions-v7'+arq)).size>0);
  assert.match(html,/<video data-reel-video[^>]+ loop [^>]+preload="none"/);
});
test('legendas ordenadas, sem sobreposição e dentro da duração',()=>{
  const cues=read('videos/PH-Motions-v7.vtt').split('\n').filter(line=>line.includes(' --> '));
  assert.ok(cues.length>40);
  let last='00:00:00.000';
  for(const line of cues){
    const [start,end]=line.split(' --> ');
    assert.ok(start>=last && start<end && end<='00:02:12.600');
    last=end;
  }
});
test('a inicialização usa coleções para prévias e seções',()=>{
  const script=read('script.js');
  assert.ok(script.includes("const previews = $$('video[data-preview]')"));
  assert.ok(script.includes("const sections = $$('main section[id]')"));
});
test('todo vídeo citado no script existe e tem versão leve quando prometida',()=>{
  const script=read('script.js');
  const existe=arq=>assert.ok(fs.statSync(path.join(root,arq)).size>0,arq);
  for(const m of script.matchAll(/(?:url|preview|poster|leve): '(videos\/[^']+)'/g)) existe(m[1]);
  const ids=script.match(/COM_LEVE = \[([^\]]+)\]/)[1].match(/[\w-]+/g);
  for(const id of ids){
    const url=script.match(new RegExp("id: '"+id+"'[\\s\\S]*?url: '([^']+)'"))[1];
    existe(url.replace('.mp4','-leve.mp4'));
  }
});
