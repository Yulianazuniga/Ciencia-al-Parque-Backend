import { z } from "zod";
import mongoose from "mongoose";
import { Jornada } from "../../models/Jornada.js";
import { Asistencia } from "../../models/Asistencia.js";
import { esJornadaPermitida } from "../../config/evento.js";

export const listQuerySchema = z.object({
  conRegistros: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => value === "true")
});

export const getJornadaPermitida = async (id) => {
  if (!mongoose.isValidObjectId(id)) return null;

  const jornada = await Jornada.findById(id);
  if (!jornada || !jornada.activa || !esJornadaPermitida(jornada)) {
    return null;
  }
  return jornada;
};

export const getEvento = async () => {
  const jornadas = await Jornada.find({ activa: true })
    .sort({ fecha: 1, turno: 1 })
    .lean();

  return jornadas.filter(esJornadaPermitida).map((jornada) => ({
    id: jornada._id,
    municipio: jornada.municipio,
    fecha: jornada.fecha,
    turno: jornada.turno,
    clave: jornada.clave
  }));
};

export const getConteos = async () => {
  const resultados = await Asistencia.aggregate([
    { $match: { "datos.rol": { $ne: "Staff" } } },
    { $group: { _id: "$jornadaId", total: { $sum: 1 } } }
  ]);
  return new Map(resultados.map((item) => [item._id.toString(), item.total]));
};

export const getAll = async ({ conRegistros = false } = {}) => {
  const jornadas = await Jornada.find(conRegistros ? { activa: true } : {})
    .sort({ fecha: 1, turno: 1 })
    .lean();

  if (!conRegistros) {
    return jornadas.map((jornada) => ({
      id: jornada._id,
      municipio: jornada.municipio,
      fecha: jornada.fecha,
      turno: jornada.turno,
      clave: jornada.clave,
      inicio: jornada.inicio,
      fin: jornada.fin,
      activa: jornada.activa
    }));
  }

  const conteos = await getConteos();
  return jornadas
    .filter(esJornadaPermitida)
    .map((jornada) => ({
      id: jornada._id,
      municipio: jornada.municipio,
      fecha: jornada.fecha,
      turno: jornada.turno,
      clave: jornada.clave,
      totalAsistentes: conteos.get(jornada._id.toString()) || 0
    }))
    .filter((jornada) => jornada.totalAsistentes > 0);
};

export const getByIds = async (ids) => {
  const jornadas = await Jornada.find({ _id: { $in: ids }, activa: true });
  return jornadas.filter(esJornadaPermitida);
};
