import { useState } from "react";
import { Search, LoaderCircle, GraduationCap } from "lucide-react";
import TopicCard from "./TopicCard";

export default function CourseCurriculum({
  topics = [],
  loading,
  error,
  selectedLanguage,
}) {
  const [search, setSearch] = useState("");

  const filteredTopics = topics.filter((topic) => {
    const query = search.toLowerCase();

    return (
      topic.topic_name?.toLowerCase().includes(query) ||
      topic.description?.toLowerCase().includes(query) ||
      topic.level?.toLowerCase().includes(query) ||
      topic.topic_id?.toLowerCase().includes(query)
    );
  });

  return (
    <section>
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-white">
            Course Curriculum
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Explore {selectedLanguage} topics, watch lectures,
            download notes and practice quizzes.
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search topics..."
            className="w-full rounded-lg border border-white/10 bg-[#151515] py-3 pl-10 pr-4 text-sm text-white outline-none transition-colors focus:border-[#F0440A] sm:w-64"
          />
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex justify-center py-20">
          <LoaderCircle
            className="animate-spin text-[#F0440A]"
            size={30}
          />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-500/20 bg-[#151515] p-8 text-center text-sm text-red-400">
          {error}
        </div>
      ) : filteredTopics.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#151515] py-16 text-center">
          <GraduationCap
            size={35}
            className="mx-auto mb-4 text-gray-600"
          />

          <h3 className="font-semibold text-white">
            {search ? "No matching topics found" : "No topics available"}
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            {search
              ? "Try searching with another topic name."
              : "Topics will appear here once published."}
          </p>
        </div>
      ) : (
        <>
          {/* Results Count */}
          <div className="mb-4 text-xs text-gray-500">
            Showing {filteredTopics.length} of {topics.length} topics
          </div>

          {/* Topics */}
          <div className="space-y-4">
            {filteredTopics.map((topic, index) => (
              <TopicCard
                key={topic.id || topic.topic_id}
                topic={topic}
                index={index}
                language={selectedLanguage.toLowerCase()}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}