// About how long a gate takes, as the card shows it and as a screen reader
// says it. A typical time, so rounded and marked as about: under a second
// "<1s"; up to a minute and a half in seconds; from there in minutes.
export const took = (seconds: number) => {
  if (seconds < 1) {
    return { shown: "<1s", spoken: "under a second" };
  }
  if (seconds < 90) {
    const rounded = Math.round(seconds);
    return {
      shown: `~${rounded}s`,
      spoken: `about ${rounded} ${rounded === 1 ? "second" : "seconds"}`,
    };
  }
  const minutes = Math.round(seconds / 60);
  return {
    shown: `~${minutes} min`,
    spoken: `about ${minutes} ${minutes === 1 ? "minute" : "minutes"}`,
  };
};
