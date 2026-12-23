"use client";

const inputClass =
  "min-h-11 w-full rounded border border-outline-variant bg-surface px-md text-body-md text-on-surface focus:outline-none focus:ring-1 focus:ring-primary";

export default function ContactForm({ supportEmail }) {
  function handleSubmit(event) {
    event.preventDefault();

    if (!supportEmail) return;

    const formData = new FormData(event.currentTarget);

    const name = formData.get("name");
    const email = formData.get("email");
    const orderNumber = formData.get("orderNumber");
    const message = formData.get("message");

    const subject = encodeURIComponent(
      `Product Support - ${orderNumber || "General Inquiry"}`,
    );

    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nOrder: ${orderNumber || "N/A"}\n\n${message}`,
    );

    window.location.href = `mailto:${supportEmail}?subject=${subject}&body=${body}`;
  }

  return (
    <section className="rounded-lg border border-outline-variant bg-surface p-lg lg:p-xl">
      <h2 className="mb-md font-title text-title-md text-on-surface">
        Send a Message
      </h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-md">
        <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md">Your Name</span>

            <input
              name="name"
              type="text"
              required
              maxLength={100}
              placeholder="Enter your name"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md">
              Order Number (Optional)
            </span>

            <input
              name="orderNumber"
              type="text"
              maxLength={100}
              placeholder="Order number"
              className={inputClass}
            />
          </label>
        </div>

        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md">Email Address</span>

          <input
            name="email"
            type="email"
            required
            placeholder="you@example.com"
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md">Message</span>

          <textarea
            name="message"
            required
            rows={5}
            maxLength={2000}
            placeholder="Describe your question or issue..."
            className={`${inputClass} resize-y py-md`}
          />
        </label>

        <button
          type="submit"
          disabled={!supportEmail}
          className="w-fit rounded bg-primary px-xl py-sm font-label text-label-md text-on-primary transition-colors hover:bg-on-surface disabled:opacity-50"
        >
          Compose Inquiry
        </button>

        <p className="text-body-sm text-on-surface-variant">
          {supportEmail
            ? "Opens your email application with your inquiry."
            : "Email support is currently unavailable."}
        </p>
      </form>
    </section>
  );
}
