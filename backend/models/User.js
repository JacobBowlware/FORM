import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

const {JWT_ACCESS_SECRET, JWT_REFRESH_SECRET} = process.env;

const userSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        passwordHash: {
            type: String,
            required: true
        },
        refreshToken: {
            type: String,
        }
    },
    {timestamps: true}
);

userSchema.methods.generateAccessToken = function () {
    if (!JWT_ACCESS_SECRET) {
        console.error('JWT_ACCESS_SECRET is not defined in the environment variables.');
        throw new Error('JWT_ACCESS_SECRET is not defined.');
    }

    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
        },
        JWT_ACCESS_SECRET,
        {expiresIn: "1h"}
    );
}

userSchema.methods.generateRefreshToken = function () { // Can't use arrow functions here because we need to access 'this' which referse to the user instance
    if (!JWT_REFRESH_SECRET) {
        console.error('JWT_REFRESH_SECRET is not defined in the environment variables.');
        throw new Error('JWT_REFRESH_SECRET is not defined.');
    }

    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
        },
        JWT_REFRESH_SECRET,
        {expiresIn: "30d"}
    )
}

const User = mongoose.model('User', userSchema);

export default User;