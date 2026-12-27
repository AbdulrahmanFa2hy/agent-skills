'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { gunzipSync } = require('node:zlib');
const start = 'start 3 a b high c d high e f high';
const issue = (id, state) =>
  '## BUG-' + id + ' | Case ' + id + '\n- Status: ' + state + '\n- Cause key: preserve-locale\n';
function setup(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'review-records-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const file = (...parts) => path.join(cwd, '.code-review', ...parts);
  const read = (...parts) => fs.readFileSync(file(...parts), 'utf8');
  const add = (name, text) => fs.appendFileSync(file(name + '.md'), text);
  function run(command, fail = false) {
    const r = spawnSync(
      process.execPath,
      [path.join(__dirname, 'ledger.cjs'), ...command.split(' ')],
      { cwd, encoding: 'utf8' },
    );
    if (fail) {
      assert.equal(r.status, 1, command);
      return r.stderr;
    }
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.startsWith('{') ? JSON.parse(r.stdout) : r.stdout;
  }
  function claim(s) {
    const a = run('claim ' + s.run + ' ' + s.phase);
    run('sent ' + s.run + ' ' + a.token + ' child');
    add('VERIFICATION', '\n## Evidence | BUG-001\n' + a.token + '\n');
    return 'finish ' + s.run + ' ' + a.token + ' ';
  }
  return { file, read, add, run, claim };
}
test('full cycle, selective reads, immutable snapshots and rotation', (t) => {
  const { run, claim, read, add, file } = setup(t);
  let s = run(start);
  const first = s.run;
  assert.match(run('pack', true), /active/);
  let finish = claim(s);
  add('FINDINGS', issue('001', 'CONFIRMED') + issue('002', 'FALSE_POSITIVE'));
  add('FIX-PLAN', '## BUG-001 | Check\nReview this.\n## BUG-002 | Other\nSeparate.\n');
  add('VERIFICATION', '## Evidence | BUG-002\nUnrelated evidence.\n');
  const view = run('focus BUG-001');
  assert.deepEqual(view.related, [['BUG-001', 'BUG-002']]);
  assert.equal(view.details.length, 1);
  assert.equal(view.details[0].plan.length, 1);
  assert.doesNotMatch(JSON.stringify(view.details), /Unrelated|Separate|Case 002/);
  assert.match(run('focus BUG-003', true), /Unknown/);
  s = run(finish + 'issues');
  for (const [phase, status] of [
    ['fix', 'FIXED'],
    ['verify', 'VERIFIED'],
  ]) {
    assert.equal(s.phase, phase);
    finish = claim(s);
    fs.writeFileSync(
      file('FINDINGS.md'),
      '<!-- codebase-v1 -->\n' + issue('001', status) + issue('002', 'FALSE_POSITIVE'),
    );
    s = run(finish + 'pass');
  }
  assert.equal(s.state, 'ENDED');
  assert.deepEqual(run('status'), s);
  const old = read('VERIFICATION.md');
  const archived = run('evidence ' + first + ' 03-verify BUG-001').entries;
  assert.match(archived.join(''), /03-verify-[a-f0-9]{16}/);
  assert.doesNotMatch(old, /03-verify-[a-f0-9]{16}/);
  const n = fs.readdirSync(file('objects')).length;
  const next = run(start);
  // The redacted verification log is the only new object.
  assert.equal(fs.readdirSync(file('objects')).length, n + 1);
  assert.doesNotMatch(read('VERIFICATION.md'), /Unrelated/);
  assert.equal(run('evidence ' + next.run + ' 00-before BUG-001').entries.length, 3);
  run('restore ' + first + ' 03-verify');
  const restored = read('restored', first.replace('/', '_') + '_03-verify', 'VERIFICATION.md');
  assert.equal(restored.replace(/(\d\d-(?:review|fix|verify))-[a-f0-9]{16}/g, '$1'), old);
  assert.match(run('restore ' + first + ' 03-verify', true), /already exists/);
  assert.equal(run(claim(next) + 'pass').state, 'ENDED');
});
test('pack converts legacy snapshots once and verifies each object before restore', (t) => {
  const { run, file, read } = setup(t);
  const { run: id } = run(start);
  run('end ' + id + ' cancelled');
  const slot = ['runs', id, '00-before'];
  const manifest = JSON.parse(read(...slot, 'stage.json'));
  for (const [name, key] of Object.entries(manifest.objects)) {
    fs.writeFileSync(
      file(...slot, name + '.md'),
      gunzipSync(fs.readFileSync(file('objects', key + '.gz'))),
    );
  }
  const key = manifest.objects.OVERVIEW;
  delete manifest.objects;
  fs.writeFileSync(file(...slot, 'stage.json'), JSON.stringify(manifest));
  fs.copyFileSync(file('runs', id, 'summary.json'), file('orchestrator.json'));
  fs.appendFileSync(file(...slot, 'OVERVIEW.md'), 'changed');
  assert.match(run('pack', true), /checksum/);
  assert.ok(fs.existsSync(file(...slot, 'FINDINGS.md')));
  fs.copyFileSync(file('OVERVIEW.md'), file(...slot, 'OVERVIEW.md'));
  assert.equal(run('pack').removed, 5);
  assert.equal(run('pack').removed, 0);
  assert.equal(run('status').run, id);
  assert.equal(JSON.parse(read('orchestrator.json')).version, 2);
  assert.match(run('restore ../outside 00-before', true), /Invalid run/);
  fs.writeFileSync(file('objects', key + '.gz'), 'corrupt');
  run('restore ' + id + ' 00-before', true);
  assert.equal(fs.existsSync(file('restored')), false);
});
test('English-only reports, duplicate IDs, checkpoint conflicts and missing evidence fail closed', (t) => {
  const { run, claim, add, file, read } = setup(t);
  const s = run(start);
  const saved = read('FINDINGS.md');
  add('FINDINGS', issue('001', 'OPEN') + issue('001', 'OPEN'));
  assert.match(run('focus', true), /Invalid ID/);
  fs.writeFileSync(file('FINDINGS.md'), saved + issue('001', 'OPEN'));
  assert.match(run('claim ' + s.run + ' review', true), /changed/);
  fs.writeFileSync(file('FINDINGS.md'), saved);
  const finish = claim(s);
  add('OVERVIEW', '\u0639\u0631\u0628\u064a');
  assert.match(run('focus', true), /English/);
  assert.match(run(finish + 'pass', true), /English/);
  assert.equal(run('status').state, 'IN_FLIGHT');
  fs.writeFileSync(file('OVERVIEW.md'), read('OVERVIEW.md').slice(0, -4));
  fs.writeFileSync(file('VERIFICATION.md'), '<!-- codebase-v1 -->');
  assert.equal(run(finish + 'pass').reason, 'invalid or missing evidence');
});

test('external repairs stay distinct from old verdicts and query only their own history', (t) => {
  const { run, add, read, file, claim } = setup(t);
  const s = run(start);
  const archived = run('end ' + s.run + ' cancelled');
  add('FINDINGS', issue('001', 'FIXED') + issue('002', 'OPEN'));
  add('HISTORY', '## BUG-001 | External repair\nPending.\n## BUG-002 | Unrelated\nOther.\n');
  const status = run('status');
  assert.deepEqual(status.issues, archived.issues);
  assert.deepEqual(status.liveIssues, { 'BUG-001': 'FIXED', 'BUG-002': 'OPEN' });
  const view = run('focus BUG-001');
  assert.equal(view.details[0].history.length, 1);
  assert.match(view.details[0].history[0], /Pending/);
  assert.doesNotMatch(view.details[0].history[0], /Other/);
  assert.equal(read('HISTORY.md').includes('Other'), true);
  assert.equal(fs.existsSync(file('restored')), false);
  const next = run(start);
  const verify = run(claim(next) + 'pass');
  assert.equal(verify.phase, 'verify');
  assert.deepEqual(verify.targets, ['BUG-001']);
});

test('portable reports can be used without copying the originating checkpoint or objects', (t) => {
  const source = setup(t),
    clone = setup(t);
  const id = source.run(start);
  assert.match(source.run('handoff', true), /active/);
  const finish = source.claim(id);
  source.add('FINDINGS', issue('001', 'FIXED'));
  source.add('HISTORY', '## BUG-001\nExternal fix\n');
  const check = source.run(finish + 'pass');
  const complete = source.claim(check);
  fs.writeFileSync(source.file('FINDINGS.md'), '<!-- codebase-v1 -->\n' + issue('001', 'VERIFIED'));
  source.run(complete + 'pass');
  const { files } = source.run('handoff');
  assert.deepEqual(
    files,
    ['OVERVIEW', 'COVERAGE', 'FINDINGS', 'FIX-PLAN', 'VERIFICATION', 'HISTORY'].map(
      (n) => '.code-review/' + n + '.md',
    ),
  );
  fs.mkdirSync(clone.file());
  for (const f of files) {
    const name = path.basename(f);
    fs.copyFileSync(source.file(name), clone.file(name));
    assert.doesNotMatch(clone.read(name), /\d\d-(verify|review)-[a-f0-9]{16}/);
  }
  assert.equal(clone.run('status').trim(), 'No orchestrator run.');
  assert.match(clone.read('HISTORY.md'), /01-review pass, 02-verify pass/);
  assert.deepEqual(clone.run('handoff').files, files);
  assert.equal(clone.run('focus BUG-001').details[0].history.length, 1);
  assert.equal(fs.readdirSync(clone.file()).length, 6);
  const local = clone.run(start);
  assert.notEqual(local.run, id.run);
  assert.equal(local.issues['BUG-001'], 'VERIFIED');
  assert.equal(clone.run('evidence ' + local.run + ' 00-before BUG-001').entries.length, 2);
});
test('handoff rejects local references, conflict markers and missing or non-English history', (t) => {
  const { run, file, add } = setup(t);
  const s = run(start);
  run('end ' + s.run + ' cancelled');
  const history = file('HISTORY.md');
  fs.unlinkSync(history);
  assert.match(run('handoff', true), /missing/);
  for (const line of [
    '[local](runs/time/stage.json)',
    '03-verify-0123456789abcdef',
    '<<<<<<< HEAD',
    '\u0639\u0631\u0628\u064a',
  ]) {
    fs.writeFileSync(history, line);
    run('handoff', true);
  }
  fs.writeFileSync(history, '# History\n');
  add('FINDINGS', '[local](objects/blob.gz)');
  assert.match(run('handoff', true), /FINDINGS/);
});
