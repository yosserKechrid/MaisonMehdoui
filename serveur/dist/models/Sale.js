import mongoose, { Schema, Document } from "mongoose";
const saleItemSchema = new Schema({
    product: {
        type: Schema.Types.ObjectId,
        ref: "Product",
        required: true,
    },
    label: {
        type: String,
        required: true,
        trim: true,
    },
    quantity: {
        type: Number,
        required: true,
        min: 0.001,
    },
    unit: {
        type: String,
        enum: ["PIECE", "KG"],
        required: true,
    },
    unitPrice: {
        type: Number,
        required: true,
        min: 0,
    },
    subtotal: {
        type: Number,
        required: true,
        min: 0,
    },
}, { _id: false });
const saleSchema = new Schema({
    customer: {
        firstName: { type: String, required: true, trim: true },
        lastName: { type: String, required: true, trim: true },
        phone: { type: String, required: true, trim: true },
    },
    items: {
        type: [saleItemSchema],
        required: true,
        validate: {
            validator: (items) => items.length > 0,
            message: "A sale must contain at least one product.",
        },
    },
    total: {
        type: Number,
        required: true,
        min: 0,
    },
    amountReceived: {
        type: Number,
        required: true,
        min: 0,
    },
    changeDue: {
        type: Number,
        required: true,
        min: 0,
    },
    paymentMethod: {
        type: String,
        enum: ["CASH", "CARD"],
        default: "CASH",
    },
}, { timestamps: true });
const Sale = mongoose.model("Sale", saleSchema);
export default Sale;
