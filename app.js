/**
 * KINWAT PROJECT OFFICE - CORE LOGIC (Frontend Simulation)
 * This file simulates a backend database using LocalStorage.
 */

// ==========================================
// 1. CONFIGURATION & STATIC DATA
// ==========================================

const SCHOOLS = [
  { id: 'sch001', name: 'Z.P. प्राथमिक शाळा, किनवट' },
  { id: 'sch002', name: 'माध्यमिक विद्यालय, किनवट' },
  { id: 'sch003', name: 'आदर्श वसतिगृह, नांदगाव' },
  { id: 'sch004', name: 'उच्च प्राथमिक शाळा, वडनेर' },
  { id: 'sch005', name: 'शासकीय वसतिगृह, तालुका' },
  { id: 'sch006', name: 'Z.P. प्राथमिक शाळा, साकरी' },
  { id: 'sch007', name: 'संत ज्ञानेश्वर शाळा, तालुका' },
  { id: 'sch008', name: 'कन्या शाळा, शहर' },
  { id: 'sch009', name: 'विद्या विकास मंदिर, ग्रामीण' },
  { id: 'sch010', name: 'नव भारत विद्यालय, पूर्व' },
  { id: 'sch011', name: 'महात्मा गांधी विद्यालय, केंद्र' },
  { id: 'sch012', name: 'सरस्वती विद्या मंदिर, पश्चिम' },
  { id: 'sch013', name: 'जिला परिषद शाळा, उत्तर' },
  { id: 'sch014', name: 'स्वामी विवेकानंद शाळा, दक्षिण' },
  { id: 'sch015', name: 'राजर्षि शाहू विद्यालय, मध्य' }
];

const BAB_CATEGORIES = [
  { id: 'wage',          name: 'वेतन',              color: '#1e3a8a' },
  { id: 'mazdoori',      name: 'मजूरी',             color: '#0d9488' },
  { id: 'vidyut',        name: 'विद्युत',            color: '#8b5cf6' },
  { id: 'pravas',        name: 'प्रवास',             color: '#ec4899' },
  { id: 'karyalay',      name: 'कार्यालयीन खर्च',   color: '#3b82f6' },
  { id: 'sadhansamagri', name: 'साधनसामुग्री',       color: '#10b981' },
  { id: 'contract',      name: 'कंत्राटी सेवा',      color: '#f59e0b' },
  { id: 'other',         name: 'इतर खर्च',           color: '#6b7280' }
];

const STORAGE_KEY = 'kinwat_bills_db';

// ==========================================
// 2. DATABASE INITIALIZATION
// ==========================================

/**
 * Checks if database exists. If not (first visit), seeds it with random data.
 */
function initDatabase() {
  if (!localStorage.getItem(STORAGE_KEY)) {
    console.log("No database found. Seeding mock data...");
    const mockBills = generateMockData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockBills));
  }
}

/**
 * Generates random bills for the current year to make dashboard look populated.
 */
function generateMockData() {
  const bills = [];
  const months = [0, 1]; // Only Jan and Feb for current demo context

  // Generate about 50 random bills
  for (let i = 0; i < 50; i++) {
    const school = SCHOOLS[Math.floor(Math.random() * SCHOOLS.length)];
    const bab = BAB_CATEGORIES[Math.floor(Math.random() * BAB_CATEGORIES.length)];
    const month = months[Math.floor(Math.random() * months.length)];

    bills.push({
      id: `bill_${Date.now()}_${i}`,
      schoolId: school.id,
      schoolName: school.name,
      babId: bab.id,
      babName: bab.name,
      amount: Math.floor(Math.random() * 50000) + 5000, // Random amount between 5k and 55k
      month: month + 1, // 1-12
      year: 2026,
      timestamp: new Date(2026, month, Math.floor(Math.random() * 28) + 1).getTime()
    });
  }

  return bills;
}

// ==========================================
// 3. API FUNCTIONS (Read/Write)
// ==========================================

const DB = {
  getBills: function() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  },

  saveBill: function(billData) {
    const bills = this.getBills();
    const newBill = {
      id: `bill_${Date.now()}`,
      ...billData,
      timestamp: Date.now()
    };
    bills.push(newBill);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bills));
    return newBill;
  },

  clearDatabase: function() {
    localStorage.removeItem(STORAGE_KEY);
    initDatabase(); // Re-seed
    console.log("Database reset.");
  }
};

// ==========================================
// 4. UTILITY HELPERS
// ==========================================

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

function getSchoolNameById(id) {
  const school = SCHOOLS.find(s => s.id === id);
  return school ? school.name : 'Unknown School';
}

/**
 * Returns the assigned school ID for the currently logged-in Head Master / Warden.
 * Returns null if the user is a Project Officer (or no school is assigned).
 */
function getAssignedSchool() {
  const role = localStorage.getItem('kinwat_user_role');
  if (role === 'po') return null; // Project Officer sees all schools
  return localStorage.getItem('kinwat_assigned_school') || null;
}

// ==========================================
// 5. DATA PROCESSING FOR DASHBOARD
// ==========================================

const Analytics = {
  // Get total expenditure for a specific year
  getTotalByYear: function(year) {
    const bills = DB.getBills().filter(b => b.year === year);
    return bills.reduce((sum, b) => sum + b.amount, 0);
  },

  // Get totals grouped by Month
  getMonthlyTrend: function(year) {
    const bills = DB.getBills().filter(b => b.year === year);
    const monthlyData = Array(12).fill(0);

    bills.forEach(bill => {
      monthlyData[bill.month - 1] += bill.amount;
    });

    return monthlyData;
  },

  // Get totals grouped by BAB
  getBabDistribution: function(year) {
    const bills = DB.getBills().filter(b => b.year === year);
    const babData = {};

    BAB_CATEGORIES.forEach(cat => {
      babData[cat.id] = { name: cat.name, total: 0, color: cat.color };
    });

    bills.forEach(bill => {
      if (babData[bill.babId]) {
        babData[bill.babId].total += bill.amount;
      }
    });

    return Object.values(babData);
  },

  // Get totals grouped by School
  getSchoolWiseExpenditure: function(year) {
    const bills = DB.getBills().filter(b => b.year === year);
    const schoolData = {};

    bills.forEach(bill => {
      if (!schoolData[bill.schoolId]) {
        schoolData[bill.schoolId] = {
          id: bill.schoolId,
          name: bill.schoolName,
          total: 0
        };
      }
      schoolData[bill.schoolId].total += bill.amount;
    });

    // Return sorted by total (descending)
    return Object.values(schoolData).sort((a, b) => b.total - a.total);
  },

  // Detailed drill-down for a specific school
  getSchoolDetails: function(schoolId, year) {
    const bills = DB.getBills().filter(b => b.schoolId === schoolId && b.year === year);
    const babBreakdown = {};

    BAB_CATEGORIES.forEach(cat => {
      babBreakdown[cat.id] = { name: cat.name, total: 0, color: cat.color };
    });

    bills.forEach(bill => {
      if (babBreakdown[bill.babId]) {
        babBreakdown[bill.babId].total += bill.amount;
      }
    });

    return {
      schoolName: getSchoolNameById(schoolId),
      total: bills.reduce((sum, b) => sum + b.amount, 0),
      babBreakdown: Object.values(babBreakdown).filter(b => b.total > 0)
    };
  },

  // Get total expenditure for a specific school in a given year
  getSchoolTotalByYear: function(schoolId, year) {
    const bills = DB.getBills().filter(b => b.schoolId === schoolId && b.year === year);
    return bills.reduce((sum, b) => sum + b.amount, 0);
  },

  // Get total number of bills for a specific school in a given month/year
  getSchoolBillCountByMonth: function(schoolId, year, month) {
    return DB.getBills().filter(
      b => b.schoolId === schoolId && b.year === year && b.month === month
    ).length;
  }
};

// Initialize on load
initDatabase();
