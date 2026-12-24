import multer from "multer";
import { randomUUID } from "crypto";
import supabase from "../config/supabase";
export const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 5,
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        }
        else {
            cb(new Error("Only JPG, PNG and WEBP images are allowed."));
        }
    },
});
export const uploadProductImages = async (req, res) => {
    const uploadedPaths = [];
    try {
        const files = req.files;
        if (!files || files.length === 0) {
            return res.status(400).json({
                message: "Please select at least one image.",
            });
        }
        const images = [];
        for (const file of files) {
            const extension = file.mimetype.split("/")[1];
            const fileName = `${randomUUID()}.${extension}`;
            const { error } = await supabase.storage
                .from("product-images")
                .upload(fileName, file.buffer, {
                contentType: file.mimetype,
                upsert: false,
            });
            if (error) {
                throw new Error(error.message);
            }
            uploadedPaths.push(fileName);
            const { data } = supabase.storage
                .from("product-images")
                .getPublicUrl(fileName);
            images.push({
                url: data.publicUrl,
                path: fileName,
            });
        }
        return res.status(201).json({
            message: "Images uploaded successfully.",
            images,
        });
    }
    catch (error) {
        console.error("Image upload error:", error);
        // Clean up images already uploaded if another upload fails
        if (uploadedPaths.length > 0) {
            const { error: cleanupError } = await supabase.storage
                .from("product-images")
                .remove(uploadedPaths);
            if (cleanupError) {
                console.error("Image cleanup error:", cleanupError);
            }
        }
        return res.status(500).json({
            message: "Image upload failed.",
        });
    }
};
