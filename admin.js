const {
  getUsers,
  setUsers,
  getPayslips,
  setPayslips,
  formatCurrency,
  formatMonth,
  createDownloadLink,
} = window.payrollStorage;

const elements = {
  userForm: document.querySelector("#user-form"),
  userId: document.querySelector("#user-id"),
  userName: document.querySelector("#user-name"),
  userList: document.querySelector("#user-list"),
  payslipForm: document.querySelector("#payslip-form"),
  payslipUser: document.querySelector("#payslip-user"),
  payslipYear: document.querySelector("#payslip-year"),
  payslipMonth: document.querySelector("#payslip-month"),
  payslipAmount: document.querySelector("#payslip-amount"),
  payslipFile: document.querySelector("#payslip-file"),
  payslipList: document.querySelector("#payslip-list"),
  notice: document.querySelector("#notice"),
};

const showNotice = (message, type = "") => {
  elements.notice.textContent = message;
  elements.notice.className = `notice ${type}`.trim();
};

const clearNotice = () => {
  elements.notice.textContent = "";
  elements.notice.className = "notice";
};

const renderUsers = () => {
  const users = getUsers();
  elements.userList.innerHTML = "";
  elements.payslipUser.innerHTML = "<option value=\"\">请选择员工</option>";

  if (users.length === 0) {
    elements.userList.innerHTML = "<p class=\"empty\">暂无用户，请先新增。</p>";
    return;
  }

  users.forEach((user) => {
    const row = document.createElement("div");
    row.className = "inline-actions";
    row.innerHTML = `
      <span class="pill">${user.id}</span>
      <span>${user.name}</span>
      <button class="danger" data-id="${user.id}">删除</button>
    `;
    row.querySelector("button").addEventListener("click", () => deleteUser(user.id));
    elements.userList.appendChild(row);

    const option = document.createElement("option");
    option.value = user.id;
    option.textContent = `${user.name}（${user.id}）`;
    elements.payslipUser.appendChild(option);
  });
};

const renderPayslips = () => {
  const payslips = getPayslips();
  if (payslips.length === 0) {
    elements.payslipList.innerHTML = "<tr><td colspan=\"6\" class=\"empty\">暂无工资条记录。</td></tr>";
    return;
  }

  const users = getUsers();
  const userMap = new Map(users.map((user) => [user.id, user.name]));

  elements.payslipList.innerHTML = payslips
    .map((payslip) => {
      const name = userMap.get(payslip.userId) ?? "未知用户";
      return `
        <tr>
          <td>${name}</td>
          <td>${payslip.userId}</td>
          <td>${formatMonth(payslip.year, payslip.month)}</td>
          <td>${formatCurrency(payslip.amount)}</td>
          <td>${createDownloadLink(payslip)}</td>
          <td>
            <button class="danger" data-id="${payslip.id}">删除</button>
          </td>
        </tr>
      `;
    })
    .join("");

  elements.payslipList.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", (event) => {
      const { id } = event.currentTarget.dataset;
      deletePayslip(id);
    });
  });
};

const deleteUser = (id) => {
  const users = getUsers().filter((user) => user.id !== id);
  const payslips = getPayslips().filter((payslip) => payslip.userId !== id);
  setUsers(users);
  setPayslips(payslips);
  renderUsers();
  renderPayslips();
  showNotice("已删除用户及其工资条。", "success");
};

const deletePayslip = (id) => {
  const payslips = getPayslips().filter((payslip) => payslip.id !== id);
  setPayslips(payslips);
  renderPayslips();
  showNotice("已删除工资条记录。", "success");
};

const handleAddUser = (event) => {
  event.preventDefault();
  clearNotice();
  const id = elements.userId.value.trim();
  const name = elements.userName.value.trim();

  if (!id || !name) {
    showNotice("请填写员工编号和姓名。", "error");
    return;
  }

  const users = getUsers();
  if (users.some((user) => user.id === id)) {
    showNotice("该员工编号已存在。", "error");
    return;
  }

  users.push({ id, name });
  setUsers(users);
  elements.userForm.reset();
  renderUsers();
  showNotice("用户已新增。", "success");
};

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

const handleAddPayslip = async (event) => {
  event.preventDefault();
  clearNotice();

  const userId = elements.payslipUser.value;
  const year = Number(elements.payslipYear.value);
  const month = Number(elements.payslipMonth.value);
  const amount = Number(elements.payslipAmount.value);
  const file = elements.payslipFile.files[0];

  if (!userId || !year || !month || !amount) {
    showNotice("请完整填写工资条信息。", "error");
    return;
  }

  const payslips = getPayslips();
  const exists = payslips.some(
    (payslip) => payslip.userId === userId && payslip.year === year && payslip.month === month,
  );
  if (exists) {
    showNotice("该员工该月份的工资条已存在。", "error");
    return;
  }

  let dataUrl = "";
  let filename = "";
  if (file) {
    filename = file.name;
    try {
      dataUrl = await readFileAsDataUrl(file);
    } catch (error) {
      console.error(error);
      showNotice("文件读取失败，请重试。", "error");
      return;
    }
  }

  payslips.push({
    id: crypto.randomUUID(),
    userId,
    year,
    month,
    amount,
    filename,
    dataUrl,
    uploadedAt: new Date().toISOString(),
  });

  setPayslips(payslips);
  elements.payslipForm.reset();
  renderPayslips();
  showNotice("工资条已上传。", "success");
};

const init = () => {
  renderUsers();
  renderPayslips();
  elements.userForm.addEventListener("submit", handleAddUser);
  elements.payslipForm.addEventListener("submit", handleAddPayslip);
};

init();
