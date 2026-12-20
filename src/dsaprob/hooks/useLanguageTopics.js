import { useEffect, useState } from "react";
import { DEMO_MODE } from "../../lib/supabase";
import { DEMO_LANGUAGE_TOPICS } from "../../lib/demo/demoData";

export function useLanguageTopics(selectedLanguage) {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchTopics() {
      if (!selectedLanguage?.apiUrl) {
        setTopics([]);
        setError("API URL not configured for this language.");
        setLoading(false);
        return;
      }

      if (DEMO_MODE) {
        setTopics(DEMO_LANGUAGE_TOPICS);
        setError("");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        setTopics([]);

        const url = new URL(selectedLanguage.apiUrl);

        // Apps Script ko language parameter bhejna zaroori hai
        url.searchParams.set("language", selectedLanguage.slug);

        const response = await fetch(url.toString());

        if (!response.ok) {
          throw new Error("Unable to fetch topics");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(result.message || "Something went wrong");
        }

        if (active) {
          setTopics(result.topics || []);
        }
      } catch (err) {
        if (active) {
          setTopics([]);
          setError(err.message || "Failed to load topics");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchTopics();

    return () => {
      active = false;
    };
  }, [selectedLanguage]);

  return { topics, loading, error };
}