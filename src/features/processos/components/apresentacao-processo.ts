const particles = new Set(["da", "das", "de", "do", "dos", "e"]);

export function nomeExibicao(nome: string): string {
   return nome === nome.toLocaleUpperCase("pt-BR")
      ? nome
           .toLocaleLowerCase("pt-BR")
           .replace(/\p{L}+/gu, (word, index: number) =>
              index > 0 && particles.has(word) ? word : word.charAt(0).toLocaleUpperCase("pt-BR") + word.slice(1),
           )
      : nome;
}

export function textoAcademico(texto: string): string {
   const normalizado = texto.toLocaleLowerCase("pt-BR");
   return (normalizado.charAt(0).toLocaleUpperCase("pt-BR") + normalizado.slice(1)).replace(/\b(ead|ava)\b/g, sigla => sigla.toUpperCase());
}
