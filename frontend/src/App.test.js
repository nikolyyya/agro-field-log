import { render, screen } from '@testing-library/react';
import App from './App';

test('shows the login form before authentication', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Вход в систему' })).toBeInTheDocument();
  expect(screen.getByLabelText('Логин:')).toBeInTheDocument();
  expect(screen.getByLabelText('Пароль:')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Войти' })).toBeInTheDocument();
});
