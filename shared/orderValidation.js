// Shared customer validation used by both the checkout form and /api/orders.
export const INDIAN_CITIES = [
  'Agra',
  'Ahmedabad',
  'Amritsar',
  'Bengaluru',
  'Bhopal',
  'Bhubaneswar',
  'Chandigarh',
  'Chennai',
  'Coimbatore',
  'Dehradun',
  'Delhi',
  'Faridabad',
  'Ghaziabad',
  'Gurugram',
  'Guwahati',
  'Hyderabad',
  'Indore',
  'Jaipur',
  'Jamshedpur',
  'Jodhpur',
  'Kanpur',
  'Kochi',
  'Kolkata',
  'Lucknow',
  'Ludhiana',
  'Madurai',
  'Mangaluru',
  'Mumbai',
  'Mysuru',
  'Nagpur',
  'Nashik',
  'Navi Mumbai',
  'New Delhi',
  'Noida',
  'Patna',
  'Prayagraj',
  'Pune',
  'Raipur',
  'Rajkot',
  'Ranchi',
  'Surat',
  'Thane',
  'Thiruvananthapuram',
  'Udaipur',
  'Vadodara',
  'Varanasi',
  'Vijayawada',
  'Visakhapatnam',
];

const PAYMENT_METHODS = ['Card', 'UPI', 'Cash on Delivery'];

const FIELD_ORDER = [
  'name',
  'email',
  'phone',
  'address',
  'city',
  'postalCode',
  'paymentMethod',
];

// Validate a single field and return an error message string (or null if valid).
export function validateField(field, rawValue) {
  const value = String(rawValue || '').trim();

  switch (field) {
    case 'name': {
      if (!value) return 'Full name is required';
      if (value.length < 2 || value.length > 80) {
        return 'Full name must be between 2 and 80 characters';
      }
      if (!/^[a-zA-Z\s.'-]+$/.test(value)) {
        return 'Full name should only contain letters and spaces';
      }
      return null;
    }

    case 'email': {
      if (!value) return 'Email is required';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        return 'Please enter a valid email address';
      }
      return null;
    }

    case 'phone': {
      if (!value) return 'Phone number is required';
      if (!/^[+\d\s()-]+$/.test(value)) {
        return 'Only digits, spaces, +, -, and () are allowed';
      }
      const digits = value.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15) {
        return 'Phone number must have 10 to 15 digits';
      }
      return null;
    }

    case 'address': {
      if (!value) return 'Street address is required';
      if (value.length < 5 || value.length > 200) {
        return 'Street address must be between 5 and 200 characters';
      }
      if (!/[a-zA-Z0-9]/.test(value)) {
        return 'Please enter a valid street address';
      }
      return null;
    }

    case 'city': {
      if (!value) return 'Please select a city';
      if (!INDIAN_CITIES.includes(value)) {
        return 'Please select a valid Indian city';
      }
      return null;
    }

    case 'postalCode': {
      if (!value) return 'PIN code is required';
      if (!/^[1-9]\d{5}$/.test(value)) {
        return 'Enter a valid 6-digit Indian PIN code';
      }
      return null;
    }

    case 'paymentMethod': {
      if (!value) return 'Payment method is required';
      if (!PAYMENT_METHODS.includes(value)) {
        return 'Please select a valid payment method';
      }
      return null;
    }

    default:
      return null;
  }
}

// Return a map of { fieldName: errorMessage } for every invalid field.
export function validateAllFields(customer = {}) {
  const errors = {};
  for (const field of FIELD_ORDER) {
    const err = validateField(field, customer[field]);
    if (err) {
      errors[field] = err;
    }
  }
  return errors;
}

// Return the first error string (used by the API endpoint) or null if valid.
export function validateCustomer(customer = {}) {
  for (const field of FIELD_ORDER) {
    const err = validateField(field, customer[field]);
    if (err) return err;
  }
  return null;
}
