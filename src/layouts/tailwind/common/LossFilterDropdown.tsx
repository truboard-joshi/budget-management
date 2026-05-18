import { Check, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import MenuDropdown from "./Menu";
import Button from "./Button";

interface DropdownProps {
  lossKeys: string[];
  selectedKeys: string[];
  onApply: (keys: string[]) => void;
}

const LossFilterDropdown = ({ lossKeys, selectedKeys, onApply }: DropdownProps) => {
  const [search, setSearch] = useState<string>("");
  const [tempKeys, setTempKeys] = useState<string[]>(selectedKeys);
  const [opened, setOpened] = useState<boolean>(false);

  // sync fix
  useEffect(() => {
    setTempKeys(selectedKeys);
  }, [selectedKeys]);

  const filtered = useMemo(() => {
    return lossKeys.filter(k => k.toLowerCase().includes(search.toLowerCase()));
  }, [lossKeys, search]);

  const toggle = (key: string) => {
    setTempKeys(prev => (prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]));
  };

  const handleApply = () => {
    onApply(tempKeys);
    setOpened(false); // close dropdown
  };

  const handleSelectAll = () => setTempKeys(lossKeys);
  const handleUnselectAll = () => setTempKeys([]);

  return (
    <MenuDropdown name='Filter Loss' position='bottom' align='right' isOpen={opened} onToggle={setOpened} size='xs'>
      <div className='w-64'>
        <input
          type='text'
          placeholder='Search loss...'
          value={search}
          onChange={e => setSearch(e.target.value)}
          className='w-60 h-8 border rounded p-2 m-2 mb-0 text-sm'
        />

        <div className='flex justify-between gap-1 p-2'>
          <button
            onClick={handleSelectAll}
            className='flex items-center w-full h-6 gap-1 p-1 text-sm border rounded font-medium transition-all text-truboard-primary hover:text-white hover:bg-truboard-primary border-truboard-primary'>
            <Check size={12} /> Select All
          </button>

          <button
            onClick={handleUnselectAll}
            className='flex items-center w-full h-6 gap-1 p-1 text-sm border rounded font-medium transition-all text-truboard-primary hover:text-white hover:bg-truboard-primary border-truboard-primary'>
            <X size={12} /> Unselect All
          </button>
        </div>

        <div className='max-h-40 overflow-y-auto flex flex-col gap-1 p-2'>
          {filtered.map(key => (
            <label key={key} className='flex gap-2 text-sm cursor-pointer'>
              <input type='checkbox' checked={tempKeys.includes(key)} onChange={() => toggle(key)} />
              {key}
            </label>
          ))}
        </div>

        <div className='p-2'>
          <Button onClick={handleApply} size='sm' variant='filled' fullWidth>
            Apply
          </Button>
        </div>
      </div>
    </MenuDropdown>
  );
};

export default LossFilterDropdown;
