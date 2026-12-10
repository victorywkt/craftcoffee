// Конфігурація регулярних виразів
const REGEX_NAME = /^[a-zA-Zа-яА-ЯіІїЇєЄґҐ'\s-]+$/;
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_PHONE = /^\+380\d{9}$/;

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

document.addEventListener('DOMContentLoaded', () => {
  // --- СПІЛЬНІ UI-ФУНКЦІЇ ВАЛІДАЦІЇ ---
  function showError(input, errorId, message = null) {
    const errorElement = document.getElementById(errorId);

    if (input.type !== 'checkbox') {
      input.classList.remove('border-warmBorder', 'border-green-500');
      input.classList.add('border-red-500');
    }
    input.setAttribute('aria-invalid', 'true');

    if (errorElement) {
      if (message) errorElement.textContent = message;
      errorElement.classList.remove('hidden');
    }
  }

  function showSuccess(input, errorId) {
    const errorElement = document.getElementById(errorId);

    if (input.type !== 'checkbox') {
      input.classList.remove('border-warmBorder', 'border-red-500');
      input.classList.add('border-green-500');
    }
    input.setAttribute('aria-invalid', 'false');

    if (errorElement) {
      errorElement.classList.add('hidden');
    }
  }

  function clearError(input, errorId) {
    const errorElement = document.getElementById(errorId);

    if (input.type !== 'checkbox') {
      input.classList.remove('border-red-500', 'border-green-500');
      input.classList.add('border-warmBorder');
    }
    input.setAttribute('aria-invalid', 'false');

    if (errorElement) {
      errorElement.classList.add('hidden');
    }
  }

  function sanitizeAndFormatPhone(inputEl) {
    let val = inputEl.value.trim();

    if (val.startsWith('0') && val.length > 1) {
      val = '+380' + val.substring(1);
    } else if (/^\d{9}$/.test(val)) {
      val = '+380' + val;
    }

    let cleaned = '';
    for (let i = 0; i < val.length; i++) {
      const char = val[i];
      if (i === 0 && char === '+') {
        cleaned += '+';
      } else if (/\d/.test(char)) {
        cleaned += char;
      }
    }

    if (cleaned.startsWith('+380') && cleaned.length > 13) {
      cleaned = cleaned.substring(0, 13);
    }

    if (inputEl.value !== cleaned) {
      inputEl.value = cleaned;
    }
  }

  // --- МОДАЛЬНЕ ВІКНО УСПІХУ ---
  const successModal = document.getElementById('success-modal');
  const successModalTitle = document.getElementById('success-modal-title');
  const successModalDesc = document.getElementById('success-modal-desc');
  const closeModalBtn = document.getElementById('close-success-modal');
  const modalBackdrop = document.getElementById('success-modal-backdrop');
  let lastFocusedElement = null;

  function openSuccessModal(titleText, descHtml) {
    lastFocusedElement = document.activeElement;
    if (successModalTitle && titleText) {
      successModalTitle.textContent = titleText;
    }
    if (successModalDesc && descHtml) {
      successModalDesc.innerHTML = descHtml;
    }
    if (successModal) {
      successModal.classList.remove('hidden');
      if (closeModalBtn) closeModalBtn.focus();
    }
  }

  function closeSuccessModal() {
    if (successModal) {
      successModal.classList.add('hidden');
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
    }
  }

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeSuccessModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeSuccessModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && successModal && !successModal.classList.contains('hidden')) {
      closeSuccessModal();
    }
  });

  // --- 1. ФОРМА ЗВОРОТНОГО ЗВ'ЯЗКУ ---
  const form = document.getElementById('feedbackForm');
  if (form) {
    const usernameInput = document.getElementById('username');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    const messageInput = document.getElementById('message');
    const agreementInput = document.getElementById('agreement');

    function validateName(showErrors = true) {
      const value = usernameInput.value.trim();
      if (value === '') {
        if (showErrors) showError(usernameInput, 'nameError', "Введіть ваше ім'я.");
        return false;
      }
      if (value.length < 2 || !REGEX_NAME.test(value)) {
        if (showErrors) {
          showError(
            usernameInput,
            'nameError',
            "Введіть коректне ім'я (мінімум 2 символи, лише літери)."
          );
        }
        return false;
      }
      showSuccess(usernameInput, 'nameError');
      return true;
    }

    function validateEmail(showErrors = true) {
      const value = emailInput.value.trim();
      if (value === '') {
        if (showErrors) showError(emailInput, 'emailError', 'Введіть електронну адресу.');
        return false;
      }
      if (!REGEX_EMAIL.test(value)) {
        if (showErrors) showError(emailInput, 'emailError', 'Введіть коректну електронну адресу.');
        return false;
      }
      showSuccess(emailInput, 'emailError');
      return true;
    }

    function validatePhone(showErrors = true) {
      sanitizeAndFormatPhone(phoneInput);
      const value = phoneInput.value.trim();

      if (value === '') {
        if (showErrors) showError(phoneInput, 'phoneError', 'Введіть номер телефону.');
        return false;
      }
      if (!REGEX_PHONE.test(value)) {
        if (showErrors) {
          showError(phoneInput, 'phoneError', 'Введіть номер у строгому форматі +380XXXXXXXXX.');
        }
        return false;
      }
      showSuccess(phoneInput, 'phoneError');
      return true;
    }

    function validateMessage(showErrors = true) {
      const value = messageInput.value.trim();
      if (value === '') {
        if (showErrors) showError(messageInput, 'messageError', 'Введіть текст повідомлення.');
        return false;
      }
      if (value.length < 10) {
        if (showErrors) {
          showError(
            messageInput,
            'messageError',
            'Повідомлення занадто коротке (мінімум 10 символів).'
          );
        }
        return false;
      }
      showSuccess(messageInput, 'messageError');
      return true;
    }

    function validateAgreement(showErrors = true) {
      if (!agreementInput.checked) {
        if (showErrors) {
          showError(agreementInput, 'agreementError', 'Потрібна ваша згода для продовження.');
        }
        return false;
      }
      showSuccess(agreementInput, 'agreementError');
      return true;
    }

    usernameInput.addEventListener('input', () => validateName(false));
    emailInput.addEventListener('input', () => validateEmail(false));
    phoneInput.addEventListener('input', () => validatePhone(false));
    messageInput.addEventListener('input', () => validateMessage(false));
    agreementInput.addEventListener('change', () => validateAgreement(false));

    usernameInput.addEventListener('blur', () => validateName(true));
    emailInput.addEventListener('blur', () => validateEmail(true));
    phoneInput.addEventListener('blur', () => validatePhone(true));
    messageInput.addEventListener('blur', () => validateMessage(true));

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const isNameValid = validateName(true);
      const isEmailValid = validateEmail(true);
      const isPhoneValid = validatePhone(true);
      const isMessageValid = validateMessage(true);
      const isAgreementValid = validateAgreement(true);

      if (!(isNameValid && isEmailValid && isPhoneValid && isMessageValid && isAgreementValid)) {
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      openSuccessModal(
        'Дякуємо!',
        'Ваше повідомлення успішно надіслано.<span class="block text-xs text-darktext/60 mt-2 italic">(Імітація успішного надсилання: форма пройшла клієнтську валідацію)</span>'
      );

      form.reset();
      clearError(usernameInput, 'nameError');
      clearError(emailInput, 'emailError');
      clearError(phoneInput, 'phoneError');
      clearError(messageInput, 'messageError');
      clearError(agreementInput, 'agreementError');
    });
  }

  // --- 2. ФОРМА ОФОРМЛЕННЯ ЗАМОВЛЕННЯ (CHECKOUT) ---
  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    const orderNameInput = document.getElementById('order-name');
    const orderPhoneInput = document.getElementById('order-phone');
    const orderAddressInput = document.getElementById('order-address');

    function validateOrderName(showErrors = true) {
      const value = orderNameInput.value.trim();
      if (value === '') {
        if (showErrors) showError(orderNameInput, 'orderNameError', "Введіть ваше ім'я та прізвище.");
        return false;
      }
      if (value.length < 2 || !REGEX_NAME.test(value)) {
        if (showErrors) {
          showError(
            orderNameInput,
            'orderNameError',
            "Введіть коректне ім'я (мінімум 2 символи, лише літери)."
          );
        }
        return false;
      }
      showSuccess(orderNameInput, 'orderNameError');
      return true;
    }

    function validateOrderPhone(showErrors = true) {
      sanitizeAndFormatPhone(orderPhoneInput);
      const value = orderPhoneInput.value.trim();

      if (value === '') {
        if (showErrors) {
          showError(orderPhoneInput, 'orderPhoneError', 'Введіть номер телефону отримувача.');
        }
        return false;
      }
      if (!REGEX_PHONE.test(value)) {
        if (showErrors) {
          showError(orderPhoneInput, 'orderPhoneError', 'Введіть номер у форматі +380XXXXXXXXX.');
        }
        return false;
      }
      showSuccess(orderPhoneInput, 'orderPhoneError');
      return true;
    }

    function validateOrderAddress(showErrors = true) {
      const value = orderAddressInput.value.trim();
      if (value === '') {
        if (showErrors) {
          showError(orderAddressInput, 'orderAddressError', 'Вкажіть місто та відділення Нової Пошти.');
        }
        return false;
      }
      if (value.length < 5) {
        if (showErrors) {
          showError(
            orderAddressInput,
            'orderAddressError',
            'Вкажіть повніші дані доставки (мінімум 5 символів).'
          );
        }
        return false;
      }
      showSuccess(orderAddressInput, 'orderAddressError');
      return true;
    }

    orderNameInput.addEventListener('input', () => validateOrderName(false));
    orderPhoneInput.addEventListener('input', () => validateOrderPhone(false));
    orderAddressInput.addEventListener('input', () => validateOrderAddress(false));

    orderNameInput.addEventListener('blur', () => validateOrderName(true));
    orderPhoneInput.addEventListener('blur', () => validateOrderPhone(true));
    orderAddressInput.addEventListener('blur', () => validateOrderAddress(true));

    checkoutForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const shop = window.CoffeeShop;
      const items = shop && typeof shop.getItems === 'function' ? shop.getItems() : [];
      const total = shop && typeof shop.getTotal === 'function' ? shop.getTotal() : 0;

      if (!items.length) {
        const cartEmptyError = document.getElementById('checkoutCartError');
        if (cartEmptyError) cartEmptyError.classList.remove('hidden');
        return;
      }

      const isNameValid = validateOrderName(true);
      const isPhoneValid = validateOrderPhone(true);
      const isAddressValid = validateOrderAddress(true);

      if (!(isNameValid && isPhoneValid && isAddressValid)) {
        const firstInvalid = checkoutForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const customerName = orderNameInput.value.trim();
      const customerAddress = orderAddressInput.value.trim();
      const orderNumber = `СК-${Math.floor(100000 + Math.random() * 900000)}`;

      const itemsSummaryHtml = items
        .map(
          (item) =>
            `<li class="flex justify-between gap-2 text-xs text-darktext/85"><span>${escapeHtml(
              item.title
            )} (${escapeHtml(item.size)}) × ${item.quantity}</span><strong class="text-primary shrink-0">${
              item.price * item.quantity
            } ₴</strong></li>`
        )
        .join('');

      if (shop && typeof shop.clear === 'function') {
        shop.clear();
      }
      if (shop && typeof shop.closeCheckout === 'function') {
        shop.closeCheckout();
      }

      checkoutForm.reset();
      clearError(orderNameInput, 'orderNameError');
      clearError(orderPhoneInput, 'orderPhoneError');
      clearError(orderAddressInput, 'orderAddressError');

      openSuccessModal(
        'Замовлення оформлено!',
        `Дякуємо, <strong>${escapeHtml(customerName)}</strong>! Замовлення <strong>#${orderNumber}</strong> прийнято в обробку.<div class="mt-3 p-3 rounded-xl bg-secondary border border-warmBorder text-left space-y-2"><ul class="space-y-1">${itemsSummaryHtml}</ul><div class="pt-2 border-t border-warmBorder/70 flex justify-between text-xs font-bold text-primary"><span>Доставка:</span><span class="font-normal text-right">${escapeHtml(
          customerAddress
        )}</span></div><div class="flex justify-between text-sm font-black text-accent"><span>Разом:</span><span>${total} ₴</span></div></div>`
      );
    });
  }
});