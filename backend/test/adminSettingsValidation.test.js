import assert from 'node:assert/strict';
import test from 'node:test';
import { mapAdminSettings, parseAdminSettingsInput } from '../src/utils/adminSettingsValidation.js';

test('parseAdminSettingsInput allows all optional fields to be empty', () => {
  const parsed = parseAdminSettingsInput({});
  assert.equal(parsed.full_name, '');
  assert.equal(parsed.gst_number, '');
  assert.equal(parsed.pin_code, '');
  assert.equal(parsed.support_email, '');
  assert.equal(parsed.google_maps_url, '');
  assert.equal(parsed.tagline, '');
  assert.equal(parsed.description, '');
  assert.equal(parsed.landmark, '');
  assert.equal(parsed.website_url, '');
});

test('parseAdminSettingsInput maps frontend fields to actual Supabase columns and normalizes values', () => {
  const parsed = parseAdminSettingsInput({
    adminName: '  Rituraj  ',
    mobileNumber: '+91 9876543210',
    alternateMobileNumber: '+91 9123456789',
    profilePictureUrl: 'https://res.cloudinary.com/demo/image/upload/photo.jpg',
    storeName: 'RDS COMPUTER',
    storeLogoUrl: 'https://res.cloudinary.com/demo/image/upload/logo.png',
    pinCode: '700001',
    gstNumber: '22aaaaa0000a1z5',
    businessRegistrationNumber: 'REG-123',
    supportEmail: 'Support@RDSComputer.example',
    whatsappSupportNumber: '+91 9876543210',
    googleMapsUrl: 'https://maps.google.com/?q=rds',
    businessTagline: 'Powering Your Digital World',
    businessDescription: 'Laptop & desktop showroom',
    businessAddress: '123 Tech Street',
    landmark: 'Near Main Market',
    websiteUrl: 'https://rdscomputer.example'
  });

  assert.equal(parsed.full_name, 'Rituraj');
  assert.equal(parsed.mobile_number, '+91 9876543210');
  assert.equal(parsed.alternate_phone, '+91 9123456789');
  assert.equal(parsed.profile_photo_url, 'https://res.cloudinary.com/demo/image/upload/photo.jpg');
  assert.equal(parsed.business_name, 'RDS COMPUTER');
  assert.equal(parsed.business_logo_url, 'https://res.cloudinary.com/demo/image/upload/logo.png');
  assert.equal(parsed.pin_code, '700001');
  assert.equal(parsed.gst_number, '22AAAAA0000A1Z5');
  assert.equal(parsed.registration_number, 'REG-123');
  assert.equal(parsed.support_email, 'support@rdscomputer.example');
  assert.equal(parsed.support_whatsapp, '+91 9876543210');
  assert.equal(parsed.google_maps_url, 'https://maps.google.com/?q=rds');
  assert.equal(parsed.tagline, 'Powering Your Digital World');
  assert.equal(parsed.description, 'Laptop & desktop showroom');
  assert.equal(parsed.address, '123 Tech Street');
  assert.equal(parsed.landmark, 'Near Main Market');
  assert.equal(parsed.website_url, 'https://rdscomputer.example');

  const mapped = mapAdminSettings(parsed);
  assert.equal(mapped.adminName, 'Rituraj');
  assert.equal(mapped.gstNumber, '22AAAAA0000A1Z5');
  assert.equal(mapped.pinCode, '700001');
  assert.equal(mapped.websiteUrl, 'https://rdscomputer.example');
});

test('parseAdminSettingsInput rejects invalid phone, PIN, GST, email, and URLs', () => {
    assert.throws(() => parseAdminSettingsInput({ mobileNumber: '123' }), { status: 400 });
    assert.throws(() => parseAdminSettingsInput({ pinCode: '12345' }), { status: 400 });
    assert.throws(() => parseAdminSettingsInput({ gstNumber: 'INVALIDGST' }), { status: 400 });
    assert.throws(() => parseAdminSettingsInput({ supportEmail: 'not-an-email' }), { status: 400 });
    assert.throws(() => parseAdminSettingsInput({ googleMapsUrl: 'ftp://bad-url' }), { status: 400 });
    assert.throws(() => parseAdminSettingsInput({ websiteUrl: 'not-a-url' }), { status: 400 });
});

