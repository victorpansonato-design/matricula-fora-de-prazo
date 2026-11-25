/**
 * Persistência local das coleções do sistema.
 *
 * Enquanto os endpoints do backend não existem, cada feature guarda sua coleção
 * aqui (localStorage + memória) e expõe as operações por um `*.service.ts` com
 * a MESMA assinatura que o serviço HTTP terá. A troca para a API real acontece
 * só dentro do service de cada feature (ver comentário `Endpoint:` em cada método);
 * componentes, hooks e queries não mudam.
 *
 * Regras:
 * - Toda leitura devolve cópia (structuredClone) para o cache do React Query
 *   nunca compartilhar referência com a coleção.
 * - `latency()` reproduz o tempo de rede para que estados de loading/transição
 *   sejam exercitados exatamente como serão em produção.
 */

const STORAGE_PREFIX = "mfp";
const STORAGE_VERSION = 5;

export interface LocalCollection<T> {
   all: () => T[];
   get: (predicate: (item: T) => boolean) => T | undefined;
   replaceAll: (items: T[]) => void;
   upsert: (item: T, key: (item: T) => string) => T;
   update: (predicate: (item: T) => boolean, updater: (item: T) => T) => T | undefined;
}

function storageKey(name: string): string {
   return `${STORAGE_PREFIX}:v${STORAGE_VERSION}:${name}`;
}

function readStorage<T>(name: string): T[] | null {
   try {
      const raw = localStorage.getItem(storageKey(name));
      return raw ? (JSON.parse(raw) as T[]) : null;
   } catch {
      return null;
   }
}

function writeStorage<T>(name: string, items: T[]) {
   try {
      localStorage.setItem(storageKey(name), JSON.stringify(items));
   } catch {
      // Sem storage disponível (modo privado/cota): segue só em memória.
   }
}

export function createLocalCollection<T>(name: string, seed: () => T[]): LocalCollection<T> {
   let memoria: T[] = readStorage<T>(name) ?? seed();
   writeStorage(name, memoria);

   // Sempre relê o storage: outra aba (ou outra instância do módulo) pode ter gravado depois.
   const atual = (): T[] => {
      memoria = readStorage<T>(name) ?? memoria;
      return memoria;
   };
   const salvar = (next: T[]) => {
      memoria = next;
      writeStorage(name, next);
   };

   return {
      all: () => structuredClone(atual()),
      get: predicate => {
         const found = atual().find(predicate);
         return found ? structuredClone(found) : undefined;
      },
      replaceAll: next => salvar(structuredClone(next)),
      upsert: (item, key) => {
         const items = [...atual()];
         const id = key(item);
         const index = items.findIndex(current => key(current) === id);
         if (index >= 0) items[index] = structuredClone(item);
         else items.unshift(structuredClone(item));
         salvar(items);
         return structuredClone(item);
      },
      update: (predicate, updater) => {
         const items = [...atual()];
         const index = items.findIndex(predicate);
         if (index < 0) return undefined;
         const next = updater(structuredClone(items[index] as T));
         items[index] = next;
         salvar(items);
         return structuredClone(next);
      },
   };
}

/** Tempo de resposta equivalente ao da API interna. */
export function latency(min = 220, max = 520): Promise<void> {
   const ms = Math.round(min + Math.random() * (max - min));
   return new Promise(resolve => setTimeout(resolve, ms));
}

/** Gerador pseudoaleatório determinístico (mesma carga inicial em qualquer navegador). */
export function seededRandom(seed: number) {
   let state = seed % 2147483647;
   if (state <= 0) state += 2147483646;
   return () => {
      state = (state * 16807) % 2147483647;
      return (state - 1) / 2147483646;
   };
}

export function pick<T>(random: () => number, list: readonly T[]): T {
   return list[Math.floor(random() * list.length)] as T;
}

export function newId(prefix: string): string {
   return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
