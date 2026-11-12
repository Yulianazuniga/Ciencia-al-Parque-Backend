import mongoose from "mongoose";
import { TURNOS } from "../utils/tiempo.js";
import { MUNICIPIOS_EVENTO } from "../config/evento.js";

const jornadaSchema = new mongoose.Schema(
  {
    municipio: {
      type: String,
      required: [true, "municipio is required"],
      enum: MUNICIPIOS_EVENTO
    },
    fecha: {
      type: String,
      required: [true, "fecha is required"],
      match: [/^\d{4}-\d{2}-\d{2}$/, "fecha must be YYYY-MM-DD"]
    },
    turno: { type: String, required: true, enum: TURNOS },
    clave: { type: String, required: true },
    inicio: { type: Date, required: true },
    fin: { type: Date, required: true },
    activa: { type: Boolean, default: true }
  },
  { timestamps: true }
);

jornadaSchema.index({ municipio: 1, fecha: 1, turno: 1 }, { unique: true });
jornadaSchema.index({ clave: 1 });

export const Jornada = mongoose.model("Jornada", jornadaSchema);
