#!/usr/bin/env bash
# Cria e liga o emulador Android do E2E no runner do GitHub (ADR 0273).
# Usa o SDK do Android que já vem no runner. O emulador continua ligado para os próximos passos.
set -euo pipefail

IMAGEM='system-images;android-34;default;x86_64'
FERRAMENTAS="$ANDROID_HOME/cmdline-tools/latest/bin"
ADB="$ANDROID_HOME/platform-tools/adb"
export ANDROID_AVD_HOME="$RUNNER_TEMP/avd"
mkdir -p "$ANDROID_AVD_HOME"

# Sem a virtualização liberada, o emulador leva muitos minutos só para ligar.
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' |
  sudo tee /etc/udev/rules.d/99-kvm4all.rules >/dev/null
sudo udevadm control --reload-rules
sudo udevadm trigger --name-match=kvm

echo 'Instalando o emulador e a imagem do Android...'
# O `yes` termina com erro quando o sdkmanager fecha a entrada: aqui isso é o esperado.
(yes || true) | "$FERRAMENTAS/sdkmanager" --install emulator platform-tools "$IMAGEM" >/dev/null
echo no | "$FERRAMENTAS/avdmanager" create avd --name e2e --package "$IMAGEM" --device pixel_6
echo 'disk.dataPartition.size=4G' >>"$ANDROID_AVD_HOME/e2e.avd/config.ini"

nohup "$ANDROID_HOME/emulator/emulator" -avd e2e -no-window -no-audio -no-boot-anim -no-snapshot \
  -no-metrics -gpu swiftshader_indirect -memory 4096 -cores 4 >"$RUNNER_TEMP/emulador.log" 2>&1 &

echo 'Esperando o Android ligar...'
ligou() { [ "$("$ADB" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ]; }
for _ in $(seq 150); do
  if ligou; then break; fi
  sleep 2
done
if ! ligou; then
  echo 'O emulador não ligou em 5 minutos.'
  tail -n 50 "$RUNNER_TEMP/emulador.log"
  exit 1
fi

# Sem animação, o Maestro não espera transição.
for escala in window_animation_scale transition_animation_scale animator_duration_scale; do
  "$ADB" shell settings put global "$escala" 0
done
echo 'Emulador ligado.'
