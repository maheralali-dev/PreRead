const BASE_URL = "http://localhost:5000/api";

const getToken = () => localStorage.getItem("token");

const headers = () => ({
  "Content-Type": "application/json",
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
});

// AUTH
export const register = (data) =>
  fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(data),
  }).then((r) => r.json());

export const login = (data) =>
  fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(data),
  }).then((r) => r.json());

export const getMe = () =>
  fetch(`${BASE_URL}/auth/me`, { headers: headers() }).then((r) => r.json());

export const updateLevel = (level) =>
  fetch(`${BASE_URL}/auth/level`, {
    method: "PATCH",
    headers: headers(),
    body: JSON.stringify({ level }),
  }).then((r) => r.json());

// BOOKS
export const uploadBook = (formData) =>
  fetch(`${BASE_URL}/books/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getToken()}` },
    body: formData,
  }).then((r) => r.json());

export const getBooks = () =>
  fetch(`${BASE_URL}/books/`, { headers: headers() }).then((r) => r.json());

export const getBookText = (bookId) =>
  fetch(`${BASE_URL}/books/${bookId}/text`, { headers: headers() }).then((r) =>
    r.json(),
  );

export const saveQuote = (bookId, data) =>
  fetch(`${BASE_URL}/books/${bookId}/quotes`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(data),
  }).then((r) => r.json());

// FLASHCARDS
export const getFlashcards = (status = "", bookId = "") =>
  fetch(
    `${BASE_URL}/flashcards/?${status ? `status=${status}` : ""}${bookId ? `&book_id=${bookId}` : ""}`,
    {
      headers: headers(),
    },
  ).then((r) => r.json());

export const updateFlashcardStatus = (id, rating) =>
  fetch(`${BASE_URL}/flashcards/${id}/status`, {
    method: "PATCH",
    headers: headers(),
    body: JSON.stringify({ rating }),
  }).then((r) => r.json());

export const translateFlashcard = (id) =>
  fetch(`${BASE_URL}/flashcards/${id}/translate`, { headers: headers() }).then(
    (r) => r.json(),
  );

// DICTIONARY
export const getDictionary = () =>
  fetch(`${BASE_URL}/dictionary/`, { headers: headers() }).then((r) =>
    r.json(),
  );

export const addWord = (word) =>
  fetch(`${BASE_URL}/dictionary/`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ word }),
  }).then((r) => r.json());

export const updateWordStatus = (id, status) =>
  fetch(`${BASE_URL}/dictionary/${id}`, {
    method: "PATCH",
    headers: headers(),
    body: JSON.stringify({ status }),
  }).then((r) => r.json());

export const getBookFileUrl = (bookId) =>
  `${BASE_URL}/books/${bookId}/file?token=${getToken()}`;

export const getQuotes = (bookId = "") =>
  fetch(`${BASE_URL}/books/quotes${bookId ? `?book_id=${bookId}` : ""}`, {
    headers: headers(),
  }).then((r) => r.json());
export const getAllQuotes = () =>
  fetch(`${BASE_URL}/books/quotes`, { headers: headers() }).then((r) =>
    r.json(),
  );

export const deleteQuote = (id) =>
  fetch(`${BASE_URL}/books/quotes/${id}`, {
    method: "DELETE",
    headers: headers(),
  }).then((r) => r.json());
