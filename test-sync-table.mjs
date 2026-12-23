import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://vpxqgxehmealrwbwmicm.supabase.co';
const supabaseKey = 'sb_publishable__SutQjL_GT6tiL8y5zbH4A_fdhP7taQ';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testTable() {
  try {
    // Intentar consultar la tabla
    const { data, error } = await supabase
      .from('sync_data')
      .select('*')
      .limit(1);
    
    if (error) {
      console.log('❌ Error:', error.message);
      console.log('   Código:', error.code);
      console.log('   Detalles:', error.details);
    } else {
      console.log('✅ Tabla sync_data EXISTE y es accesible');
      console.log('   Filas:', data?.length ?? 0);
      console.log('   Estructura OK para sincronización PC ↔ Celular');
    }
  } catch (err) {
    console.log('❌ Error de conexión:', err.message);
  }
}

testTable();
