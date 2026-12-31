export function observePerformance(onEntry) {
  const observers = [];
  const supported = globalThis.PerformanceObserver?.supportedEntryTypes || [];
  for (const type of ['largest-contentful-paint', 'layout-shift', 'longtask', 'resource']) {
    if (!supported.includes(type)) continue;
    const observer = new PerformanceObserver(list => {
      for (const entry of list.getEntries()) {
        onEntry({
          type, name: entry.name, startTime: entry.startTime,
          duration: entry.duration,
          ...(type === 'layout-shift' ? {value: entry.value, hadRecentInput: entry.hadRecentInput} : {}),
          ...(type === 'resource' ? {transferSize: entry.transferSize} : {})
        });
      }
    });
    observer.observe({type, buffered:true});
    observers.push(observer);
  }
  return () => observers.forEach(observer => observer.disconnect());
}
