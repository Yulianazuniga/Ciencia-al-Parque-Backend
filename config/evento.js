export const MUNICIPIOS_EVENTO = [
  "Timbío",
  "Santander de Quilichao",
  "Popayán"
];

export const EVENTO_JORNADAS = [
  { municipio: "Timbío", fecha: "2026-11-03", turno: "MANANA" },
  { municipio: "Timbío", fecha: "2026-11-03", turno: "TARDE" },
  {
    municipio: "Santander de Quilichao",
    fecha: "2026-11-04",
    turno: "MANANA"
  },
  {
    municipio: "Santander de Quilichao",
    fecha: "2026-11-04",
    turno: "TARDE"
  },
  { municipio: "Popayán", fecha: "2026-11-05", turno: "MANANA" },
  { municipio: "Popayán", fecha: "2026-11-05", turno: "TARDE" },
  { municipio: "Popayán", fecha: "2026-11-06", turno: "MANANA" },
  { municipio: "Popayán", fecha: "2026-11-06", turno: "TARDE" }
];

export const esJornadaPermitida = ({ municipio, fecha, turno } = {}) =>
  EVENTO_JORNADAS.some(
    (jornada) =>
      jornada.municipio === municipio &&
      jornada.fecha === fecha &&
      jornada.turno === turno
  );
