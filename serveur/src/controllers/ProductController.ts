
import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product';
import Category from '../models/Category';
import supabase from '../config/supabase';

// Image structure returned by the upload API
interface ProductImage {
    url: string;
    path: string;
}

// Helper: validate images array
const isValidImages = (images: unknown): images is ProductImage[] => {
    return (
        Array.isArray(images) &&
        images.every(
            (image) =>
                image &&
                typeof image.url === 'string' &&
                typeof image.path === 'string'
        )
    );
};

// Helper: delete images from Supabase
const deleteSupabaseImages = async (paths: string[]) => {
    if (!paths.length) return;

    const { error } = await supabase.storage
        .from('product-images')
        .remove(paths);

    if (error) {
        console.error('Error deleting Supabase images:', error.message);
    }
};

// GET ALL PRODUCTS
export const getProducts = async (req: Request, res: Response) => {
    try {
        const { category, search, limit } = req.query;
        const filter: any = {};

        if (category) {
            const value = String(category);

            if (mongoose.isValidObjectId(value)) {
                filter.category = value;
            } else {
                const found = await Category.findOne({ name: value })
                    .collation({ locale: 'fr', strength: 1 });

                if (!found) {
                    return res.status(200).json({ count: 0, products: [] });
                }
                filter.category = found._id;
            }
        }

        if (search) {
            filter.label = { $regex: String(search), $options: 'i' };
        }

        const max = Math.min(parseInt(String(limit), 10) || 0, 100);

        let query = Product.find(filter)
            .populate('category', 'name')
            .sort({ createdAt: -1 });
        if (max > 0) query = query.limit(max);

        const products = await query;
        return res.status(200).json({ count: products.length, products });
    } catch (error) {
        return res.status(500).json({ message: 'Error fetching products', error });
    }
};


// GET PRODUCT BY ID
export const getProductById = async (
    req: Request<{ id: string }>,
    res: Response
) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid product ID'
            });
        }

        const product = await Product.findById(id)
            .populate('category', 'name');

        if (!product) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        return res.status(200).json(product);

    } catch (error) {
        return res.status(500).json({
            message: 'Error fetching product',
            error
        });
    }
};


// CREATE PRODUCT
export const createProduct = async (
    req: Request,
    res: Response
) => {
    try {
        const {
            label,
            quantity,
            description,
            images,
            price,
            unit,
            category
        } = req.body;

        if (
            !label ||
            quantity === undefined ||
            price === undefined ||
            !unit ||
            !category
        ) {
            return res.status(400).json({
                message: 'Please provide all required fields'
            });
        }

        if (!mongoose.isValidObjectId(category)) {
            return res.status(400).json({
                message: 'Invalid category ID'
            });
        }

        if (images !== undefined && !isValidImages(images)) {
            return res.status(400).json({
                message: 'Invalid images format'
            });
        }

        const categoryExists = await Category.findById(category);

        if (!categoryExists) {
            return res.status(404).json({
                message: 'Category not found'
            });
        }

        const product = await Product.create({
            label,
            quantity,
            description,
            images: images || [],
            price,
            unit,
            category
        });

        const populatedProduct = await Product.findById(product._id)
            .populate('category', 'name');

        return res.status(201).json({
            message: 'Product created successfully',
            product: populatedProduct
        });

    } catch (error: any) {
        return res.status(400).json({
            message: 'Error creating product',
            error: error.message
        });
    }
};


// UPDATE PRODUCT
export const updateProduct = async (
    req: Request<{ id: string }>,
    res: Response
) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid product ID'
            });
        }

        const allowedFields = [
            'label',
            'quantity',
            'description',
            'images',
            'price',
            'unit',
            'category'
        ];

        const updates: Record<string, unknown> = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        // Validate images
        if (
            updates.images !== undefined &&
            !isValidImages(updates.images)
        ) {
            return res.status(400).json({
                message: 'Invalid images format'
            });
        }

        // Validate category
        if (updates.category) {
            if (!mongoose.isValidObjectId(String(updates.category))) {
                return res.status(400).json({
                    message: 'Invalid category ID'
                });
            }

            const categoryExists = await Category.findById(
                updates.category
            );

            if (!categoryExists) {
                return res.status(404).json({
                    message: 'Category not found'
                });
            }
        }

        const existingProduct = await Product.findById(id);

        if (!existingProduct) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        // Identify images removed from the gallery
        const oldPaths = (existingProduct.images || []).map(
            (image: ProductImage) => image.path
        );

        const newPaths = updates.images !== undefined
            ? (updates.images as ProductImage[]).map(image => image.path)
            : oldPaths;

        const removedPaths = oldPaths.filter(
            path => !newPaths.includes(path)
        );

        const product = await Product.findByIdAndUpdate(
            id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        ).populate('category', 'name');

        // Delete removed images from Supabase
        await deleteSupabaseImages(removedPaths);

        return res.status(200).json({
            message: 'Product updated successfully',
            product
        });

    } catch (error: any) {
        return res.status(400).json({
            message: 'Error updating product',
            error: error.message
        });
    }
};


// DELETE PRODUCT
export const deleteProduct = async (
    req: Request<{ id: string }>,
    res: Response
) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid product ID'
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        // Delete product images from Supabase
        const imagePaths = (product.images || []).map(
            (image: ProductImage) => image.path
        );

        await Product.findByIdAndDelete(id);

        await deleteSupabaseImages(imagePaths);

        return res.status(200).json({
            message: 'Product deleted successfully'
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Error deleting product',
            error
        });
    }
};
