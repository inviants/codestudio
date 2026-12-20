import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Play,
  FileText,
  BookOpen,
  Brain,
} from "lucide-react";

export default function TopicCard({ topic, index }) {
  const resources = [
    {
      label: "Lecture",
      url: topic.video_url,
      icon: Play,
    },
    {
      label: "Notes",
      url: topic.class_notes_pdf,
      icon: FileText,
    },
    {
      label: "Book",
      url: topic.book_pdf,
      icon: BookOpen,
    },
    {
      label: "Quiz",
      url: topic.quiz_url,
      icon: Brain,
      primary: true,
    },
  ].filter(
    (item) => typeof item.url === "string" && item.url.trim() !== ""
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className="group rounded-xl border border-white/[0.08] bg-[#141414] px-4 py-4 transition-all hover:border-white/20 hover:bg-[#181818]"
    >
      <div className="flex items-center justify-between gap-5">
        {/* Topic Details */}
        <div className="flex min-w-0 items-center gap-3">
         {topic.topic_id && (
  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-xs font-semibold text-gray-400">
    {topic.topic_id}
  </span>
)}

          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-white transition-colors group-hover:text-[#F0440A]">
              {topic.topic_name || "Untitled Topic"}
            </h3>

            <div className="mt-1 flex items-center gap-2">
              {topic.level && (
                <span className="text-[10px] font-medium text-gray-500">
                  {topic.level}
                </span>
              )}

              {topic.description && (
                <>
                  <span className="text-gray-700">·</span>
                  <p className="truncate text-[11px] text-gray-500">
                    {topic.description}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Resources */}
        <div className="flex shrink-0 items-center gap-2">
          {resources.map((resource) => {
            const Icon = resource.icon;

            return (
              <a
                key={resource.label}
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                title={resource.label}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-semibold transition-all ${
                  resource.primary
                    ? "bg-[#F0440A] text-white hover:bg-[#d93b08]"
                    : "border border-white/10 text-gray-400 hover:border-[#F0440A]/50 hover:text-white"
                }`}
              >
                <Icon size={13} />
                {resource.label}
                <ArrowUpRight size={11} />
              </a>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}