// Step 00: Import mongoose for schema/model creation.
const mongoose = require('mongoose');

// Step 01: Define User schema.
const userSchema = new mongoose.Schema(
    {
        // Step 02: Username with uniqueness and length limits.
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            minlength: 3,
            maxlength: 30,
        },
        // Step 03: Unique email used for login.
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        // Step 04: Store hashed password only.
        password: {
            type: String,
            required: true,
            minlength: 6,
        },
        // Step 05: Role controls authorization access.
        role: {
            type: String,
            enum: ['tenant', 'property_owner', 'admin', 'hostel_owner'],
            default: 'tenant',
        },
    },
    // Step 06: Add createdAt/updatedAt automatically.
    { timestamps: true }
);

// Step 07: Create and export User model.
const User = mongoose.model('User', userSchema);
module.exports = User;