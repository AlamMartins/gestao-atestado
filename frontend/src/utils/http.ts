export function extractErrorMessage(err: any): string {
  const data = err?.response?.data;
  
  const msg =
    (Array.isArray(data?.message) && data.message.join('\n')) ||
    (typeof data?.message === 'string' && data.message) ||
    data?.error ||
    err?.message;

  // Falha de rede / CORS
  if (!err?.response && msg?.includes('Network')) {
    return 'Falha de rede. Verifique sua conexão ou se a API está acessível.';
  }
  return msg || 'Ocorreu um erro inesperado.';
}
