import { Search } from "lucide-react";
import Input from "../Input";

interface TableSearchInutProps {
  value: string;
  onChange: (value: string) => void;
}

const TableSearchInput = ({ value, onChange }: TableSearchInutProps) => (
  <div className="relative w-full mb-4 md:max-w-xs">
    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
      <Search className="w-5 h-5 text-gray-400" />
    </div>
    <Input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Filter table"
    />
  </div>
);

export default TableSearchInput;
