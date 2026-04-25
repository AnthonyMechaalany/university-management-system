const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true },
    code: { type: String, required: [true, 'Code is required'], unique: true, trim: true, uppercase: true },
    credits: { type: Number, required: true, min: 1, max: 6 },
    description: { type: String, trim: true },
    instructor: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
