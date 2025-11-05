import React, { useState } from 'react';
import Features from '../components/landing/Features';
import Footer from '../components/landing/Footer';
import HeroSection from '../components/landing/HeroSection';
import Navbar from '../components/landing/Navbar';
import RoleLoginModal from '../components/landing/RoleLoginModal';
import Testimonials from '../components/landing/Testimonials';

export default function Landing() {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const handleLoginClick = () => {
    setIsLoginModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsLoginModalOpen(false);
  };

  const handleBookConsultation = () => {
    setIsLoginModalOpen(true);
  };

  const handleLearnMore = () => {
    // Scroll to features section
    const element = document.querySelector('#services');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <Navbar onLoginClick={handleLoginClick} />

      {/* Hero Section */}
      <HeroSection 
        onBookConsultation={handleBookConsultation}
        onLearnMore={handleLearnMore}
      />

      {/* Features Section */}
      <Features />

      {/* Testimonials/Impact Section */}
      <Testimonials />

      {/* Login Modal */}
      <RoleLoginModal isOpen={isLoginModalOpen} onClose={handleCloseModal} />

      {/* Footer */}
      <Footer />
    </div>
  );
}
