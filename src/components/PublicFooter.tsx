export const PublicFooter = () => {
  return (
    <footer className="border-t border-brand-800 bg-brand-700">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 text-sm text-brand-100 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/clean-sweep-logo-512.png"
            alt="Clean Sweep logo"
            className="h-9 w-9 rounded-full bg-white p-1"
          />
          <p>Clean Sweep | Residential & light commercial cleaning</p>
        </div>
        <p>Questions? Call (423) 470-1429 or sgosnell81317@gmail.com</p>
      </div>
    </footer>
  );
};
