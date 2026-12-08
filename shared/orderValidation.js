// Shared customer validation used by both the checkout form and the /api/orders endpoint.
export function validateCustomer(customer = {}) {


  const requiredFields = {
    name: 'Full name',
    email: 'Email',
    phone: 'Phone number',
    address: 'Address',
    city: 'City',
    postalCode: 'Postal code',
    paymentMethod: 'Payment method',
  };

  for (let  field in requiredFields) 
    {

    if (!String(customer[field] || '').trim()) 
      
      {

      return requiredFields[field] + ' is required ';
    }
  }

  const email = String(customer.email).trim();


  if (!email.includes('@') || !email.includes('.'))
     {

    return 'Please enter a valid email address';

  }

  // Allow common phone formatting (+, spaces, dashes, parentheses) but enforce 10-15 real digits.
  const phone = String(customer.phone).trim();


  const phoneDigits = phone.replace(/\D/g, '');


  if  ( phoneDigits.length < 10 || phoneDigits.length > 15) {

    return 'Please enter a valid phone number (10 to 15 digits)';
  }


  if(!/^[+\d\s()-]+$/.test(phone)) {

    return 'Please enter a valid phone number (only digits, spaces, dashes, parentheses, and an optional leading + are allowed)';
  }

  // Make sure the street address has a reasonable length and isn't just punctuation.
  const address = String(customer.address).trim();


  if (address.length < 5 || address.length > 200)
     {


    return 'Street address must be between 5 and 200 characters';

  }


  if (!/[a-zA-Z0-9]/.test(address)) {

    return 'Please enter a valid street address';

  }

  // City names should contain letters (no numbers) and allow spaces, dots, hyphens, or apostrophes.
  const city = String(customer.city).trim();


  if (city.length < 2 || city.length > 60) {

    return 'City must be between 2 and 60 characters';

  }

  if (!/^[a-zA-Z\s.'-]+$/.test(city)) {
    return 'Please enter a valid city name';

  }

  return null;
}
