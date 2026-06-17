import { useNavigate } from 'react-router-dom';
import Logo from '../assets/logo.svg';
import '../styles/Landing.css';

function Landing() {
  const navigate = useNavigate();

  return (
    <div className="landing-container">
      <img src={Logo} alt="Kitab" className="landing-logo" />
      <h1 className="landing-title">Kitab</h1>
      <div className="button-group">
        <button 
          className="nav-button"
          onClick={() => navigate('/staff/login')}
        >
          Staff Portal
        </button>
        <button 
          className="nav-button"
          onClick={() => navigate('/customer/books')}
        >
          Customer
        </button>
      </div>
    </div>
  );
}

export default Landing;
