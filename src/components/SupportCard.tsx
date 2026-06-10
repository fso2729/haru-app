import type { SupportResource } from "../types";

type Props = {
  resource: SupportResource;
};

export function SupportCard({ resource }: Props) {
  const icon =
    resource.type === "phone" ? "📞" : resource.type === "npo" ? "🤝" : "🌐";

  return (
    <div className="flex items-start gap-3 bg-teal-50 border border-teal-200 rounded-xl p-3">
      <span className="text-2xl flex-shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="font-semibold text-teal-800 text-sm">{resource.name}</p>
        <p className="text-teal-600 text-xs mt-0.5">{resource.description}</p>
        {resource.contact && (
          <p className="text-teal-700 font-mono text-sm font-bold mt-1">
            {resource.contact}
          </p>
        )}
        {resource.url && (
          <a
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal-600 text-xs underline mt-1 block"
          >
            ウェブサイトを見る →
          </a>
        )}
      </div>
    </div>
  );
}
