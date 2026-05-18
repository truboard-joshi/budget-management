
import { cn } from "../../../utils/cn";

type Props = {
  allEquipments: string[];
  selectedEquipments: string[];
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  onSelectAll: () => void;
  onSelectItem: (item: string) => void;
  onReset: () => void;
  onApply: () => void;
};

const EquipmentFilterDropdown = ({ allEquipments, selectedEquipments, searchTerm, setSearchTerm, onSelectAll, onSelectItem, onReset, onApply }: Props) => {
  const filteredEquipments = allEquipments.filter(item => item.toLowerCase().includes(searchTerm.toLowerCase()));

  const isAllSelected = selectedEquipments.length === allEquipments.length;
  const isApplyDisabled = selectedEquipments.length === 0 || filteredEquipments.length === 0;

  return (
    <div className='p-1 space-y-1'>
      {/* 🔍 Search */}
      <input
        type='text'
        placeholder='Search equipment...'
        className='w-full px-2 py-1 border rounded text-sm'
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
      />

      {/* ✅ Select All */}
      <label className='flex items-center gap-1 cursor-pointer text-sm text-gray-700 leading-none px-1 py-1 rounded hover:bg-gray-200 transition-colors'>
        <input type='checkbox' className='accent-[#0f357b]' checked={isAllSelected} onChange={onSelectAll} />
        <span>All Equipment</span>
      </label>

      {/* ✅ List */}
      <div className='max-h-40 overflow-y-auto text-sm text-gray-700 space-y-1 mt-1'>
        {filteredEquipments.length > 0 ? (
          filteredEquipments.map((item, i) => (
            <label key={i} className='flex items-center gap-1 cursor-pointer leading-none px-1 py-1 rounded hover:bg-gray-200 transition-colors'>
              <input type='checkbox' className='accent-[#0f357b]' checked={selectedEquipments.includes(item)} onChange={() => onSelectItem(item)} />
              <span>{item}</span>
            </label>
          ))
        ) : (
          <div className='flex flex-col items-center justify-center py-6 text-center'>
            <span className='text-xs text-gray-400 '>No equipment matched</span>
          </div>
        )}
      </div>

      {/* Buttons */}
      <div className='flex justify-between pt-1 gap-2 border-t'>
        <button className='text-xs w-full px-2 py-1 bg-gray-200 rounded' onClick={onReset}>
          Reset
        </button>
        <button
          className={cn(
            "text-xs px-3 w-full py-1 rounded transition-all",
            isApplyDisabled ? "bg-gray-300 text-gray-500 cursor-not-allowed" : "bg-[#001D56] text-white hover:bg-[#003080]",
          )}
          onClick={onApply}
          disabled={isApplyDisabled}>
          Apply
        </button>
      </div>
    </div>
  );
};

export default EquipmentFilterDropdown;
