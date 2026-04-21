const mongoose = require('mongoose');
const Drop = require('../models/Drop');
const Prenda = require('../models/Prenda');

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

async function buildStats(dropId) {
  const prendas = await Prenda.find({ drop: dropId });
  const drop = await Drop.findOne({ _id: dropId });
  let totalVendido = 0;
  let totalInvertido = 0;
  let vendidas = 0;
  let disponibles = 0;
  let reservadas = 0;
  for (const p of prendas) {
    if (p.estadoVenta === 'vendido') {
      totalVendido += p.precioVenta;
      totalInvertido += p.precioCompra;
      vendidas += 1;
    } else if (p.estadoVenta === 'reservado') {
      reservadas += 1;
    } else {
      disponibles += 1;
    }
  }

  const totalGanado = totalVendido - totalInvertido - drop.gastosPublicidad;

  return {
    totalVendido,
    totalGanado,
    prendasReservadas: reservadas,
    prendasVendidas: vendidas,
    prendasDisponibles: disponibles,
    totalPrendas: prendas.length,
    gastosPublicidad: drop.gastosPublicidad,
  };
}

exports.create = async (req, res, next) => {
  try {
    const { nombre, descripcion, fechaPublicacion, gastosPublicidad } = req.body;
    if (!nombre) return res.status(400).json({ error: 'nombre es requerido' });
    const drop = await Drop.create({
      user: req.user.id,
      nombre,
      descripcion,
      fechaPublicacion,
      gastosPublicidad,
    });
    res.status(201).json(drop);
  } catch (err) {
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const drops = await Drop.find({ user: req.user.id }).sort({ createdAt: -1 }).lean();
    const withStats = await Promise.all(
      drops.map(async (d) => ({ ...d, stats: await buildStats(d._id) }))
    );
    res.json(withStats);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ error: 'id invalido' });

    const drop = await Drop.findOne({ _id: id, user: req.user.id }).lean();
    if (!drop) return res.status(404).json({ error: 'Drop no encontrado' });

    const prendas = await Prenda.find({ drop: id }).sort({ createdAt: -1 });
    const stats = await buildStats(id);

    res.json({ ...drop, prendas, stats });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ error: 'id invalido' });

    const allowed = ['nombre', 'descripcion', 'fechaPublicacion', 'gastosPublicidad'];
    const updates = {};
    for (const key of allowed) {
      if (key in req.body) updates[key] = req.body[key];
    }

    const drop = await Drop.findOneAndUpdate(
      { _id: id, user: req.user.id },
      updates,
      { new: true }
    );
    if (!drop) return res.status(404).json({ error: 'Drop no encontrado' });
    res.json(drop);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ error: 'id invalido' });

    const drop = await Drop.findOneAndDelete({ _id: id, user: req.user.id });
    if (!drop) return res.status(404).json({ error: 'Drop no encontrado' });

    await Prenda.deleteMany({ drop: id, user: req.user.id });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};
