const Template = require('../models/Template');

// @desc    Create template
// @route   POST /api/templates
exports.createTemplate = async (req, res) => {
    try {
        const template = await Template.create({
            ...req.body,
            createdBy: req.user._id
        });
        res.status(201).json(template);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// @desc    Get all templates
// @route   GET /api/templates
exports.getTemplates = async (req, res) => {
    try {
        const templates = await Template.find()
            .sort({ createdAt: -1 })
            .populate('createdBy', 'name');
        res.json(templates);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// @desc    Get single template
// @route   GET /api/templates/:id
exports.getTemplateById = async (req, res) => {
    try {
        const template = await Template.findById(req.params.id);
        if (!template) return res.status(404).json({ error: 'Template not found' });
        res.json(template);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// @desc    Update template
// @route   PUT /api/templates/:id
exports.updateTemplate = async (req, res) => {
    try {
        const template = await Template.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        if (!template) return res.status(404).json({ error: 'Template not found' });
        res.json(template);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// @desc    Delete template
// @route   DELETE /api/templates/:id
exports.deleteTemplate = async (req, res) => {
    try {
        const template = await Template.findByIdAndDelete(req.params.id);
        if (!template) return res.status(404).json({ error: 'Template not found' });
        res.json({ message: 'Template removed' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
