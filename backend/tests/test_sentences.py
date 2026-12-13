"""The sentences this backend writes, against the list the page translates them by.

The API answers in English whoever is reading. A Chinese page recognises each
sentence by its fixed words (frontend/src/sentences.js), and one it does not
recognise shows in English. That is the right thing for a reader to see and it
fails nothing, so both directions are checked here: a template that no Python
string matches any more, and a sentence in the Python that has no template.

Read out of the source with `ast` rather than by calling the endpoints. Most of
these are refusals, and no set of fixtures reaches them all.
"""
from __future__ import annotations

import ast
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

# Every module with text that can reach a page.
MODULES = ("financial_models", "comps", "scoring", "forensics", "dividends", "statements",
           "main", "data_provider", "ai_client")

# Sentences no page shows, by how they begin. Adding one here is a claim that a
# reader cannot meet it.
NOT_SHOWN = (
    # refusals to a request the interface never sends
    "No intrinsic model applies to a", ". A discounted cash flow does", ". Neither this nor",
    "{} is not an input to the", "kind must be one of", "a trendline needs both endpoints",
    "Give a level or a drawing_id",
    "demo mode carries one captured series", "the demo's captured data has no dividend history",
    # to the local model, not to the reader
    "You are", "Analyze {}.", "## ",
)


def _norm(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def _python_strings(path: Path) -> set[str]:
    """Every string in a module that is not a docstring, each value as `{}`."""
    tree = ast.parse(path.read_text(encoding="utf-8"))
    skip = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant):
            skip.add(id(node.value))
        if isinstance(node, ast.JoinedStr):
            skip.update(id(part) for part in node.values if isinstance(part, ast.Constant))
    out = set()
    for node in ast.walk(tree):
        if id(node) in skip:
            continue
        if isinstance(node, ast.JoinedStr):
            out.add(_norm("".join(part.value if isinstance(part, ast.Constant) else "{}"
                                  for part in node.values)))
        elif isinstance(node, ast.Constant) and isinstance(node.value, str):
            out.add(_norm(node.value))
    return out


def _is_sentence(text: str) -> bool:
    """Three words in lower case. Not a key, a statement row, a URL or a short word."""
    return len(re.findall(r"(?:^|\s)[a-z][a-z'-]*(?=[\s.,;:)]|$)", text)) >= 3


def _listed(name: str) -> set[str]:
    source = (ROOT / "frontend" / "src" / name).read_text(encoding="utf-8")
    calls = re.findall(r"""msg\((?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")\)""", source)
    return {_norm(re.sub(r"\{\w+\}", "{}", re.sub(r"\\(.)", r"\1", a or b))) for a, b in calls}


def test_every_template_is_still_a_sentence_the_backend_writes():
    written = set().union(*(_python_strings(ROOT / "backend" / f"{m}.py") for m in MODULES))
    templates = _listed("sentences.js")
    assert len(templates) > 80
    assert sorted(templates - written) == []


def test_every_sentence_the_backend_writes_has_a_template():
    """Reword a sentence, or add one, and this is what says the page needs it too.

    `names.js` holds the shorter ones that stand in a list of words.
    """
    known = _listed("sentences.js") | _listed("names.js")
    missing = {}
    for module in MODULES:
        for text in _python_strings(ROOT / "backend" / f"{module}.py"):
            if _is_sentence(text) and text not in known and not text.startswith(NOT_SHOWN) \
                    and not text.startswith("+ dividend growth"):
                missing.setdefault(module, []).append(text)
    assert missing == {}


def test_the_list_of_what_no_page_shows_has_nothing_stale_in_it():
    written = set().union(*(_python_strings(ROOT / "backend" / f"{m}.py") for m in MODULES))
    assert [s for s in NOT_SHOWN if not any(w.startswith(s.strip()) for w in written)] == []
