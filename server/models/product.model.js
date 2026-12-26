import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
        image:String,
        images: [String],
        title:String,
        description:String,
        category:String,
        brand:String,
        price:Number,
        salePrice:Number,
        totalStock:Number
}, {timestamps: true});

export const Product = mongoose.model("product", productSchema);
export default Product;