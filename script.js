/* ============================================
   Dashboard TDB PMI - JavaScript
   Palang Merah Indonesia (PMI)
   ============================================ */

// ============================================
// DATA STORAGE (Simulasi Database)
// ============================================
// CATATAN: Array ini akan diganti dengan panggilan Google Sheets API 
// atau server-side endpoint jika terhubung ke backend sungguhan

let stokBarang = JSON.parse(localStorage.getItem('stokBarang')) || [
    // Data contoh untuk demonstrasi
    {
        barcode: 'PMI001',
        namaBarang: 'Family Kit',
        jenisBarang: 'Family Kit',
        jumlah: 50,
        satuan: 'Pcs',
        hps: 150000,
        lokasi: 'Gudang Utama'
    },
    {
        barcode: 'PMI002',
        namaBarang: 'Hygiene Kit',
        jenisBarang: 'Hygiene Kit',
        jumlah: 100,
        satuan: 'Pcs',
        hps: 75000,
        lokasi: 'Gudang A'
    },
    {
        barcode: 'PMI003',
        namaBarang: 'Beras',
        jenisBarang: 'Makanan',
        jumlah: 500,
        satuan: 'Kg',
        hps: 12000,
        lokasi: 'Gudang Utama'
    }
];

let riwayatPenerimaan = JSON.parse(localStorage.getItem('riwayatPenerimaan')) || [];
let riwayatPengiriman = JSON.parse(localStorage.getItem('riwayatPengiriman')) || [];

// ============================================
// UTILITY FUNCTIONS
// ============================================

function saveToLocalStorage() {
    localStorage.setItem('stokBarang', JSON.stringify(stokBarang));
    localStorage.setItem('riwayatPenerimaan', JSON.stringify(riwayatPenerimaan));
    localStorage.setItem('riwayatPengiriman', JSON.stringify(riwayatPengiriman));
}

function formatCurrency(amount) {
    if (!amount || amount === 0) {
        return '-';
    }
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function generateKodeUnik(prefix = 'TXN') {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}-${timestamp}-${random}`;
}

// ============================================
// LOGIN FUNCTIONALITY
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Cek apakah user sudah login
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    const currentPage = window.location.pathname.split('/').pop();
    
    if (currentPage === 'dashboard.html' && !isLoggedIn) {
        window.location.href = 'index.html';
        return;
    }
    
    if (currentPage === 'index.html') {
        initLogin();
    } else if (currentPage === 'dashboard.html') {
        initDashboard();
    }
});

function initLogin() {
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('loginError');
    
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const userId = document.getElementById('userId').value.trim();
        const password = document.getElementById('password').value;
        
        // Validasi input tidak kosong
        if (!userId || !password) {
            showError(errorMessage, 'User ID dan Password harus diisi!');
            return;
        }
        
        // Validasi kredensial (hardcoded untuk demonstrasi)
        // CATATAN: Dalam implementasi nyata, ini akan diganti dengan autentikasi backend
        if (userId === 'admin' && password === 'pmi2025') {
            sessionStorage.setItem('isLoggedIn', 'true');
            window.location.href = 'dashboard.html';
        } else {
            showError(errorMessage, 'User ID atau Password salah!');
        }
    });
}

function showError(errorElement, message) {
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('show');
        setTimeout(() => {
            errorElement.classList.remove('show');
        }, 5000);
    }
}

// ============================================
// DASHBOARD FUNCTIONALITY
// ============================================

function initDashboard() {
    // Logout functionality
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            if (confirm('Apakah Anda yakin ingin logout?')) {
                sessionStorage.removeItem('isLoggedIn');
                window.location.href = 'index.html';
            }
        });
    }
    
    // Navigation
    initNavigation();
    
    // Initialize pages
    initStokSaatIni();
    initInputBarang();
    initOutputBarang();
    initEditStok();
    initPengirimBantuan();
    initPenerimaBantuan();
    initRiwayat();
    
    // Set default page
    showPage('stok-saat-ini');
}

function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item[data-page]');
    const pageTitle = document.getElementById('pageTitle');
    
    const pageTitles = {
        'stok-saat-ini': 'Stok Saat Ini',
        'input-barang': 'Input Barang',
        'output-barang': 'Output Barang',
        'edit-stok': 'Edit Stok Opname',
        'pengirim-bantuan': 'Pengirim Bantuan',
        'penerima-bantuan': 'Penerima Bantuan',
        'riwayat': 'Riwayat Transaksi'
    };
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            
            // Update active nav
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            // Update page title
            if (pageTitle && pageTitles[page]) {
                pageTitle.textContent = pageTitles[page];
            }
            
            // Show page
            showPage(page);
        });
    });
}

function showPage(pageId) {
    const pages = document.querySelectorAll('.page-content');
    pages.forEach(page => {
        page.classList.remove('active');
    });
    
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
        
        // Refresh page data
        if (pageId === 'stok-saat-ini') {
            renderStokTable();
        } else if (pageId === 'edit-stok') {
            renderEditStokTable();
        } else if (pageId === 'pengirim-bantuan') {
            renderPengirimBantuanTable();
        } else if (pageId === 'penerima-bantuan') {
            renderPenerimaBantuanTable();
        } else if (pageId === 'riwayat') {
            renderRiwayatTable();
        }
    }
}

// ============================================
// STOK SAAT INI
// ============================================

function initStokSaatIni() {
    const searchInput = document.getElementById('searchInput');
    const filterJenis = document.getElementById('filterJenis');
    const filterLokasi = document.getElementById('filterLokasi');
    const exportBtn = document.getElementById('exportExcelBtn');
    
    if (searchInput) {
        searchInput.addEventListener('input', renderStokTable);
    }
    
    if (filterJenis) {
        filterJenis.addEventListener('change', renderStokTable);
    }
    
    if (filterLokasi) {
        filterLokasi.addEventListener('change', renderStokTable);
    }
    
    if (exportBtn) {
        exportBtn.addEventListener('click', exportToExcel);
    }
}

function renderStokTable() {
    const tbody = document.getElementById('stokTableBody');
    if (!tbody) return;
    
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const filterJenis = document.getElementById('filterJenis')?.value || '';
    const filterLokasi = document.getElementById('filterLokasi')?.value || '';
    
    // Filter data
    let filteredData = stokBarang.filter(item => {
        const matchSearch = !searchTerm || 
            item.namaBarang.toLowerCase().includes(searchTerm) ||
            item.barcode.toLowerCase().includes(searchTerm);
        const matchJenis = !filterJenis || item.jenisBarang === filterJenis;
        const matchLokasi = !filterLokasi || item.lokasi === filterLokasi;
        
        return matchSearch && matchJenis && matchLokasi;
    });
    
    // Render table
    tbody.innerHTML = '';
    if (filteredData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align: center; padding: 40px; color: var(--text-light);">Tidak ada data stok</td></tr>';
        return;
    }
    
    filteredData.forEach((item, index) => {
        // Hitung jumlah masuk dan keluar
        const jumlahMasuk = hitungJumlahMasuk(item.barcode, item.namaBarang, item.lokasi);
        const jumlahKeluar = hitungJumlahKeluar(item.barcode, item.namaBarang, item.lokasi);
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${item.barcode}</td>
            <td>${item.namaBarang}</td>
            <td>${item.jenisBarang}</td>
            <td style="text-align: center; color: var(--success); font-weight: 600;">${jumlahMasuk}</td>
            <td style="text-align: center; color: var(--error); font-weight: 600;">${jumlahKeluar}</td>
            <td style="text-align: center; font-weight: 600;">${item.jumlah}</td>
            <td>${item.satuan}</td>
            <td>${formatCurrency(item.hps)}</td>
            <td>${item.lokasi}</td>
        `;
        tbody.appendChild(row);
    });
}

function exportToExcel() {
    const tanggalDari = document.getElementById('filterTanggalDari')?.value;
    const tanggalSampai = document.getElementById('filterTanggalSampai')?.value;
    
    // Ambil data yang sudah difilter
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const filterJenis = document.getElementById('filterJenis')?.value || '';
    const filterLokasi = document.getElementById('filterLokasi')?.value || '';
    
    let filteredData = stokBarang.filter(item => {
        const matchSearch = !searchTerm || 
            item.namaBarang.toLowerCase().includes(searchTerm) ||
            item.barcode.toLowerCase().includes(searchTerm);
        const matchJenis = !filterJenis || item.jenisBarang === filterJenis;
        const matchLokasi = !filterLokasi || item.lokasi === filterLokasi;
        
        return matchSearch && matchJenis && matchLokasi;
    });
    
    // Filter berdasarkan tanggal jika ada
    if (tanggalDari || tanggalSampai) {
        // Karena stok tidak punya tanggal, kita filter dari riwayat penerimaan/pengiriman
        // dan gabungkan dengan stok saat ini
        let itemsWithDate = [];
        
        // Ambil dari riwayat penerimaan
        riwayatPenerimaan.forEach(riwayat => {
            if (riwayat.items) {
                riwayat.items.forEach(item => {
                    const itemDate = new Date(riwayat.tanggal);
                    const dariDate = tanggalDari ? new Date(tanggalDari) : null;
                    const sampaiDate = tanggalSampai ? new Date(tanggalSampai) : null;
                    
                    let include = true;
                    if (dariDate && itemDate < dariDate) include = false;
                    if (sampaiDate && itemDate > sampaiDate) include = false;
                    
                    if (include) {
                        itemsWithDate.push({
                            ...item,
                            tanggal: riwayat.tanggal,
                            tipe: 'Penerimaan'
                        });
                    }
                });
            }
        });
        
        // Ambil dari riwayat pengiriman
        riwayatPengiriman.forEach(riwayat => {
            if (riwayat.items) {
                riwayat.items.forEach(item => {
                    const itemDate = new Date(riwayat.tanggal);
                    const dariDate = tanggalDari ? new Date(tanggalDari) : null;
                    const sampaiDate = tanggalSampai ? new Date(tanggalSampai) : null;
                    
                    let include = true;
                    if (dariDate && itemDate < dariDate) include = false;
                    if (sampaiDate && itemDate > sampaiDate) include = false;
                    
                    if (include) {
                        itemsWithDate.push({
                            ...item,
                            tanggal: riwayat.tanggal,
                            tipe: 'Pengiriman'
                        });
                    }
                });
            }
        });
        
        // Gabungkan dengan stok saat ini yang sesuai filter
        filteredData = filteredData.map(item => ({
            ...item,
            tanggal: '-',
            tipe: 'Stok Saat Ini'
        }));
        
        // Gabungkan semua
        filteredData = [...itemsWithDate, ...filteredData];
    } else {
        // Jika tidak ada filter tanggal, hanya tampilkan stok saat ini
        filteredData = filteredData.map(item => ({
            ...item,
            tanggal: '-',
            tipe: 'Stok Saat Ini'
        }));
    }
    
    if (filteredData.length === 0) {
        alert('Tidak ada data untuk diekspor!');
        return;
    }
    
    // Buat CSV
    let csv = '\uFEFF'; // BOM untuk UTF-8
    csv += 'No,Barcode,Nama Barang,Jenis Barang,Jumlah,Satuan,HPS,Lokasi Gudang,Tanggal,Tipe\n';
    
    filteredData.forEach((item, index) => {
        const row = [
            index + 1,
            item.barcode || '',
            item.namaBarang || '',
            item.jenisBarang || '',
            item.jumlah || 0,
            item.satuan || '',
            item.hps || 0,
            item.lokasi || '',
            item.tanggal || '-',
            item.tipe || 'Stok Saat Ini'
        ];
        csv += row.map(cell => `"${cell}"`).join(',') + '\n';
    });
    
    // Download file
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    const dateStr = new Date().toISOString().split('T')[0];
    const filename = `Stok_Barang_PMI_${dateStr}.csv`;
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// ============================================
// INPUT BARANG (PENERIMAAN)
// ============================================

let daftarItemInput = [];

function initInputBarang() {
    const form = document.getElementById('inputBarangForm');
    if (!form) return;
    
    // Set default date to today
    const tanggalInput = document.getElementById('inputTanggal');
    if (tanggalInput) {
        const today = new Date().toISOString().split('T')[0];
        tanggalInput.value = today;
    }
    
    // Setup autocomplete untuk barcode
    setupAutocomplete('inputBarcode', 'barcodeAutocomplete', (value) => {
        return stokBarang.filter(item => 
            item.barcode.toLowerCase().includes(value.toLowerCase())
        ).map(item => ({
            display: `${item.barcode} - ${item.namaBarang}`,
            value: item.barcode,
            data: item
        }));
    }, (selectedItem) => {
        fillInputFormFromStok(selectedItem.data, 'input');
    });
    
    // Setup autocomplete untuk nama barang
    setupAutocomplete('inputNamaBarang', 'namaBarangAutocomplete', (value) => {
        return stokBarang.filter(item => 
            item.namaBarang.toLowerCase().includes(value.toLowerCase())
        ).map(item => ({
            display: `${item.namaBarang} (${item.barcode})`,
            value: item.namaBarang,
            data: item
        }));
    }, (selectedItem) => {
        fillInputFormFromStok(selectedItem.data, 'input');
    });
    
    // Setup autocomplete untuk nama pengirim
    setupAutocomplete('inputPengirim', 'inputPengirimAutocomplete', (value) => {
        const pengirimSet = new Set();
        riwayatPenerimaan.forEach(riwayat => {
            if (riwayat.pengirim && riwayat.pengirim.toLowerCase().includes(value.toLowerCase())) {
                pengirimSet.add(riwayat.pengirim);
            }
        });
        return Array.from(pengirimSet).map(pengirim => ({
            display: pengirim,
            value: pengirim,
            data: { pengirim }
        }));
    });
    
    // Tombol tambah item
    const tambahItemBtn = document.getElementById('tambahItemBtn');
    if (tambahItemBtn) {
        tambahItemBtn.addEventListener('click', function() {
            tambahItemKeDaftarInput();
        });
    }
    
    // Tombol simpan penerimaan
    const simpanPenerimaanBtn = document.getElementById('simpanPenerimaanBtn');
    if (simpanPenerimaanBtn) {
        simpanPenerimaanBtn.addEventListener('click', function() {
            simpanPenerimaan();
        });
    }
    
    // Tombol batal
    const batalBtn = document.getElementById('batalPenerimaanBtn');
    if (batalBtn) {
        batalBtn.addEventListener('click', function() {
            batalPenerimaan();
        });
    }
}

function fillInputFormFromStok(item, prefix) {
    document.getElementById(`${prefix}Barcode`).value = item.barcode;
    document.getElementById(`${prefix}NamaBarang`).value = item.namaBarang;
    document.getElementById(`${prefix}JenisBarang`).value = item.jenisBarang;
    document.getElementById(`${prefix}HPS`).value = item.hps;
    document.getElementById(`${prefix}Satuan`).value = item.satuan;
    if (prefix === 'input') {
        document.getElementById(`${prefix}Lokasi`).value = item.lokasi;
    }
}

function tambahItemKeDaftarInput() {
    const barcode = document.getElementById('inputBarcode').value.trim();
    const namaBarang = document.getElementById('inputNamaBarang').value.trim();
    const jenisBarang = document.getElementById('inputJenisBarang').value;
    const hpsValue = document.getElementById('inputHPS').value.trim();
    const hps = hpsValue ? parseFloat(hpsValue) : 0;
    const jumlah = parseInt(document.getElementById('inputJumlah').value);
    const satuan = document.getElementById('inputSatuan').value;
    const lokasi = document.getElementById('inputLokasi').value;
    
    if (!barcode || !namaBarang || !jenisBarang || !jumlah || !satuan || !lokasi) {
        alert('Mohon lengkapi semua field yang wajib!');
        return;
    }
    
    const item = {
        id: Date.now(),
        barcode,
        namaBarang,
        jenisBarang,
        hps: hps || 0,
        jumlah,
        satuan,
        lokasi,
        total: hps ? (hps * jumlah) : 0
    };
    
    daftarItemInput.push(item);
    renderDaftarItemInput();
    
    // Reset form item (tidak reset tanggal dan pengirim)
    document.getElementById('inputBarcode').value = '';
    document.getElementById('inputNamaBarang').value = '';
    document.getElementById('inputJenisBarang').value = '';
    document.getElementById('inputHPS').value = '';
    document.getElementById('inputJumlah').value = '';
    document.getElementById('inputSatuan').value = '';
    document.getElementById('inputLokasi').value = '';
}

function renderDaftarItemInput() {
    const tbody = document.getElementById('daftarItemInputBody');
    const section = document.getElementById('daftarItemSection');
    
    if (!tbody || !section) return;
    
    if (daftarItemInput.length === 0) {
        section.style.display = 'none';
        return;
    }
    
    section.style.display = 'block';
    tbody.innerHTML = '';
    
    daftarItemInput.forEach((item, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${item.barcode}</td>
            <td>${item.namaBarang}</td>
            <td>${item.jenisBarang}</td>
            <td>${item.jumlah}</td>
            <td>${item.satuan}</td>
            <td>${item.lokasi}</td>
            <td>
                <button class="btn btn-delete" onclick="hapusItemInput(${item.id})">Hapus</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function hapusItemInput(id) {
    daftarItemInput = daftarItemInput.filter(item => item.id !== id);
    renderDaftarItemInput();
}

function simpanPenerimaan() {
    const tanggal = document.getElementById('inputTanggal').value;
    const pengirim = document.getElementById('inputPengirim').value.trim();
    
    if (!tanggal || !pengirim) {
        alert('Mohon isi tanggal dan nama pengirim!');
        return;
    }
    
    if (daftarItemInput.length === 0) {
        alert('Tidak ada barang yang akan diterima!');
        return;
    }
    
    // Generate kode unik untuk transaksi
    const kodeUnik = generateKodeUnik('IN');
    
    // Simpan ke riwayat
    const penerimaanData = {
        id: Date.now(),
        kodeUnik,
        tanggal,
        pengirim,
        items: daftarItemInput.map(item => ({
            ...item,
            kodeItem: generateKodeUnik('ITEM')
        }))
    };
    
    riwayatPenerimaan.push(penerimaanData);
    
    // Update stok
    daftarItemInput.forEach(item => {
        const existingItem = stokBarang.find(stok => 
            stok.barcode === item.barcode && 
            stok.lokasi === item.lokasi
        );
        
        if (existingItem) {
            existingItem.jumlah += item.jumlah;
            existingItem.hps = item.hps;
        } else {
            stokBarang.push({
                barcode: item.barcode,
                namaBarang: item.namaBarang,
                jenisBarang: item.jenisBarang,
                jumlah: item.jumlah,
                satuan: item.satuan,
                hps: item.hps,
                lokasi: item.lokasi
            });
        }
    });
    
    saveToLocalStorage();
    
    // Tampilkan nota
    showNotaPenerimaan(penerimaanData);
    
    // Reset
    batalPenerimaan();
    renderStokTable();
}

function batalPenerimaan() {
    daftarItemInput = [];
    renderDaftarItemInput();
    document.getElementById('inputBarangForm').reset();
    const tanggalInput = document.getElementById('inputTanggal');
    if (tanggalInput) {
        tanggalInput.value = new Date().toISOString().split('T')[0];
    }
}

function showNotaPenerimaan(data) {
    const notaContainer = document.getElementById('notaPenerimaan');
    const notaContent = document.getElementById('notaPenerimaanContent');
    
    if (!notaContainer || !notaContent) return;
    
    const items = data.items || [data];
    
    let itemsRows = '';
    items.forEach((item, index) => {
        itemsRows += `
            <tr>
                <td>${index + 1}</td>
                <td>${item.barcode}</td>
                <td>${item.namaBarang}</td>
                <td>${item.jenisBarang}</td>
                <td>${item.jumlah}</td>
                <td>${item.satuan}</td>
            </tr>
        `;
    });
    
    notaContent.innerHTML = `
        <div class="nota-header">
            <h3>NOTA PENERIMAAN BARANG</h3>
            <p>Palang Merah Indonesia (PMI)</p>
            <p>Distribusi dan Logistik Tanggap Darurat Bencana</p>
        </div>
        <div class="nota-details">
            <div class="nota-detail-item">
                <span class="nota-detail-label">Tanggal Penerimaan</span>
                <span class="nota-detail-value">${formatDate(data.tanggal)}</span>
            </div>
            <div class="nota-detail-item">
                <span class="nota-detail-label">Nama Pengirim/Pemasok</span>
                <span class="nota-detail-value">${data.pengirim}</span>
            </div>
        </div>
        <table class="nota-table">
            <thead>
                <tr>
                    <th>No</th>
                    <th>Barcode</th>
                    <th>Nama Barang</th>
                    <th>Jenis Barang</th>
                    <th>Jumlah</th>
                    <th>Satuan</th>
                </tr>
            </thead>
            <tbody>
                ${itemsRows}
            </tbody>
        </table>
        <div class="nota-signature">
            <div class="nota-signature-item">
                <div class="nota-signature-label">Pengirim/Pemasok</div>
                <div class="nota-signature-line"></div>
                <div class="nota-signature-name" style="margin-top: 5px; font-size: 12px;">(___________________)</div>
            </div>
            <div class="nota-signature-item">
                <div class="nota-signature-label">Penerima (PMI)</div>
                <div class="nota-signature-line"></div>
                <div class="nota-signature-name" style="margin-top: 5px; font-size: 12px;">(___________________)</div>
            </div>
        </div>
    `;
    
    notaContainer.classList.remove('hidden');
    notaContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ============================================
// OUTPUT BARANG (PENGIRIMAN)
// ============================================

let daftarItemOutput = [];

function initOutputBarang() {
    const form = document.getElementById('outputBarangForm');
    if (!form) return;
    
    // Set default date to today
    const tanggalInput = document.getElementById('outputTanggal');
    if (tanggalInput) {
        const today = new Date().toISOString().split('T')[0];
        tanggalInput.value = today;
    }
    
    // Setup autocomplete untuk barcode
    setupAutocomplete('outputBarcode', 'outputBarcodeAutocomplete', (value) => {
        return stokBarang.filter(item => 
            item.barcode.toLowerCase().includes(value.toLowerCase())
        ).map(item => ({
            display: `${item.barcode} - ${item.namaBarang} (Stok: ${item.jumlah} ${item.satuan})`,
            value: item.barcode,
            data: item
        }));
    }, (selectedItem) => {
        fillInputFormFromStok(selectedItem.data, 'output');
    });
    
    // Setup autocomplete untuk nama barang
    setupAutocomplete('outputNamaBarang', 'outputNamaBarangAutocomplete', (value) => {
        return stokBarang.filter(item => 
            item.namaBarang.toLowerCase().includes(value.toLowerCase())
        ).map(item => ({
            display: `${item.namaBarang} (${item.barcode}) - Stok: ${item.jumlah} ${item.satuan}`,
            value: item.namaBarang,
            data: item
        }));
    }, (selectedItem) => {
        fillInputFormFromStok(selectedItem.data, 'output');
    });
    
    // Setup autocomplete untuk nama penerima
    setupAutocomplete('outputPenerima', 'outputPenerimaAutocomplete', (value) => {
        const penerimaSet = new Set();
        riwayatPengiriman.forEach(riwayat => {
            if (riwayat.penerima && riwayat.penerima.toLowerCase().includes(value.toLowerCase())) {
                penerimaSet.add(riwayat.penerima);
            }
        });
        return Array.from(penerimaSet).map(penerima => ({
            display: penerima,
            value: penerima,
            data: { penerima }
        }));
    });
    
    // Tombol tambah item
    const tambahItemBtn = document.getElementById('tambahItemOutputBtn');
    if (tambahItemBtn) {
        tambahItemBtn.addEventListener('click', function() {
            tambahItemKeDaftarOutput();
        });
    }
    
    // Tombol simpan pengiriman
    const simpanPengirimanBtn = document.getElementById('simpanPengirimanBtn');
    if (simpanPengirimanBtn) {
        simpanPengirimanBtn.addEventListener('click', function() {
            simpanPengiriman();
        });
    }
    
    // Tombol batal
    const batalBtn = document.getElementById('batalPengirimanBtn');
    if (batalBtn) {
        batalBtn.addEventListener('click', function() {
            batalPengiriman();
        });
    }
}

function tambahItemKeDaftarOutput() {
    const errorDiv = document.getElementById('outputError');
    if (errorDiv) {
        errorDiv.textContent = '';
        errorDiv.classList.remove('show');
    }
    
    const barcode = document.getElementById('outputBarcode').value.trim();
    const namaBarang = document.getElementById('outputNamaBarang').value.trim();
    const jenisBarang = document.getElementById('outputJenisBarang').value;
    const hpsValue = document.getElementById('outputHPS').value.trim();
    const hps = hpsValue ? parseFloat(hpsValue) : 0;
    const jumlah = parseInt(document.getElementById('outputJumlah').value);
    const satuan = document.getElementById('outputSatuan').value;
    
    if (!barcode || !namaBarang || !jenisBarang || !jumlah || !satuan) {
        showError(errorDiv, 'Mohon lengkapi semua field yang wajib!');
        return;
    }
    
    // Validasi stok tersedia
    const stockItem = stokBarang.find(item => 
        item.barcode === barcode &&
        item.namaBarang === namaBarang
    );
    
    if (!stockItem) {
        showError(errorDiv, 'Barang dengan barcode tersebut tidak ditemukan di stok!');
        return;
    }
    
    // Cek total jumlah yang sudah ditambahkan
    const totalJumlahDaftar = daftarItemOutput
        .filter(item => item.barcode === barcode)
        .reduce((sum, item) => sum + item.jumlah, 0);
    
    if (stockItem.jumlah < (totalJumlahDaftar + jumlah)) {
        showError(errorDiv, `Stok tidak mencukupi! Stok tersedia: ${stockItem.jumlah} ${stockItem.satuan}, sudah ditambahkan: ${totalJumlahDaftar} ${stockItem.satuan}`);
        return;
    }
    
    const item = {
        id: Date.now(),
        barcode,
        namaBarang,
        jenisBarang,
        hps: hps || 0,
        jumlah,
        satuan,
        lokasi: stockItem.lokasi,
        stokTersedia: stockItem.jumlah,
        total: hps ? (hps * jumlah) : 0
    };
    
    daftarItemOutput.push(item);
    renderDaftarItemOutput();
    
    // Reset form item
    document.getElementById('outputBarcode').value = '';
    document.getElementById('outputNamaBarang').value = '';
    document.getElementById('outputJenisBarang').value = '';
    document.getElementById('outputHPS').value = '';
    document.getElementById('outputJumlah').value = '';
    document.getElementById('outputSatuan').value = '';
}

function renderDaftarItemOutput() {
    const tbody = document.getElementById('daftarItemOutputBody');
    const section = document.getElementById('daftarItemOutputSection');
    
    if (!tbody || !section) return;
    
    if (daftarItemOutput.length === 0) {
        section.style.display = 'none';
        return;
    }
    
    section.style.display = 'block';
    tbody.innerHTML = '';
    
    daftarItemOutput.forEach((item, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${item.barcode}</td>
            <td>${item.namaBarang}</td>
            <td>${item.jenisBarang}</td>
            <td>${item.jumlah}</td>
            <td>${item.satuan}</td>
            <td>${item.stokTersedia} ${item.satuan}</td>
            <td>
                <button class="btn btn-delete" onclick="hapusItemOutput(${item.id})">Hapus</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function hapusItemOutput(id) {
    daftarItemOutput = daftarItemOutput.filter(item => item.id !== id);
    renderDaftarItemOutput();
}

function simpanPengiriman() {
    const tanggal = document.getElementById('outputTanggal').value;
    const penerima = document.getElementById('outputPenerima').value.trim();
    const tujuan = document.getElementById('outputTujuan').value.trim();
    
    if (!tanggal || !penerima || !tujuan) {
        alert('Mohon isi tanggal, nama penerima, dan tujuan!');
        return;
    }
    
    if (daftarItemOutput.length === 0) {
        alert('Tidak ada barang yang akan dikirim!');
        return;
    }
    
    // Validasi ulang stok sebelum simpan
    for (const item of daftarItemOutput) {
        const stockItem = stokBarang.find(stok => 
            stok.barcode === item.barcode &&
            stok.namaBarang === item.namaBarang
        );
        
        if (!stockItem || stockItem.jumlah < item.jumlah) {
            alert(`Stok tidak mencukupi untuk ${item.namaBarang}!`);
            return;
        }
    }
    
    // Generate kode unik untuk transaksi
    const kodeUnik = generateKodeUnik('OUT');
    
    // Simpan ke riwayat
    const pengirimanData = {
        id: Date.now(),
        kodeUnik,
        tanggal,
        penerima,
        tujuan,
        items: daftarItemOutput.map(item => ({
            ...item,
            kodeItem: generateKodeUnik('ITEM')
        }))
    };
    
    riwayatPengiriman.push(pengirimanData);
    
    // Update stok
    daftarItemOutput.forEach(item => {
        const stockItem = stokBarang.find(stok => 
            stok.barcode === item.barcode &&
            stok.namaBarang === item.namaBarang
        );
        
        if (stockItem) {
            stockItem.jumlah -= item.jumlah;
            if (stockItem.jumlah <= 0) {
                const index = stokBarang.indexOf(stockItem);
                stokBarang.splice(index, 1);
            }
        }
    });
    
    saveToLocalStorage();
    
    // Tampilkan nota
    showNotaPengiriman(pengirimanData);
    
    // Reset
    batalPengiriman();
    renderStokTable();
}

function batalPengiriman() {
    daftarItemOutput = [];
    renderDaftarItemOutput();
    document.getElementById('outputBarangForm').reset();
    const tanggalInput = document.getElementById('outputTanggal');
    if (tanggalInput) {
        tanggalInput.value = new Date().toISOString().split('T')[0];
    }
    const errorDiv = document.getElementById('outputError');
    if (errorDiv) {
        errorDiv.textContent = '';
        errorDiv.classList.remove('show');
    }
}

function showNotaPengiriman(data) {
    const notaContainer = document.getElementById('notaPengiriman');
    const notaContent = document.getElementById('notaPengirimanContent');
    
    if (!notaContainer || !notaContent) return;
    
    const items = data.items || [data];
    const lokasi = items[0]?.lokasi || data.lokasi || '-';
    
    let itemsRows = '';
    items.forEach((item, index) => {
        itemsRows += `
            <tr>
                <td>${index + 1}</td>
                <td>${item.barcode}</td>
                <td>${item.namaBarang}</td>
                <td>${item.jenisBarang}</td>
                <td>${item.jumlah}</td>
                <td>${item.satuan}</td>
            </tr>
        `;
    });
    
    notaContent.innerHTML = `
        <div class="nota-header">
            <h3>NOTA PENGIRIMAN BARANG</h3>
            <p>Palang Merah Indonesia (PMI)</p>
            <p>Distribusi dan Logistik Tanggap Darurat Bencana</p>
        </div>
        <div class="nota-details">
            <div class="nota-detail-item">
                <span class="nota-detail-label">Tanggal Pengiriman</span>
                <span class="nota-detail-value">${formatDate(data.tanggal)}</span>
            </div>
            <div class="nota-detail-item">
                <span class="nota-detail-label">Nama Penerima/Tujuan</span>
                <span class="nota-detail-value">${data.penerima}</span>
            </div>
            <div class="nota-detail-item">
                <span class="nota-detail-label">Tujuan Distribusi</span>
                <span class="nota-detail-value">${data.tujuan}</span>
            </div>
            <div class="nota-detail-item">
                <span class="nota-detail-label">Lokasi Gudang Asal</span>
                <span class="nota-detail-value">${lokasi}</span>
            </div>
        </div>
        <table class="nota-table">
            <thead>
                <tr>
                    <th>No</th>
                    <th>Barcode</th>
                    <th>Nama Barang</th>
                    <th>Jenis Barang</th>
                    <th>Jumlah</th>
                    <th>Satuan</th>
                </tr>
            </thead>
            <tbody>
                ${itemsRows}
            </tbody>
        </table>
        <div class="nota-signature">
            <div class="nota-signature-item">
                <div class="nota-signature-label">Pengirim (PMI)</div>
                <div class="nota-signature-line"></div>
                <div class="nota-signature-name" style="margin-top: 5px; font-size: 12px;">(___________________)</div>
            </div>
            <div class="nota-signature-item">
                <div class="nota-signature-label">Penerima</div>
                <div class="nota-signature-line"></div>
                <div class="nota-signature-name" style="margin-top: 5px; font-size: 12px;">(___________________)</div>
            </div>
        </div>
    `;
    
    notaContainer.classList.remove('hidden');
    notaContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ============================================
// AUTOCOMPLETE FUNCTION
// ============================================

function setupAutocomplete(inputId, listId, getSuggestions, onSelect) {
    const input = document.getElementById(inputId);
    const list = document.getElementById(listId);
    
    if (!input || !list) return;
    
    let selectedIndex = -1;
    let suggestions = [];
    
    input.addEventListener('input', function() {
        const value = this.value.trim();
        
        if (value.length < 1) {
            list.classList.remove('show');
            return;
        }
        
        suggestions = getSuggestions(value);
        
        if (suggestions.length === 0) {
            list.classList.remove('show');
            return;
        }
        
        renderAutocompleteList(list, suggestions, value);
        list.classList.add('show');
        selectedIndex = -1;
    });
    
    input.addEventListener('keydown', function(e) {
        if (!list.classList.contains('show')) return;
        
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            selectedIndex = Math.min(selectedIndex + 1, suggestions.length - 1);
            updateAutocompleteSelection(list);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            selectedIndex = Math.max(selectedIndex - 1, -1);
            updateAutocompleteSelection(list);
        } else if (e.key === 'Enter' && selectedIndex >= 0) {
            e.preventDefault();
            selectAutocompleteItem(suggestions[selectedIndex]);
        } else if (e.key === 'Escape') {
            list.classList.remove('show');
        }
    });
    
    function renderAutocompleteList(listElement, items, searchValue) {
        listElement.innerHTML = '';
        
        items.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'autocomplete-item';
            div.dataset.index = index;
            
            // Highlight search term
            let displayText = item.display;
            if (searchValue) {
                const regex = new RegExp(`(${searchValue})`, 'gi');
                displayText = displayText.replace(regex, '<strong>$1</strong>');
            }
            
            div.innerHTML = displayText;
            div.addEventListener('click', () => selectAutocompleteItem(item));
            listElement.appendChild(div);
        });
    }
    
    function updateAutocompleteSelection(listElement) {
        const items = listElement.querySelectorAll('.autocomplete-item');
        items.forEach((item, index) => {
            if (index === selectedIndex) {
                item.style.background = 'var(--gray-light)';
            } else {
                item.style.background = '';
            }
        });
    }
    
    function selectAutocompleteItem(item) {
        input.value = item.value;
        list.classList.remove('show');
        
        if (onSelect) {
            onSelect(item);
        }
    }
    
    // Close autocomplete when clicking outside
    document.addEventListener('click', function(e) {
        if (!input.contains(e.target) && !list.contains(e.target)) {
            list.classList.remove('show');
        }
    });
}

// ============================================
// EDIT STOK OPNAME
// ============================================

function initEditStok() {
    // Form edit akan di-handle oleh modal
}

function renderEditStokTable() {
    const tbody = document.getElementById('editStokTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    if (stokBarang.length === 0) {
        tbody.innerHTML = '<tr><td colspan="11" style="text-align: center; padding: 40px; color: var(--text-light);">Tidak ada data stok</td></tr>';
        return;
    }
    
    stokBarang.forEach((item, index) => {
        // Hitung jumlah masuk dan keluar
        const jumlahMasuk = hitungJumlahMasuk(item.barcode, item.namaBarang, item.lokasi);
        const jumlahKeluar = hitungJumlahKeluar(item.barcode, item.namaBarang, item.lokasi);
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${item.barcode}</td>
            <td>${item.namaBarang}</td>
            <td>${item.jenisBarang}</td>
            <td style="text-align: center; color: var(--success); font-weight: 600;">${jumlahMasuk}</td>
            <td style="text-align: center; color: var(--error); font-weight: 600;">${jumlahKeluar}</td>
            <td style="text-align: center; font-weight: 600;">${item.jumlah}</td>
            <td>${item.satuan}</td>
            <td>${formatCurrency(item.hps)}</td>
            <td>${item.lokasi}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-edit" onclick="openEditModal(${index})">Edit</button>
                    <button class="btn btn-delete" onclick="deleteStok(${index})">Hapus</button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function hitungJumlahMasuk(barcode, namaBarang, lokasi) {
    let total = 0;
    riwayatPenerimaan.forEach(riwayat => {
        if (riwayat.items) {
            riwayat.items.forEach(item => {
                if (item.barcode === barcode && 
                    item.namaBarang === namaBarang && 
                    item.lokasi === lokasi) {
                    total += item.jumlah || 0;
                }
            });
        } else {
            // Backward compatibility dengan data lama
            if (riwayat.barcode === barcode && 
                riwayat.namaBarang === namaBarang && 
                riwayat.lokasi === lokasi) {
                total += riwayat.jumlah || 0;
            }
        }
    });
    return total;
}

function hitungJumlahKeluar(barcode, namaBarang, lokasi) {
    let total = 0;
    riwayatPengiriman.forEach(riwayat => {
        if (riwayat.items) {
            riwayat.items.forEach(item => {
                if (item.barcode === barcode && 
                    item.namaBarang === namaBarang) {
                    total += item.jumlah || 0;
                }
            });
        } else {
            // Backward compatibility dengan data lama
            if (riwayat.barcode === barcode && 
                riwayat.namaBarang === namaBarang) {
                total += riwayat.jumlah || 0;
            }
        }
    });
    return total;
}

function openEditModal(index) {
    const item = stokBarang[index];
    if (!item) return;
    
    document.getElementById('editIndex').value = index;
    document.getElementById('editBarcode').value = item.barcode;
    document.getElementById('editNamaBarang').value = item.namaBarang;
    document.getElementById('editJenisBarang').value = item.jenisBarang;
    document.getElementById('editJumlah').value = item.jumlah;
    document.getElementById('editSatuan').value = item.satuan;
    document.getElementById('editHPS').value = item.hps;
    document.getElementById('editLokasi').value = item.lokasi;
    
    const modal = document.getElementById('editModal');
    if (modal) {
        modal.classList.remove('hidden');
    }
}

function closeEditModal() {
    const modal = document.getElementById('editModal');
    if (modal) {
        modal.classList.add('hidden');
    }
    const form = document.getElementById('editStokForm');
    if (form) {
        form.reset();
    }
}

function deleteStok(index) {
    if (!confirm('Apakah Anda yakin ingin menghapus item ini dari stok?')) {
        return;
    }
    
    stokBarang.splice(index, 1);
    saveToLocalStorage();
    renderEditStokTable();
    renderStokTable(); // Refresh stok saat ini juga
}

// Handle edit form submission
document.addEventListener('DOMContentLoaded', function() {
    const editForm = document.getElementById('editStokForm');
    if (editForm) {
        editForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const index = parseInt(document.getElementById('editIndex').value);
            if (isNaN(index) || index < 0 || index >= stokBarang.length) {
                alert('Index tidak valid!');
                return;
            }
            
            const updatedItem = {
                barcode: document.getElementById('editBarcode').value.trim(),
                namaBarang: document.getElementById('editNamaBarang').value.trim(),
                jenisBarang: document.getElementById('editJenisBarang').value,
                jumlah: parseInt(document.getElementById('editJumlah').value),
                satuan: document.getElementById('editSatuan').value,
                hps: parseFloat(document.getElementById('editHPS').value),
                lokasi: document.getElementById('editLokasi').value
            };
            
            stokBarang[index] = updatedItem;
            saveToLocalStorage();
            
            closeEditModal();
            renderEditStokTable();
            renderStokTable(); // Refresh stok saat ini juga
            
            alert('Stok berhasil diperbarui!');
        });
    }
    
    // Close modal when clicking outside
    const modal = document.getElementById('editModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeEditModal();
            }
        });
    }
});

// ============================================
// PENGIRIM BANTUAN
// ============================================

function initPengirimBantuan() {
    const searchInput = document.getElementById('searchPengirim');
    if (searchInput) {
        searchInput.addEventListener('input', renderPengirimBantuanTable);
    }
}

function renderPengirimBantuanTable() {
    const tbody = document.getElementById('pengirimBantuanTableBody');
    if (!tbody) return;
    
    const searchTerm = document.getElementById('searchPengirim')?.value.toLowerCase() || '';
    
    // Kumpulkan data pengirim dari riwayat penerimaan
    const pengirimMap = new Map();
    
    riwayatPenerimaan.forEach(riwayat => {
        const pengirim = riwayat.pengirim || '';
        if (!pengirim) return;
        
        if (!pengirimMap.has(pengirim)) {
            pengirimMap.set(pengirim, {
                nama: pengirim,
                jumlahBantuan: 0,
                totalItem: 0,
                tanggalTerakhir: riwayat.tanggal,
                detail: []
            });
        }
        
        const data = pengirimMap.get(pengirim);
        const items = riwayat.items || [riwayat];
        
        items.forEach(item => {
            data.jumlahBantuan += item.jumlah || 0;
            data.totalItem += 1;
            data.detail.push({
                tanggal: riwayat.tanggal,
                barcode: item.barcode,
                namaBarang: item.namaBarang,
                jumlah: item.jumlah,
                satuan: item.satuan
            });
        });
        
        // Update tanggal terakhir jika lebih baru
        if (new Date(riwayat.tanggal) > new Date(data.tanggalTerakhir)) {
            data.tanggalTerakhir = riwayat.tanggal;
        }
    });
    
    // Convert map to array dan filter
    let pengirimList = Array.from(pengirimMap.values());
    
    if (searchTerm) {
        pengirimList = pengirimList.filter(p => 
            p.nama.toLowerCase().includes(searchTerm)
        );
    }
    
    // Sort by tanggal terakhir (terbaru dulu)
    pengirimList.sort((a, b) => new Date(b.tanggalTerakhir) - new Date(a.tanggalTerakhir));
    
    // Render table
    tbody.innerHTML = '';
    if (pengirimList.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 40px; color: var(--text-light);">Tidak ada data pengirim bantuan</td></tr>';
        return;
    }
    
    pengirimList.forEach((pengirim, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td><strong>${pengirim.nama}</strong></td>
            <td style="text-align: center; font-weight: 600; color: var(--success);">${pengirim.jumlahBantuan.toLocaleString('id-ID')}</td>
            <td style="text-align: center;">${pengirim.totalItem}</td>
            <td>${formatDate(pengirim.tanggalTerakhir)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-edit" onclick="showDetailPengirim('${pengirim.nama.replace(/'/g, "\\'")}')">Detail</button>
                    <button class="btn btn-edit" onclick="editPengirimBantuan('${pengirim.nama.replace(/'/g, "\\'")}')">Edit</button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function showDetailPengirim(namaPengirim) {
    // Cari data pengirim
    const pengirimMap = new Map();
    
    riwayatPenerimaan.forEach(riwayat => {
        if (riwayat.pengirim === namaPengirim) {
            const items = riwayat.items || [riwayat];
            items.forEach(item => {
                const key = `${item.barcode}-${item.namaBarang}`;
                if (!pengirimMap.has(key)) {
                    pengirimMap.set(key, {
                        barcode: item.barcode,
                        namaBarang: item.namaBarang,
                        jenisBarang: item.jenisBarang,
                        jumlah: 0,
                        satuan: item.satuan,
                        tanggal: riwayat.tanggal
                    });
                }
                pengirimMap.get(key).jumlah += item.jumlah || 0;
            });
        }
    });
    
    const detailItems = Array.from(pengirimMap.values());
    
    let detailHTML = `
        <div style="max-height: 400px; overflow-y: auto;">
            <h3 style="color: var(--pmi-red); margin-bottom: 20px;">Detail Bantuan dari: ${namaPengirim}</h3>
            <table class="data-table" style="width: 100%;">
                <thead>
                    <tr>
                        <th>No</th>
                        <th>Barcode</th>
                        <th>Nama Barang</th>
                        <th>Jenis Barang</th>
                        <th>Jumlah</th>
                        <th>Satuan</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    detailItems.forEach((item, index) => {
        detailHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${item.barcode}</td>
                <td>${item.namaBarang}</td>
                <td>${item.jenisBarang}</td>
                <td>${item.jumlah}</td>
                <td>${item.satuan}</td>
            </tr>
        `;
    });
    
    detailHTML += `
                </tbody>
            </table>
        </div>
    `;
    
    // Buat modal untuk detail
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 800px;">
            <div class="modal-header">
                <h2>Detail Bantuan</h2>
                <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
            </div>
            <div style="padding: 30px;">
                ${detailHTML}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function editPengirimBantuan(namaLama) {
    const namaBaru = prompt('Edit nama pengirim:', namaLama);
    if (!namaBaru || namaBaru.trim() === '' || namaBaru === namaLama) {
        return;
    }
    
    // Update semua riwayat penerimaan dengan nama pengirim baru
    riwayatPenerimaan.forEach(riwayat => {
        if (riwayat.pengirim === namaLama) {
            riwayat.pengirim = namaBaru.trim();
        }
    });
    
    saveToLocalStorage();
    renderPengirimBantuanTable();
    alert('Nama pengirim berhasil diubah!');
}

// ============================================
// PENERIMA BANTUAN
// ============================================

function initPenerimaBantuan() {
    const searchInput = document.getElementById('searchPenerima');
    if (searchInput) {
        searchInput.addEventListener('input', renderPenerimaBantuanTable);
    }
}

function renderPenerimaBantuanTable() {
    const tbody = document.getElementById('penerimaBantuanTableBody');
    if (!tbody) return;
    
    const searchTerm = document.getElementById('searchPenerima')?.value.toLowerCase() || '';
    
    // Kumpulkan data penerima dari riwayat pengiriman
    const penerimaMap = new Map();
    
    riwayatPengiriman.forEach(riwayat => {
        const penerima = riwayat.penerima || '';
        if (!penerima) return;
        
        if (!penerimaMap.has(penerima)) {
            penerimaMap.set(penerima, {
                nama: penerima,
                jumlahBantuan: 0,
                totalItem: 0,
                tanggalTerakhir: riwayat.tanggal,
                detail: []
            });
        }
        
        const data = penerimaMap.get(penerima);
        const items = riwayat.items || [riwayat];
        
        items.forEach(item => {
            data.jumlahBantuan += item.jumlah || 0;
            data.totalItem += 1;
            data.detail.push({
                tanggal: riwayat.tanggal,
                barcode: item.barcode,
                namaBarang: item.namaBarang,
                jumlah: item.jumlah,
                satuan: item.satuan
            });
        });
        
        // Update tanggal terakhir jika lebih baru
        if (new Date(riwayat.tanggal) > new Date(data.tanggalTerakhir)) {
            data.tanggalTerakhir = riwayat.tanggal;
        }
    });
    
    // Convert map to array dan filter
    let penerimaList = Array.from(penerimaMap.values());
    
    if (searchTerm) {
        penerimaList = penerimaList.filter(p => 
            p.nama.toLowerCase().includes(searchTerm)
        );
    }
    
    // Sort by tanggal terakhir (terbaru dulu)
    penerimaList.sort((a, b) => new Date(b.tanggalTerakhir) - new Date(a.tanggalTerakhir));
    
    // Render table
    tbody.innerHTML = '';
    if (penerimaList.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 40px; color: var(--text-light);">Tidak ada data penerima bantuan</td></tr>';
        return;
    }
    
    penerimaList.forEach((penerima, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td><strong>${penerima.nama}</strong></td>
            <td style="text-align: center; font-weight: 600; color: var(--success);">${penerima.jumlahBantuan.toLocaleString('id-ID')}</td>
            <td style="text-align: center;">${penerima.totalItem}</td>
            <td>${formatDate(penerima.tanggalTerakhir)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-edit" onclick="showDetailPenerima('${penerima.nama.replace(/'/g, "\\'")}')">Detail</button>
                    <button class="btn btn-edit" onclick="editPenerimaBantuan('${penerima.nama.replace(/'/g, "\\'")}')">Edit</button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function showDetailPenerima(namaPenerima) {
    const penerimaMap = new Map();
    
    riwayatPengiriman.forEach(riwayat => {
        if (riwayat.penerima === namaPenerima) {
            const items = riwayat.items || [riwayat];
            items.forEach(item => {
                const key = `${item.barcode}-${item.namaBarang}`;
                if (!penerimaMap.has(key)) {
                    penerimaMap.set(key, {
                        barcode: item.barcode,
                        namaBarang: item.namaBarang,
                        jenisBarang: item.jenisBarang,
                        jumlah: 0,
                        satuan: item.satuan,
                        tanggal: riwayat.tanggal
                    });
                }
                penerimaMap.get(key).jumlah += item.jumlah || 0;
            });
        }
    });
    
    const detailItems = Array.from(penerimaMap.values());
    
    let detailHTML = `
        <div style="max-height: 400px; overflow-y: auto;">
            <h3 style="color: var(--pmi-red); margin-bottom: 20px;">Detail Bantuan untuk: ${namaPenerima}</h3>
            <table class="data-table" style="width: 100%;">
                <thead>
                    <tr>
                        <th>No</th>
                        <th>Barcode</th>
                        <th>Nama Barang</th>
                        <th>Jenis Barang</th>
                        <th>Jumlah</th>
                        <th>Satuan</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    detailItems.forEach((item, index) => {
        detailHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${item.barcode}</td>
                <td>${item.namaBarang}</td>
                <td>${item.jenisBarang}</td>
                <td>${item.jumlah}</td>
                <td>${item.satuan}</td>
            </tr>
        `;
    });
    
    detailHTML += `
                </tbody>
            </table>
        </div>
    `;
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 800px;">
            <div class="modal-header">
                <h2>Detail Bantuan</h2>
                <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
            </div>
            <div style="padding: 30px;">
                ${detailHTML}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function editPenerimaBantuan(namaLama) {
    const namaBaru = prompt('Edit nama penerima:', namaLama);
    if (!namaBaru || namaBaru.trim() === '' || namaBaru === namaLama) {
        return;
    }
    
    // Update semua riwayat pengiriman dengan nama penerima baru
    riwayatPengiriman.forEach(riwayat => {
        if (riwayat.penerima === namaLama) {
            riwayat.penerima = namaBaru.trim();
        }
    });
    
    saveToLocalStorage();
    renderPenerimaBantuanTable();
    alert('Nama penerima berhasil diubah!');
}

// ============================================
// RIWAYAT TRANSAKSI
// ============================================

function initRiwayat() {
    const searchInput = document.getElementById('searchRiwayat');
    const filterTipe = document.getElementById('filterTipeRiwayat');
    const filterTanggal = document.getElementById('filterTanggalRiwayat');
    const exportBtn = document.getElementById('exportRiwayatExcelBtn');
    
    if (searchInput) {
        searchInput.addEventListener('input', renderRiwayatTable);
    }
    
    if (filterTipe) {
        filterTipe.addEventListener('change', renderRiwayatTable);
    }
    
    if (filterTanggal) {
        filterTanggal.addEventListener('change', renderRiwayatTable);
    }
    
    if (exportBtn) {
        exportBtn.addEventListener('click', exportRiwayatToExcel);
    }
}

function renderRiwayatTable() {
    const tbody = document.getElementById('riwayatTableBody');
    if (!tbody) return;
    
    const searchTerm = document.getElementById('searchRiwayat')?.value.toLowerCase() || '';
    const filterTipe = document.getElementById('filterTipeRiwayat')?.value || '';
    const filterTanggal = document.getElementById('filterTanggalRiwayat')?.value || '';
    
    let allTransactions = [];
    
    // Ambil dari riwayat penerimaan
    riwayatPenerimaan.forEach(riwayat => {
        const items = riwayat.items || [riwayat];
        items.forEach(item => {
            allTransactions.push({
                kodeTransaksi: riwayat.kodeUnik || `IN-${riwayat.id}`,
                kodeItem: item.kodeItem || '-',
                tanggal: riwayat.tanggal,
                tipe: 'Penerimaan',
                pengirimPenerima: riwayat.pengirim,
                barcode: item.barcode,
                namaBarang: item.namaBarang,
                jumlah: item.jumlah,
                satuan: item.satuan,
                lokasi: item.lokasi || '-'
            });
        });
    });
    
    // Ambil dari riwayat pengiriman
    riwayatPengiriman.forEach(riwayat => {
        const items = riwayat.items || [riwayat];
        items.forEach(item => {
            allTransactions.push({
                kodeTransaksi: riwayat.kodeUnik || `OUT-${riwayat.id}`,
                kodeItem: item.kodeItem || '-',
                tanggal: riwayat.tanggal,
                tipe: 'Pengiriman',
                pengirimPenerima: riwayat.penerima,
                barcode: item.barcode,
                namaBarang: item.namaBarang,
                jumlah: item.jumlah,
                satuan: item.satuan,
                lokasi: item.lokasi || '-'
            });
        });
    });
    
    // Filter
    let filteredTransactions = allTransactions.filter(trans => {
        const matchSearch = !searchTerm || 
            trans.kodeTransaksi.toLowerCase().includes(searchTerm) ||
            trans.kodeItem.toLowerCase().includes(searchTerm) ||
            trans.namaBarang.toLowerCase().includes(searchTerm) ||
            trans.barcode.toLowerCase().includes(searchTerm);
        const matchTipe = !filterTipe || trans.tipe === filterTipe;
        const matchTanggal = !filterTanggal || trans.tanggal === filterTanggal;
        
        return matchSearch && matchTipe && matchTanggal;
    });
    
    // Sort by tanggal (terbaru dulu)
    filteredTransactions.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
    
    // Render table
    tbody.innerHTML = '';
    if (filteredTransactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align: center; padding: 40px; color: var(--text-light);">Tidak ada data riwayat</td></tr>';
        return;
    }
    
    filteredTransactions.forEach((trans, index) => {
        const row = document.createElement('tr');
        const tipeColor = trans.tipe === 'Penerimaan' ? 'var(--success)' : 'var(--error)';
        row.innerHTML = `
            <td>${index + 1}</td>
            <td><strong>${trans.kodeTransaksi}</strong><br><small style="color: var(--text-light);">${trans.kodeItem}</small></td>
            <td>${formatDate(trans.tanggal)}</td>
            <td><span style="color: ${tipeColor}; font-weight: 600;">${trans.tipe}</span></td>
            <td>${trans.pengirimPenerima}</td>
            <td>${trans.barcode}</td>
            <td>${trans.namaBarang}</td>
            <td style="text-align: center;">${trans.jumlah}</td>
            <td>${trans.satuan}</td>
            <td>${trans.lokasi}</td>
        `;
        tbody.appendChild(row);
    });
}

function exportRiwayatToExcel() {
    const searchTerm = document.getElementById('searchRiwayat')?.value.toLowerCase() || '';
    const filterTipe = document.getElementById('filterTipeRiwayat')?.value || '';
    const filterTanggal = document.getElementById('filterTanggalRiwayat')?.value || '';
    
    let allTransactions = [];
    
    // Ambil dari riwayat penerimaan
    riwayatPenerimaan.forEach(riwayat => {
        const items = riwayat.items || [riwayat];
        items.forEach(item => {
            allTransactions.push({
                kodeTransaksi: riwayat.kodeUnik || `IN-${riwayat.id}`,
                kodeItem: item.kodeItem || '-',
                tanggal: riwayat.tanggal,
                tipe: 'Penerimaan',
                pengirimPenerima: riwayat.pengirim,
                barcode: item.barcode,
                namaBarang: item.namaBarang,
                jumlah: item.jumlah,
                satuan: item.satuan,
                lokasi: item.lokasi || '-'
            });
        });
    });
    
    // Ambil dari riwayat pengiriman
    riwayatPengiriman.forEach(riwayat => {
        const items = riwayat.items || [riwayat];
        items.forEach(item => {
            allTransactions.push({
                kodeTransaksi: riwayat.kodeUnik || `OUT-${riwayat.id}`,
                kodeItem: item.kodeItem || '-',
                tanggal: riwayat.tanggal,
                tipe: 'Pengiriman',
                pengirimPenerima: riwayat.penerima,
                barcode: item.barcode,
                namaBarang: item.namaBarang,
                jumlah: item.jumlah,
                satuan: item.satuan,
                lokasi: item.lokasi || '-'
            });
        });
    });
    
    // Filter
    let filteredTransactions = allTransactions.filter(trans => {
        const matchSearch = !searchTerm || 
            trans.kodeTransaksi.toLowerCase().includes(searchTerm) ||
            trans.kodeItem.toLowerCase().includes(searchTerm) ||
            trans.namaBarang.toLowerCase().includes(searchTerm) ||
            trans.barcode.toLowerCase().includes(searchTerm);
        const matchTipe = !filterTipe || trans.tipe === filterTipe;
        const matchTanggal = !filterTanggal || trans.tanggal === filterTanggal;
        
        return matchSearch && matchTipe && matchTanggal;
    });
    
    if (filteredTransactions.length === 0) {
        alert('Tidak ada data untuk diekspor!');
        return;
    }
    
    // Buat CSV
    let csv = '\uFEFF';
    csv += 'No,Kode Transaksi,Kode Item,Tanggal,Tipe,Pengirim/Penerima,Barcode,Nama Barang,Jumlah,Satuan,Lokasi\n';
    
    filteredTransactions.forEach((trans, index) => {
        const row = [
            index + 1,
            trans.kodeTransaksi,
            trans.kodeItem,
            formatDate(trans.tanggal),
            trans.tipe,
            trans.pengirimPenerima,
            trans.barcode,
            trans.namaBarang,
            trans.jumlah,
            trans.satuan,
            trans.lokasi
        ];
        csv += row.map(cell => `"${cell}"`).join(',') + '\n';
    });
    
    // Download file
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    const dateStr = new Date().toISOString().split('T')[0];
    const filename = `Riwayat_Transaksi_PMI_${dateStr}.csv`;
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// ============================================
// CETAK NOTA
// ============================================

function cetakNota(notaContentId) {
    const notaContent = document.getElementById(notaContentId);
    if (!notaContent) return;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Cetak Nota - TDB PMI</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 20px;
                    color: #212121;
                }
                .nota-header {
                    text-align: center;
                    margin-bottom: 30px;
                    padding-bottom: 20px;
                    border-bottom: 2px solid #DC143C;
                }
                .nota-header h3 {
                    color: #DC143C;
                    font-size: 24px;
                    margin-bottom: 8px;
                }
                .nota-details {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 16px;
                    margin-bottom: 20px;
                }
                .nota-detail-item {
                    display: flex;
                    flex-direction: column;
                }
                .nota-detail-label {
                    font-weight: 600;
                    color: #616161;
                    font-size: 12px;
                    margin-bottom: 4px;
                }
                .nota-detail-value {
                    color: #212121;
                    font-size: 14px;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 20px;
                }
                th, td {
                    padding: 10px;
                    text-align: left;
                    border-bottom: 1px solid #E0E0E0;
                }
                th {
                    background: #F5F5F5;
                    font-weight: 600;
                }
            </style>
        </head>
        <body>
            ${notaContent.innerHTML}
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

