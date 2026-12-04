from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
source = (ROOT / "artifacts/api-server/src/catalog/productDraftProposals.ts").read_text()
start = source.index("export const productDraftProposalManifest = ") + len("export const productDraftProposalManifest = ")
end = source.index(" as const;", start)
manifest = json.loads(source[start:end])

mapping = {}
failures = []
for draft in manifest["drafts"]:
    slug = draft["slug"]
    candidates = [
        ROOT / "generated-product-images" / f"{slug}.jpg",
        ROOT / "generated-product-images" / "pollinations" / f"{slug}.jpg",
        ROOT / "generated-product-images" / "fallback" / f"{slug}.jpg",
    ]
    path = next((p for p in candidates if p.exists() and p.stat().st_size > 10000), None)
    if not path:
        failures.append({"slug": slug, "error": "missing local asset"})
        print(f"FAIL {slug}: missing local asset", flush=True)
        continue
    print(f"UPLOAD {slug} {path}", flush=True)
    proc = subprocess.run(["manus-upload-file", str(path)], capture_output=True, text=True, cwd=ROOT)
    output = proc.stdout + "\n" + proc.stderr
    match = re.search(r"CDN URL:\s*(https?://\S+)", output)
    if proc.returncode != 0 or not match:
        failures.append({"slug": slug, "error": output[-1000:]})
        print(f"FAIL {slug}: {output[-1000:]}", flush=True)
        continue
    mapping[slug] = {"source": str(path.relative_to(ROOT)), "url": match.group(1)}
    print(f"OK {slug} {mapping[slug]['url']}", flush=True)

(ROOT / "generated-product-images" / "catalog_image_urls.json").write_text(json.dumps(mapping, indent=2) + "\n")
print(json.dumps({"uploaded": len(mapping), "failures": failures}, indent=2), flush=True)
if failures:
    raise SystemExit(1)
