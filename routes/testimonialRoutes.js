const express = require('express');
const router = express.Router();
const Testimonial = require('../models/Testimonial');
const { protect, admin } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

// @route   GET /api/testimonials
// @desc    Get all testimonials
router.get('/', async (req, res) => {
  try {
    const testimonials = await Testimonial.find().sort({ createdAt: -1 });
    res.json(testimonials);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/testimonials/:id
// @desc    Get single testimonial
router.get('/:id', async (req, res) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    res.json(testimonial);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/testimonials
// @desc    Create testimonial
router.post('/', protect, admin, upload.single('image'), async (req, res) => {
  try {
    const { name, designation, company, message, rating, status } = req.body;
    
    const testimonial = await Testimonial.create({
      name,
      designation,
      company,
      message,
      rating: rating || 5,
      status: status || 'pending',
      image: req.file ? `/uploads/${req.file.filename}` : '',
    });

    res.status(201).json(testimonial);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/testimonials/:id
// @desc    Update testimonial
router.put('/:id', protect, admin, upload.single('image'), async (req, res) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);
    
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }

    testimonial.name = req.body.name || testimonial.name;
    testimonial.designation = req.body.designation || testimonial.designation;
    testimonial.company = req.body.company || testimonial.company;
    testimonial.message = req.body.message || testimonial.message;
    testimonial.rating = req.body.rating || testimonial.rating;
    testimonial.status = req.body.status || testimonial.status;
    
    if (req.file) {
      testimonial.image = `/uploads/${req.file.filename}`;
    }

    const updatedTestimonial = await testimonial.save();
    res.json(updatedTestimonial);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/testimonials/:id
// @desc    Delete testimonial
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);
    
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }

    await testimonial.deleteOne();
    res.json({ message: 'Testimonial removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
