const STORAGE_KEYS = {
  users: "payroll_users",
  payslips: "payroll_payslips",
};

const defaultData = {
  users: [],
  payslips: [],
};

const loadData = (key) => {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return defaultData[key] ?? [];
    }
    return JSON.parse(raw);
  } catch (error) {
    console.error("读取本地存储失败", error);
    return defaultData[key] ?? [];
  }
};

const saveData = (key, value) => {
  window.localStorage.setItem(key, JSON.stringify(value));
};

const getUsers = () => loadData(STORAGE_KEYS.users);
const setUsers = (users) => saveData(STORAGE_KEYS.users, users);
const getPayslips = () => loadData(STORAGE_KEYS.payslips);
const setPayslips = (payslips) => saveData(STORAGE_KEYS.payslips, payslips);

const formatCurrency = (amount) => {
  if (Number.isNaN(amount)) {
    return "-";
  }
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    minimumFractionDigits: 2,
  }).format(amount);
};

const formatMonth = (year, month) => `${year}年${String(month).padStart(2, "0")}月`;

const createDownloadLink = (payslip) => {
  if (!payslip.dataUrl) {
    return "无文件";
  }
  return `<a href="${payslip.dataUrl}" download="${payslip.filename}">下载</a>`;
};

window.payrollStorage = {
  getUsers,
  setUsers,
  getPayslips,
  setPayslips,
  formatCurrency,
  formatMonth,
  createDownloadLink,
};
