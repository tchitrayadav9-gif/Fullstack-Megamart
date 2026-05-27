import mongoose, { Schema } from 'mongoose';

const ReviewSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true }
  },
  { timestamps: true }
);

const ProductSchema = new Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true, default: 0 },
    discount: { type: Number, required: true, default: 0 }, // Discount in percentage
    description: { type: String, required: true },
    brand: { type: String, required: true },
    category: { type: String, required: true },
    subcategory: { type: String, required: true },
    images: [{ type: String, required: true }],
    stock: { type: Number, required: true, default: 0 },
    seller: { type: Schema.Types.ObjectId, ref: 'User' },
    rating: { type: Number, required: true, default: 0 },
    reviews: [ReviewSchema],
    specifications: { type: Map, of: String, default: {} }
  },
  { timestamps: true }
);

export const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);
export default Product;
