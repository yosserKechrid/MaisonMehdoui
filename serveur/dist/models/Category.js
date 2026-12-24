import mongoose, { Schema, Document } from 'mongoose';
const categorySchema = new Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    }
}, {
    timestamps: true
});
const Category = mongoose.model('Category', categorySchema);
export default Category;
