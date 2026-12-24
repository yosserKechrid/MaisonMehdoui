import mongoose, { Schema, Document } from 'mongoose';
const productSchema = new Schema({
    label: {
        type: String,
        required: true,
        trim: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    description: {
        type: String,
        trim: true
    },
    images: {
        type: [
            {
                url: { type: String, required: true },
                path: { type: String, required: true },
            },
        ],
        default: [],
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    unit: {
        type: String,
        enum: ['PIECE', 'KG'],
        required: true
    },
    category: {
        type: Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    }
}, {
    timestamps: true
});
const Product = mongoose.model('Product', productSchema);
export default Product;
