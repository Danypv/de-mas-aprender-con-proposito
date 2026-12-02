"""Integra una construcción completa del buscador sin tocar su cosecha ni su código."""
import argparse
import json
import shutil
import xml.etree.ElementTree as ET
from pathlib import Path

ORIGIN = "https://somosdemas.com"
ROUTE = "/lab/ciencia-en-la-ciudad/"
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"


def assemble(main: Path, search: Path, output: Path, versions: dict):
    # Validar antes de reemplazar nada: un índice incompleto nunca se publica.
    required = ["index.html", "metodo.html", "buscador.js", "pagefind/pagefind.js",
                "datos/resumen.json", "datos/facetas.json", "datos/revistas.json",
                "datos/tendencias.json"]
    for name in required:
        if not (search / name).is_file():
            raise ValueError(f"Construcción incompleta: falta {name}")
    summary = json.loads((search / "datos/resumen.json").read_text())
    facets = json.loads((search / "datos/facetas.json").read_text())
    if summary["publicaciones"] < 0 or len(facets["ids"]) != summary["publicaciones"]:
        raise ValueError("El índice y las cifras de publicaciones no coinciden")
    fragments = search / "pagefind/fragment"
    if any(not (fragments / f"{key}.pf_fragment").is_file() for key in facets["ids"]):
        raise ValueError("Faltan fragmentos del índice")
    if output.exists():
        shutil.rmtree(output)
    output.mkdir(parents=True)
    for name in ["assets", "blog", "ensayos", "lab", "lecturas", "podcast", "videos"]:
        shutil.copytree(main / name, output / name)
    for source in main.iterdir():
        if source.is_file() and (source.suffix in {".html", ".txt", ".xml", ".svg"} or source.name == "CNAME"):
            shutil.copy2(source, output / source.name)
    target = output / ROUTE.strip("/")
    if target.exists():
        shutil.rmtree(target)
    catalog_path = main / 'content/settings/lab.json'
    catalog = json.loads(catalog_path.read_text()) if catalog_path.exists() else None
    visible = catalog is None or any(p['id'] == 'ciencia-en-la-ciudad' and p.get('enabled', True) for p in (catalog.get('projects') or []))
    if visible:
        shutil.copytree(search, target)
    else:
        # The package is rebuilt from scratch; no old page or index is retained.
        target.mkdir(parents=True)
        for name in ['index.html', 'metodo.html']:
            (target / name).write_text('<html lang="es"><head><meta name="robots" content="noindex"><title>Proyecto retirado · DE+</title></head><body><p>Este proyecto ya no está disponible.</p><a href="/lab/">Volver a DE+Lab</a></body></html>')
        (target / 'datos').mkdir()

    summary["sitio"] = ORIGIN + ROUTE
    (target / "datos/resumen.json").write_text(json.dumps(summary, ensure_ascii=False, indent=1))
    for page, suffix in [("index.html", ""), ("metodo.html", "metodo.html")]:
        source = (target / page).read_text()
        url = ORIGIN + ROUTE + suffix
        import re
        source = re.sub(r'\s*<link rel="canonical"[^>]*>', '', source)
        source = re.sub(r'\s*<meta property="og:url"[^>]*>', '', source)
        source = source.replace('</head>', f'  <link rel="canonical" href="{url}">\n  <meta property="og:url" content="{url}">\n</head>')
        (target / page).write_text(source)
    # Activar la tarjeta solo en la publicación que ya contiene el buscador real.
    card = output / "lab/index.html"
    html = card.read_text()
    old = '<button class="lab-boton lab-boton-negro" type="button" disabled aria-describedby="ciencia-estado">Explorar el proyecto</button>'
    new = f'<a class="lab-boton lab-boton-negro" href="{ROUTE}">Explorar el proyecto</a>'
    if old in html:
        html = html.replace(old, new).replace('id="ciencia-estado">En preparación', 'id="ciencia-estado">Disponible')
    elif visible and f'href="{ROUTE}"' not in html:
        raise ValueError("Revisar la tarjeta de Ciencia en la ciudad: cambió su estructura")
    card.write_text(html)
    ET.register_namespace("", NS)
    sitemap = ET.parse(output / "sitemap.xml")
    existing = {node.text for node in sitemap.findall(f".//{{{NS}}}loc")}
    for suffix in (["", "metodo.html"] if visible else []):
        url = ORIGIN + ROUTE + suffix
        if url not in existing:
            entry = ET.SubElement(sitemap.getroot(), f"{{{NS}}}url")
            ET.SubElement(entry, f"{{{NS}}}loc").text = url
    if catalog is not None:
        active_routes = {p.get('url', '') for p in (catalog.get('projects') or []) if p.get('enabled', True)}
        for folder in (output / 'lab').iterdir():
            if not folder.is_dir():
                continue
            prefix = '/lab/' + folder.name + '/'
            if not any(route.startswith(prefix) for route in active_routes):
                shutil.rmtree(folder)
                for entry in list(sitemap.getroot()):
                    loc = entry.find(f'{{{NS}}}loc')
                    if loc is not None and loc.text.startswith(ORIGIN + prefix):
                        sitemap.getroot().remove(entry)
                continue
            for page in folder.rglob('*.html'):
                relative = '/' + page.relative_to(output).as_posix()
                route = relative.removesuffix('index.html') if page.name == 'index.html' else relative
                url = ORIGIN + route
                if url not in {node.text for node in sitemap.findall(f'.//{{{NS}}}loc')}:
                    entry = ET.SubElement(sitemap.getroot(), f'{{{NS}}}url')
                    ET.SubElement(entry, f'{{{NS}}}loc').text = url
    sitemap.write(output / "sitemap.xml", encoding="utf-8", xml_declaration=True)
    publication = json.dumps({**versions, "publicaciones": summary["publicaciones"]})
    (output / 'lab/publicacion.json').write_text(publication)
    if visible:
        (target / 'publicacion.json').write_text(publication)
    if not visible and target.exists():
        shutil.rmtree(target)
    (output / ".nojekyll").touch()
    print(f"Integración lista: {summary['publicaciones']} publicaciones en {ORIGIN}{ROUTE}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--main", type=Path, required=True)
    parser.add_argument("--search", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--main-sha", required=True)
    parser.add_argument("--source-sha", required=True)
    parser.add_argument("--data-sha", required=True)
    args = parser.parse_args()
    assemble(args.main, args.search, args.output,
             {"principal": args.main_sha, "buscador": args.source_sha, "datos": args.data_sha})
