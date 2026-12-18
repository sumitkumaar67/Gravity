function Tabs({ tabs, activeTab, onChange }) {
  return (
    <div
      className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`rounded-btn px-4 py-2 text-sm font-medium transition ${
              isActive
                ? "bg-primary text-white"
                : "border border-slate-200 bg-surface text-slate-700 hover:border-primary hover:text-primary"
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
