const module = 'software';
const language = 'Python';
const challenges = [];

function add(format, title, difficulty, details) {
  const id = 'py-' + String(challenges.length + 1).padStart(2, '0');
  challenges.push({ id, module, language, format, title, difficulty, ...details });
}

function blanks(title, difficulty, prompt, starter, fields) {
  add('Fill in the blank', title, difficulty, { prompt, starter, fields });
}

blanks('Normalize a member name', 'Foundational', 'Remove whitespace from both ends, then lowercase the name. Fill in the two method names.',
  'name = "  MIRA  "\nclean = name.{{1}}().{{2}}()\nprint(clean)', [
    [['strip'], 'strip removes leading and trailing whitespace.'],
    [['lower', 'casefold'], 'Both methods lowercase the given ASCII name.']
  ]);
blanks('Extract the shipment prefix', 'Foundational', 'Extract the first three characters of any shipment ID. Fill in the slice stop index.',
  'shipment_id = "PHX-204"\nprint(shipment_id[:{{1}}])', [
    [['3', '(3)', '1+2', '1 + 2', '2+1', '2 + 1', 'len("PHX")', "len('PHX')"], 'Python slices exclude the stop index, so [:3] returns indices 0, 1 and 2.']
  ]);
blanks('Append one seat', 'Foundational', 'Add B4 as one element at the end of the existing list.',
  'seats = ["B2", "B3"]\nseats.{{1}}("B4")\nprint(seats)', [
    [['append'], 'append inserts one element. extend would insert each character.']
  ]);
blanks('Use a stock fallback', 'Foundational', 'Print 0 for an absent product without adding it to the dictionary. Fill in the method and default.',
  'stock = {"pencils": 4}\nproduct = "erasers"\nprint(stock.{{1}}(product, {{2}}))', [
    [['get'], 'dict.get returns the default without changing the mapping.'],
    [['0', '+0', 'int()'], 'The default must be the integer zero.']
  ]);
blanks('Find shared badge IDs', 'Intermediate', 'Fill in the set operator that keeps IDs appearing in both shifts.',
  'morning = {"B02", "C14"}\nevening = {"C14", "A36"}\nprint(morning {{1}} evening)', [
    [['&'], 'The intersection operator keeps only the common badge C14.']
  ]);
blanks('Number upload records', 'Intermediate', 'Fill in the built-in function that pairs values with indexes, starting at 1.',
  'uploads = ["cover.png", "bio.txt"]\nfor index, path in {{1}}(uploads, start=1):\n    print(index, path)', [
    [['enumerate'], 'enumerate yields an index and a value on every iteration.']
  ]);
blanks('Handle an invalid quantity', 'Intermediate', 'Catch the specific exception raised when int receives an invalid numeric string.',
  'try:\n    quantity = int("four")\nexcept {{1}}:\n    quantity = 0\nprint(quantity)', [
    [['ValueError', '(ValueError,)', '(ValueError)'], 'The input type is valid for int, but the contents cannot be converted.']
  ]);
blanks('Skip closed service requests', 'Foundational', 'Fill in the control statement that skips the rest of this iteration and still processes later requests.',
  'for status in ["open", "closed", "open"]:\n    if status == "closed":\n        {{1}}\n    print(status)', [
    [['continue'], 'continue advances to the next item without ending the loop.']
  ]);
blanks('Read a CSV record', 'Intermediate', 'Fill in the csv reader that uses the first row as dictionary keys.',
  'import csv\nfrom io import StringIO\nsource = StringIO("item,units\\nbolts,6\\n")\nfor row in csv.{{1}}(source):\n    print(row["item"])', [
    [['DictReader'], 'DictReader reads header names and maps each data row to those keys.']
  ]);
blanks('Order deliveries by ETA', 'Intermediate', 'Fill in the expression that returns the numeric ETA from a delivery tuple so sorted ranks earlier arrivals first.',
  'deliveries = [("Q2", 12), ("Q4", 5)]\nprint(sorted(deliveries, key=lambda row: {{1}}))', [
    [['row[1]', 'row[-1]', 'row[+1]'], 'The ETA is at index 1, which is also the last element.']
  ]);

function trace(title, difficulty, starter, answer, explanation) {
  add('Output prediction', title, difficulty, { prompt: 'What exactly does the program print? Enter the output without quotation marks unless the program prints them.', starter, answers: [answer], explanation, exact: true });
}

trace('Two queues share storage', 'Intermediate',
  'queue = ["T1"]\nother = queue\nother.append("T2")\nprint(len(queue), queue[-1])', '2 T2', 'Both names reference the same list, so the append is visible through queue.');
trace('A copied picking list', 'Intermediate',
  'original = ["A", "B", "C"]\ncopy = original[1:]\ncopy[0] = "X"\nprint(original[1], copy[0])', 'B X', 'Slicing creates a new list. Replacing its first element leaves the original alone.');
trace('Count scan events', 'Foundational',
  'counts = {}\nfor code in ["R", "S", "R", "R"]:\n    counts[code] = counts.get(code, 0) + 1\nprint(counts["R"], len(counts))', '3 2', 'R occurs three times and the mapping contains two distinct keys.');
trace('Start and stop markers', 'Foundational',
  'for number in range(2, 8, 3):\n    print(number)', '2\n5', 'Each step adds three. The next value reaches the excluded stop value 8.');
trace('Conversion cleanup', 'Intermediate',
  'try:\n    print(int("7x"))\nexcept ValueError:\n    print("invalid")\nfinally:\n    print("done")', 'invalid\ndone', 'Conversion raises ValueError before the first print completes. The finally block always runs.');
trace('Membership and short-circuiting', 'Intermediate',
  'cached = {"Q3": 5}\nkey = "Q8"\nprint(key in cached and cached[key] > 0)', 'False', 'Membership is false, so the right operand is skipped and no lookup is attempted.');
trace('Collect eligible samples', 'Intermediate',
  'samples = [4, 7, 4, 9]\nselected = {value for value in samples if value % 2 == 0}\nprint(len(selected), sum(selected))', '1 4', 'Only the 4s meet the parity check. The set stores that value once.');
trace('Inner loop break', 'Advanced',
  'pairs = []\nfor left in [1, 2, 3]:\n    for right in [1, 2, 3]:\n        if right > left:\n            break\n        pairs.append((left, right))\nprint(len(pairs), pairs[-1])', '6 (3, 3)', 'The outer loop continues after each break. The rows contribute one, two and three pairs.');

function coding(format, title, difficulty, prompt, name, starterBody, solvedBody, cases) {
  const args = starterBody[0];
  const prefix = 'def ' + name + '(' + args + '):\n';
  const tests = cases.map(([args, expected, explanation], i) => ({ args, expected, explanation, sample: i === 0 }));
  add(format, title, difficulty, {
    prompt, name, starter: prefix + starterBody[1], solution: prefix + solvedBody, tests
  });
}

coding('Debugging', 'Repair a stock total', 'Foundational',
  'Repair units_total so it returns the sum of all integer quantities, including negative adjustments. Return 0 for an empty list.',
  'units_total', ['quantities', '    total = 0\n    for quantity in quantities:\n        total = quantity\n    return total'],
  '    return sum(quantities)', [
    [[[5]], 5, 'A single item contributes its full quantity.'],
    [[[2, 4, -1]], 5, 'The running total must include earlier entries and the negative adjustment.'],
    [[[]], 0, 'An empty input contributes no units.']
  ]);
coding('Debugging', 'Repair member lookup', 'Intermediate',
  'Repair member_phone. Return the value for a member ID when present and None otherwise. Empty strings are valid saved values.',
  'member_phone', ['directory, member_id', '    return directory[member_id] or None'],
  '    return directory.get(member_id)', [
    [[{ A: '555-0101' }, 'A'], '555-0101', 'A present member returns the stored phone.'],
    [[{ A: '' }, 'A'], '', 'A stored empty string is distinct from a missing ID.'],
    [[{ A: '555-0101' }, 'B'], null, 'An absent member must return None without raising KeyError.']
  ]);
coding('Debugging', 'Preserve the first label', 'Intermediate',
  'Repair dedupe so it returns a list with each label once in first-seen order. Matching is case-sensitive.',
  'dedupe', ['labels', '    return sorted(set(labels))'],
  '    return list(dict.fromkeys(labels))', [
    [[['a', 'a', 'b']], ['a', 'b'], 'Repeated labels should appear once.'],
    [[['Z', 'B', 'Z', 'z', 'B']], ['Z', 'B', 'z'], 'Keep first-seen order and treat Z and z as distinct.'],
    [[[]], [], 'Return an empty list for an empty input.']
  ]);
coding('Debugging', 'Use the full batch', 'Intermediate',
  'Repair batches so it returns successive list slices of up to size items. Include the final partial batch. size is a positive integer.',
  'batches', ['items, size', '    return [items[i:i + size] for i in range(0, len(items) - size + 1, size)]'],
  '    return [items[i:i + size] for i in range(0, len(items), size)]', [
    [[[1, 2, 3, 4], 2], [[1, 2], [3, 4]], 'A full batch contains exactly size items.'],
    [[[1, 2, 3, 4, 5], 2], [[1, 2], [3, 4], [5]], 'Stop at the input length so the partial final batch is included.'],
    [[[1], 4], [[1]], 'A short nonempty input is itself one batch.'],
    [[[], 3], [], 'No batch should be returned for an empty list.']
  ]);

function repair(title, difficulty, prompt, starter, options, explanation) {
  add('Debugging', title, difficulty, { prompt, starter, options, correct: 0, explanation });
}
repair('Independent ticket tags', 'Advanced', 'Which replacement for the function keeps default lists independent while continuing to append to a caller-supplied list?',
  'def tag(ticket, tags=[]):\n    tags.append(ticket)\n    return tags',
  ['def tag(ticket, tags=None):\n    if tags is None:\n        tags = []\n    tags.append(ticket)\n    return tags',
   'def tag(ticket, tags=[]):\n    tags.append(ticket)\n    return tags.copy()',
   'def tag(ticket, tags=[]):\n    tags.clear()\n    tags.append(ticket)\n    return tags'],
  'A None sentinel creates a fresh default list per call while preserving an explicitly provided list.');
repair('Remove deprecated IDs', 'Intermediate', 'Which replacement removes every negative number, preserves order and keeps the original list object?',
  'for value in ids:\n    if value < 0:\n        ids.remove(value)',
  ['ids[:] = [value for value in ids if value >= 0]', 'ids = [value for value in ids if value >= 0]', 'ids[:] = [value for value in set(ids) if value >= 0]'],
  'Build a filtered list then assign it to the full slice. Rebinding ids would leave other references unchanged.');
repair('Decode a configuration port', 'Intermediate', 'Which change returns the default for malformed numeric text but lets missing configuration keys raise KeyError?',
  'def port(config):\n    try:\n        return int(config["port"])\n    except Exception:\n        return 8080',
  ['Catch ValueError only.', 'Catch KeyError only.', 'Catch RuntimeError only.'],
  'ValueError signals invalid numeric text. Allowing KeyError to propagate distinguishes a missing required key.');
repair('Capture an inspection status', 'Advanced', 'Which expression replaces lambda: code so each callback returns the code from its own loop iteration?',
  'callbacks = []\nfor code in ["WAIT", "PASS"]:\n    callbacks.append(lambda: code)\nprint(callbacks[0]())',
  ['lambda code=code: code', 'lambda: str(code)', 'lambda: code[:]'],
  'The default argument is evaluated as each callback is defined and binds that iteration’s value.');

function fn(title, difficulty, prompt, name, args, solution, cases) {
  coding('Function exercise', title, difficulty, prompt, name, [args, '    # Write your solution here.\n    pass'], solution, cases);
}

fn('Count valid parcel labels', 'Foundational',
  'Complete count_labels. A valid label starts with the case-sensitive prefix PK- and ends with exactly three ASCII digits. Return the valid label count.',
  'count_labels', 'labels', '    return sum(len(s) == 6 and s.startswith("PK-") and s[3:].isascii() and s[3:].isdigit() for s in labels)', [
    [[['PK-001', 'XX-070', 'PK-900']], 2, 'Count only strings with the PK- prefix and exactly three digits.'],
    [[['PK-', 'PK-12', 'PK-1234', 'PK-１２３', 'pk-123', 'PK-010']], 1, 'Check length, case and ASCII digits. Unicode digits alone are insufficient.'],
    [[[]], 0, 'An empty input has no valid labels.']
  ]);
fn('Summarize service records', 'Intermediate',
  'Complete totals_by_team. Each record contains team (string) and minutes (integer). Return a dictionary that sums minutes per team, including teams with total zero.',
  'totals_by_team', 'records', '    totals = {}\n    for record in records:\n        team = record["team"]\n        totals[team] = totals.get(team, 0) + record["minutes"]\n    return totals', [
    [[[{ team: 'Ops', minutes: 18 }, { team: 'QA', minutes: 5 }]], { Ops: 18, QA: 5 }, 'Each new team starts at zero.'],
    [[[{ team: 'QA', minutes: 20 }, { team: 'QA', minutes: -20 }, { team: 'Ops', minutes: 0 }]], { QA: 0, Ops: 0 }, 'Keep teams whose observations sum to zero and include zero-minute records.'],
    [[[]], {}, 'No records produce an empty dictionary.']
  ]);
fn('Total the CSV order lines', 'Advanced',
  'Complete csv_units. The CSV has sku and units columns, units are integers, and values follow normal CSV quoting rules. Return total units for the exact requested SKU.',
  'csv_units', 'csv_text, sku', '    import csv\n    from io import StringIO\n    return sum(int(row["units"]) for row in csv.DictReader(StringIO(csv_text)) if row["sku"] == sku)', [
    [['sku,units\nbolt,2\nbolt,3\ncap,1\n', 'bolt'], 5, 'Sum every matching row.'],
    [['sku,units\n"clip, large",7\nclip,100\n"clip, large",-2\n', 'clip, large'], 5, 'Use a CSV parser to handle the comma inside the quoted SKU.'],
    [['sku,units\ncap,3\n', 'clip'], 0, 'The total for an absent SKU is zero.']
  ]);
fn('Validate booking duration', 'Intermediate',
  'Complete parse_duration. Convert a string with int. Return the integer when it is between 1 and 120 inclusive. Return None for invalid or out-of-range input.',
  'parse_duration', 'text', '    try:\n        minutes = int(text)\n    except ValueError:\n        return None\n    return minutes if 1 <= minutes <= 120 else None', [
    [['45'], 45, 'A valid in-range integer is returned as a number.'],
    [[' 120 '], 120, 'int accepts surrounding whitespace and 120 is included.'],
    [['0'], null, 'Zero is outside the permitted range.'],
    [['3.5'], null, 'Fractional text cannot be converted with int.'],
    [['121'], null, 'Durations above 120 are invalid.']
  ]);
fn('Reconcile attendee rosters', 'Intermediate',
  'Complete missing_ids. Return the unique IDs in expected that are absent from checked_in. Output a list sorted in ascending lexicographic order.',
  'missing_ids', 'expected, checked_in', '    return sorted(set(expected) - set(checked_in))', [
    [[['C2', 'A1', 'B4'], ['C2']], ['A1', 'B4'], 'Only missing IDs belong in the sorted result.'],
    [[['B', 'B', 'A', 'C'], ['C', 'X', 'C']], ['A', 'B'], 'Collapse duplicates and ignore check-ins outside the expected roster.'],
    [[[], ['X']], [], 'There are no missing IDs if nobody is expected.']
  ]);
fn('Find the longest uptime streak', 'Advanced',
  'Complete longest_uptime. A true reading means up and false means down. Return the length of the longest contiguous run of true readings. Return 0 if there is no run.',
  'longest_uptime', 'readings', '    best = run = 0\n    for up in readings:\n        run = run + 1 if up else 0\n        best = max(best, run)\n    return best', [
    [[[true, false, true, true, false]], 2, 'An outage resets the current run.'],
    [[[false, true, true, true]], 3, 'A run that reaches the end still counts.'],
    [[[false, false]], 0, 'No true readings means the longest run is zero.'],
    [[[]], 0, 'An empty history contains no runs.']
  ]);
fn('Choose the earliest dispatch', 'Intermediate',
  'Complete next_dispatch. Each record has id and eta (integer). Return the ID with the smallest ETA, breaking ties by lexicographically smallest ID. Return None if empty.',
  'next_dispatch', 'records', '    if not records:\n        return None\n    return min(records, key=lambda row: (row["eta"], row["id"]))["id"]', [
    [[[{ id: 'P2', eta: 18 }, { id: 'P9', eta: 3 }]], 'P9', 'The smallest ETA takes priority.'],
    [[[{ id: 'Z3', eta: 4 }, { id: 'A2', eta: 4 }, { id: 'A1', eta: 8 }]], 'A2', 'Apply the ID tie-break only when ETAs are the same.'],
    [[[]], null, 'Return None for an empty schedule.']
  ]);
fn('Index active accounts', 'Intermediate',
  'Complete active_accounts. Return a dictionary from account ID to display name using only records whose active flag is true. For repeated active IDs the last active name wins.',
  'active_accounts', 'records', '    return {row["id"]: row["name"] for row in records if row["active"]}', [
    [[[{ id: 'q1', name: 'Mira', active: true }, { id: 'q2', name: 'Jules', active: false }]], { q1: 'Mira' }, 'Exclude inactive records.'],
    [[[{ id: 'q1', name: 'Mira', active: true }, { id: 'q1', name: 'Mai', active: true }, { id: 'q1', name: 'M.', active: false }]], { q1: 'Mai' }, 'The latest active row wins. A later inactive row is ignored.'],
    [[[]], {}, 'Return an empty mapping for an empty input.']
  ]);
fn('Split a warehouse row', 'Advanced',
  'Complete decode_row. Read a string in the form zone|count. Strip whitespace from both fields. Return [zone, count] where zone is nonempty and count is a nonnegative integer parsed by int. Return None for all invalid rows.',
  'decode_row', 'row', '    fields = [part.strip() for part in row.split("|")]\n    if len(fields) != 2 or not fields[0]:\n        return None\n    try:\n        count = int(fields[1])\n    except ValueError:\n        return None\n    return [fields[0], count] if count >= 0 else None', [
    [[' north | 7 '], ['north', 7], 'Strip whitespace and convert the count to an integer.'],
    [['north|2|x'], null, 'The row must have exactly two fields.'],
    [['  |4'], null, 'The stripped zone must contain at least one character.'],
    [['north|-8'], null, 'Negative counts are invalid.'],
    [['north|four'], null, 'Malformed counts must return None.'],
    [['north|0'], ['north', 0], 'Zero is a valid count.']
  ]);
fn('Group readings into alert bands', 'Advanced',
  'Complete band_counts. For integer readings, count values below low as below, values above high as above, and both boundaries as normal. Return all three keys. Assume low ≤ high.',
  'band_counts', 'readings, low, high', '    counts = {"below": 0, "normal": 0, "above": 0}\n    for reading in readings:\n        band = "below" if reading < low else "above" if reading > high else "normal"\n        counts[band] += 1\n    return counts', [
    [[[2, 5, 10, 14], 5, 10], { below: 1, normal: 2, above: 1 }, 'Both limit values are normal.'],
    [[[4, 5, 6], 5, 5], { below: 1, normal: 1, above: 1 }, 'When the limits coincide, the shared value is normal.'],
    [[[], 0, 8], { below: 0, normal: 0, above: 0 }, 'All bands must be present even when their counts are zero.']
  ]);

function edge(title, difficulty, prompt, starter, options, explanation) {
  add('Test-case challenge', title, difficulty, { prompt, starter, options, correct: 0, explanation });
}
edge('Reject an empty roster', 'Intermediate', 'The intended policy requires at least one attendee and all attendees confirmed. Which test exposes the missing nonempty condition?',
  'def ready(flags):\n    return all(flags)',
  ['ready([]) should be False', 'ready([True, True]) should be True', 'ready([True, False]) should be False'],
  'all([]) returns True. The intended policy explicitly requires an attendee.');
edge('Check the free-shipping boundary', 'Foundational', 'Orders of 500 or more qualify. Which input is the smallest value that exposes the error?',
  'def free_shipping(total):\n    return total > 500',
  ['500', '499', '501'], 'Exactly 500 qualifies, but the strict greater-than comparison excludes it.');
edge('Expose a shallow snapshot', 'Advanced', 'The snapshot must preserve record values when existing source dictionaries change. Which test reveals that the list copy shares records?',
  'def snapshot(rows):\n    return rows[:]',
  ['Snapshot [{"n": 1}], then set rows[0]["n"] = 2. The saved n should still be 1.',
   'Snapshot [{"n": 1}], then append another record. The saved length should still be 1.',
   'Snapshot [], then confirm the saved length is 0.'],
  'The list is copied, but its dictionary objects are shared. Mutating a dictionary changes both views.');
edge('Exercise a negative peak', 'Intermediate', 'The input contains at least one signed integer. Which test exposes the incorrect starting value?',
  'def peak(values):\n    largest = 0\n    for value in values:\n        largest = max(largest, value)\n    return largest',
  ['peak([-7, -2]) should be -2', 'peak([0, -2]) should be 0', 'peak([6, -2]) should be 6'],
  'Starting at zero forces zero for a batch containing only negative values.');

export const pythonQuestions = challenges;
