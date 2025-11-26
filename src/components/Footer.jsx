import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-primary-900 text-white mt-16 border-t-4 border-primary-500">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Sección 1: Acerca de */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center">
                <span className="text-xl">🏍️</span>
              </div>
              <h3 className="text-2xl font-bold text-white">BikerXtrem</h3>
            </div>
            <p className="text-gray-300 leading-relaxed">
              Tu tienda de confianza para equipamiento de motociclistas. 
              Calidad, seguridad y estilo para tu pasión. 🏁
            </p>
          </div>

          {/* Sección 2: Contacto */}
          <div>
            <h4 className="text-lg font-semibold text-primary-300 mb-4">Contacto</h4>
            <div className="space-y-2 text-gray-300">
              <p>📧 info@bikerxtrem.cl</p>
              <p>📱 +56 9 1234 5678</p>
              <p>📍 Av. Principal 123, Santiago</p>
            </div>
          </div>

          {/* Sección 3: Horarios */}
          <div>
            <h4 className="text-lg font-semibold text-primary-300 mb-4">Horarios</h4>
            <div className="space-y-2 text-gray-300">
              <p>Lunes - Viernes: 9:00 - 18:00</p>
              <p>Sábados: 10:00 - 14:00</p>
              <p>Domingos: Cerrado</p>
            </div>
          </div>

          {/* Sección 4: Redes Sociales */}
          <div>
            <h4 className="text-lg font-semibold text-primary-300 mb-4">Síguenos</h4>
            <div className="flex flex-col space-y-3">
              <a
                href="#"
                className="flex items-center space-x-2 text-gray-300 hover:text-primary-300 transition-all hover:translate-x-2"
              >
                <span className="text-2xl">📘</span>
                <span>Facebook</span>
              </a>
              <a
                href="#"
                className="flex items-center space-x-2 text-gray-300 hover:text-pink-300 transition-all hover:translate-x-2"
              >
                <span className="text-2xl">📸</span>
                <span>Instagram</span>
              </a>
              <a
                href="#"
                className="flex items-center space-x-2 text-gray-300 hover:text-blue-300 transition-all hover:translate-x-2"
              >
                <span className="text-2xl">🐦</span>
                <span>Twitter</span>
              </a>
            </div>
          </div>
        </div>

        {/* Línea divisoria */}
        <div className="border-t border-gray-700 mt-8 pt-8 text-center">
          <p className="text-gray-400">
            © 2024 BikerXtrem. Todos los derechos reservados. | Hecho con ❤️ para motociclistas 🏍️
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

