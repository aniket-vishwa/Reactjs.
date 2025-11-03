import React from 'react';
import { Menu } from 'lucide-react';
import logo from '/src/images/logo.png'; // Adjust path as needed


const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-sm font-sans"> {/* Added font-sans */}
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          {/* <Sparkles className="h-6 w-6 text-primary" /> Changed color to primary */}
          <img src={logo} alt="ReflectWithin" className="h-10" onClick={() => window.location.href = 'https://reflectwithin.in/'} />
        </div>
        
        {/* Navigation links (if you uncomment them) */}
        <nav className="hidden md:flex space-x-8">
          <a href="/" className="text-gray-600 hover:text-primary transition-colors">Home</a> {/* Hover to primary */}
          {/* If you add other links, apply consistent styling */}
          {/* <a href="#" className="text-gray-600 hover:text-primary transition-colors">Services</a> */}
          {/* <a href="#" className="text-gray-600 hover:text-primary transition-colors">Our Team</a> */}
          {/* <a href="#" className="text-gray-600 hover:text-primary transition-colors">About Us</a> */}
          {/* <a href="#" className="text-primary font-medium">Book Now</a> */} {/* Example for Book Now */}
        </nav>
        
        {/* Mobile menu button */}
        <button className="md:hidden">
          <Menu className="h-6 w-6 text-gray-700" /> {/* Kept gray-700 for mobile menu icon */}
        </button>
      </div>
    </header>
  );
};

export default Header;