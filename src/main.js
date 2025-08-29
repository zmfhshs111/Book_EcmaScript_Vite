// src/main.js
import './css/style.css'
import { apiService } from './modules/api'
import { uiService } from './modules/ui'
import { validateBook } from './modules/validation'

// 전역 변수 및 DOM 요소
let editingBookId = null
const bookForm = document.getElementById('bookForm')
const bookTableBody = document.getElementById('bookTableBody')
const submitButton = document.querySelector('button[type="submit"]')
const cancelButton = document.querySelector('.cancel-btn')
const publisherSelect = document.getElementById('publisherId')

// --- 초기화 ---
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners()
    loadInitialData()
})

function setupEventListeners() {
    bookForm.addEventListener('submit', handleFormSubmit)
    cancelButton.addEventListener('click', resetForm)
}

async function loadInitialData() {
    await loadPublishers()
    await loadBooks()
}

// --- 데이터 로딩 및 표시 ---
async function loadPublishers() {
    try {
        const publishers = await apiService.getPublishers()
        publisherSelect.innerHTML = '<option value="">출판사를 선택하세요</option>'
        publishers.forEach(pub => {
            const option = document.createElement('option')
            option.value = pub.id
            option.textContent = pub.name
            publisherSelect.appendChild(option)
        })
    } catch (error) {
        console.error('출판사 목록 로드 오류:', error)
        uiService.showError('출판사 목록을 불러오지 못했습니다.')
    }
}

async function loadBooks() {
    try {
        const books = await apiService.getBooks()
        displayBooksInTable(books)
    } catch (error) {
        console.error('도서 목록 로드 오류:', error)
        displayErrorInTable(error.message)
    }
}

function displayBooksInTable(books) {
    bookTableBody.innerHTML = ''
    if (!books || books.length === 0) {
        bookTableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;">등록된 도서가 없습니다.</td></tr>`
        return
    }
    books.forEach(book => bookTableBody.appendChild(createBookRow(book)))
}

function createBookRow(book) {
    const row = document.createElement('tr')
    const title = book.title || ''
    const escapedTitle = title.replace(/'/g, "\\'") 
    
    row.innerHTML = `
        <td>${title}</td>
        <td>${book.author || ''}</td>
        <td>${book.isbn || ''}</td>
        <td>${book.price ? `${book.price.toLocaleString()}원` : '-'}</td>
        <td>${book.publishDate || '-'}</td>
        <td>${book.publisher?.name || 'N/A'}</td>
        <td class="action-buttons">
            <button class="edit-btn" onclick="editBook(${book.id})">수정</button>
            <button class="delete-btn" onclick="deleteBook(${book.id}, '${escapedTitle}')">삭제</button>
        </td>
    `
    return row
}

function displayErrorInTable(message) {
    bookTableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:red;">오류: ${message}</td></tr>`
}

// --- 폼 관리 ---
async function handleFormSubmit(event) {
    event.preventDefault()
    const formData = new FormData(bookForm)
    
    // 필수 데이터만 포함하여 객체 생성
    const bookData = {
        title: formData.get('title').trim(),
        author: formData.get('author').trim(),
        isbn: formData.get('isbn').trim(),
        price: parseInt(formData.get('price'), 10) || null,
        publishDate: formData.get('publishDate') || null,
        publisherId: formData.get('publisherId') ? parseInt(formData.get('publisherId'), 10) : null,
        // 상세 정보는 빈 객체로 보내거나 필요 시 기본값 설정
        detailRequest: {
            description: '',
            language: '',
            pageCount: 0,
            coverImageUrl: '',
            edition: '',
        }
    }

    const validationResult = validateBook(bookData)
    if (!validationResult.isValid) {
        uiService.showError(validationResult.message)
        return
    }

    uiService.setButtonLoading(submitButton, true, '처리 중...')
    try {
        if (editingBookId) {
            // 수정 시에는 상세 정보가 덮어씌워지지 않도록 기존 데이터를 불러와 병합해야 할 수 있으나,
            // 현재 요구사항에서는 기본 정보만 수정하도록 단순화합니다.
            await apiService.updateBook(editingBookId, bookData)
            uiService.showSuccess('도서가 수정되었습니다.')
        } else {
            await apiService.createBook(bookData)
            uiService.showSuccess('도서가 등록되었습니다.')
        }
        resetForm()
        await loadBooks()
    } catch (error) {
        uiService.showError(error.message)
    } finally {
        const buttonText = editingBookId ? '도서 수정' : '도서 등록';
        uiService.setButtonLoading(submitButton, false, buttonText);
    }
}

function resetForm() {
    bookForm.reset()
    editingBookId = null
    submitButton.textContent = '도서 등록'
    cancelButton.style.display = 'none'
    uiService.hideMessage()
}

function fillFormWithBookData(book) {
    bookForm.title.value = book.title || ''
    bookForm.author.value = book.author || ''
    bookForm.isbn.value = book.isbn || ''
    bookForm.price.value = book.price || ''
    bookForm.publishDate.value = book.publishDate || ''
    bookForm.publisherId.value = book.publisher?.id || ''
}


// --- 전역 함수 할당 ---
window.editBook = async (bookId) => {
    try {
        const book = await apiService.getBook(bookId)
        editingBookId = bookId
        fillFormWithBookData(book)
        submitButton.textContent = '도서 수정'
        cancelButton.style.display = 'inline-block'
        window.scrollTo(0, 0)
    } catch (error) {
        uiService.showError(error.message)
    }
}

window.deleteBook = async (bookId, bookTitle) => {
    if (!confirm(`'${bookTitle}' 도서를 정말 삭제하시겠습니까?`)) return

    try {
        await apiService.deleteBook(bookId)
        uiService.showSuccess('도서가 삭제되었습니다.')
        await loadBooks()
        if(editingBookId === bookId) resetForm()
    } catch (error) {
        uiService.showError(error.message)
    }
}