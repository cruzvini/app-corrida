// Datas dos componentes: sempre AAAA-MM-DD, sem hora nem fuso. O seletor do sistema trabalha com
// Date, e o meio-dia evita que o horário de verão troque o dia.

export function paraDate(data: string): Date {
  const [ano = 1970, mes = 1, dia = 1] = data.split('-').map(Number);
  return new Date(ano, mes - 1, dia, 12);
}

export function paraTexto(data: Date): string {
  const dois = (valor: number) => String(valor).padStart(2, '0');
  return `${data.getFullYear()}-${dois(data.getMonth() + 1)}-${dois(data.getDate())}`;
}

/** Mantém a data entre o mínimo e o máximo, inclusive. */
export function limitar(data: string, minima?: string, maxima?: string): string {
  if (minima && data < minima) return minima;
  if (maxima && data > maxima) return maxima;
  return data;
}
