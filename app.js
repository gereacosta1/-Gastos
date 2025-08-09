 document.addEventListener('DOMContentLoaded', function() {
            const incomeElement = document.getElementById('income');
            const balanceElement = document.getElementById('balance');
            const dailyLimitElement = document.getElementById('daily-limit');
            const incomeAmountInput = document.getElementById('income-amount');
            const setIncomeButton = document.getElementById('set-income');
            const expenseAmountInput = document.getElementById('expense-amount');
            const expenseDescriptionInput = document.getElementById('expense-description');
            const addExpenseButton = document.getElementById('add-expense');
            const expensesList = document.getElementById('expenses-list');
            const goalDescriptionInput = document.getElementById('goal-description');
            const goalAmountInput = document.getElementById('goal-amount');
            const addGoalButton = document.getElementById('add-goal');
            const goalsList = document.getElementById('goals-list');

            let income = parseFloat(localStorage.getItem('income')) || 0;
            let balance = parseFloat(localStorage.getItem('balance')) || income;
            let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
            let goals = JSON.parse(localStorage.getItem('goals')) || [];

            incomeElement.textContent = income;
            balanceElement.textContent = balance;
            updateDailyLimit();

            function updateDailyLimit() {
                const totalGoalsAmount = goals.reduce((sum, goal) => sum + goal.amount, 0);
                const remainingBalance = balance - totalGoalsAmount;
                const dailyLimit = remainingBalance / 30; // Simple monthly calculation
                dailyLimitElement.textContent = dailyLimit.toFixed(2);
            }

            function renderExpenses() {
                expensesList.innerHTML = '';
                expenses.forEach((expense, index) => {
                    const expenseItem = document.createElement('div');
                    expenseItem.className = 'expense-item';
                    expenseItem.innerHTML = `
                        <div>
                            <span>${expense.description} - $${expense.amount}</span>
                            <span>${new Date(expense.date).toLocaleString()}</span>
                        </div>
                        <div class="actions">
                            <button onclick="editExpense(${index})">Editar</button>
                            <button onclick="deleteExpense(${index})">Borrar</button>
                        </div>
                    `;
                    expensesList.appendChild(expenseItem);
                });
            }

            function renderGoals() {
                goalsList.innerHTML = '';
                goals.forEach((goal, index) => {
                    const goalItem = document.createElement('div');
                    goalItem.className = 'goal-item';
                    goalItem.innerHTML = `
                        <div>
                            <span>${goal.description} - $${goal.amount}</span>
                        </div>
                        <div class="actions">
                            <button onclick="editGoal(${index})">Editar</button>
                            <button onclick="deleteGoal(${index})">Borrar</button>
                        </div>
                    `;
                    goalsList.appendChild(goalItem);
                });
                updateDailyLimit();
            }

            setIncomeButton.addEventListener('click', function() {
                const newIncome = parseFloat(incomeAmountInput.value);

                if (isNaN(newIncome) || newIncome <= 0) {
                    alert('Por favor, ingrese un monto válido para los ingresos.');
                    return;
                }

                income = newIncome;
                balance = newIncome;
                incomeElement.textContent = income;
                balanceElement.textContent = balance;

                localStorage.setItem('income', income);
                localStorage.setItem('balance', balance);

                incomeAmountInput.value = '';
                updateDailyLimit();
            });

            addExpenseButton.addEventListener('click', function() {
                const amount = parseFloat(expenseAmountInput.value);
                const description = expenseDescriptionInput.value;

                if (isNaN(amount) || amount <= 0) {
                    alert('Por favor, ingrese un monto válido.');
                    return;
                }

                if (amount > balance) {
                    alert('No tiene suficiente balance para este gasto.');
                    return;
                }

                balance -= amount;
                balanceElement.textContent = balance;
                localStorage.setItem('balance', balance);

                const expense = {
                    amount,
                    description,
                    date: new Date().toISOString()
                };

                expenses.push(expense);
                localStorage.setItem('expenses', JSON.stringify(expenses));

                expenseAmountInput.value = '';
                expenseDescriptionInput.value = '';

                renderExpenses();
                updateDailyLimit();
            });

            addGoalButton.addEventListener('click', function() {
                const description = goalDescriptionInput.value;
                const amount = parseFloat(goalAmountInput.value);

                if (!description || isNaN(amount) || amount <= 0) {
                    alert('Por favor, ingrese una descripción y un monto válido.');
                    return;
                }

                const goal = {
                    description,
                    amount
                };

                goals.push(goal);
                localStorage.setItem('goals', JSON.stringify(goals));

                goalDescriptionInput.value = '';
                goalAmountInput.value = '';

                renderGoals();
            });

            window.editExpense = function(index) {
                const newAmount = prompt('Ingrese el nuevo monto:', expenses[index].amount);
                const newDescription = prompt('Ingrese la nueva descripción:', expenses[index].description);

                if (newAmount && newDescription) {
                    const oldAmount = expenses[index].amount;
                    balance += oldAmount;
                    balance -= parseFloat(newAmount);

                    expenses[index] = {
                        amount: parseFloat(newAmount),
                        description: newDescription,
                        date: expenses[index].date
                    };

                    localStorage.setItem('balance', balance);
                    localStorage.setItem('expenses', JSON.stringify(expenses));

                    balanceElement.textContent = balance;
                    renderExpenses();
                    updateDailyLimit();
                }
            };

            window.deleteExpense = function(index) {
                balance += expenses[index].amount;
                expenses.splice(index, 1);

                localStorage.setItem('balance', balance);
                localStorage.setItem('expenses', JSON.stringify(expenses));

                balanceElement.textContent = balance;
                renderExpenses();
                updateDailyLimit();
            };

            window.editGoal = function(index) {
                const newDescription = prompt('Ingrese la nueva descripción:', goals[index].description);
                const newAmount = prompt('Ingrese el nuevo monto:', goals[index].amount);

                if (newDescription && newAmount) {
                    goals[index] = {
                        description: newDescription,
                        amount: parseFloat(newAmount)
                    };

                    localStorage.setItem('goals', JSON.stringify(goals));
                    renderGoals();
                }
            };

            window.deleteGoal = function(index) {
                goals.splice(index, 1);

                localStorage.setItem('goals', JSON.stringify(goals));
                renderGoals();
            };

            renderExpenses();
            renderGoals();
        });