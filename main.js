/**
 * BOOKSHELF APP - Aplikasi Manajemen Buku
 * Submission Dicoding: Belajar Membuat Front-End Web untuk Pemula
 * 
 * Fitur Utama:
 * - Menyimpan data buku ke localStorage
 * - Menambahkan buku baru
 * - Menampilkan buku di 2 rak (Belum selesai dibaca & Selesai dibaca)
 * - Memindahkan buku antar rak
 * - Menghapus buku
 * - Mencari buku berdasarkan judul
 * - Mengedit data buku
 * 
 * Format Data Buku:
 * {
 *   id: number,
 *   title: string,
 *   author: string,
 *   year: number,
 *   isComplete: boolean
 * }
 */

document.addEventListener("DOMContentLoaded", () => {
  // Konstanta untuk event custom
  const SAVED_EVENT = "saved-books"; // Event ketika data disimpan ke localStorage
  const STORAGE_KEYS = "BOOKSHELF-APP"; // Key untuk menyimpan data di localStorage
  const RENDER_EVENT = "render-books"; // Event untuk merender ulang tampilan buku

  // Array untuk menyimpan semua data buku
  const books = [];

  // State untuk mode edit
  let isEditing = false; // Flag untuk menandai apakah sedang dalam mode edit
  let editBookId = null; // Menyimpan ID buku yang sedang diedit

  /**
   * Menghasilkan ID unik untuk buku baru
   * Menggunakan timestamp sebagai ID
   * @returns {number} ID unik berupa timestamp
   */
  function generateId() {
    return +new Date();
  }

  /**
   * Membuat objek buku dengan format yang sesuai
   * @param {number} id - ID unik buku
   * @param {string} title - Judul buku
   * @param {string} author - Penulis buku
   * @param {number} year - Tahun terbit buku
   * @param {boolean} isComplete - Status apakah buku sudah selesai dibaca
   * @returns {Object} Objek buku dengan semua properti
   */
  function generateBookObject(id, title, author, year, isComplete) {
    return {
      id,
      title,
      author,
      year,
      isComplete,
    };
  }

  /**
   * Mengecek apakah browser mendukung localStorage
   * @returns {boolean} true jika localStorage tersedia, false jika tidak
   */
  function isStorageExist() {
    if (typeof Storage === "undefined") {
      alert("Browser anda tidak mendukung local storage");
      return false;
    }
    return true;
  }

  /**
   * Memuat data buku dari localStorage
   * Dipanggil saat halaman pertama kali dimuat
   */
  function loadDataFromStorage() {
    const serializedData = localStorage.getItem(STORAGE_KEYS);
    let data = JSON.parse(serializedData);

    if (data !== null) {
      for (const book of data) {
        books.push(book);
      }
    }

    document.dispatchEvent(new Event(RENDER_EVENT));
  }

  /**
   * Menyimpan data buku ke localStorage
   * Dipanggil setiap kali ada perubahan data (tambah, edit, hapus, pindah rak)
   */
  function saveData() {
    if (isStorageExist()) {
      const parsed = JSON.stringify(books);
      localStorage.setItem(STORAGE_KEYS, parsed);
      document.dispatchEvent(new Event(SAVED_EVENT));
    }
  }

  /**
   * Mencari buku berdasarkan ID
   * @param {number} bookId - ID buku yang dicari
   * @returns {Object|null} Objek buku jika ditemukan, null jika tidak
   */
  function findBookById(bookId) {
    for (const bookItem of books) {
      if (bookItem.id === bookId) {
        return bookItem;
      }
    }

    return null;
  }

  /**
   * Mencari index buku dalam array berdasarkan ID
   * @param {number} bookId - ID buku yang dicari
   * @returns {number} Index buku dalam array, -1 jika tidak ditemukan
   */
  function findBookIndex(bookId) {
    for (const index in books) {
      if (books[index].id === bookId) {
        return index;
      }
    }

    return -1;
  }

  /**
   * Membuat elemen HTML untuk menampilkan buku
   * Sesuai dengan template yang diminta dalam submission
   * Menggunakan atribut data-testid untuk automated testing
   * @param {Object} bookObject - Objek buku yang akan ditampilkan
   * @returns {HTMLElement} Elemen div yang berisi informasi buku
   */
  function makeBookList(bookObject) {
    const { id, title, author, year, isComplete } = bookObject;

    // Container utama buku
    const bookContainer = document.createElement("div");
    bookContainer.setAttribute("data-bookid", id); // ID buku untuk identifikasi
    bookContainer.setAttribute("data-testid", "bookItem"); // Untuk automated testing

    // Informasi buku
    const bookTitle = document.createElement("h3");
    bookTitle.setAttribute("data-testid", "bookItemTitle");
    bookTitle.innerText = title;

    const bookAuthor = document.createElement("p");
    bookAuthor.setAttribute("data-testid", "bookItemAuthor");
    bookAuthor.innerText = `Penulis: ${author}`;

    const bookYear = document.createElement("p");
    bookYear.setAttribute("data-testid", "bookItemYear");
    bookYear.innerText = `Tahun: ${year}`;

    // Container untuk tombol-tombol aksi
    const buttonContainer = document.createElement("div");

    // Tombol untuk memindahkan buku antar rak
    const isCompleteButton = document.createElement("button");
    isCompleteButton.setAttribute("data-testid", "bookItemIsCompleteButton");

    if (!isComplete) {
      // Jika buku belum selesai dibaca, tombol untuk pindah ke rak "Selesai dibaca"
      isCompleteButton.innerText = "Selesai dibaca";

      isCompleteButton.addEventListener("click", () => {
        addBookCompleted(id);
      });
    } else {
      // Jika buku sudah selesai dibaca, tombol untuk pindah ke rak "Belum selesai dibaca"
      isCompleteButton.innerText = "Belum selesai dibaca";

      isCompleteButton.addEventListener("click", () => {
        undoBookFromCompleted(id);
      });
    }

    // Tombol untuk menghapus buku
    const deleteButton = document.createElement("button");
    deleteButton.setAttribute("data-testid", "bookItemDeleteButton");
    deleteButton.innerText = "Hapus Buku";

    deleteButton.addEventListener("click", () => {
      removeBookFromList(id);
    });

    // Tombol untuk mengedit buku
    const editButton = document.createElement("button");
    editButton.setAttribute("data-testid", "bookItemEditButton");
    editButton.innerText = "Edit Buku";

    editButton.addEventListener("click", () => {
      editBook(id);
    });

    buttonContainer.append(isCompleteButton, deleteButton, editButton);
    bookContainer.append(bookTitle, bookAuthor, bookYear, buttonContainer);

    return bookContainer;
  }

  /**
   * Menambahkan buku baru ke dalam rak
   * Mengambil data dari form, membuat objek buku, dan menyimpannya
   */
  function addBook() {
    // Ambil data dari form
    const title = document.getElementById("bookFormTitle").value;
    const author = document.getElementById("bookFormAuthor").value;
    const year = parseInt(document.getElementById("bookFormYear").value);
    const isComplete = document.getElementById("bookFormIsComplete").checked;

    // Generate ID unik dan buat objek buku
    const id = generateId();
    const bookObject = generateBookObject(id, title, author, year, isComplete);

    // Tambahkan ke array dan simpan
    books.push(bookObject);

    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();

    // Reset form setelah berhasil menambahkan
    document.getElementById("bookForm").reset();
  }

  /**
   * Memindahkan buku ke rak "Selesai dibaca"
   * Mengubah status isComplete menjadi true
   * @param {number} bookId - ID buku yang akan dipindahkan
   */
  function addBookCompleted(bookId) {
    const bookTarget = findBookById(bookId);

    if (bookTarget == null) return;

    bookTarget.isComplete = true;
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
  }

  /**
   * Memindahkan buku ke rak "Belum selesai dibaca"
   * Mengubah status isComplete menjadi false
   * @param {number} bookId - ID buku yang akan dipindahkan
   */
  function undoBookFromCompleted(bookId) {
    const bookTarget = findBookById(bookId);

    if (bookTarget == null) return;

    bookTarget.isComplete = false;
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
  }

  /**
   * Menghapus buku dari rak dan localStorage
   * @param {number} bookId - ID buku yang akan dihapus
   */
  function removeBookFromList(bookId) {
    const bookTarget = findBookIndex(bookId);

    if (bookTarget === -1) return;

    books.splice(bookTarget, 1);
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
  }

  /**
   * Mencari buku berdasarkan judul (FITUR OPSIONAL)
   * Pencarian case-insensitive dan menampilkan hasil di rak yang sesuai
   * @param {string} keyword - Kata kunci pencarian
   */
  function searchBook(keyword) {
    const searchKeyword = keyword.toLowerCase();

    const incompleteBookList = document.getElementById("incompleteBookList");
    const completeBookList = document.getElementById("completeBookList");

    // Kosongkan rak terlebih dahulu
    incompleteBookList.innerHTML = "";
    completeBookList.innerHTML = "";

    // Tampilkan hanya buku yang judulnya mengandung keyword
    for (const bookItem of books) {
      if (bookItem.title.toLowerCase().includes(searchKeyword)) {
        const bookElement = makeBookList(bookItem);

        if (!bookItem.isComplete) {
          incompleteBookList.append(bookElement);
        } else {
          completeBookList.append(bookElement);
        }
      }
    }
  }

  /**
   * Memuat data buku ke form untuk diedit (FITUR OPSIONAL)
   * Mengubah mode form menjadi mode edit
   * @param {number} bookId - ID buku yang akan diedit
   */
  function editBook(bookId) {
    const book = findBookById(bookId);

    if (book === null) return;

    // Isi form dengan data buku yang akan diedit
    document.getElementById("bookFormTitle").value = book.title;
    document.getElementById("bookFormAuthor").value = book.author;
    document.getElementById("bookFormYear").value = book.year;
    document.getElementById("bookFormIsComplete").checked = book.isComplete;

    // Set mode edit
    isEditing = true;
    editBookId = bookId;

    // Ubah teks tombol submit
    const submitButton = document.getElementById("bookFormSubmit");
    submitButton.innerText = "Perbarui Buku";

    // Scroll ke form agar user tahu form sudah terisi
    document.getElementById("bookForm").scrollIntoView({ behavior: "smooth" });
  }

  /**
   * Menyimpan perubahan data buku yang diedit (FITUR OPSIONAL)
   * Mengupdate data buku dan kembali ke mode tambah buku
   */
  function updateBook() {
    const book = findBookById(editBookId);

    if (book === null) return null;

    // Update data buku dengan data dari form
    book.title = document.getElementById("bookFormTitle").value;
    book.author = document.getElementById("bookFormAuthor").value;
    book.year = parseInt(document.getElementById("bookFormYear").value);
    book.isComplete = document.getElementById("bookFormIsComplete").checked;

    // Reset mode edit
    isEditing = false;
    editBookId = null;

    // Kembalikan teks tombol submit ke semula
    const submitButton = document.getElementById("bookFormSubmit");
    submitButton.innerHTML =
      "Masukkan Buku ke rak <span>Belum selesai dibaca</span>";

    // Render ulang dan simpan perubahan
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();

    // Reset form
    document.getElementById("bookForm").reset();
  }

  /**
   * Event listener untuk merender ulang tampilan buku
   * Dipanggil setiap kali ada perubahan data
   * Memisahkan buku ke 2 rak berdasarkan status isComplete
   */
  document.addEventListener(RENDER_EVENT, () => {
    console.log(books);

    const incompleteBookList = document.getElementById("incompleteBookList");
    incompleteBookList.innerHTML = "";

    const completeBookList = document.getElementById("completeBookList");
    completeBookList.innerHTML = "";

    // Pisahkan buku ke rak yang sesuai
    for (const bookItem of books) {
      const bookElement = makeBookList(bookItem);

      if (!bookItem.isComplete) {
        // Rak "Belum selesai dibaca"
        incompleteBookList.append(bookElement);
      } else {
        // Rak "Selesai dibaca"
        completeBookList.append(bookElement);
      }
    }
  });

  /**
   * Event listener untuk form tambah/edit buku
   * Menangani submit form dengan mode yang sesuai (tambah atau edit)
   */
  const bookForm = document.getElementById("bookForm");

  bookForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (isEditing) {
      // Mode edit: update buku yang ada
      updateBook();
    } else {
      // Mode tambah: tambahkan buku baru
      addBook();
    }
  });

  /**
   * Event listener untuk form pencarian buku (FITUR OPSIONAL)
   * Mencari buku berdasarkan judul
   */
  const searchBookForm = document.getElementById("searchBook");

  searchBookForm.addEventListener("submit", (event) => {
    const keyword = document.getElementById("searchBookTitle").value;

    event.preventDefault();
    searchBook(keyword);
  });

  /**
   * Event listener untuk input pencarian (FITUR OPSIONAL)
   * Menampilkan kembali semua buku ketika input pencarian dikosongkan
   */
  const searchBookTitleInput = document.getElementById("searchBookTitle");

  searchBookTitleInput.addEventListener("input", (event) => {
    if (event.target.value === "") {
      // Jika input kosong, tampilkan semua buku
      document.dispatchEvent(new Event(RENDER_EVENT));
    }
  });

  /**
   * Inisialisasi: Muat data dari localStorage saat halaman pertama kali dibuka
   */
  if (isStorageExist()) {
    loadDataFromStorage();
  }
});
