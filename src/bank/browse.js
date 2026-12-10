import { difficulties, formats, languages, modules, questions } from './index.js';

export const pageSize = 12;

export const practiceSets = [
  { id: 'programming', name: 'Programming', description: 'Python, Java, and JavaScript', icon: 'code', color: 'blue', match: q => Boolean(q.language) },
  { id: 'sql', name: 'SQL practice', description: 'Query two bundled datasets', icon: 'database', color: 'teal', match: q => q.format === 'SQL' },
  { id: 'diagrams', name: 'Diagram practice', description: 'Build, complete, and repair diagrams', icon: 'diagram', color: 'violet', match: q => q.format === 'Diagram' },
  { id: 'written', name: 'Written responses', description: 'Practice with scoring rubrics', icon: 'writing', color: 'orange', match: q => q.format === 'Written response' }
];

const allowed = {
  module: modules.map(module => module.id),
  set: practiceSets.map(set => set.id),
  format: formats,
  difficulty: difficulties,
  language: languages,
  status: ['unanswered', 'answered']
};

export function readBrowse(query) {
  const params = new URLSearchParams(query);
  const scope = { search: params.get('search') ?? '' };
  for (const [key, values] of Object.entries(allowed)) {
    const value = params.get(key);
    scope[key] = values.includes(value) ? value : '';
  }
  const page = Number(params.get('page'));
  return { scope, page: Number.isInteger(page) && page >= 0 ? page : 0 };
}

export function browseQuery(scope, page = 0) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(scope)) {
    if (value) params.set(key, value);
  }
  if (page) params.set('page', String(page));
  return params.size ? '?' + params : '';
}

export function scopeQuestions(scope) {
  const set = practiceSets.find(set => set.id === scope.set);
  return questions.filter(q => (!scope.module || q.module === scope.module) && (!set || set.match(q)));
}

export function browseQuestions(pool, scope, attempts) {
  const terms = scope.search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return pool.filter(q => {
    if ((scope.format && q.format !== scope.format) || (scope.difficulty && q.difficulty !== scope.difficulty) ||
        (scope.language && q.language !== scope.language)) return false;
    if (scope.status && Boolean(attempts[q.id]) !== (scope.status === 'answered')) return false;
    if (!terms.length) return true;
    const module = modules.find(module => module.id === q.module);
    const haystack = [q.title, q.prompt, q.format, q.language, q.mode, module.name, module.description].join(' ').toLowerCase();
    return terms.every(term => haystack.includes(term));
  });
}
