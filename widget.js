// widget.js
document.addEventListener('DOMContentLoaded', () => {
  const DEFAULT_STATE = {
    arabica: 75,
    roast: 'medium',
    grind: 'beans',
    pack: 'firm',
    weight: '500g',
  };

  const ROAST_CONFIG = {
    light: { label: 'Легке', price: 0 },
    medium: { label: 'Середнє', price: 10 },
    dark: { label: 'Повне', price: 15 },
  };

  const GRIND_CONFIG = {
    beans: { label: 'Зерна', price: 0 },
    coarse: { label: 'Крупний', price: 10 },
    fine: { label: 'Дрібний', price: 20 },
  };

  const PACK_CONFIG = {
    firm: { label: 'Фірмовий', price: 10 },
    eco: { label: 'Екологічний', price: 25 },
  };

  const WEIGHT_CONFIG = {
    '500g': { label: '500 г', caption: 'Ціна за 500 г:', discountText: '' },
    '1kg': {
      label: '1 кг (зі знижкою -5%)',
      caption: 'Ціна за 1 кг (-5%):',
      discountText: 'Застосовано знижку -5% за замовлення 1 кг',
    },
  };

  const slider = document.getElementById('ratio-slider');
  const arabicaLabel = document.getElementById('arabica-label');
  const robustaLabel = document.getElementById('robusta-label');
  const ratioError = document.getElementById('ratio-error');

  const roastButtons = Array.from(document.querySelectorAll('.roast-option-btn'));
  const grindButtons = Array.from(document.querySelectorAll('.grind-option-btn'));
  const packButtons = Array.from(document.querySelectorAll('.pack-option-btn'));
  const weightButtons = Array.from(document.querySelectorAll('.weight-option-btn'));

  const roastError = document.getElementById('roast-error');
  const grindError = document.getElementById('grind-error');
  const packError = document.getElementById('pack-error');
  const weightError = document.getElementById('weight-error');

  const errorBanner = document.getElementById('widget-error-banner');
  const errorBannerText = document.getElementById('widget-error-text');

  const summaryRatio = document.getElementById('summary-ratio');
  const summaryRoast = document.getElementById('summary-roast');
  const summaryGrind = document.getElementById('summary-grind');
  const summaryPack = document.getElementById('summary-pack');
  const summaryWeight = document.getElementById('summary-weight');
  const summaryDiscountNote = document.getElementById('summary-discount-note');
  const priceWeightCaption = document.getElementById('price-weight-caption');
  const calculatedPrice = document.getElementById('calculated-price');
  const addBtn = document.getElementById('add-custom-blend-btn');
  const resetBtn = document.getElementById('reset-custom-blend-btn');

  if (!slider && !calculatedPrice && !addBtn) {
    return;
  }

  const state = { ...DEFAULT_STATE };
  let lastCalculatedBlend = null;

  function setFieldError(errorEl, controlEl, message) {
    if (errorEl) {
      if (message) {
        errorEl.textContent = message;
        errorEl.classList.remove('hidden');
      } else {
        errorEl.textContent = '';
        errorEl.classList.add('hidden');
      }
    }
    if (controlEl) {
      controlEl.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
  }

  function setBannerError(message) {
    if (!errorBanner || !errorBannerText) return;
    if (message) {
      errorBannerText.textContent = message;
      errorBanner.classList.remove('hidden');
    } else {
      errorBannerText.textContent = '';
      errorBanner.classList.add('hidden');
    }
  }

  function styleButtonGroup(buttons, attrName, activeValue) {
    buttons.forEach((btn) => {
      const val = btn.getAttribute(attrName);
      const isSelected = val === activeValue;
      btn.setAttribute('aria-checked', String(isSelected));
      btn.setAttribute('tabindex', isSelected ? '0' : '-1');
      btn.classList.toggle('bg-primary', isSelected);
      btn.classList.toggle('text-white', isSelected);
      btn.classList.toggle('border-primary', isSelected);
      btn.classList.toggle('bg-white', !isSelected);
      btn.classList.toggle('text-darktext', !isSelected);
      btn.classList.toggle('border-warmBorder', !isSelected);
    });
  }

  function bindRadioGroup(buttons, attrName, onSelect) {
    buttons.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        const nextVal = btn.getAttribute(attrName);
        if (nextVal) {
          onSelect(nextVal);
        }
      });

      btn.addEventListener('keydown', (e) => {
        if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
          return;
        }
        e.preventDefault();
        const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
        const nextIdx = (idx + dir + buttons.length) % buttons.length;
        const nextBtn = buttons[nextIdx];
        const nextVal = nextBtn.getAttribute(attrName);
        if (nextVal) {
          onSelect(nextVal);
          nextBtn.focus();
        }
      });
    });
  }

  function parseArabicaValue() {
    if (!slider) {
      return { value: DEFAULT_STATE.arabica, error: null };
    }

    const raw = String(slider.value ?? '').trim();
    if (raw === '') {
      return { value: null, error: 'Вкажіть частку Арабіки від 0 до 100%.' };
    }

    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || !Number.isInteger(parsed)) {
      return { value: null, error: 'Частка Арабіки повинна бути цілим числом від 0 до 100%.' };
    }

    if (parsed < 0 || parsed > 100) {
      return { value: null, error: 'Частка Арабіки має бути в межах від 0 до 100%.' };
    }

    return { value: parsed, error: null };
  }

  function validateOption(currentValue, allowedMap, fallbackKey, errorEl, groupContainer, fieldTitle) {
    if (Object.prototype.hasOwnProperty.call(allowedMap, currentValue)) {
      setFieldError(errorEl, groupContainer, null);
      return { key: currentValue, error: null };
    }

    const message = `Оберіть коректний варіант для параметра «${fieldTitle}».`;
    setFieldError(errorEl, groupContainer, message);
    return { key: fallbackKey, error: message };
  }

  function updateWidget() {
    const errors = [];

    const arabicaCheck = parseArabicaValue();
    if (arabicaCheck.error) {
      setFieldError(ratioError, slider, arabicaCheck.error);
      errors.push(arabicaCheck.error);
    } else {
      state.arabica = arabicaCheck.value;
      setFieldError(ratioError, slider, null);
    }

    const roastCheck = validateOption(
      state.roast,
      ROAST_CONFIG,
      DEFAULT_STATE.roast,
      roastError,
      document.getElementById('roast-options'),
      'Ступінь обсмаження'
    );
    state.roast = roastCheck.key;
    if (roastCheck.error) errors.push(roastCheck.error);

    const grindCheck = validateOption(
      state.grind,
      GRIND_CONFIG,
      DEFAULT_STATE.grind,
      grindError,
      document.getElementById('grind-options'),
      'Тип помелу'
    );
    state.grind = grindCheck.key;
    if (grindCheck.error) errors.push(grindCheck.error);

    const packCheck = validateOption(
      state.pack,
      PACK_CONFIG,
      DEFAULT_STATE.pack,
      packError,
      document.getElementById('pack-options'),
      'Тип пакета'
    );
    state.pack = packCheck.key;
    if (packCheck.error) errors.push(packCheck.error);

    const weightCheck = validateOption(
      state.weight,
      WEIGHT_CONFIG,
      DEFAULT_STATE.weight,
      weightError,
      document.getElementById('weight-options'),
      'Вага'
    );
    state.weight = weightCheck.key;
    if (weightCheck.error) errors.push(weightCheck.error);

    styleButtonGroup(roastButtons, 'data-roast', state.roast);
    styleButtonGroup(grindButtons, 'data-grind', state.grind);
    styleButtonGroup(packButtons, 'data-pack', state.pack);
    styleButtonGroup(weightButtons, 'data-weight', state.weight);

    setBannerError(errors.length > 0 ? errors[0] : null);

    if (errors.length > 0) {
      lastCalculatedBlend = null;
      if (calculatedPrice) calculatedPrice.textContent = '—';
      if (addBtn) addBtn.disabled = true;
      return;
    }

    const arabica = state.arabica;
    const robusta = 100 - arabica;
    const blendBase250 = 260 + Math.round(arabica * 0.9);
    const roastInfo = ROAST_CONFIG[state.roast];
    const grindInfo = GRIND_CONFIG[state.grind];
    const packInfo = PACK_CONFIG[state.pack];
    const weightInfo = WEIGHT_CONFIG[state.weight];

    // Розрахунок базової вартості 500 г з урахуванням доплат за обсмаження, помел і пакет
    const price500g = blendBase250 * 2 + roastInfo.price + grindInfo.price + packInfo.price;

    // Для 1 кг діє знижка -5% (множник 0.95)
    const totalPrice =
      state.weight === '1kg'
        ? Math.round(price500g * 2 * 0.95)
        : price500g;

    if (!Number.isFinite(totalPrice) || totalPrice < 0) {
      setBannerError('Не вдалося коректно розрахувати вартість бленду.');
      if (calculatedPrice) calculatedPrice.textContent = '—';
      if (addBtn) addBtn.disabled = true;
      lastCalculatedBlend = null;
      return;
    }

    if (arabicaLabel) arabicaLabel.textContent = `Арабіка: ${arabica}%`;
    if (robustaLabel) robustaLabel.textContent = `Робуста: ${robusta}%`;

    if (summaryRatio) {
      summaryRatio.textContent = `${arabica}% Арабіка / ${robusta}% Робуста`;
    }
    if (summaryRoast) {
      summaryRoast.textContent =
        roastInfo.price > 0 ? `${roastInfo.label} (+${roastInfo.price} ₴)` : roastInfo.label;
    }
    if (summaryGrind) {
      summaryGrind.textContent =
        grindInfo.price > 0 ? `${grindInfo.label} (+${grindInfo.price} ₴)` : grindInfo.label;
    }
    if (summaryPack) {
      summaryPack.textContent = `${packInfo.label} (+${packInfo.price} ₴)`;
    }
    if (summaryWeight) {
      summaryWeight.textContent = weightInfo.label;
    }
    if (summaryDiscountNote) {
      if (weightInfo.discountText) {
        summaryDiscountNote.classList.remove('hidden');
      } else {
        summaryDiscountNote.classList.add('hidden');
      }
    }
    if (priceWeightCaption) {
      priceWeightCaption.textContent = weightInfo.caption;
    }
    if (calculatedPrice) {
      calculatedPrice.textContent = `${totalPrice} ₴`;
    }
    if (addBtn) {
      addBtn.disabled = false;
    }

    const sizeLabel = state.weight === '1kg' ? '1 кг (-5%)' : '500 г';
    lastCalculatedBlend = {
      title: `Бленд (${arabica}% Арабіка / ${robusta}% Робуста, ${roastInfo.label.toLowerCase()}, ${grindInfo.label.toLowerCase()}, ${packInfo.label.toLowerCase()} пакет)`,
      price: totalPrice,
      size: sizeLabel,
    };
  }

  function resetWidget() {
    Object.assign(state, DEFAULT_STATE);
    if (slider) {
      slider.value = String(DEFAULT_STATE.arabica);
    }
    updateWidget();
  }

  if (slider) {
    slider.addEventListener('input', updateWidget);
    slider.addEventListener('change', updateWidget);
  }

  bindRadioGroup(roastButtons, 'data-roast', (nextVal) => {
    state.roast = nextVal;
    updateWidget();
  });

  bindRadioGroup(grindButtons, 'data-grind', (nextVal) => {
    state.grind = nextVal;
    updateWidget();
  });

  bindRadioGroup(packButtons, 'data-pack', (nextVal) => {
    state.pack = nextVal;
    updateWidget();
  });

  bindRadioGroup(weightButtons, 'data-weight', (nextVal) => {
    state.weight = nextVal;
    updateWidget();
  });

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      updateWidget();
      if (!lastCalculatedBlend) return;

      if (window.CoffeeShop && typeof window.CoffeeShop.addItem === 'function') {
        window.CoffeeShop.addItem(
          lastCalculatedBlend.title,
          lastCalculatedBlend.price,
          lastCalculatedBlend.size
        );
      } else if (typeof window.addToCart === 'function') {
        window.addToCart(
          lastCalculatedBlend.title,
          lastCalculatedBlend.price,
          lastCalculatedBlend.size
        );
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', resetWidget);
  }

  updateWidget();
});