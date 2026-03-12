const express = require('express');
const router = express.Router();
const upload = require('../utils/upload');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No image uploaded' });
        }
        res.status(200).json({
            message: 'Image Uploaded successfully!',
            imageUrl: `/uploads/${req.file.filename}`, // Return relative path
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
