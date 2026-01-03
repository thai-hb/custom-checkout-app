import axios from 'axios';

/**
 * HTTP Client with Middleware Pattern
 * Supports request/response interceptors
 */
class HttpClient {
    constructor() {
        this.middlewares = [];
        this.client = axios.create();
    }

    /**
     * Add middleware
     * @param {Object} middleware - { request: fn, response: fn, error: fn }
     */
    use(middleware) {
        this.middlewares.push(middleware);
    }

    /**
     * Execute request with middlewares
     */
    async request(config) {
        let processedConfig = { ...config };

        // Apply request middlewares
        for (const mw of this.middlewares) {
            if (mw.request) {
                processedConfig = await mw.request(processedConfig);
            }
        }

        try {
            let response = await this.client(processedConfig);

            // Apply response middlewares
            for (const mw of this.middlewares) {
                if (mw.response) {
                    response = await mw.response(response);
                }
            }

            return response;
        } catch (error) {
            // Apply error middlewares
            for (const mw of this.middlewares) {
                if (mw.error) {
                    error = await mw.error(error);
                }
            }
            throw error;
        }
    }

    async get(url, config = {}) {
        return this.request({ ...config, method: 'GET', url });
    }

    async post(url, data, config = {}) {
        return this.request({ ...config, method: 'POST', url, data });
    }

    async put(url, data, config = {}) {
        return this.request({ ...config, method: 'PUT', url, data });
    }

    async delete(url, config = {}) {
        return this.request({ ...config, method: 'DELETE', url });
    }
}

/**
 * Logging Middleware
 */
export const loggingMiddleware = {
    request: (config) => {
        console.log(`📤 [${config.method}] ${config.url}`, config.data || '');
        return config;
    },
    response: (response) => {
        console.log(`📥 [${response.config.method}] ${response.config.url}`, response.data);
        return response;
    }
};

/**
 * Error Handling Middleware
 */
export const errorHandlingMiddleware = {
    error: (error) => {
        if (error.response) {
            console.error('❌ API Error:', {
                status: error.response.status,
                url: error.config.url,
                data: error.response.data
            });
        } else if (error.request) {
            console.error('❌ Network Error:', error.message);
        } else {
            console.error('❌ Error:', error.message);
        }
        throw error;
    }
};

/**
 * Response Transform Middleware
 * Automatically extract data from response
 */
export const responseTransformMiddleware = {
    response: (response) => {
        // Return just the data for easier access
        return response.data;
    }
};

/**
 * Create configured HTTP client instance
 */
export function createHttpClient() {
    const client = new HttpClient();
    
    // Add default middlewares
    client.use(loggingMiddleware);
    client.use(errorHandlingMiddleware);
    client.use(responseTransformMiddleware);
    
    return client;
}

// Export singleton instance
export const httpClient = createHttpClient();

