import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
import { AuthContext } from '../context/AuthContext.jsx';
import LoginPage from '../pages/LoginPage.jsx';

function renderLoginPage(authOverrides = {}) {
  const value = {
    user: null,
    token: null,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    ...authOverrides,
  };
  return {
    ...value,
    ...render(
      <MemoryRouter>
        <AuthContext.Provider value={value}>
          <LoginPage />
        </AuthContext.Provider>
      </MemoryRouter>
    ),
  };
}

describe('LoginPage', () => {
  test('shows inline validation errors for bad email and empty password without submitting', async () => {
    const user = userEvent.setup();
    const { login } = renderLoginPage();

    await user.type(screen.getByLabelText(/email/i), 'bad-email');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(screen.getByText(/valid email/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  test('validates register mode fields and toggles password visibility', async () => {
    const user = userEvent.setup();
    const { register } = renderLoginPage();

    await user.click(screen.getByRole('button', { name: /create account/i }));

    const passwordInput = screen.getByLabelText(/^password$/i);
    expect(passwordInput).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(passwordInput, 'short');
    await user.click(screen.getByRole('button', { name: /register/i }));

    expect(screen.getByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/at least 8 characters/i)).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });

  test('calls login when valid email and password are submitted', async () => {
    const user = userEvent.setup();
    const login = vi.fn().mockResolvedValue({});
    renderLoginPage({ login });

    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(login).toHaveBeenCalledWith({
      email: 'alice@example.com',
      password: 'password123',
    });
  });
});
