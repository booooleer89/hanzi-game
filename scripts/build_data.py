#!/usr/bin/env python3
"""Compile the seven HSK CSV exports into the compact game dictionary."""

import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "data" / "source"
OUTPUT = ROOT / "data" / "words.json"
COUNTS = {"1": 300, "2": 200, "3": 500, "4": 1000, "5": 1600, "6": 1800, "7-9": 5600}
ALIASES = {
    "id": ("id", "source_id", "entry_id", "number", "№", "номер"),
    "level": ("level", "hsk_level", "hsk", "уровень", "уровень hsk"),
    "hanzi": ("hanzi", "word", "chinese", "simplified", "entry", "汉字", "слово", "иероглифы"),
    "pinyin": ("pinyin", "pronunciation", "reading", "拼音", "пиньинь"),
    "translation": ("translation", "russian", "ru", "meaning", "gloss", "俄语", "перевод", "значение", "русское значение"),
}


def key(value):
    return re.sub(r"[\s_\-]+", "", value.lstrip("\ufeff").strip().lower())


def value_from(row, aliases):
    normalized = {key(column): (value or "").strip() for column, value in row.items()}
    for alias in aliases:
        value = normalized.get(key(alias), "")
        if value:
            return value
    return ""


def main():
    words = []
    for level, expected in COUNTS.items():
        path = SOURCE / ("hsk-" + level + ".csv")
        if not path.exists():
            raise SystemExit("Missing source file: " + str(path))
        with path.open("r", encoding="utf-8-sig", newline="") as stream:
            rows = list(csv.DictReader(stream))
        if len(rows) != expected:
            raise SystemExit(f"{path.name}: expected {expected} entries, got {len(rows)}")
        for index, row in enumerate(rows, start=1):
            item = {
                "id": value_from(row, ALIASES["id"]) or f"{level}-{index}",
                "level": level,
                "hanzi": value_from(row, ALIASES["hanzi"]),
                "pinyin": value_from(row, ALIASES["pinyin"]),
                "translation": value_from(row, ALIASES["translation"]),
            }
            if not all(item[field] for field in ("hanzi", "pinyin", "translation")):
                raise SystemExit(f"{path.name}: missing word, pinyin or Russian meaning at row {index + 1}")
            words.append(item)

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(words, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Wrote {len(words)} HSK entries to {OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
