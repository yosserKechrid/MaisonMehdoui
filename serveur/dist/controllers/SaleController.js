import mongoose from "mongoose";
import Product from "../models/Product";
import Sale from "../models/Sale";
// CREATE SALE
export const createSale = async (req, res) => {
    const updatedStock = [];
    try {
        const { customer, items, amountReceived, paymentMethod = "CASH" } = req.body;
        // 1. Validate customer
        if (!customer?.firstName?.trim() ||
            !customer?.lastName?.trim() ||
            !customer?.phone?.trim()) {
            return res.status(400).json({
                message: "Please provide the customer's first name, last name and phone.",
            });
        }
        // 2. Validate items
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: "A sale must contain at least one product.",
            });
        }
        if (!["CASH", "CARD"].includes(paymentMethod)) {
            return res.status(400).json({ message: "Invalid payment method." });
        }
        const received = Number(amountReceived);
        if (!Number.isFinite(received) || received < 0) {
            return res.status(400).json({
                message: "Invalid amount received.",
            });
        }
        // 3. Combine duplicate product lines
        const quantities = new Map();
        for (const item of items) {
            const productId = String(item.productId || "");
            const quantity = Number(item.quantity);
            if (!mongoose.isValidObjectId(productId)) {
                return res.status(400).json({ message: "Invalid product ID." });
            }
            if (!Number.isFinite(quantity) || quantity <= 0) {
                return res.status(400).json({ message: "Invalid product quantity." });
            }
            quantities.set(productId, (quantities.get(productId) || 0) + quantity);
        }
        // 4. Fetch products and calculate prices on the server
        const productIds = [...quantities.keys()];
        const products = await Product.find({ _id: { $in: productIds } });
        if (products.length !== productIds.length) {
            return res.status(404).json({
                message: "One or more products were not found.",
            });
        }
        const productMap = new Map(products.map((product) => [product._id.toString(), product]));
        const saleItems = [];
        let totalCents = 0;
        for (const [productId, quantity] of quantities) {
            const product = productMap.get(productId);
            if (product.unit === "PIECE" && !Number.isInteger(quantity)) {
                return res.status(400).json({
                    message: `Quantity for "${product.label}" must be a whole number.`,
                });
            }
            const unitPriceCents = Math.round(product.price * 100);
            const subtotalCents = Math.round(unitPriceCents * quantity);
            totalCents += subtotalCents;
            saleItems.push({
                product: product._id,
                label: product.label,
                quantity,
                unit: product.unit,
                unitPrice: unitPriceCents / 100,
                subtotal: subtotalCents / 100,
            });
        }
        const total = totalCents / 100;
        const receivedCents = Math.round(received * 100);
        if (paymentMethod === "CASH" && receivedCents < totalCents) {
            return res.status(400).json({
                message: "The amount received is insufficient.",
                total,
            });
        }
        if (paymentMethod === "CARD" && receivedCents !== totalCents) {
            return res.status(400).json({
                message: "For card payments, the received amount must equal the total.",
                total,
            });
        }
        const changeDue = paymentMethod === "CASH"
            ? (receivedCents - totalCents) / 100
            : 0;
        // 5. Decrease stock atomically, one product at a time
        for (const [productId, quantity] of quantities) {
            const updatedProduct = await Product.findOneAndUpdate({
                _id: productId,
                quantity: { $gte: quantity },
            }, {
                $inc: { quantity: -quantity },
            }, { new: true });
            if (!updatedProduct) {
                throw new Error(`Insufficient stock for "${productMap.get(productId).label}".`);
            }
            updatedStock.push({
                id: updatedProduct._id,
                quantity,
            });
        }
        // 6. Save sale
        const sale = await Sale.create({
            customer: {
                firstName: customer.firstName.trim(),
                lastName: customer.lastName.trim(),
                phone: customer.phone.trim(),
            },
            items: saleItems,
            total,
            amountReceived: receivedCents / 100,
            changeDue,
            paymentMethod,
        });
        return res.status(201).json({
            message: "Sale completed successfully.",
            sale,
        });
    }
    catch (error) {
        // Restore stock if the sale could not be completed
        if (updatedStock.length > 0) {
            await Promise.all(updatedStock.map(({ id, quantity }) => Product.updateOne({ _id: id }, { $inc: { quantity } })));
        }
        const isStockError = typeof error.message === "string" &&
            error.message.startsWith("Insufficient stock");
        return res.status(isStockError ? 409 : 500).json({
            message: error.message || "Error creating sale.",
        });
    }
};
// GET ALL SALES
export const getSales = async (req, res) => {
    try {
        const parsedLimit = Number(req.query.limit);
        const limit = Number.isInteger(parsedLimit) && parsedLimit > 0
            ? Math.min(parsedLimit, 100)
            : 50;
        const sales = await Sale.find()
            .sort({ createdAt: -1 })
            .limit(limit);
        return res.status(200).json({
            count: sales.length,
            sales,
        });
    }
    catch (error) {
        return res.status(500).json({
            message: "Error fetching sales.",
            error: error.message,
        });
    }
};
// GET SALE BY ID
export const getSaleById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "Invalid sale ID." });
        }
        const sale = await Sale.findById(id);
        if (!sale) {
            return res.status(404).json({ message: "Sale not found." });
        }
        return res.status(200).json(sale);
    }
    catch (error) {
        return res.status(500).json({
            message: "Error fetching sale.",
            error: error.message,
        });
    }
};
