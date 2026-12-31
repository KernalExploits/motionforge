export function mountAsyncList(root, fetchItems) {
  let controller;
  let disposed = false;
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const list = document.createElement('ul');
  const retry = document.createElement('button');
  retry.textContent = 'Reload';
  retry.type = 'button';
  root.replaceChildren(status, retry, list);
  async function load() {
    controller?.abort();
    controller = new AbortController();
    const { signal } = controller;
    status.textContent = 'Loading…';
    list.replaceChildren();
    try {
      const items = await fetchItems({ signal });
      if (disposed || signal.aborted) return;
      for (const item of items) {
        const li = document.createElement('li');
        li.textContent = String(item);
        list.append(li);
      }
      status.textContent = items.length ? 'Loaded ' + items.length + ' items.' : 'No results.';
    } catch {
      if (!disposed && !signal.aborted) status.textContent = 'Could not load items. Retry.';
    }
  }
  retry.addEventListener('click', load);
  void load();
  return () => {
    if (disposed) return;
    disposed = true;
    controller?.abort();
    retry.removeEventListener('click', load);
    root.replaceChildren();
  };
}
