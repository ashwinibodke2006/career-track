
import { supabase } from './supabase';

async function testConnection() {
  const { data, error } = await supabase
    .from('applications')
    .select('id')
    .limit(1);

  if (error) {
    console.error('Supabase connection failed:', error.message);
  } else {
    console.log('Supabase connected successfully!');
    console.log('Database response:', data);
  }
}

testConnection();
