"""Script detection + Devanagari/IAST normalisation for every verse."""
import re
from indic_transliteration import sanscript
from indic_transliteration.sanscript import transliterate

DEV = re.compile(r'[ऀ-ॿ]')
IAST_MARK = re.compile(r'[āīūṛṝḷṃḥñṅṇṭḍśṣĀĪŪṚŚṢṬḌṆ]')
ITRANS_MARK = re.compile(r'(\^i|R\^|~N|~n|sh|Sh|aa|ii|uu|\.N|\.h|[AIUMH]\b|[a-z][A-Z])')


def detect(text: str) -> str:
    """Return 'dev', 'iast', 'itrans' or 'unknown' for a block of text."""
    sample = text[:5000]
    if len(DEV.findall(sample)) > 20:
        return 'dev'
    if len(IAST_MARK.findall(sample)) > 10:
        return 'iast'
    if len(ITRANS_MARK.findall(sample)) > 10:
        return 'itrans'
    return 'unknown'


def clean_itrans(s: str) -> str:
    # public e-text escapes hyphens and commas: \- \,  ; accent marks \` \'
    s = s.replace('\\-', '-').replace('\\,', ',').replace('\\`', '').replace("\\'", '')
    return s.replace('\\', '')


def to_pair(text: str, script: str) -> tuple[str, str]:
    """Return (devanagari, iast) for a verse in the given script."""
    text = text.strip()
    if script == 'dev':
        return text, transliterate(text, sanscript.DEVANAGARI, sanscript.IAST)
    if script == 'iast':
        return transliterate(text, sanscript.IAST, sanscript.DEVANAGARI), text
    if script == 'itrans':
        t = clean_itrans(text)
        dev = transliterate(t, sanscript.ITRANS, sanscript.DEVANAGARI)
        return dev, transliterate(dev, sanscript.DEVANAGARI, sanscript.IAST)
    return text, text
