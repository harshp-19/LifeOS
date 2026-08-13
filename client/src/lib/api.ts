const API_URL = "http://localhost:5000/api";

export async function registerUser(name: string, email: string, password: string) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Registration failed");
  return data;
}

export async function loginUser(email: string, password: string) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Login failed");
  return data;
}

export async function getReminders(token: string) {
  const res = await fetch(`${API_URL}/reminders`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch reminders");
  return data.reminders;
}

export async function createReminder(token: string, reminder: any) {
  const res = await fetch(`${API_URL}/reminders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(reminder),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to create reminder");
  return data.reminder;
}

export async function markReminderDone(token: string, id: string) {
  const res = await fetch(`${API_URL}/reminders/${id}/done`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to update reminder");
  return data.reminder;
}

export async function deleteReminder(token: string, id: string) {
  const res = await fetch(`${API_URL}/reminders/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to delete reminder");
  return data;
}

export async function getTransactions(token: string) {
  const res = await fetch(`${API_URL}/transactions`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch transactions");
  return data.transactions;
}

export async function createTransaction(token: string, transaction: any) {
  const res = await fetch(`${API_URL}/transactions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(transaction),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to create transaction");
  return data.transaction;
}

export async function deleteTransaction(token: string, id: string) {
  const res = await fetch(`${API_URL}/transactions/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to delete transaction");
  return data;
}

export async function getSummary(token: string) {
  const res = await fetch(`${API_URL}/transactions/summary`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch summary");
  return data;
}

export async function getBudgets(token: string) {
  const res = await fetch(`${API_URL}/budgets`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch budgets");
  return data.budgets;
}

export async function setBudget(token: string, category: string, limit: number) {
  const res = await fetch(`${API_URL}/budgets`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ category, limit }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to set budget");
  return data.budget;
}

export async function deleteBudget(token: string, id: string) {
  const res = await fetch(`${API_URL}/budgets/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to delete budget");
  return data;
}

export async function getGroceries(token: string) {
  const res = await fetch(`${API_URL}/groceries`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch groceries");
  return data.items;
}

export async function createGroceryItem(token: string, item: any) {
  const res = await fetch(`${API_URL}/groceries`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(item),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to create item");
  return data.item;
}

export async function toggleGroceryItem(token: string, id: string) {
  const res = await fetch(`${API_URL}/groceries/${id}/toggle`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to update item");
  return data.item;
}

export async function deleteGroceryItem(token: string, id: string) {
  const res = await fetch(`${API_URL}/groceries/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to delete item");
  return data;
}