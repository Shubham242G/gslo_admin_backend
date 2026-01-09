const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  author: { type: String, required: true },

  // Base64 image string
  image: { type: String },

  category: { type: String, required: true },
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'draft',
  },
}, { timestamps: true });

module.exports = mongoose.model('Blog', blogSchema);
