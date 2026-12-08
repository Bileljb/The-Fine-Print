import { cn } from "@/lib/cn";

type ContainerProps = {
  children: React.ReactNode;
  /** "page" for full layouts, "prose" for ~70-character reading width. */
  size?: "page" | "prose";
  as?: "div" | "section" | "main" | "header" | "footer" | "article";
  className?: string;
};

export function Container({ children, size = "page", as: Tag = "div", className }: ContainerProps) {
  return (
    <Tag className={cn("mx-auto w-full px-4 sm:px-6", size === "page" ? "max-w-6xl" : "max-w-[70ch]", className)}>
      {children}
    </Tag>
  );
}
