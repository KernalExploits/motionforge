export function mountDialog(dialog, opener) {
  const open = () => { if (!dialog.open) dialog.showModal(); };
  const close = () => { if (opener.isConnected) opener.focus(); };
  const button = dialog.querySelector('[data-close]');
  const requestClose = () => dialog.close();
  opener.addEventListener('click', open);
  button?.addEventListener('click', requestClose);
  dialog.addEventListener('close', close);
  return () => {
    opener.removeEventListener('click', open);
    button?.removeEventListener('click', requestClose);
    dialog.removeEventListener('close', close);
    if (dialog.open) dialog.close();
  };
}
