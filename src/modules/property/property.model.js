const mongoose = require('mongoose');
const subHomeSchema = new mongoose.Schema({
    lable: { type: String, required: true },
    bedrooms: { type: Number, default: 1 },
    bathrooms: { type: Number, default: 1 },
    rent: { type: Number, required: true },
    isAvailable: { type: Boolean, default: true },
},
    { _id: false });

const propertySchema = new mongoose.Schema({
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    address: { type: String, required: true },
    city: { type: String, required: true },
    images: [{ type: String }],
    subHomes: [subHomeSchema]
}, { timestamps: true });

module.exports = mongoose.model('Property', propertySchema);
