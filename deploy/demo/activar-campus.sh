#!/bin/bash
# Instalación única. Se ejecuta en Uppcoder con campus.py y revision.py ya verificados.
set -euo pipefail
umask 077
base=/home/uppcoder/app/alere
destino="$base/moodle/instalar-actualizado.sh"
cd "$(dirname "$0")"
[[ $(id -u) != 0 && -f $base/activo && ! -L $destino && -x $base/runtime/php ]]
sha=b4d5f0ad587f51d28523de644e80834128eacd92ff57b6ecba25a88de4d1d282
if grep -q 'alere-revision-campus' "$destino"; then
    echo 'El control de cambios ya está instalado.'
    exit 0
fi
printf '%s  %s\n' "$sha" "$destino" | sha256sum -c -
mkdir -p "$base/actualizar"
install -m 0600 campus.py revision.py "$base/actualizar/"
cd "$base"
export PATH="/opt/pixi/.pixi/envs/default/bin:$PATH"
python3 -B actualizar/revision.py campus
test -s revisiones/activa.json
cp -pn "$destino" "$destino.antes-de-git"
nueva=$(mktemp "$base/moodle/.cron-XXXXXXXX")
cat > "$nueva" <<'WRAPPER'
#!/bin/bash
# alere-revision-campus
set -eu
base=/home/uppcoder/app/alere
bash "$base/moodle/instalar-actualizado.sh.antes-de-git" "$@"
if [[ "$1" == cron && "$2" == "$base/campus" ]]; then
    export PATH="/opt/pixi/.pixi/envs/default/bin:$PATH"
    timeout 140 python3 -B "$base/actualizar/revision.py" campus >> "$base/revisiones/registro.log" 2>&1 || echo "Revisar la actualización del complemento" >&2
fi
WRAPPER
bash -n "$nueva"
chmod 0700 "$nueva"
mv "$nueva" "$destino"
echo 'Consulta de demo/alere activada junto al cron del campus.'
