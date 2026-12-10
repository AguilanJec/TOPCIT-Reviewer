import { systemsRows } from './systems.js';
import { businessRows } from './business.js';

const softwareRows = [
'C F|Parcel requirement check|Which acceptance criterion can a tester verify directly?|Reject a label unless it has PK- followed by exactly three ASCII digits|Handle parcel labels intuitively|Keep the label screen clean|Support modern label standards|The rule specifies exact prefix, length and character constraints.',
'C I|Clinic duplicate confirmation|Two workers can confirm the same booking. Which automated test gives the strongest evidence of a fix?|Run two confirmation attempts concurrently for the same slot and assert one success|Run one booking attempt with a valid patient|Check that the booking button is visible|Send two confirmations for different slots|The test recreates contention for the same slot and checks the single-winner requirement.',
'O I|Release regression workflow|Order the activities from reproduction through release validation.|Reproduce the reported behavior;Add a regression test that fails for the bug;Fix the defect and run the test suite;Validate the corrected build in staging|A reproducible failing test can verify the change before staging acceptance.',
'R I|Locate the invoice total defect|The order contains line amounts 120, 60 and 30. What does the pseudocode return?|30|210|0|120|Assignment replaces the accumulated value every time, leaving the last amount.|total ← 0^for amount in [120, 60, 30]:^    total ← amount^return total',
];

const dataRows = [
'C F|Order key choice|Harbor Market needs one durable identifier per order. Which field is best?|A generated immutable order ID|Customer email|Order status and date|Latest shipment code|An order ID is unique and immutable across customer, state and shipping changes.',
'M I|Market revenue tests|Which checks target duplicate revenue after joining orders and lines? Choose all that apply.|Verify uniqueness of the order key;Compare line counts before and after each join;Reconcile totals at order grain|Format currency to two decimal places;Sort the order report by city|Uniqueness, row counts and order-level reconciliation reveal join fan-out.',
'C I|Market source of a historical price|A catalog price changes after checkout. Which design preserves the amount the customer agreed to pay?|Store the price charged on the order line|Join every report to the current product price|Store the current price on the customer row|Replace prices in historical records nightly|The line-level charged price preserves the transaction’s historical amount.',
'C F|Clinic invoice uniqueness|If each visit can have at most one invoice, which key on invoices enforces that rule?|A primary key on visit_id|A foreign key on amount|A nonunique index on visit_id|A check requiring amount to be positive|A unique visit key prevents duplicate invoices for the same visit.',
'C I|Clinic missing durations|How should the average duration report treat a scheduled visit whose minutes are unknown?|Exclude it from the mean and report the number of unknown durations separately|Treat it as zero minutes|Assign it the maximum duration|Replace all unknown durations with the first observed value|Unknown durations should remain distinct from measured zero values.',
'M I|Clinic migration audit|Which evidence helps verify that visit records migrated without loss? Choose all that apply.|Counts by status on both sides;Checksums of canonicalized records;A sample of invoice-to-visit references|Total number of SQL keywords;Color of the new dashboard|Counts, value checks and referential sampling address different migration errors.',
'C I|Civic reference data custodian|An old supplier code must map to a new stable key. Who should approve ambiguous links?|The accountable supplier-data steward|A random report consumer|The account that scheduled the import|The software vendor’s sales team|An accountable data steward can validate identity and own the mapping decision.',
'O I|Civic source publication|Order the supplier-file ingestion steps.|Archive the received supplier file;Validate records in staging;Resolve or quarantine rejected records;Publish approved records to reporting|Retain the input before validating it. Resolve problems before publishing approved data.',
'C F|Enforce a legal status value|Which database constraint ensures case status is one of OPEN, REVIEW, or CLOSED?|A CHECK constraint listing the allowed states|An ascending index on status|A default of OPEN|A foreign key on an unrelated ID|A CHECK on the allowed set rejects invalid non-NULL values. Use NOT NULL separately if status is mandatory.',
'C I|Foreign key delete restriction|An active subscription references a customer whose deletion is attempted. What does ON DELETE RESTRICT do?|Rejects the deletion while a reference exists|Deletes the subscription too|Sets the referenced ID to zero|Makes the subscription owner anonymous|RESTRICT protects referencing records by denying the referenced row’s deletion.',
'C I|Partial dependency|For a key (student_id, course_id), student_name depends only on student_id. Which normal form is violated, assuming 1NF?|Second normal form|First normal form|Fourth normal form only|The rule of repeatable read|A non-key attribute depends on part of a composite key, violating 2NF.',
'C I|Transitive name dependency|A table keyed by employee_id stores department_code and department_name, which depends on department_code. What decomposition removes the transitive dependency?|Put department_code and department_name in a department table|Drop the employee key|Store one department name per calendar day|Add department_name to the employee key|Department names belong with their department key and can be joined back when needed.',
'C A|Group totals after a dimension join|A fact total doubles after joining a dimension with multiple versions per business key. Which change addresses the cause?|Join to the fact’s specific dimension version or its event-time match|Divide totals by two in every report|Convert the fact measure to text|Replace GROUP BY with ORDER BY|The correct version yields a single dimension match per fact.',
'C I|Find a covering index|A query reads only order_id and amount WHERE customer_id = ?. Which index can cover it?|An index on (customer_id, order_id, amount)|An index only on amount|An index only on order_id|An index on (amount, status)|All referenced columns are present and customer_id leads the index.',
'C F|Database backup purpose|Which activity checks whether a nightly backup can actually be used?|Restore it into a separate database and verify data|Rename the file to today’s date|Count daily sign-ins|Increase source query timeouts|A successful tested restore confirms the artifact can be read and produces usable data.',
'C A|Consistent report snapshot|A report queries invoice headers and lines separately while staff edit invoices. What gives a consistent view across both queries?|Run both reads under the same transaction snapshot|Run each query on a different replica|Commit after selecting the headers|Read the lines twice and average their totals|Using a common snapshot makes both statements see the same committed state.',
'C F|Read model from a fact table|Which is the natural additive measure in a fact table with one row per shipped line?|Units shipped on that line|Product display name|Customer postal code|Shipment tracking ID|Quantities can be summed over distinct shipped lines.',
'C I|Late-arriving warehouse facts|A January event arrives after the February load. Which field should determine its monthly reporting bucket?|The event timestamp using the report’s timezone definition|The batch-load timestamp|Time since the warehouse started|The next scheduled refresh|Late arrival should not move the business event to the wrong month.',
'C I|Database view for limited access|A support role needs names and case status but no personal notes. Which database access pattern fits?|Grant access only to a view containing the necessary fields|Grant all privileges and request restraint|Tell users to omit notes in their own queries|Store notes in another column of the same view|A restricted projection limits columns exposed to the role.',
'C I|Import duplicate detection|Each event has source system and source event ID. When may the importer safely deduplicate by ID alone?|Only if the ID is globally unique across all source systems|Whenever the newest batch is smaller|Only if event timestamps happen to match|Whenever rows share a status|Without global uniqueness the source system must be included in the deduplication key.',
'M F|Core integrity constraints|Which can a relational database enforce directly? Choose all that apply.|Primary-key uniqueness;Foreign-key references;Allowed numeric ranges using CHECK|Truthfulness of free-text complaints;Vendor promises in email|Keys and CHECK constraints operate on stored values and references.',
'M I|Validate a data dictionary|Which items clarify a shipment timestamp field? Choose all that apply.|Timezone or UTC convention;When the event is captured;What a missing timestamp means|Font used in the database console;Laptop model of the analyst|Time basis, event semantics and missing-value interpretation affect downstream use.',
'M A|De-risk a large schema migration|The old and new services must coexist for a week. Which steps support safe migration? Choose all that apply.|Start with a backward-compatible change;Validate backfill totals and exceptional rows;Delay dropping old fields until old readers are gone|Rename a required column before updating readers;Delete backups after first successful write|Compatibility and staged validation permit concurrent versions and recovery.',
'S F|Name the parent key reference|What is the usual two-word term for a child column constrained to reference a key in a parent table?|foreign key|A foreign key enforces an allowed reference to a parent key.',
'S I|Name the lost-update property|Which ACID property concerns how concurrent transactions are kept from interfering with each other?|isolation|Isolation makes concurrent work behave according to the chosen consistency guarantees.',
'S F|Name the missing-value predicate|In SQL, which two-word predicate checks whether a value is absent?|IS NULL|NULL represents an unknown or missing value. Use IS NULL to test it.',
'O I|Stage a backfill|Order a staged derived-column migration.|Add a nullable target column;Backfill existing rows;Validate that target values satisfy the rule;Make the target column mandatory|The constraint follows the backfill and its verification.',
'O A|Recover a warehouse load|An isolated warehouse restore is required. Order the recovery steps.|Identify the last known-good point;Restore a verified snapshot;Replay changes only through the recovery point;Reconcile record counts and publish the restored service|The recovery point guides which changes get replayed before reconciliation.',
'P F|Match key types|Match each key type to its role.|Primary key=Identifies a row;Foreign key=References a key in a related table;Composite key=Combines two or more columns|The terms identify different key structures or uses.',
'P I|Match data-quality checks|Match each dimension to its check.|Completeness=Every submitted row has a region;Validity=Region code is in the allowed domain;Uniqueness=Order ID appears only once;Timeliness=Snapshot is no more than two hours old|Each check tests a distinct property of the data.',
'L I|Interpret an import report|A file claims 120 records. Which value should enter the published facts if the policy excludes all invalid and duplicate records?|111|116|120|115|Four invalid rows and five duplicates are excluded from 120.|received=120^invalid=4^duplicates=5^valid_unique=111',
'L I|Diagnose a join regression|Which input should be examined first when expected many-to-one dimension enrichment multiplies the rows?|The dimension’s join-key uniqueness|Database timezone setting|Report column width|Fact table column aliases|A dimension reporting more rows than distinct join keys can multiply fact records.|fact_rows=1000^dim_rows=120^dim_distinct_join_keys=98^joined_rows=1255',
];

const formats = { C: 'Single choice', M: 'Multi-select', O: 'Ordering', P: 'Matching', S: 'Short answer', L: 'Log interpretation', R: 'Code reading' };
const levels = { F: 'Foundational', I: 'Intermediate', A: 'Advanced' };
export const objectiveQuestions = Object.entries({ software: softwareRows, data: dataRows, systems: systemsRows, business: businessRows }).flatMap(([module, rows]) =>
  rows.map((row, i) => {
    const [kind, title, prompt, ...fields] = row.split('|');
    const [type, level] = kind.split(' ');
    const common = {
      id: module + '-objective-' + String(i + 1).padStart(2, '0'), module,
      title, prompt, format: formats[type], difficulty: levels[level]
    };
    if (type === 'C' || type === 'L' || type === 'R') {
      const [correctOption, a, b, c, explanation, starter] = fields;
      return { ...common, options: [correctOption, a, b, c], correct: 0, explanation, starter: starter?.replaceAll('^', '\n') };
    }
    const [first, second, third] = fields;
    if (type === 'M') {
      const correct = first.split(';');
      return { ...common, options: [...correct, ...second.split(';')], correct: correct.map((_, index) => index), explanation: third };
    }
    if (type === 'O') return { ...common, order: first.split(';'), explanation: second };
    if (type === 'P') return { ...common, pairs: first.split(';').map(pair => pair.split('=')), explanation: second };
    return { ...common, answers: first.split(';'), explanation: second };
  })
);
