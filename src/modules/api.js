// src/modules/api.js

const API_BASE_URL = 'http://localhost:8080';

const request = async (endpoint, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const { method = 'GET', body, headers = {} } = options;

    const requestOptions = {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...headers,
        },
    };

    if (body) {
        requestOptions.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(url, requestOptions);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.message || `HTTP error! status: ${response.status}`;
            throw new Error(errorMessage);
        }

        if (response.status === 204 || method === 'DELETE') {
            return null;
        }

        return await response.json();
    } catch (error) {
        console.error('API 요청 오류:', error);
        throw error;
    }
};

export const apiService = {
    getBooks: () => request('/api/books'),
    getBook: (bookId) => request(`/api/books/${bookId}`),
    createBook: (bookData) => request('/api/books', { method: 'POST', body: bookData }),
    updateBook: (bookId, bookData) => request(`/api/books/${bookId}`, { method: 'PUT', body: bookData }),
    deleteBook: (bookId) => request(`/api/books/${bookId}`, { method: 'DELETE' }),
    getPublishers: () => request('/api/publishers'),
};