function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function cleanStr(value, maxLength, label) {
  const str = typeof value === 'string' ? value.trim() : '';
  if (str.length > maxLength) {
    throw badRequest(`${label} must not exceed ${maxLength} characters.`);
  }
  return str;
}

function validatePhone(value, label) {
  const str = cleanStr(value, 24, label);
  if (!str) return '';
  const digits = str.replace(/\D/g, '');
  if (!/^[+\d][\d\s()-]{6,23}$/.test(str) || digits.length < 7 || digits.length > 15) {
    throw badRequest(`Enter a valid ${label.toLowerCase()}.`);
  }
  return str;
}

function validateEmail(value, label) {
  const str = cleanStr(value, 120, label).toLowerCase();
  if (!str) return '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)) {
    throw badRequest(`Enter a valid ${label.toLowerCase()}.`);
  }
  return str;
}

function validatePinCode(value) {
  const str = cleanStr(value, 12, 'PIN code');
  if (!str) return '';
  if (!/^\d{6}$/.test(str)) {
    throw badRequest('Enter a valid 6-digit PIN code.');
  }
  return str;
}

function validateGst(value) {
  const str = cleanStr(value, 20, 'GST number').toUpperCase();
  if (!str) return '';
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(str)) {
    throw badRequest('Enter a valid 15-character GST number.');
  }
  return str;
}

function validateUrl(value, label) {
  const str = cleanStr(value, 500, label);
  if (!str) return '';
  if (!/^https?:\/\/.+/i.test(str)) {
    throw badRequest(`${label} must start with http:// or https://.`);
  }
  return str;
}

export function parseAdminSettingsInput(body = {}) {
  return {
    full_name: cleanStr(body.fullName ?? body.adminName, 80, 'Admin full name'),
    profile_photo_url: validateUrl(body.profilePhotoUrl ?? body.profilePictureUrl, 'Profile photo URL'),
    mobile_number: validatePhone(body.mobileNumber, 'Mobile number'),
    alternate_phone: validatePhone(body.alternatePhone ?? body.alternateMobileNumber, 'Alternate phone number'),
    whatsapp_number: validatePhone(body.whatsappNumber, 'WhatsApp number'),
    business_name: cleanStr(body.businessName ?? body.storeName, 120, 'Business name'),
    business_logo_url: validateUrl(body.businessLogoUrl ?? body.storeLogoUrl, 'Business logo URL'),
    tagline: cleanStr(body.tagline ?? body.businessTagline, 140, 'Business tagline'),
    description: cleanStr(body.description ?? body.businessDescription, 1500, 'Business description'),
    address: cleanStr(body.address ?? body.businessAddress, 300, 'Full business address'),
    landmark: cleanStr(body.landmark, 140, 'Landmark'),
    city: cleanStr(body.city, 80, 'City'),
    state: cleanStr(body.state, 80, 'State'),
    pin_code: validatePinCode(body.pinCode),
    country: cleanStr(body.country, 80, 'Country'),
    gst_number: validateGst(body.gstNumber),
    registration_number: cleanStr(
      body.registrationNumber ?? body.businessRegistrationNumber,
      60,
      'Business registration number'
    ),
    support_phone: validatePhone(body.supportPhone, 'Customer support phone'),
    support_whatsapp: validatePhone(body.supportWhatsapp ?? body.whatsappSupportNumber, 'WhatsApp support number'),
    support_email: validateEmail(body.supportEmail, 'Support email'),
    opening_time: cleanStr(body.openingTime, 40, 'Opening time'),
    closing_time: cleanStr(body.closingTime, 40, 'Closing time'),
    weekly_holiday: cleanStr(body.weeklyHoliday, 40, 'Weekly holiday'),
    google_maps_url: validateUrl(body.googleMapsUrl, 'Google Maps location URL'),
    website_url: validateUrl(body.websiteUrl, 'Store website URL'),
  };
}

export function mapAdminSettings(row = {}) {
  return {
    adminName: row?.full_name || '',
    profilePictureUrl: row?.profile_photo_url || '',
    mobileNumber: row?.mobile_number || '',
    alternateMobileNumber: row?.alternate_phone || '',
    whatsappNumber: row?.whatsapp_number || '',
    storeName: row?.business_name || '',
    storeLogoUrl: row?.business_logo_url || '',
    businessTagline: row?.tagline || '',
    businessDescription: row?.description || '',
    businessAddress: row?.address || '',
    landmark: row?.landmark || '',
    city: row?.city || '',
    state: row?.state || '',
    pinCode: row?.pin_code || '',
    country: row?.country || '',
    gstNumber: row?.gst_number || '',
    businessRegistrationNumber: row?.registration_number || '',
    supportPhone: row?.support_phone || '',
    whatsappSupportNumber: row?.support_whatsapp || '',
    supportEmail: row?.support_email || '',
    openingTime: row?.opening_time || '',
    closingTime: row?.closing_time || '',
    weeklyHoliday: row?.weekly_holiday || '',
    googleMapsUrl: row?.google_maps_url || '',
    websiteUrl: row?.website_url || '',
    updatedAt: row?.updated_at || null,
  };
}
