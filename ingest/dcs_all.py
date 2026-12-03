"""Import every DCS text as its own pack.

  python3 ingest/dcs_all.py path/to/dcs/conllu/files [--only Mahābhārata,Manusmṛti]

Texts already in the library from a better source (with English) are skipped (SKIP). The group of a
text comes from GROUPS (first matching pattern wins).
"""
import argparse
import re
import sys
import unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from indic_transliteration import sanscript  # noqa: E402
from indic_transliteration.sanscript import transliterate  # noqa: E402
from pack import write_pack  # noqa: E402
from readers.dcs import read_dcs  # noqa: E402

LICENCE = 'CC BY 4.0 — Digital Corpus of Sanskrit, Oliver Hellwig 2010–2024'
URL = 'https://github.com/OliverHellwig/sanskrit'

# Already in the library from Wikisource / Visvarupa, with English.
SKIP = {'Rāmāyaṇa', 'Devīmāhātmya', 'Aṣṭāvakragīta', 'Yogasūtra', 'Aitareyopaniṣad', 'Bṛhadāraṇyakopaniṣad',
        'Chāndogyopaniṣad', 'Kaṭhopaniṣad', 'Kauṣītakyupaniṣad', 'Muṇḍakopaniṣad', 'Taittirīyopaniṣad',
        'Śvetāśvataropaniṣad', 'Spandakārikā', 'Śivasūtra', 'Ṛgveda', 'Atharvaveda (Śaunaka)',
        'Vājasaneyisaṃhitā (Mādhyandina)'}

GROUPS = [
    (r'^(Rasikasaṃjīvanī|Rasikapriyā|Kumārasaṃbhava)$', 'Kavya & Katha'),
    (r'^Jaiminīya-Upaniṣad-Brāhmaṇa$', 'Brahmana & Aranyaka'),
    (r'^(Mahābhārata|Harivaṃśa|Bhāratamañjarī)$', 'Itihasa'),
    (r'purāṇa|Purāṇa|māhātmya', 'Purana'),
    (r'paniṣa', 'Upanishad'),
    (r'(saṃhitā \(|Atharvaveda|Ṛgveda|Taittirīyasaṃhitā|Maitrāyaṇīsaṃhitā|Kāṭhakasaṃhitā|khilāni)', 'Veda'),
    (r'(brāhmaṇa|Brāhmaṇa|āraṇyaka|Āraṇyaka)', 'Brahmana & Aranyaka'),
    (r'(gṛhyasūtra|śrautasūtra|Vaitānasūtra|Kauśikasūtra|prāyaścitt|pariśiṣṭa|Ṛgvidhāna|kalpasūtra)', 'Kalpa Sutra'),
    (r'(dharmasūtra|smṛti|Smṛti|dharmasaṃhitā|Gṛhastharatnākara|Manusmṛti)', 'Dharmashastra'),
    (r'(Caraka|Suśruta|Aṣṭāṅga|nighaṇṭu|Nighaṇṭu|^Ras|rasa|Abhinavacintāmaṇi|Rasendra|Bhāvaprakāśa|Ānandakanda|Śārṅgadhara|'
     r'Āyurveda|Ayurveda|Nāḍīparīkṣā|Yogaratnākara|Indu \(ad|Sarvāṅgasundarā|Nibandhasaṃgraha|Mugdhāvabodhinī|'
     r'Padārthacandrikā|Ratnadīpikā|Ratnaṭīkā|Agastīyaratna|Maṇimāhātmya)', 'Ayurveda & Rasashastra'),
    (r'(tantra|Tantra|āgama|Tantrāloka|Tantrasāra|Vātūlanātha|Śāktavijñāna|Mātṛkābheda|Pāśupata|Pañcārtha|'
     r'Gaṇakārikā|Bhairavastava|Mṛgendra|Janmamaraṇa|Śivasūtravārtika|Spandakārikānirṇaya|Saṃvitsiddhi|Haribhaktivilāsa|Kṛṣṇāmṛta)', 'Tantra & Agama'),
    (r'(Yoga|Haṭha|Gheraṇḍa|Gorakṣa|Amaraugha|Tattvavaiśāradī|Rājamārtaṇḍa)', 'Yoga'),
    (r'(Nyāya|Vaiśeṣika|Sāṃkhya|Mīmāṃsā|Tarkasaṃgraha|Sarvadarśana|Viṃśatikā|Mūlamadhyamak|Prasannapadā|'
     r'Abhidharma|Sphuṭārth|Acintyastava|Gūḍhārthadīpikā)', 'Darshana'),
    (r'(Lalitavistara|Laṅkāvatāra|Saddharma|Aṣṭasāhasrikā|Divyāvadāna|Avadāna|Bodhicaryā|Śikṣāsamuccaya|'
     r'Buddhacarita|Saundarānanda|Saṅghabheda|Bhadrabāhu)', 'Bauddha & Jaina'),
    (r'(Aṣṭādhyāyī|Kāśikā|Nirukta|kośa|Kośa|Abhidhāna|Trikāṇḍa|nāmamālā|Nighaṇṭuśeṣa|vedāṅga|Sūryasiddhānta|'
     r'Ṭikanika)', 'Vyakarana & Jyotisha'),
    (r'(Arthaśāstra|Kāmasūtra|Nāṭyaśāstra|Dhanurveda|Kṛṣiparāśara|Śyainika|Smaradīpikā|Rasikapriyā|Kāvyādarśa|'
     r'Kāvyālaṃkāra|Rasikasaṃjīvanī|Kādambarīsvīkaraṇa|Narmamālā)', 'Shastra'),
]


def group_of(name: str) -> str:
    name = unicodedata.normalize('NFC', name)
    for pat, g in GROUPS:
        if re.search(unicodedata.normalize('NFC', pat), name):
            return g
    return 'Kavya & Katha'


def slug(name: str) -> str:
    s = unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('files_dir', type=Path)
    ap.add_argument('--only', default='')
    a = ap.parse_args()
    only = {x.strip() for x in a.only.split(',') if x.strip()}
    total = 0
    for d in sorted(p for p in a.files_dir.iterdir() if p.is_dir()):
        name = d.name
        if name in SKIP or (only and name not in only):
            continue
        verses, _ = read_dcs(d)
        if not verses:
            print(f'EMPTY {name}')
            continue
        meta = {'id': slug(name), 'title': name, 'group': group_of(name), 'format': 'dcs',
                'title_dev': transliterate(name, sanscript.IAST, sanscript.DEVANAGARI),
                'note': 'Chapters as annotated in the Digital Corpus of Sanskrit; some texts are a selection.',
                'source': {'title': 'Digital Corpus of Sanskrit', 'url': URL, 'licence': LICENCE}}
        write_pack(meta, verses)
        total += len(verses)
        print(f'{len(verses):>7}  {meta["group"]:<24} {meta["id"]}')
    print(f'TOTAL {total}')


if __name__ == '__main__':
    main()
