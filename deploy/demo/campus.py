"""Publicación del complemento en el Moodle de demostración de Uppcoder."""
import ctypes
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

RAIZ = Path("/home/uppcoder/app/alere")
ORIGEN = "https://aonrggh8-laravel-alere-campus.apps-2.websson.cloud"
BASE = "2838a047b21b09bd654594bcca2097427a884023"
MOODLE = "82dc9e97cdebc2a118b420729a64d808ffa30076afb343205f89883b2256f0d1"


def exigir(ok, mensaje):
    if not ok:
        raise RuntimeError(mensaje)


def objeto(tipo, datos):
    return hashlib.sha1(tipo + b" " + str(len(datos)).encode() + b"\0" + datos).digest()


def arbol(ruta):
    """El paquete inicial puede tener CRLF o permisos distintos al clon de Git."""
    exigir(not ruta.is_symlink(), "Enlace en el complemento")
    if ruta.is_file():
        return objeto(b"blob", ruta.read_bytes().replace(b"\r\n", b"\n"))
    exigir(ruta.is_dir(), "Entrada inválida en el complemento")
    lineas = []
    for p in sorted(ruta.iterdir(), key=lambda p: os.fsencode(p.name) + (b"/" if p.is_dir() else b"")):
        modo = b"40000 " if p.is_dir() else b"100644 "
        lineas.append(modo + os.fsencode(p.name) + b"\0" + arbol(p))
    return objeto(b"tree", b"".join(lineas))


def intercambiar(a, b):
    # Linux renameat2(AT_FDCWD, a, AT_FDCWD, b, RENAME_EXCHANGE).
    cambio = ctypes.CDLL(None, use_errno=True).renameat2
    if cambio(-100, os.fsencode(a), -100, os.fsencode(b), 2) != 0:
        raise OSError(ctypes.get_errno(), "Falló el intercambio atómico del complemento")


def php(*args):
    subprocess.run([RAIZ / "runtime/php", "-d", "max_input_vars=5000", "-d", "memory_limit=384M",
                    "-d", "zend.exception_ignore_args=1", *args], check=True, timeout=40,
                   stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def publicar(stage, meta, anterior):
    campus = RAIZ / "campus"
    web = campus / "moodle/public"
    activo = web / "local/legajolibro"
    copia = RAIZ / "moodle/legajolibro"
    nuevo = stage / "integraciones/moodle/local/legajolibro"
    privado = campus / "privado/config.json"
    marca = campus / "moodle/.alere-5.1.10"
    exigir(stage.resolve().is_relative_to(RAIZ / "revisiones") and stage != RAIZ / "revisiones",
           "Carpeta de revisión ajena a la demo")
    exigir(all(p.resolve(strict=True) == p for p in (activo, copia, nuevo, privado, marca))
           and marca.read_text().strip() == MOODLE
           and json.loads(privado.read_bytes())["origen"] == ORIGEN, "Revisá el destino de Moodle")
    exigir(set(meta) == {"commit", "version", "plugin"} and re.fullmatch(r"[A-Za-z0-9._-]{1,96}", meta["version"])
           and all(re.fullmatch("[0-9a-f]{40}", meta[k]) for k in ("commit", "plugin")), "Revisión inválida")
    anterior_sha = anterior["plugin"] if anterior else BASE
    exigir(arbol(activo).hex() == arbol(copia).hex() == anterior_sha, "El complemento local tiene cambios")
    exigir(arbol(nuevo).hex() == meta["plugin"], "El complemento difiere de Git")
    exigir(all(arbol(activo / p) == arbol(nuevo / p) for p in ("db", "version.php")),
           "La revisión requiere una actualización manual de Moodle")
    control = (RAIZ / "moodle/control.php", "verificar", campus)
    purga = campus / "moodle/admin/cli/purge_caches.php"
    php(*control)  # Comprueba marca de la base, curso, tiempos y cron antes de escribir.
    aplicados = []
    with tempfile.TemporaryDirectory(dir=stage) as temporal:
        tmp = Path(temporal)
        informe = tmp / "alere-version.json"
        informe.write_text(json.dumps(meta) + "\n", encoding="ascii")
        try:
            if meta["plugin"] != anterior_sha:
                for archivo in nuevo.rglob("*.php"):
                    php("-l", archivo)
                for destino in (copia, activo):
                    candidato = shutil.copytree(nuevo, tmp / str(len(aplicados)))
                    intercambiar(destino, candidato)
                    aplicados.append((destino, candidato))
                php(purga)
                php(*control)
            os.replace(informe, web / "alere-version.json")
        except BaseException:
            for par in reversed(aplicados):
                intercambiar(*par)
            if aplicados:
                php(purga)
            raise
