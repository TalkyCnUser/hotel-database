// ==========================================
// Raffles Hotel Data Command Center
// All data is user-editable via Settings page
// ==========================================

const STORE_KEY = 'raffles_hotel_data_v1';
let appData = {};
let charts = {};
let currentReportType = null;

// ==========================================
// Data Store
// ==========================================
function getDefaultData() {
    return {
        config: {
            hotelName: 'Raffles Hotel',
            totalRooms: 0,
            roomTypes: [],
            departments: ['Front Desk', 'Housekeeping', 'F&B', 'Engineering', 'Security', 'SPA', 'Sales & Marketing']
        },
        dailyData: [],
        staff: [],
        attendance: {},
        balanceSheet: {
            assets: [],
            liabilities: [],
            equity: []
        }
    };
}

function loadData() {
    try {
        const raw = localStorage.getItem(STORE_KEY);
        if (raw) {
            appData = JSON.parse(raw);
            // Ensure all keys exist
            const def = getDefaultData();
            Object.keys(def).forEach(k => {
                if (appData[k] === undefined) appData[k] = def[k];
            });
        } else {
            appData = getDefaultData();
        }
    } catch (e) {
        appData = getDefaultData();
    }
    return appData;
}

function saveData() {
    localStorage.setItem(STORE_KEY, JSON.stringify(appData));
}

function hasData() {
    return appData.config.totalRooms > 0 && appData.dailyData.length > 0;
}

// ==========================================
// Utils
// ==========================================
function formatCurrency(num) {
    if (num === undefined || num === null) return '$0';
    return '$' + Math.round(num).toLocaleString();
}

function formatNumber(num) {
    if (num === undefined || num === null) return '0';
    return num.toLocaleString();
}

function formatPercent(num) {
    if (num === undefined || num === null) return '0.0%';
    return num.toFixed(1) + '%';
}

function getTodayStr() {
    return new Date().toISOString().split('T')[0];
}

function getDateStr(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().split('T')[0];
}

function randomRange(min, max) {
    return Math.random() * (max - min) + min;
}

function randomInt(min, max) {
    return Math.floor(randomRange(min, max + 1));
}

function showToast(msg) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas fa-check-circle mr-2"></i>${msg}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
}

// ==========================================
// Demo Data
// ==========================================
function loadDemoData() {
    const totalRooms = 200;
    const roomTypes = [
        { type: 'Deluxe', count: 80, basePrice: 280 },
        { type: 'Premier', count: 60, basePrice: 450 },
        { type: 'Suite', count: 40, basePrice: 800 },
        { type: 'Presidential', count: 20, basePrice: 2500 }
    ];
    
    const dailyData = [];
    for (let i = -29; i <= 0; i++) {
        const date = getDateStr(i);
        const baseOccupancy = 0.65 + Math.sin(i * 0.3) * 0.15 + randomRange(-0.05, 0.05);
        const weekendBoost = (new Date(date).getDay() === 0 || new Date(date).getDay() === 6) ? 0.12 : 0;
        const occupancy = Math.max(0.35, Math.min(0.98, baseOccupancy + weekendBoost));
        const occupied = Math.round(totalRooms * occupancy);
        const demandFactor = 0.9 + occupancy * 0.3;
        const avgBasePrice = roomTypes.reduce((s, rt) => s + rt.basePrice * rt.count, 0) / totalRooms;
        const adr = avgBasePrice * demandFactor * randomRange(0.95, 1.05);
        const roomRevenue = occupied * adr;
        const fbRevenue = occupied * randomRange(45, 85);
        const otherRevenue = roomRevenue * randomRange(0.08, 0.15);
        const payroll = (roomRevenue + fbRevenue + otherRevenue) * randomRange(0.28, 0.35);
        const operating = (roomRevenue + fbRevenue + otherRevenue) * randomRange(0.15, 0.22);
        const marketing = (roomRevenue + fbRevenue + otherRevenue) * randomRange(0.05, 0.10);
        const maintenance = (roomRevenue + fbRevenue + otherRevenue) * randomRange(0.03, 0.06);
        const utilities = (roomRevenue + fbRevenue + otherRevenue) * randomRange(0.04, 0.07);
        
        dailyData.push({
            date, occupied, adr,
            roomRevenue, fbRevenue, otherRevenue,
            payroll, operating, marketing, maintenance, utilities,
            checkins: Math.round(occupied * randomRange(0.15, 0.25)),
            checkouts: Math.round(occupied * randomRange(0.12, 0.22))
        });
    }
    
    const firstNames = ['James','Emma','Olivia','William','Sophia','Benjamin','Isabella','Lucas','Mia','Henry','Charlotte','Alexander','Amelia','Daniel','Harper','Matthew','Evelyn','Jack','Abigail','Samuel','Emily','David','Elizabeth','Joseph','Sofia','Michael','Avery','Christopher','Ella','Andrew','Ryan','Grace'];
    const lastNames = ['Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Rodriguez','Martinez','Wilson','Anderson','Thomas','Taylor','Moore','Jackson','Martin','Lee','Thompson','White'];
    const roles = {
        'Front Desk': ['Manager','Supervisor','Receptionist','Concierge'],
        'Housekeeping': ['Manager','Supervisor','Room Attendant','Laundry Staff'],
        'F&B': ['Manager','Chef','Sous Chef','Waiter','Bartender'],
        'Engineering': ['Chief Engineer','Technician','Electrician'],
        'Security': ['Chief Security','Security Officer','CCTV Operator'],
        'SPA': ['SPA Manager','Therapist','Receptionist'],
        'Sales & Marketing': ['Director','Sales Manager','Marketing Specialist']
    };
    const departments = Object.keys(roles);
    
    const staff = [];
    for (let i = 0; i < 32; i++) {
        const dept = departments[i % departments.length];
        const roleList = roles[dept];
        const role = roleList[randomInt(0, roleList.length - 1)];
        staff.push({
            id: i + 1,
            name: `${firstNames[randomInt(0, firstNames.length-1)]} ${lastNames[randomInt(0, lastNames.length-1)]}`,
            department: dept,
            role
        });
    }
    
    // Generate some attendance records
    const attendance = {};
    for (let i = -14; i <= 0; i++) {
        const date = getDateStr(i);
        attendance[date] = staff.map(s => {
            const rand = Math.random();
            let status, checkIn;
            if (rand < 0.82) { status = 'Present'; checkIn = `${randomInt(7,9)}:${randomInt(0,59).toString().padStart(2,'0')}`; }
            else if (rand < 0.90) { status = 'Late'; checkIn = `${randomInt(9,10)}:${randomInt(0,59).toString().padStart(2,'0')}`; }
            else if (rand < 0.95) { status = 'On Leave'; checkIn = '-'; }
            else { status = 'Absent'; checkIn = '-'; }
            return { staffId: s.id, status, checkIn, note: '' };
        });
    }
    
    appData = {
        config: { hotelName: 'Raffles Hotel', totalRooms, roomTypes, departments },
        dailyData,
        staff,
        attendance,
        balanceSheet: {
            assets: [
                { name: 'Cash & Equivalents', value: 450000 },
                { name: 'Accounts Receivable', value: 320000 },
                { name: 'Inventory', value: 85000 },
                { name: 'Prepaid Expenses', value: 45000 },
                { name: 'Property & Building', value: 8500000 },
                { name: 'FF&E', value: 1200000 },
                { name: 'Accumulated Depreciation', value: -680000 },
                { name: 'Intangible Assets', value: 420000 },
                { name: 'Long-term Investments', value: 380000 }
            ],
            liabilities: [
                { name: 'Accounts Payable', value: 280000 },
                { name: 'Accrued Expenses', value: 190000 },
                { name: 'Short-term Debt', value: 150000 },
                { name: 'Unearned Revenue', value: 220000 },
                { name: 'Long-term Debt', value: 1800000 },
                { name: 'Deferred Tax', value: 320000 }
            ],
            equity: [
                { name: 'Paid-in Capital', value: 2500000 },
                { name: 'Retained Earnings', value: 1800000 },
                { name: 'Current Net Income', value: 420000 }
            ]
        }
    };
    
    saveData();
    renderAll();
    showToast('示例数据已加载');
}

function clearAllData() {
    if (!confirm('确定要清空所有数据吗？此操作不可撤销。')) return;
    appData = getDefaultData();
    saveData();
    renderAll();
    showToast('所有数据已清空');
}

function exportAllData() {
    const json = JSON.stringify(appData, null, 2);
    downloadFile(json, `raffles_data_${getTodayStr()}.json`, 'application/json');
    showToast('数据已导出为 JSON');
}

function importAllData(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
        try {
            const imported = JSON.parse(e.target.result);
            const def = getDefaultData();
            Object.keys(def).forEach(k => {
                if (imported[k] === undefined) imported[k] = def[k];
            });
            appData = imported;
            saveData();
            renderAll();
            showToast('数据导入成功');
        } catch (err) {
            alert('导入失败：文件格式不正确');
        }
    };
    reader.readAsText(file);
    input.value = '';
}

// ==========================================
// Settings Page
// ==========================================
function renderSettings() {
    // Config
    document.getElementById('cfg-totalRooms').value = appData.config.totalRooms || '';
    document.getElementById('cfg-hotelName').value = appData.config.hotelName || '';
    document.getElementById('cfg-departments').value = (appData.config.departments || []).join(', ');
    
    // Room types
    const rtBody = document.getElementById('roomTypeCfgBody');
    rtBody.innerHTML = (appData.config.roomTypes || []).map((rt, i) => `
        <tr data-idx="${i}">
            <td><input type="text" class="input-field" value="${rt.type}" onchange="updateRoomType(${i}, 'type', this.value)"></td>
            <td><input type="number" class="input-field" value="${rt.count}" onchange="updateRoomType(${i}, 'count', parseInt(this.value)||0)"></td>
            <td><input type="number" class="input-field" value="${rt.basePrice}" onchange="updateRoomType(${i}, 'basePrice', parseFloat(this.value)||0)"></td>
            <td><button onclick="removeRoomType(${i})" class="text-red-400 hover:text-red-300 text-sm"><i class="fas fa-trash"></i></button></td>
        </tr>
    `).join('');
    
    // Staff
    const stBody = document.getElementById('staffCfgBody');
    const depts = appData.config.departments || [];
    stBody.innerHTML = (appData.staff || []).map((s, i) => `
        <tr data-idx="${i}">
            <td><input type="text" class="input-field" value="${s.name}" onchange="updateStaff(${i}, 'name', this.value)"></td>
            <td>
                <select class="select-field" onchange="updateStaff(${i}, 'department', this.value)">
                    ${depts.map(d => `<option value="${d}" ${s.department===d?'selected':''}>${d}</option>`).join('')}
                </select>
            </td>
            <td><input type="text" class="input-field" value="${s.role}" onchange="updateStaff(${i}, 'role', this.value)"></td>
            <td><button onclick="removeStaff(${i})" class="text-red-400 hover:text-red-300 text-sm"><i class="fas fa-trash"></i></button></td>
        </tr>
    `).join('');
    
    // Daily data
    renderDailyDataTable();
    
    // Balance sheet
    renderBalanceSheetConfig();
}

function renderDailyDataTable() {
    const tbody = document.getElementById('dailyDataCfgBody');
    tbody.innerHTML = (appData.dailyData || []).map((d, i) => `
        <tr data-idx="${i}">
            <td><input type="date" class="input-field" value="${d.date}" onchange="updateDailyData(${i}, 'date', this.value)"></td>
            <td><input type="number" class="input-field" value="${d.occupied}" onchange="updateDailyData(${i}, 'occupied', parseInt(this.value)||0)"></td>
            <td><input type="number" class="input-field" value="${d.adr}" onchange="updateDailyData(${i}, 'adr', parseFloat(this.value)||0)"></td>
            <td><input type="number" class="input-field" value="${d.roomRevenue}" onchange="updateDailyData(${i}, 'roomRevenue', parseFloat(this.value)||0)"></td>
            <td><input type="number" class="input-field" value="${d.fbRevenue}" onchange="updateDailyData(${i}, 'fbRevenue', parseFloat(this.value)||0)"></td>
            <td><input type="number" class="input-field" value="${d.otherRevenue}" onchange="updateDailyData(${i}, 'otherRevenue', parseFloat(this.value)||0)"></td>
            <td><input type="number" class="input-field" value="${d.payroll}" onchange="updateDailyData(${i}, 'payroll', parseFloat(this.value)||0)"></td>
            <td><input type="number" class="input-field" value="${d.operating}" onchange="updateDailyData(${i}, 'operating', parseFloat(this.value)||0)"></td>
            <td><input type="number" class="input-field" value="${d.marketing}" onchange="updateDailyData(${i}, 'marketing', parseFloat(this.value)||0)"></td>
            <td><input type="number" class="input-field" value="${d.maintenance}" onchange="updateDailyData(${i}, 'maintenance', parseFloat(this.value)||0)"></td>
            <td><input type="number" class="input-field" value="${d.utilities}" onchange="updateDailyData(${i}, 'utilities', parseFloat(this.value)||0)"></td>
            <td><input type="number" class="input-field" value="${d.checkins||0}" onchange="updateDailyData(${i}, 'checkins', parseInt(this.value)||0)"></td>
            <td><input type="number" class="input-field" value="${d.checkouts||0}" onchange="updateDailyData(${i}, 'checkouts', parseInt(this.value)||0)"></td>
            <td><button onclick="removeDailyDataRow(${i})" class="text-red-400 hover:text-red-300 text-sm"><i class="fas fa-trash"></i></button></td>
        </tr>
    `).join('');
}

function renderBalanceSheetConfig() {
    ['assets', 'liabilities', 'equity'].forEach(type => {
        const tbody = document.getElementById(type === 'assets' ? 'assetCfgBody' : type === 'liabilities' ? 'liabilityCfgBody' : 'equityCfgBody');
        tbody.innerHTML = (appData.balanceSheet[type] || []).map((item, i) => `
            <tr data-idx="${i}">
                <td><input type="text" class="input-field" value="${item.name}" onchange="updateBalanceItem('${type}', ${i}, 'name', this.value)"></td>
                <td><input type="number" class="input-field" value="${item.value}" onchange="updateBalanceItem('${type}', ${i}, 'value', parseFloat(this.value)||0)"></td>
                <td style="width:40px"><button onclick="removeBalanceItem('${type}', ${i})" class="text-red-400 hover:text-red-300 text-sm"><i class="fas fa-trash"></i></button></td>
            </tr>
        `).join('');
    });
}

function saveConfig() {
    appData.config.totalRooms = parseInt(document.getElementById('cfg-totalRooms').value) || 0;
    appData.config.hotelName = document.getElementById('cfg-hotelName').value || 'Raffles Hotel';
    saveData();
}

function saveDepartments() {
    const raw = document.getElementById('cfg-departments').value;
    appData.config.departments = raw.split(',').map(s => s.trim()).filter(s => s);
    saveData();
    renderSettings();
    showToast('部门列表已更新');
}

function addRoomTypeRow() {
    appData.config.roomTypes.push({ type: 'New Type', count: 0, basePrice: 0 });
    saveData();
    renderSettings();
}

function updateRoomType(idx, field, value) {
    appData.config.roomTypes[idx][field] = value;
    saveData();
}

function removeRoomType(idx) {
    appData.config.roomTypes.splice(idx, 1);
    saveData();
    renderSettings();
}

function addStaffRow() {
    const depts = appData.config.departments || ['General'];
    appData.staff.push({ id: Date.now(), name: 'New Staff', department: depts[0], role: 'Staff' });
    saveData();
    renderSettings();
}

function updateStaff(idx, field, value) {
    appData.staff[idx][field] = value;
    saveData();
}

function removeStaff(idx) {
    const removedId = appData.staff[idx].id;
    appData.staff.splice(idx, 1);
    // Also remove from attendance records
    Object.keys(appData.attendance).forEach(date => {
        appData.attendance[date] = appData.attendance[date].filter(a => a.staffId !== removedId);
    });
    saveData();
    renderSettings();
}

function addDailyDataRow() {
    appData.dailyData.push({
        date: getTodayStr(), occupied: 0, adr: 0,
        roomRevenue: 0, fbRevenue: 0, otherRevenue: 0,
        payroll: 0, operating: 0, marketing: 0, maintenance: 0, utilities: 0,
        checkins: 0, checkouts: 0
    });
    saveData();
    renderSettings();
}

function updateDailyData(idx, field, value) {
    appData.dailyData[idx][field] = value;
    saveData();
}

function removeDailyDataRow(idx) {
    appData.dailyData.splice(idx, 1);
    saveData();
    renderSettings();
}

function sortDailyData() {
    appData.dailyData.sort((a, b) => a.date.localeCompare(b.date));
    saveData();
    renderSettings();
    showToast('已按日期排序');
}

function addBalanceItem(type) {
    appData.balanceSheet[type].push({ name: 'New Item', value: 0 });
    saveData();
    renderSettings();
}

function updateBalanceItem(type, idx, field, value) {
    appData.balanceSheet[type][idx][field] = value;
    saveData();
}

function removeBalanceItem(type, idx) {
    appData.balanceSheet[type].splice(idx, 1);
    saveData();
    renderSettings();
}


// ==========================================
// Charts
// ==========================================
function initChart(id, type, data, options = {}) {
    const ctx = document.getElementById(id);
    if (!ctx) return null;
    if (charts[id]) charts[id].destroy();

    const defaultOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { labels: { color: '#9CA3AF', font: { family: 'Inter', size: 11 } } }
        },
        scales: {
            x: { grid: { color: '#2A2A2A' }, ticks: { color: '#6B7280', font: { size: 10 } } },
            y: { grid: { color: '#2A2A2A' }, ticks: { color: '#6B7280', font: { size: 10 } } }
        }
    };
    if (type === 'doughnut' || type === 'pie') delete defaultOptions.scales;

    charts[id] = new Chart(ctx, { type, data, options: { ...defaultOptions, ...options } });
    return charts[id];
}

// ==========================================
// Computed Data Helpers
// ==========================================
function computeDaily(d) {
    const totalRooms = appData.config.totalRooms || 1;
    const available = totalRooms - (d.occupied || 0);
    const occupancy = ((d.occupied || 0) / totalRooms) * 100;
    const totalRevenue = (d.roomRevenue || 0) + (d.fbRevenue || 0) + (d.otherRevenue || 0);
    const totalExpenses = (d.payroll || 0) + (d.operating || 0) + (d.marketing || 0) + (d.maintenance || 0) + (d.utilities || 0);
    return {
        ...d,
        available, occupancy,
        totalRevenue, totalExpenses,
        netProfit: totalRevenue - totalExpenses,
        revpar: totalRevenue / totalRooms
    };
}

function getComputedDailyData() {
    return (appData.dailyData || []).map(computeDaily).sort((a, b) => a.date.localeCompare(b.date));
}

// ==========================================
// Dashboard
// ==========================================
function renderDashboard() {
    const data = getComputedDailyData();
    const empty = document.getElementById('emptyState');
    const content = document.getElementById('dashboardContent');
    
    if (!data.length || !appData.config.totalRooms) {
        empty.classList.remove('hidden');
        content.classList.add('hidden');
        return;
    }
    empty.classList.add('hidden');
    content.classList.remove('hidden');
    
    const today = data[data.length - 1];
    const yesterday = data.length > 1 ? data[data.length - 2] : today;
    
    document.getElementById('kpi-occupancy').textContent = formatPercent(today.occupancy);
    document.getElementById('kpi-revpar').textContent = formatCurrency(today.revpar);
    document.getElementById('kpi-adr').textContent = formatCurrency(today.adr);
    document.getElementById('kpi-revenue').textContent = formatCurrency(today.totalRevenue);
    document.getElementById('kpi-expenses').textContent = formatCurrency(today.totalExpenses);
    document.getElementById('kpi-profit').textContent = formatCurrency(today.netProfit);
    document.getElementById('kpi-margin').textContent = formatPercent(today.totalRevenue > 0 ? today.netProfit / today.totalRevenue * 100 : 0);
    
    document.getElementById('quick-rooms').textContent = today.available;
    document.getElementById('quick-checkins').textContent = today.checkins || 0;
    document.getElementById('quick-checkouts').textContent = today.checkouts || 0;
    
    const trend = (c, p) => {
        if (!p) return '0.0%';
        const v = ((c - p) / Math.abs(p) * 100);
        return (v >= 0 ? '+' : '') + v.toFixed(1) + '%';
    };
    document.getElementById('kpi-occupancy-trend').textContent = trend(today.occupancy, yesterday.occupancy);
    document.getElementById('kpi-revpar-trend').textContent = trend(today.revpar, yesterday.revpar);
    document.getElementById('kpi-adr-trend').textContent = trend(today.adr, yesterday.adr);
    
    const labels = data.map(d => d.date.slice(5));
    
    initChart('revenueChart', 'line', {
        labels,
        datasets: [
            { label: '收入 Revenue', data: data.map(d => d.totalRevenue), borderColor: '#C9A96E', backgroundColor: 'rgba(201,169,110,0.1)', fill: true, tension: 0.4, pointRadius: 2 },
            { label: '支出 Expenses', data: data.map(d => d.totalExpenses), borderColor: '#F87171', backgroundColor: 'rgba(248,113,113,0.05)', fill: true, tension: 0.4, pointRadius: 2 }
        ]
    });
    
    const rtRevenue = {};
    (appData.config.roomTypes || []).forEach(rt => rtRevenue[rt.type] = 0);
    data.forEach(d => {
        (appData.config.roomTypes || []).forEach(rt => {
            if (!rtRevenue[rt.type]) rtRevenue[rt.type] = 0;
            const typeOcc = (d.occupied || 0) * (rt.count / (appData.config.totalRooms || 1));
            rtRevenue[rt.type] += typeOcc * (d.adr || 0) * 0.8;
        });
    });
    
    initChart('roomTypeChart', 'doughnut', {
        labels: Object.keys(rtRevenue),
        datasets: [{ data: Object.values(rtRevenue), backgroundColor: ['#C9A96E', '#60A5FA', '#A78BFA', '#4ADE80', '#F87171', '#FBBF24'], borderWidth: 0 }]
    });
    
    initChart('occupancyChart', 'line', {
        labels,
        datasets: [{ label: '入住率 %', data: data.map(d => d.occupancy), borderColor: '#4ADE80', backgroundColor: 'rgba(74,222,128,0.1)', fill: true, tension: 0.4, pointRadius: 2 }]
    }, { scales: { y: { min: 0, max: 100 } } });
    
    initChart('kpiChart', 'line', {
        labels,
        datasets: [
            { label: 'RevPAR', data: data.map(d => d.revpar), borderColor: '#C9A96E', backgroundColor: 'transparent', tension: 0.4, pointRadius: 2 },
            { label: 'ADR', data: data.map(d => d.adr), borderColor: '#60A5FA', backgroundColor: 'transparent', tension: 0.4, pointRadius: 2 }
        ]
    });
}

// ==========================================
// Financial
// ==========================================
function renderFinancial() {
    const data = getComputedDailyData();
    const empty = document.getElementById('financialEmpty');
    const content = document.getElementById('financialContent');
    
    if (!data.length) {
        empty.classList.remove('hidden');
        content.classList.add('hidden');
        return;
    }
    empty.classList.add('hidden');
    content.classList.remove('hidden');
    
    // Monthly bar chart (aggregate by week or month)
    const weeks = [];
    const rev = [], exp = [], prof = [];
    for (let i = 0; i < data.length; i += 7) {
        const slice = data.slice(i, i + 7);
        weeks.push(`W${Math.floor(i/7)+1}`);
        rev.push(slice.reduce((a, b) => a + b.totalRevenue, 0));
        exp.push(slice.reduce((a, b) => a + b.totalExpenses, 0));
        prof.push(slice.reduce((a, b) => a + b.netProfit, 0));
    }
    
    initChart('monthlyChart', 'bar', {
        labels: weeks,
        datasets: [
            { label: '收入', data: rev, backgroundColor: '#C9A96E' },
            { label: '支出', data: exp, backgroundColor: '#F87171' },
            { label: '净利润', data: prof, backgroundColor: '#4ADE80' }
        ]
    });
    
    // Expense structure
    const expTypes = { '人力': 0, '运营': 0, '营销': 0, '维护': 0, '能源': 0 };
    data.forEach(d => {
        expTypes['人力'] += d.payroll || 0;
        expTypes['运营'] += d.operating || 0;
        expTypes['营销'] += d.marketing || 0;
        expTypes['维护'] += d.maintenance || 0;
        expTypes['能源'] += d.utilities || 0;
    });
    
    initChart('deptExpenseChart', 'bar', {
        labels: Object.keys(expTypes),
        datasets: [{ label: '总支出', data: Object.values(expTypes), backgroundColor: ['#C9A96E', '#60A5FA', '#A78BFA', '#4ADE80', '#F87171'] }]
    });
    
    // Table
    const tbody = document.getElementById('financialTableBody');
    tbody.innerHTML = data.slice().reverse().map(d => `
        <tr>
            <td>${d.date}</td>
            <td>${d.occupied}</td>
            <td>${d.available}</td>
            <td>${formatCurrency(d.adr)}</td>
            <td>${formatCurrency(d.revpar)}</td>
            <td class="text-green-400">${formatCurrency(d.roomRevenue)}</td>
            <td class="text-green-400">${formatCurrency(d.fbRevenue)}</td>
            <td class="text-green-400">${formatCurrency(d.otherRevenue)}</td>
            <td class="text-red-400">${formatCurrency(d.totalExpenses)}</td>
            <td class="${d.netProfit >= 0 ? 'text-blue-400' : 'text-red-400'}">${formatCurrency(d.netProfit)}</td>
        </tr>
    `).join('');
}

// ==========================================
// Occupancy
// ==========================================
function renderOccupancy() {
    const totalRooms = appData.config.totalRooms || 200;
    const roomTypes = appData.config.roomTypes || [];
    const data = getComputedDailyData();
    const today = data.length ? data[data.length - 1] : null;
    const targetOccupied = today ? (today.occupied || 0) : Math.round(totalRooms * 0.72);
    
    // Build room list from room types
    let roomNum = 101;
    let rooms = [];
    roomTypes.forEach(rt => {
        for (let i = 0; i < rt.count; i++) {
            rooms.push({ number: roomNum++, type: rt.type, status: 'vacant' });
        }
    });
    if (!rooms.length) {
        for (let i = 0; i < totalRooms; i++) {
            rooms.push({ number: roomNum++, type: 'Room', status: 'vacant' });
        }
    }
    
    // Assign occupied based on today's actual data
    const shuffled = [...rooms].map((r, i) => i).sort(() => Math.random() - 0.5);
    const occupiedIdx = new Set(shuffled.slice(0, Math.min(targetOccupied, rooms.length)));
    
    // Some reserved/maintenance among vacant
    rooms.forEach((r, i) => {
        if (occupiedIdx.has(i)) {
            r.status = 'occupied';
        } else {
            const rand = Math.random();
            if (rand < 0.80) r.status = 'vacant';
            else if (rand < 0.92) r.status = 'reserved';
            else r.status = 'maintenance';
        }
    });
    
    const container = document.getElementById('floorPlan');
    container.innerHTML = rooms.map(r => {
        const statusText = { occupied: '已住', vacant: '空房', reserved: '预订', maintenance: '维修' }[r.status];
        return `<div class="room-cell ${r.status} rounded p-1 text-center text-xs" title="Room ${r.number} - ${r.type} - ${statusText}"><div class="font-bold">${r.number}</div><div class="text-[10px] opacity-70">${r.type.slice(0,3)}</div></div>`;
    }).join('');
    
    // Room type occupancy
    const typeStats = {};
    roomTypes.forEach(rt => typeStats[rt.type] = { occupied: 0, total: rt.count });
    if (!Object.keys(typeStats).length) {
        typeStats['All Rooms'] = { occupied: targetOccupied, total: totalRooms };
    }
    rooms.forEach(r => { if (r.status === 'occupied' && typeStats[r.type]) typeStats[r.type].occupied++; });
    
    initChart('roomOccupancyChart', 'bar', {
        labels: Object.keys(typeStats),
        datasets: [
            { label: '已入住', data: Object.values(typeStats).map(v => v.occupied), backgroundColor: '#C9A96E' },
            { label: '总房间', data: Object.values(typeStats).map(v => v.total), backgroundColor: '#2A2A2A', borderColor: '#3A3A3A', borderWidth: 1 }
        ]
    });
}


// ==========================================
// Staff & Attendance
// ==========================================
function renderStaff() {
    const staff = appData.staff || [];
    const attendance = appData.attendance || {};
    
    // Today's stats
    const todayStr = document.getElementById('attendanceDate').value || getTodayStr();
    const todayRecs = attendance[todayStr] || [];
    
    const present = todayRecs.filter(r => r.status === 'Present').length;
    const absent = todayRecs.filter(r => r.status === 'Absent').length;
    const late = todayRecs.filter(r => r.status === 'Late').length;
    const onLeave = todayRecs.filter(r => r.status === 'On Leave').length;
    // Staff without records count as not recorded, not absent
    const notRecorded = staff.length - todayRecs.length;
    
    document.getElementById('staff-present').textContent = present;
    document.getElementById('staff-absent').textContent = absent;
    document.getElementById('staff-late').textContent = late;
    document.getElementById('staff-total').textContent = staff.length;
    
    // Attendance table for selected date
    const atBody = document.getElementById('attendanceTableBody');
    if (!staff.length) {
        atBody.innerHTML = '<tr><td colspan="5" class="text-center text-gray-500 py-4">请在「数据管理」中添加员工</td></tr>';
    } else {
        atBody.innerHTML = staff.map(s => {
            const rec = todayRecs.find(r => r.staffId === s.id) || { status: '', checkIn: '', note: '' };
            const depts = appData.config.departments || [];
            return `
                <tr data-staff-id="${s.id}">
                    <td class="font-medium">${s.name}</td>
                    <td>${s.department}</td>
                    <td>
                        <select class="select-field" data-field="status">
                            <option value="" ${!rec.status?'selected':''}>--</option>
                            <option value="Present" ${rec.status==='Present'?'selected':''}>Present 出勤</option>
                            <option value="Absent" ${rec.status==='Absent'?'selected':''}>Absent 缺勤</option>
                            <option value="Late" ${rec.status==='Late'?'selected':''}>Late 迟到</option>
                            <option value="On Leave" ${rec.status==='On Leave'?'selected':''}>On Leave 请假</option>
                        </select>
                    </td>
                    <td><input type="text" class="input-field" data-field="checkIn" value="${rec.checkIn}" placeholder="HH:MM"></td>
                    <td><input type="text" class="input-field" data-field="note" value="${rec.note}" placeholder="备注"></td>
                </tr>
            `;
        }).join('');
    }
    
    // Monthly summary
    renderAttendanceSummary();
}

function renderAttendanceSummary() {
    const staff = appData.staff || [];
    const attendance = appData.attendance || {};
    const tbody = document.getElementById('attendanceSummaryBody');
    
    if (!staff.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-gray-500 py-4">暂无员工数据</td></tr>';
        return;
    }
    
    tbody.innerHTML = staff.map(s => {
        let present = 0, absent = 0, late = 0, onLeave = 0, totalDays = 0;
        Object.values(attendance).forEach(dayRecs => {
            const rec = dayRecs.find(r => r.staffId === s.id);
            if (rec) {
                totalDays++;
                if (rec.status === 'Present') present++;
                else if (rec.status === 'Absent') absent++;
                else if (rec.status === 'Late') late++;
                else if (rec.status === 'On Leave') onLeave++;
            }
        });
        const rate = totalDays > 0 ? ((present + late) / totalDays * 100).toFixed(1) : '0.0';
        return `
            <tr>
                <td class="font-medium">${s.name}</td>
                <td>${s.department}</td>
                <td class="text-green-400">${present}</td>
                <td class="text-red-400">${absent}</td>
                <td class="text-yellow-400">${late}</td>
                <td class="text-blue-400">${onLeave}</td>
                <td class="${parseFloat(rate) >= 90 ? 'text-green-400' : parseFloat(rate) >= 75 ? 'text-yellow-400' : 'text-red-400'}">${rate}%</td>
            </tr>
        `;
    }).join('');
}

function saveAttendance() {
    const date = document.getElementById('attendanceDate').value || getTodayStr();
    if (!appData.attendance[date]) appData.attendance[date] = [];
    
    const rows = document.querySelectorAll('#attendanceTableBody tr[data-staff-id]');
    const newRecords = [];
    rows.forEach(row => {
        const staffId = parseInt(row.dataset.staffId);
        const status = row.querySelector('[data-field="status"]').value;
        const checkIn = row.querySelector('[data-field="checkIn"]').value;
        const note = row.querySelector('[data-field="note"]').value;
        if (status) {
            newRecords.push({ staffId, status, checkIn, note });
        }
    });
    
    appData.attendance[date] = newRecords;
    saveData();
    renderStaff();
    showToast(`考勤已保存: ${date}`);
}

// ==========================================
// Reports
// ==========================================
function generateReport(type) {
    const data = getComputedDailyData();
    const container = document.getElementById('reportContent');
    const title = document.getElementById('reportTitle');
    const exportBtn = document.getElementById('reportExportBtn');
    currentReportType = type;
    exportBtn.classList.remove('hidden');
    
    if (!data.length) {
        title.textContent = '无数据';
        container.innerHTML = '<div class="text-center py-8 text-gray-500">请先前往「数据管理」录入经营数据</div>';
        return;
    }
    
    const totalRev = data.reduce((a, b) => a + b.totalRevenue, 0);
    const totalExp = data.reduce((a, b) => a + b.totalExpenses, 0);
    const totalProfit = totalRev - totalExp;
    
    if (type === 'balance') {
        title.textContent = '资产负债表 Balance Sheet — ' + getTodayStr();
        const bs = appData.balanceSheet || { assets: [], liabilities: [], equity: [] };
        const totalAssets = bs.assets.reduce((a, b) => a + (b.value || 0), 0);
        const totalLiab = bs.liabilities.reduce((a, b) => a + (b.value || 0), 0);
        const totalEquity = bs.equity.reduce((a, b) => a + (b.value || 0), 0);
        
        const renderSection = (items, color) => items.map((item, i) => `
            <tr><td class="pl-6">${item.name}</td><td class="text-right ${color}">${formatCurrency(item.value)}</td><td></td></tr>
        `).join('');
        
        container.innerHTML = `
            <table class="report-table w-full text-sm" id="reportTable">
                <thead><tr><th colspan="3" class="text-left">资产 ASSETS</th></tr></thead>
                <tbody>${renderSection(bs.assets, 'text-gray-300')}</tbody>
                <tbody><tr class="bg-raffles-black-light"><td class="font-bold">资产合计 Total Assets</td><td></td><td class="font-bold gold-text text-right">${formatCurrency(totalAssets)}</td></tr></tbody>
                <thead><tr><th colspan="3" class="text-left">负债 LIABILITIES</th></tr></thead>
                <tbody>${renderSection(bs.liabilities, 'text-gray-300')}</tbody>
                <tbody><tr class="bg-raffles-black-light"><td class="font-bold">负债合计 Total Liabilities</td><td></td><td class="font-bold text-red-400 text-right">${formatCurrency(totalLiab)}</td></tr></tbody>
                <thead><tr><th colspan="3" class="text-left">权益 EQUITY</th></tr></thead>
                <tbody>${renderSection(bs.equity, 'text-gray-300')}</tbody>
                <tbody><tr class="bg-raffles-black-light"><td class="font-bold">权益合计 Total Equity</td><td></td><td class="font-bold text-blue-400 text-right">${formatCurrency(totalEquity)}</td></tr></tbody>
                <tbody><tr class="bg-raffles-gold/10"><td class="font-bold">负债与权益总计 Total L&E</td><td></td><td class="font-bold gold-text text-right">${formatCurrency(totalLiab + totalEquity)}</td></tr></tbody>
            </table>`;
    } else if (type === 'income') {
        title.textContent = '损益表 Income Statement — ' + getTodayStr();
        const roomRev = data.reduce((a, b) => a + (b.roomRevenue || 0), 0);
        const fbRev = data.reduce((a, b) => a + (b.fbRevenue || 0), 0);
        const otherRev = data.reduce((a, b) => a + (b.otherRevenue || 0), 0);
        const payroll = data.reduce((a, b) => a + (b.payroll || 0), 0);
        const operating = data.reduce((a, b) => a + (b.operating || 0), 0);
        const marketing = data.reduce((a, b) => a + (b.marketing || 0), 0);
        const maintenance = data.reduce((a, b) => a + (b.maintenance || 0), 0);
        const utilities = data.reduce((a, b) => a + (b.utilities || 0), 0);
        const depreciation = totalRev * 0.08;
        const gop = totalProfit + depreciation + totalRev * 0.03 + totalRev * 0.05;
        
        container.innerHTML = `
            <table class="report-table w-full text-sm" id="reportTable">
                <thead><tr><th colspan="3">收入 REVENUE</th></tr></thead>
                <tbody>
                    <tr><td class="pl-6">客房收入 Room Revenue</td><td class="text-right text-gray-300">${formatCurrency(roomRev)}</td><td></td></tr>
                    <tr><td class="pl-6">餐饮收入 F&B Revenue</td><td class="text-right text-gray-300">${formatCurrency(fbRev)}</td><td></td></tr>
                    <tr><td class="pl-6">其他收入 Other Revenue</td><td class="text-right text-gray-300">${formatCurrency(otherRev)}</td><td></td></tr>
                    <tr class="bg-raffles-black-light"><td class="font-bold">总收入 Total Revenue</td><td></td><td class="font-bold text-green-400 text-right">${formatCurrency(totalRev)}</td></tr>
                </tbody>
                <thead><tr><th colspan="3">运营支出 OPERATING EXPENSES</th></tr></thead>
                <tbody>
                    <tr><td class="pl-6">人力成本 Payroll</td><td class="text-right text-gray-300">${formatCurrency(payroll)}</td><td></td></tr>
                    <tr><td class="pl-6">运营成本 Operating</td><td class="text-right text-gray-300">${formatCurrency(operating)}</td><td></td></tr>
                    <tr><td class="pl-6">市场营销 Marketing</td><td class="text-right text-gray-300">${formatCurrency(marketing)}</td><td></td></tr>
                    <tr><td class="pl-6">维护保养 Maintenance</td><td class="text-right text-gray-300">${formatCurrency(maintenance)}</td><td></td></tr>
                    <tr><td class="pl-6">能源公用 Utilities</td><td class="text-right text-gray-300">${formatCurrency(utilities)}</td><td></td></tr>
                    <tr class="bg-raffles-black-light"><td class="font-bold">总运营支出 Total OpEx</td><td></td><td class="font-bold text-red-400 text-right">${formatCurrency(payroll+operating+marketing+maintenance+utilities)}</td></tr>
                    <tr class="bg-raffles-gold/10"><td class="font-bold">毛运营利润 GOP</td><td></td><td class="font-bold gold-text text-right">${formatCurrency(gop)}</td></tr>
                </tbody>
                <thead><tr><th colspan="3">非运营项 NON-OPERATING</th></tr></thead>
                <tbody>
                    <tr><td class="pl-6">折旧摊销 Depreciation</td><td class="text-right text-gray-300">-${formatCurrency(depreciation)}</td><td></td></tr>
                    <tr><td class="pl-6">利息支出 Interest</td><td class="text-right text-gray-300">-${formatCurrency(totalRev*0.03)}</td><td></td></tr>
                    <tr><td class="pl-6">税费 Taxes</td><td class="text-right text-gray-300">-${formatCurrency(totalRev*0.05)}</td><td></td></tr>
                    <tr class="bg-raffles-gold/10"><td class="font-bold">净利润 NET INCOME</td><td></td><td class="font-bold text-blue-400 text-right">${formatCurrency(totalProfit)}</td></tr>
                    <tr><td class="pl-6">利润率 Net Margin</td><td></td><td class="font-bold text-right">${totalRev > 0 ? (totalProfit/totalRev*100).toFixed(1) : '0.0'}%</td></tr>
                </tbody>
            </table>`;
    } else if (type === 'cashflow') {
        title.textContent = '现金流量表 Cash Flow — ' + getTodayStr();
        const depreciation = totalRev * 0.08;
        const cfo = totalProfit + depreciation;
        const cfi = -(totalRev * 0.15);
        const cff = totalRev * 0.02;
        const netChange = cfo + cfi + cff;
        const beginningCash = 500000;
        const endingCash = beginningCash + netChange;
        
        container.innerHTML = `
            <table class="report-table w-full text-sm" id="reportTable">
                <thead><tr><th colspan="3">经营活动现金流 OPERATING</th></tr></thead>
                <tbody>
                    <tr><td class="pl-6">净利润 Net Income</td><td class="text-right text-gray-300">${formatCurrency(totalProfit)}</td><td></td></tr>
                    <tr><td class="pl-6">折旧摊销 Depreciation</td><td class="text-right text-gray-300">${formatCurrency(depreciation)}</td><td></td></tr>
                    <tr><td class="pl-6">营运资金变动 Working Capital</td><td class="text-right text-gray-300">${formatCurrency(randomRange(-20000,20000))}</td><td></td></tr>
                    <tr class="bg-raffles-black-light"><td class="font-bold">经营净现金流 CFO</td><td></td><td class="font-bold text-green-400 text-right">${formatCurrency(cfo)}</td></tr>
                </tbody>
                <thead><tr><th colspan="3">投资活动现金流 INVESTING</th></tr></thead>
                <tbody>
                    <tr><td class="pl-6">资本支出 CapEx</td><td class="text-right text-gray-300">${formatCurrency(cfi*0.7)}</td><td></td></tr>
                    <tr><td class="pl-6">资产处置 Disposals</td><td class="text-right text-gray-300">${formatCurrency(randomRange(5000,15000))}</td><td></td></tr>
                    <tr class="bg-raffles-black-light"><td class="font-bold">投资净现金流 CFI</td><td></td><td class="font-bold text-red-400 text-right">${formatCurrency(cfi)}</td></tr>
                </tbody>
                <thead><tr><th colspan="3">融资活动现金流 FINANCING</th></tr></thead>
                <tbody>
                    <tr><td class="pl-6">借款 Borrowing</td><td class="text-right text-gray-300">${formatCurrency(randomRange(0,50000))}</td><td></td></tr>
                    <tr><td class="pl-6">还款 Repayment</td><td class="text-right text-gray-300">${formatCurrency(randomRange(-30000,0))}</td><td></td></tr>
                    <tr><td class="pl-6">分红 Dividends</td><td class="text-right text-gray-300">${formatCurrency(randomRange(-20000,0))}</td><td></td></tr>
                    <tr class="bg-raffles-black-light"><td class="font-bold">融资净现金流 CFF</td><td></td><td class="font-bold text-blue-400 text-right">${formatCurrency(cff)}</td></tr>
                    <tr class="bg-raffles-gold/10"><td class="font-bold">现金净变动 Net Change</td><td></td><td class="font-bold gold-text text-right">${formatCurrency(netChange)}</td></tr>
                    <tr><td class="pl-6">期初现金 Beginning</td><td></td><td class="text-right text-gray-300">${formatCurrency(beginningCash)}</td></tr>
                    <tr class="bg-raffles-gold/10"><td class="font-bold">期末现金 Ending</td><td></td><td class="font-bold gold-text text-right">${formatCurrency(endingCash)}</td></tr>
                </tbody>
            </table>`;
    }
}

function exportCurrentReport() {
    if (!currentReportType) return;
    const table = document.getElementById('reportTable');
    if (!table) return;
    let csv = '';
    table.querySelectorAll('tr').forEach(row => {
        const cells = row.querySelectorAll('td, th');
        const rowData = Array.from(cells).map(cell => {
            let text = cell.textContent.replace(/"/g,'""').trim();
            // Strip currency formatting for Excel compatibility
            if (/^-?\$[\d,]+$/.test(text) || /^-?[\d,]+$/.test(text)) {
                text = text.replace(/\$/g,'').replace(/,/g,'');
            }
            return `"${text}"`;
        }).join(',');
        csv += rowData + '\n';
    });
    const names = { balance: 'BalanceSheet', income: 'IncomeStatement', cashflow: 'CashFlow' };
    downloadFile('\uFEFF' + csv, `raffles_${names[currentReportType]}_${getTodayStr()}.csv`, 'text/csv;charset=utf-8;');
    showToast('报表导出成功');
}

// ==========================================
// Export
// ==========================================
function exportTableToCSV(tableId, filename) {
    const table = document.getElementById(tableId);
    if (!table) return;
    let csv = '';
    table.querySelectorAll('tr').forEach(row => {
        const cells = row.querySelectorAll('td, th');
        const rowData = Array.from(cells).map(cell => `"${cell.textContent.replace(/"/g,'""').replace(/\$/g,'').replace(/,/g,'').trim()}"`).join(',');
        csv += rowData + '\n';
    });
    downloadFile('\uFEFF' + csv, filename, 'text/csv;charset=utf-8;');
    showToast('已导出: ' + filename);
}

// ==========================================
// Navigation & Init
// ==========================================
function renderAll() {
    renderSettings();
    renderDashboard();
    renderFinancial();
    renderOccupancy();
    renderStaff();
}

function showPage(pageName) {
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    document.getElementById('page-' + pageName).classList.remove('hidden');
    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
    document.querySelector(`[data-page="${pageName}"]`).classList.add('active');
    
    const titles = {
        dashboard: 'Dashboard', financial: 'Financial',
        occupancy: 'Occupancy', staff: 'Staff',
        reports: 'Reports', settings: 'Settings'
    };
    document.getElementById('pageTitle').textContent = titles[pageName];
    
    if (pageName === 'dashboard') setTimeout(() => renderDashboard(), 10);
    else if (pageName === 'financial') setTimeout(() => renderFinancial(), 10);
    else if (pageName === 'occupancy') setTimeout(() => renderOccupancy(), 10);
    else if (pageName === 'staff') setTimeout(() => renderStaff(), 10);
    else if (pageName === 'settings') setTimeout(() => renderSettings(), 10);
}

function refreshData() {
    renderAll();
    document.getElementById('lastSync').textContent = new Date().toLocaleTimeString();
    showToast('数据已刷新');
}

function init() {
    loadData();
    
    document.getElementById('currentDate').textContent = new Date().toLocaleDateString('zh-CN', {
        year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
    });
    document.getElementById('attendanceDate').value = getTodayStr();
    
    renderAll();
    
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            showPage(link.dataset.page);
        });
    });
}

window.addEventListener('DOMContentLoaded', init);
