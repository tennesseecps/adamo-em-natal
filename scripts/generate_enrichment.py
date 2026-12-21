"""Build a public candidate from explicit editorial approvals."""

import argparse
import json
import os
from pathlib import Path
from urllib.parse import urlparse

ROOT_FIELDS = {"schemaVersion", "reviewDate", "activities"}
BASE_FIELDS = {"id", "name", "durationMinutes"}
TEXT_FIELDS = {
    "description", "address", "phone", "whatsapp",
    "hours", "reservation"
}
LIST_FIELDS = {"specialties", "notices"}
APPROVED_FIELDS = TEXT_FIELDS | LIST_FIELDS | {"budget", "links"}
ITEM_FIELDS = BASE_FIELDS | APPROVED_FIELDS


def load_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def validate_duration(value):
    if not isinstance(value, list) or len(value) != 2:
        raise ValueError("Invalid duration structure")
    low, high = value
    if type(low) is not int or type(high) is not int:
        raise ValueError("Invalid duration type")
    if not 0 < low <= high <= 1440:
        raise ValueError("Invalid duration range")
    return [low, high]


def validate_text(value):
    if not isinstance(value, str) or not value.strip():
        raise ValueError("Invalid editorial text")
    if len(value) > 2000:
        raise ValueError("Editorial text too long")
    return value


def validate_field(key, value):
    if key in TEXT_FIELDS:
        return validate_text(value)

    if key in LIST_FIELDS:
        if not isinstance(value, list):
            raise ValueError("Invalid text list")
        return [validate_text(text) for text in value]

    if key == "budget":
        if not isinstance(value, dict):
            raise ValueError("Invalid budget")
        if set(value) != {"min", "max", "currency", "type"}:
            raise ValueError("Unexpected budget fields")
        if value["currency"] != "BRL" or value["type"] != "estimate":
            raise ValueError("Invalid budget metadata")
        low, high = value["min"], value["max"]
        if type(low) not in (int, float) or type(high) not in (int, float):
            raise ValueError("Invalid budget numbers")
        if not 0 <= low <= high <= 100000:
            raise ValueError("Invalid budget range")
        return {
            "min": low, "max": high,
            "currency": "BRL", "type": "estimate"
        }

    if key == "links":
        if not isinstance(value, list):
            raise ValueError("Invalid links")
        result = []
        for link in value:
            if not isinstance(link, dict) or set(link) != {"label", "url"}:
                raise ValueError("Unexpected link fields")
            label = validate_text(link["label"])
            url = validate_text(link["url"])
            parsed = urlparse(url)
            if parsed.scheme != "https" or not parsed.hostname:
                raise ValueError("Invalid external URL")
            if parsed.username or parsed.password:
                raise ValueError("URL credentials forbidden")
            result.append({"label": label, "url": url})
        return result

    raise ValueError("Unapproved field: " + key)


def validate_public(payload, expected_ids):
    if set(payload) != ROOT_FIELDS or payload["schemaVersion"] != 2:
        raise ValueError("Invalid public root")
    if payload["reviewDate"] != "2026-12-21":
        raise ValueError("Unexpected review date")

    seen = set()
    for item in payload["activities"]:
        if not BASE_FIELDS <= set(item) <= ITEM_FIELDS:
            raise ValueError("Unexpected public fields")
        activity_id = item["id"]
        if activity_id in seen:
            raise ValueError("Duplicate activity ID")
        seen.add(activity_id)
        validate_text(item["name"])
        validate_duration(item["durationMinutes"])
        for key in set(item) - BASE_FIELDS:
            validate_field(key, item[key])

    if seen != expected_ids:
        raise ValueError("Incomplete coverage")


def build_candidate(research, catalog, approval):
    canonical = {item["id"]: item for item in catalog["activities"]}
    activities = research["activities"]
    ids = {item["id"] for item in activities}

    if len(activities) != 18 or len(ids) != 18:
        raise ValueError("Expected 18 unique records")

    if research["publicationStatus"] != "local_research_only":
        raise ValueError("Unexpected research status")

    if set(approval) != {"schemaVersion", "reviewDate", "activities"}:
        raise ValueError("Unexpected approval structure")

    if approval["schemaVersion"] != 1:
        raise ValueError("Invalid approval schema")

    approved = approval["activities"]

    if set(approved) != ids:
        raise ValueError("Approval coverage mismatch")

    result = []

    for item in activities:
        activity_id = item["id"]
        if activity_id not in canonical:
            raise ValueError("Unknown catalog ID")

        public = {
            "id": activity_id,
            "name": canonical[activity_id]["name"],
            "durationMinutes": validate_duration(item["durationMinutes"]),
        }

        for key, value in approved[activity_id].items():
            public[key] = validate_field(key, value)

        result.append(public)

    payload = {
        "schemaVersion": 2,
        "reviewDate": approval["reviewDate"],
        "activities": result,
    }

    validate_public(payload, ids)
    return payload


def main():
    parser = argparse.ArgumentParser()
    for name in ("research", "catalog", "approval", "output"):
        parser.add_argument("--" + name, type=Path, required=True)
    args = parser.parse_args()

    output = args.output.resolve()
    repository = Path(__file__).resolve().parent.parent

    if repository == output or repository in output.parents:
        raise ValueError("Candidate must remain outside repository")

    if output.exists():
        raise FileExistsError(output)

    payload = build_candidate(
        load_json(args.research),
        load_json(args.catalog),
        load_json(args.approval),
    )

    temporary = output.with_name(output.name + ".tmp")

    with temporary.open("x", encoding="utf-8") as handle:
        json.dump(payload, handle, ensure_ascii=False, indent=2)
        handle.write("\n")

    validate_public(
        load_json(temporary),
        {item["id"] for item in payload["activities"]},
    )

    os.rename(temporary, output)

    print("PUBLIC CANDIDATE V2: GENERATED")
    print("RECORDS: 18/18")
    print("NESTED ALLOWLIST: PASS")
    print("PUBLICATION: NOT PERFORMED")


if __name__ == "__main__":
    main()
