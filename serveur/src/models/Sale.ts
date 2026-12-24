import mongoose, { Schema, Document } from "mongoose";

export interface ISaleItem {
  product: mongoose.Types.ObjectId;
  label: string;
  quantity: number;
  unit: "PIECE" | "KG";
  unitPrice: number;
  subtotal: number;
}

export interface ISale extends Document {
  customer: {
    firstName: string;
    lastName: string;
    phone: string;
  };
  items: ISaleItem[];
  total: number;
  amountReceived: number;
  changeDue: number;
  paymentMethod: "CASH" | "CARD";
  createdAt: Date;
  updatedAt: Date;
}

const saleItemSchema = new Schema<ISaleItem>(
  {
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
  },
  { _id: false }
);

const saleSchema = new Schema<ISale>(
  {
    customer: {
      firstName: { type: String, required: true, trim: true },
      lastName: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
    },

    items: {
      type: [saleItemSchema],
      required: true,
      validate: {
        validator: (items: ISaleItem[]) => items.length > 0,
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
  },
  { timestamps: true }
);

const Sale = mongoose.model<ISale>("Sale", saleSchema);

export default Sale;