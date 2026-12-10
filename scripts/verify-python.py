import contextlib
import io
import itertools
import json
import sys

blank_outputs = [
    "mira", "PHX", "['B2', 'B3', 'B4']", "0", "{'C14'}",
    "1 cover.png\n2 bio.txt", "0", "open\nopen", "bolts",
    "[('Q4', 5), ('Q2', 12)]",
]

def run(source):
    capture = io.StringIO()
    with contextlib.redirect_stdout(capture):
        exec(compile(source, "<key>", "exec"), {})
    return capture.getvalue().removesuffix("\n")

def check_choices(by_id):
    # Execute the described repair or edge case against the displayed program.
    shared = by_id["py-23"]["starter"]
    assert run(shared + '\nprint(tag("x").copy(), tag("y"))') == "['x'] ['x', 'y']"
    repaired = 'def tag(ticket, tags=None):\n    if tags is None:\n        tags=[]\n    tags.append(ticket)\n    return tags'
    assert run(repaired + '\ncustom=[]\nprint(tag("x"), tag("y"), tag("z", custom) is custom)') == "['x'] ['y'] True"
    remove_ids = by_id["py-24"]["starter"]
    assert run('ids=[-1,-2,4]\n' + remove_ids + '\nprint(ids)') == '[-2, 4]'
    assert run('ids=[-1,-2,4,4]\nalias=ids\nids[:] = [value for value in ids if value >= 0]\nprint(alias is ids, alias)') == 'True [4, 4]'
    port = by_id["py-25"]["starter"]
    assert run(port + '\nprint(port({}), port({"port":"x"}))') == '8080 8080'
    namespace = {}
    exec(port.replace('except Exception:', 'except ValueError:'), namespace)
    assert namespace["port"]({"port": "x"}) == 8080
    try:
        namespace["port"]({})
    except KeyError:
        pass
    else:
        raise AssertionError("Missing port must raise KeyError")
    callbacks = by_id["py-26"]["starter"]
    assert run(callbacks) == 'PASS'
    assert run(callbacks.replace('lambda: code', 'lambda code=code: code')) == 'WAIT'
    for suffix, expression, observed in [
        (37, 'print(ready([]))', 'True'),
        (38, 'print(free_shipping(500))', 'False'),
        (39, 'rows=[{"n":1}]\nsaved=snapshot(rows)\nrows[0]["n"]=2\nprint(saved[0]["n"])', '2'),
        (40, 'print(peak([-7,-2]))', '0'),
    ]:
        assert run(by_id[f"py-{suffix:02}"]["starter"] + "\n" + expression) == observed

items = json.load(sys.stdin)
for item in items:
    if item.get("fields"):
        for substitutions in itertools.product(*(field[0] for field in item["fields"])):
            source = item["starter"]
            for i, value in enumerate(substitutions, 1):
                source = source.replace("{{" + str(i) + "}}", value)
            assert run(source) == blank_outputs[int(item["id"][3:]) - 1], item["id"]
    if item.get("answers"):
        assert run(item["starter"]) == item["answers"][0], item["id"]
    if item.get("tests"):
        assert any(test["sample"] for test in item["tests"]), item["id"]
        assert any(not test["sample"] for test in item["tests"]), item["id"]
        for test in item["tests"]:
            namespace = {}
            exec(compile(item["solution"], "<solution>", "exec"), namespace)
            actual = namespace[item["name"]](*test["args"])
            assert type(actual) is type(test["expected"]) and actual == test["expected"], (item["id"], test)
check_choices({item["id"]: item for item in items})
