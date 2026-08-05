import { Link } from "react-router-dom";

export function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[75vh] text-center px-4">
      <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-gray-100 text-2xl font-bold text-gray-800">
        CS
      </div>
      <h1 className="text-4xl font-bold mb-3">BSCS Course System</h1>
      <p className="text-gray-500 mb-8 max-w-md">
        Track prerequisites and manage your academic journey through 8 semesters.
      </p>
      <Link
        to="/flow"
        className="inline-flex items-center gap-2 rounded-lg bg-gray-800 px-6 py-3 text-base font-medium text-white hover:bg-gray-700 transition-colors"
      >
        Start →
      </Link>
    </div>
  );
}
