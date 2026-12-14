import * as service from "../services/sorteos.service.js";

const EVENTO_CERRADO_MESSAGE =
  "Ya no aceptamos asistencias/sorteos por que el evento ya terminó. Espera a la siguiente versión de Ciencia al Parque. Disculpa las molestias";

export const realizar = async (_req, res) => {
  return res.status(403).json({
    message: EVENTO_CERRADO_MESSAGE,
    data: EVENTO_CERRADO_MESSAGE
  });
};

export const getAll = async (_req, res) => {
  try {
    res.json(await service.getAll());
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
