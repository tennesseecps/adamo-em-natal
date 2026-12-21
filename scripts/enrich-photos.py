import argparse
import copy
import csv
import hashlib
import html
import io
import json
import os
import re
import sys
import time
import unicodedata
from pathlib import Path
from urllib.parse import urlencode, urlparse
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "frontend" / "public"
CATALOG = PUBLIC / "data" / "catalog.json"
MEDIA = PUBLIC / "images" / "activities"
CACHE = Path(os.environ["LOCALAPPDATA"]) / "AdamoPhotoCache"
API = "https://commons.wikimedia.org/w/api.php"

USER_AGENT = (
    "AdamoNatalPhotoTool/1.0 "
    "(https://github.com/tennesseecps/adamo-em-natal)"
)

LICENSES = {
    "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
    "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/",
    "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
    "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
    "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
    "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
    "CC0": "https://creativecommons.org/publicdomain/zero/1.0/",
    "CC0 1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
}

PILOT_QUERIES = {
    "buzios": "Praia de Buzios Nisia Floresta Rio Grande do Norte",
    "camurupim": "Praia de Camurupim Rio Grande do Norte",
    "cotovelo": "Praia de Cotovelo Parnamirim",
    "genipabu": "Genipabu Rio Grande do Norte praia",
    "jacuma": "Praia de Jacuma Ceara Mirim Rio Grande do Norte",
    "maracajau": "Maracajau Maxaranguape praia",
    "perobas": "Perobas Rio do Fogo Rio Grande do Norte",
    "pipa": "Praia da Pipa Tibau do Sul",
    "pirangi": "Praia de Pirangi Rio Grande do Norte",
    "pitangui": "Praia de Pitangui Extremoz",
    "ponta negra": "Ponta Negra Natal praia Morro do Careca",
    "praia do forte": "Praia do Forte Natal Rio Grande do Norte",
    "tourinhos": "Praia de Tourinhos Sao Miguel do Gostoso",
    "tabatinga": "Praia de Tabatinga Nisia Floresta",
}

Image.MAX_IMAGE_PIXELS = 40_000_000


def normalize(value):
    value = unicodedata.normalize("NFKD", value or "")
    value = "".join(c for c in value if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", " ", value.lower()).strip()


def clean(value):
    return html.unescape(re.sub(r"<[^>]*>", "", value or "")).strip()


def digest(value):
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_suffix(path.suffix + ".tmp")
    temp.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    temp.replace(path)


def fetch(url, limit=15_000_000):
    host = urlparse(url).hostname

    if urlparse(url).scheme != "https" or host not in {
        "commons.wikimedia.org", "upload.wikimedia.org"
    }:
        raise ValueError("Origem de download nao permitida")

    for attempt in range(3):
        time.sleep(1.0)

        try:
            req = Request(url, headers={"User-Agent": USER_AGENT})

            with urlopen(req, timeout=40) as response:
                final = urlparse(response.geturl())

                if final.scheme != "https" or final.hostname not in {
                    "commons.wikimedia.org", "upload.wikimedia.org"
                }:
                    raise ValueError("Redirecionamento nao permitido")

                data = response.read(limit + 1)

                if len(data) > limit:
                    raise ValueError("Arquivo acima do limite")

                return data

        except HTTPError as exc:
            if exc.code not in {429, 500, 502, 503, 504}:
                raise

            if attempt == 2:
                raise

            retry = exc.headers.get("Retry-After", "")
            delay = int(retry) if retry.isdigit() else 10 * (attempt + 1)
            time.sleep(min(delay, 120))

        except (URLError, TimeoutError):
            if attempt == 2:
                raise

            time.sleep(5 * (attempt + 1))


def api(params, refresh=False):
    params = {
        **params,
        "format": "json",
        "formatversion": "2",
        "maxlag": "5",
    }

    url = API + "?" + urlencode(params)
    path = CACHE / "api" / (digest(url) + ".json")

    def has_results(result):
        query = result.get("query", {})
        return any(
            query.get(key)
            for key in ("pages", "categorymembers", "search")
        )

    # E04.3A.2 CACHE RECOVERY
    if os.environ.get("ADAMO_CACHE_ONLY") == "1":
        if refresh:
            raise RuntimeError("Refresh proibido no modo cache")

        if not path.exists():
            return {"query": {}}

        result = read_json(path)

        if "error" in result:
            return {"query": {}}

        return result

    if not refresh and path.exists():
        try:
            cached = read_json(path)
            age = time.time() - path.stat().st_mtime

            if age < 7 * 86400 and has_results(cached):
                return cached

            if not has_results(cached):
                print("CACHE VAZIO IGNORADO", flush=True)

        except (OSError, ValueError):
            pass

    transient = {
        "cirrussearch-too-busy-error",
        "cirrussearch-backend-error",
        "maxlag",
        "readonly",
        "ratelimited",
    }

    for attempt in range(4):
        result = json.loads(fetch(url))

        error = result.get("error")

        if not error:
            if has_results(result):
                write_json(path, result)
            elif path.exists():
                path.unlink()

            return result

        code = error.get("code", "unknown")

        if code not in transient or attempt == 3:
            raise RuntimeError(str(error))

        delay = (5, 15, 30)[attempt]

        print(
            f"API TEMPORARIAMENTE INDISPONIVEL: {code}; "
            f"nova tentativa em {delay}s",
            flush=True,
        )

        time.sleep(delay)



# E04.3B BATCH PROFILES
# Profiles use catalog IDs, not ambiguous display names.

BATCHES = {
    "B1": (
        "recnLY60EuuSzjyO3",
        "rec9Y3zsrozKbtjk1",
        "rec9I1Y7zCmGk4AMw",
        "recuAQ1v2y0DaKxop",
        "rec6p5sT8NP3AIi7y",
        "reconYRnSlBVUISTu",
        "rec11hJIFSaralpsi",
        "rechn0nkTb26SQ1bD",
        "recMEXj2Me66av8NA",
        "recf5wKXm2dYFljib",
        "recaxxlgCdN43B5Mv",
        "recviOnQ8ypsJkPHA",
        "rec8t94vPV1qXMdMF",
        "recW8CNjA7eam3DNs",
        "recTmLuCzMSHxOa2a",
        "rec4V12si1aD0Jjhw",
        "recFnyZlkurGl5Q1n",
        "recpjdFvc5Lhug3NP",
        "recJpKZxjqXwZTGTl",
        "recEjTjK8M4jAhNoF",
        "recIoyAKQ5qivGOoL",
    )
}

# aliases, municipality, state, subject, search queries

B1_PROFILES = {
    "recnLY60EuuSzjyO3": (
        ("alcacuz",), "nisia floresta", "RN", "lagoon",
        ("Lagoa de Alcaçuz Nísia Floresta", "Alcaçuz lagoon RN")
    ),
    "rec9Y3zsrozKbtjk1": (
        ("arituba",), "nisia floresta", "RN", "lagoon",
        ("Lagoa de Arituba", "Arituba Nísia Floresta")
    ),
    "rec9I1Y7zCmGk4AMw": (
        ("bonfim", "bom fim"), "nisia floresta", "RN", "lagoon",
        ("Lagoa do Bonfim Rio Grande do Norte", "Lagoa Bonfim Nísia Floresta")
    ),
    "recuAQ1v2y0DaKxop": (
        ("carcara",), "nisia floresta", "RN", "lagoon",
        ("Lagoa do Carcará", "Carcará Nísia Floresta lagoa")
    ),
    "rec6p5sT8NP3AIi7y": (
        ("coca cola", "araraquara"), "baia formosa", "RN", "lagoon",
        ("Lagoa Coca-Cola Baía Formosa", "Lagoa Araraquara Mata Estrela")
    ),
    "reconYRnSlBVUISTu": (
        ("genipabu", "jenipabu"), "extremoz", "RN", "lagoon",
        ("Lagoa de Genipabu", "Lagoa de Jenipabu")
    ),
    "rec11hJIFSaralpsi": (
        ("guarairas",), "tibau do sul", "RN", "lagoon",
        ("Lagoa de Guaraíras", "Guaraíras lagoon")
    ),
    "rechn0nkTb26SQ1bD": (
        ("jacuma",), "ceara mirim", "RN", "lagoon",
        ("Lagoa de Jacumã Rio Grande do Norte", "Jacumã Ceará-Mirim lagoa")
    ),
    "recMEXj2Me66av8NA": (
        ("juventude",), "nisia floresta", "RN", "lagoon",
        ("Lagoa da Juventude Nísia Floresta", "Lagoa Juventude RN")
    ),
    "recf5wKXm2dYFljib": (
        ("pitangui",), "extremoz", "RN", "lagoon",
        ("Lagoa de Pitangui", "Pitangui Extremoz lagoon")
    ),
    "recaxxlgCdN43B5Mv": (
        ("pedra da boca",), "araruna", "PB", "cave",
        ("Trilha das Grutas Pedra da Boca", "Pedra da Boca Araruna gruta", "Parque Estadual Pedra da Boca")
    ),
    "recviOnQ8ypsJkPHA": (
        ("pedra da boca",), "araruna", "PB", "trail",
        ("Trilha da Integração Pedra da Boca", "Pedra da Boca Araruna trilha", "Parque Estadual Pedra da Boca")
    ),
    "rec8t94vPV1qXMdMF": (
        ("pedra da boca",), "araruna", "PB", "trail",
        ("Parque Estadual Pedra da Boca", "Pedra da Boca Araruna Paraíba")
    ),
    "recW8CNjA7eam3DNs": (
        ("potengi",), "natal", "RN", "boat",
        ("Rio Potengi catamarã pôr do sol", "Potengi Natal sunset boat", "Rio Potengi Natal")
    ),
    "recTmLuCzMSHxOa2a": (
        ("buzios",), "nisia floresta", "RN", "dunes",
        ("Dunas de Búzios Nísia Floresta", "Búzios RN dunas pôr do sol")
    ),
    "rec4V12si1aD0Jjhw": (
        ("genipabu", "jenipabu"), "extremoz", "RN", "dunes",
        ("Dunas de Genipabu pôr do sol", "Genipabu dunes", "Dunas de Jenipabu")
    ),
    "recFnyZlkurGl5Q1n": (
        ("forte dos reis magos", "fortaleza dos reis magos"), "natal", "RN", "fort",
        ("Forte dos Reis Magos pôr do sol", "Fortaleza dos Reis Magos Natal")
    ),
    "recpjdFvc5Lhug3NP": (
        ("guarairas",), "tibau do sul", "RN", "lagoon",
        ("Lagoa de Guaraíras pôr do sol", "Guaraíras sunset", "Lagoa de Guaraíras")
    ),
    "recJpKZxjqXwZTGTl": (
        ("redinha",), "natal", "RN", "market",
        ("Mercado da Redinha Natal", "Mercado Público da Redinha", "Redinha Potengi sunset")
    ),
    "recEjTjK8M4jAhNoF": (
        ("pedra do rosario",), "natal", "RN", "monument",
        ("Pedra do Rosário Natal", "Pedra do Rosário Rio Potengi")
    ),
    "recIoyAKQ5qivGOoL": (
        ("tourinhos",), "sao miguel do gostoso", "RN", "beach",
        ("Praia de Tourinhos pôr do sol", "Tourinhos sunset", "Praia de Tourinhos")
    ),
}

SUBJECT_TERMS = {
    "lagoon": ("lagoa", "lagoon", "lake", "lago", "estuario", "estuary"),
    "cave": ("gruta", "grutas", "caverna", "cave", "caves"),
    "trail": ("trilha", "trail", "hiking", "rocha", "rock", "parque"),
    "boat": ("barco", "boat", "catamara", "catamaran", "embarcacao"),
    "dunes": ("duna", "dunas", "dune", "dunes"),
    "fort": ("forte", "fortaleza", "fort", "fortress"),
    "market": ("mercado", "market"),
    "monument": ("monumento", "monument", "rosario", "santuario"),
    "beach": ("praia", "beach", "coast", "litoral"),
}

SUNSET_TERMS = (
    "por do sol", "sunset", "entardecer", "dusk",
    "crepusculo", "twilight"
)

def batch_relevance(activity, page):
    aliases, municipality, state, subject, queries = B1_PROFILES[activity["id"]]

    info = (page.get("imageinfo") or [{}])[0]
    ext = info.get("extmetadata") or {}

    def field(key):
        return clean(str(ext.get(key, {}).get("value", "") or ""))

    raw_title = page.get("title", "")
    raw_description = field("ImageDescription")
    raw_categories = field("Categories")

    title = normalize(raw_title)
    description = normalize(raw_description)
    categories = normalize(raw_categories)
    combined = " ".join((title, description, categories))
    direct = " ".join((title, description))

    def has(text, terms):
        return any(geo_contains(text, term) for term in terms)

    score = 0
    reasons = []
    conflicts = []

    def add(points, reason):
        nonlocal score
        score += points
        reasons.append({"points": points, "reason": reason})

    title_match = has(title, aliases)
    description_match = has(description, aliases)
    category_match = has(categories, aliases)

    if title_match:
        add(45, "atrativo no titulo")
    if description_match:
        add(25, "atrativo na descricao")
    if category_match:
        add(25, "atrativo nas categorias")

    attraction = title_match or description_match or category_match

    state_name = "paraiba" if state == "PB" else "rio grande do norte"

    state_match = geo_contains(combined, state_name)

    if re.search(
        r"(?:[-/,]\s*|\(\s*|\b)" + state + r"(?=\s|[).,/_-]|$)",
        raw_title
    ):
        state_match = True

    municipality_match = geo_contains(combined, municipality)

    if state_match:
        add(25, "estado compativel")
    if municipality_match:
        add(30, "municipio compativel")

    # Conflicts in title or description are stronger than
    # incidental references in broad Commons categories.

    foreign_places = (
        "pernambuco", "bahia", "alagoas", "sergipe",
        "espirito santo", "santa catarina", "rio de janeiro",
        "sao paulo", "portugal", "cabo verde",
        "armacao dos buzios", "estado do ceara",
        "paraiba", "rio grande do norte"
    )

    for place in foreign_places:
        if place != state_name and geo_contains(direct, place):
            conflicts.append(place)

    for code in (
        "RN", "PB", "PE", "CE", "BA", "AL", "SE", "ES",
        "RJ", "SP", "SC", "PR", "RS", "MA", "PI", "PA", "AM", "MG"
    ):
        if code == state:
            continue

        pattern = r"(?:[-/,]\s*|\(\s*)" + code + r"(?=\s|[).,/_-]|$)"

        if re.search(pattern, raw_title):
            conflicts.append("UF " + code)

    subject_direct = has(direct, SUBJECT_TERMS[subject])
    subject_category = has(categories, SUBJECT_TERMS[subject])
    subject_match = subject_direct or subject_category

    if subject_direct:
        add(35, "objeto compativel no titulo ou descricao")
    elif subject_category:
        add(15, "objeto compativel nas categorias")

    if subject == "lagoon":
        if has(title, ("praia", "beach")) and not subject_direct:
            conflicts.append("praia em vez de lagoa")

    if has(title, ("brasao", "bandeira", "logo", "mapa", "flag", "coat of arms")):
        conflicts.append("objeto nao fotografico ou inadequado")

    sunset = has(direct, SUNSET_TERMS)

    if activity["category"] == "Pôr do sol":
        if sunset:
            add(25, "entardecer identificado")
        else:
            reasons.append({
                "points": 0,
                "reason": "paisagem de contexto; entardecer nao comprovado"
            })

    # GPS is optional; never infer coordinates from a name.
    expected = geo_coordinates(activity.get("coordinates"))
    observed = geo_coordinates({
        "lat": field("GPSLatitude"),
        "lon": field("GPSLongitude"),
    })

    distance = None

    if expected is not None and observed is not None:
        distance = geo_distance_km(expected, observed)
        if distance <= 10:
            add(35, "GPS compativel")
        elif distance > 30:
            conflicts.append("GPS distante mais de 30 km")

    geographic_support = (
        municipality_match or state_match
        or (distance is not None and distance <= 10)
    )

    if conflicts or not attraction:
        confidence = "low"
    elif geographic_support and subject_match and score >= 85:
        confidence = "high"
    elif score >= 35:
        confidence = "medium"
    else:
        confidence = "low"

    # Park photographs do not establish the exact trail.
    context_only = False

    if activity["name"] == "Grutas":
        context_only = not has(direct, ("trilha das grutas",))

    if activity["name"] == "Integração":
        context_only = not has(direct, ("trilha da integracao",))

    if activity["category"] == "Pôr do sol" and not sunset:
        context_only = True

    if not subject_match:
        context_only = True

    if context_only and confidence == "high":
        confidence = "medium"

    return {
        "score": score,
        "confidence": confidence,
        "distanceKm": round(distance, 2) if distance is not None else None,
        "reasons": reasons,
        "conflicts": conflicts,
        "contextOnly": context_only,
        "subjectMatch": subject_match,
        "sunsetMatch": sunset,
    }

def batch_activities(catalog, batch):
    ids = BATCHES[batch]
    index = {a["id"]: a for a in catalog["activities"]}

    if len(ids) != len(set(ids)):
        raise RuntimeError("IDs duplicados no lote")

    if any(i not in index for i in ids):
        raise RuntimeError("ID ausente no catalogo")

    selected = [index[i] for i in ids]

    if any(a.get("images") for a in selected):
        raise RuntimeError("Lote contem atividade ja ilustrada")

    return selected


def query_for(activity):
    if activity["id"] in B1_PROFILES:
        return B1_PROFILES[activity["id"]][4][0]
    name = normalize(activity["name"])

    if activity["category"] == "Praia":
        for key in sorted(PILOT_QUERIES, key=len, reverse=True):
            if key in name:
                return PILOT_QUERIES[key]

    return " ".join(filter(None, [
        activity["name"],
        activity.get("location"),
        "Rio Grande do Norte",
    ]))


def metadata(page, diagnostics=False):
    def reject(reason):
        if diagnostics:
            print(
                "REJEITADA:",
                page.get("title", "sem titulo"),
                "|",
                reason,
                flush=True,
            )
        return None

    infos = page.get("imageinfo") or []

    if not infos:
        return reject("imageinfo ausente")

    info = infos[0]
    ext = info.get("extmetadata") or {}

    def field(key):
        return clean(ext.get(key, {}).get("value", ""))

    license_name = field("LicenseShortName")
    license_url = field("LicenseUrl")
    author = field("Artist")

    expected = LICENSES.get(license_name)

    if not expected:
        return reject("licenca fora da lista: " + license_name)

    if not author:
        return reject("autoria ausente")

    if (
        license_url.replace("http://", "https://").rstrip("/")
        != expected.rstrip("/")
    ):
        return reject("URL de licenca divergente")

    if normalize(author) in {
        "unknown", "desconhecido", "anonymous"
    }:
        return reject("autoria nao identificada")

    if field("Restrictions"):
        return reject("restricoes adicionais")

    if field("AttributionRequired").lower() not in {
        "", "true", "false"
    }:
        return reject("atribuicao ambigua")

    if info.get("mime") not in {
        "image/jpeg", "image/png", "image/webp"
    }:
        return reject("formato nao aceito")

    if info.get("width", 0) < 640:
        return reject("largura insuficiente")

    if info.get("height", 0) < 400:
        return reject("altura insuficiente")

    source = info.get("descriptionurl", "")
    thumb = info.get("thumburl") or ""
    original = info.get("url") or ""

    def valid_download(value):
        parsed = urlparse(value)
        return (
            parsed.scheme == "https"
            and parsed.hostname == "upload.wikimedia.org"
        )

    if not valid_download(thumb):
        if not valid_download(original):
            return reject("miniatura e original invalidos")

        if info.get("size", 0) > 15_000_000:
            return reject("original acima do limite de download")

        thumb = original

        if diagnostics:
            print(
                "URL ORIGINAL RECUPERADA:",
                page.get("title"),
                flush=True,
            )

    if urlparse(source).hostname != "commons.wikimedia.org":
        return reject("pagina de origem invalida")

    if urlparse(thumb).hostname != "upload.wikimedia.org":
        return reject("URL de download invalida")

    return {
        "pageid": page["pageid"],
        "title": page["title"],
        "author": author,
        "license": license_name,
        "licenseUrl": expected,
        "sourceUrl": source,
        "downloadUrl": thumb,
        "sha1": info.get("sha1", ""),
        "description": field("ImageDescription")[:2000],
        "credit": field("Credit"),
        "attribution": field("Attribution"),
    }




# E04.3A.3.2 GEOGRAPHIC CLASSIFIER

GEO_PROFILES = {
    "buzios": (
        ("buzios",),
        ("nisia floresta",),
    ),
    "camurupim": (
        ("camurupim",),
        ("nisia floresta",),
    ),
    "cotovelo": (
        ("cotovelo",),
        ("parnamirim",),
    ),
    "genipabu": (
        ("genipabu", "jenipabu"),
        ("extremoz",),
    ),
    "jacuma": (
        ("jacuma",),
        ("ceara mirim",),
    ),
    "maracajau": (
        ("maracajau",),
        ("maxaranguape",),
    ),
    "perobas": (
        ("perobas",),
        ("rio do fogo",),
    ),
    "pipa": (
        ("praia da pipa", "pipa"),
        ("tibau do sul",),
    ),
    "pirangi": (
        ("pirangi", "pirangi do norte", "pirangi do sul"),
        ("parnamirim", "nisia floresta"),
    ),
    "pitangui": (
        ("pitangui",),
        ("extremoz",),
    ),
    "ponta negra": (
        ("ponta negra", "morro do careca"),
        ("natal",),
    ),
    "praia do forte": (
        ("praia do forte", "forte dos reis magos"),
        ("natal",),
    ),
    "tourinhos": (
        ("tourinhos",),
        ("sao miguel do gostoso",),
    ),
    "tabatinga": (
        ("tabatinga",),
        ("nisia floresta",),
    ),
}

GEO_CONFLICTS = (
    "paraiba", "pernambuco", "bahia", "alagoas",
    "sergipe", "espirito santo", "santa catarina",
    "rio de janeiro", "sao paulo", "portugal",
    "cabo verde", "armacao dos buzios",
    "estado do ceara", "fortaleza",
)

GEO_IRRELEVANT = (
    "igreja", "church", "prefeitura", "brasao",
    "bandeira", "parque eolico", "wind farm",
    "camara municipal", "mercado municipal",
    "praca", "supermercado", "mapa", "logo",
)

GEO_COASTAL = (
    "praia", "beach", "litoral", "coast",
    "falésia", "falesia", "dunas", "dunes",
    "ocean", "oceano", "seascape", "reef",
    "recife de coral", "piscinas naturais",
)


def geo_contains(text, term):
    return (
        " " + normalize(term) + " "
        in " " + normalize(text) + " "
    )


def geo_coordinates(value):
    if isinstance(value, dict):
        lat = value.get("lat", value.get("latitude"))
        lon = value.get(
            "lng",
            value.get("lon", value.get("longitude"))
        )
    elif isinstance(value, (list, tuple)) and len(value) == 2:
        # Ordem ambigua: nao presumir latitude/longitude.
        return None
    else:
        return None

    try:
        lat, lon = float(lat), float(lon)

        if -90 <= lat <= 90 and -180 <= lon <= 180:
            return lat, lon
    except (ValueError, TypeError):
        pass

    return None


def geo_distance_km(first, second):
    import math

    lat1, lon1 = map(math.radians, first)
    lat2, lon2 = map(math.radians, second)

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(lat1) * math.cos(lat2)
        * math.sin(dlon / 2) ** 2
    )

    a = min(1.0, max(0.0, a))

    return 6371.0088 * 2 * math.asin(math.sqrt(a))


def geographic_relevance(activity, page):
    name = normalize(activity.get("name", ""))
    infos = page.get("imageinfo") or []
    info = infos[0] if infos else {}
    ext = info.get("extmetadata") or {}

    def field(key):
        value = ext.get(key, {}).get("value", "")
        return clean(str(value or ""))

    title = normalize(page.get("title", ""))
    description = normalize(field("ImageDescription"))
    categories = normalize(field("Categories"))
    combined = " ".join((title, description, categories))

    aliases = (name,) if name else ()
    municipalities = ()

    for key in sorted(GEO_PROFILES, key=len, reverse=True):
        if geo_contains(name, key):
            aliases, municipalities = GEO_PROFILES[key]
            break

    score = 0
    reasons = []

    def add(points, reason):
        nonlocal score
        score += points
        reasons.append({"points": points, "reason": reason})

    def matches(text, terms):
        return [
            term for term in terms
            if term and geo_contains(text, term)
        ]

    title_matches = matches(title, aliases)
    category_matches = matches(categories, aliases)
    description_matches = matches(description, aliases)

    if title_matches:
        add(40, "atrativo no titulo")

    if category_matches:
        add(30, "atrativo nas categorias")

    if description_matches:
        add(20, "atrativo na descricao")

    municipality_matches = matches(combined, municipalities)

    if municipality_matches:
        add(30, "municipio compativel")

    state_match = geo_contains(
        combined, "rio grande do norte"
    )

    if state_match:
        add(25, "estado compativel")

    if matches(title, GEO_COASTAL):
        add(15, "contexto costeiro no titulo")

    if matches(title, GEO_IRRELEVANT):
        add(-70, "objeto possivelmente irrelevante")

    conflicts = matches(combined, GEO_CONFLICTS)

    raw_title = page.get("title", "")
    raw_description = field("ImageDescription")
    raw_categories = field("Categories")

    state_codes = (
        "PB", "PE", "CE", "BA", "AL", "SE",
        "ES", "RJ", "SP", "SC", "PR", "RS",
        "MA", "PI", "PA", "AM", "MG",
    )

    for code in state_codes:
        pattern = (
            r"(?:[-/,]\s*|\(\s*)"
            + code
            + r"(?=\s|[).,/_-]|$)"
        )

        if any(
            re.search(pattern, value)
            for value in (
                raw_title,
                raw_description,
                raw_categories,
            )
        ):
            conflicts.append("UF " + code)

    conflicts = list(dict.fromkeys(conflicts))

    if re.search(
        r"(?:[-/,]\s*|\(\s*|\b)RN(?=\s|[).,/_-]|$)",
        raw_title,
    ) and not state_match:
        state_match = True
        add(25, "sigla RN no titulo")

    if conflicts:
        add(-100, "localidades conflitantes: " + ", ".join(conflicts))

    if (
        activity.get("category") == "Praia"
        and geo_contains(title, "lagoa")
        and not matches(title, GEO_COASTAL)
    ):
        add(-40, "lagoa em vez de praia")

    expected = geo_coordinates(activity.get("coordinates"))

    observed = geo_coordinates({
        "lat": field("GPSLatitude"),
        "lon": field("GPSLongitude"),
    })

    distance = None
    gps_conflict = False

    if expected is not None and observed is not None:
        distance = geo_distance_km(expected, observed)

        if distance <= 3:
            add(60, "GPS ate 3 km do atrativo")
        elif distance <= 10:
            add(25, "GPS ate 10 km do atrativo")
        elif distance > 30:
            gps_conflict = True
            add(-100, "GPS distante mais de 30 km")
        else:
            add(-20, "GPS entre 10 e 30 km")

    subject_conflict = False

    if activity.get("category") == "Praia":
        unrelated_subjects = (
            "hotel", "pousada", "casarao",
            "avenida", "cruzeiro", "cajueiro",
            "peixe", "igreja", "church",
            "supermercado", "prefeitura",
            "praca", "alianca entre deus e os homens",
        )

        unrelated = matches(title, unrelated_subjects)

        if unrelated:
            subject_conflict = True
            add(
                -90,
                "objeto diferente da praia: "
                + ", ".join(unrelated)
            )

        if matches(title, GEO_COASTAL):
            add(20, "prioridade para paisagem costeira")

    attraction_match = bool(
        title_matches or category_matches or description_matches
    )

    geographic_support = bool(
        municipality_matches
        or state_match
        or (distance is not None and distance <= 10)
    )

    if conflicts or gps_conflict or subject_conflict:
        confidence = "low"
    elif score >= 80 and attraction_match and geographic_support:
        confidence = "high"
    elif score >= 35 and attraction_match:
        confidence = "medium"
    else:
        confidence = "low"

    return {
        "score": score,
        "confidence": confidence,
        "distanceKm": (
            round(distance, 2) if distance is not None else None
        ),
        "reasons": reasons,
        "conflicts": conflicts,
        "hasGps": observed is not None,
        "hasTargetCoordinates": expected is not None,
    }


def search_legacy(activity):
    # Variantes curtas, com contexto geografico.
    # Nenhuma correspondencia e considerada aprovada
    # apenas por aparecer nos resultados.

    variants = {
        "buzios": [
            "Praia de Búzios Nísia Floresta",
            "Búzios Rio Grande do Norte",
        ],
        "camurupim": [
            "Camurupim",
            "Praia de Camurupim",
        ],
        "cotovelo": [
            "Praia do Cotovelo",
            "Cotovelo Parnamirim",
        ],
        "genipabu": [
            "Genipabu",
            "Jenipabu",
        ],
        "jacuma": [
            "Jacumã Rio Grande do Norte",
            "Jacumã Ceará-Mirim",
        ],
        "maracajau": [
            "Maracajaú",
            "Maracajau",
        ],
        "perobas": [
            "Perobas Rio do Fogo",
            "Praia de Perobas",
            "Rio do Fogo",
        ],
        "pipa": [
            "Praia da Pipa",
            "Pipa Tibau do Sul",
        ],
        "pirangi": [
            "Praia de Pirangi",
            "Pirangi do Norte",
        ],
        "pitangui": [
            "Pitangui Extremoz",
            "Praia de Pitangui",
        ],
        "ponta negra": [
            "Ponta Negra Natal",
            "Morro do Careca",
        ],
        "praia do forte": [
            "Praia do Forte Natal",
            "Forte dos Reis Magos praia",
        ],
        "tourinhos": [
            "Praia de Tourinhos",
            "São Miguel do Gostoso",
        ],
        "tabatinga": [
            "Tabatinga Nísia Floresta",
            "Praia de Tabatinga RN",
        ],
    }

    name = normalize(activity["name"])
    queries = []

    if activity["category"] == "Praia":
        for key in sorted(variants, key=len, reverse=True):
            if key in name:
                queries.extend(variants[key])
                break

    if activity["id"] in B1_PROFILES:
        queries.extend(B1_PROFILES[activity["id"]][4])
    else:
        queries.append(query_for(activity))

    queries = list(dict.fromkeys(queries))

    candidates = []
    seen_pages = set()
    seen_categories = set()

    raw_count = 0
    rejected = 0
    errors = 0
    successful_queries = 0

    image_params = {
        "prop": "imageinfo",
        "iiprop": "url|size|mime|sha1|extmetadata",
        "iiurlwidth": 960,
        "iiextmetadatalanguage": "pt",
    }

    def collect(pages, method):
        nonlocal raw_count, rejected

        for page in pages:
            pageid = page.get("pageid")

            if not pageid or pageid in seen_pages:
                continue

            seen_pages.add(pageid)
            raw_count += 1

            item = metadata(page, diagnostics=True)

            if not item:
                rejected += 1
                continue

            item["rank"] = len(candidates)
            item["discoveryMethod"] = method

            candidates.append(item)

            print(
                "ELEGIVEL:",
                item["title"],
                "|",
                item["license"],
                flush=True,
            )

            if len(candidates) >= 10000:
                break

    # Fase 1: pesquisa textual progressiva.

    for query in queries:
        if len(candidates) >= 10000:
            break

        print("CONSULTA TEXTUAL:", query, flush=True)

        try:
            result = api({
                "action": "query",
                "generator": "search",
                "gsrnamespace": 6,
                "gsrsearch": query,
                "gsrlimit": 20,
                **image_params,
            })

            successful_queries += 1

            pages = result.get("query", {}).get("pages", [])

            print(
                "RESULTADOS BRUTOS DA CONSULTA:",
                len(pages),
                flush=True,
            )

            collect(pages, "text:" + query)

        except Exception as exc:
            errors += 1
            print("ERRO DE CONSULTA:", str(exc), flush=True)

    # Fase 2: descobrir categorias relacionadas
    # e recuperar diretamente os arquivos integrantes.

    if len(candidates) < 10000:
        for query in queries[:2]:
            if len(candidates) >= 10000:
                break

            print("BUSCA DE CATEGORIAS:", query, flush=True)

            try:
                result = api({
                    "action": "query",
                    "list": "search",
                    "srnamespace": 14,
                    "srsearch": query,
                    "srlimit": 5,
                })

                successful_queries += 1

                categories = result.get(
                    "query", {}
                ).get("search", [])

                print(
                    "CATEGORIAS ENCONTRADAS:",
                    len(categories),
                    flush=True,
                )

            except Exception as exc:
                errors += 1
                print("ERRO DE CATEGORIAS:", str(exc), flush=True)
                continue

            for category in categories[:3]:
                if len(candidates) >= 10000:
                    break

                title = category["title"]

                if title in seen_categories:
                    continue

                seen_categories.add(title)

                print("CATEGORIA CONSULTADA:", title, flush=True)

                try:
                    result = api({
                        "action": "query",
                        "generator": "categorymembers",
                        "gcmtitle": title,
                        "gcmtype": "file",
                        "gcmnamespace": 6,
                        "gcmlimit": 25,
                        **image_params,
                    })

                    successful_queries += 1

                    pages = result.get(
                        "query", {}
                    ).get("pages", [])

                    print(
                        "ARQUIVOS DA CATEGORIA:",
                        len(pages),
                        flush=True,
                    )

                    collect(pages, "category:" + title)

                except Exception as exc:
                    errors += 1
                    print(
                        "ERRO DE MEMBROS:",
                        str(exc),
                        flush=True,
                    )

    print(
        "DIAGNOSTICO:",
        f"consultas_ok={successful_queries}",
        f"arquivos_inspecionados={raw_count}",
        f"rejeitados={rejected}",
        f"elegiveis={len(candidates)}",
        f"erros={errors}",
        flush=True,
    )

    if not successful_queries:
        raise RuntimeError(
            "Nenhuma consulta concluida para esta atividade"
        )

    aliases = {
        "genipabu": ["genipabu", "jenipabu"],
        "ponta negra": ["ponta negra", "morro do careca"],
        "tourinhos": ["tourinhos"],
        "perobas": ["perobas", "rio do fogo"],
        "tabatinga": ["tabatinga", "mirante dos golfinhos"],
    }

    target_name = normalize(activity["name"])
    terms = [target_name]

    for key, values in aliases.items():
        if key in target_name:
            terms = values
            break

    def relevance(item):
        title = normalize(item["title"])
        description = normalize(item.get("description", ""))

        score = 0

        if any(term in title for term in terms):
            score += 100

        if any(term in description for term in terms):
            score += 25

        if any(word in title for word in (
            "praia", "beach", "litoral", "coast",
            "falésia", "falesia", "mar"
        )):
            score += 15

        if any(word in title for word in (
            "igreja", "prefeitura", "brasao", "bandeira",
            "church", "municipal", "mapa", "parque eolico",
            "mercado", "camara municipal", "energia eolica"
        )):
            score -= 100

        if "lagoa" in title and activity["category"] == "Praia":
            score -= 60

        return score

    candidates.sort(key=relevance, reverse=True)

    selected = [
        item for item in candidates
        if relevance(item) >= 25
    ][:5]

    for item in selected:
        item["relevanceScore"] = relevance(item)
        print(
            "PRIORIZADA:",
            item["title"],
            "| score:",
            item["relevanceScore"],
            flush=True,
        )

    print(
        "CANDIDATOS APOS PRIORIZACAO:",
        len(selected),
        flush=True,
    )

    return selected



# E04.3A.4 GEO INTEGRATION

def search(activity):
    is_batch = activity["id"] in B1_PROFILES
    if activity.get("category") != "Praia" and not is_batch:
        return search_legacy(activity)

    pages = {}
    original_api = globals()["api"]

    def collect_api(params, refresh=False):
        result = original_api(params, refresh=refresh)

        for page in result.get("query", {}).get("pages", []):
            if page.get("pageid") and page.get("imageinfo"):
                pages[page["pageid"]] = page

        return result

    globals()["api"] = collect_api

    try:
        search_legacy(activity)
    finally:
        globals()["api"] = original_api

    print(
        "REGISTROS UNICOS PARA CLASSIFICACAO:",
        len(pages),
        flush=True,
    )

    eligible = []
    counts = {"high": 0, "medium": 0, "low": 0}

    for page in pages.values():
        candidate = metadata(page)

        if not candidate:
            continue

        result = (
            batch_relevance(activity, page) if is_batch
            else geographic_relevance(activity, page)
        )
        confidence = result["confidence"]

        counts[confidence] += 1

        if confidence == "low":
            continue

        candidate["geographicConfidence"] = confidence
        candidate["relevanceScore"] = result["score"]
        candidate["geographicReasons"] = result["reasons"]
        candidate["distanceKm"] = result["distanceKm"]
        if is_batch:
            candidate["contextOnly"] = result["contextOnly"]
            candidate["subjectMatch"] = result["subjectMatch"]
            candidate["sunsetMatch"] = result["sunsetMatch"]

        eligible.append(candidate)

    eligible.sort(
        key=lambda item: (
            item["geographicConfidence"] == "high",
            item["relevanceScore"],
        ),
        reverse=True,
    )

    print(
        "CLASSIFICACAO:",
        "HIGH=", counts["high"],
        "MEDIUM=", counts["medium"],
        "LOW=", counts["low"],
        flush=True,
    )

    selected = eligible[:5]

    for item in selected:
        print(
            "SELECIONADA:",
            item["geographicConfidence"].upper(),
            item["relevanceScore"],
            item["title"],
            flush=True,
        )

    return selected


def download(candidate):
    key = digest(
        str(candidate["pageid"])
        + candidate["sha1"]
        + candidate["downloadUrl"]
    )

    path = CACHE / "downloads" / (key + ".img")

    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(fetch(candidate["downloadUrl"]))

    return path.read_bytes()


def optimize(candidate):
    raw = download(candidate)

    with Image.open(io.BytesIO(raw)) as source:
        source.load()
        image = ImageOps.exif_transpose(source).convert("RGB")
        image.thumbnail((960, 960), Image.Resampling.LANCZOS)

        for quality in (86, 80, 74, 68, 62, 56):
            buffer = io.BytesIO()
            image.save(buffer, format="WEBP", quality=quality, method=6)
            data = buffer.getvalue()

            if len(data) <= 150_000:
                break

    if len(data) > 150_000:
        raise ValueError("Imagem nao atingiu limite de 150 KB")

    return data


def esc(value):
    return html.escape(str(value or ""), quote=True)


def discover(args):
    catalog = read_json(CATALOG)

    activities = [
        a for a in catalog["activities"]
        if a["category"] == args.category and not a.get("images")
    ]

    if args.batch:
        activities = batch_activities(catalog, args.batch)
    if args.limit:
        activities = activities[:args.limit]

    if not args.batch and args.category == "Praia" and not args.limit:
        assert len(activities) == 14, "Quantidade inesperada de praias"

    folder = CACHE / ("review-" + digest(args.category)[:12])
    folder.mkdir(parents=True, exist_ok=True)

    records = []
    errors = 0

    for activity in activities:
        print("PESQUISA:", activity["name"], flush=True)

        record = {
            "id": activity["id"],
            "name": activity["name"],
            "location": activity.get("location"),
            "activityCategory": activity["category"],
            "query": query_for(activity),
            "candidates": [],
        }

        try:
            for candidate in search(activity):
                try:
                    data = optimize(candidate)

                    filename = (
                        str(candidate["pageid"])
                        + "-"
                        + hashlib.sha256(data).hexdigest()[:12]
                        + ".webp"
                    )

                    (folder / filename).write_bytes(data)

                    candidate["preview"] = filename
                    record["candidates"].append(candidate)

                except Exception as exc:
                    errors += 1
                    print("CANDIDATO IGNORADO:", str(exc), flush=True)

        except Exception as exc:
            errors += 1
            print("PESQUISA INCOMPLETA:", str(exc), flush=True)

        records.append(record)

        print(
            "CANDIDATOS ELEGIVEIS:",
            len(record["candidates"]),
            flush=True,
        )

    manifest = {
        "category": args.category,
        "catalogSha256": hashlib.sha256(CATALOG.read_bytes()).hexdigest(),
        "records": records,
    }

    write_json(folder / "candidates.json", manifest)

    sections = []

    for record in records:
        cards = []

        for candidate in record["candidates"]:
            cards.append(
                '<article>'
                f'<img src="{esc(candidate["preview"])}" loading="lazy">'
                f'<strong>{esc(candidate["pageid"])}</strong>'
                f'<p>{esc(candidate["title"])}</p>'
                f'<p>{esc(candidate["author"])} | {esc(candidate["license"])}</p>'
                f'<p>{esc(candidate["description"][:400])}</p>'
                f'<p>Confianca: {esc(candidate.get("geographicConfidence", "n/a"))}'
                f' | Score: {esc(candidate.get("relevanceScore", ""))}</p>'
                f'<p>Contexto apenas: {esc(candidate.get("contextOnly", False))}</p>'
                f'<a href="{esc(candidate["sourceUrl"])}" target="_blank" '
                'rel="noopener noreferrer">Conferir fonte e licença</a>'
                '</article>'
            )

        sections.append(
            f'<section><h2>{esc(record["name"])}</h2>'
            f'<p>ID: {esc(record["id"])} | {esc(record["location"])}</p>'
            f'<p>Consulta: {esc(record["query"])}</p>'
            '<div class="grid">'
            + ("".join(cards) or "<p>Sem candidato elegível.</p>")
            + "</div></section>"
        )

    report = """<!doctype html>
<html lang="pt-BR"><meta charset="utf-8">
<title>Revisão fotográfica</title>
<style>
body{font:16px system-ui;margin:24px;background:#fafaf7;color:#203b35}
section{border-bottom:1px solid #ccc;padding:16px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}
article{background:white;padding:12px;border-radius:10px;border:1px solid #ddd}
img{width:100%;height:170px;object-fit:contain;background:#eee}
p{overflow-wrap:anywhere}a{color:#164e46}
</style>
<h1>Revisão fotográfica</h1>
<p>Confira local, autoria, licença e eventuais restrições na fonte.
O identificador numérico corresponde ao pageid do Commons.</p>
""" + "".join(sections) + "</html>"

    (folder / "review.html").write_text(report, encoding="utf-8")

    with (folder / "approvals.csv").open(
        "x" if not (folder / "approvals.csv").exists() else "a",
        encoding="utf-8-sig",
        newline="",
    ) as output:
        if output.tell() == 0:
            writer = csv.writer(output, delimiter=";")
            writer.writerow(["activityId", "pageid", "alt"])
            for record in records:
                writer.writerow([record["id"], "", ""])

    covered = sum(bool(r["candidates"]) for r in records)

    print("ATIVIDADES PESQUISADAS:", len(records))
    print("ATIVIDADES COM CANDIDATOS:", covered)
    print("CANDIDATOS:", sum(len(r["candidates"]) for r in records))
    print("OCORRENCIAS DE PESQUISA/DOWNLOAD:", errors)
    print("RELATORIO:", folder / "review.html")
    print("APROVACOES:", folder / "approvals.csv")
    print("CATALOGO ALTERADO: NAO")


def apply(args):
    folder = CACHE / ("review-" + digest(args.category)[:12])
    manifest = read_json(folder / "candidates.json")

    current_hash = hashlib.sha256(CATALOG.read_bytes()).hexdigest()

    if current_hash != manifest["catalogSha256"]:
        raise RuntimeError("Catalogo mudou desde a pesquisa")

    original = read_json(CATALOG)
    catalog = copy.deepcopy(original)

    activities = {a["id"]: a for a in catalog["activities"]}
    records = {r["id"]: r for r in manifest["records"]}

    with (folder / "approvals.csv").open(
        encoding="utf-8-sig", newline=""
    ) as source:
        approvals = [
            r for r in csv.DictReader(source, delimiter=";")
            if r["pageid"].strip()
        ]

    if not approvals:
        raise RuntimeError("Nenhuma fotografia aprovada")

    seen = set()
    prepared = {}

    for row in approvals:
        aid = row["activityId"]
        pageid = int(row["pageid"])
        alt = row["alt"].strip()

        if aid in seen or aid not in records:
            raise ValueError("Aprovacao duplicada ou desconhecida")

        if not alt:
            raise ValueError("Texto alternativo obrigatorio")

        seen.add(aid)

        record = records[aid]
        activity = activities[aid]

        candidates = [
            c for c in record["candidates"]
            if c["pageid"] == pageid
        ]

        if len(candidates) != 1:
            raise ValueError("Fotografia fora dos candidatos revisados")

        candidate = candidates[0]

        result = api({
            "action": "query",
            "pageids": pageid,
            "prop": "imageinfo",
            "iiprop": "url|size|mime|sha1|extmetadata",
            "iiurlwidth": 960,
            "iiextmetadatalanguage": "pt",
        }, refresh=True)

        pages = result.get("query", {}).get("pages", [])
        fresh = metadata(pages[0]) if pages else None

        if not fresh:
            raise ValueError("Licenciamento deixou de ser elegivel")

        for field in (
            "sha1", "author", "license", "licenseUrl",
            "sourceUrl", "credit", "attribution"
        ):
            if fresh[field] != candidate[field]:
                raise ValueError("Metadados mudaram; refaca a revisao")

        data = optimize(fresh)
        filehash = hashlib.sha256(data).hexdigest()

        filename = filehash[:24] + ".webp"
        relative = "images/activities/" + filename

        prepared[filename] = data

        if activity.get("images"):
            raise ValueError("Atividade ja possui fotografia")

        activity["images"] = [relative]

        activity["editorial"]["photoCredits"] = [{
            "path": relative,
            "author": fresh["attribution"] or fresh["author"],
            "license": fresh["license"],
            "licenseUrl": fresh["licenseUrl"],
            "sourceUrl": fresh["sourceUrl"],
            "alt": alt,
            "modifications": "Redimensionamento e conversão para WebP.",
            "credit": fresh["credit"],
        }]

    assert len(catalog["activities"]) == 182
    assert len(catalog["categories"]) == 15
    assert len(activities) == 182

    # Verifica que nenhum campo textual ou estrutural foi alterado.
    restored = copy.deepcopy(catalog)

    for before, after in zip(original["activities"], restored["activities"]):
        if before["id"] in seen:
            after["images"] = before["images"]

            if "photoCredits" in before["editorial"]:
                after["editorial"]["photoCredits"] = before["editorial"]["photoCredits"]
            else:
                after["editorial"].pop("photoCredits", None)

    assert restored == original, "Alteracao fora do escopo fotografico"

    MEDIA.mkdir(parents=True, exist_ok=True)

    for filename, data in prepared.items():
        path = MEDIA / filename

        if path.exists() and path.read_bytes() != data:
            raise RuntimeError("Colisao de nome de arquivo")

        path.write_bytes(data)

    write_json(CATALOG, catalog)

    print("ATIVIDADES COM NOVAS FOTOS:", len(seen))
    print("ARQUIVOS DISTINTOS NO LOTE:", len(prepared))
    print("BYTES NO LOTE:", sum(map(len, prepared.values())))
    print("INTEGRIDADE TEXTUAL: OK")


def validate():
    catalog = read_json(CATALOG)
    activities = catalog["activities"]

    assert catalog["schemaVersion"] == 1
    assert len(activities) == 182
    assert len(catalog["categories"]) == 15
    assert len({a["id"] for a in activities}) == 182

    files = set()
    covered = 0

    for activity in activities:
        assert activity["description"]
        images = activity.get("images") or []

        if not images:
            continue

        covered += 1
        credits = activity["editorial"].get("photoCredits", [])

        for relative in images:
            assert re.fullmatch(
                r"images/activities/[a-f0-9]{24}\.webp",
                relative
            )

            path = PUBLIC / relative
            assert path.is_file()
            assert path.stat().st_size <= 150_000

            with Image.open(path) as image:
                assert image.format == "WEBP"
                assert max(image.size) <= 960
                image.verify()

            matches = [c for c in credits if c["path"] == relative]
            assert len(matches) == 1

            credit = matches[0]

            assert credit["author"] and credit["alt"]
            assert credit["license"] in LICENSES
            assert credit["licenseUrl"] == LICENSES[credit["license"]]
            assert urlparse(credit["sourceUrl"]).hostname == "commons.wikimedia.org"
            assert credit["modifications"]

            files.add(relative)

    print("ATIVIDADES:", len(activities))
    print("CATEGORIAS:", len(catalog["categories"]))
    print("ATIVIDADES COM FOTOS:", covered)
    print("FOTOS DISTINTAS:", len(files))
    print("VALIDACAO FOTOGRAFICA: OK")


def main():
    parser = argparse.ArgumentParser()

    parser.add_argument(
        "mode", choices=["discover", "apply", "validate"]
    )

    parser.add_argument("--category", default="Praia")
    parser.add_argument("--limit", type=int, default=0)
    parser.add_argument("--batch", choices=sorted(BATCHES))

    args = parser.parse_args()

    CACHE.mkdir(parents=True, exist_ok=True)

    if args.batch:
        if args.mode != "discover":
            parser.error("--batch permitido apenas em discover")
        args.category = "batch-" + args.batch
    if args.mode == "discover":
        discover(args)
    elif args.mode == "apply":
        apply(args)
        validate()
    else:
        validate()


if __name__ == "__main__":
    main()
