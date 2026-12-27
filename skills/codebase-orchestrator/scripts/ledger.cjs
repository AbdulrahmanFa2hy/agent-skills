#!/usr/bin/env node
// Run in the selected project root. This helper never launches agents or executes project code.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = fs.realpathSync(process.cwd());
const names = ['OVERVIEW', 'COVERAGE', 'FINDINGS', 'FIX-PLAN', 'VERIFICATION'];
const states = new Set(
  'OPEN CONFIRMED IN_PROGRESS FIXED VERIFIED REOPENED FALSE_POSITIVE DEFERRED'.split(' '),
);
const [cmd, ...args] = process.argv.slice(2);
const rand = () => crypto.randomBytes(8).toString('hex');
const hash = (x) => crypto.createHash('sha256').update(x).digest('hex');
const now = () => new Date().toISOString();
function ensure(ok, msg) {
  if (!ok) throw Error(msg);
}
function stat(f) {
  try {
    return fs.lstatSync(f);
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
}
function folder(parent, part, create = true) {
  ensure(/^[a-zA-Z0-9_.-]+$/.test(part) && !/^\.{1,2}$/.test(part), 'Bad directory component');
  const f = path.join(parent, part);
  if (create && !stat(f)) fs.mkdirSync(f, { mode: 0o700 });
  const s = stat(f);
  ensure(s && s.isDirectory() && !s.isSymbolicLink(), 'Missing or unsafe directory: ' + part);
  return f;
}
function read(f, encoding = 'utf8') {
  const s = stat(f);
  ensure(
    s && s.isFile() && !s.isSymbolicLink() && s.nlink === 1,
    'Unsafe or missing file: ' + path.basename(f),
  );
  return fs.readFileSync(f, encoding);
}
function put(f, text) {
  fs.writeFileSync(f, text, { flag: 'wx', mode: 0o600 });
}
function once(f, text) {
  if (stat(f)) ensure(read(f) === text, 'Snapshot conflict. Prior files were preserved.');
  else put(f, text);
}
function replace(f, value) {
  writeAtomic(f, JSON.stringify(value, null, 2) + '\n');
}
function writeAtomic(f, text) {
  if (stat(f)) read(f);
  const tmp = f + '.' + rand() + '.tmp';
  put(tmp, text);
  fs.renameSync(tmp, f);
}
function records(base, init = false) {
  const files = names.map((n) => path.join(base, n + '.md'));
  const bodies = files.map((f, i) => {
    if (init && !stat(f)) return null;
    const t = read(f);
    ensure(t.includes('codebase-v1'), 'Incompatible record: ' + names[i]);
    return t;
  });
  for (let i = 0; i < files.length; i++)
    if (bodies[i] === null) {
      bodies[i] = '# ' + names[i] + '\n\n<!-- codebase-v1 -->\n';
      put(files[i], bodies[i]);
    }
  const contents = bodies[2]
    .replace(/\r\n/g, '\n')
    .replace(/^```[^\n]*\n[\s\S]*?^```[ \t]*$/gm, '');
  const issues = {},
    sections = {};
  for (const section of contents.split(/^##[ \t]+/m)) {
    const m = /^(BUG-\d{3,})[ \t]*\|/.exec(section);
    if (!m) continue;
    const rows = [...section.matchAll(/^- Status:[ \t]*([A-Z_]+)[ \t]*$/gm)];
    ensure(
      rows.length === 1 && states.has(rows[0][1]) && !(m[1] in issues),
      'Invalid ID or status: ' + m[1],
    );
    issues[m[1]] = rows[0][1];
    sections[m[1]] = section;
  }
  const count = Object.keys(issues).length;
  ensure(
    (contents.match(/^\s*[-*]\s*\**Status\**:/gim) || []).length === count &&
      (contents.match(/^#{1,4}\s+\**BUG-\d+/gim) || []).length === count,
    'Malformed FINDINGS.md',
  );
  return {
    bodies,
    issues,
    sections,
    fingerprint: hash(JSON.stringify(bodies)),
    evidence: hash(bodies[4]),
  };
}
const { gzipSync, gunzipSync } = require('node:zlib');
const runPattern = /^\d{4}-\d\d-\d\d\/\d\d-\d\d-\d\d-[a-f0-9]{16}$/;
const stagePattern = /^\d{2}-(before|review|fix|verify)$/;
function runDir(base, run) {
  ensure(typeof run === 'string' && runPattern.test(run), 'Invalid run');
  return run.split('/').reduce((a, b) => folder(a, b, false), folder(base, 'runs', false));
}
function object(base, key) {
  ensure(typeof key === 'string' && /^[a-f0-9]{64}$/.test(key), 'Invalid content digest');
  const file = path.join(folder(base, 'objects', false), key + '.gz');
  const bytes = read(file, null);
  const body = gunzipSync(bytes, { maxOutputLength: 64 * 1024 * 1024 }).toString('utf8');
  ensure(hash(body) === key, 'Archive object checksum mismatch');
  return body;
}
function store(base, body) {
  const key = hash(body);
  const file = path.join(folder(base, 'objects'), key + '.gz');
  if (!stat(file)) {
    const tmp = file + '.' + rand() + '.tmp';
    put(tmp, gzipSync(body, { level: 9 }));
    fs.renameSync(tmp, file);
  }
  ensure(object(base, key) === body, 'Archive verification failed');
  return key;
}
function snapshot(base, run, stage) {
  ensure(stagePattern.test(stage), 'Invalid stage');
  const slot = folder(runDir(base, run), stage, false);
  const file = path.join(slot, 'stage.json'),
    manifest = JSON.parse(read(file));
  ensure(manifest.run === run && manifest.stage === stage, 'Mismatched archive identity');
  const bodies = names.map((n) =>
    manifest.objects ? object(base, manifest.objects[n]) : read(path.join(slot, n + '.md')),
  );
  ensure(hash(JSON.stringify(bodies)) === manifest.hash, 'Snapshot checksum mismatch');
  return { slot, file, manifest, bodies };
}
function archive(dir, s, stage, d) {
  const base = folder(root, '.code-review', false);
  const slot = folder(dir, stage);
  const objects = Object.fromEntries(names.map((n, i) => [n, store(base, d.bodies[i])]));
  once(
    path.join(slot, 'stage.json'),
    JSON.stringify(
      { run: s.run, stage, round: s.round, issues: d.issues, hash: d.fingerprint, objects },
      null,
      2,
    ) + '\n',
  );
  snapshot(base, s.run, stage);
}
// Convert one stage at a time. A restart can finish removing previously packed copies.
function pack(base) {
  const runs = folder(base, 'runs', false);
  let stages = 0,
    removed = 0;
  for (const day of fs.readdirSync(runs).filter((k) => /^\d{4}-\d\d-\d\d$/.test(k))) {
    for (const key of fs.readdirSync(folder(runs, day, false))) {
      const run = day + '/' + key;
      if (!runPattern.test(run)) continue;
      const dir = runDir(base, run);
      for (const stage of fs.readdirSync(dir).filter((k) => stagePattern.test(k))) {
        const { file, manifest, bodies, slot } = snapshot(base, run, stage);
        if (!manifest.objects) {
          manifest.objects = Object.fromEntries(names.map((n, i) => [n, store(base, bodies[i])]));
          replace(file, manifest);
        }
        const checked = snapshot(base, run, stage);
        names.forEach((n, i) => {
          const original = path.join(slot, n + '.md');
          if (!stat(original)) return;
          ensure(
            read(original, null).equals(Buffer.from(checked.bodies[i])),
            'Changed legacy file, kept original',
          );
          fs.unlinkSync(original);
          removed++;
        });
        stages++;
      }
    }
  }
  console.log(JSON.stringify({ stages, removed }));
}
function evidence(body, id) {
  return body
    .split(/^##[ \t]+/m)
    .filter((s) => s.split(/\r?\n/, 1)[0].trim() === 'Evidence | ' + id);
}
function focus(d, ids, base) {
  const counts = {},
    queue = {},
    groups = {};
  for (const [id, state] of Object.entries(d.issues)) {
    counts[state] = (counts[state] || 0) + 1;
    if (!['VERIFIED', 'FALSE_POSITIVE', 'DEFERRED'].includes(state)) queue[id] = state;
    const section = d.sections[id];
    const cause =
      section.match(/^- Cause key: ([a-z0-9]+(?:-[a-z0-9]+)*)$/m)?.[1] ||
      section
        .match(/^- Root cause: (.+)$/m)?.[1]
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ');
    if (cause && !['none', 'unknown'].includes(cause)) (groups['cause:' + cause] ??= []).push(id);
  }
  const selected = new Set(ids);
  for (const id of selected) ensure(Object.hasOwn(d.issues, id), 'Unknown issue');
  const related = Object.values(groups).filter(
    (g) => g.length > 1 && (!selected.size || g.some((id) => selected.has(id))),
  );
  const index = historyFile(base);
  const history = selected.size && stat(index) ? read(index).split(/^##[ \t]+/m) : [];
  const details = Array.from(selected, (id) => ({
    history: history.filter(
      (s) => s.startsWith(id + ' | ') || s.split(/\r?\n/, 1)[0].trim() === id,
    ),
    plan: d.bodies[3].split(/^##[ \t]+/m).filter((s) =>
      s
        .split(/\r?\n/, 1)[0]
        .match(/BUG-\d+/g)
        ?.includes(id),
    ),
    finding: '## ' + d.sections[id].trim(),
    evidence: evidence(d.bodies[4], id),
  }));
  console.log(JSON.stringify({ counts, queue, related, details }, null, 2));
}
function queryArchive(base) {
  const [run, stage, id] = args;
  ensure(
    cmd === 'restore' ? args.length === 2 : args.length === 3 && /^BUG-\d{3,}$/.test(id),
    'Invalid archive arguments',
  );
  const { bodies } = snapshot(base, run, stage);
  if (cmd === 'evidence') {
    const entries = evidence(bodies[4], id);
    console.log(
      JSON.stringify({
        entries,
        hint: entries.length
          ? undefined
          : 'No structured entry. Check the stage and restore legacy evidence separately.',
      }),
    );
    return;
  }
  const parent = folder(base, 'restored');
  const label = run.replace('/', '_') + '_' + stage;
  ensure(!stat(path.join(parent, label)), 'Restore destination already exists');
  const out = folder(parent, label);
  names.forEach((n, i) => put(path.join(out, n + '.md'), bodies[i]));
  console.log('Restored to .code-review/restored/' + label);
}

function display(s, liveIssues) {
  const { run, phase, cap, round, targets, token, child, roles, reason, issues, version, attempt } =
    s;
  const state = token ? 'IN_FLIGHT' : phase === 'end' ? 'ENDED' : 'READY';
  console.log(
    JSON.stringify(
      {
        version,
        run,
        state,
        phase,
        cap,
        round,
        targets,
        token,
        attempt,
        child,
        roles,
        reason,
        issues,
        liveIssues,
      },
      null,
      2,
    ),
  );
}
function plan(n) {
  const [instance, model, effort] = args.slice(n, n + 3);
  for (const x of [instance, model, effort])
    ensure(
      x && /^[a-zA-Z0-9][a-zA-Z0-9._:/+~-]{0,199}$/.test(x),
      'Expected public T3 model, instance and effort IDs',
    );
  return { instance, model, effort };
}
function english(data) {
  ensure(
    data.bodies.every((t) => !/[\p{Script=Arabic}]/u.test(t)),
    'Write report prose in English. Reference localized source by path.',
  );
}
function checkpoint(base, current) {
  const ref = JSON.parse(read(current));
  if (ref.version !== 2) return ref;
  const s = JSON.parse(read(path.join(runDir(base, ref.run), 'summary.json')));
  ensure(s.run === ref.run, 'Mismatched checkpoint');
  return s;
}
const historyName = 'HISTORY.md';
function historyFile(base, create = false) {
  const file = path.join(base, historyName);
  if (create && !stat(file)) put(file, '# Review history\n\n<!-- codebase-v1 -->\n');
  return file;
}

// Persist a short outcome after the last immutable snapshot. The original
// verification markers remain available only in the local archive.
function recordOutcome(base, s) {
  const history = historyFile(base, true);
  const old = read(history);
  const log = path.join(base, 'VERIFICATION.md');
  const evidence = read(log);
  const clean = evidence.replace(/\b(\d{2}-(?:review|fix|verify))-[a-f0-9]{16}\b/g, '$1');
  const results = s.history.map((h) => h.stage + ' ' + h.result).join(', ');
  const entry = '- ' + s.started + ' | ' + results + ' | ' + s.reason;
  if (!old.split(/\r?\n/).includes(entry)) {
    const section = old.includes('\n## Cycle outcomes\n') ? '' : '\n## Cycle outcomes\n\n';
    writeAtomic(history, old.trimEnd() + '\n' + section + entry + '\n');
  }
  if (clean !== evidence) {
    writeAtomic(log, clean);
    s.evidence = hash(clean);
    s.fingerprint = records(base).fingerprint;
  }
}

// This command has no Git or network side effects. The caller still checks
// staged content, the target repository and authorization before publishing.
function handoff(base, current, lock) {
  ensure(!stat(lock), 'Wait for the active writer');
  if (stat(current))
    ensure(checkpoint(base, current).phase === 'end', 'Cannot hand off an active run');
  const data = records(base);
  const files = [...names.map((n) => n + '.md'), historyName];
  const bodies = [...data.bodies, read(historyFile(base))];
  english({ bodies });
  const local =
    /(?:\]\((?:\.\/)?(?:runs|objects|restored)\/|orchestrator\.json|\b\d\d-(?:review|fix|verify)-[a-f0-9]{16}\b|\d{4}-\d\d-\d\d\/\d\d-\d\d-\d\d-[a-f0-9]{16}|[A-Z]:[\\/]Users[\\/]|\/(?:home|Users)\/[^/\s]+\/|-----BEGIN [\w ]*PRIVATE KEY-----)/i;
  bodies.forEach((body, i) => {
    ensure(!local.test(body), 'Remove local references or sensitive data from ' + files[i]);
    ensure(!/^(?:<<<<<<<|=======|>>>>>>>)/m.test(body), 'Unresolved conflict in ' + files[i]);
  });
  console.log(
    JSON.stringify({ files: files.map((n) => '.code-review/' + n), reviewRequired: true }, null, 2),
  );
}

function main() {
  ensure(
    [
      'start',
      'status',
      'claim',
      'sent',
      'pause',
      'finish',
      'end',
      'handoff',
      'focus',
      'restore',
      'evidence',
      'pack',
    ].includes(cmd),
    'Expected start, status, claim, sent, pause, finish, end, handoff, focus, restore, evidence or pack',
  );
  ensure(
    root !== path.parse(root).root && root !== fs.realpathSync(require('node:os').homedir()),
    'Choose the actual project folder',
  );
  if (cmd === 'status' && !stat(path.join(root, '.code-review')))
    return console.log('No orchestrator run.');
  const base = folder(root, '.code-review', cmd === 'start');
  if (cmd === 'focus') {
    const d = records(base);
    english(d);
    return focus(d, args, base);
  }
  if (cmd === 'restore' || cmd === 'evidence') return queryArchive(base);
  const current = path.join(base, 'orchestrator.json');
  const lock = path.join(base, '.orchestrator-write.lock');
  if (cmd === 'handoff') return handoff(base, current, lock);
  if (cmd === 'status') {
    if (!stat(current)) return console.log('No orchestrator run.');
    const s = checkpoint(base, current);
    // An external repair can change the queue after the last immutable run.
    if (s.phase === 'end' && stat(path.join(base, 'FINDINGS.md'))) {
      const d = records(base);
      if (s.fingerprint !== d.fingerprint) return display(s, d.issues);
    }
    return display(s);
  }
  put(lock, JSON.stringify({ pid: process.pid, time: now() }));
  try {
    let s = stat(current) ? checkpoint(base, current) : null;
    if (s)
      ensure(
        s.version === 1 && s.project === hash(root) && runPattern.test(s.run),
        'Unknown checkpoint or project mismatch',
      );
    let dir;
    if (cmd === 'pack') {
      ensure(!s || s.phase === 'end', 'Cannot pack an active run');
      pack(base);
      if (s && read(current) === read(path.join(runDir(base, s.run), 'summary.json')))
        replace(current, { version: 2, run: s.run });
      return;
    }
    if (cmd === 'start') {
      ensure(!s || s.phase === 'end', 'An unfinished run exists. Inspect status before resuming.');
      ensure(
        args.length === 10 && /^[1-6]$/.test(args[0]),
        'Use cap 1..6 then three sets of instance, model, effort',
      );
      const roles = { review: plan(1), fix: plan(4), verify: plan(7) };
      const data = records(base, true);
      english(data);
      historyFile(base, true);
      const dt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Cairo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hourCycle: 'h23',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).formatToParts(new Date());
      const part = (k) => dt.find((x) => x.type === k).value;
      const day = ['year', 'month', 'day'].map(part).join('-');
      const key = ['hour', 'minute', 'second'].map(part).join('-') + '-' + rand();
      const parent = folder(folder(base, 'runs'), day);
      dir = folder(parent, key);
      s = {
        version: 1,
        project: hash(root),
        run: day + '/' + key,
        started: now(),
        roles,
        cap: Number(args[0]),
        round: 0,
        phase: 'review',
        targets: [],
        issues: data.issues,
        fingerprint: data.fingerprint,
        evidence: data.evidence,
        attempt: 0,
        token: null,
        child: null,
        previous: '',
        reason: '',
        history: [],
      };
      archive(dir, s, '00-before', data);
      const fresh = '# VERIFICATION\n\n<!-- codebase-v1 -->\n';
      if (data.bodies[4].trim() !== fresh.trim()) {
        ensure(
          records(base).fingerprint === data.fingerprint,
          'Reports changed during baseline archive',
        );
        writeAtomic(
          path.join(base, 'VERIFICATION.md'),
          fresh +
            '\nSee [history](HISTORY.md) for prior outcomes. The previous log is archived locally.\n',
        );
        const reset = records(base);
        s.fingerprint = reset.fingerprint;
        s.evidence = reset.evidence;
      }
    } else {
      ensure(s && s.phase !== 'end' && args[0] === s.run, 'No matching active run');
      dir = runDir(base, s.run);
      const end = (reason) => {
        s.phase = 'end';
        s.reason = reason;
        s.child = null;
        s.token = null;
      };
      if (cmd === 'end') {
        ensure(
          args.length === 2 && ['cancelled', 'conflict', 'blocked'].includes(args[1]),
          'Use cancelled, conflict or blocked after checking child status',
        );
        s.history.push({
          phase: s.phase,
          token: s.token,
          child: s.child,
          event: args[1],
          at: now(),
        });
        end(args[1]);
      } else if (cmd === 'claim') {
        ensure(
          !s.token && args.length === 2 && args[1] === s.phase,
          'Phase already claimed or stale command',
        );
        ensure(
          records(base).fingerprint === s.fingerprint,
          'Records changed outside the run. Check for concurrent work.',
        );
        if (s.phase === 'fix') {
          ensure(s.round < s.cap, 'Round limit reached');
          s.round++;
        }
        s.attempt++;
        s.token = String(s.attempt).padStart(2, '0') + '-' + s.phase + '-' + rand();
        s.child = null;
        s.reason = '';
        s.claimedAt = now();
      } else {
        ensure(s.token && args[1] === s.token, 'Wrong or already completed phase token');
        if (cmd === 'sent') {
          ensure(
            args.length === 3 && !s.child && /^[a-zA-Z0-9_.:/~-]{1,256}$/.test(args[2]),
            'Expected one child task ID',
          );
          s.child = args[2];
        } else if (cmd === 'pause') {
          s.reason = 'paused: reconcile the same phase and child before continuing';
        } else {
          ensure(
            cmd === 'finish' &&
              args.length === 3 &&
              ['pass', 'issues', 'blocked'].includes(args[2]) &&
              s.child,
            'Missing child or outcome',
          );
          const d = records(base),
            phase = s.phase,
            result = args[2];
          english(d);
          const list = (...spec) =>
            Object.keys(d.issues)
              .filter((id) => spec.includes(d.issues[id]))
              .sort();
          const find = list('CONFIRMED', 'REOPENED'),
            check = list('FIXED'),
            pending = list('OPEN', 'DEFERRED', 'IN_PROGRESS');
          const same = Object.keys(s.issues).every((id) => id in d.issues);
          const forged =
            phase !== 'verify' && list('VERIFIED').some((id) => s.issues[id] !== 'VERIFIED');
          const label = s.token.split('-').slice(0, 2).join('-');
          archive(dir, s, label, d);
          s.history.push({
            stage: label,
            round: s.round,
            token: s.token,
            child: s.child,
            role: s.roles[phase],
            targets: s.targets,
            result,
            at: now(),
            hash: d.fingerprint,
            issues: d.issues,
          });
          const evidenceOk = d.evidence !== s.evidence && d.bodies[4].includes(s.token);
          const invalid =
            phase === 'verify' &&
            s.targets.some((id) => !['VERIFIED', 'REOPENED'].includes(d.issues[id]));
          s.token = null;
          s.child = null;
          s.issues = d.issues;
          s.evidence = d.evidence;
          s.fingerprint = d.fingerprint;
          const next = (phase, ids) => {
            s.phase = phase;
            s.targets = ids;
            s.reason = '';
          };
          const failures = list('REOPENED').join(',');
          if (!same || forged || !evidenceOk) end('invalid or missing evidence');
          else if (result === 'blocked') end('blocked');
          else if (phase === 'verify' && (check.length || invalid))
            end('inconclusive verification');
          else if (phase === 'verify' && failures && failures === s.previous)
            end('same failures twice');
          else if (check.length) next('verify', check);
          else if (phase === 'fix') end('no independent verification target');
          else if (find.length && s.round >= s.cap) end('round limit');
          else if (find.length) next('fix', find);
          else if (pending.length || result !== 'pass') end('unresolved checks or decisions');
          else end('checks passed in scope');
          if (phase === 'verify') s.previous = failures;
        }
      }
    }
    if (cmd === 'finish' && s.phase === 'end') recordOutcome(base, s);
    s.updated = now();
    replace(path.join(dir, 'summary.json'), s);
    if (cmd === 'start' || JSON.parse(read(current)).version !== 2)
      replace(current, { version: 2, run: s.run });
    display(s);
  } finally {
    fs.unlinkSync(lock);
  }
}
try {
  main();
} catch (e) {
  console.error('Orchestrator: ' + e.message);
  process.exitCode = 1;
}
