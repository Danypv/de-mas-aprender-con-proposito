"""Fecha real del último corte semanal, independiente del título del commit."""
from datetime import datetime, timedelta, timezone
from pathlib import Path
import re
import sys

COLOMBIA = timezone(timedelta(hours=-5))
CABECERA = re.compile(r"# Actualización semanal — (\d{4}-\d{2}-\d{2} \d{2}:\d{2}) \(hora de Colombia\)")


def fecha_cosecha(datos: Path) -> str:
    candidatos = []
    for ruta in (datos / "informe.md", *sorted((datos / "informes").glob("*.md"))):
        if not ruta.is_file():
            continue
        with ruta.open(encoding="utf-8") as archivo:
            cabecera = CABECERA.fullmatch(archivo.readline().strip())
        if not cabecera:
            continue
        fecha = datetime.strptime(cabecera[1], "%Y-%m-%d %H:%M").replace(tzinfo=COLOMBIA)
        if ruta.parent.name == "informes" and ruta.stem != fecha.date().isoformat():
            raise ValueError(f"Fecha incoherente en {ruta.name}")
        if fecha > datetime.now(COLOMBIA):
            raise ValueError(f"El informe contiene una fecha futura: {ruta}")
        candidatos.append((fecha, ruta))
    if not candidatos:
        raise ValueError("No se encontró un informe semanal fechado; no se publica una fecha inventada.")
    fecha, ruta = max(candidatos, key=lambda x: x[0])
    print(f"Fecha de cosecha confirmada en {ruta}: {fecha.date()}", file=sys.stderr)
    return fecha.date().isoformat()


if __name__ == "__main__":
    print(fecha_cosecha(Path(sys.argv[1])))
