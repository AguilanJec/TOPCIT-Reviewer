import { pythonQuestions } from './python.js';
import { languageQuestions } from './languages.js';
import { diagramQuestions } from './diagrams.js';
import { sqlQuestions } from './sql.js';
import { writtenQuestions } from './written.js';
import { objectiveQuestions } from './objective.js';
import { caseStudies } from './cases.js';
export { modules, difficulties, diagramModes } from './modules.js';
export { datasets } from './sql.js';
export { caseStudies };

const caseByQuestion = new Map(caseStudies.flatMap(study => study.ids.map(id => [id, study.id])));
const assembled = [...pythonQuestions, ...languageQuestions, ...diagramQuestions, ...sqlQuestions, ...writtenQuestions, ...objectiveQuestions];

export const questions = assembled.map(question => ({ ...question, caseId: caseByQuestion.get(question.id) }));
export const byId = Object.fromEntries(questions.map(question => [question.id, question]));
export const formats = [...new Set(questions.map(question => question.format))].sort();
export const languages = [...new Set(questions.map(question => question.language).filter(Boolean))].sort();
export const tally = (items, key) => Object.groupBy(items, item => item[key] ?? 'None');
