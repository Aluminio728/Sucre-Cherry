"""Sucré Cherry — revisión local de enlaces y recursos (solo lectura).

Coloca este archivo en la carpeta de index.html y ejecútalo con Python.
No edita el sitio, no abre enlaces externos y no necesita instalar paquetes.
"""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import re

RAIZ = Path(__file__).resolve().parent


class Pagina(HTMLParser):
    def __init__(self, ruta):
        super().__init__(convert_charrefs=True)
        self.ruta = ruta
        self.ids = Counter()
        self.referencias = []
        self.etiquetas = []
        self.avisos = []
        self.productos = []
        self.feed(ruta.read_text(encoding="utf-8-sig"))

    def handle_starttag(self, tag, atributos):
        a = dict(atributos)
        linea = self.getpos()[0]
        if a.get("id"):
            self.ids[a["id"]] += 1
        if tag == "label" and a.get("for"):
            self.etiquetas.append((a["for"], linea))
        if tag == "img" and "alt" not in a:
            self.avisos.append(f"Línea {linea}: imagen sin atributo alt.")
        atributo = {"a": "href", "img": "src", "script": "src",
                    "link": "href", "source": "src"}.get(tag)
        if atributo and a.get(atributo):
            self.referencias.append((tag, a[atributo], linea))
        if tag == "a" and "producto=" in (a.get("href") or ""):
            self.productos.extend(re.findall(r"[?&]producto=([a-z]+-\d+)", a["href"]))

    handle_startendtag = handle_starttag


def resolver(pagina, url):
    partes = urlsplit(url)
    if partes.scheme or partes.netloc or url.startswith("//"):
        return None, ""
    ruta = unquote(partes.path)
    if not ruta:
        return pagina, unquote(partes.fragment)
    destino = ((RAIZ / ruta.lstrip("/")) if ruta.startswith("/")
               else (pagina.parent / ruta)).resolve()
    if not destino.is_relative_to(RAIZ):
        return None, ""
    if destino.is_dir():
        destino = destino / "index.html"
    return destino, unquote(partes.fragment)


def revisar():
    paginas = {}
    incidencias = []
    for p in sorted(RAIZ.rglob("*.html")):
        if any(x in {".git", "node_modules", ".venv"} for x in p.relative_to(RAIZ).parts):
            continue
        try:
            paginas[p.resolve()] = Pagina(p)
        except (OSError, UnicodeError, ValueError) as e:
            incidencias.append(f"{p.relative_to(RAIZ)}: no se pudo leer ({e}).")
    referencias = 0
    codigo = RAIZ / "script.js"
    # Las anclas dinámicas de producto solo se aceptan si el JS contiene
    # el generador correspondiente y se encontró el identificador en el HTML.
    genera_anclas = codigo.is_file() and "tarjeta.id = 'producto-' + clave" in codigo.read_text(encoding="utf-8-sig", errors="replace")
    for ruta, p in paginas.items():
        nombre = ruta.relative_to(RAIZ)
        for id_, n in p.ids.items():
            if n > 1:
                incidencias.append(f"{nombre}: id repetido #{id_} ({n} veces).")
        for id_, linea in p.etiquetas:
            if id_ not in p.ids:
                incidencias.append(f"{nombre}:{linea}: label sin campo #{id_}.")
        for aviso in p.avisos:
            incidencias.append(f"{nombre}: {aviso}")
        for tag, url, linea in p.referencias:
            try:
                destino, fragmento = resolver(ruta, url)
            except ValueError:
                incidencias.append(f"{nombre}:{linea}: URL no válida ({url}).")
                continue
            if destino is None:
                continue
            referencias += 1
            if not destino.is_file():
                incidencias.append(f"{nombre}:{linea}: falta {url}")
                continue
            if tag == "a" and fragmento and destino in paginas:
                objetivo = paginas[destino]
                dinamica = genera_anclas and fragmento.startswith("producto-") and fragmento[len("producto-"):] in objetivo.productos
                if fragmento not in objetivo.ids and not dinamica:
                    incidencias.append(f"{nombre}:{linea}: sección no localizada {url} (podría ser dinámica).")

    print("AUDITORÍA SUCRÉ CHERRY")
    print(f"Páginas: {len(paginas)} | Referencias locales: {referencias}")
    print(f"Avisos: {len(incidencias)}")
    print("\n".join(incidencias) if incidencias else "No se detectaron incidencias estáticas.")
    print("\nNo verifica interacciones, CSS visual, enlaces externos ni seguridad real.")


if __name__ == "__main__":
    revisar()
