import { ChevronDown, ChevronUp, Search, X } from "lucide-react";
import { ReactNode, useEffect, useRef, useState, Children, cloneElement, isValidElement } from "react";
import { cn } from "../../../utils/cn";
import Button from "./Button";

interface DropdownProps {
  name: string;
  children: ReactNode;
  isOpen?: boolean;
  onToggle?: (open: boolean) => void;
  color?: "primary" | "secondary" | "success" | "danger" | "warning" | "info";
  variant?: "filled" | "outline" | "light";
  position?: "bottom" | "top";
  size?: "xxs" | "xs" | "sm" | "md" | "lg";
  align?: "left" | "right";
  className?: string;
  buttonClassName?: string;
  openOnHover?: boolean;
  fullWidth?: boolean;
  actionIcon?: ReactNode;
  searchable?: boolean;
  searchPlaceholder?: string;
  onSearch?: (searchTerm: string) => void;
}

const MenuDropdown: React.FC<DropdownProps> = ({
  name,
  children,
  position = "bottom",
  variant = "filled",
  size = "sm",
  color = "primary",
  align = "left",
  className = "",
  buttonClassName = "",
  openOnHover = false,
  actionIcon,
  fullWidth = false,
  isOpen: controlledOpen,
  onToggle,
  searchable = false,
  searchPlaceholder = "Search...",
  onSearch,
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isOpen = controlledOpen ?? internalOpen;
  const setIsOpen = (open: boolean) => {
    setInternalOpen(open);
    onToggle?.(open);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    if (onSearch) {
      onSearch(value);
    }
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    if (onSearch) {
      onSearch("");
    }
    searchInputRef.current?.focus();
  };

  // Filter children based on search term
  const filterChildren = (children: ReactNode, searchTerm: string): ReactNode => {
    if (!searchTerm) return children;

    const getTextContent = (node: ReactNode): string => {
      if (typeof node === "string" || typeof node === "number") return String(node);
      if (!isValidElement(node)) return "";

      const props = node.props as any;
      if (props.label) return String(props.label);
      if (props.children) return getTextContent(props.children);
      return "";
    };

    const filterNode = (child: ReactNode): ReactNode | null => {
      if (!isValidElement(child)) return child;

      const textContent = getTextContent(child);
      const matchesSearch = textContent.toLowerCase().includes(searchTerm.toLowerCase());

      // If the node has children, recursively filter them
      const props = child.props as any;
      if (props.children) {
        const filteredChildren = Children.toArray(props.children).map(filterNode).filter(Boolean);

        // If this node matches or has matching children, include it
        if (matchesSearch || filteredChildren.length > 0) {
          return cloneElement(child, {}, filteredChildren.length > 0 ? filteredChildren : props.children);
        }
        return null;
      }

      // For leaf nodes, include if they match
      return matchesSearch ? child : null;
    };

    const filtered = Children.toArray(children).map(filterNode).filter(Boolean);

    return filtered.length > 0 ? filtered : <div className='px-4 py-2 text-sm text-gray-500'>No results found</div>;
  };

  const filteredChildren = searchable ? filterChildren(children, searchTerm) : children;

  useEffect(() => {
    if (!isOpen) {
      // Reset search term when dropdown closes
      setSearchTerm("");
      if (onSearch) {
        onSearch("");
      }
      return;
    }

    // Focus search input when dropdown opens
    if (searchable && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const dropdownPositionClass = position === "bottom" ? "top-full mt-2" : "bottom-full mb-2";
  const dropdownAlignClass = align === "right" ? "right-0" : "left-0";

  return (
    <div
      ref={dropdownRef}
      className='relative inline-block text-left'
      onMouseEnter={openOnHover ? () => setIsOpen(true) : undefined}
      onMouseLeave={openOnHover ? () => setIsOpen(false) : undefined}>
      <div onClick={!openOnHover ? () => setIsOpen(!isOpen) : undefined} className='flex items-center cursor-pointer'>
        {actionIcon ? (
          <div className='relative overflow-visible'>{actionIcon}</div>
        ) : (
          <Button variant={variant} color={color} size={size} className={buttonClassName} fullWidth={fullWidth}>
            <div className='flex items-center'>
              {name}
              <span className='ml-2'>{isOpen ? <ChevronUp className='size-3' /> : <ChevronDown className='size-3' />}</span>
            </div>
          </Button>
        )}
      </div>

      {isOpen && (
        <div className={cn("absolute z-20 bg-white border border-gray-200 rounded-md shadow-lg", dropdownPositionClass, dropdownAlignClass, className)}>
          {searchable && (
            <div className='p-2 border-b border-gray-200'>
              <div className='relative'>
                <Search className='absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400' size={16} />
                <input
                  ref={searchInputRef}
                  type='text'
                  value={searchTerm}
                  onChange={handleSearchChange}
                  placeholder={searchPlaceholder}
                  className='w-full pl-8 pr-8 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  onClick={e => e.stopPropagation()}
                />
                {searchTerm && (
                  <button
                    onClick={handleClearSearch}
                    className='absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none'
                    type='button'>
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
          )}
          {filteredChildren}
        </div>
      )}
    </div>
  );
};

export default MenuDropdown;
