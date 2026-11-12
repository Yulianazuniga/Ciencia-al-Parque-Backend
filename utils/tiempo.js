import { HORA_CORTE_MANANA } from "../config/config.js";

const BOGOTA_OFFSET_HORAS = 5;

export const TURNOS = ["MANANA", "TARDE"];

export const sufijoTurno = (turno) => (turno === "MANANA" ? "M" : "T");

export const claveJornada = (fecha, turno) => `${fecha}-${sufijoTurno(turno)}`;

export const rangoJornada = (fecha, turno) => {
  const [year, month, day] = fecha.split("-").map(Number);
  const inicioHora = turno === "MANANA" ? 0 : HORA_CORTE_MANANA;
  const finHora = turno === "MANANA" ? HORA_CORTE_MANANA : 24;

  const inicio = new Date(Date.UTC(year, month - 1, day, inicioHora + BOGOTA_OFFSET_HORAS, 0, 0));
  const fin = new Date(Date.UTC(year, month - 1, day, finHora + BOGOTA_OFFSET_HORAS, 0, 0) - 1);

  return { inicio, fin };
};
