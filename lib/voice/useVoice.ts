export function useVoice() {
  return { transcript: "", isListening: false, startListening: () => {}, stopListening: () => {}, error: null as string | null };
}
