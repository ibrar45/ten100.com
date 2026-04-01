const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth.middleware');
const {body, validationResult} = require('express-validator');
const requireRole = require('../../middleware/role.middleware');
const Property = require('./property.model');

// Create a new property
router.post('/',
    authMiddleware,
    requireRole('property_owner','admin' ),
    [body('title').notEmpty().withMessage('Title is required'),
    body('address').notEmpty().withMessage('Address is required'),
    body('city').notEmpty().withMessage('City is required'),],
    async(req, res) => {
       try
         {
             const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        const property= await Property.create({
            ...req.body,
            owner: req.user.id
        });
        return res.status(201).json(property);
    }catch (error) {
        console.error('Error creating property:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
},

// Get all properties
router.get('/', async (req, res) => {
    try {
        console.log('Query parameters:', req.query);
        const filters = {};
        if (req.query.city) {
            filters.city = req.query.city;
        }
        const items= await Property.find(filters).sort({ createdAt: -1 });
        return res.json(items);
    } catch (error) {
        console.error('Error fetching properties:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}   ));

// Get a property by mine
router.get('/mine', authMiddleware, async (req, res) => {
    try {
        const items = await Property.find({ owner: req.user.id }).sort({ createdAt: -1 });
        return res.json(items);
    } catch (error) {   
        console.error('Error fetching properties:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }   
});
//updae property
router.put('/:id',
    authMiddleware,
    requireRole('property_owner','admin' ,
         [body('title').optional().notEmpty().withMessage('Title cannot be empty'),
    body('address').optional().notEmpty().withMessage('Address cannot be empty'),
    body('city').optional().notEmpty().withMessage('City cannot be empty'),]

   ),
    async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        const allowed = ['title', 'description', 'address', 'city', 'images', 'subHomes'];
        const updateData = {};
        for (const key of allowed) {
            if (req.body[key] !== undefined) {
                updateData[key] = req.body[key];
            }

        }
        const property = await Property.findOneAndUpdate(
            { _id: req.params.id, owner: req.user.id },
            { $set: updateData },
            { new: true }
        );
        if (!property) {
            return res.status(404).json({ message: 'Property not found or unauthorized' });
        }
        return res.json(property);
    }
    catch (error) {
        console.error('Error updating property:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
});

// Delete a property
router.delete('/:id', authMiddleware, requireRole('property_owner','admin' ), async (req, res) => {
    try {
        const deletedProperty = await Property.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
        if (!deletedProperty) {
            return res.status(404).json({ message: 'Property not found or unauthorized' });
        }
        return res.json({ message: 'Property deleted successfully' });
    } catch (error) {
        console.error('Error deleting property:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
});

module.exports = router;    