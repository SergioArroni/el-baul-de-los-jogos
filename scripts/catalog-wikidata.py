"""Builds src/content/catalog.json: about 1,000 well-known games from Wikidata's open data (CC0).

    python scripts/catalog-wikidata.py

There is no popularity ranking in open data, so "well-known" means how many Wikipedias have
an article about the game. Published games (the ones with a BoardGameGeek id) come first,
then the most widely known traditional ones. What Wikidata doesn't know stays empty.
"""
import csv, io, json, re, time, unicodedata, urllib.parse, urllib.request

KINDS = ['Q131436', 'Q142714', 'Q1272194', 'Q573573', 'Q1150710']  # board, card, dedicated-deck, German-style, tile games
QUERY = """SELECT ?g ?es ?en ?min ?max ?year ?bgg ?links ?mins WHERE {
  ?g wdt:P31 wd:%s ; wikibase:sitelinks ?links . %s
  OPTIONAL { ?g rdfs:label ?es FILTER(LANG(?es) = "es") }
  OPTIONAL { ?g rdfs:label ?en FILTER(LANG(?en) = "en") }
  OPTIONAL { ?g wdt:P1872 ?min }
  OPTIONAL { ?g wdt:P1873 ?max }
  OPTIONAL { ?g wdt:P577 ?date BIND(YEAR(?date) AS ?year) }
  OPTIONAL { ?g wdt:P2339 ?bgg }
  OPTIONAL { ?g wdt:P2047 ?mins }
}"""
# Widely known games, plus lesser-known ones that were at least published (they have a BGG id).
FILTERS = ['FILTER(?links >= 3)', '?g wdt:P2339 ?id . FILTER(?links >= 1 && ?links < 3)']


def ask(query):
    url = 'https://query.wikidata.org/sparql?' + urllib.parse.urlencode({'query': query})
    request = urllib.request.Request(url, headers={'Accept': 'text/csv', 'User-Agent': 'board-game-catalog-builder/1.0'})
    with urllib.request.urlopen(request, timeout=150) as response:
        return list(csv.DictReader(io.StringIO(response.read().decode('utf-8'))))


def number(text):
    try:
        return float(text)
    except ValueError:
        return None


games = {}
for kind in KINDS:
    for rule in FILTERS:
        for row in ask(QUERY % (kind, rule)):
            game = games.setdefault(row['g'], {'es': '', 'en': '', 'min': None, 'max': None, 'mins': None, 'year': None, 'bgg': None, 'links': 0})
            game['es'] = game['es'] or row['es']
            game['en'] = game['en'] or row['en']
            for key in ('min', 'max', 'mins'):
                if game[key] is None:
                    game[key] = number(row[key])
            if row['year'].lstrip('-').isdigit():
                game['year'] = min(game['year'] or 9999, int(row['year']))
            if row['bgg'].isdigit() and not game['bgg']:
                game['bgg'] = int(row['bgg'])
            game['links'] = max(game['links'], int(number(row['links']) or 0))
        time.sleep(3)

entries, seen = [], set()
for game in sorted(games.values(), key=lambda g: -g['links']):
    name = (game['es'] or game['en']).strip()
    key = unicodedata.normalize('NFD', name).encode('ascii', 'ignore').decode().lower()
    if not name or re.fullmatch(r'Q\d+', name) or key in seen:
        continue
    seen.add(key)
    entry = {'n': name[:1].upper() + name[1:]}
    if game['en'] and game['en'].strip() != name:
        entry['a'] = game['en'].strip()
    low, high = game['min'], game['max']
    if low and 0 < low <= 100:
        low = int(low)
        high = int(high) if high and low <= high <= 100 else None
        entry['p'] = f'{low}–{high}' if high and high != low else str(low) if high else f'{low}+'
    if game['mins'] and 1 <= game['mins'] <= 1440:
        entry['m'] = int(game['mins'])
    if game['year'] and game['year'] > 0:
        entry['y'] = game['year']
    if game['bgg']:
        entry['b'] = game['bgg']
    entries.append(entry)

catalog = [e for e in entries if 'b' in e][:900] + [e for e in entries if 'b' not in e][:100]
catalog.sort(key=lambda e: e['n'].lower())
with open('src/content/catalog.json', 'w', encoding='utf-8') as file:
    json.dump(catalog, file, ensure_ascii=False, separators=(',', ':'))
print(len(catalog), 'games;', sum('p' in e for e in catalog), 'with players;', sum('m' in e for e in catalog), 'with minutes')
