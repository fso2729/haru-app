type Props = {
  size?: "sm" | "md" | "lg";
};

const sizes = {
  sm: "w-8 h-8 text-lg",
  md: "w-12 h-12 text-2xl",
  lg: "w-20 h-20 text-4xl",
};

export function CharacterAvatar({ size = "md" }: Props) {
  return (
    <div
      className={`${sizes[size]} rounded-full bg-amber-100 flex items-center justify-center border-2 border-amber-300 flex-shrink-0`}
    >
      🌻
    </div>
  );
}
