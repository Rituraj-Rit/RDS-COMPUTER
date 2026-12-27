import assert from 'node:assert/strict';
import test from 'node:test';
import { mapPublicBusinessProfile, PUBLIC_BUSINESS_COLUMNS } from '../src/utils/publicBusinessProfile.js';

test('PUBLIC_BUSINESS_COLUMNS excludes private admin and tax/registration fields', () => {
  const cols = PUBLIC_BUSINESS_COLUMNS.split(',');
  for (const forbidden of [
    'clerk_user_id',
    'full_name',
    'profile_photo_url',
    'alternate_phone',
    'gst_number',
    'registration_number'
  ]) {
    assert.equal(cols.includes(forbidden), false);
  }
});

test('mapPublicBusinessProfile maps customer-facing business fields and omits private fields', () => {
  const mapped = mapPublicBusinessProfile({
    clerk_user_id: 'user_secret',
    full_name: 'Private Admin',
    profile_photo_url: 'https://example.com/private.jpg',
    alternate_phone: '+91 9000000000',
    gst_number: '22AAAAA0000A1Z5',
    business_name: 'RDS COMPUTER',
    business_logo_url: 'https://example.com/logo.png',
    tagline: 'Powering Your Digital World',
    address: '123 Main Road',
    city: 'Kolkata',
    support_phone: '+91 9876543210',
    support_whatsapp: '+91 9876543210',
    support_email: 'support@rdscomputer.example',
    google_maps_url: 'https://maps.google.com/?q=rds',
    website_url: 'https://rdscomputer.example',
    opening_time: '10:00 AM',
    closing_time: '08:00 PM',
    weekly_holiday: 'Sunday'
  });

  assert.equal(mapped.businessName, 'RDS COMPUTER');
  assert.equal(mapped.supportPhone, '+91 9876543210');
  assert.equal(mapped.googleMapsUrl, 'https://maps.google.com/?q=rds');
  assert.equal('clerkUserId' in mapped, false);
  assert.equal('adminName' in mapped, false);
  assert.equal('gstNumber' in mapped, false);
});
