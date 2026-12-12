"""Supervisor del contenedor Blitz de Alere. La imagen es el último recurso."""
import json
import os
from pathlib import Path
import shutil
import signal
import subprocess as sp
import time
import urllib.request

from revision import APP, BUILD, SHA, Rama, exigir, fallo, guardar

IMAGEN = Path("/app")
VOLUMEN = Path("/var/legajo-demo")
PUERTO = int(os.getenv("PORT", "8080"))
DETENER = False


def terminar(*_):
    global DETENER
    DETENER = True


def parar(proc):
    if proc is not None and proc.poll() is None:
        proc.terminate()
        try:
            proc.wait(timeout=8)
        except sp.TimeoutExpired:
            proc.kill()
            proc.wait()


def iniciar(carpeta, puerto=PUERTO):
    env = {**os.environ, "PORT": str(puerto), "SHUTDOWN_TIMEOUT": "5"}
    if puerto != PUERTO:
        env["HOST"] = "127.0.0.1"
    proc = sp.Popen(["node", "build/index.js"], cwd=carpeta, env=env)
    http = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    try:
        for _ in range(75):
            if DETENER or proc.poll() is not None:
                break
            try:
                with http.open(f"http://127.0.0.1:{puerto}/api/health", timeout=1) as resp:
                    if json.load(resp)["status"] == "ok" and proc.poll() is None:
                        return proc
            except OSError:
                time.sleep(0.25)
        raise RuntimeError("Legajo no pasó el control de arranque")
    except BaseException:
        parar(proc)
        raise


def preparar(stage, meta):
    exigir(json.loads((stage / BUILD).read_text())["version"] == meta["version"],
           "La compilación no corresponde al commit")
    mismos = all((stage / n).read_bytes() == (IMAGEN / n).read_bytes()
                 for n in ("package.json", "package-lock.json"))
    if mismos:
        (stage / "node_modules").symlink_to(IMAGEN / "node_modules", target_is_directory=True)
    else:
        # El instalador no recibe las claves de la aplicación ni ejecuta scripts de terceros.
        sp.run(["npm", "ci", "--omit=dev", "--ignore-scripts", "--no-audit", "--no-fund"],
               cwd=stage, env={"PATH": os.environ["PATH"], "HOME": "/tmp"}, check=True, timeout=160)
    guardar(stage / "build/client/alere-version.json", meta)
    sp.run(["node", "deploy/demo/legajo-init.mjs"], cwd=stage, check=True, timeout=210)
    parar(iniciar(stage, 18081 if PUERTO != 18081 else 18082))


class Servicio:
    def __init__(self, rama):
        self.rama = rama
        self.proc = None
        self.activa = IMAGEN
        if rama.estado.exists():
            commit = json.loads(rama.estado.read_text())["commit"]
            exigir(SHA.fullmatch(commit), "Identificador local inválido")
            candidata = rama.dir / commit
            if (candidata / "build/index.js").is_file() and not candidata.is_symlink():
                self.activa = candidata

    def publicar(self, stage, meta, anterior):
        preparar(stage, meta)
        exigir(not DETENER, "Cambio interrumpido por el cierre del contenedor")
        nueva = self.rama.dir / meta["commit"]
        if nueva.exists():
            exigir(nueva != self.activa and not nueva.is_symlink(), "Versión ya activa")
            shutil.rmtree(nueva)
        stage.rename(nueva)
        parar(self.proc)
        try:
            self.proc = iniciar(nueva)
        except Exception:
            if not DETENER:
                self.proc = iniciar(self.activa)
            raise
        previa = self.activa
        self.activa = nueva
        for d in self.rama.dir.iterdir():
            if SHA.fullmatch(d.name) and d not in (previa, nueva) and d.is_dir() and not d.is_symlink():
                shutil.rmtree(d, ignore_errors=True)

    def ejecutar(self):
        try:
            self.proc = iniciar(self.activa)
            while not DETENER:
                try:
                    self.rama.aplicar(self.publicar, APP)
                except Exception as exc:
                    fallo(exc)
                for _ in range(180):
                    if DETENER:
                        break
                    if self.proc.poll() is not None:
                        raise RuntimeError("Se detuvo el proceso web")
                    time.sleep(1)
        finally:
            parar(self.proc)


if __name__ == "__main__":
    os.umask(0o077)
    signal.signal(signal.SIGTERM, terminar)
    signal.signal(signal.SIGINT, terminar)
    exigir(Path("/etc/alere-demo-blitz").is_file() and os.geteuid() != 0 and
           os.environ.get("LEGAJO_DEMO_PROVEEDOR") == "blitz-uppcoder", "Fuera de Blitz")
    Servicio(Rama(VOLUMEN / "revisiones")).ejecutar()
