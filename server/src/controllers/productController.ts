import { Request, Response } from 'express';
import Product from '../models/Product';
import { useLocalJsonDb } from '../config/db';
import { LocalDB } from '../utils/localDb';
import { AuthRequest } from '../middleware/auth';

// @desc    Get all products with filters & search & sort
// @route   GET /api/products
// @access  Public
export const getProducts = async (req: Request, res: Response) => {
  const { keyword, category, brand, minPrice, maxPrice, minRating, sort } = req.query;

  try {
    if (useLocalJsonDb) {
      let filtered = LocalDB.getCollection('products');

      // Search keyword
      if (keyword) {
        const queryStr = (keyword as string).toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.name.toLowerCase().includes(queryStr) ||
            p.description.toLowerCase().includes(queryStr) ||
            p.brand.toLowerCase().includes(queryStr)
        );
      }

      // Filter by Category
      if (category) {
        filtered = filtered.filter((p) => p.category.toLowerCase() === (category as string).toLowerCase());
      }

      // Filter by Brand
      if (brand) {
        filtered = filtered.filter((p) => p.brand.toLowerCase() === (brand as string).toLowerCase());
      }

      // Filter by Price Range
      if (minPrice) {
        filtered = filtered.filter((p) => p.price * (1 - p.discount / 100) >= Number(minPrice));
      }
      if (maxPrice) {
        filtered = filtered.filter((p) => p.price * (1 - p.discount / 100) <= Number(maxPrice));
      }

      // Filter by Rating
      if (minRating) {
        filtered = filtered.filter((p) => (p.rating || 0) >= Number(minRating));
      }

      // Sorting
      if (sort === 'low-to-high') {
        filtered.sort((a, b) => {
          const finalA = a.price * (1 - a.discount / 100);
          const finalB = b.price * (1 - b.discount / 100);
          return finalA - finalB;
        });
      } else if (sort === 'high-to-low') {
        filtered.sort((a, b) => {
          const finalA = a.price * (1 - a.discount / 100);
          const finalB = b.price * (1 - b.discount / 100);
          return finalB - finalA;
        });
      } else if (sort === 'newest') {
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      } else if (sort === 'popular') {
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      }

      res.json({ products: filtered, count: filtered.length });
    } else {
      // Build Mongoose Query
      const queryObj: any = {};

      if (keyword) {
        queryObj.$or = [
          { name: { $regex: keyword as string, $options: 'i' } },
          { description: { $regex: keyword as string, $options: 'i' } },
          { brand: { $regex: keyword as string, $options: 'i' } }
        ];
      }

      if (category) {
        queryObj.category = { $regex: `^${category}$`, $options: 'i' };
      }

      if (brand) {
        queryObj.brand = { $regex: `^${brand}$`, $options: 'i' };
      }

      // Ratings
      if (minRating) {
        queryObj.rating = { $gte: Number(minRating) };
      }

      // Query products
      let query = Product.find(queryObj);

      // Execute search query
      let products = await query;

      // Filter price in-memory due to discount calculation
      if (minPrice || maxPrice) {
        products = products.filter((p) => {
          const finalPrice = p.price * (1 - p.discount / 100);
          const passesMin = minPrice ? finalPrice >= Number(minPrice) : true;
          const passesMax = maxPrice ? finalPrice <= Number(maxPrice) : true;
          return passesMin && passesMax;
        });
      }

      // Sorting in memory or post-query
      if (sort === 'low-to-high') {
        products.sort((a, b) => a.price * (1 - a.discount / 100) - b.price * (1 - b.discount / 100));
      } else if (sort === 'high-to-low') {
        products.sort((a, b) => b.price * (1 - b.discount / 100) - a.price * (1 - a.discount / 100));
      } else if (sort === 'newest') {
        products.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      } else if (sort === 'popular') {
        products.sort((a, b) => b.rating - a.rating);
      }

      res.json({ products, count: products.length });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single product details
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req: Request, res: Response) => {
  try {
    if (useLocalJsonDb) {
      const product = LocalDB.findOne('products', (p) => p._id === req.params.id);
      if (product) {
        res.json(product);
      } else {
        res.status(404).json({ message: 'Product not found' });
      }
    } else {
      const product = await Product.findById(req.params.id).populate('seller', 'name email');
      if (product) {
        res.json(product);
      } else {
        res.status(404).json({ message: 'Product not found' });
      }
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Seller
export const createProduct = async (req: AuthRequest, res: Response) => {
  const { name, price, discount, description, brand, category, subcategory, images, stock, specifications } =
    req.body;

  try {
    if (useLocalJsonDb) {
      const newProduct = LocalDB.insert('products', {
        name,
        price: Number(price),
        discount: Number(discount || 0),
        description,
        brand,
        category,
        subcategory,
        images: images || [],
        stock: Number(stock || 0),
        seller: req.user._id,
        rating: 0,
        reviews: [],
        specifications: specifications || {}
      });
      res.status(201).json(newProduct);
    } else {
      const product = await Product.create({
        name,
        price: Number(price),
        discount: Number(discount || 0),
        description,
        brand,
        category,
        subcategory,
        images: images || [],
        stock: Number(stock || 0),
        seller: req.user._id,
        rating: 0,
        reviews: [],
        specifications: specifications || {}
      });
      res.status(201).json(product);
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update product details
// @route   PUT /api/products/:id
// @access  Private/Seller
export const updateProduct = async (req: AuthRequest, res: Response) => {
  try {
    if (useLocalJsonDb) {
      const product = LocalDB.findOne('products', (p) => p._id === req.params.id);
      if (!product) {
        res.status(404).json({ message: 'Product not found' });
        return;
      }

      if (product.seller !== req.user._id && req.user.role !== 'admin') {
        res.status(403).json({ message: 'Not authorized to edit this product' });
        return;
      }

      const updated = LocalDB.update('products', (p) => p._id === req.params.id, {
        ...req.body,
        price: req.body.price ? Number(req.body.price) : product.price,
        discount: req.body.discount !== undefined ? Number(req.body.discount) : product.discount,
        stock: req.body.stock !== undefined ? Number(req.body.stock) : product.stock
      });
      res.json(updated);
    } else {
      const product = await Product.findById(req.params.id);
      if (!product) {
        res.status(404).json({ message: 'Product not found' });
        return;
      }

      if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        res.status(403).json({ message: 'Not authorized to edit this product' });
        return;
      }

      Object.assign(product, req.body);
      const updatedProduct = await product.save();
      res.json(updatedProduct);
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Seller
export const deleteProduct = async (req: AuthRequest, res: Response) => {
  try {
    if (useLocalJsonDb) {
      const product = LocalDB.findOne('products', (p) => p._id === req.params.id);
      if (!product) {
        res.status(404).json({ message: 'Product not found' });
        return;
      }

      if (product.seller !== req.user._id && req.user.role !== 'admin') {
        res.status(403).json({ message: 'Not authorized to delete this product' });
        return;
      }

      LocalDB.delete('products', (p) => p._id === req.params.id);
      res.json({ message: 'Product removed' });
    } else {
      const product = await Product.findById(req.params.id);
      if (!product) {
        res.status(404).json({ message: 'Product not found' });
        return;
      }

      if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        res.status(403).json({ message: 'Not authorized to delete this product' });
        return;
      }

      await product.deleteOne();
      res.json({ message: 'Product removed' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private/Customer
export const createProductReview = async (req: AuthRequest, res: Response) => {
  const { rating, comment } = req.body;

  try {
    if (useLocalJsonDb) {
      const product = LocalDB.findOne('products', (p) => p._id === req.params.id);
      if (!product) {
        res.status(404).json({ message: 'Product not found' });
        return;
      }

      const reviews = product.reviews || [];
      const alreadyReviewed = reviews.find((r: any) => r.user === req.user._id);

      if (alreadyReviewed) {
        res.status(400).json({ message: 'Product already reviewed' });
        return;
      }

      const review = {
        _id: Math.random().toString(36).substring(2, 9),
        user: req.user._id,
        name: req.user.name,
        rating: Number(rating),
        comment,
        createdAt: new Date().toISOString()
      };

      reviews.push(review);
      const avgRating = reviews.reduce((acc: number, item: any) => item.rating + acc, 0) / reviews.length;

      const updated = LocalDB.update('products', (p) => p._id === req.params.id, {
        reviews,
        rating: Number(avgRating.toFixed(2))
      });

      res.status(201).json(updated);
    } else {
      const product = await Product.findById(req.params.id);
      if (!product) {
        res.status(404).json({ message: 'Product not found' });
        return;
      }

      const alreadyReviewed = product.reviews.find((r: any) => r.user.toString() === req.user._id.toString());

      if (alreadyReviewed) {
        res.status(400).json({ message: 'Product already reviewed' });
        return;
      }

      const review = {
        name: req.user.name,
        rating: Number(rating),
        comment,
        user: req.user._id
      };

      product.reviews.push(review);
      product.rating = product.reviews.reduce((acc: number, item: any) => item.rating + acc, 0) / product.reviews.length;

      await product.save();
      res.status(201).json({ message: 'Review added' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
