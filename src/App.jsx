import { useState, useEffect } from "react";
import { nanoid } from "nanoid";
import "./App.css";

const STORAGE_KEY = "contacts_hm4_9";

export default function App() {
  // Ініціалізація стану з localStorage
  const [contacts, setContacts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Стан полів форми
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  // ID контакту, який зараз редагується (null — режим додавання)
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("");

  // Синхронізація з localStorage при кожній зміні списку контактів
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
  }, [contacts]);

  const resetForm = () => {
    setFirstName("");
    setLastName("");
    setPhone("");
    setEmail("");
    setEditingId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();

    if (!trimmedFirst || !trimmedLast || !trimmedPhone || !trimmedEmail) {
      return;
    }

    if (editingId) {
      // Оновлення існуючого контакту
      setContacts((prev) =>
        prev.map((contact) =>
          contact.id === editingId
            ? {
                ...contact,
                firstName: trimmedFirst,
                lastName: trimmedLast,
                phone: trimmedPhone,
                email: trimmedEmail,
              }
            : contact
        )
      );
    } else {
      // Додавання нового контакту
      const newContact = {
        id: nanoid(),
        firstName: trimmedFirst,
        lastName: trimmedLast,
        phone: trimmedPhone,
        email: trimmedEmail,
      };
      setContacts((prev) => [newContact, ...prev]);
    }

    resetForm();
  };

  const handleEdit = (contact) => {
    setEditingId(contact.id);
    setFirstName(contact.firstName);
    setLastName(contact.lastName);
    setPhone(contact.phone);
    setEmail(contact.email);
  };

  const handleDelete = (id) => {
    setContacts((prev) => prev.filter((contact) => contact.id !== id));
    if (editingId === id) {
      resetForm();
    }
  };

  const filteredContacts = contacts.filter((c) => {
    const query = filter.toLowerCase();
    return (
      c.firstName.toLowerCase().includes(query) ||
      c.lastName.toLowerCase().includes(query) ||
      c.phone.includes(query) ||
      c.email.toLowerCase().includes(query)
    );
  });

  return (
    <div className="container">
      <h1>Телефонна книга</h1>

      <form className="contact-form" onSubmit={handleSubmit}>
        <h2>{editingId ? "Редагувати контакт" : "Новий контакт"}</h2>

        <div className="form-grid">
          <input
            type="text"
            placeholder="Ім'я"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Прізвище"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
          <input
            type="tel"
            placeholder="Телефон (+380...)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Електронна адреса"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary">
            {editingId ? "Зберегти зміни" : "Додати контакт"}
          </button>
          {editingId && (
            <button type="button" className="btn-secondary" onClick={resetForm}>
              Скасувати
            </button>
          )}
        </div>
      </form>

      <div className="list-section">
        <div className="list-header">
          <h2>Контакти ({filteredContacts.length})</h2>
          <input
            type="text"
            className="search-input"
            placeholder="Пошук за ім'ям, телефоном, email..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>

        {filteredContacts.length === 0 ? (
          <p className="empty-text">Список контактів порожній.</p>
        ) : (
          <ul className="contact-list">
            {filteredContacts.map((contact) => (
              <li
                key={contact.id}
                className={`contact-card ${
                  editingId === contact.id ? "editing" : ""
                }`}
              >
                <div className="contact-info">
                  <strong>
                    {contact.firstName} {contact.lastName}
                  </strong>
                  <span>📞 {contact.phone}</span>
                  <span>✉️ {contact.email}</span>
                </div>

                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-edit"
                    onClick={() => handleEdit(contact)}
                  >
                    Редагувати
                  </button>
                  <button
                    type="button"
                    className="btn-delete"
                    onClick={() => handleDelete(contact.id)}
                  >
                    Видалити
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
