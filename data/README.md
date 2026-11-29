# Словарь игры

Файл `words.json` собирается из открытых таблиц уровней UniPanda для программы HSK, опубликованной в ноябре 2025 года. В набор входят новые словарные единицы каждого уровня: HSK 1 — 300, HSK 2 — 200, HSK 3 — 500, HSK 4 — 1 000, HSK 5 — 1 600, HSK 6 — 1 800, HSK 7–9 — 5 600.

Написание и пиньинь сверяются с официальной программой. Русские значения подготовлены UniPanda на основе CC-CEDICT и сокращены для учебного формата.

Источники:

- https://unipanda.ru/learn/hsk/words/
- https://unipanda.ru/data/hsk-vocabulary/README.txt
- https://www.mdbg.net/chinese/dictionary?page=cedict

Исходные CSV-файлы, использованные для сборки `words.json`:

- HSK 1: https://unipanda.ru/data/hsk-vocabulary/hsk-1.6bc0076a25ea.csv
- HSK 2: https://unipanda.ru/data/hsk-vocabulary/hsk-2.868a3a521b7f.csv
- HSK 3: https://unipanda.ru/data/hsk-vocabulary/hsk-3.b967ba6252c0.csv
- HSK 4: https://unipanda.ru/data/hsk-vocabulary/hsk-4.5df0bcf1d856.csv
- HSK 5: https://unipanda.ru/data/hsk-vocabulary/hsk-5.6915ec76c0b2.csv
- HSK 6: https://unipanda.ru/data/hsk-vocabulary/hsk-6.2810eceab04d.csv
- HSK 7–9: https://unipanda.ru/data/hsk-vocabulary/hsk-7-9.bc1511cd539e.csv

Для повторной сборки сохраните файлы с именами `hsk-1.csv` … `hsk-7-9.csv` в `data/source/` и выполните `python3 scripts/build_data.py`.

Словарные данные UniPanda распространяются по Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0): https://creativecommons.org/licenses/by-sa/4.0/ . При распространении этой подборки сохраняйте атрибуцию и ту же лицензию. Код и оформление игры в эту лицензию не входят.
