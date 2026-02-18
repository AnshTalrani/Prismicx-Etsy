/**
 * Flattens a nested object into a single level object with dot notation keys
 * Example: { a: { b: 1 } } -> { "a.b": 1 }
 */
export const flattenObject = (obj: any, prefix = ''): Record<string, string> => {
    return Object.keys(obj).reduce((acc: Record<string, string>, k) => {
        const pre = prefix.length ? prefix + '.' : '';
        if (typeof obj[k] === 'object' && obj[k] !== null && !Array.isArray(obj[k])) {
            Object.assign(acc, flattenObject(obj[k], pre + k));
        } else {
            acc[pre + k] = String(obj[k]);
        }
        return acc;
    }, {});
};

/**
 * Unflattens a single level object with dot notation keys into a nested object
 * Example: { "a.b": 1 } -> { a: { b: 1 } }
 */
export const unflattenObject = (obj: Record<string, string>): any => {
    const result: any = {};
    for (const i in obj) {
        const keys = i.split('.');
        keys.reduce((acc, key, index) => {
            return acc[key] || (acc[key] = isNaN(Number(keys[index + 1])) ? (keys.length - 1 === index ? obj[i] : {}) : []);
        }, result);
    }
    return result;
};

/**
 * Extracts values from a flattened object in order
 */
export const extractValues = (obj: Record<string, string>): string[] => {
    return Object.values(obj);
};

/**
 * Reconstructs a flattened object from keys and new values
 */
export const reconstructFlattened = (keys: string[], values: string[]): Record<string, string> => {
    const result: Record<string, string> = {};
    keys.forEach((key, index) => {
        result[key] = values[index];
    });
    return result;
};
