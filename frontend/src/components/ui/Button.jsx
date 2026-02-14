export default function Button({ as:Comp="button", className="", children, ...props }) {
  return (
    <Comp
      className={
        "inline-flex items-center justify-center rounded-lg px-4 py-2 font-medium " +
        "bg-black text-white hover:bg-gray-900 disabled:opacity-50 " + className
      }
      {...props}
    >
      {children}
    </Comp>
  );
}
