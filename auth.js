/* Login / Register page controller */

if (Auth.currentUser()) location.href = 'dashboard.html';

const loginForm    = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const switchLink   = document.getElementById('switchLink');
const switchText   = document.getElementById('switchText');
let isRegister = false;

function toggleMode() {
  isRegister = !isRegister;
  loginForm.style.display    = isRegister ? 'none' : 'flex';
  registerForm.style.display = isRegister ? 'flex' : 'none';
  switchText.innerHTML = isRegister
    ? 'Already have an account? <a href="#" id="switchLink">Log in</a>'
    : 'No account? <a href="#" id="switchLink">Register here</a>';
  document.getElementById('switchLink').addEventListener('click', e => {
    e.preventDefault(); toggleMode();
  });
}
switchLink.addEventListener('click', e => { e.preventDefault(); toggleMode(); });

loginForm.addEventListener('submit', async e => {
  e.preventDefault();
  try {
    const user = await Auth.login(
      document.getElementById('loginEmail').value,
      document.getElementById('loginPassword').value
    );
    flash(`Welcome, ${user.fullName}!`, 'success');
    setTimeout(() => location.href = 'dashboard.html', 400);
  } catch (err) { flash(err.message, 'error'); }
});

registerForm.addEventListener('submit', async e => {
  e.preventDefault();
  const pw = document.getElementById('regPassword').value;
  const cf = document.getElementById('regConfirm').value;
  if (pw !== cf) return flash('Passwords do not match', 'error');
  try {
    await Auth.register({
      fullName:  document.getElementById('regName').value.trim(),
      studentId: document.getElementById('regStudentId').value.trim(),
      email:     document.getElementById('regEmail').value.trim(),
      password:  pw
    });
    flash('Registered successfully! You can log in now.', 'success');
    registerForm.reset();
    toggleMode();
  } catch (err) { flash(err.message, 'error'); }
});