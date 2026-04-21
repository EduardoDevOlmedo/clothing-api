const mongoose = require('mongoose');
const Prenda = require('../models/Prenda');
const Drop = require('../models/Drop');

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

exports.create = async (req, res, next) => {
  try {
    const { drop } = req.body;
    if (!drop || !isValidId(drop)) return res.status(400).json({ error: 'drop_id invalido' });

    const dropDoc = await Drop.findOne({ _id: drop, user: req.user.id });
    if (!dropDoc) return res.status(404).json({ error: 'Drop no encontrado' });

    const prenda = await Prenda.create({ ...req.body, user: req.user.id, drop });
    res.status(201).json(prenda);
  } catch (err) {
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const { drop, estadoVenta, tipo } = req.query;
    const filter = { user: req.user.id };
    if (drop && isValidId(drop)) filter.drop = drop;
    if (estadoVenta) filter.estadoVenta = estadoVenta;
    if (tipo) filter.tipo = tipo;

    const prendas = await Prenda.find(filter).populate('drop', 'nombre').sort({ createdAt: -1 });
    res.json(prendas);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ error: 'id invalido' });
    const prenda = await Prenda.findOne({ _id: id, user: req.user.id }).populate('drop', 'nombre');
    if (!prenda) return res.status(404).json({ error: 'Prenda no encontrada' });
    res.json(prenda);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ error: 'id invalido' });

    const prenda = await Prenda.findOne({ _id: id, user: req.user.id });
    if (!prenda) return res.status(404).json({ error: 'Prenda no encontrada' });

    if (req.body.drop && req.body.drop !== String(prenda.drop)) {
      const dropDoc = await Drop.findOne({ _id: req.body.drop, user: req.user.id });
      if (!dropDoc) return res.status(404).json({ error: 'Drop no encontrado' });
    }

    const allowed = [
      'nombre', 'tipo', 'talla', 'precioCompra', 'precioVenta',
      'estadoFisico', 'estadoVenta', 'fechaCompra', 'fechaVenta', 'drop',
    ];
    for (const key of allowed) {
      if (key in req.body) prenda[key] = req.body[key];
    }

    await prenda.save();
    res.json(prenda);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ error: 'id invalido' });
    const deleted = await Prenda.findOneAndDelete({ _id: id, user: req.user.id });
    if (!deleted) return res.status(404).json({ error: 'Prenda no encontrada' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};
