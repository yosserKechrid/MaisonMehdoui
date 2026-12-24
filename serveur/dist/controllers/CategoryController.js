import Category from '../models/Category';
import Product from '../models/Product';
// GET /api/categories
export const getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 });
        return res.status(200).json({
            count: categories.length,
            categories
        });
    }
    catch (error) {
        return res.status(500).json({
            message: 'Error fetching categories',
            error
        });
    }
};
// POST /api/categories
export const createCategory = async (req, res) => {
    try {
        const name = req.body.name?.trim();
        if (!name) {
            return res.status(400).json({
                message: 'Category name is required'
            });
        }
        const existingCategory = await Category.findOne({
            name: { $regex: `^${name}$`, $options: 'i' }
        });
        if (existingCategory) {
            return res.status(400).json({
                message: 'Category already exists'
            });
        }
        const category = await Category.create({ name });
        return res.status(201).json({
            message: 'Category created successfully',
            category
        });
    }
    catch (error) {
        return res.status(500).json({
            message: 'Error creating category',
            error
        });
    }
};
// PUT /api/categories/:id
export const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const name = req.body.name?.trim();
        if (!name) {
            return res.status(400).json({
                message: 'Category name is required'
            });
        }
        const category = await Category.findById(id);
        if (!category) {
            return res.status(404).json({
                message: 'Category not found'
            });
        }
        const existingCategory = await Category.findOne({
            _id: { $ne: id },
            name: { $regex: `^${name}$`, $options: 'i' }
        });
        if (existingCategory) {
            return res.status(400).json({
                message: 'Category name already exists'
            });
        }
        category.name = name;
        await category.save();
        return res.status(200).json({
            message: 'Category updated successfully',
            category
        });
    }
    catch (error) {
        return res.status(500).json({
            message: 'Error updating category',
            error
        });
    }
};
// DELETE /api/categories/:id
export const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const category = await Category.findById(id);
        if (!category) {
            return res.status(404).json({
                message: 'Category not found'
            });
        }
        // Prevent deletion if products are associated with this category
        const productsCount = await Product.countDocuments({
            category: id
        });
        if (productsCount > 0) {
            return res.status(400).json({
                message: 'Cannot delete this category because it contains products',
                productsCount
            });
        }
        await Category.findByIdAndDelete(id);
        return res.status(200).json({
            message: 'Category deleted successfully'
        });
    }
    catch (error) {
        return res.status(500).json({
            message: 'Error deleting category',
            error
        });
    }
};
