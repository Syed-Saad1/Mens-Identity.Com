import { Plus } from "lucide-react";

export default function SavedAddressList({
  addresses = [],
  selectedAddressId,
  onSelect,
  onAddNew,
  onDelete,
  onSetDefault,
  disabled = false,
}) {
  return (
    <section className="bg-white border border-slate-200 rounded-xl p-4 lg:p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-base">
          <span className="hidden lg:inline">Saved Addresses</span>

          <span className="lg:hidden">Saved Address</span>
        </h2>

        <button
          type="button"
          onClick={onAddNew}
          disabled={disabled}
          className="flex items-center gap-1 text-sm font-medium text-orange-700 hover:underline disabled:opacity-50"
        >
          <Plus size={18} />

          <span className="hidden lg:inline">Add New Address</span>

          <span className="lg:hidden">New</span>
        </button>
      </div>

      {addresses.length === 0 && (
        <p className="text-sm text-slate-500">
          No saved addresses. Enter your delivery details below.
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {addresses.map((address) => {
          const selected = selectedAddressId === address.id;

          return (
            <div
              key={address.id}
              className={`rounded-xl p-3 lg:p-4 ${
                selected
                  ? "border-2 border-primary"
                  : "border border-slate-200 hover:border-primary"
              }`}
            >
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="savedAddress"
                  checked={selected}
                  disabled={disabled}
                  onChange={() => onSelect(address.id)}
                  className="mt-1 accent-primary"
                />

                <div className="min-w-0 flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold">
                      {address.fullName}
                      {address.isDefault && " (Default)"}
                    </span>

                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        address.isDefault
                          ? "bg-green-50 text-green-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {address.city}
                    </span>
                  </div>

                  <p className="text-sm">{address.phone}</p>

                  <p className="text-sm text-slate-500 wrap-break-word">
                    {address.addressLine}
                  </p>
                </div>
              </label>

              <div className="flex flex-wrap gap-3 mt-3 ml-6">
                {!address.isDefault && (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onSetDefault(address.id)}
                    className="text-xs font-medium hover:underline disabled:opacity-50"
                  >
                    Set as default
                  </button>
                )}

                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onDelete(address.id)}
                  className="text-xs text-red-600 hover:underline disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
