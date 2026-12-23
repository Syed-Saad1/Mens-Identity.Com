export default function CustomerVerificationBadge({
  verified,
  detailed = false,
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap
        px-sm py-xs rounded-sm font-label text-label-sm
        ${
          verified
            ? "bg-success-container text-on-success-container"
            : "bg-warning-container text-on-warning-container"
        }`}
    >
      {verified ? (detailed ? "OTP Verified" : "Verified") : "Unverified"}
    </span>
  );
}
