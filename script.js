(function() {
    'use strict';
    
    // DOM elements
    const form = document.getElementById('signup-form');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const submitBtn = document.getElementById('submit-btn');
    const successBanner = document.getElementById('success-banner');
    
    // Error message elements
    const nameError = document.getElementById('name-error');
    const emailError = document.getElementById('email-error');
    const passwordError = document.getElementById('password-error');
    const passwordStrength = document.getElementById('password-strength');
    
    // Validation patterns
    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/;
    const NAME_PATTERN = /^[a-zA-Z\s'-]{2,50}$/;
    
    // Validation functions
    function validateName(value) {
        if (!value.trim()) {
            return { isValid: false, message: 'Name is required.' };
        }
        if (value.length < 2 || value.length > 50) {
            return { isValid: false, message: 'Name must be between 2 and 50 characters.' };
        }
        if (!NAME_PATTERN.test(value)) {
            return { isValid: false, message: 'Name can only contain letters, spaces, apostrophes, and hyphens.' };
        }
        return { isValid: true, message: '' };
    }
    
    function validateEmail(value) {
        if (!value.trim()) {
            return { isValid: false, message: 'Email is required.' };
        }
        if (!EMAIL_PATTERN.test(value)) {
            return { isValid: false, message: 'Please enter a valid email address.' };
        }
        return { isValid: true, message: '' };
    }
    
    function validatePassword(value) {
        if (!value) {
            return { isValid: false, message: 'Password is required.' };
        }
        if (value.length < 8) {
            return { isValid: false, message: 'Password must be at least 8 characters.' };
        }
        if (!PASSWORD_PATTERN.test(value)) {
            return { 
                isValid: false, 
                message: 'Password must include at least one uppercase letter, one lowercase letter, one digit, and one special character.' 
            };
        }
        return { isValid: true, message: '' };
    }
    
    // Password strength calculation (independent of validation)
    function getPasswordStrength(value) {
        if (!value) return { strength: '', level: '' };
        
        let score = 0;
        const checks = {
            length: value.length >= 8,
            lowercase: /[a-z]/.test(value),
            uppercase: /[A-Z]/.test(value),
            digit: /\d/.test(value),
            special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)
        };
        
        score = Object.values(checks).filter(Boolean).length;
        
        if (score <= 2) return { strength: 'Weak', level: 'weak' };
        if (score <= 4) return { strength: 'Medium', level: 'medium' };
        return { strength: 'Strong', level: 'strong' };
    }
    
    // Update input visual state and error message
    function updateFieldState(input, errorElement, isValid, message) {
        // Update visual state
        input.classList.remove('valid', 'invalid');
        if (message) {
            input.classList.add('invalid');
            input.setAttribute('aria-invalid', 'true');
        } else if (input.value.trim()) {
            input.classList.add('valid');
            input.setAttribute('aria-invalid', 'false');
        }
        
        // Update error message
        errorElement.textContent = message;
    }
    
    // Update password strength indicator
    function updatePasswordStrength(value) {
        const { strength, level } = getPasswordStrength(value);
        passwordStrength.textContent = strength ? `Password strength: ${strength}` : '';
        passwordStrength.className = `password-strength ${level}`;
    }
    
    // Validate individual field
    function validateField(input, errorElement, validator) {
        const value = input.value;
        const result = validator(value);
        updateFieldState(input, errorElement, result.isValid, result.message);
        return result.isValid;
    }
    
    // Check if all fields are valid
    function isFormValid() {
        const nameValid = validateName(nameInput.value).isValid;
        const emailValid = validateEmail(emailInput.value).isValid;
        const passwordValid = validatePassword(passwordInput.value).isValid;
        
        return nameValid && emailValid && passwordValid;
    }
    
    // Update submit button state
    function updateSubmitButton() {
        submitBtn.disabled = !isFormValid();
    }
    
    // Show success banner and clear form
    function showSuccess() {
        successBanner.style.display = 'block';
        form.reset();
        
        // Clear all visual states and error messages
        [nameInput, emailInput, passwordInput].forEach(input => {
            input.classList.remove('valid', 'invalid');
            input.setAttribute('aria-invalid', 'false');
        });
        
        [nameError, emailError, passwordError].forEach(error => {
            error.textContent = '';
        });
        
        passwordStrength.textContent = '';
        passwordStrength.className = 'password-strength';
        
        // Hide success banner after 4 seconds
        setTimeout(() => {
            successBanner.style.display = 'none';
        }, 4000);
        
        // Focus on first field
        nameInput.focus();
    }
    
    // Handle form submission
    function handleSubmit(event) {
        event.preventDefault();
        
        // Validate all fields
        const nameValid = validateField(nameInput, nameError, validateName);
        const emailValid = validateField(emailInput, emailError, validateEmail);
        const passwordValid = validateField(passwordInput, passwordError, validatePassword);
        
        if (nameValid && emailValid && passwordValid) {
            showSuccess();
        } else {
            // Focus first invalid field
            if (!nameValid) nameInput.focus();
            else if (!emailValid) emailInput.focus();
            else if (!passwordValid) passwordInput.focus();
        }
    }
    
    // Real-time validation handlers
    function handleNameInput() {
        validateField(nameInput, nameError, validateName);
        updateSubmitButton();
    }
    
    function handleEmailInput() {
        validateField(emailInput, emailError, validateEmail);
        updateSubmitButton();
    }
    
    function handlePasswordInput() {
        validateField(passwordInput, passwordError, validatePassword);
        updatePasswordStrength(passwordInput.value);
        updateSubmitButton();
    }
    
    // Initialize event listeners
    function init() {
        // Form submission
        form.addEventListener('submit', handleSubmit);
        
        // Real-time validation on input
        nameInput.addEventListener('input', handleNameInput);
        emailInput.addEventListener('input', handleEmailInput);
        passwordInput.addEventListener('input', handlePasswordInput);
        
        // Validation on blur for better UX
        nameInput.addEventListener('blur', handleNameInput);
        emailInput.addEventListener('blur', handleEmailInput);
        passwordInput.addEventListener('blur', handlePasswordInput);
        
        // Initial state
        updateSubmitButton();
    }
    
    // Start the application when DOM is loaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();