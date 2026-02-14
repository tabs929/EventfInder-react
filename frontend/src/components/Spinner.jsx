export default function Spinner({ text="Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-300 border-t-gray-800"></div>
      <p className="mt-4 text-gray-500 text-lg">{text}</p>
    </div>
  );
}
