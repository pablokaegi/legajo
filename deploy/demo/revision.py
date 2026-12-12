"""Lee únicamente la rama pública de la demo. Nunca recibe claves de despliegue."""
import json
import os
import re
import subprocess as sp
import sys
import time
from pathlib import Path
from tempfile import TemporaryDirectory

URL = "https://github.com/pablokaegi/legajo.git"
REF = "refs/heads/demo/alere"
BASE = "d252f4d84027a9522d012ffd2162ef5dbf094ecc"
PLUGIN = "integraciones/moodle/local/legajolibro"
BUILD = "build/client/_app/version.json"
APP = ("build", "drizzle", "package.json", "package-lock.json", "scripts/migrate.mjs",
       "deploy/demo/legajo-init.mjs", "deploy/demo/blitz-politica.mjs")
CAMPUS = Path("/home/uppcoder/app/alere")
SHA = re.compile("[a-f0-9]{40}")


def exigir(ok, mensaje):
    if not ok:
        raise ValueError(mensaje)


def fallo(exc):
    # No volcar variables del entorno, credenciales ni respuestas privadas.
    print("Alere:", str(exc) if type(exc) in (ValueError, RuntimeError)
          else type(exc).__name__, flush=True)


def guardar(path, datos):
    tmp = path.with_name("." + path.name + ".nuevo")
    tmp.write_text(json.dumps(datos, sort_keys=True) + "\n", encoding="utf8")
    tmp.replace(path)


class Rama:
    def __init__(self, directorio):
        self.dir = directorio
        self.repo = self.dir / "rama.git"
        self.dir.mkdir(mode=0o700, exist_ok=True)
        self.estado = self.dir / "activa.json"

    def git(self, *args, entrada=None, trabajo=None):
        env = dict(PATH=os.environ["PATH"], GIT_CONFIG_NOSYSTEM="1", GIT_CONFIG_GLOBAL="/dev/null",
                   GIT_TERMINAL_PROMPT="0", GIT_ALLOW_PROTOCOL="https", LC_ALL="C")
        cmd = ["git", "-c", "http.followRedirects=false", "-c", "core.hooksPath=/dev/null",
               "-c", "core.autocrlf=false", "-c", "fetch.fsckObjects=true"]
        if args[0] != "init":
            cmd.append("--git-dir=" + str(self.repo))
        if trabajo:
            cmd.append("--work-tree=" + str(trabajo))
        return sp.run([*cmd, *args], check=True, cwd=trabajo or self.dir,
                      env=env, input=entrada, timeout=65, stdout=sp.PIPE).stdout

    def nueva(self, anterior):
        ref = anterior["commit"] if anterior else BASE
        exigir(SHA.fullmatch(ref), "Estado local inválido")
        if not (self.repo / "HEAD").is_file():
            self.git("init", "--bare", "-q", str(self.repo))
        self.git("fetch", "--quiet", "--no-tags", URL, REF + ":refs/heads/alere")
        commit = self.git("rev-parse", "refs/heads/alere").decode().strip()
        if anterior and commit == ref:
            return None
        self.git("merge-base", "--is-ancestor", ref, commit)
        plugin = self.git("rev-parse", commit + ":" + PLUGIN).decode().strip()
        version = json.loads(self.git("show", commit + ":" + BUILD))["version"]
        exigir(SHA.fullmatch(plugin) and re.fullmatch(r"[0-9]{10,16}", version), "Build inválido")
        return dict(commit=commit, plugin=plugin, version=version)

    def extraer(self, commit, rutas, stage):
        archivos = []
        total = 0
        for item in self.git("ls-tree", "-rlz", commit, "--", *rutas).split(b"\0"):
            if not item:
                continue
            info, nombre = item.split(b"\t", 1)
            modo, tipo, _, tam = info.split()
            exigir(modo in (b"100644", b"100755") and tipo == b"blob",
                   "Archivo irregular en la publicación")
            exigir(not any(p.startswith(b".") or not p for p in nombre.split(b"/"))
                   and b"\\" not in nombre, "Ruta no permitida")
            total += int(tam)
            archivos.append(nombre)
        limite = 2 if rutas == (PLUGIN,) else 96
        exigir(0 < total < limite * 1024**2 and len(archivos) < 4000, "Paquete fuera del límite")
        self.git("read-tree", commit)
        self.git("checkout-index", "-z", "--stdin", trabajo=stage,
                 entrada=b"\0".join(archivos) + b"\0")

    def aplicar(self, publicar, rutas):
        anterior = json.loads(self.estado.read_text()) if self.estado.is_file() else None
        meta = self.nueva(anterior)
        if meta is None:
            return
        print("Preparando", meta["commit"][:12], flush=True)
        with TemporaryDirectory(dir=self.dir, prefix="preparar-") as tmp:
            stage = Path(tmp)
            self.extraer(meta["commit"], rutas, stage)
            publicar(stage, meta, anterior)
            guardar(self.estado, meta)
            print("Publicada", meta["commit"][:12], flush=True)


def campus():
    import fcntl
    from campus import publicar
    exigir((CAMPUS / "activo").is_file() and os.geteuid() != 0, "Fuera de la demo")
    rama = Rama(CAMPUS / "revisiones")
    with (rama.dir / "lock").open("w") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        marca = rama.dir / "consulta"
        if marca.exists() and time.time() - marca.stat().st_mtime < 175:
            return
        marca.touch()
        rama.aplicar(publicar, (PLUGIN,))


if __name__ == "__main__":
    os.umask(0o077)
    try:
        exigir(sys.argv[1:] == ["campus"], "Uso: revision.py campus")
        campus()
    except Exception as error:
        fallo(error)
        sys.exit(1)
