import { test, expect } from './fixtures';
import { USERS } from '../pages/users';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('TC-01 usuario válido entra a la tienda', async ({ loginPage, inventory }) => {
    await loginPage.login(USERS.standard);
    await inventory.expectLoaded();
  });

  test('TC-02 usuario bloqueado ve un mensaje claro', async ({ loginPage, page }) => {
    await loginPage.login(USERS.lockedOut);
    await loginPage.expectError('Sorry, this user has been locked out.');
    await expect(page).not.toHaveURL(/inventory/);
  });

  // Partición de equivalencia: campo vacío, contraseña errada, usuario inexistente
  const invalidos = [
    { caso: 'TC-03 usuario vacío', user: '', pass: 'secret_sauce', msg: 'Username is required' },
    { caso: 'TC-04 contraseña vacía', user: USERS.standard, pass: '', msg: 'Password is required' },
    { caso: 'TC-05 contraseña incorrecta', user: USERS.standard, pass: 'clave_mala', msg: 'Username and password do not match' },
    { caso: 'TC-06 usuario inexistente', user: 'no_existe', pass: 'secret_sauce', msg: 'Username and password do not match' },
  ];
  for (const { caso, user, pass, msg } of invalidos) {
    test(caso, async ({ loginPage }) => {
      await loginPage.login(user, pass);
      await loginPage.expectError(msg);
    });
  }

  test('TC-07 no se puede entrar a la tienda sin sesión', async ({ page, loginPage }) => {
    await page.goto('/inventory.html', { waitUntil: 'commit' });
    await loginPage.expectError("You can only access '/inventory.html' when you are logged in.");
  });

  test('TC-08 cerrar sesión impide volver con el botón atrás', async ({ loginPage, inventory, page }) => {
    await loginPage.login(USERS.standard);
    await inventory.logout();
    await expect(loginPage.loginButton).toBeVisible();
    await page.goBack();
    await loginPage.expectError('You can only access');
  });
});
