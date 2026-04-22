let dictionary: Set<string> | null = null;
let loadPromise: Promise<Set<string>> | null = null;

export async function loadDictionary(): Promise<Set<string>> {
  if (dictionary) return dictionary;
  if (loadPromise) return loadPromise;

  loadPromise = fetch("/words.json")
    .then((res) => res.json())
    .then((words: string[]) => {
      dictionary = new Set(words);
      return dictionary;
    });

  return loadPromise;
}

export function isValidWord(word: string): boolean {
  if (!dictionary) return false;
  return dictionary.has(word.toLowerCase());
}

export function isDictionaryLoaded(): boolean {
  return dictionary !== null;
}
