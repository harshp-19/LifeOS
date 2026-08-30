const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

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

export async function getMedicines(token: string) {
  const res = await fetch(`${API_URL}/medicines`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch medicines");
  return data.medicines;
}

export async function createMedicine(token: string, medicine: any) {
  const res = await fetch(`${API_URL}/medicines`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(medicine),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to create medicine");
  return data.medicine;
}

export async function toggleMedicine(token: string, id: string) {
  const res = await fetch(`${API_URL}/medicines/${id}/toggle`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to update medicine");
  return data.medicine;
}

export async function deleteMedicine(token: string, id: string) {
  const res = await fetch(`${API_URL}/medicines/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to delete medicine");
  return data;
}

export async function getTrips(token: string) {
  const res = await fetch(`${API_URL}/trips`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch trips");
  return data.trips;
}

export async function createTrip(token: string, trip: any) {
  const res = await fetch(`${API_URL}/trips`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(trip),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to create trip");
  return data.trip;
}

export async function deleteTrip(token: string, id: string) {
  const res = await fetch(`${API_URL}/trips/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to delete trip");
  return data;
}

export async function addPackingItem(token: string, tripId: string, name: string) {
  const res = await fetch(`${API_URL}/trips/${tripId}/packing`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to add item");
  return data.item;
}

export async function togglePackingItem(token: string, itemId: string) {
  const res = await fetch(`${API_URL}/trips/packing/${itemId}/toggle`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to update item");
  return data.item;
}

export async function deletePackingItem(token: string, itemId: string) {
  const res = await fetch(`${API_URL}/trips/packing/${itemId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to delete item");
  return data;
}

export async function getChatHistory(token: string) {
  const res = await fetch(`${API_URL}/assistant`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch chat history");
  return data.messages;
}

export async function clearChatHistory(token: string) {
  const res = await fetch(`${API_URL}/assistant`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to clear chat history");
  return data;
}

export async function askAssistant(token: string, message: string) {
  const res = await fetch(`${API_URL}/assistant/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ message }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to get response");
  return data;
}

export async function parseReceipt(token: string, text: string) {
  const res = await fetch(`${API_URL}/assistant/parse-receipt`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ text }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to parse receipt");
  return data.parsed;
}