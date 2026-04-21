const mongoose = require('mongoose');

const dropSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    nombre: { type: String, required: true, trim: true },
    descripcion: { type: String, trim: true },
    fechaPublicacion: { type: Date },
    gastosPublicidad: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

dropSchema.virtual('prendas', {
  ref: 'Prenda',
  localField: '_id',
  foreignField: 'drop',
});

module.exports = mongoose.model('Drop', dropSchema);
