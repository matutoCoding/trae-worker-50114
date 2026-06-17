import { useState, ReactNode, Dispatch, SetStateAction } from 'react';

interface TabItem {
  key: string;
  label: string;
  content: ReactNode;
}

interface TabsProps {
  items: TabItem[];
  defaultKey?: string;
  activeKey?: string;
  onChange?: Dispatch<SetStateAction<string>>;
}

export default function Tabs({ items, defaultKey, activeKey: externalActiveKey, onChange }: TabsProps) {
  const [internalActiveKey, setInternalActiveKey] = useState(defaultKey || items[0]?.key);
  const activeKey = externalActiveKey ?? internalActiveKey;
  
  const setActiveKey = (key: string) => {
    if (onChange) {
      onChange(key);
    } else {
      setInternalActiveKey(key);
    }
  };

  return (
    <div>
      <div className="flex border-b border-gold-200 mb-6 gap-1">
        {items.map((item) => (
          <button
            key={item.key}
            onClick={() => setActiveKey(item.key)}
            className={`px-6 py-3 font-medium transition-all relative ${
              activeKey === item.key
                ? 'text-vermilion-600'
                : 'text-ink-500 hover:text-ink-700'
            }`}
          >
            {item.label}
            {activeKey === item.key && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-vermilion-gradient rounded-full"></span>
            )}
          </button>
        ))}
      </div>
      <div className="animate-fade-in">
        {items.find((item) => item.key === activeKey)?.content}
      </div>
    </div>
  );
}
