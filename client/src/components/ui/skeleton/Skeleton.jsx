function Skeleton({ className = "", ...props }) {
  return (
    <div
      className={`motion-safe:animate-pulse rounded-md bg-secondary ${className}`}
      {...props}
      aria-hidden="true"
    />
  );
}

export default Skeleton;
