export function RootBridge() {
  return (
    <span className="root-bridge" aria-hidden="true">
      <span className="root-bridge-bank left" />
      <span className="root-bridge-bank right" />
      <span className="root-bridge-span">
        <span className="root-bridge-rail" />
        <span className="root-bridge-weave" />
        <span className="root-bridge-deck" />
        <span className="root-bridge-lower" />
      </span>
    </span>
  );
}

export function RootBridgeLoader({ label = "Loading page…" }: { label?: string }) {
  return (
    <div className="root-bridge-loader" role="status">
      <RootBridge />
      <span>{label}</span>
    </div>
  );
}
