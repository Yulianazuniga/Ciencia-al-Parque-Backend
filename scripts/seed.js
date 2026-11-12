import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../database/database.js";
import { Usuario } from "../models/Usuario.js";
import { Jornada } from "../models/Jornada.js";
import { Asistencia } from "../models/Asistencia.js";
import { ADMIN_ROLE, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD } from "../config/token.js";
import { EVENTO_JORNADAS } from "../config/evento.js";
import { claveJornada, rangoJornada } from "../utils/tiempo.js";

const seedAdmin = async () => {
  const email = SEED_ADMIN_EMAIL.toLowerCase();
  let admin = await Usuario.findOne({ email });

  if (admin) {
    admin.rol = ADMIN_ROLE;
    admin.activo = true;
    await admin.save();
    console.log(`Admin existente actualizado: ${email}`);
    return;
  }

  const adminsExistentes = await Usuario.countDocuments({ rol: ADMIN_ROLE });
  if (adminsExistentes > 0) {
    console.log(
      `Admin seed omitido: ya existen ${adminsExistentes} administradores (${email} no fue creado)`
    );
    return;
  }

  const passwordHash = await bcrypt.hash(SEED_ADMIN_PASSWORD, 10);
  admin = await Usuario.create({ email, passwordHash, rol: ADMIN_ROLE, activo: true });
  console.log(`Admin creado: ${email}`);
};

const seedJornadas = async () => {
  for (const { municipio, fecha, turno } of EVENTO_JORNADAS) {
    const migradas = await Jornada.updateMany(
      {
        fecha,
        turno,
        $or: [{ municipio: { $exists: false } }, { municipio: null }]
      },
      { $set: { municipio } }
    );
    if (migradas.modifiedCount > 0) {
      console.log(
        `Jornada historica migrada: ${municipio} ${claveJornada(fecha, turno)} (${migradas.modifiedCount})`
      );
    }
  }

  await Jornada.syncIndexes();
  await Asistencia.syncIndexes();

  for (const { municipio, fecha, turno } of EVENTO_JORNADAS) {
    const { inicio, fin } = rangoJornada(fecha, turno);
    await Jornada.findOneAndUpdate(
      { municipio, fecha, turno },
      {
        $set: {
          clave: claveJornada(fecha, turno),
          inicio,
          fin,
          activa: true
        }
      },
      { upsert: true, new: true }
    );
    console.log(`Jornada asegurada: ${municipio} ${claveJornada(fecha, turno)}`);
  }

  const permitidas = EVENTO_JORNADAS.map(({ municipio, fecha, turno }) => ({
    municipio,
    fecha,
    turno
  }));
  const desactivadas = await Jornada.updateMany(
    { $nor: permitidas },
    { $set: { activa: false } }
  );
  console.log(`Jornadas antiguas desactivadas: ${desactivadas.modifiedCount}`);
};

const run = async () => {
  await connectDB();
  await seedAdmin();
  await seedJornadas();
  await mongoose.disconnect();
  console.log("Seed completado");
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
