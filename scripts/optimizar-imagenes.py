"""Genera versiones web reducidas de los insumos del kit (PLAN §9: peso inicial <= 600 KB).
Los originales de public/assets/ no se tocan; las copias van a public/assets/web/.
Uso: python scripts/optimizar-imagenes.py
"""
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent / "public" / "assets"
WEB = RAIZ / "web"

def reducir(origen: Path, destino: Path, ancho: int, calidad: int):
    destino.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(origen) as im:
        if im.width > ancho:
            alto = round(im.height * ancho / im.width)
            im = im.resize((ancho, alto), Image.LANCZOS)
        im.save(destino, "WEBP", quality=calidad, method=6)
    print(f"{destino.relative_to(RAIZ)}  {destino.stat().st_size // 1024} KB")

for f in sorted((RAIZ / "ilustraciones").glob("*.webp")):
    reducir(f, WEB / "ilustraciones-480" / f.name, 480, 78)
for f in sorted((RAIZ / "recortes").glob("*.webp")):
    reducir(f, WEB / "recortes-360" / f.name, 360, 80)
reducir(RAIZ / "mapa-fondo-pintado.webp", WEB / "mapa-fondo-1400.webp", 1400, 70)
reducir(RAIZ / "locomotora.webp", WEB / "locomotora-640.webp", 640, 85)

# Estampillas del «universo» del hero: pequeñas para no pasar el presupuesto.
for n in ("09", "04", "07", "19", "20", "22"):
    for f in (RAIZ / "ilustraciones").glob(f"{n}-*.webp"):
        reducir(f, WEB / "universo" / f.name, 280, 72)
