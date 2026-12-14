import { Router } from "express";
import * as controller from "../controllers/sorteos.controller.js";
import { verifyToken } from "../../shared/middlewares/verifyToken.js";

const router = Router();

const EVENTO_CERRADO_MESSAGE =
  "Ya no aceptamos asistencias/sorteos por que el evento ya terminó. Espera a la siguiente versión de Ciencia al Parque. Disculpa las molestias";

const eventoCerrado = (_req, res) =>
  res.status(403).json({
    message: EVENTO_CERRADO_MESSAGE,
    data: EVENTO_CERRADO_MESSAGE
  });

/**
 * @openapi
 * /api/sorteos:
 *   post:
 *     tags: [Sorteos]
 *     summary: Realiza un sorteo sobre las jornadas seleccionadas (solo ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [jornadaIds, premio]
 *             properties:
 *               jornadaIds:
 *                 type: array
 *                 items: { type: string }
 *               premio: { type: string, example: "Tablet" }
 *     responses:
 *       201: { description: Ganador y total de elegibles }
 *       400: { description: Alguna jornada no tiene registros }
 *       404: { description: Alguna jornada no existe }
 *       409: { description: No hay elegibles }
 */
router.post("/", eventoCerrado);

/**
 * @openapi
 * /api/sorteos:
 *   get:
 *     tags: [Sorteos]
 *     summary: Historial de ganadores
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Listado de sorteos }
 */
router.get("/", verifyToken, controller.getAll);

export default router;
