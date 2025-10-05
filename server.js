const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const app = express();
app.use(cors({ origin: '*' })); // Loosened for testing, adjust as needed
app.use(express.json());

// Serve static files from the current directory (D:\site)
app.use(express.static(__dirname));

// Multer setup for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

mongoose.connect('mongodb://127.0.0.1:27017/localwear?directConnection=true&serverSelectionTimeoutMS=2000&appName=mongosh+2')
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    brand: { type: String, required: true },
    price: { type: Number, required: true },
    originalPrice: Number,
    mainCategory: { type: String, required: true },
    subCategory: { type: String, required: true },
    tags: [String],
    gender: { type: String, required: true },
    colors: [String],
    sizes: [String],
    material: String,
    rating: Number,
    discount: Number,
    inStock: { type: Boolean, default: true },
    distance: { type: Number, required: true },
    shop: { type: String, required: true },
    image: String,
    description: String
});

const Product = mongoose.model('Product', productSchema);

app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (err) {
        console.error('Get products error:', err);
        res.status(500).json({ error: 'Server error fetching products', details: err.message });
    }
});

app.post('/api/products', upload.single('imageFile'), async (req, res) => {
    const productData = req.body;
    try {
        // Parse JSON strings sent from the form
        productData.colors = JSON.parse(productData.colors || '[]');
        productData.sizes = JSON.parse(productData.sizes || '[]');
        productData.tags = JSON.parse(productData.tags || '[]');
        productData.inStock = productData.inStock === 'on'; // Checkbox sends 'on' when checked

        if (req.file) {
            productData.image = `/uploads/${req.file.filename}`;
        } else if (productData.imageUrl) {
            productData.image = productData.imageUrl;
        } else {
            throw new Error('No image file or valid URL provided');
        }

        const product = new Product(productData);
        await product.save();
        res.status(201).json({ message: 'Product uploaded successfully' });
    } catch (err) {
        console.error('Upload error:', err);
        res.status(400).json({ error: 'Failed to upload product', details: err.message });
    }
});

app.listen(4000, () => console.log('Server running on port 4000'));


