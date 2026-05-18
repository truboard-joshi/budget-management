import React, { useState, useEffect, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  // X,
  Menu,
  ArrowRightLeft,
  ExternalLink,
  X,
} from "lucide-react";

import TruGreenLogo from "../../../assets/TRUGREEN_LOGO.png";
import { DEFAULT_NAV_ITEMS, NavItem } from "./menu";

// NavItem Component
const NavItemComponent: React.FC<{
  item: NavItem;
  isExpanded: boolean;
  level?: number;
  onToggle: (item: NavItem) => void;
  setIsExpanded: (isExpanded: boolean) => void;
  parentKey?: string;
  clickCountsRef: React.MutableRefObject<Record<string, number>>;
}> = ({ item, isExpanded, level = 0, onToggle, setIsExpanded, clickCountsRef }) => {
  const RenderNavLink = () => {
    return (
      <NavLink
        to={item.path ?? "/"}
        title={item?.subTitle ?? item.title}
        target={item?.isExternal ? "_blank" : undefined}
        rel={item?.isExternal ? "noreferrer" : undefined}
        className={({ isActive }) =>
          `group flex items-center justify-center p-1 rounded-sm text-base font-medium transition-colors hover:bg-gray-100 ${
            item?.type === "link" ? "text-gray-800 font-semibold" : "text-gray-600"
          } ${isActive ? "bg-gray-50 hover:bg-gray-100 font-semibold" : ""}`
        }>
        <span className='text-gray-500'>{item.icon}</span>
        {isExpanded && (
          <>
            <span className='ml-2 transition-opacity max-[767px]:text-xs min-[768px]:text-sm truncate flex items-center justify-between w-full'>
              {item.title}
            </span>
            {item.isExternal && (
              <span className='ml-2 flex items-center opacity-0 group-hover:opacity-100 transition-opacity duration-200'>
                <ExternalLink size={16} className='text-gray-500' />
              </span>
            )}
          </>
        )}
      </NavLink>
    );
  };

  const RenderParentNavItem = () => {
    const navigate = useNavigate();
    const onClick = () => {
      if (item.title === "Cliend Dashboards") {
        navigate("/client-dashboard");
      } else if (item.type === "parent" && item.key !== "") {
        setIsExpanded(true);
        onToggle(item);
      } else {
        navigate(item.path ?? "/");
      }
    };

    return (
      <>
        <button
          role={item.type === "parent" ? "button" : "link"}
          onClick={onClick}
          title={item.title}
          className={`
          w-full flex gap-1 items-start text-gray-800 hover:bg-gray-100 rounded-sm 
          p-1 transition-colors font-medium
          ${isExpanded ? "min-[768px]:flex justify-between" : "max-[767px]:hidden min-[768px]:flex justify-center"}
        `}>
          <div className='flex items-center space-x-2'>
            <span className='text-gray-600'>{item.icon}</span>
            {isExpanded && <span className='transition-opacity font-semibold max-[767px]:text-xs min-[768px]:text-sm'>{item.title}</span>}
          </div>

          <div className='flex items-center space-x-0.5'>
            {item.type === "parent" && isExpanded && (
              <>
                <ChevronDown
                  size={16}
                  className={`ml-1 md:ml-0 transform transition-transform duration-200 text-gray-400 ${item.isOpen ? "rotate-180" : ""}`}
                />
              </>
            )}
          </div>
        </button>

        <div
          className={`
          mt-1 ml-3 overflow-hidden transition-all duration-200 border-l-2 border-dotted border-gray-400
          ${item.isOpen ? "" : "hidden"}
        `}>
          {item.children?.map((child, index) => (
            <NavItemComponent
              key={index}
              item={child}
              isExpanded={isExpanded}
              level={level + 1}
              onToggle={onToggle}
              setIsExpanded={setIsExpanded}
              parentKey={item.key}
              clickCountsRef={clickCountsRef}
            />
          ))}
        </div>

        {item?.showDivider && <hr className='border-t border-gray-300 my-1' />}
      </>
    );
  };

  return item.type === "parent" ? <RenderParentNavItem /> : <RenderNavLink />;
};

const Navbar: React.FC<{ position: "sidebar" | "header" }> = ({ position }) => {
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(window.innerWidth >= 768);
  const [navItems, setNavItems] = useState<NavItem[]>(DEFAULT_NAV_ITEMS);
  const clickCountsRef = useRef<Record<string, number>>({});

  useEffect(() => {
    if (!isExpanded) {
      setNavItems(prevItems => prevItems.map(item => ({ ...item, isOpen: false })));
    }
  }, [isExpanded]);

  const toggleNavItem = (targetItem: NavItem) => {
    setNavItems(prevItems => prevItems.map(item => (item === targetItem ? { ...item, isOpen: !item.isOpen } : { ...item, isOpen: false })));
  };

  const RenderNavbarContent = () => (
    <>
      {/* Mobile Toggle */}
      {!isExpanded && (
        <div className='max-[767px]:block min-[768px]:hidden absolute top-2 -right-6 items-center'>
          <button onClick={() => setIsExpanded(!isExpanded)} aria-label='Toggle sidebar'>
            <Menu size={20} className='text-white cursor-pointer' />
          </button>
        </div>
      )}

      {/* Menu Toggle */}
      <div className='min-[768px]:block w-full'>
        {isExpanded ? (
          <>
            {/* Desktop Expanded View */}
            <div className='max-[767px]:hidden min-[768px]:flex items-center justify-between p-1 border-b border-gray-200'>
              <img src={TruGreenLogo} alt='truGreen-logo' className='h-10 w-auto object-contain' onClick={() => navigate("/")} />
              <button onClick={() => setIsExpanded(false)} className='hover:bg-gray-100 rounded-md p-1 transition-colors' aria-label='Collapse sidebar'>
                <ArrowRightLeft size={20} strokeWidth={1.5} className='text-truboard-primary' />
              </button>
            </div>

            {/* Mobile Expanded View */}
            <div className='max-[767px]:flex min-[768px]:hidden justify-between items-center p-2 border-b border-gray-200'>
              <button onClick={() => setIsExpanded(false)} aria-label='Close sidebar' className='hover:bg-gray-100 rounded-md transition-colors'>
                <X size={20} className='text-truboard-primary' />
              </button>
              <img src={TruGreenLogo} alt='truGreen-logo' className='h-8 w-auto object-contain' onClick={() => navigate("/")} />
            </div>
          </>
        ) : (
          <div className='flex flex-col items-center space-y-4 p-2.5 pb-1'>
            <img src='/favicon.png' alt='TruGreen Logo' className='w-6 h-6 object-contain' onClick={() => navigate("/")} />
            <button onClick={() => setIsExpanded(true)} aria-label='Open sidebar' className='hover:bg-gray-100 rounded-md p-1 transition-all'>
              <ArrowRightLeft size={20} className='text-truboard-primary' />
            </button>
          </div>
        )}
      </div>

      {/* Navigation Items */}
      <nav
        className={`p-1 space-y-1 overflow-y-auto h-full ${isExpanded ? "block" : "max-[767px]:hidden min-[768px]:block"}`}
        style={{ height: "calc(100vh - 95px)" }}>
        {navItems.map((item, index) => (
          <NavItemComponent
            key={index}
            item={item}
            isExpanded={isExpanded}
            onToggle={toggleNavItem}
            setIsExpanded={setIsExpanded}
            parentKey={undefined}
            clickCountsRef={clickCountsRef}
          />
        ))}
      </nav>
    </>
  );

  const sidebarClasses = `
    ${position === "sidebar" ? "max-[767px]:hidden min-[768px]:block relative sticky top-0 bottom-0 h-screen" : "fixed min-[768px]:hidden h-full"}
    top-0 left-0 z-50 bg-truboard-accent shadow-lg
    transition-all duration-300
    ${isExpanded ? "max-[767px]:w-48 min-[768px]:w-52 translate-x-0" : "max-[767px]:-translate-x-full min-[768px]:translate-x-0 min-[768px]:w-14"}
  `;

  return (
    <>
      <div className={`${sidebarClasses}`}>{RenderNavbarContent()}</div>

      {/* Overlay is only visible on mobile screens */}
      {position === "header" && isExpanded && (
        <div className='fixed inset-0 bg-black/50 z-40 transition-all min-[768px]:hidden' onClick={() => setIsExpanded(false)} />
      )}
    </>
  );
};

export default Navbar;
