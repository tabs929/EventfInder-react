import { Search as SearchIcon } from "lucide-react";

export default function Empty({ text="Enter search criteria and click the Search button to find events." }) {
  return (
    <div className="text-center py-16 text-gray-500">
      <SearchIcon className="w-12 h-12 mx-auto mb-3 text-gray-300" />
      {text}
    </div>
  );
}
