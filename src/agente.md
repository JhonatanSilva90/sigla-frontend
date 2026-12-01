---
# 📌 Detailed Business Rules (Role-Based Notifications)

The notification logic MUST follow the rules below.

Notifications must always reflect real backend data (mock initially).
Counts must NEVER be hardcoded.
---

## 🔹 COORDINATOR Role

### 1. Protocolos (Menu Item: "Protocolos")

- Notification count MUST equal the total number of protocolized processes.
- The count must reflect the number of items currently present in the Protocolos list.

Example:
If there are 8 protocolized processes → display:
Protocolos (8)

---

### 2. Licenças (Menu Item: "Licenças")

- Notification count MUST equal the total number of expired licenses.
- A license is considered expired based on its expiration date.

---

### 3. Usuários (Menu Item: "Usuários")

- Add a new column to the Users table:
  "Data de Validade do Cadastro"

- Notification count MUST equal the total number of users whose registration validity date is expired.

A user is considered expired when:
currentDate > dataValidadeCadastro

---

## 🔹 SECRETARY Role

The Secretary role MUST follow EXACTLY the same rules as the Coordinator:

- Protocolos → total protocolized processes
- Licenças → total expired licenses
- Usuários → total expired user registrations

No rule differences between Coordinator and Secretary.

---

## 🔹 ANALYST Role

### 1. Licenças em Análise (NEW Menu Item)

Create a new sidebar menu item:

"Licenças em Análise"

Notification MUST be triggered when:

- A new license is added to the analysis list
- There is any process movement
- A document is published by the Responsible Technician
- Any relevant status update occurs in the process

The count MUST reflect the number of processes with new updates pending analyst review.

---

### 2. Licenças (Menu Item: "Licenças")

- Same rule as Coordinator and Secretary
- Notification count MUST equal total expired licenses

---

## 🔹 RESPONSIBLE TECHNICIAN Role

### Rastreamento (Menu Item: "Rastreamento")

- Notification MUST be triggered whenever there is any movement in a process linked to the technician.
- Movement includes:
  - Status change
  - Publication
  - Administrative update
  - Any new interaction in the process

The count MUST reflect the number of processes with new movements not yet viewed by the technician.

---

# 🔒 Global Rules

- Notifications MUST be role-aware.
- Counts MUST come from backend (mock service initially).
- Badge MUST disappear when user accesses the related page.
- No inline business logic inside JSX.
- No hardcoded numbers.
- All logic must be centralized in service + context layer.
- System must be scalable for new roles and new notification types.
