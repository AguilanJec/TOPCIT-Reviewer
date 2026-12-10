const java = [
  ['Whole-number allocation','5 / 2','2','Both operands are int values, so division discards the fractional part.'],
  ['Promote before dividing','5 / 2.0','2.5','The double operand promotes the other operand and preserves the fraction.'],
  ['Overflow a signed counter','Integer.MAX_VALUE + 1','-2147483648','An int wraps at 32 bits, so incrementing the maximum value produces the minimum.'],
  ['Concatenate an audit label','"ID-" + 3 + 4','ID-34','Addition is left-associative. Each step concatenates once its left operand is a String.'],
  ['Sum before concatenating','3 + 4 + "ms"','7ms','The first two operands are numeric, so they add before the string concatenation.'],
  ['Measure supplementary characters','"A😀".length()','3','String.length counts UTF-16 code units. The emoji uses two and A uses one.'],
  ['Compare constructed names','new String("Ana") == new String("Ana")','false','The two allocations produce distinct objects. The == operator compares references here.'],
  ['Compare label contents','new String("Gate").equals("Gate")','true','String.equals compares the characters in the two strings.'],
  ['Read a ticket segment','"REQ-4281".substring(4, 7)','428','The start index is inclusive and the end index is exclusive.'],
  ['Count separators with a trailing field','"A,B,".split(",", -1).length','3','The negative limit preserves the empty field after the final comma.'],
  ['Compound assignment to a byte','byte b = 120; b += 10;\nSystem.out.println(b);','-126','Compound assignment narrows back to byte. The result 130 wraps to -126.'],
  ['Incremented index and returned value','int i = 4; int first = i++; int second = ++i;\nSystem.out.println(first + ":" + second + ":" + i);','4:6:6','Post-increment yields the old value. Pre-increment yields the incremented value.'],
  ['Repoint an array alias','int[] scores = {1, 2}; int[] copy = scores; copy[0] = 9; copy = new int[]{7};\nSystem.out.println(scores[0]);','9','The first assignment creates an alias. The later reassignment changes only the alias variable.'],
  ['Copy an array range','int[] cells = {4, 8, 15}; int[] span = java.util.Arrays.copyOfRange(cells, 1, 4);\nSystem.out.println(java.util.Arrays.toString(span));','[8, 15, 0]','The end index is exclusive. copyOfRange pads beyond the source length with zeros.'],
  ['Read a fixed-size list update','var values = java.util.Arrays.asList("low", "mid"); values.set(0, "high");\nSystem.out.println(values.get(0));','high','The list supports replacing an existing element with set.'],
  ['Preserve distinct scan order','var ids = new java.util.LinkedHashSet<>(java.util.List.of(9, 3, 9, 4));\nSystem.out.println(ids);','[9, 3, 4]','LinkedHashSet removes duplicates while preserving insertion order.'],
  ['Poll a prioritized queue','var queue = new java.util.PriorityQueue<>(java.util.List.of(6, 1, 3));\nSystem.out.println(queue.poll() + ":" + queue.size());','1:2','The natural ordering puts the smallest value at the head. poll removes it.'],
  ['Replace a map value','var map = new java.util.HashMap<String, Integer>(); map.put("a", 3); int old = map.put("a", 7);\nSystem.out.println(old + ":" + map.size());','3:1','put returns the previous value and updates the existing entry.'],
  ['Merge per-depot readings','var map = new java.util.HashMap<String, Integer>(); map.merge("e", 2, Integer::sum); map.merge("e", 5, Integer::sum);\nSystem.out.println(map.get("e"));','7','The first merge inserts 2. The second combines it with 5.'],
  ['Choose the literal overload','class Meter { String probe(long n) {return "long";} String probe(Integer n) {return "boxed";} }\nSystem.out.println(new Meter().probe(2));','long','Overload resolution considers widening from int to long before boxing int to Integer.'],
  ['Dispatch a report renderer','class Report { String render() {return "draft";} }\nclass Published extends Report { @Override String render() {return "live";} }\nReport r = new Published();\nSystem.out.println(r.render());','live','Virtual dispatch selects the overridden instance method from the runtime object.'],
  ['Resolve a shadowed field','class Box { int size = 5; int adjust(int size) { return this.size + size; } }\nSystem.out.println(new Box().adjust(3));','8','this.size refers to the field, while size refers to the parameter.'],
  ['Allocate distinct objects','record Entry(String code, int count) {}\nSystem.out.println(new Entry("S", 4).equals(new Entry("S", 4)));','true','The generated record equality uses the component values.'],
  ['Continue from inside a loop','int total = 0;\nfor (int i = 1; i <= 5; i++) { if (i % 2 == 0) continue; total += i; }\nSystem.out.println(total);','9','Only the odd values 1, 3 and 5 reach the addition.'],
  ['Leave a nested loop by label','int count = 0;\nouter: for (int i = 0; i < 3; i++) {\n    for (int j = 0; j < 3; j++) { if (i + j == 2) break outer; count++; }\n}\nSystem.out.println(count);','2','The labeled break exits the outer loop at i = 0 and j = 2 after two increments.'],
  ['Read catch and finally order','try { Integer.parseInt("x"); }\ncatch (NumberFormatException e) { System.out.print("catch "); }\nfinally { System.out.println("close"); }','catch close','The exception enters the matching catch, followed by finally.'],
  ['Skip a risky operand','int n = 0;\nSystem.out.println(n != 0 && 12 / n > 1);','false','The left operand is false, so division is skipped.'],
  ['Filter a stream before reduction','int result = java.util.stream.IntStream.of(1, 4, 5, 8).filter(n -> n % 2 == 0).map(n -> n / 2).sum();\nSystem.out.println(result);','6','Only 4 and 8 remain. Halving and adding gives 2 + 4.'],
  ['Keep an explicit zero fallback','java.util.Optional.of(0).orElse(9)','0','Optional treats zero as a present value.'],
  ['Sort priority and then owner','record Task(int priority, String owner) {}\nvar queue = new java.util.ArrayList<>(java.util.List.of(new Task(2, "A"), new Task(1, "Z"), new Task(1, "B")));\nqueue.sort(java.util.Comparator.comparingInt(Task::priority).thenComparing(Task::owner));\nSystem.out.println(queue.get(0).owner());','B','Priority 1 sorts first, with owner B preceding Z.']
];

const js = [
  ['Preserve a stored zero','const saved = 0;\nconsole.log(saved ?? 10, saved || 10);','0 10','Nullish coalescing only falls back for null or undefined. Logical OR uses truthiness.'],
  ['Add API string values','const row = { units: "12" };\nconsole.log(row.units + 3, Number(row.units) + 3);','123 15','String addition concatenates. Number converts the field before numeric addition.'],
  ['Update a nested spread copy','const source = [{ done: false }];\nconst display = [...source];\ndisplay[0].done = true;\nconsole.log(source[0].done);','true','The spread creates a new array but both arrays contain the same object reference.'],
  ['Rank numeric codes','const codes = [2, 19, 4];\nconsole.log(codes.sort().join(","));','19,2,4','Default array sorting compares string representations in lexicographic order.'],
  ['Default a destructured field','const { a = 5, b = 9 } = { a: null, b: undefined };\nconsole.log(a, b);','null 9','A destructuring default applies to undefined. The explicit null remains.'],
  ['Convert and filter record values','const numbers = ["4", "x", "6"].map(Number);\nconsole.log(numbers.filter(Number.isFinite).reduce((a, b) => a + b, 0));','10','x becomes NaN and is filtered out. The remaining numbers sum to 10.'],
  ['Inspect equality coercion','console.log("3" == 3, "3" === 3);','true false','Loose equality coerces the string. Strict equality requires matching types.'],
  ['Keep one closure per loop','const callbacks = [];\nfor (let i = 0; i < 3; i++) callbacks.push(() => i);\nconsole.log(callbacks.map(fn => fn()).join(","));','0,1,2','Each let iteration creates its own binding for the callback.'],
  ['Trace a promise microtask','console.log("start");\nPromise.resolve().then(() => console.log("loaded"));\nconsole.log("queued");','start\nqueued\nloaded','Promise handlers run in the microtask queue after synchronous statements finish.'],
  ['Skip a missing nested reading','const record = { rack: null };\nconsole.log(record.rack?.temperature ?? "unknown");','unknown','The optional chain produces undefined for a null rack, so the fallback is used.']
];

function pack(rows, language, prefix) {
  return rows.map(([title, source, answer, explanation], i) => {
    const starter = language === 'Java' && !source.includes('\n') ? 'System.out.println(' + source + ');' : source;
    return {
      id: prefix + '-' + String(i + 1).padStart(2, '0'),
      module: 'software', language, format: 'Output prediction',
      difficulty: i < 9 ? 'Foundational' : i > 18 || title.includes('microtask') ? 'Advanced' : 'Intermediate',
      title, starter, answers: [answer], explanation, exact: true,
      prompt: 'Predict the exact console output.' + (language === 'Java' ? ' Assume this snippet runs in main on Java 17 or newer.' : ' Enter space-separated console arguments on the same line.')
    };
  });
}

export const languageQuestions = [...pack(java, 'Java', 'java'), ...pack(js, 'JavaScript', 'js')];
