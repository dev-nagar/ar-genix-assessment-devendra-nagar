/**
 * Custom Validator Middleware
 * 
 * Architectural Decision:
 * Implemented from scratch to avoid heavy dependencies like Joi or Zod for this specific use case.
 * Validates request body against a provided schema definition.
 */
const validateData = (schema) => (req, res, next) => {
    const { body } = req;
    const errors = [];

    // Iterate through schema keys
    for (const [key, rules] of Object.entries(schema)) {
        const value = body[key];

        // Check required
        if (rules.required && (value === undefined || value === null || value === '')) {
            errors.push(`'${key}' is required.`);
            continue;
        }

        // Skip further checks if optional and not present
        if (value === undefined) continue;

        // Check type
        if (rules.type) {
            if (rules.type === 'string' && typeof value !== 'string') {
                errors.push(`'${key}' must be a string.`);
            } else if (rules.type === 'number' && typeof value !== 'number') {
                errors.push(`'${key}' must be a number.`);
            } else if (rules.type === 'boolean' && typeof value !== 'boolean') {
                errors.push(`'${key}' must be a boolean.`);
            } else if (rules.type === 'array' && !Array.isArray(value)) {
                errors.push(`'${key}' must be an array.`);
            }
        }

        // Check min/max (strings/arrays/numbers)
        if (rules.min !== undefined) {
            if (typeof value === 'string' || Array.isArray(value)) {
                if (value.length < rules.min) {
                    errors.push(`'${key}' must be at least ${rules.min} characters/items long.`);
                }
            } else if (typeof value === 'number') {
                if (value < rules.min) {
                    errors.push(`'${key}' must be at least ${rules.min}.`);
                }
            }
        }

        if (rules.max !== undefined) {
            if (typeof value === 'string' || Array.isArray(value)) {
                if (value.length > rules.max) {
                    errors.push(`'${key}' must be at most ${rules.max} characters/items long.`);
                }
            } else if (typeof value === 'number') {
                if (value > rules.max) {
                    errors.push(`'${key}' must be at most ${rules.max}.`);
                }
            }
        }
    }

    if (errors.length > 0) {
        return res.status(400).json({ errors });
    }

    next();
};

/**
 * Example usage:
 * validateData({
 *   username: { type: 'string', required: true, min: 3 },
 *   age: { type: 'number', required: false, min: 18 }
 * })
 */

module.exports = validateData;
