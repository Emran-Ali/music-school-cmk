import LogRocket from "logrocket";

// Runs once in the browser before the app becomes interactive (Next.js instrumentation-client).
try {
  LogRocket.init("gmh9eb/music-school-cmk");
} catch (err) {
  // Never let session recording break the app.
  console.warn("LogRocket failed to start", err);
}
