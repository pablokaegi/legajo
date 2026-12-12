"""Desde el repositorio, ejecutar python -X utf8 deploy/demo/paridad.py tras el push.

Consulta las dos demos sin sesión ni credenciales. Devuelve 0 sólo si ambas
coinciden con la rama local demo/alere, incluido su complemento de Moodle.
"""
import json
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from http.client import HTTPException
from pathlib import Path
from urllib import error, request

LEGAJO = "https://legajo.alere.prod.page"
CAMPUS = "https://aonrggh8-laravel-alere-campus.apps-2.websson.cloud"
SHA = r"[0-9a-f]{40}"


def repositorio():
    script = Path(__file__).resolve()
    candidatos = (Path.cwd(), *Path.cwd().parents, *script.parents,
                  script.parents[1] / "legajo-alere-publica")
    for ruta in candidatos:
        if (ruta / ".git").exists() and (ruta / "integraciones/moodle/local/legajolibro").is_dir():
            return ruta
    raise FileNotFoundError("Falta el repositorio de Legajo.")


def esperado():
    repo = repositorio()

    def git(*args):
        return subprocess.check_output(
            ["git", "-C", str(repo), *args], text=True, timeout=15, stderr=subprocess.DEVNULL
        ).strip()
    commit = git("rev-parse", "--verify", "refs/heads/demo/alere^{commit}")
    plugin = git("rev-parse", "--verify", commit + ":integraciones/moodle/local/legajolibro")
    version = json.loads(git("show", commit + ":build/client/_app/version.json"))["version"]
    if not all(re.fullmatch(SHA, s) for s in (commit, plugin)) or not re.fullmatch(r"[\w.-]{1,96}", version):
        raise ValueError("Versión local inválida")
    return dict(commit=commit, version=version, plugin=plugin)


class SinRedireccion(request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def obtener(url):
    req = request.Request(url, headers={"Cache-Control": "no-cache", "User-Agent": "Alere-demo-check/2"})
    try:
        with request.build_opener(SinRedireccion()).open(req, timeout=60) as resp:
            return resp.status, resp.read(1500000).decode("utf-8", "replace")
    except error.HTTPError as exc:
        with exc:
            return exc.code, ""


def verificar(meta, leer=obtener):
    def build(s):
        dato = json.loads(s)
        return dato["version"] == meta["version"] and dato.get("commit", meta["commit"]) == meta["commit"]

    def publicacion(s):
        dato = json.loads(s)
        return all(dato[k] == v for k, v in meta.items())

    controles = [
        ("Ingreso Legajo", LEGAJO + "/auth", lambda s: "Legajo Digital" in s and "Alere" in s),
        ("Salud y versión del servidor Legajo", LEGAJO + "/api/health",
         lambda s: json.loads(s)["status"] == "ok" and build(s)),
        ("Versión Legajo", LEGAJO + "/_app/version.json", build),
        ("Sesión obligatoria", LEGAJO + "/api/moodle/status", None),
        ("Ingreso Moodle", CAMPUS + "/login/index.php", lambda s: 'name="logintoken"' in s and "Alere" in s),
        ("Commit, versión y complemento Moodle", CAMPUS + "/alere-version.json", publicacion),
        ("Commit, versión y complemento Legajo", LEGAJO + "/alere-version.json", publicacion),
    ]

    def probar(control):
        titulo, url, prueba = control
        try:
            estado, cuerpo = leer(url)
            ok = estado in (401, 403) if prueba is None else estado == 200 and prueba(cuerpo)
            return ok, titulo, f"HTTP {estado}"
        except (OSError, ValueError, KeyError, TypeError, HTTPException) as exc:
            return False, titulo, type(exc).__name__

    with ThreadPoolExecutor(max_workers=2) as pool:
        resultados = list(pool.map(probar, controles))
    for ok, titulo, detalle in resultados:
        print("OK" if ok else "REVISAR", titulo, detalle)
    return all(r[0] for r in resultados)


if __name__ == "__main__":
    try:
        objetivo = esperado()
    except (OSError, ValueError, TypeError, KeyError, subprocess.SubprocessError) as exc:
        sys.exit(f"No se pudo leer demo/alere en Git local ({type(exc).__name__}).")
    print("demo/alere", objetivo["commit"], "build", objetivo["version"], "plugin", objetivo["plugin"])
    sys.exit(0 if verificar(objetivo) else 1)
