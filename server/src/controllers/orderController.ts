import { Response } from 'express';
import Order from '../models/Order';
import Product from '../models/Product';
import { useLocalJsonDb } from '../config/db';
import { LocalDB } from '../utils/localDb';
import { AuthRequest } from '../middleware/auth';

// @desc    Create new order
// @route   POST /api/orders
// @access  Private/Customer
export const addOrderItems = async (req: AuthRequest, res: Response) => {
  const { orderItems, shippingAddress, paymentMethod, itemsPrice, taxPrice, shippingPrice, totalPrice } = req.body;

  try {
    if (!orderItems || orderItems.length === 0) {
      res.status(400).json({ message: 'No order items' });
      return;
    }

    if (useLocalJsonDb) {
      // Create local order
      const newOrder = LocalDB.insert('orders', {
        user: req.user._id,
        orderItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
        isPaid: false,
        isDelivered: false,
        status: 'Pending'
      });

      // Update product stocks
      const products = LocalDB.getCollection('products');
      orderItems.forEach((item: any) => {
        const productIndex = products.findIndex((p) => p._id === item.product);
        if (productIndex > -1) {
          products[productIndex].stock = Math.max(0, products[productIndex].stock - item.quantity);
        }
      });
      LocalDB.setCollection('products', products);

      res.status(201).json(newOrder);
    } else {
      const order = new Order({
        user: req.user._id,
        orderItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice
      });

      const createdOrder = await order.save();

      // Update stock
      for (const item of orderItems) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: -item.quantity }
        });
      }

      res.status(201).json(createdOrder);
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req: AuthRequest, res: Response) => {
  try {
    if (useLocalJsonDb) {
      const order = LocalDB.findOne('orders', (o) => o._id === req.params.id);
      if (!order) {
        res.status(404).json({ message: 'Order not found' });
        return;
      }

      // Check access (must be owner, seller of item, or admin)
      if (order.user !== req.user._id && req.user.role === 'customer') {
        res.status(403).json({ message: 'Access denied' });
        return;
      }

      const user = LocalDB.findOne('users', (u) => u._id === order.user);
      const enrichedOrder = {
        ...order,
        user: user ? { _id: user._id, name: user.name, email: user.email } : null
      };

      res.json(enrichedOrder);
    } else {
      const order = await Order.findById(req.params.id).populate('user', 'name email');
      if (!order) {
        res.status(404).json({ message: 'Order not found' });
        return;
      }

      if (order.user._id.toString() !== req.user._id.toString() && req.user.role === 'customer') {
        res.status(403).json({ message: 'Access denied' });
        return;
      }

      res.json(order);
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order to paid
// @route   PUT /api/orders/:id/pay
// @access  Private
export const updateOrderToPaid = async (req: AuthRequest, res: Response) => {
  try {
    if (useLocalJsonDb) {
      const order = LocalDB.findOne('orders', (o) => o._id === req.params.id);
      if (!order) {
        res.status(404).json({ message: 'Order not found' });
        return;
      }

      const updated = LocalDB.update('orders', (o) => o._id === req.params.id, {
        isPaid: true,
        paidAt: new Date().toISOString(),
        status: 'Processing',
        paymentResult: {
          id: req.body.id || Math.random().toString(36).substring(2, 12),
          status: req.body.status || 'success',
          email_address: req.body.email_address || req.user.email
        }
      });
      res.json(updated);
    } else {
      const order = await Order.findById(req.params.id);
      if (!order) {
        res.status(404).json({ message: 'Order not found' });
        return;
      }

      order.isPaid = true;
      order.paidAt = new Date();
      order.status = 'Processing';
      order.paymentResult = {
        id: req.body.id || Math.random().toString(36).substring(2, 12),
        status: req.body.status || 'success',
        email_address: req.body.email_address || req.user.email
      };

      const updatedOrder = await order.save();
      res.json(updatedOrder);
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status (delivery/processing status)
// @route   PUT /api/orders/:id/status
// @access  Private/Seller/Admin
export const updateOrderStatus = async (req: AuthRequest, res: Response) => {
  const { status } = req.body; // 'Processing', 'Shipped', 'Delivered', 'Cancelled'

  try {
    if (useLocalJsonDb) {
      const order = LocalDB.findOne('orders', (o) => o._id === req.params.id);
      if (!order) {
        res.status(404).json({ message: 'Order not found' });
        return;
      }

      const updates: any = { status };
      if (status === 'Delivered') {
        updates.isDelivered = true;
        updates.deliveredAt = new Date().toISOString();
      }

      const updated = LocalDB.update('orders', (o) => o._id === req.params.id, updates);
      res.json(updated);
    } else {
      const order = await Order.findById(req.params.id);
      if (!order) {
        res.status(404).json({ message: 'Order not found' });
        return;
      }

      order.status = status;
      if (status === 'Delivered') {
        order.isDelivered = true;
        order.deliveredAt = new Date();
      }

      const updatedOrder = await order.save();
      res.json(updatedOrder);
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private/Customer
export const getMyOrders = async (req: AuthRequest, res: Response) => {
  try {
    if (useLocalJsonDb) {
      const orders = LocalDB.find('orders', (o) => o.user === req.user._id);
      res.json(orders);
    } else {
      const orders = await Order.find({ user: req.user._id });
      res.json(orders);
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders (Admin or items sold by seller)
// @route   GET /api/orders
// @access  Private/Seller/Admin
export const getOrders = async (req: AuthRequest, res: Response) => {
  try {
    if (useLocalJsonDb) {
      let orders = LocalDB.getCollection('orders');
      if (req.user.role === 'seller') {
        // Filter orders that contain products created by this seller
        const products = LocalDB.find('products', (p) => p.seller === req.user._id);
        const sellerProductIds = products.map((p) => p._id);

        orders = orders.map((order) => {
          const sellerItems = order.orderItems.filter((item: any) => sellerProductIds.includes(item.product));
          if (sellerItems.length > 0) {
            return {
              ...order,
              orderItems: sellerItems
            };
          }
          return null;
        }).filter(Boolean);
      }

      // Populate user info mock
      const users = LocalDB.getCollection('users');
      orders = orders.map((order) => {
        const user = users.find((u) => u._id === order.user);
        return {
          ...order,
          user: user ? { _id: user._id, name: user.name } : null
        };
      });

      res.json(orders);
    } else {
      let orders;
      if (req.user.role === 'admin') {
        orders = await Order.find({}).populate('user', 'id name');
      } else {
        // Seller - retrieve all orders containing seller items
        const sellerProducts = await Product.find({ seller: req.user._id });
        const productIds = sellerProducts.map((p) => p._id);
        orders = await Order.find({
          'orderItems.product': { $in: productIds }
        }).populate('user', 'id name');
      }
      res.json(orders);
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
