// ...existing code...
// Fines API (NEW)
export const getAllFinesPaged = async (page = 0, size = 10) => {
  return await safeFetch(`${API_URL}/fines/paged?page=${page}&size=${size}`);
};

export const getUnpaidFinesPaged = async (page = 0, size = 10) => {
  return await safeFetch(`${API_URL}/fines/unpaid/paged?page=${page}&size=${size}`);
};

export const getFinesByUser = async (userId, page = 0, size = 10) => {
  return await safeFetch(`${API_URL}/fines/user/${userId}/paged?page=${page}&size=${size}`);
};

export const getFinesByBook = async (bookId, page = 0, size = 10) => {
  return await safeFetch(`${API_URL}/fines/book/${bookId}/paged?page=${page}&size=${size}`);
};

export const getMyFines = async (page = 0, size = 10) => {
  // Ensure only numbers are passed
  if (typeof page !== 'number') page = 0;
  if (typeof size !== 'number') size = 10;
  return await safeFetch(`${API_URL}/fines/my/paged?page=${page}&size=${size}`);
};

export const createFine = async (fineDTO) => {
  return await safeFetch(`${API_URL}/fines`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(fineDTO)
  });
};

export const markFinePaid = async (fineId) => {
  return await safeFetch(`${API_URL}/fines/${fineId}/mark-paid`, {
    method: "PUT"
  });
};

export const deleteFine = async (fineId) => {
  return await safeFetch(`${API_URL}/fines/${fineId}`, {
    method: "DELETE"
  });
};
// Get all issued books (paged, admin/librarian)
export const getAllIssuedBooksPaged = async (page = 0, size = 10) => {
  return await safeFetch(`${API_URL}/issued-books/paged?page=${page}&size=${size}`);
};

// Get my issued books (paged, student)
export const getMyIssuedBooks = async (page = 0, size = 10) => {
  // Defensive: if page or size is not a number, default to 0/10
  if (typeof page !== 'number' || isNaN(page)) page = 0;
  if (typeof size !== 'number' || isNaN(size)) size = 10;
  try {
    return await safeFetch(`${API_URL}/issued-books/my/paged?page=${page}&size=${size}`);
  } catch (err) {
    console.error('getMyIssuedBooks error:', err);
    throw err;
  }
};
// ...existing code...
// Get lost books by user (for admin/librarian fine assignment)
export const getLostBooksByUser = async (userId, page = 0, size = 10) => {
  return await safeFetch(`${API_URL}/lost-books/user/${userId}/paged?page=${page}&size=${size}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
  });
};
const API_URL = "http://localhost:8080/api";

// Notification Type Enum matching backend
export const NotificationType = {
  DUE_DATE_REMINDER: "DUE_DATE_REMINDER",
  OVERDUE: "OVERDUE",
  RESERVED_AVAILABLE: "RESERVED_AVAILABLE",
  LOST_BOOK_FINE: "LOST_BOOK_FINE",
  RENEWAL_APPROVAL: "RENEWAL_APPROVAL",
  RENEWAL_REJECTION: "RENEWAL_REJECTION"
};

// Notification Channel Enum matching backend
export const NotificationChannel = {
  EMAIL: "EMAIL",
  SMS: "SMS"
};

// Lost Book Status Enum matching backend
export const LostBookStatus = {
  PENDING: "PENDING",
  PAID: "PAID",
  WAIVED: "WAIVED"
};

// Lost Book API functions
export const reportLostBook = async (bookId, userId, fineAmount) => {
  return await safeFetch(`${API_URL}/lost-books/report?bookId=${bookId}&userId=${userId}&fineAmount=${fineAmount}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
  });
};

export const updateLostBookStatus = async (lostBookId, status) => {
  return await safeFetch(`${API_URL}/lost-books/${lostBookId}/status?status=${status}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
  });
};

export const getAllLostBooks = async (page = 0, size = 10) => {
  return await safeFetch(`${API_URL}/lost-books/paged?page=${page}&size=${size}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
  });
};

export const getLostBooksByStatus = async (status, page = 0, size = 10) => {
  return await safeFetch(`${API_URL}/lost-books/status/${status}/paged?page=${page}&size=${size}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
  });
};

const safeFetch = async (url, options = {}) => {
  options.credentials = "include";
  // Always add Authorization header if token exists
  const token = localStorage.getItem("token");
  if (token) {
    options.headers = options.headers || {};
    options.headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(url, options);
  const text = await res.text();
  if (!res.ok) {
    throw new Error(text || "API error");
  }
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new Error("Invalid JSON response: " + text);
  }
};


// Exported for student dashboard usage
export const getStudentIssuedBooks = async () => {
  const token = localStorage.getItem("token");
  const data = await safeFetch(`${API_URL}/issued-books/my/paged?page=0&size=10`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return data.content || [];
};

// Internal use (if needed elsewhere)
const getIssuedBooks = async (token) => {
  const data = await safeFetch(`${API_URL}/issued-books/my/paged?page=0&size=10`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return data.content || [];
};

const getAvailableBooks = async () => {
  const token = localStorage.getItem("token");
  try {
    return await safeFetch(`${API_URL}/books/available`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  } catch (err) {
    console.error('getAvailableBooks error:', err);
    throw err;
  }
};

const getCategories = async () => {
  return await safeFetch(`${API_URL}/categories`);
};

const searchBooks = async (keyword) => {
  return await safeFetch(`${API_URL}/books/search?keyword=${encodeURIComponent(keyword)}`);
};



// Student dashboard paged API functions
export const getMyLostBooksPaged = async (page = 0, size = 10) => {
  if (typeof page !== 'number') page = 0;
  if (typeof size !== 'number') size = 10;
  return await safeFetch(`${API_URL}/lost-books/my/paged?page=${page}&size=${size}`);
};

export const getMyRenewalsPaged = async (page = 0, size = 10) => {
  if (typeof page !== 'number') page = 0;
  if (typeof size !== 'number') size = 10;
  return await safeFetch(`${API_URL}/renewals/my/paged?page=${page}&size=${size}`);
};

export const getMyReservationsPaged = async (page = 0, size = 10) => {
  if (typeof page !== 'number') page = 0;
  if (typeof size !== 'number') size = 10;
  return await safeFetch(`${API_URL}/reservations/my/paged?page=${page}&size=${size}`);
};

export const getMyNotificationsPaged = async (page = 0, size = 10) => {
  if (typeof page !== 'number') page = 0;
  if (typeof size !== 'number') size = 10;
  return await safeFetch(`${API_URL}/notifications/my/paged?page=${page}&size=${size}`);
};



// Issued Books CRUD
// ...existing code...
const issueBook = async (bookId, dueDate) => {
  return await safeFetch(`${API_URL}/issued-books/my/issue`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    },
    body: JSON.stringify({ bookId, dueDate })
  });
};

const returnBook = async (issuedBookId) => {
  return await safeFetch(`${API_URL}/issued-books/${issuedBookId}/return`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  });
};

// Reservations CRUD
const reserveBook = async (bookId, expiresAt) => {
  return await safeFetch(`${API_URL}/reservations/my/reserve`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    },
    body: JSON.stringify({ bookId, expiresAt })
  });
};

const cancelReservation = async (reservationId) => {
  return await safeFetch(`${API_URL}/reservations/${reservationId}/cancel`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  });
};

// Renewals CRUD
const requestRenewal = async (issuedBookId, newDueDate) => {
  return await safeFetch(`${API_URL}/renewals/my/request`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    },
    body: JSON.stringify({ issuedBookId, newDueDate })
  });
};

const cancelRenewal = async (renewalId) => {
  return await safeFetch(`${API_URL}/renewals/${renewalId}/cancel`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  });
};


const getMyNotifications = async () => {
  const token = localStorage.getItem("token");
  const data = await safeFetch(`${API_URL}/notifications/my/paged?page=0&size=10`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return data.content || [];
};


// Admin/Librarian Lost Book Management
export const createLostBook = async (lostBookData) => {
  return await safeFetch(`${API_URL}/lost-books`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    },
    body: JSON.stringify(lostBookData)
  });
};

export const deleteLostBook = async (lostBookId) => {
  return await safeFetch(`${API_URL}/lost-books/${lostBookId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
  });
};

// Admin CRUD for Notifications
const createNotification = async (notificationData) => {
  return await safeFetch(`${API_URL}/notifications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    },
    body: JSON.stringify(notificationData)
  });
};

const deleteNotification = async (notificationId) => {
  return await safeFetch(`${API_URL}/notifications/${notificationId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
  });
};

// Admin CRUD for Renewals
const createRenewal = async (renewalData) => {
  return await safeFetch(`${API_URL}/renewals`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    },
    body: JSON.stringify(renewalData)
  });
};

const deleteRenewal = async (renewalId) => {
  return await safeFetch(`${API_URL}/renewals/${renewalId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
  });
};

// Admin CRUD for Reservations
const createReservation = async (reservationData) => {
  return await safeFetch(`${API_URL}/reservations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    },
    body: JSON.stringify(reservationData)
  });
};

const deleteReservation = async (reservationId) => {
  return await safeFetch(`${API_URL}/reservations/${reservationId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
  });
};

export default {
  getIssuedBooks,
  getAllIssuedBooksPaged,
  getMyIssuedBooks,
  getAvailableBooks,
  getCategories,
  searchBooks,
  getMyFines,
  getMyNotifications,
  getMyLostBooksPaged,
  getMyRenewalsPaged,
  getMyReservationsPaged,
  getMyNotificationsPaged,
  issueBook,
  returnBook,
  reserveBook,
  cancelReservation,
  requestRenewal,
  cancelRenewal,
  createFine,
  markFinePaid,
  deleteFine,
  createLostBook,
  deleteLostBook,
  reportLostBook,
  updateLostBookStatus,
  getAllFinesPaged,
  getUnpaidFinesPaged,
  getFinesByUser,
  getFinesByBook,
  getAllLostBooks,
  getLostBooksByStatus,
  createNotification,
  deleteNotification,
  createRenewal,
  deleteRenewal,
  createReservation,
  deleteReservation
};