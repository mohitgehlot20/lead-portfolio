from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile, ZIP_DEFLATED
import json

root = (Path(__file__).resolve().parents[1] / "site").resolve()

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.links = []
        self.ids = set()
        self.feed(path.read_text(encoding="utf8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if 'id' in values:
            ident = values['id']
            if ident in self.ids:
                raise ValueError(f"Duplicate ID {ident}")
            self.ids.add(ident)
        for key in ("href", "src"):
            if key in values:
                self.links.append(urlsplit(values[key]))

# Package fresh downloads in the build directory whenever a demo changes.
for folder, filename in (("retries", "Retry-simulator-source.zip"), ("lab", "Energy-Lab-source.zip")):
    archive = root / filename
    with ZipFile(archive, "w", ZIP_DEFLATED) as out:
        for item in sorted((root / folder).iterdir()):
            if item.is_file() and not item.name.startswith("."):
                out.write(item, item.relative_to(root))
    with ZipFile(archive) as check:
        assert check.testzip() is None

pages = {file: Page(file) for file in root.rglob("*.html")}
assert root / "index.html" in pages
count = 0
for file, page in pages.items():
    for url in page.links:
        if url.scheme or url.netloc:
            continue
        path = unquote(url.path)
        target = (file.parent / path).resolve() if path else file
        if target.is_dir():
            target = target / "index.html"
        if root not in target.parents or not target.is_file():
            raise ValueError(f"{file.name} links to missing file {url.geturl()}")
        if url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
            raise ValueError(f"Missing section {url.fragment} in {target}")
        count += 1
manifest = root / "lab/app.webmanifest"
for icon in json.loads(manifest.read_text())["icons"]:
    assert (manifest.parent / icon["src"]).is_file()
assert (root / "Mohit-Gehilot.pdf").read_bytes().startswith(b"%PDF-")
print(f"Checked {count} local references across {len(pages)} pages, plus the resume and app icons.")
