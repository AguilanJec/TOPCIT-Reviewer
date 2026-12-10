import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import initSqlJs from 'sql.js';
import { byId, caseStudies, datasets, diagramModes, difficulties, modules, questions } from '../src/bank/index.js';
import { defaultAnswer, grade, gradeDiagram, orderedOptions } from '../src/grading.js';

const counted = new Set();
function claim(question) { assert(!counted.has(question.id)); counted.add(question.id); }
function group(items, key) { return Object.fromEntries(Object.entries(Object.groupBy(items, item => item[key])).map(([label, values]) => [label, values.length])); }

assert.equal(questions.length, 400);
assert.equal(new Set(questions.map(q => q.id)).size, 400);
assert.equal(new Set(questions.map(q => q.title)).size, 400);
assert.deepEqual(group(questions, 'module'), Object.fromEntries(modules.map(module => [module.id, 100])));
assert.deepEqual(group(questions.filter(q => q.language), 'language'), { Python: 40, Java: 30, JavaScript: 10 });
const python = questions.filter(q => q.language === 'Python');
assert.deepEqual(group(python, 'format'), {
  'Fill in the blank': 10, 'Output prediction': 8, Debugging: 8, 'Function exercise': 10, 'Test-case challenge': 4
});
assert.equal(python.filter(q => q.tests && q.format === 'Debugging').length, 4);
assert.equal(python.filter(q => q.tests && q.format === 'Function exercise').length, 10);
assert.equal(new Set(caseStudies.map(study => study.id)).size, 12);
assert.equal(new Set(caseStudies.flatMap(study => study.ids)).size, 48);
for (const study of caseStudies) {
  assert.equal(study.ids.length, 4);
  assert(study.context.length > 50);
  for (const id of study.ids) {
    assert.equal(byId[id]?.module, study.module);
    assert.equal(byId[id].caseId, study.id);
  }
}
assert.deepEqual(group(questions.filter(q => q.nodes), 'mode'), Object.fromEntries(diagramModes.map(mode => [mode, 20])));
assert.equal(questions.filter(q => q.dataset).length, 40);
assert.equal(questions.filter(q => q.rubric).length, 40);

for (const question of questions) {
  assert(question.title && question.prompt && question.format && difficulties.includes(question.difficulty), question.id);
  if (question.nodes) {
    assert(question.nodes.length >= 2 && question.nodes.length <= 5, question.id);
    assert.equal(new Set(question.edges.map(edge => edge.label)).size, question.edges.length);
    for (const { from, to, label, cardinality } of [...question.edges, ...question.initial]) {
      assert(question.nodes[from] && question.nodes[to] && from !== to && label && cardinality, question.id);
    }
    assert(gradeDiagram(question, question.edges).passed, question.id);
    assert(!gradeDiagram(question, question.initial).passed, question.id);
    const [first, ...rest] = question.edges;
    assert.match(gradeDiagram(question, [{ ...first, from: first.to, to: first.from }, ...rest]).diagram[0].message, /direction/);
    assert.match(gradeDiagram(question, [{ ...first, cardinality: 'wrong' }, ...rest]).diagram[0].message, /cardinality/);
    assert.match(gradeDiagram(question, [{ ...first, label: 'irrelevant' }, ...rest]).diagram[0].message, /not required/);
    claim(question);
  } else if (question.rubric) {
    assert(question.solution.length > 60 && question.rubric.length === 3 && new Set(question.rubric).size === 3, question.id);
    assert(question.rubric.every(item => item.length > 10), question.id);
    assert((await grade(question, question.solution)).pendingRubric, question.id);
    claim(question);
  } else if (!question.dataset && !question.language) {
    assert(question.explanation?.length > 12, question.id);
    let key;
    if (question.options) {
      assert(question.options.every(value => typeof value === 'string' && value.length > 0), question.id);
      assert.equal(new Set(question.options).size, question.options.length, question.id);
      const indices = Array.isArray(question.correct) ? question.correct : [question.correct];
      assert(indices.length > 0 && indices.every(index => Number.isInteger(index) && question.options[index]), question.id);
      key = question.correct;
    } else if (question.order) {
      assert(new Set(question.order).size === question.order.length && question.order.every(Boolean), question.id);
      key = question.order.map((_, i) => i);
      assert.notDeepEqual(orderedOptions(question), key);
    } else if (question.pairs) {
      assert.equal(new Set(question.pairs.map(([label]) => label)).size, question.pairs.length, question.id);
      assert(question.pairs.every(pair => pair.length === 2 && pair.every(Boolean)), question.id);
      key = question.pairs.map((_, i) => String(i));
    } else {
      assert(question.answers?.every(Boolean), question.id);
      key = question.answers[0];
    }
    assert((await grade(question, key)).passed, question.id);
    assert(!(await grade(question, defaultAnswer(question))).passed, question.id);
    claim(question);
  }
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { encoding: 'utf8', timeout: 45_000, ...options });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, command + '\n' + result.stdout + '\n' + result.stderr);
  return result.stdout.replaceAll('\r\n', '\n').replace(/\n$/, '');
}

function verifyPython() {
  const payload = python.map(q => ({
    id: q.id, starter: q.starter, name: q.name, fields: q.fields, answers: q.answers, tests: q.tests, solution: q.solution
  }));
  run(process.env.REVIEWER_PYTHON || 'python', ['-X', 'utf8', 'scripts/verify-python.py'], { input: JSON.stringify(payload) });
}

async function verifyJava() {
  const java = questions.filter(q => q.language === 'Java');
  const folder = await mkdtemp(join(tmpdir(), 'reviewer-java-'));
  try {
    const methods = java.map((q, i) => 'static void q' + i + '() {\n' + q.starter + '\n}');
    const calls = java.map((_, i) => 'q' + i + '();');
    await writeFile(join(folder, 'VerifyTraces.java'), 'public class VerifyTraces {\n' + methods.join('\n') +
      '\n public static void main(String[] args) {\n' + calls.join('\n') + '\n}\n}', 'utf8');
    run('javac', ['-encoding', 'UTF-8', '--release', '17', 'VerifyTraces.java'], { cwd: folder });
    const result = run('java', ['VerifyTraces'], { cwd: folder }).split('\n');
    assert.deepEqual(result, java.map(q => q.answers[0]));
    java.forEach(claim);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

function verifyJavaScript() {
  for (const question of questions.filter(q => q.language === 'JavaScript')) {
    const output = [];
    runInNewContext(question.starter, { console: { log: (...args) => output.push(args.map(String).join(' ')) } }, {
      timeout: 1000, microtaskMode: 'afterEvaluate'
    });
    assert.equal(output.join('\n'), question.answers[0], question.id);
    claim(question);
  }
}

const fixtureKeys = {
  market: [
    [[1,'Rice',105],[3,'Tea',240]], [[1,'Ira'],[3,'Mai']], [[14,'2026-02-01'],[15,'2026-02-08'],[16,'2026-02-08'],[17,'2026-02-12']],
    [['paid',5],['pending',1],['void',1]], [['Home',350,500],['Office',100,700],['Pantry',105,240]],
    [[11,'Ira'],[12,'Ira'],[14,'Mai'],[16,'Nico'],[17,'Mai']], [[11,1,210],[11,2,350],[14,2,1050],[14,3,480]],
    [[1,2],[2,2],[3,2],[4,1],[5,0]], [[4,'Rui'],[5,'Lia']], [],
    [[1,2],[3,2]], [[2,4],[3,4],[1,3],[4,2]], [[3675]], [['Cebu',2570],['Davao',1105]],
    [[1,2],[2,2],[3,2]], [[1,12,'2026-01-08'],[2,16,'2026-02-08'],[3,17,'2026-02-12']],
    [['2026-01-01',3,3],['2026-01-08',1,4],['2026-02-01',5,9],['2026-02-08',3,12],['2026-02-12',1,13]],
    [['Davao']], [[3,240],[4,500],[5,700]],
    [['Home',4,1],['Home',2,2],['Office',5,1],['Office',6,2],['Pantry',3,1],['Pantry',1,2]]
  ],
  clinic: [
    [[2,'H. Ong'],[4,'R. Lee']], [[3,'Elle',1962],[4,'Noel',1979]], [[22,6500],[25,4000]],
    [[23,'2026-04-02']], [[24,40],[28,40],[22,30],[21,20],[25,20],[27,15]],
    [[1,'D. Cruz','East'],[2,'H. Ong','East'],[3,'S. Tan','Pier'],[4,'R. Lee','Pine'],[5,'M. Lim','Pier']],
    [[21,'Tess','D. Cruz'],[22,'Tess','H. Ong'],[24,'Elle','S. Tan'],[25,'Omar','S. Tan'],[27,'Kai','D. Cruz'],[28,'Elle','M. Lim']],
    [[1,2],[2,2],[3,1],[4,0]], [[27]], [[4,'Noel']], [[1,2],[3,2]],
    [['Dental',30],['Family',95],['Vision',40]], [['Laguna',12200],['Rizal',4000]], [[1,2],[2,1],[3,2],[5,1]],
    [[1,21,'2026-04-01'],[2,25,'2026-04-10'],[3,24,'2026-04-08'],[5,27,'2026-05-02']],
    [[1,2,1],[2,2,1],[3,0,0],[4,0,0]], [[21,20],[24,40]], [[21,1],[24,0],[28,4]], [], [[83.3]]
  ]
};
const extendedChecks = {
  'sql-market-10': [], 'sql-market-13': [[6005]], 'sql-clinic-19': [[6,'2026-04-30']]
};

async function verifySql() {
  const SQL = await initSqlJs();
  for (const [name, dataset] of Object.entries(datasets)) {
    const set = questions.filter(q => q.dataset === name);
    assert.equal(fixtureKeys[name].length, set.length);
    for (const extended of [false, true]) {
      const db = new SQL.Database();
      db.run('PRAGMA foreign_keys=ON');
      for (const [table, schema] of Object.entries(dataset.schema)) {
        db.run('CREATE TABLE ' + table + ' (' + schema + ')');
        const rows = [...dataset.rows[table], ...(extended ? dataset.extra[table] : [])];
        for (const row of rows) db.run('INSERT INTO ' + table + ' VALUES (' + row.map(() => '?').join(',') + ')', row);
      }
      set.forEach((question, index) => {
        const result = db.exec(question.solution);
        const values = result[0]?.values ?? [];
        if (!extended) assert.deepEqual(values, fixtureKeys[name][index], question.id);
        else if (extendedChecks[question.id]) assert.deepEqual(values, extendedChecks[question.id], question.id + ' extended');
      });
      db.close();
    }
    set.forEach(claim);
  }
}

verifyPython();
python.forEach(claim);
verifyJavaScript();
await verifyJava();
await verifySql();
assert.equal(counted.size, 400);
for (const key of ['module','format','difficulty']) console.log(key, group(questions, key));
console.log('language', group(questions.filter(question => question.language), 'language'));
console.log('Verified all 400 questions, 48 case questions, 60 diagram keys, and both SQL dataset variants.');
