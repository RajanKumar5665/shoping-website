import mongoose from 'mongoose';

const userSchecma = new mongoose.Schema({
    userName: {
        type: String,
        required: true,
        unique: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    clerkId: { type: String, unique: true, sparse: true },
    password: {
        type: String,
        required() { return !this.clerkId; },
    },
    role: {
        type: String,
        default: 'user',
    },
}, { timestamps: true });

export const User  = mongoose.model('User', userSchecma); 


