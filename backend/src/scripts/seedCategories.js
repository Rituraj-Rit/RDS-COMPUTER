import 'dotenv/config';
import { supabase } from '../config/supabase.js';
import { toSlug } from '../utils/slug.js';
import { throwDatabaseError } from '../utils/database.js';

const names = [
  'Laptop',
  'Desktop Computer',
  'CPU',
  'Keyboard',
  'Mouse',
  'Monitor',
  'Printer',
  'CCTV Camera',
  'Speakers',
  'Headphones',
  'Computer Accessories',
  'Other Products'
];

const { error } = await supabase
  .from('categories')
  .upsert(names.map((name) => ({ name, slug: toSlug(name) })), {
    onConflict: 'slug',
    ignoreDuplicates: true
  });
throwDatabaseError(error);
console.log(`Ensured ${names.length} default product categories exist.`);
