import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import './App.css';
import { api } from './services/api';
import { userApi } from './services/userApi';
import type { CreateUserPayload, User } from './services/userApi';

interface HealthResponse {
  status: string;
  timestamp: string;
}

function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [payload, setPayload] = useState<CreateUserPayload>({
    username: '',
    email: '',
  });

  const isFormValid = useMemo(() => {
    return payload.username.trim().length > 0 && payload.email.trim().length > 0;
  }, [payload.email, payload.username]);

  const loadData = async () => {
    setLoading(true);
    setError('');

    try {
      const [healthResponse, usersResponse] = await Promise.all([
        api.get<HealthResponse>('/health'),
        userApi.getAllUser(),
      ]);

      setHealth(healthResponse);
      setUsers(usersResponse);
    } catch (err) {
      const fallbackMessage = 'Khong the ket noi backend. Kiem tra backend va config API.';
      const message = err && typeof err === 'object' && 'message' in err
        ? String(err.message)
        : fallbackMessage;

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleCreateUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isFormValid) {
      return;
    }

    try {
      const created = await userApi.createUser(payload);
      setUsers((prev) => [...prev, created]);
      setPayload({ username: '', email: '' });
      setError('');
    } catch (err) {
      const message = err && typeof err === 'object' && 'message' in err
        ? String(err.message)
        : 'Tao user that bai.';
      setError(message);
    }
  };

  return (
    <main className="app-container">
      <h1>KLTN Basic API Check</h1>

      <section className="card">
        <h2>Backend Health</h2>
        {loading && <p>Dang tai du lieu...</p>}
        {!loading && health && <p>Status: {health.status} | Time: {health.timestamp}</p>}
        {!loading && !health && <p>Chua nhan duoc health response.</p>}
        <button type="button" onClick={() => void loadData()}>Tai lai</button>
      </section>

      <section className="card">
        <h2>User API</h2>
        <form onSubmit={handleCreateUser} className="form-row">
          <input
            value={payload.username}
            placeholder="username"
            onChange={(event) => setPayload((prev) => ({ ...prev, username: event.target.value }))}
          />
          <input
            value={payload.email}
            placeholder="email"
            onChange={(event) => setPayload((prev) => ({ ...prev, email: event.target.value }))}
          />
          <button type="submit" disabled={!isFormValid}>Them user</button>
        </form>

        <ul>
          {users.map((user) => (
            <li key={user.id}>
              #{user.id} - {user.username} ({user.email})
            </li>
          ))}
        </ul>
      </section>

      {error && <p className="error">Loi: {error}</p>}
    </main>
  );
}

export default App;
