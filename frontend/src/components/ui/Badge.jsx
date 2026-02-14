export default function Badge({ children, color="gray" }) {
  const styles = {
    gray:  "bg-gray-100 text-gray-700",
    green: "bg-green-100 text-green-700",
    red:   "bg-red-100 text-red-700",
    orange:"bg-orange-100 text-orange-700",
    black: "bg-black text-white",
  }[color] || "bg-gray-100 text-gray-700";

  return <span className={`text-xs px-2 py-0.5 rounded-md ${styles}`}>{children}</span>;
}
