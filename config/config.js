import dotenv from "dotenv";
dotenv.config();

export const PORT = process.env.PORT || 4000;
export const NODE_ENV = process.env.NODE_ENV || "development";

export const TIMEZONE = "America/Bogota";
export const HORA_CORTE_MANANA = 12;
