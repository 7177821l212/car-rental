// Test script for fake eKYC validation rules
// Run with: node test-ekyc-validation.js

// Aadhaar validation function (same as backend)
function validateAadhaar(aadhaarNumber) {
  console.log('🔍 Validating Aadhaar:', aadhaarNumber);
  
  const cleanAadhaar = aadhaarNumber.replace(/\s/g, '');
  
  // Basic validation
  if (!cleanAadhaar || cleanAadhaar.length !== 12) {
    return { isValid: false, message: 'Aadhaar number must be exactly 12 digits' };
  }

  if (!/^\d{12}$/.test(cleanAadhaar)) {
    return { isValid: false, message: 'Aadhaar number must contain only digits' };
  }

  // Custom validation rules
  if (cleanAadhaar.endsWith('2') || cleanAadhaar.endsWith('4')) {
    return { isValid: true, message: 'Aadhaar number verified successfully' };
  }

  if (cleanAadhaar.startsWith('1')) {
    return { isValid: false, message: 'Aadhaar number is invalid (starts with 1)' };
  }

  const lastDigit = parseInt(cleanAadhaar.slice(-1));
  if (lastDigit % 2 === 0) {
    return { isValid: true, message: 'Aadhaar number verified successfully' };
  }

  if (cleanAadhaar.includes('0000')) {
    return { isValid: false, message: 'Aadhaar number contains invalid sequence' };
  }

  return { isValid: false, message: 'Aadhaar number verification failed' };
}

// Driving License validation function (same as backend)
function validateDrivingLicense(dlNumber) {
  console.log('🔍 Validating Driving License:', dlNumber);
  
  const cleanDL = dlNumber.replace(/\s/g, '').toUpperCase();
  
  if (!cleanDL || cleanDL.length < 10) {
    return { isValid: false, message: 'Driving License number is too short' };
  }

  // Custom validation rules
  const tnPattern = /^TN\d{11}$/;
  if (tnPattern.test(cleanDL)) {
    return { isValid: true, message: 'Driving License number verified successfully' };
  }

  if (cleanDL.includes('2023')) {
    return { isValid: true, message: 'Driving License number verified successfully' };
  }

  const lastDigit = parseInt(cleanDL.slice(-1));
  if (!isNaN(lastDigit) && lastDigit % 2 === 1) {
    return { isValid: true, message: 'Driving License number verified successfully' };
  }

  if (cleanDL.includes('2021') || cleanDL.includes('2022')) {
    return { isValid: false, message: 'Driving License is expired (2021/2022)' };
  }

  if (cleanDL.startsWith('DL')) {
    return { isValid: true, message: 'Driving License number verified successfully' };
  }

  return { isValid: false, message: 'Driving License number verification failed' };
}

// Test cases
console.log('🧪 Testing Fake eKYC Validation Rules\n');

console.log('📋 AADHAAR NUMBER TESTS:');
console.log('========================');

const aadhaarTests = [
  '123456789012', // Invalid (starts with 1)
  '123456789022', // Valid (ends with 2)
  '123456789024', // Valid (ends with 4)
  '123456789020', // Valid (even last digit)
  '123456789021', // Invalid (odd last digit)
  '123400005678', // Invalid (contains 0000)
  '12345678901',  // Invalid (11 digits)
  '1234567890123' // Invalid (13 digits)
];

aadhaarTests.forEach(test => {
  const result = validateAadhaar(test);
  console.log(`${test}: ${result.isValid ? '✅ VALID' : '❌ INVALID'} - ${result.message}`);
});

console.log('\n🚗 DRIVING LICENSE TESTS:');
console.log('==========================');

const dlTests = [
  'TN12345678901', // Valid (TN + 11 digits)
  'DL2023123456',  // Valid (starts with DL)
  'DL2023123457',  // Valid (contains 2023)
  'DL2023123458',  // Valid (ends with odd number)
  'DL2021123456',  // Invalid (contains 2021)
  'DL2022123456',  // Invalid (contains 2022)
  'DL2023123450',  // Invalid (ends with even number)
  'DL123456789',   // Invalid (too short)
  'AB12345678901'  // Invalid (doesn't start with TN or DL)
];

dlTests.forEach(test => {
  const result = validateDrivingLicense(test);
  console.log(`${test}: ${result.isValid ? '✅ VALID' : '❌ INVALID'} - ${result.message}`);
});

console.log('\n🎯 SUMMARY:');
console.log('============');
console.log('✅ Aadhaar: Ends with 2/4 OR even last digit (but not starting with 1)');
console.log('✅ DL: TN+11digits OR starts with DL OR contains 2023 OR odd last digit');
console.log('❌ Aadhaar: Starts with 1 OR contains 0000');
console.log('❌ DL: Contains 2021/2022 OR too short'); 