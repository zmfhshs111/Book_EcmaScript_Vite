// src/modules/validation.js
import { stringUtils } from '../utils/helpers';

const { isEmpty } = stringUtils;

export const messages = {
    required: {
        title: '도서 제목을 입력해주세요.',
        author: '저자 이름을 입력해주세요.',
        isbn: 'ISBN을 입력해주세요.',
        publisherId: '출판사를 선택해주세요.',
    },
    format: {
        isbn: '올바른 ISBN 형식이 아닙니다. (13자리)',
        price: '가격은 0보다 커야 합니다.',
    }
};

export const validateBook = (book) => {
    if (!book) {
        return { isValid: false, message: '도서 데이터가 없습니다.' };
    }

    if (isEmpty(book.title)) return { isValid: false, message: messages.required.title };
    if (isEmpty(book.author)) return { isValid: false, message: messages.required.author };
    if (isEmpty(book.isbn)) return { isValid: false, message: messages.required.isbn };
    if (isEmpty(book.publisherId)) return { isValid: false, message: messages.required.publisherId };
    
    if (book.price !== null && book.price <= 0) {
        return { isValid: false, message: messages.format.price };
    }
    
    const isbnDigits = book.isbn.replace(/-/g, '');
    if (isbnDigits.length !== 13 || !/^\d+$/.test(isbnDigits)) {
         return { isValid: false, message: messages.format.isbn };
    }

    return { isValid: true };
};