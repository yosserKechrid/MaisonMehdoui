
import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
    label: string;
    quantity: number;
    description?: string;
images: {
  url: string;
  path: string;
}[];
    price: number;
    unit: 'PIECE' | 'KG';
    category: mongoose.Types.ObjectId;
}

const productSchema = new Schema<IProduct>(
    {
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
    },
    {
        timestamps: true
    }
);

const Product = mongoose.model<IProduct>('Product', productSchema);

export default Product;
