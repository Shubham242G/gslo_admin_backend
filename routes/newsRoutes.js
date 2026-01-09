const express = require('express');
const router = express.Router();
const News = require('../models/News');
const { protect, admin } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

// @route   GET /api/news
// @desc    Get all news/magazine
router.get('/', async (req, res) => {
  try {
    const { type } = req.query;
    const filter = type ? { type } : {};
    const news = await News.find(filter).sort({ createdAt: -1 });
    res.json(news);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/news/:id
// @desc    Get single news
router.get('/:id', async (req, res) => {
  try {
    const news = await News.findById(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }
    res.json(news);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/news
// @desc    Create news/magazine
router.post('/', protect, admin, upload.single('image'), async (req, res) => {
  try {
    const { title, content, author, category, type, status } = req.body;
    
    const news = await News.create({
      title,
      content,
      author,
      category,
      type: type || 'news',
      status: status || 'draft',
      image: req.file ? `/uploads/${req.file.filename}` : '',
    });

    res.status(201).json(news);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/news/:id
// @desc    Update news/magazine
router.put('/:id', protect, admin, upload.single('image'), async (req, res) => {
  try {
    const news = await News.findById(req.params.id);
    
    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }

    news.title = req.body.title || news.title;
    news.content = req.body.content || news.content;
    news.author = req.body.author || news.author;
    news.category = req.body.category || news.category;
    news.type = req.body.type || news.type;
    news.status = req.body.status || news.status;
    
    if (req.file) {
      news.image = `/uploads/${req.file.filename}`;
    }

    const updatedNews = await news.save();
    res.json(updatedNews);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/news/:id
// @desc    Delete news/magazine
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const news = await News.findById(req.params.id);
    
    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }

    await news.deleteOne();
    res.json({ message: 'News removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
