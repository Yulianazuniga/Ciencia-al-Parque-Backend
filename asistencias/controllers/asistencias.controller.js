import * as service from "../services/asistencias.service.js";

export const verificar = async (req, res) => {
  try {
    res.json(await service.verificar(req.body));
  } catch (error) {
    if (error.message === "JORNADA_NO_PERMITIDA") {
      return res.status(422).json({
        message: "La jornada seleccionada no está permitida para este evento",
        code: "JORNADA_NO_PERMITIDA"
      });
    }
    res.status(500).json({ message: error.message });
  }
};

const EVENTO_CERRADO_MESSAGE =
  "Ya no aceptamos asistencias/sorteos por que el evento ya terminó. Espera a la siguiente versión de Ciencia al Parque. Disculpa las molestias";

export const registrar = async (_req, res) => {
  return res.status(403).json({
    message: EVENTO_CERRADO_MESSAGE,
    data: EVENTO_CERRADO_MESSAGE
  });
};




export const verificarClaveStaff = async (req, res) => {
  try {
    res.json(await service.verificarClaveStaff(req.body.password));
  } catch (error) {
    if (error.message === "STAFF_PASSWORD_INVALIDA") {
      return res.status(403).json({
        message: "Contraseña de staff incorrecta",
        code: "STAFF_PASSWORD_INVALIDA"
      });
    }
    res.status(500).json({ message: error.message });
  }
};

export const getAll = async (req, res) => {
  try {
    const resultado = await service.getAll({
      jornada: req.validatedQuery.jornada,
      formato: req.validatedQuery.formato
    });

    if (resultado.formato === "csv") {
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="asistencias.csv"');
      return res.send(`\uFEFF${resultado.contenido}`);
    }

    res.json(resultado);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
