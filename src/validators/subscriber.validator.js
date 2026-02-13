const Joi = require('joi');

const subscriberSchema = Joi.object({
    email: Joi.string().email().required().messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
    }),
    firstName: Joi.string().min(2).max(50).allow('', null).messages({
        'string.min': 'First name must be at least 2 characters',
        'string.max': 'First name cannot exceed 50 characters'
    }),
    lastName: Joi.string().min(2).max(50).allow('', null).messages({
        'string.min': 'Last name must be at least 2 characters',
        'string.max': 'Last name cannot exceed 50 characters'
    }),
    phone: Joi.string().pattern(/^[0-9+\-\s()]{10,20}$/).allow('', null).messages({
        'string.pattern.base': 'Phone number format is invalid'
    }),
    tags: Joi.array().items(Joi.string()),
    customFields: Joi.object().pattern(Joi.string(), Joi.string())
});

const updateSubscriberSchema = Joi.object({
    email: Joi.string().email().messages({
        'string.email': 'Please provide a valid email address'
    }),
    firstName: Joi.string().min(2).max(50).allow('', null).messages({
        'string.min': 'First name must be at least 2 characters',
        'string.max': 'First name cannot exceed 50 characters'
    }),
    lastName: Joi.string().min(2).max(50).allow('', null).messages({
        'string.min': 'Last name must be at least 2 characters',
        'string.max': 'Last name cannot exceed 50 characters'
    }),
    phone: Joi.string().pattern(/^[0-9+\-\s()]{10,20}$/).allow('', null).messages({
        'string.pattern.base': 'Phone number format is invalid'
    }),
    tags: Joi.array().items(Joi.string()),
    customFields: Joi.object().pattern(Joi.string(), Joi.string()),
    status: Joi.string().valid('active', 'unsubscribed', 'bounced').messages({
        'any.only': 'Status must be one of: active, unsubscribed, bounced'
    })
});

module.exports = {
    subscriberSchema,
    updateSubscriberSchema
};
