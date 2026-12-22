from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from fecha_cosecha import fecha_cosecha


class TestFechaCosecha(unittest.TestCase):
    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.datos = Path(self.tmp.name)
        (self.datos / "informes").mkdir()

    def informe(self, path, fecha):
        (self.datos / path).write_text(
            f"# Actualización semanal — {fecha} 00:01 (hora de Colombia)\n", encoding="utf-8")

    def test_reconstruccion_no_cambia_fecha(self):
        self.informe("informe.md", "2026-12-21")
        self.assertEqual(fecha_cosecha(self.datos), "2026-12-21")

    def test_respaldo_historico(self):
        (self.datos / "informe.md").write_text("# Diagnóstico de portales", encoding="utf-8")
        self.informe("informes/2026-12-14.md", "2026-12-14")
        self.informe("informes/2026-12-21.md", "2026-12-21")
        self.assertEqual(fecha_cosecha(self.datos), "2026-12-21")

    def test_el_informe_mas_reciente_gana(self):
        self.informe("informe.md", "2026-12-14")
        self.informe("informes/2026-12-21.md", "2026-12-21")
        self.assertEqual(fecha_cosecha(self.datos), "2026-12-21")

    def test_no_inventa_fecha(self):
        with self.assertRaises(ValueError):
            fecha_cosecha(self.datos)

    def test_fecha_incoherente(self):
        self.informe("informes/2026-12-14.md", "2026-12-21")
        with self.assertRaises(ValueError):
            fecha_cosecha(self.datos)


if __name__ == "__main__":
    unittest.main()
