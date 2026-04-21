const mongoose = require('mongoose');

const TIPOS = ['blusa', 'falda', 'botas', 'pantalon', 'vestido', 'chaqueta', 'accesorio', 'otro'];
const ESTADOS_FISICO = ['nuevo', 'usado', 'con detalle'];
const ESTADOS_VENTA = ['disponible', 'vendido', 'reservado'];

const prendaSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    drop: { type: mongoose.Schema.Types.ObjectId, ref: 'Drop', required: true, index: true },
    nombre: { type: String, required: true, trim: true },
    tipo: { type: String, required: true, enum: TIPOS },
    talla: { type: String, required: true, trim: true },
    precioCompra: { type: Number, required: true, min: 0 },
    precioVenta: { type: Number, required: true, min: 0 },
    estadoFisico: { type: String, required: true, enum: ESTADOS_FISICO, default: 'nuevo' },
    estadoVenta: { type: String, required: true, enum: ESTADOS_VENTA, default: 'disponible' },
    fechaCompra: { type: Date, default: Date.now },
    fechaVenta: { type: Date, default: null },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

prendaSchema.virtual('ganancia').get(function () {
  if (this.estadoVenta !== 'vendido') return 0;
  return this.precioVenta - this.precioCompra;
});

prendaSchema.pre('save', function (next) {
  if (this.estadoVenta === 'vendido' && !this.fechaVenta) {
    this.fechaVenta = new Date();
  }
  if (this.estadoVenta !== 'vendido') {
    this.fechaVenta = null;
  }
  next();
});

module.exports = mongoose.model('Prenda', prendaSchema);
module.exports.TIPOS = TIPOS;
module.exports.ESTADOS_FISICO = ESTADOS_FISICO;
module.exports.ESTADOS_VENTA = ESTADOS_VENTA;
