document.addEventListener('DOMContentLoaded', () => {
      // Regular Expressions
      const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      const PHONE_CHARS_REGEX = /^[+]?[\d\s().-]+$/;

      // State storage for last registered email (to pre-fill Login smoothly)
      let lastRegisteredEmail = '';

      // Showcase Panel Dynamic Copy
      const showcaseCopy = {
        login: {
          badge: 'Enterprise Cloud Workspace',
          heading: 'Welcome back to your unified workspace.',
          subtext:
            'Sign in to access real-time analytics, encrypted team collaboration, and automated cloud deployments.'
        },
        register: {
          badge: '14-Day Pro Trial Included',
          heading: 'Start building faster with NexaPortal.',
          subtext:
            'Create your workspace account in moments and collaborate securely across every device.'
        }
      };

      /* ----------------------------------------------------------------------
         1. View Switching Between Login (#login) and Registration (#register)
         ---------------------------------------------------------------------- */
      const tabs = document.querySelectorAll('.switch-tab');
      const views = {
        login: document.getElementById('view-login'),
        register: document.getElementById('view-register')
      };

      const showcaseBadge = document.getElementById('showcase-badge');
      const showcaseHeading = document.getElementById('showcase-heading');
      const showcaseSubtext = document.getElementById('showcase-subtext');

      const switchView = (targetView, options = {}) => {
        if (!views[targetView]) return;

        // Update Top Segmented Tabs
        tabs.forEach((tab) => {
          const isMatch = tab.dataset.targetView === targetView;
          tab.classList.toggle('is-active', isMatch);
          tab.setAttribute('aria-selected', String(isMatch));
        });

        // Toggle Active Form View
        Object.keys(views).forEach((key) => {
          views[key].classList.toggle('is-active', key === targetView);
        });

        // Update Left Split-Screen Showcase Messaging
        const copy = showcaseCopy[targetView];
        showcaseBadge.textContent = copy.badge;
        showcaseHeading.textContent = copy.heading;
        showcaseSubtext.textContent = copy.subtext;

        // Sync URL Hash (#login or #register) without page jump
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, '', `#${targetView}`);
        }

        // Reset validation error states when switching views
        clearFormValidation(loginFields);
        clearFormValidation(registerFields);
        document.getElementById('forgot-reset-box').classList.remove('is-open');

        if (!options.keepBanners) {
          document.getElementById('login-banner').classList.remove('is-visible');
          document.getElementById('register-banner').classList.remove('is-visible');
        }

        // Pre-fill Login email if user just completed Registration
        if (targetView === 'login' && options.prefillEmail) {
          const loginEmailInput = document.getElementById('login-email');
          loginEmailInput.value = options.prefillEmail;
          document.getElementById('login-password').focus();
        }
      };

      // Attach click events to all view switcher tabs & footer links
      document.querySelectorAll('[data-target-view]').forEach((btn) => {
        btn.addEventListener('click', () => {
          switchView(btn.dataset.targetView);
        });
      });

      // Initialize view based on URL hash if present
      if (window.location.hash === '#register') {
        switchView('register');
      }

      // Dismiss Banner Buttons
      document.querySelectorAll('[data-close-banner]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const banner = document.getElementById(btn.dataset.closeBanner);
          if (banner) banner.classList.remove('is-visible');
        });
      });

      /* ----------------------------------------------------------------------
         2. Show / Hide Password Visibility Toggles (All 3 Password Fields)
         ---------------------------------------------------------------------- */
      document.querySelectorAll('[data-toggle-password]').forEach((toggleBtn) => {
        toggleBtn.addEventListener('click', () => {
          const targetId = toggleBtn.dataset.togglePassword;
          const passwordInput = document.getElementById(targetId);
          if (!passwordInput) return;

          const isCurrentlyPassword = passwordInput.type === 'password';
          passwordInput.type = isCurrentlyPassword ? 'text' : 'password';
          toggleBtn.classList.toggle('is-shown', isCurrentlyPassword);
          toggleBtn.setAttribute('aria-pressed', String(isCurrentlyPassword));
          toggleBtn.setAttribute(
            'aria-label',
            isCurrentlyPassword ? 'Hide password' : 'Show password'
          );
        });
      });

      /* ----------------------------------------------------------------------
         3. Validation Helper Utilities
         ---------------------------------------------------------------------- */
      const applyFieldState = (fieldObj, errorMsg) => {
        const { input, errorEl } = fieldObj;
        if (errorMsg) {
          input.classList.remove('is-valid');
          input.classList.add('is-invalid');
          input.setAttribute('aria-invalid', 'true');
          errorEl.textContent = errorMsg;
          errorEl.classList.add('is-visible');
          return false;
        } else {
          input.classList.remove('is-invalid');
          input.classList.add('is-valid');
          input.setAttribute('aria-invalid', 'false');
          errorEl.textContent = '';
          errorEl.classList.remove('is-visible');
          return true;
        }
      };

      const clearFormValidation = (fieldsMap) => {
        Object.values(fieldsMap).forEach((field) => {
          field.touched = false;
          field.input.classList.remove('is-valid', 'is-invalid');
          field.input.setAttribute('aria-invalid', 'false');
          field.errorEl.textContent = '';
          field.errorEl.classList.remove('is-visible');
        });
      };

      const setButtonLoading = (btn, isLoading, loadingText, defaultText) => {
        btn.disabled = isLoading;
        btn.classList.toggle('is-loading', isLoading);
        btn.querySelector('.btn-text').textContent = isLoading ? loadingText : defaultText;
      };

      /* ----------------------------------------------------------------------
         4. Login Form Validation & Submission
         ---------------------------------------------------------------------- */
      const loginForm = document.getElementById('login-form');
      const loginSubmitBtn = document.getElementById('login-submit-btn');
      const loginBanner = document.getElementById('login-banner');
      const loginBannerTitle = document.getElementById('login-banner-title');
      const loginBannerDesc = document.getElementById('login-banner-desc');

      const loginFields = {
        email: {
          input: document.getElementById('login-email'),
          errorEl: document.getElementById('login-email-error'),
          touched: false,
          validate(val) {
            const trimmed = val.trim();
            if (!trimmed) return 'Email address is required.';
            if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
            return '';
          }
        },
        password: {
          input: document.getElementById('login-password'),
          errorEl: document.getElementById('login-password-error'),
          touched: false,
          validate(val) {
            if (!val) return 'Password is required.';
            if (val.length < 6) return 'Password must be at least 6 characters.';
            return '';
          }
        }
      };

      Object.keys(loginFields).forEach((key) => {
        const field = loginFields[key];
        field.input.addEventListener('blur', () => {
          field.touched = true;
          applyFieldState(field, field.validate(field.input.value));
        });
        field.input.addEventListener('input', () => {
          if (field.touched || field.input.classList.contains('is-invalid')) {
            applyFieldState(field, field.validate(field.input.value));
          }
        });
      });

      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (loginSubmitBtn.disabled) return;

        loginBanner.classList.remove('is-visible');
        setButtonLoading(loginSubmitBtn, true, 'Signing In...', 'Log In');

        setTimeout(() => {
          let isFormValid = true;
          let firstInvalid = null;

          Object.keys(loginFields).forEach((key) => {
            const field = loginFields[key];
            field.touched = true;
            const valid = applyFieldState(field, field.validate(field.input.value));
            if (!valid) {
              isFormValid = false;
              if (!firstInvalid) firstInvalid = field.input;
            }
          });

          setButtonLoading(loginSubmitBtn, false, 'Signing In...', 'Log In');

          if (!isFormValid) {
            if (firstInvalid) firstInvalid.focus();
            return;
          }

          const userEmail = loginFields.email.input.value.trim();
          const rememberMe = document.getElementById('remember-me').checked;

          loginBanner.classList.remove('is-info');
          loginBanner.classList.add('is-success');
          loginBannerTitle.textContent = 'Welcome Back to NexaPortal!';
          loginBannerDesc.textContent = `Signed in as ${userEmail}${
            rememberMe ? ' (Session saved on this device)' : ''
          }. Your workspace is ready.`;
          loginBanner.classList.add('is-visible');

          // Reset password field & validation highlights after login
          loginFields.password.input.value = '';
          clearFormValidation(loginFields);
        }, 420);
      });

      /* ----------------------------------------------------------------------
         5. Interactive "Forgot Password?" Inline Flow
         ---------------------------------------------------------------------- */
      const forgotBtn = document.getElementById('forgot-password-btn');
      const resetBox = document.getElementById('forgot-reset-box');
      const closeResetBtn = document.getElementById('close-reset-btn');
      const resetEmailInput = document.getElementById('reset-email-input');
      const sendResetBtn = document.getElementById('send-reset-btn');
      const resetError = document.getElementById('reset-error');

      forgotBtn.addEventListener('click', () => {
        resetBox.classList.toggle('is-open');
        resetError.classList.remove('is-visible');
        if (resetBox.classList.contains('is-open')) {
          const currentLoginEmail = loginFields.email.input.value.trim();
          if (currentLoginEmail) resetEmailInput.value = currentLoginEmail;
          resetEmailInput.focus();
        }
      });

      closeResetBtn.addEventListener('click', () => {
        resetBox.classList.remove('is-open');
        resetError.classList.remove('is-visible');
      });

      sendResetBtn.addEventListener('click', () => {
        const emailVal = resetEmailInput.value.trim();
        if (!emailVal || !EMAIL_REGEX.test(emailVal)) {
          resetError.textContent = 'Please enter a valid email address to receive the reset link.';
          resetError.classList.add('is-visible');
          resetEmailInput.focus();
          return;
        }

        resetError.classList.remove('is-visible');
        resetBox.classList.remove('is-open');

        loginBanner.classList.remove('is-success');
        loginBanner.classList.add('is-info');
        loginBannerTitle.textContent = 'Password Reset Link Sent';
        loginBannerDesc.textContent = `If an account exists for ${emailVal}, recovery instructions have been dispatched to your inbox.`;
        loginBanner.classList.add('is-visible');
      });

      /* ----------------------------------------------------------------------
         6. Registration Form Validation, Password Strength & Submission
         ---------------------------------------------------------------------- */
      const registerForm = document.getElementById('register-form');
      const registerSubmitBtn = document.getElementById('register-submit-btn');
      const registerBanner = document.getElementById('register-banner');
      const registerBannerDesc = document.getElementById('register-banner-desc');
      const proceedToLoginBtn = document.getElementById('proceed-to-login-btn');

      // Strength Meter DOM Elements
      const strengthPanel = document.getElementById('strength-panel');
      const strengthLabel = document.getElementById('strength-label');
      const ruleLength = document.getElementById('rule-length');
      const ruleUpper = document.getElementById('rule-upper');
      const ruleLower = document.getElementById('rule-lower');
      const ruleNumber = document.getElementById('rule-number');

      const evaluatePasswordStrength = (password) => {
        const checks = {
          length: password.length >= 8,
          upper: /[A-Z]/.test(password),
          lower: /[a-z]/.test(password),
          numberOrSymbol: /[\d\W_]/.test(password)
        };

        ruleLength.classList.toggle('is-met', checks.length);
        ruleUpper.classList.toggle('is-met', checks.upper);
        ruleLower.classList.toggle('is-met', checks.lower);
        ruleNumber.classList.toggle('is-met', checks.numberOrSymbol);

        const score = Object.values(checks).filter(Boolean).length;
        strengthPanel.dataset.score = password.length === 0 ? '0' : String(score);

        const labels = ['Enter password', 'Weak', 'Fair', 'Good', 'Strong'];
        strengthLabel.textContent = password.length === 0 ? labels[0] : labels[score];

        return { checks, score };
      };

      const registerFields = {
        name: {
          input: document.getElementById('reg-name'),
          errorEl: document.getElementById('reg-name-error'),
          touched: false,
          validate(val) {
            const trimmed = val.trim();
            if (!trimmed) return 'Full name is required.';
            if (trimmed.length < 2) return 'Please enter at least 2 characters.';
            return '';
          }
        },
        email: {
          input: document.getElementById('reg-email'),
          errorEl: document.getElementById('reg-email-error'),
          touched: false,
          validate(val) {
            const trimmed = val.trim();
            if (!trimmed) return 'Email address is required.';
            if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
            return '';
          }
        },
        phone: {
          input: document.getElementById('reg-phone'),
          errorEl: document.getElementById('reg-phone-error'),
          touched: false,
          validate(val) {
            const trimmed = val.trim();
            if (!trimmed) return 'Phone number is required.';
            if (!PHONE_CHARS_REGEX.test(trimmed)) {
              return 'Use only digits, spaces, +, -, or parentheses.';
            }
            const digitsOnly = trimmed.replace(/\D/g, '');
            if (digitsOnly.length < 7 || digitsOnly.length > 15) {
              return 'Phone number must contain between 7 and 15 digits.';
            }
            return '';
          }
        },
        password: {
          input: document.getElementById('reg-password'),
          errorEl: document.getElementById('reg-password-error'),
          touched: false,
          validate(val) {
            if (!val) return 'Password is required.';
            const { checks } = evaluatePasswordStrength(val);
            if (!checks.length) return 'Password must be at least 8 characters long.';
            if (!checks.upper || !checks.lower) {
              return 'Include both uppercase and lowercase letters.';
            }
            if (!checks.numberOrSymbol) {
              return 'Include at least one number or special character.';
            }
            return '';
          }
        },
        confirm: {
          input: document.getElementById('reg-confirm'),
          errorEl: document.getElementById('reg-confirm-error'),
          touched: false,
          validate(val) {
            if (!val) return 'Please confirm your password.';
            if (val !== registerFields.password.input.value) {
              return 'Passwords do not match.';
            }
            return '';
          }
        }
      };

      // Real-Time Validation Listeners for Registration Fields
      Object.keys(registerFields).forEach((key) => {
        const field = registerFields[key];

        field.input.addEventListener('blur', () => {
          field.touched = true;
          applyFieldState(field, field.validate(field.input.value));
        });

        field.input.addEventListener('input', () => {
          if (key === 'password') {
            evaluatePasswordStrength(field.input.value);
            // Also re-check Confirm Password live if user already entered it
            if (registerFields.confirm.touched || registerFields.confirm.input.value.length > 0) {
              applyFieldState(
                registerFields.confirm,
                registerFields.confirm.validate(registerFields.confirm.input.value)
              );
            }
          }

          if (field.touched || field.input.classList.contains('is-invalid')) {
            applyFieldState(field, field.validate(field.input.value));
          }
        });
      });

      // Registration Submit Handler
      registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (registerSubmitBtn.disabled) return;

        registerBanner.classList.remove('is-visible');
        setButtonLoading(registerSubmitBtn, true, 'Creating Account...', 'Create Account');

        setTimeout(() => {
          let isFormValid = true;
          let firstInvalid = null;

          Object.keys(registerFields).forEach((key) => {
            const field = registerFields[key];
            field.touched = true;
            const valid = applyFieldState(field, field.validate(field.input.value));
            if (!valid) {
              isFormValid = false;
              if (!firstInvalid) firstInvalid = field.input;
            }
          });

          setButtonLoading(registerSubmitBtn, false, 'Creating Account...', 'Create Account');

          if (!isFormValid) {
            if (firstInvalid) firstInvalid.focus();
            return;
          }

          const createdName = registerFields.name.input.value.trim();
          lastRegisteredEmail = registerFields.email.input.value.trim();

          registerBannerDesc.textContent = `Welcome aboard, ${createdName}! Your account (${lastRegisteredEmail}) has been created.`;
          registerBanner.classList.add('is-visible');

          // Clear registration form & reset strength meter
          registerForm.reset();
          clearFormValidation(registerFields);
          evaluatePasswordStrength('');
        }, 450);
      });

      // Quick Action Button on Registration Success Banner to Switch to Login
      proceedToLoginBtn.addEventListener('click', () => {
        switchView('login', { prefillEmail: lastRegisteredEmail });
      });
    });