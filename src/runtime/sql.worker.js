import initSqlJs from 'sql.js';
import { datasets, byId } from '../bank/index.js';

const ROW_LIMIT = 250;
const FIELD_LIMIT = 500;

function createDataset(SQL, dataset, extended) {
  const db = new SQL.Database();
  for (const [table, schema] of Object.entries(dataset.schema)) {
    db.run('CREATE TABLE ' + table + ' (' + schema + ')');
    const rows = [...dataset.rows[table], ...(extended ? dataset.extra[table] : [])];
    const placeholders = rows[0].map(() => '?').join(',');
    const insert = db.prepare('INSERT INTO ' + table + ' VALUES (' + placeholders + ')');
    try {
      for (const row of rows) insert.run(row);
    } finally {
      insert.free();
    }
  }
  db.run('PRAGMA query_only = ON');
  return db;
}

function read(db, source) {
  if (!/^(?:\s|--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)*(?:SELECT|WITH)\b/i.test(source)) {
    throw new Error('Enter a read-only SELECT query, optionally beginning with WITH.');
  }
  const statements = db.iterateStatements(source);
  try {
    const statement = statements.next().value;
    if (!statement) throw new Error('Enter a SELECT statement.');
    const columns = statement.getColumnNames();
    const values = [];
    while (statement.step()) {
      if (values.length >= ROW_LIMIT) throw new Error('The result exceeds ' + ROW_LIMIT + ' rows.');
      const row = statement.get();
      if (row.some(field => (typeof field === 'string' || field instanceof Uint8Array) && field.length > FIELD_LIMIT)) {
        throw new Error('A result cell exceeds the display limit.');
      }
      values.push(row);
    }
    if (!statements.next().done) throw new Error('Submit one SELECT statement at a time.');
    return { columns, values };
  } finally {
    statements.return();
  }
}

self.onmessage = async ({ data }) => {
  try {
    const SQL = await initSqlJs({ locateFile: () => data.runtimeUrl + 'sql-wasm.wasm' });
    self.postMessage({ type: 'ready' });
    const question = byId[data.id];
    const dataset = datasets[question.dataset];
    let result;
    for (const extended of data.preview ? [false] : [false, true]) {
      const db = createDataset(SQL, dataset, extended);
      try {
        const actual = read(db, data.source);
        const expected = !data.preview && read(db, question.solution);
        const passed = data.preview || (expected.columns.length === actual.columns.length && JSON.stringify(expected.values) === JSON.stringify(actual.values));
        result = { actual, expected, passed, extended };
        if (data.preview || !passed) break;
      } finally {
        db.close();
      }
    }
    self.postMessage({ type: 'result', ...result });
  } catch (error) {
    self.postMessage({ type: 'error', error: String(error).slice(0, 600) });
  }
};
