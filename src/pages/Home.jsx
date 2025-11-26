import React from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-50 via-primary-100 to-primary-200 py-20">
        <div className="container mx-auto px-8 md:px-16 lg:px-24">
          <div className="grid md:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
            <div className="space-y-6 animate-fade-in-up">
              <h2 className="text-6xl font-bold leading-tight" style={{ color: '#0d47a1' }}>
                Equipamiento de Calidad para Motociclistas
              </h2>
              <p className="text-xl text-gray-700 leading-relaxed">
                Encuentra todo lo que necesitas para tu pasión por las motos. 
                Cascos, chaquetas, guantes y más. 🏍️💨
              </p>
              <Link
                to="/productos"
                className="btn btn-primary btn-lg px-5 py-3 fw-bold shadow-lg"
                style={{ fontSize: '1.2rem', borderRadius: '50px' }}
              >
                <span>🛍️ Ver Productos</span>
                <span className="ms-2">→</span>
              </Link>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-primary-400 rounded-3xl blur-3xl opacity-20 animate-pulse-slow"></div>
              <img
                src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                alt="Motociclista con equipo de seguridad"
                className="relative w-full h-96 object-cover rounded-3xl shadow-2xl transform hover:scale-105 transition-all duration-500"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-8 md:px-16 lg:px-24 max-w-7xl">
          <h2 className="text-4xl font-bold text-center mb-5" style={{ color: '#0d47a1' }}>
            ¿Por qué BikerXtrem?
          </h2>
          <div className="row g-4">
            <div className="col-md-4">
              <div className="card border-primary border-3 h-100 text-center shadow-lg hover-shadow">
                <div className="card-body p-4">
                  <div className="text-6xl mb-3">🚀</div>
                  <h3 className="card-title text-primary fs-4 fw-bold mb-3">
                    Envío Rápido
                  </h3>
                  <p className="card-text text-gray-700">
                    Recibe tus productos en 24-48 horas
                  </p>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-info border-3 h-100 text-center shadow-lg hover-shadow">
                <div className="card-body p-4">
                  <div className="text-6xl mb-3">✨</div>
                  <h3 className="card-title text-info fs-4 fw-bold mb-3">
                    Calidad Garantizada
                  </h3>
                  <p className="card-text text-gray-700">
                    Productos certificados y de alta calidad
                  </p>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-secondary border-3 h-100 text-center shadow-lg hover-shadow">
                <div className="card-body p-4">
                  <div className="text-6xl mb-3">💬</div>
                  <h3 className="card-title text-secondary fs-4 fw-bold mb-3">
                    Soporte 24/7
                  </h3>
                  <p className="card-text text-gray-700">
                    Atención al cliente cuando la necesites
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ofertas Especiales */}
      <section className="py-16 bg-light">
        <div className="container px-8 md:px-16 lg:px-24">
          <h2 className="text-4xl font-bold text-center mb-5" style={{ color: '#0d47a1' }}>
            🔥 Ofertas Especiales
          </h2>
          <div className="row g-4 justify-content-center">
            <div className="col-md-6 col-lg-5">
              <div className="card border-primary border-start border-5 h-100 shadow-lg">
                <div className="card-body p-4">
                  <h3 className="card-title fs-3 fw-bold text-dark mb-3">
                    🎉 20% de descuento en cascos
                  </h3>
                  <p className="card-text text-muted mb-2">Todos los modelos participan</p>
                  <span className="badge bg-primary fs-6">Válido hasta fin de mes ⏰</span>
                </div>
              </div>
            </div>
            <div className="col-md-6 col-lg-5">
              <div className="card border-info border-start border-5 h-100 shadow-lg">
                <div className="card-body p-4">
                  <h3 className="card-title fs-3 fw-bold text-dark mb-3">
                    💰 Chaquetas desde $50.000
                  </h3>
                  <p className="card-text text-muted mb-2">Protección y estilo garantizado</p>
                  <span className="badge bg-info fs-6">Precios especiales 🏷️</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!user && (
        <section className="py-20 bg-gradient-to-r from-primary-600 via-primary-700 to-primary-800 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE0YzMuMzEgMCA2IDIuNjkgNiA2cy0yLjY5IDYtNiA2LTYtMi42OS02LTYgMi42OS02IDYtNnpNNiAxNGMzLjMxIDAgNiAyLjY5IDYgNnMtMi42OSA2LTYgNi02LTIuNjktNi02IDIuNjktNiA2LTZ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30"></div>
          <div className="container mx-auto px-8 md:px-16 lg:px-24 max-w-7xl text-center relative z-10">
            <h2 className="text-5xl font-bold mb-6 animate-fade-in-up">
              ¿Listo para empezar? 🏁
            </h2>
            <p className="text-2xl mb-8 opacity-90">
              Inicia sesión y disfruta de ofertas exclusivas
            </p>
            <Link
              to="/login"
              className="btn btn-light btn-lg px-5 py-3 fw-bold text-primary shadow-lg border border-primary"
              style={{ fontSize: '1.2rem', borderRadius: '50px', borderWidth: '2px' }}
            >
              <span>👤 Iniciar Sesión</span>
              <span className="ms-2">🚀</span>
            </Link>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

export default Home;

