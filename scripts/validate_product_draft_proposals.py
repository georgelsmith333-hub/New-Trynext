from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_product_draft_proposals import build_manifest

EXPECTED_RANGES = {
    "mug": (550, 699),
    "white-sublimation-water-bottle": (699, 750),
    "short-sleeve-t-shirt": (450, 650),
    "long-sleeve-shirt": (799, 850),
    "hoodie": (1299, 1299),
    "cap": (399, 599),
}


def validate(manifest: dict) -> list[str]:
    errors: list[str] = []
    drafts = manifest["drafts"]
    if len(drafts) != 60:
        errors.append(f"expected 60 drafts, found {len(drafts)}")
    if manifest["status"] != "review-only":
        errors.append("manifest must remain review-only")
    for flag in ("customerFacing", "importable", "purchasable"):
        if manifest[flag] is not False:
            errors.append(f"manifest {flag} must be false")
    for family in manifest["families"]:
        family_drafts = [d for d in drafts if d["family"] == family["family"]]
        if len(family_drafts) != 10:
            errors.append(f"{family['family']} expected 10 drafts, found {len(family_drafts)}")
        expected = EXPECTED_RANGES[family["family"]]
        actual = (family["priceProposal"]["min"], family["priceProposal"]["max"])
        if actual != expected:
            errors.append(f"{family['family']} range {actual} != {expected}")
        for draft in family_drafts:
            for flag in ("customerFacing", "importable", "purchasable"):
                if draft[flag] is not False:
                    errors.append(f"{draft['draftId']} {flag} must be false")
            if draft["priceProposal"] != family["priceProposal"]:
                errors.append(f"{draft['draftId']} does not inherit its family proposal")
            if not draft["unresolvedFacts"]:
                errors.append(f"{draft['draftId']} is missing unresolved facts")
    return errors


def main() -> None:
    manifest = build_manifest()
    errors = validate(manifest)
    if errors:
        for error in errors:
            print(f"ERROR: {error}")
        raise SystemExit(1)
    print("product draft proposal manifest valid: 60 drafts, 6 families, review-only flags and ranges pass")


if __name__ == "__main__":
    main()
