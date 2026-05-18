import TruGreenLogo from "../../assets/TRUGREEN_LOGO.png";
import Navbar from "./Navbar";

interface HeaderProps {
  isExpanded?: boolean;
  toggleNavbar?: () => void;
}

const Header: React.FC<HeaderProps> = () => {
  return (
    <div className='flex justify-between items-center bg-white p-2'>
      <img src={TruGreenLogo} alt='truGreen-logo' className='ml-6 md:ml-0 h-5 md:h-8' />

      <Navbar position='header' />

      {/* <div className="hidden md:block">
        <UserInfoCard />
      </div> */}
    </div>
  );
};

export default Header;
