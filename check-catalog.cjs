// Integration checks for the catalog layer and its legacy-state boundary.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const scripts = ['app.js', 'chapters.js', 'roadmap.js', 'dashboard.js', 'features.js', 'curriculum.js', 'learning-content.js', 'catalog.js'];
function boot(saved = null) {
  const elements = new Map(), writes = [], focusEvents = [], scrollEvents = [], queriedHeadings = [];
  function element(id) {
    if (!elements.has(id)) elements.set(id, {
      innerHTML: '', textContent: '', value: '',
      focus(options) { focusEvents.push({target: id, options}); },
      scrollIntoView(options) { scrollEvents.push({target: id, options}); },
      insertAdjacentHTML(_position, html) { this.innerHTML += html; }
    });
    return elements.get(id);
  }
  const routes = ['home', 'chapters', 'labs', 'certifications', 'daily', 'review', 'dashboard', 'progress'];
  const nav = routes.map(page => ({dataset: {page}, attributes: {}, classList: {toggle() {}},
    setAttribute(key, value) { this.attributes[key] = value; },
    removeAttribute(key) { delete this.attributes[key]; }}));
  function querySelectorAll(selector) {
    if (selector === 'nav button') return nav;
    if (selector !== '.cert-card h2') return [];
    // Build headings from the rendered cards so a wrong filter or heading match fails.
    const headings = [...element('app').innerHTML.matchAll(/<article class="card cert-card">([\s\S]*?)<\/article>/g)].map(match => {
      const title = /<h2>(.*?)<\/h2>/.exec(match[1])?.[1] || '';
      const card = {title, scrollIntoView(options) { scrollEvents.push({target: `card:${title}`, options}); }};
      return {
        textContent: title, attributes: {},
        closest(selector) { return selector === '.cert-card' ? card : null; },
        setAttribute(key, value) { this.attributes[key] = value; },
        focus(options) { focusEvents.push({target: `heading:${title}`, options}); },
        scrollIntoView(options) { scrollEvents.push({target: `heading:${title}`, options}); }
      };
    });
    queriedHeadings.splice(0, queriedHeadings.length, ...headings);
    return headings;
  }
  const context = {console, Date,
    localStorage: {getItem: () => saved, setItem: (key, value) => writes.push({key, value})},
    document: {getElementById: element, querySelectorAll},
    window: {scrollTo() {}, matchMedia: () => ({matches: true})}
  };
  vm.createContext(context);
  for (const script of scripts) vm.runInContext(fs.readFileSync(`${__dirname}/${script}`, 'utf8'), context, {filename: script});
  return {context, writes, nav, element, focusEvents, scrollEvents, queriedHeadings,
    run: code => vm.runInContext(code, context),
    read: expression => JSON.parse(vm.runInContext(`JSON.stringify(${expression})`, context)),
    html: () => element('app').innerHTML};
}

const fresh = boot();
assert.equal(fresh.read('page'), 'home');
assert.match(fresh.html(), /Explore the learning library/);
assert.equal(fresh.writes.length, 0, 'Boot must not overwrite existing saved records');
assert.equal(fresh.read('catalogLearning.length'), 6);
assert.equal(fresh.read('skillPaths.length'), 4);
assert.equal(fresh.read('catalogItems.length'), 24);

// Every advertised activity and guided path must have usable content and a route.
const modules = fresh.read('catalogLearning');
assert.equal(new Set(modules.map(c => c.id)).size, modules.length);
for (const c of modules) {
  assert(c.id && c.title && c.summary && c.topic && c.minutes > 0);
  assert(c.sections.length >= 3 && c.sections.every(s => s.title && s.body.length > 100));
  assert(c.activity.title && c.activity.instructions && c.activity.expected);
  assert(c.check.options.length >= 3 && Number.isInteger(c.check.answer) && c.check.options[c.check.answer]);
  assert(c.sources.length && c.sources.every(s => /^https:\/\//.test(s.url) && s.title));
  fresh.run(`openCatalogItem(${JSON.stringify('course:' + c.id)})`);
  assert.equal(fresh.read('page'), 'course');
  assert(fresh.html().includes(c.title));
  assert(fresh.html().includes('Your learning notes'));
  assert(fresh.html().includes('CHECK YOUR UNDERSTANDING'));
  assert(fresh.html().includes('disabled'), 'Unanswered course completion must be disabled');
}
for (const p of fresh.read('skillPaths')) {
  fresh.run(`openSkillPath(${JSON.stringify(p.id)})`);
  assert.equal(fresh.read('page'), 'skillpath');
  assert(fresh.html().includes(p.title));
  assert.equal((fresh.html().match(/class="route-step"/g) || []).length, p.steps.length);
  for (const key of p.steps) assert(fresh.read(`catalogItems.some(c => c.key === ${JSON.stringify(key)})`), `Missing path step ${key}`);
}
for (const item of fresh.read('catalogItems')) {
  fresh.run(`openCatalogItem(${JSON.stringify(item.key)})`);
  assert(fresh.html().includes(item.title), `Activity did not open: ${item.key}`);
  assert.equal(fresh.read('page'), {course: 'course', chapter: 'chapters', lab: 'labs'}[item.kind]);
}

// Each named credential chip must reveal and focus its own card, clearing stale filters.
const credentialIds = ['isc2-cc', 'security-plus', 'ccna', 'btl1', 'oscp'];
for (const id of credentialIds) {
  const credential = fresh.read(`certificationGuide.find(c => c.id === ${JSON.stringify(id)})`);
  fresh.run("certRole='GRC analyst';navigate('home')");
  fresh.focusEvents.length = 0;
  fresh.scrollEvents.length = 0;
  fresh.run(`openCatalogCredential(${JSON.stringify(id)})`);
  assert.equal(fresh.read('page'), 'certifications');
  assert.equal(fresh.read('certRole'), 'all');
  assert(fresh.html().includes(credential.name), `Credential missing from rendered cards: ${id}`);
  assert.equal(fresh.focusEvents.at(-1).target, `heading:${credential.name}`);
  assert.equal(fresh.focusEvents.at(-1).options.preventScroll, true);
  assert.equal(fresh.scrollEvents.at(-1).target, `heading:${credential.name}`);
  assert.equal(fresh.scrollEvents.at(-1).options.block, 'center');
  assert.equal(fresh.queriedHeadings.find(h => h.textContent === credential.name).attributes.tabindex, '-1');
  assert.equal(fresh.queriedHeadings.length, 11, 'All resources should remain available after a chip opens');
}

// Filter combinations, progressive disclosure, empty results and literal search input.
fresh.run("navigate('home');resetCatalogFilters()");
assert.equal(fresh.read('getCatalogItems().length'), 24);
assert.match(fresh.element('catalog-results').innerHTML, /Showing 9 of 24/);
fresh.run('showMoreCourses()');
assert.match(fresh.element('catalog-results').innerHTML, /Showing 18 of 24/);
fresh.run('showMoreCourses()');
assert.match(fresh.element('catalog-results').innerHTML, /Showing 24 of 24/);
assert.doesNotMatch(fresh.element('catalog-results').innerHTML, /Show more activities/);
fresh.run("filterCatalogKind('labs')");
assert.equal(fresh.read('catalogLimit'), 9);
assert.equal(fresh.read('getCatalogItems().length'), 6);
fresh.run("filterCatalogTopic('Web Security')");
assert.equal(fresh.read('getCatalogItems().length'), 1);
fresh.run("searchCatalog('not-a-real-learning-topic')");
assert.match(fresh.element('catalog-results').innerHTML, /No activities found/);
fresh.run('resetCatalogFilters()');
assert.equal(fresh.read('getCatalogItems().length'), 24);
assert.equal(fresh.element('catalog-search').value, '');
assert(fresh.read("getCatalogItems('LINUX permissions','All','courses').length") > 0);
assert(fresh.read("getCatalogItems('LINUX permissions','All','courses').every(c => c.kind !== 'lab')"));
const injection = '\"><img src=x onerror=alert(1)>';
fresh.run(`searchCatalog(${JSON.stringify(injection)});render()`);
assert(!fresh.html().includes(injection));
assert(fresh.html().includes('&lt;img'));
fresh.run("searchCatalog('x'.repeat(200))");
assert.equal(fresh.read('catalogQuery.length'), 120);

// Invalid external inputs must leave route, progress and filters unchanged.
fresh.run('resetCatalogFilters()');
const beforeInvalid = fresh.read('({page,state,catalogTopic,catalogKind,selectedCourse,selectedSkillPath})');
const beforeInvalidWrites = fresh.writes.length;
fresh.run("openCatalogItem('missing');openSkillPath('missing');openCatalogCredential('missing');filterCatalogTopic('missing');filterCatalogKind('missing');answerCourseCheck('missing',0);saveCourseNotes('missing','bad');toggleCourseComplete('missing');answerCourseCheck('linux-essentials',-1);answerCourseCheck('linux-essentials',999);answerCourseCheck('linux-essentials',1.5)");
assert.deepEqual(fresh.read('({page,state,catalogTopic,catalogKind,selectedCourse,selectedSkillPath})'), beforeInvalid);
assert.equal(fresh.writes.length, beforeInvalidWrites);

const legacy = {
  history: [{ids: [0,3,6,9], answers: [0,0,1,1], index: 3, mode: 'quiz', date: '2026-11-01', score: 3, completed: '2026-11-01'}],
  wrong: [3],
  active: {ids: [1,4,7,10], answers: [1], index: 1, mode: 'quiz', date: '2026-11-02'},
  chaptersDone: [0,2,5],
  labResults: {'linux-auth': '2026-11-01', 'web-access': {choice: 0, correct: false, completed: null}},
  labNotes: {'linux-auth': 'Preserve this investigation note.'}
};
const resumed = boot(JSON.stringify(legacy));
for (const [key,value] of Object.entries(legacy)) assert.deepEqual(resumed.read(`state.${key}`), value);
assert.equal(resumed.writes.length, 0);
assert.equal(resumed.read("labComplete('linux-auth')"), true);
assert.equal(resumed.read("labComplete('web-access')"), false);

// Course completion requires the correct knowledge check, and preserves notes.
const c = modules[0], quotedId = JSON.stringify(c.id), wrongChoice = (c.check.answer + 1) % c.check.options.length;
resumed.run(`openCatalogItem('course:${c.id}');toggleCourseComplete(${quotedId})`);
assert.notEqual(resumed.read(`courseRecord(${quotedId}).completed || false`), true);
resumed.run(`answerCourseCheck(${quotedId},${wrongChoice})`);
assert.equal(resumed.focusEvents.at(-1).target, 'course-check-feedback');
assert.match(resumed.html(), /id="course-check-feedback" tabindex="-1" role="status"/);
resumed.run(`toggleCourseComplete(${quotedId})`);
assert.equal(resumed.read(`courseRecord(${quotedId}).completed`), false);
const note = '<script>alert(1)</script> My own practice evidence.';
resumed.run(`saveCourseNotes(${quotedId},${JSON.stringify(note)});answerCourseCheck(${quotedId},${c.check.answer})`);
assert.equal(resumed.focusEvents.at(-1).target, 'course-check-feedback');
resumed.run(`toggleCourseComplete(${quotedId})`);
assert.equal(resumed.focusEvents.at(-1).target, 'course-completion-status');
assert.match(resumed.html(), /id="course-completion-status" tabindex="-1" role="status"/);
assert.equal(resumed.read(`courseRecord(${quotedId}).completed`), true);
assert.equal(resumed.read(`courseRecord(${quotedId}).notes`), note);
assert.match(resumed.html(), /&lt;script&gt;/);
assert(!resumed.html().includes('<script>alert'));
assert(resumed.writes.every(w => w.key === 'cyberstudy-v1'));
for (const [key,value] of Object.entries(legacy)) assert.deepEqual(resumed.read(`state.${key}`), value, `New course damaged legacy ${key}`);

const reloaded = boot(resumed.writes.at(-1).value);
assert.equal(reloaded.read(`courseRecord(${quotedId}).notes`), note);
assert.equal(reloaded.read(`courseRecord(${quotedId}).completed`), true);
reloaded.run(`openCatalogItem('course:${c.id}');toggleCourseComplete(${quotedId})`);
assert.equal(reloaded.read(`courseRecord(${quotedId}).completed`), false);
assert.equal(reloaded.focusEvents.at(-1).target, 'course-completion-status');
reloaded.run(`toggleCourseComplete(${quotedId});answerCourseCheck(${quotedId},${wrongChoice})`);
assert.equal(reloaded.read(`courseRecord(${quotedId}).completed`), false, 'Incorrect retry must not retain completed status');
reloaded.run(`saveCourseNotes(${quotedId},'n'.repeat(10020))`);
assert.equal(reloaded.read(`courseRecord(${quotedId}).notes.length`), 10000);

// All old routes still render, and existing unfinished sessions still score correctly.
for (const [route, visible] of Object.entries({home:'Explore the learning library', dashboard:'Build your', chapters:'Table of contents', labs:'PRACTICAL MINI-LABS', certifications:'HONEST CERTIFICATION GUIDE', daily:'A little practice.', review:'Turn mistakes into understanding.', progress:'Session history', topics:'Your cybersecurity foundations'})) {
  reloaded.run(`navigate(${JSON.stringify(route)})`);
  assert(reloaded.html().includes(visible), `Missing ${route} page`);
  if (route !== 'topics') assert.equal(reloaded.nav.find(n => n.dataset.page === route).attributes['aria-current'], 'page');
}
reloaded.run("navigate('daily');answer(bank[state.active.ids[state.active.index]].answer);next();answer(bank[state.active.ids[state.active.index]].answer);next();answer(bank[state.active.ids[state.active.index]].answer);next()");
assert.equal(reloaded.read('state.history.length'), 2);
assert.deepEqual(reloaded.read('state.history[0]'), legacy.history[0]);
assert.equal(reloaded.read('state.history[1].score'), 4);
assert.equal(JSON.parse(reloaded.writes.at(-1).value).active, null, 'Finished session must be persisted as complete');
reloaded.run("navigate('review');startReview(3);answer(bank[3].answer);next()");
assert.deepEqual(reloaded.read('state.wrong'), []);
assert.equal(reloaded.read('state.history[0].score'), 3);
assert.deepEqual(reloaded.read('state.labNotes'), legacy.labNotes);

// Save failure must be visible and must not crash the catalog or lesson.
reloaded.context.localStorage.setItem = () => {throw new Error('Quota exceeded');};
reloaded.run(`openCatalogItem('course:${c.id}');saveCourseNotes(${quotedId},'Keep this note')`);
assert.match(reloaded.element('course-notes-status').textContent, /Storage unavailable/);
reloaded.run(`answerCourseCheck(${quotedId},${c.check.answer})`);
assert.match(reloaded.html(), /Browser storage is unavailable/);
reloaded.run("navigate('home')");
assert.match(reloaded.html(), /Browser storage is unavailable/);
reloaded.run("navigate('dashboard')");
assert.match(reloaded.html(), /Browser storage is unavailable/);

console.log('PASS: 24 catalog activities; 6 original lessons; 4 paths; search/filter/pagination; 5 credential targets; focus restoration; escaped notes; gated completion; invalid inputs; legacy reload/scoring; all routes; storage errors');
