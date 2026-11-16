export default function EmptyData({
  children,
}: {
  children?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-50 w-full items-center justify-center text-sm text-muted-foreground">
      {children ?? "No data available."}
    </div>
  );
}
