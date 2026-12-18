function getYouTubeVideoId(url) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      return parsed.pathname.slice(1).split("/")[0] || null;
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname === "/watch") {
        return parsed.searchParams.get("v");
      }

      const parts = parsed.pathname.split("/").filter(Boolean);
      if (parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "live") {
        return parts[1] || null;
      }
    }

    return null;
  } catch {
    return null;
  }
}

function VideoPlayer({ url, title }) {
  const videoId = getYouTubeVideoId(url);

  if (!videoId) {
    return (
      <div className="rounded-card border border-slate-200 bg-surface p-6 text-center">
        <p className="text-sm text-slate-600">
          Unable to embed this video link directly.
        </p>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-block rounded-btn bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          Open Lecture Video
        </a>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-card border border-slate-200 bg-black">
      <div className="aspect-video w-full">
        <iframe
          className="h-full w-full"
          src={`https://www.youtube.com/embed/${videoId}`}
          title={title || "Lecture video"}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
}

export default VideoPlayer;
