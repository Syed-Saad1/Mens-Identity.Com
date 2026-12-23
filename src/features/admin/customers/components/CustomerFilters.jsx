"use client";

export default function CustomerFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}) {
  const inputClassName = `
    min-h-[40px] px-md bg-background
    border border-outline-variant rounded
    text-body-sm text-on-surface
    focus:outline-none focus:ring-2 focus:ring-primary/20
  `;

  return (
    <div
      className="bg-surface border border-outline-variant
        rounded-lg p-md flex flex-wrap items-center gap-md"
    >
      <input
        type="search"
        value={search}
        maxLength={100}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search by name, email or phone..."
        aria-label="Search customers"
        className={`${inputClassName} flex-1 min-w-0
          sm:min-w-55`}
      />

      <select
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        aria-label="Filter customer status"
        className={`${inputClassName} w-full sm:w-auto`}
      >
        <option value="">All Account Statuses</option>
        <option value="ACTIVE">Active</option>
        <option value="SUSPENDED">Suspended</option>
        <option value="DEACTIVATED">Deactivated</option>
      </select>
    </div>
  );
}
