import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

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

userSchema.methods.generateAccessToken = () => {
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
        },
        "access-token-secret",
        {expiresIn: "1h"}
    );
}

userSchema.methods.generateRefreshToken = () => {
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
        },
        "access-token-secret",
        {expiresIn: "30d"}
    )
}

const User = mongoose.model('User', userSchema);

export default User;