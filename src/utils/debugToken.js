// ============================================
// 🔍 HERRAMIENTA DE DEBUG PARA TOKEN Y USUARIO
// ============================================
// Uso: importa y ejecuta debugCurrentUser() en la consola

export const debugCurrentUser = () => {
  console.log('='.repeat(60));
  console.log('🔍 DEBUG - INFORMACIÓN COMPLETA DEL USUARIO');
  console.log('='.repeat(60));
  
  // 1. Ver el token
  const token = localStorage.getItem('authToken');
  console.log('\n📝 1. TOKEN RAW:');
  console.log(token ? token.substring(0, 50) + '...' : 'NO HAY TOKEN');
  
  // 2. Nota sobre decodificación
  console.log('\n🔒 2. INFO TOKEN:');
  console.log('Xano entrega JWE/CWE; no se decodifica en cliente.');
  
  // 3. Ver usuario en localStorage
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      console.log('\n👤 3. USUARIO EN LOCALSTORAGE:');
      console.log(user);
      
      console.log('\n🎭 4. ROL DEL USUARIO:');
      console.log('Rol:', user.rol);
      console.log('Tipo:', typeof user.rol);
      
      console.log('\n📋 5. TODAS LAS PROPIEDADES DEL USUARIO:');
      console.log(Object.keys(user));
    } catch (error) {
      console.error('❌ Error al parsear usuario:', error);
    }
  } else {
    console.log('\n❌ 3. NO HAY USUARIO EN LOCALSTORAGE');
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('💡 COPIA TODA ESTA INFORMACIÓN Y PÉGALA AL ASISTENTE');
  console.log('='.repeat(60));
};

// Hacer disponible en window para usar en consola
if (typeof window !== 'undefined') {
  window.debugCurrentUser = debugCurrentUser;
}

export default debugCurrentUser;

