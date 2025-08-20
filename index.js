// Budget Tracker JavaScript

// Initial data
const transactions = [
  { id: "1", description: "Salary", amount: 3500, category: "Income", date: "2024-01-15", type: "income" },
  { id: "2", description: "Groceries", amount: -120, category: "Food", date: "2024-01-14", type: "expense" },
  { id: "3", description: "Gas", amount: -45, category: "Transportation", date: "2024-01-13", type: "expense" },
  { id: "4", description: "Coffee", amount: -8, category: "Food", date: "2024-01-12", type: "expense" },
]

const budgets = [
  { category: "Food", budgeted: 400, spent: 128 },
  { category: "Transportation", budgeted: 200, spent: 45 },
  { category: "Entertainment", budgeted: 150, spent: 0 },
  { category: "Utilities", budgeted: 300, spent: 0 },
]

let currentTransactionType = "expense"

// DOM Elements
const tabButtons = document.querySelectorAll(".tab-button")
const tabContents = document.querySelectorAll(".tab-content")
const transactionsList = document.getElementById("transactionsList")
const budgetsList = document.getElementById("budgetsList")
const transactionForm = document.getElementById("transactionForm")
const typeButtons = document.querySelectorAll(".type-button")
const totalBalanceElement = document.getElementById("totalBalance")

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
  setupTabs()
  setupTransactionForm()
  renderTransactions()
  renderBudgets()
  updateOverview()
})

// Tab functionality
function setupTabs() {
  tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const tabName = button.getAttribute("data-tab")
      switchTab(tabName)
    })
  })
}

function switchTab(tabName) {
  // Update tab buttons
  tabButtons.forEach((btn) => btn.classList.remove("active"))
  document.querySelector(`[data-tab="${tabName}"]`).classList.add("active")

  // Update tab content
  tabContents.forEach((content) => content.classList.remove("active"))
  document.getElementById(tabName).classList.add("active")
}

// Transaction form setup
function setupTransactionForm() {
  // Type button functionality
  typeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const type = button.getAttribute("data-type")
      currentTransactionType = type

      typeButtons.forEach((btn) => btn.classList.remove("active"))
      button.classList.add("active")
    })
  })

  // Form submission
  transactionForm.addEventListener("submit", (e) => {
    e.preventDefault()
    addTransaction()
  })
}

// Add new transaction
function addTransaction() {
  const description = document.getElementById("description").value
  const amount = Number.parseFloat(document.getElementById("amount").value)
  const category = document.getElementById("category").value

  if (!description || !amount || !category) {
    alert("Please fill in all fields")
    return
  }

  const transaction = {
    id: Date.now().toString(),
    description: description,
    amount: currentTransactionType === "expense" ? -Math.abs(amount) : Math.abs(amount),
    category: category,
    date: new Date().toISOString().split("T")[0],
    type: currentTransactionType,
  }

  transactions.unshift(transaction)

  // Update budgets if it's an expense
  if (currentTransactionType === "expense") {
    updateBudgetSpending(category, Math.abs(amount))
  }

  // Clear form
  transactionForm.reset()
  typeButtons.forEach((btn) => btn.classList.remove("active"))
  document.querySelector('[data-type="expense"]').classList.add("active")
  currentTransactionType = "expense"

  // Re-render
  renderTransactions()
  renderBudgets()
  updateOverview()

  // Switch to transactions tab
  switchTab("transactions")
}

// Update budget spending
function updateBudgetSpending(category, amount) {
  const budget = budgets.find((b) => b.category.toLowerCase() === category.toLowerCase())
  if (budget) {
    budget.spent += amount
  }
}

// Delete transaction
function deleteTransaction(id) {
  if (confirm("Are you sure you want to delete this transaction?")) {
    const transactionIndex = transactions.findIndex((t) => t.id === id)
    if (transactionIndex !== -1) {
      const transaction = transactions[transactionIndex]

      // Update budget spending if it was an expense
      if (transaction.type === "expense") {
        updateBudgetSpending(transaction.category, -Math.abs(transaction.amount))
      }

      transactions.splice(transactionIndex, 1)
      renderTransactions()
      renderBudgets()
      updateOverview()
    }
  }
}

// Edit transaction
function editTransaction(id) {
  const transaction = transactions.find((t) => t.id === id)
  if (!transaction) return

  const newDescription = prompt("Edit description:", transaction.description)
  if (newDescription === null) return

  const newAmount = prompt("Edit amount:", Math.abs(transaction.amount))
  if (newAmount === null) return

  const newCategory = prompt("Edit category:", transaction.category)
  if (newCategory === null) return

  // Update budget spending
  if (transaction.type === "expense") {
    updateBudgetSpending(transaction.category, -Math.abs(transaction.amount))
    updateBudgetSpending(newCategory, Number.parseFloat(newAmount))
  }

  // Update transaction
  transaction.description = newDescription
  transaction.amount =
    transaction.type === "expense" ? -Math.abs(Number.parseFloat(newAmount)) : Math.abs(Number.parseFloat(newAmount))
  transaction.category = newCategory

  renderTransactions()
  renderBudgets()
  updateOverview()
}

// Render transactions
function renderTransactions() {
  transactionsList.innerHTML = ""

  transactions.forEach((transaction) => {
    const transactionElement = document.createElement("div")
    transactionElement.className = "transaction-item"

    const isIncome = transaction.type === "income"
    const icon = isIncome ? "📈" : "📉"
    const amountClass = isIncome ? "income" : "expense"
    const amountText = isIncome
      ? `+$${Math.abs(transaction.amount).toFixed(2)}`
      : `$${Math.abs(transaction.amount).toFixed(2)}`

    transactionElement.innerHTML = `
            <div class="transaction-info">
                <div class="transaction-icon ${amountClass}">
                    ${icon}
                </div>
                <div class="transaction-details">
                    <h3>${transaction.description}</h3>
                    <div class="transaction-meta">${transaction.category} • ${transaction.date}</div>
                </div>
            </div>
            <div class="transaction-actions">
                <div class="transaction-amount ${amountClass}">
                    ${amountText}
                </div>
                <div class="action-buttons">
                    <button class="edit-btn" onclick="editTransaction('${transaction.id}')">✏️</button>
                    <button class="delete-btn" onclick="deleteTransaction('${transaction.id}')">🗑️</button>
                </div>
            </div>
        `

    transactionsList.appendChild(transactionElement)
  })
}

// Add budget
function addBudget() {
  const category = prompt("Enter budget category:")
  if (!category) return

  const amount = prompt("Enter budget amount:")
  if (!amount || isNaN(Number.parseFloat(amount))) return

  const existingBudget = budgets.find((b) => b.category.toLowerCase() === category.toLowerCase())
  if (existingBudget) {
    alert("Budget category already exists!")
    return
  }

  budgets.push({
    category: category,
    budgeted: Number.parseFloat(amount),
    spent: 0,
  })

  renderBudgets()
}

// Edit budget
function editBudget(category) {
  const budget = budgets.find((b) => b.category === category)
  if (!budget) return

  const newCategory = prompt("Edit category name:", budget.category)
  if (newCategory === null) return

  const newAmount = prompt("Edit budget amount:", budget.budgeted)
  if (newAmount === null) return

  budget.category = newCategory
  budget.budgeted = Number.parseFloat(newAmount)

  renderBudgets()
}

// Delete budget
function deleteBudget(category) {
  if (confirm(`Are you sure you want to delete the ${category} budget?`)) {
    const budgetIndex = budgets.findIndex((b) => b.category === category)
    if (budgetIndex !== -1) {
      budgets.splice(budgetIndex, 1)
      renderBudgets()
    }
  }
}

// Render budgets
function renderBudgets() {
  budgetsList.innerHTML = ""

  const addBudgetElement = document.createElement("div")
  addBudgetElement.className = "add-budget-item"
  addBudgetElement.innerHTML = `
    <button class="add-budget-btn" onclick="addBudget()">
      <span>➕</span>
      <span>Add New Budget Category</span>
    </button>
  `
  budgetsList.appendChild(addBudgetElement)

  budgets.forEach((budget) => {
    const percentage = (budget.spent / budget.budgeted) * 100
    const remaining = budget.budgeted - budget.spent

    let statusClass = "on-track"
    let statusText = "On Track"
    let progressClass = ""

    if (percentage > 90) {
      statusClass = "over"
      statusText = "Over Budget"
      progressClass = "danger"
    } else if (percentage > 70) {
      statusClass = "close"
      statusText = "Close to Limit"
      progressClass = "warning"
    }

    const budgetElement = document.createElement("div")
    budgetElement.className = "budget-item"

    budgetElement.innerHTML = `
            <div class="budget-header">
                <div class="budget-category">
                    <span>🎯</span>
                    <span>${budget.category}</span>
                </div>
                <div class="budget-amounts">
                    <div class="budget-spent">$${budget.spent} / $${budget.budgeted}</div>
                    <div class="budget-remaining">$${remaining.toFixed(2)} remaining</div>
                </div>
                <div class="budget-actions">
                    <button class="edit-btn" onclick="editBudget('${budget.category}')">✏️</button>
                    <button class="delete-btn" onclick="deleteBudget('${budget.category}')">🗑️</button>
                </div>
            </div>
            <div class="progress-bar">
                <div class="progress-fill ${progressClass}" style="width: ${Math.min(percentage, 100)}%"></div>
            </div>
            <div class="budget-footer">
                <span class="budget-percentage">${percentage.toFixed(1)}% used</span>
                <span class="budget-status ${statusClass}">${statusText}</span>
            </div>
        `

    budgetsList.appendChild(budgetElement)
  })
}

// Update overview cards
function updateOverview() {
  const totalBalance = transactions.reduce((sum, t) => sum + t.amount, 0)
  const monthlyIncome = transactions.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0)
  const monthlyExpenses = Math.abs(
    transactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0),
  )

  // Update total balance
  const balanceElement = document.querySelector(".balance-amount")
  balanceElement.textContent = `$${totalBalance.toFixed(2)}`
  balanceElement.className = `balance-amount ${totalBalance >= 0 ? "" : "negative"}`

  // Update income
  document.querySelector(".income-amount").textContent = `$${monthlyIncome.toFixed(2)}`

  // Update expenses
  document.querySelector(".expense-amount").textContent = `$${monthlyExpenses.toFixed(2)}`
}
