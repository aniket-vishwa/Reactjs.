import React from 'react';
import { Phone, Mail, Facebook, Instagram } from 'lucide-react';
import logo from '../../src/images/logo-back.png'; // Adjust path as needed

const Footer: React.FC = () => {
  return (
    <footer className="bg-black text-white py-12 font-sans"> {/* Added font-sans */}
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between">
          <div className="mb-8 md:mb-0">
            <div className="flex items-center space-x-2 mb-4">
              {/* <Sparkles className="h-6 w-6 text-primary" /> Changed color to primary */}
              <img src={logo} alt="Reflect Within" className="h-10" />
            </div>
            <p className="max-w-xs text-gray-400">
              Dedicated to providing compassionate, evidence-based therapy services to support your mental health journey.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-medium mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li><a href="https://reflectwithin.in/about-rw/" target="_blank" className="text-gray-400 hover:text-primary transition-colors">About RW</a></li> {/* Hover to primary */}
                <li><a href="https://reflectwithin.in/blogs/" target="_blank" className="text-gray-400 hover:text-primary transition-colors">Blogs</a></li> {/* Hover to primary */}
                <li><a href="https://reflectwithin.in/faq/" target="_blank" className="text-gray-400 hover:text-primary transition-colors">FAQ</a></li> {/* Hover to primary */}
                <li><a href="https://reflectwithin.in/team/" target="_blank" className="text-gray-400 hover:text-primary transition-colors">Our Team</a></li> {/* Hover to primary */}
                <li><a href="https://reflectwithin.in/contact-us/" target="_blank" className="text-gray-400 hover:text-primary transition-colors">Contact Us</a></li> {/* Hover to primary */}
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-medium mb-4">Important Links</h3>
              <ul className="space-y-2">
                <li><a href="https://reflectwithin.in/disclaimer/" target="_blank" className="text-gray-400 hover:text-primary transition-colors">Disclaimer</a></li> {/* Hover to primary */}
                <li><a href="https://reflectwithin.in/cancellation-and-refund-policy/" target="_blank" className="text-gray-400 hover:text-primary transition-colors">Refund & Cancellation Policy</a></li> {/* Hover to primary */}
                <li><a href="https://booking.reflectwithin.in/privacy-policy" target="_blank" className="text-gray-400 hover:text-primary transition-colors">Privacy Policy</a></li> {/* Hover to primary */}
                <li><a href="https://booking.reflectwithin.in/terms-and-conditions" target="_blank" className="text-gray-400 hover:text-primary transition-colors">Terms and Conditions</a></li> {/* Hover to primary */}
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-medium mb-4">Contact Info</h3>
              <ul className="space-y-2">
                <li className="flex items-center space-x-2">
                  <Phone className="h-4 w-4 text-primary" /> {/* Changed icon color to primary */}
                  <span className="text-gray-400">+91 8928-467-288</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Mail className="h-4 w-4 text-primary" /> {/* Changed icon color to primary */}
                  <span className="text-gray-400">info@reflectwithin.in</span>
                </li>
                <li className="pt-2">
                  <div className="flex items-center space-x-4">
                    <a href="https://www.facebook.com/reflectwithin.in/" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors" aria-label="Facebook">
                      <Facebook className="h-5 w-5" />
                    </a>
                    <a href="https://www.instagram.com/reflectwithin.in/" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors" aria-label="Instagram">
                      <Instagram className="h-5 w-5" />
                    </a>
                    <a href="https://www.pinterest.com/reflectwithin" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors" aria-label="Pinterest">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                        <path d="M12 2C6.486 2 2 6.201 2 11.5c0 3.8 2.34 7.043 5.642 8.36-.078-.71-.148-1.803.031-2.582.16-.69 1.033-4.395 1.033-4.395s-.263-.524-.263-1.297c0-1.216.706-2.126 1.586-2.126.748 0 1.108.563 1.108 1.237 0 .754-.48 1.883-.728 2.928-.206.872.438 1.584 1.3 1.584 1.56 0 2.756-1.645 2.756-4.016 0-2.1-1.508-3.566-3.662-3.566-2.494 0-3.96 1.87-3.96 3.804 0 .753.289 1.562.651 2.001.072.087.083.163.061.252-.067.276-.217.872-.246.994-.039.162-.128.197-.297.119-1.11-.519-1.805-2.147-1.805-3.456 0-2.811 2.043-5.393 5.888-5.393 3.089 0 5.492 2.203 5.492 5.151 0 3.07-1.933 5.539-4.618 5.539-0.903 0-1.752-.468-2.043-1.022l-.556 2.116c-.2.772-.744 1.74-1.109 2.331.833.257 1.712.397 2.626.397 5.514 0 10-4.201 10-9.5S17.514 2 12 2z"/>
                      </svg>
                    </a>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-gray-700 text-gray-400 text-sm text-center">
          <p>&copy; {new Date().getFullYear()} Reflect Within. All rights reserved. Powered by <a href="https://datavoice.co.in/" target="_blank" className="text-gray-400 hover:text-primary transition-colors">DataVoice</a></p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;