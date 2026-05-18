import { ChevronRight, Home } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ items }) => {
  return (
    <nav aria-label="Breadcrumb" className="p-1.5">
      <ol className="flex flex-wrap items-center space-x-1 sm:space-x-2 md:space-x-3">
        <li className="flex-shrink-0">
          <a
            href="/"
            className="flex items-center text-gray-500 hover:text-gray-700"
          >
            <Home className="size-3 md:size-3.5" />
          </a>
        </li>

        {items.map((item, index) => (
          <li key={item.href} className="flex items-center">
            <ChevronRight className="size-3 md:size-3.5 text-gray-400" />
            {index === items.length - 1 ? (
              <span className="text-gray-700 font-medium text-xs md:text-sm">
                {item.label}
              </span>
            ) : (
              <a
                href={item.href}
                className="text-gray-500 hover:text-gray-700 text-xs md:text-sm"
              >
                {item.label}
              </a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumb;
