const {
  getUsers,
  getPayslips,
  formatCurrency,
  formatMonth,
  createDownloadLink,
} = window.payrollStorage;

const elements = {
  userSelect: document.querySelector("#query-user"),
  queryButton: document.querySelector("#query-button"),
  resultNotice: document.querySelector("#result-notice"),
  payslipList: document.querySelector("#payslip-results"),
  summary: document.querySelector("#summary"),
};

const showNotice = (message, type = "") => {
  elements.resultNotice.textContent = message;
  elements.resultNotice.className = `notice ${type}`.trim();
};

const renderUserOptions = () => {
  const users = getUsers();
  elements.userSelect.innerHTML = "<option value=\"\">请选择您的账号</option>";
  users.forEach((user) => {
    const option = document.createElement("option");
    option.value = user.id;
    option.textContent = `${user.name}（${user.id}）`;
    elements.userSelect.appendChild(option);
  });
};

const groupByYear = (payslips) => {
  return payslips.reduce((acc, payslip) => {
    const yearKey = String(payslip.year);
    acc[yearKey] = (acc[yearKey] || 0) + payslip.amount;
    return acc;
  }, {});
};

const renderPayslips = (payslips) => {
  if (payslips.length === 0) {
    elements.payslipList.innerHTML = "<tr><td colspan=\"5\" class=\"empty\">暂无工资条记录。</td></tr>";
    elements.summary.innerHTML = "<p class=\"empty\">暂无年度统计。</p>";
    return;
  }

  elements.payslipList.innerHTML = payslips
    .map(
      (payslip) => `
      <tr>
        <td>${formatMonth(payslip.year, payslip.month)}</td>
        <td>${formatCurrency(payslip.amount)}</td>
        <td>${payslip.filename || "-"}</td>
        <td>${createDownloadLink(payslip)}</td>
        <td>${new Date(payslip.uploadedAt).toLocaleDateString("zh-CN")}</td>
      </tr>
    `,
    )
    .join("");

  const totals = groupByYear(payslips);
  elements.summary.innerHTML = Object.entries(totals)
    .map(
      ([year, total]) => `
      <div class="summary-card">
        <h3>${year} 年累计</h3>
        <strong>${formatCurrency(total)}</strong>
      </div>
    `,
    )
    .join("");
};

const handleQuery = () => {
  const userId = elements.userSelect.value;
  if (!userId) {
    showNotice("请选择账号后查询。", "error");
    return;
  }

  const payslips = getPayslips()
    .filter((payslip) => payslip.userId === userId)
    .sort((a, b) => (a.year === b.year ? a.month - b.month : a.year - b.year));

  showNotice(`共找到 ${payslips.length} 条工资条记录。`, "success");
  renderPayslips(payslips);
};

const init = () => {
  renderUserOptions();
  elements.queryButton.addEventListener("click", handleQuery);
};

init();
