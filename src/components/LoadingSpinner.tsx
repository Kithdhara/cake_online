export default function LoadingSpinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-9 h-9 border-2 border-[#e8ddd0] border-t-[#b85c38] rounded-full animate-spin" />
      <p className="text-sm tracking-wide text-[#8a735a]">{label}</p>
    </div>
  );
}
