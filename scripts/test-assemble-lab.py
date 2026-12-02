"""Comprueba publicación integrada y rechazo de índices incompletos, sin red."""
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("assemble_lab", Path(__file__).with_name("assemble-lab.py"))
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class Integration(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        root = Path(self.temp.name)
        self.main, self.search, self.output = root / "main", root / "search", root / "output"
        for folder in ["assets", "blog", "ensayos", "lab", "lecturas", "podcast", "videos"]:
            (self.main / folder).mkdir(parents=True)
        (self.main / "index.html").write_text("Portada DE+")
        (self.main / "lab/index.html").write_text('<span id="ciencia-estado">En preparación</span><button class="lab-boton lab-boton-negro" type="button" disabled aria-describedby="ciencia-estado">Explorar el proyecto</button>')
        (self.main / "sitemap.xml").write_text(f'<urlset xmlns="{module.NS}"><url><loc>https://somosdemas.com/</loc></url></urlset>')
        (self.search / "datos").mkdir(parents=True)
        (self.search / "pagefind/fragment").mkdir(parents=True)
        for name in ["index.html", "metodo.html"]:
            (self.search / name).write_text('<html><head></head><body><a href="metodo.html">Método</a></body></html>')
        for name in ["buscador.js", "pagefind/pagefind.js", "pagefind/fragment/abc.pf_fragment"]:
            (self.search / name).write_text("contenido")
        for name, data in {"resumen": {"publicaciones": 1}, "facetas": {"ids": ["abc"]}, "revistas": [], "tendencias": {}}.items():
            (self.search / f"datos/{name}.json").write_text(json.dumps(data))
        self.versions = {"principal": "m", "buscador": "s", "datos": "d"}

    def test_integrates_and_preserves_sources(self):
        module.assemble(self.main, self.search, self.output, self.versions)
        target = self.output / "lab/ciencia-en-la-ciudad"
        self.assertEqual((self.output / "index.html").read_text(), "Portada DE+")
        self.assertIn('href="/lab/ciencia-en-la-ciudad/"', (self.output / "lab/index.html").read_text())
        self.assertIn("Disponible", (self.output / "lab/index.html").read_text())
        self.assertIn("En preparación", (self.main / "lab/index.html").read_text())
        self.assertEqual(json.loads((target / "datos/resumen.json").read_text())["sitio"], module.ORIGIN + module.ROUTE)
        self.assertNotIn("sitio", json.loads((self.search / "datos/resumen.json").read_text()))
        self.assertIn('href="metodo.html"', (target / "index.html").read_text())
        self.assertIn(module.ORIGIN + module.ROUTE + "metodo.html", (target / "metodo.html").read_text())
        self.assertEqual(json.loads((target / "publicacion.json").read_text())["datos"], "d")
        self.assertIn(module.ORIGIN + module.ROUTE, (self.output / "sitemap.xml").read_text())

    def test_missing_fragment_does_not_replace_previous_output(self):
        self.output.mkdir()
        (self.output / "index.html").write_text("Versión anterior")
        (self.search / "pagefind/fragment/abc.pf_fragment").unlink()
        with self.assertRaisesRegex(ValueError, "fragmentos"):
            module.assemble(self.main, self.search, self.output, self.versions)
        self.assertEqual((self.output / "index.html").read_text(), "Versión anterior")

    def test_withdrawn_project_removes_page_and_sitemap(self):
        (self.main / 'content/settings').mkdir(parents=True)
        (self.main / 'content/settings/lab.json').write_text('{"projects": []}')
        (self.main / 'lab/index.html').write_text('<html><head></head><body>DE+Lab</body></html>')
        module.assemble(self.main, self.search, self.output, self.versions)
        self.assertFalse((self.output / 'lab/ciencia-en-la-ciudad').exists())
        self.assertNotIn(module.ORIGIN + module.ROUTE, (self.output / 'sitemap.xml').read_text())

    def test_inconsistent_count_is_rejected(self):
        (self.search / "datos/facetas.json").write_text('{"ids": []}')
        with self.assertRaisesRegex(ValueError, "no coinciden"):
            module.assemble(self.main, self.search, self.output, self.versions)


if __name__ == "__main__":
    unittest.main()
