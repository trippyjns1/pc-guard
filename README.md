# pc-guard 🛡️

Auditoría de seguridad rápida y de **solo lectura** para Windows. No modifica nada en tu sistema: solo revisa y te dice qué mejorar.

## Qué revisa
- Windows Defender (antivirus, tiempo real, firmas)
- Firewall en todos los perfiles
- Control de cuentas de usuario (UAC)
- Puertos abiertos hacia la red
- Programas sospechosos al inicio

## Uso
```bash
git clone https://github.com/trippyjns1/pc-guard
cd pc-guard
npm install
npm run build
npm start          # reporte en consola
npm start -- --json  # reporte en JSON
```
Para resultados completos, ejecútalo en una terminal como administrador.

## Contribuir
Cada revisión es un archivo en `src/checks/`. Crea uno nuevo siguiendo la interfaz `Check` y agrégalo en `src/index.ts`.

## Licencia
MIT