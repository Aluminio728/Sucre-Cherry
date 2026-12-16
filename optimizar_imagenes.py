"""Sucré Cherry: añade atributos de carga a las imágenes existentes.
No comprime ni cambia las fotos. Sin dependencias externas.
Por defecto solo muestra qué archivos cambiarían.
"""
import argparse
import re
import shutil
import tempfile
from html.parser import HTMLParser
from pathlib import Path

VACIOS = set("area base br col embed hr img input link meta param source track wbr".split())


class OptimizarHTML(HTMLParser):
    def __init__(self, texto):
        super().__init__(convert_charrefs=False)
        self.texto = texto
        self.inicios = [0] + [m.end() for m in re.finditer("\n", texto)]
        self.pila = []
        self.ediciones = []
        self.productos = 0

    def procesar(self, tag, attrs, autocerrado=False):
        datos = dict(attrs)
        clases = set((datos.get("class") or "").split())
        if tag == "img":
            src = datos.get("src") or ""
            # Solo imágenes locales de la carpeta img. No tocamos SVG inline,
            # imágenes externas, plantillas, comentarios ni scripts.
            if re.match(r"^(?:\./)?img/", src, re.I) and not any(
                t in {"template", "noscript"} for t, _ in self.pila
            ):
                contexto = set().union(*(c for _, c in self.pila), clases)
                etiquetas = {t for t, _ in self.pila}
                attrs_nuevos = []
                producto = {"product-grid", "product-visual"} <= contexto
                principal = {"hero", "hero-photo"} <= contexto
                if producto:
                    self.productos += 1
                secundaria = (
                    (producto and self.productos > 3)
                    or "footer" in etiquetas
                    or bool(contexto & {"recipe-photo", "founder-grid", "proof-photo"})
                )
                if "decoding" not in datos:
                    attrs_nuevos.append('decoding="async"')
                if "loading" not in datos and secundaria and not principal:
                    attrs_nuevos.append('loading="lazy"')
                if principal and "fetchpriority" not in datos and datos.get("loading") != "lazy":
                    attrs_nuevos.append('fetchpriority="high"')
                if attrs_nuevos:
                    raw = self.get_starttag_text()
                    fila, columna = self.getpos()
                    posicion = self.inicios[fila - 1] + columna
                    # Insertar antes de > o />; todo el resto conserva sus bytes.
                    cierre = len(raw) - (2 if raw.endswith("/>") else 1)
                    if raw.endswith(">"):
                        self.ediciones.append((posicion + cierre, " " + " ".join(attrs_nuevos)))
        elif not autocerrado and tag not in VACIOS:
            self.pila.append((tag, clases))

    def handle_starttag(self, tag, attrs):
        self.procesar(tag, attrs)

    def handle_startendtag(self, tag, attrs):
        self.procesar(tag, attrs, True)

    def handle_endtag(self, tag):
        for i in range(len(self.pila)-1, -1, -1):
            if self.pila[i][0] == tag:
                del self.pila[i:]
                break


def optimizar(texto):
    analizador = OptimizarHTML(texto)
    analizador.feed(texto)
    analizador.close()
    resultado = texto
    for posicion, insercion in reversed(analizador.ediciones):
        resultado = resultado[:posicion] + insercion + resultado[posicion:]
    return resultado, len(analizador.ediciones)


def main():
    argumentos = argparse.ArgumentParser(description=__doc__)
    argumentos.add_argument("--aplicar", action="store_true", help="Guardar cambios con copias de seguridad.")
    args = argumentos.parse_args()
    raiz = Path(__file__).resolve().parent
    if not (raiz / "index.html").is_file() or not (raiz / "img").is_dir():
        print("Coloca este archivo junto a index.html y la carpeta img de Sucré Cherry.")
        return
    pendientes = []
    for archivo in sorted(raiz.glob("*.html")):
        if not archivo.is_file() or archivo.is_symlink():
            continue
        contenido = archivo.read_bytes()
        try:
            texto = contenido.decode("utf-8")
        except UnicodeDecodeError:
            print(f"Omitido: {archivo.name} (codificación distinta de UTF-8)")
            continue
        nuevo, total = optimizar(texto)
        if total:
            print(f"{archivo.name}: {total} imágenes con atributos nuevos")
            pendientes.append((archivo, contenido, nuevo.encode("utf-8")))
    if not pendientes:
        print("No hay atributos nuevos que añadir.")
        return
    if not args.aplicar:
        print("\nSolo revisión. No se ha cambiado ningún archivo.")
        print("Para aplicar: python optimizar_imagenes.py --aplicar")
        return
    respaldo = Path(tempfile.mkdtemp(prefix="respaldo_imagenes_", dir=raiz))
    # Crear todos los respaldos antes de escribir cualquier HTML.
    for archivo, original, nuevo in pendientes:
        if archivo.read_bytes() != original:
            print(f"{archivo.name} cambió durante la revisión. No se aplicaron cambios.")
            return
        shutil.copy2(archivo, respaldo / archivo.name)
    for archivo, original, nuevo in pendientes:
        archivo.write_bytes(nuevo)
    print(f"\nListo. Copias originales en: {respaldo.name}")
    print("No se modificó ningún archivo de imagen ni sus rutas.")


if __name__ == "__main__":
    main()
